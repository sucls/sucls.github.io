---
name: liora-bridge
description: Liora 个人站的模块集成技能，支持 pull（从 GitHub 仓库或本地项目的 .liora/ 目录拉取内容进站）与 push（在任意项目根目录生成 .liora/ 规范目录）两种模式。当用户要求新增项目、同步项目资料、为某个仓库准备 Liora 展示目录、或把外部模块接入 Liora 网站时使用。
---

# Liora Bridge · 模块集成技能

## 何时使用

- 在**任意项目**里准备可被 Liora 收录的展示素材 → **push** 模式生成 `.liora/` 目录。
- 在 Liora 站点里新增/更新项目 → **pull** 模式读取目标项目的 `.liora/` 目录并合并进 `data/projects.json`。
- 检查一个项目的 `.liora/` 目录是否符合规范 → **validate** 模式。
- 目标项目没有 `.liora/` 目录 → pull 自动启用**简化推断**：从 README 提取功能亮点和内嵌图片，从仓库描述生成 tagline，从 language/topics 推断技术栈与分类。

## 核心概念：项目根目录的 `.liora/` 目录

```
<project>/
└── .liora/                    # 注意有点号，隐藏目录
    ├── meta.json              # 必填：结构化展示信息
    ├── README.md              # 选填：覆盖仓库根 README 的展示文案
    └── screenshots/           # 选填：截图
        ├── 01-home.png
        └── 02-admin.png
```

`meta.json` 字段（`schema` 必须为 `liora.project/v1`）：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `schema` | string | 是 | 固定 `liora.project/v1` |
| `tagline` | string | 是 | 一句话价值主张，展示在卡片主标题下 |
| `category` | string | 是 | 如「后端架构」「前端工程」「身份安全」 |
| `featured` | boolean | 否 | 是否精选 |
| `highlights` | string[] | 是 | 核心亮点，详情弹窗列表展示 |
| `stack` | string[] | 是 | 技术栈标签 |
| `quickStart` | string | 否 | Markdown 文本，通常是启动命令 |
| `links` | {label,url}[] | 否 | 附加链接（文档、设计稿等） |
| `screenshots` | {file,caption}[] | 否 | 截图文件名与说明；文件放在 `.liora/` 或 `.liora/screenshots/` |
| `url` / `homepage` / `language` / `topics` | string/array | 否 | 本地 pull 时补充的元数据 |

## 命令

脚本自包含于本技能目录：`E:\projects\platform\liora\skills\liora-bridge\scripts\liora_bridge.py`。

**技能实体位置**：`E:\projects\platform\liora\skills\liora-bridge\`（本文件所在目录，唯一真实副本）。以下两个入口均为指向该实体的目录联接（Junction），内容完全同源，改脚本只需改实体一处：
- WorkBuddy 自动发现入口：`C:\Users\su_ch\.workbuddy\skills\liora-bridge\`
- 用户统一管理入口：`C:\Users\su_ch\.agents\skills\liora-bridge\`

### push —— 在目标项目生成 `.liora/` 目录

在**目标项目**中调用本技能，或执行：

```bash
python3 "C:/Users/su_ch/.agents/skills/liora-bridge/scripts/liora_bridge.py" push --target <目标项目根目录>
```

- 生成 `.liora/meta.json`、`.liora/README.md`、`.liora/screenshots/`。
- 已有 `meta.json` 默认跳过；加 `--force` 覆盖为模板。
- 可用 `--meta <json路径>` 指定已有元数据。
- 脚本**不执行 git add / commit / push**，需用户确认后自行提交。

生成后，用户编辑 `.liora/meta.json` 填写 tagline、category、highlights、stack，并把截图放入 `.liora/screenshots/`。

### pull —— 在 Liora 站点拉取项目

```bash
# 从 GitHub 公开仓库拉取（需要更高 API 额度时设置 GITHUB_TOKEN）
python3 scripts/liora_bridge.py pull --source github --repo portico --owner sucls

# 从本地项目拉取（读取其 .liora/ 目录）
python3 scripts/liora_bridge.py pull --source local --path E:/projects/platform/portico
```

行为：按项目名合并进 `data/projects.json`（存在则整体替换，不存在则追加）；不会改动原仓库。
输出会标注 `_source` 为 `.liora` 或 `simplified`（无规范目录时的推断结果）。

### validate —— 校验规范

```bash
python3 scripts/liora_bridge.py validate --path <目标项目根目录>
```

校验 schema、必填字段与截图文件是否存在。

### 书签导航再生成

```bash
python3 scripts/import-bookmarks.py
```

默认过滤内网地址、带端口的 IP 服务、私有/敏感目录与可疑参数；「项目」目录中的内网地址会被排除，这是公开站点的安全红线。

## 简化推断规则（无 `.liora/` 时）

| 字段 | 推断来源 |
|---|---|
| `tagline` | 仓库 description |
| `category` | 从仓库名、topics、language 按关键词匹配（身份安全 / AI / 前端 / 数据库 / 运维 / 后端） |
| `highlights` | README 中 `##` / `###` 标题，跳过「快速开始」等通用段落，最多 5 条 |
| `stack` | language + topics |
| `screenshot` | README 中第一张 `![](https://...)` 图片，或 `docs/screenshots` 目录 |

## 与站点数据流的关系

```
目标项目 .liora/  ──push 生成──▶  项目仓库
目标项目 .liora/  ──pull──────▶  data/projects.json ──▶  项目卡片与详情弹窗
GitHub Actions    ──定时──────▶  data/projects.json ──▶  线上自动同步
本机 Chrome 书签  ──脚本──────▶  data/bookmarks.json ──▶  书签导航模块
```

## 约定与限制

1. 不主动提交代码：push/pull 只改本地文件，git 操作由用户确认后执行。
2. 图片必须使用公开可访问地址或仓库内文件；私有内网图片不会被展示。
3. 每个项目只保留一个 `.liora/meta.json`；截图文件名需与 `screenshots[].file` 完全一致。
4. 白名单在 Liora 仓库的 `.github/workflows/sync-projects.yml` 的 `WHITELIST` 中维护，新增项目需同步加入。
