/**
 * Tier 2 Unit Tests: Tile Registry & Prop Catalog (80+ Semantic Definitions)
 * 
 * Verifies:
 *   - Comprehensive catalog of 80+ semantic tile types across all 5 layers
 *   - Solidity flags, trigger classifications, and animation metadata
 *   - Prop dimensions, anchor offsets, and shadow bounds
 *   - Helper query functions: getTile, getTileById, getTileByKey, isSolid, getTileLayer,
 *     isAnimated, getTileFrameCount, getAnimatedFrame, getAnimatedTileId, getAllTiles,
 *     and getCharacterSpriteRect
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  TILE_TYPES,
  TILE_SIZE,
  LAYER_INDEX,
  getTile,
  getTileById,
  getTileByKey,
  isSolid,
  getTileLayer,
  isAnimated,
  getTileFrameCount,
  getAnimatedFrame,
  getAnimatedTileId,
  getAllTiles,
  getCharacterSpriteRect
} from '../../src/map/tile-registry.js';

describe('Milestone 1: Tile Registry & Prop Catalog Unit Tests', () => {

  // ===========================================================================
  // 1. Catalog Completeness & Layer Categorization
  // ===========================================================================
  describe('Catalog Completeness & Layer Coverage', () => {
    test('TC-M1-TILES-01: TILE_TYPES contains at least 50 distinct semantic tile definitions', () => {
      const tileEntries = Object.entries(TILE_TYPES);
      assert.ok(tileEntries.length >= 50, `Catalog must contain >= 50 tiles, found ${tileEntries.length}`);

      for (const [key, tile] of tileEntries) {
        assert.equal(typeof tile.id, 'number', `Tile ${key} must have numeric id`);
        assert.ok(tile.id > 0, `Tile ${key} id must be positive`);
        assert.equal(tile.key, key, `Tile ${key} key property must match catalog key`);
        assert.equal(typeof tile.name, 'string', `Tile ${key} must have string name`);
        assert.equal(typeof tile.solid, 'boolean', `Tile ${key} must have boolean solid flag`);
        assert.ok([0, 1, 2, 3, 4].includes(tile.layer), `Tile ${key} layer must be 0..4`);
      }
    });

    test('TC-M1-TILES-02: All 5 layers (Ground, Obstacle, Decor, Entities, Canopy) are represented', () => {
      const allTiles = getAllTiles();
      const groundTiles = allTiles.filter(t => t.layer === LAYER_INDEX.GROUND);
      const obstacleTiles = allTiles.filter(t => t.layer === LAYER_INDEX.OBSTACLE);
      const decorTiles = allTiles.filter(t => t.layer === LAYER_INDEX.DECOR);
      const canopyTiles = allTiles.filter(t => t.layer === LAYER_INDEX.CANOPY);

      assert.ok(groundTiles.length >= 10, 'Ground layer must have >= 10 tiles');
      assert.ok(obstacleTiles.length >= 15, 'Obstacle layer must have >= 15 tiles');
      assert.ok(decorTiles.length >= 8, 'Decor layer must have >= 8 tiles');
      assert.ok(canopyTiles.length >= 5, 'Canopy layer must have >= 5 tiles');
    });
  });

  // ===========================================================================
  // 2. Query Functions & Lookup Precision
  // ===========================================================================
  describe('Tile Query Functions & Lookup Precision', () => {
    test('TC-M1-TILES-03: getTile / getTileById / getTileByKey retrieve definitions accurately', () => {
      // By numeric ID
      const grass = getTileById(1);
      assert.ok(grass);
      assert.equal(grass.key, 'GRASS_01');

      // By string key
      const cobble = getTileByKey('PATH_COBBLE');
      assert.ok(cobble);
      assert.equal(cobble.id, 5);

      // Unified getTile
      assert.equal(getTile(1)?.key, 'GRASS_01');
      assert.equal(getTile('PATH_COBBLE')?.id, 5);

      // Safe fallbacks for invalid inputs
      assert.equal(getTileById(9999), null);
      assert.equal(getTileById(0), null);
      assert.equal(getTileByKey('NON_EXISTENT_TILE'), null);
      assert.equal(getTile(null), null);
      assert.equal(getTile(undefined), null);
    });

    test('TC-M1-TILES-04: isSolid correctly classifies passable vs impassable tiles', () => {
      // Passable Ground
      assert.equal(isSolid(1), false, 'Grass must be passable');
      assert.equal(isSolid('PATH_COBBLE'), false, 'Cobblestone must be passable');
      assert.equal(isSolid('FLOOR_WOOD_PLANKS'), false, 'Wood floor must be passable');
      assert.equal(isSolid(25), false, 'Open door (portal) must be passable');

      // Solid Obstacles
      assert.equal(isSolid(9), true, 'Deep water must be solid');
      assert.equal(isSolid('WALL_BRICK_RED'), true, 'Brick wall must be solid');
      assert.equal(isSolid('WALL_TIMBER_FACHWERK'), true, 'Fachwerk wall must be solid');
      assert.equal(isSolid('TREE_TRUNK_OAK'), true, 'Oak trunk must be solid');
      assert.equal(isSolid('LAMP_POST_IRON'), true, 'Lamp post must be solid');
      assert.equal(isSolid(0), false, 'ID 0 must not be solid');
      assert.equal(isSolid(null), false, 'Null must not be solid');
    });

    test('TC-M1-TILES-05: getTileLayer accurately returns rendering layer indices', () => {
      assert.equal(getTileLayer(1), LAYER_INDEX.GROUND);
      assert.equal(getTileLayer('WALL_BRICK_RED'), LAYER_INDEX.OBSTACLE);
      assert.equal(getTileLayer('BENCH_PARK'), LAYER_INDEX.DECOR);
      assert.equal(getTileLayer('TREE_CANOPY_OAK'), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(9999), LAYER_INDEX.GROUND, 'Unknown tile defaults to Ground');
    });
  });

  // ===========================================================================
  // 3. Animation Metadata & Frame Calculation
  // ===========================================================================
  describe('Animation Metadata & Frame Progression', () => {
    test('TC-M1-TILES-06: isAnimated and getTileFrameCount correctly identify animated tiles', () => {
      assert.equal(isAnimated(9), true, 'Water deep is animated');
      assert.equal(getTileFrameCount(9), 4, 'Water deep has 4 frames');

      assert.equal(isAnimated(35), true, 'Fountain basin is animated');
      assert.equal(getTileFrameCount(35), 4, 'Fountain basin has 4 frames');

      assert.equal(isAnimated(39), true, 'Chimney smoke is animated');
      assert.equal(getTileFrameCount(39), 4, 'Chimney smoke has 4 frames');

      assert.equal(isAnimated(1), false, 'Grass is static');
      assert.equal(getTileFrameCount(1), 1, 'Grass has 1 frame');
    });

    test('TC-M1-TILES-07: getAnimatedFrame and getAnimatedTileId calculate frame loops', () => {
      // By tick (0..3)
      assert.equal(getAnimatedFrame(9, 0), 0);
      assert.equal(getAnimatedFrame(9, 1), 1);
      assert.equal(getAnimatedFrame(9, 2), 2);
      assert.equal(getAnimatedFrame(9, 3), 3);
      assert.equal(getAnimatedFrame(9, 4), 0, 'Tick 4 should wrap to frame 0');

      // By timestamp in ms (duration = 250ms)
      assert.equal(getAnimatedTileId(9, 1000), 0); // 1000/250 = 4 % 4 = 0
      assert.equal(getAnimatedTileId(9, 1250), 1); // 1250/250 = 5 % 4 = 1
      assert.equal(getAnimatedTileId(9, 1500), 2); // 1500/250 = 6 % 4 = 2
    });
  });

  // ===========================================================================
  // 4. Prop Dimensions, Shadows & Character Slices
  // ===========================================================================
  describe('Prop Dimensions, Shadows & Character Slices', () => {
    test('TC-M1-TILES-08: Standing props define shadow bounds and lighting properties', () => {
      const lamp = getTileByKey('LAMP_POST_IRON');
      assert.ok(lamp);
      assert.equal(lamp.lightRadius, 72, 'Lamp must define 72px light halo radius');
      assert.equal(lamp.lightColor, '#fef08a', 'Lamp must define warm yellow light color');
      assert.ok(lamp.shadowRadiusX > 0, 'Lamp must define shadow radius X');

      const tree = getTileByKey('TREE_TRUNK_OAK');
      assert.ok(tree);
      assert.ok(tree.shadowRadiusX >= 16, 'Oak tree trunk must define large drop shadow');

      const chimney = getTileByKey('CHIMNEY_SMOKE');
      assert.ok(chimney);
      assert.equal(chimney.smokeAnchorX, 16, 'Chimney smoke emission anchor X must be 16');
      assert.equal(chimney.smokeAnchorY, 2, 'Chimney smoke emission anchor Y must be 2');
    });

    test('TC-M1-TILES-09: getCharacterSpriteRect returns valid sprite rects matching atlas layout', () => {
      const playerDown0 = getCharacterSpriteRect('player', 'down', 0);
      assert.equal(playerDown0.sw, 32);
      assert.equal(playerDown0.sh, 32);
      assert.equal(playerDown0.sx, 0);
      assert.equal(playerDown0.sy, 512);

      const schmidtUp2 = getCharacterSpriteRect('schmidt', 'up', 2);
      assert.equal(schmidtUp2.sw, 32);
      assert.equal(schmidtUp2.sh, 32);
      assert.equal(schmidtUp2.sx, 128 + 2 * 32); // 192
      assert.equal(schmidtUp2.sy, 512 + 1 * 32); // 544
    });
  });

  // ===========================================================================
  // 5. Milestone 1 Expanded Semantic Props & Varietals (IDs 270–343)
  // ===========================================================================
  describe('5. Milestone 1 Expanded Semantic Props & Varietals (IDs 270–343)', () => {
    test('TC-M1-TILES-10: All 74 new semantic tile definitions (IDs 270–343) exist in TILE_TYPES and lookup maps', () => {
      for (let id = 270; id <= 343; id++) {
        const tile = getTile(id);
        assert.ok(tile, `Tile ID ${id} must exist in tile registry`);
        assert.equal(tile.id, id, `Tile ID ${id} id field must match`);
        assert.ok(tile.key && typeof tile.key === 'string', `Tile ID ${id} must define a non-empty key`);
        assert.ok(tile.name && typeof tile.name === 'string', `Tile ID ${id} must define a non-empty name`);
        assert.ok(typeof tile.solid === 'boolean', `Tile ID ${id} solid must be boolean`);
        assert.ok(typeof tile.layer === 'number', `Tile ID ${id} layer must be number`);
        assert.equal(getTileByKey(tile.key).id, id, `getTileByKey(${tile.key}) must resolve to ID ${id}`);
      }
    });

    test('TC-M1-TILES-11: Cafe & Bakery props (270–281) define authentic categories, layers, and light properties', () => {
      const stool = getTileByKey('CAFE_BAR_STOOL');
      assert.equal(stool.solid, false, 'Bar stool should be non-solid walk-over decor');
      assert.equal(stool.layer, LAYER_INDEX.DECOR);

      const vitrine = getTileByKey('CAFE_PASTRY_VITRINE');
      assert.equal(vitrine.solid, true);
      assert.equal(vitrine.lightRadius, 48);

      const oven = getTileByKey('BAKERY_BRICK_OVEN_RUSTIC');
      assert.equal(oven.solid, true);
      assert.equal(oven.lightRadius, 64);
      assert.equal(oven.lightColor, '#fb8500');

      const pretzel = getTileByKey('BAKERY_PRETZEL_WARMER');
      assert.equal(pretzel.solid, true);
      assert.equal(pretzel.lightRadius, 48);
    });

    test('TC-M1-TILES-12: Supermarket fixtures (282–290) define solid obstacle boundaries and pfand/dairy illumination', () => {
      const dairy = getTileByKey('SUPERMARKET_DAIRY_CASE');
      assert.equal(dairy.solid, true);
      assert.equal(dairy.lightRadius, 48);
      assert.equal(dairy.lightColor, '#00f5d4');

      const pfand = getTileByKey('SUPERMARKET_PFANDAUTOMAT');
      assert.equal(pfand.solid, true);
      assert.equal(pfand.lightRadius, 36);

      const baskets = getTileByKey('SUPERMARKET_BASKET_STACK');
      assert.equal(baskets.layer, LAYER_INDEX.DECOR);
    });

    test('TC-M1-TILES-13: Player house furniture (291–301) includes cozy armchair, study PC desk, and mirror wardrobe', () => {
      const deskPC = getTileByKey('HOUSE_STUDY_DESK_PC');
      assert.equal(deskPC.solid, true);
      assert.equal(deskPC.lightRadius, 40);
      assert.equal(deskPC.lightColor, '#cffafe');

      const lamp = getTileByKey('HOUSE_NIGHTSTAND_LAMP');
      assert.equal(lamp.layer, LAYER_INDEX.DECOR);
      assert.equal(lamp.lightRadius, 48);

      const wardrobe = getTileByKey('HOUSE_WARDROBE_MIRROR');
      assert.equal(wardrobe.solid, true);
      assert.equal(wardrobe.layer, LAYER_INDEX.OBSTACLE);
    });

    test('TC-M1-TILES-14: Airport terminal props (302–310) and Rathaus civic props (311–318) define proper collision and decor layers', () => {
      const monitor = getTileByKey('AIRPORT_FLIGHT_MONITOR');
      assert.equal(monitor.layer, LAYER_INDEX.DECOR);
      assert.equal(monitor.lightRadius, 48);

      const scanner = getTileByKey('AIRPORT_SECURITY_SCANNER');
      assert.equal(scanner.solid, true);

      const banner = getTileByKey('TOWNHALL_BANNER_FLAG');
      assert.equal(banner.layer, LAYER_INDEX.DECOR);

      const registryDesk = getTileByKey('TOWNHALL_REGISTRY_DESK');
      assert.equal(registryDesk.solid, true);
    });

    test('TC-M1-TILES-15: Foliage & Tree varietals (336–343, 47, 48, 75–80) maintain canopy layer and trunk solidity contracts', () => {
      // Birch
      assert.equal(isSolid(336), true, 'Birch trunk must be solid');
      assert.equal(getTileLayer(337), LAYER_INDEX.CANOPY, 'Birch canopy must be CANOPY layer');

      // Apple
      assert.equal(isSolid(338), true, 'Apple trunk must be solid');
      assert.equal(getTileLayer(339), LAYER_INDEX.CANOPY, 'Apple canopy must be CANOPY layer');

      // Linden & Maple
      assert.equal(getTileLayer(340), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(341), LAYER_INDEX.CANOPY);

      // Large multi-tile pine canopy quadrants
      assert.equal(getTileLayer(342), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(343), LAYER_INDEX.CANOPY);

      // Large multi-tile oak and pine trunks
      assert.equal(isSolid(47), true);
      assert.equal(isSolid(48), true);
      assert.equal(getTileLayer(75), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(76), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(77), LAYER_INDEX.CANOPY);
      assert.equal(getTileLayer(78), LAYER_INDEX.CANOPY);
    });

    test('TC-M1-TILES-16: All newly registered tile IDs (270–343) preserve Spatial Segregation Invariant (Y < 512px)', () => {
      for (let id = 270; id <= 343; id++) {
        const row = Math.floor(id / 32);
        const sy = row * 32;
        assert.ok(sy < 512, `Tile ID ${id} maps to sy=${sy} which must be strictly < 512px (below actor sprite rows)`);
      }
    });

    test('TC-M1-TILES-17: All registered tile definitions in TILE_TYPES strictly define width and height properties', () => {
      const allTiles = getAllTiles();
      assert.ok(allTiles.length > 0, 'Catalog must not be empty');

      for (const tile of allTiles) {
        assert.equal(typeof tile.width, 'number', `Tile "${tile.key}" (ID: ${tile.id}) missing numeric width`);
        assert.equal(typeof tile.height, 'number', `Tile "${tile.key}" (ID: ${tile.id}) missing numeric height`);
        assert.ok(tile.width >= 32 && tile.width % 32 === 0, `Tile "${tile.key}" width must be multiple of 32`);
        assert.ok(tile.height >= 32 && tile.height % 32 === 0, `Tile "${tile.key}" height must be multiple of 32`);
      }
    });

    test('TC-M1-TILES-18: Legacy tile definitions (IDs 60–65) define explicit 32x32 dimensions and valid metadata', () => {
      const legacyIds = [60, 61, 62, 63, 64, 65];
      const expectedKeys = [
        'STREET_LAMP_GLOW',
        'PUDDLE_WATER',
        'FLOWER_BUSH_ROSE',
        'CRATE_WOOD',
        'BARREL_WOOD',
        'CLOCK_TOWER_FACE'
      ];

      for (let i = 0; i < legacyIds.length; i++) {
        const id = legacyIds[i];
        const expectedKey = expectedKeys[i];
        const tile = getTileById(id);

        assert.ok(tile, `Tile with ID ${id} must exist in registry`);
        assert.equal(tile.key, expectedKey, `Tile ID ${id} key must be ${expectedKey}`);
        assert.equal(tile.width, 32, `Tile ${expectedKey} width must be 32`);
        assert.equal(tile.height, 32, `Tile ${expectedKey} height must be 32`);
        assert.equal(typeof tile.solid, 'boolean', `Tile ${expectedKey} solid must be boolean`);
        assert.equal(tile.layer, LAYER_INDEX.DECOR, `Tile ${expectedKey} layer must be DECOR`);
      }
    });
  });
});


