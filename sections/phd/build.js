// PhD section build: a bilingual knowledge portfolio.
//
// Rendered pages, all from one template (index.html) and one body fragment each:
//   /phd/                     profile            pages/en/index.html
//   /phd/notes/               notes index        pages/en/notes.html
//   /phd/notes/<slug>/        one note           pages/en/notes/<slug>.html
//   /phd/es/                  profile (Spanish)  pages/es/index.html
//   /phd/es/notas/            notes index (ES)   pages/es/notas.html
//   /phd/es/notas/<slug>/     one note (ES)      pages/es/notas/<slug>.html
//
// The section imports nothing: content lives in content/ and pages/, styles in
// styles.css. Notes are generated from content/notes.js so every post carries the
// same header, the same "what this means for a company" block and the same source
// block; the build fails if a body is missing either.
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

const site = require('./content/site');
const notes = require('./content/notes');

const LANGS = ['en', 'es'];
const OTHER = { en: 'es', es: 'en' };
const MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
};

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function formatDate(iso, lang) {
  const [y, m, d] = iso.split('-').map(Number);
  return lang === 'es' ? `${d} de ${MONTHS.es[m - 1]} de ${y}` : `${d} ${MONTHS.en[m - 1]} ${y}`;
}

/* ---------- routes ---------- */

function route(lang, kind, slug) {
  if (lang === 'en') {
    if (kind === 'profile') return '/';
    if (kind === 'notes') return '/notes/';
    return `/notes/${slug}/`;
  }
  if (kind === 'profile') return '/es/';
  if (kind === 'notes') return '/es/notas/';
  return `/es/notas/${slug}/`;
}

function fragment(lang, kind, slug) {
  if (lang === 'en') {
    if (kind === 'profile') return 'pages/en/index.html';
    if (kind === 'notes') return 'pages/en/notes.html';
    return `pages/en/notes/${slug}.html`;
  }
  if (kind === 'profile') return 'pages/es/index.html';
  if (kind === 'notes') return 'pages/es/notas.html';
  return `pages/es/notas/${slug}.html`;
}

/* ---------- shared chrome ---------- */

function nav(lang, active) {
  const ui = site.ui[lang];
  const item = (label, kind, key) => {
    const current = key === active ? ' class="is-current" aria-current="page"' : '';
    return `<a href="${BASE_PATH}${route(lang, kind)}"${current}>${label}</a>`;
  };
  return `<nav class="phd-nav" aria-label="${ui.navLabel}">
        <a class="phd-brand" href="${BASE_PATH}/">${ui.brand}</a>
        <div class="phd-nav-links">
          ${item(ui.navProfile, 'profile', 'profile')}
          ${item(ui.navNotes, 'notes', 'notes')}
          <a class="phd-lang" href="__ALT_URL__" hreflang="${OTHER[lang]}" lang="${OTHER[lang]}">${ui.switchLabel}</a>
        </div>
      </nav>`;
}

function footer(lang) {
  const ui = site.ui[lang];
  return `<footer class="phd-footer">
        <p><a href="/">Pengyi Labs</a> · ${ui.footerLine}</p>
        <p class="phd-fineprint">${ui.fineprint}</p>
      </footer>`;
}

/* ---------- structured data ---------- */

function person(lang) {
  const jobTitle = lang === 'es'
    ? 'Doctorando en administración de empresas; MBA; once años en software'
    : 'PhD student in business administration; MBA; eleven years in software';
  const knowsAbout = lang === 'es'
    ? ['Adopción de inteligencia artificial', 'Grandes modelos de lenguaje', 'Proveedores de IA chinos y estadounidenses', 'PYMES de América Latina', 'Negocios China–América Latina', 'Teoría de la gestión', 'Métodos mixtos', 'Gestión de producto']
    : ['AI adoption', 'Large language models', 'Chinese and US AI vendors', 'Latin American SMEs', 'China–Latin America business', 'Management theory', 'Mixed methods', 'Product management'];
  return {
    '@type': 'Person',
    name: 'Rob Moya',
    jobTitle,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: 'University of Electronic Science and Technology of China (UESTC), Chengdu',
    },
    knowsAbout,
  };
}

function jsonLd(page) {
  const url = SITE_URL + BASE_PATH + route(page.lang, page.kind, page.slug);
  if (page.kind === 'profile') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: site.ui[page.lang].profileTitle,
      url,
      inLanguage: page.lang,
      mainEntity: person(page.lang),
    };
  }
  if (page.kind === 'notes') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: site.ui[page.lang].notesTitle,
      url,
      inLanguage: page.lang,
      about: (page.lang === 'es'
        ? ['Adopción de IA', 'Proveedores de IA', 'China', 'América Latina', 'Teoría de la gestión']
        : ['AI adoption', 'AI vendors', 'China', 'Latin America', 'Management theory']),
      hasPart: notes.map((n) => ({
        '@type': 'BlogPosting',
        headline: n[page.lang].title,
        url: SITE_URL + BASE_PATH + route(page.lang, 'post', n.slug),
        datePublished: n.date,
      })),
    };
  }
  const note = notes.find((n) => n.slug === page.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: note[page.lang].title,
    description: note[page.lang].standfirst,
    url,
    inLanguage: page.lang,
    datePublished: note.date,
    author: person(page.lang),
    isBasedOn: note.source.url || undefined,
    publisher: { '@type': 'Organization', name: 'Pengyi Labs' },
  };
}

/* ---------- notes index ---------- */

function categoryById(id) {
  const found = site.categories.find((c) => c.id === id);
  if (!found) throw new Error(`unknown category "${id}"`);
  return found;
}

function notesList(lang) {
  return site.categories.map((cat) => {
    const items = notes
      .filter((n) => n.category === cat.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    if (!items.length) throw new Error(`category "${cat.id}" has no notes`);
    const list = items.map((n) => `        <li>
          <a href="${BASE_PATH}${route(lang, 'post', n.slug)}">
            <span class="phd-note-meta">${site.kinds[n.kind][lang]} · ${formatDate(n.date, lang)}</span>
            <span class="phd-note-title">${esc(n[lang].title)}</span>
            <span class="phd-note-standfirst">${esc(n[lang].standfirst)}</span>
          </a>
        </li>`).join('\n');
    return `      <section class="phd-cat" id="${cat.id}">
        <h2>${cat[lang].name}</h2>
        <p class="phd-cat-q">${cat[lang].question}</p>
        <ul class="phd-notelist">
${list}
        </ul>
      </section>`;
  }).join('\n');
}

/* ---------- one note ---------- */

function renderPost(note, lang, body) {
  if (!body.includes('phd-meaning')) {
    throw new Error(`${fragment(lang, 'post', note.slug)}: missing the "phd-meaning" block`);
  }
  if (!/<h2[\s>]/.test(body)) {
    throw new Error(`${fragment(lang, 'post', note.slug)}: a note needs at least one <h2> section`);
  }
  const ui = site.ui[lang];
  const cat = categoryById(note.category);
  const source = note.source.url
    ? ` <a href="${note.source.url}" rel="noopener">${ui.sourceLink}</a>`
    : '';
  const sourceNote = note.source.note
    ? `\n          <p class="phd-source-note">${esc(note.source.note)}</p>`
    : '';
  return `<article class="phd-post">
        <header class="phd-post-head">
          <p class="phd-kicker">${cat[lang].name} · ${site.kinds[note.kind][lang]}</p>
          <h1>${esc(note[lang].title)}</h1>
          <p class="phd-lead">${esc(note[lang].standfirst)}</p>
          <p class="phd-post-date"><time datetime="${note.date}">${formatDate(note.date, lang)}</time></p>
        </header>

        <div class="phd-post-body">
${body.trimEnd()}
        </div>

        <footer class="phd-post-foot">
          <section class="phd-source">
            <h2>${ui.sourceHeading}</h2>
            <p>${esc(note.source.label)}${source}</p>${sourceNote}
          </section>
          <p class="phd-back"><a href="${BASE_PATH}${route(lang, 'notes')}">${ui.backToNotes}</a></p>
        </footer>
      </article>`;
}

/* ---------- build ---------- */

const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (!template.includes('<!--#content-->')) {
  throw new Error('index.html is missing the <!--#content--> slot');
}

const pages = [];
for (const lang of LANGS) {
  for (const kind of ['profile', 'notes']) {
    pages.push({ lang, kind });
  }
  for (const note of notes) {
    pages.push({ lang, kind: 'post', slug: note.slug });
  }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const manifestPages = [];

for (const page of pages) {
  const ui = site.ui[page.lang];
  const note = page.kind === 'post' ? notes.find((n) => n.slug === page.slug) : null;
  const file = path.join(ROOT, fragment(page.lang, page.kind, page.slug));
  if (!fs.existsSync(file)) throw new Error(`${path.relative(ROOT, file)} is missing`);
  let body = fs.readFileSync(file, 'utf8');

  if (page.kind === 'notes') body = body.replace('<!--#notes-list-->', notesList(page.lang));
  if (body.includes('<!--#notes-list-->')) throw new Error(`${path.relative(ROOT, file)}: unreplaced notes list slot`);

  let content;
  if (page.kind === 'post') {
    content = renderPost(note, page.lang, body);
  } else {
    content = body.trimEnd();
  }

  const title = page.kind === 'post' ? `${note[page.lang].title} — Pengyi Labs` : ui[page.kind + 'Title'];
  const description = page.kind === 'post' ? note[page.lang].standfirst : ui[page.kind + 'Description'];
  const pathName = route(page.lang, page.kind, page.slug);
  const canonical = SITE_URL + BASE_PATH + pathName;
  const altPath = route(OTHER[page.lang], page.kind, page.slug);
  const altUrl = SITE_URL + BASE_PATH + altPath;
  const hreflang = [
    `  <link rel="alternate" hreflang="en" href="${esc(SITE_URL + BASE_PATH + route('en', page.kind, page.slug))}">`,
    `  <link rel="alternate" hreflang="es" href="${esc(SITE_URL + BASE_PATH + route('es', page.kind, page.slug))}">`,
    `  <link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + BASE_PATH + route('en', page.kind, page.slug))}">`,
  ].join('\n');

  let html = template
    .replace('<!--#content-->', content)
    .replace('__NAV__', nav(page.lang, page.kind === 'post' ? 'notes' : page.kind).replace('__ALT_URL__', BASE_PATH + altPath))
    .replace('__FOOTER__', footer(page.lang))
    .replace(/__BASE__/g, BASE_PATH)
    .replace(/__LANG__/g, page.lang)
    .replace(/__OG_LOCALE__/g, page.lang === 'es' ? 'es_ES' : 'en_US')
    .replace(/__OG_LOCALE_ALT__/g, page.lang === 'es' ? 'en_US' : 'es_ES')
    .replace(/__OG_TYPE__/g, page.kind === 'post' ? 'article' : 'website')
    .replace('__HREFLANG__', hreflang)
    .replace(/__TITLE__/g, esc(title))
    .replace(/__DESCRIPTION__/g, esc(description))
    .replace(/__CANONICAL__/g, esc(canonical))
    .replace(/__ALT_URL__/g, esc(altUrl))
    .replace(/__OG_IMAGE__/g, esc(SITE_URL + '/og.png'))
    .replace('__JSONLD__', '  ' + `<script type="application/ld+json">\n${JSON.stringify(jsonLd(page), null, 2)}\n  </script>`);

  const leftover = html.match(/__[A-Z_]+__/);
  if (leftover) throw new Error(`${path.relative(ROOT, file)}: unreplaced token ${leftover[0]}`);

  const outFile = path.join(OUT_DIR, pathName.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);

  manifestPages.push({ loc: BASE_PATH + pathName, lastmod: today });
}

fs.copyFileSync(path.join(ROOT, 'styles.css'), path.join(OUT_DIR, 'styles.css'));

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify({ section: ID, pages: manifestPages }, null, 2) + '\n');

console.log(`${ID} ready: ${pages.length} pages · 2 languages · ${BASE_PATH}`);
