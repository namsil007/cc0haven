import fs from 'node:fs/promises';

const API_BASE = 'https://ambientcg.com/api/v2';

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

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

function pickThumb(asset) {
  const imgs = asset?.previewImage || {};
  return (
    imgs['512-JPG-242424'] ||
    imgs['256-JPG-242424'] ||
    imgs['512-WEBP'] ||
    imgs['256-WEBP'] ||
    imgs['512-PNG'] ||
    ''
  );
}

export async function fetchAmbientCGItems(cfg, { headers, itemsCachePath }) {
  if (cfg && cfg.enabled === false) return [];
  const wantModels = cfg?.models !== false;
  const wantTextures = cfg?.textures !== false;
  const maxTextures = cfg?.maxTextures || 400;

  try {
    const results = [];

    // 1. Fetch 3DModel assets (dynamically discover 3DModel categories from categories_json)
    if (wantModels) {
      console.log('[sync:ambientcg] Fetching 3DModel categories & items ...');
      const cats = await fetchJson(`${API_BASE}/categories_json`, headers);
      const modelCatNames = (Array.isArray(cats) ? cats : [])
        .filter((c) => c.defaultDataTypeId === '3DModel' && c.numberOfAssets > 0)
        .map((c) => c.categoryName);

      if (modelCatNames.length > 0) {
        const url = `${API_BASE}/full_json?category=${encodeURIComponent(modelCatNames.join(','))}&limit=100&sort=Popular&include=imageData,tagData`;
        const data = await fetchJson(url, headers);
        const found = (data.foundAssets || []).filter((a) => a.dataType === '3DModel');
        console.log(`[sync:ambientcg] Received ${found.length} ambientCG 3DModels`);

        found.forEach((a, idx) => {
          const nameEn = a.displayName || a.assetId;
          const catEn = a.displayCategory || '3D Model';
          const rawTags = Array.isArray(a.tags) ? a.tags.map((t) => String(t).toLowerCase()) : [];
          const cleanTags = rawTags.filter((t) => !/^\d+$/.test(t) && t !== String(a.assetId).toLowerCase());
          const publishedAt = a.releaseDate ? String(a.releaseDate).slice(0, 10) : '2024-01-01';
          results.push({
            id: `acg-${slugify(a.assetId)}`,
            source: 'ambientCG',
            type: 'model',
            nameEn,
            descEn: `100% CC0 3D photogrammetry model (${catEn}) from ambientCG. Direct download with zero login.`,
            license: 'CC0',
            strictCC0: true,
            licenseTier: 'cc0',
            noLogin: true,
            licenseNoteZh: '100% CC0 公眾領域：ambientCG 全站資產與預覽圖皆可免費商用、免署名、可隨遊戲打包。',
            licenseNoteEn: '100% CC0 Public Domain: Commercial use allowed with zero attribution required.',
            formats: ['USDZ', 'OBJ', 'FBX'],
            engines: ['Blender', 'Unity', 'Unreal', 'Godot'],
            polyTier: 'mid',
            polycount: null,
            maxRes: '4K PBR',
            categoryEn: `Props / ${catEn}`,
            categories: ['props', 'food', catEn.toLowerCase()],
            tagsEn: [...new Set(['3d-scan', 'props', 'pbr', 'cc0', catEn.toLowerCase(), ...cleanTags])].slice(0, 10),
            extraTagsZh: ['3D掃描', '道具', 'CC0', 'Blender'],
            customDescZh: `100% CC0 免費攝影測量 3D 模型（${catEn}），附帶 PBR 貼圖，免登入直達 ambientCG 原站下載。`,
            url: a.shortLink || `https://ambientcg.com/a/${a.assetId}`,
            thumbnailUrl: pickThumb(a),
            fallbackImage: '',
            publishedAt,
            popularity: Math.round(30000 - idx * 250)
          });
        });
      }
    }

    // 2. Fetch top popular PBR Material textures (skip HDRIs when hdris: false)
    if (wantTextures && maxTextures > 0) {
      console.log(`[sync:ambientcg] Fetching top ${maxTextures} PBR Materials ...`);
      const fetchedMats = [];
      const pageSize = 200;
      for (let offset = 0; offset < maxTextures; offset += pageSize) {
        const limit = Math.min(pageSize, maxTextures - offset);
        const url = `${API_BASE}/full_json?type=Material&sort=Popular&limit=${limit}&offset=${offset}&include=imageData,tagData`;
        const data = await fetchJson(url, headers);
        const batch = (data.foundAssets || []).filter((a) => a.dataType === 'Material');
        if (batch.length === 0) break;
        fetchedMats.push(...batch);
        if (batch.length < limit) break;
      }

      console.log(`[sync:ambientcg] Received ${fetchedMats.length} ambientCG PBR Materials`);
      const total = fetchedMats.length;
      fetchedMats.forEach((a, idx) => {
        const nameEn = a.displayName || a.assetId;
        const catEn = a.displayCategory || 'PBR Surface';
        const rawTags = Array.isArray(a.tags) ? a.tags.map((t) => String(t).toLowerCase()) : [];
        const cleanTags = rawTags.filter((t) => !/^\d+$/.test(t) && t !== String(a.assetId).toLowerCase());
        const publishedAt = a.releaseDate ? String(a.releaseDate).slice(0, 10) : '2024-01-01';
        const popularity = Math.round(36000 - (idx / Math.max(total, 1)) * 22000);

        results.push({
          id: `acg-${slugify(a.assetId)}`,
          source: 'ambientCG',
          type: 'texture',
          nameEn,
          descEn: `100% CC0 seamless PBR ${catEn} texture set (Color, Normal, Roughness, Displacement) up to 8K from ambientCG.`,
          license: 'CC0',
          strictCC0: true,
          licenseTier: 'cc0',
          noLogin: true,
          licenseNoteZh: '100% CC0 公眾領域：ambientCG 無縫 PBR 材質組（含 Albedo / Normal / Roughness / Displacement），免登入可商用免署名。',
          licenseNoteEn: '100% CC0 Public Domain: Seamless PBR texture maps (Albedo, Normal, Roughness, Displacement) free for commercial use.',
          formats: ['4K/8K PNG', 'JPG', 'SBSAR'],
          engines: ['Blender', 'Unity', 'Unreal', 'Godot'],
          polyTier: 'na',
          polycount: null,
          maxRes: '8K PBR',
          categoryEn: `PBR Surface / ${catEn}`,
          categories: ['textures', catEn.toLowerCase()],
          tagsEn: [...new Set(['pbr', 'texture', 'seamless', 'surface', 'cc0', catEn.toLowerCase(), ...cleanTags])].slice(0, 10),
          extraTagsZh: ['PBR 材質', '無縫貼圖', '貼圖', 'CC0', 'Blender'],
          customDescZh: `100% CC0 無縫 PBR 材質組（${catEn}，最高 8K 含色圖／法線／粗糙度／置換貼圖），免登入直達 ambientCG 下載。`,
          url: a.shortLink || `https://ambientcg.com/a/${a.assetId}`,
          thumbnailUrl: pickThumb(a),
          fallbackImage: '',
          publishedAt,
          popularity
        });
      });
    }

    if (itemsCachePath && results.length > 0) {
      await fs.writeFile(itemsCachePath, JSON.stringify(results, null, 2) + '\n', 'utf8');
    }
    return results;
  } catch (err) {
    console.warn(`[sync:ambientcg] Live fetch failed (${err.message}); falling back to cached items if available.`);
    if (itemsCachePath) {
      const cached = await readJsonSafe(itemsCachePath, []);
      if (cached.length > 0) {
        console.log(`[sync:ambientcg] Loaded ${cached.length} cached ambientCG items.`);
        return cached;
      }
    }
    return [];
  }
}
