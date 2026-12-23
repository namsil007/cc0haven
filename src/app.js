(function () {
  const PAGE_SIZE = 36;
  let catalog = [];
  let affiliates = null;
  let siteConfig = null;
  let lang = document.documentElement.dataset.defaultLang || 'en';
  let typeFilter = 'all';
  let catFilter = 'all';
  let sourceFilter = 'all';
  let polyFilter = 'all';
  let engineFilter = 'all';
  let licenseFilter = 'all';
  let sortMode = 'popular';
  let favOnly = false;
  let query = '';
  let visibleCount = PAGE_SIZE;
  let selectedId = null;
  let favorites = new Set(JSON.parse(localStorage.getItem('cc0haven_favs') || '[]'));

  const $ = (id) => document.getElementById(id);

  const CAT_GROUPS = [
    { key: 'nature', zh: '自然與植物', en: '3D Plants & Nature', match: ['nature', 'plants', 'trees', 'grass', 'fern', 'flower', '自然', '植物', '森林', '草叢', '樹木'] },
    { key: 'furniture', zh: '家具與室內', en: 'Furniture', match: ['furniture', 'seating', 'chair', 'table', 'sofa', 'desk', 'interior', '家具', '椅子', '沙發', '室內'] },
    { key: 'props', zh: '場景道具', en: 'Props', match: ['props', 'decorative', 'tools', 'containers', 'kitchen', 'books', 'barrel', 'lantern', 'food', 'drinks', 'industrial', '道具', '裝飾', '書籍', '食物', '飲料', '工業'] },
    { key: 'weapons_scifi', zh: '武器與科幻', en: 'Weapons & Sci-Fi', match: ['weapon', 'gun', 'melee', 'firearm', 'scifi', 'sci-fi', 'electronic', 'gadget', 'sword', 'knife', 'axe', 'katana', 'rifle', 'space', 'spaceship', 'blaster', 'cyberpunk', '武器', '科幻', '槍械', '冷兵器', '電子', '科技', '刀劍', '太空', '賽博龐克'] },
    { key: 'museum_scans', zh: '雕像與博物館', en: 'Sculptures & Museum', match: ['museum', 'sculpture', 'statue', 'fossil', 'artifact', 'smithsonian', '雕像', '博物館', '化石', '文物', '史密森尼'] },
    { key: 'rocks', zh: '岩石與地形', en: 'Rocks & Ground', match: ['rocks', 'boulder', 'stone', 'cliff', 'ground', '岩石', '巨石', '地形'] },
    { key: 'architecture', zh: '建築與地牢', en: 'Architecture', match: ['architecture', 'dungeon', 'city', 'building', 'modular', 'factory', 'medieval', 'castle', 'village', 'town', 'graveyard', '建築', '地牢', '城市', '模組化', '中世紀', '城堡', '村莊', '墓園'] }
  ];

  const COPY = {
    zh: {
      searchPh: (n) => `搜尋 ${n} 筆 3D 資產（按 / 快速搜尋：椅子、地牢、武器、chair...）`,
      home: '首頁',
      models: '3D 模型',
      kits: '遊戲套件',
      chars: '角色綁骨',
      surfaces: 'PBR 材質與貼圖',
      hdriSoon: 'HDRI 光照 (籌備中)',
      collections: '精選主題',
      aiTools: 'AI 3D 工具比較',
      cc0Verified: '100% 真 CC0',
      favorites: '我的收藏',
      bannerHtml: '免費 CC0 庫找不到剛好要的模型？ <a href="AI_LINK">查看 2026 AI 3D 生成工具比較表 →</a>',
      heroDate: '2026 年 12 月 · 免登入直載 CC0',
      heroTitle: '工業場景與 3D 道具 VOL. 1',
      heroSub: (n) => `全站免註冊登入、可商用免署名，為 Blender、Unity、Godot 整理的 ${n} 筆免費 3D 模型與 PBR 材質。`,
      heroCta: '瀏覽精選資產',
      col1Date: 'BLENDER 專用 · 900+ 底模',
      col1Title: '四邊面雕刻底模',
      col2Date: 'UNITY / GODOT · 低面數',
      col2Title: '獨立遊戲模組套件',
      col3Date: 'POLY HAVEN · AMBIENTCG · 8K',
      col3Title: '無縫 PBR 材質與貼圖',
      allTypes: '全部類型',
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
      clearAll: '清除全部條件',
      latestTitle: '全部資產',
      countFmt: (s, t) => `顯示 ${s} / ${t} 筆`,
      loadMore: (r) => `載入更多（還有 ${r} 筆）`,
      download: '前往原站免費下載 ↗',
      fullPage: '開啟獨立資訊頁',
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
      searchPh: (n) => `Search ${n} assets (press / to focus)`,
      home: 'Home',
      models: '3D Models',
      kits: 'Game Kits',
      chars: 'Characters',
      surfaces: 'PBR Surfaces',
      hdriSoon: 'HDRIs (Soon)',
      collections: 'Collections',
      aiTools: 'AI 3D Tools',
      cc0Verified: '100% CC0 Free',
      favorites: 'Favorites',
      bannerHtml: 'CAN’T FIND A FREE CC0 ASSET? <a href="AI_LINK">COMPARE 2026 AI 3D GENERATORS →</a>',
      heroDate: 'DEC 2026 · ZERO-LOGIN CC0',
      heroTitle: 'WORKSHOP & PROPS VOL. 1',
      heroSub: (n) => `Zero-login direct downloads, commercial-safe — ${n} free 3D models & PBR surfaces for Blender, Unity & Godot.`,
      heroCta: 'GO TO COLLECTION',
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
      clearAll: 'Clear all',
      latestTitle: 'All Assets',
      countFmt: (s, t) => `${s} of ${t} assets`,
      loadMore: (r) => `Load More (${r} remaining)`,
      download: 'Download Free at Source ↗',
      fullPage: 'Open Full Page',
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

  function itemMatchesCat(item, key) {
    if (key === 'all') return true;
    const g = CAT_GROUPS.find((x) => x.key === key);
    if (!g) return true;
    const hay = [item.categoryZh, item.categoryEn, ...(item.tagsZh || []), ...(item.tagsEn || []), item.nameEn, item.nameZh].join(' ').toLowerCase();
    return g.match.some((kw) => hay.includes(kw));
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
    if (sp.get('source')) sourceFilter = sp.get('source');
    if (sp.get('poly')) polyFilter = sp.get('poly');
    if (sp.get('engine')) engineFilter = sp.get('engine');
    if (sp.get('license')) licenseFilter = sp.get('license');
    if (sp.get('sort')) sortMode = sp.get('sort');
    if (sp.get('fav') === '1') favOnly = true;
    if (sp.get('asset')) selectedId = sp.get('asset');
    if ($('searchInput') && query) $('searchInput').value = query;
  }

  function writeStateToUrl() {
    if (!$('assetGrid') || !window.history?.replaceState) return;
    const sp = new URLSearchParams();
    if (query.trim()) sp.set('q', query.trim());
    if (typeFilter !== 'all') sp.set('type', typeFilter);
    if (catFilter !== 'all') sp.set('cat', catFilter);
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
    return !query.trim() && typeFilter === 'all' && catFilter === 'all' && sourceFilter === 'all' && polyFilter === 'all' && engineFilter === 'all' && licenseFilter === 'all' && sortMode === 'popular' && !favOnly;
  }

  function getFiltered() {
    const q = query.trim().toLowerCase();
    const filtered = catalog.filter((item) => {
      if (favOnly && !favorites.has(item.id)) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (catFilter !== 'all' && !itemMatchesCat(item, catFilter)) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (polyFilter !== 'all' && item.polyTier !== polyFilter) return false;
      if (engineFilter !== 'all' && !(item.engines || []).includes(engineFilter)) return false;
      if (licenseFilter === 'cc0' && !item.strictCC0) return false;
      if (licenseFilter === 'commercial' && !item.strictCC0 && item.licenseTier !== 'custom-cc0') return false;
      if (!q) return true;
      const hay = [
        item.nameZh, item.nameEn, item.descZh, item.descEn,
        item.source, item.categoryZh, item.categoryEn,
        ...(item.tagsZh || []), ...(item.tagsEn || []), ...(item.formats || [])
      ].join(' ').toLowerCase();
      return hay.includes(q);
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
    if (si) si.placeholder = t.searchPh(catalog.length || 758);

    set('lblHome', t.home);
    set('lblCollections', t.collections);
    set('lblAiTools', t.aiTools);
    set('lblCC0Free', t.cc0Verified);
    set('lblFavs', t.favorites);
    set('btnLang', t.langBtn);

    set('heroDate', t.heroDate);
    set('heroTitle', t.heroTitle);
    set('heroSub', t.heroSub(catalog.length || 758));
    set('heroCta', t.heroCta);
    set('col1Date', t.col1Date);
    set('col1Title', t.col1Title);
    set('col2Date', t.col2Date);
    set('col2Title', t.col2Title);
    set('col3Date', t.col3Date);
    set('col3Title', t.col3Title);

    const ann = $('announcementText');
    if (ann) ann.innerHTML = t.bannerHtml.replace('AI_LINK', `${basePrefix}ai-tools/index.html`);

    const selType = $('selType');
    if (selType) {
      selType.options[0].textContent = t.allTypes;
      selType.options[1].textContent = t.models;
      selType.options[2].textContent = t.kits;
      selType.options[3].textContent = t.chars;
      if (selType.options[4]) selType.options[4].textContent = t.surfaces;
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

  function renderSidebar() {
    const sub = $('sidebarSubtree');
    if (!sub) return;
    const t = COPY[lang];

    if ($('navHomeCount')) $('navHomeCount').textContent = catalog.length.toLocaleString();
    if ($('navCC0Count')) $('navCC0Count').textContent = catalog.filter((x) => x.strictCC0).length.toLocaleString();
    if ($('navFavCount')) $('navFavCount').textContent = favorites.size;

    const entries = [
      { kind: 'type', key: 'model', label: t.models },
      { kind: 'type', key: 'kit', label: t.kits },
      { kind: 'type', key: 'character', label: t.chars },
      { kind: 'type', key: 'texture', label: t.surfaces },
      ...CAT_GROUPS.map((g) => ({ kind: 'cat', key: g.key, label: lang === 'zh' ? g.zh : g.en })),
      { kind: 'soon', key: 'hdri', label: t.hdriSoon }
    ];

    sub.innerHTML = '';
    entries.forEach((e) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isAct = (e.kind === 'type' && typeFilter === e.key) || (e.kind === 'cat' && catFilter === e.key);
      btn.className = `sub-item ${isAct ? 'active' : ''} ${e.kind === 'soon' ? 'soon' : ''}`;
      btn.textContent = e.label;
      if (e.kind !== 'soon') {
        btn.onclick = () => {
          favOnly = false;
          sourceFilter = 'all';
          if (e.kind === 'type') {
            typeFilter = typeFilter === e.key ? 'all' : e.key;
            catFilter = 'all';
          } else {
            catFilter = catFilter === e.key ? 'all' : e.key;
            typeFilter = 'all';
          }
          syncSelects();
          visibleCount = PAGE_SIZE;
          $('sidebar')?.classList.remove('mobile-open');
          renderSidebar();
          renderGallery();
        };
      }
      sub.appendChild(btn);
    });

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

  function renderActiveChips() {
    const box = $('activeChips');
    if (!box) return;
    const t = COPY[lang];
    const chips = [];

    if (query.trim()) chips.push({ label: `"${query.trim()}"`, clear: () => { query = ''; if ($('searchInput')) $('searchInput').value = ''; } });
    if (favOnly) chips.push({ label: t.favorites, clear: () => { favOnly = false; } });
    if (typeFilter !== 'all') {
      const map = { model: t.models, kit: t.kits, character: t.chars, texture: t.surfaces };
      chips.push({ label: map[typeFilter] || typeFilter, clear: () => { typeFilter = 'all'; } });
    }
    if (catFilter !== 'all') {
      const g = CAT_GROUPS.find((x) => x.key === catFilter);
      chips.push({ label: g ? (lang === 'zh' ? g.zh : g.en) : catFilter, clear: () => { catFilter = 'all'; } });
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
      typeFilter = 'all'; catFilter = 'all'; sourceFilter = 'all';
      polyFilter = 'all'; engineFilter = 'all'; licenseFilter = 'all';
      sortMode = 'popular'; favOnly = false; query = '';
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
    renderActiveChips();

    // Show cinematic Hero + 3 Photographic Collections on Home (just like classic Megascans!)
    const showShowcase = isHomeView();
    $('homeShowcase')?.classList.toggle('hidden', !showShowcase);
    $('btnClearSearch')?.classList.toggle('hidden', !query.trim());

    let heading = t.latestTitle;
    if (favOnly) heading = t.favorites;
    else if (sourceFilter !== 'all') heading = sourceFilter;
    else if (catFilter !== 'all') {
      const g = CAT_GROUPS.find((x) => x.key === catFilter);
      heading = g ? (lang === 'zh' ? g.zh : g.en) : heading;
    } else if (typeFilter === 'model') heading = t.models;
    else if (typeFilter === 'kit') heading = t.kits;
    else if (typeFilter === 'character') heading = t.chars;
    else if (typeFilter === 'texture') heading = t.surfaces;

    if ($('galleryTitle')) $('galleryTitle').textContent = heading;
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
    const detailUrl = `${basePrefix}asset/${item.id}/index.html`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 2);
    const promptText = `Game-ready 3D asset inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender & Unity/Godot ready`;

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

        <div class="ai-mini-panel">
          <div style="font-size:12px;font-weight:600;color:#e0e0e0">${t.aiTitle}</div>
          <code class="prompt-code mono">${promptText}</code>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button id="btnInsCopy" type="button" class="util-btn">${t.copyPrompt}</button>
            ${featured.map((tool) => `<a class="util-btn" style="display:inline-flex;align-items:center" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">${tool.name} ↗</a>`).join('')}
          </div>
        </div>
      </div>
    `;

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
    const q = query.trim() || (lang === 'zh' ? '客製遊戲道具' : 'custom game prop');
    const promptText = `Game-ready 3D asset of "${q}", clean quad topology, PBR textures (albedo, normal, roughness), neutral studio lighting, centered pivot, Blender & Unity/Godot ready`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 3);

    box.classList.remove('hidden');
    box.innerHTML = `
      <h2 style="margin:0 0 6px;font-size:18px;color:#fff">${t.emptyTitle(q)}</h2>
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
      typeFilter = 'all'; catFilter = 'all'; sourceFilter = 'all';
      polyFilter = 'all'; engineFilter = 'all'; licenseFilter = 'all';
      sortMode = 'popular'; favOnly = false; query = '';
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

    $('selType')?.addEventListener('change', (e) => { typeFilter = e.target.value; catFilter = 'all'; visibleCount = PAGE_SIZE; renderSidebar(); renderGallery(); });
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
        typeFilter = 'all'; catFilter = 'all'; sourceFilter = 'all'; polyFilter = 'all'; favOnly = false;
        if (c === 'hero') catFilter = 'props';
        else if (c === 'blender') typeFilter = 'character';
        else if (c === 'gamekits') typeFilter = 'kit';
        else if (c === 'nature') typeFilter = 'texture';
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
