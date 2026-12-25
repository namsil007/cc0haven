import fs from 'node:fs/promises';

const API_URL = 'https://cc03d.com/wp-json/wc/store/v1/products?per_page=100';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function decodeHtml(str) {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function toSlug(permalink, id) {
  const m = String(permalink || '').match(/\/([^/]+)\/?$/);
  return m ? m[1].toLowerCase().replace(/[^a-z0-9-]+/g, '-') : `item-${id}`;
}

export async function fetchCC03DItems(cfg, { headers, itemsCachePath }) {
  if (cfg?.enabled === false) return [];

  let cached = null;
  if (itemsCachePath) {
    try {
      cached = JSON.parse(await fs.readFile(itemsCachePath, 'utf8'));
    } catch {
      cached = null;
    }
  }

  let products = null;
  try {
    console.log('[sync:cc03d] Fetching free CC0 3D models from WooCommerce Store API ...');
    const res = await fetch(API_URL, {
      headers: { ...headers, 'User-Agent': BROWSER_UA }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    products = await res.json();
    if (!Array.isArray(products)) throw new Error('Unexpected cc03d API payload');
  } catch (err) {
    console.warn(`[sync:cc03d] Live fetch failed (${err.message}); using cached items.`);
    if (Array.isArray(cached?.items) && cached.items.length > 0) {
      return cached.items;
    }
    return [];
  }

  // Strictly include ONLY 100% free ($0) products
  const freeProducts = products.filter((p) => {
    const rawPrice = Number(p?.prices?.price ?? p?.prices?.regular_price ?? 1);
    return Number.isFinite(rawPrice) && rawPrice === 0;
  });

  const items = freeProducts.map((p, idx) => {
    const nameEn = decodeHtml(p.name || 'CC0 3D Model');
    const shortDesc = decodeHtml(p.short_description || p.description || '');
    const slug = toSlug(p.permalink, p.id);
    const cats = (p.categories || []).map((c) => decodeHtml(c.name)).filter(Boolean);
    const primaryCat = cats[0] || 'Industrial';
    const rawTags = (p.tags || []).map((t) => decodeHtml(t.name).toLowerCase()).filter(Boolean);

    const polyAttr = (p.attributes || [])
      .find((a) => String(a.name || '').toLowerCase().includes('polycount'))
      ?.terms?.[0]?.name || '';
    const polyTier = String(polyAttr).toLowerCase().includes('low')
      ? 'low'
      : String(polyAttr).toLowerCase().includes('high')
        ? 'high'
        : 'mid';

    const thumb = p.images?.[0]?.src || '';

    return {
      id: `cc03d-${slug}`,
      source: 'CC0 3D',
      type: 'model',
      nameEn,
      descEn: shortDesc || `Free CC0 game-ready 3D model "${nameEn}" from CC0 3D with UV unwrap and PBR textures. Zero-login direct download.`,
      customDescZh: `來自 CC0 3D 的 100% CC0 免費商用 3D 模型，已完成 UV 展開與 PBR 貼圖，免登入一鍵直接下載，適用於 Blender、Unity、Godot 與 Unreal。`,
      license: 'CC0 1.0',
      strictCC0: true,
      licenseTier: 'cc0',
      noLogin: true,
      licenseNoteZh: '100% CC0 公眾領域：免註冊登入、免署名，可自由商用與修改。',
      licenseNoteEn: '100% CC0 Public Domain — zero login direct download, commercial-safe with no attribution.',
      formats: ['FBX', 'OBJ', 'BLEND', 'PBR'],
      engines: ['Blender', 'Unity', 'Godot', 'Unreal'],
      polyTier,
      polycount: null,
      maxRes: 'PBR',
      categories: cats.length ? cats : ['Industrial'],
      categoryEn: `CC0 3D / ${primaryCat}`,
      tagsEn: [...new Set(['cc0', 'pbr', 'game-ready', ...cats.map((c) => c.toLowerCase()), ...rawTags])].slice(0, 12),
      extraTagsZh: ['3D 模型', '工業道具', '免登入'],
      url: p.permalink,
      thumbnailUrl: thumb,
      publishedAt: '2022-10-01',
      popularity: Math.max(5500, 9600 - idx * 80)
    };
  });

  if (itemsCachePath && items.length > 0) {
    await fs.writeFile(
      itemsCachePath,
      JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, items }, null, 2) + '\n',
      'utf8'
    );
  }

  console.log(`[sync:cc03d] Received ${items.length} free CC0 3D models`);
  return items;
}
