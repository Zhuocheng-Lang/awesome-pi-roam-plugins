#!/usr/bin/env node
import { fileURLToPath } from 'node:url';
import { syncRepository } from './registry.mjs';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const unknown = args.filter(arg => arg !== '--check');

if (unknown.length > 0) {
  console.error(`Unknown argument(s): ${unknown.join(', ')}\nUsage: node scripts/sync-readme.mjs [--check]`);
  process.exit(2);
}

const check = args.includes('--check');

try {
  const { changed } = syncRepository({ rootDir, check });
  if (check) {
    console.log('OK: registry.json is valid and canonical; README.md and README.zh-CN.md are in sync.');
  } else {
    console.log(changed.length > 0 ? `Updated: ${changed.join(', ')}` : 'Already in sync; nothing to write.');
  }
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
