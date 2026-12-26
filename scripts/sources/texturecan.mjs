import fs from 'node:fs/promises';

const BASE_URL = 'https://www.texturecan.com';
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function decodeHtml(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCategoryPrefix(rawCode) {
  const token = String(rawCode || '')
    .replace(/[\s_-]+\d+.*$/, '')
    .trim()
    .toLowerCase();
  const map = {
    bricks: 'Brick',
    brick: 'Brick',
    concrete: 'Concrete',
    fabrics: 'Fabric',
    fabric: 'Fabric',
    food: 'Food',
    ground: 'Ground',
    marble: 'Marble',
    metal: 'Metal',
    paper: 'Paper',
    plants: 'Plants',
    plastic: 'Plastic',
    rock: 'Stone',
    stone: 'Stone',
    tiles: 'Tile',
    tile: 'Tile',
    wood: 'Wood',
    asphalt: 'Asphalt',
    rooftop: 'Roofing',
    decals: 'Decal',
    decal: 'Decal',
    others: 'Material',
    finance: 'Props',
    entertainment: 'Props',
    container: 'Containers',
    kitchen: 'Food & Kitchen'
  };
  return map[token] || (token ? token[0].toUpperCase() + token.slice(1) : 'Material');
}

function parseListingPage(html, isModel = false) {
  const results = [];
  const pathPattern = isModel ? '\\/models\\/details\\/(\\d+)\\/' : '\\/details\\/(\\d+)\\/';
  const blockRe = new RegExp(
    `<div class="texture-header">\\s*<a href="${pathPattern}">([\\s\\S]*?)<\\/a>\\s*<\\/div>[\\s\\S]*?<div class="texture-img">\\s*<a href="${pathPattern}">\\s*<img[^>]+src="([^"]+)"`,
    'gi'
  );
  let m;
  while ((m = blockRe.exec(html)) !== null) {
    const idNum = m[1];
    const idCheck = m[3];
    if (idNum !== idCheck) continue;
    const rawTitleHtml = m[2];
    const imgPath = m[4];
    const parts = rawTitleHtml.split(/<br\s*\/?>/i).map((p) => decodeHtml(p.replace(/<[^>]+>/g, '')));
    const title = parts[0] || `TextureCan Asset ${idNum}`;
    const codeRaw = (parts[1] || '').replace(/^\(|\)$/g, '').trim();
    const imgUrl = imgPath.startsWith('http') ? imgPath : `${BASE_URL}${imgPath.startsWith('/') ? '' : '/'}${imgPath}`;
    results.push({ idNum, title, codeRaw, imgUrl });
  }
  return results;
}

async function fetchHtml(url, headers) {
  const res = await fetch(url, {
    headers: { ...headers, 'User-Agent': BROWSER_UA },
    redirect: 'follow'
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

export async function fetchTextureCanItems(cfg, { headers, itemsCachePath }) {
  if (cfg?.enabled === false) return [];

  let cached = null;
  if (itemsCachePath) {
    try {
      cached = JSON.parse(await fs.readFile(itemsCachePath, 'utf8'));
    } catch {
      cached = null;
    }
  }

  const wantTextures = cfg?.textures !== false;
  const wantModels = cfg?.models !== false;
  const maxPages = Number(cfg?.maxPages || 45);
  const items = [];
  const seenIds = new Set();

  try {
    if (wantTextures) {
      console.log('[sync:texturecan] Fetching original CC0 PBR texture pages ...');
      let consecutiveEmpty = 0;
      const batchSize = 4;
      for (let start = 1; start <= maxPages && consecutiveEmpty < 2; start += batchSize) {
        const pageNums = [];
        for (let p = start; p < start + batchSize && p <= maxPages; p++) pageNums.push(p);
        const pages = await Promise.all(
          pageNums.map(async (p) => {
            try {
              const html = await fetchHtml(`${BASE_URL}/category/New/${p}/`, headers);
              return parseListingPage(html, false);
            } catch {
              return [];
            }
          })
        );
        for (const entries of pages) {
          if (entries.length === 0) {
            consecutiveEmpty++;
            continue;
          }
          consecutiveEmpty = 0;
          for (const e of entries) {
            const id = `tc-tex-${e.idNum}`;
            if (seenIds.has(id)) continue;
            seenIds.add(id);
            const cat = normalizeCategoryPrefix(e.codeRaw);
            const titleWords = e.title
              .toLowerCase()
              .replace(/[^a-z0-9\s]+/g, ' ')
              .split(/\s+/)
              .filter((w) => w.length >= 3 && !['the', 'and', 'with', 'for', 'made', 'from', 'texture'].includes(w));
            const tags = [...new Set(['pbr', 'seamless', 'texture', 'surface', 'sbsar', 'cc0', cat.toLowerCase(), ...titleWords])].slice(0, 14);
            const numericId = Number(e.idNum) || 0;
            items.push({
              id,
              source: 'TextureCan',
              type: 'texture',
              nameEn: e.title,
              descEn: `Free CC0 PBR surface "${e.title}"${e.codeRaw ? ` (${e.codeRaw})` : ''} from TextureCan. Seamless 1K/2K/4K maps plus procedural SBSAR file — zero-login direct ZIP download, commercial-safe.`,
              customDescZh: `來自 TextureCan 的 100% CC0 公眾領域無縫 PBR 材質（提供 1K／2K／4K 貼圖與可調參數 SBSAR 檔），免登入一鍵下載可商用。`,
              license: 'CC0 1.0',
              strictCC0: true,
              licenseTier: 'cc0',
              noLogin: true,
              licenseNoteZh: '100% CC0 公眾領域：免註冊登入、免署名，可自由商用與修改。',
              licenseNoteEn: '100% CC0 Public Domain — zero login, free for commercial use with no attribution.',
              formats: ['PNG', 'JPG', 'SBSAR', 'PBR'],
              engines: ['Blender', 'Unity', 'Godot', 'Unreal'],
              polyTier: 'low',
              polycount: null,
              maxRes: '4K PBR + SBSAR',
              categories: [cat, 'texture'],
              categoryEn: `TextureCan / ${cat}`,
              tagsEn: tags,
              extraTagsZh: ['PBR 材質', 'SBSAR', '無縫貼圖', '免登入'],
              url: `${BASE_URL}/details/${e.idNum}/`,
              thumbnailUrl: e.imgUrl,
              publishedAt: '2025-01-01',
              popularity: Math.max(4200, 7400 + Math.min(1200, numericId * 2))
            });
          }
        }
      }
    }

    if (wantModels) {
      console.log('[sync:texturecan] Fetching original CC0 3D models ...');
      for (let p = 1; p <= 5; p++) {
        const url = p === 1 ? `${BASE_URL}/models/` : `${BASE_URL}/models/category/New/${p}/`;
        let entries = [];
        try {
          const html = await fetchHtml(url, headers);
          entries = parseListingPage(html, true);
        } catch {
          entries = [];
        }
        if (entries.length === 0) break;
        for (const e of entries) {
          const id = `tc-mod-${e.idNum}`;
          if (seenIds.has(id)) continue;
          seenIds.add(id);
          const cat = normalizeCategoryPrefix(e.codeRaw);
          const titleWords = e.title
            .toLowerCase()
            .replace(/[^a-z0-9\s]+/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 3 && !['the', 'and', 'with', 'for', 'model'].includes(w));
          const tags = [...new Set(['3d model', 'pbr', 'cc0', 'blender', 'fbx', 'gltf', cat.toLowerCase(), ...titleWords])].slice(0, 14);
          items.push({
            id,
            source: 'TextureCan',
            type: 'model',
            nameEn: e.title.replace(/\s*3D Model$/i, '').trim() || e.title,
            descEn: `Free CC0 3D model "${e.title}" from TextureCan. Includes Blender (.blend), FBX, glTF files and 4K PBR texture maps — zero-login direct download, commercial-safe.`,
            customDescZh: `來自 TextureCan 的 100% CC0 公眾領域 3D 模型，內含 Blender（.blend）、FBX、glTF 與 4K PBR 貼圖，免登入直載可商用。`,
            license: 'CC0 1.0',
            strictCC0: true,
            licenseTier: 'cc0',
            noLogin: true,
            licenseNoteZh: '100% CC0 公眾領域：免註冊登入、免署名，可自由商用與修改。',
            licenseNoteEn: '100% CC0 Public Domain — zero login, free for commercial use with no attribution.',
            formats: ['BLEND', 'FBX', 'GLTF', '4K PBR'],
            engines: ['Blender', 'Unity', 'Godot', 'Unreal'],
            polyTier: 'low',
            polycount: null,
            maxRes: '4K PBR',
            categories: [cat, 'model'],
            categoryEn: `TextureCan / ${cat}`,
            tagsEn: tags,
            extraTagsZh: ['3D 模型', 'PBR', '免登入'],
            url: `${BASE_URL}/models/details/${e.idNum}/`,
            thumbnailUrl: e.imgUrl,
            publishedAt: '2025-01-01',
            popularity: 8500
          });
        }
      }
    }

    if (items.length === 0) {
      throw new Error('Parsed 0 items from TextureCan');
    }
  } catch (err) {
    console.warn(`[sync:texturecan] Live fetch failed (${err.message}); using cached items.`);
    if (Array.isArray(cached?.items) && cached.items.length > 0) {
      return cached.items;
    }
    return [];
  }

  if (itemsCachePath && items.length > 0) {
    await fs.writeFile(
      itemsCachePath,
      JSON.stringify({ generatedAt: new Date().toISOString(), count: items.length, items }, null, 2) + '\n',
      'utf8'
    );
  }

  console.log(`[sync:texturecan] Received ${items.length} original CC0 assets (textures + models)`);
  return items;
}
