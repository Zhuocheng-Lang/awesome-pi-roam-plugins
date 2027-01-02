# Awesome Pi Roam Plugins [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

[English](./README.md) | 中文

社区维护的 **Pi Roam** 插件精选列表。Pi Roam 是 Earendil 的 agentic 平台（位于 [earendil-works/pi](https://github.com/earendil-works/pi) 的 `apps/roam`）：每个人在自己的机器上跑一个 Pi 服务，每个会话一个 worker，浏览器界面，其余一切皆插件。

Pi Roam 插件是一个带 `plugin.json` + `plugin.ts` 的仓库或目录（按需再加 `server.ts`、`worker.ts`、`web.tsx` facet），只能从 `@earendil-works/pi-roam/v1*` 导入 API。Pi **coding agent** 的扩展（`pi.extensions` / `ExtensionAPI`）是另一套系统，不能装进 Pi Roam。

```sh
# 在运行中的 Pi 上安装插件源
pi-roam plugin install npm:<name>
pi-roam plugin install git:<url>
pi-roam plugin install <folder>
```

## 目录

- [官方资源](#官方资源)
- [社区插件](#社区插件)
  - [权限与审批](#权限与审批)
  - [开发者工具与集成](#开发者工具与集成)
  - [联网搜索与浏览](#联网搜索与浏览)
  - [本地化](#本地化)
  - [趣味与实验](#趣味与实验)
- [插件合集](#插件合集)
- [不是 Pi Roam 插件](#不是-pi-roam-插件)

## 官方资源

- [Pi Roam 源码](https://github.com/earendil-works/pi/tree/main/apps/roam) - 服务端、`pi-roam` 命令和插件 API。
- [Pi Roam npm 包](https://www.npmjs.com/package/@earendil-works/pi-roam) - 已发布的 `@earendil-works/pi-roam` 包。
- [写一个插件](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md) - 从 `pi-roam plugin new` 到发布 npm。
- [插件配方](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/recipes.md) - 最小插件、带视图的 kind、角色与 tick。
- [内置插件](https://github.com/earendil-works/pi/tree/main/apps/roam/plugins) - 约 45 个第一方插件（`coding`、`files`、`terminals`、`mcp`、`subagents`、`radius`…），也是最好的参考代码。
- [`examples/hello`](https://github.com/earendil-works/pi/tree/main/apps/roam/examples/hello) - `pi-roam plugin new` 生成的脚手架。
- [Pi Roam 概览](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/pi-roam.md) - Pi、place 与 thing、角色、会话、App、插件。

## 社区插件

插件条目统一维护在 `registry.json`（本列表的唯一数据源，格式定义见 [`registry.schema.json`](./registry.schema.json)）。请编辑 `registry.json` 并运行 `npm run sync` 重新生成两份 README 后提交 PR，收录标准与字段说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。收录不代表 Earendil 或本列表的背书；插件会在你的服务端和页面执行代码，安装前请自行审查。

<!-- registry:plugins:start -->

### 权限与审批

- [pi-roam-approvals](https://github.com/badlogic/pi-roam-approvals) - Bash 规则（`allow`、`ask`、`deny`、`otherwise`）与审批：命中 `ask` 的命令会挂起，等人在会话卡片或 Inbox 里回答，跨服务端重启仍有效。README 自称是模式示例而非产品。无 npm 发布，需按本地 release 构建。作者：badlogic（Pi 作者）。

### 开发者工具与集成

- [Agent Profiles](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/agent-profiles) - 为对话和子智能体提供可复用的角色提示词、模型、思考级别、工具白名单与切换策略档案，并为每个主对话保留独立快照和切换历史。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-agent-profiles`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-agent-profiles`。
- [Agent switcher](https://github.com/jluzny/pi-roam-agent-switcher) - 用 Ctrl+Tab 在会话和子智能体之间切换，最近使用的排在最前，然后是需要你的和正在工作的。需要 Pi Roam 1.11 或更高版本。暂无 npm 发布。作者：jluzny。安装：`pi-roam plugin install https://github.com/jluzny/pi-roam-agent-switcher`。
- [artale.isf](https://github.com/arosstale/pi-roam-isf) - 在 coding 侧栏显示工厂的队列：安排新工作、批准或拒绝、马上跑一轮，并查看近循环与循环外的状态。只读工厂的 SQLite 状态，决定和动作调用工厂自己的 CLI。基于 Pi Roam 1.11.0。作者：arosstale。安装：`pi-roam plugin install git:github.com/arosstale/pi-roam-isf`。
- [Ask & Next Steps](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/ask-next) - 在回复下方提供带选项的问题、输入回答、证据与交接卡片，以及投票、密钥、授权、目标、逐段审阅、访谈、偏好、排序和图片标注卡片；还有下一步选项、产物选择与最简 Proceed 审批行。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-ask-next`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-ask-next`。
- [atlas.github](https://github.com/PepijnSenders/pi-roam-plugins/tree/main/github) - 给 coding 会话加 "Pull request" 面板和 chip：当前 PR、checks、reviews、未解决的 review thread；人和 agent 可以 watch 一个 PR，状态变化时收到会话消息。通过会话机器上的 `gh` 读取，不存 token。作者：PepijnSenders。安装：`pi-roam plugin install git:github.com/PepijnSenders/pi-roam-plugins@v0.3.0 --yes`。
- [Auto-resume](https://github.com/jluzny/pi-roam-auto-resume) - 因用量上限、模型过载、服务器错误或连接中断而停止的会话会自动继续：Claude、Codex 和 OpenCode Go 在用量上限重置后继续，其余情况在等待时间逐次增长后重试。可为选定的项目保留 5 小时窗口的最后一部分。需要 Pi Roam 1.11 或更高版本和 `git`。暂无 npm 发布。作者：jluzny。安装：`pi-roam plugin install https://github.com/jluzny/pi-roam-auto-resume`。
- [Caretaker](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/caretaker) - 一些 Pi Roam 小改进：开启后按设定天数永久删除过期的已归档会话，并给不属于项目的会话加上 Sessions 标题和项目缩进。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-caretaker`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-caretaker`。
- [Context Reminder](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/context-reminder) - 当智能体上下文达到你设定的阈值时，提醒主智能体和被遗忘的子智能体收尾、保存进度或交接，避免上下文无限增长。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-context-reminder`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-context-reminder`。
- [Conversation Navigation](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/conversation-navigation) - 为 Pi Roam 提供对话时间线导航、当前对话全文搜索、同步书签与搜索历史，以及带同步草稿暂存的输入框快捷键。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-conversation-navigation`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-conversation-navigation`。
- [Conversation Toolkit](https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/conversation-nav) - 在当前会话中悬停刻度预览对话、搜索消息、添加书签，也可以暂存草稿，先问一个短问题。基于 Pi Roam 1.11.0 构建。作者：jerrywu001。安装：`pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit`。
- [Coordinator](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/coordinator) - 一个不会结束的协调对话：把工作拆成各自独立的会话线程，并在聊天旁显示哪些线程在工作、等待你或已完成。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-coordinator`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-coordinator`。
- [Cubicle](https://github.com/cubicle-hq/pi-roam-cubicle) - 让会话在远程 Linux 虚拟机（Cubicle Box）上运行：Pi 的编码工具、文件浏览器和终端共用同一文件系统，虚拟机上运行的 Web 应用可在聊天旁预览。可在 Pi Roam 中创建、暂停 Box 并为其创建快照。需要 Cubicle 账户（付费服务）。需要 Pi Roam 1.10.0 或更高版本。已发布到 npm：`@cubicle-hq/pi-roam-cubicle`。作者：cubicle-hq。安装：`pi-roam plugin install npm:@cubicle-hq/pi-roam-cubicle`。
- [Decision API](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/decision) - 添加分类器（决策）模型提供方，供其他插件统一调用：就某个状态提出类型化问题（概率、选项或评分），密钥保存在 Pi 的密钥库中。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-decision`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-decision`。
- [GenUI](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/genui) - 在回复下方绘制可交互区块：图表、表格、照片、清单、表单和计算器，用户的回答作为下一条消息返回，并可按项目开关每个区块。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-genui`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-genui`。
- [Idle Compact](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/idle-compact) - 在会话提示词缓存过期前压缩空闲会话，用已缓存的前缀生成摘要，按缓存读取费率计费。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-idle-compact`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-idle-compact`。
- [OpenCode Go Account Manager](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/opencode-go-account-manager) - 管理多个 OpenCode Go 账户：按剩余配额轮换 API 密钥，并在标题栏显示当前配额。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-opencode-go-account-manager`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-opencode-go-account-manager`。
- [pi-roam-ardia](https://github.com/dbachelder/pi-roam-ardia) - 聊天旁的面板，实时显示你自己的 [Ardia](https://ardia.dev) 浏览器标签页（保留登录状态），你和 agent 可以轮流操作。Ardia 可以运行在另一台机器上，通过 Pi Roam 的连接或 SSH 访问。基于 Pi Roam 1.11.0 构建。作者：dbachelder。安装：`pi-roam plugin install npm:@dbachelder/pi-roam-ardia`。
- [pi-roam-automation](https://github.com/badlogic/pi-roam-automation) - 定时或单次唤醒会话 agent 的自动化任务，以其最终回复作为运行报告，在 Coding 侧栏提供 Automations 区块并附带管理任务用的 agent 工具。需要 Pi Roam 1.11 或更高版本。暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install https://github.com/badlogic/pi-roam-automation`。
- [pi-roam-computer-use](https://github.com/badlogic/pi-roam-computer-use) - 实验性的电脑操控与远程桌面：agent 在后台操作 Mac 或 Windows PC 上的应用而不抢占鼠标焦点，人可以从桌面或手机浏览器查看并控制其屏幕。需要 Pi Roam 1.11 或更高版本（同时开多个远程桌面需要高于 1.12 的版本）。仅 GitHub 提供，暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install git:github.com/badlogic/pi-roam-computer-use`。
- [pi-roam-coordinator](https://github.com/badlogic/pi-roam-coordinator) - 实验性的协调者工作区：一个常驻聊天把任务拆分为独立的线程会话，跟踪各线程处于工作中、等待回复还是已完成的状态，限制并发线程数，并把汇报发回主聊天。需要 Pi Roam 1.12 或更高版本。暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install https://github.com/badlogic/pi-roam-coordinator`。
- [pi-roam-discord](https://github.com/badlogic/pi-roam-discord) - Discord 机器人桥接与连接器：把启用的 Discord 频道映射为会话、子讨论串（thread）映射为子 agent，并让 agent 搜索、阅读 Discord 内容，在确认后发帖。需要 Pi Roam 1.13 或更高版本。暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install https://github.com/badlogic/pi-roam-discord`。
- [pi-roam-factory](https://github.com/souliane/pi-roam-factory) - 面向 GitHub 仓库的软件工厂：一个代理把 issue 做成拉取请求，另一个代理审查，然后自动合并，或经你同意后合并。Alpha 版，针对 Pi Roam 1.11.0 开发和测试。暂无 npm 发布。作者：souliane。安装：`pi-roam plugin install git:github.com/souliane/pi-roam-factory`。
- [pi-roam-gondolin](https://github.com/badlogic/pi-roam-gondolin) - 将 Gondolin 沙箱作为会话机器：agent 在本机 Linux micro-VM 内运行，支持文件夹与网络域名白名单，密钥仅以占位符形式注入，仅在发往指定域名的 HTTPS 请求中替换为真实值。agent 通过沙箱使用工具需要 Pi Roam 1.13 或更高版本（1.12 可运行沙箱但无法使用工具）。暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install https://github.com/badlogic/pi-roam-gondolin`。
- [pi-roam-projects](https://github.com/benvinegar/pi-roam-projects) - 你只需与一个 agent 对话，它会把工作拆分成同时运行的线程。需要 Pi Roam 1.12 或更高版本，且运行 Pi Roam 的机器上装有 `git` 和 `npm`；使用拉取请求还需要 `gh`。作者：benvinegar。安装：`pi-roam plugin install git:github.com/benvinegar/pi-roam-projects`。
- [pi-roam-speedometer](https://github.com/prinpal/pi-roam-speedometer) - 显示 AI 回答的生成速度：在会话记录里每条已完成回答的底部显示精确的每秒 Token 数，并在流式生成时于输入框底栏显示实时估算。基于 Pi Roam 1.10.0 构建；暂无 npm 发布。作者：prinpal。安装：`pi-roam plugin install git:github.com/prinpal/pi-roam-speedometer@v0.1.0 --yes`。
- [pi-roam-stats](https://github.com/kapdon/pi-roam-stats) - 会话窗格中的本地使用分析面板：按项目分组的时间线、模型/Token/缓存指标、成本归因、上下文增长、工具与 agent 汇总，以及逐轮检查。基于 Pi Roam 1.10.0 构建；暂无 npm 发布。作者：kapdon。安装：`pi-roam plugin install git:github.com/kapdon/pi-roam-stats@v0.1.0 --yes`。
- [pi-roam-threads](https://github.com/dbachelder/pi-roam-threads) - 侧边栏标签页，把会话分为 Inbox、Working、Snoozed、Settled 和 Archived 几组，支持定时 snooze，并显示每个会话的 pull request（通过会话机器上的 `gh` 读取）。基于 Pi Roam 1.11.0 构建。作者：dbachelder。安装：`pi-roam plugin install npm:@dbachelder/pi-roam-threads`。
- [pi-roam-voice](https://github.com/badlogic/pi-roam-voice) - 会话语音模式：输入框旁的麦克风按钮将语音流式传给本地语音服务并逐句发送识别结果，同时逐句朗读 agent 的回复，支持语音打断。需要 Pi Roam 1.12 或更高版本；接受语音模型许可协议后需下载约 1.1 GB 模型。暂无 npm 发布。作者：badlogic（Pi 作者）。安装：`pi-roam plugin install https://github.com/badlogic/pi-roam-voice`。
- [pi-token-gauge](https://github.com/mikeyobrien/pi-token-gauge) - 在输入框下方实时估算每秒生成的 token 数。回复结束后，用上报的输出 token 数除以浏览器观测到的生成时长；基于 Pi Roam 1.11.0 开发。作者：mikeyobrien。安装：`pi-roam plugin install git:github.com/mikeyobrien/pi-token-gauge`。
- [Plan & OpenSpec](https://github.com/jluzny/pi-roam-plan-openspec) - 查看项目的 PLAN.md 路线图和 OpenSpec 变更、谁在做什么，并可从那里启动下一步。需要 `openspec` 命令。需要 Pi Roam 1.10 或更高版本；已在 1.12 上使用。暂无 npm 发布。作者：jluzny。安装：`pi-roam plugin install https://github.com/jluzny/pi-roam-plan-openspec`。
- [Project Orchestrator](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/project-orchestrator) - 项目编排器：一个长期运行的会话把工作拆成多个子智能体线程并在旁侧面板列出，同时显示每个项目是否在等你。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-project-orchestrator`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-project-orchestrator`。
- [roamkit.skilltree](https://github.com/tomdavenport/pi-roam-skill-tree) - 在首页添加 RPG 风格的技能树，可浏览智能体技能，并将多条指令组合成可编辑的聊天草稿。需要 Pi Roam 所有者账号。已在 Pi Roam 1.12.0 上测试，暂无 npm 发布。作者：tomdavenport。安装：`pi-roam plugin install git:github.com/tomdavenport/pi-roam-skill-tree@v0.2.0`。
- [Service Manager](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/service-manager) - 在会话中运行项目的 Web 服务并在 Service 产物中预览：服务由项目根目录的 .pi-service.json 声明（可自动检测），从会话的 + 下拉菜单打开即可启动并在浏览器视图中查看。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-service-manager`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-service-manager`。
- [Session Highlight](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/session-highlight) - 在编码侧边栏中高亮会话：可选择主题颜色、Phosphor 图标及边框、发光等样式，并用关键词自动规则套用保存的模板。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-session-highlight`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-session-highlight`。
- [session.outline](https://github.com/kanker2/pi-roam-session-outline) - 在对话边缘为你的每条消息显示一条短线：悬停或轻点可预览，点击或再次轻点可跳转到该消息。圆点标记智能体向你提问的轮次。由 jerrywu001 的 Conversation Navigator 精简而来。需要 Pi Roam 1.10 或更高版本。暂无 npm 发布。作者：kanker2。安装：`pi-roam plugin install git:github.com/kanker2/pi-roam-session-outline`。
- [session.side-chat](https://github.com/kanker2/pi-roam-side-chat) - 在对话上方的浮动窗口中提出临时会话，可选择模型和思考等级，并以正在运行的工具调用作为上下文。基于 narumiruna 的 Side Chat。需要 Pi Roam 1.10 或更高版本。暂无 npm 发布。作者：kanker2。安装：`pi-roam plugin install git:github.com/kanker2/pi-roam-side-chat`。
- [session.tags](https://github.com/kanker2/pi-roam-session-tags) - 为会话添加颜色标签，所有能打开该会话的人都能看到相同的标签。带标签的会话会在 Coding 侧边栏中按颜色分组。需要 Pi Roam 1.10 或更高版本。暂无 npm 发布。作者：kanker2。安装：`pi-roam plugin install git:github.com/kanker2/pi-roam-session-tags`。
- [session.tree](https://github.com/kanker2/pi-roam-session-navigation) - 用 /tree 浏览会话、添加标签并创建分支：提供对话大纲、每个分支紧随其分叉条目的完整树，以及按消息、标签和分支末端筛选。可从任意条目继续，或将其作为新会话打开，并附带该文件夹的独立副本。可为离开的分支生成摘要；生成摘要会使用会话的模型，可能产生费用。基于 Alexander01998 的 Session tree 的 fork，树形布局和条目菜单来自 PedroKlein 的 tree。需要 Pi Roam 1.10 或更高版本。暂无 npm 发布。作者：kanker2。安装：`pi-roam plugin install git:github.com/kanker2/pi-roam-session-navigation`。
- [session.tree-side-chat](https://github.com/kanker2/pi-roam-tree-side-chat) - 连接 Session tree 与 Side Chat：可针对树中的任意条目打开临时会话，也可将临时会话转为分支。需要 session.tree、session.side-chat 以及 Pi Roam 1.12 或更高版本。暂无 npm 发布。作者：kanker2。安装：`pi-roam plugin install git:github.com/kanker2/pi-roam-tree-side-chat`。
- [sudoish.ask](https://github.com/sudoish/pi-ask) - 让 agent 以会话卡片而非文字提问：单选、多选、是或否，或书面回答，逐题进行，并标出 agent 推荐的选项。agent 会等待回答，服务端重启后也不丢失。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。作者：sudoish。安装：`pi-roam plugin install git:github.com/sudoish/pi-ask`。
- [sudoish.review](https://github.com/sudoish/pi-review) - 先运行再审查 GitHub 拉取请求：agent 在改动前后实际验证其声称的行为，然后在一个页面上展示风险等级、运行证据、方案评估、示意图和评论，你可以直接在页面上批准、评论或请求修改。支持按仓库添加自己的审查说明；可选的队列会自动处理请求你审查的拉取请求。需要 `git` 和已登录的 `gh`；拉取请求的代码会直接在你的机器上运行，没有沙箱隔离。基于 Pi Roam 1.11.0 构建；暂无 npm 发布。作者：sudoish。安装：`pi-roam plugin install git:github.com/sudoish/pi-review`。
- [sudoish.swarm](https://github.com/sudoish/pi-swarm) - agent 将一项工作拆分为相互独立的方向（待验证的原因、待调研的主题、待实现的方案、待比较的模型，或单个上下文装不下的代码库），在同一会话中为每个方向同时运行一个 agent，并比较结果。启动、检查、重启和停止均由代码而非模型负责；小任务会被拒绝；每个 agent 可在自己的 git 分支上工作。它会自行启动，并可能在未经询问的情况下产生费用，但受规模、时间和金额上限约束。需要 Pi Roam 1.12 或更高版本；暂无 npm 发布。作者：sudoish。安装：`pi-roam plugin install git:github.com/sudoish/pi-swarm`。
- [sudoish.vim](https://github.com/sudoish/pi-vim) - 为页面提供 Vim 按键：普通、插入和可视模式，可在会话和文件中移动的光标，窗格与会话切换，链接提示，以及可绑定任意 Pi 命令的自定义键位文件（保存即生效）。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。作者：sudoish。安装：`pi-roam plugin install git:github.com/sudoish/pi-vim`。
- [Todo](https://github.com/apoapostolov/pi-roam-extensions/tree/main/packages/todo) - 会话级的代理待办清单：任务带状态、取消、排序、清理、依赖和重要标记，显示在输入框上方的胶囊中，悬停展开面板并提供行内操作。需 Pi Roam `^1.12.0`（1.12.0 或更高版本）。已发布为 npm 包 `@apoapostolov/pi-roam-todo`。作者：apoapostolov。安装：`pi-roam plugin install npm:@apoapostolov/pi-roam-todo`。

### 联网搜索与浏览

- [pi-roam-browser](https://github.com/IgorWarzocha/howaboua-agent-stuff/tree/main/roam/plugins/browser) - 通过 CDP 控制 Chromium 浏览器，在对话旁提供实时画面面板，支持代理、隐私和个人三种浏览器配置，并可在登录或验证码时交给人处理。需要 Pi Roam 1.12 或更高版本，以及装有 Chromium 或 Chrome 的机器上 Node.js 22.4 或更高版本。作者：Howaboua。安装：`pi-roam plugin install npm:@howaboua/pi-roam-browser`。
- [pi-roam-codex-web-run](https://github.com/IgorWarzocha/howaboua-agent-stuff/tree/main/roam/plugins/codex-web-run) - 通过 Codex Web Run 和 OpenAI Codex 或 ChatGPT 登录来搜索网页与图片、打开页面、跟随链接和页内查找，任何对话模型都能使用；搜索计入 ChatGPT 订阅额度，搜索模型可选。基于 Pi Roam 1.11.0 构建。作者：Howaboua。安装：`pi-roam plugin install npm:@howaboua/pi-roam-codex-web-run`。
- [pi-roam-power-pack](https://github.com/shariqriazz/pi-roam-power-pack) - 包含六个可单独开关的插件的套件：Firecrawl 联网搜索、JavaScript 渲染抓取和开发者搜索（API 密钥保存在 Pi 的加密密钥库中），以及防 SSRF 的 `fetch` 工具，另有任务列表、上下文压缩、媒体理解和子代理编排插件。需要 Pi Roam 1.10 或更高版本。作者：shariqriazz。安装：`pi-roam plugin install npm:pi-roam-power-pack`。
- [pi-roam-web-access](https://github.com/fu5ha/pi-roam-web-access) - 通过 Agent 工作所在机器上的 `npx` 启动 pi-web-access 的 MCP 服务，在 code mode 中提供 `web_search`、`fetch_content`、`get_search_content` 和 `source_check` 工具，并沿用该机器的 pi-web-access 配置。暂无 npm 发布；需要 Node.js 22.19 或更高版本及 `npx`，以及 Pi Roam 1.10 或更高版本。作者：fu5ha。安装：`pi-roam plugin install git:github.com/fu5ha/pi-roam-web-access`。
- [pi-roam-web-search](https://github.com/PosvdM/pi-roam-web-search) - 给 Agent 提供 `web_search`，主对话使用 Gemini 时还提供 `url_context`，由当前模型供应商自带的搜索工具和登录完成，不需要额外密钥。支持 Anthropic、OpenAI Responses、Azure、Codex 和 Google 协议，不支持 DeepSeek 等 `openai-completions` 模型，也不能用于虚拟模型。需要 Pi Roam 1.10 或更高版本；同一个 npm 包也可作为 Pi 编码 agent 扩展使用。作者：PosvdM。安装：`pi-roam plugin install npm:pi-roam-web-search`。
- [roam-web-search](https://github.com/Eldadkro/roam-web-search) - 在 code mode 中给 Agent 提供 `web_search`、`fetch_content`、`get_search_content` 和 `source_check`，基于 pi-web-access，可用无密钥的 Exa 或 DuckDuckGo、ChatGPT 登录或单独的 API 密钥，并在对话里显示来源卡片。已在 Pi Roam 1.10.0 上测试；暂无 npm 发布，安装前需要克隆仓库并在本地构建。作者：Eldadkro。从本地目录安装：`pi-roam plugin install "$PWD"`。

### 本地化

- [pi-roam-zh-plugin](https://github.com/Howryann/pi-roam-zh-plugin) - 全部内置插件的简体中文（`zh-Hans`）界面翻译（约 3,300 个 key + 43 个 manifest）。作者：Howryann。安装：`pi-roam plugin install npm:pi-roam-zh-plugin`。

### 趣味与实验

- [pi-gamelab](https://github.com/badlogic/pi-gamelab) - "Leo's game lab"：一个 workspace kind，带机器人脸和语音循环，用来生成并打开自包含的 HTML5 游戏，附带儿童安全提示词 starter 和语音服务 thing。仅源码，无公开发布。作者：badlogic（Pi 作者）。
- [pi-roam-odin](https://github.com/ClickPM/pi-roam-odin) - 零分叉实验性原生 UI：在官方 macOS SwiftUI 和 Windows WinUI 3 外壳里用 Odin + WebGPU 渲染，可瞬时切回经典 WebView。它不是标准插件，而是外壳/UI 替换。作者：ClickPM。
- [sudoish.themes](https://github.com/sudoish/pi-themes) - 在 Pi 自带的主题列表（设置和命令菜单）中加入四款深色主题：Babi（近黑底色配粉色与薄荷绿）、Gruvbox Dark、Dracula 和 One Dark。为此它会替换设置中的选项行。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。作者：sudoish。安装：`pi-roam plugin install git:github.com/sudoish/pi-themes`。

<!-- registry:plugins:end -->

## 插件合集

- [PepijnSenders/pi-roam-plugins](https://github.com/PepijnSenders/pi-roam-plugins) - 自托管环境自用并原样分享的插件，目前包含 `atlas.github`。
- [jluzny/pi-roam-plugins](https://github.com/jluzny/pi-roam-plugins) - Alerts、Early compaction、Free answer 和 Web tools 一次安装：其他作者的插件加上小幅改动。不要与原始的 Early compaction、Free answer 或 Web tools 同时安装：它们共用插件名。

## 不是 Pi Roam 插件

用了 "pi" 和 "roam" 但面向其它东西的仓库：

- [avnsiva/pi-roam-hooks](https://github.com/avnsiva/pi-roam-hooks)（npm `pi-roam-code`）— 是 **pi-coding-agent** 扩展（`pi.extensions` + `@earendil-works/pi-coding-agent`），不是 Pi Roam 插件。
- [`@roam-agent/roam`](https://www.npmjs.com/package/@roam-agent/roam) - 给 Pi coding agent CLI 用的 "roam override layer"，与 Pi Roam 无关。
- [`pi-roam`](https://www.npmjs.com/package/pi-roam) - w-winter 的 dot314 仓库里已废弃的 **pi-coding-agent** 扩展（tmux 会话接管），与 Pi Roam 无关。
- [KjetilTeigen/PiRoam](https://github.com/KjetilTeigen/PiRoam) - 在 WLAN Pi 上监控 iPhone Wi-Fi 漫游的项目，无关。

## 参与贡献

插件条目统一维护在 [`registry.json`](./registry.json)（本列表的唯一数据源，格式定义见 [`registry.schema.json`](./registry.schema.json)）。请编辑 `registry.json` 并运行 `npm run sync` 重新生成两份 README 后提交 PR，收录标准与字段说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。收录不代表 Earendil 或本列表的背书；插件会在你的服务端和页面执行代码，安装前请自行审查。
