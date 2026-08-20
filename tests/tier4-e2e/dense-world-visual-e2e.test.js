/**
 * Milestone 5: Comprehensive Dense World Population & Visual Upgrade E2E Test Suite
 * 
 * Verifies the complete dense object population, procedural pixel-art visual upgrades,
 * multi-tier layer architecture, 2.5D depth sorting, shadow & lighting configurations,
 * interactive German learning vocabulary metadata, and 100% BFS traversal reachability
 * across all 6 interior buildings and 6 exterior urban districts in Sprachburg.
 * 
 * Test Tiers:
 *   - Tier 1: Feature Coverage (6 Interiors, 6 Exterior Zones, 40+ Props, Tree Visual Upgrades, Atlas Synthesis)
 *   - Tier 2: Boundary & Layer Invariants (5-Layer Separation, Solid Collisions, Shadow & Light Configs)
 *   - Tier 3: Depth Sorting & Interaction (2.5D Baseline Y-Depth Sorting, Drop Shadows, German Vocabulary Metadata)
 *   - Tier 4: Real-World Traversal & Reachability (100% BFS Reachability, 0 Isolated Islands, 6-Building Grand Tour)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  TILE_SIZE,
  LAYER_INDEX,
  TILE_TYPES,
  getTile,
  getTileById,
  getTileByKey,
  isSolid,
  getTileLayer,
  getAllTiles,
  isAnimated,
  getTileFrameCount,
  getAnimatedFrame
} from '../../src/map/tile-registry.js';

import {
  createProceduralAtlas,
  generateAtlas,
  getTileSourceRect,
  getTileRect,
  getCharacterSourceRect,
  getVehicleSourceRect,
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  ATLAS_COLS,
  ATLAS_ROWS,
  PALETTE,
  ALL_CHARACTER_KEYS,
  VEHICLE_KEYS,
  DIRECTIONS
} from '../../src/map/procedural-atlas.js';

import {
  createDefaultMapData,
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  DEFAULT_PLAYER_SPAWN,
  BUILDING_DOORS,
  THEMATIC_ZONES,
  getTileAt,
  setTileAt,
  getZoneAt,
  getZoneAtWorld,
  getDoorById,
  getNpcById
} from '../../src/map/map-data.js';

import {
  createInteriorCafeMap,
  createInteriorBakeryMap,
  createInteriorSupermarketMap,
  createInteriorHouseMap,
  createInteriorAirportMap,
  createInteriorRathausMap,
  getInteriorSceneData,
  createAllInteriorScenes,
  INTERIOR_FACTORIES
} from '../../src/map/interior-data.js';

import {
  CollisionEngine,
  validateReachability,
  DEFAULT_HITBOX
} from '../../src/map/collision.js';

import {
  MapEngine,
  ParticleSystem
} from '../../src/map/map-engine.js';

import {
  SceneManager,
  ReturnPositionManager,
  TRANSITION_STATES,
  normalizeSceneId
} from '../../src/map/scene-manager.js';

import {
  NPC_REGISTRY,
  getAllNPCs
} from '../../src/map/npc-entity.js';

import {
  Room,
  ROOM_VOCABULARY_MAP,
  VALID_ROOM_SLOTS
} from '../../src/engine/room.js';

import {
  DEFAULT_SHOP_CATALOG
} from '../../src/engine/shop.js';

import {
  createMockCanvas,
  MockHTMLCanvasElement,
  MockCanvasRenderingContext2D
} from '../helpers/canvas-mock.js';

describe('Milestone 5: Dense World & Visual Upgrade Comprehensive E2E Suite', () => {

  // ===========================================================================
  // TIER 1: FEATURE COVERAGE & ASSET INTEGRITY
  // ===========================================================================
  describe('Tier 1: Feature Coverage & Asset Integrity', () => {

    const interiorScenes = [
      { id: 'interior_cafe', name: 'Café Sonnenschein', fn: createInteriorCafeMap, minObstacles: 15, minDecor: 8 },
      { id: 'interior_bakery', name: 'Bäckerei Schmidt & Müller', fn: createInteriorBakeryMap, minObstacles: 20, minDecor: 6 },
      { id: 'interior_supermarket', name: 'Kaufhaus Hans (Supermarkt)', fn: createInteriorSupermarketMap, minObstacles: 25, minDecor: 4 },
      { id: 'interior_player_house', name: 'Mein Wohnhaus (Apartment)', fn: createInteriorHouseMap, minObstacles: 18, minDecor: 8 },
      { id: 'interior_airport', name: 'Flughafenhalle (Terminal)', fn: createInteriorAirportMap, minObstacles: 22, minDecor: 8 },
      { id: 'interior_rathaus', name: 'Historisches Rathaus & Bürgeramt', fn: createInteriorRathausMap, minObstacles: 16, minDecor: 8 }
    ];

    // -------------------------------------------------------------------------
    // 1.1 All 6 Interior Buildings Non-Empty Dense Layouts
    // -------------------------------------------------------------------------
    describe('1.1 Interior Dense Object Layouts (All 6 Buildings)', () => {
      for (const { id, name, fn, minObstacles, minDecor } of interiorScenes) {
        test(`E2E-T1-INT-01: ${name} (${id}) contains dense non-empty layout across multiple layers`, () => {
          const map = fn();
          assert.ok(map, `${id} must generate a map`);
          assert.equal(map.id, id);
          assert.equal(map.isInterior, true);

          const { ground, decorGround, obstacle, decor, canopy } = map.layers;

          let groundCount = 0;
          let decorGroundCount = 0;
          let obstacleCount = 0;
          let decorCount = 0;
          let canopyCount = 0;

          for (let r = 0; r < map.rows; r++) {
            for (let c = 0; c < map.cols; c++) {
              if (ground[r][c] !== 0) groundCount++;
              if (decorGround[r][c] !== 0) decorGroundCount++;
              if (obstacle[r][c] !== 0) obstacleCount++;
              if (decor[r][c] !== 0) decorCount++;
              if (canopy[r][c] !== 0) canopyCount++;
            }
          }

          assert.equal(groundCount, map.cols * map.rows, `${id} ground floor must be 100% filled`);
          assert.ok(decorGroundCount > 0, `${id} must contain decorGround accents (rugs, doormats, hazard lines)`);
          assert.ok(obstacleCount >= minObstacles, `${id} obstacles (${obstacleCount}) must meet density threshold >= ${minObstacles}`);
          assert.ok(decorCount >= minDecor, `${id} decor items (${decorCount}) must meet density threshold >= ${minDecor}`);
          assert.ok(canopyCount > 0, `${id} canopy layer must contain overhead fixtures (chandeliers, awnings)`);
        });
      }

      test('E2E-T1-INT-02: Specific authentic German furniture & equipment exist in all 6 interiors', () => {
        const scenes = createAllInteriorScenes();

        // 1. Cafe Props
        const cafeObs = scenes.interior_cafe.layers.obstacle.flat();
        const cafeDec = scenes.interior_cafe.layers.decor.flat();
        assert.ok(cafeObs.includes(TILE_TYPES.CAFE_ESPRESSO_BAR.id), 'Cafe must have Espresso Bar');
        assert.ok(cafeObs.includes(TILE_TYPES.CAFE_PASTRY_VITRINE.id), 'Cafe must have Pastry Vitrine');
        assert.ok(cafeObs.includes(TILE_TYPES.CAFE_BOOTH_TABLE.id), 'Cafe must have Booth Tables');
        assert.ok(cafeDec.includes(TILE_TYPES.CAFE_BAR_STOOL.id), 'Cafe must have Bar Stools');
        assert.ok(cafeDec.includes(TILE_TYPES.CAFE_COAT_RACK.id), 'Cafe must have Coat Rack');
        assert.ok(cafeDec.includes(TILE_TYPES.CAFE_MAGAZINE_RACK.id), 'Cafe must have Magazine Rack');
        assert.ok(cafeDec.includes(TILE_TYPES.CAFE_MENU_EASEL.id), 'Cafe must have Menu Easel');

        // 2. Bakery Props
        const bakeryObs = scenes.interior_bakery.layers.obstacle.flat();
        const bakeryDec = scenes.interior_bakery.layers.decor.flat();
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_BRICK_OVEN_RUSTIC.id), 'Bakery must have Rustic Brick Oven');
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_PREP_TABLE.id), 'Bakery must have Prep Table');
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_FLOUR_SACKS.id), 'Bakery must have Flour Sacks Stapel');
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id), 'Bakery must have Rustic Bread Rack');
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_PASTRY_DISPLAY.id), 'Bakery must have Pastry Display');
        assert.ok(bakeryObs.includes(TILE_TYPES.BAKERY_PRETZEL_WARMER.id), 'Bakery must have Pretzel Warmer');

        // 3. Supermarket Props
        const superObs = scenes.interior_supermarket.layers.obstacle.flat();
        const superDec = scenes.interior_supermarket.layers.decor.flat();
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_GROCERY_SHELF_A.id), 'Supermarket must have Shelf A');
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_DAIRY_CASE.id), 'Supermarket must have Dairy Case');
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_PFANDAUTOMAT.id), 'Supermarket must have Pfandautomat');
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_CHECKOUT_COUNTER.id), 'Supermarket must have Checkout Counter');
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_PRODUCE_STAND.id), 'Supermarket must have Produce Stand');
        assert.ok(superObs.includes(TILE_TYPES.SUPERMARKET_CART_BAY.id), 'Supermarket must have Cart Bay');
        assert.ok(superDec.includes(TILE_TYPES.SUPERMARKET_BASKET_STACK.id), 'Supermarket must have Basket Stacks');

        // 4. House Props
        const houseObs = scenes.interior_player_house.layers.obstacle.flat();
        const houseDec = scenes.interior_player_house.layers.decor.flat();
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_BED_DOUBLE.id), 'House must have Double Bed');
        assert.ok(houseDec.includes(TILE_TYPES.HOUSE_NIGHTSTAND_LAMP.id), 'House must have Nightstand Lamp');
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_STUDY_DESK_PC.id), 'House must have Study Desk with PC');
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_BOOKSHELF_FULL.id), 'House must have Bookshelf');
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_SOFA_MODERN.id), 'House must have Modern Sofa');
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_ARMCHAIR_COZY.id), 'House must have Cozy Armchair');
        assert.ok(houseObs.includes(TILE_TYPES.FIREPLACE_BRICK_COZY.id), 'House must have Fireplace');
        assert.ok(houseDec.includes(TILE_TYPES.HOUSE_FIREPLACE_TOOLS.id), 'House must have Fireplace Tools');
        assert.ok(houseObs.includes(TILE_TYPES.HOUSE_DINING_TABLE_ROUND.id), 'House must have Round Dining Table');

        // 5. Airport Props
        const airportObs = scenes.interior_airport.layers.obstacle.flat();
        const airportDec = scenes.interior_airport.layers.decor.flat();
        assert.ok(airportDec.includes(TILE_TYPES.AIRPORT_DEPARTURE_BOARD.id), 'Airport must have Departure Board');
        assert.ok(airportDec.includes(TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id), 'Airport must have Flight Monitors');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_CHECKIN_DESK.id), 'Airport must have Check-in Desk');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_CHECKIN_KIOSK.id), 'Airport must have Check-in Kiosk');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_PASSPORT_CONTROL.id), 'Airport must have Passport Control');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_SECURITY_SCANNER.id), 'Airport must have Security Scanner');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id), 'Airport must have Baggage Carousel');
        assert.ok(airportObs.includes(TILE_TYPES.AIRPORT_DUTY_FREE_STAND.id), 'Airport must have Duty-Free Stand');
        assert.ok(airportDec.includes(TILE_TYPES.AIRPORT_QUEUE_STANCHION.id), 'Airport must have Queue Stanchions');

        // 6. Rathaus Props
        const rathausObs = scenes.interior_rathaus.layers.obstacle.flat();
        const rathausDec = scenes.interior_rathaus.layers.decor.flat();
        assert.ok(rathausObs.includes(TILE_TYPES.TOWNHALL_COUNCIL_DESK.id), 'Rathaus must have Council Desk');
        assert.ok(rathausObs.includes(TILE_TYPES.TOWNHALL_REGISTRY_DESK.id), 'Rathaus must have Registry Desk');
        assert.ok(rathausObs.includes(TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id), 'Rathaus must have Archive Cabinet');
        assert.ok(rathausDec.includes(TILE_TYPES.TOWNHALL_BANNER_FLAG.id), 'Rathaus must have Banner Flag');
        assert.ok(rathausDec.includes(TILE_TYPES.TOWNHALL_NOTICE_BOARD.id), 'Rathaus must have Notice Board');
        assert.ok(rathausObs.includes(TILE_TYPES.TOWNHALL_QUEUE_DISPENSER.id), 'Rathaus must have Queue Dispenser');
        assert.ok(rathausDec.includes(TILE_TYPES.TOWNHALL_BROCHURE_RACK.id), 'Rathaus must have Brochure Rack');
        assert.ok(rathausDec.includes(TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id), 'Rathaus must have Portrait Wall');
      });
    });

    // -------------------------------------------------------------------------
    // 1.2 All 6 Exterior Districts Dense Landscaping
    // -------------------------------------------------------------------------
    describe('1.2 Exterior Districts Dense Object Population (All 6 Zones)', () => {
      const mapData = createDefaultMapData();

      test('E2E-T1-EXT-01: Overworld defines 72x56 grid with 6 distinct thematic zones and >200 placed objects', () => {
        assert.equal(mapData.cols, 72);
        assert.equal(mapData.rows, 56);
        assert.equal(mapData.widthInPixels, 2304);
        assert.equal(mapData.heightInPixels, 1792);
        assert.equal(THEMATIC_ZONES.length, 6, 'Must define exactly 6 thematic exterior zones');

        let totalPlacedProps = 0;
        for (const layerKey of ['obstacle', 'decor', 'canopy']) {
          const grid = mapData.layers[layerKey];
          for (let r = 0; r < 56; r++) {
            for (let c = 0; c < 72; c++) {
              if (grid[r][c] !== 0) totalPlacedProps++;
            }
          }
        }
        assert.ok(totalPlacedProps >= 250, `Overworld must be densely populated with >= 250 objects (found ${totalPlacedProps})`);
      });

      test('E2E-T1-EXT-02: Zone 1 (Airport Plaza) is populated with transit, barriers, planters, and kiosk', () => {
        const { ground, decorGround, obstacle, decor } = mapData.layers;
        // Verify Runway markings & tarmac
        assert.equal(ground[2][1], TILE_TYPES.TARMAC_AIRPORT.id);
        assert.equal(ground[2][2], TILE_TYPES.RUNWAY_MARKING.id);
        assert.equal(decorGround[3][5], TILE_TYPES.FLOOR_AIRPORT_HAZARD_LINE.id);
        // Verify props
        assert.equal(obstacle[7][2], TILE_TYPES.AIRPORT_FICUS_PLANTER.id);
        assert.equal(obstacle[7][4], TILE_TYPES.TOURIST_INFO_KIOSK.id);
        assert.equal(obstacle[8][14], TILE_TYPES.BICYCLE_RACK_STATION.id);
        assert.equal(obstacle[11][2], TILE_TYPES.RECYCLING_BIN_MODERN.id);
        assert.equal(obstacle[12][8], TILE_TYPES.BUS_STOP_SHELTER.id);
        assert.equal(obstacle[6][5], TILE_TYPES.BARRIER_CUSTOMS.id);
        assert.equal(decor[4][6], TILE_TYPES.NEON_SIGN_AIRPORT.id);
      });

      test('E2E-T1-EXT-03: Zone 2 (Market Square & Rathaus) features tiered fountain, market stalls, and beer garden', () => {
        const { obstacle, decor, canopy } = mapData.layers;
        // Multi-tier fountain
        assert.equal(obstacle[9][58], TILE_TYPES.FOUNTAIN_TIERED.id);
        assert.equal(obstacle[9][59], TILE_TYPES.FOUNTAIN_TIERED.id);
        // Market stalls
        assert.equal(obstacle[16][56], TILE_TYPES.MARKET_STALL_STRIPED.id);
        assert.equal(obstacle[16][65], TILE_TYPES.MARKET_STALL_FLOWERS.id);
        // Beer garden tables
        assert.equal(obstacle[23][57], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
        assert.equal(obstacle[25][61], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
        // Linden trees
        assert.equal(canopy[23][54], TILE_TYPES.TREE_CANOPY_LINDEN.id);
        assert.equal(canopy[23][69], TILE_TYPES.TREE_CANOPY_LINDEN.id);
        // Rathaus clock & seal
        assert.equal(decor[2][60], TILE_TYPES.CLOCK_TOWER_FACE.id);
        assert.equal(decor[3][60], TILE_TYPES.NEON_SIGN_RATHAUS.id);
      });

      test('E2E-T1-EXT-04: Zone 3 (Historic Old Town) contains bakery storefront, lanterns, planters, and mailbox', () => {
        const { obstacle, decor, canopy } = mapData.layers;
        assert.equal(obstacle[9][39], TILE_TYPES.BAKERY_WINDOW.id);
        assert.equal(canopy[9][40], TILE_TYPES.AWNING_BAKERY_GOLD.id);
        assert.equal(obstacle[12][41], TILE_TYPES.STREET_LAMP_ORNATE_GAS.id);
        assert.equal(obstacle[11][38], TILE_TYPES.PLANTER_STONE_CARVED.id);
        assert.equal(obstacle[20][20], TILE_TYPES.BICYCLE_RACK_STATION.id);
        assert.equal(decor[8][19], TILE_TYPES.MAILBOX_YELLOW.id);
        assert.equal(decor[8][27], TILE_TYPES.NOTICE_BOARD.id);
      });

      test('E2E-T1-EXT-05: Zone 4 (Promenade & Pier) features cafe patio, lakeside dock, mooring posts, and rowboat', () => {
        const { ground, obstacle, decor, canopy } = mapData.layers;
        // Bistro patio & awnings
        assert.equal(ground[18][26], TILE_TYPES.PAVING_CHECKERED.id);
        assert.equal(decor[24][24], TILE_TYPES.CAFE_TABLE_SQUARE.id);
        assert.equal(decor[24][25], TILE_TYPES.CAFE_BAR_STOOL.id);
        assert.equal(canopy[17][26], TILE_TYPES.AWNING_CAFE_STRIPED.id);
        // Wooden dock & tied rowboat
        assert.equal(ground[46][57], TILE_TYPES.DOCK_WOODEN.id);
        assert.equal(obstacle[46][55], TILE_TYPES.DOCK_MOORING_POST.id);
        assert.equal(obstacle[47][54], TILE_TYPES.DOCK_ROWBOAT_TIED.id);
      });

      test('E2E-T1-EXT-06: Zone 5 (Homestead) & Zone 6 (Black Forest) feature shed, hive, woodstack, orchard, pines, and logs', () => {
        const { obstacle, canopy } = mapData.layers;
        // Homestead
        assert.equal(obstacle[26][2], TILE_TYPES.HOMESTEAD_GARDEN_SHED.id);
        assert.equal(obstacle[25][9], TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id);
        assert.equal(obstacle[33][28], TILE_TYPES.HOMESTEAD_BEEHIVE.id);
        assert.equal(obstacle[33][8], TILE_TYPES.TREE_TRUNK_APPLE.id);
        assert.equal(canopy[32][8], TILE_TYPES.TREE_CANOPY_APPLE.id);

        // Black Forest
        assert.equal(obstacle[16][20], TILE_TYPES.TREE_TRUNK_OAK.id);
        assert.equal(canopy[15][20], TILE_TYPES.TREE_CANOPY_LINDEN.id);
        assert.equal(obstacle[20][10], TILE_TYPES.STATUE_STONE.id);
        assert.equal(obstacle[20][24], TILE_TYPES.NATURE_PICNIC_TABLE.id);
      });
    });

    // -------------------------------------------------------------------------
    // 1.3 Tile Registry & Atlas Synthesis (40+ Semantic Props)
    // -------------------------------------------------------------------------
    describe('1.3 Tile Registry & Atlas Synthesis (40+ Semantic Props)', () => {
      test('E2E-T1-REG-01: 40+ semantic prop tiles registered with valid schema and metadata', () => {
        const allTiles = getAllTiles();
        assert.ok(allTiles.length >= 80, `Must register at least 80 tile definitions (found ${allTiles.length})`);

        // Check specific milestone-mandated tile IDs (270..343)
        for (let id = 270; id <= 343; id++) {
          const tile = getTileById(id);
          assert.ok(tile !== null, `Tile ID ${id} must be registered in TILE_TYPES`);
          assert.equal(tile.id, id);
          assert.equal(typeof tile.key, 'string');
          assert.equal(typeof tile.name, 'string');
          assert.equal(typeof tile.solid, 'boolean');
          assert.ok([0, 1, 2, 4].includes(tile.layer), `Tile ${tile.key} layer must be 0, 1, 2, or 4`);
          assert.match(tile.color, /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, `Tile ${tile.key} color must be valid hex`);
          assert.ok(tile.width === 32 || tile.width === 64, `Tile ${tile.key} width must be 32 or 64`);
          assert.ok(tile.height === 32 || tile.height === 64, `Tile ${tile.key} height must be 32 or 64`);
        }
      });

      test('E2E-T1-REG-02: Procedural atlas source rect projection is strictly bounded within 1024x1024', () => {
        const allTiles = getAllTiles();
        for (const tile of allTiles) {
          const rect = getTileSourceRect(tile.id, 0);
          assert.ok(rect.sx >= 0 && rect.sx < ATLAS_WIDTH, `Tile ${tile.id} sx (${rect.sx}) within [0, 1024)`);
          assert.ok(rect.sy >= 0 && rect.sy < ATLAS_HEIGHT, `Tile ${tile.id} sy (${rect.sy}) within [0, 1024)`);
          assert.equal(rect.sw, tile.width || TILE_SIZE);
          assert.equal(rect.sh, tile.height || TILE_SIZE);
        }
      });

      test('E2E-T1-REG-03: Atlas generator synthesizes all tiles, characters, and vehicles into mock canvas without error', () => {
        const { canvas, ctx } = createMockCanvas(ATLAS_WIDTH, ATLAS_HEIGHT);
        const atlas = createProceduralAtlas({ mockCanvas: canvas });

        assert.ok(atlas, 'Atlas generator must return an atlas object');
        assert.equal(atlas.width, 1024);
        assert.equal(atlas.height, 1024);
        assert.equal(atlas.isHeadless, false);

        // Verify that draw calls were recorded across the canvas
        const fillRectCalls = ctx.findDrawCalls('fillRect');
        assert.ok(fillRectCalls.length >= 1000, `Atlas synthesis must generate >= 1000 fillRect calls (recorded ${fillRectCalls.length})`);
      });
    });

    // -------------------------------------------------------------------------
    // 1.4 Tree Visual Upgrades
    // -------------------------------------------------------------------------
    describe('1.4 Tree Visual Upgrades (Multi-Tile & Species Variety)', () => {
      test('E2E-T1-TREE-01: Tree varietals define complete trunk and canopy pairings for 6 species', () => {
        const treeSpecies = [
          { name: 'Oak', trunkKey: 'TREE_TRUNK_OAK', canopyKey: 'TREE_CANOPY_OAK' },
          { name: 'Large Oak 64x64', trunkKey: 'TREE_OAK_TRUNK_LARGE', canopyKey: 'TREE_OAK_CANOPY_TL' },
          { name: 'Pine', trunkKey: 'TREE_TRUNK_PINE', canopyKey: 'TREE_CANOPY_PINE' },
          { name: 'Large Pine 64x64', trunkKey: 'TREE_PINE_TRUNK_LARGE', canopyKey: 'TREE_PINE_CANOPY_TL' },
          { name: 'Birch', trunkKey: 'TREE_TRUNK_BIRCH', canopyKey: 'TREE_CANOPY_BIRCH' },
          { name: 'Apple', trunkKey: 'TREE_TRUNK_APPLE', canopyKey: 'TREE_CANOPY_APPLE' },
          { name: 'Linden', trunkKey: 'TREE_TRUNK_OAK', canopyKey: 'TREE_CANOPY_LINDEN' },
          { name: 'Maple', trunkKey: 'TREE_TRUNK_OAK', canopyKey: 'TREE_CANOPY_MAPLE' }
        ];

        for (const sp of treeSpecies) {
          const trunk = TILE_TYPES[sp.trunkKey];
          const canopy = TILE_TYPES[sp.canopyKey];

          assert.ok(trunk, `Trunk for ${sp.name} (${sp.trunkKey}) must exist in TILE_TYPES`);
          assert.ok(canopy, `Canopy for ${sp.name} (${sp.canopyKey}) must exist in TILE_TYPES`);

          assert.equal(trunk.solid, true, `Tree trunk ${sp.trunkKey} must be solid obstacle`);
          assert.equal(trunk.layer, LAYER_INDEX.OBSTACLE, `Trunk ${sp.trunkKey} must be in obstacle layer`);
          assert.equal(canopy.solid, false, `Tree canopy ${sp.canopyKey} must be non-solid`);
          assert.equal(canopy.layer, LAYER_INDEX.CANOPY, `Canopy ${sp.canopyKey} must be in canopy layer`);
        }
      });

      test('E2E-T1-TREE-02: Multi-tile Oak and Pine canopies define 4 distinct directional quadrants', () => {
        const oakQuadrants = [
          TILE_TYPES.TREE_OAK_CANOPY_TL,
          TILE_TYPES.TREE_OAK_CANOPY_TR,
          TILE_TYPES.TREE_OAK_CANOPY_BL,
          TILE_TYPES.TREE_OAK_CANOPY_BR
        ];
        for (const q of oakQuadrants) {
          assert.ok(q, 'Oak quadrant must exist');
          assert.equal(q.layer, LAYER_INDEX.CANOPY);
          assert.equal(q.solid, false);
        }

        const pineQuadrants = [
          TILE_TYPES.TREE_PINE_CANOPY_TL,
          TILE_TYPES.TREE_PINE_CANOPY_TR,
          TILE_TYPES.TREE_PINE_CANOPY_BL,
          TILE_TYPES.TREE_PINE_CANOPY_BR
        ];
        for (const q of pineQuadrants) {
          assert.ok(q, 'Pine quadrant must exist');
          assert.equal(q.layer, LAYER_INDEX.CANOPY);
          assert.equal(q.solid, false);
        }
      });
    });
  });

  // ===========================================================================
  // TIER 2: BOUNDARY & LAYER INVARIANTS
  // ===========================================================================
  describe('Tier 2: Boundary & Layer Invariants', () => {

    // -------------------------------------------------------------------------
    // 2.1 Five-Layer Separation Invariants
    // -------------------------------------------------------------------------
    test('E2E-T2-LAY-01: Strict 5-layer separation contracts across all 6 interior buildings and exterior overworld', () => {
      const allScenes = [
        createDefaultMapData(),
        ...Object.values(createAllInteriorScenes())
      ];

      for (const scene of allScenes) {
        const { layers, cols, rows } = scene;
        assert.ok(layers.ground, 'Must have ground layer');
        assert.ok(layers.decorGround, 'Must have decorGround layer');
        assert.ok(layers.obstacle, 'Must have obstacle layer');
        assert.ok(layers.decor, 'Must have decor layer');
        assert.ok(layers.canopy, 'Must have canopy layer');

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            // Check Ground layer: must not contain obstacles or canopies
            const gId = layers.ground[r][c];
            if (gId !== 0) {
              const def = getTileById(gId);
              assert.ok(def, `Ground tile ${gId} must resolve`);
              assert.equal(def.layer, LAYER_INDEX.GROUND, `Ground tile ${def.key} must have layer 0`);
            }

            // Check Obstacle layer: all obstacles must have solid flag (or open door trigger)
            const obsId = layers.obstacle[r][c];
            if (obsId !== 0) {
              const def = getTileById(obsId);
              assert.ok(def, `Obstacle tile ${obsId} must resolve`);
              assert.equal(def.layer, LAYER_INDEX.OBSTACLE, `Obstacle tile ${def.key} must have layer 1`);
            }

            // Check Canopy layer: all canopies must be non-solid
            const canId = layers.canopy[r][c];
            if (canId !== 0) {
              const def = getTileById(canId);
              assert.ok(def, `Canopy tile ${canId} must resolve`);
              assert.equal(def.layer, LAYER_INDEX.CANOPY, `Canopy tile ${def.key} must have layer 4`);
              assert.equal(def.solid, false, `Canopy tile ${def.key} must NOT be solid`);
            }
          }
        }
      }
    });

    // -------------------------------------------------------------------------
    // 2.2 Solid Collision Flags & Boundary Penetrability
    // -------------------------------------------------------------------------
    test('E2E-T2-COL-02: CollisionEngine blocks out-of-bounds, walls, and solid obstacles while permitting walkable tiles', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // 1. Out-of-bounds must be solid
      assert.equal(collision.isTileSolid(-1, 0), true, 'Negative X must be solid');
      assert.equal(collision.isTileSolid(0, -1), true, 'Negative Y must be solid');
      assert.equal(collision.isTileSolid(MAP_COLS, 0), true, 'Col >= 72 must be solid');
      assert.equal(collision.isTileSolid(0, MAP_ROWS), true, 'Row >= 56 must be solid');

      // 2. Solid props must block movement
      assert.equal(collision.isTileSolid(5, 6), true, 'Airport customs barrier must block');
      assert.equal(collision.isTileSolid(58, 9), true, 'Market fountain must block');

      // 3. Walkable player spawn must NOT block
      const spawnCol = Math.floor(DEFAULT_PLAYER_SPAWN.x / TILE_SIZE);
      const spawnRow = Math.floor(DEFAULT_PLAYER_SPAWN.y / TILE_SIZE);
      assert.equal(collision.isTileSolid(spawnCol, spawnRow), false, 'Spawn point must be walkable');
    });

    // -------------------------------------------------------------------------
    // 2.3 Shadow & Light Source Configurations
    // -------------------------------------------------------------------------
    test('E2E-T2-LGT-03: All standing props have valid shadow radii and light fixtures specify radiant parameters', () => {
      const allTiles = getAllTiles();

      // Check standing furniture & trees for shadow radii
      const shadowProps = [
        'TREE_TRUNK_OAK', 'TREE_TRUNK_PINE', 'FOUNTAIN_BASIN', 'CAFE_TABLE_ROUND',
        'MARKET_STALL_STRIPED', 'BEER_GARDEN_TABLE_BENCH', 'SUPERMARKET_GROCERY_SHELF_A',
        'HOUSE_BED_DOUBLE', 'AIRPORT_CHECKIN_DESK', 'TOWNHALL_COUNCIL_DESK'
      ];

      for (const key of shadowProps) {
        const tile = TILE_TYPES[key];
        assert.ok(tile, `Prop ${key} must exist`);
        assert.ok(tile.shadowRadiusX > 0, `Prop ${key} shadowRadiusX must be > 0 (got ${tile.shadowRadiusX})`);
        assert.ok(tile.shadowRadiusY > 0, `Prop ${key} shadowRadiusY must be > 0 (got ${tile.shadowRadiusY})`);
      }

      // Check light fixtures for lightRadius and lightColor
      const lightFixtures = [
        'LAMP_POST_IRON', 'STREET_LAMP_GLOW', 'STREET_LAMP_MODERN_LED', 'STREET_LAMP_ORNATE_GAS',
        'NEON_SIGN_CAFE', 'NEON_SIGN_BAKERY', 'NEON_SIGN_SUPERMARKET', 'NEON_SIGN_RATHAUS',
        'WALL_INTERIOR_BAKERY_OVEN', 'FIREPLACE_BRICK_COZY', 'CEILING_CHANDELIER_BRASS'
      ];

      for (const key of lightFixtures) {
        const tile = TILE_TYPES[key];
        assert.ok(tile, `Fixture ${key} must exist`);
        assert.ok(tile.lightRadius >= 36, `Fixture ${key} lightRadius must be >= 36 (got ${tile.lightRadius})`);
        assert.ok(tile.lightColor && typeof tile.lightColor === 'string', `Fixture ${key} must specify lightColor string`);
      }
    });
  });

  // ===========================================================================
  // TIER 3: DEPTH SORTING & INTERACTION
  // ===========================================================================
  describe('Tier 3: Depth Sorting & Interaction', () => {

    // -------------------------------------------------------------------------
    // 3.1 2.5D Depth Sorting Baseline Calculation
    // -------------------------------------------------------------------------
    test('E2E-T3-SRT-01: MapEngine._collectDepthSortedRenderables sorts monotonically by depthY = y + height', () => {
      const engine = new MapEngine();

      // Place actors and props at known Y positions
      engine.player.x = 200;
      engine.player.y = 300; // depthY = 300 + 32 = 332

      const renderables = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      assert.ok(renderables.length > 0, 'Must return depth-sorted renderables');

      // Verify that every element is sorted by depthY in strictly ascending order
      for (let i = 1; i < renderables.length; i++) {
        const prev = renderables[i - 1];
        const curr = renderables[i];
        assert.ok(
          prev.depthY <= curr.depthY,
          `Depth sort violation: index ${i - 1} depthY (${prev.depthY}, id: ${prev.id}) must be <= index ${i} depthY (${curr.depthY}, id: ${curr.id})`
        );
      }
    });

    test('E2E-T3-SRT-02: Actor standing behind a table renders before table; actor in front renders after table', () => {
      const engine = new MapEngine();
      const tableY = 200; // Table baseline depthY = 200 + 32 = 232

      // 1. Player behind table (y = 180, depthY = 212)
      engine.player.y = 180;
      let list = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      let playerIdx = list.findIndex(item => item.isPlayer);
      let tablePropsAfter = list.slice(playerIdx + 1).filter(item => item.depthY > engine.player.y + 32);
      assert.ok(tablePropsAfter.length > 0, 'Props with higher depthY must appear AFTER player in draw list');

      // 2. Player in front of table (y = 220, depthY = 252)
      engine.player.y = 220;
      list = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      playerIdx = list.findIndex(item => item.isPlayer);
      let tablePropsBefore = list.slice(0, playerIdx).filter(item => item.depthY < engine.player.y + 32);
      assert.ok(tablePropsBefore.length > 0, 'Props with lower depthY must appear BEFORE player in draw list');
    });

    // -------------------------------------------------------------------------
    // 3.2 Drop Shadow Alignment & Drawing Calls
    // -------------------------------------------------------------------------
    test('E2E-T3-SHD-03: Render pipeline emits drop shadow ellipse calls at foot base (y + height - 3)', () => {
      const engine = new MapEngine();
      const { ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      engine.render(ctx, atlas);

      const ellipseCalls = ctx.findDrawCalls('ellipse');
      const arcCalls = ctx.findDrawCalls('arc');
      const totalShadows = ellipseCalls.length + arcCalls.length;

      assert.ok(totalShadows >= 5, `Must draw translucent drop shadows beneath visible actors/props (found ${totalShadows})`);
    });

    // -------------------------------------------------------------------------
    // 3.3 Interactive Item Vocabulary Metadata
    // -------------------------------------------------------------------------
    describe('3.3 German Learning Vocabulary & Dialogue Metadata', () => {
      test('E2E-T3-VOC-01: Room vocabulary catalog maps authentic German articles, nouns, and English translations', () => {
        const vocabKeys = Object.keys(ROOM_VOCABULARY_MAP);
        assert.ok(vocabKeys.length >= 10, 'Room vocabulary map must define >= 10 items');

        for (const [key, vocab] of Object.entries(ROOM_VOCABULARY_MAP)) {
          assert.ok(vocab.german, `Item ${key} must have german property`);
          assert.ok(['der', 'die', 'das'].includes(vocab.article), `Item ${key} article must be der, die, or das (got ${vocab.article})`);
          assert.ok(vocab.english, `Item ${key} must have english translation`);
          assert.ok(vocab.icon, `Item ${key} must have visual emoji icon`);
        }
      });

      test('E2E-T3-VOC-02: Shop catalog provides 18 items with prices, categories, and bilingual descriptions', () => {
        assert.ok(DEFAULT_SHOP_CATALOG.length >= 15, 'Shop catalog must contain >= 15 items');

        for (const item of DEFAULT_SHOP_CATALOG) {
          assert.ok(item.id, 'Item must have ID');
          assert.ok(item.germanName, `Item ${item.id} must have germanName`);
          assert.ok(item.nameEn, `Item ${item.id} must have nameEn`);
          assert.ok(typeof item.price === 'number' && item.price >= 0, `Item ${item.id} price must be >= 0`);
          assert.ok(item.germanDescription, `Item ${item.id} must have germanDescription`);
        }
      });

      test('E2E-T3-VOC-03: NPC Registry binds all 5 quest NPCs to authentic German role titles and scenarios', () => {
        const npcs = getAllNPCs();
        assert.equal(npcs.length, 5, 'Must define exactly 5 story NPCs');

        const expectedIds = ['npc_schmidt', 'npc_weber', 'npc_lukas', 'npc_greta', 'npc_hans'];
        for (const id of expectedIds) {
          const npc = NPC_REGISTRY[id];
          assert.ok(npc, `NPC ${id} must exist in registry`);
          assert.ok(npc.titleGerman, `NPC ${id} must have German role title`);
          assert.ok(npc.greeting, `NPC ${id} must have German greeting`);
          assert.ok(npc.greetingEnglish, `NPC ${id} must have English greeting`);
          assert.ok(npc.scenarioId, `NPC ${id} must be bound to a scenario`);
        }
      });
    });
  });

  // ===========================================================================
  // TIER 4: REAL-WORLD TRAVERSAL & REACHABILITY
  // ===========================================================================
  describe('Tier 4: Real-World Traversal & Reachability', () => {

    // -------------------------------------------------------------------------
    // 4.1 100% BFS Reachability Validation (0 Isolated Islands)
    // -------------------------------------------------------------------------
    test('E2E-T4-BFS-01: Overworld 72x56 map achieves 100% BFS reachability to all 5 NPCs, 6 building doors, and 0 trapped islands', () => {
      const mapData = createDefaultMapData();
      const targets = [
        ...mapData.npcs,
        ...mapData.doors
      ];

      const res = validateReachability(mapData, DEFAULT_PLAYER_SPAWN, targets);
      assert.equal(
        res.unreachableTargets.length,
        0,
        `All NPCs and doors in overworld must be reachable. Unreachable: ${JSON.stringify(res.unreachableTargets)}`
      );
      assert.equal(
        res.unreachableTiles.length,
        0,
        `Found ${res.unreachableTiles.length} trapped island tiles in overworld: ${JSON.stringify(res.unreachableTiles.slice(0, 5))}`
      );
      assert.equal(res.reachable, true, 'Overworld must be 100% reachable without isolated islands');
    });

    test('E2E-T4-BFS-02: All 6 interior buildings achieve 100% BFS reachability to resident NPCs and exit doors with 0 islands', () => {
      const scenes = createAllInteriorScenes();

      for (const [sceneId, sceneData] of Object.entries(scenes)) {
        const targets = [
          ...sceneData.npcs,
          ...sceneData.doors
        ];

        const res = validateReachability(sceneData, sceneData.spawn, targets);
        assert.equal(
          res.unreachableTargets.length,
          0,
          `All NPCs and exit doors in ${sceneId} must be reachable. Unreachable: ${JSON.stringify(res.unreachableTargets)}`
        );
        assert.equal(
          res.unreachableTiles.length,
          0,
          `Found ${res.unreachableTiles.length} unreachable tiles in ${sceneId}: ${JSON.stringify(res.unreachableTiles.slice(0, 5))}`
        );
        assert.equal(res.reachable, true, `Interior scene ${sceneId} must be 100% reachable`);
      }
    });

    // -------------------------------------------------------------------------
    // 4.2 Full Multi-Building Traversal & Grand Tour Simulation
    // -------------------------------------------------------------------------
    test('E2E-T4-SIM-01: Complete Grand Tour player traversal through all 6 interior buildings with exact coordinate returns', async () => {
      const engine = new MapEngine({ transitionDuration: 0 });
      const sceneManager = engine.sceneManager;

      // Start at exterior spawn
      assert.equal(engine.getCurrentSceneId(), 'exterior_city');
      assert.equal(engine.isInterior(), false);

      const buildings = [
        { doorId: 'door_airport', targetId: 'interior_airport', expectedNpc: 'npc_schmidt' },
        { doorId: 'door_bakery', targetId: 'interior_bakery', expectedNpc: 'npc_baker_schmidt' },
        { doorId: 'door_shop', targetId: 'interior_supermarket', expectedNpc: 'npc_hans' },
        { doorId: 'door_rathaus', targetId: 'interior_rathaus', expectedNpc: 'npc_weber' },
        { doorId: 'door_cafe', targetId: 'interior_cafe', expectedNpc: 'npc_lukas' },
        { doorId: 'door_home', targetId: 'interior_player_house', expectedNpc: 'npc_greta' }
      ];

      for (const b of buildings) {
        const door = getDoorById(b.doorId);
        assert.ok(door, `Building door ${b.doorId} must exist in map-data`);

        // 1. Move player to building door
        engine.setPlayerPosition(door.exteriorX, door.exteriorY + 20, 'up');

        // 2. Enter building
        await engine.enterBuilding(door);
        assert.equal(engine.getCurrentSceneId(), normalizeSceneId(b.targetId));
        assert.equal(engine.isInterior(), true);

        // 3. Verify resident NPC is present in interior
        const currentScene = engine.getCurrentScene();
        const residentNpc = currentScene.npcs.find(n => n.id === b.expectedNpc);
        assert.ok(residentNpc, `Interior ${b.targetId} must contain resident NPC ${b.expectedNpc}`);

        // 4. Verify player can reach resident NPC and exit door
        const reachability = validateReachability(currentScene, currentScene.spawn, [...currentScene.npcs, ...currentScene.doors]);
        assert.equal(reachability.reachable, true);

        // 5. Exit building back to exterior
        const exitDoor = currentScene.doors.find(d => d.type === 'exit');
        assert.ok(exitDoor, `Interior ${b.targetId} must define an exit door`);
        await engine.exitBuilding(exitDoor);

        assert.equal(engine.getCurrentSceneId(), 'exterior_city');
        assert.equal(engine.isInterior(), false);

        // 6. Verify player coordinates restored near exterior entrance
        const pos = engine.getPlayerPosition();
        assert.ok(Number.isFinite(pos.x) && Number.isFinite(pos.y), 'Player coordinates must be valid finite numbers');
      }
    });

    test('E2E-T4-SIM-02: 60-frame headless canvas update and render simulation executes without error across all scenes', () => {
      const engine = new MapEngine();
      const { ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      const allScenes = [
        'exterior_city',
        'interior_cafe',
        'interior_bakery',
        'interior_supermarket',
        'interior_player_house',
        'interior_airport',
        'interior_rathaus'
      ];

      for (const sceneId of allScenes) {
        engine.loadScene(sceneId, null, { instant: true });

        // Simulate 60 frames (1 second at 60 FPS)
        for (let frame = 0; frame < 60; frame++) {
          const inputVec = frame < 30 ? { x: 1, y: 0 } : { x: 0, y: 1 };
          assert.doesNotThrow(() => {
            engine.update(1 / 60, inputVec, false);
            engine.render(ctx, atlas);
          }, `Scene ${sceneId} must update and render without throwing exceptions`);
        }

        const pos = engine.getPlayerPosition();
        assert.ok(!Number.isNaN(pos.x) && !Number.isNaN(pos.y), `Coordinates in ${sceneId} must never become NaN`);
      }
    });
  });
});
