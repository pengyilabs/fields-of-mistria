// Root build: compiles every section listed in shared/sections.json into
// dist/<section>/ and writes the site-level files that no single section can own
// (the index at /, 404, robots.txt, sitemap.xml, legacy redirects).
//
// Netlify runs `npm run build:dist` (netlify.toml) and publishes dist/.
// A section that fails its build fails this script: the deploy is blocked on
// purpose. Do not work around it by skipping sections or editing Netlify.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const BUILD = path.join(ROOT, '.build');

const registry = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared', 'sections.json'), 'utf8'));
const site = registry.site;
const LANG = site.lang || 'es';
const SITE_NAME = site.name;
const BASE = (process.env.URL || process.env.DEPLOY_PRIME_URL || site.fallbackUrl || '').replace(/\/+$/, '');

function pick(value) {
  return (value && (value[LANG] || value.en)) || '';
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

/* ---------- sections ---------- */

fs.rmSync(DIST, { recursive: true, force: true });
fs.rmSync(BUILD, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.mkdirSync(BUILD, { recursive: true });

const built = [];

for (const section of registry.sections) {
  const dir = path.join(ROOT, section.path);
  const outDir = path.join(DIST, section.id);
  const manifest = path.join(BUILD, `${section.id}.json`);
  const buildScript = path.join(dir, 'build.js');

  if (!section.id || !section.path || !section.basePath) fail(`section entry is incomplete: ${JSON.stringify(section)}`);
  if (section.basePath !== `/${section.id}`) fail(`section "${section.id}": basePath must be /${section.id}, got ${section.basePath}`);
  if (!fs.existsSync(buildScript)) fail(`section "${section.id}": ${section.path}/build.js is missing`);

  console.log(`\n▶ ${section.id} → ${section.basePath}`);
  const result = spawnSync(process.execPath, [buildScript], {
    cwd: dir,
    stdio: 'inherit',
    env: {
      ...process.env,
      SECTION_OUT_DIR: outDir,
      SECTION_BASE_PATH: section.basePath,
      SECTION_MANIFEST: manifest,
    },
  });

  if (result.status !== 0) {
    fail(`section "${section.id}" failed. The whole deploy is blocked until it builds again (see AGENTS.md).`);
  }
  if (!fs.existsSync(path.join(outDir, 'index.html'))) {
    fail(`section "${section.id}" produced no index.html in ${path.relative(ROOT, outDir)}/`);
  }
  if (!fs.existsSync(manifest)) fail(`section "${section.id}" wrote no build manifest`);

  const pages = JSON.parse(fs.readFileSync(manifest, 'utf8')).pages || [];
  for (const page of pages) {
    const insideSection = page.loc === section.basePath || page.loc.startsWith(`${section.basePath}/`);
    if (!page.loc || !insideSection) {
      fail(`section "${section.id}": sitemap entry "${page.loc}" is outside ${section.basePath}`);
    }
  }
  built.push({ section, pages });
}

/* ---------- site assets owned by shared/ ---------- */

const ogSource = path.join(ROOT, 'shared', 'assets', 'og.png');
if (fs.existsSync(ogSource)) {
  fs.copyFileSync(ogSource, path.join(DIST, 'og.png'));
} else {
  console.warn('WARN: shared/assets/og.png is missing (social previews will have no image)');
}

/* ---------- index ---------- */

function sectionCard({ section }) {
  const soon = section.status !== 'live';
  return `      <li class="card">
        <a class="card-link" href="${esc(section.basePath)}/">
          <span class="card-head">
            <span class="card-name">${esc(pick(section.name))}</span>
            <span class="badge${soon ? ' badge-soon' : ''}">${soon ? 'En construcción' : 'Publicado'}</span>
          </span>
          <span class="card-tagline">${esc(pick(section.tagline))}</span>
          <span class="card-path">${esc(section.basePath)}/</span>
        </a>
      </li>`;
}

const indexHTML = `<!DOCTYPE html>
<html lang="${esc(LANG)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(site.title)}</title>
  <meta name="description" content="${esc(site.description)}">
  <link rel="canonical" href="${esc(BASE)}/">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(SITE_NAME)}">
  <meta property="og:title" content="${esc(site.title)}">
  <meta property="og:description" content="${esc(site.description)}">
  <meta property="og:url" content="${esc(BASE)}/">
  <meta property="og:image" content="${esc(BASE)}/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(site.title)}">
  <meta name="twitter:description" content="${esc(site.description)}">
  <meta name="twitter:image" content="${esc(BASE)}/og.png">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      background: #fbfaf7;
      color: #1f1d1a;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }
    .index { max-width: 760px; margin: 0 auto; padding: 72px 24px 56px; }
    .index h1 { margin: 0 0 8px; font-size: 30px; letter-spacing: -0.02em; }
    .index .lede { margin: 0 0 40px; color: #5d5852; font-size: 16px; }
    .sections { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
    .card { margin: 0; }
    .card-link {
      display: block; padding: 20px 22px; border: 1px solid #e7e2d9; border-radius: 14px;
      background: #fff; color: inherit; text-decoration: none;
      transition: border-color .15s ease, box-shadow .15s ease, transform .15s ease;
    }
    .card-link:hover, .card-link:focus-visible {
      border-color: #b8ab97; box-shadow: 0 8px 24px -16px rgba(60, 40, 10, .5);
      transform: translateY(-1px); outline: none;
    }
    .card-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
    .card-name { font-size: 18px; font-weight: 650; }
    .badge {
      font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
      color: #2f6b4a; background: #eaf3ed; border-radius: 99px; padding: 3px 9px; white-space: nowrap;
    }
    .badge-soon { color: #7a6a52; background: #f3eee4; }
    .card-tagline { display: block; margin-top: 6px; color: #55504a; font-size: 14.5px; }
    .card-path { display: block; margin-top: 10px; color: #8b857c; font-family: ui-monospace, "SF Mono", Menlo, monospace; font-size: 12px; }
    .index footer { margin-top: 44px; color: #8b857c; font-size: 13px; border-top: 1px solid #eee9e0; padding-top: 18px; }
    @media (max-width: 480px) { .index { padding-top: 48px; } .index h1 { font-size: 26px; } }
  </style>
</head>
<body>
  <div class="index">
    <h1>${esc(SITE_NAME)}</h1>
    <p class="lede">${esc(site.description)}</p>
    <ul class="sections">
${built.map(sectionCard).join('\n')}
    </ul>
    <footer>Secciones independientes, un solo sitio.</footer>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(DIST, 'index.html'), indexHTML);

/* ---------- 404 ---------- */

const notFoundHTML = `<!DOCTYPE html>
<html lang="${esc(LANG)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc('Página no encontrada — ' + SITE_NAME)}</title>
  <meta name="robots" content="noindex, follow">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      background: #fbfaf7; color: #1f1d1a; min-height: 100vh;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      display: grid; place-items: center; padding: 24px;
    }
    .box { max-width: 460px; text-align: center; }
    .box p { color: #5d5852; }
    .box a { color: #2f6b4a; font-weight: 600; }
    .box ul { list-style: none; padding: 0; margin: 26px 0 0; display: grid; gap: 8px; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Página no encontrada</h1>
    <p>La página que buscas no existe o se ha movido.</p>
    <ul>
${built.map(({ section }) => `      <li><a href="${esc(section.basePath)}/">${esc(pick(section.name))}</a></li>`).join('\n')}
      <li><a href="/">Inicio</a></li>
    </ul>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(DIST, '404.html'), notFoundHTML);

/* ---------- sitemap + robots ---------- */

const urls = [
  { loc: '/', lastmod: new Date().toISOString().slice(0, 10) },
  ...built.flatMap(({ pages }) => pages),
].map(({ loc, lastmod }) => `  <url>\n    <loc>${esc(BASE + loc)}</loc>\n    <lastmod>${esc(lastmod || new Date().toISOString().slice(0, 10))}</lastmod>\n  </url>`);

fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);

/* ---------- legacy redirects ----------
   Sections that used to live at the site root keep their old URLs working.
   Declared in shared/sections.json; served from the publish folder, so no
   Netlify project setting is involved. */

const redirects = [];
for (const section of registry.sections) {
  for (const rule of section.legacy || []) {
    redirects.push(`${rule.from}  ${rule.to}  301`);
  }
}
if (redirects.length) {
  fs.writeFileSync(path.join(DIST, '_redirects'), redirects.join('\n') + '\n');
}

/* ---------- summary ---------- */

const indexable = urls.length;
console.log(`\n✔ site ready: ${built.length} sections · ${indexable} indexable URLs · ${BASE} · lang=${LANG}`);
console.log(`  ${built.map(({ section }) => section.basePath).join('  ')}`);
