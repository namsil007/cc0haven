import fs from 'node:fs/promises';

const STORE_API = 'https://www.blenderboom.com/wp-json/wc/store/v1/products';
const FREE_CAT_ID = 154;

function decodeEntities(str) {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

function stripHtml(html) {
  return decodeEntities(String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function slugify(id) {
  return String(id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function detectResolution(text) {
  const m = String(text || '').match(/\b(8k|4k|2k)\b/i);
  return m ? m[1].toUpperCase() : '4K / PBR';
}

function detectFormats(text) {
  const found = [];
  const t = String(text || '').toUpperCase();
  if (t.includes('BLEND')) found.push('BLEND');
  if (t.includes('FBX')) found.push('FBX');
  if (t.includes('OBJ')) found.push('OBJ');
  if (t.includes('GLB') || t.includes('GLTF')) found.push('GLTF');
  return found.length > 0 ? found : ['BLEND', 'FBX', 'OBJ'];
}

function mapCategoryHints(catNames, titleEn) {
  const lowerCats = catNames.map((c) => c.toLowerCase());
  const lowerTitle = String(titleEn || '').toLowerCase();
  const categories = [];
  const extraTagsZh = ['Blender', '四邊面', '寫實', '商用OK', 'Custom CC0'];

  if (lowerCats.includes('furniture') || lowerCats.includes('interior') || lowerCats.includes('full scenes')) {
    categories.push('furniture', 'interior');
    extraTagsZh.push('家具', '室內');
  }
  if (lowerCats.includes('forest') || lowerCats.includes('plants') || lowerCats.includes('wood') || lowerCats.includes('mushrooms')) {
    categories.push('nature', 'plants');
    extraTagsZh.push('自然', '植物');
  }
  if (lowerTitle.includes('stone') || lowerTitle.includes('rock')) {
    categories.push('rocks');
    extraTagsZh.push('岩石', '石頭');
  }
  if (lowerCats.includes('food')) {
    categories.push('food', 'props');
    extraTagsZh.push('食物', '道具');
  }
  if (lowerCats.includes('accessories') || lowerCats.includes('scan 3d') || categories.length === 0) {
    categories.push('props');
    extraTagsZh.push('道具', '裝飾');
  }

  return {
    categories: [...new Set(categories)],
    extraTagsZh: [...new Set(extraTagsZh)]
  };
}

export async function fetchBlenderBoomItems(cfg, { headers, itemsCachePath }) {
  if (cfg && cfg.enabled === false) return [];
  const maxItems = cfg?.maxItems || 200;

  try {
    console.log('[sync:blenderboom] Fetching free 3D models from WooCommerce Store API ...');
    const allProducts = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages && allProducts.length < maxItems) {
      const url = `${STORE_API}?category=${FREE_CAT_ID}&per_page=100&page=${page}`;
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      totalPages = Number(res.headers.get('x-wp-totalpages') || '1');
      const batch = await res.json();
      if (!Array.isArray(batch) || batch.length === 0) break;
      allProducts.push(...batch);
      page++;
    }

    // Strict free guard: must have price === 0 and belong to the Free category
    const freeProducts = allProducts
      .filter((p) => {
        const priceNum = Number(p?.prices?.price || 0);
        const hasFreeCat = (p?.categories || []).some((c) => c.id === FREE_CAT_ID || c.slug === 'free');
        return priceNum === 0 && hasFreeCat && Boolean(p.permalink && p.name);
      })
      .slice(0, maxItems);

    const total = freeProducts.length;
    const items = freeProducts.map((p, idx) => {
      const titleEn = decodeEntities(p.name);
      const shortPlain = stripHtml(p.short_description || p.description || '');
      const fullPlain = stripHtml(`${p.short_description || ''} ${p.description || ''}`);
      const descEn = shortPlain
        ? shortPlain.slice(0, 220) + (shortPlain.length > 220 ? '…' : '')
        : `Free quad-topology Blender 3D model: ${titleEn}. Direct download with zero login under Custom CC0.`;

      const maxRes = detectResolution(fullPlain);
      const formats = detectFormats(fullPlain);
      const rawCats = (p.categories || [])
        .map((c) => decodeEntities(c.name))
        .filter((name) => name !== '3D Models' && name !== 'Free');
      const rawTags = (p.tags || []).map((t) => decodeEntities(t.name).toLowerCase());
      const { categories, extraTagsZh } = mapCategoryHints(rawCats, titleEn);

      const thumbUrl = p.images?.[0]?.thumbnail || p.images?.[0]?.src || '';
      const slug = slugify(p.slug || titleEn || p.id);
      const popularity = Math.round(28000 - (idx / Math.max(total, 1)) * 12000);
      const isScan = rawCats.some((c) => /scan/i.test(c)) || rawTags.some((t) => /scan/i.test(t));

      const catLabelEn = rawCats.length ? `Blender / ${rawCats[0]}` : 'Blender / Photoreal Models';
      const tagsEn = [
        'blender',
        'quad',
        'photoreal',
        'custom-cc0',
        'commercial-ok',
        ...categories,
        ...rawCats.map((c) => c.toLowerCase()),
        ...rawTags
      ];

      return {
        id: `bb-${slug}`,
        source: 'BlenderBoom',
        type: 'model',
        nameEn: titleEn,
        descEn,
        license: 'Custom CC0',
        strictCC0: false,
        licenseTier: 'custom-cc0',
        noLogin: true,
        licenseNoteZh: 'Custom CC0（免登入直載）：可免費商用、免署名、可修改用於遊戲與算圖作品；禁止將原始模型檔重新上傳或轉售至其他素材平台。',
        licenseNoteEn: 'Custom CC0 (Zero Login): Free commercial use & modification without attribution; re-uploading or reselling raw files on other stock sites is prohibited.',
        formats,
        engines: ['Blender', 'Unreal', 'Unity'],
        polyTier: isScan ? 'high' : 'mid',
        polycount: null,
        maxRes,
        categoryEn: catLabelEn,
        categories,
        tagsEn: [...new Set(tagsEn)].slice(0, 12),
        extraTagsZh,
        customDescZh: `BlenderBoom 免費高畫質${isScan ? ' 3D 掃描' : '四邊面'}寫實模型（${maxRes}，${formats.join(' / ')}），免登入直達原站下載；依 Custom CC0 條款可免署名商用，但不得轉傳原始檔至其他素材站。`,
        url: p.permalink,
        thumbnailUrl: thumbUrl,
        fallbackImage: 'col_blender.jpg',
        publishedAt: '2020-05-01',
        popularity
      };
    });

    console.log(`[sync:blenderboom] Received ${items.length} free BlenderBoom models (${items.filter((x) => x.thumbnailUrl).length} with thumbnails)`);
    if (itemsCachePath) {
      await fs.writeFile(itemsCachePath, JSON.stringify(items, null, 2) + '\n', 'utf8');
    }
    return items;
  } catch (err) {
    console.warn(`[sync:blenderboom] Live fetch failed (${err.message}); falling back to cached items if available.`);
    if (itemsCachePath) {
      const cached = await readJsonSafe(itemsCachePath, []);
      if (cached.length > 0) {
        console.log(`[sync:blenderboom] Loaded ${cached.length} cached BlenderBoom items.`);
        return cached;
      }
    }
    return [];
  }
}
