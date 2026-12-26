(function () {
  const PAGE_SIZE = 36;
  let catalog = [];
  let taxonomy = [];
  let legacyAliases = {};
  let taxonomyLabels = new Map();
  let affiliates = null;
  let siteConfig = null;
  let lang = document.documentElement.dataset.defaultLang || 'en';
  let typeFilter = 'all';
  let catFilter = 'all';
  let subCatFilter = 'all';
  let sourceFilter = 'all';
  let polyFilter = 'all';
  let engineFilter = 'all';
  let licenseFilter = 'all';
  let sortMode = 'popular';
  let favOnly = false;
  let query = '';
  let visibleCount = PAGE_SIZE;
  let selectedId = null;
  let expandedSections = new Set();
  let favorites = new Set(JSON.parse(localStorage.getItem('cc0haven_favs') || '[]'));

  const $ = (id) => document.getElementById(id);

  function buildTaxonomyIndex() {
    taxonomyLabels = new Map();
    for (const sec of taxonomy) {
      taxonomyLabels.set(`sec:${sec.key}`, { en: sec.en, zh: sec.zh, node: sec });
      for (const cat of sec.categories || []) {
        taxonomyLabels.set(`cat:${sec.key}:${cat.key}`, { en: cat.en, zh: cat.zh, node: cat, secKey: sec.key });
        taxonomyLabels.set(`catAny:${cat.key}`, { en: cat.en, zh: cat.zh, node: cat, secKey: sec.key });
        for (const sub of cat.subs || []) {
          taxonomyLabels.set(`sub:${sec.key}:${cat.key}:${sub.key}`, { en: sub.en, zh: sub.zh, node: sub });
        }
      }
    }
  }

  function getSecObj(secKey) {
    return taxonomyLabels.get(`sec:${secKey}`)?.node || null;
  }

  function getCatObj(secKey, catKey) {
    if (secKey && secKey !== 'all') {
      return taxonomyLabels.get(`cat:${secKey}:${catKey}`)?.node || null;
    }
    return taxonomyLabels.get(`catAny:${catKey}`)?.node || null;
  }

  function getSubObj(secKey, catKey, subKey) {
    return taxonomyLabels.get(`sub:${secKey}:${catKey}:${subKey}`)?.node || null;
  }

  function lbl(obj, fallback = '') {
    if (!obj) return fallback;
    return lang === 'zh' ? (obj.zh || obj.en || fallback) : (obj.en || obj.zh || fallback);
  }

  function itemTaxText(item) {
    const parts = [];
    const sec = getSecObj(item.section);
    if (sec) parts.push(sec.en, sec.zh);
    if (item.catKey) {
      const cat = getCatObj(item.section, item.catKey);
      if (cat) parts.push(cat.en, cat.zh);
      if (item.subCatKey) {
        const sub = getSubObj(item.section, item.catKey, item.subCatKey);
        if (sub) parts.push(sub.en, sub.zh);
      }
    }
    return parts.join(' ');
  }

  const COPY = {
    zh: {
      searchPh: (n) => `搜尋 ${n} 筆 3D 模型與 PBR 材質（按 / 搜尋：紅磚、木地板、沙發、燈具、chair...）`,
      home: '首頁',
      models: '3D 模型',
      plants: '3D 植物',
      kits: '遊戲套件',
      chars: '角色與底模',
      surfaces: 'PBR 材質',
      hdriSoon: 'HDRI 光照 (籌備中)',
      collections: '精選主題',
      aiTools: 'AI 3D 工具比較',
      cc0Verified: '100% 真 CC0',
      favorites: '我的收藏',
      bannerHtml: '純彙整索引、絕不搬運盜版 — 永遠感謝每一位無私分享 CC0 資產的創作者 ♥ <a href="ABOUT_LINK">查看完整來源致謝與贊助清單 →</a>',
      heroDate: '2026 年 12 月 · 免登入 CC0 彙整索引',
      heroTitle: '免登入 CC0 3D 模型與 PBR 材質庫',
      heroSub: (n, s = 14) => `獨立彙整 ${s} 個免費來源、共 ${Number(n).toLocaleString()} 筆免登入 CC0 3D 模型、植物與 8K PBR 材質——不搬運檔案，全站直連原作者官網下載。`,
      heroCta: '瀏覽精選資產',
      col1Date: 'BLENDER 專用 · 900+ 底模',
      col1Title: '四邊面雕刻底模',
      col2Date: 'UNITY / GODOT · 低面數',
      col2Title: '獨立遊戲模組套件',
      col3Date: 'POLY HAVEN · AMBIENTCG · 8K',
      col3Title: '無縫 PBR 材質與貼圖',
      allTypes: '全部大類',
      allPolys: '全部面數',
      polyLow: '低面數 (≤3K 遊戲)',
      polyMid: '中面數 (3K–20K)',
      polyHigh: '高精細 (>20K)',
      allLicenses: '全部授權（全站免登入）',
      onlyCC0: '100% 純 CC0',
      commercialSafe: '全部可免署名商用（含 Custom CC0）',
      allEngines: '全部引擎',
      allSources: '全部來源',
      sortPopular: '排序：最受歡迎',
      sortNewest: '排序：最新上架',
      sortLowpoly: '排序：面數由低到高',
      allPrefix: '全部',
      clearAll: '清除全部條件',
      latestTitle: '全部資產',
      countFmt: (s, t) => `顯示 ${s} / ${t} 筆`,
      loadMore: (r) => `載入更多（還有 ${r} 筆）`,
      download: '前往原站免費下載 ↗',
      fullPage: '開啟獨立資訊頁',
      inspectorCredit: (src) => `索引說明：本資產由 ${src} 原站提供，點擊上方將直連原作者頁面。感謝 ${src} 無私分享！`,
      aboutLink: '關於本站與致謝',
      reportIssue: '回報此資產問題',
      aiTitle: '需要不同造型變體？用 AI 30 秒生成',
      copyPrompt: '複製 Prompt',
      copied: '已複製 3D Prompt',
      emptyTitle: (q) => `免費 CC0 資產庫目前找不到「${q}」`,
      emptySub: '已自動為你組好適合 Blender / 遊戲引擎的英文 3D Prompt，直接貼到下方 AI 工具即可生成：',
      tryFree: '免費試用 →',
      langBtn: 'EN',
      badgeCustom: '商用OK',
      badgeMixed: '需篩選',
      licCC0: '100% CC0 · 免登入可商用',
      licCustom: 'Custom CC0 · 免署名可商用（禁再散布原始檔）',
      licMixed: '混合授權 · 請於原站篩選 CC0'
    },
    en: {
      searchPh: (n) => `Search ${n} 3D assets & PBR surfaces (press / to focus)`,
      home: 'Home',
      models: '3D Assets',
      plants: '3D Plants',
      kits: 'Game Kits',
      chars: 'Characters',
      surfaces: 'Surfaces',
      hdriSoon: 'HDRIs (Soon)',
      collections: 'Collections',
      aiTools: 'AI 3D Tools',
      cc0Verified: '100% CC0 Free',
      favorites: 'Favorites',
      bannerHtml: '100% INDEPENDENT INDEX · ZERO RE-HOSTING — FOREVER GRATEFUL TO EVERY CREATOR SHARING CC0 ASSETS ♥ <a href="ABOUT_LINK">CREDITS &amp; SUPPORT CREATORS →</a>',
      heroDate: 'DEC 2026 · ZERO-LOGIN CC0 INDEX',
      heroTitle: 'FREE CC0 3D ASSETS & PBR SURFACES',
      heroSub: (n, s = 14) => `Independent search index aggregating ${Number(n).toLocaleString()} zero-login 3D models, plants & 8K PBR surfaces from ${s} generous creators — every download goes straight to the original source.`,
      heroCta: 'EXPLORE CURATED ASSETS',
      col1Date: 'BLENDER · CLEAN QUADS',
      col1Title: 'SCULPT BASE MESHES',
      col2Date: 'UNITY & GODOT · LOW-POLY',
      col2Title: 'MODULAR GAME KITS',
      col3Date: 'POLY HAVEN · AMBIENTCG · 8K',
      col3Title: 'PBR SURFACES & TEXTURES',
      allTypes: 'All Types',
      allPolys: 'All Polycounts',
      polyLow: 'Low-Poly (≤3K)',
      polyMid: 'Mid-Poly (3K–20K)',
      polyHigh: 'High-Detail (>20K)',
      allLicenses: 'All Licenses (No Login)',
      onlyCC0: 'Pure CC0 Only',
      commercialSafe: 'All Commercial No-Credit',
      allEngines: 'All Engines',
      allSources: 'All Sources',
      sortPopular: 'Sort: Most Popular',
      sortNewest: 'Sort: Newest',
      sortLowpoly: 'Sort: Lowest Polycount',
      allPrefix: 'All',
      clearAll: 'Clear all',
      latestTitle: 'All Assets',
      countFmt: (s, t) => `${s} of ${t} assets`,
      loadMore: (r) => `Load More (${r} remaining)`,
      download: 'Download Free at Source ↗',
      fullPage: 'Open Full Page',
      inspectorCredit: (src) => `Index Note: Hosted by ${src}, not CC0Haven. Clicking above opens the official creator page. Thank you ${src} for sharing CC0!`,
      aboutLink: 'About & Credits',
      reportIssue: 'Report Issue',
      aiTitle: 'Need a custom variant? Generate with AI',
      copyPrompt: 'Copy Prompt',
      copied: 'Prompt copied',
      emptyTitle: (q) => `No free CC0 asset found for "${q}"`,
      emptySub: 'Use this auto-crafted 3D prompt to generate a custom mesh in 30 seconds:',
      tryFree: 'Try Free →',
      langBtn: '繁中',
      badgeCustom: 'Comm OK',
      badgeMixed: 'Check',
      licCC0: '100% CC0 · No Login · Commercial Safe',
      licCustom: 'Custom CC0 · Commercial OK (No Raw Redistribution)',
      licMixed: 'Mixed License · Filter CC0 at Source'
    }
  };

  function showToast(msg) {
    let el = $('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.add('hidden'), 2000);
  }

  function saveFavs() {
    localStorage.setItem('cc0haven_favs', JSON.stringify([...favorites]));
    const el = $('navFavCount');
    if (el) el.textContent = favorites.size;
  }

  function getCuratedFallbackImg(item) {
    const escXml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const src = escXml(item.source || 'CC0Haven');
    const name = escXml((item.nameEn || item.nameZh || '3D Asset').slice(0, 34));
    const fmts = escXml((item.formats || ['3D']).slice(0, 4).join(' · '));
    const badge = item.strictCC0 ? '100% CC0 · ZERO LOGIN' : 'EXTERNAL LIBRARY';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#181818"/><rect x="18" y="18" width="364" height="364" rx="8" fill="#1f1f1f" stroke="#2f2f2f" stroke-width="1.5"/><text x="200" y="146" text-anchor="middle" fill="#46c86b" font-family="system-ui,sans-serif" font-size="13" font-weight="700" letter-spacing="1.4">${badge}</text><text x="200" y="196" text-anchor="middle" fill="#f0f0f0" font-family="system-ui,sans-serif" font-size="24" font-weight="800">${src}</text><text x="200" y="232" text-anchor="middle" fill="#9a9a9a" font-family="system-ui,sans-serif" font-size="13">${name}</text><text x="200" y="274" text-anchor="middle" fill="#6f6f6f" font-family="monospace" font-size="12">${fmts}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function readStateFromUrl() {
    if (!$('assetGrid')) return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('q')) query = sp.get('q');
    if (sp.get('type')) typeFilter = sp.get('type');
    if (sp.get('cat')) catFilter = sp.get('cat');
    if (sp.get('sub')) subCatFilter = sp.get('sub');
    if (sp.get('source')) sourceFilter = sp.get('source');
    if (sp.get('poly')) polyFilter = sp.get('poly');
    if (sp.get('engine')) engineFilter = sp.get('engine');
    if (sp.get('license')) licenseFilter = sp.get('license');
    if (sp.get('sort')) sortMode = sp.get('sort');
    if (sp.get('fav') === '1') favOnly = true;
    if (sp.get('asset')) selectedId = sp.get('asset');

    // Resolve legacy ?cat=... URLs (e.g. ?cat=weapons_scifi, ?cat=museum_scans, ?cat=nature)
    if (catFilter !== 'all' && typeFilter === 'all') {
      const alias = legacyAliases[catFilter];
      if (alias) {
        typeFilter = alias.section;
        catFilter = alias.catKey || 'all';
      } else {
        const found = taxonomyLabels.get(`catAny:${catFilter}`);
        if (found) typeFilter = found.secKey;
      }
    }
    if (typeFilter !== 'all') {
      expandedSections.add(typeFilter);
    }
    if ($('searchInput') && query) $('searchInput').value = query;
  }

  function writeStateToUrl() {
    if (!$('assetGrid') || !window.history?.replaceState) return;
    const sp = new URLSearchParams();
    if (query.trim()) sp.set('q', query.trim());
    if (typeFilter !== 'all') sp.set('type', typeFilter);
    if (catFilter !== 'all') sp.set('cat', catFilter);
    if (subCatFilter !== 'all') sp.set('sub', subCatFilter);
    if (sourceFilter !== 'all') sp.set('source', sourceFilter);
    if (polyFilter !== 'all') sp.set('poly', polyFilter);
    if (engineFilter !== 'all') sp.set('engine', engineFilter);
    if (licenseFilter !== 'all') sp.set('license', licenseFilter);
    if (sortMode !== 'popular') sp.set('sort', sortMode);
    if (favOnly) sp.set('fav', '1');
    if (selectedId) sp.set('asset', selectedId);
    const qs = sp.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  }

  function isHomeView() {
    return !query.trim() && typeFilter === 'all' && catFilter === 'all' && subCatFilter === 'all' && sourceFilter === 'all' && polyFilter === 'all' && engineFilter === 'all' && licenseFilter === 'all' && sortMode === 'popular' && !favOnly;
  }

  function matchesBaseFilters(item) {
    if (favOnly && !favorites.has(item.id)) return false;
    if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
    if (polyFilter !== 'all' && item.polyTier !== polyFilter) return false;
    if (engineFilter !== 'all' && !(item.engines || []).includes(engineFilter)) return false;
    if (licenseFilter === 'cc0' && !item.strictCC0) return false;
    if (licenseFilter === 'commercial' && !item.strictCC0 && item.licenseTier !== 'custom-cc0') return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const hay = [
      item.nameZh, item.nameEn, item.descZh, item.descEn,
      item.source, item.categoryZh, item.categoryEn, itemTaxText(item),
      ...(item.tagsZh || []), ...(item.tagsEn || []), ...(item.formats || [])
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function getFiltered() {
    const filtered = catalog.filter((item) => {
      if (!matchesBaseFilters(item)) return false;
      const sec = item.section || item.type;
      if (typeFilter !== 'all' && sec !== typeFilter) return false;
      if (catFilter !== 'all' && item.catKey !== catFilter) return false;
      if (subCatFilter !== 'all' && item.subCatKey !== subCatFilter) return false;
      return true;
    });

    if (sortMode === 'newest') {
      return [...filtered].sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')) || (b.popularity || 0) - (a.popularity || 0));
    }
    if (sortMode === 'lowpoly') {
      const rank = (item) => {
        if (typeof item.polycount === 'number' && item.polycount > 0) return item.polycount;
        if (item.polyTier === 'low') return 2500;
        if (item.polyTier === 'mid') return 15000;
        return 9999999;
      };
      return [...filtered].sort((a, b) => rank(a) - rank(b) || (b.popularity || 0) - (a.popularity || 0));
    }
    return filtered;
  }

  function applyCopy() {
    const t = COPY[lang];
    const basePrefix = document.documentElement.dataset.basePrefix || './';
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };

    const si = $('searchInput');
    const totalAssets = catalog.length || 2075;
    const totalSources = new Set(catalog.map((x) => x.source).filter(Boolean)).size || 14;
    if (si) si.placeholder = t.searchPh(totalAssets);

    set('lblHome', t.home);
    set('lblCollections', t.collections);
    set('lblAiTools', t.aiTools);
    set('lblCC0Free', t.cc0Verified);
    set('lblFavs', t.favorites);
    set('btnLang', t.langBtn);

    set('heroDate', t.heroDate);
    set('heroTitle', t.heroTitle);
    set('heroSub', t.heroSub(totalAssets, totalSources));
    set('heroCta', t.heroCta);
    set('col1Date', t.col1Date);
    set('col1Title', t.col1Title);
    set('col2Date', t.col2Date);
    set('col2Title', t.col2Title);
    set('col3Date', t.col3Date);
    set('col3Title', t.col3Title);

    const ann = $('announcementText');
    if (ann) ann.innerHTML = t.bannerHtml.replace('ABOUT_LINK', `${basePrefix}about/`);

    const selType = $('selType');
    if (selType) {
      const opts = [
        ['all', t.allTypes],
        ['model', t.models],
        ['plant', t.plants],
        ['kit', t.kits],
        ['character', t.chars],
        ['texture', t.surfaces]
      ];
      opts.forEach(([val, text], idx) => {
        if (selType.options[idx]) {
          selType.options[idx].value = val;
          selType.options[idx].textContent = text;
        }
      });
    }
    const selPoly = $('selPoly');
    if (selPoly) {
      selPoly.options[0].textContent = t.allPolys;
      selPoly.options[1].textContent = t.polyLow;
      selPoly.options[2].textContent = t.polyMid;
      selPoly.options[3].textContent = t.polyHigh;
    }
    const selLic = $('selLicense');
    if (selLic) {
      selLic.options[0].textContent = t.allLicenses;
      selLic.options[1].textContent = t.onlyCC0;
      if (selLic.options[2]) selLic.options[2].textContent = t.commercialSafe;
    }
    const selEng = $('selEngine');
    if (selEng) selEng.options[0].textContent = t.allEngines;
    const selSrc = $('selSource');
    if (selSrc) selSrc.options[0].textContent = t.allSources;
    const selSort = $('selSort');
    if (selSort) {
      selSort.options[0].textContent = t.sortPopular;
      selSort.options[1].textContent = t.sortNewest;
      selSort.options[2].textContent = t.sortLowpoly;
    }

    // Translate static detail / category / AI pages that carry bilingual data attributes
    document.querySelectorAll('[data-zh][data-en]').forEach((el) => {
      el.textContent = lang === 'zh' ? el.dataset.zh : el.dataset.en;
    });
  }

  function computeTaxonomyCounts() {
    const secCounts = new Map();
    const catCounts = new Map();
    const subCounts = new Map();
    for (const item of catalog) {
      const sec = item.section || item.type;
      secCounts.set(sec, (secCounts.get(sec) || 0) + 1);
      if (item.catKey) {
        const ck = `${sec}:${item.catKey}`;
        catCounts.set(ck, (catCounts.get(ck) || 0) + 1);
        if (item.subCatKey) {
          const sk = `${ck}:${item.subCatKey}`;
          subCounts.set(sk, (subCounts.get(sk) || 0) + 1);
        }
      }
    }
    return { secCounts, catCounts, subCounts };
  }

  function renderSidebar() {
    const sub = $('sidebarSubtree');
    if (!sub) return;
    const t = COPY[lang];

    if ($('navHomeCount')) $('navHomeCount').textContent = catalog.length.toLocaleString();
    if ($('navCC0Count')) $('navCC0Count').textContent = catalog.filter((x) => x.strictCC0).length.toLocaleString();
    if ($('navFavCount')) $('navFavCount').textContent = favorites.size;

    const { secCounts, catCounts } = computeTaxonomyCounts();
    const sections = taxonomy.length > 0 ? taxonomy : [
      { key: 'model', en: t.models, zh: t.models, categories: [] },
      { key: 'plant', en: t.plants, zh: t.plants, categories: [] },
      { key: 'kit', en: t.kits, zh: t.kits, categories: [] },
      { key: 'character', en: t.chars, zh: t.chars, categories: [] },
      { key: 'texture', en: t.surfaces, zh: t.surfaces, categories: [] }
    ];

    sub.innerHTML = '';
    const caretSvg = '<svg class="sub-caret" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';

    sections.forEach((sec) => {
      const hasCats = (sec.categories || []).length > 0;
      const isExpanded = hasCats && expandedSections.has(sec.key);
      const isSecActive = typeFilter === sec.key;
      const secCount = secCounts.get(sec.key) || 0;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sub-item ${isSecActive ? 'active' : ''} ${isExpanded ? 'expanded' : ''}`;
      btn.innerHTML = `
        <span class="sub-item-left">${hasCats ? caretSvg : '<span style="width:11px;display:inline-block"></span>'}<span>${lbl(sec)}</span></span>
        <span class="sub-count">${secCount.toLocaleString()}</span>
      `;
      btn.onclick = () => {
        favOnly = false;
        sourceFilter = 'all';
        if (typeFilter === sec.key && catFilter === 'all' && subCatFilter === 'all') {
          // Clicking the already-selected top section toggles it closed and returns to All
          expandedSections.delete(sec.key);
          typeFilter = 'all';
        } else {
          typeFilter = sec.key;
          catFilter = 'all';
          subCatFilter = 'all';
          if (hasCats) {
            expandedSections = new Set([sec.key]);
          } else {
            expandedSections.clear();
          }
        }
        syncSelects();
        visibleCount = PAGE_SIZE;
        if (!hasCats) $('sidebar')?.classList.remove('mobile-open');
        renderSidebar();
        renderGallery();
      };
      sub.appendChild(btn);

      if (isExpanded) {
        const branch = document.createElement('div');
        branch.className = 'sub-branch';
        sec.categories.forEach((cat) => {
          const cnt = catCounts.get(`${sec.key}:${cat.key}`) || 0;
          if (cnt === 0) return;
          const cBtn = document.createElement('button');
          cBtn.type = 'button';
          const isCatAct = typeFilter === sec.key && catFilter === cat.key;
          cBtn.className = `sub-cat-btn ${isCatAct ? 'active' : ''}`;
          cBtn.innerHTML = `<span>${lbl(cat)}</span><span class="sub-count">${cnt}</span>`;
          cBtn.onclick = () => {
            favOnly = false;
            sourceFilter = 'all';
            typeFilter = sec.key;
            if (catFilter === cat.key) {
              catFilter = 'all';
              subCatFilter = 'all';
            } else {
              catFilter = cat.key;
              subCatFilter = 'all';
            }
            expandedSections = new Set([sec.key]);
            syncSelects();
            visibleCount = PAGE_SIZE;
            $('sidebar')?.classList.remove('mobile-open');
            renderSidebar();
            renderGallery();
          };
          branch.appendChild(cBtn);
        });
        sub.appendChild(branch);
      }
    });

    // HDRIs (Soon) — stays disabled as requested
    const hdriBtn = document.createElement('button');
    hdriBtn.type = 'button';
    hdriBtn.className = 'sub-item soon';
    hdriBtn.innerHTML = `<span class="sub-item-left"><span style="width:11px;display:inline-block"></span><span>${t.hdriSoon}</span></span>`;
    sub.appendChild(hdriBtn);

    $('navHomeBtn')?.classList.toggle('active', isHomeView());
    $('navCC0Btn')?.classList.toggle('active', licenseFilter === 'cc0' && !favOnly);
    $('navFavBtn')?.classList.toggle('active', favOnly);

    const lblSrc = $('lblSources');
    if (lblSrc) lblSrc.textContent = lang === 'zh' ? '精選來源' : 'Featured Sources';

    const srcBox = $('sidebarSources');
    if (srcBox) {
      const sourceCounts = new Map();
      catalog.forEach((x) => {
        if (!x.source) return;
        sourceCounts.set(x.source, (sourceCounts.get(x.source) || 0) + 1);
      });
      const sortedSources = [...sourceCounts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      srcBox.innerHTML = '';
      sortedSources.forEach(([src, cnt]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `nav-row ${sourceFilter === src ? 'active' : ''}`;
        btn.style.padding = '7px 16px';
        btn.innerHTML = `<span style="font-size:12.5px">${src}</span><span class="nav-count">${cnt}</span>`;
        btn.onclick = () => {
          favOnly = false;
          typeFilter = 'all';
          catFilter = 'all';
          subCatFilter = 'all';
          sourceFilter = sourceFilter === src ? 'all' : src;
          syncSelects();
          visibleCount = PAGE_SIZE;
          $('sidebar')?.classList.remove('mobile-open');
          renderSidebar();
          renderGallery();
        };
        srcBox.appendChild(btn);
      });
    }
  }

  function syncSelects() {
    if ($('selType')) $('selType').value = typeFilter;
    if ($('selPoly')) $('selPoly').value = polyFilter;
    if ($('selLicense')) $('selLicense').value = licenseFilter;
    if ($('selEngine')) $('selEngine').value = engineFilter;
    if ($('selSource')) $('selSource').value = sourceFilter;
    if ($('selSort')) $('selSort').value = sortMode;
  }

  function renderSubcatBar() {
    const bar = $('subcatBar');
    if (!bar) return;
    const t = COPY[lang];

    if (typeFilter === 'all' || favOnly) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const sec = getSecObj(typeFilter);
    if (!sec || !sec.categories || sec.categories.length === 0) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    // Count items respecting active search / license / engine / poly / source filters
    const baseMatched = catalog.filter((item) => matchesBaseFilters(item) && (item.section || item.type) === typeFilter);
    bar.innerHTML = '';

    if (catFilter === 'all') {
      // Level-2 Megascans category pills right above grid (great for quick scanning & mobile)
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'subcat-pill active';
      allBtn.innerHTML = `<span>${t.allPrefix} ${lbl(sec)}</span><span class="subcat-count">${baseMatched.length}</span>`;
      bar.appendChild(allBtn);

      let added = 0;
      sec.categories.forEach((cat) => {
        const cnt = baseMatched.filter((x) => x.catKey === cat.key).length;
        if (cnt === 0) return;
        added++;
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'subcat-pill';
        pill.innerHTML = `<span>${lbl(cat)}</span><span class="subcat-count">${cnt}</span>`;
        pill.onclick = () => {
          catFilter = cat.key;
          subCatFilter = 'all';
          expandedSections = new Set([typeFilter]);
          visibleCount = PAGE_SIZE;
          renderSidebar();
          renderGallery();
        };
        bar.appendChild(pill);
      });
      bar.classList.toggle('hidden', added === 0);
      return;
    }

    // Level-3 fine-grained Megascans subcategory pills inside the selected Category!
    const cat = getCatObj(typeFilter, catFilter);
    const subs = cat?.subs || [];
    if (!cat || subs.length === 0) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }

    const catMatched = baseMatched.filter((x) => x.catKey === catFilter);
    const allCatBtn = document.createElement('button');
    allCatBtn.type = 'button';
    allCatBtn.className = `subcat-pill ${subCatFilter === 'all' ? 'active' : ''}`;
    allCatBtn.innerHTML = `<span>${t.allPrefix} ${lbl(cat)}</span><span class="subcat-count">${catMatched.length}</span>`;
    allCatBtn.onclick = () => {
      subCatFilter = 'all';
      visibleCount = PAGE_SIZE;
      renderGallery();
    };
    bar.appendChild(allCatBtn);

    let added = 0;
    subs.forEach((sub) => {
      const cnt = catMatched.filter((x) => x.subCatKey === sub.key).length;
      if (cnt === 0) return;
      added++;
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `subcat-pill ${subCatFilter === sub.key ? 'active' : ''}`;
      pill.innerHTML = `<span>${lbl(sub)}</span><span class="subcat-count">${cnt}</span>`;
      pill.onclick = () => {
        subCatFilter = subCatFilter === sub.key ? 'all' : sub.key;
        visibleCount = PAGE_SIZE;
        renderGallery();
      };
      bar.appendChild(pill);
    });
    bar.classList.toggle('hidden', added === 0);
  }

  function renderGalleryHeading() {
    const h = $('galleryTitle');
    if (!h) return;
    const t = COPY[lang];
    h.innerHTML = '';

    if (favOnly) {
      h.textContent = t.favorites;
      return;
    }
    if (sourceFilter !== 'all') {
      h.textContent = sourceFilter;
      return;
    }
    if (typeFilter === 'all') {
      h.textContent = t.latestTitle;
      return;
    }

    const sec = getSecObj(typeFilter);
    const secLabel = sec ? lbl(sec) : typeFilter;

    if (catFilter === 'all') {
      h.textContent = secLabel;
      return;
    }

    const cat = getCatObj(typeFilter, catFilter);
    const catLabel = cat ? lbl(cat) : catFilter;

    const secBtn = document.createElement('button');
    secBtn.type = 'button';
    secBtn.className = 'gallery-crumb-btn';
    secBtn.textContent = secLabel;
    secBtn.onclick = () => {
      catFilter = 'all';
      subCatFilter = 'all';
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    };
    h.appendChild(secBtn);

    const sep1 = document.createElement('span');
    sep1.className = 'gallery-crumb-sep';
    sep1.textContent = '/';
    h.appendChild(sep1);

    if (subCatFilter === 'all') {
      const cur = document.createElement('span');
      cur.textContent = catLabel;
      h.appendChild(cur);
      return;
    }

    const catBtn = document.createElement('button');
    catBtn.type = 'button';
    catBtn.className = 'gallery-crumb-btn';
    catBtn.textContent = catLabel;
    catBtn.onclick = () => {
      subCatFilter = 'all';
      visibleCount = PAGE_SIZE;
      renderGallery();
    };
    h.appendChild(catBtn);

    const sep2 = document.createElement('span');
    sep2.className = 'gallery-crumb-sep';
    sep2.textContent = '/';
    h.appendChild(sep2);

    const sub = getSubObj(typeFilter, catFilter, subCatFilter);
    const curSub = document.createElement('span');
    curSub.textContent = sub ? lbl(sub) : subCatFilter;
    h.appendChild(curSub);
  }

  function renderActiveChips() {
    const box = $('activeChips');
    if (!box) return;
    const t = COPY[lang];
    const chips = [];

    if (query.trim()) chips.push({ label: `"${query.trim()}"`, clear: () => { query = ''; if ($('searchInput')) $('searchInput').value = ''; } });
    if (favOnly) chips.push({ label: t.favorites, clear: () => { favOnly = false; } });
    if (typeFilter !== 'all') {
      const sec = getSecObj(typeFilter);
      chips.push({ label: sec ? lbl(sec) : typeFilter, clear: () => { typeFilter = 'all'; catFilter = 'all'; subCatFilter = 'all'; expandedSections.clear(); } });
    }
    if (catFilter !== 'all') {
      const cat = getCatObj(typeFilter, catFilter);
      chips.push({ label: cat ? lbl(cat) : catFilter, clear: () => { catFilter = 'all'; subCatFilter = 'all'; } });
    }
    if (subCatFilter !== 'all') {
      const sub = getSubObj(typeFilter, catFilter, subCatFilter);
      chips.push({ label: sub ? lbl(sub) : subCatFilter, clear: () => { subCatFilter = 'all'; } });
    }
    if (sourceFilter !== 'all') chips.push({ label: sourceFilter, clear: () => { sourceFilter = 'all'; } });
    if (polyFilter !== 'all') {
      const map = { low: t.polyLow, mid: t.polyMid, high: t.polyHigh };
      chips.push({ label: map[polyFilter] || polyFilter, clear: () => { polyFilter = 'all'; } });
    }
    if (engineFilter !== 'all') chips.push({ label: engineFilter, clear: () => { engineFilter = 'all'; } });
    if (licenseFilter !== 'all') {
      chips.push({ label: licenseFilter === 'cc0' ? t.onlyCC0 : t.commercialSafe, clear: () => { licenseFilter = 'all'; } });
    }
    if (sortMode !== 'popular') {
      chips.push({ label: sortMode === 'newest' ? t.sortNewest : t.sortLowpoly, clear: () => { sortMode = 'popular'; } });
    }

    if (chips.length === 0) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }

    box.classList.remove('hidden');
    box.innerHTML = '';
    chips.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip';
      btn.innerHTML = `<span>${c.label}</span><span style="opacity:.65">×</span>`;
      btn.onclick = () => {
        c.clear();
        syncSelects();
        visibleCount = PAGE_SIZE;
        renderSidebar();
        renderGallery();
      };
      box.appendChild(btn);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'filter-chip-clear';
    resetBtn.textContent = t.clearAll;
    resetBtn.onclick = () => {
      typeFilter = 'all'; catFilter = 'all'; subCatFilter = 'all'; sourceFilter = 'all';
      polyFilter = 'all'; engineFilter = 'all'; licenseFilter = 'all';
      sortMode = 'popular'; favOnly = false; query = ''; expandedSections.clear();
      if ($('searchInput')) $('searchInput').value = '';
      syncSelects();
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    };
    box.appendChild(resetBtn);
  }

  function renderGallery() {
    const grid = $('assetGrid');
    if (!grid) return;
    const t = COPY[lang];
    const basePrefix = document.documentElement.dataset.basePrefix || './';
    const items = getFiltered();
    const slice = items.slice(0, visibleCount);

    writeStateToUrl();
    renderGalleryHeading();
    renderSubcatBar();
    renderActiveChips();

    // Show cinematic Hero + 3 Photographic Collections on Home (just like classic Megascans!)
    const showShowcase = isHomeView();
    $('homeShowcase')?.classList.toggle('hidden', !showShowcase);
    $('btnClearSearch')?.classList.toggle('hidden', !query.trim());

    if ($('galleryCount')) $('galleryCount').textContent = t.countFmt(slice.length, items.length);

    grid.innerHTML = '';

    if (items.length === 0) {
      $('loadMoreWrap')?.classList.add('hidden');
      renderEmptyAi();
      return;
    }

    $('emptyFunnel')?.classList.add('hidden');

    const frag = document.createDocumentFragment();
    slice.forEach((item) => {
      const tile = document.createElement('div');
      tile.className = `asset-tile ${selectedId === item.id ? 'selected' : ''}`;
      const title = lang === 'zh' ? item.nameZh : item.nameEn;
      const fallbackSrc = getCuratedFallbackImg(item, basePrefix);
      const thumbSrc = item.thumbnailUrl || fallbackSrc;
      const isFaved = favorites.has(item.id);
      const polyTxt = item.polycount ? `${item.polycount.toLocaleString()} tris` : (item.maxRes || 'CC0');
      const isCustom = !item.strictCC0 && item.licenseTier === 'custom-cc0';
      const badgeLabel = item.strictCC0 ? 'CC0' : (isCustom ? t.badgeCustom : t.badgeMixed);

      tile.innerHTML = `
        <img src="${thumbSrc}" alt="${title.replace(/"/g, '&quot;')}" loading="lazy" decoding="async" />
        <div class="tile-overlay">
          <div class="tile-top-bar">
            <span class="${item.strictCC0 ? 'tile-dot-safe' : 'tile-dot-warn'}">${badgeLabel}</span>
            <button type="button" class="tile-fav-btn ${isFaved ? 'faved' : ''}" aria-label="Favorite">${isFaved ? '♥' : '♡'}</button>
          </div>
          <div>
            <div class="tile-caption-name">${title}</div>
            <div class="tile-caption-sub mono">${item.source} · ${polyTxt}</div>
          </div>
        </div>
      `;

      const tileImg = tile.querySelector('img');
      if (tileImg && item.thumbnailUrl) {
        tileImg.addEventListener('error', () => {
          tileImg.src = fallbackSrc;
        }, { once: true });
      }

      const favBtn = tile.querySelector('.tile-fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (favorites.has(item.id)) favorites.delete(item.id);
        else favorites.add(item.id);
        saveFavs();
        favBtn.classList.toggle('faved', favorites.has(item.id));
        favBtn.textContent = favorites.has(item.id) ? '♥' : '♡';
        if (favOnly) renderGallery();
      });

      tile.addEventListener('click', () => {
        selectedId = item.id;
        document.querySelectorAll('.asset-tile.selected').forEach((el) => el.classList.remove('selected'));
        tile.classList.add('selected');
        openInspector(item);
      });

      frag.appendChild(tile);
    });
    grid.appendChild(frag);

    const rem = items.length - slice.length;
    if ($('loadMoreWrap') && $('btnLoadMore')) {
      $('loadMoreWrap').classList.toggle('hidden', rem <= 0);
      if (rem > 0) $('btnLoadMore').textContent = t.loadMore(rem);
    }
  }

  function pickPartnerRecommendations(ctx, limit = 2) {
    const list = affiliates?.recommendations || [];
    if (!list.length) return [];
    const scored = list.map((rec) => {
      const m = rec.match || {};
      let score = 0;
      if (ctx.guideSlug && Array.isArray(m.guides) && m.guides.includes(ctx.guideSlug)) score += 50;
      if (ctx.catKey && Array.isArray(m.cats) && m.cats.includes(ctx.catKey)) score += 32;
      if (ctx.source && Array.isArray(m.sources) && m.sources.includes(ctx.source)) score += 28;
      if (ctx.section && Array.isArray(m.sections) && m.sections.includes(ctx.section)) score += 14;
      return { rec, score };
    }).sort((a, b) => (b.score - a.score) || ((b.rec.priority || 0) - (a.rec.priority || 0)));

    const picked = [];
    const used = new Set();
    const take = (entry) => {
      if (!entry || used.has(entry.rec.id)) return;
      used.add(entry.rec.id);
      picked.push(entry.rec);
    };

    if (scored[0]) take(scored[0]);
    if (limit >= 2) {
      const firstPartner = picked[0]?.partner;
      const altPartner = firstPartner === 'cgboost' ? 'superhive' : 'cgboost';
      const bestAlt = scored.find((x) => !used.has(x.rec.id) && x.rec.partner === altPartner && x.score > 0)
        || (limit >= 3 ? scored.find((x) => !used.has(x.rec.id) && x.rec.partner === altPartner) : null);
      for (const x of scored) {
        if (picked.length >= (bestAlt ? limit - 1 : limit)) break;
        take(x);
      }
      if (bestAlt && picked.length < limit) take(bestAlt);
    }
    for (const x of scored) {
      if (picked.length >= limit) break;
      take(x);
    }
    return picked;
  }

  function renderPartnerMiniHtml(ctx, slot) {
    if (!siteConfig?.features?.showPartnerRecommendations) return '';
    const picks = pickPartnerRecommendations(ctx, 2);
    if (!picks.length) return '';
    const isZh = lang === 'zh';
    const title = isZh ? '推薦搭配的 Blender 外掛與課程' : 'Recommended Blender Add-ons & Courses';
    const disc = isZh ? (affiliates?.partnerDisclosureZh || '') : (affiliates?.partnerDisclosureEn || '');
    return `
      <div class="partner-mini">
        <div class="partner-mini-head">
          <span>${title}</span>
          <span class="mono" style="font-size:9.5px;color:#666">PARTNER</span>
        </div>
        <div class="partner-mini-list">
          ${picks.map((rec) => {
            const badgeCls = rec.isCreatorProduct ? 'creator' : (rec.partner === 'cgboost' ? 'cgboost' : '');
            const tag = isZh ? rec.tagZh : rec.tagEn;
            const pitch = isZh ? rec.pitchZh : rec.pitchEn;
            return `
            <a class="partner-mini-item" href="${rec.url}" target="_blank" rel="noopener sponsored" data-aff-partner="${rec.partner}" data-aff-id="${rec.id}" data-aff-slot="${slot}">
              <div class="partner-mini-top">
                <span class="partner-mini-name">${rec.name} ↗</span>
                <span class="partner-badge ${badgeCls}">${tag}</span>
              </div>
              <div class="partner-mini-pitch">${pitch}</div>
            </a>`;
          }).join('')}
        </div>
        ${disc ? `<div class="partner-disclosure">${disc}</div>` : ''}
      </div>`;
  }

  function openInspector(item) {
    const panel = $('inspector');
    if (!panel) return;
    const t = COPY[lang];
    const basePrefix = document.documentElement.dataset.basePrefix || './';
    const safe = Boolean(item.strictCC0);
    const isCustom = !safe && item.licenseTier === 'custom-cc0';
    const licTitle = safe ? t.licCC0 : (isCustom ? t.licCustom : t.licMixed);
    const fallbackSrc = getCuratedFallbackImg(item, basePrefix);
    const thumbSrc = item.thumbnailUrl || fallbackSrc;
    const detailUrl = `${basePrefix}asset/${item.id}/`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 2);
    const promptText = `Game-ready 3D asset inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender & Unity/Godot ready`;
    const partnerMiniHtml = renderPartnerMiniHtml({
      section: item.section || item.type,
      catKey: item.catKey || '',
      source: item.source || ''
    }, 'inspector');

    const secObj = getSecObj(item.section || item.type);
    const catObj = item.catKey ? getCatObj(item.section || item.type, item.catKey) : null;
    const subObj = (item.catKey && item.subCatKey) ? getSubObj(item.section || item.type, item.catKey, item.subCatKey) : null;
    const crumbParts = [];
    if (secObj) crumbParts.push(`<button type="button" data-jump-sec="${secObj.key}">${lbl(secObj)}</button>`);
    if (catObj) crumbParts.push(`<span>›</span><button type="button" data-jump-sec="${secObj.key}" data-jump-cat="${catObj.key}">${lbl(catObj)}</button>`);
    if (subObj) crumbParts.push(`<span>›</span><button type="button" data-jump-sec="${secObj.key}" data-jump-cat="${catObj.key}" data-jump-sub="${subObj.key}">${lbl(subObj)}</button>`);

    selectedId = item.id;
    writeStateToUrl();
    panel.classList.remove('hidden');
    panel.innerHTML = `
      <div class="inspector-head">
        <span style="font-size:12px;font-weight:700;color:#fff">${item.source}</span>
        <button id="btnCloseIns" type="button" class="collapse-btn" aria-label="Close">✕</button>
      </div>
      <div class="inspector-preview">
        <img src="${thumbSrc}" alt="${item.nameEn.replace(/"/g, '&quot;')}" />
      </div>
      <div class="inspector-body">
        <div>
          ${crumbParts.length ? `<div class="inspector-crumb">${crumbParts.join('')}</div>` : ''}
          <h2 style="margin:0 0 3px;font-size:16px;font-weight:700;color:#fff">${lang === 'zh' ? item.nameZh : item.nameEn}</h2>
          <div class="mono" style="font-size:11px;color:#7d7d7d">${item.nameEn}</div>
          <p style="margin:8px 0 0;font-size:12.5px;color:#a8a8a8">${lang === 'zh' ? item.descZh : item.descEn}</p>
        </div>

        <div class="meta-table">
          <div><div class="meta-k">Polycount</div><div class="meta-v mono">${item.polycount ? item.polycount.toLocaleString() : 'Pack'}</div></div>
          <div><div class="meta-k">Resolution</div><div class="meta-v mono">${item.maxRes || 'Stylized / PBR'}</div></div>
          <div><div class="meta-k">Formats</div><div class="meta-v mono">${(item.formats || []).slice(0, 3).join(', ')}</div></div>
          <div><div class="meta-k">Engines</div><div class="meta-v">${(item.engines || []).slice(0, 3).join(', ')}</div></div>
        </div>

        <div class="license-strip ${safe ? '' : 'warn'}">
          <div style="font-size:12px;font-weight:700;color:${safe ? 'var(--safe)' : 'var(--warn)'}">
            ${licTitle}
          </div>
          <div style="font-size:11.5px;color:#9e9e9e;margin-top:3px">${lang === 'zh' ? item.licenseNoteZh : item.licenseNoteEn}</div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px">
          <a class="pill-cta" style="width:100%" href="${item.url}" target="_blank" rel="noopener noreferrer">${t.download}</a>
          <a class="util-btn" style="display:inline-flex;align-items:center;justify-content:center;width:100%" href="${detailUrl}">${t.fullPage} →</a>
        </div>

        <div class="source-credit-note">
          <span>${t.inspectorCredit(item.source)}</span>
          <div class="credit-links">
            <a href="${basePrefix}about/">${t.aboutLink} →</a>
            <a href="${basePrefix}report/?category=broken_link&asset=${encodeURIComponent(item.id)}&url=${encodeURIComponent(item.url)}">${t.reportIssue} →</a>
          </div>
        </div>

        ${partnerMiniHtml}

        ${siteConfig?.features?.showAiTools ? `
        <div class="ai-mini-panel">
          <div style="font-size:12px;font-weight:600;color:#e0e0e0">${t.aiTitle}</div>
          <code class="prompt-code mono">${promptText}</code>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button id="btnInsCopy" type="button" class="util-btn">${t.copyPrompt}</button>
            ${featured.map((tool) => `<a class="util-btn" style="display:inline-flex;align-items:center" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">${tool.name} ↗</a>`).join('')}
          </div>
        </div>` : ''}
      </div>
    `;

    panel.querySelectorAll('[data-jump-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        favOnly = false;
        sourceFilter = 'all';
        typeFilter = btn.dataset.jumpSec || 'all';
        catFilter = btn.dataset.jumpCat || 'all';
        subCatFilter = btn.dataset.jumpSub || 'all';
        expandedSections = typeFilter !== 'all' ? new Set([typeFilter]) : new Set();
        syncSelects();
        visibleCount = PAGE_SIZE;
        renderSidebar();
        renderGallery();
      });
    });

    const insImg = panel.querySelector('.inspector-preview img');
    if (insImg && item.thumbnailUrl) {
      insImg.addEventListener('error', () => {
        insImg.src = fallbackSrc;
      }, { once: true });
    }

    $('btnCloseIns')?.addEventListener('click', () => {
      panel.classList.add('hidden');
      selectedId = null;
      document.querySelectorAll('.asset-tile.selected').forEach((el) => el.classList.remove('selected'));
      writeStateToUrl();
    });

    $('btnInsCopy')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(promptText);
      showToast(t.copied);
    });
  }

  function renderEmptyAi() {
    const box = $('emptyFunnel');
    if (!box) return;
    const t = COPY[lang];
    const q = query.trim();

    box.classList.remove('hidden');

    if (!siteConfig?.features?.showAiTools) {
      const isZh = lang === 'zh';
      const showPartners = Boolean(siteConfig?.features?.showPartnerRecommendations);
      const picks = showPartners ? pickPartnerRecommendations({
        section: typeFilter !== 'all' ? typeFilter : '',
        catKey: catFilter !== 'all' ? catFilter : ''
      }, 3) : [];
      const superhiveAddonsUrl = affiliates?.partners?.superhiveAddonsUrl || 'https://superhivemarket.com/categories/addons?ref=3924';
      const cgboostUrl = affiliates?.partners?.cgboostCoursesUrl || 'https://academy.cgboost.com/courses?affcode=206256_usrobk3z';
      const disc = isZh ? (affiliates?.partnerDisclosureZh || '') : (affiliates?.partnerDisclosureEn || '');

      box.innerHTML = `
        <h2 style="margin:0 0 6px;font-size:18px;color:#fff">${q ? t.emptyTitle(q) : (isZh ? '目前篩選條件下沒有符合的資產' : 'No assets match your current filters')}</h2>
        <p style="margin:0 0 14px;color:#9e9e9e">${isZh ? '試試改用更簡短的中英文關鍵字，或點下方按鈕重置篩選條件瀏覽全部免費 CC0 資產。' : 'Try a shorter keyword or reset your filters to browse the full zero-login CC0 catalog.'}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button id="btnResetEmpty" type="button" class="pill-cta">${t.clearAll}</button>
          ${showPartners ? `
          <a class="util-btn" style="display:inline-flex;align-items:center;padding:0 14px;height:36px" href="${superhiveAddonsUrl}" target="_blank" rel="noopener sponsored" data-aff-partner="superhive" data-aff-id="superhive-addons-browse" data-aff-slot="empty_search">${isZh ? '逛 Superhive 付費外掛庫 ↗' : 'Browse Superhive Add-ons ↗'}</a>
          <a class="util-btn" style="display:inline-flex;align-items:center;padding:0 14px;height:36px" href="${cgboostUrl}" target="_blank" rel="noopener sponsored" data-aff-partner="cgboost" data-aff-id="cgboost-courses-browse" data-aff-slot="empty_search">${isZh ? '看 CG Boost Blender 課程 ↗' : 'Explore CG Boost Courses ↗'}</a>` : ''}
        </div>
        ${picks.length ? `
        <div class="partner-grid" style="margin-top:16px">
          ${picks.map((rec) => {
            const badgeCls = rec.isCreatorProduct ? 'creator' : (rec.partner === 'cgboost' ? 'cgboost' : '');
            return `
            <a class="partner-card" href="${rec.url}" target="_blank" rel="noopener sponsored" data-aff-partner="${rec.partner}" data-aff-id="${rec.id}" data-aff-slot="empty_search">
              <div>
                <div class="partner-mini-top" style="margin-bottom:6px">
                  <strong style="font-size:13.5px;color:#f3f3f3">${rec.name}</strong>
                  <span class="partner-badge ${badgeCls}">${isZh ? rec.tagZh : rec.tagEn}</span>
                </div>
                <div class="partner-mini-pitch">${isZh ? rec.pitchZh : rec.pitchEn}</div>
              </div>
              <div class="partner-card-cta">${isZh ? rec.ctaZh : rec.ctaEn}</div>
            </a>`;
          }).join('')}
        </div>
        ${disc ? `<div class="partner-disclosure" style="margin-top:10px">${disc}</div>` : ''}` : ''}
      `;
      $('btnResetEmpty')?.addEventListener('click', () => {
        typeFilter = 'all'; catFilter = 'all'; subCatFilter = 'all'; sourceFilter = 'all';
        polyFilter = 'all'; engineFilter = 'all'; licenseFilter = 'all';
        sortMode = 'popular'; favOnly = false; query = ''; expandedSections.clear();
        if ($('searchInput')) $('searchInput').value = '';
        syncSelects();
        visibleCount = PAGE_SIZE;
        renderSidebar();
        renderGallery();
      });
      return;
    }

    const qPrompt = q || (lang === 'zh' ? '客製遊戲道具' : 'custom game prop');
    const promptText = `Game-ready 3D asset of "${qPrompt}", clean quad topology, PBR textures (albedo, normal, roughness), neutral studio lighting, centered pivot, Blender & Unity/Godot ready`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 3);

    box.innerHTML = `
      <h2 style="margin:0 0 6px;font-size:18px;color:#fff">${t.emptyTitle(qPrompt)}</h2>
      <p style="margin:0 0 12px;color:#9e9e9e">${t.emptySub}</p>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#111;padding:10px 12px;border-radius:4px">
        <code class="mono" style="font-size:12px;color:#e0e0e0;word-break:break-word">${promptText}</code>
        <button id="btnCopyEmpty" type="button" class="util-btn" style="flex-shrink:0">${t.copyPrompt}</button>
      </div>
      <div class="tool-grid">
        ${featured.map((tool) => `
          <a class="tool-card" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
            <div>
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                <strong>${tool.name}</strong>
                <span class="mono" style="font-size:11px;color:#888">${tool.price}</span>
              </div>
              <div style="font-size:12px;color:#9a9a9a">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--cyan)">${t.tryFree}</div>
          </a>
        `).join('')}
      </div>
    `;
    $('btnCopyEmpty')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(promptText);
      showToast(t.copied);
    });
  }

  function initAiToolsPage() {
    const tbody = $('aiPageTableBody');
    if (!tbody || !affiliates) return;
    let useCase = 'all';

    const renderAi = () => {
      const chips = $('aiUseCaseChips');
      const labels = lang === 'zh'
        ? { all: '全部比較', game: '獨立遊戲低面數', blender: 'Blender 貼圖 / 底模', rig: '角色自動綁骨', hero: '寫實高精細主角', free: '先免費用免費額度' }
        : { all: 'Compare All', game: 'Indie Game Props', blender: 'Blender / PBR', rig: 'Auto-Rigging', hero: 'Hero Sculpt Detail', free: 'Free Credits First' };

      if (chips) {
        chips.innerHTML = '';
        Object.entries(labels).forEach(([k, v]) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = useCase === k ? 'pill-cta' : 'util-btn';
          b.style.padding = '6px 14px';
          b.textContent = v;
          b.onclick = () => { useCase = k; renderAi(); };
          chips.appendChild(b);
        });
      }

      const list = useCase === 'all'
        ? affiliates.tools
        : affiliates.tools.filter((tool) => (tool.bestFor || []).includes(useCase));

      tbody.innerHTML = list.map((tool) => `
        <tr>
          <td><strong>${tool.name}</strong></td>
          <td>
            <div style="font-weight:600;margin-bottom:2px;color:#fff">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            <div style="font-size:12px;color:#9a9a9a">${lang === 'zh' ? tool.strengthZh : tool.strengthEn}</div>
          </td>
          <td style="font-size:12px;color:#9a9a9a">${lang === 'zh' ? tool.freeTierZh : tool.freeTierEn}</td>
          <td class="mono" style="white-space:nowrap">${tool.price}</td>
          <td class="mono" style="font-size:11px;color:#8a8a8a">${tool.formats.join(' / ')}</td>
          <td style="white-space:nowrap">
            <a class="pill-cta" style="padding:7px 15px" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
              ${lang === 'zh' ? '免費試用 →' : 'Try Tool →'}
            </a>
          </td>
        </tr>
      `).join('');
    };

    renderAi();
    window.__rerenderAi = renderAi;
  }

  async function boot() {
    const basePrefix = document.documentElement.dataset.basePrefix || './';

    try {
      const [affRes, cfgRes] = await Promise.all([
        fetch(`${basePrefix}data/affiliates.json`),
        fetch(`${basePrefix}data/site.json`)
      ]);
      if (affRes.ok) affiliates = await affRes.json();
      if (cfgRes.ok) siteConfig = await cfgRes.json();

      if ($('assetGrid')) {
        const catRes = await fetch(`${basePrefix}data/catalog.json`);
        if (catRes.ok) {
          const data = await catRes.json();
          catalog = data.items || [];
          taxonomy = data.taxonomy || [];
          legacyAliases = data.legacyAliases || {};
          buildTaxonomyIndex();
        }
      }
    } catch (err) {
      console.error('Load error:', err);
    }

    readStateFromUrl();
    applyCopy();
    syncSelects();
    renderSidebar();
    renderGallery();
    initAiToolsPage();

    if (selectedId && $('assetGrid')) {
      const deepItem = catalog.find((x) => x.id === selectedId);
      if (deepItem) openInspector(deepItem);
      else selectedId = null;
    }

    $('btnLang')?.addEventListener('click', () => {
      lang = lang === 'zh' ? 'en' : 'zh';
      applyCopy();
      renderSidebar();
      renderGallery();
      if (selectedId) {
        const found = catalog.find((x) => x.id === selectedId);
        if (found) openInspector(found);
      }
      if (window.__rerenderAi) window.__rerenderAi();
    });

    $('btnCollapseSidebar')?.addEventListener('click', () => {
      if (window.innerWidth <= 860) $('sidebar')?.classList.remove('mobile-open');
      else $('sidebar')?.classList.toggle('collapsed');
    });

    $('btnExpandSidebar')?.addEventListener('click', () => {
      if (window.innerWidth <= 860) $('sidebar')?.classList.toggle('mobile-open');
      else $('sidebar')?.classList.remove('collapsed');
    });

    $('btnCloseBanner')?.addEventListener('click', () => {
      $('announcementBar')?.classList.add('hidden');
    });

    const resetToHome = () => {
      typeFilter = 'all'; catFilter = 'all'; subCatFilter = 'all'; sourceFilter = 'all';
      polyFilter = 'all'; engineFilter = 'all'; licenseFilter = 'all';
      sortMode = 'popular'; favOnly = false; query = ''; expandedSections.clear();
      if ($('searchInput')) $('searchInput').value = '';
      syncSelects();
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    };

    $('navHomeBtn')?.addEventListener('click', resetToHome);
    $('navCC0Btn')?.addEventListener('click', () => {
      favOnly = false;
      licenseFilter = licenseFilter === 'cc0' ? 'all' : 'cc0';
      syncSelects();
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    });
    $('navFavBtn')?.addEventListener('click', () => {
      favOnly = !favOnly;
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    });

    $('searchInput')?.addEventListener('input', (e) => {
      query = e.target.value;
      visibleCount = PAGE_SIZE;
      renderGallery();
    });

    $('btnClearSearch')?.addEventListener('click', () => {
      query = '';
      if ($('searchInput')) $('searchInput').value = '';
      renderGallery();
    });

    $('selType')?.addEventListener('change', (e) => {
      typeFilter = e.target.value;
      catFilter = 'all';
      subCatFilter = 'all';
      expandedSections = typeFilter !== 'all' ? new Set([typeFilter]) : new Set();
      visibleCount = PAGE_SIZE;
      renderSidebar();
      renderGallery();
    });
    $('selPoly')?.addEventListener('change', (e) => { polyFilter = e.target.value; visibleCount = PAGE_SIZE; renderGallery(); });
    $('selLicense')?.addEventListener('change', (e) => { licenseFilter = e.target.value; visibleCount = PAGE_SIZE; renderSidebar(); renderGallery(); });
    $('selEngine')?.addEventListener('change', (e) => { engineFilter = e.target.value; visibleCount = PAGE_SIZE; renderGallery(); });
    $('selSource')?.addEventListener('change', (e) => { sourceFilter = e.target.value; visibleCount = PAGE_SIZE; renderSidebar(); renderGallery(); });
    $('selSort')?.addEventListener('change', (e) => { sortMode = e.target.value; visibleCount = PAGE_SIZE; renderGallery(); });
    $('btnLoadMore')?.addEventListener('click', () => { visibleCount += PAGE_SIZE; renderGallery(); });

    document.addEventListener('keydown', (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
        const si = $('searchInput');
        if (si) {
          e.preventDefault();
          si.focus();
          si.select();
        }
      } else if (e.key === 'Escape' && selectedId) {
        $('inspector')?.classList.add('hidden');
        selectedId = null;
        document.querySelectorAll('.asset-tile.selected').forEach((el) => el.classList.remove('selected'));
        writeStateToUrl();
      }
    });

    document.querySelectorAll('[data-collection]').forEach((el) => {
      el.addEventListener('click', () => {
        const c = el.dataset.collection;
        typeFilter = 'all'; catFilter = 'all'; subCatFilter = 'all'; sourceFilter = 'all'; polyFilter = 'all'; favOnly = false;
        if (c === 'hero') { typeFilter = 'model'; catFilter = 'industrial'; }
        else if (c === 'blender') { typeFilter = 'character'; }
        else if (c === 'gamekits') { typeFilter = 'kit'; }
        else if (c === 'nature') { typeFilter = 'texture'; }
        expandedSections = typeFilter !== 'all' ? new Set([typeFilter]) : new Set();
        syncSelects();
        visibleCount = PAGE_SIZE;
        renderSidebar();
        renderGallery();
      });
    });

    // Lightweight GA4 event tracking (no-op if GA4 is absent or blocked)
    const trackEvent = (name, params) => {
      try {
        if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
      } catch (_) {}
    };

    document.addEventListener('click', (e) => {
      const link = e.target?.closest?.('a[href]');
      if (link) {
        const rel = link.getAttribute('rel') || '';
        if (rel.includes('sponsored')) {
          trackEvent('affiliate_tool_click', {
            partner: link.dataset.affPartner || 'partner',
            item_id: link.dataset.affId || '',
            slot: link.dataset.affSlot || window.location.pathname,
            tool_name: (link.textContent || '').trim().slice(0, 80),
            destination_url: link.href
          });
          return;
        }
        if (link.classList.contains('pill-cta') && link.target === '_blank') {
          trackEvent('asset_download_click', {
            asset_id: selectedId || window.location.pathname,
            destination_url: link.href
          });
          return;
        }
      }
      const btn = e.target?.closest?.('#btnInsCopy, #btnCopyEmpty');
      if (btn) {
        trackEvent('copy_ai_prompt', { asset_id: selectedId || 'empty_search' });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
