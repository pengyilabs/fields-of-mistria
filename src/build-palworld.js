// Build palworld-data.json from Palworld's crafting data tables.
//
// The Palworld wiki (palworld.wiki.gg) sits behind a bot challenge that blocks
// server-side scraping, so the data comes from dumps of the game's own tables:
//   - recipes and item names: PalSphere's `palsphere-data` (game 1.0.5)
//   - build costs for structures: paldex's `palworld-assets` data tables
// PalSphere's licence allows non-commercial use with attribution, which the
// site footer provides.
//
//   node src/build-palworld.js
//
// Output shape (kept small because the browser loads it):
//   items   { codename: [displayName, category, tier?] }
//   recipes { productId: [productCount, [[materialId, count], ...]] }

const fs = require('fs');
const path = require('path');

const RAW = 'https://raw.githubusercontent.com/palsphere/palsphere-data/main/data';
const PALDEX = 'https://raw.githubusercontent.com/blaynem/paldex/main/data-provider/palworld-assets';
const OUT = path.join(__dirname, '..', 'palworld-data.json');

async function getJSON(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'pengyilabs-build' } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

function humanize(id) {
  return String(id)
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

function rowsOf(doc) {
  const table = Array.isArray(doc) ? doc[0] : doc;
  return (table && table.Rows) || {};
}

async function main() {
  const [itemsDoc, recipesDoc, buildDoc, namesDoc] = await Promise.all([
    getJSON(`${RAW}/items.json`),
    getJSON(`${RAW}/recipes.json`),
    getJSON(`${PALDEX}/DataTable/MapObject/Building/DT_BuildObjectDataTable.json`),
    getJSON(`${PALDEX}/L10N/en/Pal/DataTable/Text/DT_MapObjectNameText.json`),
  ]);

  const groups = new Map(itemsDoc.groups.map((g) => [g.id, g]));
  const variantToGroup = new Map();
  for (const group of itemsDoc.groups) {
    for (const variant of group.variants || []) {
      variantToGroup.set(variant.codename, { group, variant });
    }
  }

  // Resolve a codename (base id or tier variant) to { name, category, tier }.
  const meta = new Map();
  function resolve(id) {
    if (meta.has(id)) return meta.get(id);
    const group = groups.get(id);
    if (group) {
      const entry = { name: group.displayName, category: group.category, tier: 1 };
      meta.set(id, entry);
      return entry;
    }
    const hit = variantToGroup.get(id);
    if (hit) {
      const entry = {
        name: hit.group.displayName,
        category: hit.group.category,
        tier: hit.variant.tier || 1,
      };
      meta.set(id, entry);
      return entry;
    }
    return null;
  }

  const items = {};
  const recipes = {};
  const skipped = { blueprint: 0, unresolved: 0, currency: 0 };

  // Some tables use lower-case raw ids for the same materials.
  const ALIASES = { stone: 'Stone', cement: 'Cement' };
  const canonId = (id) => ALIASES[id] || id;

  for (const recipe of recipesDoc.recipes) {
    const id = recipe.productId;
    const info = resolve(id);
    if (!info) { skipped.unresolved += 1; continue; }
    if (info.category === 'blueprint' || String(id).startsWith('Blueprint_')) { skipped.blueprint += 1; continue; }
    if (info.category === 'key' && !recipe.materials.length) { skipped.unresolved += 1; continue; }
    if (id === 'Money') { skipped.currency += 1; continue; }

    const materials = [];
    for (const mat of recipe.materials) {
      const matId = canonId(mat.codename);
      const matInfo = resolve(matId);
      if (!matInfo) {
        // Blueprint items used as ingredients belong to recipes we drop anyway.
        if (String(matId).startsWith('Blueprint_')) continue;
        items[matId] = items[matId] || [mat.displayName || humanize(matId), 'material', 1];
        materials.push([matId, mat.count]);
        continue;
      }
      if (matInfo.category === 'blueprint') continue;
      items[matId] = items[matId] || [matInfo.name, matInfo.category, matInfo.tier];
      materials.push([matId, mat.count]);
    }

    if (!materials.length) { skipped.unresolved += 1; continue; }

    items[id] = [info.name, info.category, info.tier];
    recipes[id] = [recipe.productCount || 1, materials];
  }

  /* Structures are not in the item recipe table: their cost lives in the
     build-object table, with the display name in a separate text table. */
  const objectNames = rowsOf(namesDoc);
  const buildRows = rowsOf(buildDoc);
  const structureIds = [];
  const structureSigs = new Set();

  for (const [objectId, row] of Object.entries(buildRows)) {
    if (objectId.startsWith('Dev_')) continue;
    const label = objectNames['MAPOBJECT_NAME_' + objectId];
    const name = label && label.TextData && label.TextData.LocalizedString;
    if (!name) { skipped.unresolved += 1; continue; }

    const materials = [];
    for (let i = 1; i <= 6; i += 1) {
      const rawId = row['Material' + i + '_Id'];
      const count = Number(row['Material' + i + '_Count']) || 0;
      if (!rawId || rawId === 'None' || count <= 0) continue;
      const matId = canonId(rawId);
      if (!items[matId]) items[matId] = [humanize(matId), 'material', 1];
      materials.push([matId, count]);
    }
    if (!materials.length) continue;

    // Several build rows can share a name and cost (upgrades of the same piece).
    const sig = name + '|' + materials.map(([m, q]) => `${m}:${q}`).join(',');
    if (structureSigs.has(sig)) continue;
    structureSigs.add(sig);

    items[objectId] = [name, 'structure', 1];
    recipes[objectId] = [1, materials];
    structureIds.push(objectId);
  }

  // Same-name structures are grades of the same piece; number them so the list
  // does not show five identical labels.
  const byName = new Map();
  structureIds.forEach((id) => {
    const name = items[id][0];
    if (!byName.has(name)) byName.set(name, []);
    byName.get(name).push(id);
  });
  byName.forEach((ids) => {
    if (ids.length < 2) return;
    ids.sort((a, b) => recipes[a][1].reduce((s, [, q]) => s + q, 0) - recipes[b][1].reduce((s, [, q]) => s + q, 0));
    ids.forEach((id, i) => { items[id][2] = i + 1; });
  });

  const categoryOrder = [
    'material', 'ingredient', 'food', 'consumable', 'weapon', 'armor', 'accessory',
    'sphere', 'sphere_module', 'ammo', 'pal_gear', 'glider', 'enhancement', 'skill_fruit',
    'structure', 'key', 'pal_egg',
  ];
  const present = new Set(Object.values(items).map((x) => x[1]));
  const categories = categoryOrder.filter((c) => present.has(c))
    .concat([...present].filter((c) => !categoryOrder.includes(c)).sort());

  const data = {
    game: 'Palworld',
    gameVersion: recipesDoc.gameVersion || itemsDoc.gameVersion || 'unknown',
    source: {
      name: 'PalSphere',
      url: 'https://palsphere.app',
      license: 'Non-commercial use with attribution',
      note: 'Recipes extracted from the Palworld client data tables.',
    },
    categories,
    items,
    recipes,
  };

  fs.writeFileSync(OUT, JSON.stringify(data));

  const names = new Set(Object.values(items).map((x) => x[0].toLowerCase()));
  console.log(
    `palworld-data.json: ${Object.keys(recipes).length} recipes ` +
    `(${structureIds.length} structures) · ` +
    `${Object.keys(items).length} items (${names.size} names) · ` +
    `categories: ${categories.join(', ')} · skipped ${skipped.blueprint} blueprints, ` +
    `${skipped.unresolved} unresolved, ${skipped.currency} currency`
  );
  console.log(`size: ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
