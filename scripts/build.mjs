import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function headerHtml(basePrefix, activeNav, lang) {
  const isEn = lang === 'en';
  return `
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="${basePrefix}index.html">
        <span class="brand-mark">M0</span>
        <span>MeshZero</span>
      </a>
      <nav class="nav-links" aria-label="Main navigation">
        <a id="navCatalog" class="nav-link ${activeNav === 'catalog' ? 'active' : ''}" href="${basePrefix}${isEn ? 'en/' : ''}index.html">${isEn ? 'CC0 Search' : 'CC0 資產搜尋'}</a>
        <a id="navAi" class="nav-link ${activeNav === 'ai' ? 'active' : ''}" href="${basePrefix}ai-tools/index.html">${isEn ? 'AI 3D Compare' : 'AI 3D 工具快查'}</a>
      </nav>
      <div class="header-actions">
        <button id="btnLang" type="button" class="btn">${isEn ? '繁體中文' : 'English'}</button>
        <button id="btnTheme" type="button" class="btn btn-ghost">Dark</button>
      </div>
    </div>
  </header>`;
}

function footerHtml(site, catalog) {
  const date = (catalog.generatedAt || new Date().toISOString()).slice(0, 10);
  return `
  <footer class="site-footer">
    <div class="container footer-inner">
      <div>
        <strong>${esc(site.siteName)}</strong> · ${esc(site.taglineZh)}
      </div>
      <div class="mono">
        Indexed: ${catalog.totalCount} assets · Synced: ${date}
      </div>
    </div>
  </footer>`;
}

function layoutHtml({ title, description, lang, basePrefix, activeNav, canonicalPath, site, catalog, body, jsonLd }) {
  const cleanBase = String(site.baseUrl || '').replace(/\/+$/, '');
  const canonicalUrl = cleanBase ? `${cleanBase}${canonicalPath}` : '';
  const altZh = cleanBase ? `${cleanBase}/zh/` : '';
  const altEn = cleanBase ? `${cleanBase}/en/` : '';

  return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'zh-Hant'}" data-default-lang="${lang}" data-base-prefix="${basePrefix}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  ${canonicalUrl ? `<link rel="canonical" href="${esc(canonicalUrl)}" />` : ''}
  ${canonicalPath === '/' || canonicalPath === '/zh/' || canonicalPath === '/en/' ? `
  <link rel="alternate" hreflang="zh-Hant" href="${esc(altZh)}" />
  <link rel="alternate" hreflang="en" href="${esc(altEn)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(cleanBase)}/" />` : ''}
  <link rel="stylesheet" href="${basePrefix}styles.css" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
</head>
<body>
  ${headerHtml(basePrefix, activeNav, lang)}
  <main class="container">
    ${body}
  </main>
  ${footerHtml(site, catalog)}
  <script src="${basePrefix}app.js" defer></script>
</body>
</html>`;
}

function catalogBodyHtml(basePrefix, site, lang) {
  const isEn = lang === 'en';
  const formAction = site?.newsletter?.formAction ? `action="${esc(site.newsletter.formAction)}" method="post" target="_blank"` : '';
  return `
  <section class="hero">
    <div class="hero-card">
      <h1 id="heroTitle">${isEn ? '100% CC0 3D Asset Search for Indie Games & Blender' : '遊戲與 Blender 專用 100% CC0 免費 3D 資產搜尋'}</h1>
      <p id="heroDesc" class="hero-desc">${esc(isEn ? site.taglineEn : site.taglineZh)}</p>

      <div class="search-row">
        <input id="searchInput" class="search-input" type="search" autocomplete="off" />
      </div>

      <div class="quick-row">
        <span id="quickLabel">${isEn ? 'Quick try:' : '快速試搜：'}</span>
        <button type="button" class="chip quick-chip" data-q="chair">椅子 / Chair</button>
        <button type="button" class="chip quick-chip" data-q="dungeon">地牢 / Dungeon</button>
        <button type="button" class="chip quick-chip" data-q="character">角色綁骨 / Rigged</button>
        <button type="button" class="chip quick-chip" data-q="barrel">木桶 / Barrel</button>
        <button type="button" class="chip quick-chip" id="quickMissChip" data-q="賽博龐克機甲"></button>
      </div>

      <div class="filter-bar">
        <div id="typeChips" class="filter-group"></div>
        <div class="filter-group">
          <select id="polySelect" class="select-input" aria-label="Polycount filter">
            <option value="all">所有面數</option>
            <option value="low">低面數 (≤3K)</option>
            <option value="mid">中面數 (3K–20K)</option>
            <option value="high">高精細 (&gt;20K)</option>
          </select>
          <select id="sortSelect" class="select-input" aria-label="Sort order">
            <option value="popular">依熱門度</option>
            <option value="newest">依最新上架</option>
            <option value="lowpoly">低面數優先</option>
          </select>
          <label class="checkbox-label">
            <input id="chkStrictCC0" type="checkbox" />
            <span id="strictCC0Text">${isEn ? 'Strict CC0 only' : '只看 100% 真 CC0（免署名）'}</span>
          </label>
        </div>
      </div>
    </div>
  </section>

  <div class="stats-row">
    <span id="statsText"></span>
    <span><a href="${basePrefix}ai-tools/index.html">${isEn ? 'Compare 2026 AI 3D Generators →' : '2026 AI 3D 生成工具比較表 →'}</a></span>
  </div>

  <div id="assetGrid" class="asset-grid"></div>

  <div id="loadMoreWrap" class="load-more-wrap hidden">
    <button id="btnLoadMore" type="button" class="btn"></button>
  </div>

  <section id="emptyFunnel" class="funnel-box hidden"></section>

  <section id="bottomFunnel" class="funnel-box">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
      <div style="max-width:680px">
        <h2 id="bottomTitle"></h2>
        <p id="bottomDesc" style="margin-bottom:0"></p>
      </div>
      <a id="bottomBtn" class="btn btn-primary" href="${basePrefix}ai-tools/index.html"></a>
    </div>
  </section>

  <section class="newsletter-bar">
    <div style="max-width:560px">
      <h3 id="newsTitle" style="margin:0 0 4px;font-size:16px"></h3>
      <p id="newsDesc" style="margin:0;font-size:13px;color:var(--muted)"></p>
    </div>
    <form id="newsletterForm" class="newsletter-form" ${formAction}>
      <input id="newsEmail" name="email" type="email" required class="search-input" style="min-width:230px;padding:9px 12px;font-size:14px" />
      <button id="newsBtn" type="submit" class="btn btn-primary"></button>
    </form>
  </section>`;
}

function aiToolsBodyHtml(affiliates) {
  return `
  <section class="hero">
    <div class="hero-card">
      <h1>2026 AI 3D 模型生成工具快查表 · AI 3D Generator Matrix</h1>
      <p class="hero-desc">找不到現成 CC0 免費模型時，依照你的用途（遊戲低面數、Blender 貼圖、角色綁骨、高精細底模）快速挑出最划算的 AI 3D 生成工具。</p>
      <div class="filter-bar" style="margin-top:12px">
        <div id="aiUseCaseChips" class="filter-group"></div>
        <span class="mono" style="font-size:12px;color:var(--muted)">Updated: ${esc(affiliates.lastReviewed)}</span>
      </div>
    </div>
  </section>

  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>工具 / Tool</th>
          <th>特色與定位 / Best For</th>
          <th>免費額度 / Free Tier</th>
          <th>起始月費 / Price</th>
          <th>支援格式 / Formats</th>
          <th>連結 / Action</th>
        </tr>
      </thead>
      <tbody id="aiPageTableBody"></tbody>
    </table>
  </div>

  <p style="margin-top:14px;font-size:12px;color:var(--muted)">
    ${esc(affiliates.disclosureZh)}<br/>
    ${esc(affiliates.disclosureEn)}
  </p>`;
}

function assetDetailBodyHtml(item, affiliates) {
  const featured = (affiliates.tools || []).filter((t) => t.featured).slice(0, 3);
  const safe = Boolean(item.strictCC0);
  const promptText = `Game-ready 3D model inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender and Unity/Godot ready`;

  return `
  <div style="padding-top:20px;font-size:13px;color:var(--muted)">
    <a href="../../index.html">← 返回 CC0 資產搜尋 / Back to Search</a>
  </div>

  <div class="detail-grid">
    <div class="panel" style="padding:0;overflow:hidden">
      <div class="thumb-wrap" style="border-bottom:none;aspect-ratio:4/3">
        ${item.thumbnailUrl
          ? `<img src="${esc(item.thumbnailUrl)}" alt="${esc(item.nameEn)}" />`
          : `<div style="display:grid;place-items:center;height:100%;font-weight:700;font-size:20px;color:var(--muted)">${esc(item.source)} · ${esc(item.nameEn)}</div>`}
        <span class="source-badge">${esc(item.source)}</span>
        <span class="license-badge ${safe ? 'license-safe' : 'license-warn'}">${esc(safe ? 'CC0 免署名商用' : item.license)}</span>
      </div>
    </div>

    <div class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:16px">
      <div>
        <h1 style="margin:0 0 6px;font-size:22px;line-height:1.3">${esc(item.nameZh)}</h1>
        <p style="margin:0 0 12px;font-size:14px;color:var(--muted)">${esc(item.nameEn)} · ${esc(item.source)}</p>
        <p style="margin:0 0 8px;font-size:14px">${esc(item.descZh)}</p>
        <p style="margin:0;font-size:13px;color:var(--muted)">${esc(item.descEn)}</p>
      </div>

      <div style="padding:14px;border-radius:8px;background:var(--bg);border:1px solid var(--border)">
        <div style="font-weight:700;font-size:13px;color:${safe ? 'var(--safe)' : 'var(--warn)'}">
          ${safe ? '授權除雷檢查：安全（100% 真 CC0）' : '授權除雷提醒：下載前請確認條款'}
        </div>
        <p style="margin:6px 0 0;font-size:13px;color:var(--muted)">${esc(item.licenseNoteZh)}</p>
        <div class="license-grid">
          <div class="license-cell">
            <div style="color:var(--muted)">商業用途</div>
            <strong style="color:var(--safe)">可以 / OK</strong>
          </div>
          <div class="license-cell">
            <div style="color:var(--muted)">免標示出處</div>
            <strong style="color:${safe ? 'var(--safe)' : 'var(--warn)'}">${safe ? '免署名 / No' : '需確認 / Check'}</strong>
          </div>
          <div class="license-cell">
            <div style="color:var(--muted)">檔案格式</div>
            <strong class="mono">${esc((item.formats || []).slice(0, 2).join(', '))}</strong>
          </div>
        </div>
      </div>

      <div class="tag-list">
        ${item.polycount ? `<span class="tag mono">Polycount: ${item.polycount.toLocaleString()}</span>` : ''}
        ${item.maxRes ? `<span class="tag mono">Max Res: ${esc(item.maxRes)}</span>` : ''}
        ${(item.engines || []).map((e) => `<span class="tag">${esc(e)}</span>`).join('')}
        ${(item.tagsZh || []).slice(0, 5).map((tg) => `<span class="tag">#${esc(tg)}</span>`).join('')}
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-primary" style="flex:1" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
          前往 ${esc(item.source)} 免費下載 ↗
        </a>
        <a class="btn" href="../../ai-tools/index.html">用 AI 生成變體 →</a>
      </div>
    </div>
  </div>

  <section class="funnel-box">
    <h3>需要「${esc(item.nameEn)}」的其他造型變體？用 AI 30 秒生成</h3>
    <p>若免費 CC0 模型的風格、破損程度或比例不完全符合你的遊戲世界觀，可直接參考這組 Prompt 生成客製款：</p>
    <div class="prompt-box">
      <code class="prompt-code mono">${esc(promptText)}</code>
    </div>
    <div class="tool-mini-grid">
      ${featured.map((tool) => `
        <a class="tool-mini-card" href="${esc(tool.affiliateUrl)}" target="_blank" rel="noopener sponsored">
          <div>
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
              <strong>${esc(tool.name)}</strong>
              <span class="mono" style="font-size:12px;color:var(--muted)">${esc(tool.price)}</span>
            </div>
            <div style="font-size:13px;color:var(--muted)">${esc(tool.badgeZh)}</div>
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--accent)">免費額度試用 →</div>
        </a>
      `).join('')}
    </div>
  </section>`;
}

async function writeFileEnsured(target, content) {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, 'utf8');
}

async function main() {
  const site = JSON.parse(await fs.readFile(path.join(ROOT, 'config/site.json'), 'utf8'));
  const affiliates = JSON.parse(await fs.readFile(path.join(ROOT, 'config/affiliates.json'), 'utf8'));
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'data/catalog.json'), 'utf8'));
  const styles = await fs.readFile(path.join(ROOT, 'src/styles.css'), 'utf8');
  const appJs = await fs.readFile(path.join(ROOT, 'src/app.js'), 'utf8');

  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });

  // Copy static assets & public JSON data
  await writeFileEnsured(path.join(DIST, 'styles.css'), styles);
  await writeFileEnsured(path.join(DIST, 'app.js'), appJs);
  await writeFileEnsured(path.join(DIST, 'data/catalog.json'), JSON.stringify(catalog));
  await writeFileEnsured(path.join(DIST, 'data/affiliates.json'), JSON.stringify(affiliates));
  await writeFileEnsured(path.join(DIST, 'data/site.json'), JSON.stringify(site));

  // Create .nojekyll for GitHub Pages
  await writeFileEnsured(path.join(DIST, '.nojekyll'), '');

  // 1. Main index (zh-TW default)
  const homeZh = layoutHtml({
    title: `${site.siteName} — ${site.taglineZh}`,
    description: site.taglineZh,
    lang: 'zh',
    basePrefix: './',
    activeNav: 'catalog',
    canonicalPath: '/',
    site,
    catalog,
    body: catalogBodyHtml('./', site, 'zh')
  });
  await writeFileEnsured(path.join(DIST, 'index.html'), homeZh);

  // 2. Dedicated /zh/ and /en/ SEO entry pages
  const zhPage = layoutHtml({
    title: `${site.siteName} — ${site.taglineZh}`,
    description: site.taglineZh,
    lang: 'zh',
    basePrefix: '../',
    activeNav: 'catalog',
    canonicalPath: '/zh/',
    site,
    catalog,
    body: catalogBodyHtml('../', site, 'zh')
  });
  await writeFileEnsured(path.join(DIST, 'zh/index.html'), zhPage);

  const enPage = layoutHtml({
    title: `${site.siteName} — ${site.taglineEn}`,
    description: site.taglineEn,
    lang: 'en',
    basePrefix: '../',
    activeNav: 'catalog',
    canonicalPath: '/en/',
    site,
    catalog,
    body: catalogBodyHtml('../', site, 'en')
  });
  await writeFileEnsured(path.join(DIST, 'en/index.html'), enPage);

  // 3. Dedicated AI 3D Tool Comparison page
  const aiPage = layoutHtml({
    title: `2026 AI 3D 模型生成工具比較表 | ${site.siteName}`,
    description: '實測比較 Tripo 3D、Meshy AI、3D AI Studio、Ludo.ai、Rodin、Sloyd 的免費額度、四邊面拓撲與遊戲／Blender 匯出支援。',
    lang: 'zh',
    basePrefix: '../',
    activeNav: 'ai',
    canonicalPath: '/ai-tools/',
    site,
    catalog,
    body: aiToolsBodyHtml(affiliates)
  });
  await writeFileEnsured(path.join(DIST, 'ai-tools/index.html'), aiPage);

  // 4. Individual SEO detail pages for each asset
  const maxDetail = site?.seo?.maxDetailPages || 600;
  const detailItems = (catalog.items || []).slice(0, maxDetail);
  const sitemapUrls = ['/', '/zh/', '/en/', '/ai-tools/'];

  for (const item of detailItems) {
    const relPath = `/asset/${item.id}/`;
    sitemapUrls.push(relPath);
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': '3DModel',
      name: `${item.nameZh} | ${item.nameEn}`,
      description: item.descEn,
      license: item.strictCC0 ? 'https://creativecommons.org/publicdomain/zero/1.0/' : item.url,
      encodingFormat: (item.formats || []).join(', '),
      url: item.url
    };
    const html = layoutHtml({
      title: `${item.nameZh} — 免費 CC0 3D 資產 | ${site.siteName}`,
      description: `${item.descZh} ${item.descEn}`,
      lang: 'zh',
      basePrefix: '../../',
      activeNav: 'catalog',
      canonicalPath: relPath,
      site,
      catalog,
      body: assetDetailBodyHtml(item, affiliates),
      jsonLd
    });
    await writeFileEnsured(path.join(DIST, `asset/${item.id}/index.html`), html);
  }

  // 5. sitemap.xml & robots.txt
  const cleanBase = String(site.baseUrl || 'https://example.com').replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${esc(cleanBase + u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
  await writeFileEnsured(path.join(DIST, 'sitemap.xml'), sitemapXml);
  await writeFileEnsured(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cleanBase}/sitemap.xml\n`);

  console.log(`[build] Generated static site in dist/ (${sitemapUrls.length} SEO HTML pages + sitemap.xml)`);
}

main().catch((err) => {
  console.error('[build] Fatal error:', err);
  process.exit(1);
});
