function slugify(id) {
  return String(id)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function classifyPolyTier(polycount) {
  if (!polycount || typeof polycount !== 'number') return 'mid';
  if (polycount <= 3000) return 'low';
  if (polycount <= 20000) return 'mid';
  return 'high';
}

async function fetchPolyHavenByType(apiType, headers) {
  const url = `https://api.polyhaven.com/assets?t=${apiType}`;
  console.log(`[sync:polyhaven] Fetching ${url} ...`);
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`Poly Haven API returned ${res.status} for t=${apiType}`);
  }
  return res.json();
}

export async function fetchPolyHavenItems(phConfig, { headers }) {
  const cfg = phConfig || { models: true, textures: false, hdris: false };
  const typesToFetch = [];
  if (cfg.models) typesToFetch.push({ apiType: 'models', mappedType: 'model', formats: ['GLTF', 'FBX', 'BLEND'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });
  if (cfg.textures) typesToFetch.push({ apiType: 'textures', mappedType: 'texture', formats: ['4K/8K PNG', 'EXR', 'BLEND'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });
  if (cfg.hdris) typesToFetch.push({ apiType: 'hdris', mappedType: 'hdri', formats: ['EXR', 'HDR'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });

  const items = [];

  for (const tCfg of typesToFetch) {
    try {
      const rawMap = await fetchPolyHavenByType(tCfg.apiType, headers);
      const entries = Object.entries(rawMap);
      console.log(`[sync:polyhaven] Received ${entries.length} Poly Haven ${tCfg.apiType}`);

      for (const [phId, meta] of entries) {
        const id = `ph-${slugify(phId)}`;
        const maxResVal = Array.isArray(meta.max_resolution) ? `${Math.round(meta.max_resolution[0] / 1024)}K` : '';
        const tagsEn = Array.isArray(meta.tags) ? meta.tags.map((t) => String(t).toLowerCase()) : [];
        const categories = Array.isArray(meta.categories) ? meta.categories : [];
        items.push({
          id,
          source: 'Poly Haven',
          type: tCfg.mappedType,
          nameEn: meta.name || phId,
          descEn: meta.description || `Free CC0 ${meta.name || phId} 3D asset from Poly Haven.`,
          license: 'CC0',
          strictCC0: true,
          licenseTier: 'cc0',
          noLogin: true,
          licenseNoteZh: '100% CC0 公眾領域：Poly Haven 全站免費商用、免署名、支援遊戲打包與 Blender 專案。',
          licenseNoteEn: '100% CC0 Public Domain: Commercial use allowed with no attribution required.',
          formats: tCfg.formats,
          engines: tCfg.engines,
          polyTier: tCfg.mappedType === 'model' ? classifyPolyTier(meta.polycount) : 'na',
          polycount: typeof meta.polycount === 'number' ? meta.polycount : null,
          maxRes: maxResVal,
          categoryEn: meta.category || categories[0] || tCfg.mappedType,
          categories,
          tagsEn: [...new Set([...categories, ...tagsEn])].slice(0, 10),
          url: `https://polyhaven.com/a/${phId}`,
          thumbnailUrl: meta.thumbnail_url || `https://cdn.polyhaven.com/asset_img/thumbs/${phId}.png?width=256&height=256&format=webp`,
          fallbackImage: '',
          publishedAt: meta.date_published ? new Date(meta.date_published * 1000).toISOString().slice(0, 10) : '2024-01-01',
          popularity: typeof meta.download_count === 'number' ? meta.download_count : 0
        });
      }
    } catch (err) {
      console.error(`[sync:polyhaven] Failed to fetch ${tCfg.apiType}: ${err.message}`);
    }
  }

  return items;
}
