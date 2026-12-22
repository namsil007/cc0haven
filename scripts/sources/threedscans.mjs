import fs from 'node:fs/promises';

const BASE_API = 'https://threedscans.com/wp-json/wp/v2';

const IGNORED_CAT_SLUGS = new Set([
  'uncategorized',
  'test-category',
  'fake-category',
  'the-collection'
]);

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
  const totalPages = Number(res.headers.get('x-wp-totalpages') || '1');
  const data = await res.json();
  return { data, totalPages };
}

function pickBestMediaUrl(mediaList) {
  if (!Array.isArray(mediaList) || mediaList.length === 0) return '';

  // Prefer crisp static photos (JPEG / PNG / WebP) over animated GIFs
  const staticImgs = mediaList.filter((m) => /^image\/(jpeg|jpg|png|webp)$/i.test(m.mime_type || ''));
  const gifImgs = mediaList.filter((m) => /^image\/gif$/i.test(m.mime_type || ''));
  const chosen = staticImgs[0] || gifImgs[0];
  if (!chosen) return '';

  const sizes = chosen.media_details?.sizes || {};
  return (
    sizes.medium_large?.source_url ||
    sizes.large?.source_url ||
    sizes.medium?.source_url ||
    chosen.source_url ||
    ''
  );
}

async function runPool(items, concurrency, fn) {
  let idx = 0;
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (idx < items.length) {
      const cur = items[idx++];
      await fn(cur);
    }
  });
  await Promise.all(workers);
}

async function resolveMissingThumbnails(missingIds, mediaCache, headers) {
  if (missingIds.length === 0) return false;
  const missingSet = new Set(missingIds);
  const grouped = new Map();

  if (missingIds.length > 25) {
    // Cold sync: bulk fetch paginated media (much fewer requests than 1-per-post)
    console.log(`[sync:threedscans] Cold media sync for ${missingIds.length} sculptures...`);
    const first = await fetchJson(
      `${BASE_API}/media?media_type=image&per_page=100&page=1&_fields=post,mime_type,source_url,media_details`,
      headers
    );
    const collect = (arr) => {
      for (const m of arr) {
        if (!m.post || !missingSet.has(m.post)) continue;
        if (!grouped.has(m.post)) grouped.set(m.post, []);
        grouped.get(m.post).push(m);
      }
    };
    collect(first.data);

    const pages = [];
    for (let p = 2; p <= first.totalPages; p++) pages.push(p);
    await runPool(pages, 4, async (page) => {
      try {
        const res = await fetchJson(
          `${BASE_API}/media?media_type=image&per_page=100&page=${page}&_fields=post,mime_type,source_url,media_details`,
          headers
        );
        collect(res.data);
      } catch (err) {
        console.warn(`[sync:threedscans] Media page ${page} skipped: ${err.message}`);
      }
    });
  } else {
    // Incremental sync: fetch only media attached to newly published posts
    console.log(`[sync:threedscans] Incremental media lookup for ${missingIds.length} new sculptures...`);
    await runPool(missingIds, 4, async (postId) => {
      try {
        const res = await fetchJson(
          `${BASE_API}/media?parent=${postId}&media_type=image&per_page=10&_fields=post,mime_type,source_url,media_details`,
          headers
        );
        grouped.set(postId, res.data);
      } catch (err) {
        console.warn(`[sync:threedscans] Media lookup failed for post ${postId}: ${err.message}`);
      }
    });
  }

  for (const id of missingIds) {
    mediaCache[String(id)] = pickBestMediaUrl(grouped.get(id) || []);
  }
  return true;
}

const SCULPTURE_WORDS = {
  pan: '潘神',
  bacchus: '酒神',
  venus: '維納斯',
  cupid: '邱比特',
  apollo: '阿波羅',
  neptune: '海神',
  centaur: '半人馬',
  sphinx: '獅身人面像',
  griffin: '獅鷲',
  siren: '海妖',
  angel: '天使',
  goethe: '歌德',
  bust: '半身像',
  statue: '雕像',
  sculpture: '雕塑',
  head: '頭像',
  torso: '軀幹',
  portrait: '肖像',
  relief: '浮雕',
  'bas-relief': '淺浮雕',
  column: '石柱',
  helmet: '頭盔',
  mask: '面具',
  lifemask: '生前拓模面具',
  lion: '獅子',
  horse: '馬',
  eagle: '老鷹',
  dragon: '龍',
  crab: '螃蟹',
  shell: '貝殼',
  'sea-star': '海星',
  goat: '山羊',
  ox: '公牛',
  dog: '獵犬',
  hunter: '獵人',
  queen: '皇后',
  king: '國王',
  knight: '騎士',
  warrior: '戰士',
  seated: '坐姿',
  reclining: '斜倚',
  sleeping: '沉睡',
  marble: '大理石',
  bronze: '青銅',
  tomb: '墓碑雕像'
};

function buildSculptureNameZh(titleEn) {
  const lower = String(titleEn || '').toLowerCase();
  const hits = [];
  if (lower.includes('sea star')) hits.push('海星');
  if (lower.includes('bas-relief')) hits.push('淺浮雕');
  const words = lower.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(Boolean);
  for (const w of words) {
    if (SCULPTURE_WORDS[w] && !hits.includes(SCULPTURE_WORDS[w])) {
      hits.push(SCULPTURE_WORDS[w]);
    }
  }
  const prefix = hits.length > 0 ? hits.slice(0, 3).join('') : '古典雕像';
  return `${prefix}（${titleEn}）`;
}

export async function fetchThreeDScansItems(cfg, { headers, mediaCachePath, itemsCachePath }) {
  if (cfg && cfg.enabled === false) return [];
  const maxItems = cfg?.maxItems || 200;

  try {
    console.log('[sync:threedscans] Fetching museum categories & sculpture posts ...');
    const [{ data: cats }, firstPosts] = await Promise.all([
      fetchJson(`${BASE_API}/categories?per_page=100&_fields=id,name,slug`, headers),
      fetchJson(`${BASE_API}/posts?per_page=100&page=1&_fields=id,slug,date,link,title,categories`, headers)
    ]);

    const catById = new Map();
    for (const c of cats) {
      catById.set(c.id, { name: decodeEntities(c.name), slug: c.slug });
    }

    const allPosts = [...firstPosts.data];
    for (let page = 2; page <= firstPosts.totalPages; page++) {
      const next = await fetchJson(
        `${BASE_API}/posts?per_page=100&page=${page}&_fields=id,slug,date,link,title,categories`,
        headers
      );
      allPosts.push(...next.data);
    }

    // Filter out obvious WordPress test posts
    const validPosts = allPosts
      .filter((p) => {
        const slugs = (p.categories || []).map((id) => catById.get(id)?.slug || '');
        if (slugs.includes('test-category') || slugs.includes('fake-category')) return false;
        return Boolean(p.link && p.title?.rendered);
      })
      .slice(0, maxItems);

    const mediaCache = await readJsonSafe(mediaCachePath, {});
    const missingIds = validPosts
      .map((p) => p.id)
      .filter((id) => !(String(id) in mediaCache));

    if (missingIds.length > 0) {
      const updated = await resolveMissingThumbnails(missingIds, mediaCache, headers);
      if (updated) {
        await fs.writeFile(mediaCachePath, JSON.stringify(mediaCache, null, 2) + '\n', 'utf8');
      }
    }

    const total = validPosts.length;
    const items = validPosts.map((post, idx) => {
      const titleEn = decodeEntities(post.title.rendered);
      const museumCats = (post.categories || [])
        .map((id) => catById.get(id))
        .filter((c) => c && !IGNORED_CAT_SLUGS.has(c.slug));

      const museumNames = museumCats.map((c) => c.name);
      const museumSlugs = museumCats.map((c) => c.slug);
      const museumTextEn = museumNames.length ? ` from ${museumNames.join(', ')}` : '';
      const museumTextZh = museumNames.length ? `（館藏來源：${museumNames.join(' / ')}）` : '';

      const thumbUrl = mediaCache[String(post.id)] || '';
      const slug = slugify(post.slug || titleEn || post.id);
      const publishedAt = post.date ? String(post.date).slice(0, 10) : '2024-01-01';
      // Interleave naturally in upper-mid gallery without burying curated packs
      const popularity = Math.round(24000 - (idx / Math.max(total, 1)) * 12000);

      const tagsEn = [
        'sculpture',
        'statue',
        'museum',
        'scan',
        'stl',
        '3d-print',
        'cc0',
        ...museumSlugs,
        ...museumNames.map((n) => n.toLowerCase())
      ];

      return {
        id: `tds-${slug}`,
        source: 'Three D Scans',
        type: 'model',
        nameEn: titleEn,
        customNameZh: buildSculptureNameZh(titleEn),
        descEn: `Public Domain CC0 3D museum sculpture scan of ${titleEn}${museumTextEn}. Direct STL download with zero login.`,
        license: 'CC0',
        strictCC0: true,
        licenseTier: 'cc0',
        noLogin: true,
        licenseNoteZh: `100% CC0 / 公眾領域：免登入直接下載 STL 檔，可商用免署名與 3D 列印${museumTextZh}；原檔面數極高，遊戲專案請先於 Blender Decimate 減面。`,
        licenseNoteEn: `100% Public Domain / CC0: Zero-login STL download for commercial, remix, and 3D printing${museumTextEn}. High-poly scan—decimate in Blender for real-time games.`,
        formats: ['STL'],
        engines: ['Blender', 'Unreal', 'Unity'],
        polyTier: 'high',
        polycount: null,
        maxRes: 'High-Poly STL',
        categoryEn: museumNames[0] ? `Sculptures & Museum / ${museumNames[0]}` : 'Sculptures & Museum',
        categories: ['sculpture', 'museum', ...museumSlugs],
        tagsEn: [...new Set(tagsEn)].slice(0, 12),
        extraTagsZh: ['雕像', '博物館', '掃描', 'STL', '3D列印', 'CC0', ...museumNames],
        customDescZh: `100% CC0 博物館古典雕像 3D 掃描檔${museumTextZh}，免登入直達原站下載 STL，適合 Blender 雕刻參考、寫實場景與 3D 列印。`,
        url: post.link,
        thumbnailUrl: thumbUrl,
        fallbackImage: 'col_museum_scans.jpg',
        publishedAt,
        popularity
      };
    });

    console.log(`[sync:threedscans] Received ${items.length} Three D Scans sculptures (${items.filter((x) => x.thumbnailUrl).length} with thumbnails)`);
    if (itemsCachePath) {
      await fs.writeFile(itemsCachePath, JSON.stringify(items, null, 2) + '\n', 'utf8');
    }
    return items;
  } catch (err) {
    console.warn(`[sync:threedscans] Live fetch failed (${err.message}); falling back to cached items if available.`);
    if (itemsCachePath) {
      const cached = await readJsonSafe(itemsCachePath, []);
      if (cached.length > 0) {
        console.log(`[sync:threedscans] Loaded ${cached.length} cached Three D Scans items.`);
        return cached;
      }
    }
    return [];
  }
}
