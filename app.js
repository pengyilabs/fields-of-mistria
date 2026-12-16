// Fields of Mistria — Recipe Finder + Gifts (i18n + sort + gifts)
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

/* ---------- game registry ----------
   Each game owns its tools and is reachable at #/<game>/<tool>.
   Add a game here and it appears on the home page and in the games menu. */
const GAMES = [
  {
    id: 'mistria',
    category: 'farm-life',
    icon: '🌸',
    mark: '🍲',
    defaultTool: 'recipes',
    name: { en: 'Fields of Mistria', es: 'Campos de Mistria' },
    tagline: { en: 'Recipes, ingredients and gifts for Fields of Mistria.', es: 'Recetas, ingredientes y regalos de Campos de Mistria.' },
    footer: {
      en: 'Data sourced from the <a href="https://fieldsofmistria.wiki.gg/wiki/Characters" target="_blank" rel="noopener">Fields of Mistria wiki</a>. Unofficial fan tool.',
      es: 'Datos obtenidos de la <a href="https://fieldsofmistria.wiki.gg/wiki/Characters" target="_blank" rel="noopener">wiki de Campos de Mistria</a>. Herramienta no oficial de fans.',
    },
    tools: [
      {
        id: 'recipes', icon: '🍲', labelKey: 'nav_recipe_finder',
        title: { en: 'Recipe Finder', es: 'Buscador de Recetas' },
        taglineKey: 'tagline',
      },
      {
        id: 'gifts', icon: '🎁', labelKey: 'nav_gifts',
        title: { en: 'Gift Guide', es: 'Regalos de los Aldeanos' },
        tagline: {
          en: 'Discover what every villager loves, likes, and hates.',
          es: 'Descubre qué regalos adoran, gustan y odian cada aldeano.',
        },
      },
    ],
  },
  {
    id: 'palworld',
    category: 'survival-crafting',
    icon: '🐾',
    mark: '🧮',
    defaultTool: 'calculator',
    name: { en: 'Palworld', es: 'Palworld' },
    tagline: { en: 'Crafting and resource tools for Palworld.', es: 'Herramientas de fabricación y recursos para Palworld.' },
    footer: {
      en: 'Data sourced from the <a href="https://palworld.wiki.gg/" target="_blank" rel="noopener">Palworld Wiki</a> (CC BY-SA 4.0). Unofficial fan tool.',
      es: 'Datos obtenidos de la <a href="https://palworld.wiki.gg/" target="_blank" rel="noopener">Palworld Wiki</a> (CC BY-SA 4.0). Herramienta no oficial de fans.',
    },
    tools: [
      {
        id: 'calculator', icon: '🧮',
        title: { en: 'Crafting Calculator', es: 'Calculadora de fabricación' },
        tagline: {
          en: 'See every ingredient under an item, level by level.',
          es: 'Consulta todos los ingredientes de un objeto, nivel por nivel.',
        },
      },
    ],
  },
];

const CATEGORIES = [
  { id: 'farm-life', name: { en: 'Farming & life sims', es: 'Granjas y simulación de vida' } },
  { id: 'survival-crafting', name: { en: 'Survival & crafting', es: 'Supervivencia y fabricación' } },
];

const NAV = {
  games: { en: 'Games', es: 'Juegos' },
  search: { en: 'Search games\u2026', es: 'Buscar juegos\u2026' },
  noResults: { en: 'No games match.', es: 'Ningún juego coincide.' },
  allGames: { en: 'Browse all games', es: 'Ver todos los juegos' },
  viewAll: { en: 'View all', es: 'Ver todos' },
  gameCount: { en: 'games', es: 'juegos' },
  gameOne: { en: 'game', es: 'juego' },
};

const HOME = {
  mark: '🎮',
  title: { en: 'Game Tools', es: 'Herramientas de juegos' },
  tagline: { en: 'Tools and calculators for the games I play.', es: 'Herramientas y calculadoras para los juegos que juego.' },
  footer: {
    en: 'Unofficial fan tools. Not affiliated with the game developers.',
    es: 'Herramientas no oficiales de fans. Sin relación con los desarrolladores de los juegos.',
  },
  labels: {
    games: { en: 'Games', es: 'Juegos' },
    tools: { en: 'Tools', es: 'Herramientas' },
  },
};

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
  view: 'home',          // 'home' | 'category' | 'game'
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

/* ---------- hash routing ---------- */
const LEGACY_PAGES = ['recipes', 'gifts'];

function readHash() {
  const parts = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);

  // empty hash → home
  if (!parts.length) {
    state.view = 'home';
    return;
  }

  // #/category/<id>
  if (parts.length === 2 && parts[0] === 'category' && getCategory(parts[1])) {
    state.view = 'category';
    state.category = parts[1];
    return;
  }

  // old links: #recipes / #gifts → #/mistria/recipes|gifts
  if (parts.length === 1 && LEGACY_PAGES.includes(parts[0])) {
    state.view = 'game';
    state.game = 'mistria';
    state.page = parts[0];
    return;
  }

  const game = GAMES.find((g) => g.id === parts[0]);
  if (!game) {
    state.view = 'home';
    return;
  }
  state.view = 'game';
  state.game = game.id;
  state.page = getTool(game, parts[1]).id;
}

function writeHash() {
  const target = state.view === 'home'
    ? '#/'
    : state.view === 'category'
      ? '#/category/' + state.category
      : '#/' + state.game + '/' + state.page;
  if (location.hash !== target) history.replaceState(null, '', target);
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
  const sep = $('#crumb-sep');
  if (toolBtn) {
    const current = activeGame ? getTool(game, state.page) : null;
    toolBtn.hidden = !current;
    toolBtn.classList.toggle('active', state.menu === 'tools');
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
    return `<button class="tool-opt${active ? ' active' : ''}" data-page="${tool.id}"${active ? ' aria-current="page"' : ''}>
      <span class="tool-opt-icon" aria-hidden="true">${tool.icon}</span>
      <span class="tool-opt-name">${esc(name)}</span>
      ${active ? '<span class="tool-opt-check" aria-hidden="true">\u2713</span>' : ''}
    </button>`;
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
        <button class="mega-cat" data-category="${cat.id}">${esc(pick(NAV.viewAll))}</button>
      </div>
      ${games.map((g) => {
        const tools = g.tools.map((tool) => (tool.labelKey ? t(tool.labelKey) : pick(tool.title))).join(' \u00b7 ');
        return `<button class="mega-game" data-game="${g.id}">
          <span class="mg-icon" aria-hidden="true">${g.icon}</span>
          <span class="mg-meta">
            <span class="mg-name">${esc(pick(g.name))}</span>
            <span class="mg-tools">${esc(tools)}</span>
          </span>
        </button>`;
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
  const category = state.view === 'category' ? getCategory(state.category) : null;
  const game = getGame();
  const tool = state.view === 'game' ? getTool(game, state.page) : null;

  const pageTitle = home
    ? pick(HOME.title)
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
  if (footer) footer.innerHTML = (home || category) ? pick(HOME.footer) : pick(game.footer);

  document.title = home
    ? pick(HOME.title)
    : category
      ? `${pick(category.name)} \u2014 ${pick(HOME.title)}`
      : `${pick(game.name)} \u2014 ${pick(tool.title)}`;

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

function renderStats() {
  const host = $('#page-meta');
  if (!host) return;
  const bits = [];

  if (state.view === 'home') {
    const tools = GAMES.reduce((n, g) => n + g.tools.length, 0);
    bits.push(`${GAMES.length} ${pick(HOME.labels.games)}`);
    bits.push(`${tools} ${pick(HOME.labels.tools)}`);
  } else if (state.view === 'category') {
    const n = gamesInCategory(state.category).length;
    bits.push(`${n} ${pick(n === 1 ? NAV.gameOne : NAV.gameCount)}`);
  } else if (state.game === 'mistria') {
    const ui = TR[state.lang] && TR[state.lang].ui || {};
    if (state.page === 'gifts' && GIFTS) {
      const totalGifts = new Set();
      Object.values(GIFTS.gifts).forEach((tiers) => Object.values(tiers).forEach((arr) => arr.forEach((n) => totalGifts.add(n))));
      const rom = GIFTS.characters.filter((c) => c.romanceable).length;
      bits.push(`${GIFTS.characters.length} ${ui.gifts_villagers || 'Villagers'}`);
      bits.push(`${totalGifts.size} ${ui.gifts_tracked || 'Gifts'}`);
      bits.push(`${rom} ${ui.gifts_romanceable || 'Romanceable'}`);
    } else {
      bits.push(`${DATA.length} ${ui.recipes || 'Recipes'}`);
      bits.push(`${Object.keys(ING).length} ${ui.ingredients || 'Ingredients'}`);
      bits.push(`${CATORDER.length} ${ui.categories || 'Categories'}`);
    }
  }

  if (!bits.length) {
    host.hidden = true;
    host.textContent = '';
    return;
  }
  host.hidden = false;
  host.textContent = bits.join('  \u00b7  ');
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
    return `<button class="gc-tool" data-game="${game.id}" data-tool="${tool.id}">
      <span class="gc-tool-icon" aria-hidden="true">${tool.icon}</span>
      <span>${esc(label)}</span>
    </button>`;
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
        <button class="home-cat-link" data-category="${cat.id}">${esc(pick(NAV.viewAll))} \u2192</button>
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

/* ---------- palworld ---------- */

function renderPalworld() {
  const title = $('#palworld-title');
  const note = $('#palworld-note');
  if (title) title.textContent = state.lang === 'es' ? 'Próximamente' : 'Coming soon';
  if (note) {
    note.textContent = state.lang === 'es'
      ? 'Estamos preparando los datos de recetas de Palworld. Pronto podrás elegir un objeto, indicar una cantidad y ver cada nivel de ingredientes y el total de materiales base.'
      : 'The Palworld recipe data is being prepared. Soon you will pick an item, enter a quantity, and see every ingredient level plus the total base materials.';
  }
}

/* ---------- main render ---------- */

function render() {
  hideCharHoverCard();
  hideGiftHoverCard();
  renderStaticUI();
  renderStats();

  // reset scroll positions when content changes
  const giftGroups = $('#gift-groups');
  const charRail = $('#char-rail');
  const foodlist = $('#foodlist');
  if (giftGroups) giftGroups.scrollTop = 0;
  if (charRail) charRail.scrollTop = 0;
  if (foodlist) foodlist.scrollTop = 0;

  const home = state.view === 'home';
  const category = state.view === 'category';
  const mistria = state.view === 'game' && state.game === 'mistria';
  const palworld = state.view === 'game' && state.game === 'palworld';

  const pageHome = $('#page-home');
  const pageCategory = $('#page-category');
  const pageRecipes = $('#page-recipes');
  const pageGifts = $('#page-gifts');
  const pagePalworld = $('#page-palworld-calculator');
  if (pageHome) pageHome.classList.toggle('hidden', !home);
  if (pageCategory) pageCategory.classList.toggle('hidden', !category);
  pageRecipes.classList.toggle('hidden', !(mistria && state.page === 'recipes'));
  pageGifts.classList.toggle('hidden', !(mistria && state.page === 'gifts'));
  if (pagePalworld) pagePalworld.classList.toggle('hidden', !(palworld && state.page === 'calculator'));
  document.body.classList.toggle('gifts-mode', mistria && state.page === 'gifts');

  if (home) { renderHome(); return; }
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
  writeHash();
  render();
}

function goCategory(id) {
  if (!getCategory(id)) return;
  state.view = 'category';
  state.category = id;
  closeMenus();
  writeHash();
  render();
}

function bind() {
  $('#search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
  $('#clear-search').addEventListener('click', () => { state.q = ''; $('#search').value = ''; render(); });
  $$('.tab').forEach((t) => t.addEventListener('click', () => { state.mode = t.dataset.mode; render(); }));

  // top bar: home, games mega menu, tool tabs
  $('#tb-home').addEventListener('click', () => go(null));

  $('#games-toggle').addEventListener('click', openGames);
  $('#tools-toggle').addEventListener('click', openTools);

  $('#games-search').addEventListener('input', (e) => {
    state.gameQuery = e.target.value;
    renderMega();
  });

  $('#mega').addEventListener('click', (e) => {
    const game = e.target.closest('.mega-game');
    if (game) { go(game.dataset.game); return; }
    const cat = e.target.closest('.mega-cat');
    if (cat) { goCategory(cat.dataset.category); return; }
    if (e.target.closest('#mega-all')) go(null);
  });

  $('#tool-menu').addEventListener('click', (e) => {
    const btn = e.target.closest('.tool-opt');
    if (!btn) return;
    state.page = btn.dataset.page;
    if (state.page === 'recipes') {
      state.q = ''; $('#search').value = '';
    }
    closeMenus();
    writeHash();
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

  // home + category cards
  document.addEventListener('click', (e) => {
    const tool = e.target.closest('.gc-tool');
    if (tool) { go(tool.dataset.game, tool.dataset.tool); return; }
    const cat = e.target.closest('.home-cat-link');
    if (cat) goCategory(cat.dataset.category);
  });

  // browser back/forward
  window.addEventListener('popstate', () => {
    closeMenus();
    readHash();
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

  // mobile modal close
  $('#gift-modal-close').addEventListener('click', closeModal);
  $('#gift-modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
}

(async () => {
  const [dataRes, trRes, giftsRes] = await Promise.all([
    fetch('data.json'),
    fetch('translations.json'),
    fetch('gifts-data.json')
  ]);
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

  // read URL hash for page routing
  readHash();

  buildIndex();
  // build recipe name lookup for gift detail panel
  RECIPES = {};
  for (const r of DATA) RECIPES[r.name.toLowerCase()] = r;
  ensureCharSelected();
  bind();
  render();
  writeHash();
})().catch((err) => {
  const fl = $('#foodlist');
  if (fl) fl.innerHTML = `<div class="empty">Could not load recipe data: ${esc(err.message)}</div>`;
});