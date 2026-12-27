// Isolation checks: run after the build (`npm run check`). They are the written
// rules in AGENTS.md turned into something that fails loudly.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared', 'sections.json'), 'utf8'));
const sections = registry.sections;
const errors = [];
const TEXT_EXT = new Set(['.js', '.json', '.html', '.css', '.md', '.txt', '.xml']);

function err(message) {
  errors.push(message);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'images') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (TEXT_EXT.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

/* 1. Every folder in sections/ is registered, and every registered section exists. */
const onDisk = fs.readdirSync(path.join(ROOT, 'sections'), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name);
const registered = sections.map((s) => s.id);
for (const id of onDisk) {
  if (!registered.includes(id)) err(`sections/${id}/ exists but is not listed in shared/sections.json`);
}
for (const id of registered) {
  if (!onDisk.includes(id)) err(`section "${id}" is listed in shared/sections.json but sections/${id}/ does not exist`);
}

/* 2. Each section ships its own contract and build wiring. */
for (const section of sections) {
  const dir = path.join(ROOT, section.path);
  for (const file of ['AGENTS.md', 'package.json', 'build.js', 'index.html', 'styles.css']) {
    if (!fs.existsSync(path.join(dir, file))) err(`${section.path}/${file} is missing`);
  }
  if (!section.cssScope) err(`section "${section.id}" has no cssScope in shared/sections.json`);
}

/* 3. No section imports or reaches into another section. */
for (const section of sections) {
  const dir = path.join(ROOT, section.path);
  if (!fs.existsSync(dir)) continue;
  for (const file of walk(dir)) {
    const text = fs.readFileSync(file, 'utf8');
    for (const other of sections) {
      if (other.id === section.id) continue;
      const quotedBase = new RegExp(`["'\`(]${other.basePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/`);
      if (text.includes(`sections/${other.id}/`) || text.includes(`../${other.id}/`) || quotedBase.test(text)) {
        err(`${path.relative(ROOT, file)} references section "${other.id}" (${other.basePath})`);
      }
    }
  }
}

/* 4. Section CSS only styles its own scope root.
      Allowed unscoped: the document reset (html/body margin, box-sizing, scrollbars). */
const DOC_RESET = /^(\*|html, body|body, html|html)$/;
function splitBlocks(css) {
  const out = [];
  let i = 0, depth = 0, start = 0, preludeEnd = -1;
  while (i < css.length) {
    const c = css[i];
    if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < css.length && css[j] !== c) j += css[j] === '\\' ? 2 : 1;
      i = j + 1;
      continue;
    }
    if (c === '{') { if (depth === 0) preludeEnd = i; depth++; }
    else if (c === '}') {
      depth--;
      if (depth === 0) { out.push({ prelude: css.slice(start, preludeEnd), body: css.slice(preludeEnd + 1, i) }); start = i + 1; }
    }
    i++;
  }
  return out;
}
function checkCss(section, css, file) {
  for (const block of splitBlocks(css)) {
    const prelude = block.prelude.replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (!prelude) continue;
    if (prelude.startsWith('@')) {
      if (/^@(media|supports|layer|container)/.test(prelude)) checkCss(section, block.body, file);
      else if (!/^@(keyframes|font-face)/.test(prelude)) err(`${file}: unexpected at-rule "${prelude.split(/\s/)[0]}"`);
      continue;
    }
    // The document reset is the only rule allowed to style html/body directly.
    if (/^(html, body|body, html)$/.test(prelude.replace(/\s+/g, ' '))) continue;
    for (const raw of prelude.split(',')) {
      const sel = raw.trim();
      if (!sel) continue;
      if (sel.startsWith(section.cssScope)) continue;
      if (DOC_RESET.test(sel) || sel.startsWith('::')) continue;
      err(`${file}: selector "${sel}" is not scoped to ${section.cssScope}`);
    }
  }
}
for (const section of sections) {
  const file = path.join(ROOT, section.path, 'styles.css');
  if (fs.existsSync(file)) checkCss(section, fs.readFileSync(file, 'utf8'), path.relative(ROOT, file));
}

/* 5. Netlify settings stay untouched: the root build command and publish folder. */
const netlify = fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8');
if (!/command\s*=\s*"npm run build:dist"/.test(netlify)) err('netlify.toml no longer builds with `npm run build:dist`');
if (!/publish\s*=\s*"dist"/.test(netlify)) err('netlify.toml no longer publishes dist/');

/* 6. Every internal link in the built site resolves to a built file. */
function existsInDist(urlPath) {
  const clean = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  let file = path.join(DIST, clean);
  if (clean.endsWith('/')) file = path.join(file, 'index.html');
  if (fs.existsSync(file)) return true;
  if (fs.existsSync(path.join(DIST, clean, 'index.html'))) return true;
  return false;
}
if (fs.existsSync(DIST)) {
  for (const htmlFile of walk(DIST).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const refs = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]);
    for (const ref of new Set(refs)) {
      if (!existsInDist(ref)) err(`${path.relative(DIST, htmlFile)} links to ${ref}, which the build does not produce`);
    }
  }
} else {
  err('dist/ not found — run `npm run build` before `npm run check`');
}

/* ---------- report ---------- */

if (errors.length) {
  console.error(`✖ ${errors.length} isolation problem(s):`);
  for (const message of errors) console.error(`  · ${message}`);
  process.exit(1);
}
console.log(`✔ isolation ok: ${sections.length} sections, CSS scoped, no cross-section imports, links resolve`);
