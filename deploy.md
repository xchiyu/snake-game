# 贪吃蛇游戏部署指南

## 项目概述

这是一个完整的网页版贪吃蛇游戏，包含以下特性：
- 游戏界面：游戏区域、分数显示、控制按钮、游戏说明
- 移动控制：键盘方向键、WASD、触摸滑动
- 核心功能：食物生成、碰撞检测、蛇身增长
- 游戏状态：开始/暂停/重新开始
- 数据持久化：localStorage保存最高分
- 响应式设计：适配不同屏幕尺寸

## 文件结构

```
agent_demo/
├── index.html      # 游戏主页面
├── game.js         # 游戏核心逻辑
├── style.css       # 样式文件
├── 404.html        # 404页面（用于GitHub Pages）
└── deploy.md       # 部署指南
```

## 部署方式

### 方式一：GitHub Pages（推荐）

1. **创建GitHub仓库**
   - 在GitHub上创建一个新仓库
   - 仓库名称建议：`snake-game`

2. **推送代码到GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Snake Game"
   git remote add origin https://github.com/your-username/snake-game.git
   git branch -M main
   git push -u origin main
   ```

3. **启用GitHub Pages**
   - 进入仓库Settings -> Pages
   - 在Source中选择：Branch: main, Folder: /(root)
   - 点击Save
   - 等待几分钟后访问：`https://your-username.github.io/snake-game/`

### 方式二：Netlify（零配置部署）

1. **访问Netlify**
   - 打开 https://app.netlify.com/
   - 使用GitHub账号登录

2. **部署项目**
   - 点击 "New site from Git"
   - 选择GitHub并授权
   - 选择你的snake-game仓库
   - 点击 "Deploy site"
   - 等待部署完成，获得访问链接

### 方式三：本地开发服务器

```bash
# 使用Python
python -m http.server 8000

# 使用Node.js
npx serve

# 使用PHP
php -S localhost:8000
```

访问：`http://localhost:8000`

## 浏览器兼容性

游戏已通过以下浏览器测试：
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 移动设备支持

- 响应式布局适配手机和平板
- 触摸滑动控制方向
- 屏幕按钮控制

## 环境要求

- 现代浏览器（支持HTML5 Canvas和Web Audio API）
- 无需后端服务器
- localStorage用于保存最高分

## 自定义配置

### 修改游戏参数

在 `game.js` 中可以修改以下参数：

```javascript
const GRID_SIZE = 20;        // 网格大小（像素）
const INITIAL_SPEED = 150;   // 初始速度（毫秒）
const SPEED_INCREMENT = 5;   // 速度增量
const MIN_SPEED = 60;        // 最小速度
const FOOD_SCORE = 10;       // 食物分数
const SWIPE_THRESHOLD = 50;  // 滑动阈值（像素）
```

### 修改样式

在 `style.css` 中可以修改颜色主题、布局等。

## 故障排除

### 游戏无法启动
1. 检查浏览器控制台是否有错误
2. 确保所有文件都在同一目录下
3. 清除浏览器缓存

### 声音不播放
1. 确保浏览器允许自动播放声音
2. 在Safari中需要用户交互后才能播放声音

### 触摸控制不生效
1. 确保设备支持触摸事件
2. 在Canvas区域内滑动

## 许可证

MIT License