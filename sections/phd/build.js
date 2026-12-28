// PhD section build: render the three research pages from index.html (the shared
// template) plus one body fragment per page, and copy the section stylesheet.
//
// The section imports nothing: its content lives in pages/*.html and its styles in
// styles.css. Sitemap entries are written to the manifest so the root build can
// publish them; no other section is referenced.
//
// Injected by the root build:
//   SECTION_OUT_DIR     output folder     (default ../../dist/phd)
//   SECTION_BASE_PATH   public URL prefix (default /phd)
//   SECTION_MANIFEST    manifest file     (default ../../.build/phd.json)
const fs = require('fs');
const path = require('path');

const ID = 'phd';
const ROOT = __dirname;
const OUT_DIR = process.env.SECTION_OUT_DIR
  ? path.resolve(process.env.SECTION_OUT_DIR)
  : path.join(ROOT, '..', '..', 'dist', ID);
const BASE_PATH = (process.env.SECTION_BASE_PATH || '/' + ID).replace(/\/+$/, '');
const MANIFEST = process.env.SECTION_MANIFEST
  ? path.resolve(process.env.SECTION_MANIFEST)
  : path.join(ROOT, '..', '..', '.build', ID + '.json');
const SITE_URL = (
  process.env.URL ||
  process.env.DEPLOY_PRIME_URL ||
  'https://pengyilabs.com'
).replace(/\/+$/, '');

const PAGES = [
  {
    file: 'pages/index.html',
    out: 'index.html',
    path: '/',
    title: 'Doctorado en UESTC: adopción de IA en PYMES de América Latina — Pengyi Labs',
    description: 'Investigación doctoral en UESTC (Chengdu) sobre cómo las PYMES de América Latina adoptan IA y grandes modelos de lenguaje. Teoría, métodos y evidencia.',
    profile: true,
  },
  {
    file: 'pages/aprendizaje.html',
    out: 'aprendizaje/index.html',
    path: '/aprendizaje/',
    title: 'Qué aprendí en el doctorado: teoría, estadística y minería de datos — Pengyi Labs',
    description: 'Asignaturas, notas y métodos del primer año del doctorado en UESTC: teoría de la gestión, estadística, minería de datos e inteligencia artificial.',
    profile: false,
  },
  {
    file: 'pages/investigacion.html',
    out: 'investigacion/index.html',
    path: '/investigacion/',
    title: 'Investigación: adopción de IA y LLM en América Latina — Pengyi Labs',
    description: 'El hueco, las preguntas candidatas y la revisión de literatura de una tesis sobre adopción de IA y LLM en PYMES latinoamericanas.',
    profile: false,
  },
];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function profileJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    name: 'Investigación doctoral — Pengyi Labs',
    url: SITE_URL + BASE_PATH + '/',
    inLanguage: 'es',
    mainEntity: {
      '@type': 'Person',
      name: 'Rob Moya',
      jobTitle: 'Investigador doctoral en Administración de Empresas',
      affiliation: {
        '@type': 'CollegeOrUniversity',
        name: 'University of Electronic Science and Technology of China (UESTC)',
      },
      knowsAbout: [
        'Adopción de inteligencia artificial',
        'Grandes modelos de lenguaje',
        'Pequeñas y medianas empresas',
        'América Latina',
        'Sistemas de información',
        'Comportamiento del consumidor',
        'Métodos mixtos',
        'Teoría fundamentada',
      ],
    },
  };
  return '<script type="application/ld+json">\n' + JSON.stringify(data, null, 2) + '\n  </script>';
}

const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (!template.includes('<!--#content-->')) {
  throw new Error('index.html is missing the <!--#content--> slot');
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const manifestPages = [];

for (const page of PAGES) {
  const body = fs.readFileSync(path.join(ROOT, page.file), 'utf8');
  const canonical = SITE_URL + BASE_PATH + page.path;
  const jsonld = page.profile ? '  ' + profileJsonLd() : '';

  let html = template
    .replace('<!--#content-->', body)
    .replace(/__BASE__/g, BASE_PATH)
    .replace(/__TITLE__/g, esc(page.title))
    .replace(/__DESCRIPTION__/g, esc(page.description))
    .replace(/__CANONICAL__/g, esc(canonical))
    .replace(/__OG_IMAGE__/g, esc(SITE_URL + '/og.png'))
    .replace(/__JSONLD__/g, jsonld);

  const leftover = html.match(/__[A-Z_]+__/);
  if (leftover) throw new Error(`${page.file}: unreplaced token ${leftover[0]}`);

  const outFile = path.join(OUT_DIR, page.out);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);

  manifestPages.push({ loc: BASE_PATH + page.path, lastmod: today });
}

fs.copyFileSync(path.join(ROOT, 'styles.css'), path.join(OUT_DIR, 'styles.css'));

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify({ section: ID, pages: manifestPages }, null, 2) + '\n');

console.log(ID + ' ready: ' + PAGES.length + ' pages · ' + BASE_PATH);
