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

function topbarHtml({ basePrefix, activeNav, lang, site, showSearch }) {
  const isEn = lang === 'en';
  return `
  <header class="topbar">
    <div class="topbar-left">
      ${showSearch ? `<button id="btnMobileMenu" type="button" class="btn mobile-menu-btn" aria-label="Menu">☰</button>` : ''}
      <a class="brand" href="${basePrefix}index.html">
        <span class="brand-mark">CC0</span>
        <span>${esc(site.siteName)}</span>
      </a>
    </div>

    ${showSearch ? `
    <div class="topbar-search">
      <input id="searchInput" class="search-input" type="search" autocomplete="off" placeholder="${isEn ? 'Search 536 free CC0 3D assets...' : '搜尋 536 筆免費 3D 資產...'}" />
      <button id="btnClearSearch" type="button" class="search-clear hidden" aria-label="Clear">✕</button>
    </div>` : ''}

    <div class="topbar-right">
      <a id="navLibrary" class="nav-pill ${activeNav === 'catalog' ? 'active' : ''}" href="${basePrefix}${isEn ? 'en/' : ''}index.html">${isEn ? 'Library' : '資產庫'}</a>
      <a id="navAi" class="nav-pill ${activeNav === 'ai' ? 'active' : ''}" href="${basePrefix}ai-tools/index.html">${isEn ? 'AI 3D Compare' : 'AI 3D 工具快查'}</a>
      <button id="btnLang" type="button" class="btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>`;
}

function layoutHtml({ title, description, lang, basePrefix, activeNav, canonicalPath, site, showSearch, body, jsonLd }) {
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
  ${topbarHtml({ basePrefix, activeNav, lang, site, showSearch })}
  ${body}
  <script src="${basePrefix}app.js" defer></script>
</body>
</html>`;
}

function catalogWorkspaceHtml(basePrefix, site, lang, catalog) {
  const isEn = lang === 'en';
  const formAction = site?.newsletter?.formAction ? `action="${esc(site.newsletter.formAction)}" method="post" target="_blank"` : '';
  return `
  <div class="workspace">
    <!-- Left Category Rail (Classic Quixel Megascans Style) -->
    <aside id="sidebar" class="sidebar">
      <div class="side-section">
        <div id="sideHeadingBrowse" class="side-heading">${isEn ? 'Browse' : '瀏覽類型'}</div>
        <div id="sideBrowse"></div>
      </div>

      <div class="side-divider"></div>

      <div class="side-section">
        <div id="sideHeadingCats" class="side-heading">${isEn ? 'Categories' : '主題分類'}</div>
        <div id="sideCategories"></div>
      </div>

      <div class="side-divider"></div>

      <div class="side-section">
        <div id="sideHeadingFilters" class="side-heading">${isEn ? 'Filters' : '篩選條件'}</div>
        <label class="side-toggle">
          <input id="chkStrictCC0" type="checkbox" />
          <span id="strictCC0Text">${isEn ? '100% Strict CC0 Only' : '只看 100% 真 CC0（免署名）'}</span>
        </label>
        <div style="padding:6px 8px">
          <select id="polySelect" class="select-dark" style="width:100%" aria-label="Polycount filter">
            <option value="all">所有面數</option>
            <option value="low">低面數 (≤3K 遊戲)</option>
            <option value="mid">中面數 (3K–20K)</option>
            <option value="high">高精細 (&gt;20K Blender)</option>
          </select>
        </div>
      </div>

      <div class="side-divider"></div>

      <div class="side-section">
        <div id="sideHeadingSources" class="side-heading">${isEn ? 'Collections' : '精選來源'}</div>
        <div id="sideSources"></div>
      </div>
    </aside>

    <!-- Center Gallery Viewport -->
    <main class="viewport">
      <!-- Featured Collection Strip -->
      <div class="collection-strip">
        <button type="button" class="collection-tile" data-preset="kits">
          <div class="collection-kicker">COLLECTION</div>
          <div class="collection-title">${isEn ? 'Indie Game Kits' : '獨立遊戲模組套件'}</div>
          <div class="collection-sub">Kenney · Quaternius · KayKit</div>
        </button>
        <button type="button" class="collection-tile" data-preset="chars">
          <div class="collection-kicker">RIGGED &amp; BASE</div>
          <div class="collection-title">${isEn ? 'Characters & Base Meshes' : '角色綁骨與 Blender 底模'}</div>
          <div class="collection-sub">Blender Studio · Humanoid</div>
        </button>
        <button type="button" class="collection-tile" data-preset="lowpoly">
          <div class="collection-kicker">GAME READY</div>
          <div class="collection-title">${isEn ? 'Low-Poly ≤ 3K Tris' : '低面數效能友善 (≤3K)'}</div>
          <div class="collection-sub">Unity · Godot · Unreal</div>
        </button>
        <button type="button" class="collection-tile" data-preset="miss">
          <div class="collection-kicker">AI FALLBACK</div>
          <div class="collection-title">${isEn ? 'Missing an Asset?' : '找不到特定造型？'}</div>
          <div class="collection-sub">${isEn ? 'Try AI 3D Prompt Generator' : '試測 AI 30 秒生成補缺'}</div>
        </button>
      </div>

      <!-- Toolbar -->
      <div class="toolbar">
        <div class="toolbar-left">
          <h1 id="viewportTitle" class="toolbar-title">${isEn ? 'All Assets' : '全部資產'}</h1>
          <span id="viewportCount" class="toolbar-meta mono"></span>
        </div>
        <div class="toolbar-right">
          <button id="btnDensity" type="button" class="btn">${isEn ? 'Compact Grid' : '緊密檢視'}</button>
          <select id="sortSelect" class="select-dark" aria-label="Sort order">
            <option value="popular">熱門度</option>
            <option value="newest">最新上架</option>
            <option value="lowpoly">低面數優先</option>
          </select>
        </div>
      </div>

      <!-- Square Visual Asset Grid -->
      <div id="assetGrid" class="asset-grid"></div>

      <div id="loadMoreWrap" class="load-more-wrap hidden">
        <button id="btnLoadMore" type="button" class="btn"></button>
      </div>

      <!-- Empty State AI Conversion Panel -->
      <section id="emptyFunnel" class="funnel-panel hidden"></section>

      <!-- Compact Newsletter Footer Bar -->
      <section class="newsletter-strip">
        <div>
          <strong id="newsTitle" style="font-size:13px;display:block"></strong>
          <span class="mono" style="font-size:11px;color:var(--muted)">CC0Vault · ${catalog.totalCount} indexed assets · Synced ${(catalog.generatedAt || '').slice(0, 10)}</span>
        </div>
        <form id="newsletterForm" style="display:flex;gap:8px;flex-wrap:wrap" ${formAction}>
          <input id="newsEmail" name="email" type="email" required class="search-input" style="width:240px" />
          <button id="newsBtn" type="submit" class="btn btn-primary"></button>
        </form>
      </section>
    </main>

    <!-- Right-Side Asset Inspector Drawer (hidden until tile clicked) -->
    <aside id="inspector" class="inspector hidden" aria-label="Asset Inspector"></aside>
  </div>`;
}

function aiToolsPageHtml(affiliates) {
  return `
  <main class="page-container">
    <div class="funnel-panel">
      <div class="collection-kicker">AI 3D WORKFLOW MATRIX</div>
      <h1 style="margin:4px 0 8px;font-size:24px">2026 AI 3D 模型生成工具快查表 · AI 3D Generator Matrix</h1>
      <p style="margin:0 0 14px;color:var(--muted);font-size:14px">在免費 CC0 資產庫找不到剛好符合的物件時，依用途一鍵篩選出拓撲、綁骨與費用最划算的 AI 3D 工具。</p>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border)">
        <div id="aiUseCaseChips" style="display:flex;gap:6px;flex-wrap:wrap"></div>
        <span class="mono" style="font-size:11px;color:var(--muted)">Last Reviewed: ${esc(affiliates.lastReviewed)}</span>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Tool</th>
            <th>Best For / 定位</th>
            <th>Free Tier</th>
            <th>Price</th>
            <th>Formats</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="aiPageTableBody"></tbody>
      </table>
    </div>

    <p style="margin-top:14px;font-size:12px;color:var(--muted)">
      ${esc(affiliates.disclosureZh)}<br/>
      ${esc(affiliates.disclosureEn)}
    </p>
  </main>`;
}

function assetDetailPageHtml(item, affiliates) {
  const featured = (affiliates.tools || []).filter((t) => t.featured).slice(0, 3);
  const safe = Boolean(item.strictCC0);
  const promptText = `Game-ready 3D model inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender & Unity/Godot ready`;

  return `
  <main class="page-container">
    <div style="font-size:13px;margin-bottom:14px">
      <a href="../../index.html">← 返回 CC0Vault 資產庫 / Back to Library</a>
    </div>

    <div class="detail-grid">
      <div class="funnel-panel" style="padding:0;overflow:hidden">
        <div class="inspector-preview" style="aspect-ratio:4/3;border-bottom:none">
          ${item.thumbnailUrl
            ? `<img src="${esc(item.thumbnailUrl)}" alt="${esc(item.nameEn)}" />`
            : `<div style="display:grid;place-items:center;height:100%;font-weight:700;color:var(--muted)">${esc(item.source)} · ${esc(item.nameEn)}</div>`}
          <div class="tile-top">
            <span class="tile-source">${esc(item.source)}</span>
            <span class="tile-lic ${safe ? 'safe' : 'warn'}">${esc(safe ? '100% CC0' : item.license)}</span>
          </div>
        </div>
      </div>

      <div class="funnel-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px">
        <div>
          <h1 style="margin:0 0 4px;font-size:22px;line-height:1.3">${esc(item.nameZh)}</h1>
          <div class="mono" style="font-size:12px;color:var(--muted);margin-bottom:10px">${esc(item.nameEn)} · ${esc(item.source)}</div>
          <p style="margin:0 0 6px;font-size:13px">${esc(item.descZh)}</p>
          <p style="margin:0;font-size:12px;color:var(--muted)">${esc(item.descEn)}</p>
        </div>

        <div class="spec-grid">
          <div class="spec-cell">
            <div class="spec-label">Polycount</div>
            <div class="spec-val mono">${item.polycount ? item.polycount.toLocaleString() : 'Pack / Multi'}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Max Resolution</div>
            <div class="spec-val mono">${esc(item.maxRes || 'Stylized / PBR')}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Formats</div>
            <div class="spec-val mono">${esc((item.formats || []).join(', '))}</div>
          </div>
          <div class="spec-cell">
            <div class="spec-label">Engines</div>
            <div class="spec-val">${esc((item.engines || []).join(', '))}</div>
          </div>
        </div>

        <div class="license-box">
          <div style="font-size:12px;font-weight:700;color:${safe ? 'var(--safe)' : 'var(--warn)'}">
            ${safe ? '授權除雷檢查：安全（100% 真 CC0 免署名商用）' : '授權除雷提醒：下載前請確認條款'}
          </div>
          <p style="margin:5px 0 0;font-size:12px;color:var(--muted)">${esc(item.licenseNoteZh)}</p>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-primary" style="flex:1;padding:10px" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">
            前往 ${esc(item.source)} 免費下載 ↗
          </a>
          <a class="btn" href="../../ai-tools/index.html">用 AI 生成變體 →</a>
        </div>
      </div>
    </div>

    <section class="funnel-panel" style="margin-top:20px">
      <div class="collection-kicker">AI 3D VARIANT GENERATOR</div>
      <h2 style="margin:4px 0 6px;font-size:17px">需要「${esc(item.nameEn)}」的客製變體？用 AI 30 秒生成</h2>
      <p style="margin:0;font-size:13px;color:var(--muted)">複製這段針對 Blender / 遊戲引擎最佳化的英文 Prompt，直接生成專屬變體：</p>
      <div class="prompt-box">
        <code class="mono" style="font-size:12px;color:var(--fg);word-break:break-word">${esc(promptText)}</code>
      </div>
      <div class="tool-mini-grid">
        ${featured.map((tool) => `
          <a class="tool-mini-card" href="${esc(tool.affiliateUrl)}" target="_blank" rel="noopener sponsored">
            <div>
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                <strong>${esc(tool.name)}</strong>
                <span class="mono" style="font-size:11px;color:var(--muted)">${esc(tool.price)}</span>
              </div>
              <div style="font-size:12px;color:var(--muted)">${esc(tool.badgeZh)}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--accent)">免費額度試用 →</div>
          </a>
        `).join('')}
      </div>
    </section>
  </main>`;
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

  await writeFileEnsured(path.join(DIST, 'styles.css'), styles);
  await writeFileEnsured(path.join(DIST, 'app.js'), appJs);
  await writeFileEnsured(path.join(DIST, 'data/catalog.json'), JSON.stringify(catalog));
  await writeFileEnsured(path.join(DIST, 'data/affiliates.json'), JSON.stringify(affiliates));
  await writeFileEnsured(path.join(DIST, 'data/site.json'), JSON.stringify(site));
  await writeFileEnsured(path.join(DIST, '.nojekyll'), '');

  await writeFileEnsured(path.join(DIST, 'index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineZh}`,
    description: site.taglineZh,
    lang: 'zh',
    basePrefix: './',
    activeNav: 'catalog',
    canonicalPath: '/',
    site,
    showSearch: true,
    body: catalogWorkspaceHtml('./', site, 'zh', catalog)
  }));

  await writeFileEnsured(path.join(DIST, 'zh/index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineZh}`,
    description: site.taglineZh,
    lang: 'zh',
    basePrefix: '../',
    activeNav: 'catalog',
    canonicalPath: '/zh/',
    site,
    showSearch: true,
    body: catalogWorkspaceHtml('../', site, 'zh', catalog)
  }));

  await writeFileEnsured(path.join(DIST, 'en/index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineEn}`,
    description: site.taglineEn,
    lang: 'en',
    basePrefix: '../',
    activeNav: 'catalog',
    canonicalPath: '/en/',
    site,
    showSearch: true,
    body: catalogWorkspaceHtml('../', site, 'en', catalog)
  }));

  await writeFileEnsured(path.join(DIST, 'ai-tools/index.html'), layoutHtml({
    title: `2026 AI 3D 模型生成工具快查表 | ${site.siteName}`,
    description: '實測比較 Tripo 3D、Meshy AI、3D AI Studio、Ludo.ai、Rodin、Sloyd 的免費額度、四邊面拓撲與遊戲／Blender 匯出支援。',
    lang: 'zh',
    basePrefix: '../',
    activeNav: 'ai',
    canonicalPath: '/ai-tools/',
    site,
    showSearch: false,
    body: aiToolsPageHtml(affiliates)
  }));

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
    await writeFileEnsured(path.join(DIST, `asset/${item.id}/index.html`), layoutHtml({
      title: `${item.nameZh} — 免費 CC0 3D 資產 | ${site.siteName}`,
      description: `${item.descZh} ${item.descEn}`,
      lang: 'zh',
      basePrefix: '../../',
      activeNav: 'catalog',
      canonicalPath: relPath,
      site,
      showSearch: false,
      body: assetDetailPageHtml(item, affiliates),
      jsonLd
    }));
  }

  const cleanBase = String(site.baseUrl || 'https://example.com').replace(/\/+$/, '');
  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${esc(cleanBase + u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
  await writeFileEnsured(path.join(DIST, 'sitemap.xml'), sitemapXml);
  await writeFileEnsured(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cleanBase}/sitemap.xml\n`);

  console.log(`[build] Generated CC0Vault Quixel-style static site in dist/ (${sitemapUrls.length} SEO HTML pages)`);
}

main().catch((err) => {
  console.error('[build] Fatal error:', err);
  process.exit(1);
});
