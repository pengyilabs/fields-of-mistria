// Gaming section build: prerender every route to real HTML and copy the assets
// into the section's output folder (dist/gaming by default).
// The section is self-contained: it reads only its own files plus read-only
// assets from the repository-level shared/ folder.
//
// Output location and public prefix are injected by the root build:
//   SECTION_OUT_DIR      absolute folder to write into (default ../../dist/gaming)
//   SECTION_BASE_PATH    public URL prefix (default /gaming)
//   SECTION_MANIFEST     where to write the sitemap manifest (default ../../.build/gaming.json)
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = process.env.SECTION_OUT_DIR
  ? path.resolve(process.env.SECTION_OUT_DIR)
  : path.join(ROOT, '..', '..', 'dist', 'gaming');
const BASE_PATH = (process.env.SECTION_BASE_PATH || '/gaming').replace(/\/+$/, '');
const MANIFEST = process.env.SECTION_MANIFEST
  ? path.resolve(process.env.SECTION_MANIFEST)
  : path.join(ROOT, '..', '..', '.build', 'gaming.json');
const SHARED_ASSETS = path.join(ROOT, '..', '..', 'shared', 'assets');

// Section-local path ("/games/") -> public path ("/gaming/games/").
function publicUrl(p) {
  return BASE_PATH + p;
}

const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'site.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data.json'), 'utf8'));
const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'gifts-data.json'), 'utf8'));
const pw = JSON.parse(fs.readFileSync(path.join(ROOT, 'palworld-data.json'), 'utf8'));
const pwIcons = JSON.parse(fs.readFileSync(path.join(ROOT, 'palworld-icons.json'), 'utf8'));
const tr = JSON.parse(fs.readFileSync(path.join(ROOT, 'translations.json'), 'utf8'));
const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const BASE = (process.env.URL || process.env.DEPLOY_PRIME_URL || site.site.fallbackUrl || '').replace(/\/+$/, '');
const LANG = site.site.lang || 'es';
const SITE_NAME = pick(site.site.name);
const OG_IMAGE = site.site.ogImage || '/og.png'; // section-relative, see headHTML

const GAMES = site.games;
const CATEGORIES = site.categories;
const GTIERS = [
  { key: 'love', cls: 'love' },
  { key: 'like', cls: 'like' },
  { key: 'hate', cls: 'hate' },
];

/* ---------- helpers ---------- */

function pick(obj) {
  return (obj && (obj[LANG] || obj.en)) || '';
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function stripHTML(s) {
  return String(s ?? '').replace(/<[^>]*>/g, '').replace(/\[\[[^\]]*\]\]/g, '').trim();
}

function t(key) {
  return (tr[LANG] && tr[LANG].ui && tr[LANG].ui[key]) || key;
}

function tRecipe(name) {
  return (tr[LANG] && tr[LANG].recipes && tr[LANG].recipes[name]) || name;
}

function tIng(name) {
  return (tr[LANG] && tr[LANG].ingredients && tr[LANG].ingredients[name]) || name;
}

function tCat(name) {
  return (tr[LANG] && tr[LANG].categories && tr[LANG].categories[name]) || name;
}

function tSub(name) {
  return (tr[LANG] && tr[LANG].subcategories && tr[LANG].subcategories[name]) || name;
}

// Gift names reuse the recipe/ingredient translations when they exist.
function tItem(name) {
  const inRecipes = tr[LANG] && tr[LANG].recipes && tr[LANG].recipes[name];
  if (inRecipes) return inRecipes;
  const inIng = tr[LANG] && tr[LANG].ingredients && tr[LANG].ingredients[name];
  return inIng || name;
}

// Every page lives at a nested path, so asset URLs must be root-relative and
// carry the section prefix.
function assetUrl(src) {
  const s = String(src || '');
  if (!s || /^(https?:)?\/\//.test(s) || s.startsWith('data:')) return s;
  return publicUrl(s.startsWith('/') ? s : '/' + s);
}

function normalizeAssets(value) {
  if (Array.isArray(value)) return value.map(normalizeAssets);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = normalizeAssets(value[key]);
    return out;
  }
  if (typeof value === 'string' && /^\/?images\//.test(value)) return assetUrl(value);
  return value;
}

function subtag(html, id, inner) {
  const re = new RegExp('<(div|aside|section)([^>]*id="' + id + '"[^>]*)></\\1>');
  if (!re.test(html)) throw new Error(`Template is missing an empty <div/aside/section id="${id}">`);
  return html.replace(re, `<$1$2>${inner}</$1>`);
}

function showSection(html, id) {
  const re = new RegExp('(<section id="' + id + '"[^>]*?) hidden([^>]*>)');
  return re.test(html) ? html.replace(re, '$1$2') : html;
}

function replaceOnce(html, from, to, label) {
  if (!html.includes(from)) throw new Error('Template marker missing: ' + label);
  return html.replace(from, to);
}

function gameUrl(game, toolId) {
  const tool = game.tools.find((x) => x.id === toolId) || game.tools[0];
  return publicUrl(`/games/${game.id}/${tool.id}/`);
}

/* ---------- markup (mirrors app.js) ---------- */

const CATORDER = [];
data.forEach((r) => { if (!CATORDER.includes(r.category)) CATORDER.push(r.category); });

function chipHTML(i) {
  const name = tIng(i.name);
  return `<span class="chip" data-ing="${esc(i.name.toLowerCase())}" title="${esc(name)}">
    <img src="${esc(assetUrl(i.img))}" alt="">${esc(name)}<b class="qty">×${i.qty}</b>
  </span>`;
}

function cardHTML(r) {
  const name = tRecipe(r.name);
  const sub = r.subcategory ? tSub(r.subcategory) : '';
  const meta = [r.sell]
    .filter(Boolean)
    .map((x) => `<span class="pill">💰 <b>${esc(x)}</b></span>`)
    .concat(r.time ? [`<span class="pill">⏱ ${esc(r.time)}</span>`] : []);
  return `<article class="card" data-name="${esc(r.name.toLowerCase())}">
    <div class="card-top">
      ${sub ? `<span class="sub-badge">${esc(sub)}</span>` : ''}
      <img class="recipe" src="${esc(assetUrl(r.image))}" alt="${esc(name)}" loading="lazy">
    </div>
    <div class="card-body">
      <h3>${esc(name)}</h3>
      <div class="chips">${r.ingredients.map(chipHTML).join('')}</div>
      <div class="card-meta">${meta.join('')}</div>
    </div>
  </article>`;
}

function recipesHTML() {
  const byCat = {};
  data.forEach((r) => { (byCat[r.category] = byCat[r.category] || []).push(r); });
  return CATORDER.filter((c) => byCat[c]).map((c) => (
    `<div class="category"><h2>${esc(tCat(c))} <span class="count">${byCat[c].length}</span></h2>
      <div class="recipe-grid">${byCat[c].map(cardHTML).join('')}</div></div>`
  )).join('');
}

function gameCardHTML(game) {
  const tools = game.tools.map((tool) => {
    const label = tool.labelKey ? t(tool.labelKey) : pick(tool.title);
    return `<a class="gc-tool" href="${gameUrl(game, tool.id)}" data-game="${esc(game.id)}" data-tool="${esc(tool.id)}">
      <span class="gc-tool-icon" aria-hidden="true">${tool.icon}</span>
      <span>${esc(label)}</span>
    </a>`;
  }).join('');
  return `<article class="game-card">
    <div class="gc-head">
      <span class="gc-icon" aria-hidden="true">${game.icon}</span>
      <div class="gc-meta">
        <h3>${esc(pick(game.name))}</h3>
        <p class="gc-tag">${esc(pick(game.tagline))}</p>
      </div>
    </div>
    <div class="gc-tools">${tools}</div>
  </article>`;
}

function gamesInCategory(id) {
  return GAMES.filter((g) => g.category === id);
}

function homeHTML() {
  return CATEGORIES.map((cat) => {
    const games = gamesInCategory(cat.id);
    if (!games.length) return '';
    return `<section class="home-group">
      <div class="home-group-head">
        <h2 class="home-cat">${esc(pick(cat.name))}</h2>
        <a class="home-cat-link" href="${publicUrl(`/games/category/${esc(cat.id)}/`)}" data-category="${esc(cat.id)}">${esc(pick(site.nav.viewAll))} →</a>
      </div>
      <div class="game-grid">${games.map(gameCardHTML).join('')}</div>
    </section>`;
  }).join('');
}

function directoryHTML() {
  return `<div class="game-grid">${GAMES.map(gameCardHTML).join('')}</div>`;
}

function megaHTML() {
  return CATEGORIES.map((cat) => {
    const games = gamesInCategory(cat.id);
    if (!games.length) return '';
    return `<section class="mega-group">
      <div class="mega-group-head">
        <span class="mega-group-name">${esc(pick(cat.name))}</span>
        <a class="mega-cat" href="${publicUrl(`/games/category/${esc(cat.id)}/`)}" data-category="${esc(cat.id)}">${esc(pick(site.nav.viewAll))}</a>
      </div>
      ${games.map((g) => {
        const tools = g.tools.map((tool) => (tool.labelKey ? t(tool.labelKey) : pick(tool.title))).join(' · ');
        return `<a class="mega-game" href="${gameUrl(g)}" data-game="${esc(g.id)}">
          <span class="mg-icon" aria-hidden="true">${g.icon}</span>
          <span class="mg-meta">
            <span class="mg-name">${esc(pick(g.name))}</span>
            <span class="mg-tools">${esc(tools)}</span>
          </span>
        </a>`;
      }).join('')}
    </section>`;
  }).join('');
}

function toolMenuHTML(game, activeToolId) {
  return game.tools.map((tool) => {
    const name = tool.labelKey ? t(tool.labelKey) : pick(tool.title);
    const active = tool.id === activeToolId;
    return `<a class="tool-opt${active ? ' active' : ''}" href="${gameUrl(game, tool.id)}" data-page="${esc(tool.id)}"${active ? ' aria-current="page"' : ''}>
      <span class="tool-opt-icon" aria-hidden="true">${tool.icon}</span>
      <span class="tool-opt-name">${esc(name)}</span>
      ${active ? '<span class="tool-opt-check" aria-hidden="true">✓</span>' : ''}
    </a>`;
  }).join('');
}

/* ---------- gifts ---------- */

function giftItemsFor(char, tier) {
  return (gifts.gifts[char] && gifts.gifts[char][tier]) || [];
}

function firstGiftFor(char) {
  for (const gt of GTIERS) {
    const items = giftItemsFor(char, gt.key);
    if (items.length) return items[0];
  }
  return null;
}

function defaultCharacter() {
  return gifts.characters.find((c) => c.romanceable) || gifts.characters[0];
}

function charRailHTML(charName) {
  const chars = [...gifts.characters].sort((a, b) => a.name.localeCompare(b.name));
  return chars.map((c) => (
    `<button class="char-thumb ${c.name === charName ? 'active' : ''}" data-char="${esc(c.name)}" data-name="${esc(c.name)}" title="${esc(c.name)}">
      <img src="${esc(assetUrl(c.portrait))}" alt="${esc(c.name)}" loading="lazy">${c.romanceable ? '<span class="rom-dot" title=""></span>' : ''}
      <span class="char-label">${esc(c.name)}</span>
    </button>`
  )).join('');
}

function charHeadHTML(c) {
  const badge = c.romanceable ? `<span class="rom-badge">♡ ${esc(t('gifts_romanceable_badge'))}</span>` : '';
  const birth = c.birth ? stripHTML(c.birth) : '';
  const birthLine = birth ? `<span class="ch-birth">🎂 ${esc(t('gifts_birthday'))}: ${esc(birth)}</span>` : '';
  return `<div class="port"><img src="${esc(assetUrl(c.portrait))}" alt="${esc(c.name)}"></div>
    <div class="ch-meta">
      <h2>${esc(c.name)} ${badge}</h2>
      <div class="ch-details">
        ${c.occupation ? `<span class="occ">${esc(c.occupation)}</span>` : ''}
        ${birthLine}
      </div>
    </div>`;
}

function giftGroupsHTML(charName, selected) {
  const none = t('gifts_none') || 'None';
  return GTIERS.map((gt) => {
    const items = giftItemsFor(charName, gt.key);
    const tiles = items.length
      ? items.map((name) => {
          const it = gifts.items[name];
          const icon = it && it.icon
            ? `<img src="${esc(assetUrl(it.icon))}" alt="">`
            : '<span class="no-img">?</span>';
          return `<button class="gift-item${selected === name ? ' selected' : ''}" data-item="${esc(name)}" title="${esc(tItem(name))}">
            ${icon}<span class="g-name">${esc(tItem(name))}</span>
          </button>`;
        }).join('')
      : `<p class="tagline" style="margin:0;color:var(--ink-soft);font-family:'Segoe UI',Arial,sans-serif;font-size:13px">— ${esc(none)} —</p>`;
    return `<section class="gift-group ${gt.cls}">
      <h3><span class="glabel">${esc(t('gifts_' + gt.key))}</span><span class="gcount">${items.length}</span></h3>
      <div class="gift-grid">${tiles}</div>
    </section>`;
  }).join('');
}

function giftDetailHTML(itemName) {
  const it = gifts.items[itemName] || {};
  const tier = GTIERS.find((gt) => giftItemsFor(defaultCharacter().name, gt.key).includes(itemName));
  const icon = it.icon ? `<img src="${esc(assetUrl(it.icon))}" alt="">` : '<span style="opacity:.4">?</span>';
  const recipe = data.find((r) => r.name.toLowerCase() === String(itemName).toLowerCase());
  let ingredientsHTML = '';
  if (recipe && recipe.ingredients.length) {
    const rows = recipe.ingredients.map((i) => `<div class="id-ing-row">
        <img class="id-ing-img" src="${esc(assetUrl(i.img))}" alt="">
        <span class="id-ing-name">${esc(tIng(i.name))}</span>
        <span class="id-ing-qty">×${i.qty}</span>
      </div>`).join('');
    ingredientsHTML = `<div class="id-recipe-ings">
        <div class="id-recipe-ings-header">${esc(t('gifts_ingredients'))}</div>
        <div class="id-recipe-ings-list">${rows}</div>
      </div>`;
  }
  return `<div class="id-top">
      <div class="id-icon">${icon}</div>
      <div>
        <div class="id-name">${esc(tItem(itemName))}</div>
        ${tier ? `<span class="id-tier ${tier.cls}">${esc(t('gifts_' + tier.key))}</span>` : ''}
      </div>
    </div>
    ${it.desc ? `<p class="id-desc">${esc(it.desc)}</p>` : ''}
    ${ingredientsHTML}`;
}

/* ---------- palworld calculator ---------- */

const PW_ICONS = {
  material: '⛏', ingredient: '🌿', food: '🍖', consumable: '🧪', weapon: '⚔️',
  armor: '🛡️', accessory: '💍', sphere: '🔮', sphere_module: '⚙️', ammo: '🎯',
  pal_gear: '🔧', glider: '🪂', enhancement: '✨', skill_fruit: '🍎',
  structure: '🏠', key: '🗝️', pal_egg: '🥚', blueprint: '📜',
};

function pwNum(n) {
  return Number(n || 0).toLocaleString(LANG === 'en' ? 'en-US' : 'es-ES');
}

function pwName(id) {
  const it = pw.items[id];
  if (!it) return String(id);
  return (LANG === 'es' && pw.namesEs && pw.namesEs[id]) || it[0];
}

function pwCat(id) {
  const it = pw.items[id];
  return it ? it[1] : 'material';
}

function pwIcon(id) {
  return PW_ICONS[pwCat(id)] || '•';
}

function pwIconHTML(id, wrapperClass) {
  const src = pwIcons[id];
  const inner = src
    ? `<img src="${esc(assetUrl(src))}" alt="" loading="lazy" decoding="async">`
    : `<span class="pw-emoji">${pwIcon(id)}</span>`;
  return `<span class="${wrapperClass}" aria-hidden="true">${inner}</span>`;
}

function pwRecipe(id) {
  return pw.recipes[id] || null;
}

// Stock is empty in the prerendered page, so every row starts at "have 0".
function pwNode(id, need, depth, seen, stock) {
  const owned = Math.max(0, Math.floor(Number(stock[id]) || 0));
  const covered = Math.min(owned, need);
  if (covered) stock[id] = owned - covered;
  const left = need - covered;
  const node = { id, need, covered, left, children: [] };
  const rec = pwRecipe(id);
  if (!rec || left <= 0 || depth >= 8 || seen.has(id)) return node;
  const crafts = Math.ceil(left / (rec[0] || 1));
  const guard = new Set(seen);
  guard.add(id);
  node.children = rec[1].map(([mid, q]) => pwNode(mid, q * crafts, depth + 1, guard, stock));
  return node;
}

function pwRowHTML(node, path) {
  const name = pwName(node.id);
  const done = node.left === 0;
  const depth = path.split('.').length - 1;
  const hasKids = node.children.length > 0;
  const open = hasKids && depth === 0;
  const cls = 'pw-row' + (hasKids ? ' has-kids' : '');
  const toggle = hasKids
    ? `<button type="button" class="pw-toggle" aria-expanded="${open}"
        aria-label="${esc(t('pw_toggle_sub'))}" title="${esc(t('pw_toggle_sub'))}">▸</button>`
    : '<span class="pw-toggle is-empty" aria-hidden="true"></span>';
  return `<li class="${cls}" style="--depth:${depth}">
    <div class="pw-row-main">
      <span class="pw-row-name">
        ${toggle}
        <input type="checkbox" class="pw-check" data-id="${esc(node.id)}" data-left="${node.left}"
          aria-label="${esc(t('pw_have_all'))}: ${esc(name)}">
        ${pwIconHTML(node.id, 'pw-row-icon')}
        <span class="pw-row-label">${esc(name)}</span>
      </span>
      <span class="pw-row-num pw-row-need">${pwNum(node.need)}</span>
      <label class="pw-have">
        <span class="sr-only">${esc(t('pw_have'))}</span>
        <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="0"
          value="" data-id="${esc(node.id)}" data-path="${path}"
          aria-label="${esc(t('pw_have'))}: ${esc(name)}">
      </label>
      <span class="pw-row-num pw-row-left${done ? ' is-zero' : ''}">${done
        ? `<span class="pw-done-mark" title="${esc(t('pw_done'))}">✓</span>`
        : pwNum(node.left)}</span>
    </div>
    ${hasKids
      ? `<div class="pw-branch${open ? ' is-open' : ''}" data-path="${path}">
          <ul class="pw-rows pw-sub">${node.children.map((c, i) => pwRowHTML(c, path + '.' + i)).join('')}</ul>
        </div>`
      : ''}
  </li>`;
}

function pwListHTML() {
  const ids = Object.keys(pw.recipes)
    .sort((a, b) => pwName(a).localeCompare(pwName(b), LANG));
  return ids.map((id) => `
    <button type="button" class="pw-item" data-id="${esc(id)}">
      ${pwIconHTML(id, 'pw-item-icon')}
      <span class="pw-item-name">${esc(pwName(id))}</span>
    </button>`).join('');
}

function pwDetailHTML(id) {
  const rec = pwRecipe(id);
  if (!rec) {
    return `<div class="pw-empty">
      <div class="pw-empty-icon" aria-hidden="true">🧮</div>
      <h3>${esc(t('pw_hint_title'))}</h3>
      <p>${esc(t('pw_hint'))}</p>
    </div>`;
  }
  const qty = 1;
  const root = pwNode(id, qty, 0, new Set(), {});
  const yieldLine = rec[0] > 1 ? `<span class="pw-yield">×${rec[0]} ${esc(t('pw_yield'))}</span>` : '';

  return `<article class="pw-recipe">
    <header class="pw-head">
      <div class="pw-head-name">
        ${pwIconHTML(id, 'pw-target-icon')}
        <div class="pw-head-titles">
          <h3>${esc(pwName(id))}</h3>
          ${yieldLine}
        </div>
      </div>
      <div class="pw-head-qty">
        <button type="button" class="pw-step" data-step="-1" aria-label="−">−</button>
        <button type="button" class="pw-step" data-step="1" aria-label="+">+</button>
        <input id="pw-qty" type="number" inputmode="numeric" min="1" max="9999" value="${qty}"
          aria-label="${esc(t('pw_qty'))}">
      </div>
    </header>

    <p class="pw-help">${esc(t('pw_have_help'))}</p>

    <div class="pw-cols" aria-hidden="true">
      <span class="pw-col-name">${esc(t('pw_col_item'))}</span>
      <span class="pw-row-num pw-col-need">${esc(t('pw_need'))}</span>
      <span class="pw-row-num pw-col-have">${esc(t('pw_have'))}</span>
      <span class="pw-row-num pw-col-left">${esc(t('pw_left'))}</span>
    </div>

    <ul class="pw-rows">${root.children.map((n, i) => pwRowHTML(n, String(i))).join('')}</ul>

    <footer class="pw-foot">
      <button type="button" class="pw-reset" id="pw-reset" disabled>${esc(t('pw_clear_have'))}</button>
    </footer>

    <p class="pw-credit">${pick((GAMES.find((g) => g.id === 'palworld') || GAMES[0]).footer)}</p>
  </article>`;
}

function defaultPwItem() {
  if (pw.recipes.PalSphere) return 'PalSphere';
  return Object.keys(pw.recipes).sort((a, b) => pwName(a).localeCompare(pwName(b)))[0] || null;
}

/* ---------- routes ---------- */

const routes = [];

routes.push({ kind: 'home', path: '/', file: 'index.html' });
routes.push({ kind: 'directory', path: '/games/', file: 'games/index.html' });

CATEGORIES.forEach((cat) => {
  routes.push({
    kind: 'category',
    path: `/games/category/${cat.id}/`,
    file: `games/category/${cat.id}/index.html`,
    category: cat,
  });
});

GAMES.forEach((game) => {
  game.tools.forEach((tool) => {
    routes.push({
      kind: 'tool',
      path: `/games/${game.id}/${tool.id}/`,
      file: `games/${game.id}/${tool.id}/index.html`,
      game,
      tool,
    });
  });
});

function isIndexable(route) {
  if (route.kind === 'category') return gamesInCategory(route.category.id).length >= 3;
  if (route.kind === 'tool') return route.tool.status !== 'soon';
  return true;
}

function routeTitle(route) {
  if (route.kind === 'home') return pick(site.site.seoTitle) || pick(site.site.title);
  if (route.kind === 'directory') return `${pick(site.nav.directory)} — ${pick(site.site.name)}`;
  if (route.kind === 'category') return `${pick(route.category.name)} — ${pick(site.site.name)}`;
  return `${pick(route.tool.title)} — ${pick(route.game.name)}`;
}

function routeDescription(route) {
  if (route.kind === 'home' || route.kind === 'directory') return pick(site.site.tagline);
  if (route.kind === 'category') {
    const names = gamesInCategory(route.category.id).map((g) => pick(g.name)).join(', ');
    return `${pick(site.site.tagline)} ${names}.`;
  }
  return route.tool.taglineKey ? t(route.tool.taglineKey) : pick(route.tool.tagline);
}

function crumbLabel(route) {
  if (route.kind === 'tool') return pick(route.game.name);
  if (route.kind === 'category') return pick(route.category.name);
  return pick(site.nav.games);
}

function headingFor(route) {
  if (route.kind === 'home') return pick(site.site.title);
  if (route.kind === 'directory') return pick(site.nav.directory);
  if (route.kind === 'category') return pick(route.category.name);
  return `${pick(route.game.name)} › ${pick(route.tool.title)}`;
}

function headHTML(route) {
  const title = routeTitle(route);
  const description = routeDescription(route);
  const pageUrl = BASE + publicUrl(route.path);
  const image = BASE + publicUrl(OG_IMAGE);
  const robots = isIndexable(route) ? '' : '  <meta name="robots" content="noindex, follow">\n';

  return [
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `  <title>${esc(title)}</title>`,
    `  <meta name="description" content="${esc(description)}">`,
    `  <link rel="canonical" href="${esc(pageUrl)}">`,
    robots + `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `  <meta property="og:title" content="${esc(title)}">`,
    `  <meta property="og:description" content="${esc(description)}">`,
    `  <meta property="og:url" content="${esc(pageUrl)}">`,
    `  <meta property="og:image" content="${esc(image)}">`,
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    `  <meta property="og:locale" content="${LANG === 'es' ? 'es_ES' : 'en_US'}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <meta name="twitter:title" content="${esc(title)}">`,
    `  <meta name="twitter:description" content="${esc(description)}">`,
    `  <meta name="twitter:image" content="${esc(image)}">`,
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    `  <link rel="stylesheet" href="${esc(publicUrl('/styles.css'))}">`,
  ].join('\n');
}

// The mode classes live on the section root (#s-gaming), not on <body>.
function withModeClass(html, mode) {
  const marker = '<div id="s-gaming">';
  if (!html.includes(marker)) throw new Error('Template is missing ' + marker);
  return html.replace(marker, `<div id="s-gaming" class="${mode}">`);
}

function pageFor(route) {
  let html = template.replace(/__BASE__/g, BASE_PATH);
  html = html.replace(/<html lang="[^"]*">/, `<html lang="${LANG}">`);
  html = html.replace(/<head>[\s\S]*?<\/head>/, `<head>\n${headHTML(route)}\n</head>`);

  const isTool = route.kind === 'tool';
  const game = route.game || GAMES[0];

  // brand link (site name comes from site.json)
  html = html.replace(/(<a class="tb-brand"[^>]*?)title="[^"]*" aria-label="[^"]*"/,
    `$1title="${esc(SITE_NAME)}" aria-label="${esc(SITE_NAME)}"`);

  // breadcrumb + page heading
  html = replaceOnce(html, '<span id="games-btn-label">Games</span>',
    `<span id="games-btn-label">${esc(crumbLabel(route))}</span>`, 'games label');
  html = replaceOnce(html, '<h1 class="sr-only" id="page-h1">Game Tools</h1>',
    `<h1 class="sr-only" id="page-h1">${esc(headingFor(route))}</h1>`, 'page h1');

  html = replaceOnce(html, '<div class="mega-list" id="mega-list"></div>',
    `<div class="mega-list" id="mega-list">${megaHTML()}</div>`, 'mega list');
  html = replaceOnce(html, '<div class="tool-menu" id="tool-menu" hidden></div>',
    `<div class="tool-menu" id="tool-menu" hidden>${toolMenuHTML(game, isTool ? route.tool.id : null)}</div>`, 'tool menu');

  if (isTool) {
    html = replaceOnce(html,
      '<button class="tb-tool-btn" id="tools-toggle" aria-expanded="false" aria-controls="tool-menu" hidden>',
      '<button class="tb-tool-btn" id="tools-toggle" aria-expanded="false" aria-controls="tool-menu">',
      'tools toggle');
    html = replaceOnce(html, '<span class="tb-tool-icon" id="tool-btn-icon" aria-hidden="true"></span>',
      `<span class="tb-tool-icon" id="tool-btn-icon" aria-hidden="true">${route.tool.icon}</span>`, 'tool icon');
    html = replaceOnce(html, '<span id="tool-btn-label">Tool</span>',
      `<span id="tool-btn-label">${esc(route.tool.labelKey ? t(route.tool.labelKey) : pick(route.tool.title))}</span>`, 'tool label');
    html = replaceOnce(html, '<span class="tb-sep" id="crumb-sep" aria-hidden="true" hidden>›</span>',
      '<span class="tb-sep" id="crumb-sep" aria-hidden="true">›</span>', 'crumb separator');
  }

  // footer
  const footer = route.kind === 'tool' ? pick(route.game.footer) : pick(site.site.footer);
  html = html.replace(/<p id="footer-text">[\s\S]*?<\/p>/, `<p id="footer-text">${footer}</p>`);

  // visible section + its prerendered content
  if (route.kind === 'home') {
    html = subtag(html, 'home-groups', homeHTML());
  } else {
    html = html.replace('<section id="page-home" class="page wrap">',
      '<section id="page-home" class="page wrap hidden">');
  }

  if (route.kind === 'directory') {
    html = showSection(html, 'page-games');
    html = subtag(html, 'games-grid', directoryHTML());
  } else if (route.kind === 'category') {
    html = showSection(html, 'page-category');
    html = subtag(html, 'category-games', gamesInCategory(route.category.id).map(gameCardHTML).join(''));
  } else if (route.kind === 'tool' && route.tool.id === 'recipes') {
    html = showSection(html, 'page-recipes');
    html = subtag(html, 'foodlist', recipesHTML());
  } else if (route.kind === 'tool' && route.tool.id === 'gifts') {
    const char = defaultCharacter();
    const selected = firstGiftFor(char.name);
    html = withModeClass(html, 'gifts-mode');
    html = showSection(html, 'page-gifts');
    html = subtag(html, 'char-rail', charRailHTML(char.name));
    html = subtag(html, 'char-head', charHeadHTML(char));
    html = subtag(html, 'gift-groups', giftGroupsHTML(char.name, selected));
    html = subtag(html, 'item-detail', selected ? giftDetailHTML(selected) : '');
  } else if (route.kind === 'tool' && route.game.id === 'palworld' && route.tool.id === 'calculator') {
    html = withModeClass(html, 'pw-mode');
    html = showSection(html, 'page-palworld-calculator');
    html = subtag(html, 'pw-list', pwListHTML());
    html = subtag(html, 'pw-detail', pwDetailHTML(defaultPwItem()));
  } else if (route.kind === 'tool') {
    // placeholder tool pages keep their static "coming soon" panel
    html = showSection(html, `page-${route.game.id}-${route.tool.id}`);
  }

  return html;
}

/* ---------- 404 ---------- */

/* ---------- write ---------- */

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const route of routes) {
  const file = path.join(DIST, route.file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, pageFor(route));
}

// The root build owns dist/404.html, robots.txt and sitemap.xml (one per site),
// so the section only declares which of its pages should be indexed.
const today = new Date().toISOString().slice(0, 10);
const pages = routes.filter(isIndexable).map((route) => ({
  loc: publicUrl(route.path),
  lastmod: today,
}));
fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
fs.writeFileSync(MANIFEST, JSON.stringify({ section: 'gaming', pages }, null, 2) + '\n');

// assets
for (const file of ['app.js', 'styles.css', 'translations.json']) {
  fs.copyFileSync(path.join(ROOT, file), path.join(DIST, file));
}

// site.json is published for the client router: make its og image section-local.
site.site.ogImage = publicUrl(OG_IMAGE);
fs.writeFileSync(path.join(DIST, 'site.json'), JSON.stringify(site, null, 2) + '\n');

fs.writeFileSync(path.join(DIST, 'data.json'), JSON.stringify(normalizeAssets(data)));
fs.writeFileSync(path.join(DIST, 'gifts-data.json'), JSON.stringify(normalizeAssets(gifts)));
fs.writeFileSync(path.join(DIST, 'palworld-data.json'), JSON.stringify(pw));
const icons = {};
for (const key of Object.keys(pwIcons)) icons[key] = assetUrl(pwIcons[key]);
fs.writeFileSync(path.join(DIST, 'palworld-icons.json'), JSON.stringify(icons));

// Site-wide social image, owned by shared/ and published inside the section too.
const ogSource = path.join(SHARED_ASSETS, 'og.png');
if (fs.existsSync(ogSource)) {
  fs.copyFileSync(ogSource, path.join(DIST, 'og.png'));
} else {
  console.warn('WARN: shared/assets/og.png is missing (social previews will have no image)');
}

const images = path.join(ROOT, 'images');
if (fs.existsSync(images)) {
  fs.cpSync(images, path.join(DIST, 'images'), { recursive: true });
}

// Guard: nothing may keep pointing at the site root by accident.
for (const route of routes) {
  const html = fs.readFileSync(path.join(DIST, route.file), 'utf8');
  if (html.includes('__BASE__')) throw new Error(`Unreplaced __BASE__ token in ${route.file}`);
  const sectionPrefix = BASE_PATH.replace(/^\//, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const bad = html.match(new RegExp(`(?:href|src)="/(?!${sectionPrefix}/)[^"]*"`, 'g'));
  if (bad) throw new Error(`Root-absolute URL in ${route.file}: ${bad[0]}`);
}

const indexable = routes.filter(isIndexable).length;
console.log(`gaming ready: ${routes.length} pages (${indexable} indexable) · ${BASE}${BASE_PATH} · lang=${LANG}`);
