# Awesome Pi Roam Plugins [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

[English](./README.md) | [中文](./README.zh-CN.md)

A curated list of community plugins for **Pi Roam**, Earendil's experimental agentic platform (`apps/roam` in [earendil-works/pi](https://github.com/earendil-works/pi)). Pi Roam runs one Pi per person: a server on your machine, one worker per session, a browser UI, and plugins for everything else.

> **Status: pre-release.** `@earendil-works/pi-roam` is published on npm (latest 1.11.0, 2026-12-21), but most plugins were written in December 2026 against Pi Roam 1.10.0 or 1.11.0, and the plugin API can break between builds. Treat every entry as experimental.

A Pi Roam plugin is a repository or folder with `plugin.json` + `plugin.ts` (plus `server.ts`, `worker.ts`, `web.tsx` facets as needed) that imports only from `@earendil-works/pi-roam/v1*`. Pi **coding agent** extensions (`pi.extensions` / `ExtensionAPI`) are a different system and do not load in Pi Roam.

```sh
# install a plugin source on the running Pi
pi-roam plugin install npm:<name>
pi-roam plugin install git:<url>
pi-roam plugin install <folder>
```

## Contents

- [Official Resources](#official-resources)
- [Community Plugins](#community-plugins)
  - [Approvals & Safety](#approvals--safety)
  - [Developer Tools & Integrations](#developer-tools--integrations)
  - [Networking & Hosting](#networking--hosting)
  - [Localization](#localization)
  - [Fun & Experiments](#fun--experiments)
- [Plugin Collections](#plugin-collections)
- [Not Pi Roam Plugins](#not-pi-roam-plugins)
- [Contributing](#contributing)

## Official Resources

- [Pi Roam source](https://github.com/earendil-works/pi/tree/main/apps/roam) — server, `pi-roam` command, and the plugin API.
- [Pi Roam on npm](https://www.npmjs.com/package/@earendil-works/pi-roam) — the published `@earendil-works/pi-roam` package.
- [Writing a plugin](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/writing-plugins.md) — from `pi-roam plugin new` to an npm publish.
- [Plugin recipes](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/recipes.md) — smallest plugin, a kind with a view, roles and ticks.
- [Built-in plugins](https://github.com/earendil-works/pi/tree/main/apps/roam/plugins) — ~45 first-party plugins (`coding`, `files`, `terminals`, `mcp`, `subagents`, `radius`, …) and the best reference code.
- [`examples/hello`](https://github.com/earendil-works/pi/tree/main/apps/roam/examples/hello) — the scaffold `pi-roam plugin new` writes.
- [Pi Roam overview](https://github.com/earendil-works/pi/blob/main/apps/roam/docs/pi-roam.md) — Pi, places and things, roles, sessions, apps, plugins.

## Community Plugins

### Approvals & Safety

| Plugin | Author | What it does |
| --- | --- | --- |
| [pi-roam-approvals](https://github.com/badlogic/pi-roam-approvals) | [badlogic](https://github.com/badlogic) (Pi author) | Bash rules (`allow`, `ask`, `deny`, `otherwise`) and approvals: an `ask` command parks until a person answers on the request card or in the Inbox, across server restarts. README calls it an example of a pattern more than a product. No npm release; built against a local release. |

### Developer Tools & Integrations

| Plugin | Author | What it does |
| --- | --- | --- |
| [artale.isf](https://github.com/arosstale/pi-roam-isf) | [arosstale](https://github.com/arosstale) | The factory’s queue in the coding rail: queue work, approve or reject it, run a pass, and see the near loop and the out-of-loop contract. Reads the factory’s SQLite state read-only; decisions and actions run the factory’s own CLI. Built against Pi Roam 1.11.0. Install: `pi-roam plugin install git:github.com/arosstale/pi-roam-isf` |
| [atlas.github](https://github.com/PepijnSenders/pi-roam-plugins) | [PepijnSenders](https://github.com/PepijnSenders) | A "Pull request" pane and chip in a coding session: current PR, checks, reviews, unresolved threads; agents and people can watch a PR and get messaged on changes. Uses `gh` on the session's machine, stores no token. Install: `pi-roam plugin install git:github.com/PepijnSenders/pi-roam-plugins@v0.3.0 --yes` |
| [Conversation Toolkit](https://github.com/jerrywu001/pi-roam-plugins/tree/main/packages/conversation-nav) | [jerrywu001](https://github.com/jerrywu001) | Preview turns on a timeline, search and bookmark messages in the current conversation, or stash a draft to ask a quick question. Built against Pi Roam 1.11.0. Install: `pi-roam plugin install npm:@wc57242263/pi-roam-conversation-toolkit` |
| [pi-roam-ardia](https://github.com/dbachelder/pi-roam-ardia) | [dbachelder](https://github.com/dbachelder) | A pane beside the chat with a live tab of your own [Ardia](https://ardia.dev) browser, sign-ins included, which you and the agent take turns using. Ardia can run on another machine, reached through Pi Roam's connection or SSH. Built against Pi Roam 1.11.0. Install: `pi-roam plugin install npm:@dbachelder/pi-roam-ardia` |
| [pi-roam-factory](https://github.com/souliane/pi-roam-factory) | [souliane](https://github.com/souliane) | A software factory for your GitHub repositories: one agent turns an issue into a pull request, another reviews it, and it merges by itself or after your yes. Alpha, made for and tested with Pi Roam 1.11.0. No npm release; install: `pi-roam plugin install git:github.com/souliane/pi-roam-factory`. |
| [pi-roam-speedometer](https://github.com/prinpal/pi-roam-speedometer) | [prinpal](https://github.com/prinpal) | Shows how fast each AI answer is generated: the exact tokens-per-second rate under each finished reply in the transcript, and a live estimate in the composer footer while it streams. Built against Pi Roam 1.10.0; no npm release. Install: `pi-roam plugin install git:github.com/prinpal/pi-roam-speedometer@v0.1.0 --yes` |
| [pi-roam-stats](https://github.com/kapdon/pi-roam-stats) | [kapdon](https://github.com/kapdon) | A local-first usage dashboard in the session pane: project-grouped timelines, model/token/cache metrics, cost attribution, context growth, tool and agent rollups, and turn-level inspection. Built against Pi Roam 1.10.0; no npm release. Install: `pi-roam plugin install git:github.com/kapdon/pi-roam-stats@v0.1.0 --yes` |
| [pi-roam-threads](https://github.com/dbachelder/pi-roam-threads) | [dbachelder](https://github.com/dbachelder) | A sidebar tab that groups sessions into Inbox, Working, Snoozed, Settled and Archived, with snooze times and each session's pull requests (read through `gh` on the session's machine). Built against Pi Roam 1.11.0. Install: `pi-roam plugin install npm:@dbachelder/pi-roam-threads` |
| [pi-token-gauge](https://github.com/mikeyobrien/pi-token-gauge) | [mikeyobrien](https://github.com/mikeyobrien) | Shows estimated live tokens/s in the composer, then reported output tokens divided by the time the browser observed. Built against Pi Roam 1.11.0; install with `pi-roam plugin install git:github.com/mikeyobrien/pi-token-gauge`. |
| [sudoish.ask](https://github.com/sudoish/pi-ask) | [sudoish](https://github.com/sudoish) | Agents ask their questions as a card in the chat instead of text: pick one, pick several, yes or no, or a written answer, one question after another, with the agent's recommendation marked. The agent waits for the answers, across restarts too. Tested on Pi Roam 1.10 and 1.11; no npm release. Install: `pi-roam plugin install git:github.com/sudoish/pi-ask` |
| [sudoish.vim](https://github.com/sudoish/pi-vim) | [sudoish](https://github.com/sudoish) | Vim keys for the page: normal, insert and visual mode, a cursor in conversations and files, pane and session movement, link hints, and your own keymap over any Pi command, in a file that applies on save. Tested on Pi Roam 1.10 and 1.11; no npm release. Install: `pi-roam plugin install git:github.com/sudoish/pi-vim` |

### Networking & Hosting

| Plugin | Author | What it does |
| --- | --- | --- |
| [pi-public-address](https://github.com/badlogic/pi-public-address) | [badlogic](https://github.com/badlogic) (Pi author) | Lets a Pi behind a reverse proxy or tunnel accept its public `Host` names (Pi's HTTP server refuses unknown hosts). Seeds a "Public address" thing whose Settings list the allowed names. Install from a local checkout: `pi-roam plugin install /path/to/pi-public-address` |

### Localization

| Plugin | Author | What it does |
| --- | --- | --- |
| [pi-roam-zh-plugin](https://github.com/Howryann/pi-roam-zh-plugin) | [Howryann](https://github.com/Howryann) | Simplified Chinese (`zh-Hans`) UI translation for all built-in plugins (~3,300 keys + 43 manifests). Install: `pi-roam plugin install npm:pi-roam-zh-plugin` |

### Fun & Experiments

| Plugin | Author | What it does |
| --- | --- | --- |
| [pi-gamelab](https://github.com/badlogic/pi-gamelab) | [badlogic](https://github.com/badlogic) (Pi author) | "Leo's game lab": a workspace kind with a robot face and voice loop that makes and opens self-contained HTML5 games, with a kid-safety instructions starter and a speech service thing. Source only; no public release. |
| [pi-roam-odin](https://github.com/ClickPM/pi-roam-odin) | [ClickPM](https://github.com/ClickPM) | Experimental zero-fork native UI for Pi Roam: Odin + WebGPU rendering inside the official macOS SwiftUI and Windows WinUI 3 shells, with instant switching to the classic WebView. Not a standard plugin; a shell/UI replacement. |
| [sudoish.themes](https://github.com/sudoish/pi-themes) | [sudoish](https://github.com/sudoish) | Four dark themes in Pi's own Theme list, in the settings and the command menu: Babi (pink and mint on near-black), Gruvbox Dark, Dracula and One Dark. It replaces the settings' choice rows to add them. Tested on Pi Roam 1.10 and 1.11; no npm release. Install: `pi-roam plugin install git:github.com/sudoish/pi-themes` |

## Plugin Collections

- [PepijnSenders/pi-roam-plugins](https://github.com/PepijnSenders/pi-roam-plugins) — self-hosted setup's plugins, shared as-is; currently `atlas.github`.

## Not Pi Roam Plugins

Repositories that use "pi" and "roam" but target other things:

- [avnsiva/pi-roam-hooks](https://github.com/avnsiva/pi-roam-hooks) (npm `pi-roam-code`) — a **pi-coding-agent** extension (`pi.extensions` + `@earendil-works/pi-coding-agent`), not a Pi Roam plugin.
- [`@roam-agent/roam`](https://www.npmjs.com/package/@roam-agent/roam) — a "roam override layer" for the Pi coding agent CLI; unrelated to Pi Roam.
- [`pi-roam`](https://www.npmjs.com/package/pi-roam) — a deprecated **pi-coding-agent** extension from w-winter's dot314 repository (tmux handoff); unrelated to Pi Roam.
- [KjetilTeigen/PiRoam](https://github.com/KjetilTeigen/PiRoam) — iPhone Wi-Fi roaming monitor on a WLAN Pi; unrelated.

## Contributing

Open a pull request or issue with a plugin that meets the criteria in [CONTRIBUTING.md](./CONTRIBUTING.md). Inclusion is not endorsement by Earendil or by this list; verify a plugin before installing it on your Pi, since plugins run code on your server and page.
