// Fields of Mistria — Recipe Finder + Gifts (i18n + sort + gifts)

/* ---------- section mount point ----------
   The section is published under /gaming/. It reads its own mount point from
   the <script> tag that loads it, so the same files also work when the section
   is served from another prefix (see build.js, SECTION_BASE_PATH). */
const BASE = (() => {
  const self = document.currentScript;
  if (!self) return '';
  const dir = new URL(self.src, location.href).pathname.replace(/\/[^/]*$/, '');
  return dir === '/' ? '' : dir;
})();

function sectionPath(p) {
  return BASE + p;
}

let DATA = [];
let ING = {};
let CATORDER = [];
let ingNames = [];
let RECIPES = {};
let TR = { en: {}, es: {} };
let GIFTS = null;

const GTIER = [
  { key: 'love', cls: 'love' },
  { key: 'like', cls: 'like' },
  { key: 'hate', cls: 'hate' },
];

/* ---------- site registry ----------
   Loaded from site.json so the browser and the build step (build.js) share a
   single source of truth. Add a game there and it appears on the home page,
   in the games menu, and gets its own prerendered page. */
let SITE = null;
let GAMES = [];
let CATEGORIES = [];
let NAV = {};
let HOME = {};

function getGame(id) {
  return GAMES.find((g) => g.id === (id || state.game)) || GAMES[0];
}

function getTool(game, id) {
  return game.tools.find((t) => t.id === id) || game.tools[0];
}

function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function gamesInCategory(id) {
  return GAMES.filter((g) => g.category === id);
}

function pick(obj) {
  return (obj && (obj[state.lang] || obj.en)) || '';
}

const state = {
  view: 'home',          // 'home' | 'directory' | 'category' | 'game'
  category: null,        // active category id
  game: 'mistria',       // active game id
  page: 'recipes',       // active tool id within the game
  mode: 'recipes',       // recipes page internal: 'recipes' | 'ingredients'
  q: '', ing: null, lang: 'es', sort: 'default',
  char: null,            // selected character for gifts page
  selItem: null,         // selected gift item
  gameQuery: '',         // mega menu search
  menu: null,            // null | 'games' | 'tools'
};

/* ---------- routing ----------
   Real paths: /, /games/, /games/category/<id>/, /games/<game>/<tool>/.
   Each one exists as a prerendered file (see build.js), so links, social
   previews and crawlers work without JavaScript. */
const LEGACY_PAGES = ['recipes', 'gifts'];

function routePath() {
  if (state.view === 'home') return sectionPath('/');
  if (state.view === 'directory') return sectionPath('/games/');
  if (state.view === 'category') return sectionPath('/games/category/' + state.category + '/');
  return sectionPath('/games/' + state.game + '/' + state.page + '/');
}

function readLocation() {
  const here = location.pathname.startsWith(BASE + '/') || location.pathname === BASE
    ? location.pathname.slice(BASE.length) || '/'
    : location.pathname;
  const parts = here.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  state.view = 'home';

  if (!parts.length || parts[0] !== 'games') return;
  if (parts.length === 1) {
    state.view = 'directory';
    return;
  }

  if (parts.length === 3 && parts[1] === 'category' && getCategory(parts[2])) {
    state.view = 'category';
    state.category = parts[2];
    return;
  }

  const game = GAMES.find((g) => g.id === parts[1]);
  if (!game) return;
  state.view = 'game';
  state.game = game.id;
  state.page = getTool(game, parts[2]).id;
}

function writeRoute(push) {
  const target = routePath();
  if (location.pathname === target) return;
  history[push ? 'pushState' : 'replaceState'](null, '', target + location.search);
}

// Old links used hashes (#recipes, #/mistria/gifts). Send them to the real path.
function migrateLegacyHash() {
  const raw = (location.hash || '').replace(/^#\/?/, '');
  if (!raw) return;
  const parts = raw.split('/').filter(Boolean);
  let target = '';
  if (parts.length === 1 && LEGACY_PAGES.includes(parts[0])) {
    target = sectionPath('/games/mistria/' + parts[0] + '/');
  } else if (parts[0] === 'category' && getCategory(parts[1])) {
    target = sectionPath('/games/category/' + parts[1] + '/');
  } else if (GAMES.some((g) => g.id === parts[0])) {
    const game = getGame(parts[0]);
    target = sectionPath('/games/' + game.id + '/' + getTool(game, parts[1]).id + '/');
  }
  if (target) history.replaceState(null, '', target + location.search);
}

/* ---------- head metadata ----------
   Keeps title, description, canonical and social tags in sync with the current
   route, so client-side navigation matches what the prerendered page ships. */
function isIndexable() {
  if (state.view === 'category') return gamesInCategory(state.category).length >= 3;
  if (state.view === 'game') return getTool(getGame(), state.page).status !== 'soon';
  return true;
}

function pageMeta() {
  if (state.view === 'home') {
    return { title: pick(HOME.seoTitle) || pick(HOME.title), description: pick(HOME.tagline) };
  }
  if (state.view === 'directory') {
    return { title: `${pick(NAV.directory)} — ${pick(HOME.title)}`, description: pick(HOME.tagline) };
  }
  if (state.view === 'category') {
    const cat = getCategory(state.category);
    const names = gamesInCategory(cat.id).map((g) => pick(g.name)).join(', ');
    return { title: `${pick(cat.name)} — ${pick(HOME.title)}`, description: `${pick(HOME.tagline)} ${names}.` };
  }
  const game = getGame();
  const tool = getTool(game, state.page);
  const tagline = tool.taglineKey ? t(tool.taglineKey) : pick(tool.tagline);
  return { title: `${pick(tool.title)} — ${pick(game.name)}`, description: tagline };
}

function upsertMeta(key, value, isProperty) {
  if (!value) return;
  let el = document.head.querySelector(`meta[${isProperty ? 'property' : 'name'}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(isProperty ? 'property' : 'name', key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function updateHead() {
  const meta = pageMeta();
  const url = location.origin + routePath();
  const image = location.origin + ((SITE && SITE.ogImage) || sectionPath('/og.png'));

  document.title = meta.title;
  upsertMeta('description', meta.description);
  upsertMeta('og:type', 'website', true);
  upsertMeta('og:site_name', pick(HOME.name), true);
  upsertMeta('og:title', meta.title, true);
  upsertMeta('og:description', meta.description, true);
  upsertMeta('og:url', url, true);
  upsertMeta('og:image', image, true);
  upsertMeta('twitter:card', 'summary_large_image');
  upsertMeta('twitter:title', meta.title);
  upsertMeta('twitter:description', meta.description);
  upsertMeta('twitter:image', image);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);

  let robots = document.head.querySelector('meta[name="robots"]');
  if (isIndexable()) {
    if (robots) robots.remove();
  } else {
    if (!robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    robots.setAttribute('content', 'noindex, follow');
  }
}

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

function stripHTML(s) {
  return String(s ?? '').replace(/<[^>]*>/g, '').replace(/\[\[[^\]]*\]\]/g, '').trim();
}

// --- translation helpers ---
function t(key) {
  return (TR[state.lang] && TR[state.lang].ui && TR[state.lang].ui[key]) || key;
}

function tRecipe(name) {
  if (!TR[state.lang] || !TR[state.lang].recipes) return name;
  return TR[state.lang].recipes[name] || name;
}

function tIng(name) {
  if (!TR[state.lang] || !TR[state.lang].ingredients) return name;
  return TR[state.lang].ingredients[name] || name;
}

function tCat(name) {
  if (!TR[state.lang] || !TR[state.lang].categories) return name;
  return TR[state.lang].categories[name] || name;
}

function tSub(name) {
  if (!TR[state.lang] || !TR[state.lang].subcategories) return name;
  return TR[state.lang].subcategories[name] || name;
}

// A gift item name: prefer recipe/ingredient translation, else the raw name.
function tItem(name) {
  const inRecipes = TR[state.lang] && TR[state.lang].recipes && TR[state.lang].recipes[name];
  if (inRecipes) return inRecipes;
  const inIng = TR[state.lang] && TR[state.lang].ingredients && TR[state.lang].ingredients[name];
  return inIng || name;
}

// Build ingredient usage index from English names
function buildIndex() {
  const cats = [];
  DATA.forEach((r) => {
    if (!cats.includes(r.category)) cats.push(r.category);
    const set = new Set();
    r.ingredients.forEach((i) => {
      const k = i.name.toLowerCase();
      if (!ING[k]) ING[k] = { name: i.name, img: i.img, used: [] };
      const sig = k + '|' + r.name;
      if (!set.has(sig)) {
        set.add(sig);
        ING[k].used.push({ recipe: r.name, qty: i.qty });
      }
    });
  });
  CATORDER = cats;
  ingNames = Object.keys(ING).sort();
}

function recipeUsesIng(r, ingLower) {
  return r.ingredients.some((i) => i.name.toLowerCase() === (ingLower || 'no'));
}

function matchedRecipes() {
  const q = state.q.trim().toLowerCase();
  return DATA.filter((r) => {
    if (state.ing && !recipeUsesIng(r, state.ing.toLowerCase())) return false;
    if (!q) return true;
    if (r.name.toLowerCase().includes(q)) return true;
    if (tRecipe(r.name).toLowerCase().includes(q)) return true;
    return r.ingredients.some((i) => {
      const enLow = i.name.toLowerCase();
      const esLow = tIng(i.name).toLowerCase();
      return enLow.includes(q) || esLow.includes(q);
    });
  });
}

/* ---------- rendering ---------- */

function renderTopbar() {
  const game = getGame();
  const activeGame = state.view === 'game' ? game : null;

  const homeBtn = $('#tb-home');
  if (homeBtn) {
    homeBtn.title = pick(HOME.title);
    homeBtn.setAttribute('aria-label', pick(HOME.title));
    homeBtn.classList.toggle('active', state.view === 'home');
  }

  const gbtn = $('#games-toggle');
  if (gbtn) {
    const icon = $('#games-btn-icon');
    const label = $('#games-btn-label');
    const cat = state.view === 'category' ? getCategory(state.category) : null;
    if (icon) icon.textContent = activeGame ? activeGame.icon : cat ? '\ud83d\uddc2' : '\u25a6';
    if (label) label.textContent = activeGame ? pick(activeGame.name) : cat ? pick(cat.name) : pick(NAV.games);
    gbtn.title = label ? label.textContent : '';
    gbtn.classList.toggle('active', !!activeGame || !!cat);
    gbtn.setAttribute('aria-expanded', state.menu === 'games' ? 'true' : 'false');
  }

  const toolBtn = $('#tools-toggle');
  const toolLabel = $('#tool-btn-label');
  const toolIcon = $('#tool-btn-icon');
  const sep = $('#crumb-sep');
  if (toolBtn) {
    const current = activeGame ? getTool(game, state.page) : null;
    toolBtn.hidden = !current;
    toolBtn.classList.toggle('active', state.menu === 'tools');
    if (toolIcon) toolIcon.textContent = current ? current.icon : '';
    if (toolLabel) toolLabel.textContent = current ? (current.labelKey ? t(current.labelKey) : pick(current.title)) : '';
    toolBtn.setAttribute('aria-expanded', state.menu === 'tools' ? 'true' : 'false');
  }
  if (sep) sep.hidden = !activeGame;
  renderToolMenu();
}

function renderToolMenu() {
  const host = $('#tool-menu');
  if (!host) return;
  const game = getGame();
  host.innerHTML = game.tools.map((tool) => {
    const name = tool.labelKey ? t(tool.labelKey) : pick(tool.title);
    const active = tool.id === state.page;
    return `<a class="tool-opt${active ? ' active' : ''}" href="${sectionPath(`/games/${esc(game.id)}/${esc(tool.id)}/`)}" data-page="${esc(tool.id)}"${active ? ' aria-current="page"' : ''}>
      <span class="tool-opt-icon" aria-hidden="true">${tool.icon}</span>
      <span class="tool-opt-name">${esc(name)}</span>
      ${active ? '<span class="tool-opt-check" aria-hidden="true">\u2713</span>' : ''}
    </a>`;
  }).join('');
}

function renderMega() {
  const list = $('#mega-list');
  if (!list) return;

  const search = $('#games-search');
  if (search) search.placeholder = pick(NAV.search);

  const all = $('#mega-all');
  if (all) all.textContent = pick(NAV.allGames) + ' \u2192';

  const q = state.gameQuery.trim().toLowerCase();
  const matches = (g) => {
    if (!q) return true;
    if (pick(g.name).toLowerCase().includes(q)) return true;
    return g.tools.some((tool) => (tool.labelKey ? t(tool.labelKey) : pick(tool.title)).toLowerCase().includes(q));
  };

  let html = '';
  let any = false;
  CATEGORIES.forEach((cat) => {
    const games = gamesInCategory(cat.id).filter(matches);
    if (!games.length) return;
    any = true;
    html += `<section class="mega-group">
      <div class="mega-group-head">
        <span class="mega-group-name">${esc(pick(cat.name))}</span>
        <a class="mega-cat" href="${sectionPath(`/games/category/${esc(cat.id)}/`)}" data-category="${esc(cat.id)}">${esc(pick(NAV.viewAll))}</a>
      </div>
      ${games.map((g) => {
        const tools = g.tools.map((tool) => (tool.labelKey ? t(tool.labelKey) : pick(tool.title))).join(' \u00b7 ');
        return `<a class="mega-game" href="${sectionPath(`/games/${esc(g.id)}/${esc(getTool(g).id)}/`)}" data-game="${esc(g.id)}">
          <span class="mg-icon" aria-hidden="true">${g.icon}</span>
          <span class="mg-meta">
            <span class="mg-name">${esc(pick(g.name))}</span>
            <span class="mg-tools">${esc(tools)}</span>
          </span>
        </a>`;
      }).join('')}
    </section>`;
  });

  list.innerHTML = any ? html : `<p class="mega-empty">${esc(pick(NAV.noResults))}</p>`;
}

function closeMenus() {
  state.menu = null;
  const mega = $('#mega');
  if (mega) mega.hidden = true;
  const tm = $('#tool-menu');
  if (tm) tm.hidden = true;
  const g = $('#games-toggle');
  if (g) g.setAttribute('aria-expanded', 'false');
  const tbtn = $('#tools-toggle');
  if (tbtn) tbtn.setAttribute('aria-expanded', 'false');
  state.gameQuery = '';
  const search = $('#games-search');
  if (search) search.value = '';
}

function openGames() {
  const wasOpen = state.menu === 'games';
  closeMenus();
  if (wasOpen) return;
  state.menu = 'games';
  const mega = $('#mega');
  if (mega) mega.hidden = false;
  const g = $('#games-toggle');
  if (g) g.setAttribute('aria-expanded', 'true');
  renderMega();
  const search = $('#games-search');
  if (search) { try { search.focus(); } catch (_) {} }
}

function openTools() {
  const wasOpen = state.menu === 'tools';
  closeMenus();
  if (wasOpen) return;
  state.menu = 'tools';
  const tm = $('#tool-menu');
  if (tm) tm.hidden = false;
  const tbtn = $('#tools-toggle');
  if (tbtn) tbtn.setAttribute('aria-expanded', 'true');
  renderToolMenu();
}

function renderStaticUI() {
  const lang = state.lang;
  const ui = TR[lang] && TR[lang].ui || {};
  document.documentElement.lang = lang;

  const home = state.view === 'home';
  const directory = state.view === 'directory';
  const category = state.view === 'category' ? getCategory(state.category) : null;
  const game = getGame();
  const tool = state.view === 'game' ? getTool(game, state.page) : null;

  const pageTitle = home
    ? pick(HOME.title)
    : directory
      ? pick(NAV.directory)
      : category
        ? pick(category.name)
        : `${pick(game.name)} \u203a ${pick(tool.title)}`;

  const h1 = $('#page-h1');
  if (h1) h1.textContent = pageTitle;

  const search = $('#search');
  if (search) search.placeholder = ui.search_placeholder || 'Search a recipe or ingredient\u2026';

  const tabR = $('#tab-recipes');
  const tabI = $('#tab-ingredients');
  if (tabR) tabR.textContent = ui.recipes || 'Recipes';
  if (tabI) tabI.textContent = ui.ingredients || 'Ingredients';

  const emptyMsg = $('#empty-msg');
  if (emptyMsg) emptyMsg.textContent = ui.no_recipes || 'No recipes found.';

  const footer = $('#footer-text');
  if (footer) footer.innerHTML = (home || directory || category) ? pick(HOME.footer) : pick(game.footer);

  updateHead();

  const btn = $('#lang-toggle');
  if (btn) {
    btn.textContent = lang === 'es' ? 'EN' : 'ES';
    btn.title = lang === 'es' ? 'English' : 'Espa\u00f1ol';
  }

  // sort button label (recipes page only)
  const sortBtn = $('#sort-toggle');
  const sortLabel = $('#sort-label');
  if (sortBtn && sortLabel) {
    const isActive = state.sort === 'alpha';
    sortBtn.classList.toggle('active', isActive);
    if (isActive) {
      const defaultLabel = state.mode === 'recipes' ? (ui.sort_by_category || 'By category') : (ui.sort_by_category || 'By usage');
      sortLabel.textContent = defaultLabel;
      sortBtn.title = defaultLabel;
    } else {
      const alphaLabel = ui.sort_az || 'A-Z';
      sortLabel.textContent = alphaLabel;
      sortBtn.title = ui.sort_alpha || 'Alphabetical';
    }
  }

  // top bar: brand, game switcher, tool tabs
  renderTopbar();
  renderMega();
}

function renderBanner() {
  let banner = $('#filter-banner');
  if (!state.ing) {
    if (banner) banner.remove();
    return;
  }
  const n = matchedRecipes().length;
  const ui = TR[state.lang] && TR[state.lang].ui || {};
  if (!banner) {
    banner = document.createElement('section');
    banner.id = 'filter-banner';
    banner.className = 'filter-banner';
    const host = $('#foodlist');
    host.parentNode.insertBefore(banner, host);
  }
  const ing = ING[state.ing.toLowerCase()];
  const ingDisplayName = tIng(ing.name);
  const usedIn = ui.is_used_in || 'is used in';
  const recipeWord = n === 1 ? (ui.recipe || 'recipe') : (ui.recipes_plural || 'recipes');
  const clearLabel = ui.clear_filter || 'Clear filter';
  banner.innerHTML =
    `<img class="fb-ico" src="${esc(ing.img)}" alt="">` +
    `<div class="fb-txt"><b>${esc(ingDisplayName)}</b> ${usedIn} <b>${n}</b> ${recipeWord}</div>` +
    `<button class="clear-banner">${clearLabel}</button>`;
  $('.clear-banner', banner).onclick = () => { state.ing = null; render(); };
}

function chipHTML(i) {
  const displayName = tIng(i.name);
  return `<span class="chip" data-ing="${esc(i.name.toLowerCase())}" title="${esc(displayName)}">
    <img src="${esc(i.img)}" alt="">${esc(displayName)}<b class="qty">\u00d7${i.qty}</b>
  </span>`;
}

function cardHTML(r) {
  const displayName = tRecipe(r.name);
  const displaySub = r.subcategory ? tSub(r.subcategory) : '';
  const meta = [r.sell].filter(Boolean).map((x) => `<span class="pill">\ud83d\udcb0 <b>${esc(x)}</b></span>`)
    .concat(r.time ? [`<span class="pill">\u23f1 ${esc(r.time)}</span>`] : []);
  return `<article class="card" data-name="${esc(r.name.toLowerCase())}">
    <div class="card-top">
      ${displaySub ? `<span class="sub-badge">${esc(displaySub)}</span>` : ''}
      <img class="recipe" src="${esc(r.image)}" alt="${esc(displayName)}" loading="lazy">
    </div>
    <div class="card-body">
      <h3>${esc(displayName)}</h3>
      <div class="chips">${r.ingredients.map(chipHTML).join('')}</div>
      <div class="card-meta">${meta.join('')}</div>
    </div>
  </article>`;
}

function renderRecipes() {
  const list = matchedRecipes();
  const ui = TR[state.lang] && TR[state.lang].ui || {};
  $('#empty').classList.toggle('hidden', list.length > 0);
  if (!list.length) { $('#foodlist').innerHTML = ''; return; }

  if (state.sort === 'alpha') {
    const sorted = [...list].sort((a, b) => tRecipe(a.name).localeCompare(tRecipe(b.name), state.lang));
    const allLabel = ui.recipes || 'Recetas';
    let html = `<div class="category"><h2>${esc(allLabel)} <span class="count">${sorted.length}</span></h2>
      <div class="recipe-grid">${sorted.map(cardHTML).join('')}</div></div>`;
    $('#foodlist').innerHTML = html;
  } else {
    const byCat = {};
    list.forEach((r) => { (byCat[r.category] = byCat[r.category] || []).push(r); });

    let html = '';
    CATORDER.filter((c) => byCat[c]).forEach((c) => {
      const items = byCat[c];
      const catDisplay = tCat(c);
      html += `<div class="category"><h2>${esc(catDisplay)} <span class="count">${items.length}</span></h2>
        <div class="recipe-grid">${items.map(cardHTML).join('')}</div></div>`;
    });
    $('#foodlist').innerHTML = html;
  }
}

function renderIngredients() {
  const q = state.q.trim().toLowerCase();
  const ui = TR[state.lang] && TR[state.lang].ui || {};
  const matches = q
    ? ingNames.filter((k) => {
        const enLow = ING[k].name.toLowerCase();
        const esLow = tIng(ING[k].name).toLowerCase();
        return enLow.includes(q) || esLow.includes(q);
      })
    : ingNames;

  let sorted;
  if (state.sort === 'alpha') {
    sorted = matches
      .map((k) => ING[k])
      .sort((a, b) => tIng(a.name).localeCompare(tIng(b.name), state.lang));
  } else {
    sorted = matches
      .map((k) => ING[k])
      .sort((a, b) => b.used.length - a.used.length || a.name.localeCompare(b.name));
  }

  const shoppingLabel = ui.shopping_by_ingredient || 'Shopping by ingredient';
  const clickLabel = ui.click_ingredient || 'Click an ingredient to see every recipe that uses it.';
  const recipeSingular = ui.recipe || 'recipe';
  const recipePlural = ui.recipes_plural || 'recipes';

  $('#empty').classList.toggle('hidden', sorted.length > 0);
  $('#foodlist').innerHTML = `<div class="category"><h2>${esc(shoppingLabel)} <span class="count">${sorted.length}</span></h2>
    <p class="tagline" style="margin:0 0 12px;color:var(--ink-soft)">${esc(clickLabel)}</p>
    <div class="ing-grid">
      ${sorted.map((ing) => {
        const displayName = tIng(ing.name);
        const countWord = ing.used.length === 1 ? recipeSingular : recipePlural;
        return `
        <div class="ing-item" data-ing="${esc(ing.name.toLowerCase())}">
          <img src="${esc(ing.img)}" alt="">
          <div class="grow">
            <div class="i-name">${esc(displayName)}</div>
            <div class="i-count">${ing.used.length} ${countWord}</div>
          </div>
          <span class="i-arrow">\u2192</span>
        </div>`;
      }).join('')}
    </div></div>`;
}

/* ---------- gifts ---------- */

function firstGiftFor(char) {
  for (const gt of GTIER) {
    const items = giftItemsFor(char, gt.key);
    if (items.length) return items[0];
  }
  return null;
}

function ensureCharSelected() {
  if (!GIFTS) return;
  if (!state.char || !GIFTS.characters.some((c) => c.name === state.char)) {
    const first = GIFTS.characters.find((c) => c.romanceable) || GIFTS.characters[0];
    state.char = first ? first.name : null;
    state.selItem = firstGiftFor(state.char);
  }
}

function giftItemsFor(char, tier) {
  return (GIFTS.gifts[char] && GIFTS.gifts[char][tier]) || [];
}

function itemTier(name, char) {
  for (const gt of GTIER) {
    if (giftItemsFor(char, gt.key).includes(name)) return gt;
  }
  return null;
}

function renderCharRail() {
  const rail = $('#char-rail');
  const chars = [...GIFTS.characters].sort((a, b) => a.name.localeCompare(b.name));
  const html = chars.map((c) =>
    `<button class="char-thumb ${c.name === state.char ? 'active' : ''}" data-char="${esc(c.name)}" data-name="${esc(c.name)}" title="${esc(c.name)}">
      <img src="${esc(c.portrait)}" alt="${esc(c.name)}" loading="lazy">${c.romanceable ? '<span class="rom-dot" title=""></span>' : ''}
      <span class="char-label">${esc(c.name)}</span>
    </button>`
  ).join('');
  rail.innerHTML = html;
}

function charHoverHTML(c) {
  const badge = c.romanceable
    ? `<span class="rom-badge">\u2661 ${esc(t('gifts_romanceable_badge'))}</span>`
    : '';
  const counts = GTIER.map((gt) => {
    const n = giftItemsFor(c.name, gt.key).length;
    return `<span class="hc-count ${gt.cls}"><b>${n}</b> ${esc(t('gifts_' + gt.key))}</span>`;
  }).join('');
  const rows = [
    [t('gifts_occupation'), c.occupation],
    [t('gifts_birthday'), c.birth],
    [t('gifts_gender'), c.gender],
    [t('gifts_species'), c.species],
  ].filter(([, v]) => v)
    .map(([k, v]) => `<div class="hc-row"><span class="hc-k">${esc(k)}</span><span class="hc-v">${esc(v)}</span></div>`)
    .join('');
  return `
    <div class="hc-top">
      <div class="hc-port"><img src="${esc(c.portrait)}" alt="${esc(c.name)}"></div>
      <div class="hc-meta">
        <div class="hc-name">${esc(c.name)}</div>
        ${badge}
      </div>
    </div>
    <div class="hc-rows">${rows}</div>
    <div class="hc-counts">${counts}</div>`;
}

function showCharHoverCard(name, anchor) {
  const card = $('#char-hover-card');
  if (!card) return;
  const c = GIFTS.characters.find((x) => x.name === name);
  if (!c) return;
  card.innerHTML = charHoverHTML(c);
  card.classList.add('show');

  // measure after the content is in place, then place beside the thumb
  const pad = 10;
  const rect = anchor.getBoundingClientRect();
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  let left = rect.right + 12;
  if (left + cw > window.innerWidth - pad) left = rect.left - cw - 12;
  left = Math.max(pad, left);
  const top = Math.max(pad, Math.min(rect.top + rect.height / 2 - ch / 2, window.innerHeight - ch - pad));
  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
}

function hideCharHoverCard() {
  const card = $('#char-hover-card');
  if (card) card.classList.remove('show');
}

function showGiftHoverCard(itemName, charName, anchor) {
  const card = $('#gift-hover-card');
  if (!card) return;
  card.innerHTML = itemDetailHTML(itemName, charName);
  card.classList.add('show');

  // measure after the content is in place, then place beside the tile
  const pad = 10;
  const rect = anchor.getBoundingClientRect();
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  let left = rect.left + rect.width / 2 - cw / 2;
  left = Math.max(pad, Math.min(left, window.innerWidth - cw - pad));
  let top = rect.top - ch - 10;
  if (top < pad) top = rect.bottom + 10;
  top = Math.max(pad, Math.min(top, window.innerHeight - ch - pad));
  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
}

function hideGiftHoverCard() {
  const card = $('#gift-hover-card');
  if (card) card.classList.remove('show');
}

function renderCharHead() {
  const c = GIFTS.characters.find((x) => x.name === state.char);
  if (!c) return;
  const badge = c.romanceable ? `<span class="rom-badge">\u2661 ${esc(t('gifts_romanceable_badge'))}</span>` : '';
  const birthdayLabel = t('gifts_birthday') || 'Birthday';
  const birth = c.birth ? stripHTML(c.birth) : '';
  const birthLine = birth ? `<span class="ch-birth">\ud83c\udf82 ${esc(birthdayLabel)}: ${esc(birth)}</span>` : '';
  $('#char-head').innerHTML = `
    <div class="port"><img src="${esc(c.portrait)}" alt="${esc(c.name)}"></div>
    <div class="ch-meta">
      <h2>${esc(c.name)} ${badge}</h2>
      <div class="ch-details">
        ${c.occupation ? `<span class="occ">${esc(c.occupation)}</span>` : ''}
        ${birthLine}
      </div>
    </div>`;
}

function renderGiftGroups() {
  const host = $('#gift-groups');
  const noneLabel = t('gifts_none') || 'None';
  let html = '';
  for (const gt of GTIER) {
    const items = giftItemsFor(state.char, gt.key);
    const label = t('gifts_' + gt.key);
    const tiles = items.length
      ? items.map((name) => {
          const it = GIFTS.items[name];
          const icon = it && it.icon
            ? `<img src="${esc(it.icon)}" alt="">`
            : `<span class="no-img">?</span>`;
          const sel = state.selItem === name ? ' selected' : '';
          return `<button class="gift-item${sel}" data-item="${esc(name)}" title="${esc(tItem(name))}">
            ${icon}<span class="g-name">${esc(tItem(name))}</span>
          </button>`;
        }).join('')
      : `<p class="tagline" style="margin:0;color:var(--ink-soft);font-family:'Segoe UI',Arial,sans-serif;font-size:13px">— ${esc(noneLabel)} —</p>`;
    html += `<section class="gift-group ${gt.cls}">
      <h3><span class="glabel">${esc(label)}</span><span class="gcount">${items.length}</span></h3>
      <div class="gift-grid">${tiles}</div>
    </section>`;
  }
  host.innerHTML = html;
}

function itemDetailHTML(itemName, charName) {
  const it = GIFTS.items[itemName];
  const gt = itemTier(itemName, charName);
  const tierLabel = gt ? t('gifts_' + gt.key) : '';
  const icon = it && it.icon ? `<img src="${esc(it.icon)}" alt="">` : '<span style="opacity:.4">?</span>';
  const desc = it ? it.desc : '';

  // recipe ingredients: look up this item in the recipe index
  const recipeKey = itemName.toLowerCase();
  const recipeData = RECIPES[recipeKey];
  let ingredientsHTML = '';
  if (recipeData && recipeData.ingredients && recipeData.ingredients.length) {
    const ingsLabel = t('gifts_ingredients') || 'Ingredients';
    const items = recipeData.ingredients.map((i) => {
      const ingName = tIng(i.name);
      return `<div class="id-ing-row">
        <img class="id-ing-img" src="${esc(i.img)}" alt="">
        <span class="id-ing-name">${esc(ingName)}</span>
        <span class="id-ing-qty">\u00d7${i.qty}</span>
      </div>`;
    }).join('');
    ingredientsHTML = `
      <div class="id-recipe-ings">
        <div class="id-recipe-ings-header">${esc(ingsLabel)}</div>
        <div class="id-recipe-ings-list">${items}</div>
      </div>`;
  }

  return `
    <div class="id-top">
      <div class="id-icon">${icon}</div>
      <div>
        <div class="id-name">${esc(tItem(itemName))}</div>
        ${gt ? `<span class="id-tier ${esc(gt.cls)}">${esc(tierLabel)}</span>` : ''}
      </div>
    </div>
    ${desc ? `<p class="id-desc">${esc(desc)}</p>` : ''}
    ${ingredientsHTML}`;
}

function renderItemDetail() {
  const host = $('#item-detail');
  const mobile = window.innerWidth <= 900;
  if (!state.selItem) {
    host.innerHTML = `<div class="id-empty">${esc(t('gifts_detail_placeholder'))}</div>`;
    if (mobile) closeModal();
    return;
  }
  const detailHTML = itemDetailHTML(state.selItem, state.char);

  // desktop: inline panel; mobile: bottom-sheet modal
  host.innerHTML = detailHTML;
  if (mobile) {
    $('#gift-modal-body').innerHTML = detailHTML;
    openModal();
  }
}

function renderGiftsPage() {
  ensureCharSelected();
  if (!state.char) return;
  renderCharRail();
  renderCharHead();
  renderGiftGroups();
  // only render inline detail on desktop (mobile uses modal)
  if (window.innerWidth > 900) renderItemDetail();

  // reset scroll AFTER content swap (browser ignores scrollTop before innerHTML)
  const giftGroups = $('#gift-groups');
  const charRail = $('#char-rail');
  if (giftGroups) giftGroups.scrollTop = 0;
  if (charRail) charRail.scrollTop = 0;
  window.scrollTo(0, 0);
}

/* ---------- mobile modal ---------- */

function openModal() {
  const overlay = $('#gift-modal-overlay');
  if (overlay) overlay.classList.add('open');
}

function closeModal() {
  const overlay = $('#gift-modal-overlay');
  if (overlay) overlay.classList.remove('open');
}

/* ---------- home ---------- */

function gameCardHTML(game) {
  const tools = game.tools.map((tool) => {
    const label = tool.labelKey ? t(tool.labelKey) : pick(tool.title);
    return `<a class="gc-tool" href="${sectionPath(`/games/${esc(game.id)}/${esc(tool.id)}/`)}" data-game="${esc(game.id)}" data-tool="${esc(tool.id)}">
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

function renderHome() {
  const host = $('#home-groups');
  if (!host) return;
  host.innerHTML = CATEGORIES.map((cat) => {
    const games = gamesInCategory(cat.id);
    if (!games.length) return '';
    return `<section class="home-group">
      <div class="home-group-head">
        <h2 class="home-cat">${esc(pick(cat.name))}</h2>
        <a class="home-cat-link" href="${sectionPath(`/games/category/${esc(cat.id)}/`)}" data-category="${esc(cat.id)}">${esc(pick(NAV.viewAll))} \u2192</a>
      </div>
      <div class="game-grid">${games.map(gameCardHTML).join('')}</div>
    </section>`;
  }).join('');
}

function renderCategory() {
  const host = $('#category-games');
  if (!host) return;
  host.innerHTML = gamesInCategory(state.category).map(gameCardHTML).join('');
}

function renderDirectory() {
  const host = $('#games-grid');
  if (!host) return;
  host.innerHTML = `<div class="game-grid">${GAMES.map(gameCardHTML).join('')}</div>`;
}

/* ---------- palworld calculator ----------
   Data lives in /palworld-data.json (built by src/build-palworld.js) and is
   fetched only when someone opens this tool, so other pages stay light.
   items:   codename -> [name, category, tier]
   recipes: product  -> [productCount, [[material, count], ...]] */

const PW_ICONS = {
  material: '⛏', ingredient: '🌿', food: '🍖', consumable: '🧪', weapon: '⚔️',
  armor: '🛡️', accessory: '💍', sphere: '🔮', sphere_module: '⚙️', ammo: '🎯',
  pal_gear: '🔧', glider: '🪂', enhancement: '✨', skill_fruit: '🍎',
  structure: '🏠', key: '🗝️', pal_egg: '🥚', blueprint: '📜',
};

const PW = {
  data: null, icons: {}, loading: false, error: null,
  q: '', id: null, qty: 1,
  have: {},               // item id -> how many the player already owns (session only)
  folded: new Map(),      // row path -> expanded?, overriding the default depth
};

// Thousands separators keep the long material counts readable.
function pwNum(n) {
  return Number(n || 0).toLocaleString(state.lang === 'en' ? 'en-US' : 'es-ES');
}

function pwIcon(id) {
  return PW_ICONS[pwCat(id)] || '•';
}

// Item artwork when we have it, category emoji otherwise.
function pwIconHTML(id, wrapperClass) {
  const src = PW.icons[id];
  const inner = src
    ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`
    : `<span class="pw-emoji">${pwIcon(id)}</span>`;
  return `<span class="${wrapperClass}" aria-hidden="true">${inner}</span>`;
}

function pwName(id, lang) {
  const data = PW.data;
  const it = data && data.items[id];
  if (!it) return String(id);
  // Spanish names come from the game's ES strings; English is the canonical name.
  return ((lang || state.lang) === 'es' && data.namesEs && data.namesEs[id]) || it[0];
}

function pwCat(id) {
  const it = PW.data && PW.data.items[id];
  return it ? it[1] : 'material';
}

function pwRecipe(id) {
  return (PW.data && PW.data.recipes[id]) || null;
}

function pwUi(key, fallback) {
  const ui = (TR[state.lang] && TR[state.lang].ui) || {};
  return ui[key] || fallback;
}

function loadPalworld() {
  if (PW.data || PW.loading) return;
  PW.loading = true;
  Promise.all([
    fetch(sectionPath('/palworld-data.json')).then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }),
    fetch(sectionPath('/palworld-icons.json')).then((res) => (res.ok ? res.json() : {})).catch(() => ({})),
  ])
    .then(([data, icons]) => {
      PW.data = data;
      PW.icons = icons || {};
      PW.loading = false;
      if (state.view === 'game' && state.game === 'palworld') renderPalworld();
    })
    .catch((err) => {
      PW.error = err;
      PW.loading = false;
      if (state.view === 'game' && state.game === 'palworld') renderPalworld();
    });
}

function defaultPwItem() {
  if (!PW.data) return null;
  if (PW.data.recipes.PalSphere) return 'PalSphere';
  return Object.keys(PW.data.recipes).sort((a, b) => pwName(a).localeCompare(pwName(b)))[0] || null;
}

// Build the target's ingredient tree for `qty` units. Stock is spent as the
// tree is walked, so an item that appears in several branches is only counted
// once: the first row takes from it and the rest show what is still missing.
function pwNode(id, need, depth, seen, stock) {
  const owned = Math.max(0, Math.floor(Number(stock[id]) || 0));
  const covered = Math.min(owned, need);
  if (covered) stock[id] = owned - covered;
  const left = need - covered;
  const node = { id, need, covered, left, children: [] };
  const rec = pwRecipe(id);
  if (!rec || left <= 0 || depth >= 8 || seen.has(id)) return node;
  // Amounts round up per craft, matching what the game consumes.
  const crafts = Math.ceil(left / (rec[0] || 1));
  const guard = new Set(seen);
  guard.add(id);
  node.children = rec[1].map(([mid, q]) => pwNode(mid, q * crafts, depth + 1, guard, stock));
  return node;
}

// One ingredient row, with its own ingredients nested underneath. `path` keeps
// the rows addressable after a re-render so focus and collapse state survive.
function pwRowHTML(node, path) {
  const name = pwName(node.id);
  const owned = Math.max(0, Math.floor(Number(PW.have[node.id]) || 0));
  const done = node.left === 0;
  const depth = path.split('.').length - 1;
  const hasKids = node.children.length > 0;
  // Direct materials start open; anything deeper waits for a click.
  const open = hasKids && (PW.folded.has(path) ? PW.folded.get(path) : depth === 0);
  // Rows are only tinted once the requested amount is no longer the default 1.
  const custom = PW.qty !== 1;
  const cls = 'pw-row' + (hasKids ? ' has-kids' : '')
    + (custom ? (done ? ' is-done' : ' is-short') : '');
  const toggle = hasKids
    ? `<button type="button" class="pw-toggle" aria-expanded="${open}"
        aria-label="${esc(pwUi('pw_toggle_sub', 'Mostrar u ocultar sus materiales'))}"
        title="${esc(pwUi('pw_toggle_sub', 'Mostrar u ocultar sus materiales'))}">▸</button>`
    : '<span class="pw-toggle is-empty" aria-hidden="true"></span>';
  return `<li class="${cls}" style="--depth:${depth}">
    <div class="pw-row-main">
      <span class="pw-row-name">
        ${toggle}
        <input type="checkbox" class="pw-check" data-id="${esc(node.id)}" data-left="${node.left}"
          ${done ? 'checked' : ''}
          aria-label="${esc(pwUi('pw_have_all', 'Ya tengo todo esto'))}: ${esc(name)}">
        ${pwIconHTML(node.id, 'pw-row-icon')}
        <span class="pw-row-label">${esc(name)}</span>
      </span>
      <span class="pw-row-num pw-row-need">${pwNum(node.need)}</span>
      <label class="pw-have">
        <span class="sr-only">${esc(pwUi('pw_have', 'Tienes'))}</span>
        <input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="0"
          value="${owned || ''}" data-id="${esc(node.id)}" data-path="${path}"
          aria-label="${esc(pwUi('pw_have', 'Tienes'))}: ${esc(name)}">
      </label>
      <span class="pw-row-num pw-row-left${done ? ' is-zero' : ''}">${done
        ? `<span class="pw-done-mark" title="${esc(pwUi('pw_done', 'Completo'))}">✓</span>`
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
  const q = PW.q.trim().toLowerCase();
  const ids = Object.keys(PW.data.recipes)
    // Match both languages, so "shotgun" works in Spanish and "escopeta" in English.
    .filter((id) => !q || pwName(id, 'es').toLowerCase().includes(q) || pwName(id, 'en').toLowerCase().includes(q))
    .sort((a, b) => pwName(a).localeCompare(pwName(b), state.lang));
  if (!ids.length) return `<p class="pw-none">${esc(pwUi('pw_empty', 'Ningún objeto coincide.'))}</p>`;
  return ids.map((id) => `
    <button type="button" class="pw-item${id === PW.id ? ' active' : ''}" data-id="${esc(id)}"${id === PW.id ? ' aria-current="true"' : ''}>
      ${pwIconHTML(id, 'pw-item-icon')}
      <span class="pw-item-name">${esc(pwName(id))}</span>
    </button>`).join('');
}

function pwDetailHTML() {
  const id = PW.id;
  const rec = pwRecipe(id);
  if (!rec) {
    return `<div class="pw-empty">
      <div class="pw-empty-icon" aria-hidden="true">🧮</div>
      <h3>${esc(pwUi('pw_hint_title', 'Elige un objeto'))}</h3>
      <p>${esc(pwUi('pw_hint', 'Búscalo en la lista para ver sus ingredientes y lo que te falta.'))}</p>
    </div>`;
  }

  const stock = {};
  Object.keys(PW.have).forEach((key) => {
    const n = Math.floor(Number(PW.have[key]) || 0);
    if (n > 0) stock[key] = n;
  });
  const root = pwNode(id, PW.qty, 0, new Set(), stock);
  const yieldLine = rec[0] > 1
    ? `<span class="pw-yield">×${rec[0]} ${esc(pwUi('pw_yield', 'por fabricación'))}</span>`
    : '';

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
        <input id="pw-qty" type="number" inputmode="numeric" min="1" max="9999" value="${PW.qty}"
          aria-label="${esc(pwUi('pw_qty', 'Cantidad'))}">
      </div>
    </header>

    <p class="pw-help">${esc(pwUi('pw_have_help', 'Las filas sangradas son los materiales del ingrediente de arriba. Marca la casilla si ya tienes toda la fila, o escribe cuánto tienes: «Falta» baja solo. Pulsa una fila para ver u ocultar sus materiales.'))}</p>

    <div class="pw-cols" aria-hidden="true">
      <span class="pw-col-name">${esc(pwUi('pw_col_item', 'Ingrediente'))}</span>
      <span class="pw-row-num pw-col-need">${esc(pwUi('pw_need', 'Necesitas'))}</span>
      <span class="pw-row-num pw-col-have">${esc(pwUi('pw_have', 'Tienes'))}</span>
      <span class="pw-row-num pw-col-left">${esc(pwUi('pw_left', 'Falta'))}</span>
    </div>

    <ul class="pw-rows">${root.children.map((n, i) => pwRowHTML(n, String(i))).join('')}</ul>

    <footer class="pw-foot">
      <button type="button" class="pw-reset" id="pw-reset"${Object.keys(stock).length ? '' : ' disabled'}>${esc(pwUi('pw_clear_have', 'Vaciar inventario'))}</button>
    </footer>

    <p class="pw-credit">${pick(getGame().footer)}</p>
  </article>`;
}

function renderPwList() {
  const host = $('#pw-list');
  if (host) host.innerHTML = pwListHTML();
}

function renderPwDetail() {
  const host = $('#pw-detail');
  if (host) host.innerHTML = pwDetailHTML();
}

function renderPalworld() {
  const search = $('#pw-search');
  if (search) {
    search.placeholder = pwUi('pw_search', 'Search a craftable item…');
    search.setAttribute('aria-label', pwUi('pw_search', 'Search a craftable item…'));
  }

  if (PW.error) {
    const host = $('#pw-detail');
    if (host) host.innerHTML = `<div class="pw-empty"><div class="pw-empty-icon" aria-hidden="true">⚠️</div>
      <h3>${esc(pwUi('pw_error', 'The calculator could not load'))}</h3>
      <p>${esc(PW.error.message || '')}</p></div>`;
    return;
  }

  if (!PW.data) {
    loadPalworld();
    const host = $('#pw-detail');
    if (host) host.innerHTML = `<div class="pw-empty"><div class="pw-empty-icon" aria-hidden="true">🧮</div>
      <h3>${esc(pwUi('pw_loading', 'Loading recipes…'))}</h3></div>`;
    return;
  }

  if (!PW.id || !pwRecipe(PW.id)) PW.id = defaultPwItem();
  renderPwList();
  renderPwDetail();
}

/* ---------- main render ---------- */

function render() {
  hideCharHoverCard();
  hideGiftHoverCard();
  renderStaticUI();

  // reset scroll positions when content changes
  const giftGroups = $('#gift-groups');
  const charRail = $('#char-rail');
  const foodlist = $('#foodlist');
  if (giftGroups) giftGroups.scrollTop = 0;
  if (charRail) charRail.scrollTop = 0;
  if (foodlist) foodlist.scrollTop = 0;

  const home = state.view === 'home';
  const directory = state.view === 'directory';
  const category = state.view === 'category';
  const mistria = state.view === 'game' && state.game === 'mistria';
  const palworld = state.view === 'game' && state.game === 'palworld';

  const pageHome = $('#page-home');
  const pageGames = $('#page-games');
  const pageCategory = $('#page-category');
  const pageRecipes = $('#page-recipes');
  const pageGifts = $('#page-gifts');
  const pagePalworld = $('#page-palworld-calculator');
  if (pageHome) pageHome.classList.toggle('hidden', !home);
  if (pageGames) pageGames.classList.toggle('hidden', !directory);
  if (pageCategory) pageCategory.classList.toggle('hidden', !category);
  pageRecipes.classList.toggle('hidden', !(mistria && state.page === 'recipes'));
  pageGifts.classList.toggle('hidden', !(mistria && state.page === 'gifts'));
  if (pagePalworld) pagePalworld.classList.toggle('hidden', !(palworld && state.page === 'calculator'));
  document.getElementById('s-gaming').classList.toggle('gifts-mode', mistria && state.page === 'gifts');
  document.getElementById('s-gaming').classList.toggle('pw-mode', palworld && state.page === 'calculator');

  if (home) { renderHome(); return; }
  if (directory) { renderDirectory(); return; }
  if (category) { renderCategory(); return; }
  if (palworld) { renderPalworld(); return; }

  if (state.page === 'gifts') {
    if (GIFTS) renderGiftsPage();
    return;
  }

  renderBanner();
  if (state.mode === 'ingredients') renderIngredients();
  else renderRecipes();
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === state.mode));
  $('#clear-search').classList.toggle('show', !!state.q);
}

/* ---------- events ---------- */

function go(gameId, toolId) {
  if (!gameId) {
    state.view = 'home';
  } else {
    const game = getGame(gameId);
    state.view = 'game';
    state.game = game.id;
    state.page = getTool(game, toolId).id;
    state.q = ''; state.ing = null; state.mode = 'recipes';
    const search = $('#search');
    if (search) search.value = '';
  }
  closeMenus();
  writeRoute(true);
  render();
}

function goCategory(id) {
  if (!getCategory(id)) return;
  state.view = 'category';
  state.category = id;
  closeMenus();
  writeRoute(true);
  render();
}

function goDirectory() {
  state.view = 'directory';
  closeMenus();
  writeRoute(true);
  render();
}

// Let modified clicks (new tab, new window, download) use the real href.
function plainClick(e) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

function bind() {
  $('#search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
  $('#clear-search').addEventListener('click', () => { state.q = ''; $('#search').value = ''; render(); });
  $$('.tab').forEach((t) => t.addEventListener('click', () => { state.mode = t.dataset.mode; render(); }));

  // top bar: home, games mega menu, tool tabs
  $('#tb-home').addEventListener('click', (e) => {
    if (!plainClick(e)) return;
    e.preventDefault();
    go(null);
  });

  $('#games-toggle').addEventListener('click', openGames);
  $('#tools-toggle').addEventListener('click', openTools);

  $('#games-search').addEventListener('input', (e) => {
    state.gameQuery = e.target.value;
    renderMega();
  });

  $('#mega').addEventListener('click', (e) => {
    if (!plainClick(e)) return;
    const game = e.target.closest('.mega-game');
    if (game) { e.preventDefault(); go(game.dataset.game); return; }
    const cat = e.target.closest('.mega-cat');
    if (cat) { e.preventDefault(); goCategory(cat.dataset.category); return; }
    if (e.target.closest('#mega-all')) { e.preventDefault(); goDirectory(); }
  });

  $('#tool-menu').addEventListener('click', (e) => {
    const btn = e.target.closest('.tool-opt');
    if (!btn || !plainClick(e)) return;
    e.preventDefault();
    state.page = btn.dataset.page;
    if (state.page === 'recipes') {
      state.q = ''; $('#search').value = '';
    }
    closeMenus();
    writeRoute(true);
    render();
  });

  // close menus on outside click or Escape
  document.addEventListener('click', (e) => {
    if (!state.menu) return;
    if (e.target.closest('#mega') || e.target.closest('#tool-menu') ||
        e.target.closest('#games-toggle') || e.target.closest('#tools-toggle')) return;
    closeMenus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.menu) closeMenus();
  });

  // home + category + directory cards
  document.addEventListener('click', (e) => {
    if (!plainClick(e)) return;
    const tool = e.target.closest('.gc-tool');
    if (tool) { e.preventDefault(); go(tool.dataset.game, tool.dataset.tool); return; }
    const cat = e.target.closest('.home-cat-link');
    if (cat) { e.preventDefault(); goCategory(cat.dataset.category); }
  });

  // browser back/forward
  window.addEventListener('popstate', () => {
    closeMenus();
    readLocation();
    render();
  });

  // language toggle
  $('#lang-toggle').addEventListener('click', () => {
    state.lang = state.lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('fom-lang', state.lang); } catch (_) {}
    render();
  });

  // sort toggle
  $('#sort-toggle').addEventListener('click', () => {
    state.sort = state.sort === 'default' ? 'alpha' : 'default';
    try { localStorage.setItem('fom-sort', state.sort); } catch (_) {}
    render();
  });

  // character selection (gifts)
  $('#char-rail').addEventListener('click', (e) => {
    const el = e.target.closest('.char-thumb');
    if (!el) return;
    state.char = el.dataset.char;
    state.selItem = firstGiftFor(state.char);
    render();
  });

  // desktop-only hover summary for the character rail
  const charRail = $('#char-rail');
  charRail.addEventListener('mouseover', (e) => {
    const el = e.target.closest('.char-thumb');
    if (!el || window.innerWidth <= 900) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    showCharHoverCard(el.dataset.char, el);
  });
  charRail.addEventListener('mouseout', (e) => {
    const el = e.target.closest('.char-thumb');
    if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    hideCharHoverCard();
  });
  charRail.addEventListener('scroll', hideCharHoverCard);
  window.addEventListener('resize', () => { hideCharHoverCard(); hideGiftHoverCard(); });

  // desktop-only hover detail for gift tiles (mirrors the right-hand panel)
  const giftGroups = $('#gift-groups');
  giftGroups.addEventListener('mouseover', (e) => {
    const el = e.target.closest('.gift-item');
    if (!el || window.innerWidth <= 900) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    showGiftHoverCard(el.dataset.item, state.char, el);
  });
  giftGroups.addEventListener('mouseout', (e) => {
    const el = e.target.closest('.gift-item');
    if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    hideGiftHoverCard();
  });
  giftGroups.addEventListener('scroll', hideGiftHoverCard);

  // gift item selection
  $('#gift-groups').addEventListener('click', (e) => {
    const el = e.target.closest('.gift-item');
    if (!el) return;
    state.selItem = el.dataset.item;
    hideGiftHoverCard();
    renderGiftGroups();
    renderItemDetail();
  });

  // event delegation for ingredient clicks (chips + ingredient items)
  $('#foodlist').addEventListener('click', (e) => {
    const el = e.target.closest('[data-ing]');
    if (!el) return;
    state.ing = el.dataset.ing;
    state.mode = 'recipes';
    state.q = '';
    $('#search').value = '';
    render();
    $('#page-recipes').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // palworld calculator
  const pwSearch = $('#pw-search');
  if (pwSearch) {
    pwSearch.addEventListener('input', (e) => {
      PW.q = e.target.value;
      const clear = $('#pw-clear');
      if (clear) clear.classList.toggle('show', !!PW.q);
      if (PW.data) renderPwList();
    });
  }
  const pwClear = $('#pw-clear');
  if (pwClear) {
    pwClear.addEventListener('click', () => {
      PW.q = '';
      $('#pw-search').value = '';
      pwClear.classList.remove('show');
      if (PW.data) renderPwList();
    });
  }
  const pwList = $('#pw-list');
  if (pwList) {
    pwList.addEventListener('click', (e) => {
      const btn = e.target.closest('.pw-item');
      if (!btn) return;
      PW.id = btn.dataset.id;
      PW.qty = 1;
      PW.folded.clear();
      renderPwList();
      renderPwDetail();
      // Start the new recipe at its header, both in the pane and on small screens.
      const card = $('#pw-detail');
      if (card) {
        card.scrollTop = 0;
        if (window.innerWidth <= 900) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }
  const pwDetail = $('#pw-detail');
  if (pwDetail) {
    pwDetail.addEventListener('click', (e) => {
      const step = e.target.closest('.pw-step');
      if (step) {
        PW.qty = Math.min(9999, Math.max(1, PW.qty + Number(step.dataset.step)));
        renderPwDetail();
        return;
      }
      if (e.target.closest('#pw-reset')) {
        PW.have = {};
        renderPwDetail();
        return;
      }
      // Clicking a row folds its materials, except on the tick and the amount field.
      const row = e.target.closest('.pw-row');
      if (row && !e.target.closest('.pw-have, .pw-check')) {
        const branch = row.querySelector(':scope > .pw-branch');
        if (branch) {
          const openNow = branch.classList.toggle('is-open');
          PW.folded.set(branch.dataset.path, openNow);
          const toggle = row.querySelector(':scope > .pw-row-main .pw-toggle');
          if (toggle) toggle.setAttribute('aria-expanded', String(openNow));
        }
      }
    });
    // "Have" fields update on every keystroke; the tree is re-rendered and focus
    // is restored through the row path so typing is not interrupted.
    pwDetail.addEventListener('input', (e) => {
      const field = e.target.closest('.pw-have input');
      if (!field) return;
      // Keep digits only, and remember the caret so re-rendering the tree does
      // not send the next keystroke to the start of the number.
      const caret = field.selectionStart === null ? field.value.length : field.selectionStart;
      const digits = field.value.replace(/\D+/g, '');
      PW.have[field.dataset.id] = Math.min(999999, Number(digits || 0));
      renderPwDetail();
      const again = pwDetail.querySelector(`.pw-have input[data-path="${field.dataset.path}"]`);
      if (again) {
        again.focus();
        const pos = Math.min(caret, again.value.length);
        try { again.setSelectionRange(pos, pos); } catch (_) {}
      }
    });
    pwDetail.addEventListener('change', (e) => {
      // The checkbox means "I already have this whole row"; ticking it tops up
      // the stock for that item so the row closes and its materials drop away.
      const check = e.target.closest('.pw-check');
      if (check) {
        if (check.checked) {
          const owned = Math.max(0, Math.floor(Number(PW.have[check.dataset.id]) || 0));
          PW.have[check.dataset.id] = owned + Math.max(0, Number(check.dataset.left) || 0);
        } else {
          delete PW.have[check.dataset.id];
        }
        renderPwDetail();
        return;
      }
      if (e.target.id === 'pw-qty') {
        const n = Number(e.target.value);
        PW.qty = Number.isFinite(n) ? Math.min(9999, Math.max(1, Math.floor(n))) : 1;
        renderPwDetail();
      }
    });
  }

  // mobile modal close
  $('#gift-modal-close').addEventListener('click', closeModal);
  $('#gift-modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
}

(async () => {
  const [siteRes, dataRes, trRes, giftsRes] = await Promise.all([
    fetch(sectionPath('/site.json')),
    fetch(sectionPath('/data.json')),
    fetch(sectionPath('/translations.json')),
    fetch(sectionPath('/gifts-data.json'))
  ]);
  const site = await siteRes.json();
  SITE = site.site;
  HOME = site.site;
  GAMES = site.games;
  CATEGORIES = site.categories;
  NAV = site.nav;
  state.lang = SITE.lang || 'es';
  state.game = GAMES[0].id;

  DATA = await dataRes.json();
  TR = await trRes.json();
  GIFTS = await giftsRes.json();

  // restore preferences
  try {
    const savedLang = localStorage.getItem('fom-lang');
    if (savedLang === 'en' || savedLang === 'es') state.lang = savedLang;
    const savedSort = localStorage.getItem('fom-sort');
    if (savedSort === 'alpha' || savedSort === 'default') state.sort = savedSort;
  } catch (_) {}

  // turn old #hash links into real paths, then read the current URL
  migrateLegacyHash();
  readLocation();

  buildIndex();
  // build recipe name lookup for gift detail panel
  RECIPES = {};
  for (const r of DATA) RECIPES[r.name.toLowerCase()] = r;
  ensureCharSelected();
  bind();
  render();
  writeRoute(false);
})().catch((err) => {
  const fl = $('#foodlist');
  if (fl) fl.innerHTML = `<div class="empty">Could not load recipe data: ${esc(err.message)}</div>`;
});