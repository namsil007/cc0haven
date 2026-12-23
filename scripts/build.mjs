import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TAXONOMY_SECTIONS } from './taxonomy.mjs';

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

function lookupTaxLabels(item) {
  const secKey = item.section || item.type;
  const sec = TAXONOMY_SECTIONS.find((s) => s.key === secKey);
  const cat = sec?.categories?.find((c) => c.key === item.catKey);
  const sub = cat?.subs?.find((s) => s.key === item.subCatKey);
  return { sec, cat, sub };
}

const ICONS = {
  home: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  globe: '<svg class="nav-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  spark: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M12 3l2.2 6.2L20 12l-5.8 2.8L12 21l-2.2-6.2L4 12l5.8-2.8z"/></svg>',
  shield: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
  heart: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9-8.5C1.5 8.3 3.7 5 7 5c1.9 0 3.5 1 5 2.7C13.5 6 15.1 5 17 5c3.3 0 5.5 3.3 4 6.5-2 4.1-9 8.5-9 8.5z"/></svg>',
  search: '<svg class="pill-search-icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg>',
  caret: '<svg class="select-caret" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>'
};

const SEO_CATEGORIES = [
  // ---- Top-Level Sections ----
  {
    slug: 'surfaces',
    query: 'type=texture',
    titleEn: 'Free CC0 PBR Surfaces & Textures (Up to 8K)',
    titleZh: '免費 CC0 PBR 材質與實拍貼圖（最高 8K）',
    descEn: 'Seamless 8K PBR surfaces from Poly Haven and ambientCG plus public-domain 2D photo textures — zero login, commercial-safe CC0.',
    descZh: '匯集 Poly Haven、ambientCG 最高 8K 無縫 PBR 材質組，以及 Texture Ninja 2D 實拍貼圖照片，全站免登入可商用免署名。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'texture'
  },
  {
    slug: '3d-plants',
    query: 'type=plant',
    titleEn: 'Free CC0 3D Plants, Trees & Foliage Scans',
    titleZh: '免費 CC0 3D 植物、樹木、草叢與枯木掃描',
    descEn: 'Megascans-style 3D plants, trees, saplings, potted flowers, grass tufts, moss, logs, and stumps with 8K PBR textures — zero login CC0.',
    descZh: '免登入直載 8K 寫實樹木、樹苗、灌木蕨類、盆栽花卉、苔蘚草叢與枯木樹樁 3D 掃描資產。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'plant'
  },
  {
    slug: 'game-kits',
    query: 'type=kit',
    titleEn: 'Free CC0 3D Game Kits (Unity, Godot & Unreal)',
    titleZh: '免費 CC0 遊戲 3D 套件（Unity / Godot / Unreal）',
    descEn: 'Modular low-poly dungeon, city, space, medieval, and survival 3D game kits with zero login and commercial-safe CC0 licenses.',
    descZh: '免登入直載低面數模組化地牢、城市、太空、中世紀與生存遊戲 3D 套件，全數可商用免署名。',
    cover: 'images/col_gamekits.jpg',
    matchFn: (item) => item.section === 'kit'
  },
  {
    slug: 'characters',
    query: 'type=character',
    titleEn: 'Free CC0 Rigged 3D Characters & Sculpt Base Meshes',
    titleZh: '免費 CC0 綁骨 3D 角色與雕刻底模',
    descEn: 'Rigged & animated low-poly characters, monsters, adventurers, and Blender Studio quad anatomy base meshes under CC0.',
    descZh: '含骨架動畫的風格化怪物、冒險者角色與 Blender 官方四邊面人體雕刻底模，免登入免費商用。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'character'
  },

  // ---- Fine-Grained 3D Model Categories ----
  {
    slug: 'furniture',
    query: 'type=model&cat=furniture',
    titleEn: 'Free CC0 3D Furniture & Interior Models',
    titleZh: '免費 CC0 3D 家具與室內設計模型',
    descEn: 'Seating, sofas, tables, cabinets, shelves, and beds with clean quad topology and PBR textures for Blender and Unreal.',
    descZh: '沙發、椅子、餐桌、櫥櫃、層架與床組 3D 模型，支援 Blender 與 Unreal 室內設計與遊戲場景。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'furniture'
  },
  {
    slug: 'museum-scans',
    query: 'type=model&cat=historical',
    titleEn: 'Free CC0 Museum Sculpture & Historical 3D Scans',
    titleZh: '免費 CC0 博物館古典雕像與文物 3D 掃描檔',
    descEn: 'High-resolution Public Domain CC0 3D scans of museum marble & bronze sculptures, fossils, and historical artifacts ready for Blender and 3D printing.',
    descZh: '匯集全球博物館公眾領域古典雕像、浮雕與化石高精度 3D 掃描檔，免登入直載 STL / GLB。',
    cover: 'images/col_museum_scans.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'historical'
  },
  {
    slug: 'props',
    query: 'type=model&cat=industrial',
    titleEn: 'Free CC0 3D Industrial, Tools & Workshop Models',
    titleZh: '免費 CC0 3D 工業設備、手工具與工坊道具',
    descEn: 'Hand tools, power tools, workshop equipment, industrial pipes, electrical boxes, and safety props — zero login CC0.',
    descZh: '手工具、電動工具、工坊設備、工業管線、配電箱與警示道具 3D 模型，免登入直載。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'industrial'
  },
  {
    slug: 'food-kitchen',
    query: 'type=model&cat=food',
    titleEn: 'Free CC0 3D Food, Fruit & Kitchen Models',
    titleZh: '免費 CC0 3D 食物、蔬果與廚房餐具模型',
    descEn: 'Photoscanned 3D bread, pastries, fruits, produce, cookware, tableware, and drink models under CC0 with zero login.',
    descZh: '實物掃描麵包、甜點、蔬果、鍋具、餐具與飲品 3D 模型，免登入免費商用。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'food'
  },
  {
    slug: 'lighting',
    query: 'type=model&cat=lighting',
    titleEn: 'Free CC0 3D Lighting, Lamps & Lantern Models',
    titleZh: '免費 CC0 3D 燈具、吊燈、街燈與提燈模型',
    descEn: 'Chandeliers, modern lamps, lanterns, flashlights, street lights, and candles ready for Blender Cycles & Unreal Engine.',
    descZh: '吊燈、現代立燈、提燈、手電筒、街燈與蠟燭 3D 模型，支援 Blender 與遊戲引擎。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'lighting'
  },
  {
    slug: 'containers',
    query: 'type=model&cat=containers',
    titleEn: 'Free CC0 3D Containers, Crates, Barrels & Bottles',
    titleZh: '免費 CC0 3D 容器、木箱、油桶與瓶罐模型',
    descEn: 'Wooden crates, cardboard boxes, metal barrels, jerrycans, spray cans, and storage baskets for game environments.',
    descZh: '木箱、紙箱、鐵油桶、油壺、噴漆罐與提籃等遊戲環境必備儲物道具 3D 模型。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'containers'
  },
  {
    slug: 'electronics',
    query: 'type=model&cat=electronics',
    titleEn: 'Free CC0 3D Electronics, Audio & Appliance Models',
    titleZh: '免費 CC0 3D 電子儀器、音響與家電模型',
    descEn: 'Cameras, TVs, Hi-Fi systems, vintage radios, lab instruments, home appliances, and clocks with PBR textures.',
    descZh: '相機、電視、音響、復古收音機、實驗儀器、家電與時鐘 3D 模型，附帶 PBR 貼圖。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'electronics'
  },
  {
    slug: 'rocks',
    query: 'type=model&cat=nature_rock',
    titleEn: 'Free CC0 3D Rocks, Boulders & Cliff Scans',
    titleZh: '免費 CC0 3D 岩石、巨石與峭壁掃描模型',
    descEn: 'Photogrammetry rock formations, mossy boulders, stone sets, and coastal cliffs with up to 8K PBR textures.',
    descZh: '高精細寫實岩石、巨石、青苔石組與海岸峭壁 3D 掃描模型，支援 Blender 與 Unreal。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'model' && item.catKey === 'nature_rock'
  },
  {
    slug: 'nature',
    query: 'type=plant',
    titleEn: 'Free CC0 3D Plants, Trees & Nature Assets',
    titleZh: '免費 CC0 3D 植物、樹木與自然生態資產',
    descEn: 'Photoreal 8K scanned foliage, trees, ferns, moss, logs, and stylized nature packs for Blender, Unity, and Godot.',
    descZh: '包含 8K 寫實植物掃描、樹木、蕨類、苔蘚枯木與自然套件，免署名可商用。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'plant' || (item.section === 'kit' && item.catKey === 'kit_nature')
  },
  {
    slug: 'weapons-scifi',
    query: 'type=kit&cat=kit_scifi',
    titleEn: 'Free CC0 3D Weapons, Guns & Sci-Fi Assets',
    titleZh: '免費 CC0 3D 武器、槍械與科幻資產',
    descEn: 'Zero-login CC0 swords, firearms, blasters, modular sci-fi stations, and cyberpunk props for Blender and indie games.',
    descZh: '免登入直載冷兵器、槍械、科幻基地與賽博龐克道具套件，支援 FBX / GLB / BLEND。',
    cover: 'images/col_scifi_weapons.jpg',
    matchFn: (item) => (item.section === 'model' && item.catKey === 'weapons') || (item.section === 'kit' && item.catKey === 'kit_scifi')
  },
  {
    slug: 'architecture',
    query: 'type=model&cat=architecture',
    titleEn: 'Free CC0 3D Architecture, Doors, Facades & Dungeons',
    titleZh: '免費 CC0 3D 建築結構、門窗、立面與地牢套件',
    descEn: 'Modular building facades, castle doors, gates, windows, piers, and low-poly medieval & city kits.',
    descZh: '模組化建築立面、城堡大門、鐵閘門、捲門窗戶與中世紀／城市場景套件。',
    cover: 'images/col_gamekits.jpg',
    matchFn: (item) => (item.section === 'model' && item.catKey === 'architecture') || (item.section === 'kit' && (item.catKey === 'kit_architecture' || item.catKey === 'kit_city'))
  },

  // ---- Fine-Grained Megascans PBR Surface Categories ----
  {
    slug: 'brick-textures',
    query: 'type=texture&cat=brick',
    titleEn: 'Free CC0 Brick & Block PBR Textures (8K)',
    titleZh: '免費 CC0 紅磚、水泥磚與石磚 PBR 材質（8K）',
    descEn: 'Seamless clay brick, concrete blocks, interlocking pavers, and stone ashlar PBR texture sets with diffuse, normal, roughness & displacement.',
    descZh: '無縫紅磚、黏土磚、水泥連鎖磚與砌石 PBR 材質貼圖，免登入下載最高 8K 解析度。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'brick'
  },
  {
    slug: 'wood-textures',
    query: 'type=texture&cat=wood',
    titleEn: 'Free CC0 Wood, Planks & Veneer PBR Textures (8K)',
    titleZh: '免費 CC0 木材、木板、木皮與木地板 PBR 材質',
    descEn: 'Seamless wood planks, oak & walnut veneer, herringbone parquet wood floors, and weathered timber PBR materials.',
    descZh: '無縫木板條板、橡木胡桃木皮、人字拼木地板與風化木材 PBR 材質，免署名可商用。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'wood'
  },
  {
    slug: 'concrete-textures',
    query: 'type=texture&cat=concrete',
    titleEn: 'Free CC0 Concrete & Cast Wall PBR Textures (8K)',
    titleZh: '免費 CC0 混凝土與清水模水泥 PBR 材質',
    descEn: 'Cast concrete floors, weathered industrial walls, and exposed aggregate PBR texture packs for Blender and Unreal.',
    descZh: '清水模澆築水泥牆、磨損水泥地與露骨料混凝土 PBR 材質貼圖，免登入直載。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'concrete'
  },
  {
    slug: 'stone-textures',
    query: 'type=texture&cat=stone',
    titleEn: 'Free CC0 Stone, Cobblestone & Paving PBR Textures',
    titleZh: '免費 CC0 石材、鵝卵石與鋪路石 PBR 材質',
    descEn: 'Cobblestone streets, castle rubble walls, slate slabs, flagstones, and paving stone PBR materials under CC0.',
    descZh: '鵝卵石路面、城堡亂石牆、板岩石板與人行道鋪路石 PBR 材質組。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'stone'
  },
  {
    slug: 'ground-textures',
    query: 'type=texture&cat=ground',
    titleEn: 'Free CC0 Ground, Soil, Mud & Forest Floor PBR Textures',
    titleZh: '免費 CC0 泥土、森林落葉與岩地地表 PBR 材質',
    descEn: 'Seamless soil, mud, leaf litter forest floor, rocky trails, and lunar regolith terrain PBR textures.',
    descZh: '無縫泥土、泥濘、森林落葉、碎石步道與荒地地形 PBR 貼圖，適用地形混合材質。',
    cover: 'images/col_nature.jpg',
    matchFn: (item) => item.section === 'texture' && (item.catKey === 'ground' || item.catKey === 'gravel_sand')
  },
  {
    slug: 'metal-textures',
    query: 'type=texture&cat=metal',
    titleEn: 'Free CC0 Metal, Rust & Corrugated Steel PBR Textures',
    titleZh: '免費 CC0 金屬、浪板、鋼板與鏽蝕 PBR 材質',
    descEn: 'Corrugated iron, diamond plate, metal grating, rusted steel, brushed sheets, and painted cladding PBR maps.',
    descZh: '金屬浪板、花紋鋼板、工業格柵、鏽蝕鐵皮與金屬包板 PBR 材質貼圖。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'metal'
  },
  {
    slug: 'fabric-textures',
    query: 'type=texture&cat=fabric',
    titleEn: 'Free CC0 Fabric, Leather, Denim & Carpet PBR Textures',
    titleZh: '免費 CC0 布料、皮革、丹寧與地毯 PBR 材質',
    descEn: 'Woven cloth, knit textiles, upholstery leather, denim, velvet, and carpet PBR materials with micro-detail normals.',
    descZh: '平織布料、針織紋理、沙發皮革、丹寧布、絨布與地毯 PBR 材質組。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'fabric'
  },
  {
    slug: 'plaster-textures',
    query: 'type=texture&cat=plaster',
    titleEn: 'Free CC0 Plaster, Stucco & Building Facade PBR Textures',
    titleZh: '免費 CC0 灰泥、粉刷牆面與建築立面 PBR 材質',
    descEn: 'Bare plaster, painted stucco, distressed brick-under-plaster walls, and modular building facades under CC0.',
    descZh: '原始灰泥、上漆牆面、斑駁紅磚灰泥與建築外牆立面 PBR 材質貼圖。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'plaster'
  },
  {
    slug: 'tile-textures',
    query: 'type=texture&cat=tile',
    titleEn: 'Free CC0 Tile, Terracotta & Roofing PBR Textures',
    titleZh: '免費 CC0 磁磚、陶土磚與屋瓦 PBR 材質',
    descEn: 'Glazed interior tiles, terracotta floors, roofing tiles, terrazzo, and porcelain PBR materials.',
    descZh: '釉面地磚、陶土紅磚、屋瓦、磨石子與瓷面 PBR 材質，全數免登入 CC0。',
    cover: 'images/col_blender.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'tile'
  },
  {
    slug: 'asphalt-textures',
    query: 'type=texture&cat=asphalt',
    titleEn: 'Free CC0 Asphalt & Road PBR Textures (8K)',
    titleZh: '免費 CC0 柏油路與馬路標線 PBR 材質',
    descEn: 'Worn asphalt roads, cracked pavement, tire tracks, and road markings PBR textures for urban scenes.',
    descZh: '磨損柏油路面、裂縫馬路、輪痕與道路標線 PBR 材質貼圖。',
    cover: 'images/hero_banner.jpg',
    matchFn: (item) => item.section === 'texture' && item.catKey === 'asphalt'
  }
];

function getItemFallbackPath(item) {
  const src = esc(item.source || 'CC0Haven');
  const name = esc((item.nameEn || item.nameZh || '3D Asset').slice(0, 34));
  const fmts = esc((item.formats || ['3D']).slice(0, 4).join(' · '));
  const badge = item.strictCC0 ? '100% CC0 · ZERO LOGIN' : 'EXTERNAL LIBRARY';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#181818"/><rect x="18" y="18" width="364" height="364" rx="8" fill="#1f1f1f" stroke="#2f2f2f" stroke-width="1.5"/><text x="200" y="146" text-anchor="middle" fill="#46c86b" font-family="system-ui,sans-serif" font-size="13" font-weight="700" letter-spacing="1.4">${badge}</text><text x="200" y="196" text-anchor="middle" fill="#f0f0f0" font-family="system-ui,sans-serif" font-size="24" font-weight="800">${src}</text><text x="200" y="232" text-anchor="middle" fill="#9a9a9a" font-family="system-ui,sans-serif" font-size="13">${name}</text><text x="200" y="274" text-anchor="middle" fill="#6f6f6f" font-family="monospace" font-size="12">${fmts}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}`;
}

function findRelatedItems(target, allItems, limit = 6) {
  const targetTags = new Set([...(target.tagsEn || []), target.categoryEn || ''].map((x) => String(x).toLowerCase()));
  const scored = [];
  for (const cand of allItems) {
    if (cand.id === target.id) continue;
    let score = 0;
    if (cand.section && cand.section === target.section) score += 3;
    if (cand.catKey && cand.catKey === target.catKey) score += 6;
    if (cand.subCatKey && cand.subCatKey === target.subCatKey) score += 5;
    if (cand.source === target.source) score += 1;
    for (const tag of cand.tagsEn || []) {
      if (targetTags.has(String(tag).toLowerCase())) score += 1.5;
    }
    if (cand.thumbnailUrl) score += 0.5;
    if (score > 0) scored.push({ cand, score });
  }
  scored.sort((a, b) => b.score - a.score || (b.cand.popularity || 0) - (a.cand.popularity || 0));
  return scored.slice(0, limit).map((x) => x.cand);
}

function sidebarHtml(basePrefix, site, lang, isCatalog) {
  const isEn = lang === 'en';
  const defaultLang = site?.defaultLang === 'en' ? 'en' : 'zh';
  const homeHref = lang === defaultLang
    ? `${basePrefix}index.html`
    : `${basePrefix}${isEn ? 'en/' : 'zh/'}index.html`;
  return `
  <aside id="sidebar" class="sidebar">
    <div class="sidebar-brand-row">
      <a class="brand-link" href="${homeHref}">
        <span class="brand-square">C0</span>
        <span class="brand-stack">
          <span class="brand-top">CC0</span>
          <span class="brand-bottom">HAVEN</span>
        </span>
      </a>
      <button id="btnCollapseSidebar" type="button" class="collapse-btn" aria-label="Collapse sidebar">‹</button>
    </div>

    ${isCatalog ? `
    <button id="navHomeBtn" type="button" class="nav-row active">
      <span class="nav-row-left">${ICONS.home}<span id="lblHome">${isEn ? 'Home' : '首頁'}</span></span>
      <span id="navHomeCount" class="nav-count"></span>
    </button>
    <div class="subtree">
      <div id="sidebarSubtree" class="subtree-inner"></div>
    </div>` : `
    <a class="nav-row" href="${homeHref}">
      <span class="nav-row-left">${ICONS.home}<span data-zh="返回資產庫" data-en="Library Home">${isEn ? 'Library Home' : '返回資產庫'}</span></span>
    </a>`}

    <div class="sidebar-list-bottom">
      <a class="nav-row" href="${basePrefix}ai-tools/index.html">
        <span class="nav-row-left">${ICONS.spark}<span id="lblAiTools">${isEn ? 'AI 3D Tools' : 'AI 3D 工具比較'}</span></span>
        <span class="nav-count">6</span>
      </a>
      ${isCatalog ? `
      <button id="navCC0Btn" type="button" class="nav-row">
        <span class="nav-row-left">${ICONS.shield}<span id="lblCC0Free">${isEn ? '100% CC0 Free' : '100% 真 CC0'}</span></span>
        <span id="navCC0Count" class="nav-count"></span>
      </button>
      <button id="navFavBtn" type="button" class="nav-row">
        <span class="nav-row-left">${ICONS.heart}<span id="lblFavs">${isEn ? 'Favorites' : '我的收藏'}</span></span>
        <span id="navFavCount" class="nav-count">0</span>
      </button>
      <div class="side-sep"></div>
      <div id="lblSources" class="side-micro-label">${isEn ? 'Featured Sources' : '精選來源'}</div>
      <div id="sidebarSources"></div>` : `
      <div class="side-sep"></div>
      <div class="side-micro-label" data-zh="分類專頁" data-en="Categories">${isEn ? 'Categories' : '分類專頁'}</div>
      ${SEO_CATEGORIES.map((c) => `
        <a class="nav-row" style="padding:7px 16px" href="${basePrefix}category/${c.slug}/index.html">
          <span style="font-size:12.5px" data-zh="${esc(c.titleZh.split('（')[0].replace(/^免費 CC0 /, ''))}" data-en="${esc(c.titleEn.replace(/^Free CC0 /, '').split(' (')[0])}">${esc(isEn ? c.titleEn.replace(/^Free CC0 /, '').split(' (')[0] : c.titleZh.split('（')[0].replace(/^免費 CC0 /, ''))}</span>
        </a>
      `).join('')}`}
    </div>
  </aside>`;
}

function layoutHtml({ title, description, lang, basePrefix, canonicalPath, site, isCatalog, mainContent, jsonLd, ogImage }) {
  const cleanBase = String(site.baseUrl || '').replace(/\/+$/, '');
  const canonicalUrl = cleanBase ? `${cleanBase}${canonicalPath}` : '';
  const altZh = cleanBase ? `${cleanBase}/zh/` : '';
  const altEn = cleanBase ? `${cleanBase}/en/` : '';
  const gscCode = String(site?.seo?.googleSiteVerification || '').trim();
  const ga4Id = String(site?.analytics?.ga4MeasurementId || '').trim();
  const cfToken = String(site?.analytics?.cloudflareToken || '').trim();
  const resolvedOgImage = ogImage || (cleanBase ? `${cleanBase}/images/hero_banner.jpg` : '');

  return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'zh-Hant'}" data-default-lang="${lang}" data-base-prefix="${basePrefix}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${gscCode ? `<meta name="google-site-verification" content="${esc(gscCode)}" />` : ''}
  <meta property="og:site_name" content="${esc(site.siteName || 'CC0Haven')}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="website" />
  ${canonicalUrl ? `<meta property="og:url" content="${esc(canonicalUrl)}" />` : ''}
  ${resolvedOgImage ? `<meta property="og:image" content="${esc(resolvedOgImage)}" />` : ''}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  ${resolvedOgImage ? `<meta name="twitter:image" content="${esc(resolvedOgImage)}" />` : ''}
  ${canonicalUrl ? `<link rel="canonical" href="${esc(canonicalUrl)}" />` : ''}
  ${canonicalPath === '/' || canonicalPath === '/zh/' || canonicalPath === '/en/' ? `
  <link rel="alternate" hreflang="zh-Hant" href="${esc(altZh)}" />
  <link rel="alternate" hreflang="en" href="${esc(altEn)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(cleanBase)}/" />` : ''}
  <link rel="stylesheet" href="${basePrefix}styles.css" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
  ${ga4Id ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ga4Id)}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(ga4Id)}');</script>` : ''}
</head>
<body>
  <div class="app-shell">
    ${sidebarHtml(basePrefix, site, lang, isCatalog)}
    <div class="main-col">
      ${mainContent}
    </div>
  </div>
  <script src="${basePrefix}app.js" defer></script>
  ${cfToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(cfToken)}"}'></script>` : ''}
</body>
</html>`;
}

function catalogMainHtml(basePrefix, lang, catalog) {
  const isEn = lang === 'en';
  const sources = catalog.sources || [];
  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div class="pill-search-wrap">
      ${ICONS.search}
      <input id="searchInput" class="pill-search-input" type="search" autocomplete="off" placeholder="${isEn ? `Search ${catalog.totalCount} assets (press / to focus)` : `搜尋 ${catalog.totalCount} 筆 3D 資產`}" />
      <button id="btnClearSearch" type="button" class="pill-clear hidden" aria-label="Clear">✕</button>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <div class="filter-strip">
    <div class="filter-select-wrap">
      <select id="selType" class="flat-select" aria-label="Type">
        <option value="all">All Types</option>
        <option value="model">3D Assets</option>
        <option value="plant">3D Plants</option>
        <option value="kit">Game Kits</option>
        <option value="character">Characters</option>
        <option value="texture">Surfaces</option>
      </select>
      ${ICONS.caret}
    </div>
    <div class="filter-select-wrap">
      <select id="selPoly" class="flat-select" aria-label="Polycount">
        <option value="all">All Polycounts</option>
        <option value="low">Low-Poly (≤3K)</option>
        <option value="mid">Mid-Poly (3K–20K)</option>
        <option value="high">High-Detail (&gt;20K)</option>
      </select>
      ${ICONS.caret}
    </div>
    <div class="filter-select-wrap">
      <select id="selLicense" class="flat-select" aria-label="License">
        <option value="all">All Licenses (No Login)</option>
        <option value="cc0">Pure CC0 Only</option>
        <option value="commercial">Commercial No-Credit</option>
      </select>
      ${ICONS.caret}
    </div>
    <div class="filter-select-wrap">
      <select id="selEngine" class="flat-select" aria-label="Engine">
        <option value="all">All Engines</option>
        <option value="Blender">Blender</option>
        <option value="Unity">Unity</option>
        <option value="Godot">Godot</option>
        <option value="Unreal">Unreal</option>
      </select>
      ${ICONS.caret}
    </div>
    <div class="filter-select-wrap">
      <select id="selSource" class="flat-select" aria-label="Source">
        <option value="all">All Sources</option>
        ${sources.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}
      </select>
      ${ICONS.caret}
    </div>
    <div class="filter-select-wrap">
      <select id="selSort" class="flat-select" aria-label="Sort">
        <option value="popular">Sort: Most Popular</option>
        <option value="newest">Sort: Newest</option>
        <option value="lowpoly">Sort: Lowest Polycount</option>
      </select>
      ${ICONS.caret}
    </div>
  </div>

  <div id="announcementBar" class="announcement-bar">
    <span id="announcementText"></span>
    <button id="btnCloseBanner" type="button" class="announcement-close" aria-label="Dismiss">✕</button>
  </div>

  <div class="content-split">
    <div class="content-scroll">
      <div id="homeShowcase">
        <!-- Full-Bleed Photorealistic Hero Banner -->
        <section class="hero-banner">
          <img class="hero-bg" src="${basePrefix}images/hero_banner.jpg" alt="CC0Haven 3D Workshop Showcase" />
          <div class="hero-scrim"></div>
          <div class="hero-content">
            <div id="heroDate" class="hero-date"></div>
            <h1 id="heroTitle" class="hero-title"></h1>
            <p id="heroSub" class="hero-sub"></p>
            <button id="heroCta" type="button" class="pill-cta" data-collection="hero"></button>
          </div>
        </section>

        <!-- 3-Column Photographic Collections -->
        <section class="collections-row">
          <button type="button" class="collection-card" data-collection="blender">
            <img src="${basePrefix}images/col_blender.jpg" alt="Blender Sculpt Base Meshes" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col1Date" class="collection-card-date"></div>
              <div id="col1Title" class="collection-card-title"></div>
            </div>
          </button>
          <button type="button" class="collection-card" data-collection="gamekits">
            <img src="${basePrefix}images/col_gamekits.jpg" alt="Modular Indie Game Kits" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col2Date" class="collection-card-date"></div>
              <div id="col2Title" class="collection-card-title"></div>
            </div>
          </button>
          <button type="button" class="collection-card" data-collection="nature">
            <img src="${basePrefix}images/col_nature.jpg" alt="Photoreal Nature & Props" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col3Date" class="collection-card-date"></div>
              <div id="col3Title" class="collection-card-title"></div>
            </div>
          </button>
        </section>
      </div>

      <section class="gallery-section">
        <div class="gallery-head">
          <h2 id="galleryTitle" class="gallery-title"></h2>
          <span id="galleryCount" class="gallery-count mono"></span>
        </div>
        <div id="subcatBar" class="subcat-bar hidden"></div>
        <div id="activeChips" class="active-chips hidden"></div>
        <div id="assetGrid" class="asset-grid"></div>
        <div id="loadMoreWrap" class="load-more-wrap hidden">
          <button id="btnLoadMore" type="button" class="util-btn" style="padding:0 22px;height:36px"></button>
        </div>
        <div id="emptyFunnel" class="dark-panel hidden" style="margin-top:16px"></div>
      </section>
    </div>

    <aside id="inspector" class="inspector hidden" aria-label="Asset Inspector"></aside>
  </div>`;
}

function aiToolsMainHtml(affiliates, lang) {
  const isEn = lang === 'en';
  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-weight:700;font-size:14px" data-zh="2026 AI 3D 模型生成工具比較表" data-en="AI 3D Generator Matrix">${isEn ? 'AI 3D Generator Matrix' : '2026 AI 3D 模型生成工具比較表'}</div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <div class="dark-panel">
      <h1 style="margin:0 0 6px;font-size:24px;font-weight:900;letter-spacing:-0.01em" data-zh="2026 AI 3D 模型生成工具比較表" data-en="2026 AI 3D Generator Matrix">${isEn ? '2026 AI 3D Generator Matrix' : '2026 AI 3D 模型生成工具比較表'}</h1>
      <p style="margin:0 0 14px;color:#9e9e9e" data-zh="在免費 CC0 資產庫找不到剛好符合的物件時，依用途一鍵篩選出拓撲、綁骨與費用最划算的 AI 3D 工具。" data-en="When a specific mesh isn’t in the free CC0 library, filter top AI 3D generators by topology, auto-rigging, free credits, and pricing.">${isEn ? 'When a specific mesh isn’t in the free CC0 library, filter top AI 3D generators by topology, auto-rigging, free credits, and pricing.' : '在免費 CC0 資產庫找不到剛好符合的物件時，依用途一鍵篩選出拓撲、綁骨與費用最划算的 AI 3D 工具。'}</p>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid #2a2a2a">
        <div id="aiUseCaseChips" style="display:flex;gap:8px;flex-wrap:wrap"></div>
        <span class="mono" style="font-size:11px;color:#727272">Reviewed: ${esc(affiliates.lastReviewed)}</span>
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

    <p style="margin-top:14px;font-size:12px;color:#7a7a7a">
      ${esc(isEn ? affiliates.disclosureEn : affiliates.disclosureZh)}<br/>
      ${esc(isEn ? affiliates.disclosureZh : affiliates.disclosureEn)}
    </p>
  </main>`;
}

function staticCardGridHtml(items, basePrefix, lang) {
  const isEn = lang === 'en';
  return `
    <div class="static-grid">
      ${items.map((rel) => {
        const fallbackSrc = getItemFallbackPath(rel, basePrefix);
        const thumbSrc = rel.thumbnailUrl || fallbackSrc;
        const badgeClass = rel.strictCC0 ? 'tile-dot-safe' : 'tile-dot-warn';
        const badgeZh = rel.strictCC0 ? 'CC0' : (rel.licenseTier === 'custom-cc0' ? '商用OK' : '需篩選');
        const badgeEn = rel.strictCC0 ? 'CC0' : (rel.licenseTier === 'custom-cc0' ? 'Comm OK' : 'Check');
        return `
        <a class="static-card" href="${basePrefix}asset/${esc(rel.id)}/index.html">
          <div class="static-card-img">
            <img src="${esc(thumbSrc)}" alt="${esc(rel.nameEn)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${esc(fallbackSrc)}'" />
            <span class="${badgeClass}" style="position:absolute;top:8px;left:8px" data-zh="${badgeZh}" data-en="${badgeEn}">${isEn ? badgeEn : badgeZh}</span>
          </div>
          <div class="static-card-body">
            <div class="static-card-title" data-zh="${esc(rel.nameZh)}" data-en="${esc(rel.nameEn)}">${esc(isEn ? rel.nameEn : rel.nameZh)}</div>
            <div class="static-card-meta mono">${esc(rel.source)} · ${rel.polycount ? `${rel.polycount.toLocaleString()} tris` : esc(rel.maxRes || 'CC0')}</div>
          </div>
        </a>`;
      }).join('')}
    </div>`;
}

function assetDetailMainHtml(item, relatedItems, affiliates, basePrefix, lang = 'zh') {
  const isEn = lang === 'en';
  const featured = (affiliates.tools || []).filter((t) => t.featured).slice(0, 3);
  const safe = Boolean(item.strictCC0);
  const isCustom = !safe && item.licenseTier === 'custom-cc0';
  const fallbackSrc = getItemFallbackPath(item, basePrefix);
  const thumbSrc = item.thumbnailUrl || fallbackSrc;
  const licTitleEn = safe
    ? '100% CC0 · Zero Login · Commercial Safe'
    : isCustom
      ? 'Custom CC0 · Commercial OK (No Raw Redistribution)'
      : 'Mixed License · Filter CC0 at Source';
  const licTitleZh = safe
    ? '100% CC0 · 免登入可商用'
    : isCustom
      ? 'Custom CC0 · 免署名可商用（禁再散布原始檔）'
      : '混合授權 · 請於原站篩選 CC0';
  const promptText = `Game-ready 3D model inspired by ${item.nameEn}, clean quad topology, PBR textures, Blender & Unity/Godot ready`;

  const { sec: taxSec, cat: taxCat, sub: taxSub } = lookupTaxLabels(item);
  const crumbLinks = [];
  if (taxSec) {
    crumbLinks.push(`<a href="../../index.html?type=${encodeURIComponent(taxSec.key)}" data-zh="${esc(taxSec.zh)}" data-en="${esc(taxSec.en)}">${esc(isEn ? taxSec.en : taxSec.zh)}</a>`);
  }
  if (taxSec && taxCat) {
    crumbLinks.push(`<span>›</span><a href="../../index.html?type=${encodeURIComponent(taxSec.key)}&cat=${encodeURIComponent(taxCat.key)}" data-zh="${esc(taxCat.zh)}" data-en="${esc(taxCat.en)}">${esc(isEn ? taxCat.en : taxCat.zh)}</a>`);
  }
  if (taxSec && taxCat && taxSub) {
    crumbLinks.push(`<span>›</span><a href="../../index.html?type=${encodeURIComponent(taxSec.key)}&cat=${encodeURIComponent(taxCat.key)}&sub=${encodeURIComponent(taxSub.key)}" data-zh="${esc(taxSub.zh)}" data-en="${esc(taxSub.en)}">${esc(isEn ? taxSub.en : taxSub.zh)}</a>`);
  }

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="../../index.html" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <div class="detail-grid">
      <div class="dark-panel" style="padding:0;overflow:hidden">
        <div class="inspector-preview" style="aspect-ratio:4/3;border-bottom:none">
          <img src="${esc(thumbSrc)}" alt="${esc(item.nameEn)}" onerror="this.onerror=null;this.src='${esc(fallbackSrc)}'" />
        </div>
      </div>

      <div class="dark-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px">
        <div>
          ${crumbLinks.length ? `<div class="inspector-crumb">${crumbLinks.join('')}</div>` : ''}
          <div class="mono" style="font-size:11px;color:#8a8a8a;margin-bottom:4px">
            <a href="../../index.html?source=${encodeURIComponent(item.source)}" style="color:#a8a8a8">${esc(item.source)}</a> · ${esc(item.publishedAt || '')}
          </div>
          <h1 style="margin:0 0 4px;font-size:22px;font-weight:800;line-height:1.25" data-zh="${esc(item.nameZh)}" data-en="${esc(item.nameEn)}">${esc(isEn ? item.nameEn : item.nameZh)}</h1>
          <div class="mono" style="font-size:12px;color:#7a7a7a;margin-bottom:10px" data-zh="${esc(item.nameEn)}" data-en="${esc(item.nameZh)}">${esc(isEn ? item.nameZh : item.nameEn)}</div>
          <p style="margin:0 0 6px;font-size:13px;color:#d6d6d6" data-zh="${esc(item.descZh)}" data-en="${esc(item.descEn)}">${esc(isEn ? item.descEn : item.descZh)}</p>
          <p style="margin:0;font-size:12px;color:#8a8a8a" data-zh="${esc(item.descEn)}" data-en="${esc(item.descZh)}">${esc(isEn ? item.descZh : item.descEn)}</p>
        </div>

        <div class="meta-table">
          <div><div class="meta-k">Polycount</div><div class="meta-v mono">${item.polycount ? item.polycount.toLocaleString() : 'Pack'}</div></div>
          <div><div class="meta-k">Resolution</div><div class="meta-v mono">${esc(item.maxRes || 'Stylized / PBR')}</div></div>
          <div><div class="meta-k">Formats</div><div class="meta-v mono">${esc((item.formats || []).join(', '))}</div></div>
          <div><div class="meta-k">Engines</div><div class="meta-v">${esc((item.engines || []).join(', '))}</div></div>
        </div>

        <div class="license-strip ${safe ? '' : 'warn'}">
          <div style="font-size:12px;font-weight:700;color:${safe ? 'var(--safe)' : 'var(--warn)'}" data-zh="${esc(licTitleZh)}" data-en="${esc(licTitleEn)}">
            ${esc(isEn ? licTitleEn : licTitleZh)}
          </div>
          <div style="font-size:12px;color:#9e9e9e;margin-top:3px" data-zh="${esc(item.licenseNoteZh)}" data-en="${esc(item.licenseNoteEn)}">${esc(isEn ? item.licenseNoteEn : item.licenseNoteZh)}</div>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <a class="pill-cta" style="flex:1" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer" data-zh="前往 ${esc(item.source)} 免費下載 ↗" data-en="Download Free at ${esc(item.source)} ↗">${isEn ? `Download Free at ${esc(item.source)} ↗` : `前往 ${esc(item.source)} 免費下載 ↗`}</a>
          <a class="util-btn" style="display:inline-flex;align-items:center;padding:0 16px;height:36px" href="../../ai-tools/index.html" data-zh="用 AI 生成變體 →" data-en="Generate Variant with AI →">${isEn ? 'Generate Variant with AI →' : '用 AI 生成變體 →'}</a>
        </div>
      </div>
    </div>

    <section class="dark-panel" style="margin-top:20px">
      <h2 style="margin:0 0 6px;font-size:16px" data-zh="需要「${esc(item.nameEn)}」的客製變體？用 AI 30 秒生成" data-en="Need a custom variant of &quot;${esc(item.nameEn)}&quot;? Generate in 30s with AI">${isEn ? `Need a custom variant of "${esc(item.nameEn)}"? Generate in 30s with AI` : `需要「${esc(item.nameEn)}」的客製變體？用 AI 30 秒生成`}</h2>
      <p style="margin:0 0 10px;font-size:13px;color:#9a9a9a" data-zh="複製以下英文 3D Prompt 到任一 AI 3D 工具即可產出風格一致的客製變體：" data-en="Copy this 3D prompt into any AI 3D generator to create a matching custom variation:">${isEn ? 'Copy this 3D prompt into any AI 3D generator to create a matching custom variation:' : '複製以下英文 3D Prompt 到任一 AI 3D 工具即可產出風格一致的客製變體：'}</p>
      <code class="prompt-code mono">${esc(promptText)}</code>
      <div class="tool-grid">
        ${featured.map((tool) => `
          <a class="tool-card" href="${esc(tool.affiliateUrl)}" target="_blank" rel="noopener sponsored">
            <div>
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                <strong>${esc(tool.name)}</strong>
                <span class="mono" style="font-size:11px;color:#888">${esc(tool.price)}</span>
              </div>
              <div style="font-size:12px;color:#9a9a9a" data-zh="${esc(tool.badgeZh)}" data-en="${esc(tool.badgeEn)}">${esc(isEn ? tool.badgeEn : tool.badgeZh)}</div>
            </div>
            <div style="font-size:12px;font-weight:700;color:var(--cyan)" data-zh="免費額度試用 →" data-en="Try Free Credits →">${isEn ? 'Try Free Credits →' : '免費額度試用 →'}</div>
          </a>
        `).join('')}
      </div>
    </section>

    ${relatedItems.length > 0 ? `
    <section style="margin-top:24px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="相似免費 CC0 3D 資產" data-en="Similar Free CC0 3D Assets">${isEn ? 'Similar Free CC0 3D Assets' : '相似免費 CC0 3D 資產'}</h2>
        <a href="../../index.html?source=${encodeURIComponent(item.source)}" style="font-size:12px" data-zh="查看全部 ${esc(item.source)} →" data-en="Browse all ${esc(item.source)} →">${isEn ? `Browse all ${esc(item.source)} →` : `查看全部 ${esc(item.source)} →`}</a>
      </div>
      ${staticCardGridHtml(relatedItems, basePrefix, lang)}
    </section>` : ''}
  </main>`;
}

function categoryLandingMainHtml(cat, matchedItems, basePrefix, lang) {
  const isEn = lang === 'en';
  const topSlice = matchedItems.slice(0, 36);
  const cc0Count = matchedItems.filter((x) => x.strictCC0).length;

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="../../index.html" data-zh="← 返回 CC0Haven 全部資產" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 全部資產'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <section class="dark-panel">
      <div class="mono" style="font-size:11px;color:var(--safe);margin-bottom:6px">
        ${matchedItems.length} ZERO-LOGIN ASSETS · ${cc0Count} PURE CC0
      </div>
      <h1 style="margin:0 0 8px;font-size:24px;font-weight:900;line-height:1.2" data-zh="${esc(cat.titleZh)}" data-en="${esc(cat.titleEn)}">${esc(isEn ? cat.titleEn : cat.titleZh)}</h1>
      <p style="margin:0 0 16px;color:#a8a8a8;font-size:13.5px" data-zh="${esc(cat.descZh)}" data-en="${esc(cat.descEn)}">${esc(isEn ? cat.descEn : cat.descZh)}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <a class="pill-cta" href="../../index.html?${cat.query}" data-zh="在互動資產庫中篩選全部 ${matchedItems.length} 筆 →" data-en="Filter All ${matchedItems.length} in Interactive Library →">${isEn ? `Filter All ${matchedItems.length} in Interactive Library →` : `在互動資產庫中篩選全部 ${matchedItems.length} 筆 →`}</a>
        <a class="util-btn" style="display:inline-flex;align-items:center;padding:0 14px;height:36px" href="../../ai-tools/index.html" data-zh="找不到要的模型？看 AI 3D 比較表" data-en="Can’t find it? Compare AI 3D Tools">${isEn ? 'Can’t find it? Compare AI 3D Tools' : '找不到要的模型？看 AI 3D 比較表'}</a>
      </div>
    </section>

    <section style="margin-top:20px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="精選收錄（顯示前 ${topSlice.length} / ${matchedItems.length} 筆）" data-en="Featured Assets (Showing ${topSlice.length} of ${matchedItems.length})">${isEn ? `Featured Assets (Showing ${topSlice.length} of ${matchedItems.length})` : `精選收錄（顯示前 ${topSlice.length} / ${matchedItems.length} 筆）`}</h2>
      </div>
      ${staticCardGridHtml(topSlice, basePrefix, lang)}
    </section>
  </main>`;
}

async function writeFileEnsured(target, content) {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, 'utf8');
}

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) await copyDir(s, d);
    else await fs.copyFile(s, d);
  }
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
  await copyDir(path.join(ROOT, 'src/images'), path.join(DIST, 'images'));

  const cleanBase = String(site.baseUrl || 'https://example.com').replace(/\/+$/, '');
  const defaultLang = site.defaultLang === 'en' ? 'en' : 'zh';
  const isDefaultEn = defaultLang === 'en';
  const defaultTagline = isDefaultEn ? site.taglineEn : site.taglineZh;

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.siteName,
    url: `${cleanBase}/`,
    description: defaultTagline,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${cleanBase}/?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  };

  await writeFileEnsured(path.join(DIST, 'index.html'), layoutHtml({
    title: `${site.siteName} — ${defaultTagline}`,
    description: defaultTagline,
    lang: defaultLang,
    basePrefix: './',
    canonicalPath: '/',
    site,
    isCatalog: true,
    mainContent: catalogMainHtml('./', defaultLang, catalog),
    jsonLd: websiteJsonLd
  }));

  await writeFileEnsured(path.join(DIST, 'zh/index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineZh}`,
    description: site.taglineZh,
    lang: 'zh',
    basePrefix: '../',
    canonicalPath: '/zh/',
    site,
    isCatalog: true,
    mainContent: catalogMainHtml('../', 'zh', catalog)
  }));

  await writeFileEnsured(path.join(DIST, 'en/index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineEn}`,
    description: site.taglineEn,
    lang: 'en',
    basePrefix: '../',
    canonicalPath: '/en/',
    site,
    isCatalog: true,
    mainContent: catalogMainHtml('../', 'en', catalog)
  }));

  await writeFileEnsured(path.join(DIST, 'ai-tools/index.html'), layoutHtml({
    title: isDefaultEn ? `2026 AI 3D Generator Matrix | ${site.siteName}` : `2026 AI 3D 模型生成工具比較表 | ${site.siteName}`,
    description: isDefaultEn
      ? 'Compare Tripo 3D, Meshy AI, 3D AI Studio, Ludo.ai, Rodin, and Sloyd by free credits, quad topology, and Blender/game exports.'
      : '實測比較 Tripo 3D、Meshy AI、3D AI Studio、Ludo.ai、Rodin、Sloyd 的免費額度、四邊面拓撲與遊戲／Blender 匯出支援。',
    lang: defaultLang,
    basePrefix: '../',
    canonicalPath: '/ai-tools/',
    site,
    isCatalog: false,
    mainContent: aiToolsMainHtml(affiliates, defaultLang)
  }));

  const allItems = catalog.items || [];
  const sitemapUrls = ['/', '/zh/', '/en/', '/ai-tools/'];

  // Static SEO Category Landing Pages
  for (const cat of SEO_CATEGORIES) {
    const matched = allItems.filter(cat.matchFn);
    if (matched.length === 0) continue;
    const relPath = `/category/${cat.slug}/`;
    sitemapUrls.push(relPath);
    const catJsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: isDefaultEn ? cat.titleEn : cat.titleZh,
      description: isDefaultEn ? cat.descEn : cat.descZh,
      url: `${cleanBase}${relPath}`,
      numberOfItems: matched.length
    };
    await writeFileEnsured(path.join(DIST, `category/${cat.slug}/index.html`), layoutHtml({
      title: `${isDefaultEn ? cat.titleEn : cat.titleZh} | ${site.siteName}`,
      description: isDefaultEn ? cat.descEn : cat.descZh,
      lang: defaultLang,
      basePrefix: '../../',
      canonicalPath: relPath,
      site,
      isCatalog: false,
      mainContent: categoryLandingMainHtml(cat, matched, '../../', defaultLang),
      jsonLd: catJsonLd,
      ogImage: `${cleanBase}/${cat.cover}`
    }));
  }

  // Individual SEO Asset Detail Pages with Related Assets + OpenGraph thumbnails
  const maxDetail = site?.seo?.maxDetailPages || 1000;
  const detailItems = allItems.slice(0, maxDetail);

  for (const item of detailItems) {
    const relPath = `/asset/${item.id}/`;
    sitemapUrls.push(relPath);
    const related = findRelatedItems(item, allItems, 6);
    const fallbackOg = `${cleanBase}/images/hero_banner.jpg`;
    const ogImg = item.thumbnailUrl && /^https?:\/\//i.test(item.thumbnailUrl) ? item.thumbnailUrl : fallbackOg;
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': '3DModel',
      name: `${item.nameEn} | ${item.nameZh}`,
      description: item.descEn,
      image: ogImg,
      license: item.strictCC0 ? 'https://creativecommons.org/publicdomain/zero/1.0/' : item.url,
      encodingFormat: (item.formats || []).join(', '),
      url: item.url
    };
    await writeFileEnsured(path.join(DIST, `asset/${item.id}/index.html`), layoutHtml({
      title: isDefaultEn ? `${item.nameEn} — Free CC0 3D Asset | ${site.siteName}` : `${item.nameZh} — 免費 CC0 3D 資產 | ${site.siteName}`,
      description: isDefaultEn ? `${item.descEn} ${item.descZh}` : `${item.descZh} ${item.descEn}`,
      lang: defaultLang,
      basePrefix: '../../',
      canonicalPath: relPath,
      site,
      isCatalog: false,
      mainContent: assetDetailMainHtml(item, related, affiliates, '../../', defaultLang),
      jsonLd,
      ogImage: ogImg
    }));
  }

  const today = new Date().toISOString().slice(0, 10);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((u) => `  <url><loc>${esc(cleanBase + u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`;
  await writeFileEnsured(path.join(DIST, 'sitemap.xml'), sitemapXml);
  await writeFileEnsured(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cleanBase}/sitemap.xml\n`);

  console.log(`[build] Generated CC0Haven static site in dist/ (${sitemapUrls.length} SEO HTML pages + images)`);
}

main().catch((err) => {
  console.error('[build] Fatal error:', err);
  process.exit(1);
});
