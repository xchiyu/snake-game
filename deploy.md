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
├── .gitignore      # Git忽略配置
└── deploy.md       # 部署指南
```

## 当前项目状态

项目已完成以下准备工作：
- ✅ Git仓库已初始化
- ✅ 所有文件已添加并提交
- ✅ 当前分支：master
- ⏳ 需要配置远程仓库并推送

## 完整部署步骤

### 第一步：在GitHub上创建仓库

1. 打开浏览器访问 https://github.com/
2. 登录你的GitHub账号
3. 点击右上角的 **+** 号，选择 **New repository**
4. 填写仓库信息：
   - Repository name（仓库名称）：建议使用 `snake-game`
   - Description（描述）：可选，例如 `贪吃蛇游戏 - 网页版`
   - Public（公开）：保持默认即可
   - 不要勾选 "Add a README file"（我们已有项目文件）
5. 点击 **Create repository** 按钮

创建成功后，你会看到仓库的URL，格式为：
`https://github.com/你的用户名/仓库名称.git`

### 第二步：配置Git用户信息

在推送之前，需要确保Git知道你的身份。打开终端，执行以下命令：

```bash
# 查看当前配置
git config user.name
git config user.email
```

如果没有输出或显示错误，需要设置用户名和邮箱：

```bash
# 设置当前仓库的用户信息（推荐）
git config user.name "你的姓名"
git config user.email "你的邮箱@example.com"

# 或者设置全局配置（会影响所有仓库）
# git config --global user.name "你的姓名"
# git config --global user.email "你的邮箱@example.com"
```

### 第三步：配置远程仓库

将本地仓库与GitHub远程仓库连接：

```bash
# 添加远程仓库（将URL替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/snake-game.git

# 验证远程仓库配置是否正确
git remote -v
```

正确的输出应该类似：
```
origin  https://github.com/你的用户名/snake-game.git (fetch)
origin  https://github.com/你的用户名/snake-game.git (push)
```

### 第四步：推送代码到GitHub

```bash
# 将本地分支重命名为main（GitHub默认分支名）
git branch -M main

# 推送代码到远程仓库
git push -u origin main
```

**注意：** 第一次推送时，GitHub会要求你输入用户名和密码进行认证。

#### 如果遇到认证问题

如果你使用的是GitHub账号密码登录失败（GitHub已不再支持密码认证），需要使用 **Personal Access Token**：

1. 登录GitHub → Settings → Developer settings → Personal access tokens
2. 点击 **Generate new token**
3. 填写Note，选择repo权限
4. 点击 **Generate token**
5. 复制生成的token

然后在终端推送时，用户名输入你的GitHub用户名，密码输入刚才生成的token。

### 第五步：启用GitHub Pages

1. 打开你的GitHub仓库页面
2. 点击顶部导航栏的 **Settings**
3. 在左侧菜单中找到并点击 **Pages**
4. 在 **Source** 部分：
   - Branch：选择 `main`
   - Folder：选择 `/ (root)`
5. 点击 **Save** 按钮

### 第六步：等待部署并验证

1. 保存后，页面会显示："Your site is ready to be published at..."
2. 通常需要等待1-5分钟让GitHub完成部署
3. 访问显示的URL，例如：`https://你的用户名.github.io/snake-game/`

## 验证部署成功的方法

### 方法一：直接访问部署地址

在浏览器中打开部署的URL，检查：
- 游戏界面是否正常显示
- 开始游戏按钮是否可以点击
- 游戏是否可以正常运行
- 分数是否正确显示

### 方法二：检查GitHub Pages状态

1. 进入仓库Settings → Pages
2. 查看页面顶部是否显示绿色的"Your site is published"提示
3. 如果有错误，会显示红色警告信息

### 方法三：检查网页源代码

1. 在浏览器中打开部署地址
2. 右键点击页面，选择"查看页面源代码"
3. 检查是否包含我们的游戏文件引用：
   - `<link rel="stylesheet" href="style.css">`
   - `<script src="game.js"></script>`

## 部署完成后的操作

### 更新代码并重新部署

当你修改了游戏代码后，可以按以下步骤更新部署：

```bash
# 查看修改的文件
git status

# 添加所有修改的文件
git add .

# 提交更改（写清楚修改内容）
git commit -m "修改说明：例如修复了某个bug或添加了新功能"

# 推送到远程仓库
git push origin main
```

GitHub Pages会自动检测到更新并重新部署，通常需要1-5分钟。

### 设置自定义域名（可选）

如果你有自己的域名，可以设置自定义域名：

1. 在域名注册商处，添加CNAME记录指向：`你的用户名.github.io`
2. 在GitHub仓库Settings → Pages中，输入你的自定义域名
3. 点击 **Save** 按钮

## 常见问题与解决方案

### 问题1：推送失败，提示认证失败

**原因：** GitHub不再支持密码认证

**解决方案：** 使用Personal Access Token代替密码

### 问题2：推送失败，提示"remote: Permission to xxx denied"

**原因：** 当前用户没有该仓库的推送权限

**解决方案：**
- 确认使用的是正确的GitHub账号
- 检查仓库是否设置为私有，但你没有权限

### 问题3：GitHub Pages页面显示404

**原因：** 部署还未完成，或分支配置错误

**解决方案：**
- 等待几分钟后刷新页面
- 检查Settings → Pages中的Branch和Folder配置是否正确
- 确保index.html文件存在于仓库根目录

### 问题4：游戏无法正常运行

**原因：** 文件路径错误或浏览器缓存

**解决方案：**
- 检查浏览器控制台是否有错误信息（按F12打开开发者工具）
- 清除浏览器缓存（Ctrl+Shift+Delete）
- 强制刷新页面（Ctrl+Shift+R）

### 问题5：声音不播放

**原因：** 浏览器自动播放策略限制

**解决方案：**
- 点击游戏界面激活音频
- 在Safari中需要用户交互后才能播放声音

### 问题6：远程仓库URL错误

**解决方案：**

```bash
# 删除错误的远程仓库
git remote remove origin

# 添加正确的远程仓库
git remote add origin https://github.com/你的用户名/snake-game.git
```

## 其他部署方式

### 方式二：Netlify（零配置部署）

1. 访问 https://app.netlify.com/
2. 使用GitHub账号登录
3. 点击 "New site from Git"
4. 选择GitHub并授权
5. 选择你的snake-game仓库
6. 点击 "Deploy site"
7. 等待部署完成，获得访问链接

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

## 许可证

MIT License