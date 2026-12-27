// Download item / structure icons for the Palworld calculator.
//
// The wiki (palworld.wiki.gg) blocks server-side requests, so icons come from
// the public paldb CDN, which mirrors the game's own icon textures. The mapping
// item -> texture is resolved in this order:
//   1. the game's icon tables (DT_ItemIconDataTable / DT_BuildObjectIconDataTable)
//   2. the paldb listings, matched by display name
//   3. a unique icon filename that ends with the item id
// Anything left over keeps the emoji fallback in the UI.
//
//   node src/download-palworld-images.js
//
// Writes images/palworld/<itemId>.webp and palworld-icons.json.

const fs = require('fs');
const path = require('path');

const PALDEX = 'https://raw.githubusercontent.com/blaynem/paldex/main/data-provider/palworld-assets/DataTable';
const PALDB = 'https://cdn.paldb.cc/image';
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'palworld-data.json');
const OUT_DIR = path.join(ROOT, 'images', 'palworld');
const OUT_MAP = path.join(ROOT, 'palworld-icons.json');

const UA = 'Mozilla/5.0 (compatible; pengyilabs-build)';

async function get(url, asJson) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return asJson ? res.json() : res.text();
}

function rowsOf(doc) {
  const table = Array.isArray(doc) ? doc[0] : doc;
  return (table && table.Rows) || {};
}

function assetPath(row, key) {
  const value = (row && row[key]) || {};
  const name = value.AssetPathName || '';
  if (!name || name === 'None') return null;
  // "/Game/Others/InventoryItemIcon/Texture/T_itemicon_X.T_itemicon_X"
  //   -> "Others/InventoryItemIcon/Texture/T_itemicon_X" (the CDN root is /Game)
  return name.split('.')[0].replace(/^\/?Game\//, '');
}

function normalize(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function baseId(id) {
  return String(id).replace(/([_-]\d+)+$/, '');
}

async function main() {
  const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  const ids = Object.keys(data.items);

  const [itemIcons, buildIcons, itemsPage, structuresPage] = await Promise.all([
    get(`${PALDEX}/Item/DT_ItemIconDataTable.json`, true),
    get(`${PALDEX}/MapObject/Building/DT_BuildObjectIconDataTable.json`, true),
    get('https://paldb.cc/en/Items', false),
    get('https://paldb.cc/en/Structures', false),
  ]);

  const byId = new Map();
  for (const [id, row] of Object.entries(rowsOf(itemIcons))) {
    const p = assetPath(row, 'Icon');
    if (p) byId.set(id, p);
  }
  for (const [id, row] of Object.entries(rowsOf(buildIcons))) {
    const p = assetPath(row, 'SoftIcon');
    if (p) byId.set(id, p);
  }

  // paldb rows: href="Slug"><img src=".../NAME.webp" ...>...<a class="itemname"...>Display name</a>
  function parseListing(html) {
    const out = [];
    const re = /href="([^"]+)"><img[^>]*src="https:\/\/cdn\.paldb\.cc\/image\/([^"]+)\.webp"[^>]*>(?:<\/a><\/div><div class="flex-grow-1 mx-2"><a[^>]*>)([^<]+)<\/a>/g;
    let m;
    while ((m = re.exec(html))) {
      out.push({ slug: m[1], icon: m[2], name: m[3].replace(/&amp;/g, '&').trim() });
    }
    return out;
  }

  const rows = [...parseListing(itemsPage), ...parseListing(structuresPage)];
  const byName = new Map();
  const iconNames = [];
  for (const row of rows) {
    const key = normalize(row.name);
    if (!byName.has(key)) byName.set(key, row.icon);
    iconNames.push(row.icon.split('/').pop());
  }

  function uniqueSuffix(id) {
    const wanted = ['_' + id, '_' + baseId(id)];
    for (const suffix of wanted) {
      const hits = iconNames.filter((n) => n.endsWith(suffix));
      if (hits.length === 1) return hits[0];
    }
    return null;
  }

  const resolved = new Map();
  for (const id of ids) {
    const fromTable = byId.get(id) || byId.get(baseId(id));
    if (fromTable) { resolved.set(id, fromTable); continue; }
    const name = data.items[id][0];
    const byDisplay = byName.get(normalize(name));
    if (byDisplay) { resolved.set(id, byDisplay); continue; }
    const suffix = uniqueSuffix(id);
    if (suffix) {
      const row = rows.find((r) => r.icon.endsWith('/' + suffix));
      if (row) resolved.set(id, row.icon);
    }
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const icons = {};
  const fresh = [];
  const queue = [...resolved.entries()];
  const workers = Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const [id, iconPath] = queue.shift();
      const file = path.join(OUT_DIR, `${id}.webp`);
      const url = `${PALDB}/${iconPath}.webp`;
      try {
        if (!fs.existsSync(file)) {
          const res = await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://paldb.cc/' } });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length < 100) throw new Error('empty body');
          fs.writeFileSync(file, buf);
          fresh.push(id);
        }
        icons[id] = `/images/palworld/${id}.webp`;
      } catch (err) {
        console.warn(`skip ${id}: ${err.message}`);
      }
    }
  });
  await Promise.all(workers);

  const ordered = {};
  Object.keys(icons).sort().forEach((id) => { ordered[id] = icons[id]; });

  // The textures are 256px; 96px is still crisp at the sizes used in the UI and
  // cuts the payload by ~4/5. Only freshly downloaded files are converted, so
  // re-running the script leaves the committed artwork byte-identical.
  // Skipped when ImageMagick is unavailable.
  let shrunk = 0;
  try {
    const { execFileSync } = require('child_process');
    execFileSync('convert', ['-version'], { stdio: 'ignore' });
    for (const id of fresh) {
      const file = path.join(OUT_DIR, `${id}.webp`);
      const before = fs.statSync(file).size;
      execFileSync('convert', [file, '-resize', '96x96', '+profile', '*', file], { stdio: 'ignore' });
      if (fs.statSync(file).size < before) shrunk += 1;
    }
  } catch (err) {
    console.log('ImageMagick not found — keeping the 256px originals');
  }

  fs.writeFileSync(OUT_MAP, JSON.stringify(ordered, null, 0));

  // Drop artwork for ids that left the dataset (merged grades, renames) so the
  // folder only ships what the calculator can show.
  let pruned = 0;
  for (const file of fs.readdirSync(OUT_DIR)) {
    if (!file.endsWith('.webp')) continue;
    if (ordered[file.slice(0, -5)]) continue;
    fs.unlinkSync(path.join(OUT_DIR, file));
    pruned += 1;
  }

  const missing = ids.filter((id) => !icons[id]);
  const bytes = Object.values(ordered).reduce((sum, rel) => sum + fs.statSync(path.join(ROOT, rel)).size, 0);
  console.log(
    `palworld-icons.json: ${Object.keys(ordered).length}/${ids.length} items with icons · ` +
    `${(bytes / 1048576).toFixed(1)} MB · ${missing.length} keep the emoji fallback · ` +
    `${pruned} stale files removed`
  );
  if (missing.length) console.log('without icon:', missing.slice(0, 20).join(', '));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
