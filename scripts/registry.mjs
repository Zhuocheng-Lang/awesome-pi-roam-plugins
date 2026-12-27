import fs from 'node:fs';
import path from 'node:path';

export const SCHEMA_VERSION = 1;
export const SCHEMA_FILE = './registry.schema.json';
export const REGISTRY_FILE = 'registry.json';
export const PLUGINS_START = '<!-- registry:plugins:start -->';
export const PLUGINS_END = '<!-- registry:plugins:end -->';

export const LOCALES = ['en', 'zh'];

export const CATEGORY_REQUIRED_FIELDS = ['id', 'name'];
export const PLUGIN_REQUIRED_FIELDS = ['name', 'category', 'url', 'author', 'authorUrl', 'description', 'install'];
export const PLUGIN_OPTIONAL_FIELDS = ['authorNote', 'installLabel'];

const TOP_LEVEL_ALLOWED_FIELDS = ['$schema', 'schemaVersion', 'categories', 'plugins'];
const LOCALIZED_ALLOWED_FIELDS = ['en', 'zh'];
const CATEGORY_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const INSTALL_COMMAND_RE = /^pi-roam plugin install \S/;
const SENTENCE_END_RE = /[.。!！?？]$/;

export const LOCALE_CONFIG = {
  en: {
    file: 'README.md',
    contentsHeading: '## Contents',
    communityTocSuffix: '](#community-plugins)',
    communityHeading: '## Community Plugins',
    tableHeader: '| Plugin | Author | What it does |',
    defaultInstallLabel: 'Install',
  },
  zh: {
    file: 'README.zh-CN.md',
    contentsHeading: '## 目录',
    communityTocSuffix: '](#社区插件)',
    communityHeading: '## 社区插件',
    tableHeader: '| 插件 | 作者 | 作用 |',
    defaultInstallLabel: '安装',
  },
};

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkKeys(obj, allowed, where, errors) {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) errors.push(`${where}: unknown field "${key}"`);
  }
}

function checkLocalizedText(value, where, errors, { allowMarkupChars = false } = {}) {
  if (!isPlainObject(value)) {
    errors.push(`${where} must be an object with string "en" and "zh" fields`);
    return;
  }
  checkKeys(value, LOCALIZED_ALLOWED_FIELDS, where, errors);
  for (const locale of LOCALES) {
    const text = value[locale];
    const field = `${where}.${locale}`;
    if (typeof text !== 'string' || text.trim() === '') {
      errors.push(`${field} must be a non-empty string`);
      continue;
    }
    if (text !== text.trim()) errors.push(`${field} must not have leading or trailing whitespace`);
    if (/[|\r\n]/.test(text)) errors.push(`${field} must not contain "|" or line breaks (it renders inside a Markdown table)`);
    if (!allowMarkupChars && /[\[\]]/.test(text)) errors.push(`${field} must not contain "[" or "]"`);
  }
}

function checkHttpsUrl(value, where, errors) {
  if (typeof value !== 'string' || value.trim() !== value || value === '') {
    errors.push(`${where} must be a non-empty URL string`);
    return;
  }
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    errors.push(`${where} is not a valid URL: "${value}"`);
    return;
  }
  if (parsed.protocol !== 'https:') errors.push(`${where} must use https://: "${value}"`);
}

/**
 * Returns a list of human-readable validation errors (empty when valid).
 */
export function validateRegistry(registry) {
  const errors = [];
  if (!isPlainObject(registry)) return ['registry.json must contain a JSON object at the top level'];

  checkKeys(registry, TOP_LEVEL_ALLOWED_FIELDS, 'registry.json', errors);

  if ('$schema' in registry && registry.$schema !== SCHEMA_FILE) {
    errors.push(`$schema must be "${SCHEMA_FILE}" when present`);
  }
  if (registry.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`schemaVersion must be ${SCHEMA_VERSION}`);
  }

  if (!Array.isArray(registry.categories) || registry.categories.length === 0) {
    errors.push('categories must be a non-empty array');
  }

  const categoryIds = new Set();
  if (Array.isArray(registry.categories)) {
    registry.categories.forEach((category, index) => {
      const where = `categories[${index}]`;
      if (!isPlainObject(category)) {
        errors.push(`${where} must be an object`);
        return;
      }
      checkKeys(category, CATEGORY_REQUIRED_FIELDS, where, errors);
      if (typeof category.id !== 'string' || !CATEGORY_ID_RE.test(category.id)) {
        errors.push(`${where}.id must be a kebab-case id (lowercase letters, digits, single hyphens)`);
      } else if (categoryIds.has(category.id)) {
        errors.push(`${where}.id duplicates category id "${category.id}"`);
      } else {
        categoryIds.add(category.id);
      }
      checkLocalizedText(category.name, `${where}.name`, errors);
    });

    for (const locale of LOCALES) {
      const seen = new Set();
      for (const category of registry.categories) {
        const label = isPlainObject(category?.name) ? category.name[locale] : undefined;
        if (typeof label !== 'string') continue;
        if (seen.has(label)) errors.push(`categories: duplicate ${locale} category name "${label}"`);
        seen.add(label);
      }
    }
  }

  if (!Array.isArray(registry.plugins) || registry.plugins.length === 0) {
    errors.push('plugins must be a non-empty array');
  } else {
    const names = new Map();
    const urls = new Map();

    registry.plugins.forEach((plugin, index) => {
      const where = `plugins[${index}]`;
      if (!isPlainObject(plugin)) {
        errors.push(`${where} must be an object`);
        return;
      }
      checkKeys(plugin, [...PLUGIN_REQUIRED_FIELDS, ...PLUGIN_OPTIONAL_FIELDS], where, errors);

      for (const field of PLUGIN_REQUIRED_FIELDS) {
        if (!(field in plugin)) errors.push(`${where}.${field} is required`);
      }

      if (typeof plugin.name !== 'string' || plugin.name.trim() === '' || plugin.name !== plugin.name.trim()) {
        errors.push(`${where}.name must be a non-empty string without leading or trailing whitespace`);
      } else if (/[\[\]|`\r\n]/.test(plugin.name)) {
        errors.push(`${where}.name must not contain "[", "]", "|", backticks, or line breaks`);
      } else {
        const key = plugin.name.toLowerCase();
        if (names.has(key)) errors.push(`${where}.name duplicates plugin name "${plugin.name}" (also at ${names.get(key)})`);
        else names.set(key, where);
      }

      if (typeof plugin.category !== 'string' || !categoryIds.has(plugin.category)) {
        errors.push(`${where}.category must be one of the category ids (${[...categoryIds].join(', ')})`);
      }

      checkHttpsUrl(plugin.url, `${where}.url`, errors);
      if (typeof plugin.url === 'string') {
        const normalized = plugin.url.replace(/\/+$/, '');
        if (urls.has(normalized)) errors.push(`${where}.url duplicates "${urls.get(normalized)}" (${plugin.url})`);
        else urls.set(normalized, where);
      }

      if (typeof plugin.author !== 'string' || plugin.author.trim() === '' || plugin.author !== plugin.author.trim()) {
        errors.push(`${where}.author must be a non-empty string without leading or trailing whitespace`);
      } else if (/[\[\]\r\n|]/.test(plugin.author)) {
        errors.push(`${where}.author must not contain "[", "]", "|", or line breaks`);
      }

      checkHttpsUrl(plugin.authorUrl, `${where}.authorUrl`, errors);

      if ('authorNote' in plugin) {
        checkLocalizedText(plugin.authorNote, `${where}.authorNote`, errors, { allowMarkupChars: true });
      }

      checkLocalizedText(plugin.description, `${where}.description`, errors, { allowMarkupChars: true });
      if (isPlainObject(plugin.description)) {
        for (const locale of LOCALES) {
          const desc = plugin.description[locale];
          if (typeof desc !== 'string' || desc.trim() === '') continue;
          if (!SENTENCE_END_RE.test(desc)) {
            errors.push(`${where}.description.${locale} must end with sentence punctuation (such as "." or "。")`);
          }
          if (/pi-roam plugin install /.test(desc)) {
            errors.push(`${where}.description.${locale} must not include the install command; put it in "${where}.install" instead`);
          }
          if (typeof plugin.install === 'string' && plugin.install && desc.includes(plugin.install)) {
            errors.push(`${where}.description.${locale} repeats the install command from "${where}.install"`);
          }
        }
      }

      if (plugin.install !== null) {
        if (typeof plugin.install !== 'string' || !INSTALL_COMMAND_RE.test(plugin.install) || plugin.install !== plugin.install.trim()) {
          errors.push(`${where}.install must be null or a command starting with "pi-roam plugin install "`);
        } else if (/[|`\r\n]/.test(plugin.install)) {
          errors.push(`${where}.install must not contain "|", backticks, or line breaks`);
        }
      }

      if ('installLabel' in plugin) {
        if (plugin.install === null) {
          errors.push(`${where}.installLabel requires a non-null "install" command`);
        }
        checkLocalizedText(plugin.installLabel, `${where}.installLabel`, errors, { allowMarkupChars: true });
      }
    });
  }

  return errors;
}

export function assertValidRegistry(registry) {
  const errors = validateRegistry(registry);
  if (errors.length > 0) {
    throw new Error(`registry.json is invalid:\n${errors.map(error => `  - ${error}`).join('\n')}`);
  }
}

/**
 * GitHub-style heading anchor for category headings.
 */
export function githubAnchor(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

function compareNames(a, b) {
  const lowerA = a.name.toLowerCase();
  const lowerB = b.name.toLowerCase();
  if (lowerA < lowerB) return -1;
  if (lowerA > lowerB) return 1;
  if (a.name < b.name) return -1;
  if (a.name > b.name) return 1;
  return 0;
}

/**
 * Groups plugins in category order, then sorts case-insensitively by name within each category.
 */
export function sortPlugins(plugins, categories) {
  const categoryOrder = new Map(categories.map((category, index) => [category.id, index]));
  return [...plugins].sort((a, b) => {
    const orderDiff = categoryOrder.get(a.category) - categoryOrder.get(b.category);
    return orderDiff !== 0 ? orderDiff : compareNames(a, b);
  });
}

function canonicalCategory(category) {
  return {
    id: category.id,
    name: { en: category.name.en, zh: category.name.zh },
  };
}

function canonicalPlugin(plugin) {
  const out = {
    name: plugin.name,
    category: plugin.category,
    url: plugin.url,
    author: plugin.author,
    authorUrl: plugin.authorUrl,
  };
  if ('authorNote' in plugin) out.authorNote = { en: plugin.authorNote.en, zh: plugin.authorNote.zh };
  out.description = { en: plugin.description.en, zh: plugin.description.zh };
  out.install = plugin.install;
  if ('installLabel' in plugin) out.installLabel = { en: plugin.installLabel.en, zh: plugin.installLabel.zh };
  return out;
}

/**
 * Returns the canonical registry object (fixed key order, plugins in display order).
 */
export function canonicalizeRegistry(registry) {
  assertValidRegistry(registry);
  return {
    $schema: SCHEMA_FILE,
    schemaVersion: SCHEMA_VERSION,
    categories: registry.categories.map(canonicalCategory),
    plugins: sortPlugins(registry.plugins, registry.categories).map(canonicalPlugin),
  };
}

export function formatRegistryJson(registry) {
  return `${JSON.stringify(canonicalizeRegistry(registry), null, 2)}\n`;
}

function nonEmptyCategories(registry) {
  return registry.categories.filter(category => registry.plugins.some(plugin => plugin.category === category.id));
}

export function renderPluginRow(plugin, locale) {
  const cfg = LOCALE_CONFIG[locale];
  if (!cfg) throw new Error(`Unsupported locale: ${locale}`);

  const authorText = plugin.author;
  const authorCell = plugin.authorNote
    ? (locale === 'zh' ? `${authorText}（${plugin.authorNote.zh}）` : `${authorText} (${plugin.authorNote.en})`)
    : authorText;

  let what = plugin.description[locale];
  if (plugin.install !== null) {
    const label = plugin.installLabel ? plugin.installLabel[locale] : cfg.defaultInstallLabel;
    what = locale === 'zh'
      ? `${what}${label}：\`${plugin.install}\``
      : `${what} ${label}: \`${plugin.install}\``;
  }

  return `| [${plugin.name}](${plugin.url}) | ${authorCell} | ${what} |`;
}

function splitTableCells(line) {
  return line.split('|').slice(1, -1).map(cell => cell.trim());
}

function renderAlignedTable(headerLine, bodyLines) {
  const header = splitTableCells(headerLine);
  const rows = bodyLines.map(splitTableCells);
  const columns = header.length;
  const widths = Array.from({ length: columns }, (_, col) =>
    Math.max(3, ...[header, ...rows].map(row => (row[col] ?? '').length)),
  );
  const formatRow = cells => `| ${cells.map((cell, col) => (cell ?? '').padEnd(widths[col])).join(' | ')} |`;
  const separator = `| ${widths.map(width => '-'.repeat(width)).join(' | ')} |`;
  return [formatRow(header), separator, ...rows.map(formatRow)];
}

export function renderCommunitySections(registry, locale) {
  const cfg = LOCALE_CONFIG[locale];
  const lines = [];
  for (const category of nonEmptyCategories(registry)) {
    if (lines.length > 0) lines.push('');
    lines.push(`### ${category.name[locale]}`, '');
    const body = registry.plugins
      .filter(item => item.category === category.id)
      .map(plugin => renderPluginRow(plugin, locale));
    lines.push(...renderAlignedTable(cfg.tableHeader, body));
  }
  return lines;
}

function replaceMarkedBlock(markdown, startMarker, endMarker, innerLines, fileLabel) {
  const lines = markdown.split('\n');
  const starts = [];
  const ends = [];
  lines.forEach((line, index) => {
    if (line.trim() === startMarker) starts.push(index);
    if (line.trim() === endMarker) ends.push(index);
  });
  if (starts.length !== 1 || ends.length !== 1 || starts[0] >= ends[0]) {
    throw new Error(
      `${fileLabel}: expected one "${startMarker}" before one "${endMarker}" (found ${starts.length} start, ${ends.length} end markers)`,
    );
  }
  const inner = innerLines.length > 0 ? ['', ...innerLines, ''] : [''];
  return [...lines.slice(0, starts[0] + 1), ...inner, ...lines.slice(ends[0])].join('\n');
}

function updateToc(markdown, registry, locale) {
  const cfg = LOCALE_CONFIG[locale];
  const lines = markdown.split('\n');
  const tocHeadingIndex = lines.indexOf(cfg.contentsHeading);
  if (tocHeadingIndex === -1) throw new Error(`${cfg.file}: missing heading "${cfg.contentsHeading}"`);

  let tocEnd = lines.length;
  for (let i = tocHeadingIndex + 1; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      tocEnd = i;
      break;
    }
  }

  const bulletIndices = [];
  for (let i = tocHeadingIndex + 1; i < tocEnd; i++) {
    if (lines[i].startsWith('- ') && lines[i].endsWith(cfg.communityTocSuffix)) bulletIndices.push(i);
  }
  if (bulletIndices.length !== 1) {
    throw new Error(`${cfg.file}: expected one Community Plugins top-level bullet under "${cfg.contentsHeading}"`);
  }

  const bullet = bulletIndices[0];
  let subListEnd = bullet + 1;
  while (subListEnd < tocEnd && lines[subListEnd].startsWith('  - ')) subListEnd++;

  const subItems = nonEmptyCategories(registry).map(
    category => `  - [${category.name[locale]}](#${githubAnchor(category.name[locale])})`,
  );

  return [...lines.slice(0, bullet + 1), ...subItems, ...lines.slice(subListEnd)].join('\n');
}

function normalizeLineEndings(text) {
  return text.replace(/\r\n/g, '\n');
}

export function renderReadme(markdown, registry, locale) {
  const cfg = LOCALE_CONFIG[locale];
  if (!cfg) throw new Error(`Unsupported locale: ${locale}`);
  const normalized = normalizeLineEndings(markdown);
  if (!normalized.includes(`\n${cfg.communityHeading}\n`) && !normalized.startsWith(`${cfg.communityHeading}\n`)) {
    throw new Error(`${cfg.file}: missing heading "${cfg.communityHeading}"`);
  }
  const withToc = updateToc(normalized, registry, locale);
  return replaceMarkedBlock(withToc, PLUGINS_START, PLUGINS_END, renderCommunitySections(registry, locale), cfg.file);
}

/**
 * Validates registry.json, normalizes its formatting/sort order, and regenerates
 * the Contents category links and Community Plugins tables in both READMEs.
 *
 * With check: true, writes nothing and throws if any of the three files would change.
 */
export function syncRepository({ rootDir, check = false }) {
  if (!rootDir) throw new Error('syncRepository requires rootDir');

  const registryPath = path.join(rootDir, REGISTRY_FILE);
  const rawRegistry = fs.readFileSync(registryPath, 'utf8');
  let parsed;
  try {
    parsed = JSON.parse(rawRegistry);
  } catch (error) {
    throw new Error(`registry.json is not valid JSON: ${error.message}`);
  }

  assertValidRegistry(parsed);
  const canonicalText = formatRegistryJson(parsed);
  const canonicalRegistry = JSON.parse(canonicalText);

  const changed = [];
  if (normalizeLineEndings(rawRegistry) !== canonicalText) {
    changed.push(REGISTRY_FILE);
  }
  if (!check && rawRegistry !== canonicalText) {
    fs.writeFileSync(registryPath, canonicalText);
  }

  for (const locale of LOCALES) {
    const file = LOCALE_CONFIG[locale].file;
    const filePath = path.join(rootDir, file);
    const current = fs.readFileSync(filePath, 'utf8');
    const next = renderReadme(current, canonicalRegistry, locale);
    if (next !== normalizeLineEndings(current)) {
      changed.push(file);
    }
    if (!check && next !== current) {
      fs.writeFileSync(filePath, next);
    }
  }

  if (check && changed.length > 0) {
    throw new Error(
      `Out of sync with registry.json: ${changed.join(', ')}\n` +
      `registry.json is the single source of truth. Do not edit generated README blocks directly.\n` +
      `Move entry changes into registry.json, run "npm run sync", and commit the result.`,
    );
  }

  return { changed };
}
