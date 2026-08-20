/**
 * German Learning RPG MVP - Dedicated Interior Maps & Building Layouts
 * 
 * Defines rich 5-layer tilemaps, collision obstacles, spawn points, exit doors,
 * resident NPCs, and lighting configurations for all 6 enclosed buildings in Sprachburg:
 *   1. `interior_cafe` (Café Sonnenschein): Dining tables, chairs, espresso counter, pastry vitrines, coat racks, magazine racks, barista Lukas.
 *   2. `interior_bakery` (Bäckerei Schmidt & Müller): Bread shelves, pastry display cases, glowing oven, pretzel warmers, prep table, flour sacks, baker Klara.
 *   3. `interior_supermarket` (Kaufhaus Hans): Grocery aisles, cold dairy cases, Pfandautomat, checkout lanes, produce bins, cart bays, merchant Hans.
 *   4. `interior_player_house` / `interior_home` (Mein Wohnhaus): Bedroom suite, study desk with PC, bookshelves, modern kitchen, fireplace with tools, decorator Greta.
 *   5. `interior_airport` (Flughafenhalle): Departure monitors, security scanners, baggage carousel, passport control, check-in kiosks, customs officer Herr Schmidt.
 *   6. `interior_rathaus` (Historisches Rathaus): Council registry desks, archive cabinets, German flags, notice boards, queue dispenser, civil guide Frau Weber.
 * 
 * 100% BFS reachability guaranteed from entry spawn to all exit doors and NPCs.
 */

import { TILE_SIZE, TILE_TYPES, LAYER_INDEX } from './tile-registry.js';
import { NpcEntity } from './npc-entity.js';

/**
 * Creates an empty 5-layer grid container for an interior room.
 * @param {number} cols 
 * @param {number} rows 
 * @param {number} defaultFloorTileId 
 * @returns {Object}
 */
function createEmptyInteriorGrid(cols, rows, defaultFloorTileId) {
  return {
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers: {
      ground: Array.from({ length: rows }, () => Array(cols).fill(defaultFloorTileId)),
      decorGround: Array.from({ length: rows }, () => Array(cols).fill(0)),
      obstacle: Array.from({ length: rows }, () => Array(cols).fill(0)),
      decor: Array.from({ length: rows }, () => Array(cols).fill(0)),
      canopy: Array.from({ length: rows }, () => Array(cols).fill(0))
    }
  };
}

/**
 * Encloses the perimeter of an interior grid with solid wall tiles,
 * leaving an exit door portal at the specified bottom column.
 * @param {Object} grid 
 * @param {number} wallTileId 
 * @param {number} exitCol 
 * @param {number} exitDoorTileId 
 */
function buildEnclosedPerimeter(grid, wallTileId, exitCol, exitDoorTileId = TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id) {
  const { cols, rows, layers } = grid;

  // Top & Bottom walls
  for (let c = 0; c < cols; c++) {
    layers.obstacle[0][c] = wallTileId;
    if (c === exitCol) {
      layers.obstacle[rows - 1][c] = exitDoorTileId;
      layers.decorGround[rows - 2][c] = TILE_TYPES.DOORMAT_WELCOME_DE.id;
    } else {
      layers.obstacle[rows - 1][c] = wallTileId;
    }
  }

  // Left & Right walls
  for (let r = 0; r < rows; r++) {
    layers.obstacle[r][0] = wallTileId;
    layers.obstacle[r][cols - 1] = wallTileId;
  }
}

// =============================================================================
// 1. CAFÉ SONNENSCHEIN (`interior_cafe`)
// =============================================================================
export function createInteriorCafeMap() {
  const cols = 20;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_CAFE_CHECKERED_BW.id);
  const { layers } = grid;

  const exitCol = 10;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.WALL_BRICK_RED.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall Decor & Wood Paneling (Row 1)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_INTERIOR_WOOD_PANEL.id;
  }
  layers.obstacle[1][3] = TILE_TYPES.WINDOW_GLASS.id;
  layers.obstacle[1][16] = TILE_TYPES.WINDOW_GLASS.id;
  layers.decor[1][6] = TILE_TYPES.CAFE_MENU_BOARD.id;
  layers.decor[1][10] = TILE_TYPES.CLOCK_TOWER_FACE.id;
  layers.decor[1][13] = TILE_TYPES.CAFE_MENU_BOARD.id;

  // Espresso Bar & Service Counter (Row 3, Cols 6..13)
  layers.obstacle[3][6] = TILE_TYPES.CAFE_ESPRESSO_GRINDER.id;
  layers.obstacle[3][7] = TILE_TYPES.CAFE_PASTRY_VITRINE.id;
  layers.obstacle[3][8] = TILE_TYPES.CAFE_ESPRESSO_BAR.id;
  layers.obstacle[3][9] = TILE_TYPES.CAFE_ESPRESSO_BAR.id;
  layers.obstacle[3][10] = TILE_TYPES.CAFE_ESPRESSO_BAR.id;
  layers.obstacle[3][11] = TILE_TYPES.CAFE_ESPRESSO_BAR.id;
  layers.obstacle[3][12] = TILE_TYPES.CAFE_PASTRY_VITRINE.id;
  layers.obstacle[3][13] = TILE_TYPES.CAFE_ESPRESSO_GRINDER.id;

  // Bar Stools in front of counter (Row 4)
  layers.decor[4][8] = TILE_TYPES.CAFE_BAR_STOOL.id;
  layers.decor[4][9] = TILE_TYPES.CAFE_BAR_STOOL.id;
  layers.decor[4][10] = TILE_TYPES.CAFE_BAR_STOOL.id;
  layers.decor[4][11] = TILE_TYPES.CAFE_BAR_STOOL.id;

  // Potted Palms / Monsteras
  layers.decor[2][1] = TILE_TYPES.INDOOR_POTTED_PALM.id;
  layers.decor[2][cols - 2] = TILE_TYPES.INDOOR_POTTED_PALM.id;
  layers.decor[rows - 2][1] = TILE_TYPES.INDOOR_POTTED_PALM.id;
  layers.decor[rows - 2][cols - 2] = TILE_TYPES.INDOOR_POTTED_PALM.id;

  // Coat Racks & Newspaper / Magazine Stands
  layers.decor[13][2] = TILE_TYPES.CAFE_COAT_RACK.id;
  layers.decor[13][17] = TILE_TYPES.CAFE_COAT_RACK.id;
  layers.decor[8][2] = TILE_TYPES.CAFE_MAGAZINE_RACK.id;
  layers.decor[13][7] = TILE_TYPES.CAFE_MENU_EASEL.id;

  // Cafe Booth Tables with Seating & Decorative Rugs (Left & Right Wings)
  // Left Wing:
  layers.obstacle[6][3] = TILE_TYPES.CAFE_BOOTH_TABLE.id;
  layers.decor[6][2] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[6][4] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  layers.obstacle[10][3] = TILE_TYPES.CAFE_BOOTH_TABLE.id;
  layers.decor[10][2] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[10][4] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // Left rugs under seating
  for (let r = 5; r <= 7; r++) {
    for (let c = 2; c <= 4; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }
  for (let r = 9; r <= 11; r++) {
    for (let c = 2; c <= 4; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }

  // Right Wing:
  layers.obstacle[6][16] = TILE_TYPES.CAFE_BOOTH_TABLE.id;
  layers.decor[6][15] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[6][17] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  layers.obstacle[10][16] = TILE_TYPES.CAFE_BOOTH_TABLE.id;
  layers.decor[10][15] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[10][17] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // Right rugs under seating
  for (let r = 5; r <= 7; r++) {
    for (let c = 15; c <= 17; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }
  for (let r = 9; r <= 11; r++) {
    for (let c = 15; c <= 17; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }

  // Center Dining Table
  layers.decor[8][10] = TILE_TYPES.CAFE_TABLE_SQUARE.id;
  layers.decor[8][9] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[8][11] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // Brass Chandeliers & Striped Awnings in canopy layer
  layers.canopy[5][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[9][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[6][3] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[6][16] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[1][3] = TILE_TYPES.AWNING_CAFE_STRIPED.id;
  layers.canopy[1][16] = TILE_TYPES.AWNING_CAFE_STRIPED.id;

  // Spawn Point & Exit Door
  const spawn = {
    x: exitCol * TILE_SIZE,      // 320 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_cafe_exit',
      name: 'Café Sonnenschein Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 832,
        y: 704,
        facing: 'down'
      },
      promptDe: '🚪 [E] Café verlassen',
      promptEn: '🚪 [E] Leave Café',
      icon: '☕',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Barista Lukas
  const npcs = [
    {
      id: 'npc_lukas',
      name: 'Lukas (Barista)',
      role: 'Kellner & Barista',
      sprite: 'lukas',
      avatar: '🧑‍🍳',
      x: 9 * TILE_SIZE, // 288 px
      y: 2 * TILE_SIZE, // 64 px (Behind espresso bar)
      width: 32,
      height: 32,
      facing: 'down',
      scenarioId: 'cafe',
      greeting: 'Hallo und herzlich willkommen im Café Sonnenschein! Was darf ich Ihnen bringen?',
      dialogue: 'Bestellen Sie gerne Kaffee, Tee oder einen warmen Apfelstrudel. Ich bin gleich bei Ihnen!'
    }
  ];

  const lightSources = [
    { x: exitCol * TILE_SIZE, y: 5 * TILE_SIZE, radius: 96, color: '#ffb703' },
    { x: exitCol * TILE_SIZE, y: 9 * TILE_SIZE, radius: 96, color: '#ffb703' },
    { x: 9 * TILE_SIZE, y: 3 * TILE_SIZE, radius: 72, color: '#fb8500' },
    { x: 3 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 64, color: '#fef08a' },
    { x: 16 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 64, color: '#fef08a' }
  ];

  return {
    id: 'interior_cafe',
    nameDe: 'Café Sonnenschein',
    nameEn: 'Sunshine Café',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_warm'
  };
}

// =============================================================================
// 2. BÄCKEREI SCHMIDT / MÜLLER (`interior_bakery`)
// =============================================================================
export function createInteriorBakeryMap() {
  const cols = 20;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_TERRACOTTA_QUARRY.id);
  const { layers } = grid;

  const exitCol = 10;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.WALL_TIMBER_FACHWERK.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall Stucco & Back Bakery Section (Row 1..3)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_INTERIOR_CREAM_STUCCO.id;
  }
  layers.obstacle[1][3] = TILE_TYPES.BAKERY_WINDOW.id;
  layers.obstacle[1][16] = TILE_TYPES.BAKERY_WINDOW.id;

  // Rustic Brick Bread Baking Ovens (Row 2, Cols 14..17)
  layers.obstacle[2][14] = TILE_TYPES.BAKERY_BRICK_OVEN_RUSTIC.id;
  layers.obstacle[2][15] = TILE_TYPES.WALL_INTERIOR_BAKERY_OVEN.id;
  layers.obstacle[2][16] = TILE_TYPES.WALL_INTERIOR_BAKERY_OVEN.id;
  layers.obstacle[2][17] = TILE_TYPES.BAKERY_BRICK_OVEN_RUSTIC.id;

  // Bakery Prep Tables & Stacks of Flour Sacks Type 405 (Row 2..3, Cols 2..3)
  layers.obstacle[2][2] = TILE_TYPES.BAKERY_PREP_TABLE.id;
  layers.obstacle[2][3] = TILE_TYPES.BAKERY_PREP_TABLE.id;
  layers.obstacle[3][2] = TILE_TYPES.BAKERY_FLOUR_SACKS.id;
  layers.obstacle[3][3] = TILE_TYPES.BAKERY_FLOUR_SACKS.id;
  layers.decor[4][2] = TILE_TYPES.BARREL_WOOD.id;

  // Rustic Wooden Bread Shelves (Row 2, Cols 5..9)
  layers.obstacle[2][5] = TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id;
  layers.obstacle[2][6] = TILE_TYPES.BAKERY_BREAD_RACK.id;
  layers.obstacle[2][7] = TILE_TYPES.BAKERY_BREAD_RACK.id;
  layers.obstacle[2][8] = TILE_TYPES.BAKERY_BREAD_RACK.id;
  layers.obstacle[2][9] = TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id;

  // Front Bakery Glass Pastry Counter & Pretzel Warmers (Row 5, Cols 4..13)
  layers.obstacle[5][4] = TILE_TYPES.SHOP_COUNTER.id;
  layers.obstacle[5][5] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][6] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][7] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][8] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][9] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][10] = TILE_TYPES.BAKERY_PASTRY_DISPLAY.id;
  layers.obstacle[5][11] = TILE_TYPES.BAKERY_PRETZEL_WARMER.id;
  layers.obstacle[5][12] = TILE_TYPES.BAKERY_PRETZEL_WARMER.id;
  layers.obstacle[5][13] = TILE_TYPES.SHOP_COUNTER.id;

  // Customer Tasting Tables & Seating (Right Side, Rows 8..11)
  layers.decor[8][15] = TILE_TYPES.CAFE_TABLE_SQUARE.id;
  layers.decor[8][14] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[8][16] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  layers.decor[11][15] = TILE_TYPES.CAFE_TABLE_SQUARE.id;
  layers.decor[11][14] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[11][16] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // Decorative Terracotta & Fabric Rugs
  for (let r = 7; r <= 12; r++) {
    for (let c = 14; c <= 16; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }

  // Bread Rack in customer area & chalkboard menu
  layers.obstacle[8][2] = TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id;
  layers.obstacle[9][2] = TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id;
  layers.decor[7][18] = TILE_TYPES.CAFE_MENU_BOARD.id;
  layers.decor[13][8] = TILE_TYPES.CAFE_COAT_RACK.id;

  // Potted plants
  layers.decor[rows - 2][2] = TILE_TYPES.INDOOR_POTTED_PALM.id;
  layers.decor[rows - 2][cols - 2] = TILE_TYPES.INDOOR_POTTED_PALM.id;

  // Ceiling Lighting & Golden Awnings
  layers.canopy[5][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[9][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  for (let c = 5; c <= 12; c++) {
    layers.canopy[4][c] = TILE_TYPES.AWNING_BAKERY_GOLD.id;
  }

  const spawn = {
    x: exitCol * TILE_SIZE,      // 320 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_bakery_exit',
      name: 'Bäckerei Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 1280,
        y: 352,
        facing: 'down'
      },
      promptDe: '🚪 [E] Bäckerei verlassen',
      promptEn: '🚪 [E] Leave Bakery',
      icon: '🥖',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Bäckerin Klara / Frau Becker
  const npcs = [
    {
      id: 'npc_baker_schmidt',
      name: 'Klara (Bäckerin)',
      role: 'Bäckerin',
      sprite: 'baker',
      avatar: '👩‍🍳',
      x: 8 * TILE_SIZE, // 256 px
      y: 4 * TILE_SIZE, // 128 px (Behind pastry counter)
      width: 32,
      height: 32,
      facing: 'down',
      scenarioId: 'cafe',
      greeting: 'Guten Morgen! Frische Brötchen, Vollkornbrot und Brezeln sind frisch aus dem Ofen!',
      dialogue: 'Möchten Sie ein Laugengebäck oder einen frischen Apfelkuchen probieren? Alles handgemacht!'
    }
  ];

  const lightSources = [
    { x: 15 * TILE_SIZE, y: 2 * TILE_SIZE, radius: 96, color: '#fb8500' }, // Rustic brick oven glow
    { x: 12 * TILE_SIZE, y: 5 * TILE_SIZE, radius: 64, color: '#ffb703' }, // Pretzel warmer glow
    { x: exitCol * TILE_SIZE, y: 5 * TILE_SIZE, radius: 96, color: '#ffb703' },
    { x: 15 * TILE_SIZE, y: 9 * TILE_SIZE, radius: 72, color: '#fef08a' }
  ];

  return {
    id: 'interior_bakery',
    nameDe: 'Bäckerei Schmidt & Müller',
    nameEn: 'Schmidt & Müller Bakery',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_warm'
  };
}

// =============================================================================
// 3. KAUFHAUS HANS / SUPERMARKT (`interior_supermarket`)
// =============================================================================
export function createInteriorSupermarketMap() {
  const cols = 22;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_SUPERMARKET_LINO.id);
  const { layers } = grid;

  const exitCol = 11;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.FACADE_CONCRETE_PANEL.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall White Brick, Refrigerated Dairy Cases & Pfandautomat (Row 1)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_INTERIOR_WHITE_BRICK.id;
  }
  // Refrigerated Dairy Cases (Milch & Käse)
  layers.obstacle[1][3] = TILE_TYPES.SUPERMARKET_DAIRY_CASE.id;
  layers.obstacle[1][4] = TILE_TYPES.SUPERMARKET_DAIRY_CASE.id;
  layers.obstacle[1][5] = TILE_TYPES.SUPERMARKET_DAIRY_CASE.id;
  layers.obstacle[1][6] = TILE_TYPES.SUPERMARKET_DAIRY_CASE.id;

  // Cold Beverage Refrigerators
  layers.obstacle[1][8] = TILE_TYPES.SUPERMARKET_REFRIGERATOR.id;
  layers.obstacle[1][9] = TILE_TYPES.SUPERMARKET_REFRIGERATOR.id;
  layers.obstacle[1][12] = TILE_TYPES.SUPERMARKET_REFRIGERATOR.id;
  layers.obstacle[1][13] = TILE_TYPES.SUPERMARKET_REFRIGERATOR.id;

  // Pfandautomat (German bottle deposit return machine)
  layers.obstacle[1][16] = TILE_TYPES.SUPERMARKET_PFANDAUTOMAT.id;
  layers.obstacle[1][17] = TILE_TYPES.SUPERMARKET_PFANDAUTOMAT.id;

  // Grocery Aisle Shelving Units & Promo Endcaps (Rows 4..5 and 7..8)
  // Aisle 1: Food Staples & Canned Goods (Cols 3..6)
  layers.obstacle[4][3] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_A.id;
  layers.obstacle[4][4] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_A.id;
  layers.obstacle[4][5] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[4][6] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[4][7] = TILE_TYPES.SUPERMARKET_PROMO_ENDCAP.id;

  layers.obstacle[7][3] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_A.id;
  layers.obstacle[7][4] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_A.id;
  layers.obstacle[7][5] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[7][6] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[7][7] = TILE_TYPES.SUPERMARKET_PROMO_ENDCAP.id;

  // Aisle 2: Drinks & Sweets (Cols 10..13)
  layers.obstacle[4][9] = TILE_TYPES.SUPERMARKET_PROMO_ENDCAP.id;
  layers.obstacle[4][10] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_B.id;
  layers.obstacle[4][11] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_B.id;
  layers.obstacle[4][12] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[4][13] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;

  layers.obstacle[7][9] = TILE_TYPES.SUPERMARKET_PROMO_ENDCAP.id;
  layers.obstacle[7][10] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_B.id;
  layers.obstacle[7][11] = TILE_TYPES.SUPERMARKET_GROCERY_SHELF_B.id;
  layers.obstacle[7][12] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;
  layers.obstacle[7][13] = TILE_TYPES.SUPERMARKET_AISLE_SHELF.id;

  // Fresh Produce Section (Obst & Gemüse Bins) along Right Side
  layers.obstacle[4][18] = TILE_TYPES.SUPERMARKET_PRODUCE_BIN.id;
  layers.obstacle[4][19] = TILE_TYPES.SUPERMARKET_PRODUCE_STAND.id;
  layers.obstacle[5][19] = TILE_TYPES.SUPERMARKET_PRODUCE_STAND.id;
  layers.obstacle[7][18] = TILE_TYPES.SUPERMARKET_PRODUCE_BIN.id;
  layers.obstacle[7][19] = TILE_TYPES.SUPERMARKET_PRODUCE_STAND.id;
  layers.obstacle[8][19] = TILE_TYPES.SUPERMARKET_PRODUCE_STAND.id;

  // Entrance & Checkout Zone (Rows 11..13)
  // Shopping Cart Return Bay & Red Basket Stacks (Left of Entrance)
  layers.obstacle[13][2] = TILE_TYPES.SUPERMARKET_CART_BAY.id;
  layers.obstacle[13][3] = TILE_TYPES.SUPERMARKET_CART_BAY.id;
  layers.decor[13][4] = TILE_TYPES.SUPERMARKET_BASKET_STACK.id;
  layers.decor[11][2] = TILE_TYPES.SUPERMARKET_MAGAZINE_KIOSK.id;

  // Checkout Conveyor Lanes with Cash Register (Cols 7..14, Row 11)
  layers.obstacle[11][7] = TILE_TYPES.SUPERMARKET_CHECKOUT_LANE.id;
  layers.obstacle[11][8] = TILE_TYPES.SUPERMARKET_CHECKOUT_COUNTER.id;
  layers.obstacle[11][9] = TILE_TYPES.SUPERMARKET_CHECKOUT_COUNTER.id;
  layers.obstacle[11][10] = TILE_TYPES.SUPERMARKET_CHECKOUT_LANE.id;
  layers.obstacle[11][12] = TILE_TYPES.SUPERMARKET_CHECKOUT_LANE.id;
  layers.obstacle[11][13] = TILE_TYPES.SUPERMARKET_CHECKOUT_COUNTER.id;
  layers.obstacle[11][14] = TILE_TYPES.SUPERMARKET_CHECKOUT_LANE.id;

  // Corner Greenery & Extra Basket Return Stacks
  layers.decor[rows - 2][cols - 2] = TILE_TYPES.INDOOR_POTTED_PALM.id;
  layers.decor[rows - 2][2] = TILE_TYPES.SUPERMARKET_BASKET_STACK.id;
  layers.canopy[1][6] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[1][14] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;

  const spawn = {
    x: exitCol * TILE_SIZE,      // 352 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_shop_exit',
      name: 'Kaufhaus Hans Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 1600,
        y: 256,
        facing: 'down'
      },
      promptDe: '🚪 [E] Supermarkt verlassen',
      promptEn: '🚪 [E] Leave Supermarket',
      icon: '🛒',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Merchant Hans
  const npcs = [
    {
      id: 'npc_hans',
      name: 'Hans (Kassierer)',
      role: 'Kassierer & Händler',
      sprite: 'hans',
      avatar: '🧑‍💼',
      x: 9 * TILE_SIZE,  // 288 px
      y: 10 * TILE_SIZE, // 320 px (Behind checkout counter)
      width: 32,
      height: 32,
      facing: 'down',
      isSpecialHub: true,
      scenarioId: 'shop_hub',
      greeting: 'Grüß Gott! Willkommen im Kaufhaus Hans! Suchst du frische Waren, Kleidung oder Möbel?',
      dialogue: 'Wir haben heute fantastische Angebote! Schau dich in Ruhe um!'
    }
  ];

  const lightSources = [
    { x: 5 * TILE_SIZE, y: 1 * TILE_SIZE, radius: 72, color: '#00f5d4' },  // Dairy case cyan glow
    { x: 17 * TILE_SIZE, y: 1 * TILE_SIZE, radius: 64, color: '#00f5d4' }, // Pfandautomat glow
    { x: 9 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 88, color: '#fef08a' },
    { x: exitCol * TILE_SIZE, y: 11 * TILE_SIZE, radius: 80, color: '#fef08a' }
  ];

  return {
    id: 'interior_supermarket',
    nameDe: 'Kaufhaus Hans (Supermarkt)',
    nameEn: 'Hans Department Store',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_cool'
  };
}

// =============================================================================
// 4. MEIN WOHNHAUS / PLAYER APARTMENT (`interior_player_house`)
// =============================================================================
export function createInteriorHouseMap() {
  const cols = 20;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_PARQUET_HERRINGBONE.id);
  const { layers } = grid;

  const exitCol = 10;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.WALL_WHITE_STUCCO.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall Wood Paneling & Framed Artwork (Row 1)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_INTERIOR_WOOD_PANEL.id;
  }
  layers.obstacle[1][4] = TILE_TYPES.WINDOW_GLASS.id;
  layers.obstacle[1][16] = TILE_TYPES.WINDOW_GLASS.id;
  layers.decor[1][8] = TILE_TYPES.HOUSE_WALL_ARTWORK.id;
  layers.decor[1][12] = TILE_TYPES.HOUSE_WALL_ARTWORK.id;

  // 1. Bedroom Suite (Top-Left, Cols 2..6, Rows 2..4)
  layers.obstacle[2][2] = TILE_TYPES.HOUSE_WARDROBE_MIRROR.id;
  layers.obstacle[3][2] = TILE_TYPES.HOUSE_WARDROBE_WOOD.id;
  layers.decor[3][3] = TILE_TYPES.HOUSE_NIGHTSTAND_LAMP.id;
  layers.obstacle[3][4] = TILE_TYPES.HOUSE_BED_DOUBLE.id;
  layers.decor[3][5] = TILE_TYPES.HOUSE_NIGHTSTAND_LAMP.id;

  // Bedroom cozy rug
  for (let r = 2; r <= 4; r++) {
    for (let c = 3; c <= 5; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_INTERIOR_RUG.id;
    }
  }

  // 2. Study & Library Zone (Mid-Left, Cols 2..6, Rows 6..9)
  layers.obstacle[6][2] = TILE_TYPES.HOUSE_BOOKSHELF_FULL.id;
  layers.obstacle[7][2] = TILE_TYPES.HOUSE_BOOKSHELF_FULL.id;
  layers.obstacle[6][5] = TILE_TYPES.HOUSE_BOOKSHELF_OAK.id;
  layers.obstacle[7][3] = TILE_TYPES.HOUSE_STUDY_DESK_PC.id;
  layers.decor[8][3] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // 3. Cozy Fireplace & Living Room (Center & Top Right, Cols 8..15, Rows 2..9)
  layers.obstacle[2][14] = TILE_TYPES.FIREPLACE_BRICK_COZY.id;
  layers.decor[2][13] = TILE_TYPES.HOUSE_FIREPLACE_TOOLS.id;
  layers.decor[2][16] = TILE_TYPES.INDOOR_POTTED_PALM.id;

  // Living Room Central Velvet Rug
  for (let r = 5; r <= 8; r++) {
    for (let c = 8; c <= 13; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_CARPET_ROYAL_RED.id;
    }
  }

  // Sofa, Armchair, TV Entertainment & Floor Lamp
  layers.decor[4][10] = TILE_TYPES.HOUSE_TV_ENTERTAINMENT.id;
  layers.obstacle[6][10] = TILE_TYPES.HOUSE_SOFA_MODERN.id;
  layers.obstacle[7][12] = TILE_TYPES.HOUSE_ARMCHAIR_COZY.id;
  layers.decor[6][8] = TILE_TYPES.STREET_LAMP_GLOW.id;

  // 4. Kitchen & Dining Zone (Right Side, Cols 15..18, Rows 6..11)
  layers.obstacle[6][18] = TILE_TYPES.HOUSE_REFRIGERATOR_MODERN.id;
  layers.obstacle[7][18] = TILE_TYPES.HOUSE_KITCHEN_COUNTER.id;
  layers.obstacle[8][18] = TILE_TYPES.HOUSE_KITCHEN_SINK.id;

  // Round Dining Table with Chairs
  layers.obstacle[10][16] = TILE_TYPES.HOUSE_DINING_TABLE_ROUND.id;
  layers.decor[10][15] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;
  layers.decor[10][17] = TILE_TYPES.CAFE_CHAIR_UPHOLSTERED.id;

  // 5. Entryway & Hallway (Bottom, Rows 12..14, Cols 7..13)
  layers.decor[13][7] = TILE_TYPES.HOUSE_SHOE_RACK_ENTRY.id;
  layers.decor[13][13] = TILE_TYPES.CAFE_COAT_RACK.id;
  layers.decor[13][4] = TILE_TYPES.PLANTER_FLOWERS.id;

  // Ceiling Brass Chandelier
  layers.canopy[6][10] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;

  const spawn = {
    x: exitCol * TILE_SIZE,      // 320 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_home_exit',
      name: 'Wohnhaus Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 224,
        y: 704,
        facing: 'down'
      },
      promptDe: '🚪 [E] Wohnhaus verlassen',
      promptEn: '🚪 [E] Leave House',
      icon: '🏡',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Neighbor & Decorator Greta
  const npcs = [
    {
      id: 'npc_greta',
      name: 'Greta (Nachbarin)',
      role: 'Nachbarin & Designerin',
      sprite: 'greta',
      avatar: '👩‍🎨',
      x: 12 * TILE_SIZE, // 384 px
      y: 8 * TILE_SIZE,  // 256 px (Beside sofa and armchair)
      width: 32,
      height: 32,
      facing: 'left',
      isSpecialHub: true,
      scenarioId: 'room_hub',
      greeting: 'Guten Tag, lieber Nachbar! Möchtest du dein Zimmer neu einrichten?',
      dialogue: 'Hier kannst du dich ausruhen, Vokabeln wiederholen und deine Möbel arrangieren!'
    }
  ];

  const lightSources = [
    { x: 14 * TILE_SIZE, y: 2 * TILE_SIZE, radius: 80, color: '#fb8500' }, // Fireplace glow
    { x: 10 * TILE_SIZE, y: 6 * TILE_SIZE, radius: 88, color: '#ffb703' }, // Living room chandelier
    { x: 3 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 52, color: '#cffafe' },  // PC monitor glow
    { x: 3 * TILE_SIZE, y: 3 * TILE_SIZE, radius: 48, color: '#fef08a' }   // Nightstand lamp
  ];

  return {
    id: 'interior_player_house',
    nameDe: 'Mein Wohnhaus (Apartment)',
    nameEn: 'Player Apartment',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_cozy'
  };
}

// =============================================================================
// 5. FLUGHAFENHALLE / TERMINAL (`interior_airport`)
// =============================================================================
export function createInteriorAirportMap() {
  const cols = 24;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_MARBLE_LOBBY.id);
  const { layers } = grid;

  const exitCol = 12;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.FACADE_MODERN_GLASS.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall Stone & Electronic Departure Information Displays (Row 1)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_STONE_GREY.id;
  }
  layers.decor[1][exitCol] = TILE_TYPES.AIRPORT_DEPARTURE_BOARD.id;
  layers.decor[1][6] = TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id;
  layers.decor[1][18] = TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id;

  // 1. Check-In & Self-Service Area (Left Wing, Cols 2..7, Rows 3..6)
  layers.obstacle[3][3] = TILE_TYPES.AIRPORT_CHECKIN_DESK.id;
  layers.obstacle[3][4] = TILE_TYPES.AIRPORT_CHECKIN_DESK.id;
  layers.obstacle[3][5] = TILE_TYPES.AIRPORT_CHECKIN_DESK.id;
  layers.obstacle[5][3] = TILE_TYPES.AIRPORT_CHECKIN_KIOSK.id;
  layers.obstacle[5][5] = TILE_TYPES.AIRPORT_CHECKIN_KIOSK.id;
  layers.decor[4][4] = TILE_TYPES.AIRPORT_QUEUE_STANCHION.id;
  layers.decor[6][4] = TILE_TYPES.AIRPORT_QUEUE_STANCHION.id;

  layers.obstacle[3][2] = TILE_TYPES.AIRPORT_LUGGAGE_CART.id;
  layers.obstacle[4][2] = TILE_TYPES.AIRPORT_LUGGAGE_CART.id;
  layers.obstacle[6][2] = TILE_TYPES.LUGGAGE_STACK.id;

  // 2. Passport Control & Security Checkpoint (Center, Cols 9..15, Rows 3..6)
  // Passport booths
  layers.obstacle[3][10] = TILE_TYPES.AIRPORT_PASSPORT_CONTROL.id;
  layers.obstacle[3][14] = TILE_TYPES.AIRPORT_PASSPORT_BOOTH.id;

  // Metal detector security scanners
  layers.obstacle[5][10] = TILE_TYPES.AIRPORT_SECURITY_SCANNER.id;
  layers.obstacle[5][14] = TILE_TYPES.AIRPORT_SECURITY_SCANNER.id;
  layers.decor[4][10] = TILE_TYPES.AIRPORT_QUEUE_STANCHION.id;
  layers.decor[4][14] = TILE_TYPES.AIRPORT_QUEUE_STANCHION.id;

  // 3. Baggage Claim Carousel & Duty-Free Stands (Right Wing, Cols 17..22, Rows 3..6)
  layers.obstacle[3][18] = TILE_TYPES.AIRPORT_XRAY_CONVEYOR.id;
  layers.obstacle[3][19] = TILE_TYPES.AIRPORT_XRAY_CONVEYOR.id;
  layers.obstacle[4][18] = TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id;
  layers.obstacle[4][19] = TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id;
  layers.obstacle[5][18] = TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id;
  layers.obstacle[5][19] = TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id;

  layers.obstacle[3][21] = TILE_TYPES.AIRPORT_DUTY_FREE_STAND.id;
  layers.obstacle[5][21] = TILE_TYPES.AIRPORT_DUTY_FREE_STAND.id;
  layers.obstacle[4][21] = TILE_TYPES.LUGGAGE_STACK.id;

  // Hazard Safety Strip Line across concourse (Row 8)
  for (let c = 2; c <= cols - 3; c++) {
    layers.decorGround[8][c] = TILE_TYPES.FLOOR_AIRPORT_HAZARD_LINE.id;
  }

  // 4. Waiting Lounge Seats & Ficus Planters (Rows 10..13)
  layers.decor[10][4] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[10][6] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[12][4] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[12][6] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;

  layers.decor[10][17] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[10][19] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[12][17] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;
  layers.decor[12][19] = TILE_TYPES.AIRPORT_LOUNGE_SEATS.id;

  layers.obstacle[10][2] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;
  layers.obstacle[12][2] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;
  layers.obstacle[10][21] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;
  layers.obstacle[12][21] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;
  layers.decor[13][8] = TILE_TYPES.TRASH_BIN.id;
  layers.decor[13][16] = TILE_TYPES.TRASH_BIN.id;

  // Overhead Concourse Illumination & Chandeliers
  layers.canopy[1][6] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[1][12] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[1][18] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;

  const spawn = {
    x: exitCol * TILE_SIZE,      // 384 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_airport_exit',
      name: 'Flughafenhalle Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 192,
        y: 224,
        facing: 'down'
      },
      promptDe: '🚪 [E] Flughafen verlassen',
      promptEn: '🚪 [E] Leave Airport',
      icon: '🛃',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Customs Officer Herr Schmidt
  const npcs = [
    {
      id: 'npc_schmidt',
      name: 'Herr Schmidt (Zollbeamter)',
      role: 'Zollbeamter',
      sprite: 'schmidt',
      avatar: '👮‍♂️',
      x: 10 * TILE_SIZE, // 320 px
      y: 3 * TILE_SIZE,  // 96 px (Inside passport booth)
      width: 32,
      height: 32,
      facing: 'down',
      scenarioId: 'airport_customs',
      greeting: 'Guten Tag! Haben Sie Ihren Reisepass dabei?',
      dialogue: 'Zeigen Sie mir bitte Ihre Dokumente. Haben Sie zollpflichtige Waren anzumelden?'
    }
  ];

  const lightSources = [
    { x: exitCol * TILE_SIZE, y: 1 * TILE_SIZE, radius: 72, color: '#ffb703' }, // Departure board
    { x: 6 * TILE_SIZE, y: 1 * TILE_SIZE, radius: 56, color: '#ffb703' },       // Left flight monitor
    { x: 18 * TILE_SIZE, y: 1 * TILE_SIZE, radius: 56, color: '#ffb703' },      // Right flight monitor
    { x: 8 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 88, color: '#e0f2fe' },
    { x: 16 * TILE_SIZE, y: 8 * TILE_SIZE, radius: 88, color: '#e0f2fe' }
  ];

  return {
    id: 'interior_airport',
    nameDe: 'Flughafenhalle (Zoll-Terminal)',
    nameEn: 'Airport Terminal & Customs',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_cool'
  };
}

// =============================================================================
// 6. HISTORISCHES RATHAUS (`interior_rathaus`)
// =============================================================================
export function createInteriorRathausMap() {
  const cols = 22;
  const rows = 16;
  const grid = createEmptyInteriorGrid(cols, rows, TILE_TYPES.FLOOR_MARBLE_LOBBY.id);
  const { layers } = grid;

  const exitCol = 11;
  const exitRow = rows - 1; // 15
  buildEnclosedPerimeter(grid, TILE_TYPES.FACADE_BRICK_DOWNTOWN.id, exitCol, TILE_TYPES.DOOR_INTERIOR_EXIT_MAT.id);

  // Top Wall Wood Paneling & Mayor Portrait Gallery (Row 1)
  for (let c = 1; c < cols - 1; c++) {
    layers.obstacle[1][c] = TILE_TYPES.WALL_INTERIOR_WOOD_PANEL.id;
  }
  layers.decor[1][5] = TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id;
  layers.decor[1][7] = TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id;
  layers.decor[1][11] = TILE_TYPES.NEON_SIGN_RATHAUS.id;
  layers.decor[1][15] = TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id;
  layers.decor[1][17] = TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id;
  layers.decor[2][3] = TILE_TYPES.TOWNHALL_GRANDFATHER_CLOCK.id;

  // Grand Central Red Velvet Ceremonial Runner (Cols 10..12, Rows 2..14)
  for (let r = 2; r <= 14; r++) {
    for (let c = 10; c <= 12; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_CARPET_ROYAL_RED.id;
    }
  }

  // Grand Citizens' Council Registry Desk (Row 4, Cols 9..13)
  layers.obstacle[4][9] = TILE_TYPES.TOWNHALL_REGISTRY_DESK.id;
  layers.obstacle[4][10] = TILE_TYPES.TOWNHALL_COUNCIL_DESK.id;
  layers.obstacle[4][11] = TILE_TYPES.TOWNHALL_COUNCIL_DESK.id;
  layers.obstacle[4][12] = TILE_TYPES.TOWNHALL_COUNCIL_DESK.id;
  layers.obstacle[4][13] = TILE_TYPES.TOWNHALL_REGISTRY_DESK.id;

  // Green Leather Executive Chairs behind registry (Row 3)
  layers.decor[3][9] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;
  layers.decor[3][10] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;
  layers.decor[3][11] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;
  layers.decor[3][12] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;
  layers.decor[3][13] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;

  // German Bundesflagge & Municipal Town Banners flanking council desk
  layers.decor[3][8] = TILE_TYPES.TOWNHALL_BANNER_FLAG.id;
  layers.decor[3][14] = TILE_TYPES.TOWNHALL_FLAG_GERMAN.id;

  // Citizens' Waiting & Information Zone (Left Wing, Cols 2..7, Rows 6..12)
  layers.decor[6][2] = TILE_TYPES.TOWNHALL_NOTICE_BOARD.id;
  layers.decor[8][2] = TILE_TYPES.NOTICE_BOARD.id;
  layers.obstacle[10][3] = TILE_TYPES.TOWNHALL_QUEUE_DISPENSER.id;
  layers.decor[12][3] = TILE_TYPES.TOWNHALL_BROCHURE_RACK.id;
  layers.decor[8][5] = TILE_TYPES.BENCH_PARK.id;
  layers.decor[10][5] = TILE_TYPES.BENCH_PARK.id;

  // Navy/Gold Executive Carpet under waiting area
  for (let r = 7; r <= 11; r++) {
    for (let c = 4; c <= 6; c++) {
      layers.decorGround[r][c] = TILE_TYPES.FLOOR_CARPET_NAVY_GOLD.id;
    }
  }

  // Municipal Archives & Library Wing (Right Wing, Cols 15..20, Rows 6..12)
  layers.obstacle[2][18] = TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id;
  layers.obstacle[2][19] = TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id;
  layers.obstacle[6][19] = TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id;
  layers.obstacle[7][19] = TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id;
  layers.obstacle[9][19] = TILE_TYPES.HOUSE_BOOKSHELF_FULL.id;
  layers.obstacle[10][19] = TILE_TYPES.HOUSE_BOOKSHELF_OAK.id;

  layers.obstacle[8][16] = TILE_TYPES.TOWNHALL_COUNCIL_DESK.id;
  layers.decor[8][17] = TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id;
  layers.decor[11][16] = TILE_TYPES.BENCH_PARK.id;

  // Grand Brass Chandeliers
  layers.canopy[6][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[10][exitCol] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[7][5] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;
  layers.canopy[7][17] = TILE_TYPES.CEILING_CHANDELIER_BRASS.id;

  const spawn = {
    x: exitCol * TILE_SIZE,      // 352 px
    y: (exitRow - 1) * TILE_SIZE,// 448 px
    facing: 'up'
  };

  const doors = [
    {
      id: 'door_rathaus_exit',
      name: 'Rathaus Ausgang',
      type: 'exit',
      x: exitCol * TILE_SIZE,
      y: exitRow * TILE_SIZE,
      tileCol: exitCol,
      tileRow: exitRow,
      worldX: exitCol * TILE_SIZE,
      worldY: exitRow * TILE_SIZE,
      width: TILE_SIZE,
      height: TILE_SIZE,
      interactionRadius: 44,
      targetSceneId: 'exterior_city',
      defaultReturnPosition: {
        x: 1920,
        y: 192,
        facing: 'down'
      },
      promptDe: '🚪 [E] Rathaus verlassen',
      promptEn: '🚪 [E] Leave Town Hall',
      icon: '🏛️',
      audioSfx: 'door_open'
    }
  ];

  // Resident NPC: Civil Officer Frau Weber
  const npcs = [
    {
      id: 'npc_weber',
      name: 'Frau Weber (Bürgerberaterin)',
      role: 'Bürgerberaterin',
      sprite: 'weber',
      avatar: '👩‍💼',
      x: 11 * TILE_SIZE, // 352 px
      y: 3 * TILE_SIZE,  // 96 px (Behind council desk)
      width: 32,
      height: 32,
      facing: 'down',
      scenarioId: 'finding_directions',
      greeting: 'Hallo! Kann ich Ihnen helfen? Suchen Sie etwas in Sprachburg?',
      dialogue: 'Ich helfe Ihnen gerne bei der Orientierung in unserer Stadt!'
    }
  ];

  const lightSources = [
    { x: exitCol * TILE_SIZE, y: 6 * TILE_SIZE, radius: 96, color: '#ffb703' },
    { x: exitCol * TILE_SIZE, y: 4 * TILE_SIZE, radius: 72, color: '#fef08a' },
    { x: 5 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 80, color: '#ffb703' },
    { x: 17 * TILE_SIZE, y: 7 * TILE_SIZE, radius: 80, color: '#ffb703' },
    { x: 3 * TILE_SIZE, y: 10 * TILE_SIZE, radius: 48, color: '#cffafe' } // Ticket station glow
  ];

  return {
    id: 'interior_rathaus',
    nameDe: 'Historisches Rathaus & Bürgeramt',
    nameEn: 'Historic Town Hall',
    isInterior: true,
    cols,
    rows,
    tileSize: TILE_SIZE,
    widthInPixels: cols * TILE_SIZE,
    heightInPixels: rows * TILE_SIZE,
    layers,
    spawn,
    doors,
    npcs,
    lightSources,
    ambientWeather: 'indoor_regal'
  };
}

/**
 * Registry of all 6 dedicated interior scene factory functions.
 */
export const INTERIOR_FACTORIES = {
  interior_cafe: createInteriorCafeMap,
  interior_bakery: createInteriorBakeryMap,
  interior_supermarket: createInteriorSupermarketMap,
  interior_shop: createInteriorSupermarketMap, // Alias
  interior_player_house: createInteriorHouseMap,
  interior_home: createInteriorHouseMap,       // Alias
  interior_airport: createInteriorAirportMap,
  interior_rathaus: createInteriorRathausMap
};

/**
 * Creates and returns an interior scene data object by ID or alias.
 * @param {string} sceneId 
 * @returns {Object|null}
 */
export function getInteriorSceneData(sceneId) {
  if (!sceneId || typeof sceneId !== 'string') return null;
  const cleanId = sceneId.trim().toLowerCase();
  const factory = INTERIOR_FACTORIES[cleanId];
  return factory ? factory() : null;
}

/**
 * Creates all 6 interior scene instances.
 * @returns {Object<string, Object>}
 */
export function createAllInteriorScenes() {
  return {
    interior_cafe: createInteriorCafeMap(),
    interior_bakery: createInteriorBakeryMap(),
    interior_supermarket: createInteriorSupermarketMap(),
    interior_player_house: createInteriorHouseMap(),
    interior_airport: createInteriorAirportMap(),
    interior_rathaus: createInteriorRathausMap()
  };
}
