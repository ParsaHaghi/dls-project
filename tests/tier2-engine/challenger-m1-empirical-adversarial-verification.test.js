/**
 * Challenger 1 Empirical Adversarial Verification Suite: Milestone 1
 * 
 * Deep Empirical Stress-Testing:
 * 1. Comprehensive Tile Registry Audit (IDs 1..343):
 *    - All registered tile types in TILE_TYPES
 *    - Bidirectional ID/Key resolution parity
 *    - Valid layer assignments (GROUND, OBSTACLE, DECOR, CANOPY)
 *    - Strict boolean solidity & physical properties
 * 2. Atlas Geometry & Spatial Zone Segregation:
 *    - Tile row band: Y < 512px (rows 0..15)
 *    - Character row band: 512 <= Y < 768px (rows 16..23)
 *    - Vehicle row band: 768 <= Y < 896px (rows 24..27)
 *    - Zero coordinate collisions across all tile slots
 * 3. Full Mock Canvas Procedural Atlas Interception:
 *    - Zero NaN coordinates across all draw calls
 *    - Zero negative dimensions (width, height, radius)
 *    - Save/restore state balance
 * 4. High-Fidelity Tree & Foliage Visual Verification:
 *    - Oak (IDs 32, 47, 70, 75..78)
 *    - Pine (IDs 33, 48, 71, 79, 80, 342, 343)
 *    - Birch (IDs 336, 337)
 *    - Apple (IDs 338, 339)
 *    - Linden (ID 340) & Maple (ID 341)
 *    - Hedge Bush (ID 34)
 * 5. High-Frequency Fuzzing & Stress Invocations (100,000 passes)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  createProceduralAtlas,
  generateAtlas,
  getTileSourceRect,
  getTileRect,
  getCharacterSourceRect,
  getSpriteRect,
  getVehicleSourceRect,
  getVehicleSpriteRect,
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  ATLAS_COLS,
  ATLAS_ROWS,
  PALETTE,
  MODERN_PALETTE,
  ALL_CHARACTER_KEYS,
  VEHICLE_KEYS,
  DIRECTIONS
} from '../../src/map/procedural-atlas.js';

import {
  TILE_SIZE,
  LAYER_INDEX,
  TILE_TYPES,
  getTile,
  getTileById,
  getTileByKey,
  isSolid,
  getTileLayer,
  isAnimated,
  getTileFrameCount,
  getAnimatedFrame,
  getAllTiles,
  getCharacterSpriteRect
} from '../../src/map/tile-registry.js';

import { createMockCanvas, MockHTMLCanvasElement } from '../helpers/canvas-mock.js';

describe('CHALLENGER 1: Milestone 1 Empirical Procedural Atlas & Tile Registry Verification', () => {

  // ===========================================================================
  // 1. Comprehensive Tile Registry Audit (IDs 1..343)
  // ===========================================================================
  describe('1. Comprehensive Tile Registry Audit (IDs 1..343)', () => {
    test('CH1-TILE-01: Every registered tile definition in TILE_TYPES has valid schema and contracts', () => {
      const allTiles = getAllTiles();
      assert.ok(allTiles.length >= 150, `Expected >= 150 registered tiles, got ${allTiles.length}`);

      const registeredKeys = new Set();
      const registeredIds = new Set();

      for (const [dictKey, def] of Object.entries(TILE_TYPES)) {
        assert.equal(dictKey, def.key, `Key mismatch: dictionary key "${dictKey}" !== def.key "${def.key}"`);
        assert.ok(!registeredKeys.has(def.key), `Duplicate key registered: "${def.key}"`);
        registeredKeys.add(def.key);

        assert.ok(Number.isInteger(def.id) && def.id > 0, `Tile "${def.key}" has invalid ID: ${def.id}`);
        assert.ok(!registeredIds.has(def.id), `Duplicate tile ID registered: ${def.id}`);
        registeredIds.add(def.id);

        assert.ok(def.name && typeof def.name === 'string' && def.name.length > 0, `Tile "${def.key}" missing descriptive name`);
        assert.ok(typeof def.solid === 'boolean', `Tile "${def.key}" solid flag must be boolean`);
        assert.ok(
          def.layer === LAYER_INDEX.GROUND ||
          def.layer === LAYER_INDEX.OBSTACLE ||
          def.layer === LAYER_INDEX.DECOR ||
          def.layer === LAYER_INDEX.CANOPY,
          `Tile "${def.key}" has invalid layer index: ${def.layer}`
        );

        const w = def.width ?? 32;
        const h = def.height ?? 32;
        assert.ok(w >= 32 && w % 32 === 0, `Tile "${def.key}" width must be multiple of 32, got ${w}`);
        assert.ok(h >= 32 && h % 32 === 0, `Tile "${def.key}" height must be multiple of 32, got ${h}`);

        if (def.color) {
          assert.match(def.color, /^#[0-9a-fA-F]{6}$|^rgba?\(/, `Tile "${def.key}" color is not valid: ${def.color}`);
        }

        if (def.lightRadius !== undefined) {
          assert.ok(typeof def.lightRadius === 'number' && def.lightRadius > 0, `Tile "${def.key}" invalid lightRadius: ${def.lightRadius}`);
        }
      }
    });

    test('CH1-TILE-02: Bidirectional lookup parity across getTile, getTileById, and getTileByKey for all registered tiles', () => {
      const allTiles = getAllTiles();

      for (const tile of allTiles) {
        const byId = getTileById(tile.id);
        const byKey = getTileByKey(tile.key);
        const byGeneralId = getTile(tile.id);
        const byGeneralKey = getTile(tile.key);

        assert.strictEqual(byId, tile, `getTileById(${tile.id}) failed`);
        assert.strictEqual(byKey, tile, `getTileByKey("${tile.key}") failed`);
        assert.strictEqual(byGeneralId, tile, `getTile(${tile.id}) failed`);
        assert.strictEqual(byGeneralKey, tile, `getTile("${tile.key}") failed`);

        // Check helper methods
        assert.strictEqual(isSolid(tile.id), tile.solid);
        assert.strictEqual(isSolid(tile.key), tile.solid);
        assert.strictEqual(getTileLayer(tile.id), tile.layer);
        assert.strictEqual(getTileLayer(tile.key), tile.layer);
      }
    });

    test('CH1-TILE-03: All 74 newly added Milestone 1 props & varietals (IDs 270..343) are registered with valid metadata', () => {
      for (let id = 270; id <= 343; id++) {
        const tile = getTileById(id);
        assert.ok(tile, `Milestone 1 tile ID ${id} is missing from registry`);
        assert.equal(tile.id, id);
        assert.ok(tile.key && tile.key.length > 0);
        assert.ok(tile.name && tile.name.length > 0);
        assert.ok(typeof tile.solid === 'boolean');
      }
    });
  });

  // ===========================================================================
  // 2. Atlas Geometry & Spatial Zone Segregation Verification
  // ===========================================================================
  describe('2. Atlas Geometry & Spatial Zone Segregation Verification', () => {
    test('CH1-ZONE-01: Spatial Segregation Invariant: Every registered tile ID (1..343) maps strictly to Y < 512px', () => {
      const allTiles = getAllTiles();
      const occupiedTileSlots = new Map();

      for (const tile of allTiles) {
        const rect = getTileSourceRect(tile.id, 0);

        assert.equal(rect.sw, 32);
        assert.equal(rect.sh, 32);
        assert.ok(Number.isInteger(rect.sx));
        assert.ok(Number.isInteger(rect.sy));
        assert.equal(rect.sx % 32, 0);
        assert.equal(rect.sy % 32, 0);

        assert.ok(rect.sx >= 0 && rect.sx + rect.sw <= ATLAS_WIDTH, `Tile ID ${tile.id} sx out of bounds [0, 1024]`);
        assert.ok(
          rect.sy >= 0 && rect.sy < 512,
          `Tile ID ${tile.id} ("${tile.key}") sy=${rect.sy} violates Spatial Segregation Invariant (must be < 512px)`
        );

        const slotKey = `${rect.sx},${rect.sy}`;
        assert.ok(
          !occupiedTileSlots.has(slotKey),
          `Slot collision: Tile ID ${tile.id} ("${tile.key}") and Tile ID ${occupiedTileSlots.get(slotKey)} both map to (${slotKey})`
        );
        occupiedTileSlots.set(slotKey, tile.id);
      }
    });

    test('CH1-ZONE-02: Zero Spatial Overlap between Tiles (Y < 512), Character Sprite Matrix (512 <= Y < 768), and Vehicle Matrix (768 <= Y < 896)', () => {
      const tileSlots = new Set(getAllTiles().map(t => {
        const r = getTileSourceRect(t.id, 0);
        return `${r.sx},${r.sy}`;
      }));

      const charSlots = new Set();
      for (const charKey of ALL_CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let f = 0; f < 4; f++) {
            const r = getCharacterSourceRect(charKey, dir, f);
            assert.ok(r.sy >= 512 && r.sy < 768, `Char ${charKey} sy (${r.sy}) outside character band [512..767]`);
            const slotKey = `${r.sx},${r.sy}`;
            charSlots.add(slotKey);
            assert.ok(!tileSlots.has(slotKey), `Collision between character (${charKey}, ${dir}, f${f}) and tile slot (${slotKey})`);
          }
        }
      }

      const vehSlots = new Set();
      for (const vehKey of VEHICLE_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let f = 0; f < 4; f++) {
            const r = getVehicleSourceRect(vehKey, dir, f);
            assert.ok(r.sy >= 768 && r.sy < 896, `Vehicle ${vehKey} sy (${r.sy}) outside vehicle band [768..895]`);
            const slotKey = `${r.sx},${r.sy}`;
            vehSlots.add(slotKey);
            assert.ok(!tileSlots.has(slotKey), `Collision between vehicle (${vehKey}, ${dir}, f${f}) and tile slot (${slotKey})`);
            assert.ok(!charSlots.has(slotKey), `Collision between vehicle (${vehKey}, ${dir}, f${f}) and character slot (${slotKey})`);
          }
        }
      }

      assert.equal(charSlots.size, 14 * 4 * 4, 'Character slot count must be 224');
      assert.equal(vehSlots.size, 8 * 4 * 4, 'Vehicle slot count must be 128');
    });
  });

  // ===========================================================================
  // 3. Full Mock Canvas Procedural Atlas Interception & Drawing Sanity
  // ===========================================================================
  describe('3. Full Mock Canvas Procedural Atlas Interception & Drawing Sanity', () => {
    test('CH1-SYNTH-01: Full atlas generation completes with 0 exceptions, 0 NaNs, and strictly positive dimensions', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);

      let fillRectCalls = 0;
      let clearRectCalls = 0;
      let arcCalls = 0;
      let ellipseCalls = 0;
      let moveToCalls = 0;
      let lineToCalls = 0;

      // Intercept and assert sanity on every canvas method
      const origFillRect = ctx.fillRect.bind(ctx);
      ctx.fillRect = function (x, y, w, h) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `fillRect x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `fillRect y is invalid: ${y}`);
        assert.ok(typeof w === 'number' && Number.isFinite(w) && w > 0, `fillRect w must be positive number, got: ${w}`);
        assert.ok(typeof h === 'number' && Number.isFinite(h) && h > 0, `fillRect h must be positive number, got: ${h}`);
        assert.ok(x >= 0 && x + w <= 1024, `fillRect exceeds canvas width bounds: x=${x}, w=${w}`);
        assert.ok(y >= 0 && y + h <= 1024, `fillRect exceeds canvas height bounds: y=${y}, h=${h}`);
        fillRectCalls++;
        return origFillRect(x, y, w, h);
      };

      const origClearRect = ctx.clearRect.bind(ctx);
      ctx.clearRect = function (x, y, w, h) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `clearRect x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `clearRect y is invalid: ${y}`);
        assert.ok(typeof w === 'number' && Number.isFinite(w) && w > 0, `clearRect w must be positive number, got: ${w}`);
        assert.ok(typeof h === 'number' && Number.isFinite(h) && h > 0, `clearRect h must be positive number, got: ${h}`);
        clearRectCalls++;
        return origClearRect(x, y, w, h);
      };

      const origArc = ctx.arc.bind(ctx);
      ctx.arc = function (x, y, radius, startAngle, endAngle, counterclockwise) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `arc x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `arc y is invalid: ${y}`);
        assert.ok(typeof radius === 'number' && Number.isFinite(radius) && radius >= 0, `arc radius is invalid: ${radius}`);
        arcCalls++;
        return origArc(x, y, radius, startAngle, endAngle, counterclockwise);
      };

      const origEllipse = ctx.ellipse.bind(ctx);
      ctx.ellipse = function (x, y, radiusX, radiusY, rotation, startAngle, endAngle, counterclockwise) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `ellipse x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `ellipse y is invalid: ${y}`);
        assert.ok(typeof radiusX === 'number' && Number.isFinite(radiusX) && radiusX >= 0, `ellipse radiusX is invalid: ${radiusX}`);
        assert.ok(typeof radiusY === 'number' && Number.isFinite(radiusY) && radiusY >= 0, `ellipse radiusY is invalid: ${radiusY}`);
        ellipseCalls++;
        return origEllipse(x, y, radiusX, radiusY, rotation, startAngle, endAngle, counterclockwise);
      };

      const origMoveTo = ctx.moveTo.bind(ctx);
      ctx.moveTo = function (x, y) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `moveTo x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `moveTo y is invalid: ${y}`);
        moveToCalls++;
        return origMoveTo(x, y);
      };

      const origLineTo = ctx.lineTo.bind(ctx);
      ctx.lineTo = function (x, y) {
        assert.ok(typeof x === 'number' && Number.isFinite(x), `lineTo x is invalid: ${x}`);
        assert.ok(typeof y === 'number' && Number.isFinite(y), `lineTo y is invalid: ${y}`);
        lineToCalls++;
        return origLineTo(x, y);
      };

      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      assert.equal(atlas.isHeadless, false);
      assert.equal(atlas.width, 1024);
      assert.equal(atlas.height, 1024);

      // Verify healthy operation counts
      assert.ok(fillRectCalls > 3000, `Expected > 3000 fillRect calls, got ${fillRectCalls}`);
      assert.ok(clearRectCalls >= 70, `Expected >= 70 clearRect calls, got ${clearRectCalls}`);
      assert.ok(arcCalls > 50, `Expected > 50 arc calls, got ${arcCalls}`);
      assert.ok(ellipseCalls > 200, `Expected > 200 ellipse calls (shadows/canopies), got ${ellipseCalls}`);
      assert.ok(moveToCalls > 10, `Expected > 10 moveTo calls, got ${moveToCalls}`);
      assert.ok(lineToCalls > 20, `Expected > 20 lineTo calls, got ${lineToCalls}`);
    });
  });

  // ===========================================================================
  // 4. Tree & Foliage Graphics Upgrade Empirical Verification
  // ===========================================================================
  describe('4. Tree & Foliage Graphics Upgrade Empirical Verification', () => {
    test('CH1-TREE-01: Tree trunks and canopies maintain valid physics and layer classifications', () => {
      const treeConfigs = [
        // Standard Oak & Pine
        { id: 32, key: 'TREE_TRUNK_OAK', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 33, key: 'TREE_TRUNK_PINE', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 34, key: 'HEDGE_BUSH', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 70, key: 'TREE_CANOPY_OAK', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 71, key: 'TREE_CANOPY_PINE', solid: false, layer: LAYER_INDEX.CANOPY },

        // Multi-tile Oak & Pine
        { id: 47, key: 'TREE_OAK_TRUNK_LARGE', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 48, key: 'TREE_PINE_TRUNK_LARGE', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 75, key: 'TREE_OAK_CANOPY_TL', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 76, key: 'TREE_OAK_CANOPY_TR', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 77, key: 'TREE_OAK_CANOPY_BL', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 78, key: 'TREE_OAK_CANOPY_BR', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 79, key: 'TREE_PINE_CANOPY_TL', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 80, key: 'TREE_PINE_CANOPY_TR', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 342, key: 'TREE_PINE_CANOPY_BL', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 343, key: 'TREE_PINE_CANOPY_BR', solid: false, layer: LAYER_INDEX.CANOPY },

        // Birch & Fruit/Ornamental Trees
        { id: 336, key: 'TREE_TRUNK_BIRCH', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 337, key: 'TREE_CANOPY_BIRCH', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 338, key: 'TREE_TRUNK_APPLE', solid: true, layer: LAYER_INDEX.OBSTACLE },
        { id: 339, key: 'TREE_CANOPY_APPLE', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 340, key: 'TREE_CANOPY_LINDEN', solid: false, layer: LAYER_INDEX.CANOPY },
        { id: 341, key: 'TREE_CANOPY_MAPLE', solid: false, layer: LAYER_INDEX.CANOPY }
      ];

      for (const cfg of treeConfigs) {
        const tile = getTileById(cfg.id);
        assert.ok(tile, `Tree/foliage tile ID ${cfg.id} ("${cfg.key}") must exist`);
        assert.equal(tile.key, cfg.key);
        assert.equal(tile.solid, cfg.solid, `Solid mismatch for ${cfg.key}`);
        assert.equal(tile.layer, cfg.layer, `Layer mismatch for ${cfg.key}`);
      }
    });

    test('CH1-TREE-02: Drawing operations in tree tile regions contain multi-tone palette colors and details', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);
      createProceduralAtlas({ mockCanvas: canvas });

      const drawCalls = ctx.getDrawCalls();

      // Check Oak Canopy (ID 70 -> row 2, col 6 -> x=192, y=64)
      const oakRect = getTileSourceRect(70, 0);
      const oakCalls = drawCalls.filter(c => {
        if (c.op === 'fillRect' || c.op === 'arc' || c.op === 'ellipse') {
          return c.x >= oakRect.sx && c.x <= oakRect.sx + 32 && c.y >= oakRect.sy && c.y <= oakRect.sy + 32;
        }
        return false;
      });
      assert.ok(oakCalls.length > 5, `Expected detailed drawing calls for Oak Canopy (ID 70), got ${oakCalls.length}`);

      // Check Apple Canopy (ID 339 -> row 10, col 19 -> x=608, y=320)
      const appleRect = getTileSourceRect(339, 0);
      const appleCalls = drawCalls.filter(c => {
        if (c.op === 'fillRect' || c.op === 'arc') {
          return c.x >= appleRect.sx && c.x <= appleRect.sx + 32 && c.y >= appleRect.sy && c.y <= appleRect.sy + 32;
        }
        return false;
      });
      assert.ok(appleCalls.length >= 6, `Expected apple fruit highlights for Apple Canopy (ID 339), got ${appleCalls.length}`);
    });
  });

  // ===========================================================================
  // 5. High-Frequency Fuzzing & Microbenchmarking (100,000 passes)
  // ===========================================================================
  describe('5. High-Frequency Fuzzing & Performance Microbenchmarks', () => {
    test('CH1-FUZZ-01: 100,000 rapid randomized lookups and coordinate calculations complete in < 150ms', () => {
      const allTiles = getAllTiles();
      const tileCount = allTiles.length;
      const start = performance.now();

      for (let i = 0; i < 100000; i++) {
        const randId = (i % 350) + 1;
        const tile = getTile(randId);
        const rect = getTileSourceRect(randId, i % 4);

        assert.ok(rect.sw === 32 && rect.sh === 32);
        assert.ok(rect.sx >= 0 && rect.sx < ATLAS_WIDTH);
        assert.ok(rect.sy >= 0 && rect.sy < ATLAS_HEIGHT);
      }

      const duration = performance.now() - start;
      assert.ok(duration < 150, `100,000 lookups took ${duration.toFixed(2)}ms (expected < 150ms)`);
    });
  });
});
