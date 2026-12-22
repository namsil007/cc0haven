(function () {
  const PAGE_SIZE = 36;
  let catalog = [];
  let affiliates = null;
  let siteConfig = null;
  let lang = document.documentElement.dataset.defaultLang || 'zh';
  let typeFilter = 'all';
  let catFilter = 'all';
  let sourceFilter = 'all';
  let polyFilter = 'all';
  let strictCC0 = false;
  let sortBy = 'popular';
  let denseGrid = false;
  let query = '';
  let visibleCount = PAGE_SIZE;
  let selectedId = null;

  const $ = (id) => document.getElementById(id);

  const CAT_GROUPS = [
    { key: 'nature', zh: '自然與植物', en: 'Nature & Plants', match: ['nature', 'plants', 'trees', 'grass', 'fern', 'flower', '自然', '植物', '森林', '草叢', '樹木'] },
    { key: 'furniture', zh: '家具與室內', en: 'Furniture & Interior', match: ['furniture', 'seating', 'chair', 'table', 'sofa', 'desk', 'interior', '家具', '椅子', '沙發', '室內'] },
    { key: 'props', zh: '場景與生活道具', en: 'Props & Decor', match: ['props', 'decorative', 'tools', 'containers', 'kitchen', 'books', 'barrel', 'lantern', '道具', '裝飾', '書籍'] },
    { key: 'rocks', zh: '岩石與地形', en: 'Rocks & Terrain', match: ['rocks', 'boulder', 'stone', 'cliff', 'ground', '岩石', '巨石', '地形'] },
    { key: 'architecture', zh: '建築與關卡模組', en: 'Architecture & Kits', match: ['architecture', 'dungeon', 'city', 'building', 'modular', 'factory', '建築', '地牢', '城市', '模組化'] }
  ];

  const COPY = {
    zh: {
      searchPh: '搜尋 536 筆免費 3D 資產（中/英皆可：椅子、地牢、角色、chair），或試搜「賽博龐克機甲」...',
      navLibrary: '資產庫',
      navAi: 'AI 3D 工具快查',
      langBtn: 'EN',
      browse: '瀏覽類型',
      categories: '主題分類',
      sources: '精選來源',
      filters: '篩選條件',
      allAssets: '全部資產',
      typeModel: '3D 模型',
      typeKit: '遊戲套件',
      typeChar: '角色綁骨',
      typeTex: 'PBR 材質 (Phase 2)',
      typeHdri: 'HDRI 光照 (Phase 2)',
      strictCC0: '只看 100% 真 CC0（免署名）',
      polyAll: '所有面數',
      polyLow: '低面數 (≤3K 遊戲)',
      polyMid: '中面數 (3K–20K)',
      polyHigh: '高精細 (>20K Blender)',
      sortPopular: '熱門度',
      sortNewest: '最新上架',
      sortLowPoly: '低面數優先',
      densityCompact: '緊密檢視',
      densityNormal: '標準檢視',
      countFmt: (shown, total) => `顯示 ${shown} / ${total} 筆`,
      loadMore: (rem) => `載入更多資產（剩餘 ${rem} 筆）`,
      safeBadge: 'CC0',
      inspectorTitle: '資產檢視器',
      downloadSource: '前往原站免費下載 ↗',
      openSeoPage: '開啟完整資訊頁',
      aiVariantTitle: '需要不同造型變體？用 AI 30 秒生成',
      copyPrompt: '複製 Prompt',
      copied: '已複製 3D Prompt！',
      emptyTitle: (q) => `免費 CC0 資產庫找不到「${q}」？改用 AI 30 秒生成`,
      emptyDesc: '這正是 CC0Vault 的補缺流程：自動為你生成遊戲／Blender 專用英文 3D Prompt，直接貼到下方 AI 工具即可產出：',
      tryTool: '免費試用 →',
      newsTitle: '每週五自動整理：新上架 CC0 遊戲／Blender 資產精選',
      newsBtn: '免費訂閱',
      newsSaved: '已收到！（正式上線時於 config/site.json 填入 Buttondown/Brevo 表單即可）'
    },
    en: {
      searchPh: 'Search 536 free 3D assets (chair, dungeon, character) or try "cyberpunk mech"...',
      navLibrary: 'Library',
      navAi: 'AI 3D Compare',
      langBtn: '繁中',
      browse: 'Browse',
      categories: 'Categories',
      sources: 'Collections',
      filters: 'Filters',
      allAssets: 'All Assets',
      typeModel: '3D Models',
      typeKit: 'Game Kits',
      typeChar: 'Characters',
      typeTex: 'Surfaces PBR (Soon)',
      typeHdri: 'HDRIs (Soon)',
      strictCC0: '100% Strict CC0 Only',
      polyAll: 'Any Polycount',
      polyLow: 'Low-Poly (≤3K)',
      polyMid: 'Mid-Poly (3K–20K)',
      polyHigh: 'High-Detail (>20K)',
      sortPopular: 'Popular',
      sortNewest: 'Newest',
      sortLowPoly: 'Lowest Poly',
      densityCompact: 'Compact Grid',
      densityNormal: 'Standard Grid',
      countFmt: (shown, total) => `${shown} of ${total} assets`,
      loadMore: (rem) => `Load More (${rem} remaining)`,
      safeBadge: 'CC0',
      inspectorTitle: 'Asset Inspector',
      downloadSource: 'Download Free at Source ↗',
      openSeoPage: 'Open Full Detail Page',
      aiVariantTitle: 'Need a custom variant? Generate with AI',
      copyPrompt: 'Copy Prompt',
      copied: 'Prompt copied!',
      emptyTitle: (q) => `No CC0 asset found for "${q}"? Generate one in 30s`,
      emptyDesc: 'Copy this auto-generated 3D prompt and create your custom mesh with one of the top AI 3D generators:',
      tryTool: 'Try Free →',
      newsTitle: 'Weekly Digest: Newly Synced CC0 Game & Blender Assets',
      newsBtn: 'Subscribe',
      newsSaved: 'Subscribed! (Set newsletter.formAction in config/site.json to connect Buttondown/Brevo)'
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
    el._t = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  function itemMatchesCatGroup(item, groupKey) {
    if (groupKey === 'all') return true;
    const g = CAT_GROUPS.find((x) => x.key === groupKey);
    if (!g) return true;
    const hay = [item.categoryZh, item.categoryEn, ...(item.tagsZh || []), ...(item.tagsEn || []), item.nameEn, item.nameZh].join(' ').toLowerCase();
    return g.match.some((kw) => hay.includes(kw));
  }

  function buildFallbackSvg(item) {
    const hint = item.visualHint || { c1: '#3c5a72', c2: '#233545', c3: '#68879e' };
    return `
      <svg viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="rg-${item.id}" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stop-color="${hint.c1}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#121417" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="240" height="240" fill="url(#rg-${item.id})"/>
        <ellipse cx="120" cy="176" rx="58" ry="13" fill="rgba(0,0,0,0.42)"/>
        <polygon points="120,56 172,85 120,114 68,85" fill="${hint.c1}" opacity="0.95"/>
        <polygon points="68,85 120,114 120,164 68,135" fill="${hint.c2}" opacity="0.95"/>
        <polygon points="172,85 120,114 120,164 172,135" fill="${hint.c3}" opacity="0.88"/>
      </svg>`;
  }

  function getFiltered() {
    const q = query.trim().toLowerCase();
    const res = catalog.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (catFilter !== 'all' && !itemMatchesCatGroup(item, catFilter)) return false;
      if (sourceFilter !== 'all' && item.source !== sourceFilter) return false;
      if (polyFilter !== 'all' && item.polyTier !== polyFilter) return false;
      if (strictCC0 && !item.strictCC0) return false;
      if (!q) return true;
      const hay = [
        item.nameZh, item.nameEn, item.descZh, item.descEn,
        item.source, item.categoryZh, item.categoryEn,
        ...(item.tagsZh || []), ...(item.tagsEn || []), ...(item.formats || [])
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    if (sortBy === 'newest') res.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
    else if (sortBy === 'lowpoly') res.sort((a, b) => (a.polycount || 9999999) - (b.polycount || 9999999));
    else res.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    return res;
  }

  function applyStaticCopy() {
    const t = COPY[lang];
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
    set('navLibrary', t.navLibrary);
    set('navAi', t.navAi);
    set('btnLang', t.langBtn);
    set('sideHeadingBrowse', t.browse);
    set('sideHeadingCats', t.categories);
    set('sideHeadingSources', t.sources);
    set('sideHeadingFilters', t.filters);
    set('strictCC0Text', t.strictCC0);
    set('newsTitle', t.newsTitle);
    set('newsBtn', t.newsBtn);

    const search = $('searchInput');
    if (search) search.placeholder = t.searchPh;

    const polySel = $('polySelect');
    if (polySel) {
      polySel.options[0].textContent = t.polyAll;
      polySel.options[1].textContent = t.polyLow;
      polySel.options[2].textContent = t.polyMid;
      polySel.options[3].textContent = t.polyHigh;
    }

    const sortSel = $('sortSelect');
    if (sortSel) {
      sortSel.options[0].textContent = t.sortPopular;
      sortSel.options[1].textContent = t.sortNewest;
      sortSel.options[2].textContent = t.sortLowPoly;
    }

    const densBtn = $('btnDensity');
    if (densBtn) densBtn.textContent = denseGrid ? t.densityNormal : t.densityCompact;

    const newsEmail = $('newsEmail');
    if (newsEmail && siteConfig?.newsletter) {
      newsEmail.placeholder = lang === 'zh' ? siteConfig.newsletter.placeholderZh : siteConfig.newsletter.placeholderEn;
    }
  }

  function renderSidebar() {
    const browseBox = $('sideBrowse');
    const catsBox = $('sideCategories');
    const srcBox = $('sideSources');
    if (!browseBox || !catsBox || !srcBox) return;

    const t = COPY[lang];
    const countByType = (tp) => catalog.filter((i) => tp === 'all' || i.type === tp).length;

    const browseItems = [
      { key: 'all', label: t.allAssets, count: countByType('all'), disabled: false },
      { key: 'model', label: t.typeModel, count: countByType('model'), disabled: false },
      { key: 'kit', label: t.typeKit, count: countByType('kit'), disabled: false },
      { key: 'character', label: t.typeChar, count: countByType('character'), disabled: false },
      { key: 'texture', label: t.typeTex, count: countByType('texture'), disabled: countByType('texture') === 0 },
      { key: 'hdri', label: t.typeHdri, count: countByType('hdri'), disabled: countByType('hdri') === 0 }
    ];

    browseBox.innerHTML = '';
    browseItems.forEach((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `side-item ${typeFilter === b.key && catFilter === 'all' && sourceFilter === 'all' ? 'active' : ''} ${b.disabled ? 'disabled' : ''}`;
      btn.disabled = b.disabled;
      btn.innerHTML = `<span>${b.label}</span><span class="side-count">${b.disabled ? 'Soon' : b.count}</span>`;
      btn.onclick = () => {
        typeFilter = b.key;
        catFilter = 'all';
        sourceFilter = 'all';
        visibleCount = PAGE_SIZE;
        $('sidebar')?.classList.remove('open');
        renderSidebar();
        renderGrid();
      };
      browseBox.appendChild(btn);
    });

    catsBox.innerHTML = '';
    CAT_GROUPS.forEach((g) => {
      const cnt = catalog.filter((i) => itemMatchesCatGroup(i, g.key)).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `side-item ${catFilter === g.key ? 'active' : ''}`;
      btn.innerHTML = `<span>${lang === 'zh' ? g.zh : g.en}</span><span class="side-count">${cnt}</span>`;
      btn.onclick = () => {
        catFilter = catFilter === g.key ? 'all' : g.key;
        typeFilter = 'all';
        sourceFilter = 'all';
        visibleCount = PAGE_SIZE;
        $('sidebar')?.classList.remove('open');
        renderSidebar();
        renderGrid();
      };
      catsBox.appendChild(btn);
    });

    const topSources = ['Poly Haven', 'Kenney', 'Quaternius', 'KayKit', 'The Base Mesh', 'Blender Studio'];
    srcBox.innerHTML = '';
    topSources.forEach((src) => {
      const cnt = catalog.filter((i) => i.source === src).length;
      if (!cnt) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `side-item ${sourceFilter === src ? 'active' : ''}`;
      btn.innerHTML = `<span>${src}</span><span class="side-count">${cnt}</span>`;
      btn.onclick = () => {
        sourceFilter = sourceFilter === src ? 'all' : src;
        typeFilter = 'all';
        catFilter = 'all';
        visibleCount = PAGE_SIZE;
        $('sidebar')?.classList.remove('open');
        renderSidebar();
        renderGrid();
      };
      srcBox.appendChild(btn);
    });
  }

  function renderGrid() {
    const grid = $('assetGrid');
    if (!grid) return;
    const t = COPY[lang];
    const items = getFiltered();
    const slice = items.slice(0, visibleCount);

    // Update breadcrumb title
    let heading = t.allAssets;
    if (sourceFilter !== 'all') heading = sourceFilter;
    else if (catFilter !== 'all') {
      const g = CAT_GROUPS.find((x) => x.key === catFilter);
      heading = g ? (lang === 'zh' ? g.zh : g.en) : heading;
    } else if (typeFilter === 'model') heading = t.typeModel;
    else if (typeFilter === 'kit') heading = t.typeKit;
    else if (typeFilter === 'character') heading = t.typeChar;

    if ($('viewportTitle')) $('viewportTitle').textContent = heading;
    if ($('viewportCount')) $('viewportCount').textContent = t.countFmt(slice.length, items.length);
    if ($('btnClearSearch')) $('btnClearSearch').classList.toggle('hidden', !query.trim());

    grid.classList.toggle('dense', denseGrid);
    grid.innerHTML = '';

    if (items.length === 0) {
      $('loadMoreWrap')?.classList.add('hidden');
      renderEmptyAiFunnel();
      return;
    }

    $('emptyFunnel')?.classList.add('hidden');

    const frag = document.createDocumentFragment();
    slice.forEach((item) => {
      const tile = document.createElement('div');
      tile.className = `asset-tile ${selectedId === item.id ? 'selected' : ''}`;
      tile.tabIndex = 0;
      const title = lang === 'zh' ? item.nameZh : item.nameEn;
      const meta = item.polycount ? `${item.polycount.toLocaleString()} tris` : (item.maxRes || (item.formats || [])[0] || '');

      const mediaHtml = item.thumbnailUrl
        ? `<img src="${item.thumbnailUrl}" alt="${title.replace(/"/g, '&quot;')}" loading="lazy" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><div style="display:none;width:100%;height:100%">${buildFallbackSvg(item)}</div>`
        : buildFallbackSvg(item);

      tile.innerHTML = `
        ${mediaHtml}
        <div class="tile-top">
          <span class="tile-source">${item.source}</span>
          <span class="tile-lic ${item.strictCC0 ? 'safe' : 'warn'}">${item.strictCC0 ? t.safeBadge : 'Check ⚠'}</span>
        </div>
        <div class="tile-bottom">
          <div class="tile-name">${title}</div>
          <div class="tile-meta">${(item.formats || []).slice(0, 2).join(' · ')}${meta ? ` · ${meta}` : ''}</div>
        </div>
      `;

      const select = () => {
        selectedId = item.id;
        document.querySelectorAll('.asset-tile.selected').forEach((el) => el.classList.remove('selected'));
        tile.classList.add('selected');
        openInspector(item);
      };
      tile.addEventListener('click', select);
      tile.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(); } });
      frag.appendChild(tile);
    });
    grid.appendChild(frag);

    const remaining = items.length - slice.length;
    const lmWrap = $('loadMoreWrap');
    const lmBtn = $('btnLoadMore');
    if (lmWrap && lmBtn) {
      if (remaining > 0) {
        lmWrap.classList.remove('hidden');
        lmBtn.textContent = t.loadMore(remaining);
      } else {
        lmWrap.classList.add('hidden');
      }
    }
  }

  function openInspector(item) {
    const panel = $('inspector');
    if (!panel) return;
    const t = COPY[lang];
    const basePrefix = document.documentElement.dataset.basePrefix || './';
    const safe = Boolean(item.strictCC0);
    const detailUrl = `${basePrefix}asset/${item.id}/index.html`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 2);
    const promptText = `Game-ready 3D asset inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender & Unity/Godot ready`;

    const mediaHtml = item.thumbnailUrl
      ? `<img src="${item.thumbnailUrl}" alt="${item.nameEn.replace(/"/g, '&quot;')}" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><div style="display:none;width:100%;height:100%">${buildFallbackSvg(item)}</div>`
      : buildFallbackSvg(item);

    panel.classList.remove('hidden');
    panel.innerHTML = `
      <div class="inspector-head">
        <span class="mono" style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em">${t.inspectorTitle}</span>
        <button id="btnCloseInspector" type="button" class="btn" style="padding:3px 8px">✕</button>
      </div>
      <div class="inspector-preview">
        ${mediaHtml}
        <div class="tile-top">
          <span class="tile-source">${item.source}</span>
          <span class="tile-lic ${safe ? 'safe' : 'warn'}">${safe ? '100% CC0' : item.license}</span>
        </div>
      </div>
      <div class="inspector-body">
        <div>
          <h2 style="margin:0 0 4px;font-size:16px;line-height:1.3">${lang === 'zh' ? item.nameZh : item.nameEn}</h2>
          <div class="mono" style="font-size:11px;color:var(--muted)">${item.nameEn}</div>
          <p style="margin:8px 0 0;font-size:12px;color:var(--muted)">${lang === 'zh' ? item.descZh : item.descEn}</p>
        </div>

        <div class="spec-grid">
          <div class="spec-cell">
            <div class="spec-label">Polycount</div>
            <div class="spec-val mono">${item.polycount ? item.polycount.toLocaleString() : 'Pack / Multi'}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Resolution</div>
            <div class="spec-val mono">${item.maxRes || 'Stylized / PBR'}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Formats</div>
            <div class="spec-val mono">${(item.formats || []).slice(0, 3).join(', ')}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Engines</div>
            <div class="spec-val">${(item.engines || []).slice(0, 3).join(', ')}</div>
          </div>
        </div>

        <div class="license-box">
          <div style="font-size:12px;font-weight:700;color:${safe ? 'var(--safe)' : 'var(--warn)'}">
            ${safe ? 'License Radar: Safe (True CC0)' : 'License Radar: Verify Terms ⚠'}
          </div>
          <div style="font-size:12px;color:var(--muted);margin-top:4px">${lang === 'zh' ? item.licenseNoteZh : item.licenseNoteEn}</div>
        </div>

        <div class="tag-row">
          ${(lang === 'zh' ? item.tagsZh : item.tagsEn || []).slice(0, 6).map((tg) => `<span class="tag">#${tg}</span>`).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px">
          <a class="btn btn-primary" style="width:100%;padding:10px" href="${item.url}" target="_blank" rel="noopener noreferrer">${t.downloadSource}</a>
          <a class="btn" style="width:100%" href="${detailUrl}">${t.openSeoPage} →</a>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:12px">
          <div style="font-size:12px;font-weight:700;margin-bottom:6px">${t.aiVariantTitle}</div>
          <div class="prompt-box" style="margin:0 0 8px">
            <code class="mono" style="font-size:11px;color:var(--muted);display:block;word-break:break-word">${promptText}</code>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button id="btnInsCopy" type="button" class="btn">${t.copyPrompt}</button>
            ${featured.map((tool) => `<a class="btn" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">${tool.name} ↗</a>`).join('')}
          </div>
        </div>
      </div>
    `;

    $('btnCloseInspector')?.addEventListener('click', () => {
      panel.classList.add('hidden');
      selectedId = null;
      document.querySelectorAll('.asset-tile.selected').forEach((el) => el.classList.remove('selected'));
    });

    $('btnInsCopy')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(promptText);
      showToast(t.copied);
    });
  }

  function renderEmptyAiFunnel() {
    const box = $('emptyFunnel');
    if (!box) return;
    const t = COPY[lang];
    const q = query.trim() || (lang === 'zh' ? '客製遊戲道具' : 'custom game prop');
    const promptText = `Game-ready 3D asset of "${q}", clean quad topology, PBR textures (albedo, normal, roughness), neutral studio lighting, centered pivot, Blender & Unity/Godot ready`;
    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 3);

    box.classList.remove('hidden');
    box.innerHTML = `
      <h2 style="margin:0 0 6px;font-size:17px">${t.emptyTitle(q)}</h2>
      <p style="margin:0;font-size:13px;color:var(--muted)">${t.emptyDesc}</p>
      <div class="prompt-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;font-size:11px;color:var(--muted)">
          <span class="mono">3D PROMPT (BLENDER / GAME READY)</span>
          <button id="btnCopyEmptyPrompt" type="button" class="btn">${t.copyPrompt}</button>
        </div>
        <code class="mono" style="font-size:12px;color:var(--fg);word-break:break-word">${promptText}</code>
      </div>
      <div class="tool-mini-grid">
        ${featured.map((tool) => `
          <a class="tool-mini-card" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
            <div>
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                <strong>${tool.name}</strong>
                <span class="mono" style="font-size:11px;color:var(--muted)">${tool.price}</span>
              </div>
              <div style="font-size:12px;color:var(--muted)">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--accent)">${t.tryTool}</div>
          </a>
        `).join('')}
      </div>
    `;

    $('btnCopyEmptyPrompt')?.addEventListener('click', () => {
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
          b.className = `btn ${useCase === k ? 'btn-primary' : ''}`;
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
            <div style="font-weight:600;margin-bottom:2px">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            <div style="font-size:12px;color:var(--muted)">${lang === 'zh' ? tool.strengthZh : tool.strengthEn}</div>
          </td>
          <td style="font-size:12px;color:var(--muted)">${lang === 'zh' ? tool.freeTierZh : tool.freeTierEn}</td>
          <td class="mono" style="white-space:nowrap">${tool.price}</td>
          <td class="mono" style="font-size:11px;color:var(--muted)">${tool.formats.join(' / ')}</td>
          <td style="white-space:nowrap">
            <a class="btn btn-primary" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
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
      console.error('Failed to load site data:', err);
    }

    applyStaticCopy();
    renderSidebar();
    renderGrid();
    initAiToolsPage();

    $('btnLang')?.addEventListener('click', () => {
      lang = lang === 'zh' ? 'en' : 'zh';
      applyStaticCopy();
      renderSidebar();
      renderGrid();
      if (selectedId) {
        const found = catalog.find((x) => x.id === selectedId);
        if (found) openInspector(found);
      }
      if (window.__rerenderAi) window.__rerenderAi();
    });

    $('btnMobileMenu')?.addEventListener('click', () => {
      $('sidebar')?.classList.toggle('open');
    });

    $('searchInput')?.addEventListener('input', (e) => {
      query = e.target.value;
      visibleCount = PAGE_SIZE;
      renderGrid();
    });

    $('btnClearSearch')?.addEventListener('click', () => {
      query = '';
      if ($('searchInput')) $('searchInput').value = '';
      visibleCount = PAGE_SIZE;
      renderGrid();
    });

    $('polySelect')?.addEventListener('change', (e) => {
      polyFilter = e.target.value;
      visibleCount = PAGE_SIZE;
      renderGrid();
    });

    $('sortSelect')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      visibleCount = PAGE_SIZE;
      renderGrid();
    });

    $('chkStrictCC0')?.addEventListener('change', (e) => {
      strictCC0 = e.target.checked;
      visibleCount = PAGE_SIZE;
      renderGrid();
    });

    $('btnDensity')?.addEventListener('click', () => {
      denseGrid = !denseGrid;
      applyStaticCopy();
      renderGrid();
    });

    $('btnLoadMore')?.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      renderGrid();
    });

    document.querySelectorAll('[data-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const preset = el.dataset.preset;
        typeFilter = 'all';
        catFilter = 'all';
        sourceFilter = 'all';
        polyFilter = 'all';
        query = '';
        if ($('searchInput')) $('searchInput').value = '';
        if (preset === 'kits') typeFilter = 'kit';
        else if (preset === 'chars') typeFilter = 'character';
        else if (preset === 'lowpoly') polyFilter = 'low';
        else if (preset === 'miss') {
          query = lang === 'zh' ? '賽博龐克機甲' : 'cyberpunk mech';
          if ($('searchInput')) $('searchInput').value = query;
        }
        if ($('polySelect')) $('polySelect').value = polyFilter;
        visibleCount = PAGE_SIZE;
        renderSidebar();
        renderGrid();
      });
    });

    $('newsletterForm')?.addEventListener('submit', (e) => {
      if (!siteConfig?.newsletter?.formAction) {
        e.preventDefault();
        if ($('newsEmail')) $('newsEmail').value = '';
        showToast(COPY[lang].newsSaved);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
