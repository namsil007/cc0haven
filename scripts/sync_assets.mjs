import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SITE_CONFIG_PATH = path.join(ROOT, 'config/site.json');
const CURATED_PATH = path.join(ROOT, 'data/curated_packs.json');
const DICT_PATH = path.join(ROOT, 'data/zh_dictionary.json');
const CACHE_PATH = path.join(ROOT, 'data/zh_translations_cache.json');
const CATALOG_PATH = path.join(ROOT, 'data/catalog.json');

const POLYHAVEN_HEADERS = {
  'User-Agent': 'CC0Haven-Catalog/1.0 (https://github.com/namsil007/cc0haven)'
};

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

function translateTokens(text, dict) {
  const words = String(text || '')
    .replace(/[_-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const translated = [];
  let hasZhWord = false;
  for (const raw of words) {
    const clean = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (/^\d+$/.test(clean)) {
      translated.push(clean);
    } else if (dict.words[clean]) {
      translated.push(dict.words[clean]);
      hasZhWord = true;
    } else if (dict.categories[clean]) {
      translated.push(dict.categories[clean]);
      hasZhWord = true;
    }
  }
  if (!hasZhWord) return '';
  const unique = [...new Set(translated)];
  return unique.join('');
}

function translateTagList(tags, dict) {
  const out = [];
  for (const tag of tags || []) {
    const key = String(tag).toLowerCase().trim();
    if (dict.words[key]) out.push(dict.words[key]);
    else if (dict.categories[key]) out.push(dict.categories[key]);
  }
  return [...new Set(out)].slice(0, 6);
}

function buildFallbackZh(item, dict) {
  const nameHint = translateTokens(item.nameEn, dict);
  const catHint = translateTagList(item.categories || [], dict)[0] || (item.type === 'texture' ? 'PBR 材質' : item.type === 'hdri' ? 'HDRI 光照' : '3D 模型');
  const nameZh = nameHint ? `${nameHint}（${item.nameEn}）` : `${catHint}：${item.nameEn}`;

  const polyTxt = item.polycount ? `約 ${item.polycount.toLocaleString()} 面，` : '';
  const resTxt = item.maxRes ? `最高支援 ${item.maxRes} 貼圖，` : '';
  const descZh = `100% CC0 公眾領域可商用免費資產（免署名）。${polyTxt}${resTxt}適用於 Blender、Unity、Godot、Unreal 場景與遊戲開發。`;

  return {
    nameZh,
    descZh,
    categoryZh: catHint,
    tagsZh: [...new Set([catHint, ...translateTagList(item.tagsEn, dict), 'CC0', 'Blender'])].slice(0, 8)
  };
}

async function fetchPolyHavenByType(apiType) {
  const url = `https://api.polyhaven.com/assets?t=${apiType}`;
  console.log(`[sync] Fetching ${url} ...`);
  const res = await fetch(url, { headers: POLYHAVEN_HEADERS });
  if (!res.ok) {
    throw new Error(`Poly Haven API returned ${res.status} for t=${apiType}`);
  }
  return res.json();
}

async function optionalLlmTranslateBatch(itemsToTranslate) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  if ((!geminiKey && !openaiKey) || itemsToTranslate.length === 0) {
    return {};
  }

  // Translate at most 30 new delta items per run to keep cost negligible
  const batch = itemsToTranslate.slice(0, 30);
  const prompt = [
    'Translate these 3D digital asset entries into concise, natural Traditional Chinese (Taiwan usage for Blender & indie game developers).',
    'Return ONLY valid JSON object keyed by "id" with fields { "nameZh": string, "descZh": string }.',
    JSON.stringify(batch.map((b) => ({ id: b.id, name: b.nameEn, desc: b.descEn, tags: b.tagsEn.slice(0, 5) })))
  ].join('\n');

  try {
    if (geminiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = await res.json();
      const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      return JSON.parse(text);
    }

    if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [{ role: 'user', content: prompt }]
        })
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const json = await res.json();
      const text = json?.choices?.[0]?.message?.content || '{}';
      return JSON.parse(text);
    }
  } catch (err) {
    console.warn(`[sync] Optional LLM translation skipped (${err.message}); falling back to built-in zh-TW glossary.`);
  }
  return {};
}

async function readJsonSafe(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

async function main() {
  const site = await readJsonSafe(SITE_CONFIG_PATH, {});
  const curated = await readJsonSafe(CURATED_PATH, []);
  const dict = await readJsonSafe(DICT_PATH, { categories: {}, words: {} });
  const cache = await readJsonSafe(CACHE_PATH, {});

  const phConfig = site?.sources?.polyhaven || { models: true, textures: false, hdris: false };
  const typesToFetch = [];
  if (phConfig.models) typesToFetch.push({ apiType: 'models', mappedType: 'model', formats: ['GLTF', 'FBX', 'BLEND'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });
  if (phConfig.textures) typesToFetch.push({ apiType: 'textures', mappedType: 'texture', formats: ['4K/8K PNG', 'EXR', 'BLEND'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });
  if (phConfig.hdris) typesToFetch.push({ apiType: 'hdris', mappedType: 'hdri', formats: ['EXR', 'HDR'], engines: ['Blender', 'Unity', 'Unreal', 'Godot'] });

  const fetchedItems = [];

  for (const cfg of typesToFetch) {
    try {
      const rawMap = await fetchPolyHavenByType(cfg.apiType);
      const entries = Object.entries(rawMap);
      console.log(`[sync] Received ${entries.length} Poly Haven ${cfg.apiType}`);

      for (const [phId, meta] of entries) {
        const id = `ph-${slugify(phId)}`;
        const maxResVal = Array.isArray(meta.max_resolution) ? `${Math.round(meta.max_resolution[0] / 1024)}K` : '';
        const tagsEn = Array.isArray(meta.tags) ? meta.tags.map((t) => String(t).toLowerCase()) : [];
        const categories = Array.isArray(meta.categories) ? meta.categories : [];
        const baseItem = {
          id,
          source: 'Poly Haven',
          type: cfg.mappedType,
          nameEn: meta.name || phId,
          descEn: meta.description || `Free CC0 ${meta.name || phId} 3D asset from Poly Haven.`,
          license: 'CC0',
          strictCC0: true,
          licenseNoteZh: '100% CC0 公眾領域：Poly Haven 全站免費商用、免署名、支援遊戲打包與 Blender 專案。',
          licenseNoteEn: '100% CC0 Public Domain: Commercial use allowed with no attribution required.',
          formats: cfg.formats,
          engines: cfg.engines,
          polyTier: cfg.mappedType === 'model' ? classifyPolyTier(meta.polycount) : 'na',
          polycount: typeof meta.polycount === 'number' ? meta.polycount : null,
          maxRes: maxResVal,
          categoryEn: meta.category || categories[0] || cfg.mappedType,
          categories,
          tagsEn: [...new Set([...categories, ...tagsEn])].slice(0, 10),
          url: `https://polyhaven.com/a/${phId}`,
          thumbnailUrl: meta.thumbnail_url || `https://cdn.polyhaven.com/asset_img/thumbs/${phId}.png?width=256&height=256&format=webp`,
          publishedAt: meta.date_published ? new Date(meta.date_published * 1000).toISOString().slice(0, 10) : '2024-01-01',
          popularity: typeof meta.download_count === 'number' ? meta.download_count : 0
        };
        fetchedItems.push(baseItem);
      }
    } catch (err) {
      console.error(`[sync] Failed to fetch Poly Haven ${cfg.apiType}: ${err.message}`);
    }
  }

  // Optional LLM delta translation for uncached items
  const uncached = fetchedItems.filter((item) => !cache[item.id]);
  const llmResults = await optionalLlmTranslateBatch(uncached);
  let cacheUpdated = false;
  for (const [id, tr] of Object.entries(llmResults)) {
    if (tr && tr.nameZh && tr.descZh) {
      cache[id] = { nameZh: tr.nameZh, descZh: tr.descZh };
      cacheUpdated = true;
    }
  }
  if (cacheUpdated) {
    await fs.writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n', 'utf8');
  }

  const enrichedFetched = fetchedItems.map((item) => {
    const fb = buildFallbackZh(item, dict);
    const cached = cache[item.id];
    return {
      id: item.id,
      source: item.source,
      type: item.type,
      nameZh: cached?.nameZh || fb.nameZh,
      nameEn: item.nameEn,
      descZh: cached?.descZh || fb.descZh,
      descEn: item.descEn,
      license: item.license,
      strictCC0: item.strictCC0,
      licenseTier: 'cc0',
      noLogin: true,
      licenseNoteZh: item.licenseNoteZh,
      licenseNoteEn: item.licenseNoteEn,
      formats: item.formats,
      engines: item.engines,
      polyTier: item.polyTier,
      polycount: item.polycount,
      maxRes: item.maxRes,
      categoryZh: fb.categoryZh,
      categoryEn: item.categoryEn,
      tagsZh: fb.tagsZh,
      tagsEn: item.tagsEn,
      url: item.url,
      thumbnailUrl: item.thumbnailUrl,
      publishedAt: item.publishedAt,
      popularity: item.popularity
    };
  });

  const normalizedCurated = curated.map((item) => ({
    ...item,
    noLogin: item.noLogin !== false,
    licenseTier: item.licenseTier || (item.strictCC0 ? 'cc0' : 'mixed'),
    fallbackImage: item.fallbackImage || ''
  }));

  // Merge curated packs (prioritized at top by popularity) + fetched items
  const merged = [...normalizedCurated, ...enrichedFetched].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

  const sourceCounts = new Map();
  for (const item of merged) {
    sourceCounts.set(item.source, (sourceCounts.get(item.source) || 0) + 1);
  }
  const sortedSources = [...sourceCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([src]) => src);

  const payload = {
    generatedAt: new Date().toISOString(),
    totalCount: merged.length,
    strictCC0Count: merged.filter((x) => x.strictCC0).length,
    sources: sortedSources,
    items: merged
  };

  await fs.writeFile(CATALOG_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`[sync] Wrote ${payload.totalCount} total assets (${payload.strictCC0Count} strict CC0) -> data/catalog.json`);
}

main().catch((err) => {
  console.error('[sync] Fatal error:', err);
  process.exit(1);
});
