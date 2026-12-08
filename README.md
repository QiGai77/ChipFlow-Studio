# ChipFlow Studio

> **Describe the board, get the firmware.** — an AI-native board & firmware workbench for STM32 engineers.

面向嵌入式工程师的 AI 芯片设计工作台：用自然语言描述需求，由 Agent 完成芯片选型、管脚分配、时钟配置和初始化代码生成；再进入 Studio 像 STM32CubeMX 一样逐个引脚检查和修改。

![ChipFlow Studio 首页](docs/screenshots/home.png)

> ⚠️ 当前是 **前端交互原型**：所有页面使用 `src/lib/demo/` 中的演示数据，Flow 中的 AI 回复是预设文本，尚未接入任何模型或后端。详见 [当前状态](#当前状态--roadmap)。

## 目录

- [简介](#简介)
- [功能特性](#功能特性)
- [截图](#截图)
- [技术栈](#技术栈)
- [快速开始](#快速开始)
- [项目结构](#项目结构)
- [路由表](#路由表)
- [设计系统](#设计系统)
- [当前状态 / Roadmap](#当前状态--roadmap)
- [文档](#文档)

## 简介

ChipFlow Studio 把硬件开发分成两种工作状态：

- **Flow**：以对话为中心，负责讨论需求、芯片选型和方案推理，右侧以 Artifact 形式给出引脚表等结果；
- **Studio**：以工程为中心，类似 VS Code / CubeMX 的工作台，用来检查和修改引脚、时钟和生成的代码。

典型路径是：在首页输入一句需求 → 进入 Flow 得到方案和引脚分配 → 点击 **Open in Studio** 在画布上复核与调整。

## 功能特性

### 首页（`/`）
- 按时间显示问候语，中央是毛玻璃输入框；空闲时自动演示打字示例提示词，用户一操作即停止。
- 4 个快捷需求（LoRa 土壤传感器、BLE 可穿戴、FOC 电机驱动、USB 音频 DAC），一键填入。
- 发送后创建一个新会话并跳转到 Flow（会话保存在浏览器 localStorage）。
- **Recent projects**：文件夹式项目卡片，展示 MCU 型号、进度条和代码片段预览，点击进入对应项目的 Studio。

### Flow — Agent 工作流（`/flow/:id`）
- Claude 风格聊天：左侧会话列表（Today / Yesterday 分组）、中间对话、右侧 Artifact 面板。
- 首条回答包含可展开的推理过程、工具调用卡片（`configure_pins` · Completed）、逐词流式输出、数据手册来源标签（RM0453、DS13293）。
- Artifact 面板显示 STM32WL55JC 引脚图和引脚分配表，并提供 **Open in Studio**。
- 可以继续追问，回复为预设内容（页面底部标注 “Demo · replies are canned”）。
- 窄屏下会话列表和 Artifact 变为抽屉。

### Studio — 引脚 / 时钟 / 代码（`/studio`）
- 顶部面包屑（项目 › 芯片）+ **Pinout / Clock / Code** 三个视图 + “Generate code” 按钮。
- **Pinout**：芯片四周 48 个焊盘的可拖拽、可缩放画布；已分配引脚显示信号标签，点击选中。
- **冲突检测**：PA9 同时被 `TIM1_CH2` 与 `USART1_TX` 占用时高亮为冲突，并在底部 Problems 面板列出（另有 Terminal 标签模拟 `chipflow validate` 输出）。
- **Clock**：时钟树摘要（HSE、PLL 分频、SYSCLK、AHB/APB、LSE、SUBGHZ SPI）。
- **Code**：生成的 `main.c` 初始化代码预览。
- 左侧外设开关（ADC / GPIO / USART2 / SUBGHZ / RTC），右侧 Inspector 可修改所选引脚的 Mode、Pull、Speed、Label。
- 通过 `?project=` 切换演示项目（Smart Irrigation / Drone FC / BLE Tracker）。

### Skills（`/skills`）
- Skill 目录：按 All / Installed / Community 筛选并搜索，Enable / Disable / Install，查看 Skill 详情和 `SKILL.md` 元数据。
- 演示 Skill：Pin Planner、Clock Tree Solver、Low-Power Advisor、HAL Code Gen、Datasheet Q&A、BOM Checker、LoRaWAN Setup。

### MCP（`/mcp`）
- MCP 服务器管理：连接数与工具总数统计、启用/停用、延迟与错误状态（如 `auth expired`）、展开查看工具列表并运行 Test。
- “Add server” 对话框（stdio / http），演示服务器包括 `stm32-cubemx`、`datasheet-rag`、`kicad-bridge`、`jlink-flash`、`octopart`。

### Docs（`/docs`）
- 文档页：左侧文档目录（窄屏为抽屉）、Installation 正文（Prerequisites / Install / Run locally / Next steps）、可切换 npm / pnpm / bun 的代码块、上一页 / 下一页导航。

### ⌘K 命令面板
- 任意页面按 `⌘K` / `Ctrl+K`（或点击顶部 Search）打开，可搜索页面、文档章节和演示项目，↑↓ 选择、Enter 打开、Esc 关闭。

### Skill 中心（`/market`）
- 旧版 23 个 Skill 目录（方案与选型 / 硬件设计 / 生产与验证 / 固件与软件），已换成新样式；不在主导航中，可直接访问该路由。

## 截图

所有截图为 1440×900 浅色主题，位于 [`docs/screenshots/`](docs/screenshots/)。

| | |
|---|---|
| ![首页](docs/screenshots/home.png)<br>**首页** — 对话入口与最近项目 | ![Flow](docs/screenshots/flow.png)<br>**Flow** — Agent 对话与引脚 Artifact |
| ![Studio Pinout](docs/screenshots/studio-pinout.png)<br>**Studio · Pinout** — 引脚画布与 PA9 冲突 | ![Studio Clock](docs/screenshots/studio-clock.png)<br>**Studio · Clock** — 时钟树摘要 |
| ![Studio Code](docs/screenshots/studio-code.png)<br>**Studio · Code** — 生成的 main.c | ![命令面板](docs/screenshots/command-palette.png)<br>**⌘K 命令面板** |
| ![Skills](docs/screenshots/skills.png)<br>**Skills** — Skill 目录 | ![MCP](docs/screenshots/mcp.png)<br>**MCP** — 服务器与工具 |
| ![Docs](docs/screenshots/docs.png)<br>**Docs** — 安装文档 | ![Skill 中心](docs/screenshots/market.png)<br>**Skill 中心** — 23 个 Skill（旧目录页） |

## 技术栈

| 类别 | 选型 |
|---|---|
| 框架 | [Next.js 16](https://nextjs.org/)（App Router，Turbopack）+ React 19 |
| 语言 | TypeScript 5 |
| 样式 | Tailwind CSS v4（设计令牌 / 全局样式）+ 每个页面的 CSS Modules |
| 状态 | Zustand 5（`persist` 中间件持久化 Flow 会话） |
| 组件 | shadcn/ui（Base UI）基础组件、lucide-react 图标 |
| 代码质量 | ESLint 9（`eslint-config-next`） |

`package.json` 中还预装了 Clerk、Monaco Editor、React Flow、react-markdown 等依赖，供 Roadmap 中的功能使用，目前页面尚未引用。

## 快速开始

环境要求：**Node.js ≥ 20.9**（推荐 22 LTS，开发环境为 v22），npm。

```bash
git clone https://github.com/QiGai77/ChipFlow-Studio.git
cd ChipFlow-Studio
npm install

npm run dev        # 开发模式 → http://localhost:3000
```

其他脚本：

```bash
npm run build      # 生产构建
npm run start      # 运行生产构建（需先 build）
npm run lint       # ESLint
npm run typecheck  # TypeScript 类型检查（tsc --noEmit）
```

无需任何环境变量或后端服务。

## 项目结构

```text
ChipFlow-Studio/
├── docs/                         # 产品文档与截图
│   ├── product-spec.md           # 原始产品规格 SPEC v0.1
│   ├── plan.md                   # 重构方案 SPEC v1.0（MVP 范围、验收标准）
│   ├── ui-design.md              # UI 布局与交互规范
│   └── screenshots/              # README 使用的页面截图
├── public/images/                # 首页项目卡片与 Flow Artifact 使用的预览图
├── src/
│   ├── app/                      # Next.js App Router 路由
│   │   ├── layout.tsx            # 根布局与 metadata
│   │   ├── globals.css           # 设计令牌、字体栈、全局样式
│   │   ├── page.tsx              # 首页：问候语、输入框、最近项目
│   │   ├── home.module.css
│   │   ├── flow/[id]/page.tsx    # Flow：会话列表、流式对话、Artifact
│   │   ├── flow/flow.module.css
│   │   ├── studio/               # Studio：Pinout / Clock / Code、外设、Inspector
│   │   ├── skills/               # Skill 目录
│   │   ├── mcp/                  # MCP 服务器管理
│   │   ├── docs/                 # 文档页
│   │   └── market/page.tsx       # 旧版 23 Skill 目录
│   ├── components/
│   │   ├── shell/                # 应用外壳（各页面共用）
│   │   │   ├── AppHeader.tsx     # 全局顶栏：Logo、主导航、Search、头像
│   │   │   ├── CommandPalette.tsx# ⌘K 命令面板
│   │   │   ├── Backdrop.tsx      # 暖白→浅橙渐变背景
│   │   │   ├── AppShell.tsx      # 简单页面外壳（market 使用）
│   │   │   ├── ChipLogo.tsx      # 芯片 Logo
│   │   │   ├── nav.ts            # 主导航定义
│   │   │   └── useToast.tsx      # 轻量 toast
│   │   └── ui/                   # shadcn/ui 基础组件（预留，页面暂未使用）
│   ├── hooks/useHydrated.ts      # 客户端水合判断，避免 SSR 不一致
│   ├── lib/
│   │   ├── demo/                 # 所有页面的演示数据（flow/home/mcp/palette/skills/studio）
│   │   └── utils.ts              # cn() 类名合并
│   └── stores/                   # Zustand
│       ├── sessionStore.ts       # Flow 会话（localStorage: chipflow-sessions）
│       ├── paletteStore.ts       # ⌘K 面板开关
│       └── mcuStore.ts           # 25 款 STM32 MCU 参数表（尚未接入页面）
├── AGENTS.md / CLAUDE.md         # 给 AI 编码助手的项目说明
├── components.json               # shadcn/ui 配置
├── next.config.ts                # 旧路由重定向
└── package.json
```

## 路由表

| 路由 | 页面 | 说明 |
|---|---|---|
| `/` | Projects（首页） | 对话入口、快捷需求、最近项目 |
| `/flow/:id` | Flow | AI 对话 + Artifact；未知 id 回退到第一个示例会话（如 `/flow/lora-soil-sensor`） |
| `/studio` | Studio | Pinout / Clock / Code；`?project=smart-irrigation \| drone-fc \| ble-tracker` |
| `/skills` | Skills | Skill 目录 |
| `/mcp` | MCP | MCP 服务器管理 |
| `/docs` | Docs | 安装文档 |
| `/market` | Skill 中心 | 旧版 23 Skill 目录（不在主导航） |

重定向（`next.config.ts`）：`/dashboard` → `/`，`/studio/:projectId` 与 `/studio/:projectId/:view` → `/studio`。

## 设计系统

- **背景**：静态的暖白 → 浅橙轻微渐变，无图片、无粒子动画。
- **面板**：半透明白色毛玻璃（frosted glass），柔和阴影。
- **文字**：深墨色 `#1f1a17`。
- **强调色**：唯一品牌色 coral `#e0583e`，用于主按钮、选中态、冲突提示。
- **字体**：标题衬线、正文无衬线、代码等宽。设计稿使用 Anthropic Sans / Anthropic Serif，但它们是专有字体，**仓库不附带**；代码只通过 `@font-face local()` 引用本机已安装的版本。未安装时依次回退到 Inter / Source Serif 4 / JetBrains Mono，中文为 PingFang SC / Noto Sans SC，最后是系统字体。构建时不下载任何 webfont。如有授权字体文件，可放在 `public/fonts/`（已 git-ignore）。
- 设计令牌定义在 `src/app/globals.css`，完整布局规范见 [docs/ui-design.md](docs/ui-design.md)。

## 当前状态 / Roadmap

已完成（前端原型）：

- [x] 浅色毛玻璃 UI 与设计令牌
- [x] 全局顶栏与 ⌘K 命令面板
- [x] 首页：对话入口、打字演示、最近项目
- [x] Flow：会话列表、流式回复动画、推理/工具调用/来源、引脚 Artifact（预设回复）
- [x] Studio：可缩放引脚画布、冲突提示、Inspector、Clock / Code 视图（演示数据）
- [x] Skills、MCP、Docs 页面（演示数据）

尚未实现（参考 [docs/plan.md](docs/plan.md) 的 MVP Phase 1 范围）：

- [ ] 接入 Claude API，实现真实的 Agent 推理与流式对话、`/` 斜杠命令触发 Skill
- [ ] STM32 MCU 数据库接入页面（目前仅有 `mcuStore.ts` 中 25 款的静态表）与芯片选型
- [ ] 由真实封装数据渲染的引脚图（LQFP 48/64/100/144）、AI 引脚分配的预览与 Accept / Reject
- [ ] Monaco Editor 代码编辑、代码 Diff 审查
- [ ] `.ioc` 导入 / 导出
- [ ] Clerk 用户认证、后端与数据持久化
- [ ] 深色模式

## 文档

- [docs/product-spec.md](docs/product-spec.md) — 原始产品规格（SPEC v0.1）：定位、命名、功能设想
- [docs/plan.md](docs/plan.md) — 重构方案终稿（SPEC v1.0）：技术栈、布局、Skill 体系、MVP 范围、验收标准
- [docs/ui-design.md](docs/ui-design.md) — Flow / Studio 的最终 UI 布局与交互规范
- [AGENTS.md](AGENTS.md) — 给 AI 编码助手的项目约定

## License

计划以 MIT 协议开源；仓库目前尚未包含 `LICENSE` 文件。
