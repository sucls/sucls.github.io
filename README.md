# ✦ Liora 光汇

一个基于 GitHub Pages 的**零成本、纯静态、可参数化维护**的个人综合网站。深空科幻风格，集成 3D 粒子背景、滚动动画、项目自动同步、README 解析、在线工具等能力。

线上地址：`https://sucls.github.io/`（即个人主站，替换了原 docsify 博客）

> 📖 **模块接入与统一管理**：请查阅 [模块接入规范.md](模块接入规范.md) —— 各模块的数据字段、接入步骤、命名约束与扩展流程的完整说明。

---

## 特性

- 🌌 **深空科幻视觉**：Three.js 粒子星云 + GSAP 滚动动画 + 打字机 + 鼠标光晕
- 📦 **精选项目墙**：仅展示 data-manager / web-manager / portico，卡片含封面、技术栈与结构化详情
- 🤖 **项目自描述**：每个仓库用 `.liora/` 目录提供元信息、README 覆盖与截图，Actions 自动解析
- ⚑ **书签星港**：从本机 Chrome 书签深度整理，1123 条公开链接、12 个主题分类，已过滤私有地址
- 💡 **灵感漂流瓶**：可翻转卡片墙，标记「已实现 / 进行中 / 构思中」
- 📚 **知识星图**：分类学习资源导航
- 🛠 **在线工具箱**：8 个纯前端工具，数据不出浏览器
- ⚙️ **参数化维护**：所有内容集中在配置和 JSON 文件，改参数即改网站
- 🔍 **全局搜索**：Ctrl+K 唤起，fuse.js 模糊匹配全站内容
- 🎮 **彩蛋**：Konami 秘籍 ↑↑↓↓←→←→BA

---

## 目录结构

```
liora/
├── index.html                  # 页面结构
├── css/
│   └── style.css              # 深空科幻样式
├── js/
│   ├── config.js              # ★ 站点配置中心（改这里）
│   ├── background.js          # Three.js 3D 粒子背景
│   ├── app.js                 # 主逻辑：渲染 + 动画 + 交互
│   └── tools.js               # 在线工具实现
├── data/
│   ├── projects.json          # 项目数据（Actions 自动生成）
│   ├── bookmarks.json         # 书签导航（脚本生成，勿手改）
│   ├── ideas.json             # ★ 灵感内容
│   ├── knowledge.json         # ★ 知识导航
│   └── tools.json             # ★ 工具清单
├── scripts/
│   └── liora_bridge.py        # pull / push 双模式集成 CLI
│
【本地维护脚本（不纳入版本管理）】
    import-bookmarks.py        # 本机 Chrome 书签 → bookmarks.json，仅在本机运行
├── .github/workflows/
│   └── sync-projects.yml      # 自动同步 + 部署工作流
├── .nojekyll                  # 禁用 Jekyll 处理
└── README.md
```

本地路径：`E:\projects\platform\liora`

> **集成技能（实体在本项目）**：`skills/liora-bridge/`（含 `SKILL.md` 与自包含脚本 `scripts/liora_bridge.py`），这是唯一真实副本。用户级入口 `C:\Users\su_ch\.agents\skills\liora-bridge\` 与 WorkBuddy 入口 `C:\Users\su_ch\.workbuddy\skills\liora-bridge\` 均为指向该实体的目录联接，改脚本只需改项目内一处。在任意项目里调用它，可在项目根目录生成 `.liora/` 规范目录；再回到本站执行 pull 即可收录项目。

---

## 日常维护（改参数即可）

### 1. 改站点名称 / 简介 / 主题色 / 社交链接
编辑 `js/config.js`：

```js
SITE: { title: 'Liora · 光汇', description: '你的简介' },
THEME: { accent: '#00e5ff', accent2: '#7b5cff' },  // 全站配色自动同步
SOCIAL: [ { icon: 'github', url: 'https://github.com/你的账号' } ]
```

### 2. 增删灵感卡片
编辑 `data/ideas.json` 的 `items` 数组，添加对象：

```json
{
  "title": "标题",
  "icon": "✦",
  "status": "idea",        // done / doing / idea
  "tag": "分类",
  "summary": "一句话简介",
  "detail": "点击翻转后的详情"
}
```

### 3. 增删知识导航 / 工具
分别编辑 `data/knowledge.json` 和 `data/tools.json`。

### 4. 新增项目
1. 在目标仓库用 `liora-bridge` 技能生成 `.liora/` 目录：`python3 scripts/liora_bridge.py push --target <项目目录>`
2. 编辑 `.liora/meta.json` 填写 `tagline`、`category`、`highlights[]`、`stack[]`，并放入截图。
3. 把仓库名加入 `.github/workflows/sync-projects.yml` 的 `WHITELIST`。
4. Actions 每天自动抓取并更新网站；也可到 Actions 页面手动点击「Run workflow」。

> 若目标项目没有 `.liora/`，会自动启用简化推断：从 README 的二级标题提取功能亮点、从内嵌图片提取截图、从仓库描述与技术栈推断分类与标签，尽量保证卡片信息完整。

> 想排除某个仓库不展示？在 `js/config.js` 的 `GITHUB.exclude` 数组里加仓库名。本站自身 `sucls.github.io` 已默认排除。

### 5. 更新书签导航
书签数据 `data/bookmarks.json` 随仓库分发，网站直接读取，无需运行脚本。

如需在本机重新生成书签数据，需使用本地维护脚本 `import-bookmarks.py`（位于本机，不纳入本仓库版本管理）。脚本读取本机 Chrome 书签，自动过滤内网与敏感链接、去重、分类并精选，输出 `data/bookmarks.json`。生成后提交该 JSON 即可。

更完整的字段说明与扩展流程见 [模块接入规范.md](模块接入规范.md)。

---

## 部署步骤（首次，替换原博客）

本站发布到用户主站仓库 `sucls/sucls.github.io`，根域名 `https://sucls.github.io/`。该仓库当前是原 docsify 博客，替换分两步：**先备份旧博客到分支，再推新代码**。

### 第 1 步：备份原博客到独立分支

```bash
# 克隆现有主站仓库（原博客）
git clone https://github.com/sucls/sucls.github.io.git
cd sucls.github.io

# 从当前 main 新建备份分支并推送
git checkout -b legacy-blog
git push -u origin legacy-blog

# 回到 main，准备用新代码覆盖
git checkout main
```

### 第 2 步：用 Liora 代码覆盖 main

```bash
# 在本目录初始化，把 Liora 代码推送为主站 main
cd E:/projects/platform/liora
git init
git add .
git commit -m "feat: Liora 光汇个人站上线"
git branch -M main
git remote add origin https://github.com/sucls/sucls.github.io.git
git push -u origin main --force
```

> ⚠️ `--force` 会用新代码覆盖 main 分支。旧博客已存于 `legacy-blog` 分支，随时可找回。执行前请确认备份分支已推送成功。

### 第 3 步：配置 Pages 与 Actions 权限

1. 仓库 **Settings → Pages → Build and deployment**：Source 选择 **GitHub Actions**。
2. **Settings → Actions → General → Workflow permissions**：勾选 **Read and write permissions**（工作流需回写 `projects.json`）。
3. 等待 Actions 工作流跑完（约 1–2 分钟），访问 `https://sucls.github.io/`。

---

## 本地预览

由于使用了 `fetch` 加载 JSON，需要通过 HTTP 服务访问（不能直接双击打开 HTML）：

```bash
cd E:/projects/platform/liora
python -m http.server 8000
# 浏览器打开 http://localhost:8000
```

---

## 性能与兼容性

- 低配设备可在 `js/config.js` 关闭动画：
  ```js
  ANIMATION: { particles3d: false, gsapScroll: false, cursorGlow: false }
  ```
- 所有 CDN 依赖（Three.js / GSAP / typed.js / AOS / marked / fuse.js）均从公共 CDN 加载，无需构建。
- 支持深浅主题切换，偏好保存在 localStorage。

---

Made with ✦ by sucls · Liora 光汇
