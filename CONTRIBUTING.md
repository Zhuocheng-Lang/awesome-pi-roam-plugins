# Contributing

Thanks for helping track the Pi Roam plugin ecosystem. Open a pull request that adds or updates an entry in `registry.json`, or an issue if you would rather suggest it.

## Single source of truth (`registry.json`)

[`registry.json`](./registry.json) is the **single source of truth** for plugin entries and categories.

- **Do not edit the Community Plugins lists** (or the Community Plugins sub-items in **Contents**) in `README.md` or `README.zh-CN.md` by hand. They are generated from `registry.json` and CI rejects out-of-sync changes.
- Only edit non-plugin sections (Official Resources, Plugin Collections, Not Pi Roam Plugins, intro text) directly in both READMEs. Keep bullet items in ` - ` (ASCII hyphen, not em/en dash) format with no repeated link targets so `awesome-lint` stays green.
- Schema and consumers: `registry.json` follows `registry.schema.json` (JSON Schema draft 2020-12, `"schemaVersion": 1`). Websites, bots, and MCP servers can read the published JSON directly at <https://raw.githubusercontent.com/Zhuocheng-Lang/awesome-pi-roam-plugins/main/registry.json>.

Tooling uses only built-in Node.js APIs (**Node.js 20+**, zero dependencies — `npm install` is not needed):

```sh
npm run sync    # validate registry.json, sort/format it, and regenerate both READMEs
npm run check   # verify registry.json and both READMEs are in sync (what CI runs)
npm test        # run unit tests
npm run lint:awesome # optional locally after `npm ci`; runs awesome-lint (also enforced in CI)
```

## What belongs here

A repository belongs in the list when it:

1. Is a **Pi Roam plugin**: it contains `plugin.json` and `plugin.ts`, declares its plugin with `plugin("<name>")`, and imports Pi Roam only through `@earendil-works/pi-roam/v1*` (facets `server.ts`, `worker.ts`, `web.tsx` are optional).
2. Targets Pi Roam (`apps/roam` in `earendil-works/pi`), not the Pi coding agent CLI. Extensions with `pi.extensions` in `package.json` or imports of `@earendil-works/pi-coding-agent` do not belong here; put them in [awesome-pi](https://github.com/Zhuocheng-Lang/awesome-pi) instead.
3. Has a README saying what it does, how to install it (`npm:` / `git:` / folder), and which Pi Roam version it was built against.
4. Is not a copy of a built-in plugin without changes, and is not a private or empty repository.

UI shell replacements and other non-plugin experiments can go under **Fun & Experiments** (`fun-experiments`) if their README clearly says what they replace.

## Adding or updating a plugin

1. Open `registry.json` and add or edit an object in the `plugins` array.
2. Provide **both** `description.en` and `description.zh`. If you are not a Chinese speaker, a machine translation is acceptable — mention it in your PR so reviewers can polish it.
3. Run `npm run sync` and commit the updated `registry.json`, `README.md`, and `README.zh-CN.md`.

You do not need to place the object at a specific position or match field order manually: `npm run sync` orders `plugins` by category order (as listed in `categories`) and then by case-insensitive `name` within each category, and formats the JSON canonically.

Example entry (add inside `plugins`, not at the top level):

```json
{
  "name": "pi-roam-example",
  "category": "developer-tools-integrations",
  "url": "https://github.com/octocat/pi-roam-example",
  "author": "octocat",
  "authorUrl": "https://github.com/octocat",
  "description": {
    "en": "Shows an example pane in coding sessions. Built against Pi Roam 1.11.0. No npm release.",
    "zh": "在 coding 会话中显示一个示例面板。基于 Pi Roam 1.11.0 构建，暂无 npm 发布。"
  },
  "install": "pi-roam plugin install git:github.com/octocat/pi-roam-example"
}
```

### Plugin fields

| Field | Required | Rule |
| --- | --- | --- |
| `name` | Yes | Plugin or package name, not a marketing tagline. Unique (case-insensitive). |
| `category` | Yes | One of the `categories[].id` values defined in `registry.json`. |
| `url` | Yes | `https://` URL of the plugin repository or monorepo subfolder. Unique across entries. |
| `author` | Yes | Author handle or name (shown as plain text to avoid repeated profile links). |
| `authorUrl` | Yes | `https://` URL of the author's profile. |
| `authorNote` | No | `{ "en", "zh" }` note shown in parentheses after the author, e.g. `{ "en": "Pi author", "zh": "Pi 作者" }`. |
| `description` | Yes | `{ "en", "zh" }` factual sentences: what it adds, where it runs, Pi Roam version when stated, release status. End with sentence punctuation (`.` or `。`). **Never** put the install command here. |
| `status` | No | Lifecycle status: `active` (default, listed in READMEs) or `archived` (kept in `registry.json` for tooling, but hidden from README lists and category headings). |
| `install` | Yes | Full `pi-roam plugin install ...` command, or `null` if there is no public install command yet. |
| `installLabel` | No | `{ "en", "zh" }` override for the `Install` / `安装` label (e.g. `{ "en": "Install from a local checkout", "zh": "从本地目录安装" }`). Requires a non-null `install`. |

Formatting rules enforced by validation:

- Say **No npm release** / **source only** (and **暂无 npm 发布** / **仅源码**) in `description` when there is no published npm package, and set `install: null` when no working command exists.
- Keep descriptions factual; note the Pi Roam version when the author states one.
- No raw `|` or line breaks inside field values (to keep list-item formatting clean).
- Start English descriptions with an uppercase word (or a quote) and keep bullet separators as ` - ` so `awesome-lint` passes.
- Unknown extra fields are rejected so typos are caught early.

## Editing categories

`categories` in `registry.json` defines category ids, bilingual titles, and display order. If you add or rename a category, update its `id` and `{ "en", "zh" }` names and run `npm run sync`; both Contents lists and section headings update automatically.
