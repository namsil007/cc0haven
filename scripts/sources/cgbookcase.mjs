import fs from 'node:fs/promises';

const API_URL = 'https://www.cgbookcase.com/api/textures';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function toSlug(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toPascal(title) {
  return String(title || '')
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

function buildThumbnailUrl(entry) {
  const pascal = toPascal(entry.title);
  if (!pascal) return '';
  if (String(entry.releasedate || '') >= '2024-01-01') {
    return `https://cgbookcase.b-cdn.net/textures/renders/2024_b/${pascal}_render_default.jpg?width=480`;
  }
  const files = entry.files || [];
  if (files.includes('Base_Color')) {
    return `https://cgbookcase.b-cdn.net/textures/thumbnails/${pascal}_1K/${pascal}_1K_BaseColor.png?quality=32&sharpen=true&width=360`;
  }
  if (files.includes('Base_Color_A')) {
    return `https://cgbookcase.b-cdn.net/textures/thumbnails/${pascal}_1K/${pascal}_1K_BaseColorA.png?quality=32&sharpen=true&width=360`;
  }
  if (files.includes('Var_A')) {
    return `https://cgbookcase.b-cdn.net/textures/thumbnails/${pascal}_1K/${pascal}_1K_VarA.png?quality=32&sharpen=true&width=360`;
  }
  return `https://cgbookcase.b-cdn.net/textures/thumbnails/${pascal}/${pascal}_1K.png?quality=32&sharpen=true&width=360`;
}

function formatResolution(resNum) {
  const n = Number(resNum);
  if (Number.isFinite(n) && n >= 1 && n <= 16) return `${n}K PBR`;
  return '4K PBR';
}

export async function fetchCGBookcaseItems(cfg, { headers, itemsCachePath }) {
  if (cfg?.enabled === false) return [];

  let cached = null;
  if (itemsCachePath) {
    try {
      cached = JSON.parse(await fs.readFile(itemsCachePath, 'utf8'));
    } catch {
      cached = null;
    }
  }

  let rawItems = null;
  try {
    console.log('[sync:cgbookcase] Fetching public PBR texture catalog ...');
    const res = await fetch(API_URL, {
      headers: { ...headers, 'User-Agent': BROWSER_UA }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    rawItems = await res.json();
    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      throw new Error('Unexpected empty payload from cgbookcase API');
    }
  } catch (err) {
    console.warn(`[sync:cgbookcase] Live fetch failed (${err.message}); using cached items.`);
    if (Array.isArray(cached?.items) && cached.items.length > 0) {
      return cached.items;
    }
    return [];
  }

  const maxItems = Number(cfg?.maxTextures || 0);
  const sliced = maxItems > 0 ? rawItems.slice(0, maxItems) : rawItems;

  const items = sliced.map((entry, idx) => {
    const title = String(entry.title || '').trim();
    const slug = toSlug(title) || `texture-${entry.id}`;
    const primaryCat = (entry.categories || [])[0] || 'Material';
    const maxRes = formatResolution(entry.resolution);
    const maps = (entry.files || []).map((m) => String(m).replace(/_/g, ' '));
    const mapSummary = maps.length > 0 ? maps.join(', ') : 'PBR / Alpha Map';
    const tags = [
      ...new Set([
        'pbr',
        'seamless',
        'texture',
        'surface',
        'cc0',
        ...(entry.categories || []).map((c) => String(c).toLowerCase()),
        ...(entry.tags || []).map((t) => String(t).toLowerCase()),
        ...(entry.colors || []).map((c) => String(c).toLowerCase())
      ])
    ].slice(0, 14);

    // Recent releases get a mild boost while remaining balanced against Poly Haven / ambientCG
    const yearScore = String(entry.releasedate || '').startsWith('2026')
      ? 9200
      : String(entry.releasedate || '').startsWith('2024')
        ? 8800
        : 8200;

    return {
      id: `cgb-${slug}`,
      source: 'cgbookcase',
      type: 'texture',
      nameEn: title,
      descEn: `Free CC0 PBR surface "${title}" from cgbookcase (${maxRes}). Includes ${mapSummary}. Zero-login direct download, commercial-safe with no attribution required.`,
      customDescZh: `來自 cgbookcase 的 100% CC0 公眾領域無縫 PBR 材質（最高 ${maxRes}），內含 ${mapSummary} 等貼圖通道，免登入直載可商用。`,
      license: 'CC0 1.0',
      strictCC0: true,
      licenseTier: 'cc0',
      noLogin: true,
      licenseNoteZh: '100% CC0 公眾領域：免註冊登入、免署名，可自由商用與修改。',
      licenseNoteEn: '100% CC0 Public Domain — zero login, free for commercial use with no attribution.',
      formats: ['PNG', 'JPG', 'PBR'],
      engines: ['Blender', 'Unity', 'Godot', 'Unreal'],
      polyTier: 'low',
      polycount: null,
      maxRes,
      categories: [primaryCat, 'texture'],
      categoryEn: `cgbookcase / ${primaryCat}`,
      tagsEn: tags,
      extraTagsZh: ['PBR 材質', '無縫貼圖', '免登入'],
      url: `https://www.cgbookcase.com/textures/${slug}`,
      thumbnailUrl: buildThumbnailUrl(entry),
      publishedAt: String(entry.releasedate || '2024-01-01').slice(0, 10),
      popularity: Math.max(4000, yearScore - idx * 3)
    };
  });

  if (itemsCachePath && items.length > 0) {
    await fs.writeFile(
      itemsCachePath,
      JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, items }, null, 2) + '\n',
      'utf8'
    );
  }

  console.log(`[sync:cgbookcase] Received ${items.length} original CC0 PBR textures`);
  return items;
}
