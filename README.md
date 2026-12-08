# ChipFlow Studio

> AI-Native 芯片设计工作流平台 — 像 Claude Code 一样智能、像 STM32CubeMX 一样严谨

面向嵌入式工程师的 AI 驱动硬件开发工作台。自然语言描述需求，Agent 自动完成芯片选型、管脚分配、原理图设计和固件生成。

## 技术栈

- **前端**: Next.js 16 + TypeScript + TailwindCSS v4 + Shadcn/ui + Zustand
- **AI**: Claude API（Agent 推理）+ 23 个内置 Skill
- **设计系统**: Warm Paper 暖色调 (#faf9f5) + Coral 珊瑚品牌色 (#e0583e)

## 快速开始

```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 问候语 + 玻璃输入框 + 建议芯片 + 文件夹式项目卡片；发送即进入 Flow |
| `/flow/:id` | Flow 对话 | Claude 风格 AI 聊天，右侧 Artifact 预览引脚图，可 Open in Studio |
| `/studio` | Studio 画布 | VS Code 风格工程编辑，引脚图 + 代码 + 检查器 |
| `/skills` | Skills | Skill 目录 |
| `/mcp` | MCP | MCP 服务器管理 |
| `/docs` | Docs | 文档 |
| `/market` | Skill 中心 | 旧目录页（已换新样式） |

`/dashboard` 重定向到 `/`，`/studio/:id/:view` 重定向到 `/studio`。

## UI redesign（redesign/cinematic-glass）

浅色玻璃风格：纯净的暖白到浅橙轻微渐变背景（静态，无图片、无粒子），半透明白色毛玻璃面板配深墨色文字，唯一强调色 coral `#e0583e`。全局 ⌘K 命令面板。

| Home | Flow | Studio |
|---|---|---|
| ![](doc/screenshots/home_desktop.png) | ![](doc/screenshots/flow_desktop.png) | ![](doc/screenshots/studio_desktop.png) |
| **Skills** | **MCP** | **Docs** |
| ![](doc/screenshots/skills_desktop.png) | ![](doc/screenshots/mcp_desktop.png) | ![](doc/screenshots/docs_desktop.png) |

运行：`npm install && npm run dev`，打开 http://localhost:3000 。

字体：Anthropic Sans / Serif 是专有字体，仓库不附带。代码只通过 `@font-face local()` 引用本机已安装的字体；授权字体文件可放 `public/fonts/`（已 gitignore）。未安装时回退 Inter / Source Serif 4 / JetBrains Mono / PingFang SC / Noto Sans SC。

## MVP 状态

- [x] 设计令牌系统（30+ CSS 变量，浅色/深色双模式）
- [x] 28 款 STM32 MCU 数据库（F0-H7, G0-G4, L0-L5, U5, WB, WL）
- [x] Flow 模式（AI 对话 + 权限模式选择器）
- [x] Studio 模式（项目树 + 多 Tab 画布 + AI 侧栏 + Output 抽屉）
- [x] Landing Page + Dashboard + Skill 中心
- [x] 3 个 Zustand Store（UI, MCU, Project）
- [ ] 引脚可视化 SVG（Round 5）
- [ ] Monaco Editor 代码编辑
- [ ] Claude API 实时集成
- [ ] Clerk 用户认证

## 文档

- [SPEC v0.1](doc/ChipFlow-Studio-SPEC.md) — 原始产品规格
- [UI Design](doc/UI_Design.md) — 完整 UI 布局与交互规范
- [Plan v1.0](doc/Plan.md) — 重构方案终稿

## License

MIT
