(function () {
  const PAGE_SIZE = 24;
  let catalog = [];
  let affiliates = null;
  let siteConfig = null;
  let lang = document.documentElement.dataset.defaultLang || 'zh';
  let typeFilter = 'all';
  let polyFilter = 'all';
  let strictCC0 = false;
  let sortBy = 'popular';
  let query = '';
  let visibleCount = PAGE_SIZE;

  const $ = (id) => document.getElementById(id);

  const COPY = {
    zh: {
      heroTitle: '遊戲與 Blender 專用 100% CC0 免費 3D 資產搜尋',
      heroDesc: '自動整合 Poly Haven 官方公開庫與 Kenney / Quaternius / KayKit 精選套件，一眼分辨「真 CC0 免署名商用」與隱藏限制。找不到剛好要的模型？直接生成專屬 Prompt 並比較最適合的 AI 3D 工具。',
      searchPh: '搜尋中文或英文：椅子、木桶、地牢、角色、chair、lantern，或搜「賽博龐克機甲」看 AI 補缺...',
      quickLabel: '快速試搜：',
      quickMiss: '測找不到導流：賽博龐克機甲',
      types: { all: '全部', model: '3D 模型', kit: '遊戲套件', character: '角色綁骨', texture: 'PBR 材質', hdri: 'HDRI 光照' },
      polyAll: '所有面數',
      polyLow: '低面數 (≤3K 遊戲)',
      polyMid: '中面數 (3K–20K)',
      polyHigh: '高精細 (>20K Blender)',
      sortPopular: '依熱門度',
      sortNewest: '依最新上架',
      sortLowPoly: '低面數優先',
      strictCC0: '只看 100% 真 CC0（免署名）',
      statsFmt: (shown, total, all) => `顯示 ${shown} / ${total} 筆符合（共收錄 ${all} 筆實測資產）`,
      loadMore: (rem) => `載入更多（還有 ${rem} 筆）`,
      viewDetails: '查看授權與下載 →',
      safeBadge: 'CC0 免署名',
      emptyTitle: (q) => `免費 CC0 庫暫時沒有「${q}」？改用 AI 30 秒生成`,
      emptyDesc: '下面已為你組好適合 Blender / 遊戲引擎的英文 3D Prompt，直接複製貼上即可產出專屬模型：',
      copyBtn: '複製 Prompt',
      copied: '已複製 3D Prompt！',
      tryTool: '前往免費試用 →',
      bottomTitle: '現成免費 CC0 模型風格不合、或需要獨一無二的主角道具？',
      bottomDesc: '查看 2026 實測 6 款 AI 3D 生成工具快查表（依遊戲低面數、Blender 貼圖、角色綁骨一鍵推薦）。',
      bottomBtn: '開啟 AI 3D 工具快查表 →',
      newsTitle: '每週五領取：本週新上架 CC0 遊戲／Blender 資產精選',
      newsDesc: '不發廣告，只整理每週自動同步的新 CC0 免費模型與 AI 3D 省錢技巧。',
      newsBtn: '免費訂閱',
      newsSaved: '已收到！（正式營運時請在 config/site.json 填入 Buttondown 或 Brevo 表單網址）',
      navCatalog: 'CC0 資產搜尋',
      navAi: 'AI 3D 工具快查',
      themeDark: '深色模式',
      themeLight: '淺色模式'
    },
    en: {
      heroTitle: '100% CC0 3D Asset Search for Indie Games & Blender',
      heroDesc: 'Aggregates Poly Haven public API models plus verified Kenney, Quaternius, KayKit, and Blender base meshes—with License Radar to flag true CC0 vs attribution pitfalls.',
      searchPh: 'Search chair, barrel, dungeon, character, lantern, or try "cyberpunk mech" for AI fallback...',
      quickLabel: 'Quick try:',
      quickMiss: 'Test AI fallback: cyberpunk mech',
      types: { all: 'All', model: '3D Models', kit: 'Game Kits', character: 'Characters', texture: 'PBR Textures', hdri: 'HDRIs' },
      polyAll: 'Any Polycount',
      polyLow: 'Low-Poly (≤3K Game)',
      polyMid: 'Mid-Poly (3K–20K)',
      polyHigh: 'High-Detail (>20K)',
      sortPopular: 'Most Popular',
      sortNewest: 'Newest First',
      sortLowPoly: 'Lowest Polycount',
      strictCC0: 'Strict CC0 only (No Attribution)',
      statsFmt: (shown, total, all) => `Showing ${shown} of ${total} matching (${all} indexed assets)`,
      loadMore: (rem) => `Load More (${rem} remaining)`,
      viewDetails: 'License & Download →',
      safeBadge: 'CC0 Safe',
      emptyTitle: (q) => `No CC0 asset found for "${q}"? Generate one with AI in 30s`,
      emptyDesc: 'Copy this game-ready 3D prompt and generate a custom mesh with one of the top AI 3D tools:',
      copyBtn: 'Copy Prompt',
      copied: '3D Prompt copied!',
      tryTool: 'Try Free Tier →',
      bottomTitle: 'Need a custom hero prop or matching asset not in the free library?',
      bottomDesc: 'Compare the 6 best AI 3D generators of 2026 by topology, rigging, Blender export, and free credits.',
      bottomBtn: 'Compare AI 3D Tools →',
      newsTitle: 'Weekly Digest: Newly Synced CC0 Game & Blender Assets',
      newsDesc: 'One concise Friday email featuring fresh CC0 models and practical AI 3D tips.',
      newsBtn: 'Subscribe',
      newsSaved: 'Subscribed! (Set newsletter.formAction in config/site.json to connect Buttondown/Brevo)',
      navCatalog: 'CC0 Search',
      navAi: 'AI 3D Compare',
      themeDark: 'Dark',
      themeLight: 'Light'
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
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function initTheme() {
    const saved = localStorage.getItem('mz_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    updateThemeBtn();
  }

  function updateThemeBtn() {
    const btn = $('btnTheme');
    if (!btn) return;
    const isDark = document.documentElement.dataset.theme === 'dark';
    const t = COPY[lang];
    btn.textContent = isDark ? t.themeLight : t.themeDark;
  }

  function buildFallbackSvg(item) {
    const hint = item.visualHint || { c1: '#547aa5', c2: '#385373', c3: '#94a3b8' };
    const label = (item.source || 'CC0').replace(/[<>&"]/g, '');
    return `
      <svg class="thumb-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
        <defs>
          <linearGradient id="g-${item.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${hint.c1}" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="${hint.c2}" stop-opacity="0.12"/>
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#g-${item.id})"/>
        <polygon points="160,44 218,76 160,108 102,76" fill="${hint.c1}" opacity="0.92"/>
        <polygon points="102,76 160,108 160,162 102,130" fill="${hint.c2}" opacity="0.92"/>
        <polygon points="218,76 160,108 160,162 218,130" fill="${hint.c3}" opacity="0.88"/>
      </svg>`;
  }

  function applyStaticCopy() {
    const t = COPY[lang];
    const set = (id, val) => { const el = $(id); if (el) el.textContent = val; };
    set('navCatalog', t.navCatalog);
    set('navAi', t.navAi);
    set('heroTitle', t.heroTitle);
    set('heroDesc', t.heroDesc);
    set('quickLabel', t.quickLabel);
    set('strictCC0Text', t.strictCC0);
    set('bottomTitle', t.bottomTitle);
    set('bottomDesc', t.bottomDesc);
    set('bottomBtn', t.bottomBtn);
    set('newsTitle', t.newsTitle);
    set('newsDesc', t.newsDesc);
    set('newsBtn', t.newsBtn);

    const search = $('searchInput');
    if (search) search.placeholder = t.searchPh;

    const missChip = $('quickMissChip');
    if (missChip) {
      missChip.textContent = t.quickMiss;
      missChip.dataset.q = lang === 'zh' ? '賽博龐克機甲' : 'cyberpunk mech';
    }

    const newsEmail = $('newsEmail');
    if (newsEmail && siteConfig?.newsletter) {
      newsEmail.placeholder = lang === 'zh' ? siteConfig.newsletter.placeholderZh : siteConfig.newsletter.placeholderEn;
    }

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

    const langBtn = $('btnLang');
    if (langBtn) langBtn.textContent = lang === 'zh' ? 'English' : '繁體中文';

    updateThemeBtn();
  }

  function renderTypeChips() {
    const container = $('typeChips');
    if (!container) return;
    const t = COPY[lang];
    const presentTypes = new Set(catalog.map((i) => i.type));
    const order = ['all', 'model', 'kit', 'character', 'texture', 'hdri'].filter((k) => k === 'all' || presentTypes.has(k));
    container.innerHTML = '';
    order.forEach((key) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip ${typeFilter === key ? 'active' : ''}`;
      btn.textContent = t.types[key] || key;
      btn.addEventListener('click', () => {
        typeFilter = key;
        visibleCount = PAGE_SIZE;
        renderTypeChips();
        renderCatalog();
      });
      container.appendChild(btn);
    });
  }

  function getFiltered() {
    const q = query.trim().toLowerCase();
    const res = catalog.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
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

    if (sortBy === 'newest') {
      res.sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')));
    } else if (sortBy === 'lowpoly') {
      res.sort((a, b) => (a.polycount || 9999999) - (b.polycount || 9999999));
    } else {
      res.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
    }
    return res;
  }

  function renderCatalog() {
    const grid = $('assetGrid');
    if (!grid) return;
    const t = COPY[lang];
    const basePrefix = document.documentElement.dataset.basePrefix || './';
    const items = getFiltered();
    const slice = items.slice(0, visibleCount);

    const statsEl = $('statsText');
    if (statsEl) statsEl.textContent = t.statsFmt(slice.length, items.length, catalog.length);

    grid.innerHTML = '';

    if (items.length === 0) {
      $('loadMoreWrap')?.classList.add('hidden');
      $('bottomFunnel')?.classList.add('hidden');
      renderEmptyAiFunnel();
      return;
    }

    $('emptyFunnel')?.classList.add('hidden');
    $('bottomFunnel')?.classList.remove('hidden');

    const frag = document.createDocumentFragment();
    slice.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'asset-card';
      const title = lang === 'zh' ? item.nameZh : item.nameEn;
      const desc = lang === 'zh' ? item.descZh : item.descEn;
      const tags = (lang === 'zh' ? item.tagsZh : item.tagsEn || []).slice(0, 3);
      const detailUrl = `${basePrefix}asset/${item.id}/index.html`;
      const polyTxt = item.polycount ? `${item.polycount.toLocaleString()} tris` : (item.maxRes || '');

      const mediaHtml = item.thumbnailUrl
        ? `<img src="${item.thumbnailUrl}" alt="${title.replace(/"/g, '&quot;')}" loading="lazy" decoding="async" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><div style="display:none;width:100%;height:100%">${buildFallbackSvg(item)}</div>`
        : buildFallbackSvg(item);

      card.innerHTML = `
        <a href="${detailUrl}" class="thumb-wrap" aria-label="${title.replace(/"/g, '&quot;')}">
          ${mediaHtml}
          <span class="source-badge">${item.source}</span>
          <span class="license-badge ${item.strictCC0 ? 'license-safe' : 'license-warn'}">${item.strictCC0 ? t.safeBadge : item.license}</span>
        </a>
        <div class="card-body">
          <div>
            <h3 class="card-title"><a href="${detailUrl}">${title}</a></h3>
            <p class="card-desc">${desc}</p>
          </div>
          <div>
            <div class="tag-list">
              ${tags.map((tg) => `<span class="tag">#${tg}</span>`).join('')}
            </div>
            <div class="card-footer" style="margin-top:10px">
              <span class="mono">${(item.formats || []).slice(0, 3).join(' · ')}${polyTxt ? ` · ${polyTxt}` : ''}</span>
              <a href="${detailUrl}" style="font-weight:600;white-space:nowrap">${t.viewDetails}</a>
            </div>
          </div>
        </div>
      `;
      frag.appendChild(card);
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

  function renderEmptyAiFunnel() {
    const box = $('emptyFunnel');
    if (!box) return;
    const t = COPY[lang];
    const q = query.trim() || (lang === 'zh' ? '客製遊戲道具' : 'custom game prop');
    const promptText = `Game-ready 3D asset of "${q}", clean quad topology, PBR textures (albedo, normal, roughness), neutral studio lighting, centered pivot, ready for Blender and Unity/Godot`;

    const featured = (affiliates?.tools || []).filter((x) => x.featured).slice(0, 3);
    box.classList.remove('hidden');
    box.innerHTML = `
      <h2>${t.emptyTitle(q)}</h2>
      <p>${t.emptyDesc}</p>
      <div class="prompt-box">
        <div class="prompt-head">
          <span>3D Prompt (Blender / Game Ready)</span>
          <button type="button" class="btn" id="btnCopyEmptyPrompt">${t.copyBtn}</button>
        </div>
        <code class="prompt-code mono">${promptText}</code>
      </div>
      <div class="tool-mini-grid">
        ${featured.map((tool) => `
          <a class="tool-mini-card" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px">
                <strong>${tool.name}</strong>
                <span class="mono" style="font-size:12px;color:var(--muted)">${tool.price}</span>
              </div>
              <div style="font-size:13px;color:var(--muted)">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            </div>
            <div style="font-size:13px;font-weight:600;color:var(--accent)">${t.tryTool}</div>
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
    const tableBody = $('aiPageTableBody');
    if (!tableBody || !affiliates) return;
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
          b.className = `chip ${useCase === k ? 'active' : ''}`;
          b.textContent = v;
          b.onclick = () => { useCase = k; renderAi(); };
          chips.appendChild(b);
        });
      }

      const list = useCase === 'all'
        ? affiliates.tools
        : affiliates.tools.filter((tool) => (tool.bestFor || []).includes(useCase));

      tableBody.innerHTML = list.map((tool) => `
        <tr>
          <td><strong>${tool.name}</strong></td>
          <td>
            <div style="font-weight:600;margin-bottom:3px">${lang === 'zh' ? tool.badgeZh : tool.badgeEn}</div>
            <div style="font-size:13px;color:var(--muted)">${lang === 'zh' ? tool.strengthZh : tool.strengthEn}</div>
          </td>
          <td style="font-size:13px;color:var(--muted)">${lang === 'zh' ? tool.freeTierZh : tool.freeTierEn}</td>
          <td class="mono" style="white-space:nowrap">${tool.price}</td>
          <td class="mono" style="font-size:12px;color:var(--muted)">${tool.formats.join(' / ')}</td>
          <td style="white-space:nowrap">
            <a class="btn btn-primary" href="${tool.affiliateUrl}" target="_blank" rel="noopener sponsored">
              ${lang === 'zh' ? '前往試用 →' : 'Try Tool →'}
            </a>
          </td>
        </tr>
      `).join('');
    };

    renderAi();
    window.__rerenderAi = renderAi;
  }

  async function boot() {
    initTheme();
    const basePrefix = document.documentElement.dataset.basePrefix || './';

    $('btnTheme')?.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem('mz_theme', next);
      updateThemeBtn();
    });

    $('btnLang')?.addEventListener('click', () => {
      lang = lang === 'zh' ? 'en' : 'zh';
      applyStaticCopy();
      renderTypeChips();
      renderCatalog();
      if (window.__rerenderAi) window.__rerenderAi();
    });

    // Load data JSONs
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
    renderTypeChips();
    renderCatalog();
    initAiToolsPage();

    $('searchInput')?.addEventListener('input', (e) => {
      query = e.target.value;
      visibleCount = PAGE_SIZE;
      renderCatalog();
    });

    $('polySelect')?.addEventListener('change', (e) => {
      polyFilter = e.target.value;
      visibleCount = PAGE_SIZE;
      renderCatalog();
    });

    $('sortSelect')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      visibleCount = PAGE_SIZE;
      renderCatalog();
    });

    $('chkStrictCC0')?.addEventListener('change', (e) => {
      strictCC0 = e.target.checked;
      visibleCount = PAGE_SIZE;
      renderCatalog();
    });

    $('btnLoadMore')?.addEventListener('click', () => {
      visibleCount += PAGE_SIZE;
      renderCatalog();
    });

    document.querySelectorAll('.quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        query = chip.dataset.q || '';
        const input = $('searchInput');
        if (input) input.value = query;
        typeFilter = 'all';
        polyFilter = 'all';
        if ($('polySelect')) $('polySelect').value = 'all';
        visibleCount = PAGE_SIZE;
        renderTypeChips();
        renderCatalog();
      });
    });

    $('newsletterForm')?.addEventListener('submit', (e) => {
      const action = siteConfig?.newsletter?.formAction;
      if (!action) {
        e.preventDefault();
        if ($('newsEmail')) $('newsEmail').value = '';
        showToast(COPY[lang].newsSaved);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
