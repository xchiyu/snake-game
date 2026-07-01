const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 5;
const MIN_SPEED = 60;
const FOOD_SCORE = 10;
const SWIPE_THRESHOLD = 50;

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.finalScoreElement = document.getElementById('finalScore');
        
        this.startOverlay = document.getElementById('startOverlay');
        this.pauseOverlay = document.getElementById('pauseOverlay');
        this.gameOverOverlay = document.getElementById('gameOverOverlay');
        
        this.audioCtx = null;
        this.gridWidth = 0;
        this.gridHeight = 0;
        this.snake = [];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.food = { x: 0, y: 0 };
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
        this.speed = INITIAL_SPEED;
        this.gameStatus = 'idle';
        this.gameLoopId = null;
        
        this.touchStartX = 0;
        this.touchStartY = 0;
        
        this.initCanvas();
        this.updateHighScoreDisplay();
        this.bindEvents();
        this.render();
    }
    
    initCanvas() {
        const container = this.canvas.parentElement;
        const sidebar = document.querySelector('.game-sidebar');
        const sidebarWidth = sidebar ? sidebar.offsetWidth : 0;
        
        const maxWidth = Math.min(
            window.innerWidth > 768 ? container.clientWidth - sidebarWidth - 20 : container.clientWidth - 20,
            600
        );
        const maxHeight = Math.min(window.innerHeight - 200, 500);
        
        this.gridWidth = Math.floor(maxWidth / GRID_SIZE);
        this.gridHeight = Math.floor(maxHeight / GRID_SIZE);
        
        this.gridWidth = Math.max(10, this.gridWidth);
        this.gridHeight = Math.max(10, this.gridHeight);
        
        this.canvas.width = this.gridWidth * GRID_SIZE;
        this.canvas.height = this.gridHeight * GRID_SIZE;
    }
    
    bindEvents() {
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('resize', () => {
            this.initCanvas();
            this.render();
            if (this.gameStatus === 'running') {
                this.startGameLoop();
            }
        });
        
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: true });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: true });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e), { passive: true });
    }
    
    handleKeyDown(e) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'w': 'up',
            's': 'down',
            'a': 'left',
            'd': 'right',
            'W': 'up',
            'S': 'down',
            'A': 'left',
            'D': 'right'
        };
        
        const direction = keyMap[e.key];
        if (direction) {
            e.preventDefault();
            this.changeDirection(direction);
        }
        
        if (e.key === ' ') {
            e.preventDefault();
            if (this.gameStatus === 'running') {
                this.pause();
            } else if (this.gameStatus === 'paused') {
                this.resume();
            }
        }
    }
    
    changeDirection(newDirection) {
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        
        if (opposites[newDirection] !== this.direction) {
            this.nextDirection = newDirection;
        }
    }
    
    start() {
        this.initAudio();
        this.gameStatus = 'running';
        this.score = 0;
        this.speed = INITIAL_SPEED;
        this.direction = 'right';
        this.nextDirection = 'right';
        
        this.snake = [
            { x: Math.floor(this.gridWidth / 2), y: Math.floor(this.gridHeight / 2) },
            { x: Math.floor(this.gridWidth / 2) - 1, y: Math.floor(this.gridHeight / 2) },
            { x: Math.floor(this.gridWidth / 2) - 2, y: Math.floor(this.gridHeight / 2) }
        ];
        
        this.spawnFood();
        this.updateScoreDisplay();
        this.hideOverlays();
        this.startGameLoop();
        this.playSound('start');
    }
    
    pause() {
        if (this.gameStatus !== 'running') return;
        
        this.gameStatus = 'paused';
        this.stopGameLoop();
        this.pauseOverlay.style.display = 'flex';
        this.playSound('pause');
    }
    
    resume() {
        if (this.gameStatus !== 'paused') return;
        
        this.gameStatus = 'running';
        this.pauseOverlay.style.display = 'none';
        this.startGameLoop();
        this.playSound('resume');
    }
    
    restart() {
        this.stopGameLoop();
        this.gameOverOverlay.style.display = 'none';
        this.start();
    }
    
    gameOver() {
        this.gameStatus = 'gameover';
        this.stopGameLoop();
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('snakeHighScore', this.highScore.toString());
            this.updateHighScoreDisplay();
        }
        
        this.finalScoreElement.textContent = this.score;
        this.gameOverOverlay.style.display = 'flex';
        this.playSound('gameover');
    }
    
    startGameLoop() {
        if (this.gameLoopId) clearInterval(this.gameLoopId);
        this.gameLoopId = setInterval(() => this.tick(), this.speed);
    }
    
    stopGameLoop() {
        if (this.gameLoopId) {
            clearInterval(this.gameLoopId);
            this.gameLoopId = null;
        }
    }
    
    tick() {
        if (this.gameStatus !== 'running') return;
        
        this.direction = this.nextDirection;
        this.moveSnake();
        
        if (this.checkBoundaryCollision() || this.checkSelfCollision()) {
            this.gameOver();
            return;
        }
        
        if (this.checkFoodCollision()) {
            this.eatFood();
        }
        
        this.render();
    }
    
    moveSnake() {
        const head = { ...this.snake[0] };
        
        switch (this.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }
        
        this.snake.unshift(head);
        this.snake.pop();
    }
    
    checkBoundaryCollision() {
        const head = this.snake[0];
        return head.x < 0 || head.x >= this.gridWidth ||
               head.y < 0 || head.y >= this.gridHeight;
    }
    
    checkSelfCollision() {
        const head = this.snake[0];
        for (let i = 1; i < this.snake.length; i++) {
            if (this.snake[i].x === head.x && this.snake[i].y === head.y) {
                return true;
            }
        }
        return false;
    }
    
    checkFoodCollision() {
        const head = this.snake[0];
        return head.x === this.food.x && head.y === this.food.y;
    }
    
    eatFood() {
        const tail = { ...this.snake[this.snake.length - 1] };
        this.snake.push(tail);
        
        this.score += FOOD_SCORE;
        this.updateScoreDisplay();
        
        this.speed = Math.max(MIN_SPEED, this.speed - SPEED_INCREMENT);
        this.startGameLoop();
        
        this.spawnFood();
        this.playSound('eat');
    }
    
    spawnFood() {
        let validPosition = false;
        while (!validPosition) {
            this.food = {
                x: Math.floor(Math.random() * this.gridWidth),
                y: Math.floor(Math.random() * this.gridHeight)
            };
            
            validPosition = !this.snake.some(segment => 
                segment.x === this.food.x && segment.y === this.food.y
            );
        }
    }
    
    render() {
        this.drawBackground();
        this.drawGrid();
        this.drawFood();
        this.drawSnake();
    }
    
    drawBackground() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    drawGrid() {
        this.ctx.strokeStyle = '#2a2a4e';
        this.ctx.lineWidth = 0.5;
        
        for (let x = 0; x <= this.gridWidth; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * GRID_SIZE, 0);
            this.ctx.lineTo(x * GRID_SIZE, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.gridHeight; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * GRID_SIZE);
            this.ctx.lineTo(this.canvas.width, y * GRID_SIZE);
            this.ctx.stroke();
        }
    }
    
    drawSnake() {
        this.snake.forEach((segment, index) => {
            const gradient = this.ctx.createLinearGradient(
                segment.x * GRID_SIZE,
                segment.y * GRID_SIZE,
                (segment.x + 1) * GRID_SIZE,
                (segment.y + 1) * GRID_SIZE
            );
            
            if (index === 0) {
                gradient.addColorStop(0, '#4ade80');
                gradient.addColorStop(1, '#22c55e');
            } else {
                const alpha = 1 - (index / this.snake.length) * 0.4;
                gradient.addColorStop(0, `rgba(74, 222, 128, ${alpha})`);
                gradient.addColorStop(1, `rgba(34, 197, 94, ${alpha})`);
            }
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.drawRoundRect(
                segment.x * GRID_SIZE + 2,
                segment.y * GRID_SIZE + 2,
                GRID_SIZE - 4,
                GRID_SIZE - 4,
                4
            );
            this.ctx.fill();
            
            if (index === 0) {
                this.drawEyes(segment);
            }
        });
    }
    
    drawEyes(head) {
        this.ctx.fillStyle = '#ffffff';
        const eyeSize = 3;
        const offset = 5;
        
        switch (this.direction) {
            case 'up':
                this.ctx.beginPath();
                this.ctx.arc(head.x * GRID_SIZE + offset, head.y * GRID_SIZE + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.arc(head.x * GRID_SIZE + GRID_SIZE - offset, head.y * GRID_SIZE + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                break;
            case 'down':
                this.ctx.beginPath();
                this.ctx.arc(head.x * GRID_SIZE + offset, head.y * GRID_SIZE + GRID_SIZE - offset, eyeSize, 0, Math.PI * 2);
                this.ctx.arc(head.x * GRID_SIZE + GRID_SIZE - offset, head.y * GRID_SIZE + GRID_SIZE - offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                break;
            case 'left':
                this.ctx.beginPath();
                this.ctx.arc(head.x * GRID_SIZE + offset, head.y * GRID_SIZE + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.arc(head.x * GRID_SIZE + offset, head.y * GRID_SIZE + GRID_SIZE - offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                break;
            case 'right':
                this.ctx.beginPath();
                this.ctx.arc(head.x * GRID_SIZE + GRID_SIZE - offset, head.y * GRID_SIZE + offset, eyeSize, 0, Math.PI * 2);
                this.ctx.arc(head.x * GRID_SIZE + GRID_SIZE - offset, head.y * GRID_SIZE + GRID_SIZE - offset, eyeSize, 0, Math.PI * 2);
                this.ctx.fill();
                break;
        }
    }
    
    drawFood() {
        const gradient = this.ctx.createRadialGradient(
            this.food.x * GRID_SIZE + GRID_SIZE / 2,
            this.food.y * GRID_SIZE + GRID_SIZE / 2,
            0,
            this.food.x * GRID_SIZE + GRID_SIZE / 2,
            this.food.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2
        );
        
        gradient.addColorStop(0, '#f87171');
        gradient.addColorStop(1, '#ef4444');
        
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * GRID_SIZE + GRID_SIZE / 2,
            this.food.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * GRID_SIZE + GRID_SIZE / 3,
            this.food.y * GRID_SIZE + GRID_SIZE / 3,
            3,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }
    
    updateScoreDisplay() {
        this.scoreElement.textContent = this.score;
    }
    
    updateHighScoreDisplay() {
        this.highScoreElement.textContent = this.highScore;
    }
    
    hideOverlays() {
        this.startOverlay.style.display = 'none';
        this.pauseOverlay.style.display = 'none';
        this.gameOverOverlay.style.display = 'none';
    }
    
    initAudio() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }
    
    playSound(type) {
        if (!this.audioCtx) return;
        
        const oscillator = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        switch (type) {
            case 'eat':
                oscillator.frequency.setValueAtTime(800, this.audioCtx.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioCtx.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.15);
                oscillator.start(this.audioCtx.currentTime);
                oscillator.stop(this.audioCtx.currentTime + 0.15);
                break;
            case 'gameover':
                oscillator.frequency.setValueAtTime(300, this.audioCtx.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.audioCtx.currentTime + 0.3);
                gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.4);
                oscillator.start(this.audioCtx.currentTime);
                oscillator.stop(this.audioCtx.currentTime + 0.4);
                break;
            case 'start':
            case 'resume':
                oscillator.frequency.setValueAtTime(440, this.audioCtx.currentTime);
                oscillator.frequency.setValueAtTime(554, this.audioCtx.currentTime + 0.1);
                oscillator.frequency.setValueAtTime(659, this.audioCtx.currentTime + 0.2);
                gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
                oscillator.start(this.audioCtx.currentTime);
                oscillator.stop(this.audioCtx.currentTime + 0.3);
                break;
            case 'pause':
                oscillator.frequency.setValueAtTime(659, this.audioCtx.currentTime);
                oscillator.frequency.setValueAtTime(554, this.audioCtx.currentTime + 0.1);
                oscillator.frequency.setValueAtTime(440, this.audioCtx.currentTime + 0.2);
                gainNode.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.25);
                oscillator.start(this.audioCtx.currentTime);
                oscillator.stop(this.audioCtx.currentTime + 0.25);
                break;
        }
    }
    
    drawRoundRect(x, y, width, height, radius) {
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.arcTo(x + width, y, x + width, y + radius, radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.arcTo(x, y + height, x, y + height - radius, radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.arcTo(x, y, x + radius, y, radius);
        this.ctx.closePath();
    }
    
    handleTouchStart(e) {
        const touch = e.touches[0];
        this.touchStartX = touch.clientX;
        this.touchStartY = touch.clientY;
    }
    
    handleTouchMove(e) {
        e.preventDefault();
    }
    
    handleTouchEnd(e) {
        if (this.gameStatus !== 'running') return;
        
        const touch = e.changedTouches[0];
        const touchEndX = touch.clientX;
        const touchEndY = touch.clientY;
        
        const deltaX = touchEndX - this.touchStartX;
        const deltaY = touchEndY - this.touchStartY;
        
        const absDeltaX = Math.abs(deltaX);
        const absDeltaY = Math.abs(deltaY);
        
        if (Math.max(absDeltaX, absDeltaY) < SWIPE_THRESHOLD) return;
        
        if (absDeltaX > absDeltaY) {
            this.changeDirection(deltaX > 0 ? 'right' : 'left');
        } else {
            this.changeDirection(deltaY > 0 ? 'down' : 'up');
        }
    }
}

const game = new Game();