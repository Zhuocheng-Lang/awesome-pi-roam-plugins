# Contributing

Thanks for helping track the Pi Roam plugin ecosystem. Open a pull request that adds one plugin, or an issue if you would rather suggest it.

## What belongs here

A repository belongs in the list when it:

1. Is a **Pi Roam plugin**: it contains `plugin.json` and `plugin.ts`, declares its plugin with `plugin("<name>")`, and imports Pi Roam only through `@earendil-works/pi-roam/v1*` (facets `server.ts`, `worker.ts`, `web.tsx` are optional).
2. Targets Pi Roam (`apps/roam` in `earendil-works/pi`), not the Pi coding agent CLI. Extensions with `pi.extensions` in `package.json` or imports of `@earendil-works/pi-coding-agent` do not belong here; put them in [awesome-pi](https://github.com/Zhuocheng-Lang/awesome-pi) instead.
3. Has a README saying what it does, how to install it (`npm:` / `git:` / folder), and which Pi Roam version it was built against.
4. Is not a copy of a built-in plugin without changes, and is not a private or empty repository.

UI shell replacements and other non-plugin experiments can go under **Fun & Experiments** if their README clearly says what they replace.

## Formatting

Add an entry to the matching section of both `README.md` and `README.zh-CN.md`, keeping the tables in alphabetical order within a section:

```markdown
| [name](https://github.com/owner/repo) | [owner](https://github.com/owner) | One or two sentences: what it adds, where it runs, install command if it is not obvious. |
```

- Use the plugin or package name as the entry name, not a marketing tagline.
- Say **No npm release** or **source only** when there is no published install path yet.
- Keep descriptions factual; note the Pi Roam version when the author states one.

## Status

The Pi Roam plugin API is still pre-release. If you find an entry that no longer loads or has moved, open an issue or a PR removing it.
