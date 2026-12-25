// Shared Megascans-inspired 3-level taxonomy for CC0Haven
// Level 1: section (model | plant | kit | character | texture)
// Level 2: catKey  (Megascans category inside that section)
// Level 3: subCatKey (Fine-grained subcategory pills inside that category)

export const TAXONOMY_SECTIONS = [
  {
    key: 'model',
    en: '3D Assets',
    zh: '3D 模型',
    categories: [
      {
        key: 'furniture',
        en: 'Furniture & Interior',
        zh: '家具與室內',
        subs: [
          { key: 'seating', en: 'Seating & Chairs', zh: '椅子與沙發' },
          { key: 'tables', en: 'Tables & Desks', zh: '桌子與茶几' },
          { key: 'storage_furniture', en: 'Cabinets & Shelves', zh: '櫥櫃與層架' },
          { key: 'beds_interior', en: 'Beds & Interior', zh: '床組與室內' }
        ]
      },
      {
        key: 'historical',
        en: 'Historical & Sculptures',
        zh: '古典雕像與文物',
        subs: [
          { key: 'statues_busts', en: 'Statues & Busts', zh: '雕像與胸像' },
          { key: 'museum_scans', en: 'Museum Scans', zh: '博物館掃描' },
          { key: 'fossils_shells', en: 'Fossils & Natural', zh: '化石與貝殼' }
        ]
      },
      {
        key: 'industrial',
        en: 'Industrial & Tools',
        zh: '工業與工具',
        subs: [
          { key: 'hand_power_tools', en: 'Hand & Power Tools', zh: '手工具與電動工具' },
          { key: 'workshop', en: 'Workshop Equipment', zh: '工坊設備' },
          { key: 'garden_tools', en: 'Garden & Cleaning', zh: '園藝與清潔工具' },
          { key: 'infrastructure', en: 'Pipes, Electrical & Safety', zh: '管線、電力與設施' }
        ]
      },
      {
        key: 'food',
        en: 'Food & Kitchen',
        zh: '食物與廚房',
        subs: [
          { key: 'bakery_prepared', en: 'Bread, Pastry & Prepared', zh: '麵包、點心與料理' },
          { key: 'produce', en: 'Fruits & Produce', zh: '蔬果食材' },
          { key: 'cookware_tableware', en: 'Cookware & Tableware', zh: '鍋具與餐具' },
          { key: 'drinks', en: 'Drinks & Containers', zh: '飲品與瓶罐' }
        ]
      },
      {
        key: 'containers',
        en: 'Containers & Storage',
        zh: '容器與儲物',
        subs: [
          { key: 'boxes_crates', en: 'Boxes & Crates', zh: '木箱與紙箱' },
          { key: 'cans_bottles', en: 'Cans, Tins & Bottles', zh: '罐頭與瓶子' },
          { key: 'barrels_tanks', en: 'Barrels, Drums & Tanks', zh: '油桶與儲槽' },
          { key: 'bags_baskets', en: 'Bags & Baskets', zh: '提袋與籃桶' }
        ]
      },
      {
        key: 'decor',
        en: 'Decor & Art',
        zh: '裝飾與擺設',
        subs: [
          { key: 'vases_vessels', en: 'Vases & Pottery', zh: '花瓶與陶器' },
          { key: 'wall_art', en: 'Wall Decor & Frames', zh: '壁飾與畫框' },
          { key: 'ornaments', en: 'Ornaments & Seasonal', zh: '擺飾與節慶' },
          { key: 'figurines', en: 'Figurines & Models', zh: '公仔與雕件' }
        ]
      },
      {
        key: 'electronics',
        en: 'Electronics & Tech',
        zh: '電子與科技',
        subs: [
          { key: 'devices', en: 'Devices & Instruments', zh: '儀器與設備' },
          { key: 'audio_video', en: 'Audio & Video', zh: '影音音響' },
          { key: 'appliances', en: 'Home Appliances', zh: '家用電器' },
          { key: 'clocks', en: 'Clocks & Watches', zh: '時鐘與手錶' }
        ]
      },
      {
        key: 'nature_rock',
        en: 'Nature & Rock',
        zh: '岩石與自然地貌',
        subs: [
          { key: 'boulders_rocks', en: 'Rocks & Boulders', zh: '岩石與巨石' },
          { key: 'stone_sets', en: 'Stones & Cliffs', zh: '石塊與崖壁' },
          { key: 'organic_natural', en: 'Skulls & Natural Objects', zh: '骨骼與自然物' }
        ]
      },
      {
        key: 'lighting',
        en: 'Lighting',
        zh: '燈具與照明',
        subs: [
          { key: 'lamps_ceiling', en: 'Lamps & Ceiling', zh: '吊燈與立燈' },
          { key: 'portable_lanterns', en: 'Lanterns & Flashlights', zh: '提燈與手電筒' },
          { key: 'street_outdoor', en: 'Street & Outdoor', zh: '街燈與戶外照明' },
          { key: 'candles_bulbs', en: 'Candles & Bulbs', zh: '蠟燭與燈泡' }
        ]
      },
      {
        key: 'props_leisure',
        en: 'Apparel, Office & Leisure',
        zh: '日常、辦公與休閒',
        subs: [
          { key: 'apparel_personal', en: 'Apparel & Accessories', zh: '服飾與配件' },
          { key: 'office_books', en: 'Office & Books', zh: '辦公與書籍' },
          { key: 'games_sports', en: 'Games, Sports & Music', zh: '遊戲、運動與樂器' },
          { key: 'medical_utility', en: 'Medical & Everyday Props', zh: '醫療與日常道具' }
        ]
      },
      {
        key: 'architecture',
        en: 'Building & Architecture',
        zh: '建築與結構',
        subs: [
          { key: 'doors_windows', en: 'Doors, Gates & Windows', zh: '門窗與閘門' },
          { key: 'facades_modules', en: 'Facades & Modular', zh: '立面與模組結構' },
          { key: 'outdoor_structures', en: 'Outdoor Structures', zh: '戶外設施與圍欄' }
        ]
      },
      {
        key: 'weapons',
        en: 'Weapons & Sci-Fi',
        zh: '武器與科幻',
        subs: [
          { key: 'melee', en: 'Swords, Daggers & Blunt', zh: '冷兵器與盾牌' },
          { key: 'firearms', en: 'Firearms & Artillery', zh: '槍械與火砲' },
          { key: 'basemesh_misc', en: 'Base Meshes & Library', zh: '底模與綜合庫' }
        ]
      },
      {
        key: 'vehicles',
        en: 'Vehicles & Transport',
        zh: '載具與交通',
        subs: [
          { key: 'watercraft', en: 'Ships & Watercraft', zh: '船隻與海事' },
          { key: 'road_parts', en: 'Cars, Tyres & Parts', zh: '車輛與零件' }
        ]
      }
    ]
  },
  {
    key: 'plant',
    en: '3D Plants',
    zh: '3D 植物',
    categories: [
      {
        key: 'plants_foliage',
        en: 'Plants & Flowers',
        zh: '草本與花卉',
        subs: [
          { key: 'shrubs_ferns', en: 'Shrubs, Ferns & Wild', zh: '灌木與蕨類' },
          { key: 'potted_flowers', en: 'Potted & Flowers', zh: '盆栽與花卉' },
          { key: 'succulents_tropical', en: 'Succulents & Tropical', zh: '多肉與熱帶植物' }
        ]
      },
      {
        key: 'wood_debris',
        en: 'Logs, Branches & Stumps',
        zh: '枯木、樹枝與樹樁',
        subs: [
          { key: 'logs_stumps', en: 'Logs & Stumps', zh: '原木與樹樁' },
          { key: 'branches_roots', en: 'Branches, Sticks & Roots', zh: '樹枝與樹根' }
        ]
      },
      {
        key: 'trees',
        en: 'Trees & Saplings',
        zh: '樹木與樹苗',
        subs: [
          { key: 'mature_trees', en: 'Trees & Coastal', zh: '成樹與樹林' },
          { key: 'saplings', en: 'Saplings & Small Trees', zh: '樹苗與小樹' }
        ]
      },
      {
        key: 'ground_cover',
        en: 'Grass & Moss',
        zh: '草叢與苔蘚',
        subs: [
          { key: 'grass_tufts', en: 'Grass Tufts & Clumps', zh: '草叢與野草' },
          { key: 'moss_cover', en: 'Moss & Ground Cover', zh: '苔蘚與地被' }
        ]
      }
    ]
  },
  {
    key: 'kit',
    en: 'Game Kits',
    zh: '遊戲套件',
    categories: [
      {
        key: 'kit_architecture',
        en: 'Dungeon, Castle & Medieval',
        zh: '地牢與中世紀',
        subs: []
      },
      {
        key: 'kit_scifi',
        en: 'Sci-Fi & Weapons',
        zh: '科幻與武器',
        subs: []
      },
      {
        key: 'kit_city',
        en: 'City & Urban',
        zh: '城市與街景',
        subs: []
      },
      {
        key: 'kit_props',
        en: 'Props, Food & Vehicles',
        zh: '道具、飲食與載具',
        subs: []
      },
      {
        key: 'kit_nature',
        en: 'Nature, Pirate & Survival',
        zh: '自然、海盜與生存',
        subs: []
      }
    ]
  },
  {
    key: 'character',
    en: 'Characters',
    zh: '角色與底模',
    categories: []
  },
  {
    key: 'texture',
    en: 'Surfaces',
    zh: 'PBR 材質',
    categories: [
      {
        key: 'brick',
        en: 'Brick & Block',
        zh: '磚牆與砌塊',
        subs: [
          { key: 'clay_brick', en: 'Clay Brick', zh: '紅磚與黏土磚' },
          { key: 'concrete_block', en: 'Concrete Block & Paver', zh: '水泥磚與連鎖磚' },
          { key: 'stone_block', en: 'Stone Block & Ashlar', zh: '石磚與砌石' }
        ]
      },
      {
        key: 'wood',
        en: 'Wood',
        zh: '木材與木地板',
        subs: [
          { key: 'boards_planks', en: 'Boards & Planks', zh: '木板與條板' },
          { key: 'veneer', en: 'Wood Veneer', zh: '木皮與貼面' },
          { key: 'wood_floor', en: 'Wood Floor & Parquet', zh: '木地板與拼花' },
          { key: 'treated_bamboo', en: 'Painted, Engineered & Bamboo', zh: '塗裝木與竹藤' }
        ]
      },
      {
        key: 'ground',
        en: 'Ground & Soil',
        zh: '泥土與地面',
        subs: [
          { key: 'soil_mud', en: 'Soil, Mud & Clay', zh: '泥土、泥濘與黏土' },
          { key: 'forest_floor', en: 'Forest Floor & Debris', zh: '森林落葉地表' },
          { key: 'rocky_ground', en: 'Rocky Ground & Trails', zh: '碎石步道與岩地' },
          { key: 'regolith', en: 'Regolith & Barren', zh: '荒地與月面地表' }
        ]
      },
      {
        key: 'stone',
        en: 'Stone & Paving',
        zh: '石材與鋪路',
        subs: [
          { key: 'cobblestone_paving', en: 'Cobblestone & Paving', zh: '鵝卵石與鋪路石' },
          { key: 'slabs_tiles', en: 'Slabs, Slate & Flagstone', zh: '石板與板岩' },
          { key: 'stone_walls', en: 'Walls & Rubble', zh: '石牆與亂石堆' }
        ]
      },
      {
        key: 'concrete',
        en: 'Concrete',
        zh: '混凝土',
        subs: [
          { key: 'cast_concrete', en: 'Cast Walls & Floors', zh: '澆築水泥牆地' },
          { key: 'exposed_rough', en: 'Exposed & Weathered', zh: '露骨料與風化水泥' }
        ]
      },
      {
        key: 'plaster',
        en: 'Plaster & Facade',
        zh: '灰泥與外牆',
        subs: [
          { key: 'bare_plaster', en: 'Bare Plaster & Stucco', zh: '原始灰泥與粉刷' },
          { key: 'painted_plaster', en: 'Painted & Over Brick', zh: '上漆與斑駁牆面' },
          { key: 'facade_wall', en: 'Facades & Wallpaper', zh: '建築立面與壁紙' }
        ]
      },
      {
        key: 'metal',
        en: 'Metal',
        zh: '金屬',
        subs: [
          { key: 'sheet_corrugated', en: 'Sheet & Corrugated', zh: '金屬板與浪板' },
          { key: 'plates_grating', en: 'Plates, Diamond & Walkway', zh: '鋼板、花紋板與格柵' },
          { key: 'cladding_rust', en: 'Cladding, Rust & General', zh: '金屬包板與鏽蝕' }
        ]
      },
      {
        key: 'fabric',
        en: 'Fabric & Leather',
        zh: '布料與皮革',
        subs: [
          { key: 'woven_knit', en: 'Woven, Knit & General', zh: '平織與針織布料' },
          { key: 'leather_denim', en: 'Leather & Denim', zh: '皮革與丹寧布' },
          { key: 'carpet_velvet', en: 'Carpet, Velvet & Sackcloth', zh: '地毯、絨布與麻布' }
        ]
      },
      {
        key: 'rock',
        en: 'Rock & Marble',
        zh: '岩石與大理石',
        subs: [
          { key: 'rock_cliffs', en: 'Rock Faces & Cliffs', zh: '岩面與峭壁' },
          { key: 'marble_onyx', en: 'Marble, Onyx & Travertine', zh: '大理石、玉石與洞石' }
        ]
      },
      {
        key: 'gravel_sand',
        en: 'Gravel & Sand',
        zh: '砂石與沙地',
        subs: [
          { key: 'gravel_pebbles', en: 'Gravel & Pebbles', zh: '碎石與卵石' },
          { key: 'sand', en: 'Beach & Desert Sand', zh: '海灘與沙漠細沙' }
        ]
      },
      {
        key: 'asphalt',
        en: 'Asphalt & Road',
        zh: '柏油與道路',
        subs: [
          { key: 'road_asphalt', en: 'Asphalt & Roads', zh: '柏油與馬路' },
          { key: 'tracks', en: 'Tracks & Markings', zh: '輪痕與路面紋理' }
        ]
      },
      {
        key: 'tile',
        en: 'Tile & Ceramic',
        zh: '磁磚與陶瓷',
        subs: [
          { key: 'floor_glazed', en: 'Glazed & Floor Tiles', zh: '釉面與地磚' },
          { key: 'terracotta_quarry', en: 'Terracotta & Quarry', zh: '陶土磚與紅磚地' },
          { key: 'roofing_mosaic', en: 'Roofing, Terrazzo & Porcelain', zh: '屋瓦、磨石子與瓷面' }
        ]
      },
      {
        key: 'bark',
        en: 'Bark',
        zh: '樹皮',
        subs: [
          { key: 'fissured_bark', en: 'Fissured & Rough Bark', zh: '龜裂與粗糙樹皮' },
          { key: 'smooth_bark', en: 'Smooth, Peeling & Mossy', zh: '光滑與剝落樹皮' }
        ]
      },
      {
        key: 'grass',
        en: 'Grass & Moss',
        zh: '草地與苔蘚',
        subs: [
          { key: 'grass_turf', en: 'Grass & Vegetation', zh: '草地與植披' },
          { key: 'moss_leaves', en: 'Moss & Scattered Leaves', zh: '苔蘚與散落葉' }
        ]
      },
      {
        key: 'snow',
        en: 'Snow',
        zh: '雪地',
        subs: []
      },
      {
        key: 'other_surface',
        en: 'Plastic, Signs & 2D',
        zh: '塑膠、標誌與 2D 貼圖',
        subs: [
          { key: 'plastic_rubber', en: 'Plastic, Rubber & Vinyl', zh: '塑膠、橡膠與地板革' },
          { key: 'signs_paper', en: 'Signs, Paper & Organic', zh: '標誌、紙張與有機物' },
          { key: 'photo_2d', en: '2D Photo Textures', zh: '2D 實拍照片貼圖' }
        ]
      }
    ]
  }
];

// Build lookup map for fast label retrieval
const LABEL_INDEX = new Map();
for (const sec of TAXONOMY_SECTIONS) {
  LABEL_INDEX.set(`sec:${sec.key}`, { en: sec.en, zh: sec.zh });
  for (const cat of sec.categories) {
    LABEL_INDEX.set(`cat:${sec.key}:${cat.key}`, { en: cat.en, zh: cat.zh });
    for (const sub of cat.subs || []) {
      LABEL_INDEX.set(`sub:${sec.key}:${cat.key}:${sub.key}`, { en: sub.en, zh: sub.zh });
    }
  }
}

function makeClassification(section, catKey = '', subCatKey = '') {
  const secLbl = LABEL_INDEX.get(`sec:${section}`) || { en: section, zh: section };
  const catLbl = catKey ? (LABEL_INDEX.get(`cat:${section}:${catKey}`) || { en: catKey, zh: catKey }) : { en: '', zh: '' };
  const subLbl = subCatKey ? (LABEL_INDEX.get(`sub:${section}:${catKey}:${subCatKey}`) || { en: subCatKey, zh: subCatKey }) : { en: '', zh: '' };
  return {
    section,
    sectionEn: secLbl.en,
    sectionZh: secLbl.zh,
    catKey,
    catEn: catLbl.en,
    catZh: catLbl.zh,
    subCatKey,
    subCatEn: subLbl.en,
    subCatZh: subLbl.zh
  };
}

function classifyTexture(item) {
  const raw = String(item.categoryEn || '').toLowerCase();
  const name = String(item.nameEn || '').toLowerCase();
  const hay = `${raw} ${name} ${(item.tagsEn || []).join(' ').toLowerCase()}`;

  // 2D Photo Textures (Texture Ninja) — route to their material category if possible?
  // No! Let's check: users browsing Brick/Wood/Metal might expect them OR keep them easy to spot in "Plastic, Signs & 2D -> 2D Photo Textures" AND still searchable by keyword.
  if (raw.startsWith('2d photo')) {
    return makeClassification('texture', 'other_surface', 'photo_2d');
  }

  // Bark (check before Wood!)
  if (raw.includes('bark') || name.startsWith('bark')) {
    if (raw.includes('fissured') || hay.includes('rough')) return makeClassification('texture', 'bark', 'fissured_bark');
    return makeClassification('texture', 'bark', 'smooth_bark');
  }

  // Brick & Block
  if (raw.startsWith('brick') || raw.includes('/ bricks') || raw.includes('brick & block') || (raw.includes('cgbookcase / walls') && hay.includes('brick'))) {
    if (raw.includes('stone block') || raw.includes('ashlar') || raw.includes('sandstone brick')) return makeClassification('texture', 'brick', 'stone_block');
    if (raw.includes('concrete block') || raw.includes('paver')) return makeClassification('texture', 'brick', 'concrete_block');
    return makeClassification('texture', 'brick', 'clay_brick');
  }

  // Plaster, Stucco, Facade, Wallpaper (check before Concrete!)
  if (raw.includes('plaster') || raw.includes('stucco') || raw.includes('/ facade') || raw.includes('wallpaper') || raw.includes('office ceiling') || (raw.includes('cgbookcase / walls') && !hay.includes('stone') && !hay.includes('concrete') && !hay.includes('wood') && !hay.includes('metal'))) {
    if (raw.includes('/ facade') || raw.includes('wallpaper') || raw.includes('office ceiling')) return makeClassification('texture', 'plaster', 'facade_wall');
    if (raw.includes('painted') || raw.includes('over brick')) return makeClassification('texture', 'plaster', 'painted_plaster');
    return makeClassification('texture', 'plaster', 'bare_plaster');
  }

  // Concrete
  if (raw.startsWith('concrete') || raw.includes('/ concrete') || ((raw.includes('cgbookcase / walls') || raw.includes('cgbookcase / floor')) && hay.includes('concrete'))) {
    if (raw.includes('exposed') || hay.includes('weathered') || hay.includes('damaged') || hay.includes('cracked')) {
      return makeClassification('texture', 'concrete', 'exposed_rough');
    }
    return makeClassification('texture', 'concrete', 'cast_concrete');
  }

  // Asphalt & Road
  if (raw.startsWith('asphalt') || raw.includes('/ asphalt') || raw.includes('/ road')) {
    if (raw.includes('track') || name.includes('marking') || name.includes('arrow')) return makeClassification('texture', 'asphalt', 'tracks');
    return makeClassification('texture', 'asphalt', 'road_asphalt');
  }

  // Snow
  if (raw.includes('/ snow') || raw.includes('snow')) {
    return makeClassification('texture', 'snow', '');
  }

  // Grass, Moss, Leaves & Plants
  if (raw.includes('/ grass') || raw.includes('grass & vegetation') || raw.includes('/ moss') || raw.includes('scattered leaves') || raw.includes('/ leaves') || raw.includes('/ plants')) {
    if (raw.includes('moss') || raw.includes('leaves')) return makeClassification('texture', 'grass', 'moss_leaves');
    return makeClassification('texture', 'grass', 'grass_turf');
  }

  // Gravel & Sand
  if (raw.includes('gravel') || raw.includes('pebble') || raw.includes('/ sand') || raw.includes('ground & terrain/sand')) {
    if (raw.includes('sand')) return makeClassification('texture', 'gravel_sand', 'sand');
    return makeClassification('texture', 'gravel_sand', 'gravel_pebbles');
  }

  // Ground & Terrain (Soil, Mud, Forest Floor, Rocky Ground, Regolith, Clay)
  if (raw.startsWith('ground') || raw.includes('/ ground') || raw.includes('/ clay')) {
    if (raw.includes('forest floor') || raw.includes('leaf litter') || hay.includes('forest')) return makeClassification('texture', 'ground', 'forest_floor');
    if (raw.includes('rocky ground')) return makeClassification('texture', 'ground', 'rocky_ground');
    if (raw.includes('regolith') || raw.includes('lunar')) return makeClassification('texture', 'ground', 'regolith');
    return makeClassification('texture', 'ground', 'soil_mud');
  }

  // Rock, Cliffs, Marble, Onyx, Travertine (check before Stone!)
  if (raw.includes('rock & cliffs') || raw.includes('/ rock') || raw.includes('/ marble') || raw.includes('/ onyx') || raw.includes('/ travertine')) {
    if (raw.includes('marble') || raw.includes('onyx') || raw.includes('travertine') || raw.includes('metamorphic')) {
      return makeClassification('texture', 'rock', 'marble_onyx');
    }
    return makeClassification('texture', 'rock', 'rock_cliffs');
  }

  // Stone & Paving (including cgbookcase Natural Stone & Paving)
  if (raw.startsWith('stone') || raw.includes('paving') || raw.includes('cobblestone') || raw.includes('natural stone') || (raw.includes('cgbookcase / walls') && hay.includes('stone'))) {
    if (raw.includes('cobblestone') || raw.includes('paving')) return makeClassification('texture', 'stone', 'cobblestone_paving');
    if (raw.includes('walls') || raw.includes('rubble') || raw.includes('fortress')) return makeClassification('texture', 'stone', 'stone_walls');
    return makeClassification('texture', 'stone', 'slabs_tiles');
  }

  // Wood (Boards, Planks, Floor, Parquet, Veneer, Bamboo, Wicker)
  if (raw.startsWith('wood') || raw.includes('/ wood') || raw.includes('/ parquet') || raw.includes('/ planks') || raw.includes('/ bamboo') || raw.includes('/ wicker') || (raw.includes('cgbookcase / floor') && (hay.includes('wood') || hay.includes('parquet')))) {
    if (raw.includes('veneer')) return makeClassification('texture', 'wood', 'veneer');
    if (raw.includes('wood floor') || raw.includes('parquet') || raw.includes('/ floor')) return makeClassification('texture', 'wood', 'wood_floor');
    if (raw.includes('painted') || raw.includes('engineered') || raw.includes('bamboo') || raw.includes('wicker')) {
      return makeClassification('texture', 'wood', 'treated_bamboo');
    }
    return makeClassification('texture', 'wood', 'boards_planks');
  }

  // Metal
  if (raw.startsWith('metal') || raw.includes('/ metal') || raw.includes('corrugated steel') || raw.includes('diamond plate') || raw.includes('/ rust') || raw.includes('/ foil')) {
    if (raw.includes('sheet') || raw.includes('corrugated')) return makeClassification('texture', 'metal', 'sheet_corrugated');
    if (raw.includes('plate') || raw.includes('grating') || raw.includes('walkway')) return makeClassification('texture', 'metal', 'plates_grating');
    return makeClassification('texture', 'metal', 'cladding_rust');
  }

  // Fabric, Textiles, Leather, Carpet
  if (raw.startsWith('textiles') || raw.includes('/ fabric') || raw.includes('/ leather') || raw.includes('/ carpet')) {
    if (raw.includes('/leather') || raw.includes('/ leather') || raw.includes('/denim')) return makeClassification('texture', 'fabric', 'leather_denim');
    if (raw.includes('carpet') || raw.includes('velvet') || raw.includes('pile') || raw.includes('sackcloth')) return makeClassification('texture', 'fabric', 'carpet_velvet');
    return makeClassification('texture', 'fabric', 'woven_knit');
  }

  // Tile, Ceramic, Roofing, Porcelain (plus remaining cgbookcase Floor)
  if (raw.startsWith('ceramic') || raw.includes('/ tiles') || raw.includes('roofing tiles') || raw.includes('/ porcelain') || raw.includes('cgbookcase / floor')) {
    if (raw.includes('terracotta') || raw.includes('quarry')) return makeClassification('texture', 'tile', 'terracotta_quarry');
    if (raw.includes('roofing') || raw.includes('terrazzo') || raw.includes('mosaic') || raw.includes('porcelain')) {
      return makeClassification('texture', 'tile', 'roofing_mosaic');
    }
    return makeClassification('texture', 'tile', 'floor_glazed');
  }

  // Plastic & Rubber
  if (raw.startsWith('plastic') || raw.includes('/ plastic') || raw.includes('/ rubber')) {
    return makeClassification('texture', 'other_surface', 'plastic_rubber');
  }

  // Signs, Paper, Organic, Surface Imperfections, Cutouts, Patterns, Misc
  return makeClassification('texture', 'other_surface', 'signs_paper');
}

function classifyKit(item) {
  const raw = String(item.categoryEn || '').toLowerCase();
  const hay = `${raw} ${String(item.nameEn || '').toLowerCase()} ${(item.tagsEn || []).join(' ').toLowerCase()}`;

  if (raw.includes('weapons') || raw.includes('sci-fi') || hay.includes('scifi') || hay.includes('cyberpunk') || hay.includes('blaster') || hay.includes('space kit') || hay.includes('electronics')) {
    return makeClassification('kit', 'kit_scifi', '');
  }
  if (hay.includes('dungeon') || hay.includes('castle') || hay.includes('medieval') || hay.includes('fantasy town') || hay.includes('graveyard')) {
    return makeClassification('kit', 'kit_architecture', '');
  }
  if (hay.includes('city') || hay.includes('urban')) {
    return makeClassification('kit', 'kit_city', '');
  }
  if (hay.includes('nature') || hay.includes('survival') || hay.includes('pirate') || hay.includes('platformer')) {
    return makeClassification('kit', 'kit_nature', '');
  }
  return makeClassification('kit', 'kit_props', '');
}

function classifyModelOrPlant(item) {
  const raw = String(item.categoryEn || '').toLowerCase();
  const name = String(item.nameEn || '').toLowerCase();
  const hay = `${raw} ${name}`;

  // ---- Check 3D Plants first (Megascans top-level section!) ----
  if (raw.startsWith('nature/trees') || raw.startsWith('nature / trees')) {
    if (raw.includes('sapling')) return makeClassification('plant', 'trees', 'saplings');
    return makeClassification('plant', 'trees', 'mature_trees');
  }
  if (raw.startsWith('nature/plants') || raw.startsWith('nature / plants') || raw === 'blender / plants') {
    if (raw.includes('potted') || name.includes('flower') || raw.includes('flower')) {
      return makeClassification('plant', 'plants_foliage', 'potted_flowers');
    }
    if (raw.includes('succulent') || raw.includes('cacti') || raw.includes('tropical')) {
      return makeClassification('plant', 'plants_foliage', 'succulents_tropical');
    }
    return makeClassification('plant', 'plants_foliage', 'shrubs_ferns');
  }
  if (raw.startsWith('nature/ground cover') || raw.startsWith('nature / ground cover')) {
    if (raw.includes('grass')) return makeClassification('plant', 'ground_cover', 'grass_tufts');
    return makeClassification('plant', 'ground_cover', 'moss_cover');
  }
  if (
    raw.startsWith('nature/logs') ||
    raw.startsWith('nature / logs') ||
    raw === 'blender / forest' ||
    raw.includes('3d tree stump') ||
    raw.includes('3d stick')
  ) {
    if (raw.includes('/branches') || raw.includes('/root') || raw.includes('stick')) {
      return makeClassification('plant', 'wood_debris', 'branches_roots');
    }
    return makeClassification('plant', 'wood_debris', 'logs_stumps');
  }

  // ---- 3D Assets (Megascans 3D Categories) ----

  // Historical & Museum Sculptures
  if (raw.startsWith('sculptures & museum')) {
    if (raw.includes('shell') || raw.includes('crab') || hay.includes('fossil') || hay.includes('skull')) {
      return makeClassification('model', 'historical', 'fossils_shells');
    }
    if (raw.includes('lincoln') || raw.includes('albertina') || raw.includes('museo') || raw.includes('innsbruck') || raw.includes('paris') || raw.includes('saint louis') || raw.includes('archäologie')) {
      return makeClassification('model', 'historical', 'museum_scans');
    }
    return makeClassification('model', 'historical', 'statues_busts');
  }

  // Nature & Rock (Rocks, Boulders, Stones, Skulls, Shells)
  if (raw.startsWith('nature/rocks') || raw.startsWith('nature / rocks') || /^stone\s*\d/i.test(name) || raw === 'blender / animal' || name.includes('sea shell')) {
    if (raw === 'blender / animal' || name.includes('skull') || name.includes('shell')) {
      return makeClassification('model', 'nature_rock', 'organic_natural');
    }
    if (raw.includes('stone set') || raw.includes('cliff') || /^stone\s*\d/i.test(name)) {
      return makeClassification('model', 'nature_rock', 'stone_sets');
    }
    return makeClassification('model', 'nature_rock', 'boulders_rocks');
  }

  // Furniture & Interior (including BlenderBoom Furniture & Interior)
  if (raw.startsWith('furniture') || raw === 'blender / furniture' || raw === 'blender / interior' || name.includes('shelf with accessories')) {
    if (raw.includes('seating') || /\b(chairs?|armchairs?|sofas?|stools?|hoker|bench)\b/.test(name)) {
      return makeClassification('model', 'furniture', 'seating');
    }
    if (raw.includes('table') || /\b(tables?|desks?|guéridon)\b/.test(name)) {
      return makeClassification('model', 'furniture', 'tables');
    }
    if (raw.includes('storage') || /\b(cabinets?|shel(f|ves)|drawers?|wardrobe|bookcase|rack)\b/.test(name)) {
      return makeClassification('model', 'furniture', 'storage_furniture');
    }
    return makeClassification('model', 'furniture', 'beds_interior');
  }

  // Lighting (including BlenderBoom lamps & candles)
  if (raw.startsWith('lighting') || /\b(lamps?|lights?|candles?|candelabra)\b/.test(name)) {
    if (raw.includes('portable') || raw.includes('flashlight') || raw.includes('lantern')) {
      return makeClassification('model', 'lighting', 'portable_lanterns');
    }
    if (raw.includes('street') || raw.includes('outdoor')) {
      return makeClassification('model', 'lighting', 'street_outdoor');
    }
    if (raw.includes('bulb') || /\bcandles?\b/.test(name)) {
      return makeClassification('model', 'lighting', 'candles_bulbs');
    }
    return makeClassification('model', 'lighting', 'lamps_ceiling');
  }

  // Food & Kitchen (including ambientCG 3D Bread/Pear/Apple/Pastry/etc. & BlenderBoom Food/Fruit)
  if (
    raw.startsWith('food & kitchen') ||
    raw === 'blender / food' ||
    raw.startsWith('props / 3d bread') ||
    raw.startsWith('props / 3d pear') ||
    raw.startsWith('props / 3d apple') ||
    raw.startsWith('props / 3d pastry') ||
    raw.startsWith('props / 3d cookie') ||
    raw.startsWith('props / 3d melon') ||
    raw.startsWith('props / 3d lemon') ||
    raw.startsWith('props / 3d mango') ||
    raw.startsWith('props / 3d cucumber') ||
    raw.startsWith('props / 3d cake') ||
    raw.startsWith('props / 3d kiwi') ||
    raw.startsWith('props / 3d avocado') ||
    /\b(avocado|apple fruit|walnuts?|hazelnuts?|muffin|kitchen accessories)\b/.test(name)
  ) {
    if (raw.includes('drink')) return makeClassification('model', 'food', 'drinks');
    if (raw.includes('cookware') || raw.includes('tableware') || name.includes('kitchen accessories')) {
      return makeClassification('model', 'food', 'cookware_tableware');
    }
    if (raw.includes('produce') || /(pear|apple|melon|lemon|mango|cucumber|kiwi|avocado|walnut|hazelnut)/.test(hay)) {
      return makeClassification('model', 'food', 'produce');
    }
    return makeClassification('model', 'food', 'bakery_prepared');
  }

  // Containers & Storage (check barrels before generic industrial so CC0 3D oil barrels route cleanly)
  if (raw.startsWith('containers & storage') || /\b(oil barrel|barrel)\b/.test(name)) {
    if (raw.includes('boxes') || raw.includes('crates')) return makeClassification('model', 'containers', 'boxes_crates');
    if (raw.includes('barrels') || raw.includes('tanks') || /\bbarrel\b/.test(name)) return makeClassification('model', 'containers', 'barrels_tanks');
    if (raw.includes('cans') || raw.includes('bottles')) return makeClassification('model', 'containers', 'cans_bottles');
    return makeClassification('model', 'containers', 'bags_baskets');
  }

  // Tools, Equipment & Industrial (including CC0 3D tools & street barriers)
  if (raw.startsWith('tools & equipment') || raw.startsWith('industrial & infrastructure') || raw.startsWith('cc0 3d')) {
    if (/\b(axe|hammer|wrench|saw|screwdriver|pliers|drill)\b/.test(name)) return makeClassification('model', 'industrial', 'hand_power_tools');
    if (raw.startsWith('industrial') || /\b(barrier|fence)\b/.test(name)) return makeClassification('model', 'industrial', 'infrastructure');
    if (raw.includes('workshop')) return makeClassification('model', 'industrial', 'workshop');
    if (raw.includes('garden')) return makeClassification('model', 'industrial', 'garden_tools');
    return makeClassification('model', 'industrial', 'hand_power_tools');
  }

  // Electronics & Appliances (including BlenderBoom HIFI / Watch)
  if (raw.startsWith('electronics & appliances') || /\b(hifi|watch model)\b/.test(name)) {
    if (raw.includes('/audio') || name.includes('hifi')) return makeClassification('model', 'electronics', 'audio_video');
    if (raw.includes('/home appliances')) return makeClassification('model', 'electronics', 'appliances');
    if (raw.includes('/clocks') || name.includes('watch')) return makeClassification('model', 'electronics', 'clocks');
    return makeClassification('model', 'electronics', 'devices');
  }

  // Decor & Art (including BlenderBoom pumpkins, pottery, christmas, frames, figurines)
  if (
    raw.startsWith('decor & art') ||
    raw === 'blender / scan 3d' ||
    /\b(pumpkin|christmas|pottery|framed pictures|birdy|easter bird|bison|handle)\b/.test(name)
  ) {
    if (raw.includes('vase') || name.includes('pottery')) return makeClassification('model', 'decor', 'vases_vessels');
    if (raw.includes('wall decor') || name.includes('framed')) return makeClassification('model', 'decor', 'wall_art');
    if (raw.includes('sculptures & figurines') || /\b(bison|easter bird)\b/.test(name)) {
      return makeClassification('model', 'decor', 'figurines');
    }
    return makeClassification('model', 'decor', 'ornaments');
  }

  // Architecture
  if (raw.startsWith('architecture')) {
    if (raw.includes('/windows') || raw.includes('/doors') || raw.includes('/gates')) {
      return makeClassification('model', 'architecture', 'doors_windows');
    }
    if (raw.includes('/facades')) return makeClassification('model', 'architecture', 'facades_modules');
    return makeClassification('model', 'architecture', 'outdoor_structures');
  }

  // Weapons & Base Meshes
  if (raw.startsWith('weapons') || raw.startsWith('blender base mesh') || raw.includes('license check')) {
    if (raw.startsWith('blender base mesh') || raw.includes('license check')) {
      return makeClassification('model', 'weapons', 'basemesh_misc');
    }
    if (raw.includes('firearm') || raw.includes('artillery') || raw.includes('explosive')) {
      return makeClassification('model', 'weapons', 'firearms');
    }
    return makeClassification('model', 'weapons', 'melee');
  }

  // Vehicles & Transport
  if (raw.startsWith('vehicles & transport')) {
    if (raw.includes('watercraft')) return makeClassification('model', 'vehicles', 'watercraft');
    return makeClassification('model', 'vehicles', 'road_parts');
  }

  // Apparel, Office, Leisure & Everyday Props
  if (raw.startsWith('office & stationery')) {
    return makeClassification('model', 'props_leisure', 'office_books');
  }
  if (raw.startsWith('leisure')) {
    return makeClassification('model', 'props_leisure', 'games_sports');
  }
  if (raw.startsWith('apparel & personal')) {
    if (raw.includes('medical') || raw.includes('mobility')) return makeClassification('model', 'props_leisure', 'medical_utility');
    return makeClassification('model', 'props_leisure', 'apparel_personal');
  }

  return makeClassification('model', 'props_leisure', 'medical_utility');
}

export function classifyAsset(item) {
  if (item.type === 'texture') return classifyTexture(item);
  if (item.type === 'kit') return classifyKit(item);
  if (item.type === 'character') return makeClassification('character', '', '');
  return classifyModelOrPlant(item);
}

// Legacy ?cat=... alias map so old bookmarked/SEO URLs continue to work seamlessly
export const LEGACY_CAT_ALIASES = {
  nature: { section: 'plant', catKey: 'all' },
  furniture: { section: 'model', catKey: 'furniture' },
  props: { section: 'model', catKey: 'industrial' },
  weapons_scifi: { section: 'kit', catKey: 'kit_scifi' },
  museum_scans: { section: 'model', catKey: 'historical' },
  rocks: { section: 'model', catKey: 'nature_rock' },
  architecture: { section: 'model', catKey: 'architecture' }
};
