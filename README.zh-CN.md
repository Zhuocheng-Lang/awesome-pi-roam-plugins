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
  - [网络与托管](#网络与托管)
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

| 插件                                                                 | 作者              | 作用                                                                                                                                     |
| ------------------------------------------------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [pi-roam-approvals](https://github.com/badlogic/pi-roam-approvals) | badlogic（Pi 作者） | Bash 规则（`allow`、`ask`、`deny`、`otherwise`）与审批：命中 `ask` 的命令会挂起，等人在会话卡片或 Inbox 里回答，跨服务端重启仍有效。README 自称是模式示例而非产品。无 npm 发布，需按本地 release 构建。 |

### 开发者工具与集成

| 插件                                                                                                        | 作者            | 作用                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [artale.isf](https://github.com/arosstale/pi-roam-isf)                                                    | arosstale     | 在 coding 侧栏显示工厂的队列：安排新工作、批准或拒绝、马上跑一轮，并查看近循环与循环外的状态。只读工厂的 SQLite 状态，决定和动作调用工厂自己的 CLI。基于 Pi Roam 1.11.0。安装：`pi-roam plugin install git:github.com/arosstale/pi-roam-isf`                                                           |
| [atlas.github](https://github.com/PepijnSenders/pi-roam-plugins/tree/main/github)                         | PepijnSenders | 给 coding 会话加 "Pull request" 面板和 chip：当前 PR、checks、reviews、未解决的 review thread；人和 agent 可以 watch 一个 PR，状态变化时收到会话消息。通过会话机器上的 `gh` 读取，不存 token。安装：`pi-roam plugin install git:github.com/PepijnSenders/pi-roam-plugins@v0.3.0 --yes` |
| [Conversation Toolkit](https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/conversation-nav) | jerrywu001    | 在当前会话中悬停刻度预览对话、搜索消息、添加书签，也可以暂存草稿，先问一个短问题。基于 Pi Roam 1.11.0 构建。安装：`pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit`                                                                                           |
| [pi-roam-ardia](https://github.com/dbachelder/pi-roam-ardia)                                              | dbachelder    | 聊天旁的面板，实时显示你自己的 [Ardia](https://ardia.dev) 浏览器标签页（保留登录状态），你和 agent 可以轮流操作。Ardia 可以运行在另一台机器上，通过 Pi Roam 的连接或 SSH 访问。基于 Pi Roam 1.11.0 构建。安装：`pi-roam plugin install npm:@dbachelder/pi-roam-ardia`                                |
| [pi-roam-factory](https://github.com/souliane/pi-roam-factory)                                            | souliane      | 面向 GitHub 仓库的软件工厂：一个代理把 issue 做成拉取请求，另一个代理审查，然后自动合并，或经你同意后合并。Alpha 版，针对 Pi Roam 1.11.0 开发和测试。暂无 npm 发布。安装：`pi-roam plugin install git:github.com/souliane/pi-roam-factory`                                                       |
| [pi-roam-speedometer](https://github.com/prinpal/pi-roam-speedometer)                                     | prinpal       | 显示 AI 回答的生成速度：在会话记录里每条已完成回答的底部显示精确的每秒 Token 数，并在流式生成时于输入框底栏显示实时估算。基于 Pi Roam 1.10.0 构建；暂无 npm 发布。安装：`pi-roam plugin install git:github.com/prinpal/pi-roam-speedometer@v0.1.0 --yes`                                             |
| [pi-roam-stats](https://github.com/kapdon/pi-roam-stats)                                                  | kapdon        | 会话窗格中的本地使用分析面板：按项目分组的时间线、模型/Token/缓存指标、成本归因、上下文增长、工具与 agent 汇总，以及逐轮检查。基于 Pi Roam 1.10.0 构建；暂无 npm 发布。安装：`pi-roam plugin install git:github.com/kapdon/pi-roam-stats@v0.1.0 --yes`                                                |
| [pi-roam-threads](https://github.com/dbachelder/pi-roam-threads)                                          | dbachelder    | 侧边栏标签页，把会话分为 Inbox、Working、Snoozed、Settled 和 Archived 几组，支持定时 snooze，并显示每个会话的 pull request（通过会话机器上的 `gh` 读取）。基于 Pi Roam 1.11.0 构建。安装：`pi-roam plugin install npm:@dbachelder/pi-roam-threads`                                    |
| [pi-token-gauge](https://github.com/mikeyobrien/pi-token-gauge)                                           | mikeyobrien   | 在输入框下方实时估算每秒生成的 token 数。回复结束后，用上报的输出 token 数除以浏览器观测到的生成时长；基于 Pi Roam 1.11.0 开发。安装：`pi-roam plugin install git:github.com/mikeyobrien/pi-token-gauge`                                                                             |
| [sudoish.ask](https://github.com/sudoish/pi-ask)                                                          | sudoish       | 让 agent 以会话卡片而非文字提问：单选、多选、是或否，或书面回答，逐题进行，并标出 agent 推荐的选项。agent 会等待回答，服务端重启后也不丢失。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。安装：`pi-roam plugin install git:github.com/sudoish/pi-ask`                                                   |
| [sudoish.vim](https://github.com/sudoish/pi-vim)                                                          | sudoish       | 为页面提供 Vim 按键：普通、插入和可视模式，可在会话和文件中移动的光标，窗格与会话切换，链接提示，以及可绑定任意 Pi 命令的自定义键位文件（保存即生效）。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。安装：`pi-roam plugin install git:github.com/sudoish/pi-vim`                                                   |

### 网络与托管

| 插件                                                                 | 作者              | 作用                                                                                                                                                                       |
| ------------------------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [pi-public-address](https://github.com/badlogic/pi-public-address) | badlogic（Pi 作者） | 让位于反向代理或隧道后的 Pi 接受公网 `Host` 名（Pi 的 HTTP 服务默认拒绝未知 Host）。在 Pi 上创建一个 "Public address" thing，在 Settings 里维护允许的域名。从本地目录安装：`pi-roam plugin install /path/to/pi-public-address` |

### 本地化

| 插件                                                                 | 作者       | 作用                                                                                                          |
| ------------------------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------------- |
| [pi-roam-zh-plugin](https://github.com/Howryann/pi-roam-zh-plugin) | Howryann | 全部内置插件的简体中文（`zh-Hans`）界面翻译（约 3,300 个 key + 43 个 manifest）。安装：`pi-roam plugin install npm:pi-roam-zh-plugin` |

### 趣味与实验

| 插件                                                      | 作者              | 作用                                                                                                                                                                                               |
| ------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [pi-gamelab](https://github.com/badlogic/pi-gamelab)    | badlogic（Pi 作者） | "Leo's game lab"：一个 workspace kind，带机器人脸和语音循环，用来生成并打开自包含的 HTML5 游戏，附带儿童安全提示词 starter 和语音服务 thing。仅源码，无公开发布。                                                                                      |
| [pi-roam-odin](https://github.com/ClickPM/pi-roam-odin) | ClickPM         | 零分叉实验性原生 UI：在官方 macOS SwiftUI 和 Windows WinUI 3 外壳里用 Odin + WebGPU 渲染，可瞬时切回经典 WebView。它不是标准插件，而是外壳/UI 替换。                                                                                        |
| [sudoish.themes](https://github.com/sudoish/pi-themes)  | sudoish         | 在 Pi 自带的主题列表（设置和命令菜单）中加入四款深色主题：Babi（近黑底色配粉色与薄荷绿）、Gruvbox Dark、Dracula 和 One Dark。为此它会替换设置中的选项行。已在 Pi Roam 1.10 和 1.11 上测试；暂无 npm 发布。安装：`pi-roam plugin install git:github.com/sudoish/pi-themes` |

<!-- registry:plugins:end -->

## 插件合集

- [PepijnSenders/pi-roam-plugins](https://github.com/PepijnSenders/pi-roam-plugins) - 自托管环境自用并原样分享的插件，目前包含 `atlas.github`。

## 不是 Pi Roam 插件

用了 "pi" 和 "roam" 但面向其它东西的仓库：

- [avnsiva/pi-roam-hooks](https://github.com/avnsiva/pi-roam-hooks)（npm `pi-roam-code`）— 是 **pi-coding-agent** 扩展（`pi.extensions` + `@earendil-works/pi-coding-agent`），不是 Pi Roam 插件。
- [`@roam-agent/roam`](https://www.npmjs.com/package/@roam-agent/roam) - 给 Pi coding agent CLI 用的 "roam override layer"，与 Pi Roam 无关。
- [`pi-roam`](https://www.npmjs.com/package/pi-roam) - w-winter 的 dot314 仓库里已废弃的 **pi-coding-agent** 扩展（tmux 会话接管），与 Pi Roam 无关。
- [KjetilTeigen/PiRoam](https://github.com/KjetilTeigen/PiRoam) - 在 WLAN Pi 上监控 iPhone Wi-Fi 漫游的项目，无关。

## 参与贡献

插件条目统一维护在 [`registry.json`](./registry.json)（本列表的唯一数据源，格式定义见 [`registry.schema.json`](./registry.schema.json)）。请编辑 `registry.json` 并运行 `npm run sync` 重新生成两份 README 后提交 PR，收录标准与字段说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。收录不代表 Earendil 或本列表的背书；插件会在你的服务端和页面执行代码，安装前请自行审查。
