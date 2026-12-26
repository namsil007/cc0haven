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

function escXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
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
  info: '<svg class="nav-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  book: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5v-17z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/></svg>',
  flag: '<svg class="nav-icon" viewBox="0 0 24 24"><path d="M5 4v17"/><path d="M5 5h11l-1.5 4L16 13H5"/></svg>',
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
    descEn: 'Photoreal 3D plants, trees, saplings, potted flowers, grass tufts, moss, logs, and stumps with 8K PBR textures — zero login CC0.',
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

const SOURCE_PROFILES = {
  'Poly Haven': {
    homeUrl: 'https://polyhaven.com/',
    supportUrl: 'https://www.patreon.com/polyhaven',
    licenseLabel: 'CC0 1.0',
    descEn: 'The gold-standard open 3D library creating photoreal models, 8K PBR textures, and HDRIs funded by community patrons.',
    descZh: '全球最具代表性的開源寫實 3D 資產庫，由社群贊助維持，全站提供最高 8K 的 CC0 模型、PBR 材質與 HDRI。'
  },
  'ambientCG': {
    homeUrl: 'https://ambientcg.com/',
    supportUrl: 'https://www.patreon.com/ambientCG',
    licenseLabel: 'CC0 1.0',
    descEn: 'Massive public-domain library of seamless PBR materials, decals, and scanned 3D assets created and maintained by Lennart Demes.',
    descZh: '由 Lennart Demes 持續維護的龐大 CC0 材質庫，提供高品質無縫 PBR 貼圖、貼花與寫實掃描 3D 資產。'
  },
  'Three D Scans': {
    homeUrl: 'https://threedscans.com/',
    supportUrl: '',
    licenseLabel: 'CC0 / Public Domain',
    descEn: 'Independent museum digitization project making rare classical sculptures and historical artifacts freely downloadable in 3D.',
    descZh: '致力於博物館雕像與歷史文物數位保存的計畫，無私釋出大量高解析度古典雕塑 3D 掃描檔。'
  },
  'BlenderBoom': {
    homeUrl: 'https://www.blenderboom.com/',
    supportUrl: '',
    licenseLabel: 'Custom CC0 (No Raw Re-upload)',
    descEn: 'Curated free 3D props and architectural details usable in commercial projects (check official terms before redistribution).',
    descZh: '提供精選免費 3D 道具與建築細節模型，可免署名用於商業專案（禁止轉售或再散布原始檔）。'
  },
  'Kenney': {
    homeUrl: 'https://kenney.nl/assets',
    supportUrl: 'https://kenney.nl/support',
    licenseLabel: 'CC0 1.0',
    descEn: 'Legendary creator of thousands of clean, cohesive low-poly 3D game kits, sprites, and audio freely gifted to game developers.',
    descZh: '獨立遊戲圈的傳奇貢獻者，免費釋出數十套風格統一的低面數 3D 遊戲套件、2D 素材與音效。'
  },
  '3DModelsCC0': {
    homeUrl: 'https://3dmodelscc0.itch.io/',
    supportUrl: '',
    licenseLabel: 'CC0 1.0',
    descEn: 'Indie-friendly CC0 3D prop packs covering sci-fi, weapons, furniture, and environments published on itch.io.',
    descZh: '於 itch.io 發布的獨立遊戲友善 CC0 模型包，涵蓋科幻道具、武器、家具與場景物件。'
  },
  'Quaternius': {
    homeUrl: 'https://quaternius.com/',
    supportUrl: 'https://www.patreon.com/quaternius',
    licenseLabel: 'CC0 1.0',
    descEn: 'Stylized rigged characters, monsters, animation libraries, and modular low-poly game worlds shared 100% CC0.',
    descZh: '高品質風格化綁骨角色、怪物、通用動畫庫與模組化低面數遊戲世界套件，全數 100% CC0。'
  },
  'Texture Ninja': {
    homeUrl: 'https://texture.ninja/',
    supportUrl: '',
    licenseLabel: 'CC0 / Public Domain',
    descEn: 'Zero-login public-domain 2D photo texture archive ideal for sculpting alphas, kitbashing, and matte painting.',
    descZh: '免登入公眾領域 2D 實拍貼圖照片庫，非常適合用於雕刻筆刷、貼圖繪製與場景合成。'
  },
  'KayKit': {
    homeUrl: 'https://kaylousberg.itch.io/',
    supportUrl: 'https://www.patreon.com/kaylousberg',
    licenseLabel: 'CC0 1.0',
    descEn: 'Charming, game-ready modular dungeon and adventurer 3D packs created by Kay Lousberg with clean CC0 licensing.',
    descZh: '由 Kay Lousberg 製作的高質感風格化模組地牢與冒險者角色套件，可安心商用免署名。'
  },
  'Blender Studio': {
    homeUrl: 'https://www.blender.org/download/demo-files/',
    supportUrl: 'https://fund.blender.org/',
    licenseLabel: 'CC0 / Open Demo',
    descEn: 'Official Blender Foundation demo scenes and clean quad anatomy base meshes crafted for the global 3D community.',
    descZh: 'Blender 官方釋出的示範場景與四邊面人體雕刻底模，長年造福全球 3D 學習與創作者。'
  },
  'The Base Mesh': {
    homeUrl: 'https://thebasemesh.com/',
    supportUrl: '',
    licenseLabel: 'CC0 1.0',
    descEn: 'Hundreds of UV-unwrapped, clean quad base meshes across props, weapons, and vehicles built for rapid sculpting.',
    descZh: '專為快速雕刻與細化打造的乾淨四邊面底模庫，內建整齊 UV 展開，涵蓋道具、武器與載具。'
  },
  'Smithsonian 3D': {
    homeUrl: 'https://3d.si.edu/cc0',
    supportUrl: '',
    licenseLabel: 'CC0 1.0',
    descEn: 'Smithsonian Open Access collection releasing iconic museum artifacts, fossils, and spacecraft scans to the public domain.',
    descZh: '史密森尼博物館開放存取計畫，將珍貴文物、化石與航太模型高精度 3D 掃描檔無償釋出至公眾領域。'
  },
  'Share Textures': {
    homeUrl: 'https://www.sharetextures.com/',
    supportUrl: '',
    licenseLabel: 'Custom CC0',
    descEn: 'Community-supported PBR textures and 3D models free for commercial use without attribution (no raw redistribution).',
    descZh: '免費 PBR 材質與 3D 模型分享站，允許商用免署名（請勿打包轉賣原始檔案）。'
  },
  'cgbookcase': {
    homeUrl: 'https://www.cgbookcase.com/textures',
    supportUrl: 'https://www.patreon.com/cgbookcase',
    licenseLabel: 'CC0 1.0',
    descEn: '580+ original scanned PBR textures (up to 8K) by Dorian Zgraggen, free to download with zero login under CC0.',
    descZh: '由創作者 Dorian Zgraggen 掃描製作的 580+ 套原創 PBR 材質（最高 8K），免登入直載、100% CC0 可商用。'
  },
  'CC0 3D': {
    homeUrl: 'https://cc03d.com/',
    supportUrl: 'https://cc03d.com/donate/',
    licenseLabel: 'CC0 1.0',
    descEn: 'UV-unwrapped, PBR-textured industrial props and tools released 100% CC0 with zero-login direct download.',
    descZh: '免登入一鍵下載的工業道具與工具 3D 模型（含 UV 與 PBR 貼圖），全數 100% CC0 免費商用。'
  },
  'Poly Pizza': {
    homeUrl: 'https://poly.pizza/',
    supportUrl: '',
    licenseLabel: 'Mixed (CC0 & CC-BY)',
    descEn: 'Fast search engine for thousands of low-poly 3D models — please verify and filter CC0 vs CC-BY directly on Poly Pizza.',
    descZh: '快速搜尋數千筆低面數 3D 模型的索引平台，提醒於原站篩選並確認 CC0 或 CC-BY 署名需求。'
  }
};

function getSourceProfile(sourceName, sampleUrl = '') {
  if (SOURCE_PROFILES[sourceName]) return SOURCE_PROFILES[sourceName];
  let homeUrl = '';
  try {
    if (sampleUrl) homeUrl = new URL(sampleUrl).origin;
  } catch {
    homeUrl = '';
  }
  return {
    homeUrl,
    supportUrl: '',
    licenseLabel: 'Check Source License',
    descEn: `Open 3D asset source indexed directly from ${sourceName}. Please visit their official site to download and support the creator.`,
    descZh: `自 ${sourceName} 官方網站彙整索引的免費 3D 資產來源，請前往原站下載並支持原作者。`
  };
}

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

const GUIDE_LINKS = [
  {
    slug: 'free-8k-pbr-textures',
    kickerEn: 'GUIDE · 8K PBR & SCANS',
    kickerZh: '精選指南 · 8K PBR 與掃描',
    titleEn: 'Free 8K CC0 PBR Textures & 3D Scans Guide (Zero Login)',
    titleZh: '免費 8K CC0 PBR 材質與寫實掃描指南（免登入直載）',
    descEn: 'How to pick 2K/4K/8K PBR maps & browse Poly Haven, ambientCG, Three D Scans, and Texture Ninja with zero login.',
    descZh: '解析 2K/4K/8K PBR 貼圖挑選重點，彙整 Poly Haven、ambientCG、Three D Scans 與 Texture Ninja 免登入來源。'
  },
  {
    slug: 'game-jam-cc0-starter-pack',
    kickerEn: 'GUIDE · INDIE GAMES',
    kickerZh: '精選指南 · 獨立遊戲',
    titleEn: 'Game Jam CC0 3D Starter Pack & License Checklist',
    titleZh: 'Game Jam 免費 CC0 3D 素材包與商用授權檢查表',
    descEn: 'Modular kits, rigged characters, low-poly props & safe CC0 license verification for Unity, Godot, and Unreal.',
    descZh: '模組化套件、綁骨角色、低面數道具與 Steam 上架前商用授權除雷清單。'
  }
];

function homeHrefFor(basePrefix, site, lang) {
  const isEn = lang === 'en';
  const defaultLang = site?.defaultLang === 'en' ? 'en' : 'zh';
  return lang === defaultLang ? basePrefix : `${basePrefix}${isEn ? 'en/' : 'zh/'}`;
}

function sidebarHtml(basePrefix, site, lang, isCatalog, catalog = null) {
  const isEn = lang === 'en';
  const homeHref = homeHrefFor(basePrefix, site, lang);

  let subtreeHtml = '';
  let sourcesHtml = '';
  if (isCatalog && catalog) {
    const items = catalog.items || [];
    const secCounts = new Map();
    const sourceCounts = new Map();
    for (const item of items) {
      const sec = item.section || item.type;
      secCounts.set(sec, (secCounts.get(sec) || 0) + 1);
      if (item.source) sourceCounts.set(item.source, (sourceCounts.get(item.source) || 0) + 1);
    }
    const caretSvg = '<svg class="sub-caret" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';
    subtreeHtml = TAXONOMY_SECTIONS.map((sec) => {
      const cnt = secCounts.get(sec.key) || 0;
      const hasCats = (sec.categories || []).length > 0;
      return `<a class="sub-item" href="${basePrefix}?type=${encodeURIComponent(sec.key)}"><span class="sub-item-left">${hasCats ? caretSvg : '<span style="width:11px;display:inline-block"></span>'}<span>${esc(isEn ? sec.en : sec.zh)}</span></span><span class="sub-count">${cnt.toLocaleString()}</span></a>`;
    }).join('') + `<div class="sub-item soon"><span class="sub-item-left"><span style="width:11px;display:inline-block"></span><span>${isEn ? 'HDRIs (Soon)' : 'HDRI 光照 (籌備中)'}</span></span></div>`;

    sourcesHtml = [...sourceCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([src, cnt]) => `<a class="nav-row" style="padding:7px 16px" href="${basePrefix}?source=${encodeURIComponent(src)}"><span style="font-size:12.5px">${esc(src)}</span><span class="nav-count">${cnt}</span></a>`)
      .join('');
  }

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
      <span id="navHomeCount" class="nav-count">${catalog ? (catalog.totalCount || 0).toLocaleString() : ''}</span>
    </button>
    <div class="subtree">
      <div id="sidebarSubtree" class="subtree-inner">${subtreeHtml}</div>
    </div>` : `
    <a class="nav-row" href="${homeHref}">
      <span class="nav-row-left">${ICONS.home}<span data-zh="返回資產庫" data-en="Library Home">${isEn ? 'Library Home' : '返回資產庫'}</span></span>
    </a>`}

    <div class="sidebar-list-bottom">
      ${site?.features?.showAiTools ? `
      <a class="nav-row" href="${basePrefix}ai-tools/">
        <span class="nav-row-left">${ICONS.spark}<span id="lblAiTools">${isEn ? 'AI 3D Tools' : 'AI 3D 工具比較'}</span></span>
        <span class="nav-count">6</span>
      </a>` : ''}
      <a class="nav-row" href="${basePrefix}about/">
        <span class="nav-row-left">${ICONS.info}<span data-zh="關於本站與致謝" data-en="About &amp; Credits">${isEn ? 'About &amp; Credits' : '關於本站與致謝'}</span></span>
      </a>
      <a class="nav-row" href="${basePrefix}report/">
        <span class="nav-row-left">${ICONS.flag}<span data-zh="問題回報與建議" data-en="Report / Feedback">${isEn ? 'Report / Feedback' : '問題回報與建議'}</span></span>
      </a>
      ${isCatalog ? `
      <button id="navCC0Btn" type="button" class="nav-row">
        <span class="nav-row-left">${ICONS.shield}<span id="lblCC0Free">${isEn ? '100% CC0 Free' : '100% 真 CC0'}</span></span>
        <span id="navCC0Count" class="nav-count">${catalog ? (catalog.strictCC0Count || 0).toLocaleString() : ''}</span>
      </button>
      <button id="navFavBtn" type="button" class="nav-row">
        <span class="nav-row-left">${ICONS.heart}<span id="lblFavs">${isEn ? 'Favorites' : '我的收藏'}</span></span>
        <span id="navFavCount" class="nav-count">0</span>
      </button>
      <div class="side-sep"></div>
      <div id="lblSources" class="side-micro-label">${isEn ? 'Featured Sources' : '精選來源'}</div>
      <div id="sidebarSources">${sourcesHtml}</div>` : `
      <div class="side-sep"></div>
      <div class="side-micro-label" data-zh="精選指南" data-en="Guides">${isEn ? 'Guides' : '精選指南'}</div>
      ${GUIDE_LINKS.map((g) => `
        <a class="nav-row" style="padding:7px 16px" href="${basePrefix}guides/${g.slug}/">
          <span class="nav-row-left" style="gap:8px">${ICONS.book}<span style="font-size:12px" data-zh="${esc(g.slug === 'free-8k-pbr-textures' ? '8K PBR 材質指南' : 'Game Jam 免費素材包')}" data-en="${esc(g.slug === 'free-8k-pbr-textures' ? '8K PBR Textures Guide' : 'Game Jam Starter Pack')}">${esc(isEn ? (g.slug === 'free-8k-pbr-textures' ? '8K PBR Textures Guide' : 'Game Jam Starter Pack') : (g.slug === 'free-8k-pbr-textures' ? '8K PBR 材質指南' : 'Game Jam 免費素材包'))}</span></span>
        </a>
      `).join('')}
      <div class="side-sep"></div>
      <div class="side-micro-label" data-zh="分類專頁" data-en="Categories">${isEn ? 'Categories' : '分類專頁'}</div>
      ${SEO_CATEGORIES.map((c) => `
        <a class="nav-row" style="padding:7px 16px" href="${basePrefix}category/${c.slug}/">
          <span style="font-size:12.5px" data-zh="${esc(c.titleZh.split('（')[0].replace(/^免費 CC0 /, ''))}" data-en="${esc(c.titleEn.replace(/^Free CC0 /, '').split(' (')[0])}">${esc(isEn ? c.titleEn.replace(/^Free CC0 /, '').split(' (')[0] : c.titleZh.split('（')[0].replace(/^免費 CC0 /, ''))}</span>
        </a>
      `).join('')}`}
    </div>
  </aside>`;
}

function siteFooterHtml(basePrefix, lang, showAiTools = false) {
  const isEn = lang === 'en';
  return `
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-statement">
        <div class="footer-brand-row">
          <span class="footer-brand-dot">C0</span>
          <span>CC0Haven</span>
          <span style="font-weight:400;color:#787878;font-size:11.5px" data-zh="獨立 CC0 3D 資產彙整索引站" data-en="Independent CC0 3D Search Index">${isEn ? 'Independent CC0 3D Search Index' : '獨立 CC0 3D 資產彙整索引站'}</span>
        </div>
        <div class="footer-disclaimer" data-zh="CC0Haven 為獨立免費 3D 資產彙整索引站——不託管、不搬運任何檔案，所有下載均直連原作者官方網站。永遠感謝無私將作品發布為 CC0 的每一位創作者與團隊！" data-en="Independent CC0 3D search index — zero re-hosting or mirroring; every download links directly to the original creator’s official site. Forever grateful to every artist &amp; team releasing assets as CC0.">${isEn ? 'Independent CC0 3D search index — zero re-hosting or mirroring; every download links directly to the original creator’s official site. Forever grateful to every artist &amp; team releasing assets as CC0.' : 'CC0Haven 為獨立免費 3D 資產彙整索引站——不託管、不搬運任何檔案，所有下載均直連原作者官方網站。永遠感謝無私將作品發布為 CC0 的每一位創作者與團隊！'}</div>
      </div>
      <div class="footer-links">
        <a href="${basePrefix}about/" data-zh="關於本站與致謝" data-en="About &amp; CC0 Credits">${isEn ? 'About &amp; CC0 Credits' : '關於本站與致謝'}</a>
        <a href="${basePrefix}report/" data-zh="問題回報" data-en="Report Issue">${isEn ? 'Report Issue' : '問題回報'}</a>
        <a href="${basePrefix}guides/free-8k-pbr-textures/" data-zh="8K PBR 材質指南" data-en="8K PBR Guide">${isEn ? '8K PBR Guide' : '8K PBR 材質指南'}</a>
        <a href="${basePrefix}guides/game-jam-cc0-starter-pack/" data-zh="Game Jam 免費包" data-en="Game Jam Starter Pack">${isEn ? 'Game Jam Starter Pack' : 'Game Jam 免費包'}</a>
        ${showAiTools ? `<a href="${basePrefix}ai-tools/" data-zh="AI 3D 工具比較" data-en="AI 3D Matrix">${isEn ? 'AI 3D Matrix' : 'AI 3D 工具比較'}</a>` : ''}
        <a href="${basePrefix}feed.xml">RSS Feed</a>
        <a href="${basePrefix}">English</a>
        <a href="${basePrefix}zh/">繁體中文</a>
      </div>
    </div>
  </footer>`;
}

function layoutHtml({ title, description, lang, basePrefix, canonicalPath, canonicalOverride, site, isCatalog, mainContent, jsonLd, ogImage, catalog, extraScript = '' }) {
  const cleanBase = String(process.env.SITE_BASE_URL || site.baseUrl || '').replace(/\/+$/, '');
  const defaultLang = site?.defaultLang === 'en' ? 'en' : 'zh';
  const canonicalUrl = canonicalOverride || (cleanBase ? `${cleanBase}${canonicalPath}` : '');
  const altEn = cleanBase ? (defaultLang === 'en' ? `${cleanBase}/` : `${cleanBase}/en/`) : '';
  const altZh = cleanBase ? `${cleanBase}/zh/` : '';
  const gscCode = String(site?.seo?.googleSiteVerification || '').trim();
  const ga4Id = String(site?.analytics?.ga4MeasurementId || '').trim();
  const cfToken = String(site?.analytics?.cloudflareToken || '').trim();
  const resolvedOgImage = ogImage || (cleanBase ? `${cleanBase}/images/hero_banner.jpg` : '');
  const jsonLdBlocks = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`).join('\n  ')
    : '';
  const footerHtml = isCatalog ? '' : siteFooterHtml(basePrefix, lang, Boolean(site?.features?.showAiTools));

  return `<!DOCTYPE html>
<html lang="${lang === 'en' ? 'en' : 'zh-Hant'}" data-default-lang="${lang}" data-base-prefix="${basePrefix}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  ${gscCode ? `<meta name="google-site-verification" content="${esc(gscCode)}" />` : ''}
  <link rel="icon" type="image/svg+xml" href="${basePrefix}favicon.svg" />
  ${cleanBase ? `<link rel="alternate" type="application/rss+xml" title="CC0Haven Latest Free CC0 3D Assets" href="${esc(cleanBase)}/feed.xml" />` : ''}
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
  ${jsonLdBlocks}
  ${ga4Id ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(ga4Id)}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(ga4Id)}');</script>` : ''}
</head>
<body>
  <div class="app-shell">
    ${sidebarHtml(basePrefix, site, lang, isCatalog, catalog)}
    <div class="main-col">
      ${mainContent}
      ${footerHtml}
    </div>
  </div>
  <script src="${basePrefix}app.js" defer></script>
  ${extraScript}
  ${cfToken ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(cfToken)}"}'></script>` : ''}
</body>
</html>`;
}

function catalogMainHtml(basePrefix, lang, catalog, showAiTools = false) {
  const isEn = lang === 'en';
  const sources = catalog.sources || [];
  const allItems = catalog.items || [];
  const initialSlice = allItems.slice(0, 36);
  const totalCount = catalog.totalCount || allItems.length;
  const sourceCount = sources.length || 16;

  const annHtml = isEn
    ? `100% INDEPENDENT INDEX · ZERO RE-HOSTING — FOREVER GRATEFUL TO EVERY CREATOR SHARING CC0 ASSETS ♥ <a href="${basePrefix}about/">CREDITS &amp; SUPPORT CREATORS →</a>`
    : `純彙整索引、絕不搬運盜版 — 永遠感謝每一位無私分享 CC0 資產的創作者 ♥ <a href="${basePrefix}about/">查看完整來源致謝與贊助清單 →</a>`;

  const heroDateText = isEn ? 'DEC 2026 · ZERO-LOGIN CC0 INDEX' : '2026 年 12 月 · 免登入 CC0 彙整索引';
  const heroTitleText = isEn ? 'FREE CC0 3D ASSETS & PBR SURFACES' : '免登入 CC0 3D 模型與 PBR 材質庫';
  const heroSubText = isEn
    ? `Independent search index aggregating ${totalCount.toLocaleString()} zero-login 3D models, plants & 8K PBR surfaces from ${sourceCount} generous creators — every download goes straight to the original source.`
    : `獨立彙整 ${sourceCount} 個免費來源、共 ${totalCount.toLocaleString()} 筆免登入 CC0 3D 模型、植物與 8K PBR 材質——不搬運檔案，全站直連原作者官網下載。`;
  const heroCtaText = isEn ? 'EXPLORE CURATED ASSETS' : '瀏覽精選資產';

  const col1Date = isEn ? 'BLENDER · CLEAN QUADS' : 'BLENDER 專用 · 900+ 底模';
  const col1Title = isEn ? 'SCULPT BASE MESHES' : '四邊面雕刻底模';
  const col2Date = isEn ? 'UNITY & GODOT · LOW-POLY' : 'UNITY / GODOT · 低面數';
  const col2Title = isEn ? 'MODULAR GAME KITS' : '獨立遊戲模組套件';
  const col3Date = isEn ? 'POLY HAVEN · AMBIENTCG · 8K' : 'POLY HAVEN · AMBIENTCG · 8K';
  const col3Title = isEn ? 'PBR SURFACES & TEXTURES' : '無縫 PBR 材質與貼圖';

  const staticGridTiles = initialSlice.map((item) => {
    const fallbackSrc = getItemFallbackPath(item);
    const thumbSrc = item.thumbnailUrl || fallbackSrc;
    const title = isEn ? item.nameEn : item.nameZh;
    const polyTxt = item.polycount ? `${item.polycount.toLocaleString()} tris` : (item.maxRes || 'CC0');
    const isCustom = !item.strictCC0 && item.licenseTier === 'custom-cc0';
    const badgeLabel = item.strictCC0 ? 'CC0' : (isCustom ? (isEn ? 'Comm OK' : '商用OK') : (isEn ? 'Check' : '需篩選'));
    return `
        <a class="asset-tile" href="${basePrefix}asset/${esc(item.id)}/">
          <img src="${esc(thumbSrc)}" alt="${esc(item.nameEn)}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${esc(fallbackSrc)}'" />
          <div class="tile-overlay">
            <div class="tile-top-bar">
              <span class="${item.strictCC0 ? 'tile-dot-safe' : 'tile-dot-warn'}">${esc(badgeLabel)}</span>
            </div>
            <div>
              <div class="tile-caption-name">${esc(title)}</div>
              <div class="tile-caption-sub mono">${esc(item.source)} · ${esc(polyTxt)}</div>
            </div>
          </div>
        </a>`;
  }).join('');

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div class="pill-search-wrap">
      ${ICONS.search}
      <input id="searchInput" class="pill-search-input" type="search" autocomplete="off" placeholder="${isEn ? `Search ${totalCount} 3D assets & PBR surfaces (press / to focus)` : `搜尋 ${totalCount} 筆 3D 模型與 PBR 材質（按 / 搜尋：紅磚、木地板、沙發、燈具、chair...）`}" />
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
    <span id="announcementText">${annHtml}</span>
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
            <div id="heroDate" class="hero-date">${esc(heroDateText)}</div>
            <h1 id="heroTitle" class="hero-title">${esc(heroTitleText)}</h1>
            <p id="heroSub" class="hero-sub">${esc(heroSubText)}</p>
            <button id="heroCta" type="button" class="pill-cta" data-collection="hero">${esc(heroCtaText)}</button>
          </div>
        </section>

        <!-- Aggregator Disclaimer & CC0 Creator Gratitude Strip -->
        <div class="index-notice-bar">
          <span class="index-notice-badge" data-zh="彙整索引聲明" data-en="Curated Index">${isEn ? 'Curated Index' : '彙整索引聲明'}</span>
          <span class="index-notice-text" data-zh="本站絕不搬運、盜版或託管任何檔案，所有下載皆直連原作者官網。永遠感謝每位將作品無私釋出為 CC0 的創作者與團隊！" data-en="CC0Haven never copies or re-hosts files — every download links straight to the original creator’s official site. Forever grateful to everyone sharing assets under CC0!">${isEn ? 'CC0Haven never copies or re-hosts files — every download links straight to the original creator’s official site. Forever grateful to everyone sharing assets under CC0!' : '本站絕不搬運、盜版或託管任何檔案，所有下載皆直連原作者官網。永遠感謝每位將作品無私釋出為 CC0 的創作者與團隊！'}</span>
          <div class="notice-actions">
            <a class="index-notice-link" href="${basePrefix}about/" data-zh="聲明與創作者致謝清單 →" data-en="Credits &amp; Disclaimer →">${isEn ? 'Credits &amp; Disclaimer →' : '聲明與創作者致謝清單 →'}</a>
            <a class="index-notice-link" href="${basePrefix}report/" data-zh="問題回報 →" data-en="Report Issue →">${isEn ? 'Report Issue →' : '問題回報 →'}</a>
          </div>
        </div>

        <!-- 3-Column Photographic Collections -->
        <section class="collections-row">
          <button type="button" class="collection-card" data-collection="blender">
            <img src="${basePrefix}images/col_blender.jpg" alt="Blender Sculpt Base Meshes" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col1Date" class="collection-card-date">${esc(col1Date)}</div>
              <div id="col1Title" class="collection-card-title">${esc(col1Title)}</div>
            </div>
          </button>
          <button type="button" class="collection-card" data-collection="gamekits">
            <img src="${basePrefix}images/col_gamekits.jpg" alt="Modular Indie Game Kits" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col2Date" class="collection-card-date">${esc(col2Date)}</div>
              <div id="col2Title" class="collection-card-title">${esc(col2Title)}</div>
            </div>
          </button>
          <button type="button" class="collection-card" data-collection="nature">
            <img src="${basePrefix}images/col_nature.jpg" alt="Photoreal Nature & Props" loading="lazy" />
            <div class="collection-card-scrim"></div>
            <div class="collection-card-text">
              <div id="col3Date" class="collection-card-date">${esc(col3Date)}</div>
              <div id="col3Title" class="collection-card-title">${esc(col3Title)}</div>
            </div>
          </button>
        </section>
      </div>

      <section class="gallery-section">
        <div class="gallery-head">
          <h2 id="galleryTitle" class="gallery-title">${isEn ? 'All Assets' : '全部資產'}</h2>
          <span id="galleryCount" class="gallery-count mono">${isEn ? `${initialSlice.length} of ${totalCount} assets` : `顯示 ${initialSlice.length} / ${totalCount} 筆`}</span>
        </div>
        <div id="subcatBar" class="subcat-bar hidden"></div>
        <div id="activeChips" class="active-chips hidden"></div>
        <div id="assetGrid" class="asset-grid">${staticGridTiles}</div>
        <div id="loadMoreWrap" class="load-more-wrap hidden">
          <button id="btnLoadMore" type="button" class="util-btn" style="padding:0 22px;height:36px"></button>
        </div>
        <div id="emptyFunnel" class="dark-panel hidden" style="margin-top:16px"></div>
      </section>

      ${siteFooterHtml(basePrefix, lang, showAiTools)}
    </div>

    <aside id="inspector" class="inspector hidden" aria-label="Asset Inspector"></aside>
  </div>`;
}

function aiToolsMainHtml(affiliates, lang) {
  const isEn = lang === 'en';
  const rowsHtml = (affiliates.tools || []).map((tool) => `
        <tr>
          <td><strong>${esc(tool.name)}</strong></td>
          <td>
            <div style="font-weight:600;margin-bottom:2px;color:#fff" data-zh="${esc(tool.badgeZh)}" data-en="${esc(tool.badgeEn)}">${esc(isEn ? tool.badgeEn : tool.badgeZh)}</div>
            <div style="font-size:12px;color:#9a9a9a" data-zh="${esc(tool.strengthZh)}" data-en="${esc(tool.strengthEn)}">${esc(isEn ? tool.strengthEn : tool.strengthZh)}</div>
          </td>
          <td style="font-size:12px;color:#9a9a9a" data-zh="${esc(tool.freeTierZh)}" data-en="${esc(tool.freeTierEn)}">${esc(isEn ? tool.freeTierEn : tool.freeTierZh)}</td>
          <td class="mono" style="white-space:nowrap">${esc(tool.price)}</td>
          <td class="mono" style="font-size:11px;color:#8a8a8a">${esc((tool.formats || []).join(' / '))}</td>
          <td style="white-space:nowrap">
            <a class="pill-cta" style="padding:7px 15px" href="${esc(tool.affiliateUrl)}" target="_blank" rel="noopener sponsored" data-zh="免費試用 →" data-en="Try Tool →">${isEn ? 'Try Tool →' : '免費試用 →'}</a>
          </td>
        </tr>`).join('');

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
        <tbody id="aiPageTableBody">${rowsHtml}</tbody>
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
        const fallbackSrc = getItemFallbackPath(rel);
        const thumbSrc = rel.thumbnailUrl || fallbackSrc;
        const badgeClass = rel.strictCC0 ? 'tile-dot-safe' : 'tile-dot-warn';
        const badgeZh = rel.strictCC0 ? 'CC0' : (rel.licenseTier === 'custom-cc0' ? '商用OK' : '需篩選');
        const badgeEn = rel.strictCC0 ? 'CC0' : (rel.licenseTier === 'custom-cc0' ? 'Comm OK' : 'Check');
        return `
        <a class="static-card" href="${basePrefix}asset/${esc(rel.id)}/">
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

function pickPartnerRecommendations(affiliates, ctx, limit = 3) {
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

function partnerSectionHtml(affiliates, ctx, lang, slot, opts = {}) {
  const picks = opts.ids
    ? opts.ids.map((id) => (affiliates?.recommendations || []).find((r) => r.id === id)).filter(Boolean)
    : pickPartnerRecommendations(affiliates, ctx, opts.limit || 3);
  if (!picks.length) return '';
  const isEn = lang === 'en';
  const titleZh = opts.titleZh || '推薦搭配的 Blender 外掛與實戰課程';
  const titleEn = opts.titleEn || 'Recommended Blender Add-ons & Courses';
  const subZh = opts.subZh || '依據你正在瀏覽的資產類型自動挑選，幫你更快把免費 CC0 素材整合進 Blender 與遊戲引擎。';
  const subEn = opts.subEn || 'Matched to what you are browsing to help you assemble and render free CC0 assets faster in Blender & game engines.';
  const discZh = affiliates?.partnerDisclosureZh || '';
  const discEn = affiliates?.partnerDisclosureEn || '';

  return `
    <section class="partner-section">
      <div class="partner-section-head">
        <div>
          <h2 class="partner-section-title" data-zh="${esc(titleZh)}" data-en="${esc(titleEn)}">${esc(isEn ? titleEn : titleZh)}</h2>
          <p class="partner-section-sub" data-zh="${esc(subZh)}" data-en="${esc(subEn)}">${esc(isEn ? subEn : subZh)}</p>
        </div>
        <span class="mono" style="font-size:10px;color:#6c6c6c;letter-spacing:0.06em">PARTNER PICKS</span>
      </div>
      <div class="partner-grid">
        ${picks.map((rec) => {
          const badgeCls = rec.isCreatorProduct ? 'creator' : (rec.partner === 'cgboost' ? 'cgboost' : '');
          return `
          <a class="partner-card" href="${esc(rec.url)}" target="_blank" rel="noopener sponsored" data-aff-partner="${esc(rec.partner)}" data-aff-id="${esc(rec.id)}" data-aff-slot="${esc(slot)}">
            <div>
              <div class="partner-mini-top" style="margin-bottom:6px">
                <strong style="font-size:13.5px;color:#f3f3f3">${esc(rec.name)}</strong>
                <span class="partner-badge ${badgeCls}" data-zh="${esc(rec.tagZh)}" data-en="${esc(rec.tagEn)}">${esc(isEn ? rec.tagEn : rec.tagZh)}</span>
              </div>
              <div class="partner-mini-pitch" data-zh="${esc(rec.pitchZh)}" data-en="${esc(rec.pitchEn)}">${esc(isEn ? rec.pitchEn : rec.pitchZh)}</div>
            </div>
            <div class="partner-card-cta" data-zh="${esc(rec.ctaZh)}" data-en="${esc(rec.ctaEn)}">${esc(isEn ? rec.ctaEn : rec.ctaZh)}</div>
          </a>`;
        }).join('')}
      </div>
      ${discEn || discZh ? `<div class="partner-disclosure" style="margin-top:11px" data-zh="${esc(discZh)}" data-en="${esc(discEn)}">${esc(isEn ? discEn : discZh)}</div>` : ''}
    </section>`;
}

function parseCategoryContext(queryStr) {
  const sp = new URLSearchParams(String(queryStr || ''));
  return {
    section: sp.get('type') || '',
    catKey: sp.get('cat') || '',
    source: sp.get('source') || ''
  };
}

function assetDetailMainHtml(item, relatedItems, affiliates, basePrefix, lang = 'en', showAiTools = false, showPartners = true) {
  const isEn = lang === 'en';
  const featured = (affiliates.tools || []).filter((t) => t.featured).slice(0, 3);
  const safe = Boolean(item.strictCC0);
  const isCustom = !safe && item.licenseTier === 'custom-cc0';
  const fallbackSrc = getItemFallbackPath(item);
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
    crumbLinks.push(`<a href="../../?type=${encodeURIComponent(taxSec.key)}" data-zh="${esc(taxSec.zh)}" data-en="${esc(taxSec.en)}">${esc(isEn ? taxSec.en : taxSec.zh)}</a>`);
  }
  if (taxSec && taxCat) {
    crumbLinks.push(`<span>›</span><a href="../../?type=${encodeURIComponent(taxSec.key)}&amp;cat=${encodeURIComponent(taxCat.key)}" data-zh="${esc(taxCat.zh)}" data-en="${esc(taxCat.en)}">${esc(isEn ? taxCat.en : taxCat.zh)}</a>`);
  }
  if (taxSec && taxCat && taxSub) {
    crumbLinks.push(`<span>›</span><a href="../../?type=${encodeURIComponent(taxSec.key)}&amp;cat=${encodeURIComponent(taxCat.key)}&amp;sub=${encodeURIComponent(taxSub.key)}" data-zh="${esc(taxSub.zh)}" data-en="${esc(taxSub.en)}">${esc(isEn ? taxSub.en : taxSub.zh)}</a>`);
  }

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="../../" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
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
            <a href="../../?source=${encodeURIComponent(item.source)}" style="color:#a8a8a8">${esc(item.source)}</a> · ${esc(item.publishedAt || '')}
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
          ${showAiTools ? `<a class="util-btn" style="display:inline-flex;align-items:center;padding:0 16px;height:36px" href="../../ai-tools/" data-zh="用 AI 生成變體 →" data-en="Generate Variant with AI →">${isEn ? 'Generate Variant with AI →' : '用 AI 生成變體 →'}</a>` : ''}
        </div>

        <div class="source-credit-note">
          <span data-zh="彙整索引聲明：CC0Haven 不託管、不搬運任何原始檔案。本資產由 ${esc(item.source)} 原站提供，點擊上方將直連原作者官方頁面。永遠感謝 ${esc(item.source)} 與創作者無私分享免費 3D 資源！" data-en="Index Note: CC0Haven does not host or mirror this file. This asset is created and hosted by ${esc(item.source)} — clicking above sends you directly to their official page. Forever grateful to ${esc(item.source)} for sharing open 3D resources!">${isEn ? `Index Note: CC0Haven does not host or mirror this file. This asset is created and hosted by ${esc(item.source)} — clicking above sends you directly to their official page. Forever grateful to ${esc(item.source)} for sharing open 3D resources!` : `彙整索引聲明：CC0Haven 不託管、不搬運任何原始檔案。本資產由 ${esc(item.source)} 原站提供，點擊上方將直連原作者官方頁面。永遠感謝 ${esc(item.source)} 與創作者無私分享免費 3D 資源！`}</span>
          <div class="credit-links">
            <a href="../../about/" data-zh="查看本站聲明與完整來源致謝 →" data-en="Read our Index Policy &amp; Creator Credits →">${isEn ? 'Read our Index Policy &amp; Creator Credits →' : '查看本站聲明與完整來源致謝 →'}</a>
            <a href="../../report/?category=broken_link&amp;asset=${encodeURIComponent(item.id)}&amp;url=${encodeURIComponent(item.url)}" data-zh="回報失效連結 / 授權勘誤 →" data-en="Report Broken Link / License Issue →">${isEn ? 'Report Broken Link / License Issue →' : '回報失效連結 / 授權勘誤 →'}</a>
          </div>
        </div>
      </div>
    </div>

    ${showPartners ? partnerSectionHtml(affiliates, {
      section: item.section || item.type || '',
      catKey: item.catKey || '',
      source: item.source || ''
    }, lang, 'detail', { limit: 3 }) : ''}

    ${showAiTools ? `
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
    </section>` : ''}

    ${relatedItems.length > 0 ? `
    <section style="margin-top:24px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="相似免費 CC0 3D 資產" data-en="Similar Free CC0 3D Assets">${isEn ? 'Similar Free CC0 3D Assets' : '相似免費 CC0 3D 資產'}</h2>
        <a href="../../?source=${encodeURIComponent(item.source)}" style="font-size:12px" data-zh="查看全部 ${esc(item.source)} →" data-en="Browse all ${esc(item.source)} →">${isEn ? `Browse all ${esc(item.source)} →` : `查看全部 ${esc(item.source)} →`}</a>
      </div>
      ${staticCardGridHtml(relatedItems, basePrefix, lang)}
    </section>` : ''}
  </main>`;
}

function categoryLandingMainHtml(cat, matchedItems, basePrefix, lang, showAiTools = false, affiliates = null, showPartners = true) {
  const isEn = lang === 'en';
  const topSlice = matchedItems.slice(0, 36);
  const cc0Count = matchedItems.filter((x) => x.strictCC0).length;
  const catCtx = parseCategoryContext(cat.query);

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="../../" data-zh="← 返回 CC0Haven 全部資產" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 全部資產'}</a>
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
        <a class="pill-cta" href="../../?${cat.query}" data-zh="在互動資產庫中篩選全部 ${matchedItems.length} 筆 →" data-en="Filter All ${matchedItems.length} in Interactive Library →">${isEn ? `Filter All ${matchedItems.length} in Interactive Library →` : `在互動資產庫中篩選全部 ${matchedItems.length} 筆 →`}</a>
        ${showAiTools ? `<a class="util-btn" style="display:inline-flex;align-items:center;padding:0 14px;height:36px" href="../../ai-tools/" data-zh="找不到要的模型？看 AI 3D 比較表" data-en="Can’t find it? Compare AI 3D Tools">${isEn ? 'Can’t find it? Compare AI 3D Tools' : '找不到要的模型？看 AI 3D 比較表'}</a>` : ''}
      </div>
    </section>

    <section style="margin-top:20px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="精選收錄（顯示前 ${topSlice.length} / ${matchedItems.length} 筆）" data-en="Featured Assets (Showing ${topSlice.length} of ${matchedItems.length})">${isEn ? `Featured Assets (Showing ${topSlice.length} of ${matchedItems.length})` : `精選收錄（顯示前 ${topSlice.length} / ${matchedItems.length} 筆）`}</h2>
      </div>
      ${staticCardGridHtml(topSlice, basePrefix, lang)}
    </section>

    ${showPartners && affiliates ? partnerSectionHtml(affiliates, catCtx, lang, `category_${cat.slug}`, { limit: 3 }) : ''}
  </main>`;
}

function summarizeSources(catalog) {
  const map = new Map();
  for (const item of catalog.items || []) {
    if (!item.source) continue;
    if (!map.has(item.source)) {
      map.set(item.source, {
        name: item.source,
        count: 0,
        strictCC0: 0,
        sampleUrl: item.url || ''
      });
    }
    const entry = map.get(item.source);
    entry.count++;
    if (item.strictCC0) entry.strictCC0++;
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function aboutMainHtml(catalog, basePrefix, lang, affiliates = null, showPartners = true) {
  const isEn = lang === 'en';
  const sourceStats = summarizeSources(catalog);
  const totalCount = catalog.totalCount || (catalog.items || []).length;
  const strictCount = catalog.strictCC0Count || 0;

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="${basePrefix}" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <section class="dark-panel">
      <div class="mono" style="font-size:11px;color:var(--safe);margin-bottom:6px">
        TRANSPARENCY · ${sourceStats.length} SOURCES · ${totalCount.toLocaleString()} INDEXED ASSETS (${strictCount.toLocaleString()} PURE CC0)
      </div>
      <h1 style="margin:0 0 10px;font-size:26px;font-weight:900;line-height:1.2" data-zh="關於 CC0Haven：彙整索引聲明與創作者致謝" data-en="About CC0Haven: Index Disclaimer &amp; CC0 Creator Credits">${isEn ? 'About CC0Haven: Index Disclaimer &amp; CC0 Creator Credits' : '關於 CC0Haven：彙整索引聲明與創作者致謝'}</h1>
      <p style="margin:0;color:#c8c8c8;font-size:14px;line-height:1.65" data-zh="CC0Haven 是一個獨立的免費 3D 資產搜尋與彙整索引網站——我們不是盜版站，也不抄襲、搬運、鏡像或重新託管任何原作者的 3D 模型、貼圖或壓縮檔。本站唯一的價值是替獨立遊戲開發者與 3D 創作者省下跨站註冊與反覆確認授權的時間，並將每一次下載流量完整導回原作者官方網站。" data-en="CC0Haven is an independent search and curation index for open-license 3D assets — not a pirate site, mirror, or re-uploader. We never copy, claim ownership of, or re-host any 3D models, textures, or download archives. Our sole purpose is helping indie developers discover CC0 resources faster and sending every single download directly back to the original creator’s official website.">${isEn ? 'CC0Haven is an independent search and curation index for open-license 3D assets — not a pirate site, mirror, or re-uploader. We never copy, claim ownership of, or re-host any 3D models, textures, or download archives. Our sole purpose is helping indie developers discover CC0 resources faster and sending every single download directly back to the original creator’s official website.' : 'CC0Haven 是一個獨立的免費 3D 資產搜尋與彙整索引網站——我們不是盜版站，也不抄襲、搬運、鏡像或重新託管任何原作者的 3D 模型、貼圖或壓縮檔。本站唯一的價值是替獨立遊戲開發者與 3D 創作者省下跨站註冊與反覆確認授權的時間，並將每一次下載流量完整導回原作者官方網站。'}</p>

      <div class="pillar-grid">
        <div class="pillar-card">
          <h3 data-zh="絕不託管原始檔案" data-en="Zero File Hosting">${isEn ? 'Zero File Hosting' : '絕不託管原始檔案'}</h3>
          <p data-zh="本站伺服器不儲存任何 .blend、.fbx、.glb、.stl 或 8K 貼圖壓縮檔，僅保存公開的標題、分類標籤與授權狀態索引。" data-en="We never host .blend, .fbx, .glb, .stl, or texture archive files — only lightweight metadata, categories, and license notes.">${isEn ? 'We never host .blend, .fbx, .glb, .stl, or texture archive files — only lightweight metadata, categories, and license notes.' : '本站伺服器不儲存任何 .blend、.fbx、.glb、.stl 或 8K 貼圖壓縮檔，僅保存公開的標題、分類標籤與授權狀態索引。'}</p>
        </div>
        <div class="pillar-card">
          <h3 data-zh="所有下載直連原站" data-en="Direct Links to Creators">${isEn ? 'Direct Links to Creators' : '所有下載直連原站'}</h3>
          <p data-zh="每一顆下載按鈕都直接開啟原作者的官方頁面，保留創作者的流量、品牌識別、贊助連結與最新授權說明。" data-en="Every download button opens the original creator’s official page directly, preserving their traffic, branding, and sponsorship links.">${isEn ? 'Every download button opens the original creator’s official page directly, preserving their traffic, branding, and sponsorship links.' : '每一顆下載按鈕都直接開啟原作者的官方頁面，保留創作者的流量、品牌識別、贊助連結與最新授權說明。'}</p>
        </div>
        <div class="pillar-card">
          <h3 data-zh="純粹做搜尋與授權除雷" data-en="Search &amp; License Clarity Only">${isEn ? 'Search &amp; License Clarity Only' : '純粹做搜尋與授權除雷'}</h3>
          <p data-zh="我們將 ${sourceStats.length} 個免登入來源統一整理為乾淨的三層分類架構，清楚區分「純 CC0」、「Custom CC0」與「混合授權」。" data-en="We unify ${sourceStats.length} zero-login sources into a clean 3-level taxonomy and clearly flag Pure CC0, Custom CC0, and Mixed licenses.">${isEn ? `We unify ${sourceStats.length} zero-login sources into a clean 3-level taxonomy and clearly flag Pure CC0, Custom CC0, and Mixed licenses.` : `我們將 ${sourceStats.length} 個免登入來源統一整理為乾淨的三層分類架構，清楚區分「純 CC0」、「Custom CC0」與「混合授權」。`}</p>
        </div>
      </div>
    </section>

    <section class="gratitude-box">
      <h2 data-zh="永遠感謝每一位分享 CC0 的創作者與團隊" data-en="Forever Grateful to Every CC0 &amp; Public Domain Creator">${isEn ? 'Forever Grateful to Every CC0 &amp; Public Domain Creator' : '永遠感謝每一位分享 CC0 的創作者與團隊'}</h2>
      <p data-zh="開放且免費的 3D 生態並非理所當然。每一筆免署名可商用的模型、每一張耗費心力拍攝掃描的 8K PBR 材質，背後都是創作者們對整個遊戲與 3D 社群最無私的貢獻。CC0Haven 由衷並永遠感謝所有選擇將作品發布為 CC0 與公眾領域的藝術家、獨立工作室、開發者與博物館！" data-en="An open, barrier-free 3D ecosystem is never something to take for granted. Every commercial-safe model and every painstakingly scanned 8K PBR surface represents real craft and extraordinary generosity. CC0Haven is deeply and permanently grateful to every artist, indie studio, photogrammetry team, and museum sharing their work under CC0 and Public Domain!">${isEn ? 'An open, barrier-free 3D ecosystem is never something to take for granted. Every commercial-safe model and every painstakingly scanned 8K PBR surface represents real craft and extraordinary generosity. CC0Haven is deeply and permanently grateful to every artist, indie studio, photogrammetry team, and museum sharing their work under CC0 and Public Domain!' : '開放且免費的 3D 生態並非理所當然。每一筆免署名可商用的模型、每一張耗費心力拍攝掃描的 8K PBR 材質，背後都是創作者們對整個遊戲與 3D 社群最無私的貢獻。CC0Haven 由衷並永遠感謝所有選擇將作品發布為 CC0 與公眾領域的藝術家、獨立工作室、開發者與博物館！'}</p>
      <p data-zh="如果你在這裡找到幫你完成專案的素材，歡迎點進原作者官網留言致謝，或在能力所及時透過 Patreon／官方贊助頁面直接支持他們，讓開源創作能夠走得更遠。" data-en="If an asset indexed here saves your project or game jam, please visit the creator’s official site and consider supporting them directly via Patreon or donations so open 3D creation keeps thriving.">${isEn ? 'If an asset indexed here saves your project or game jam, please visit the creator’s official site and consider supporting them directly via Patreon or donations so open 3D creation keeps thriving.' : '如果你在這裡找到幫你完成專案的素材，歡迎點進原作者官網留言致謝，或在能力所及時透過 Patreon／官方贊助頁面直接支持他們，讓開源創作能夠走得更遠。'}</p>
    </section>

    <section style="margin-top:26px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="完整致謝來源清單（共 ${sourceStats.length} 個網站／創作者）" data-en="All ${sourceStats.length} Indexed Sources &amp; Official Links">${isEn ? `All ${sourceStats.length} Indexed Sources &amp; Official Links` : `完整致謝來源清單（共 ${sourceStats.length} 個網站／創作者）`}</h2>
      </div>
      <div class="source-grid">
        ${sourceStats.map((s) => {
          const prof = getSourceProfile(s.name, s.sampleUrl);
          const isAllCC0 = s.strictCC0 === s.count;
          return `
          <article class="source-card">
            <div>
              <div class="source-card-top">
                <div>
                  <h3 class="source-card-name">${esc(s.name)}</h3>
                  <div class="source-card-meta mono">${s.count.toLocaleString()} assets · ${esc(prof.licenseLabel)}</div>
                </div>
                <span class="${isAllCC0 ? 'tile-dot-safe' : 'tile-dot-warn'}">${isAllCC0 ? 'CC0' : 'Note'}</span>
              </div>
              <p class="source-card-desc" data-zh="${esc(prof.descZh)}" data-en="${esc(prof.descEn)}">${esc(isEn ? prof.descEn : prof.descZh)}</p>
            </div>
            <div class="source-card-actions">
              ${prof.homeUrl ? `<a class="pill-cta" style="padding:6px 12px;font-size:10.5px" href="${esc(prof.homeUrl)}" target="_blank" rel="noopener noreferrer" data-zh="前往官網 ↗" data-en="Official Site ↗">${isEn ? 'Official Site ↗' : '前往官網 ↗'}</a>` : ''}
              ${prof.supportUrl ? `<a class="util-btn" style="display:inline-flex;align-items:center;height:28px;font-size:11px;border-color:rgba(70,200,107,0.4);color:var(--safe)" href="${esc(prof.supportUrl)}" target="_blank" rel="noopener noreferrer" data-zh="贊助支持 ♥" data-en="Support Creator ♥">${isEn ? 'Support Creator ♥' : '贊助支持 ♥'}</a>` : ''}
              <a class="util-btn" style="display:inline-flex;align-items:center;height:28px;font-size:11px" href="${basePrefix}?source=${encodeURIComponent(s.name)}" data-zh="站內瀏覽 (${s.count})" data-en="Browse (${s.count})">${isEn ? `Browse (${s.count})` : `站內瀏覽 (${s.count})`}</a>
            </div>
          </article>`;
        }).join('')}
      </div>
    </section>

    ${showPartners && affiliates ? partnerSectionHtml(affiliates, { guideSlug: 'about' }, lang, 'about', {
      ids: ['alpha-cut'],
      titleZh: '支持本站：站長自製的 Blender 外掛',
      titleEn: 'Support CC0Haven: Maintainer’s Blender Add-on',
      subZh: 'CC0Haven 永久免費免登入；如果你剛好需要 Blender 內一鍵去背、製作透明貼花或自動 Rotoscope，也歡迎看看站長在 Superhive 上架的工具。',
      subEn: 'CC0Haven is free forever with zero login. If you need one-click background removal, transparent decals, or auto-rotoscoping inside Blender, check out the maintainer’s add-on on Superhive.'
    }) : ''}

    <section class="dark-panel" style="margin-top:26px">
      <h2 style="margin:0 0 8px;font-size:16px" data-zh="創作者勘誤與下架請求" data-en="Creator Corrections &amp; Removal Requests">${isEn ? 'Creator Corrections &amp; Removal Requests' : '創作者勘誤與下架請求'}</h2>
      <p style="margin:0 0 12px;font-size:13px;color:#b0b0b0;line-height:1.6" data-zh="如果你是上述任一網站或資產的創作者／管理者，發現任何標題、授權標註、縮圖連結有誤，或希望將你的網站自本站索引中移除，請隨時聯繫我們，我們會立即處理。" data-en="If you are a creator or site owner and spot an inaccurate title, license note, or thumbnail — or prefer that your site not be indexed on CC0Haven — please reach out via our zero-login report form and we will update or remove it promptly.">${isEn ? 'If you are a creator or site owner and spot an inaccurate title, license note, or thumbnail — or prefer that your site not be indexed on CC0Haven — please reach out via our zero-login report form and we will update or remove it promptly.' : '如果你是上述任一網站或資產的創作者／管理者，發現任何標題、授權標註、縮圖連結有誤，或希望將你的網站自本站索引中移除，請隨時聯繫我們，我們會立即處理。'}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <a class="pill-cta" href="${basePrefix}report/?category=creator_removal" data-zh="前往問題回報與下架表單 →" data-en="Open Report &amp; Removal Form →">${isEn ? 'Open Report &amp; Removal Form →' : '前往問題回報與下架表單 →'}</a>
      </div>
    </section>
  </main>`;
}

const PBR_GUIDE_FAQS = [
  {
    qEn: 'Are these CC0 PBR textures and 3D scans truly free for commercial projects?',
    qZh: '這些 CC0 PBR 材質與 3D 掃描檔真的可以免費商業使用嗎？',
    aEn: 'Yes. Poly Haven, ambientCG, Three D Scans, and Texture Ninja release their indexed assets under CC0 / Public Domain, meaning you can use them in commercial games, films, and ArchViz without paying royalties or giving credit (though supporting creators is always appreciated).',
    aZh: '可以。Poly Haven、ambientCG、Three D Scans 與 Texture Ninja 皆以 CC0／公眾領域授權釋出，可免費且免署名用於商業遊戲、動畫或建築視覺化專案（當然我們依然鼓勵主動感謝與支持創作者）。'
  },
  {
    qEn: 'Do I need to register an account or log in to download?',
    qZh: '下載這些 8K PBR 材質或 3D 掃描檔需要註冊帳號或登入嗎？',
    aEn: 'No login is required. Every asset indexed on CC0Haven links straight to the original creator’s zero-login download page.',
    aZh: '完全不需要。CC0Haven 只收錄免登入即可直連下載的公開來源，點擊即可前往原作者官網下載。'
  },
  {
    qEn: 'Does CC0Haven host or re-upload third-party texture archives?',
    qZh: 'CC0Haven 會搬運或託管別人的貼圖壓縮檔嗎？',
    aEn: 'Never. CC0Haven is strictly an independent search and metadata index. We do not pirate, mirror, or redistribute any files — all downloads are served directly by the original creators.',
    aZh: '絕不會。CC0Haven 只是獨立搜尋與彙整索引站，不搬運、不盜版、不託管任何檔案，所有下載皆由原作者官網直接提供。'
  },
  {
    qEn: 'How should I choose between 2K, 4K, 8K, and DirectX vs OpenGL normal maps?',
    qZh: '2K、4K、8K 與 DirectX／OpenGL 法線貼圖該怎麼選？',
    aEn: 'Use 1K–2K for background props, mobile, and web games; 4K for hero props and gameplay ground surfaces; and 8K only for close-up Blender or ArchViz renders. Choose OpenGL (Y+) for Blender, Godot, and Unity, and DirectX (Y-) for Unreal Engine (or flip the green channel if needed).',
    aZh: '背景道具、手機或網頁遊戲建議用 1K–2K；主角道具與主要地面用 4K；特寫 Blender 或建築視覺化渲染再用 8K。法線貼圖部分，Blender／Godot／Unity 選 OpenGL（Y+），Unreal Engine 選 DirectX（Y-），必要時翻轉綠色通道即可。'
  }
];

function pbrGuideMainHtml(catalog, basePrefix, lang, affiliates = null, showPartners = true) {
  const isEn = lang === 'en';
  const allItems = catalog.items || [];
  const sourceStats = new Map(summarizeSources(catalog).map((s) => [s.name, s]));
  const topNames = ['Poly Haven', 'ambientCG', 'Three D Scans', 'Texture Ninja'];
  const featuredItems = allItems
    .filter((x) => x.thumbnailUrl && (x.section === 'texture' || x.section === 'plant' || x.source === 'Three D Scans'))
    .slice(0, 18);

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="${basePrefix}" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <section class="dark-panel">
      <div class="mono" style="font-size:11px;color:var(--safe);margin-bottom:6px">
        GUIDE · UPDATED DEC 2026 · ZERO-LOGIN CC0
      </div>
      <h1 style="margin:0 0 8px;font-size:26px;font-weight:900;line-height:1.2" data-zh="免費 8K CC0 PBR 材質與寫實掃描指南（免登入直載）" data-en="Free 8K CC0 PBR Textures &amp; 3D Scans Guide (Zero Login)">${isEn ? 'Free 8K CC0 PBR Textures &amp; 3D Scans Guide (Zero Login)' : '免費 8K CC0 PBR 材質與寫實掃描指南（免登入直載）'}</h1>
      <p style="margin:0;color:#b8b8b8;font-size:14px;line-height:1.6" data-zh="幫獨立遊戲開發者與 Blender、Unreal、Godot 創作者整理 4 大免登入、免署名可商用的 CC0 PBR 材質與 3D 掃描來源，並附上貼圖通道與解析度挑選重點。所有下載皆直連原作者官網，永遠感謝這些團隊無私貢獻！" data-en="A practical guide to the 4 most generous zero-login CC0 libraries for seamless 8K PBR textures, 3D plants, and photogrammetry scans in Blender, Unreal, Unity, and Godot — plus how to choose the right maps and resolutions. Every link goes straight to the original creator.">${isEn ? 'A practical guide to the 4 most generous zero-login CC0 libraries for seamless 8K PBR textures, 3D plants, and photogrammetry scans in Blender, Unreal, Unity, and Godot — plus how to choose the right maps and resolutions. Every link goes straight to the original creator.' : '幫獨立遊戲開發者與 Blender、Unreal、Godot 創作者整理 4 大免登入、免署名可商用的 CC0 PBR 材質與 3D 掃描來源，並附上貼圖通道與解析度挑選重點。所有下載皆直連原作者官網，永遠感謝這些團隊無私貢獻！'}</p>
    </section>

    <section class="dark-panel guide-prose" style="margin-top:18px">
      <h2 style="margin-top:0" data-zh="PBR 貼圖通道與解析度快速挑選指南" data-en="PBR Map &amp; Resolution Quick Guide">${isEn ? 'PBR Map &amp; Resolution Quick Guide' : 'PBR 貼圖通道與解析度快速挑選指南'}</h2>
      <ul style="margin-bottom:0">
        <li data-zh="核心 PBR 貼圖通道：Albedo／Diffuse（固有色）、Normal（法線凹凸細節）、Roughness（粗糙度／反光散射）、Displacement／Height（高度置換）與 AO（環境光遮蔽，增添縫隙立體感）。" data-en="Core PBR channels: Albedo/Diffuse (base color), Normal (surface micro-detail), Roughness (matte vs. glossy response), Displacement/Height (silhouette depth), and AO (ambient occlusion for crevices).">${isEn ? 'Core PBR channels: Albedo/Diffuse (base color), Normal (surface micro-detail), Roughness (matte vs. glossy response), Displacement/Height (silhouette depth), and AO (ambient occlusion for crevices).' : '核心 PBR 貼圖通道：Albedo／Diffuse（固有色）、Normal（法線凹凸細節）、Roughness（粗糙度／反光散射）、Displacement／Height（高度置換）與 AO（環境光遮蔽，增添縫隙立體感）。'}</li>
        <li data-zh="解析度預算建議：1K–2K 適合背景道具、手機與網頁遊戲；4K 適合主角物件與主要地面；8K 留給特寫鏡頭、Blender 靜幀與建築視覺化渲染，避免爆顯示卡記憶體。" data-en="Resolution budget: pick 1K–2K for background props and mobile/web games, 4K for hero props and gameplay ground surfaces, and save 8K for close-up Blender or ArchViz renders to protect VRAM.">${isEn ? 'Resolution budget: pick 1K–2K for background props and mobile/web games, 4K for hero props and gameplay ground surfaces, and save 8K for close-up Blender or ArchViz renders to protect VRAM.' : '解析度預算建議：1K–2K 適合背景道具、手機與網頁遊戲；4K 適合主角物件與主要地面；8K 留給特寫鏡頭、Blender 靜幀與建築視覺化渲染，避免爆顯示卡記憶體。'}</li>
        <li data-zh="純 CC0 免登入授權安心用：本指南收錄來源皆可免註冊直接從原作者官方頁面下載，放心修改並用於商業專案；若素材對專案有幫助，也歡迎贊助支持原作者。" data-en="Pure CC0 zero-login licensing safety: every source below offers direct downloads straight from the official creator page with commercial-safe CC0 terms — please consider supporting creators directly when their work helps your project.">${isEn ? 'Pure CC0 zero-login licensing safety: every source below offers direct downloads straight from the official creator page with commercial-safe CC0 terms — please consider supporting creators directly when their work helps your project.' : '純 CC0 免登入授權安心用：本指南收錄來源皆可免註冊直接從原作者官方頁面下載，放心修改並用於商業專案；若素材對專案有幫助，也歡迎贊助支持原作者。'}</li>
      </ul>
    </section>

    <section class="source-grid" style="margin-top:18px">
      ${topNames.map((name) => {
        const st = sourceStats.get(name) || { count: 0, sampleUrl: '' };
        const prof = getSourceProfile(name, st.sampleUrl);
        return `
        <article class="source-card">
          <div>
            <div class="source-card-top">
              <div>
                <h2 class="source-card-name">${esc(name)}</h2>
                <div class="source-card-meta mono">${st.count.toLocaleString()} indexed · ${esc(prof.licenseLabel)}</div>
              </div>
              <span class="tile-dot-safe">CC0</span>
            </div>
            <p class="source-card-desc" data-zh="${esc(prof.descZh)}" data-en="${esc(prof.descEn)}">${esc(isEn ? prof.descEn : prof.descZh)}</p>
          </div>
          <div class="source-card-actions">
            <a class="pill-cta" style="padding:6px 12px;font-size:10.5px" href="${esc(prof.homeUrl)}" target="_blank" rel="noopener noreferrer" data-zh="前往原站 ↗" data-en="Visit Source ↗">${isEn ? 'Visit Source ↗' : '前往原站 ↗'}</a>
            ${prof.supportUrl ? `<a class="util-btn" style="display:inline-flex;align-items:center;height:28px;font-size:11px;border-color:rgba(70,200,107,0.4);color:var(--safe)" href="${esc(prof.supportUrl)}" target="_blank" rel="noopener noreferrer" data-zh="贊助創作者 ♥" data-en="Support ♥">${isEn ? 'Support ♥' : '贊助創作者 ♥'}</a>` : ''}
            <a class="util-btn" style="display:inline-flex;align-items:center;height:28px;font-size:11px" href="${basePrefix}?source=${encodeURIComponent(name)}" data-zh="站內篩選 (${st.count})" data-en="Filter (${st.count})">${isEn ? `Filter (${st.count})` : `站內篩選 (${st.count})`}</a>
          </div>
        </article>`;
      }).join('')}
    </section>

    <section class="dark-panel guide-prose" style="margin-top:22px">
      <h2 style="margin-top:0" data-zh="快速瀏覽 PBR 材質與 3D 植物分類" data-en="Jump Into Popular PBR &amp; Scan Categories">${isEn ? 'Jump Into Popular PBR &amp; Scan Categories' : '快速瀏覽 PBR 材質與 3D 植物分類'}</h2>
      <div class="seo-dir-grid" style="margin-bottom:0">
        ${['surfaces', '3d-plants', 'rocks', 'brick-textures', 'wood-textures', 'concrete-textures', 'stone-textures', 'ground-textures', 'metal-textures', 'fabric-textures', 'museum-scans'].map((slug) => {
          const c = SEO_CATEGORIES.find((x) => x.slug === slug);
          if (!c) return '';
          const zhLbl = c.titleZh.split('（')[0].replace(/^免費 CC0 /, '');
          const enLbl = c.titleEn.replace(/^Free CC0 /, '').split(' (')[0];
          return `<a class="seo-dir-chip" href="${basePrefix}category/${c.slug}/" data-zh="${esc(zhLbl)}" data-en="${esc(enLbl)}">${esc(isEn ? enLbl : zhLbl)}</a>`;
        }).join('')}
      </div>
    </section>

    <section style="margin-top:24px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="精選 8K PBR 材質、植物與寫實掃描（18 筆）" data-en="Featured 8K PBR Surfaces, Plants &amp; Scans (18 Assets)">${isEn ? 'Featured 8K PBR Surfaces, Plants &amp; Scans (18 Assets)' : '精選 8K PBR 材質、植物與寫實掃描（18 筆）'}</h2>
        <a href="${basePrefix}category/surfaces/" style="font-size:12px" data-zh="查看全部材質 →" data-en="View all surfaces →">${isEn ? 'View all surfaces →' : '查看全部材質 →'}</a>
      </div>
      ${staticCardGridHtml(featuredItems, basePrefix, lang)}
    </section>

    ${showPartners && affiliates ? partnerSectionHtml(affiliates, { guideSlug: 'pbr-guide' }, lang, 'guide_pbr', {
      ids: ['alpha-cut', 'sanctus-library', 'cgboost-environments'],
      titleZh: '搭配免費 PBR 材質的 Blender 實戰外掛與課程',
      titleEn: 'Recommended Blender Add-ons & Course for PBR Workflows',
      subZh: '將免費 8K CC0 材質與貼圖快速整合到 Blender 場景的精選外掛與系統課程。',
      subEn: 'Hand-picked Blender add-ons and training to get more out of free 8K CC0 textures and scans.'
    }) : ''}

    <section style="margin-top:28px">
      <h2 class="gallery-title" style="margin-bottom:12px" data-zh="常見問題（FAQ）" data-en="Frequently Asked Questions">${isEn ? 'Frequently Asked Questions' : '常見問題（FAQ）'}</h2>
      <div class="faq-list">
        ${PBR_GUIDE_FAQS.map((f) => `
        <div class="faq-item">
          <h3 data-zh="${esc(f.qZh)}" data-en="${esc(f.qEn)}">${esc(isEn ? f.qEn : f.qZh)}</h3>
          <p data-zh="${esc(f.aZh)}" data-en="${esc(f.aEn)}">${esc(isEn ? f.aEn : f.aZh)}</p>
        </div>`).join('')}
      </div>
    </section>
  </main>`;
}

const GAME_JAM_FAQS = [
  {
    qEn: 'Can I safely submit a commercial Steam game using CC0 3D kits?',
    qZh: '使用 CC0 3D 遊戲套件做的遊戲，可以安心上架 Steam 販賣嗎？',
    aEn: 'Yes. Pure CC0 1.0 assets from Kenney, Quaternius, KayKit, and 3DModelsCC0 allow commercial use, modification, and redistribution inside compiled games with zero royalty or attribution requirement.',
    aZh: '可以。來自 Kenney、Quaternius、KayKit、3DModelsCC0 的純 CC0 資產皆允許修改並打包進商業遊戲中販售，免授權費且免強制署名。'
  },
  {
    qEn: 'What is the difference between Pure CC0 and Custom CC0?',
    qZh: '「純 CC0」與「Custom CC0」有什麼差別？',
    aEn: 'Pure CC0 waives all copyright restrictions. Custom CC0 (like BlenderBoom or Share Textures) is free for commercial games and renders without credit, but prohibits re-uploading or reselling the raw unmodified 3D files.',
    aZh: '純 CC0 放棄所有著作權限制；Custom CC0（如 BlenderBoom、Share Textures）一樣可免署名用於商業專案，但禁止將原始 3D 檔案原封不動重新打包販售或轉傳。'
  },
  {
    qEn: 'Which 3D formats work best in Godot 4, Unity, and Unreal Engine?',
    qZh: 'Godot 4、Unity 與 Unreal 推薦優先下載哪種 3D 格式？',
    aEn: 'GLB/glTF is the cleanest choice for Godot 4 and web engines, FBX or GLB works reliably in Unity, and FBX or OBJ imports smoothly into Unreal Engine.',
    aZh: 'Godot 4 首推 GLB／glTF（材質與動畫最穩定）；Unity 適用 FBX 或 GLB；Unreal Engine 則以 FBX 或 OBJ 最省事。'
  },
  {
    qEn: 'Where do the files actually download from?',
    qZh: '這些遊戲素材包是從哪裡下載的？',
    aEn: 'Every download button on CC0Haven goes straight to the original creator’s official site (such as kenney.nl, quaternius.com, or itch.io). We never host or mirror third-party archives.',
    aZh: 'CC0Haven 上的每個下載按鈕都會直接導向原作者官方網站（如 kenney.nl、quaternius.com 或 itch.io），本站不搬運任何檔案。'
  }
];

function gameJamGuideMainHtml(catalog, basePrefix, lang, affiliates = null, showPartners = true) {
  const isEn = lang === 'en';
  const allItems = catalog.items || [];
  const preferredSources = new Set(['Kenney', 'Quaternius', 'KayKit', '3DModelsCC0', 'The Base Mesh']);
  const featuredItems = allItems
    .filter((x) => x.thumbnailUrl && (preferredSources.has(x.source) || x.section === 'kit' || x.section === 'character'))
    .slice(0, 18);

  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="${basePrefix}" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <section class="dark-panel">
      <div class="mono" style="font-size:11px;color:var(--safe);margin-bottom:6px">
        GUIDE · GAME JAM &amp; INDIE DEV · LICENSE CHECKLIST
      </div>
      <h1 style="margin:0 0 8px;font-size:26px;font-weight:900;line-height:1.2" data-zh="Game Jam 免費 CC0 3D 素材包與商用授權檢查表" data-en="Game Jam CC0 3D Starter Pack &amp; License Checklist">${isEn ? 'Game Jam CC0 3D Starter Pack &amp; License Checklist' : 'Game Jam 免費 CC0 3D 素材包與商用授權檢查表'}</h1>
      <p style="margin:0;color:#b8b8b8;font-size:14px;line-height:1.6" data-zh="參加 48 小時 Game Jam 或開發獨立遊戲，最怕跨站找素材拖慢進度或誤用 CC-BY 漏掉署名。本頁彙整零風險、免登入直載的模組化 3D 套件與角色來源，所有連結直達原作者頁面。" data-en="Building a 48-hour Game Jam prototype or commercial indie game in Godot, Unity, or Unreal? Skip account sign-ups and CC-BY attribution mistakes with this curated CC0 starter list — linking directly to generous original creators.">${isEn ? 'Building a 48-hour Game Jam prototype or commercial indie game in Godot, Unity, or Unreal? Skip account sign-ups and CC-BY attribution mistakes with this curated CC0 starter list — linking directly to generous original creators.' : '參加 48 小時 Game Jam 或開發獨立遊戲，最怕跨站找素材拖慢進度或誤用 CC-BY 漏掉署名。本頁彙整零風險、免登入直載的模組化 3D 套件與角色來源，所有連結直達原作者頁面。'}</p>
    </section>

    <section class="dark-panel guide-prose" style="margin-top:18px">
      <h2 style="margin-top:0" data-zh="Steam / 比賽提交前 3 步驟授權除雷清單" data-en="3-Step Commercial License Safety Checklist">${isEn ? '3-Step Commercial License Safety Checklist' : 'Steam / 比賽提交前 3 步驟授權除雷清單'}</h2>
      <ul>
        <li data-zh="優先選用 Pure CC0（純 CC0）來源：例如 Kenney、Quaternius、KayKit、3DModelsCC0、Poly Haven 與 ambientCG，商業與修改皆無限制。" data-en="Prefer Pure CC0 sources first: Kenney, Quaternius, KayKit, 3DModelsCC0, Poly Haven, and ambientCG allow unrestricted commercial use and modification.">${isEn ? 'Prefer Pure CC0 sources first: Kenney, Quaternius, KayKit, 3DModelsCC0, Poly Haven, and ambientCG allow unrestricted commercial use and modification.' : '優先選用 Pure CC0（純 CC0）來源：例如 Kenney、Quaternius、KayKit、3DModelsCC0、Poly Haven 與 ambientCG，商業與修改皆無限制。'}</li>
        <li data-zh="留意 Custom CC0 限制：可免署名放入編譯好的遊戲內，但禁止將原始模型檔重新打包散布或轉賣。" data-en="Watch Custom CC0 terms: free inside compiled games with no credit required, but never resell or re-upload the raw unmodified mesh files.">${isEn ? 'Watch Custom CC0 terms: free inside compiled games with no credit required, but never resell or re-upload the raw unmodified mesh files.' : '留意 Custom CC0 限制：可免署名放入編譯好的遊戲內，但禁止將原始模型檔重新打包散布或轉賣。'}</li>
        <li data-zh="避開未記錄的 CC-BY 混合站風險：若使用 Poly Pizza 等混合授權站，請務必於原站確認標示為 CC0，或把原作者名稱記進遊戲製作名單。" data-en="Double-check mixed-license platforms: on sites like Poly Pizza, filter strictly for CC0 or save the creator’s name for your end credits.">${isEn ? 'Double-check mixed-license platforms: on sites like Poly Pizza, filter strictly for CC0 or save the creator’s name for your end credits.' : '避開未記錄的 CC-BY 混合站風險：若使用 Poly Pizza 等混合授權站，請務必於原站確認標示為 CC0，或把原作者名稱記進遊戲製作名單。'}</li>
      </ul>
      <div class="seo-dir-grid" style="margin-top:12px;margin-bottom:0">
        ${['game-kits', 'characters', 'props', 'weapons-scifi', 'architecture', 'containers', 'lighting'].map((slug) => {
          const c = SEO_CATEGORIES.find((x) => x.slug === slug);
          if (!c) return '';
          const zhLbl = c.titleZh.split('（')[0].replace(/^免費 CC0 /, '');
          const enLbl = c.titleEn.replace(/^Free CC0 /, '').split(' (')[0];
          return `<a class="seo-dir-chip" href="${basePrefix}category/${c.slug}/" data-zh="${esc(zhLbl)}" data-en="${esc(enLbl)}">${esc(isEn ? enLbl : zhLbl)}</a>`;
        }).join('')}
      </div>
    </section>

    <section style="margin-top:24px">
      <div class="gallery-head">
        <h2 class="gallery-title" data-zh="精選低面數遊戲套件與綁骨角色（18 筆）" data-en="Featured Low-Poly Game Kits &amp; Characters (18 Assets)">${isEn ? 'Featured Low-Poly Game Kits &amp; Characters (18 Assets)' : '精選低面數遊戲套件與綁骨角色（18 筆）'}</h2>
        <a href="${basePrefix}category/game-kits/" style="font-size:12px" data-zh="查看全部遊戲套件 →" data-en="View all game kits →">${isEn ? 'View all game kits →' : '查看全部遊戲套件 →'}</a>
      </div>
      ${staticCardGridHtml(featuredItems, basePrefix, lang)}
    </section>

    ${showPartners && affiliates ? partnerSectionHtml(affiliates, { guideSlug: 'game-jam-guide' }, lang, 'guide_gamejam', {
      ids: ['auto-rig-pro', 'uvpackmaster', 'cgboost-courses'],
      titleZh: '加速獨立遊戲開發的 Blender 外掛與課程',
      titleEn: 'Blender Add-ons & Courses to Ship Game Assets Faster',
      subZh: '把免費 CC0 角色與低面數套件快速綁骨、優化 UV 並匯出至 Unity／Godot／Unreal。',
      subEn: 'Rig free characters, optimize UV space, and level up your Blender game-asset pipeline.'
    }) : ''}

    <section style="margin-top:28px">
      <h2 class="gallery-title" style="margin-bottom:12px" data-zh="常見問題（FAQ）" data-en="Frequently Asked Questions">${isEn ? 'Frequently Asked Questions' : '常見問題（FAQ）'}</h2>
      <div class="faq-list">
        ${GAME_JAM_FAQS.map((f) => `
        <div class="faq-item">
          <h3 data-zh="${esc(f.qZh)}" data-en="${esc(f.qEn)}">${esc(isEn ? f.qEn : f.qZh)}</h3>
          <p data-zh="${esc(f.aZh)}" data-en="${esc(f.aEn)}">${esc(isEn ? f.aEn : f.aZh)}</p>
        </div>`).join('')}
      </div>
    </section>
  </main>`;
}

function breadcrumbJsonLd(cleanBase, trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: `${cleanBase}${entry.path}`
    }))
  };
}

function buildFaviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#53b838"/><text x="32" y="42" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="28" font-weight="900" letter-spacing="-1">C0</text></svg>\n`;
}

function buildRssXml(site, cleanBase, allItems) {
  const sorted = [...allItems].sort((a, b) =>
    String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')) || (b.popularity || 0) - (a.popularity || 0)
  );
  const latest = sorted.slice(0, 50);
  const nowRfc = new Date().toUTCString();
  const entries = latest.map((item) => {
    const link = `${cleanBase}/asset/${item.id}/`;
    const parsed = item.publishedAt ? new Date(item.publishedAt) : null;
    const pubDate = parsed && !Number.isNaN(parsed.getTime()) ? parsed.toUTCString() : nowRfc;
    const licText = item.strictCC0 ? 'CC0 1.0' : (item.licenseTier === 'custom-cc0' ? 'Custom CC0' : 'Check source license');
    const desc = `${item.descEn || item.nameEn} — Indexed from ${item.source} (${licText}). Direct download hosted by the original creator: ${item.url}`;
    return `    <item>
      <title>${escXml(`${item.nameEn} (${item.source})`)}</title>
      <link>${escXml(link)}</link>
      <guid isPermaLink="true">${escXml(link)}</guid>
      <pubDate>${escXml(pubDate)}</pubDate>
      <description>${escXml(desc)}</description>
    </item>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escXml(`${site.siteName || 'CC0Haven'} — Latest Free CC0 3D Assets`)}</title>
    <link>${escXml(`${cleanBase}/`)}</link>
    <description>${escXml('Independent zero-login CC0 3D search index linking directly to original creators. Forever grateful to everyone sharing assets under CC0.')}</description>
    <language>en</language>
    <lastBuildDate>${escXml(nowRfc)}</lastBuildDate>
    <atom:link href="${escXml(`${cleanBase}/feed.xml`)}" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>
`;
}

function reportMainHtml(site, basePrefix, lang) {
  const isEn = lang === 'en';
  return `
  <header class="search-header">
    <button id="btnExpandSidebar" type="button" class="expand-sidebar-btn" aria-label="Open menu">☰</button>
    <div style="flex:1;font-size:13px;color:#9a9a9a">
      <a href="${basePrefix}" data-zh="← 返回 CC0Haven 資產庫" data-en="← Back to CC0Haven Library">${isEn ? '← Back to CC0Haven Library' : '← 返回 CC0Haven 資產庫'}</a>
    </div>
    <div class="header-util-btns">
      <button id="btnLang" type="button" class="util-btn">${isEn ? '繁中' : 'EN'}</button>
    </div>
  </header>

  <main class="page-wrap">
    <section class="dark-panel">
      <div class="mono" style="font-size:11px;color:var(--safe);margin-bottom:6px">
        ZERO-LOGIN SUPPORT · CREATOR CORRECTIONS &amp; FEEDBACK
      </div>
      <h1 style="margin:0 0 8px;font-size:26px;font-weight:900;line-height:1.2" data-zh="問題回報、授權勘誤與創作者聯繫" data-en="Report an Issue, License Correction or Creator Request">${isEn ? 'Report an Issue, License Correction or Creator Request' : '問題回報、授權勘誤與創作者聯繫'}</h1>
      <p style="margin:0;color:#b8b8b8;font-size:14px;line-height:1.6" data-zh="發現失效下載連結、授權標註錯誤、想推薦新的免費 CC0 來源，或是你是原作者希望修改／移除索引內容？歡迎免登入直接透過下方管道聯繫我們。" data-en="Found a broken download link, inaccurate license note, or a great CC0 source to suggest — or are you a creator requesting an update or removal? Let us know below (no account needed).">${isEn ? 'Found a broken download link, inaccurate license note, or a great CC0 source to suggest — or are you a creator requesting an update or removal? Let us know below (no account needed).' : '發現失效下載連結、授權標註錯誤、想推薦新的免費 CC0 來源，或是你是原作者希望修改／移除索引內容？歡迎免登入直接透過下方管道聯繫我們。'}</p>

      <div id="googleFormCard" class="gratitude-box hidden" style="margin-top:18px">
        <h2 data-zh="前往 Google 表單填寫回報" data-en="Submit via Google Form">${isEn ? 'Submit via Google Form' : '前往 Google 表單填寫回報'}</h2>
        <p data-zh="點擊下方按鈕即可免登入填寫回報表單，我們會第一時間收到通知並處理。" data-en="Click below to open our Google Form (no account required). We receive notifications right away.">${isEn ? 'Click below to open our Google Form (no account required). We receive notifications right away.' : '點擊下方按鈕即可免登入填寫回報表單，我們會第一時間收到通知並處理。'}</p>
        <div id="googleFormAssetRef" class="source-credit-note hidden" style="margin:10px 0">
          <span class="mono" id="googleFormAssetRefText"></span>
        </div>
        <div style="margin-top:12px">
          <a id="googleFormBtn" class="pill-cta" href="#" target="_blank" rel="noopener noreferrer" data-zh="開啟 Google 回報表單 ↗" data-en="Open Google Report Form ↗">${isEn ? 'Open Google Report Form ↗' : '開啟 Google 回報表單 ↗'}</a>
        </div>
      </div>

      <form id="reportForm" class="report-form" novalidate>
        <input id="repBotcheck" name="botcheck" type="text" class="sr-honeypot" tabindex="-1" autocomplete="off" aria-hidden="true" />

        <div class="form-field">
          <label class="form-label" for="repCategory" data-zh="回報類型" data-en="Category">${isEn ? 'Category' : '回報類型'}</label>
          <select id="repCategory" class="form-select" required>
            <option value="broken_link" data-zh="連結失效 / 縮圖異常" data-en="Broken Link / Thumbnail">${isEn ? 'Broken Link / Thumbnail' : '連結失效 / 縮圖異常'}</option>
            <option value="license_issue" data-zh="授權標註勘誤" data-en="License Correction">${isEn ? 'License Correction' : '授權標註勘誤'}</option>
            <option value="creator_removal" data-zh="創作者請求修改 / 下架" data-en="Creator Update / Removal Request">${isEn ? 'Creator Update / Removal Request' : '創作者請求修改 / 下架'}</option>
            <option value="suggest_source" data-zh="推薦新的免費 CC0 來源" data-en="Suggest a Free CC0 Source">${isEn ? 'Suggest a Free CC0 Source' : '推薦新的免費 CC0 來源'}</option>
            <option value="bug_or_feedback" data-zh="網站功能錯誤 / 建議" data-en="Bug / General Feedback">${isEn ? 'Bug / General Feedback' : '網站功能錯誤 / 建議'}</option>
          </select>
        </div>

        <div class="form-grid">
          <div class="form-field">
            <label class="form-label" for="repAsset" data-zh="資產 ID 或名稱（選填）" data-en="Asset ID or Name (optional)">${isEn ? 'Asset ID or Name (optional)' : '資產 ID 或名稱（選填）'}</label>
            <input id="repAsset" class="form-input" type="text" maxlength="120" placeholder="e.g. ph-plywood" />
          </div>
          <div class="form-field">
            <label class="form-label" for="repUrl" data-zh="相關資產或官網網址（選填）" data-en="Asset or Official URL (optional)">${isEn ? 'Asset or Official URL (optional)' : '相關資產或官網網址（選填）'}</label>
            <input id="repUrl" class="form-input" type="url" maxlength="500" placeholder="https://..." />
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="repMessage" data-zh="詳細說明 *" data-en="Details *">${isEn ? 'Details *' : '詳細說明 *'}</label>
          <textarea id="repMessage" class="form-textarea" required minlength="5" maxlength="2000" rows="5" placeholder="Describe the broken link, license fix, source suggestion, or removal request..."></textarea>
          <div class="form-hint-row">
            <span id="repModeHint" data-zh="所有回報皆由站長親自確認處理。" data-en="All reports are reviewed directly by the site maintainer.">${isEn ? 'All reports are reviewed directly by the site maintainer.' : '所有回報皆由站長親自確認處理。'}</span>
            <span id="repCharCount" class="mono">0 / 2000</span>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="repEmail" data-zh="聯繫 Email（選填，如需回覆）" data-en="Contact Email (optional, if you want a reply)">${isEn ? 'Contact Email (optional, if you want a reply)' : '聯繫 Email（選填，如需回覆）'}</label>
          <input id="repEmail" class="form-input" type="email" maxlength="254" placeholder="you@example.com" />
        </div>

        <div id="repStatus" class="form-alert hidden" role="status"></div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:4px">
          <button id="repSubmitBtn" type="submit" class="pill-cta" data-zh="送出回報 →" data-en="Submit Report →">${isEn ? 'Submit Report →' : '送出回報 →'}</button>
        </div>
      </form>
    </section>
  </main>`;
}

function build404Html(site, cleanBase) {
  const siteName = esc(site.siteName || 'CC0Haven');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 — Page Not Found | ${siteName}</title>
  <meta name="robots" content="noindex" />
  <style>
    body{margin:0;min-height:100vh;display:grid;place-items:center;background:#141414;color:#f0f0f0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans TC",sans-serif;padding:24px;box-sizing:border-box}
    .card{max-width:480px;width:100%;background:#1b1b1b;border:1px solid #2a2a2a;border-radius:8px;padding:28px;text-align:center}
    .badge{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:6px;background:#53b838;color:#fff;font-weight:900;font-size:16px;margin-bottom:14px}
    h1{margin:0 0 8px;font-size:24px;font-weight:900}
    p{margin:0 0 18px;color:#a8a8a8;font-size:14px;line-height:1.55}
    .btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
    a{display:inline-flex;align-items:center;justify-content:center;padding:9px 18px;border-radius:999px;text-decoration:none;font-size:12px;font-weight:700}
    .primary{background:#2ab6f6;color:#06161f}
    .ghost{border:1px solid #383838;color:#d6d6d6}
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">C0</div>
    <h1>404 · Page Not Found</h1>
    <p>Sorry, this page doesn’t exist or may have moved.<br/>找不到這個頁面，網址可能已移動或輸入有誤。</p>
    <div class="btns">
      <a class="primary" href="${esc(cleanBase)}/">Back to Library</a>
      <a class="ghost" href="${esc(cleanBase)}/zh/">繁體中文首頁</a>
      <a class="ghost" href="${esc(cleanBase)}/report/">Report Link</a>
    </div>
  </div>
</body>
</html>
`;
}

function buildCloudflareHeaders() {
  return `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin

/images/*
  Cache-Control: public, max-age=86400

/*.css
  Cache-Control: public, max-age=3600

/*.js
  Cache-Control: public, max-age=3600

/favicon.svg
  Cache-Control: public, max-age=604800
`;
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
  const reportJs = await fs.readFile(path.join(ROOT, 'src/report.js'), 'utf8');

  await fs.rm(DIST, { recursive: true, force: true });
  await fs.mkdir(DIST, { recursive: true });

  await writeFileEnsured(path.join(DIST, 'styles.css'), styles);
  await writeFileEnsured(path.join(DIST, 'app.js'), appJs);
  await writeFileEnsured(path.join(DIST, 'report.js'), reportJs);
  await writeFileEnsured(path.join(DIST, 'data/catalog.json'), JSON.stringify(catalog));
  await writeFileEnsured(path.join(DIST, 'data/affiliates.json'), JSON.stringify(affiliates));
  await writeFileEnsured(path.join(DIST, 'data/site.json'), JSON.stringify(site));
  await writeFileEnsured(path.join(DIST, 'favicon.svg'), buildFaviconSvg());
  await writeFileEnsured(path.join(DIST, '_headers'), buildCloudflareHeaders());
  await writeFileEnsured(path.join(DIST, '.nojekyll'), '');
  await copyDir(path.join(ROOT, 'src/images'), path.join(DIST, 'images'));

  const cleanBase = String(process.env.SITE_BASE_URL || site.baseUrl || 'https://example.com').replace(/\/+$/, '');
  const defaultLang = site.defaultLang === 'en' ? 'en' : 'zh';
  const isDefaultEn = defaultLang === 'en';
  const defaultTagline = isDefaultEn ? site.taglineEn : site.taglineZh;
  const today = new Date().toISOString().slice(0, 10);
  const allItems = catalog.items || [];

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

  const showAiTools = Boolean(site?.features?.showAiTools);
  const showPartners = Boolean(site?.features?.showPartnerRecommendations);
  const sourceCount = (catalog.sources || []).length || 16;

  await writeFileEnsured(path.join(DIST, 'index.html'), layoutHtml({
    title: `${site.siteName} — ${defaultTagline}`,
    description: defaultTagline,
    lang: defaultLang,
    basePrefix: './',
    canonicalPath: '/',
    site,
    isCatalog: true,
    catalog,
    mainContent: catalogMainHtml('./', defaultLang, catalog, showAiTools),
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
    catalog,
    mainContent: catalogMainHtml('../', 'zh', catalog, showAiTools)
  }));

  await writeFileEnsured(path.join(DIST, 'en/index.html'), layoutHtml({
    title: `${site.siteName} — ${site.taglineEn}`,
    description: site.taglineEn,
    lang: 'en',
    basePrefix: '../',
    canonicalPath: '/en/',
    canonicalOverride: isDefaultEn ? `${cleanBase}/` : undefined,
    site,
    isCatalog: true,
    catalog,
    mainContent: catalogMainHtml('../', 'en', catalog, showAiTools)
  }));

  // Dedicated About, Aggregator Disclaimer & CC0 Creator Credits Page
  const aboutTitle = isDefaultEn
    ? `About, Disclaimer & CC0 Creator Credits | ${site.siteName}`
    : `關於本站、索引聲明與 CC0 創作者致謝 | ${site.siteName}`;
  const aboutDesc = isDefaultEn
    ? `CC0Haven is an independent search index — zero re-hosting or mirroring. Every download links directly to the original creator. View all ${sourceCount} credited CC0 sources.`
    : `CC0Haven 為獨立免費 3D 資產彙整索引站，不搬運、不託管任何檔案，所有下載皆直連原作者官網。完整收錄 ${sourceCount} 個 CC0 來源致謝清單。`;
  await writeFileEnsured(path.join(DIST, 'about/index.html'), layoutHtml({
    title: aboutTitle,
    description: aboutDesc,
    lang: defaultLang,
    basePrefix: '../',
    canonicalPath: '/about/',
    site,
    isCatalog: false,
    mainContent: aboutMainHtml(catalog, '../', defaultLang, affiliates, showPartners),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: aboutTitle,
        description: aboutDesc,
        url: `${cleanBase}/about/`
      },
      breadcrumbJsonLd(cleanBase, [
        { name: site.siteName, path: '/' },
        { name: isDefaultEn ? 'About & Credits' : '關於本站與致謝', path: '/about/' }
      ])
    ]
  }));

  // Dedicated Zero-Login Issue Report & Creator Contact Page
  const repTitle = isDefaultEn
    ? `Report Issue, License Correction or Creator Request | ${site.siteName}`
    : `問題回報、授權勘誤與創作者聯繫 | ${site.siteName}`;
  const repDesc = isDefaultEn
    ? 'Report a broken download link, license correction, suggest a new CC0 source, or submit a creator update/removal request — no login required.'
    : '免登入回報失效下載連結、授權勘誤、推薦免費 CC0 來源，或提交創作者更新與下架請求。';
  await writeFileEnsured(path.join(DIST, 'report/index.html'), layoutHtml({
    title: repTitle,
    description: repDesc,
    lang: defaultLang,
    basePrefix: '../',
    canonicalPath: '/report/',
    site,
    isCatalog: false,
    mainContent: reportMainHtml(site, '../', defaultLang),
    extraScript: '<script src="../report.js" defer></script>',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
        name: repTitle,
        description: repDesc,
        url: `${cleanBase}/report/`
      },
      breadcrumbJsonLd(cleanBase, [
        { name: site.siteName, path: '/' },
        { name: isDefaultEn ? 'Report / Feedback' : '問題回報與建議', path: '/report/' }
      ])
    ]
  }));

  // AI 3D Tools Matrix (only generated when site.features.showAiTools is true)
  if (showAiTools) {
    const aiTitle = isDefaultEn ? `2026 AI 3D Generator Matrix | ${site.siteName}` : `2026 AI 3D 模型生成工具比較表 | ${site.siteName}`;
    const aiDesc = isDefaultEn
      ? 'Compare Tripo 3D, Meshy AI, 3D AI Studio, Ludo.ai, Rodin, and Sloyd by free credits, quad topology, and Blender/game exports.'
      : '實測比較 Tripo 3D、Meshy AI、3D AI Studio、Ludo.ai、Rodin、Sloyd 的免費額度、四邊面拓撲與遊戲／Blender 匯出支援。';
    await writeFileEnsured(path.join(DIST, 'ai-tools/index.html'), layoutHtml({
      title: aiTitle,
      description: aiDesc,
      lang: defaultLang,
      basePrefix: '../',
      canonicalPath: '/ai-tools/',
      site,
      isCatalog: false,
      mainContent: aiToolsMainHtml(affiliates, defaultLang),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: aiTitle,
          itemListElement: (affiliates.tools || []).map((t, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: t.name,
            url: t.affiliateUrl
          }))
        },
        breadcrumbJsonLd(cleanBase, [
          { name: site.siteName, path: '/' },
          { name: isDefaultEn ? 'AI 3D Generator Matrix' : 'AI 3D 工具比較', path: '/ai-tools/' }
        ])
      ]
    }));
  }

  // High-Intent SEO Guide 1: Free 8K CC0 PBR Textures & 3D Scans Guide
  const pbrTitle = isDefaultEn
    ? `Free 8K CC0 PBR Textures & 3D Scans Guide (Zero Login) | ${site.siteName}`
    : `免費 8K CC0 PBR 材質與寫實掃描指南（免登入直載）| ${site.siteName}`;
  const pbrDesc = isDefaultEn
    ? 'Practical guide to zero-login 8K CC0 PBR textures, 3D plants, and scans from Poly Haven, ambientCG, Three D Scans, and Texture Ninja — plus map & resolution tips.'
    : '免登入下載 8K CC0 PBR 材質與寫實掃描模型：完整比較 Poly Haven、ambientCG、Three D Scans 與 Texture Ninja，附貼圖通道與解析度挑選重點。';
  await writeFileEnsured(path.join(DIST, 'guides/free-8k-pbr-textures/index.html'), layoutHtml({
    title: pbrTitle,
    description: pbrDesc,
    lang: defaultLang,
    basePrefix: '../../',
    canonicalPath: '/guides/free-8k-pbr-textures/',
    site,
    isCatalog: false,
    ogImage: `${cleanBase}/images/col_nature.jpg`,
    mainContent: pbrGuideMainHtml(catalog, '../../', defaultLang, affiliates, showPartners),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: pbrTitle,
        description: pbrDesc,
        dateModified: today,
        url: `${cleanBase}/guides/free-8k-pbr-textures/`,
        image: `${cleanBase}/images/col_nature.jpg`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: PBR_GUIDE_FAQS.map((f) => ({
          '@type': 'Question',
          name: isDefaultEn ? f.qEn : f.qZh,
          acceptedAnswer: { '@type': 'Answer', text: isDefaultEn ? f.aEn : f.aZh }
        }))
      },
      breadcrumbJsonLd(cleanBase, [
        { name: site.siteName, path: '/' },
        { name: isDefaultEn ? 'Free 8K PBR Textures Guide' : '8K PBR 材質指南', path: '/guides/free-8k-pbr-textures/' }
      ])
    ]
  }));

  // High-Intent SEO Guide 2: Game Jam CC0 Starter Pack
  const jamTitle = isDefaultEn
    ? `Game Jam CC0 3D Starter Pack & License Checklist | ${site.siteName}`
    : `Game Jam 免費 CC0 3D 素材包與商用授權檢查表 | ${site.siteName}`;
  const jamDesc = isDefaultEn
    ? 'Curated zero-login CC0 3D game kits, rigged characters, low-poly props, and commercial license checklist for Godot, Unity, and Unreal.'
    : '獨立遊戲與 48 小時 Game Jam 專用：彙整免登入 CC0 模組化套件、綁骨角色與 Steam 商用授權除雷檢查表。';
  await writeFileEnsured(path.join(DIST, 'guides/game-jam-cc0-starter-pack/index.html'), layoutHtml({
    title: jamTitle,
    description: jamDesc,
    lang: defaultLang,
    basePrefix: '../../',
    canonicalPath: '/guides/game-jam-cc0-starter-pack/',
    site,
    isCatalog: false,
    ogImage: `${cleanBase}/images/col_gamekits.jpg`,
    mainContent: gameJamGuideMainHtml(catalog, '../../', defaultLang, affiliates, showPartners),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: jamTitle,
        description: jamDesc,
        dateModified: today,
        url: `${cleanBase}/guides/game-jam-cc0-starter-pack/`,
        image: `${cleanBase}/images/col_gamekits.jpg`
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: GAME_JAM_FAQS.map((f) => ({
          '@type': 'Question',
          name: isDefaultEn ? f.qEn : f.qZh,
          acceptedAnswer: { '@type': 'Answer', text: isDefaultEn ? f.aEn : f.aZh }
        }))
      },
      breadcrumbJsonLd(cleanBase, [
        { name: site.siteName, path: '/' },
        { name: isDefaultEn ? 'Game Jam CC0 Starter Pack' : 'Game Jam 免費素材包', path: '/guides/game-jam-cc0-starter-pack/' }
      ])
    ]
  }));

  const sitemapEntries = [
    { path: '/', lastmod: today },
    { path: '/zh/', lastmod: today },
    ...(isDefaultEn ? [] : [{ path: '/en/', lastmod: today }]),
    { path: '/about/', lastmod: today },
    { path: '/report/', lastmod: today },
    ...(showAiTools ? [{ path: '/ai-tools/', lastmod: today }] : []),
    { path: '/guides/free-8k-pbr-textures/', lastmod: today },
    { path: '/guides/game-jam-cc0-starter-pack/', lastmod: today }
  ];

  // Static SEO Category Landing Pages
  for (const cat of SEO_CATEGORIES) {
    const matched = allItems.filter(cat.matchFn);
    if (matched.length === 0) continue;
    const relPath = `/category/${cat.slug}/`;
    sitemapEntries.push({ path: relPath, lastmod: today });
    const catTitle = isDefaultEn ? cat.titleEn : cat.titleZh;
    const catDesc = isDefaultEn ? cat.descEn : cat.descZh;
    await writeFileEnsured(path.join(DIST, `category/${cat.slug}/index.html`), layoutHtml({
      title: `${catTitle} | ${site.siteName}`,
      description: catDesc,
      lang: defaultLang,
      basePrefix: '../../',
      canonicalPath: relPath,
      site,
      isCatalog: false,
      mainContent: categoryLandingMainHtml(cat, matched, '../../', defaultLang, showAiTools, affiliates, showPartners),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: catTitle,
          description: catDesc,
          url: `${cleanBase}${relPath}`,
          numberOfItems: matched.length
        },
        breadcrumbJsonLd(cleanBase, [
          { name: site.siteName, path: '/' },
          { name: catTitle, path: relPath }
        ])
      ],
      ogImage: `${cleanBase}/${cat.cover}`
    }));
  }

  // Individual SEO Asset Detail Pages with Related Assets + OpenGraph thumbnails
  const maxDetail = site?.seo?.maxDetailPages || 1000;
  const detailItems = allItems.slice(0, maxDetail);

  for (const item of detailItems) {
    const relPath = `/asset/${item.id}/`;
    const itemMod = /^\d{4}-\d{2}-\d{2}$/.test(String(item.publishedAt || '')) ? item.publishedAt : today;
    sitemapEntries.push({ path: relPath, lastmod: itemMod });
    const related = findRelatedItems(item, allItems, 6);
    const fallbackOg = `${cleanBase}/images/hero_banner.jpg`;
    const ogImg = item.thumbnailUrl && /^https?:\/\//i.test(item.thumbnailUrl) ? item.thumbnailUrl : fallbackOg;
    const { sec: taxSec } = lookupTaxLabels(item);
    const modelJsonLd = {
      '@context': 'https://schema.org',
      '@type': '3DModel',
      name: `${item.nameEn} | ${item.nameZh}`,
      description: item.descEn,
      image: ogImg,
      creator: { '@type': 'Organization', name: item.source },
      license: item.strictCC0 ? 'https://creativecommons.org/publicdomain/zero/1.0/' : item.url,
      encodingFormat: (item.formats || []).join(', '),
      mainEntityOfPage: `${cleanBase}${relPath}`,
      isBasedOn: item.url,
      url: item.url
    };
    const crumbTrail = [{ name: site.siteName, path: '/' }];
    if (taxSec) {
      crumbTrail.push({ name: isDefaultEn ? taxSec.en : taxSec.zh, path: `/?type=${encodeURIComponent(taxSec.key)}` });
    }
    crumbTrail.push({ name: isDefaultEn ? item.nameEn : item.nameZh, path: relPath });

    await writeFileEnsured(path.join(DIST, `asset/${item.id}/index.html`), layoutHtml({
      title: isDefaultEn ? `${item.nameEn} — Free CC0 3D Asset | ${site.siteName}` : `${item.nameZh} — 免費 CC0 3D 資產 | ${site.siteName}`,
      description: isDefaultEn ? `${item.descEn} ${item.descZh}` : `${item.descZh} ${item.descEn}`,
      lang: defaultLang,
      basePrefix: '../../',
      canonicalPath: relPath,
      site,
      isCatalog: false,
      mainContent: assetDetailMainHtml(item, related, affiliates, '../../', defaultLang, showAiTools, showPartners),
      jsonLd: [modelJsonLd, breadcrumbJsonLd(cleanBase, crumbTrail)],
      ogImage: ogImg
    }));
  }

  await writeFileEnsured(path.join(DIST, 'feed.xml'), buildRssXml(site, cleanBase, allItems));

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((u) => `  <url><loc>${escXml(cleanBase + u.path)}</loc><lastmod>${escXml(u.lastmod)}</lastmod></url>`).join('\n')}
</urlset>
`;
  await writeFileEnsured(path.join(DIST, 'sitemap.xml'), sitemapXml);
  await writeFileEnsured(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${cleanBase}/sitemap.xml\n`);
  await writeFileEnsured(path.join(DIST, '404.html'), build404Html(site, cleanBase));

  console.log(`[build] Generated CC0Haven static site in dist/ (${sitemapEntries.length} sitemap URLs + feed.xml + favicon.svg + _headers + 404.html)`);
}

main().catch((err) => {
  console.error('[build] Fatal error:', err);
  process.exit(1);
});
