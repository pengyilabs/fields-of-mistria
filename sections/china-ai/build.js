// China AI section build: a Spanish, forum-style feed of translated Chinese AI posts.
//
// Rendered pages, all from index.html (shell) plus one body fragment per thread:
//   /china-ai/                        feed            (generated from posts)
//   /china-ai/hilo/<slug>/            one thread      pages/hilos/<slug>.html
//   /china-ai/fuente/<id>/            source profile  (generated from sources)
//   /china-ai/tema/<tag>/             tag archive     (generated from posts)
//   /china-ai/como-traducimos/        editorial policy
//
// No network, no dependencies: the build reads local content only. Ingestion is a
// separate manual step (see AGENTS.md). If the section fails, the whole deploy fails.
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
const SITE_URL = (
  process.env.URL ||
  process.env.DEPLOY_PRIME_URL ||
  'https://pengyilabs.com'
).replace(/\/+$/, '');

// The section is still registered as "placeholder" in shared/sections.json and the
// corpus is below the launch threshold agreed in the research report. Until both
// change (separate shared/ PR + this flag), pages are noindex and stay out of the
// sitemap manifest.
const INDEXABLE = false;

const site = require('./content/site');
const sources = require('./content/sources');
const posts = require('./content/posts');

const TEMPLATE = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const MONTHS = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
];
const MONTHS_LONG = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function fail(message) {
  console.error(`\n✖ ${ID}: ${message}`);
  process.exit(1);
}

function beijingDate() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

const TODAY = beijingDate();

function formatShort(iso) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function formatLong(iso) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} de ${MONTHS_LONG[m - 1]} de ${y}`;
}

function sourceById(id) {
  const found = sources.find((s) => s.id === id);
  if (!found) fail(`unknown source "${id}"`);
  return found;
}

function sourcePath(id) {
  return `/fuente/${id}/`;
}

function threadPath(slug) {
  return `/hilo/${slug}/`;
}

function tagPath(tag) {
  return `/tema/${tag}/`;
}

function handleText(source) {
  if (source.kind === 'wechat') {
    return [source.handle.wechat, source.handle.biz].filter(Boolean).join(' · ');
  }
  return source.handle.discourse || '';
}

function mark(source) {
  return source.kind === 'wechat' ? 'WX' : 'TR';
}

function sortPosts() {
  return [...posts].sort((a, b) => {
    const pin = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pin) return pin;
    return b.original.publishedAt.localeCompare(a.original.publishedAt);
  });
}

const SORTED = sortPosts();

/* ---------- validation: editorial rules that must fail loudly ---------- */

function validate() {
  const sourceIds = new Set();

  for (const source of sources) {
    if (!/^[a-z0-9-]+$/.test(source.id)) fail(`invalid source id "${source.id}"`);
    if (sourceIds.has(source.id)) fail(`duplicate source id "${source.id}"`);
    sourceIds.add(source.id);
    if (!['wechat', 'forum'].includes(source.kind)) fail(`source "${source.id}": unknown kind`);
    if (!['active', 'planned'].includes(source.status)) fail(`source "${source.id}": unknown status`);

    if (source.status === 'active') {
      if (!/^https:\/\//.test(source.url || '')) fail(`source "${source.id}": active source needs an https URL`);
      if (!source.access || !source.access.method || source.access.method === 'tbd') {
        fail(`source "${source.id}": active source needs a real access method`);
      }
      for (const key of ['description', 'coverage', 'accessNote', 'attribution']) {
        if (!source[key]) fail(`source "${source.id}": missing ${key}`);
      }
    } else if (posts.some((p) => p.source === source.id)) {
      fail(`source "${source.id}" is planned but has posts; verify and activate it first`);
    }
  }

  const slugs = new Set();
  const originalUrls = new Set();

  for (const post of posts) {
    if (!/^[a-z0-9-]+$/.test(post.slug)) fail(`invalid slug "${post.slug}"`);
    if (slugs.has(post.slug)) fail(`duplicate slug "${post.slug}"`);
    slugs.add(post.slug);

    const source = sourceById(post.source);
    if (source.status !== 'active') fail(`post "${post.slug}" uses a non-active source`);

    if (!post.tags || !post.tags.length) fail(`post "${post.slug}": needs at least one tag`);
    for (const tag of post.tags) {
      if (!site.tags[tag]) fail(`post "${post.slug}": unknown tag "${tag}"`);
    }

    const original = post.original;
    if (!/^https:\/\//.test(original.url || '')) fail(`post "${post.slug}": original URL must be https`);
    if (originalUrls.has(original.url)) fail(`duplicate original URL "${original.url}"`);
    originalUrls.add(original.url);
    if (!original.lang || !original.author || !original.title) fail(`post "${post.slug}": incomplete original metadata`);
    if (!/\+08:00$/.test(original.publishedAt)) fail(`post "${post.slug}": publishedAt must carry the +08:00 offset`);
    if (Number.isNaN(Date.parse(original.publishedAt))) fail(`post "${post.slug}": invalid publishedAt`);
    if (Date.parse(original.publishedAt) > Date.parse(post.capturedAt)) {
      fail(`post "${post.slug}": published after capture`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.translatedAt)) fail(`post "${post.slug}": invalid translatedAt`);
    if (!post.es || !post.es.title || !post.es.standfirst) fail(`post "${post.slug}": missing Spanish title or standfirst`);
    if (post.es.title.length > 80) fail(`post "${post.slug}": Spanish title is too long`);
    if (post.es.standfirst.length < 100 || post.es.standfirst.length > 240) {
      fail(`post "${post.slug}": standfirst must be 100-240 characters`);
    }
    if (!site.kinds[post.kind]) fail(`post "${post.slug}": unknown kind "${post.kind}"`);

    const fragment = path.join(ROOT, 'pages', 'hilos', post.slug + '.html');
    if (!fs.existsSync(fragment)) fail(`missing body fragment ${path.relative(ROOT, fragment)}`);
    const body = fs.readFileSync(fragment, 'utf8');
    if (!/<h2[\s>]/.test(body)) fail(`post "${post.slug}": body needs at least one <h2>`);
    if (!body.includes('class="cia-significado"')) fail(`post "${post.slug}": body needs the cia-significado aside`);
    if (post.kind === 'summary' && !body.includes('<!-- resumen -->')) {
      fail(`post "${post.slug}": a summary must be marked with <!-- resumen -->`);
    }
  }

  if (!Object.keys(site.tags).length) fail('site.tags is empty');
}

/* ---------- shared chrome ---------- */

function nav(active) {
  const items = site.nav.map((item) => {
    const href = item.href === '/' ? `${BASE_PATH}/` : `${BASE_PATH}${item.href}`;
    const current = item.key === active ? ' class="is-current" aria-current="page"' : '';
    return `<a href="${esc(href)}"${current}>${esc(item.label)}</a>`;
  }).join('');

  return `<header class="cia-topbar">
      <div class="cia-topbar-inner">
        <a class="cia-brand" href="${esc(BASE_PATH)}/">
          <span class="cia-brand-main">${esc(site.brand)}</span>
          <span class="cia-brand-sub">${esc(site.sectionLabel)}</span>
        </a>
        <nav class="cia-nav" aria-label="Sección">${items}</nav>
      </div>
    </header>`;
}

function footer() {
  return `<footer class="cia-footer">
      <div class="cia-footer-inner">
        <p>${esc(site.footer.line)}</p>
        <p class="cia-fineprint">${esc(site.footer.fineprint)}</p>
        <p class="cia-fineprint"><a href="https://github.com/pengyilabs/pengyilabshub" rel="noopener noreferrer">Repositorio</a></p>
      </div>
    </footer>`;
}

function jsonLdScript(data) {
  const json = JSON.stringify(data).replace(/<\//g, '<\\/');
  return `  <script type="application/ld+json">${json}</script>`;
}

function shell({ pathName, title, description, jsonLd, content, active }) {
  const canonical = `${SITE_URL}${BASE_PATH}${pathName}`;
  let html = TEMPLATE
    .replace(/__BASE__/g, () => BASE_PATH)
    .replace('__ROBOTS__', () => (INDEXABLE ? '' : '<meta name="robots" content="noindex, follow">'))
    .replace(/__TITLE__/g, () => esc(title))
    .replace(/__DESCRIPTION__/g, () => esc(description))
    .replace(/__CANONICAL__/g, () => esc(canonical))
    .replace('__JSONLD__', () => jsonLdScript(jsonLd))
    .replace('__NAV__', () => nav(active))
    .replace('__CONTENT__', () => content)
    .replace('__FOOTER__', () => footer());

  const leftover = html.match(/__[A-Z_]+__/);
  if (leftover) fail(`unreplaced token ${leftover[0]} on ${pathName}`);
  return html;
}

/* ---------- components ---------- */

function sourceChip(source) {
  return `<a class="cia-chip cia-chip--source" href="${esc(BASE_PATH + sourcePath(source.id))}">${esc(source.nameEs)}</a>`;
}

function metricLine(post) {
  if (!post.metrics) {
    return `<span class="cia-muted">${esc(site.ui.official)}</span>`;
  }
  const m = post.metrics;
  const replies = m.replies === 0 ? site.ui.noResponses : `${m.replies} ${site.ui.responses}`;
  return `<span>${esc(replies)}</span>
        <span class="cia-dot" aria-hidden="true">·</span>
        <span>${m.views} ${esc(site.ui.views)}</span>
        <span class="cia-dot" aria-hidden="true">·</span>
        <span class="cia-muted">${esc(site.ui.forumData)} ${esc(formatShort(m.at))}</span>`;
}

function row(post) {
  const source = sourceById(post.source);
  const href = BASE_PATH + threadPath(post.slug);
  return `<article class="cia-row">
      <span class="cia-thumb" aria-hidden="true">${esc(mark(source))}</span>
      <div class="cia-row-body">
        <p class="cia-row-meta">
          ${sourceChip(source)}
          <time datetime="${esc(post.original.publishedAt)}">${esc(formatShort(post.original.publishedAt))}</time>
          <span class="cia-dot" aria-hidden="true">·</span>
          <span>${esc(site.kinds[post.kind])}</span>
        </p>
        <h2><a href="${esc(href)}">${esc(post.es.title)}</a></h2>
        <p class="cia-row-standfirst">${esc(post.es.standfirst)}</p>
        <p class="cia-row-foot">
          ${metricLine(post)}
          <a class="cia-more" href="${esc(href)}">${esc(site.ui.readThread)} <span aria-hidden="true">→</span></a>
        </p>
      </div>
    </article>`;
}

function tagChips(post) {
  return post.tags
    .map((tag) => `<a class="cia-chip cia-chip--tag" href="${esc(BASE_PATH + tagPath(tag))}">#${esc(site.tags[tag])}</a>`)
    .join('\n          ');
}

/* ---------- feed ---------- */

function renderFeed() {
  const active = sources.filter((s) => s.status === 'active');
  const planned = sources.filter((s) => s.status === 'planned');
  const usedTags = Object.keys(site.tags).filter((tag) => posts.some((p) => p.tags.includes(tag)));

  const sourceFilters = active
    .map((s) => `<a class="cia-chip" href="${esc(BASE_PATH + sourcePath(s.id))}">${esc(s.nameEs)} <span class="cia-count">${posts.filter((p) => p.source === s.id).length}</span></a>`)
    .join('\n        ');
  const plannedFilters = planned
    .map((s) => `<span class="cia-chip cia-chip--off" title="Fuente en preparación">${esc(s.nameEs)} <span class="cia-count">—</span></span>`)
    .join('\n        ');

  const rail = `<aside class="cia-rail" aria-label="Fuentes y temas">
      <section class="cia-rail-block">
        <h2>${esc(site.ui.sources)}</h2>
        <ul class="cia-rail-list">
          ${active.map((s) => `<li><a href="${esc(BASE_PATH + sourcePath(s.id))}">${esc(s.nameEs)} <span class="cia-count">${posts.filter((p) => p.source === s.id).length}</span></a></li>`).join('\n          ')}
          ${planned.map((s) => `<li><span class="cia-rail-off">${esc(s.nameEs)} <span class="cia-count">${esc(site.ui.planned)}</span></span></li>`).join('\n          ')}
        </ul>
      </section>
      <section class="cia-rail-block">
        <h2>${esc(site.ui.tags)}</h2>
        <ul class="cia-rail-list">
          ${usedTags.map((tag) => `<li><a href="${esc(BASE_PATH + tagPath(tag))}">#${esc(site.tags[tag])} <span class="cia-count">${posts.filter((p) => p.tags.includes(tag)).length}</span></a></li>`).join('\n          ')}
        </ul>
      </section>
      <p class="cia-rail-note"><a href="${esc(BASE_PATH)}/como-traducimos/">${esc(site.nav[1].label)}</a></p>
    </aside>`;

  return `<section class="cia-masthead">
      <p class="cia-kicker">${esc(site.feed.kicker)}</p>
      <h1>${esc(site.feed.title)}</h1>
      <p class="cia-tagline">${esc(site.feed.tagline)}</p>
      <div class="cia-chips" aria-label="Filtrar por fuente">
        ${sourceFilters}
        ${plannedFilters}
      </div>
      <p class="cia-feed-stats">${posts.length} hilos · ${active.length} fuentes activas · ${esc(site.ui.updated)} ${esc(formatShort(TODAY))}</p>
    </section>

    <div class="cia-layout">
      ${rail}
      <section class="cia-feed" aria-label="Últimos hilos">
        <div class="cia-feed-head">
          <h2>${esc(site.ui.latest)}</h2>
        </div>
        <div class="cia-rows">
          ${SORTED.map(row).join('\n          ')}
        </div>
      </section>
    </div>`;
}

function feedJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${site.feed.title} — foro en español`,
    description: site.feed.description,
    url: SITE_URL + BASE_PATH + '/',
    inLanguage: 'es',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: SORTED.map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: SITE_URL + BASE_PATH + threadPath(post.slug),
        name: post.es.title,
      })),
    },
  };
}

/* ---------- thread ---------- */

function renderThread(post, index) {
  const source = sourceById(post.source);
  const body = fs.readFileSync(path.join(ROOT, 'pages', 'hilos', post.slug + '.html'), 'utf8').trim();
  const related = SORTED.filter((p) => p.source === post.source && p.slug !== post.slug).slice(0, 3);
  const newer = SORTED[index - 1];
  const older = SORTED[index + 1];

  const pager = [
    newer
      ? `<a class="cia-pager-link" href="${esc(BASE_PATH + threadPath(newer.slug))}"><span>${esc(site.ui.newest)}</span>${esc(newer.es.title)}</a>`
      : '',
    older
      ? `<a class="cia-pager-link cia-pager-link--next" href="${esc(BASE_PATH + threadPath(older.slug))}"><span>${esc(site.ui.older)}</span>${esc(older.es.title)}</a>`
      : '',
  ].filter(Boolean).join('\n        ');

  return `<article class="cia-thread">
      <header class="cia-thread-head">
        <p class="cia-kicker">
          ${sourceChip(source)}
          <time datetime="${esc(post.original.publishedAt)}">${esc(formatShort(post.original.publishedAt))}</time>
          <span class="cia-dot" aria-hidden="true">·</span>
          <span>${esc(site.kinds[post.kind])}</span>
        </p>
        <h1>${esc(post.es.title)}</h1>
        <p class="cia-lead">${esc(post.es.standfirst)}</p>
        <div class="cia-original">
          <p class="cia-original-label">${esc(site.ui.sourceTitle)}</p>
          <p class="cia-zh" lang="zh-CN">${esc(post.original.title)}</p>
          <a class="cia-original-link" href="${esc(post.original.url)}" rel="noopener noreferrer">${esc(site.ui.original)} (chino) <span aria-hidden="true">↗</span></a>
        </div>
        <p class="cia-thread-tags">${tagChips(post)}</p>
      </header>

      <div class="cia-thread-grid">
        <div class="cia-thread-body">
${body}
        </div>
        <aside class="cia-thread-rail" aria-label="Datos del hilo">
          <p class="cia-rail-label">${esc(site.ui.position)} ${index + 1} / ${SORTED.length}</p>
          <p class="cia-rail-source">${esc(source.nameEs)}</p>
          <p class="cia-rail-meta">
            <time datetime="${esc(post.original.publishedAt)}">${esc(formatLong(post.original.publishedAt))}</time><br>
            ${esc(site.kinds[post.kind])}
          </p>
          <p class="cia-rail-meta">${metricLine(post)}</p>
          <p><a class="cia-rail-link" href="${esc(BASE_PATH + sourcePath(source.id))}">${esc(site.ui.profile)} →</a></p>
        </aside>
      </div>

      <footer class="cia-thread-foot">
        <section class="cia-source-block" aria-label="Fuente original">
          <h2>${esc(site.ui.source)}</h2>
          <p class="cia-source-original" lang="zh-CN">${esc(post.original.title)}</p>
          <p class="cia-source-line">${esc(post.original.author)} · <time datetime="${esc(post.original.publishedAt)}">${esc(formatLong(post.original.publishedAt))}</time> · ${esc(source.name)}</p>
          <p><a href="${esc(post.original.url)}" rel="noopener noreferrer">${esc(site.ui.original)} <span aria-hidden="true">↗</span></a></p>
          <p class="cia-source-note">${esc(site.ui.translationNote[post.kind])}</p>
        </section>

        ${pager ? `<nav class="cia-pager" aria-label="Más hilos">\n        ${pager}\n        </nav>` : ''}

        ${related.length ? `<section class="cia-related">
          <h2>${esc(site.ui.moreFrom)} ${esc(source.nameEs)}</h2>
          <div class="cia-rows">
            ${related.map(row).join('\n            ')}
          </div>
        </section>` : ''}

        <p class="cia-back"><a href="${esc(BASE_PATH)}/">← ${esc(site.ui.backToFeed)}</a></p>
      </footer>
    </article>`;
}

function threadJsonLd(post) {
  return {
    '@context': 'https://schema.org',
    '@type': 'DiscussionForumPosting',
    headline: post.es.title,
    description: post.es.standfirst,
    url: SITE_URL + BASE_PATH + threadPath(post.slug),
    inLanguage: 'es',
    datePublished: post.translatedAt,
    dateCreated: post.original.publishedAt,
    isBasedOn: post.original.url,
    author: { '@type': 'Organization', name: post.original.author },
    publisher: { '@type': 'Organization', name: 'Pengyi Labs' },
  };
}

/* ---------- source profile ---------- */

function renderSource(source) {
  const list = SORTED.filter((post) => post.source === source.id);
  return `<header class="cia-source-head">
      <span class="cia-thumb cia-thumb--lg" aria-hidden="true">${esc(mark(source))}</span>
      <div>
        <p class="cia-kicker">${esc(site.ui.source)}</p>
        <h1>${esc(source.nameEs)}</h1>
        <p class="cia-lead">${esc(source.description)}</p>
        <p class="cia-source-meta">
          <code>${esc(handleText(source))}</code>
          <span class="cia-dot" aria-hidden="true">·</span>
          ${esc(site.ui.active)}
          <span class="cia-dot" aria-hidden="true">·</span>
          ${list.length} hilos
          <span class="cia-dot" aria-hidden="true">·</span>
          ${esc(site.ui.updated)} ${esc(formatShort(TODAY))}
        </p>
      </div>
    </header>

    <section class="cia-facts">
      <div>
        <h2>Qué cubrimos</h2>
        <p>${esc(source.coverage)}</p>
      </div>
      <div>
        <h2>Cómo se accede</h2>
        <p>${esc(source.accessNote)}</p>
      </div>
      <div>
        <h2>Ritmo</h2>
        <p>${esc(source.frequency)}</p>
      </div>
      <div>
        <h2>Atribución</h2>
        <p>${esc(source.attribution)}</p>
      </div>
    </section>

    <section class="cia-source-threads" aria-label="Hilos de esta fuente">
      <div class="cia-feed-head"><h2>Hilos</h2></div>
      <div class="cia-rows">
        ${list.map(row).join('\n        ')}
      </div>
    </section>`;
}

function sourceJsonLd(source) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${source.nameEs} — ${site.brand}`,
    url: SITE_URL + BASE_PATH + sourcePath(source.id),
    inLanguage: 'es',
    about: { '@type': 'Organization', name: source.name },
  };
}

/* ---------- tag archive ---------- */

function renderTag(tag) {
  const list = SORTED.filter((post) => post.tags.includes(tag));
  const label = site.tags[tag];
  return `<section class="cia-masthead cia-masthead--tag">
      <p class="cia-kicker">${esc(site.ui.tags)}</p>
      <h1>#${esc(label)}</h1>
      <p class="cia-tagline">${list.length} ${list.length === 1 ? 'hilo' : 'hilos'} con este tema. Todos enlazan al original chino.</p>
      <p class="cia-feed-stats"><a href="${esc(BASE_PATH)}/">← ${esc(site.ui.backToFeed)}</a></p>
    </section>

    <div class="cia-rows">
      ${list.map(row).join('\n      ')}
    </div>`;
}

function tagJsonLd(tag) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `#${site.tags[tag]} — ${site.brand}`,
    url: SITE_URL + BASE_PATH + tagPath(tag),
    inLanguage: 'es',
  };
}

/* ---------- method page ---------- */

function renderMethod() {
  const sections = site.method.sections
    .map((section) => `<section class="cia-prose">
        <h2>${esc(section.title)}</h2>
        ${section.html}
      </section>`)
    .join('\n      ');

  return `<header class="cia-masthead cia-masthead--method">
      <p class="cia-kicker">${esc(site.method.kicker)}</p>
      <h1>${esc(site.method.title)}</h1>
      <p class="cia-tagline">${esc(site.method.lead)}</p>
    </header>
    <div class="cia-method">
      ${sections}
    </div>`;
}

function methodJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${site.method.title} — ${site.brand}`,
    url: SITE_URL + BASE_PATH + '/como-traducimos/',
    inLanguage: 'es',
  };
}

/* ---------- build ---------- */

validate();

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const manifestPages = [];

function writePage(pathName, html, lastmod) {
  const rel = pathName === '/' ? '' : pathName.replace(/^\/+|\/+$/g, '');
  const outFile = path.join(OUT_DIR, rel, 'index.html');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  manifestPages.push({
    loc: `${BASE_PATH}${pathName === '/' ? '/' : pathName}`,
    lastmod,
  });
}

// Feed
writePage('/', shell({
  pathName: '/',
  title: `${site.feed.title} — foro en español · ${site.sectionLabel}`,
  description: site.feed.description,
  jsonLd: feedJsonLd(),
  content: renderFeed(),
  active: 'feed',
}), SORTED[0].translatedAt);

// Threads
SORTED.forEach((post, index) => {
  writePage(threadPath(post.slug), shell({
    pathName: threadPath(post.slug),
    title: `${post.es.title} — ${site.brand} · ${site.sectionLabel}`,
    description: post.es.standfirst,
    jsonLd: threadJsonLd(post),
    content: renderThread(post, index),
    active: 'feed',
  }), post.translatedAt);
});

// Source profiles (active only: a planned source has no verified data to show)
sources.filter((s) => s.status === 'active').forEach((source) => {
  writePage(sourcePath(source.id), shell({
    pathName: sourcePath(source.id),
    title: `${source.nameEs} — ${site.ui.source} · ${site.brand}`,
    description: source.description,
    jsonLd: sourceJsonLd(source),
    content: renderSource(source),
    active: 'feed',
  }), TODAY);
});

// Tag archives
Object.keys(site.tags)
  .filter((tag) => posts.some((p) => p.tags.includes(tag)))
  .forEach((tag) => {
    writePage(tagPath(tag), shell({
      pathName: tagPath(tag),
      title: `#${site.tags[tag]} — ${site.brand}`,
      description: `Hilos sobre ${site.tags[tag].toLowerCase()} en el foro de IA en China.`,
      jsonLd: tagJsonLd(tag),
      content: renderTag(tag),
      active: 'feed',
    }), TODAY);
  });

// Method
writePage('/como-traducimos/', shell({
  pathName: '/como-traducimos/',
  title: `${site.method.title} — ${site.brand} · ${site.sectionLabel}`,
  description: site.method.lead,
  jsonLd: methodJsonLd(),
  content: renderMethod(),
  active: 'method',
}), TODAY);

fs.copyFileSync(path.join(ROOT, 'styles.css'), path.join(OUT_DIR, 'styles.css'));

const assetsDir = path.join(ROOT, 'assets');
if (fs.existsSync(assetsDir)) {
  fs.cpSync(assetsDir, path.join(OUT_DIR, 'assets'), { recursive: true });
}

fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(
  MANIFEST,
  JSON.stringify({ section: ID, pages: INDEXABLE ? manifestPages : [] }, null, 2) + '\n',
);

console.log(
  `${ID} ready: ${2 + SORTED.length + sources.filter((s) => s.status === 'active').length} pages + ` +
  `${Object.keys(site.tags).filter((t) => posts.some((p) => p.tags.includes(t))).length} tag archives · ` +
  `${SORTED.length} threads · ${INDEXABLE ? 'indexable' : 'noindex'} · ${BASE_PATH}`,
);
