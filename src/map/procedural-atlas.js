/**
 * German Learning RPG MVP - Procedural Pixel-Art Texture Atlas Generator (1024x1024)
 * 
 * Programmatically synthesizes a master 1024x1024 texture atlas on an HTML5 Canvas /
 * OffscreenCanvas incorporating:
 *   - Modern 64+ color European urban & interior palette across 8 rich chromatic ramps
 *   - Multi-tone dithered ground textures (organic grass, rounded cobblestone, dirt paths,
 *     animated water caustics, checkered patio, weathered wood planks)
 *   - Comprehensive city & road network (2-lane/4-lane asphalt, lane dividers, T-junctions,
 *     4-way intersections, zebra crossings, curb ramps, manholes, storm drains, arrows)
 *   - Sidewalk infrastructure (concrete slabs, beveled curbs, tactile paving, traffic light
 *     poles, pedestrian signals, modern LED streetlamps, bollards, bus shelters, bike racks)
 *   - Modern building facades & illuminated neon signage (glass curtain walls, concrete panels,
 *     storefront windows, neon signs for Café, Bakery, Supermarket, Rathaus, Airport, Apotheke)
 *   - Dedicated interior tilesets (herringbone oak parquet, B&W bistro tiles, terracotta quarry,
 *     supermarket linoleum, marble lobbies, velvet carpet runners, "Willkommen" doormats)
 *   - Interior fixtures & furniture (grocery shelves, beverage racks, produce stands, refrigerators,
 *     checkout counters, bread display racks, pastry cases, espresso bar, dining tables & chairs,
 *     airport check-in & passport booths, X-ray scanners, departure boards, council desks, clocks,
 *     brick fireplaces, double beds, oak bookshelves, modern sofas, wardrobes, and chandeliers)
 *   - 4-directional, 4-frame vehicle sprite bank (Compact, Taxi, Delivery Van, Sports Car,
 *     Transit Bus, Executive Sedan, German Police Cruiser, Cargo Truck) with headlights,
 *     taillights, windshield reflections, and wheel wells.
 *   - Upgraded 4-directional, 4-frame character walk cycles (Player, Quest NPCs: Schmidt, Weber,
 *     Lukas, Greta, Hans; Pedestrian crowd archetypes: Commuter, Student, Tourist, Baker,
 *     Jogger, Police Officer, Child, Senior Citizen) with 3-tone facial shading, hair highlights,
 *     detailed attire, and drop shadows.
 * 
 * Fully zero-dependency and safely guarded for headless Node.js execution.
 */

import { TILE_SIZE, TILE_TYPES, getTile } from './tile-registry.js';

export const ATLAS_WIDTH = 1024;
export const ATLAS_HEIGHT = 1024;
export const ATLAS_COLS = 32;
export const ATLAS_ROWS = 32;

export const CHARACTER_KEYS = ['player', 'schmidt', 'weber', 'lukas', 'greta', 'hans'];

export const ALL_CHARACTER_KEYS = [
  'player',
  'schmidt',
  'weber',
  'lukas',
  'greta',
  'hans',
  'commuter',
  'student',
  'tourist',
  'baker',
  'jogger',
  'polizist',
  'kind',
  'senior'
];

export const CROWD_CHARACTER_KEYS = [
  'commuter',
  'student',
  'tourist',
  'baker',
  'jogger',
  'polizist',
  'kind',
  'senior'
];

export const VEHICLE_KEYS = [
  'compact',
  'taxi',
  'van',
  'sports',
  'bus',
  'sedan',
  'police',
  'truck'
];

export const VEHICLE_ALIASES = {
  car_compact_red: 'compact',
  car_taxi_cream: 'taxi',
  car_delivery_van: 'van',
  car_sports_red: 'sports',
  car_bus_green: 'bus',
  car_sedan_navy: 'sedan',
  car_police_german: 'police',
  car_truck_cargo: 'truck'
};

export const DIRECTIONS = ['down', 'up', 'left', 'right'];

/**
 * Modern 64+ Color European Urban & Interior Palette (Stardew Valley / Eastward Aesthetic)
 */
export const PALETTE = {
  // 1. Verdant Foliage & Grass (8 shades)
  GRASS_DARKEST:   '#143d1a', // Deep shadow moss / undergrowth
  GRASS_DARK:      '#1e5e22', // Primary shadow green
  GRASS_BASE:      '#389e34', // Vibrant meadow base
  GRASS_LIGHT:     '#68c442', // Sunlit grass tuft highlight
  GRASS_LIGHTEST:  '#a8e658', // Fresh sprout / blade highlight
  FOLIAGE_DARKEST: '#064e3b', // Deep forest canopy shadow
  FOLIAGE_BASE:    '#10b981', // Urban street tree emerald
  FOLIAGE_LIGHT:   '#34d399', // Sunlit leaves / hedge highlight

  // 2. Earth, Loam & Woods (12 shades)
  WOOD_DARKEST:    '#26150b', // Deep bark shadow / plank seams
  WOOD_DARK:       '#4a2814', // Dark timber framing / soil shadow
  WOOD_BASE:       '#7d4822', // Weathered timber / rich dirt path
  WOOD_LIGHT:      '#ab6c3a', // Sunlit wood grain / dry earth
  WOOD_LIGHTEST:   '#d99e5b', // Polished wooden furniture / sand
  CREAM_HIGHLIGHT: '#fae3a2', // Straw / wood highlight / plaster light
  WOOD_WALNUT:     '#451a03', // Rich dark walnut
  WOOD_CHESTNUT:   '#78350f', // Warm chestnut interior
  WOOD_OAK:        '#b45309', // Classic golden oak
  WOOD_HERRINGBONE:'#8b5a2b', // Herringbone parquet tone
  WOOD_BLONDE:     '#d4a373', // Blonde pine / birch wood
  WOOD_PARQUET:    '#d97706', // Polished parquet amber

  // 3. Stone, Slate, Asphalt & Concrete (13 shades)
  STONE_DARKEST:   '#222731', // Deep mortar line / iron shadow
  STONE_DARK:      '#3a4252', // Cobblestone shadow / slate roof
  STONE_BASE:      '#5f6c82', // Base grey stone / airport asphalt
  STONE_LIGHT:     '#8c9ab3', // Sunlit cobble surface / stone slab
  STONE_LIGHTEST:  '#cbd5e1', // Specular stone highlight / patio white
  ASPHALT_DARKEST: '#111827', // Fresh tar / deep shadow
  ASPHALT_DARK:    '#1f2937', // Heavy asphalt roadway
  ASPHALT_BASE:    '#2b2d42', // Standard urban asphalt
  ASPHALT_MID:     '#3d405b', // Weathered lane asphalt
  CONCRETE_DARK:   '#4b5563', // Curb bevel shadow
  CONCRETE_BASE:   '#6b7280', // Sidewalk concrete paving
  SIDEWALK_BASE:   '#8d99ae', // Sunlit concrete sidewalk
  SIDEWALK_LIGHT:  '#edf2f4', // Crisp sidewalk highlight / tactile base

  // 4. Terracotta, Brick & Facades (11 shades)
  CLAY_DARKEST:    '#5c160a', // Deep brick mortar / under-eave shadow
  CLAY_DARK:       '#8f2815', // Red brick shadow / terracotta base
  CLAY_BASE:       '#c9461e', // Vibrant Bavarian terracotta roof
  CLAY_LIGHT:      '#f0703c', // Sunlit shingle ridge highlight
  PLASTER_DARK:    '#c7ba9b', // Aged shadow plaster
  PLASTER_BASE:    '#f5ebd3', // Warm Bavarian stucco
  PLASTER_LIGHT:   '#fffbf0', // Sunlit whitewash
  BRICK_DEEP_RED:  '#7f1d1d', // Metropolitan red brick
  BRICK_WARM_TERRA:'#b91c1c', // Bavarian facade brick
  STUCCO_WARM_CREAM:'#fef3c7',// Warm bakery/cafe plaster
  STUCCO_COOL_GREY:'#e2e8f0', // Civic building modern panel

  // 5. Water, Glass, Reflections & Neon (9 shades)
  WATER_ABYSS:     '#082a4d', // Deep river trough
  WATER_DEEP:      '#0f548a', // Deep water base
  WATER_MID:       '#1f85b8', // Shallow water / river ripple
  WATER_SURFACE:   '#42bcf0', // Sunlit water caustic
  WATER_FOAM:      '#e0f7fc', // Crest foam / fountain splash
  GLASS_TINT_DEEP: '#0e7490', // Commercial storefront deep glass
  GLASS_TINT_MID:  '#06b6d4', // Window pane reflection
  GLASS_SPECULAR:  '#cffafe', // Storefront glass specular slash
  NEON_CYAN:       '#00f5d4', // Vibrant glowing neon cyan

  // 6. Road Paint, Traffic & Amber Lights (11 shades)
  POST_YELLOW:     '#f59e0b', // Deutsche Post yellow / lantern glow
  POST_YELLOW_GLOW:'#fef08a', // High-intensity lantern filament
  GERMAN_RED:      '#dc2626', // Bakery awning / red geranium flower
  GERMAN_GOLD:     '#eab308', // Mastery star / brass bell
  IRON_METAL:      '#0f172a', // Street lamp post / wrought iron fence
  LIGHT_AMBER:     '#ffb703', // Warm amber street glow
  LIGHT_WARM_ORANGE:'#fb8500',// Evening storefront amber
  ROAD_PAINT_WHITE:'#f8fafc', // Zebra crossing / lane white
  ROAD_PAINT_YELLOW:'#fbbf24',// Double yellow / tactile stud yellow
  TRAFFIC_RED:     '#ef4444', // Red signal / stop light
  TRAFFIC_GREEN:   '#10b981', // Green traffic go signal

  // 7. Vehicle Enamels & Custom Paints (8 shades)
  CAR_CRIMSON:     '#e63946', // Sports car / compact crimson
  CAR_NAVY:        '#457b9d', // Executive sedan navy
  CAR_TEAL:        '#2a9d8f', // Modern electric car teal
  CAR_ORANGE:      '#f4a261', // Delivery van / taxi orange
  CAR_LILAC:       '#e7c6ff', // Custom lilac enamel
  TAXI_CREAM:      '#fef08a', // German Elfenbein taxi ivory
  POST_BUS_YELLOW: '#f59e0b', // Transit bus / postal yellow
  TIRE_RUBBER:     '#0f172a', // Heavy vehicle rubber tires

  // 8. Human Skin Tones & Attire (9 shades)
  SKIN_SHADOW:     '#b87449',
  SKIN_BASE:       '#fcd34d',
  SKIN_HIGHLIGHT:  '#ffedd5',
  DENIM_BLUE:      '#1d4ed8',
  POLICE_NAVY:     '#0f172a',
  SKIN_FAIR:       '#fed7aa',
  SKIN_ROSY:       '#fca5a5',
  HAIR_BROWN:      '#92400e',
  HAIR_SILVER:     '#94a3b8'
};

export const MODERN_PALETTE = PALETTE;

/**
 * Deterministic Linear Congruential PRNG
 * @param {number} seed
 * @returns {Function}
 */
export function createPRNG(seed = 1337) {
  let state = (seed >>> 0) || 1337;
  return function next() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * 2x2 Bayer Dithering Matrix
 */
export const BAYER_2X2 = [
  [0 / 4, 2 / 4],
  [3 / 4, 1 / 4]
];

/**
 * 4x4 Bayer Dithering Matrix
 */
export const BAYER_4X4 = [
  [ 0/16,  8/16,  2/16, 10/16],
  [12/16,  4/16, 14/16,  6/16],
  [ 3/16, 11/16,  1/16,  9/16],
  [15/16,  7/16, 13/16,  5/16]
];

/**
 * Computes deterministic atlas source rectangle for a tile ID.
 * Works uniformly in both browser and headless environments.
 * 
 * @param {number} tileId
 * @param {number} [animFrame=0]
 * @returns {{ sx: number, sy: number, sw: number, sh: number }}
 */
export function getTileSourceRect(tileId, animFrame = 0) {
  if (!tileId || tileId <= 0) {
    return { sx: 0, sy: 0, sw: TILE_SIZE, sh: TILE_SIZE };
  }

  const baseIndex = tileId;
  const col = (baseIndex % ATLAS_COLS);
  const row = Math.floor(baseIndex / ATLAS_COLS);

  // Animated tiles shift horizontally by frame offset if applicable
  const animatedTile = (tileId === 9 || tileId === 10 || tileId === 11 || tileId === 35 || tileId === 36 || tileId === 39 || tileId === 49);
  const safeFrame = ((animFrame % 4) + 4) % 4;
  const frameOffset = animatedTile ? safeFrame * 0 : 0;

  const tileDef = getTile(tileId);
  const sw = (tileDef && tileDef.width) || TILE_SIZE;
  const sh = (tileDef && tileDef.height) || TILE_SIZE;

  return {
    sx: (col * TILE_SIZE + frameOffset) % ATLAS_WIDTH,
    sy: (row * TILE_SIZE) % ATLAS_HEIGHT,
    sw,
    sh
  };
}

/**
 * Interface alias for getTileSourceRect
 */
export function getTileRect(tileId) {
  return getTileSourceRect(tileId, 0);
}

/**
 * Computes deterministic atlas source rectangle for character sprites.
 * Characters are mapped in Rows 16..23 (Y = 512..767 px).
 * Each character occupies a 128x128 block (4 directions x 4 frames).
 * 
 * @param {string} characterKey - 'player'|'schmidt'|'weber'|'lukas'|'greta'|'hans'|crowd keys
 * @param {string} [direction='down'] - 'down'|'up'|'left'|'right'
 * @param {number} [animFrame=0] - 0 (Step Left), 1 (Idle 1), 2 (Step Right), 3 (Idle 2)
 * @returns {{ sx: number, sy: number, sw: number, sh: number }}
 */
export function getCharacterSourceRect(characterKey = 'player', direction = 'down', animFrame = 0) {
  let charIdx = ALL_CHARACTER_KEYS.indexOf(characterKey);
  if (charIdx === -1) {
    charIdx = CHARACTER_KEYS.indexOf(characterKey);
  }
  if (charIdx === -1) {
    charIdx = 0;
  }

  const dirIdx = Math.max(0, DIRECTIONS.indexOf(direction));
  const frameIdx = ((animFrame % 4) + 4) % 4;

  const baseX = (charIdx % 8) * (4 * TILE_SIZE);
  const baseY = 512 + Math.floor(charIdx / 8) * (4 * TILE_SIZE);

  return {
    sx: (baseX + frameIdx * TILE_SIZE) % ATLAS_WIDTH,
    sy: (baseY + dirIdx * TILE_SIZE) % ATLAS_HEIGHT,
    sw: TILE_SIZE,
    sh: TILE_SIZE
  };
}

/**
 * Interface alias for getCharacterSourceRect
 */
export function getSpriteRect(characterId = 'player', direction = 'down', frame = 0) {
  return getCharacterSourceRect(characterId, direction, frame);
}

/**
 * Computes deterministic atlas source rectangle for vehicle sprites.
 * Vehicles are mapped in Rows 24..27 (Y = 768..895 px).
 * Each vehicle occupies a 128x128 block (4 directions x 4 frames).
 * 
 * @param {string} vehicleKey - 'compact'|'taxi'|'van'|'sports'|'bus'|'sedan'|'police'|'truck'
 * @param {string} [direction='down'] - 'down'|'up'|'left'|'right'
 * @param {number} [animFrame=0] - 0 (Drive A), 1 (Brake/Lights), 2 (Drive B), 3 (Idle)
 * @returns {{ sx: number, sy: number, sw: number, sh: number }}
 */
export function getVehicleSourceRect(vehicleKey = 'compact', direction = 'down', animFrame = 0) {
  const normalizedKey = VEHICLE_ALIASES[vehicleKey] || vehicleKey;
  let vehIdx = VEHICLE_KEYS.indexOf(normalizedKey);
  if (vehIdx === -1) {
    vehIdx = 0;
  }

  const dirIdx = Math.max(0, DIRECTIONS.indexOf(direction));
  const frameIdx = ((animFrame % 4) + 4) % 4;

  const baseX = (vehIdx % 8) * (4 * TILE_SIZE);
  const baseY = 768 + Math.floor(vehIdx / 8) * (4 * TILE_SIZE);

  return {
    sx: (baseX + frameIdx * TILE_SIZE) % ATLAS_WIDTH,
    sy: (baseY + dirIdx * TILE_SIZE) % ATLAS_HEIGHT,
    sw: TILE_SIZE,
    sh: TILE_SIZE
  };
}

/**
 * Interface alias for getVehicleSourceRect
 */
export function getVehicleSpriteRect(vehicleKey, direction, frame = 0) {
  return getVehicleSourceRect(vehicleKey, direction, frame);
}

/**
 * Procedural Drawing Engine for Environmental, Architectural, City, and Interior Tiles
 */
function drawAllAtlasTiles(ctx) {
  ctx.imageSmoothingEnabled = false;

  const getPos = (tileId) => {
    const col = tileId % ATLAS_COLS;
    const row = Math.floor(tileId / ATLAS_COLS);
    return { ox: col * TILE_SIZE, oy: row * TILE_SIZE, col, row };
  };

  const fillRect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // ---------------------------------------------------------------------------
  // 1. Ground Layer: Legacy & Rustic Base (IDs 1–19)
  // ---------------------------------------------------------------------------
  
  // ID 1: GRASS_01
  {
    const { ox, oy, col, row } = getPos(1);
    const rng = createPRNG(col * 997 + row * 881 + 42);
    fillRect(ox, oy, 32, 32, PALETTE.GRASS_BASE);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    for (let y = 0; y < 32; y += 2) {
      for (let x = 0; x < 32; x += 2) {
        if (BAYER_2X2[(y / 2) % 2][(x / 2) % 2] < 0.35 && rng() > 0.45) {
          ctx.fillRect(ox + x, oy + y, 1, 1);
        }
      }
    }
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    for (let i = 0; i < 6; i++) {
      const tx = Math.floor(rng() * 24) + 4;
      const ty = Math.floor(rng() * 22) + 5;
      ctx.fillRect(ox + tx, oy + ty, 1, 3);
      ctx.fillRect(ox + tx - 1, oy + ty - 1, 1, 2);
      ctx.fillRect(ox + tx + 1, oy + ty, 1, 3);
      ctx.fillRect(ox + tx + 2, oy + ty - 1, 1, 2);
      ctx.fillStyle = PALETTE.GRASS_LIGHTEST;
      ctx.fillRect(ox + tx, oy + ty - 1, 1, 1);
      ctx.fillStyle = PALETTE.GRASS_LIGHT;
    }
  }

  // ID 2: GRASS_FLOWERS_RED
  {
    const { ox, oy, col, row } = getPos(2);
    const rng = createPRNG(col * 883 + row * 701 + 2);
    fillRect(ox, oy, 32, 32, PALETTE.GRASS_BASE);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    for (let y = 0; y < 32; y += 4) {
      for (let x = 0; x < 32; x += 4) {
        if (rng() > 0.6) ctx.fillRect(ox + x, oy + y, 2, 2);
      }
    }
    for (let f = 0; f < 3; f++) {
      const fx = Math.floor(rng() * 22) + 5;
      const fy = Math.floor(rng() * 22) + 5;
      ctx.fillStyle = PALETTE.GRASS_DARKEST;
      ctx.fillRect(ox + fx + 1, oy + fy + 2, 1, 3);
      ctx.fillStyle = PALETTE.GERMAN_RED;
      ctx.fillRect(ox + fx, oy + fy + 1, 3, 1);
      ctx.fillRect(ox + fx + 1, oy + fy, 1, 3);
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(ox + fx + 1, oy + fy + 1, 1, 1);
    }
  }

  // ID 3: GRASS_FLOWERS_YELLOW
  {
    const { ox, oy, col, row } = getPos(3);
    const rng = createPRNG(col * 613 + row * 911 + 3);
    fillRect(ox, oy, 32, 32, PALETTE.GRASS_BASE);
    for (let f = 0; f < 3; f++) {
      const fx = Math.floor(rng() * 22) + 5;
      const fy = Math.floor(rng() * 22) + 5;
      ctx.fillStyle = PALETTE.GRASS_DARKEST;
      ctx.fillRect(ox + fx + 1, oy + fy + 2, 1, 3);
      ctx.fillStyle = PALETTE.POST_YELLOW;
      ctx.fillRect(ox + fx, oy + fy + 1, 3, 1);
      ctx.fillRect(ox + fx + 1, oy + fy, 1, 3);
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(ox + fx + 1, oy + fy + 1, 1, 1);
    }
  }

  // ID 4: GRASS_FLOWERS_BLUE
  {
    const { ox, oy, col, row } = getPos(4);
    const rng = createPRNG(col * 719 + row * 821 + 4);
    fillRect(ox, oy, 32, 32, PALETTE.GRASS_BASE);
    for (let f = 0; f < 3; f++) {
      const fx = Math.floor(rng() * 22) + 5;
      const fy = Math.floor(rng() * 22) + 5;
      ctx.fillStyle = PALETTE.GRASS_DARKEST;
      ctx.fillRect(ox + fx + 1, oy + fy + 2, 1, 3);
      ctx.fillStyle = PALETTE.WATER_SURFACE;
      ctx.fillRect(ox + fx, oy + fy + 1, 3, 1);
      ctx.fillRect(ox + fx + 1, oy + fy, 1, 3);
      ctx.fillStyle = PALETTE.WATER_FOAM;
      ctx.fillRect(ox + fx + 1, oy + fy + 1, 1, 1);
    }
  }

  // ID 5: PATH_COBBLE
  {
    const { ox, oy, col, row } = getPos(5);
    const rng = createPRNG(col * 503 + row * 617 + 101);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARKEST);
    const stoneH = 7;
    for (let r = 0; r < 4; r++) {
      const y = r * 8 + 1;
      const isShifted = (r % 2 === 1);
      const stoneW = 14;
      const xOffsets = isShifted ? [-4, 12, 28] : [2, 18];
      for (const x of xOffsets) {
        const sw = (x < 0) ? stoneW + x : ((x + stoneW > 32) ? 32 - x : stoneW);
        const sx = Math.max(0, x);
        if (sw <= 2) continue;
        fillRect(ox + sx + 1, oy + y + 1, sw - 2, stoneH - 2, PALETTE.STONE_BASE);
        fillRect(ox + sx + 1, oy + y, sw - 2, 1, PALETTE.STONE_LIGHT);
        fillRect(ox + sx, oy + y + 1, 1, stoneH - 2, PALETTE.STONE_LIGHT);
        fillRect(ox + sx + 1, oy + y + 1, 2, 1, PALETTE.STONE_LIGHTEST);
        fillRect(ox + sx + 1, oy + y + stoneH - 1, sw - 2, 1, PALETTE.STONE_DARK);
        fillRect(ox + sx + sw - 1, oy + y + 1, 1, stoneH - 2, PALETTE.STONE_DARK);
        if (rng() > 0.5) {
          fillRect(ox + sx + Math.floor(sw / 2), oy + y + 3, 1, 1, PALETTE.STONE_LIGHT);
        }
      }
    }
  }

  // ID 6: PATH_COBBLE_EDGE
  {
    const { ox, oy } = getPos(6);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_BASE);
    fillRect(ox, oy, 32, 8, PALETTE.GRASS_BASE);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    for (let x = 0; x < 32; x += 3) {
      ctx.fillRect(ox + x, oy + 7, 2, 2);
    }
  }

  // ID 7: PATH_DIRT
  {
    const { ox, oy, col, row } = getPos(7);
    const rng = createPRNG(col * 311 + row * 419 + 7);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_BASE);
    ctx.fillStyle = PALETTE.WOOD_DARK;
    for (let i = 0; i < 18; i++) {
      ctx.fillRect(ox + Math.floor(rng() * 30) + 1, oy + Math.floor(rng() * 30) + 1, 2, 1);
    }
    ctx.fillStyle = PALETTE.STONE_LIGHT;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(ox + Math.floor(rng() * 30) + 1, oy + Math.floor(rng() * 30) + 1, 1, 1);
    }
  }

  // ID 8: PATH_STONE_SLAB
  {
    const { ox, oy } = getPos(8);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARK);
    fillRect(ox + 1, oy + 1, 30, 30, PALETTE.STONE_LIGHT);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.STONE_BASE);
    fillRect(ox + 2, oy + 2, 28, 1, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 2, oy + 2, 1, 28, PALETTE.STONE_LIGHTEST);
  }

  // ID 9: WATER_DEEP
  {
    const { ox, oy } = getPos(9);
    fillRect(ox, oy, 32, 32, PALETTE.WATER_DEEP);
    ctx.fillStyle = PALETTE.WATER_MID;
    for (let x = 0; x < 32; x++) {
      const y1 = Math.floor(8 + Math.sin(x * 0.3) * 3);
      const y2 = Math.floor(22 + Math.cos(x * 0.25) * 3);
      if (y1 >= 0 && y1 < 32) ctx.fillRect(ox + x, oy + y1, 1, 2);
      if (y2 >= 0 && y2 < 32) ctx.fillRect(ox + x, oy + y2, 1, 2);
    }
    ctx.fillStyle = PALETTE.WATER_SURFACE;
    for (let x = 0; x < 32; x += 2) {
      const y1 = Math.floor(10 + Math.sin(x * 0.3) * 3);
      const y2 = Math.floor(24 + Math.cos(x * 0.25) * 3);
      if (y1 >= 0 && y1 < 32) ctx.fillRect(ox + x, oy + y1, 2, 1);
      if (y2 >= 0 && y2 < 32) ctx.fillRect(ox + x, oy + y2, 2, 1);
    }
    ctx.fillStyle = PALETTE.WATER_FOAM;
    ctx.fillRect(ox + 4, oy + 10, 2, 1);
    ctx.fillRect(ox + 18, oy + 24, 2, 1);
  }

  // ID 10: WATER_SHALLOW
  {
    const { ox, oy } = getPos(10);
    fillRect(ox, oy, 32, 32, PALETTE.WATER_MID);
    ctx.fillStyle = PALETTE.WATER_SURFACE;
    for (let x = 0; x < 32; x += 3) {
      ctx.fillRect(ox + x, oy + 8, 2, 1);
      ctx.fillRect(ox + x, oy + 20, 2, 1);
    }
  }

  // ID 11: WATER_FOAM
  {
    const { ox, oy } = getPos(11);
    fillRect(ox, oy, 32, 32, PALETTE.WATER_SURFACE);
    ctx.fillStyle = PALETTE.WATER_FOAM;
    for (let x = 0; x < 32; x += 2) {
      ctx.fillRect(ox + x, oy + 4, 2, 2);
      ctx.fillRect(ox + x, oy + 18, 2, 2);
    }
  }

  // ID 12: TARMAC_AIRPORT
  {
    const { ox, oy } = getPos(12);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARKEST);
    ctx.fillStyle = PALETTE.STONE_DARK;
    for (let i = 0; i < 32; i += 6) {
      ctx.fillRect(ox + i, oy + (i * 3) % 32, 2, 2);
    }
  }

  // ID 13: RUNWAY_MARKING
  {
    const { ox, oy } = getPos(13);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARKEST);
    fillRect(ox + 12, oy + 4, 8, 24, PALETTE.POST_YELLOW);
  }

  // ID 14: FLOOR_WOOD_PLANKS
  {
    const { ox, oy } = getPos(14);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_BASE);
    for (let y = 0; y < 32; y += 8) {
      fillRect(ox, oy + y, 32, 1, PALETTE.WOOD_DARKEST);
      fillRect(ox, oy + y + 1, 32, 1, PALETTE.WOOD_LIGHT);
      fillRect(ox + 4, oy + y + 3, 1, 1, PALETTE.STONE_DARKEST);
      fillRect(ox + 28, oy + y + 3, 1, 1, PALETTE.STONE_DARKEST);
    }
  }

  // ID 15: FLOOR_INTERIOR_RUG
  {
    const { ox, oy } = getPos(15);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_BASE);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.GERMAN_RED);
    fillRect(ox + 4, oy + 4, 24, 24, '#7f1d1d');
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.GERMAN_GOLD);
  }

  // ID 16: SAND_GRAVEL
  {
    const { ox, oy, col, row } = getPos(16);
    const rng = createPRNG(col * 433 + row * 521 + 16);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_LIGHTEST);
    ctx.fillStyle = PALETTE.CREAM_HIGHLIGHT;
    for (let i = 0; i < 15; i++) {
      ctx.fillRect(ox + Math.floor(rng() * 30) + 1, oy + Math.floor(rng() * 30) + 1, 1, 1);
    }
  }

  // ID 17: GARDEN_SOIL
  {
    const { ox, oy } = getPos(17);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_DARK);
    for (let y = 0; y < 32; y += 4) {
      fillRect(ox, oy + y, 32, 2, PALETTE.WOOD_DARKEST);
    }
  }

  // ID 18: PAVING_CHECKERED
  {
    const { ox, oy } = getPos(18);
    fillRect(ox, oy, 32, 32, PALETTE.PLASTER_LIGHT);
    fillRect(ox, oy, 16, 16, PALETTE.STONE_LIGHT);
    fillRect(ox + 16, oy + 16, 16, 16, PALETTE.STONE_LIGHT);
    fillRect(ox, oy, 32, 1, PALETTE.STONE_DARKEST);
    fillRect(ox, oy, 1, 32, PALETTE.STONE_DARKEST);
  }

  // ID 19: DOCK_WOODEN
  {
    const { ox, oy } = getPos(19);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_LIGHT);
    for (let x = 0; x < 32; x += 8) {
      fillRect(ox + x, oy, 1, 32, PALETTE.WOOD_DARKEST);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Obstacles & Architecture: Legacy & Rustic (IDs 20–49)
  // ---------------------------------------------------------------------------

  // ID 20: WALL_BRICK_RED
  {
    const { ox, oy } = getPos(20);
    fillRect(ox, oy, 32, 32, PALETTE.CLAY_DARKEST);
    for (let y = 0; y < 32; y += 8) {
      const isShifted = ((y / 8) % 2 === 1);
      const xOffsets = isShifted ? [-6, 10, 26] : [2, 18];
      for (const x of xOffsets) {
        const sw = (x < 0) ? 14 + x : ((x + 14 > 32) ? 32 - x : 14);
        const sx = Math.max(0, x);
        if (sw <= 2) continue;
        fillRect(ox + sx, oy + y + 1, sw, 6, PALETTE.CLAY_BASE);
        fillRect(ox + sx, oy + y + 1, sw, 1, PALETTE.CLAY_LIGHT);
        fillRect(ox + sx, oy + y + 6, sw, 1, PALETTE.CLAY_DARK);
      }
    }
  }

  // ID 21: WALL_TIMBER_FACHWERK
  {
    const { ox, oy } = getPos(21);
    fillRect(ox, oy, 32, 32, PALETTE.PLASTER_BASE);
    fillRect(ox + 6, oy + 8, 2, 2, PALETTE.PLASTER_DARK);
    fillRect(ox + 20, oy + 20, 2, 2, PALETTE.PLASTER_DARK);
    fillRect(ox, oy, 32, 4, PALETTE.WOOD_DARK);
    fillRect(ox, oy + 28, 32, 4, PALETTE.WOOD_DARK);
    fillRect(ox, oy, 4, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 28, oy, 4, 32, PALETTE.WOOD_DARK);
    for (let i = 4; i < 28; i++) {
      fillRect(ox + i, oy + i, 3, 3, PALETTE.WOOD_DARK);
      fillRect(ox + i, oy + 28 - (i - 4), 3, 3, PALETTE.WOOD_DARK);
    }
  }

  // ID 22: WALL_WHITE_STUCCO
  {
    const { ox, oy } = getPos(22);
    fillRect(ox, oy, 32, 32, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.PLASTER_BASE);
  }

  // ID 23: WALL_STONE_GREY
  {
    const { ox, oy } = getPos(23);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARKEST);
    fillRect(ox + 2, oy + 2, 13, 13, PALETTE.STONE_BASE);
    fillRect(ox + 17, oy + 2, 13, 13, PALETTE.STONE_BASE);
    fillRect(ox + 2, oy + 17, 13, 13, PALETTE.STONE_BASE);
    fillRect(ox + 17, oy + 17, 13, 13, PALETTE.STONE_BASE);
  }

  // ID 24: DOOR_WOOD_CLOSED
  {
    const { ox, oy } = getPos(24);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 2, 24, 30, PALETTE.WOOD_BASE);
    fillRect(ox + 6, oy + 4, 20, 26, PALETTE.WOOD_LIGHT);
    fillRect(ox + 22, oy + 16, 2, 4, PALETTE.GERMAN_GOLD);
  }

  // ID 25: DOOR_WOOD_OPEN
  {
    const { ox, oy } = getPos(25);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_DARKEST);
    fillRect(ox + 2, oy, 4, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 26, oy, 4, 32, PALETTE.WOOD_DARK);
  }

  // ID 26: WINDOW_FLOWER_BOX
  {
    const { ox, oy } = getPos(26);
    fillRect(ox, oy, 32, 32, PALETTE.PLASTER_BASE);
    fillRect(ox + 6, oy + 4, 20, 18, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy + 6, 7, 6, PALETTE.WATER_SURFACE);
    fillRect(ox + 17, oy + 6, 7, 6, PALETTE.WATER_SURFACE);
    fillRect(ox + 8, oy + 14, 7, 6, PALETTE.WATER_SURFACE);
    fillRect(ox + 17, oy + 14, 7, 6, PALETTE.WATER_SURFACE);
    fillRect(ox + 4, oy + 22, 24, 8, PALETTE.WOOD_DARK);
    fillRect(ox + 6, oy + 20, 20, 4, PALETTE.GRASS_DARK);
    fillRect(ox + 8, oy + 20, 3, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 14, oy + 20, 3, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 20, oy + 20, 3, 3, PALETTE.GERMAN_RED);
  }

  // ID 27: WINDOW_GLASS
  {
    const { ox, oy } = getPos(27);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.WATER_SURFACE);
    fillRect(ox + 6, oy + 6, 20, 2, PALETTE.WATER_FOAM);
  }

  // ID 28: ROOF_TERRACOTTA
  {
    const { ox, oy } = getPos(28);
    fillRect(ox, oy, 32, 32, PALETTE.CLAY_DARKEST);
    for (let y = 0; y < 32; y += 6) {
      fillRect(ox, oy + y, 32, 5, PALETTE.CLAY_BASE);
      fillRect(ox, oy + y, 32, 1, PALETTE.CLAY_LIGHT);
      fillRect(ox, oy + y + 5, 32, 1, PALETTE.CLAY_DARKEST);
      for (let x = 0; x < 32; x += 8) {
        fillRect(ox + x, oy + y, 1, 5, PALETTE.CLAY_DARK);
      }
    }
  }

  // ID 29: ROOF_SLATE_DARK
  {
    const { ox, oy } = getPos(29);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_DARKEST);
    for (let y = 0; y < 32; y += 6) {
      fillRect(ox, oy + y, 32, 5, PALETTE.STONE_DARK);
      fillRect(ox, oy + y, 32, 1, PALETTE.STONE_LIGHT);
    }
  }

  // ID 30: FENCE_WOOD_PICKET
  {
    const { ox, oy } = getPos(30);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.WOOD_LIGHT;
    for (let x = 4; x < 32; x += 8) {
      ctx.fillRect(ox + x, oy + 4, 4, 28);
      ctx.fillRect(ox + x + 1, oy + 2, 2, 2);
    }
    ctx.fillStyle = PALETTE.WOOD_BASE;
    ctx.fillRect(ox, oy + 10, 32, 3);
    ctx.fillRect(ox, oy + 22, 32, 3);
  }

  // ID 31: FENCE_IRON_GATE
  {
    const { ox, oy } = getPos(31);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.IRON_METAL;
    for (let x = 4; x < 32; x += 6) {
      ctx.fillRect(ox + x, oy + 2, 2, 30);
      ctx.fillRect(ox + x - 1, oy, 4, 2);
    }
    ctx.fillRect(ox, oy + 8, 32, 2);
    ctx.fillRect(ox, oy + 24, 32, 2);
  }

  // ID 32: TREE_TRUNK_OAK
  {
    const { ox, oy } = getPos(32);
    ctx.clearRect(ox, oy, 32, 32);
    // Ground drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(ox + 16, oy + 29, 14, 3, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(ox + 16, oy + 29, 10, 0, Math.PI * 2);
    }
    ctx.fill();

    // Flaring root buttresses (Left, Center, Right)
    fillRect(ox + 5, oy + 24, 6, 6, PALETTE.WOOD_DARK);
    fillRect(ox + 3, oy + 27, 4, 3, PALETTE.WOOD_DARKEST);
    fillRect(ox + 21, oy + 24, 6, 6, PALETTE.WOOD_DARK);
    fillRect(ox + 25, oy + 27, 4, 3, PALETTE.WOOD_DARKEST);

    // Main trunk body
    fillRect(ox + 9, oy, 14, 28, PALETTE.WOOD_DARK);
    fillRect(ox + 11, oy, 10, 26, PALETTE.WOOD_BASE);
    fillRect(ox + 12, oy, 6, 24, PALETTE.WOOD_LIGHT);
    fillRect(ox + 13, oy + 2, 3, 20, PALETTE.CREAM_HIGHLIGHT);

    // Vertical textured bark fissures & ridges
    fillRect(ox + 10, oy + 4, 1, 18, PALETTE.WOOD_DARKEST);
    fillRect(ox + 14, oy + 8, 1, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 17, oy + 2, 1, 20, PALETTE.WOOD_DARKEST);
    fillRect(ox + 20, oy + 6, 1, 16, PALETTE.WOOD_DARKEST);

    // Knothole detail
    fillRect(ox + 13, oy + 12, 3, 4, PALETTE.WOOD_DARKEST);
    fillRect(ox + 14, oy + 13, 1, 2, '#000000');

    // Base moss patches
    fillRect(ox + 6, oy + 27, 4, 3, PALETTE.GRASS_DARKEST);
    fillRect(ox + 7, oy + 28, 2, 1, PALETTE.GRASS_DARK);
    fillRect(ox + 19, oy + 27, 4, 3, PALETTE.GRASS_DARKEST);
    fillRect(ox + 20, oy + 28, 2, 1, PALETTE.GRASS_DARK);
  }

  // ID 33: TREE_TRUNK_PINE
  {
    const { ox, oy } = getPos(33);
    ctx.clearRect(ox, oy, 32, 32);
    // Ground drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(ox + 16, oy + 29, 12, 3, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(ox + 16, oy + 29, 8, 0, Math.PI * 2);
    }
    ctx.fill();

    // Flaring pine root base
    fillRect(ox + 8, oy + 24, 4, 6, PALETTE.WOOD_DARKEST);
    fillRect(ox + 20, oy + 24, 4, 6, PALETTE.WOOD_DARKEST);
    fillRect(ox + 6, oy + 27, 4, 3, PALETTE.WOOD_DARKEST);
    fillRect(ox + 22, oy + 27, 4, 3, PALETTE.WOOD_DARKEST);

    // Tapered trunk body
    fillRect(ox + 11, oy, 10, 28, PALETTE.WOOD_DARKEST);
    fillRect(ox + 12, oy, 8, 26, PALETTE.WOOD_DARK);
    fillRect(ox + 14, oy + 4, 4, 24, PALETTE.WOOD_BASE);
    fillRect(ox + 15, oy + 2, 2, 18, PALETTE.WOOD_LIGHT);

    // Horizontal bark plates
    for (let y = 2; y < 24; y += 4) {
      fillRect(ox + 12, oy + y, 7, 1, PALETTE.WOOD_DARKEST);
      fillRect(ox + 13, oy + y + 1, 4, 1, PALETTE.WOOD_CHESTNUT);
    }

    // Pine needle litter & moss at base
    fillRect(ox + 9, oy + 28, 3, 2, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 19, oy + 28, 3, 2, PALETTE.FOLIAGE_DARKEST);
  }

  // ID 34: HEDGE_BUSH
  {
    const { ox, oy } = getPos(34);
    ctx.clearRect(ox, oy, 32, 32);
    // Dark hedge base
    fillRect(ox + 1, oy + 4, 30, 26, PALETTE.GRASS_DARKEST);
    fillRect(ox + 2, oy + 5, 28, 24, PALETTE.GRASS_DARK);
    // Scalloped hedge lobes
    ctx.fillStyle = PALETTE.GRASS_BASE;
    const hedgeLobes = [
      { x: 8,  y: 12, r: 6 },
      { x: 16, y: 10, r: 7 },
      { x: 24, y: 12, r: 6 },
      { x: 10, y: 20, r: 6 },
      { x: 18, y: 18, r: 7 },
      { x: 24, y: 20, r: 5 }
    ];
    for (const lobe of hedgeLobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.x, oy + lobe.y, lobe.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sunlit leaf highlights (NW directional)
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    for (const lobe of hedgeLobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.x - 1, oy + lobe.y - 1, Math.max(1, lobe.r - 2), 0, Math.PI * 2);
      ctx.fill();
    }
    // Leaf tip specks
    fillRect(ox + 14, oy + 7, 3, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 6,  oy + 9, 2, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 22, oy + 9, 2, 2, PALETTE.GRASS_LIGHTEST);
  }

  // ID 35: FOUNTAIN_BASIN
  {
    const { ox, oy } = getPos(35);
    fillRect(ox, oy, 32, 32, PALETTE.STONE_BASE);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WATER_DEEP);
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.WATER_SURFACE);
    fillRect(ox + 12, oy + 12, 8, 8, PALETTE.STONE_LIGHTEST);
  }

  // ID 36: FOUNTAIN_SPOUT
  {
    const { ox, oy } = getPos(36);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 10, 4, 16, PALETTE.STONE_LIGHT);
    fillRect(ox + 12, oy + 4, 8, 6, PALETTE.WATER_FOAM);
  }

  // ID 37: LAMP_POST_IRON
  {
    const { ox, oy } = getPos(37);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 8, 4, 24, PALETTE.IRON_METAL);
    fillRect(ox + 12, oy + 28, 8, 4, PALETTE.IRON_METAL);
    fillRect(ox + 10, oy + 2, 12, 8, PALETTE.IRON_METAL);
    fillRect(ox + 12, oy + 4, 8, 6, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 14, oy + 5, 4, 4, '#ffffff');
  }

  // ID 38: BARRIER_CUSTOMS
  {
    const { ox, oy } = getPos(38);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 8, PALETTE.GERMAN_RED);
    for (let x = 4; x < 28; x += 6) {
      fillRect(ox + x, oy + 12, 3, 8, '#ffffff');
    }
  }

  // ID 39: CHIMNEY_SMOKE
  {
    const { ox, oy } = getPos(39);
    fillRect(ox + 8, oy + 6, 16, 26, PALETTE.STONE_DARK);
    fillRect(ox + 6, oy + 4, 20, 4, PALETTE.CLAY_BASE);
    fillRect(ox + 10, oy + 8, 12, 22, PALETTE.STONE_BASE);
    fillRect(ox + 14, oy + 0, 4, 4, PALETTE.STONE_LIGHTEST);
  }

  // ID 40: STATUE_STONE
  {
    const { ox, oy } = getPos(40);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 20, 20, 12, PALETTE.STONE_DARK);
    fillRect(ox + 10, oy + 6, 12, 14, PALETTE.STONE_LIGHT);
    fillRect(ox + 12, oy + 2, 8, 6, PALETTE.STONE_LIGHTEST);
  }

  // ID 41: LUGGAGE_STACK
  {
    const { ox, oy } = getPos(41);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 16, 24, 14, PALETTE.WOOD_BASE);
    fillRect(ox + 8, oy + 6, 16, 10, PALETTE.WOOD_LIGHT);
    fillRect(ox + 14, oy + 4, 4, 2, PALETTE.WOOD_DARK);
  }

  // ID 42: FLOWER_POT_LARGE
  {
    const { ox, oy } = getPos(42);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 14, 20, 16, PALETTE.CLAY_BASE);
    fillRect(ox + 4, oy + 12, 24, 4, PALETTE.CLAY_LIGHT);
    fillRect(ox + 8, oy + 4, 16, 10, PALETTE.GRASS_DARK);
    fillRect(ox + 10, oy + 4, 4, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 18, oy + 6, 4, 4, PALETTE.POST_YELLOW);
  }

  // ID 43: MARKET_STALL_WOOD
  {
    const { ox, oy } = getPos(43);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 18, PALETTE.WOOD_BASE);
    fillRect(ox + 4, oy + 14, 24, 6, PALETTE.WOOD_LIGHT);
    fillRect(ox + 2, oy + 4, 4, 12, PALETTE.WOOD_DARK);
    fillRect(ox + 26, oy + 4, 4, 12, PALETTE.WOOD_DARK);
  }

  // ID 44: SHOP_COUNTER
  {
    const { ox, oy } = getPos(44);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 2, oy + 4, 28, 24, PALETTE.WOOD_BASE);
    fillRect(ox + 2, oy + 4, 28, 4, PALETTE.WOOD_LIGHT);
  }

  // ID 45: WALL_TIMBER_CROSS
  {
    const { ox, oy } = getPos(45);
    fillRect(ox, oy, 32, 32, PALETTE.PLASTER_BASE);
    fillRect(ox, oy, 32, 4, PALETTE.WOOD_DARK);
    fillRect(ox, oy + 28, 32, 4, PALETTE.WOOD_DARK);
    fillRect(ox, oy, 4, 32, PALETTE.WOOD_DARK);
    fillRect(ox + 28, oy, 4, 32, PALETTE.WOOD_DARK);
    for (let i = 4; i < 28; i++) {
      fillRect(ox + i, oy + i, 2, 2, PALETTE.WOOD_DARK);
      fillRect(ox + i, oy + 28 - (i - 4), 2, 2, PALETTE.WOOD_DARK);
    }
  }

  // ID 46: BAKERY_WINDOW
  {
    const { ox, oy } = getPos(46);
    fillRect(ox, oy, 32, 32, PALETTE.CLAY_BASE);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.WOOD_DARK);
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 8, oy + 12, 6, 6, PALETTE.WOOD_BASE);
    fillRect(ox + 9, oy + 13, 4, 4, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 18, oy + 12, 6, 6, PALETTE.WOOD_BASE);
    fillRect(ox + 19, oy + 13, 4, 4, PALETTE.PLASTER_LIGHT);
  }

  // ID 47: TREE_OAK_TRUNK_LARGE
  {
    const { ox, oy } = getPos(47);
    ctx.clearRect(ox, oy, 32, 32);
    // Broad ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(ox + 16, oy + 29, 15, 3, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(ox + 16, oy + 29, 12, 0, Math.PI * 2);
    }
    ctx.fill();

    // Massive flaring buttress roots across the base
    fillRect(ox + 1, oy + 24, 8, 7, PALETTE.WOOD_DARK);
    fillRect(ox + 0, oy + 27, 4, 4, PALETTE.WOOD_DARKEST);
    fillRect(ox + 23, oy + 24, 8, 7, PALETTE.WOOD_DARK);
    fillRect(ox + 28, oy + 27, 4, 4, PALETTE.WOOD_DARKEST);

    // Broad oak trunk core
    fillRect(ox + 6, oy, 20, 29, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy, 16, 28, PALETTE.WOOD_BASE);
    fillRect(ox + 10, oy + 2, 12, 25, PALETTE.WOOD_LIGHT);
    fillRect(ox + 11, oy + 1, 4, 22, PALETTE.CREAM_HIGHLIGHT);

    // Deep vertical bark grooves & cross fissures
    fillRect(ox + 8, oy + 3, 1, 22, PALETTE.WOOD_DARKEST);
    fillRect(ox + 14, oy + 5, 1, 18, PALETTE.WOOD_DARKEST);
    fillRect(ox + 18, oy + 2, 1, 24, PALETTE.WOOD_DARKEST);
    fillRect(ox + 22, oy + 4, 1, 20, PALETTE.WOOD_DARKEST);

    // Large hollow knot
    fillRect(ox + 12, oy + 10, 4, 6, PALETTE.WOOD_DARKEST);
    fillRect(ox + 13, oy + 11, 2, 4, '#000000');

    // Ancient moss shelf and base flora
    fillRect(ox + 2, oy + 27, 6, 3, PALETTE.GRASS_DARKEST);
    fillRect(ox + 3, oy + 28, 4, 2, PALETTE.GRASS_DARK);
    fillRect(ox + 22, oy + 27, 7, 3, PALETTE.GRASS_DARKEST);
    fillRect(ox + 24, oy + 28, 4, 2, PALETTE.GRASS_DARK);
  }

  // ID 48: TREE_PINE_TRUNK_LARGE
  {
    const { ox, oy } = getPos(48);
    ctx.clearRect(ox, oy, 32, 32);
    // Ground drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(ox + 16, oy + 29, 14, 3, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(ox + 16, oy + 29, 10, 0, Math.PI * 2);
    }
    ctx.fill();

    // Massive pine root buttresses
    fillRect(ox + 3, oy + 25, 7, 6, PALETTE.WOOD_DARKEST);
    fillRect(ox + 22, oy + 25, 7, 6, PALETTE.WOOD_DARKEST);

    // Thick pine trunk body
    fillRect(ox + 8, oy, 16, 29, PALETTE.WOOD_DARKEST);
    fillRect(ox + 10, oy, 12, 27, PALETTE.WOOD_DARK);
    fillRect(ox + 12, oy + 2, 8, 24, PALETTE.WOOD_BASE);
    fillRect(ox + 13, oy + 1, 3, 20, PALETTE.WOOD_LIGHT);

    // Rough rectangular bark plates
    for (let y = 1; y < 25; y += 4) {
      fillRect(ox + 10, oy + y, 11, 1, PALETTE.WOOD_DARKEST);
      fillRect(ox + 11, oy + y + 1, 8, 1, PALETTE.WOOD_CHESTNUT);
    }

    // Pine needle carpet at trunk footing
    fillRect(ox + 4, oy + 28, 6, 2, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 22, oy + 28, 6, 2, PALETTE.FOLIAGE_DARKEST);
  }

  // ID 49: FOUNTAIN_TIERED
  {
    const { ox, oy } = getPos(49);
    ctx.clearRect(ox, oy, 32, 32);
    // Lower basin
    fillRect(ox + 2, oy + 14, 28, 16, PALETTE.STONE_DARK);
    fillRect(ox + 4, oy + 16, 24, 12, PALETTE.WATER_DEEP);
    fillRect(ox + 6, oy + 18, 20, 8, PALETTE.WATER_SURFACE);
    // Center pillar
    fillRect(ox + 13, oy + 6, 6, 12, PALETTE.STONE_BASE);
    // Upper tier basin
    fillRect(ox + 8, oy + 4, 16, 5, PALETTE.STONE_LIGHT);
    fillRect(ox + 10, oy + 3, 12, 3, PALETTE.WATER_SURFACE);
    // Spout & bubbling foam
    fillRect(ox + 14, oy + 1, 4, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 12, oy + 4, 2, 4, PALETTE.WATER_FOAM);
    fillRect(ox + 18, oy + 4, 2, 4, PALETTE.WATER_FOAM);
  }

  // ---------------------------------------------------------------------------
  // 3. Decor Layer: Legacy & Rustic (IDs 50–65)
  // ---------------------------------------------------------------------------

  // ID 50: CAFE_TABLE_ROUND
  {
    const { ox, oy } = getPos(50);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GERMAN_RED;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 12, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 12, oy + 12, 8, 8, '#ffffff');
    fillRect(ox + 14, oy + 14, 4, 4, PALETTE.GERMAN_RED);
  }

  // ID 51: CAFE_CHAIR_WOOD
  {
    const { ox, oy } = getPos(51);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 6, 16, 16, PALETTE.WOOD_LIGHT);
    fillRect(ox + 8, oy + 6, 16, 4, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy + 22, 3, 8, PALETTE.WOOD_DARK);
    fillRect(ox + 21, oy + 22, 3, 8, PALETTE.WOOD_DARK);
  }

  // ID 52: SIGNPOST_DIRECTIONS
  {
    const { ox, oy } = getPos(52);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 10, 4, 22, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 6, 18, 6, PALETTE.WOOD_BASE);
    fillRect(ox + 10, oy + 14, 18, 6, PALETTE.WOOD_LIGHT);
  }

  // ID 53: BENCH_PARK
  {
    const { ox, oy } = getPos(53);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 8, 24, 4, PALETTE.WOOD_LIGHT);
    fillRect(ox + 4, oy + 14, 24, 6, PALETTE.WOOD_BASE);
    fillRect(ox + 4, oy + 20, 3, 10, PALETTE.IRON_METAL);
    fillRect(ox + 25, oy + 20, 3, 10, PALETTE.IRON_METAL);
  }

  // ID 54: NOTICE_BOARD
  {
    const { ox, oy } = getPos(54);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 22, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 6, 24, 18, PALETTE.WOOD_LIGHT);
    fillRect(ox + 6, oy + 8, 8, 6, '#ffffff');
    fillRect(ox + 16, oy + 10, 10, 8, PALETTE.CREAM_HIGHLIGHT);
  }

  // ID 55: MAILBOX_YELLOW
  {
    const { ox, oy } = getPos(55);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 4, 16, 24, PALETTE.POST_YELLOW);
    fillRect(ox + 10, oy + 2, 12, 4, PALETTE.POST_YELLOW);
    fillRect(ox + 9, oy + 4, 2, 22, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 11, oy + 8, 10, 2, PALETTE.STONE_DARKEST);
    fillRect(ox + 12, oy + 14, 8, 4, PALETTE.IRON_METAL);
    fillRect(ox + 14, oy + 15, 4, 2, PALETTE.POST_YELLOW);
  }

  // ID 56: PLANTER_FLOWERS
  {
    const { ox, oy } = getPos(56);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 14, 24, 16, PALETTE.WOOD_DARK);
    fillRect(ox + 6, oy + 8, 20, 8, PALETTE.GRASS_DARK);
    fillRect(ox + 8, oy + 6, 4, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 16, oy + 6, 4, 4, PALETTE.POST_YELLOW);
  }

  // ID 57: TRASH_BIN
  {
    const { ox, oy } = getPos(57);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 8, 16, 22, PALETTE.GRASS_DARK);
    fillRect(ox + 6, oy + 6, 20, 4, PALETTE.GRASS_BASE);
  }

  // ID 58: CAFE_MENU_BOARD
  {
    const { ox, oy } = getPos(58);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 4, 20, 24, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy + 6, 16, 20, PALETTE.STONE_DARKEST);
    fillRect(ox + 10, oy + 8, 12, 2, '#ffffff');
    fillRect(ox + 10, oy + 12, 10, 1, '#ffffff');
    fillRect(ox + 10, oy + 15, 12, 1, '#ffffff');
  }

  // ID 59: CHECKPOINT_SIGN
  {
    const { ox, oy } = getPos(59);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 16, 4, 16, PALETTE.IRON_METAL);
    fillRect(ox + 4, oy + 4, 24, 14, PALETTE.WATER_DEEP);
    fillRect(ox + 6, oy + 6, 20, 10, PALETTE.WATER_MID);
    fillRect(ox + 10, oy + 8, 12, 6, '#ffffff');
  }

  // ID 60: STREET_LAMP_GLOW
  {
    const { ox, oy } = getPos(60);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Soft radial light halo
    ctx.fillStyle = 'rgba(254, 240, 138, 0.15)';
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 8, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.3)';
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 8, 9, 0, Math.PI * 2);
    ctx.fill();

    // 2. Base pedestal & shaft
    fillRect(ox + 11, oy + 28, 10, 4, PALETTE.IRON_METAL);
    fillRect(ox + 12, oy + 28, 8, 1, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 14, oy + 12, 4, 16, PALETTE.IRON_METAL);
    fillRect(ox + 14, oy + 12, 1, 16, PALETTE.STONE_LIGHT);

    // 3. Ornate bracket & crossbar
    fillRect(ox + 9, oy + 13, 14, 2, PALETTE.IRON_METAL);
    fillRect(ox + 9, oy + 14, 2, 2, PALETTE.STONE_DARKEST);
    fillRect(ox + 21, oy + 14, 2, 2, PALETTE.STONE_DARKEST);

    // 4. Lantern housing collar & roof
    fillRect(ox + 10, oy + 10, 12, 2, PALETTE.IRON_METAL);
    fillRect(ox + 9, oy + 2, 14, 3, PALETTE.STONE_DARKEST);
    fillRect(ox + 15, oy, 2, 2, PALETTE.IRON_METAL);

    // 5. Glowing glass & filament
    fillRect(ox + 11, oy + 4, 10, 6, PALETTE.LIGHT_AMBER);
    fillRect(ox + 13, oy + 5, 6, 4, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 14, oy + 6, 4, 2, '#ffffff');
  }

  // ID 61: PUDDLE_WATER
  {
    const { ox, oy } = getPos(61);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Wet mud / stone rim
    ctx.fillStyle = PALETTE.STONE_DARKEST;
    ctx.beginPath();
    ctx.ellipse(ox + 16, oy + 16, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Main water body
    ctx.fillStyle = PALETTE.WATER_DEEP;
    ctx.beginPath();
    ctx.ellipse(ox + 16, oy + 16, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Water surface sheen & reflection
    ctx.fillStyle = PALETTE.WATER_SURFACE;
    ctx.beginPath();
    ctx.ellipse(ox + 15, oy + 15, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4. Ripple highlights and specular glints
    fillRect(ox + 10, oy + 14, 8, 1, PALETTE.WATER_FOAM);
    fillRect(ox + 14, oy + 17, 7, 1, PALETTE.WATER_FOAM);
    fillRect(ox + 9, oy + 13, 3, 1, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 18, oy + 15, 2, 1, '#ffffff');
  }

  // ID 62: FLOWER_BUSH_ROSE
  {
    const { ox, oy } = getPos(62);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Shrub foliage foundation
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    const lobes = [
      { cx: 16, cy: 17, r: 12 },
      { cx: 10, cy: 15, r: 9 },
      { cx: 22, cy: 15, r: 9 },
      { cx: 16, cy: 10, r: 9 },
      { cx: 12, cy: 22, r: 7 },
      { cx: 20, cy: 22, r: 7 }
    ];
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.cx, oy + lobe.cy, lobe.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Midtone foliage
    ctx.fillStyle = PALETTE.FOLIAGE_BASE;
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.cx, oy + lobe.cy - 2, lobe.r - 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Leaf highlights
    fillRect(ox + 8, oy + 8, 4, 3, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 18, oy + 7, 5, 3, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 13, oy + 12, 4, 2, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 7, oy + 16, 3, 2, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 21, oy + 16, 4, 2, PALETTE.FOLIAGE_LIGHT);

    // 4. Crimson roses & rosebuds
    const roses = [
      { rx: 9, ry: 10 },
      { rx: 20, ry: 9 },
      { rx: 14, ry: 16 },
      { rx: 7, ry: 19 },
      { rx: 23, ry: 18 }
    ];
    for (const r of roses) {
      fillRect(ox + r.rx, oy + r.ry, 5, 5, PALETTE.BRICK_DEEP_RED);
      fillRect(ox + r.rx + 1, oy + r.ry, 3, 4, PALETTE.GERMAN_RED);
      fillRect(ox + r.rx, oy + r.ry + 1, 5, 2, PALETTE.GERMAN_RED);
      fillRect(ox + r.rx + 1, oy + r.ry + 1, 2, 1, '#f87171');
      fillRect(ox + r.rx + 2, oy + r.ry + 2, 1, 1, PALETTE.POST_YELLOW_GLOW);
    }
  }

  // ID 63: CRATE_WOOD
  {
    const { ox, oy } = getPos(63);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Base timber body
    fillRect(ox + 3, oy + 3, 26, 26, PALETTE.WOOD_DARKEST);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.WOOD_BASE);

    // 2. Horizontal planks
    fillRect(ox + 4, oy + 4, 24, 8, PALETTE.WOOD_LIGHT);
    fillRect(ox + 4, oy + 12, 24, 1, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 13, 24, 8, PALETTE.WOOD_BASE);
    fillRect(ox + 4, oy + 21, 24, 1, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 22, 24, 6, PALETTE.WOOD_DARK);

    // 3. Outer framing borders
    fillRect(ox + 4, oy + 4, 24, 3, PALETTE.WOOD_LIGHTEST);
    fillRect(ox + 4, oy + 25, 24, 3, PALETTE.WOOD_DARKEST);
    fillRect(ox + 4, oy + 4, 3, 24, PALETTE.WOOD_LIGHTEST);
    fillRect(ox + 25, oy + 4, 3, 24, PALETTE.WOOD_DARKEST);

    // 4. Diagonal cross-brace slats
    for (let d = 0; d < 18; d++) {
      fillRect(ox + 6 + d, oy + 6 + d, 2, 2, PALETTE.WOOD_LIGHT);
      fillRect(ox + 6 + d, oy + 24 - d, 2, 2, PALETTE.WOOD_BASE);
    }

    // 5. Reinforced metal corner brackets & rivets
    fillRect(ox + 4, oy + 4, 6, 2, PALETTE.IRON_METAL);
    fillRect(ox + 4, oy + 6, 2, 4, PALETTE.IRON_METAL);
    fillRect(ox + 5, oy + 5, 1, 1, PALETTE.STONE_LIGHTEST);

    fillRect(ox + 22, oy + 4, 6, 2, PALETTE.IRON_METAL);
    fillRect(ox + 26, oy + 6, 2, 4, PALETTE.IRON_METAL);
    fillRect(ox + 26, oy + 5, 1, 1, PALETTE.STONE_LIGHTEST);

    fillRect(ox + 4, oy + 26, 6, 2, PALETTE.IRON_METAL);
    fillRect(ox + 4, oy + 22, 2, 4, PALETTE.IRON_METAL);
    fillRect(ox + 5, oy + 26, 1, 1, PALETTE.STONE_LIGHTEST);

    fillRect(ox + 22, oy + 26, 6, 2, PALETTE.IRON_METAL);
    fillRect(ox + 26, oy + 22, 2, 4, PALETTE.IRON_METAL);
    fillRect(ox + 26, oy + 26, 1, 1, PALETTE.STONE_LIGHTEST);
  }

  // ID 64: BARREL_WOOD
  {
    const { ox, oy } = getPos(64);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Barrel silhouette shadow & dark outline
    fillRect(ox + 6, oy + 5, 20, 24, PALETTE.WOOD_DARKEST);
    fillRect(ox + 4, oy + 9, 24, 16, PALETTE.WOOD_DARKEST);

    // 2. Oak staves body
    fillRect(ox + 7, oy + 6, 18, 22, PALETTE.WOOD_BASE);
    fillRect(ox + 5, oy + 10, 22, 14, PALETTE.WOOD_BASE);

    // 3. Vertical staves & highlights
    fillRect(ox + 7, oy + 6, 4, 22, PALETTE.WOOD_LIGHT);
    fillRect(ox + 13, oy + 6, 6, 22, PALETTE.WOOD_LIGHTEST);
    fillRect(ox + 21, oy + 6, 4, 22, PALETTE.WOOD_DARK);
    // Stave seams
    fillRect(ox + 10, oy + 7, 1, 20, PALETTE.WOOD_DARKEST);
    fillRect(ox + 15, oy + 7, 1, 20, PALETTE.WOOD_DARKEST);
    fillRect(ox + 20, oy + 7, 1, 20, PALETTE.WOOD_DARKEST);

    // 4. Iron binding hoops
    const hoopRows = [7, 14, 23];
    for (const hy of hoopRows) {
      const hw = (hy === 14) ? 24 : 20;
      const hx = (hy === 14) ? 4 : 6;
      fillRect(ox + hx, oy + hy, hw, 2, PALETTE.IRON_METAL);
      fillRect(ox + hx + 1, oy + hy, 3, 1, PALETTE.STONE_LIGHTEST);
      fillRect(ox + hx + 8, oy + hy, 1, 1, PALETTE.STONE_DARKEST);
      fillRect(ox + hx + 16, oy + hy, 1, 1, PALETTE.STONE_DARKEST);
    }

    // 5. Top lid & bung stopper
    fillRect(ox + 8, oy + 4, 16, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 9, oy + 4, 14, 1, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 15, oy + 17, 3, 2, PALETTE.WOOD_DARKEST);
    fillRect(ox + 16, oy + 17, 1, 1, PALETTE.WOOD_BLONDE);
  }

  // ID 65: CLOCK_TOWER_FACE
  {
    const { ox, oy } = getPos(65);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Ornate outer bezel & stone housing
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.STONE_DARKEST);
    fillRect(ox + 3, oy + 3, 26, 26, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.STONE_DARKEST);

    // 2. Cream/Ivory enamel dial face
    ctx.fillStyle = PALETTE.PLASTER_LIGHT;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 11, 0, Math.PI * 2);
    ctx.fill();

    // Inner dial rim
    ctx.strokeStyle = PALETTE.STONE_DARK;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 3. Hour markers (12, 3, 6, 9 and diagonals)
    // 12 o'clock
    fillRect(ox + 15, oy + 7, 2, 3, PALETTE.STONE_DARKEST);
    // 6 o'clock
    fillRect(ox + 15, oy + 22, 2, 3, PALETTE.STONE_DARKEST);
    // 3 o'clock
    fillRect(ox + 22, oy + 15, 3, 2, PALETTE.STONE_DARKEST);
    // 9 o'clock
    fillRect(ox + 7, oy + 15, 3, 2, PALETTE.STONE_DARKEST);
    // Diagonal dot markers
    fillRect(ox + 20, oy + 10, 1, 1, PALETTE.STONE_DARKEST);
    fillRect(ox + 20, oy + 21, 1, 1, PALETTE.STONE_DARKEST);
    fillRect(ox + 11, oy + 21, 1, 1, PALETTE.STONE_DARKEST);
    fillRect(ox + 11, oy + 10, 1, 1, PALETTE.STONE_DARKEST);

    // 4. Clock hands (Classic 10:10 pose)
    fillRect(ox + 12, oy + 12, 4, 2, PALETTE.STONE_DARKEST);
    fillRect(ox + 13, oy + 13, 3, 3, PALETTE.STONE_DARKEST);
    fillRect(ox + 16, oy + 11, 2, 5, PALETTE.STONE_DARKEST);
    fillRect(ox + 18, oy + 10, 3, 2, PALETTE.STONE_DARKEST);
    fillRect(ox + 15, oy + 15, 2, 2, PALETTE.POST_YELLOW);

    // 5. Glass lens specular reflection streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(ox + 9, oy + 9);
    ctx.lineTo(ox + 15, oy + 9);
    ctx.lineTo(ox + 9, oy + 15);
    ctx.closePath();
    ctx.fill();
  }

  // ---------------------------------------------------------------------------
  // 4. Overhead Canopy Layer: Legacy & Rustic (IDs 70–82)
  // ---------------------------------------------------------------------------

  // ID 70: TREE_CANOPY_OAK
  {
    const { ox, oy } = getPos(70);
    ctx.clearRect(ox, oy, 32, 32);

    // 1. Deepest shadow foundation (Organic scalloped dome base)
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    const lobes = [
      { cx: 16, cy: 16, r: 14 },
      { cx: 10, cy: 12, r: 9 },
      { cx: 22, cy: 12, r: 9 },
      { cx: 8,  cy: 18, r: 8 },
      { cx: 24, cy: 18, r: 8 },
      { cx: 12, cy: 23, r: 7 },
      { cx: 20, cy: 23, r: 7 },
      { cx: 16, cy: 8,  r: 8 }
    ];
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.cx, oy + lobe.cy, lobe.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Midtone base green body (offset slightly NW towards sun: -1, -1)
    ctx.fillStyle = PALETTE.GRASS_DARK;
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.cx - 1, oy + lobe.cy - 1, Math.max(1, lobe.r - 2), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Vibrant sunlit leaf clusters (upper-left halves of lobes)
    ctx.fillStyle = PALETTE.GRASS_BASE;
    for (const lobe of lobes) {
      ctx.beginPath();
      ctx.arc(ox + lobe.cx - 2, oy + lobe.cy - 2, Math.max(1, lobe.r - 4), 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Sunlit highlight rims & leaf tufts (NW highlight)
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    const sunTufts = [
      { x: 12, y: 7,  r: 4 },
      { x: 7,  y: 11, r: 4 },
      { x: 18, y: 8,  r: 4 },
      { x: 14, y: 14, r: 5 },
      { x: 8,  y: 16, r: 3 },
      { x: 21, y: 13, r: 4 },
      { x: 16, y: 19, r: 3 }
    ];
    for (const tuft of sunTufts) {
      ctx.beginPath();
      ctx.arc(ox + tuft.x, oy + tuft.y, tuft.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Specular leaf tip flecks
    fillRect(ox + 11, oy + 5,  2, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 15, oy + 6,  2, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 6,  oy + 10, 2, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 13, oy + 12, 3, 2, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 19, oy + 11, 2, 2, PALETTE.GRASS_LIGHTEST);

    // 6. Bayer 2x2 dithering on shadow crevice transitions
    fillRect(ox + 21, oy + 21, 1, 1, PALETTE.GRASS_DARKEST);
    fillRect(ox + 23, oy + 20, 1, 1, PALETTE.GRASS_DARKEST);
    fillRect(ox + 22, oy + 22, 2, 2, PALETTE.GRASS_DARKEST);
    fillRect(ox + 13, oy + 26, 2, 2, PALETTE.GRASS_DARKEST);
    fillRect(ox + 18, oy + 26, 3, 2, PALETTE.GRASS_DARKEST);
  }

  // ID 71: TREE_CANOPY_PINE
  {
    const { ox, oy } = getPos(71);
    ctx.clearRect(ox, oy, 32, 32);

    // 4 Tiered Drooping Needle Boughs (Top to Bottom)
    const tiers = [
      { topY: 2,  botY: 10, leftX: 10, rightX: 22, peakX: 16 },
      { topY: 7,  botY: 16, leftX: 7,  rightX: 25, peakX: 16 },
      { topY: 13, botY: 23, leftX: 4,  rightX: 28, peakX: 16 },
      { topY: 19, botY: 30, leftX: 2,  rightX: 30, peakX: 16 }
    ];

    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      // Deepest shadow base under bough
      ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
      ctx.beginPath();
      ctx.moveTo(ox + t.peakX, oy + t.topY);
      ctx.lineTo(ox + t.rightX, oy + t.botY);
      ctx.lineTo(ox + t.leftX, oy + t.botY);
      ctx.closePath();
      ctx.fill();

      // Dark evergreen body
      ctx.fillStyle = PALETTE.GRASS_DARKEST;
      ctx.beginPath();
      ctx.moveTo(ox + t.peakX - 1, oy + t.topY + 1);
      ctx.lineTo(ox + t.rightX - 2, oy + t.botY - 1);
      ctx.lineTo(ox + t.leftX + 1, oy + t.botY - 1);
      ctx.closePath();
      ctx.fill();

      // Midtone green needle layer
      ctx.fillStyle = PALETTE.GRASS_DARK;
      ctx.beginPath();
      ctx.moveTo(ox + t.peakX - 1, oy + t.topY + 2);
      ctx.lineTo(ox + t.peakX + (t.rightX - t.peakX) / 2, oy + t.botY - 2);
      ctx.lineTo(ox + t.leftX + 2, oy + t.botY - 2);
      ctx.closePath();
      ctx.fill();

      // Sunlit needle tips on West/NW slope
      ctx.fillStyle = PALETTE.FOLIAGE_LIGHT;
      ctx.beginPath();
      ctx.moveTo(ox + t.peakX - 1, oy + t.topY + 2);
      ctx.lineTo(ox + t.peakX - 1, oy + t.botY - 4);
      ctx.lineTo(ox + t.leftX + 3, oy + t.botY - 2);
      ctx.closePath();
      ctx.fill();

      // Jagged needle fringe along bottom
      for (let nx = t.leftX + 2; nx < t.rightX - 2; nx += 3) {
        fillRect(ox + nx, oy + t.botY - 1, 2, 2, PALETTE.GRASS_DARKEST);
      }
    }

    // Hanging pinecone accents on lower boughs
    fillRect(ox + 8,  oy + 22, 2, 3, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 22, oy + 22, 2, 3, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 12, oy + 28, 2, 3, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 18, oy + 28, 2, 3, PALETTE.WOOD_CHESTNUT);
  }

  // ID 72: ROOF_EAVES_TERRACOTTA
  {
    const { ox, oy } = getPos(72);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox, oy, 32, 16, PALETTE.CLAY_BASE);
    fillRect(ox, oy + 16, 32, 4, PALETTE.WOOD_DARK);
    for (let x = 0; x < 32; x += 8) {
      fillRect(ox + x + 2, oy + 20, 4, 3, PALETTE.CLAY_LIGHT);
    }
  }

  // ID 73: AWNING_CAFE_STRIPED
  {
    const { ox, oy } = getPos(73);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.GERMAN_RED : '#ffffff';
      ctx.fillRect(ox + x, oy, 8, 28);
      ctx.fillStyle = (x % 16 === 0) ? '#7f1d1d' : '#cbd5e1';
      ctx.fillRect(ox + x, oy + 28, 8, 4);
    }
  }

  // ID 74: CANOPY_TENT_MARKET
  {
    const { ox, oy } = getPos(74);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.WATER_MID : '#ffffff';
      ctx.fillRect(ox + x, oy, 8, 28);
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.WATER_DEEP : '#cbd5e1';
      ctx.fillRect(ox + x, oy + 28, 8, 4);
    }
  }

  // ID 75: TREE_OAK_CANOPY_TL
  {
    const { ox, oy } = getPos(75);
    ctx.clearRect(ox, oy, 32, 32);
    // Deep shadow base quadrant
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 30, oy + 30, 26, 0, Math.PI * 2);
    ctx.fill();
    // Midtone body
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 28, oy + 28, 24, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit lobes
    ctx.fillStyle = PALETTE.GRASS_BASE;
    const lobes = [
      { x: 14, y: 14, r: 10 },
      { x: 22, y: 10, r: 8 },
      { x: 10, y: 22, r: 8 },
      { x: 26, y: 20, r: 9 }
    ];
    for (const l of lobes) {
      ctx.beginPath();
      ctx.arc(ox + l.x, oy + l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // High-intensity NW sun highlights
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    for (const l of lobes) {
      ctx.beginPath();
      ctx.arc(ox + l.x - 2, oy + l.y - 2, Math.max(1, l.r - 3), 0, Math.PI * 2);
      ctx.fill();
    }
    fillRect(ox + 8,  oy + 8,  4, 3, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 16, oy + 6,  3, 2, PALETTE.GRASS_LIGHTEST);
  }

  // ID 76: TREE_OAK_CANOPY_TR
  {
    const { ox, oy } = getPos(76);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 2, oy + 30, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 2, oy + 28, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_BASE;
    const lobes = [
      { x: 18, y: 14, r: 10 },
      { x: 10, y: 10, r: 8 },
      { x: 22, y: 22, r: 8 },
      { x: 6,  y: 20, r: 9 }
    ];
    for (const l of lobes) {
      ctx.beginPath();
      ctx.arc(ox + l.x, oy + l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    fillRect(ox + 8,  oy + 6, 4, 3, PALETTE.GRASS_LIGHT);
    fillRect(ox + 16, oy + 8, 4, 2, PALETTE.GRASS_LIGHTEST);
  }

  // ID 77: TREE_OAK_CANOPY_BL
  {
    const { ox, oy } = getPos(77);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 30, oy + 2, 26, 0, Math.PI * 2);
    ctx.fill();
    // Branch glimpse
    fillRect(ox + 20, oy + 16, 6, 8, PALETTE.WOOD_DARK);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 12, oy + 16, 9, 0, Math.PI * 2);
    ctx.arc(ox + 18, oy + 22, 7, 0, Math.PI * 2);
    ctx.arc(ox + 8,  oy + 24, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_BASE;
    fillRect(ox + 6,  oy + 14, 5, 4, PALETTE.GRASS_BASE);
    fillRect(ox + 14, oy + 18, 5, 4, PALETTE.GRASS_LIGHT);
  }

  // ID 78: TREE_OAK_CANOPY_BR
  {
    const { ox, oy } = getPos(78);
    ctx.clearRect(ox, oy, 32, 32);
    // Deep core shadow
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 2, oy + 2, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 14, oy + 14, 9, 0, Math.PI * 2);
    ctx.arc(ox + 22, oy + 18, 7, 0, Math.PI * 2);
    ctx.arc(ox + 12, oy + 24, 7, 0, Math.PI * 2);
    ctx.fill();
    // Branch silhouette
    fillRect(ox + 4, oy + 14, 5, 8, PALETTE.WOOD_DARKEST);
  }

  // ID 79: TREE_PINE_CANOPY_TL
  {
    const { ox, oy } = getPos(79);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 30, oy + 2);
    ctx.lineTo(ox + 32, oy + 32);
    ctx.lineTo(ox + 2,  oy + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 28, oy + 4);
    ctx.lineTo(ox + 32, oy + 30);
    ctx.lineTo(ox + 4,  oy + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.FOLIAGE_LIGHT;
    fillRect(ox + 10, oy + 18, 6, 2, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 16, oy + 10, 6, 2, PALETTE.FOLIAGE_LIGHT);
  }

  // ID 80: TREE_PINE_CANOPY_TR
  {
    const { ox, oy } = getPos(80);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 2,  oy + 2);
    ctx.lineTo(ox + 30, oy + 32);
    ctx.lineTo(ox + 0,  oy + 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 4,  oy + 4);
    ctx.lineTo(ox + 28, oy + 30);
    ctx.lineTo(ox + 0,  oy + 30);
    ctx.closePath();
    ctx.fill();
    // Pinecone
    fillRect(ox + 12, oy + 20, 3, 4, PALETTE.WOOD_CHESTNUT);
  }

  // ID 81: ROOF_EAVES_SLATE
  {
    const { ox, oy } = getPos(81);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox, oy, 32, 16, PALETTE.STONE_DARKEST);
    fillRect(ox, oy + 16, 32, 4, PALETTE.STONE_DARK);
    for (let x = 0; x < 32; x += 8) {
      fillRect(ox + x + 2, oy + 20, 4, 3, PALETTE.STONE_LIGHT);
    }
  }

  // ID 82: AWNING_BAKERY_GOLD
  {
    const { ox, oy } = getPos(82);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.GERMAN_GOLD : PALETTE.POST_YELLOW;
      ctx.fillRect(ox + x, oy, 8, 28);
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.CAR_ORANGE : PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(ox + x, oy + 28, 8, 4);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Modern City & Road Network (IDs 100–124)
  // ---------------------------------------------------------------------------

  // ID 100: ROAD_ASPHALT_PLAIN
  {
    const { ox, oy, col, row } = getPos(100);
    const rng = createPRNG(col * 401 + row * 607 + 100);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    ctx.fillStyle = PALETTE.ASPHALT_DARK;
    for (let i = 0; i < 20; i++) {
      ctx.fillRect(ox + Math.floor(rng() * 31), oy + Math.floor(rng() * 31), 1, 1);
    }
    ctx.fillStyle = PALETTE.ASPHALT_MID;
    for (let i = 0; i < 15; i++) {
      ctx.fillRect(ox + Math.floor(rng() * 31), oy + Math.floor(rng() * 31), 1, 1);
    }
  }

  // ID 101: ROAD_LANE_H_DASHED
  {
    const { ox, oy } = getPos(101);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    // Dashed center line
    fillRect(ox + 0, oy + 15, 8, 2, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox + 16, oy + 15, 8, 2, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 102: ROAD_LANE_V_DASHED
  {
    const { ox, oy } = getPos(102);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 15, oy + 0, 2, 8, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox + 15, oy + 16, 2, 8, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 103: ROAD_LANE_H_SOLID
  {
    const { ox, oy } = getPos(103);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox, oy + 2, 32, 2, PALETTE.ROAD_PAINT_WHITE);
  }

  // ID 104: ROAD_LANE_V_SOLID
  {
    const { ox, oy } = getPos(104);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 2, oy, 2, 32, PALETTE.ROAD_PAINT_WHITE);
  }

  // ID 105: ROAD_LANE_DOUBLE_YELLOW_H
  {
    const { ox, oy } = getPos(105);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox, oy + 14, 32, 1, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox, oy + 17, 32, 1, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 106: ROAD_LANE_DOUBLE_YELLOW_V
  {
    const { ox, oy } = getPos(106);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 14, oy, 1, 32, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox + 17, oy, 1, 32, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 107: ROAD_INTERSECTION_4WAY
  {
    const { ox, oy } = getPos(107);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 14, oy + 14, 4, 4, PALETTE.ASPHALT_DARK);
  }

  // ID 108..111: T-Junctions
  {
    // North
    const p108 = getPos(108);
    fillRect(p108.ox, p108.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p108.ox + 15, p108.oy, 2, 16, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(p108.ox, p108.oy + 15, 32, 2, PALETTE.ROAD_PAINT_YELLOW);

    // South
    const p109 = getPos(109);
    fillRect(p109.ox, p109.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p109.ox + 15, p109.oy + 16, 2, 16, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(p109.ox, p109.oy + 15, 32, 2, PALETTE.ROAD_PAINT_YELLOW);

    // East
    const p110 = getPos(110);
    fillRect(p110.ox, p110.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p110.ox + 16, p110.oy + 15, 16, 2, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(p110.ox + 15, p110.oy, 2, 32, PALETTE.ROAD_PAINT_YELLOW);

    // West
    const p111 = getPos(111);
    fillRect(p111.ox, p111.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p111.ox, p111.oy + 15, 16, 2, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(p111.ox + 15, p111.oy, 2, 32, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 112: ROAD_ZEBRA_CROSSING_H
  {
    const { ox, oy } = getPos(112);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    for (let y = 3; y < 32; y += 8) {
      fillRect(ox + 2, oy + y, 28, 5, PALETTE.ROAD_PAINT_WHITE);
    }
  }

  // ID 113: ROAD_ZEBRA_CROSSING_V
  {
    const { ox, oy } = getPos(113);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    for (let x = 3; x < 32; x += 8) {
      fillRect(ox + x, oy + 2, 5, 28, PALETTE.ROAD_PAINT_WHITE);
    }
  }

  // ID 114..117: Road Corners
  {
    const p114 = getPos(114); // NE
    fillRect(p114.ox, p114.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p114.ox + 24, p114.oy, 8, 8, PALETTE.CONCRETE_BASE);

    const p115 = getPos(115); // NW
    fillRect(p115.ox, p115.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p115.ox, p115.oy, 8, 8, PALETTE.CONCRETE_BASE);

    const p116 = getPos(116); // SE
    fillRect(p116.ox, p116.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p116.ox + 24, p116.oy + 24, 8, 8, PALETTE.CONCRETE_BASE);

    const p117 = getPos(117); // SW
    fillRect(p117.ox, p117.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p117.ox, p117.oy + 24, 8, 8, PALETTE.CONCRETE_BASE);
  }

  // ID 118: ROAD_MANHOLE_COVER
  {
    const { ox, oy } = getPos(118);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.CONCRETE_DARK;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    for (let a = 0; a < 8; a++) {
      const angle = (a * Math.PI) / 4;
      const x = Math.round(16 + Math.cos(angle) * 6);
      const y = Math.round(16 + Math.sin(angle) * 6);
      ctx.fillRect(ox + x - 1, oy + y - 1, 2, 2);
    }
  }

  // ID 119: ROAD_STORM_DRAIN
  {
    const { ox, oy } = getPos(119);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 4, oy + 6, 24, 20, PALETTE.ASPHALT_DARKEST);
    for (let x = 6; x < 28; x += 3) {
      fillRect(ox + x, oy + 8, 1, 16, PALETTE.CONCRETE_DARK);
    }
  }

  // ID 120..122: Traffic Arrows
  {
    // Straight
    const p120 = getPos(120);
    fillRect(p120.ox, p120.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p120.ox + 14, p120.oy + 10, 4, 16, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p120.ox + 12, p120.oy + 8, 8, 2, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p120.ox + 10, p120.oy + 10, 12, 2, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p120.ox + 15, p120.oy + 5, 2, 3, PALETTE.ROAD_PAINT_WHITE);

    // Left
    const p121 = getPos(121);
    fillRect(p121.ox, p121.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p121.ox + 14, p121.oy + 14, 4, 12, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p121.ox + 8, p121.oy + 10, 10, 4, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p121.ox + 6, p121.oy + 8, 4, 8, PALETTE.ROAD_PAINT_WHITE);

    // Right
    const p122 = getPos(122);
    fillRect(p122.ox, p122.oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(p122.ox + 14, p122.oy + 14, 4, 12, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p122.ox + 14, p122.oy + 10, 10, 4, PALETTE.ROAD_PAINT_WHITE);
    fillRect(p122.ox + 22, p122.oy + 8, 4, 8, PALETTE.ROAD_PAINT_WHITE);
  }

  // ID 123: ROAD_BUS_LANE
  {
    const { ox, oy } = getPos(123);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    // "BUS"
    fillRect(ox + 6, oy + 8, 6, 16, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox + 8, oy + 10, 3, 4, PALETTE.ASPHALT_BASE);
    fillRect(ox + 8, oy + 18, 3, 4, PALETTE.ASPHALT_BASE);
    fillRect(ox + 14, oy + 8, 5, 16, PALETTE.ROAD_PAINT_YELLOW);
    fillRect(ox + 16, oy + 8, 1, 13, PALETTE.ASPHALT_BASE);
    fillRect(ox + 21, oy + 8, 5, 16, PALETTE.ROAD_PAINT_YELLOW);
  }

  // ID 124: ROAD_SPEED_BUMP
  {
    const { ox, oy } = getPos(124);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_BASE);
    fillRect(ox + 2, oy + 8, 28, 16, PALETTE.ASPHALT_DARK);
    for (let x = 4; x < 28; x += 6) {
      fillRect(ox + x, oy + 10, 3, 12, PALETTE.POST_YELLOW);
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Sidewalks & Street Furniture (IDs 130–149)
  // ---------------------------------------------------------------------------

  // ID 130: SIDEWALK_CONCRETE_SLAB
  {
    const { ox, oy } = getPos(130);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_BASE);
    // Slab grid lines
    fillRect(ox, oy + 15, 32, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox + 15, oy, 1, 32, PALETTE.CONCRETE_DARK);
    // Specular top highlight
    fillRect(ox + 1, oy + 1, 14, 1, PALETTE.SIDEWALK_LIGHT);
    fillRect(ox + 17, oy + 1, 14, 1, PALETTE.SIDEWALK_LIGHT);
  }

  // ID 131..134: Curbs
  {
    const p131 = getPos(131); // Top
    fillRect(p131.ox, p131.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p131.ox, p131.oy, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p131.ox, p131.oy + 4, 32, 1, PALETTE.SIDEWALK_LIGHT);

    const p132 = getPos(132); // Bottom
    fillRect(p132.ox, p132.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p132.ox, p132.oy + 28, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p132.ox, p132.oy + 27, 32, 1, PALETTE.SIDEWALK_LIGHT);

    const p133 = getPos(133); // Left
    fillRect(p133.ox, p133.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p133.ox, p133.oy, 4, 32, PALETTE.CONCRETE_DARK);
    fillRect(p133.ox + 4, p133.oy, 1, 32, PALETTE.SIDEWALK_LIGHT);

    const p134 = getPos(134); // Right
    fillRect(p134.ox, p134.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p134.ox + 28, p134.oy, 4, 32, PALETTE.CONCRETE_DARK);
    fillRect(p134.ox + 27, p134.oy, 1, 32, PALETTE.SIDEWALK_LIGHT);
  }

  // ID 135..138: Curb Corners
  {
    const p135 = getPos(135);
    fillRect(p135.ox, p135.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p135.ox, p135.oy, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p135.ox, p135.oy, 4, 32, PALETTE.CONCRETE_DARK);

    const p136 = getPos(136);
    fillRect(p136.ox, p136.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p136.ox, p136.oy, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p136.ox + 28, p136.oy, 4, 32, PALETTE.CONCRETE_DARK);

    const p137 = getPos(137);
    fillRect(p137.ox, p137.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p137.ox, p137.oy + 28, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p137.ox, p137.oy, 4, 32, PALETTE.CONCRETE_DARK);

    const p138 = getPos(138);
    fillRect(p138.ox, p138.oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(p138.ox, p138.oy + 28, 32, 4, PALETTE.CONCRETE_DARK);
    fillRect(p138.ox + 28, p138.oy, 4, 32, PALETTE.CONCRETE_DARK);
  }

  // ID 139: SIDEWALK_TACTILE_PAVING
  {
    const { ox, oy } = getPos(139);
    fillRect(ox, oy, 32, 32, PALETTE.POST_YELLOW);
    for (let y = 4; y < 32; y += 9) {
      for (let x = 4; x < 32; x += 9) {
        fillRect(ox + x, oy + y, 4, 4, PALETTE.ROAD_PAINT_YELLOW);
        fillRect(ox + x, oy + y, 4, 1, PALETTE.POST_YELLOW_GLOW);
        fillRect(ox + x, oy + y + 3, 4, 1, PALETTE.WOOD_CHESTNUT);
      }
    }
  }

  // ID 140: TRAFFIC_LIGHT_POLE
  {
    const { ox, oy } = getPos(140);
    ctx.clearRect(ox, oy, 32, 32);
    // Pole
    fillRect(ox + 14, oy + 12, 4, 20, PALETTE.CONCRETE_DARK);
    // Housing
    fillRect(ox + 10, oy + 2, 12, 18, PALETTE.IRON_METAL);
    // Lights (Red, Amber, Green)
    fillRect(ox + 13, oy + 4, 6, 4, PALETTE.TRAFFIC_RED);
    fillRect(ox + 13, oy + 9, 6, 4, PALETTE.LIGHT_AMBER);
    fillRect(ox + 13, oy + 14, 6, 4, PALETTE.TRAFFIC_GREEN);
  }

  // ID 141: PEDESTRIAN_SIGNAL_POST
  {
    const { ox, oy } = getPos(141);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 14, 4, 18, PALETTE.CONCRETE_DARK);
    fillRect(ox + 11, oy + 4, 10, 14, PALETTE.IRON_METAL);
    // Red standing figure / Green walking
    fillRect(ox + 14, oy + 6, 4, 4, PALETTE.TRAFFIC_RED);
    fillRect(ox + 14, oy + 12, 4, 4, PALETTE.TRAFFIC_GREEN);
  }

  // ID 142: STREET_LAMP_MODERN_LED
  {
    const { ox, oy } = getPos(142);
    ctx.clearRect(ox, oy, 32, 32);
    // Arched Pole
    fillRect(ox + 14, oy + 8, 4, 24, PALETTE.SIDEWALK_BASE);
    fillRect(ox + 10, oy + 2, 12, 6, PALETTE.CONCRETE_DARK);
    fillRect(ox + 12, oy + 5, 8, 3, PALETTE.LIGHT_AMBER);
    fillRect(ox + 13, oy + 6, 6, 2, '#ffffff');
  }

  // ID 143: BOLLARD_STREET_IRON
  {
    const { ox, oy } = getPos(143);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 12, oy + 12, 8, 20, PALETTE.IRON_METAL);
    fillRect(ox + 11, oy + 10, 10, 3, PALETTE.IRON_METAL);
    fillRect(ox + 12, oy + 16, 8, 3, PALETTE.ROAD_PAINT_WHITE);
  }

  // ID 144: BUS_STOP_SHELTER
  {
    const { ox, oy } = getPos(144);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 4, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 2, oy + 6, 2, 24, PALETTE.IRON_METAL);
    fillRect(ox + 28, oy + 6, 2, 24, PALETTE.IRON_METAL);
    fillRect(ox + 4, oy + 6, 24, 16, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 6, oy + 20, 20, 4, PALETTE.WOOD_BASE);
  }

  // ID 145: BICYCLE_RACK_COMMUTER
  {
    const { ox, oy } = getPos(145);
    ctx.clearRect(ox, oy, 32, 32);
    // U-rack
    fillRect(ox + 6, oy + 10, 4, 20, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 22, oy + 10, 4, 20, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 6, oy + 10, 20, 3, PALETTE.STONE_LIGHTEST);
    // Bicycle silhouette
    fillRect(ox + 10, oy + 14, 12, 8, PALETTE.CAR_NAVY);
    ctx.fillStyle = PALETTE.IRON_METAL;
    ctx.beginPath();
    ctx.arc(ox + 8, oy + 24, 4, 0, Math.PI * 2);
    ctx.arc(ox + 24, oy + 24, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // ID 146: URBAN_TREE_GRATE
  {
    const { ox, oy } = getPos(146);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_BASE);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.ASPHALT_DARKEST);
    for (let i = 6; i < 28; i += 4) {
      fillRect(ox + i, oy + 4, 1, 24, PALETTE.CONCRETE_DARK);
      fillRect(ox + 4, oy + i, 24, 1, PALETTE.CONCRETE_DARK);
    }
    // Sapling trunk
    fillRect(ox + 13, oy + 8, 6, 16, PALETTE.WOOD_DARK);
    fillRect(ox + 10, oy + 4, 12, 8, PALETTE.FOLIAGE_BASE);
  }

  // ID 147: RECYCLING_STATION_GERMAN
  {
    const { ox, oy } = getPos(147);
    ctx.clearRect(ox, oy, 32, 32);
    // 3 bins: Green (Glas), Blue (Papier), Black (Restmüll)
    fillRect(ox + 3, oy + 8, 7, 22, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 12, oy + 8, 7, 22, PALETTE.DENIM_BLUE);
    fillRect(ox + 21, oy + 8, 7, 22, PALETTE.IRON_METAL);
  }

  // ID 148: FIRE_HYDRANT_MODERN
  {
    const { ox, oy } = getPos(148);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 12, oy + 8, 8, 22, PALETTE.GERMAN_RED);
    fillRect(ox + 10, oy + 6, 12, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 8, oy + 14, 4, 4, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 20, oy + 14, 4, 4, PALETTE.STONE_LIGHTEST);
  }

  // ID 149: PARKING_METER
  {
    const { ox, oy } = getPos(149);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 16, 4, 16, PALETTE.CONCRETE_DARK);
    fillRect(ox + 10, oy + 4, 12, 14, PALETTE.ASPHALT_MID);
    fillRect(ox + 12, oy + 6, 8, 5, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 12, oy + 13, 8, 2, PALETTE.DENIM_BLUE);
  }

  // ---------------------------------------------------------------------------
  // 7. Modern Building Facades & Storefronts (IDs 160–173)
  // ---------------------------------------------------------------------------

  // ID 160: FACADE_MODERN_GLASS
  {
    const { ox, oy } = getPos(160);
    fillRect(ox, oy, 32, 32, PALETTE.GLASS_TINT_DEEP);
    for (let y = 0; y < 32; y += 8) {
      fillRect(ox, oy + y, 32, 1, PALETTE.IRON_METAL);
    }
    for (let x = 0; x < 32; x += 8) {
      fillRect(ox + x, oy, 1, 32, PALETTE.IRON_METAL);
    }
    fillRect(ox + 4, oy + 4, 6, 2, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 12, oy + 12, 6, 2, PALETTE.GLASS_SPECULAR);
  }

  // ID 161: FACADE_CONCRETE_PANEL
  {
    const { ox, oy } = getPos(161);
    fillRect(ox, oy, 32, 32, PALETTE.STUCCO_COOL_GREY);
    fillRect(ox, oy, 32, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox, oy + 31, 32, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox, oy, 1, 32, PALETTE.CONCRETE_DARK);
    fillRect(ox + 31, oy, 1, 32, PALETTE.CONCRETE_DARK);
  }

  // ID 162: STOREFRONT_GLASS_WINDOW
  {
    const { ox, oy } = getPos(162);
    fillRect(ox, oy, 32, 32, PALETTE.IRON_METAL);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.LIGHT_AMBER);
    fillRect(ox + 4, oy + 16, 24, 12, PALETTE.WOOD_BASE);
    fillRect(ox + 4, oy + 4, 10, 4, PALETTE.GLASS_SPECULAR);
  }

  // ID 163: STOREFRONT_DOOR_AUTOMATIC
  {
    const { ox, oy } = getPos(163);
    fillRect(ox, oy, 32, 32, PALETTE.IRON_METAL);
    fillRect(ox + 2, oy + 4, 13, 28, PALETTE.GLASS_TINT_MID);
    fillRect(ox + 17, oy + 4, 13, 28, PALETTE.GLASS_TINT_MID);
    fillRect(ox + 8, oy + 16, 2, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 22, oy + 16, 2, 6, PALETTE.STONE_LIGHTEST);
  }

  // ID 164..169: Neon Signs
  {
    // Café Neon
    const p164 = getPos(164);
    fillRect(p164.ox, p164.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p164.ox + 4, p164.oy + 8, 24, 16, PALETTE.IRON_METAL);
    fillRect(p164.ox + 6, p164.oy + 10, 20, 12, PALETTE.NEON_CYAN);
    fillRect(p164.ox + 8, p164.oy + 12, 16, 8, '#ffffff');

    // Bakery Neon
    const p165 = getPos(165);
    fillRect(p165.ox, p165.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p165.ox + 4, p165.oy + 8, 24, 16, PALETTE.IRON_METAL);
    fillRect(p165.ox + 6, p165.oy + 10, 20, 12, PALETTE.LIGHT_AMBER);
    fillRect(p165.ox + 10, p165.oy + 13, 12, 6, PALETTE.WOOD_BASE);

    // Supermarket Neon
    const p166 = getPos(166);
    fillRect(p166.ox, p166.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p166.ox + 4, p166.oy + 8, 24, 16, PALETTE.IRON_METAL);
    fillRect(p166.ox + 6, p166.oy + 10, 20, 12, PALETTE.TRAFFIC_GREEN);

    // Rathaus Civic Sign
    const p167 = getPos(167);
    fillRect(p167.ox, p167.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p167.ox + 4, p167.oy + 6, 24, 20, PALETTE.WOOD_WALNUT);
    fillRect(p167.ox + 6, p167.oy + 8, 20, 16, PALETTE.GERMAN_GOLD);

    // Airport Terminal Sign
    const p168 = getPos(168);
    fillRect(p168.ox, p168.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p168.ox + 2, p168.oy + 8, 28, 16, PALETTE.CAR_NAVY);
    fillRect(p168.ox + 4, p168.oy + 10, 24, 12, '#ffffff');

    // Apotheke Green Cross
    const p169 = getPos(169);
    fillRect(p169.ox, p169.oy, 32, 32, PALETTE.ASPHALT_DARKEST);
    fillRect(p169.ox + 12, p169.oy + 4, 8, 24, PALETTE.TRAFFIC_GREEN);
    fillRect(p169.ox + 4, p169.oy + 12, 24, 8, PALETTE.TRAFFIC_GREEN);
    fillRect(p169.ox + 14, p169.oy + 6, 4, 20, '#ffffff');
    fillRect(p169.ox + 6, p169.oy + 14, 20, 4, '#ffffff');
  }

  // ID 170: FACADE_BRICK_DOWNTOWN
  {
    const { ox, oy } = getPos(170);
    fillRect(ox, oy, 32, 32, PALETTE.BRICK_DEEP_RED);
    for (let y = 0; y < 32; y += 6) {
      fillRect(ox, oy + y, 32, 1, PALETTE.ASPHALT_DARKEST);
    }
  }

  // ID 171: BALCONY_RESIDENTIAL
  {
    const { ox, oy } = getPos(171);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 18, PALETTE.IRON_METAL);
    fillRect(ox + 4, oy + 14, 24, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 6, oy + 12, 20, 3, PALETTE.FOLIAGE_BASE);
  }

  // ID 172: AWNING_MODERN_BLACK
  {
    const { ox, oy } = getPos(172);
    fillRect(ox, oy, 32, 24, PALETTE.ASPHALT_DARKEST);
    fillRect(ox, oy + 24, 32, 4, PALETTE.ROAD_PAINT_WHITE);
  }

  // ID 173: AWNING_GREEN_WHITE
  {
    const { ox, oy } = getPos(173);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.FOLIAGE_BASE : '#ffffff';
      ctx.fillRect(ox + x, oy, 8, 28);
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Interior Flooring & Ground Decor (IDs 190–199)
  // ---------------------------------------------------------------------------

  // ID 190: FLOOR_PARQUET_HERRINGBONE
  {
    const { ox, oy } = getPos(190);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_HERRINGBONE);
    for (let y = 0; y < 32; y += 8) {
      for (let x = 0; x < 32; x += 8) {
        fillRect(ox + x, oy + y, 7, 7, PALETTE.WOOD_BLONDE);
        fillRect(ox + x, oy + y, 7, 1, PALETTE.CREAM_HIGHLIGHT);
        fillRect(ox + x, oy + y + 6, 7, 1, PALETTE.WOOD_WALNUT);
      }
    }
  }

  // ID 191: FLOOR_CAFE_CHECKERED_BW
  {
    const { ox, oy } = getPos(191);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_LIGHT);
    fillRect(ox, oy, 16, 16, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 16, oy + 16, 16, 16, PALETTE.ASPHALT_DARKEST);
    fillRect(ox, oy, 32, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox, oy, 1, 32, PALETTE.CONCRETE_DARK);
  }

  // ID 192: FLOOR_TERRACOTTA_QUARRY
  {
    const { ox, oy } = getPos(192);
    fillRect(ox, oy, 32, 32, PALETTE.CLAY_DARKEST);
    for (let y = 0; y < 32; y += 16) {
      for (let x = 0; x < 32; x += 16) {
        fillRect(ox + x + 1, oy + y + 1, 14, 14, PALETTE.CLAY_BASE);
        fillRect(ox + x + 2, oy + y + 2, 12, 12, PALETTE.CLAY_LIGHT);
      }
    }
  }

  // ID 193: FLOOR_SUPERMARKET_LINO
  {
    const { ox, oy } = getPos(193);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_LIGHT);
    fillRect(ox, oy + 15, 32, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox + 15, oy, 1, 32, PALETTE.CONCRETE_DARK);
  }

  // ID 194: FLOOR_MARBLE_LOBBY
  {
    const { ox, oy } = getPos(194);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_LIGHT);
    ctx.fillStyle = PALETTE.SIDEWALK_BASE;
    ctx.beginPath();
    ctx.moveTo(ox + 4, oy);
    ctx.lineTo(ox + 28, oy + 32);
    ctx.stroke();
    fillRect(ox, oy, 32, 1, PALETTE.STONE_LIGHT);
  }

  // ID 195: FLOOR_CARPET_ROYAL_RED
  {
    const { ox, oy } = getPos(195);
    fillRect(ox, oy, 32, 32, PALETTE.CAR_CRIMSON);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.BRICK_DEEP_RED);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.BRICK_DEEP_RED);
  }

  // ID 196: FLOOR_CARPET_NAVY_GOLD
  {
    const { ox, oy } = getPos(196);
    fillRect(ox, oy, 32, 32, PALETTE.POLICE_NAVY);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.POLICE_NAVY);
  }

  // ID 197: DOORMAT_WELCOME_DE
  {
    const { ox, oy } = getPos(197);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_BASE);
    fillRect(ox + 2, oy + 4, 28, 24, PALETTE.WOOD_BLONDE);
    fillRect(ox + 4, oy + 6, 24, 20, PALETTE.WOOD_WALNUT);
    fillRect(ox + 6, oy + 14, 20, 4, PALETTE.CREAM_HIGHLIGHT);
  }

  // ID 198: FLOOR_AIRPORT_HAZARD_LINE
  {
    const { ox, oy } = getPos(198);
    fillRect(ox, oy, 32, 32, PALETTE.ASPHALT_MID);
    for (let x = -32; x < 64; x += 8) {
      ctx.fillStyle = PALETTE.POST_YELLOW;
      ctx.beginPath();
      ctx.moveTo(ox + x, oy);
      ctx.lineTo(ox + x + 4, oy);
      ctx.lineTo(ox + x + 12, oy + 32);
      ctx.lineTo(ox + x + 8, oy + 32);
      ctx.closePath();
      ctx.fill();
    }
  }

  // ID 199: FLOOR_WOOD_DARK_WALNUT
  {
    const { ox, oy } = getPos(199);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_WALNUT);
    for (let y = 0; y < 32; y += 8) {
      fillRect(ox, oy + y, 32, 1, PALETTE.WOOD_DARKEST);
      fillRect(ox, oy + y + 1, 32, 1, PALETTE.WOOD_CHESTNUT);
    }
  }

  // ---------------------------------------------------------------------------
  // 9. Interior Walls & Partitions (IDs 220–225)
  // ---------------------------------------------------------------------------

  // ID 220: WALL_INTERIOR_WOOD_PANEL
  {
    const { ox, oy } = getPos(220);
    fillRect(ox, oy, 32, 32, PALETTE.WOOD_HERRINGBONE);
    for (let x = 0; x < 32; x += 8) {
      fillRect(ox + x, oy, 1, 32, PALETTE.WOOD_WALNUT);
    }
    fillRect(ox, oy + 28, 32, 4, PALETTE.WOOD_WALNUT);
  }

  // ID 221: WALL_INTERIOR_CREAM_STUCCO
  {
    const { ox, oy } = getPos(221);
    fillRect(ox, oy, 32, 32, PALETTE.STUCCO_WARM_CREAM);
    fillRect(ox, oy, 32, 3, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox, oy + 28, 32, 4, PALETTE.WOOD_WALNUT);
  }

  // ID 222: WALL_INTERIOR_WHITE_BRICK
  {
    const { ox, oy } = getPos(222);
    fillRect(ox, oy, 32, 32, PALETTE.SIDEWALK_LIGHT);
    for (let y = 0; y < 32; y += 6) {
      fillRect(ox, oy + y, 32, 1, PALETTE.CONCRETE_DARK);
    }
  }

  // ID 223: WALL_INTERIOR_BAKERY_OVEN
  {
    const { ox, oy } = getPos(223);
    fillRect(ox, oy, 32, 32, PALETTE.BRICK_WARM_TERRA);
    fillRect(ox + 4, oy + 8, 24, 20, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 6, oy + 14, 20, 12, PALETTE.LIGHT_WARM_ORANGE);
    fillRect(ox + 8, oy + 18, 16, 6, PALETTE.POST_YELLOW_GLOW);
  }

  // ID 224: WALL_INTERIOR_GLASS_PARTITION
  {
    const { ox, oy } = getPos(224);
    fillRect(ox, oy, 32, 32, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox, oy, 32, 2, PALETTE.IRON_METAL);
    fillRect(ox, oy + 30, 32, 2, PALETTE.IRON_METAL);
    fillRect(ox + 15, oy, 2, 32, PALETTE.IRON_METAL);
  }

  // ID 225: DOOR_INTERIOR_EXIT_MAT
  {
    const { ox, oy } = getPos(225);
    fillRect(ox, oy, 32, 32, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 6, oy + 10, 20, 12, '#ffffff');
  }

  // ---------------------------------------------------------------------------
  // 10. Interior Furniture & Props (IDs 240–266)
  // ---------------------------------------------------------------------------

  // ID 240: SUPERMARKET_GROCERY_SHELF_A
  {
    const { ox, oy } = getPos(240);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.CAR_NAVY);
    // Shelves with cereal / groceries
    fillRect(ox + 4, oy + 8, 24, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 16, 24, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 24, 24, 2, PALETTE.STONE_LIGHTEST);
    // Items
    fillRect(ox + 6, oy + 10, 4, 6, PALETTE.CAR_CRIMSON);
    fillRect(ox + 12, oy + 10, 4, 6, PALETTE.POST_YELLOW);
    fillRect(ox + 18, oy + 10, 4, 6, PALETTE.TRAFFIC_GREEN);
  }

  // ID 241: SUPERMARKET_GROCERY_SHELF_B
  {
    const { ox, oy } = getPos(241);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.CAR_TEAL);
    fillRect(ox + 4, oy + 10, 24, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 20, 24, 2, PALETTE.STONE_LIGHTEST);
    // Bottles
    fillRect(ox + 6, oy + 12, 3, 8, PALETTE.WATER_SURFACE);
    fillRect(ox + 11, oy + 12, 3, 8, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 16, oy + 12, 3, 8, PALETTE.CAR_ORANGE);
    fillRect(ox + 21, oy + 12, 3, 8, PALETTE.CAR_CRIMSON);
  }

  // ID 242: SUPERMARKET_PRODUCE_STAND
  {
    const { ox, oy } = getPos(242);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.WOOD_BASE);
    // Apples, Carrots, Oranges
    fillRect(ox + 4, oy + 10, 6, 6, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 13, oy + 10, 6, 6, PALETTE.CAR_ORANGE);
    fillRect(ox + 22, oy + 10, 6, 6, PALETTE.CAR_CRIMSON);
  }

  // ID 243: SUPERMARKET_REFRIGERATOR
  {
    const { ox, oy } = getPos(243);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.ASPHALT_DARK);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.NEON_CYAN);
    fillRect(ox + 6, oy + 6, 20, 20, PALETTE.GLASS_SPECULAR);
  }

  // ID 244: SUPERMARKET_CHECKOUT_COUNTER
  {
    const { ox, oy } = getPos(244);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.ASPHALT_MID);
    fillRect(ox + 4, oy + 10, 16, 6, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 22, oy + 4, 6, 12, PALETTE.STONE_LIGHTEST); // Register
  }

  // ID 245: BAKERY_BREAD_RACK
  {
    const { ox, oy } = getPos(245);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.WOOD_BLONDE);
    // Bread loaves & pretzels
    fillRect(ox + 6, oy + 8, 8, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 18, oy + 8, 8, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 6, oy + 16, 8, 5, PALETTE.WOOD_OAK);
    fillRect(ox + 18, oy + 16, 8, 5, PALETTE.WOOD_OAK);
  }

  // ID 246: BAKERY_PASTRY_DISPLAY
  {
    const { ox, oy } = getPos(246);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 10, 28, 20, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 4, 24, 12, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 6, oy + 8, 4, 4, PALETTE.CAR_CRIMSON);
    fillRect(ox + 14, oy + 8, 4, 4, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 22, oy + 8, 4, 4, PALETTE.CAR_ORANGE);
  }

  // ID 247: CAFE_ESPRESSO_BAR
  {
    const { ox, oy } = getPos(247);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 2, 14, 10, PALETTE.STONE_LIGHTEST); // Chrome espresso machine
    fillRect(ox + 6, oy + 4, 4, 4, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 22, oy + 4, 6, 4, PALETTE.CAR_CRIMSON); // Coffee cup
  }

  // ID 248: CAFE_TABLE_SQUARE
  {
    const { ox, oy } = getPos(248);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 6, 24, 20, PALETTE.WOOD_OAK);
    fillRect(ox + 6, oy + 8, 20, 16, '#ffffff'); // Tablecloth
    fillRect(ox + 14, oy + 14, 4, 4, PALETTE.CAR_CRIMSON); // Napkin / candle
  }

  // ID 249: CAFE_CHAIR_UPHOLSTERED
  {
    const { ox, oy } = getPos(249);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 6, 16, 16, PALETTE.WOOD_HERRINGBONE);
    fillRect(ox + 10, oy + 8, 12, 12, PALETTE.CAR_CRIMSON);
    fillRect(ox + 8, oy + 22, 3, 8, PALETTE.WOOD_WALNUT);
    fillRect(ox + 21, oy + 22, 3, 8, PALETTE.WOOD_WALNUT);
  }

  // ID 250: AIRPORT_CHECKIN_DESK
  {
    const { ox, oy } = getPos(250);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.CAR_NAVY);
    fillRect(ox + 4, oy + 2, 8, 8, PALETTE.ASPHALT_DARKEST); // Monitor
    fillRect(ox + 18, oy + 10, 10, 6, PALETTE.ASPHALT_MID); // Scale
  }

  // ID 251: AIRPORT_PASSPORT_BOOTH
  {
    const { ox, oy } = getPos(251);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.POLICE_NAVY);
    fillRect(ox + 6, oy + 6, 20, 12, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 10, oy + 20, 12, 4, PALETTE.GERMAN_GOLD);
  }

  // ID 252: AIRPORT_XRAY_CONVEYOR
  {
    const { ox, oy } = getPos(252);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 16, PALETTE.CONCRETE_DARK);
    fillRect(ox + 8, oy + 4, 16, 20, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 10, oy + 6, 12, 16, PALETTE.ASPHALT_MID);
  }

  // ID 253: AIRPORT_DEPARTURE_BOARD
  {
    const { ox, oy } = getPos(253);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 24, PALETTE.ASPHALT_DARKEST);
    for (let y = 8; y < 26; y += 4) {
      fillRect(ox + 4, oy + y, 24, 2, PALETTE.POST_YELLOW);
    }
  }

  // ID 254: AIRPORT_LOUNGE_SEATS
  {
    const { ox, oy } = getPos(254);
    ctx.clearRect(ox, oy, 32, 32);
    for (let x = 3; x < 28; x += 9) {
      fillRect(ox + x, oy + 8, 8, 18, PALETTE.DENIM_BLUE);
      fillRect(ox + x, oy + 26, 2, 4, PALETTE.STONE_LIGHTEST);
      fillRect(ox + x + 6, oy + 26, 2, 4, PALETTE.STONE_LIGHTEST);
    }
  }

  // ID 255: TOWNHALL_COUNCIL_DESK
  {
    const { ox, oy } = getPos(255);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.WOOD_WALNUT);
    fillRect(ox + 6, oy + 10, 20, 10, PALETTE.FOLIAGE_DARKEST); // Green blotter
    fillRect(ox + 6, oy + 4, 6, 6, PALETTE.TRAFFIC_GREEN); // Banker's lamp
  }

  // ID 256: TOWNHALL_FLAG_GERMAN
  {
    const { ox, oy } = getPos(256);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 2, 2, 28, PALETTE.GERMAN_GOLD);
    fillRect(ox + 8, oy + 4, 20, 5, PALETTE.IRON_METAL);
    fillRect(ox + 8, oy + 9, 20, 5, PALETTE.GERMAN_RED);
    fillRect(ox + 8, oy + 14, 20, 5, PALETTE.GERMAN_GOLD);
  }

  // ID 257: TOWNHALL_GRANDFATHER_CLOCK
  {
    const { ox, oy } = getPos(257);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 2, 16, 28, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 11, oy + 5, 10, 10, PALETTE.CREAM_HIGHLIGHT); // Dial
    fillRect(ox + 14, oy + 18, 4, 8, PALETTE.GERMAN_GOLD); // Pendulum
  }

  // ID 258: FIREPLACE_BRICK_COZY
  {
    const { ox, oy } = getPos(258);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.CLAY_BASE);
    fillRect(ox + 6, oy + 10, 20, 20, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 8, oy + 16, 16, 12, PALETTE.LIGHT_WARM_ORANGE);
    fillRect(ox + 10, oy + 20, 12, 6, PALETTE.POST_YELLOW_GLOW);
  }

  // ID 259: HOUSE_BED_DOUBLE
  {
    const { ox, oy } = getPos(259);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 4, 11, 6, '#ffffff'); // Pillows
    fillRect(ox + 17, oy + 4, 11, 6, '#ffffff');
    fillRect(ox + 4, oy + 12, 24, 16, PALETTE.CAR_NAVY); // Duvet
  }

  // ID 260: HOUSE_BOOKSHELF_OAK
  {
    const { ox, oy } = getPos(260);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 6, 24, 6, PALETTE.CAR_CRIMSON);
    fillRect(ox + 4, oy + 14, 24, 6, PALETTE.DENIM_BLUE);
    fillRect(ox + 4, oy + 22, 24, 6, PALETTE.FOLIAGE_BASE);
  }

  // ID 261: HOUSE_KITCHEN_COUNTER
  {
    const { ox, oy } = getPos(261);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.CONCRETE_BASE);
    fillRect(ox + 4, oy + 10, 10, 8, PALETTE.STONE_LIGHTEST); // Sink
    fillRect(ox + 18, oy + 10, 10, 8, PALETTE.ASPHALT_DARKEST); // Stovetop
  }

  // ID 262: HOUSE_SOFA_MODERN
  {
    const { ox, oy } = getPos(262);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 20, PALETTE.CAR_NAVY);
    fillRect(ox + 4, oy + 12, 11, 10, PALETTE.DENIM_BLUE);
    fillRect(ox + 17, oy + 12, 11, 10, PALETTE.DENIM_BLUE);
  }

  // ID 263: HOUSE_TV_ENTERTAINMENT
  {
    const { ox, oy } = getPos(263);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 2, 24, 16, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 6, oy + 4, 20, 12, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 2, oy + 20, 28, 10, PALETTE.WOOD_WALNUT);
  }

  // ID 264: HOUSE_WARDROBE_WOOD
  {
    const { ox, oy } = getPos(264);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 2, 24, 28, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 15, oy + 2, 2, 28, PALETTE.WOOD_DARKEST);
    fillRect(ox + 13, oy + 14, 2, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 17, oy + 14, 2, 4, PALETTE.GERMAN_GOLD);
  }

  // ID 265: INDOOR_POTTED_PALM
  {
    const { ox, oy } = getPos(265);
    ctx.clearRect(ox, oy, 32, 32);
    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 9, 3, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 7, 0, Math.PI * 2);
    ctx.fill();
    // Glazed terracotta pot
    fillRect(ox + 7, oy + 16, 18, 13, PALETTE.CLAY_BASE);
    fillRect(ox + 6, oy + 15, 20, 3, PALETTE.CLAY_LIGHT);
    fillRect(ox + 8, oy + 17, 16, 2, PALETTE.WOOD_DARKEST); // Soil
    // Spreading palm fronds & Monstera leaves
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 10, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.FOLIAGE_BASE;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 9, 9, 0, Math.PI * 2);
    ctx.fill();
    // Sunlit palm tips & leaf cutout slots
    ctx.fillStyle = PALETTE.FOLIAGE_LIGHT;
    fillRect(ox + 9,  oy + 5, 4, 3, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 18, oy + 4, 5, 3, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 5,  oy + 10, 3, 3, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 23, oy + 9, 3, 3, PALETTE.FOLIAGE_LIGHT);
  }

  // ID 266: CEILING_CHANDELIER_BRASS
  {
    const { ox, oy } = getPos(266);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy, 4, 10, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 10, 20, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 6, 3, 4, PALETTE.LIGHT_AMBER);
    fillRect(ox + 23, oy + 6, 3, 4, PALETTE.LIGHT_AMBER);
    fillRect(ox + 11, oy + 6, 3, 4, PALETTE.LIGHT_AMBER);
    fillRect(ox + 18, oy + 6, 3, 4, PALETTE.LIGHT_AMBER);
  }

  // ---------------------------------------------------------------------------
  // 11. Upgraded Interior Cafe & Bakery Clutter (IDs 270–281)
  // ---------------------------------------------------------------------------

  // ID 270: CAFE_BAR_STOOL
  {
    const { ox, oy } = getPos(270);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 7, 2, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 6, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 9,  oy + 14, 2, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 21, oy + 14, 2, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 12, oy + 15, 2, 13, PALETTE.WOOD_BASE);
    fillRect(ox + 18, oy + 15, 2, 13, PALETTE.WOOD_BASE);
    fillRect(ox + 10, oy + 22, 12, 2, PALETTE.GERMAN_GOLD);
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 11, 8, 4, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 11, 7, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 13, oy + 9, 6, 2, PALETTE.SKIN_ROSY);
    fillRect(ox + 8,  oy + 12, 16, 2, PALETTE.WOOD_WALNUT);
  }

  // ID 271: CAFE_PASTRY_VITRINE
  {
    const { ox, oy } = getPos(271);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 18, 28, 12, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 20, 24, 2, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 2, oy + 4, 28, 14, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 4, oy + 6, 24, 10, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 3, oy + 11, 26, 1, '#ffffff');
    fillRect(ox + 6,  oy + 8, 4, 3, PALETTE.CLAY_DARKEST);
    fillRect(ox + 7,  oy + 7, 2, 1, PALETTE.GERMAN_RED);
    fillRect(ox + 14, oy + 8, 4, 3, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 22, oy + 8, 4, 3, PALETTE.WOOD_BLONDE);
    fillRect(ox + 6,  oy + 13, 5, 4, PALETTE.CAR_ORANGE);
    fillRect(ox + 14, oy + 13, 4, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 21, oy + 13, 5, 4, PALETTE.CLAY_BASE);
    fillRect(ox + 6, oy + 5, 3, 1, '#ffffff');
    fillRect(ox + 8, oy + 6, 3, 1, '#ffffff');
  }

  // ID 272: CAFE_COAT_RACK
  {
    const { ox, oy } = getPos(272);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 8, 2, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 6, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 10, oy + 27, 12, 3, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 14, oy + 4, 4, 25, PALETTE.WOOD_WALNUT);
    fillRect(ox + 15, oy + 4, 2, 25, PALETTE.WOOD_OAK);
    fillRect(ox + 8,  oy + 3, 16, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 7,  oy + 2, 3, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 22, oy + 2, 3, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 11, oy + 1, 10, 3, PALETTE.STONE_DARK);
    fillRect(ox + 13, oy + 0, 6, 2, PALETTE.STONE_BASE);
    fillRect(ox + 8, oy + 6, 7, 14, PALETTE.WOOD_BASE);
    fillRect(ox + 9, oy + 8, 5, 11, PALETTE.WOOD_LIGHT);
    fillRect(ox + 12, oy + 18, 8, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 18, oy + 16, 2, 10, PALETTE.CAR_NAVY);
  }

  // ID 273: CAFE_MAGAZINE_RACK
  {
    const { ox, oy } = getPos(273);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 4, 24, 26, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 6, oy + 6, 20, 22, PALETTE.WOOD_DARK);
    fillRect(ox + 6, oy + 10, 20, 3, PALETTE.WOOD_OAK);
    fillRect(ox + 6, oy + 18, 20, 3, PALETTE.WOOD_OAK);
    fillRect(ox + 6, oy + 26, 20, 3, PALETTE.WOOD_OAK);
    fillRect(ox + 8,  oy + 6, 7, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 17, oy + 6, 7, 4, PALETTE.CAR_NAVY);
    fillRect(ox + 8,  oy + 14, 7, 4, PALETTE.POST_YELLOW);
    fillRect(ox + 17, oy + 14, 7, 4, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 8,  oy + 22, 7, 4, PALETTE.CAR_ORANGE);
    fillRect(ox + 17, oy + 22, 7, 4, PALETTE.CAR_CRIMSON);
  }

  // ID 274: CAFE_BOOTH_TABLE
  {
    const { ox, oy } = getPos(274);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 8, PALETTE.BRICK_DEEP_RED);
    fillRect(ox + 4, oy + 4, 24, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 4, oy + 10, 24, 18, PALETTE.WOOD_WALNUT);
    fillRect(ox + 6, oy + 12, 20, 14, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 12, oy + 12, 8, 14, PALETTE.GERMAN_RED);
    fillRect(ox + 14, oy + 12, 4, 14, '#ffffff');
    fillRect(ox + 14, oy + 14, 4, 4, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 15, oy + 13, 2, 1, PALETTE.GERMAN_GOLD);
  }

  // ID 275: CAFE_MENU_EASEL
  {
    const { ox, oy } = getPos(275);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6,  oy + 4, 2, 26, PALETTE.WOOD_OAK);
    fillRect(ox + 24, oy + 4, 2, 26, PALETTE.WOOD_OAK);
    fillRect(ox + 15, oy + 1, 2, 28, PALETTE.WOOD_DARK);
    fillRect(ox + 4,  oy + 22, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 5, oy + 5, 22, 17, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 7, oy + 7, 18, 13, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 9,  oy + 9,  8, 1, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 9,  oy + 12, 14, 1, '#ffffff');
    fillRect(ox + 9,  oy + 14, 12, 1, '#ffffff');
    fillRect(ox + 9,  oy + 16, 10, 1, '#ffffff');
  }

  // ID 276: CAFE_ESPRESSO_GRINDER
  {
    const { ox, oy } = getPos(276);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 16, 28, 14, PALETTE.STONE_DARKEST);
    fillRect(ox + 4, oy + 18, 24, 10, PALETTE.WOOD_WALNUT);
    fillRect(ox + 6, oy + 6, 9, 12, PALETTE.CONCRETE_DARK);
    fillRect(ox + 7, oy + 8, 7, 8, PALETTE.IRON_METAL);
    fillRect(ox + 7, oy + 2, 7, 5, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 8, oy + 3, 5, 3, PALETTE.WOOD_DARKEST);
    fillRect(ox + 9, oy + 14, 3, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 18, oy + 10, 5, 6, '#ffffff');
    fillRect(ox + 24, oy + 10, 5, 6, PALETTE.CAR_CRIMSON);
    fillRect(ox + 19, oy + 8, 3, 2, PALETTE.GLASS_SPECULAR);
  }

  // ID 277: BAKERY_PREP_TABLE
  {
    const { ox, oy } = getPos(277);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4,  oy + 14, 4, 16, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 24, oy + 14, 4, 16, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 2, oy + 8, 28, 8, PALETTE.WOOD_BLONDE);
    fillRect(ox + 2, oy + 8, 28, 2, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 6, oy + 9, 12, 5, '#ffffff');
    fillRect(ox + 8, oy + 10, 8, 3, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 8,  oy + 10, 8, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 7,  oy + 10, 1, 2, PALETTE.GERMAN_RED);
    fillRect(ox + 16, oy + 10, 1, 2, PALETTE.GERMAN_RED);
    fillRect(ox + 20, oy + 9, 3, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 24, oy + 8, 5, 4, PALETTE.CLAY_BASE);
  }

  // ID 278: BAKERY_FLOUR_SACKS
  {
    const { ox, oy } = getPos(278);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 14, 13, 15, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 4, oy + 15, 11, 13, PALETTE.WOOD_BLONDE);
    fillRect(ox + 6, oy + 20, 6, 3, PALETTE.DENIM_BLUE);
    fillRect(ox + 15, oy + 14, 14, 15, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 16, oy + 15, 12, 13, PALETTE.WOOD_BLONDE);
    fillRect(ox + 18, oy + 20, 6, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 8, oy + 4, 16, 12, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 9, oy + 5, 14, 10, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 14, oy + 2, 4, 3, PALETTE.WOOD_DARK);
  }

  // ID 279: BAKERY_PRETZEL_WARMER
  {
    const { ox, oy } = getPos(279);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 22, 24, 8, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 4, 24, 18, PALETTE.LIGHT_WARM_ORANGE);
    fillRect(ox + 6, oy + 6, 20, 14, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 15, oy + 6, 2, 16, PALETTE.WOOD_OAK);
    fillRect(ox + 9,  oy + 10, 14, 1, PALETTE.WOOD_OAK);
    fillRect(ox + 10, oy + 15, 12, 1, PALETTE.WOOD_OAK);
    fillRect(ox + 8,  oy + 9,  4, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 9,  oy + 10, 2, 2, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 19, oy + 9,  4, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 20, oy + 10, 2, 2, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 10, oy + 14, 4, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 18, oy + 14, 4, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 8,  oy + 9,  1, 1, '#ffffff');
    fillRect(ox + 21, oy + 9,  1, 1, '#ffffff');
    fillRect(ox + 11, oy + 15, 1, 1, '#ffffff');
  }

  // ID 280: BAKERY_RUSTIC_BREAD_RACK
  {
    const { ox, oy } = getPos(280);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 10, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 18, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 26, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 6,  oy + 5, 8, 4, PALETTE.WOOD_BLONDE);
    fillRect(ox + 16, oy + 5, 9, 4, PALETTE.WOOD_BLONDE);
    fillRect(ox + 6,  oy + 13, 8, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 9,  oy + 14, 2, 3, '#ffffff');
    fillRect(ox + 17, oy + 13, 8, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 20, oy + 14, 2, 3, '#ffffff');
    fillRect(ox + 6,  oy + 21, 6, 5, PALETTE.WOOD_DARKEST);
    fillRect(ox + 13, oy + 21, 6, 5, PALETTE.WOOD_DARKEST);
    fillRect(ox + 20, oy + 21, 6, 5, PALETTE.WOOD_DARKEST);
  }

  // ID 281: BAKERY_BRICK_OVEN_RUSTIC
  {
    const { ox, oy } = getPos(281);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 1, oy + 2, 30, 28, PALETTE.CLAY_BASE);
    for (let y = 3; y < 30; y += 4) {
      fillRect(ox + 1, oy + y, 30, 1, PALETTE.CLAY_DARKEST);
    }
    fillRect(ox + 5, oy + 8, 22, 20, PALETTE.STONE_BASE);
    fillRect(ox + 7, oy + 10, 18, 18, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 8,  oy + 16, 16, 10, PALETTE.LIGHT_WARM_ORANGE);
    fillRect(ox + 10, oy + 20, 12, 6, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 12, oy + 22, 8, 3, '#ffffff');
    fillRect(ox + 23, oy + 6, 2, 22, PALETTE.WOOD_OAK);
    fillRect(ox + 22, oy + 4, 4, 5, PALETTE.WOOD_BLONDE);
  }

  // ---------------------------------------------------------------------------
  // 12. Supermarket & Retail Fixtures (IDs 282–290)
  // ---------------------------------------------------------------------------

  // ID 282: SUPERMARKET_PRODUCE_BIN
  {
    const { ox, oy } = getPos(282);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 6, 28, 24, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 8, 24, 20, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 8, 7, 18, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 12, oy + 8, 8, 18, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 21, oy + 8, 7, 18, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 5, oy + 10, 5, 5, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 5, oy + 16, 5, 5, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 13, oy + 10, 6, 5, PALETTE.CAR_ORANGE);
    fillRect(ox + 14, oy + 8, 4, 2, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 13, oy + 16, 6, 5, PALETTE.CAR_ORANGE);
    fillRect(ox + 22, oy + 10, 5, 5, PALETTE.CAR_CRIMSON);
    fillRect(ox + 22, oy + 16, 5, 5, PALETTE.POST_YELLOW);
    fillRect(ox + 23, oy + 11, 2, 2, '#ffffff');
  }

  // ID 283: SUPERMARKET_DAIRY_CASE
  {
    const { ox, oy } = getPos(283);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.ASPHALT_MID);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.NEON_CYAN);
    fillRect(ox + 5, oy + 5, 22, 22, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 5, oy + 11, 22, 1, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 5, oy + 18, 22, 1, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 7,  oy + 7, 3, 4, PALETTE.DENIM_BLUE);
    fillRect(ox + 11, oy + 7, 3, 4, '#ffffff');
    fillRect(ox + 15, oy + 7, 3, 4, PALETTE.CAR_CRIMSON);
    fillRect(ox + 19, oy + 7, 3, 4, '#ffffff');
    fillRect(ox + 7,  oy + 13, 4, 4, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 13, oy + 13, 4, 4, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 19, oy + 13, 4, 4, PALETTE.CAR_ORANGE);
    fillRect(ox + 7,  oy + 20, 6, 5, PALETTE.GERMAN_GOLD);
    fillRect(ox + 15, oy + 20, 6, 5, PALETTE.POST_YELLOW);
  }

  // ID 284: SUPERMARKET_PFANDAUTOMAT
  {
    const { ox, oy } = getPos(284);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.ASPHALT_DARK);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.CONCRETE_DARK);
    ctx.fillStyle = PALETTE.TRAFFIC_GREEN;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 12, 5, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 14, oy + 11, 4, 2, PALETTE.NEON_CYAN);
    fillRect(ox + 6,  oy + 20, 10, 6, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 7,  oy + 21, 8, 4, PALETTE.POST_YELLOW);
    fillRect(ox + 18, oy + 21, 8, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 18, oy + 24, 8, 1, PALETTE.ASPHALT_DARKEST);
  }

  // ID 285: SUPERMARKET_AISLE_SHELF
  {
    const { ox, oy } = getPos(285);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.CAR_NAVY);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.ASPHALT_DARK);
    fillRect(ox + 3, oy + 10, 26, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 3, oy + 18, 26, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 3, oy + 26, 26, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 6,  oy + 6, 3, 4, PALETTE.CAR_CRIMSON);
    fillRect(ox + 11, oy + 6, 3, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 16, oy + 6, 3, 4, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 21, oy + 6, 3, 4, PALETTE.CAR_ORANGE);
    fillRect(ox + 6,  oy + 13, 4, 5, PALETTE.POST_YELLOW);
    fillRect(ox + 12, oy + 13, 4, 5, PALETTE.DENIM_BLUE);
    fillRect(ox + 18, oy + 13, 4, 5, PALETTE.CAR_CRIMSON);
    fillRect(ox + 6,  oy + 21, 3, 5, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 11, oy + 21, 3, 5, PALETTE.CLAY_BASE);
    fillRect(ox + 16, oy + 21, 3, 5, PALETTE.CAR_NAVY);
    fillRect(ox + 21, oy + 21, 3, 5, PALETTE.GERMAN_GOLD);
  }

  // ID 286: SUPERMARKET_CART_BAY
  {
    const { ox, oy } = getPos(286);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2,  oy + 6, 2, 22, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 28, oy + 6, 2, 22, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 2,  oy + 6, 28, 2, PALETTE.STONE_LIGHTEST);
    for (let i = 0; i < 3; i++) {
      const cy = oy + 9 + i * 6;
      fillRect(ox + 6, cy, 20, 5, PALETTE.STONE_BASE);
      fillRect(ox + 7, cy + 1, 18, 3, PALETTE.STONE_LIGHT);
      fillRect(ox + 8, cy, 16, 1, PALETTE.GERMAN_RED);
      fillRect(ox + 7,  cy + 4, 2, 2, PALETTE.ASPHALT_DARKEST);
      fillRect(ox + 23, cy + 4, 2, 2, PALETTE.ASPHALT_DARKEST);
    }
  }

  // ID 287: SUPERMARKET_BASKET_STACK
  {
    const { ox, oy } = getPos(287);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8,  oy + 26, 16, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 14, oy + 10, 4, 16, PALETTE.STONE_BASE);
    for (let b = 0; b < 5; b++) {
      const by = oy + 8 + b * 3;
      fillRect(ox + 7, by, 18, 3, PALETTE.GERMAN_RED);
      fillRect(ox + 9, by + 1, 14, 1, PALETTE.SKIN_ROSY);
      fillRect(ox + 6, by + 1, 1, 2, PALETTE.ASPHALT_DARKEST);
      fillRect(ox + 25, by + 1, 1, 2, PALETTE.ASPHALT_DARKEST);
    }
  }

  // ID 288: SUPERMARKET_CHECKOUT_LANE
  {
    const { ox, oy } = getPos(288);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 1, oy + 6, 30, 22, PALETTE.ASPHALT_MID);
    fillRect(ox + 1, oy + 6, 30, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 3, oy + 10, 18, 16, PALETTE.ASPHALT_DARKEST);
    for (let y = 12; y < 24; y += 4) {
      fillRect(ox + 3, oy + y, 18, 1, PALETTE.ASPHALT_DARK);
    }
    fillRect(ox + 5, oy + 16, 14, 2, PALETTE.POST_YELLOW);
    fillRect(ox + 22, oy + 8, 7, 10, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 23, oy + 9, 5, 4, PALETTE.NEON_CYAN);
    fillRect(ox + 23, oy + 20, 6, 6, PALETTE.STONE_DARKEST);
  }

  // ID 289: SUPERMARKET_PROMO_ENDCAP
  {
    const { ox, oy } = getPos(289);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 10, 26, 18, PALETTE.GERMAN_RED);
    fillRect(ox + 5, oy + 12, 22, 14, PALETTE.BRICK_WARM_TERRA);
    fillRect(ox + 6, oy + 2, 20, 7, PALETTE.POST_YELLOW);
    fillRect(ox + 8, oy + 4, 16, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 7,  oy + 14, 4, 6, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 14, oy + 14, 4, 6, PALETTE.CAR_TEAL);
    fillRect(ox + 21, oy + 14, 4, 6, PALETTE.POST_YELLOW_GLOW);
  }

  // ID 290: SUPERMARKET_MAGAZINE_KIOSK
  {
    const { ox, oy } = getPos(290);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 14, oy + 2, 4, 27, PALETTE.CONCRETE_BASE);
    fillRect(ox + 10, oy + 27, 12, 3, PALETTE.IRON_METAL);
    fillRect(ox + 4,  oy + 6, 10, 10, PALETTE.CAR_CRIMSON);
    fillRect(ox + 18, oy + 6, 10, 10, PALETTE.DENIM_BLUE);
    fillRect(ox + 4,  oy + 16, 10, 10, PALETTE.POST_YELLOW);
    fillRect(ox + 18, oy + 16, 10, 10, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 6,  oy + 8,  6, 6, '#ffffff');
    fillRect(ox + 20, oy + 8,  6, 6, '#ffffff');
    fillRect(ox + 6,  oy + 18, 6, 6, '#ffffff');
    fillRect(ox + 20, oy + 18, 6, 6, '#ffffff');
  }

  // ---------------------------------------------------------------------------
  // 13. Player House Furniture & Electronics (IDs 291–301)
  // ---------------------------------------------------------------------------

  // ID 291: HOUSE_WARDROBE_MIRROR
  {
    const { ox, oy } = getPos(291);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 2, 26, 28, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 2, oy + 1, 28, 3, PALETTE.WOOD_WALNUT);
    fillRect(ox + 10, oy + 5, 12, 20, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 11, oy + 6, 10, 18, '#ffffff');
    fillRect(ox + 13, oy + 8, 4, 2, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 15, oy + 13, 4, 2, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 6,  oy + 14, 2, 3, PALETTE.GERMAN_GOLD);
    fillRect(ox + 24, oy + 14, 2, 3, PALETTE.GERMAN_GOLD);
    fillRect(ox + 5,  oy + 26, 22, 3, PALETTE.WOOD_WALNUT);
  }

  // ID 292: HOUSE_NIGHTSTAND_LAMP
  {
    const { ox, oy } = getPos(292);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 14, 20, 15, PALETTE.WOOD_OAK);
    fillRect(ox + 8, oy + 16, 16, 6, PALETTE.WOOD_LIGHT);
    fillRect(ox + 15, oy + 18, 2, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 8, oy + 24, 16, 4, PALETTE.WOOD_DARK);
    fillRect(ox + 15, oy + 9, 2, 6, PALETTE.GERMAN_GOLD);
    fillRect(ox + 12, oy + 13, 8, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 11, oy + 4, 10, 6, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 12, oy + 5, 8, 4, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 7, oy + 11, 4, 3, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 8, oy + 12, 2, 1, PALETTE.TRAFFIC_RED);
  }

  // ID 293: HOUSE_STUDY_DESK_PC
  {
    const { ox, oy } = getPos(293);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 17, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 14, 24, 4, PALETTE.WOOD_LIGHT);
    fillRect(ox + 4, oy + 22, 6, 7, PALETTE.WOOD_DARK);
    fillRect(ox + 22, oy + 22, 6, 7, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy + 2, 16, 10, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 9, oy + 3, 14, 7, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 10, oy + 4, 12, 5, PALETTE.GLASS_TINT_MID);
    fillRect(ox + 14, oy + 11, 4, 2, PALETTE.CONCRETE_DARK);
    fillRect(ox + 9,  oy + 13, 10, 2, PALETTE.STONE_DARKEST);
    fillRect(ox + 21, oy + 13, 2, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 3, oy + 13, 5, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 25, oy + 13, 3, 3, '#ffffff');
  }

  // ID 294: HOUSE_BOOKSHELF_FULL
  {
    const { ox, oy } = getPos(294);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 8,  24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 15, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 4, oy + 22, 24, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 5,  oy + 3, 4, 5, PALETTE.CAR_CRIMSON);
    fillRect(ox + 10, oy + 4, 3, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 14, oy + 3, 5, 5, PALETTE.DENIM_BLUE);
    fillRect(ox + 20, oy + 4, 4, 4, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 5,  oy + 10, 3, 5, PALETTE.WOOD_BLONDE);
    fillRect(ox + 9,  oy + 11, 5, 4, PALETTE.CAR_ORANGE);
    fillRect(ox + 15, oy + 10, 4, 5, PALETTE.GERMAN_RED);
    fillRect(ox + 20, oy + 11, 5, 4, PALETTE.CAR_NAVY);
    fillRect(ox + 5,  oy + 17, 6, 5, PALETTE.POLICE_NAVY);
    fillRect(ox + 12, oy + 18, 4, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 17, oy + 17, 5, 5, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 23, oy + 18, 3, 4, PALETTE.CAR_CRIMSON);
    fillRect(ox + 5,  oy + 24, 5, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 11, oy + 24, 5, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 17, oy + 24, 5, 5, PALETTE.WOOD_CHESTNUT);
  }

  // ID 295: HOUSE_REFRIGERATOR_MODERN
  {
    const { ox, oy } = getPos(295);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 2, 24, 28, PALETTE.SIDEWALK_BASE);
    fillRect(ox + 5, oy + 3, 22, 26, PALETTE.SIDEWALK_LIGHT);
    fillRect(ox + 15, oy + 3, 1, 26, PALETTE.CONCRETE_DARK);
    fillRect(ox + 5,  oy + 18, 22, 1, PALETTE.CONCRETE_DARK);
    fillRect(ox + 7, oy + 8, 6, 6, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 8, oy + 9, 4, 4, PALETTE.NEON_CYAN);
    fillRect(ox + 14, oy + 6, 1, 10, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 17, oy + 6, 1, 10, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 18, oy + 6, 3, 3, PALETTE.POST_YELLOW);
    fillRect(ox + 22, oy + 8, 3, 2, PALETTE.CAR_CRIMSON);
  }

  // ID 296: HOUSE_KITCHEN_SINK
  {
    const { ox, oy } = getPos(296);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 10, 28, 20, PALETTE.CONCRETE_BASE);
    fillRect(ox + 4, oy + 12, 11, 16, PALETTE.STUCCO_COOL_GREY);
    fillRect(ox + 17, oy + 12, 11, 16, PALETTE.STUCCO_COOL_GREY);
    fillRect(ox + 2, oy + 8, 28, 4, PALETTE.STONE_DARKEST);
    fillRect(ox + 6, oy + 9, 9, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 7, oy + 10, 7, 4, PALETTE.WATER_MID);
    fillRect(ox + 17, oy + 9, 9, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 18, oy + 10, 7, 4, PALETTE.WATER_MID);
    fillRect(ox + 15, oy + 4, 2, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 13, oy + 3, 4, 2, PALETTE.STONE_LIGHTEST);
  }

  // ID 297: HOUSE_ARMCHAIR_COZY
  {
    const { ox, oy } = getPos(297);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 6, 24, 20, PALETTE.POLICE_NAVY);
    fillRect(ox + 6, oy + 8, 20, 16, PALETTE.DENIM_BLUE);
    fillRect(ox + 6,  oy + 4, 20, 6, PALETTE.CAR_NAVY);
    fillRect(ox + 3,  oy + 10, 4, 12, PALETTE.DENIM_BLUE);
    fillRect(ox + 25, oy + 10, 4, 12, PALETTE.DENIM_BLUE);
    fillRect(ox + 8, oy + 10, 10, 10, PALETTE.CAR_CRIMSON);
    fillRect(ox + 9, oy + 12, 8, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 5,  oy + 25, 3, 3, PALETTE.WOOD_WALNUT);
    fillRect(ox + 24, oy + 25, 3, 3, PALETTE.WOOD_WALNUT);
  }

  // ID 298: HOUSE_WALL_ARTWORK
  {
    const { ox, oy } = getPos(298);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 3, 26, 22, PALETTE.GERMAN_GOLD);
    fillRect(ox + 4, oy + 4, 24, 20, PALETTE.POST_YELLOW);
    fillRect(ox + 6, oy + 6, 20, 16, PALETTE.WATER_SURFACE);
    fillRect(ox + 8,  oy + 10, 6, 6, '#ffffff');
    fillRect(ox + 15, oy + 8, 7, 8, '#ffffff');
    fillRect(ox + 6,  oy + 14, 20, 8, PALETTE.GRASS_BASE);
    fillRect(ox + 8,  oy + 16, 4, 4, PALETTE.GRASS_DARKEST);
    fillRect(ox + 9,  oy + 15, 2, 2, PALETTE.GERMAN_RED);
  }

  // ID 299: HOUSE_FIREPLACE_TOOLS
  {
    const { ox, oy } = getPos(299);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4,  oy + 26, 12, 3, PALETTE.IRON_METAL);
    fillRect(ox + 9,  oy + 6, 2, 21, PALETTE.IRON_METAL);
    fillRect(ox + 6,  oy + 5, 8, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6,  oy + 7, 1, 18, PALETTE.IRON_METAL);
    fillRect(ox + 12, oy + 7, 1, 18, PALETTE.IRON_METAL);
    fillRect(ox + 16, oy + 16, 12, 11, PALETTE.IRON_METAL);
    fillRect(ox + 18, oy + 14, 8, 8, PALETTE.WOOD_BASE);
    fillRect(ox + 19, oy + 15, 6, 6, PALETTE.CREAM_HIGHLIGHT);
  }

  // ID 300: HOUSE_DINING_TABLE_ROUND
  {
    const { ox, oy } = getPos(300);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 28, 12, 3, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 28, 10, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 3,  oy + 10, 4, 12, PALETTE.WOOD_DARK);
    fillRect(ox + 25, oy + 10, 4, 12, PALETTE.WOOD_DARK);
    ctx.fillStyle = PALETTE.WOOD_OAK;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.WOOD_BLONDE;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 15, 9, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 13, oy + 13, 6, 6, '#ffffff');
    fillRect(ox + 14, oy + 14, 2, 2, PALETTE.GERMAN_RED);
    fillRect(ox + 16, oy + 14, 2, 2, PALETTE.GRASS_LIGHT);
  }

  // ID 301: HOUSE_SHOE_RACK_ENTRY
  {
    const { ox, oy } = getPos(301);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 14, 20, 14, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 2, oy + 14, 20, 2, PALETTE.WOOD_OAK);
    fillRect(ox + 4,  oy + 17, 6, 4, PALETTE.POLICE_NAVY);
    fillRect(ox + 12, oy + 17, 6, 4, PALETTE.CAR_CRIMSON);
    fillRect(ox + 4,  oy + 23, 6, 4, PALETTE.WOOD_DARKEST);
    fillRect(ox + 12, oy + 23, 6, 4, PALETTE.DENIM_BLUE);
    fillRect(ox + 23, oy + 12, 6, 16, PALETTE.STONE_DARK);
    fillRect(ox + 25, oy + 6, 2, 10, PALETTE.GERMAN_GOLD);
    fillRect(ox + 26, oy + 8, 2, 8, PALETTE.GERMAN_RED);
  }

  // ---------------------------------------------------------------------------
  // 14. Airport Concourse & Terminal Props (IDs 302–310)
  // ---------------------------------------------------------------------------

  // ID 302: AIRPORT_FLIGHT_MONITOR
  {
    const { ox, oy } = getPos(302);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8,  oy, 2, 6, PALETTE.IRON_METAL);
    fillRect(ox + 22, oy, 2, 6, PALETTE.IRON_METAL);
    fillRect(ox + 2, oy + 5, 28, 20, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 4, oy + 7, 24, 16, '#0f172a');
    fillRect(ox + 5, oy + 8, 22, 2, PALETTE.POST_YELLOW_GLOW);
    for (let r = 0; r < 3; r++) {
      const ty = oy + 12 + r * 4;
      fillRect(ox + 5,  ty, 6, 2, PALETTE.POST_YELLOW);
      fillRect(ox + 12, ty, 8, 2, '#ffffff');
      fillRect(ox + 21, ty, 5, 2, PALETTE.TRAFFIC_GREEN);
    }
  }

  // ID 303: AIRPORT_SECURITY_SCANNER
  {
    const { ox, oy } = getPos(303);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 2, 26, 28, PALETTE.CONCRETE_BASE);
    fillRect(ox + 7, oy + 6, 18, 24, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 9,  oy + 3, 4, 3, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 19, oy + 3, 4, 3, PALETTE.TRAFFIC_RED);
    fillRect(ox + 4,  oy + 10, 2, 16, PALETTE.NEON_CYAN);
    fillRect(ox + 26, oy + 10, 2, 16, PALETTE.NEON_CYAN);
  }

  // ID 304: AIRPORT_BAGGAGE_CAROUSEL
  {
    const { ox, oy } = getPos(304);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 6, 28, 22, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 8, 24, 18, PALETTE.ASPHALT_DARKEST);
    for (let s = 0; s < 20; s += 4) {
      fillRect(ox + 6 + s, oy + 10, 2, 14, PALETTE.ASPHALT_MID);
    }
    fillRect(ox + 7,  oy + 12, 6, 8, PALETTE.CAR_CRIMSON);
    fillRect(ox + 8,  oy + 14, 4, 1, '#ffffff');
    fillRect(ox + 17, oy + 13, 8, 6, PALETTE.CAR_NAVY);
    fillRect(ox + 19, oy + 15, 4, 1, '#ffffff');
  }

  // ID 305: AIRPORT_PASSPORT_CONTROL
  {
    const { ox, oy } = getPos(305);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 26, PALETTE.POLICE_NAVY);
    fillRect(ox + 4, oy + 6, 24, 12, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 13, oy + 20, 6, 6, PALETTE.GERMAN_GOLD);
    fillRect(ox + 14, oy + 21, 4, 4, PALETTE.IRON_METAL);
    fillRect(ox + 6,  oy + 18, 5, 4, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 22, oy + 18, 4, 4, PALETTE.TRAFFIC_GREEN);
  }

  // ID 306: AIRPORT_CHECKIN_KIOSK
  {
    const { ox, oy } = getPos(306);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6,  oy + 4, 20, 24, PALETTE.CAR_NAVY);
    fillRect(ox + 8,  oy + 26, 16, 4, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 8,  oy + 6, 16, 12, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 9,  oy + 7, 14, 10, PALETTE.DENIM_BLUE);
    fillRect(ox + 11, oy + 9, 10, 2, '#ffffff');
    fillRect(ox + 11, oy + 13, 4, 2, PALETTE.POST_YELLOW);
    fillRect(ox + 9,  oy + 20, 14, 2, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 11, oy + 23, 10, 1, PALETTE.TRAFFIC_GREEN);
  }

  // ID 307: AIRPORT_QUEUE_STANCHION
  {
    const { ox, oy } = getPos(307);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 8, 2, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 6, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 10, oy + 26, 12, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 14, oy + 6, 4, 21, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 15, oy + 6, 2, 21, '#ffffff');
    fillRect(ox + 13, oy + 4, 6, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 0,  oy + 9, 14, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 18, oy + 9, 14, 3, PALETTE.GERMAN_RED);
  }

  // ID 308: AIRPORT_LUGGAGE_CART
  {
    const { ox, oy } = getPos(308);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 12, 24, 14, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 6, oy + 14, 20, 10, PALETTE.ASPHALT_DARK);
    fillRect(ox + 4, oy + 6, 10, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 6, 10, 2, PALETTE.GERMAN_RED);
    fillRect(ox + 6,  oy + 25, 4, 4, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 22, oy + 25, 4, 4, PALETTE.ASPHALT_DARKEST);
  }

  // ID 309: AIRPORT_DUTY_FREE_STAND
  {
    const { ox, oy } = getPos(309);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.GERMAN_GOLD);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 4, oy + 12, 24, 2, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 4, oy + 20, 24, 2, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 6,  oy + 6, 3, 5, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 11, oy + 7, 4, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 17, oy + 6, 4, 5, PALETTE.CAR_CRIMSON);
    fillRect(ox + 23, oy + 6, 3, 5, PALETTE.CAR_TEAL);
    fillRect(ox + 6,  oy + 14, 5, 5, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 13, oy + 14, 6, 5, PALETTE.GERMAN_GOLD);
    fillRect(ox + 21, oy + 14, 5, 5, PALETTE.CAR_CRIMSON);
  }

  // ID 310: AIRPORT_FICUS_PLANTER
  {
    const { ox, oy } = getPos(310);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8, oy + 18, 16, 12, '#ffffff');
    fillRect(ox + 9, oy + 19, 14, 10, PALETTE.STUCCO_COOL_GREY);
    fillRect(ox + 14, oy + 12, 4, 7, PALETTE.WOOD_DARK);
    fillRect(ox + 15, oy + 12, 2, 7, PALETTE.WOOD_BASE);
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.FOLIAGE_BASE;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 7, 8, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 12, oy + 4, 3, 2, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 18, oy + 5, 3, 2, PALETTE.FOLIAGE_LIGHT);
  }

  // ---------------------------------------------------------------------------
  // 15. Rathaus (Town Hall) & Civic Props (IDs 311–318)
  // ---------------------------------------------------------------------------

  // ID 311: TOWNHALL_REGISTRY_DESK
  {
    const { ox, oy } = getPos(311);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 10, 24, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 8, oy + 12, 16, 10, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 5, oy + 4, 6, 6, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 5, 4, 4, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 20, oy + 14, 4, 4, PALETTE.GERMAN_GOLD);
    fillRect(ox + 14, oy + 14, 5, 4, '#ffffff');
  }

  // ID 312: TOWNHALL_ARCHIVE_CABINET
  {
    const { ox, oy } = getPos(312);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 2, 26, 28, PALETTE.CONCRETE_DARK);
    fillRect(ox + 4, oy + 3, 24, 26, PALETTE.ASPHALT_MID);
    for (let d = 0; d < 4; d++) {
      const dy = oy + 4 + d * 6;
      fillRect(ox + 5, dy, 22, 5, PALETTE.ASPHALT_DARK);
      fillRect(ox + 9,  dy + 1, 6, 2, PALETTE.GERMAN_GOLD);
      fillRect(ox + 18, dy + 2, 4, 1, PALETTE.STONE_LIGHTEST);
    }
  }

  // ID 313: TOWNHALL_BANNER_FLAG
  {
    const { ox, oy } = getPos(313);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 5, oy + 1, 3, 30, PALETTE.GERMAN_GOLD);
    fillRect(ox + 4, oy + 0, 5, 3, PALETTE.GERMAN_GOLD);
    fillRect(ox + 8, oy + 3,  20, 6, PALETTE.IRON_METAL);
    fillRect(ox + 8, oy + 9,  20, 6, PALETTE.GERMAN_RED);
    fillRect(ox + 8, oy + 15, 20, 6, PALETTE.GERMAN_GOLD);
    fillRect(ox + 10, oy + 21, 16, 8, PALETTE.CAR_NAVY);
    fillRect(ox + 14, oy + 23, 8, 4, PALETTE.GERMAN_GOLD);
  }

  // ID 314: TOWNHALL_NOTICE_BOARD
  {
    const { ox, oy } = getPos(314);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 2, 28, 28, PALETTE.WOOD_WALNUT);
    fillRect(ox + 4, oy + 4, 24, 24, PALETTE.WOOD_BASE);
    fillRect(ox + 6,  oy + 6,  9, 10, '#ffffff');
    fillRect(ox + 8,  oy + 13, 3, 2, PALETTE.GERMAN_RED);
    fillRect(ox + 17, oy + 6,  9, 10, '#ffffff');
    fillRect(ox + 19, oy + 13, 3, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6,  oy + 18, 20, 8, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 8,  oy + 20, 16, 1, PALETTE.ASPHALT_DARKEST);
  }

  // ID 315: TOWNHALL_EXECUTIVE_CHAIR
  {
    const { ox, oy } = getPos(315);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 4, 20, 20, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 8, oy + 6, 16, 16, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 11, oy + 9, 2, 2, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 19, oy + 9, 2, 2, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 15, oy + 14, 2, 2, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 4,  oy + 12, 3, 10, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 25, oy + 12, 3, 10, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 10, oy + 25, 12, 4, PALETTE.WOOD_WALNUT);
  }

  // ID 316: TOWNHALL_QUEUE_DISPENSER
  {
    const { ox, oy } = getPos(316);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 8,  oy + 4, 16, 24, PALETTE.ASPHALT_MID);
    fillRect(ox + 6,  oy + 27, 20, 3, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 10, oy + 6, 12, 10, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 12, oy + 8, 8, 3, PALETTE.DENIM_BLUE);
    fillRect(ox + 11, oy + 18, 10, 2, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 13, oy + 19, 6, 4, '#ffffff');
  }

  // ID 317: TOWNHALL_BROCHURE_RACK
  {
    const { ox, oy } = getPos(317);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 4, 24, 26, PALETTE.CAR_TEAL);
    fillRect(ox + 6, oy + 6, 20, 22, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 8,  oy + 8,  6, 5, PALETTE.GERMAN_RED);
    fillRect(ox + 16, oy + 8,  6, 5, PALETTE.POST_YELLOW);
    fillRect(ox + 8,  oy + 15, 6, 5, PALETTE.DENIM_BLUE);
    fillRect(ox + 16, oy + 15, 6, 5, PALETTE.TRAFFIC_GREEN);
    fillRect(ox + 8,  oy + 22, 6, 5, PALETTE.CAR_ORANGE);
    fillRect(ox + 16, oy + 22, 6, 5, PALETTE.GERMAN_GOLD);
  }

  // ID 318: TOWNHALL_PORTRAIT_WALL
  {
    const { ox, oy } = getPos(318);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 3, 24, 24, PALETTE.GERMAN_GOLD);
    fillRect(ox + 6, oy + 5, 20, 20, PALETTE.WOOD_WALNUT);
    fillRect(ox + 8, oy + 7, 16, 16, PALETTE.WOOD_DARKEST);
    fillRect(ox + 12, oy + 9, 8, 8, PALETTE.SKIN_BASE);
    fillRect(ox + 10, oy + 8, 12, 4, PALETTE.HAIR_SILVER);
    fillRect(ox + 10, oy + 16, 12, 7, PALETTE.POLICE_NAVY);
    fillRect(ox + 14, oy + 17, 4, 6, PALETTE.GERMAN_GOLD);
  }

  // ---------------------------------------------------------------------------
  // 16. Exterior Urban Streetscape Props (IDs 319–335)
  // ---------------------------------------------------------------------------

  // ID 319: MARKET_STALL_STRIPED
  {
    const { ox, oy } = getPos(319);
    ctx.clearRect(ox, oy, 32, 32);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.GERMAN_RED : '#ffffff';
      ctx.fillRect(ox + x, oy, 8, 12);
      ctx.fillStyle = (x % 16 === 0) ? '#7f1d1d' : '#cbd5e1';
      ctx.fillRect(ox + x, oy + 12, 8, 3);
    }
    fillRect(ox + 2, oy + 15, 3, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 27, oy + 15, 3, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 2, oy + 18, 28, 12, PALETTE.WOOD_BASE);
    fillRect(ox + 5,  oy + 20, 5, 4, PALETTE.GERMAN_RED);
    fillRect(ox + 13, oy + 19, 6, 5, PALETTE.CAR_ORANGE);
    fillRect(ox + 22, oy + 20, 5, 4, PALETTE.POST_YELLOW);
  }

  // ID 320: BEER_GARDEN_TABLE_BENCH
  {
    const { ox, oy } = getPos(320);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 4, PALETTE.WOOD_BLONDE);
    fillRect(ox + 4, oy + 8, 2, 4, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 26, oy + 8, 2, 4, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 1, oy + 12, 30, 8, PALETTE.WOOD_BLONDE);
    fillRect(ox + 1, oy + 12, 30, 2, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 4, oy + 20, 3, 4, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 25, oy + 20, 3, 4, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 2, oy + 24, 28, 4, PALETTE.WOOD_BLONDE);
    fillRect(ox + 4, oy + 28, 2, 3, PALETTE.FOLIAGE_DARKEST);
    fillRect(ox + 26, oy + 28, 2, 3, PALETTE.FOLIAGE_DARKEST);
  }

  // ID 321: STREET_LAMP_ORNATE_GAS
  {
    const { ox, oy } = getPos(321);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 10, oy + 27, 12, 4, PALETTE.IRON_METAL);
    fillRect(ox + 14, oy + 12, 4, 16, PALETTE.IRON_METAL);
    fillRect(ox + 13, oy + 16, 6, 2, PALETTE.IRON_METAL);
    fillRect(ox + 10, oy + 10, 12, 3, PALETTE.IRON_METAL);
    fillRect(ox + 9, oy + 2, 14, 9, PALETTE.IRON_METAL);
    fillRect(ox + 11, oy + 3, 10, 7, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 14, oy + 4, 4, 5, PALETTE.LIGHT_AMBER);
    fillRect(ox + 15, oy + 5, 2, 3, PALETTE.POST_YELLOW_GLOW);
  }

  // ID 322: PLANTER_STONE_CARVED
  {
    const { ox, oy } = getPos(322);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 17, PALETTE.STONE_BASE);
    fillRect(ox + 4, oy + 14, 24, 13, PALETTE.STONE_LIGHT);
    fillRect(ox + 2, oy + 12, 28, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 8, 24, 6, PALETTE.GRASS_DARKEST);
    fillRect(ox + 5, oy + 5, 5, 5, PALETTE.GERMAN_RED);
    fillRect(ox + 13, oy + 4, 6, 5, PALETTE.GERMAN_RED);
    fillRect(ox + 22, oy + 5, 5, 5, PALETTE.POST_YELLOW);
    fillRect(ox + 7,  oy + 14, 2, 6, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 18, oy + 14, 2, 8, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 24, oy + 14, 2, 5, PALETTE.FOLIAGE_BASE);
  }

  // ID 323: BICYCLE_RACK_STATION
  {
    const { ox, oy } = getPos(323);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 10, 28, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 4, oy + 10, 3, 19, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 25, oy + 10, 3, 19, PALETTE.STONE_LIGHTEST);
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 8, oy + 24, 5, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 8, oy + 14, 8, 6, PALETTE.GERMAN_RED);
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 22, oy + 24, 5, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 16, oy + 14, 8, 6, PALETTE.DENIM_BLUE);
  }

  // ID 324: RECYCLING_BIN_MODERN
  {
    const { ox, oy } = getPos(324);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 8, 28, 22, PALETTE.CONCRETE_DARK);
    fillRect(ox + 3,  oy + 10, 6, 18, PALETTE.DENIM_BLUE);
    fillRect(ox + 4,  oy + 12, 4, 3, '#ffffff');
    fillRect(ox + 10, oy + 10, 6, 18, PALETTE.POST_YELLOW);
    fillRect(ox + 11, oy + 12, 4, 3, '#ffffff');
    fillRect(ox + 17, oy + 10, 6, 18, PALETTE.FOLIAGE_BASE);
    fillRect(ox + 18, oy + 12, 4, 3, '#ffffff');
    fillRect(ox + 24, oy + 10, 5, 18, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 25, oy + 12, 3, 3, '#ffffff');
  }

  // ID 325: TOURIST_INFO_KIOSK
  {
    const { ox, oy } = getPos(325);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 2, 20, 28, PALETTE.GLASS_TINT_DEEP);
    fillRect(ox + 8, oy + 4, 16, 24, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 14, oy + 6, 4, 2, PALETTE.NEON_CYAN);
    fillRect(ox + 15, oy + 9, 2, 5, PALETTE.NEON_CYAN);
    fillRect(ox + 9, oy + 15, 14, 11, PALETTE.GLASS_SPECULAR);
    fillRect(ox + 10, oy + 16, 12, 9, PALETTE.DENIM_BLUE);
    fillRect(ox + 13, oy + 16, 2, 9, PALETTE.POST_YELLOW);
    fillRect(ox + 10, oy + 20, 12, 2, PALETTE.POST_YELLOW);
  }

  // ID 326: DOCK_MOORING_POST
  {
    const { ox, oy } = getPos(326);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 10, oy + 6, 12, 24, PALETTE.WOOD_DARK);
    fillRect(ox + 12, oy + 4, 8, 4, PALETTE.WOOD_BASE);
    fillRect(ox + 13, oy + 2, 6, 3, PALETTE.WOOD_LIGHT);
    for (let r = 0; r < 3; r++) {
      fillRect(ox + 8, oy + 14 + r * 3, 16, 2, PALETTE.CREAM_HIGHLIGHT);
      fillRect(ox + 9, oy + 15 + r * 3, 14, 1, PALETTE.WOOD_BLONDE);
    }
    fillRect(ox + 6, oy + 10, 20, 3, PALETTE.IRON_METAL);
  }

  // ID 327: DOCK_ROWBOAT_TIED
  {
    const { ox, oy } = getPos(327);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 18, 28, 12, PALETTE.WATER_MID);
    ctx.fillStyle = PALETTE.WOOD_BASE;
    ctx.beginPath();
    ctx.ellipse(ox + 16, oy + 16, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.WOOD_LIGHT;
    ctx.beginPath();
    ctx.ellipse(ox + 16, oy + 16, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 14, oy + 10, 4, 12, PALETTE.WOOD_OAK);
    fillRect(ox + 6, oy + 12, 20, 1, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 6, oy + 19, 20, 1, PALETTE.CREAM_HIGHLIGHT);
  }

  // ID 328: HOMESTEAD_GARDEN_SHED
  {
    const { ox, oy } = getPos(328);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 3, oy + 8, 26, 22, PALETTE.WOOD_CHESTNUT);
    for (let x = 4; x < 28; x += 4) {
      fillRect(ox + x, oy + 8, 1, 22, PALETTE.WOOD_DARKEST);
    }
    fillRect(ox + 1, oy + 3, 30, 6, PALETTE.CLAY_BASE);
    fillRect(ox + 1, oy + 3, 30, 2, PALETTE.CLAY_LIGHT);
    fillRect(ox + 10, oy + 12, 12, 18, PALETTE.WOOD_DARK);
    fillRect(ox + 9,  oy + 15, 4, 2, PALETTE.IRON_METAL);
    fillRect(ox + 9,  oy + 24, 4, 2, PALETTE.IRON_METAL);
    fillRect(ox + 19, oy + 20, 2, 2, PALETTE.GERMAN_GOLD);
  }

  // ID 329: HOMESTEAD_WHEELBARROW
  {
    const { ox, oy } = getPos(329);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 10, 12, 3, PALETTE.WOOD_OAK);
    fillRect(ox + 8, oy + 16, 3, 12, PALETTE.WOOD_DARK);
    ctx.fillStyle = PALETTE.IRON_METAL;
    ctx.beginPath();
    ctx.arc(ox + 25, oy + 22, 5, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 10, oy + 10, 15, 11, PALETTE.CAR_TEAL);
    fillRect(ox + 12, oy + 8, 12, 4, PALETTE.WOOD_DARKEST);
  }

  // ID 330: HOMESTEAD_FIREWOOD_STACK
  {
    const { ox, oy } = getPos(330);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 4, 28, 4, PALETTE.WOOD_DARK);
    for (let row = 0; row < 3; row++) {
      const ly = oy + 8 + row * 7;
      for (let col = 0; col < 4; col++) {
        const lx = ox + 4 + col * 6;
        ctx.fillStyle = PALETTE.WOOD_BASE;
        ctx.beginPath();
        ctx.arc(lx + 3, ly + 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.CREAM_HIGHLIGHT;
        ctx.beginPath();
        ctx.arc(lx + 3, ly + 3, 2, 0, Math.PI * 2);
        ctx.fill();
        fillRect(lx + 2, ly + 2, 2, 2, PALETTE.WOOD_DARKEST);
      }
    }
  }

  // ID 331: HOMESTEAD_BEEHIVE
  {
    const { ox, oy } = getPos(331);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 6, oy + 6,  20, 6, PALETTE.POST_YELLOW);
    fillRect(ox + 6, oy + 13, 20, 6, '#ffffff');
    fillRect(ox + 6, oy + 20, 20, 6, PALETTE.POST_YELLOW);
    fillRect(ox + 4, oy + 3, 24, 3, PALETTE.WOOD_DARK);
    fillRect(ox + 8, oy + 26, 16, 3, PALETTE.WOOD_OAK);
    fillRect(ox + 10, oy + 24, 12, 2, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 4,  oy + 12, 2, 2, PALETTE.GERMAN_GOLD);
    fillRect(ox + 25, oy + 10, 2, 2, PALETTE.GERMAN_GOLD);
  }

  // ID 332: NATURE_MOSSY_LOG
  {
    const { ox, oy } = getPos(332);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 2, oy + 12, 28, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 4, oy + 14, 24, 10, PALETTE.WOOD_BASE);
    fillRect(ox + 26, oy + 13, 4, 12, PALETTE.WOOD_LIGHT);
    fillRect(ox + 27, oy + 15, 2, 8, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 4, oy + 10, 20, 4, PALETTE.GRASS_DARKEST);
    fillRect(ox + 6, oy + 9, 16, 3, PALETTE.GRASS_DARK);
    fillRect(ox + 8, oy + 9, 10, 2, PALETTE.GRASS_BASE);
    fillRect(ox + 8,  oy + 14, 4, 3, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 16, oy + 13, 5, 3, PALETTE.CREAM_HIGHLIGHT);
    fillRect(ox + 12, oy + 6, 3, 4, PALETTE.FOLIAGE_LIGHT);
  }

  // ID 333: NATURE_BOULDER_GRANITE
  {
    const { ox, oy } = getPos(333);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 28, 14, 3, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 28, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.STONE_DARK;
    ctx.beginPath();
    ctx.ellipse(ox + 16, oy + 17, 13, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.STONE_BASE;
    ctx.beginPath();
    ctx.ellipse(ox + 14, oy + 15, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 8, oy + 10, 6, 4, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 15, oy + 9, 4, 3, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 18, oy + 14, 4, 3, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 7,  oy + 22, 6, 3, PALETTE.GRASS_DARKEST);
    fillRect(ox + 18, oy + 22, 8, 3, PALETTE.GRASS_DARKEST);
  }

  // ID 334: NATURE_PICNIC_TABLE
  {
    const { ox, oy } = getPos(334);
    ctx.clearRect(ox, oy, 32, 32);
    fillRect(ox + 4, oy + 4, 24, 4, PALETTE.WOOD_BASE);
    fillRect(ox + 2, oy + 11, 28, 9, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 2, oy + 11, 28, 2, PALETTE.WOOD_LIGHT);
    fillRect(ox + 4, oy + 23, 24, 4, PALETTE.WOOD_BASE);
    fillRect(ox + 12, oy + 14, 8, 4, PALETTE.STONE_BASE);
    fillRect(ox + 14, oy + 15, 4, 2, PALETTE.ASPHALT_DARKEST);
  }

  // ID 335: MARKET_STALL_FLOWERS
  {
    const { ox, oy } = getPos(335);
    ctx.clearRect(ox, oy, 32, 32);
    for (let x = 0; x < 32; x += 8) {
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.FOLIAGE_BASE : '#ffffff';
      ctx.fillRect(ox + x, oy, 8, 12);
      ctx.fillStyle = (x % 16 === 0) ? PALETTE.FOLIAGE_DARKEST : '#cbd5e1';
      ctx.fillRect(ox + x, oy + 12, 8, 3);
    }
    fillRect(ox + 2, oy + 15, 3, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 27, oy + 15, 3, 14, PALETTE.WOOD_DARK);
    fillRect(ox + 2, oy + 18, 28, 12, PALETTE.WOOD_BASE);
    fillRect(ox + 5,  oy + 18, 6, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 6,  oy + 16, 4, 3, PALETTE.GERMAN_RED);
    fillRect(ox + 13, oy + 18, 6, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 14, oy + 16, 4, 3, PALETTE.POST_YELLOW);
    fillRect(ox + 21, oy + 18, 6, 6, PALETTE.STONE_LIGHTEST);
    fillRect(ox + 22, oy + 16, 4, 3, PALETTE.DENIM_BLUE);
  }

  // ---------------------------------------------------------------------------
  // 17. Expanded Foliage & Tree Varietals (IDs 336–343)
  // ---------------------------------------------------------------------------

  // ID 336: TREE_TRUNK_BIRCH
  {
    const { ox, oy } = getPos(336);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 10, 3, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 7, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 12, oy, 8, 29, PALETTE.PLASTER_LIGHT);
    fillRect(ox + 13, oy, 6, 28, '#ffffff');
    fillRect(ox + 10, oy + 26, 4, 4, PALETTE.PLASTER_BASE);
    fillRect(ox + 18, oy + 26, 4, 4, PALETTE.PLASTER_BASE);
    fillRect(ox + 12, oy + 4,  4, 1, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 15, oy + 8,  5, 1, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 13, oy + 13, 6, 1, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 12, oy + 18, 4, 1, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 15, oy + 22, 5, 1, PALETTE.ASPHALT_DARKEST);
    fillRect(ox + 11, oy + 26, 10, 2, PALETTE.ASPHALT_DARKEST);
  }

  // ID 337: TREE_CANOPY_BIRCH
  {
    const { ox, oy } = getPos(337);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 14, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_BASE;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 13, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    ctx.beginPath();
    ctx.arc(ox + 14, oy + 11, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_LIGHTEST;
    ctx.beginPath();
    ctx.arc(ox + 13, oy + 9, 6, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 6,  oy + 18, 2, 8, PALETTE.GRASS_LIGHT);
    fillRect(ox + 10, oy + 22, 2, 7, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 20, oy + 22, 2, 7, PALETTE.GRASS_LIGHTEST);
    fillRect(ox + 24, oy + 18, 2, 8, PALETTE.GRASS_LIGHT);
  }

  // ID 338: TREE_TRUNK_APPLE
  {
    const { ox, oy } = getPos(338);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    if (typeof ctx.ellipse === 'function') ctx.ellipse(ox + 16, oy + 29, 12, 3, 0, 0, Math.PI * 2);
    else ctx.arc(ox + 16, oy + 29, 8, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 11, oy + 10, 10, 19, PALETTE.WOOD_DARK);
    fillRect(ox + 13, oy + 10, 6, 18, PALETTE.WOOD_BASE);
    fillRect(ox + 8,  oy + 25, 5, 5, PALETTE.WOOD_DARKEST);
    fillRect(ox + 19, oy + 25, 5, 5, PALETTE.WOOD_DARKEST);
    fillRect(ox + 6,  oy + 2, 8, 9, PALETTE.WOOD_DARK);
    fillRect(ox + 18, oy + 2, 8, 9, PALETTE.WOOD_DARK);
  }

  // ID 339: TREE_CANOPY_APPLE
  {
    const { ox, oy } = getPos(339);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 15, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_BASE;
    ctx.beginPath();
    ctx.arc(ox + 14, oy + 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_LIGHT;
    ctx.beginPath();
    ctx.arc(ox + 13, oy + 10, 6, 0, Math.PI * 2);
    ctx.fill();
    const apples = [
      { x: 9,  y: 11 },
      { x: 18, y: 8 },
      { x: 22, y: 15 },
      { x: 12, y: 19 },
      { x: 19, y: 21 },
      { x: 14, y: 12 }
    ];
    for (const a of apples) {
      fillRect(ox + a.x, oy + a.y, 3, 3, PALETTE.GERMAN_RED);
      fillRect(ox + a.x, oy + a.y, 1, 1, PALETTE.CAR_ORANGE);
    }
  }

  // ID 340: TREE_CANOPY_LINDEN
  {
    const { ox, oy } = getPos(340);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 15, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_BASE;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 13, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.SKIN_ROSY;
    const blossoms = [
      { x: 10, y: 8,  r: 5 },
      { x: 18, y: 7,  r: 6 },
      { x: 8,  y: 15, r: 5 },
      { x: 22, y: 13, r: 6 },
      { x: 14, y: 16, r: 7 },
      { x: 16, y: 22, r: 5 }
    ];
    for (const b of blossoms) {
      ctx.beginPath();
      ctx.arc(ox + b.x, oy + b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    for (const b of blossoms) {
      fillRect(ox + b.x - 1, oy + b.y - 1, 2, 2, '#ffffff');
    }
  }

  // ID 341: TREE_CANOPY_MAPLE
  {
    const { ox, oy } = getPos(341);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.CLAY_DARKEST;
    ctx.beginPath();
    ctx.arc(ox + 16, oy + 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.GERMAN_RED;
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.CAR_ORANGE;
    ctx.beginPath();
    ctx.arc(ox + 14, oy + 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.POST_YELLOW;
    ctx.beginPath();
    ctx.arc(ox + 13, oy + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    fillRect(ox + 11, oy + 6, 4, 3, PALETTE.POST_YELLOW_GLOW);
    fillRect(ox + 18, oy + 8, 3, 2, PALETTE.POST_YELLOW_GLOW);
  }

  // ID 342: TREE_PINE_CANOPY_BL
  {
    const { ox, oy } = getPos(342);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 32, oy + 0);
    ctx.lineTo(ox + 32, oy + 28);
    ctx.lineTo(ox + 2,  oy + 28);
    ctx.lineTo(ox + 8,  oy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 32, oy + 2);
    ctx.lineTo(ox + 32, oy + 26);
    ctx.lineTo(ox + 4,  oy + 26);
    ctx.lineTo(ox + 10, oy + 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.beginPath();
    ctx.moveTo(ox + 32, oy + 4);
    ctx.lineTo(ox + 32, oy + 22);
    ctx.lineTo(ox + 8,  oy + 22);
    ctx.lineTo(ox + 14, oy + 12);
    ctx.closePath();
    ctx.fill();
    fillRect(ox + 6,  oy + 22, 6, 2, PALETTE.FOLIAGE_LIGHT);
    fillRect(ox + 12, oy + 12, 6, 2, PALETTE.FOLIAGE_LIGHT);
  }

  // ID 343: TREE_PINE_CANOPY_BR
  {
    const { ox, oy } = getPos(343);
    ctx.clearRect(ox, oy, 32, 32);
    ctx.fillStyle = PALETTE.FOLIAGE_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 0,  oy + 0);
    ctx.lineTo(ox + 24, oy + 14);
    ctx.lineTo(ox + 30, oy + 28);
    ctx.lineTo(ox + 0,  oy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.GRASS_DARKEST;
    ctx.beginPath();
    ctx.moveTo(ox + 0,  oy + 2);
    ctx.lineTo(ox + 22, oy + 14);
    ctx.lineTo(ox + 28, oy + 26);
    ctx.lineTo(ox + 0,  oy + 26);
    ctx.closePath();
    ctx.fill();
    fillRect(ox + 14, oy + 20, 3, 4, PALETTE.WOOD_CHESTNUT);
    fillRect(ox + 22, oy + 22, 3, 4, PALETTE.WOOD_CHESTNUT);
  }
}

/**
 * Universal Actor Drop Shadow Primitive
 */
function drawActorDropShadow(ctx, sx, sy, dir) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
  ctx.beginPath();
  const widthRadius = (dir === 'left' || dir === 'right') ? 7 : 9;
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(sx + 16, sy + 29, widthRadius, 3.5, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(sx + 16, sy + 29, widthRadius, 0, Math.PI * 2);
  }
  ctx.fill();
}

/**
 * Procedurally draws 4-directional, 4-frame walk cycles for all characters:
 *   - Player & 5 Story NPCs (Schmidt, Weber, Lukas, Greta, Hans)
 *   - 8 Pedestrian Crowd Archetypes (Commuter, Student, Tourist, Baker, Jogger, Police, Child, Senior)
 */
function drawAllCharacterSprites(ctx) {
  ctx.imageSmoothingEnabled = false;

  // 1. PLAYER
  function drawPlayer(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    // Legs & Sneakers
    ctx.fillStyle = PALETTE.DENIM_BLUE;
    if (dir === 'left' || dir === 'right') {
      const fwd = dir === 'left' ? -3 : 3;
      const legOffset = (frame === 0) ? fwd : (frame === 2 ? -fwd : 0);
      ctx.fillRect(sx + 14 + legOffset, sy + 21, 5, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 13 + legOffset, sy + 27, 6, 3);
      ctx.fillStyle = PALETTE.CAR_CRIMSON;
      ctx.fillRect(sx + 14 + legOffset, sy + 27, 4, 1);
    } else {
      ctx.fillRect(sx + 9, sy + 21 + stepL, 4, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 8, sy + 27 + stepL, 5, 3);
      ctx.fillStyle = PALETTE.CAR_CRIMSON;
      ctx.fillRect(sx + 9, sy + 27 + stepL, 3, 1);

      ctx.fillStyle = PALETTE.DENIM_BLUE;
      ctx.fillRect(sx + 19, sy + 21 + stepR, 4, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 19, sy + 27 + stepR, 5, 3);
      ctx.fillStyle = PALETTE.CAR_CRIMSON;
      ctx.fillRect(sx + 20, sy + 27 + stepR, 3, 1);
    }

    // Torso / Red Jacket
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.fillRect(sx + 8, sy + 12, 16, 9);
    ctx.fillStyle = PALETTE.BRICK_DEEP_RED;
    ctx.fillRect(sx + 8, sy + 19, 16, 2);

    // Messenger Strap
    if (dir === 'down') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx + 14, sy + 12, 4, 6);
      ctx.fillStyle = PALETTE.WOOD_PARQUET;
      ctx.fillRect(sx + 10, sy + 13, 2, 2);
      ctx.fillRect(sx + 12, sy + 15, 3, 2);
      ctx.fillRect(sx + 15, sy + 17, 3, 2);
      ctx.fillRect(sx + 18, sy + 19, 3, 2);
    } else if (dir === 'up') {
      ctx.fillStyle = PALETTE.WOOD_OAK;
      ctx.fillRect(sx + 18, sy + 14, 5, 6);
      ctx.fillStyle = PALETTE.WOOD_PARQUET;
      ctx.fillRect(sx + 10, sy + 13, 2, 8);
    }

    // Head & Hair
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 4, 12, 9);
    ctx.fillStyle = PALETTE.HAIR_BROWN;
    ctx.fillRect(sx + 8, sy + 2, 16, 5);
    ctx.fillRect(sx + 7, sy + 4, 3, 5);
    ctx.fillRect(sx + 22, sy + 4, 3, 5);
    ctx.fillStyle = PALETTE.WOOD_OAK;
    ctx.fillRect(sx + 11, sy + 1, 8, 2);

    // Eyes
    if (dir === 'down') {
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 12, sy + 7, 2, 3);
      ctx.fillRect(sx + 18, sy + 7, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 12, sy + 7, 1, 1);
      ctx.fillRect(sx + 18, sy + 7, 1, 1);
    } else if (dir === 'left') {
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 10, sy + 7, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 10, sy + 7, 1, 1);
    } else if (dir === 'right') {
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 20, sy + 7, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 21, sy + 7, 1, 1);
    }
  }

  // 2. SCHMIDT
  function drawSchmidt(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    // Uniform Pants
    ctx.fillStyle = PALETTE.ASPHALT_MID;
    ctx.fillRect(sx + 9, sy + 21 + stepL, 4, 6);
    ctx.fillRect(sx + 19, sy + 21 + stepR, 4, 6);
    ctx.fillStyle = PALETTE.WOOD_CHESTNUT;
    ctx.fillRect(sx + 8, sy + 27 + stepL, 5, 3);
    ctx.fillRect(sx + 19, sy + 27 + stepR, 5, 3);

    // Navy Officer Uniform
    ctx.fillStyle = PALETTE.POLICE_NAVY;
    ctx.fillRect(sx + 7, sy + 11, 18, 10);

    // Peaked Cap & Badge
    ctx.fillStyle = PALETTE.POLICE_NAVY;
    ctx.fillRect(sx + 8, sy + 0, 16, 6);
    ctx.fillStyle = PALETTE.GERMAN_GOLD;
    ctx.fillRect(sx + 14, sy + 2, 4, 3);

    // Head, Mustache
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 9, sy + 5, 14, 8);

    if (dir === 'down') {
      ctx.fillStyle = PALETTE.CONCRETE_DARK;
      ctx.fillRect(sx + 11, sy + 9, 10, 3);
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 12, sy + 7, 2, 2);
      ctx.fillRect(sx + 18, sy + 7, 2, 2);
    }
  }

  // 3. WEBER
  function drawWeber(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    // Skirt & Cardigan
    ctx.fillStyle = PALETTE.CONCRETE_DARK;
    ctx.fillRect(sx + 10, sy + 21 + stepL, 4, 6);
    ctx.fillRect(sx + 18, sy + 21 + stepR, 4, 6);
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(sx + 8, sy + 12, 16, 9);
    ctx.fillStyle = PALETTE.CAR_TEAL;
    ctx.fillRect(sx + 10, sy + 11, 12, 3);

    // Head & Hair Bun
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.HAIR_SILVER;
    ctx.fillRect(sx + 8, sy + 3, 16, 4);

    // Spectacles
    if (dir === 'down') {
      ctx.fillStyle = PALETTE.GERMAN_GOLD;
      ctx.fillRect(sx + 11, sy + 7, 4, 3);
      ctx.fillRect(sx + 17, sy + 7, 4, 3);
    }
  }

  // 4. LUKAS
  function drawLukas(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    // Chinos & Emerald Hoodie
    ctx.fillStyle = PALETTE.WOOD_BLONDE;
    ctx.fillRect(sx + 9, sy + 21 + stepL, 4, 6);
    ctx.fillRect(sx + 19, sy + 21 + stepR, 4, 6);
    ctx.fillStyle = PALETTE.FOLIAGE_BASE;
    ctx.fillRect(sx + 8, sy + 12, 16, 9);

    // Head & Hair
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.WOOD_PARQUET;
    ctx.fillRect(sx + 8, sy + 2, 16, 4);

    if (dir === 'down') {
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 12, sy + 7, 2, 3);
      ctx.fillRect(sx + 18, sy + 7, 2, 3);
    }
  }

  // 5. GRETA
  function drawGreta(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    ctx.fillStyle = PALETTE.DENIM_BLUE;
    ctx.fillRect(sx + 10, sy + 21 + stepL, 4, 5);
    ctx.fillRect(sx + 18, sy + 21 + stepR, 4, 5);
    ctx.fillStyle = PALETTE.POST_YELLOW;
    ctx.fillRect(sx + 8, sy + 11, 16, 10);
    ctx.fillStyle = PALETTE.POLICE_NAVY;
    ctx.fillRect(sx + 9, sy + 15, 14, 6);

    // Head & Auburn Bob
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.CAR_ORANGE;
    ctx.fillRect(sx + 8, sy + 3, 16, 4);
    ctx.fillStyle = PALETTE.GERMAN_GOLD;
    ctx.fillRect(sx + 9, sy + 4, 14, 2);

    if (dir === 'down') {
      ctx.fillStyle = PALETTE.FOLIAGE_BASE;
      ctx.fillRect(sx + 12, sy + 7, 2, 2);
      ctx.fillRect(sx + 18, sy + 7, 2, 2);
    }
  }

  // 6. HANS
  function drawHans(sx, sy, dir, frame) {
    const stepL = (frame === 0) ? 2 : (frame === 2 ? -1 : 0);
    const stepR = (frame === 2) ? 2 : (frame === 0 ? -1 : 0);

    drawActorDropShadow(ctx, sx, sy, dir);

    ctx.fillStyle = PALETTE.WOOD_WALNUT;
    ctx.fillRect(sx + 8, sy + 27 + stepL, 5, 3);
    ctx.fillRect(sx + 19, sy + 27 + stepR, 5, 3);
    ctx.fillStyle = PALETTE.GRASS_DARK;
    ctx.fillRect(sx + 9, sy + 15, 14, 12);

    // Straw Hat & Beard
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(sx + 9, sy + 8, 14, 6);
    ctx.fillStyle = PALETTE.WOOD_PARQUET;
    ctx.fillRect(sx + 5, sy + 3, 22, 3);
    ctx.fillRect(sx + 9, sy + 0, 14, 4);
  }

  // 7. COMMUTER
  function drawCommuter(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.fillRect(sx + 8, sy + 12, 16, 12); // Trench coat
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.fillRect(sx + 15, sy + 13, 2, 6); // Tie
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.HAIR_BROWN;
    ctx.fillRect(sx + 8, sy + 2, 16, 4);
    if (dir === 'down' || dir === 'right') {
      ctx.fillStyle = PALETTE.WOOD_WALNUT;
      ctx.fillRect(sx + 20, sy + 18, 6, 5); // Briefcase
    }
  }

  // 8. STUDENT
  function drawStudent(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.CAR_ORANGE;
    ctx.fillRect(sx + 8, sy + 12, 16, 10); // Hoodie
    ctx.fillStyle = PALETTE.SIDEWALK_BASE;
    ctx.fillRect(sx + 9, sy + 22, 14, 6);
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.IRON_METAL;
    ctx.fillRect(sx + 8, sy + 4, 16, 3); // Headphones
  }

  // 9. TOURIST
  function drawTourist(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.WOOD_BLONDE;
    ctx.fillRect(sx + 8, sy + 12, 16, 10); // Khaki vest
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.DENIM_BLUE;
    ctx.fillRect(sx + 7, sy + 2, 18, 4); // Blue cap
    ctx.fillStyle = PALETTE.IRON_METAL;
    ctx.fillRect(sx + 13, sy + 15, 6, 4); // Camera
  }

  // 10. BAKER
  function drawBaker(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 8, sy + 12, 16, 10);
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.fillRect(sx + 9, sy + 14, 14, 8); // Apron
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx + 8, sy + 0, 16, 6); // Toque
  }

  // 11. JOGGER
  function drawJogger(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.NEON_CYAN;
    ctx.fillRect(sx + 8, sy + 12, 16, 8); // Tracksuit
    ctx.fillStyle = PALETTE.ASPHALT_DARKEST;
    ctx.fillRect(sx + 9, sy + 20, 14, 4);
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.fillRect(sx + 8, sy + 4, 16, 2); // Headband
  }

  // 12. POLIZIST
  function drawPolizist(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.POLICE_NAVY;
    ctx.fillRect(sx + 8, sy + 12, 16, 10);
    ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
    ctx.fillRect(sx + 8, sy + 14, 16, 6); // High-vis vest
    ctx.fillStyle = PALETTE.SKIN_BASE;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.POLICE_NAVY;
    ctx.fillRect(sx + 8, sy + 1, 16, 5); // Police cap
  }

  // 13. KIND
  function drawKind(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.CAR_CRIMSON;
    ctx.fillRect(sx + 10, sy + 14, 12, 8);
    ctx.fillStyle = PALETTE.DENIM_BLUE;
    ctx.fillRect(sx + 10, sy + 22, 12, 5);
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 11, sy + 7, 10, 7);
    ctx.fillStyle = PALETTE.GERMAN_GOLD;
    ctx.fillRect(sx + 9, sy + 4, 14, 4); // Cap
  }

  // 14. SENIOR
  function drawSenior(sx, sy, dir, frame) {
    drawActorDropShadow(ctx, sx, sy, dir);
    ctx.fillStyle = PALETTE.WOOD_LIGHTEST;
    ctx.fillRect(sx + 8, sy + 12, 16, 12);
    ctx.fillStyle = PALETTE.SKIN_FAIR;
    ctx.fillRect(sx + 10, sy + 5, 12, 8);
    ctx.fillStyle = PALETTE.HAIR_SILVER;
    ctx.fillRect(sx + 8, sy + 2, 16, 4);
    if (dir === 'down' || dir === 'right') {
      ctx.fillStyle = PALETTE.WOOD_WALNUT;
      ctx.fillRect(sx + 21, sy + 16, 2, 14); // Cane
    }
  }

  const charDrawers = [
    { key: 'player', draw: drawPlayer },
    { key: 'schmidt', draw: drawSchmidt },
    { key: 'weber', draw: drawWeber },
    { key: 'lukas', draw: drawLukas },
    { key: 'greta', draw: drawGreta },
    { key: 'hans', draw: drawHans },
    { key: 'commuter', draw: drawCommuter },
    { key: 'student', draw: drawStudent },
    { key: 'tourist', draw: drawTourist },
    { key: 'baker', draw: drawBaker },
    { key: 'jogger', draw: drawJogger },
    { key: 'polizist', draw: drawPolizist },
    { key: 'kind', draw: drawKind },
    { key: 'senior', draw: drawSenior }
  ];

  charDrawers.forEach(({ key, draw }) => {
    DIRECTIONS.forEach((dir) => {
      for (let frame = 0; frame < 4; frame++) {
        const { sx, sy } = getCharacterSourceRect(key, dir, frame);
        ctx.clearRect(sx, sy, TILE_SIZE, TILE_SIZE);
        draw(sx, sy, dir, frame);
      }
    });
  });
}

/**
 * Procedurally draws 4-directional, 4-frame vehicle sprites (Sedan, Taxi, Van, Sports, Bus, etc.)
 */
function drawAllVehicleSprites(ctx) {
  ctx.imageSmoothingEnabled = false;

  const drawVehicleBase = (sx, sy, dir, bodyColor, accentColor, isTaxi = false, isBus = false, isVan = false) => {
    // Drop shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.40)';
    ctx.fillRect(sx + 2, sy + 26, 28, 4);

    if (dir === 'down') {
      // Front View
      ctx.fillStyle = bodyColor;
      ctx.fillRect(sx + 4, sy + 6, 24, 22);
      // Windshield
      ctx.fillStyle = PALETTE.GLASS_SPECULAR;
      ctx.fillRect(sx + 6, sy + 8, 20, 8);
      // Headlights
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(sx + 4, sy + 22, 4, 3);
      ctx.fillRect(sx + 24, sy + 22, 4, 3);
      // Grille / Bumper
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 10, sy + 22, 12, 4);
      // Tires
      ctx.fillStyle = PALETTE.TIRE_RUBBER;
      ctx.fillRect(sx + 2, sy + 18, 3, 8);
      ctx.fillRect(sx + 27, sy + 18, 3, 8);
    } else if (dir === 'up') {
      // Rear View
      ctx.fillStyle = bodyColor;
      ctx.fillRect(sx + 4, sy + 6, 24, 22);
      // Rear Window
      ctx.fillStyle = PALETTE.GLASS_TINT_DEEP;
      ctx.fillRect(sx + 6, sy + 8, 20, 6);
      // Taillights
      ctx.fillStyle = PALETTE.TRAFFIC_RED;
      ctx.fillRect(sx + 4, sy + 22, 4, 3);
      ctx.fillRect(sx + 24, sy + 22, 4, 3);
      // License plate
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 12, sy + 22, 8, 3);
    } else if (dir === 'left') {
      // Left Profile
      ctx.fillStyle = bodyColor;
      ctx.fillRect(sx + 2, sy + 10, 28, 16);
      ctx.fillRect(sx + 8, sy + 6, 16, 6); // Cabin
      // Windows
      ctx.fillStyle = PALETTE.GLASS_SPECULAR;
      ctx.fillRect(sx + 10, sy + 8, 12, 4);
      // Headlight & Taillight
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(sx + 2, sy + 14, 2, 3);
      ctx.fillStyle = PALETTE.TRAFFIC_RED;
      ctx.fillRect(sx + 28, sy + 14, 2, 3);
      // Wheels
      ctx.fillStyle = PALETTE.TIRE_RUBBER;
      ctx.fillRect(sx + 6, sy + 22, 6, 6);
      ctx.fillRect(sx + 20, sy + 22, 6, 6);
    } else if (dir === 'right') {
      // Right Profile
      ctx.fillStyle = bodyColor;
      ctx.fillRect(sx + 2, sy + 10, 28, 16);
      ctx.fillRect(sx + 8, sy + 6, 16, 6);
      ctx.fillStyle = PALETTE.GLASS_SPECULAR;
      ctx.fillRect(sx + 10, sy + 8, 12, 4);
      ctx.fillStyle = PALETTE.TRAFFIC_RED;
      ctx.fillRect(sx + 2, sy + 14, 2, 3);
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(sx + 28, sy + 14, 2, 3);
      // Wheels
      ctx.fillStyle = PALETTE.TIRE_RUBBER;
      ctx.fillRect(sx + 6, sy + 22, 6, 6);
      ctx.fillRect(sx + 20, sy + 22, 6, 6);
    }

    // Taxi Roof Sign
    if (isTaxi) {
      ctx.fillStyle = PALETTE.POST_YELLOW_GLOW;
      ctx.fillRect(sx + 12, sy + 2, 8, 3);
      ctx.fillStyle = PALETTE.IRON_METAL;
      ctx.fillRect(sx + 14, sy + 3, 4, 1);
    }
  };

  const vehicleConfigs = [
    { key: 'compact', body: PALETTE.CAR_CRIMSON, accent: PALETTE.BRICK_DEEP_RED },
    { key: 'taxi', body: PALETTE.TAXI_CREAM, accent: PALETTE.POST_YELLOW, isTaxi: true },
    { key: 'van', body: PALETTE.POST_YELLOW, accent: PALETTE.WOOD_PARQUET, isVan: true },
    { key: 'sports', body: PALETTE.CAR_CRIMSON, accent: PALETTE.CAR_ORANGE },
    { key: 'bus', body: PALETTE.TRAFFIC_GREEN, accent: '#ffffff', isBus: true },
    { key: 'sedan', body: PALETTE.CAR_NAVY, accent: PALETTE.DENIM_BLUE },
    { key: 'police', body: PALETTE.SIDEWALK_LIGHT, accent: PALETTE.POLICE_NAVY },
    { key: 'truck', body: PALETTE.CAR_TEAL, accent: PALETTE.ASPHALT_DARKEST }
  ];

  vehicleConfigs.forEach((cfg) => {
    DIRECTIONS.forEach((dir) => {
      for (let frame = 0; frame < 4; frame++) {
        const { sx, sy } = getVehicleSourceRect(cfg.key, dir, frame);
        ctx.clearRect(sx, sy, TILE_SIZE, TILE_SIZE);
        drawVehicleBase(sx, sy, dir, cfg.body, cfg.accent, cfg.isTaxi, cfg.isBus, cfg.isVan);
      }
    });
  });
}

/**
 * Creates and initializes the 1024x1024 procedural pixel-art atlas.
 * Safe for both headless Node.js and real browser environments.
 * 
 * @param {Object} [options={}]
 * @returns {Object} Atlas descriptor object
 */
export function createProceduralAtlas(options = {}) {
  const isHeadless = (typeof window === 'undefined' || typeof document === 'undefined' || !document.createElement);

  if (isHeadless && !options.mockCanvas) {
    return {
      canvas: null,
      ctx: null,
      width: ATLAS_WIDTH,
      height: ATLAS_HEIGHT,
      tileSize: TILE_SIZE,
      isHeadless: true,
      getTileSourceRect,
      getTileRect,
      getCharacterSourceRect,
      getSpriteRect,
      getVehicleSourceRect,
      getVehicleSpriteRect,
      getTileCanvas: (tileId) => null,
      getCharacterSprite: (type, dir, frame) => null,
      getVehicleSprite: (type, dir, colorIdx) => null,
      getInteriorTile: (tileId) => null
    };
  }

  const canvas = options.mockCanvas || document.createElement('canvas');
  canvas.width = ATLAS_WIDTH;
  canvas.height = ATLAS_HEIGHT;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    drawAllAtlasTiles(ctx);
    drawAllCharacterSprites(ctx);
    drawAllVehicleSprites(ctx);
  }

  const getTileCanvas = (tileId) => {
    if (typeof document === 'undefined' || !document.createElement || !canvas) return null;
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = TILE_SIZE;
    tileCanvas.height = TILE_SIZE;
    const tileCtx = tileCanvas.getContext('2d');
    const rect = getTileSourceRect(tileId, 0);
    tileCtx.drawImage(canvas, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, TILE_SIZE, TILE_SIZE);
    return tileCanvas;
  };

  const getCharacterSprite = (characterKey, direction = 'down', frame = 0) => {
    if (typeof document === 'undefined' || !document.createElement || !canvas) return null;
    const charCanvas = document.createElement('canvas');
    charCanvas.width = TILE_SIZE;
    charCanvas.height = TILE_SIZE;
    const charCtx = charCanvas.getContext('2d');
    const rect = getCharacterSourceRect(characterKey, direction, frame);
    charCtx.drawImage(canvas, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, TILE_SIZE, TILE_SIZE);
    return charCanvas;
  };

  const getVehicleSprite = (vehicleKey, direction = 'down', frame = 0) => {
    if (typeof document === 'undefined' || !document.createElement || !canvas) return null;
    const vehCanvas = document.createElement('canvas');
    vehCanvas.width = TILE_SIZE;
    vehCanvas.height = TILE_SIZE;
    const vehCtx = vehCanvas.getContext('2d');
    const rect = getVehicleSourceRect(vehicleKey, direction, frame);
    vehCtx.drawImage(canvas, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, TILE_SIZE, TILE_SIZE);
    return vehCanvas;
  };

  const getInteriorTile = (tileId) => {
    return getTileCanvas(tileId);
  };

  return {
    canvas,
    ctx,
    width: ATLAS_WIDTH,
    height: ATLAS_HEIGHT,
    tileSize: TILE_SIZE,
    isHeadless: false,
    getTileSourceRect,
    getTileRect,
    getCharacterSourceRect,
    getSpriteRect,
    getVehicleSourceRect,
    getVehicleSpriteRect,
    getTileCanvas,
    getCharacterSprite,
    getVehicleSprite,
    getInteriorTile
  };
}

/**
 * Interface alias for createProceduralAtlas
 */
export function generateAtlas(options = {}) {
  return createProceduralAtlas(options);
}
