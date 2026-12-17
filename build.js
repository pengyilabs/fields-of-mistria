// Build the static site into dist/: prerender every route to real HTML,
// generate sitemap.xml / robots.txt / 404.html, and copy the assets.
// Real URLs are derived from the deploy's own address, so renaming the Netlify
// site or pointing a custom domain at it needs no code change.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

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
const OG_IMAGE = site.site.ogImage || '/og.png';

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

// Every page lives at a nested path, so asset URLs must be root-relative.
function assetUrl(src) {
  const s = String(src || '');
  if (!s || /^(https?:)?\/\//.test(s) || s.startsWith('data:')) return s;
  return s.startsWith('/') ? s : '/' + s;
}

function normalizeAssets(value) {
  if (Array.isArray(value)) return value.map(normalizeAssets);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = normalizeAssets(value[key]);
    return out;
  }
  if (typeof value === 'string' && value.startsWith('images/')) return '/' + value;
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
  return `/games/${game.id}/${tool.id}/`;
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
        <a class="home-cat-link" href="/games/category/${esc(cat.id)}/" data-category="${esc(cat.id)}">${esc(pick(site.nav.viewAll))} →</a>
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
        <a class="mega-cat" href="/games/category/${esc(cat.id)}/" data-category="${esc(cat.id)}">${esc(pick(site.nav.viewAll))}</a>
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

function tPwCat(id) {
  return (tr[LANG] && tr[LANG].pwcats && tr[LANG].pwcats[id]) || id;
}

function pwName(id) {
  const it = pw.items[id];
  return it ? it[0] : String(id);
}

function pwCat(id) {
  const it = pw.items[id];
  return it ? it[1] : 'material';
}

function pwTier(id) {
  const it = pw.items[id];
  return (it && it[2]) || 1;
}

function pwTierBadge(id) {
  const tier = pwTier(id);
  return tier > 1 ? `<span class="pw-tier">★${tier}</span>` : '';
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

function pwNode(id, qty, depth, seen, expand) {
  const rec = pwRecipe(id);
  const node = { id, qty, children: [] };
  if (!rec || !expand || depth >= 8 || seen.has(id)) return node;
  const crafts = Math.ceil(qty / (rec[0] || 1));
  const guard = new Set(seen);
  guard.add(id);
  node.children = rec[1].map(([mid, q]) => pwNode(mid, q * crafts, depth + 1, guard, expand));
  return node;
}

function pwCollectBase(node, out) {
  if (node.children.length) node.children.forEach((child) => pwCollectBase(child, out));
  else out.set(node.id, (out.get(node.id) || 0) + node.qty);
  return out;
}

function pwMatRow(id, qty) {
  const inner = `${pwIconHTML(id, 'pw-mat-icon')}
    <span class="pw-mat-name">${esc(pwName(id))}${pwTierBadge(id)}</span>
    <b class="pw-mat-qty">×${qty}</b>`;
  if (pwRecipe(id)) {
    return `<li><button type="button" class="pw-mat is-craftable" data-id="${esc(id)}">${inner}
      <span class="pw-mat-more" aria-hidden="true">›</span></button></li>`;
  }
  return `<li><span class="pw-mat">${inner}</span></li>`;
}

function pwMatList(rows) {
  return `<ul class="pw-mats">${rows.map((row) => pwMatRow(row.id, row.qty)).join('')}</ul>`;
}

function pwTreeHTML(nodes) {
  if (!nodes.length) return '';
  return `<ul class="pw-tree">${nodes.map((n) => `<li class="pw-node">
      <div class="pw-node-row">
        ${pwIconHTML(n.id, 'pw-node-icon')}
        <span class="pw-node-name">${esc(pwName(n.id))}${pwTierBadge(n.id)}</span>
        <b class="pw-node-qty">×${n.qty}</b>
      </div>
      ${pwTreeHTML(n.children)}
    </li>`).join('')}</ul>`;
}

function pwCatsHTML() {
  const cats = pw.categories.filter((c) => Object.keys(pw.recipes).some((id) => pwCat(id) === c));
  const all = `<button type="button" class="pw-cat active" data-cat="all">${esc(t('pw_all'))}</button>`;
  return all + cats.map((c) => (
    `<button type="button" class="pw-cat" data-cat="${esc(c)}">
      <span aria-hidden="true">${PW_ICONS[c] || '•'}</span>${esc(tPwCat(c))}
    </button>`
  )).join('');
}

function pwListHTML() {
  const ids = Object.keys(pw.recipes)
    .sort((a, b) => pwName(a).localeCompare(pwName(b)) || pwTier(a) - pwTier(b));
  const groups = new Map();
  ids.forEach((id) => {
    const cat = pwCat(id);
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(id);
  });
  return pw.categories.filter((c) => groups.has(c)).map((cat) => `
    <section class="pw-group">
      <h3 class="pw-group-name">${esc(tPwCat(cat))}</h3>
      ${groups.get(cat).map((id) => `
        <button type="button" class="pw-item" data-id="${esc(id)}">
          ${pwIconHTML(id, 'pw-item-icon')}
          <span class="pw-item-name">${esc(pwName(id))}${pwTierBadge(id)}</span>
        </button>`).join('')}
    </section>`).join('');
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
  const crafts = Math.ceil(qty / (rec[0] || 1));
  const direct = rec[1].map(([mid, q]) => ({ id: mid, qty: q * crafts }));
  const root = pwNode(id, qty, 0, new Set(), true);
  const base = [...pwCollectBase(root, new Map()).entries()]
    .map(([mid, q]) => ({ id: mid, qty: q }))
    .sort((a, b) => b.qty - a.qty || pwName(a.id).localeCompare(pwName(b.id)));

  const yieldLine = rec[0] > 1 ? `<span class="pw-yield">×${rec[0]} ${esc(t('pw_yield'))}</span>` : '';

  return `<article class="pw-card">
    <header class="pw-target">
      ${pwIconHTML(id, 'pw-target-icon')}
      <div class="pw-target-meta">
        <h3>${esc(pwName(id))}${pwTierBadge(id)}</h3>
        <p class="pw-target-cat">${esc(tPwCat(pwCat(id)))} ${yieldLine}</p>
      </div>
    </header>

    <div class="pw-controls">
      <label class="pw-qty-label" for="pw-qty">${esc(t('pw_qty'))}</label>
      <div class="pw-qty">
        <button type="button" class="pw-step" data-step="-1" aria-label="−">−</button>
        <input id="pw-qty" type="number" inputmode="numeric" min="1" max="9999" value="${qty}">
        <button type="button" class="pw-step" data-step="1" aria-label="+">+</button>
      </div>
      <label class="pw-toggle">
        <input type="checkbox" id="pw-expand" checked>
        <span>${esc(t('pw_expand'))}</span>
      </label>
    </div>

    <section class="pw-block">
      <h4>${esc(t('pw_direct'))}</h4>
      ${pwMatList(direct)}
    </section>

    <section class="pw-block">
      <h4>${esc(t('pw_tree'))}</h4>
      ${pwTreeHTML(root.children)}
    </section>

    <section class="pw-block pw-base">
      <h4>${esc(t('pw_base'))}</h4>
      ${pwMatList(base)}
    </section>
  </article>`;
}

function pwHowtoHTML() {
  const step = (n, title, text) => `<li>
    <span class="pw-step-num" aria-hidden="true">${n}</span>
    <div><h4>${esc(title)}</h4><p>${esc(text)}</p></div>
  </li>`;
  return `<h3>${esc(t('pw_howto_title'))}</h3>
    <ol class="pw-steps">
      ${step(1, t('pw_howto_1_t'), t('pw_howto_1_p'))}
      ${step(2, t('pw_howto_2_t'), t('pw_howto_2_p'))}
      ${step(3, t('pw_howto_3_t'), t('pw_howto_3_p'))}
    </ol>
    <p class="pw-note">${esc(t('pw_note'))}</p>`;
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
  const url = BASE + route.path;
  const image = BASE + OG_IMAGE;
  const robots = isIndexable(route) ? '' : '  <meta name="robots" content="noindex, follow">\n';

  return [
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `  <title>${esc(title)}</title>`,
    `  <meta name="description" content="${esc(description)}">`,
    `  <link rel="canonical" href="${esc(url)}">`,
    robots + `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `  <meta property="og:title" content="${esc(title)}">`,
    `  <meta property="og:description" content="${esc(description)}">`,
    `  <meta property="og:url" content="${esc(url)}">`,
    `  <meta property="og:image" content="${esc(image)}">`,
    '  <meta property="og:image:width" content="1200">',
    '  <meta property="og:image:height" content="630">',
    `  <meta property="og:locale" content="${LANG === 'es' ? 'es_ES' : 'en_US'}">`,
    '  <meta name="twitter:card" content="summary_large_image">',
    `  <meta name="twitter:title" content="${esc(title)}">`,
    `  <meta name="twitter:description" content="${esc(description)}">`,
    `  <meta name="twitter:image" content="${esc(image)}">`,
    '  <link rel="preconnect" href="https://fonts.googleapis.com">',
    '  <link rel="stylesheet" href="/styles.css">',
  ].join('\n');
}

function pageFor(route) {
  let html = template;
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
    html = html.replace('<body>', '<body class="gifts-mode">');
    html = showSection(html, 'page-gifts');
    html = subtag(html, 'char-rail', charRailHTML(char.name));
    html = subtag(html, 'char-head', charHeadHTML(char));
    html = subtag(html, 'gift-groups', giftGroupsHTML(char.name, selected));
    html = subtag(html, 'item-detail', selected ? giftDetailHTML(selected) : '');
  } else if (route.kind === 'tool' && route.game.id === 'palworld' && route.tool.id === 'calculator') {
    html = showSection(html, 'page-palworld-calculator');
    html = subtag(html, 'pw-cats', pwCatsHTML());
    html = subtag(html, 'pw-list', pwListHTML());
    html = subtag(html, 'pw-detail', pwDetailHTML(defaultPwItem()));
    html = subtag(html, 'pw-howto', pwHowtoHTML());
  } else if (route.kind === 'tool') {
    // placeholder tool pages keep their static "coming soon" panel
    html = showSection(html, `page-${route.game.id}-${route.tool.id}`);
  }

  return html;
}

/* ---------- 404 ---------- */

function notFoundHTML() {
  return `<!DOCTYPE html>
<html lang="${LANG}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc('Página no encontrada — ' + SITE_NAME)}</title>
  <meta name="robots" content="noindex, follow">
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <div class="app-shell">
    <main class="main">
      <section class="page wrap">
        <div class="tool-empty">
          <div class="te-icon" aria-hidden="true">🧭</div>
          <h1 style="margin:12px 0 8px;font-size:26px">Página no encontrada</h1>
          <p>La página que buscas no existe o se ha movido.</p>
          <p style="margin-top:18px">
            <a href="/" style="color:var(--accent-2);font-weight:600">Inicio</a>
            &nbsp;·&nbsp;
            <a href="/games/" style="color:var(--accent-2);font-weight:600">Todos los juegos</a>
          </p>
        </div>
      </section>
    </main>
  </div>
</body>
</html>
`;
}

/* ---------- write ---------- */

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const route of routes) {
  const file = path.join(DIST, route.file);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, pageFor(route));
}

fs.writeFileSync(path.join(DIST, '404.html'), notFoundHTML());

// sitemap: only pages we actually want indexed
const today = new Date().toISOString().slice(0, 10);
const urls = routes
  .filter(isIndexable)
  .map((route) => `  <url>\n    <loc>${esc(BASE + route.path)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);

fs.writeFileSync(path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);

// assets
for (const file of ['app.js', 'styles.css', 'translations.json', 'site.json']) {
  fs.copyFileSync(path.join(ROOT, file), path.join(DIST, file));
}
fs.writeFileSync(path.join(DIST, 'data.json'), JSON.stringify(normalizeAssets(data)));
fs.writeFileSync(path.join(DIST, 'gifts-data.json'), JSON.stringify(normalizeAssets(gifts)));
fs.writeFileSync(path.join(DIST, 'palworld-data.json'), JSON.stringify(pw));
fs.writeFileSync(path.join(DIST, 'palworld-icons.json'), JSON.stringify(pwIcons));
if (fs.existsSync(path.join(ROOT, 'og.png'))) {
  fs.copyFileSync(path.join(ROOT, 'og.png'), path.join(DIST, 'og.png'));
} else {
  console.warn('WARN: og.png is missing (social previews will have no image)');
}

const images = path.join(ROOT, 'images');
if (fs.existsSync(images)) {
  fs.cpSync(images, path.join(DIST, 'images'), { recursive: true });
}

const indexable = routes.filter(isIndexable).length;
console.log(`dist ready: ${routes.length} pages (${indexable} indexable) · ${BASE} · lang=${LANG}`);
