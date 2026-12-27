// Section shell build: copy index.html (with __BASE__ resolved) and styles.css into
// the section output folder. This section is a placeholder, so it indexes nothing.
//
// Injected by the root build:
//   SECTION_OUT_DIR     output folder     (default ../../dist/china-ai)
//   SECTION_BASE_PATH   public URL prefix (default /china-ai)
//   SECTION_MANIFEST    manifest file     (default ../../.build/china-ai.json)
const fs = require('fs');
const path = require('path');

const ID = 'china-ai';
const ROOT = __dirname;
const OUT_DIR = process.env.SECTION_OUT_DIR
  ? path.resolve(process.env.SECTION_OUT_DIR)
  : path.join(ROOT, '..', '..', 'dist', ID);
const BASE_PATH = (process.env.SECTION_BASE_PATH || '/' + ID).replace(/\/+$/, '');
const MANIFEST = process.env.SECTION_MANIFEST
  ? path.resolve(process.env.SECTION_MANIFEST)
  : path.join(ROOT, '..', '..', '.build', ID + '.json');

// One page, one stylesheet: the whole shell is a single static document.
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
  .replace(/__BASE__/g, BASE_PATH);
if (html.includes('__BASE__')) throw new Error('Unreplaced __BASE__ token in index.html');

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html);
fs.copyFileSync(path.join(ROOT, 'styles.css'), path.join(OUT_DIR, 'styles.css'));

// Nothing is indexed yet: the manifest is a valid but empty page list.
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify({ section: ID, pages: [] }) + '\n');

console.log(ID + ' ready: 1 page · ' + BASE_PATH);
