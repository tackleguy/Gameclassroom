#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');

const template = read('src/shell/template.html');
const css = read('src/shell/styles.css');

const jsOrder = [
  'src/shell/core-utils.js',
  'src/shell/shared-kits.js',
  'src/art/illustrate.js',
  ...Array.from({ length: 10 }, (_, i) => `src/games/old/batch-${String(i + 1).padStart(2, '0')}.js`),
  'src/meta/catalog-old.js',
  ...Array.from({ length: 10 }, (_, i) => `src/games/new/batch-${String(i + 11)}.js`),
  'src/shell/runtime.js',
];

const missing = jsOrder.filter(p => !fs.existsSync(path.join(ROOT, p)));
if (missing.length) {
  console.error('Missing source files:', missing);
  process.exit(1);
}

const scriptParts = jsOrder.map(p => `\n// >>>>> ${p} <<<<<\n` + read(p));
const combinedScript = scriptParts.join('\n');

// 1. Validate JS syntax cleanly!
try {
  new Function(`'use strict';\n${combinedScript}`);
} catch (err) {
  console.error('SYNTAX ERROR in combined script:', err.message);
  // Locate which file has a syntax error individually where possible
  for (const p of jsOrder) {
    try {
      new Function(`'use strict';\n${read(p)}`);
    } catch (e) {
      console.error(`  -> File ${p}: ${e.message}`);
    }
  }
  process.exit(1);
}

// 2. Assemble self-contained index.html
let out = template
  .replace('/*__STYLES__*/', () => css)
  .replace('/*__SCRIPT__*/', () => combinedScript);

if (!out.includes('<!doctype html>') && !out.includes('<!DOCTYPE html>')) {
  console.error('Template missing doctype!');
  process.exit(1);
}

fs.writeFileSync(path.join(ROOT, 'index.html'), out, 'utf8');

const bytes = Buffer.byteLength(out, 'utf8');
const lines = out.split('\n').length;
console.log(`Built index.html cleanly: ${(bytes / 1024 / 1024).toFixed(2)} MB (${lines.toLocaleString()} lines) from ${jsOrder.length} JS modules + CSS + HTML.`);
