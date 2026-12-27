import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import {
  CATEGORY_REQUIRED_FIELDS,
  LOCALES,
  PLUGINS_END,
  PLUGINS_START,
  PLUGIN_OPTIONAL_FIELDS,
  PLUGIN_REQUIRED_FIELDS,
  formatRegistryJson,
  githubAnchor,
  renderPluginItem,
  sortPlugins,
  syncRepository,
  validateRegistry,
} from '../scripts/registry.mjs';

const repoRoot = fileURLToPath(new URL('..', import.meta.url));
const schema = JSON.parse(fs.readFileSync(path.join(repoRoot, 'registry.schema.json'), 'utf8'));

function loadRepoRegistry() {
  return JSON.parse(fs.readFileSync(path.join(repoRoot, 'registry.json'), 'utf8'));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// Minimal JSON Schema (draft 2020-12 subset) evaluator covering every keyword used in registry.schema.json.
function matchesType(type, value) {
  switch (type) {
    case 'object': return value !== null && typeof value === 'object' && !Array.isArray(value);
    case 'array': return Array.isArray(value);
    case 'string': return typeof value === 'string';
    case 'integer': return Number.isInteger(value);
    case 'null': return value === null;
    default: throw new Error(`Unsupported schema type in test evaluator: ${type}`);
  }
}

function checkJsonSchema(value, subSchema, rootSchema = schema, at = '$') {
  if (subSchema.$ref) {
    const target = subSchema.$ref
      .replace(/^#\//, '')
      .split('/')
      .reduce((node, segment) => node?.[segment], rootSchema);
    assert.ok(target, `Unresolvable $ref ${subSchema.$ref}`);
    return checkJsonSchema(value, target, rootSchema, at);
  }

  const errors = [];
  if ('const' in subSchema && JSON.stringify(value) !== JSON.stringify(subSchema.const)) {
    errors.push(`${at}: expected const ${JSON.stringify(subSchema.const)}`);
  }
  if (Array.isArray(subSchema.enum) && !subSchema.enum.includes(value)) {
    errors.push(`${at}: expected one of enum ${JSON.stringify(subSchema.enum)}`);
  }

  if (subSchema.type) {
    const types = Array.isArray(subSchema.type) ? subSchema.type : [subSchema.type];
    if (!types.some(type => matchesType(type, value))) {
      errors.push(`${at}: expected type ${types.join(' | ')}`);
      return errors;
    }
  }

  if (typeof value === 'string') {
    if (subSchema.minLength !== undefined && value.length < subSchema.minLength) {
      errors.push(`${at}: shorter than minLength ${subSchema.minLength}`);
    }
    if (subSchema.pattern !== undefined && !new RegExp(subSchema.pattern, 'u').test(value)) {
      errors.push(`${at}: does not match pattern ${subSchema.pattern}`);
    }
  }

  if (Array.isArray(value)) {
    if (subSchema.minItems !== undefined && value.length < subSchema.minItems) {
      errors.push(`${at}: fewer than minItems ${subSchema.minItems}`);
    }
    if (subSchema.items) {
      value.forEach((item, index) => {
        errors.push(...checkJsonSchema(item, subSchema.items, rootSchema, `${at}[${index}]`));
      });
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const field of subSchema.required ?? []) {
      if (!(field in value)) errors.push(`${at}: missing required field "${field}"`);
    }
    for (const [key, child] of Object.entries(value)) {
      if (subSchema.properties && key in subSchema.properties) {
        errors.push(...checkJsonSchema(child, subSchema.properties[key], rootSchema, `${at}.${key}`));
      } else if (subSchema.additionalProperties === false) {
        errors.push(`${at}: additional property "${key}" is not allowed`);
      }
    }
  }

  return errors;
}

function makeTempRepo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'awesome-pi-roam-registry-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const file of ['registry.json', 'README.md', 'README.zh-CN.md']) {
    fs.copyFileSync(path.join(repoRoot, file), path.join(dir, file));
  }
  return dir;
}

test('checked-in registry.json is valid, canonical, and READMEs are in sync', () => {
  const raw = fs.readFileSync(path.join(repoRoot, 'registry.json'), 'utf8');
  const registry = loadRepoRegistry();
  assert.deepEqual(validateRegistry(registry), []);
  assert.equal(formatRegistryJson(registry), raw, 'registry.json must be canonically formatted (run npm run sync)');
  assert.deepEqual(syncRepository({ rootDir: repoRoot, check: true }), { changed: [] });
});

test('registry.schema.json stays aligned with validator fields and validates registry.json', () => {
  const registry = loadRepoRegistry();
  assert.deepEqual(checkJsonSchema(registry, schema), []);
  assert.equal(registry.$schema, './registry.schema.json');
  assert.equal(schema.additionalProperties, false);
  assert.equal(schema.$defs.plugin.additionalProperties, false);
  assert.equal(schema.$defs.category.additionalProperties, false);
  assert.deepEqual(schema.properties.categories.items.$ref, '#/$defs/category');
  assert.deepEqual(schema.properties.plugins.items.$ref, '#/$defs/plugin');
  assert.deepEqual([...schema.$defs.category.required], [...CATEGORY_REQUIRED_FIELDS]);
  assert.deepEqual([...schema.$defs.plugin.required], [...PLUGIN_REQUIRED_FIELDS]);
  assert.deepEqual(
    Object.keys(schema.$defs.plugin.properties).sort(),
    [...PLUGIN_REQUIRED_FIELDS, ...PLUGIN_OPTIONAL_FIELDS].sort(),
  );
});

test('structural invalid shapes fail both registry.schema.json and validateRegistry', () => {
  const cases = [
    ['wrong schemaVersion', r => { r.schemaVersion = 2; }],
    ['missing categories', r => { delete r.categories; }],
    ['empty categories', r => { r.categories = []; }],
    ['unknown top-level key', r => { r.entries = []; }],
    ['bad category id', r => { r.categories[0].id = 'Bad ID'; }],
    ['category missing zh name', r => { delete r.categories[0].name.zh; }],
    ['plugin missing install key', r => { delete r.plugins[0].install; }],
    ['plugin install wrong CLI', r => { r.plugins[0].install = 'pi install npm:foo'; }],
    ['plugin non-https url', r => { r.plugins[0].url = 'http://github.com/example/repo'; }],
    ['plugin typo field', r => { r.plugins[0].descriptoin = { en: 'a', zh: 'b' }; }],
    ['authorNote missing zh', r => { r.plugins[0].authorNote = { en: 'Pi author' }; }],
    ['plugin invalid status', r => { r.plugins[0].status = 'removed'; }],
    ['empty description string', r => { r.plugins[0].description.en = ''; }],
  ];

  for (const [label, mutate] of cases) {
    const candidate = loadRepoRegistry();
    mutate(candidate);
    assert.ok(validateRegistry(candidate).length > 0, `${label}: validateRegistry should fail`);
    assert.ok(checkJsonSchema(candidate, schema).length > 0, `${label}: JSON Schema should fail`);
  }
});

test('semantic validation rejects duplicates, broken Markdown fields, and embedded install commands', () => {
  const base = loadRepoRegistry();
  const withPlugin = mutate => {
    const candidate = clone(base);
    mutate(candidate);
    return validateRegistry(candidate);
  };

  assert.ok(
    withPlugin(r => { r.plugins.push({ ...clone(r.plugins[1]), name: r.plugins[1].name.toUpperCase(), url: 'https://github.com/other/repo' }); })
      .some(e => e.includes('duplicates plugin name')),
  );
  assert.ok(
    withPlugin(r => { r.plugins.push({ ...clone(r.plugins[1]), name: 'unique-name', url: `${r.plugins[1].url}/` }); })
      .some(e => e.includes('duplicates')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].category = 'does-not-exist'; })
      .some(e => e.includes('.category must be one of')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].description.en = 'Left | right.'; })
      .some(e => e.includes('must not contain "|"')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].description.zh = '缺少句号'; })
      .some(e => e.includes('sentence punctuation')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].description.en = 'Run pi-roam plugin install npm:foo now.'; })
      .some(e => e.includes('put it in')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].installLabel = { en: 'Install', zh: '安装' }; })
      .some(e => e.includes('installLabel requires a non-null')),
  );
  assert.ok(
    withPlugin(r => { r.plugins[0].description.en = ' trailing space. '; })
      .some(e => e.includes('leading or trailing whitespace')),
  );
  assert.ok(
    withPlugin(r => { r.categories[1].name.en = r.categories[0].name.en; })
      .some(e => e.includes('duplicate en category name')),
  );
});

test('githubAnchor reproduces the existing GitHub heading anchors', () => {
  const expected = [
    ['Approvals & Safety', 'approvals--safety'],
    ['Developer Tools & Integrations', 'developer-tools--integrations'],
    ['Networking & Hosting', 'networking--hosting'],
    ['Localization', 'localization'],
    ['Fun & Experiments', 'fun--experiments'],
    ['权限与审批', '权限与审批'],
    ['开发者工具与集成', '开发者工具与集成'],
    ['网络与托管', '网络与托管'],
    ['本地化', '本地化'],
    ['趣味与实验', '趣味与实验'],
  ];
  for (const [heading, anchor] of expected) assert.equal(githubAnchor(heading), anchor);
});

test('renderPluginItem renders classic list items with notes, labels, and install commands', () => {
  const plugin = {
    name: 'pi-roam-demo',
    url: 'https://github.com/octocat/pi-roam-demo',
    author: 'octocat',
    authorUrl: 'https://github.com/octocat',
    authorNote: { en: 'Pi author', zh: 'Pi 作者' },
    description: { en: 'Does things. No npm release.', zh: '做演示。暂无 npm 发布。' },
    install: 'pi-roam plugin install git:github.com/octocat/pi-roam-demo',
  };

  assert.equal(
    renderPluginItem(plugin, 'en'),
    '- [pi-roam-demo](https://github.com/octocat/pi-roam-demo) - Does things. No npm release. Author: octocat (Pi author). Install: `pi-roam plugin install git:github.com/octocat/pi-roam-demo`.',
  );
  assert.equal(
    renderPluginItem(plugin, 'zh'),
    '- [pi-roam-demo](https://github.com/octocat/pi-roam-demo) - 做演示。暂无 npm 发布。作者：octocat（Pi 作者）。安装：`pi-roam plugin install git:github.com/octocat/pi-roam-demo`。',
  );

  const custom = { ...plugin, installLabel: { en: 'Install from a local checkout', zh: '从本地目录安装' } };
  assert.ok(renderPluginItem(custom, 'en').endsWith('Install from a local checkout: `pi-roam plugin install git:github.com/octocat/pi-roam-demo`.'));
  assert.ok(renderPluginItem(custom, 'zh').endsWith('从本地目录安装：`pi-roam plugin install git:github.com/octocat/pi-roam-demo`。'));

  const noInstall = { ...plugin };
  delete noInstall.authorNote;
  noInstall.install = null;
  assert.equal(
    renderPluginItem(noInstall, 'en'),
    '- [pi-roam-demo](https://github.com/octocat/pi-roam-demo) - Does things. No npm release. Author: octocat.',
  );
});

test('sortPlugins groups in category order and sorts case-insensitively by name', () => {
  const categories = [{ id: 'second', name: { en: 'B', zh: 'B' } }, { id: 'first', name: { en: 'A', zh: 'A' } }];
  // Deliberately declare categories in display order [second, first].
  const plugins = [
    { name: 'alpha', category: 'first' },
    { name: 'Zoo', category: 'second' },
    { name: 'apple', category: 'second' },
    { name: 'Banana', category: 'second' },
  ];
  assert.deepEqual(
    sortPlugins(plugins, categories).map(p => `${p.category}:${p.name}`),
    ['second:apple', 'second:Banana', 'second:Zoo', 'first:alpha'],
  );
});

test('npm run sync canonicalizes unsorted registry.json and regenerates both READMEs while preserving prose', t => {
  const dir = makeTempRepo(t);
  const beforeEn = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
  const beforeZh = fs.readFileSync(path.join(dir, 'README.zh-CN.md'), 'utf8');

  const registry = loadRepoRegistry();
  // Append out of order with non-canonical key order and formatting.
  registry.plugins.push({
    install: null,
    description: { zh: '一个新的测试插件。', en: 'A brand-new test plugin.' },
    authorUrl: 'https://github.com/octocat',
    author: 'octocat',
    url: 'https://github.com/octocat/aaa-demo',
    category: 'approvals-safety',
    name: 'aaa-demo',
  });
  fs.writeFileSync(path.join(dir, 'registry.json'), JSON.stringify(registry, null, 4));

  // Hand-edit prose outside the generated markers: must survive.
  const customLine = '- [Custom link](https://example.com) — hand-maintained.';
  fs.writeFileSync(path.join(dir, 'README.md'), beforeEn.replace('## Plugin Collections\n', `## Plugin Collections\n\n${customLine}\n`));

  // Before sync, --check fails because registry.json and READMEs are out of date.
  assert.throws(() => syncRepository({ rootDir: dir, check: true }), /Out of sync with registry\.json/);

  const { changed } = syncRepository({ rootDir: dir, check: false });
  for (const file of ['registry.json', 'README.md', 'README.zh-CN.md']) assert.ok(changed.includes(file));

  // Idempotent afterwards.
  assert.deepEqual(syncRepository({ rootDir: dir, check: true }), { changed: [] });

  const registryRaw = fs.readFileSync(path.join(dir, 'registry.json'), 'utf8');
  assert.ok(!registryRaw.includes('\n    "install": null,\n    "description"'), 'registry.json must use canonical 2-space formatting');
  const synced = JSON.parse(registryRaw);
  const approvalNames = synced.plugins.filter(p => p.category === 'approvals-safety').map(p => p.name);
  assert.deepEqual(approvalNames, ['aaa-demo', 'pi-roam-approvals']);

  const afterEn = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
  const afterZh = fs.readFileSync(path.join(dir, 'README.zh-CN.md'), 'utf8');
  const findItem = (text, name) => text.split('\n').find(line => line.startsWith(`- [${name}](`));
  assert.equal(findItem(afterEn, 'aaa-demo'), '- [aaa-demo](https://github.com/octocat/aaa-demo) - A brand-new test plugin. Author: octocat.');
  assert.equal(findItem(afterZh, 'aaa-demo'), '- [aaa-demo](https://github.com/octocat/aaa-demo) - 一个新的测试插件。作者：octocat。');
  assert.ok(afterEn.indexOf('[aaa-demo]') < afterEn.indexOf('[pi-roam-approvals]'));
  assert.ok(afterEn.includes(customLine), 'hand-written prose outside markers must be preserved');
  assert.ok(!afterEn.includes('    "description"'));

  // Outside markers (TOC excluded) nothing else moved.
  const afterBodyEn = afterEn.slice(afterEn.indexOf('## Community Plugins'));
  const beforeBodyEn = beforeEn.slice(beforeEn.indexOf('## Community Plugins'));
  const stripGenerated = text => {
    const s = text.indexOf(PLUGINS_START);
    const e = text.indexOf(PLUGINS_END);
    return text.slice(0, s) + text.slice(e + PLUGINS_END.length);
  };
  assert.equal(stripGenerated(afterBodyEn).replace(`\n${customLine}\n`, ''), stripGenerated(beforeBodyEn));
  assert.equal(stripGenerated(afterZh), stripGenerated(beforeZh));
});

test('check mode rejects hand-edited README lists, stale TOC links, and non-canonical registry.json without writing', t => {
  const dir = makeTempRepo(t);

  // 1. Direct list item edit in README.md
  fs.writeFileSync(
    path.join(dir, 'README.md'),
    fs.readFileSync(path.join(dir, 'README.md'), 'utf8').replace('Bash rules', 'Tampered rules'),
  );
  assert.throws(() => syncRepository({ rootDir: dir, check: true }), err => {
    assert.match(err.message, /Out of sync with registry\.json: README\.md/);
    assert.match(err.message, /single source of truth/);
    return true;
  });
  assert.ok(fs.readFileSync(path.join(dir, 'README.md'), 'utf8').includes('Tampered rules'), 'check must not write files');
  syncRepository({ rootDir: dir, check: false });

  // 2. Hand-edited TOC sub-item in README.zh-CN.md
  fs.writeFileSync(
    path.join(dir, 'README.zh-CN.md'),
    fs.readFileSync(path.join(dir, 'README.zh-CN.md'), 'utf8').replace('  - [本地化](#本地化)', '  - [错误](#本地化)'),
  );
  assert.throws(() => syncRepository({ rootDir: dir, check: true }), /README\.zh-CN\.md/);
  syncRepository({ rootDir: dir, check: false });

  // 3. Unsorted plugins inside otherwise valid registry.json
  const registryPath = path.join(dir, 'registry.json');
  const raw = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const i = raw.plugins.findIndex(p => p.name === 'sudoish.vim');
  [raw.plugins[i - 1], raw.plugins[i]] = [raw.plugins[i], raw.plugins[i - 1]];
  fs.writeFileSync(registryPath, JSON.stringify(raw, null, 2) + '\n');
  assert.throws(() => syncRepository({ rootDir: dir, check: true }), /registry\.json/);
  syncRepository({ rootDir: dir, check: false });
  assert.deepEqual(syncRepository({ rootDir: dir, check: true }), { changed: [] });
});

test('missing or duplicated markers and invalid JSON produce actionable errors', t => {
  const dir = makeTempRepo(t);
  const readmePath = path.join(dir, 'README.md');
  const original = fs.readFileSync(readmePath, 'utf8');

  fs.writeFileSync(readmePath, original.replace(PLUGINS_END, ''));
  assert.throws(() => syncRepository({ rootDir: dir, check: false }), /expected one "<!-- registry:plugins:start -->"/);

  fs.writeFileSync(readmePath, original.replace(PLUGINS_START, `${PLUGINS_START}\n${PLUGINS_START}`));
  assert.throws(() => syncRepository({ rootDir: dir, check: false }), /found 2 start/);

  fs.writeFileSync(path.join(dir, 'registry.json'), '{ not json');
  assert.throws(() => syncRepository({ rootDir: dir, check: false }), /registry\.json is not valid JSON/);
});

test('CRLF line endings (e.g. Windows checkouts) pass check and normalize to LF on sync', t => {
  const dir = makeTempRepo(t);
  for (const file of ['registry.json', 'README.md', 'README.zh-CN.md']) {
    const filePath = path.join(dir, file);
    fs.writeFileSync(filePath, fs.readFileSync(filePath, 'utf8').replace(/\n/g, '\r\n'));
  }
  assert.deepEqual(syncRepository({ rootDir: dir, check: true }), { changed: [] });

  // With CRLF present, write mode still normalizes the checked-in files to LF.
  assert.ok(fs.readFileSync(path.join(dir, 'README.md'), 'utf8').includes('\r\n'));
  syncRepository({ rootDir: dir, check: false });
  assert.ok(!fs.readFileSync(path.join(dir, 'README.md'), 'utf8').includes('\r\n'));
  assert.deepEqual(syncRepository({ rootDir: dir, check: true }), { changed: [] });
});

test('CLI entry point supports --check and rejects unknown flags', () => {
  const script = path.join(repoRoot, 'scripts', 'sync-readme.mjs');
  const out = execFileSync(process.execPath, [script, '--check'], { cwd: repoRoot, encoding: 'utf8' });
  assert.match(out, /OK: registry\.json is valid/);

  assert.throws(
    () => execFileSync(process.execPath, [script, '--bogus'], { cwd: repoRoot, encoding: 'utf8', stdio: 'pipe' }),
    err => {
      assert.equal(err.status, 2);
      assert.match(err.stderr, /Usage:/);
      return true;
    },
  );
});

test('both READMEs render one list item per active plugin and keep archived entries only in registry.json', () => {
  const registry = loadRepoRegistry();
  const activePlugins = registry.plugins.filter(p => (p.status ?? 'active') === 'active');
  const archivedPlugins = registry.plugins.filter(p => p.status === 'archived');
  assert.ok(activePlugins.length > 0);
  assert.ok(archivedPlugins.some(p => p.name === 'pi-public-address'), 'pi-public-address is kept in registry.json with status archived');

  for (const locale of LOCALES) {
    const file = locale === 'en' ? 'README.md' : 'README.zh-CN.md';
    const readme = fs.readFileSync(path.join(repoRoot, file), 'utf8');
    const block = readme.slice(readme.indexOf(PLUGINS_START), readme.indexOf(PLUGINS_END));
    const itemLines = block.split('\n').filter(line => line.startsWith('- ['));
    assert.equal(itemLines.length, activePlugins.length, `${locale} should list ${activePlugins.length} active plugins`);

    activePlugins.forEach((plugin, index) => {
      assert.ok(itemLines[index].startsWith(`- [${plugin.name}](${plugin.url}) - `), `${plugin.name} item ${index} in ${locale}`);
      if (plugin.install !== null) {
        assert.ok(itemLines[index].endsWith(`\`${plugin.install}\`${locale === 'en' ? '.' : '。'}`), `install command in ${locale} for ${plugin.name}`);
      }
    });

    for (const archived of archivedPlugins) {
      assert.ok(!block.includes(archived.url), `archived ${archived.name} url must not be in ${locale} list block`);
    }

    const activeCategoryIds = new Set(activePlugins.map(p => p.category));
    for (const category of registry.categories) {
      const heading = `### ${category.name[locale]}`;
      if (activeCategoryIds.has(category.id)) {
        assert.ok(readme.includes(`${heading}\n`), `active category heading ${heading}`);
      } else {
        assert.ok(!readme.includes(heading), `empty active category heading ${heading} must not render`);
      }
    }
  }
});
