import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchPolyHavenItems } from './sources/polyhaven.mjs';
import { fetchThreeDScansItems } from './sources/threedscans.mjs';
import { fetchBlenderBoomItems } from './sources/blenderboom.mjs';
import { fetchAmbientCGItems } from './sources/ambientcg.mjs';
import { fetchCGBookcaseItems } from './sources/cgbookcase.mjs';
import { fetchTextureCanItems } from './sources/texturecan.mjs';
import { fetchCC03DItems } from './sources/cc03d.mjs';
import { TAXONOMY_SECTIONS, LEGACY_CAT_ALIASES, classifyAsset } from './taxonomy.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const SITE_CONFIG_PATH = path.join(ROOT, 'config/site.json');
const CURATED_PATH = path.join(ROOT, 'data/curated_packs.json');
const DICT_PATH = path.join(ROOT, 'data/zh_dictionary.json');
const CACHE_PATH = path.join(ROOT, 'data/zh_translations_cache.json');
const TDS_MEDIA_CACHE_PATH = path.join(ROOT, 'data/threedscans_media_cache.json');
const TDS_ITEMS_CACHE_PATH = path.join(ROOT, 'data/threedscans_items_cache.json');
const BB_ITEMS_CACHE_PATH = path.join(ROOT, 'data/blenderboom_items_cache.json');
const ACG_ITEMS_CACHE_PATH = path.join(ROOT, 'data/ambientcg_items_cache.json');
const CGB_ITEMS_CACHE_PATH = path.join(ROOT, 'data/cgbookcase_items_cache.json');
const TC_ITEMS_CACHE_PATH = path.join(ROOT, 'data/texturecan_items_cache.json');
const CC03D_ITEMS_CACHE_PATH = path.join(ROOT, 'data/cc03d_items_cache.json');
const CATALOG_PATH = path.join(ROOT, 'data/catalog.json');

const REQUEST_HEADERS = {
  'User-Agent': 'CC0Haven-Catalog/1.0'
};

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
  const nameZh = item.customNameZh || (nameHint ? `${nameHint}（${item.nameEn}）` : `${catHint}：${item.nameEn}`);

  const polyTxt = item.polycount ? `約 ${item.polycount.toLocaleString()} 面，` : '';
  const resTxt = item.maxRes ? `最高支援 ${item.maxRes} 貼圖，` : '';
  const descZh = item.customDescZh || `100% CC0 公眾領域可商用免費資產（免署名）。${polyTxt}${resTxt}適用於 Blender、Unity、Godot、Unreal 場景與遊戲開發。`;

  return {
    nameZh,
    descZh,
    categoryZh: catHint,
    tagsZh: [...new Set([catHint, ...(item.extraTagsZh || []), ...translateTagList(item.tagsEn, dict), 'CC0', 'Blender'])].slice(0, 10)
  };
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

  // Run modular API sources independently (errors in one source won't break others)
  const [phItems, acgItems, cgbItems, tcItems, tdsItems, bbItems, cc03dItems] = await Promise.all([
    fetchPolyHavenItems(site?.sources?.polyhaven, { headers: REQUEST_HEADERS }),
    fetchAmbientCGItems(site?.sources?.ambientcg, {
      headers: REQUEST_HEADERS,
      itemsCachePath: ACG_ITEMS_CACHE_PATH
    }),
    fetchCGBookcaseItems(site?.sources?.cgbookcase, {
      headers: REQUEST_HEADERS,
      itemsCachePath: CGB_ITEMS_CACHE_PATH
    }),
    fetchTextureCanItems(site?.sources?.texturecan, {
      headers: REQUEST_HEADERS,
      itemsCachePath: TC_ITEMS_CACHE_PATH
    }),
    fetchThreeDScansItems(site?.sources?.threedscans, {
      headers: REQUEST_HEADERS,
      mediaCachePath: TDS_MEDIA_CACHE_PATH,
      itemsCachePath: TDS_ITEMS_CACHE_PATH
    }),
    fetchBlenderBoomItems(site?.sources?.blenderboom, {
      headers: REQUEST_HEADERS,
      itemsCachePath: BB_ITEMS_CACHE_PATH
    }),
    fetchCC03DItems(site?.sources?.cc03d, {
      headers: REQUEST_HEADERS,
      itemsCachePath: CC03D_ITEMS_CACHE_PATH
    })
  ]);

  const fetchedItems = [...phItems, ...acgItems, ...cgbItems, ...tcItems, ...tdsItems, ...bbItems, ...cc03dItems];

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
      licenseTier: item.licenseTier || 'cc0',
      noLogin: item.noLogin !== false,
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
      fallbackImage: item.fallbackImage || '',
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

  // Deduplicate by id AND normalized URL (curated overrides if same id), attach Megascans taxonomy, sort by popularity
  const normUrl = (u) => String(u || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
  const byId = new Map();
  const seenUrls = new Set();
  for (const item of [...enrichedFetched, ...normalizedCurated]) {
    const nu = normUrl(item.url);
    if (nu && seenUrls.has(nu) && !byId.has(item.id)) continue;
    if (nu) seenUrls.add(nu);
    const tax = classifyAsset(item);
    byId.set(item.id, {
      ...item,
      section: tax.section,
      catKey: tax.catKey,
      subCatKey: tax.subCatKey
    });
  }
  const merged = [...byId.values()].sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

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
    taxonomy: TAXONOMY_SECTIONS,
    legacyAliases: LEGACY_CAT_ALIASES,
    items: merged
  };

  await fs.writeFile(CATALOG_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`[sync] Wrote ${payload.totalCount} total assets (${payload.strictCC0Count} strict CC0) -> data/catalog.json`);
}

main().catch((err) => {
  console.error('[sync] Fatal error:', err);
  process.exit(1);
});
