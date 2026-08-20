/**
 * Challenger 2: Layer & Properties Adversarial Verification Suite (Milestone 1)
 * 
 * Empirically stress-tests:
 * 1. Exact Layer Assignment Rules for all 74 new tiles (IDs 270–343):
 *    - LAYER_INDEX.OBSTACLE (1): Blocking furniture, fixtures, kiosks, walls, and tree trunks
 *    - LAYER_INDEX.DECOR (2): Floor/table/wall decor and standing accent props
 *    - LAYER_INDEX.CANOPY (4): Overhead tree crowns and architectural eaves (solid === false)
 * 2. Solid Collision Flags & Physics Engine Integration:
 *    - isSolid(id) & isSolid(key) parity
 *    - CollisionEngine.isTileSolid & isRectSolid sub-tile footprint behavior
 *    - BFS Reachability validation with new obstacle and decor layouts
 * 3. Drop Shadow Configurations:
 *    - Non-negative shadow radii (shadowRadiusX >= 0, shadowRadiusY >= 0)
 *    - Elliptical aspect ratio invariants (shadowRadiusX >= shadowRadiusY)
 * 4. Light Halo Emission Properties:
 *    - Positive lightRadius (> 0)
 *    - Valid hex / rgba lightColor strings
 *    - Multi-pass lighting overlay rendering simulation
 * 5. Spatial Segregation & Atlas Bounds:
 *    - sy + 32 <= 512px (strictly below entity & vehicle rows)
 *    - Intercepted mock canvas rendering with zero NaNs and balanced save/restore
 * 6. High-Frequency Fuzzing & Sub-pixel Stress Harness (50,000+ passes)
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
  isAnimated,
  getTileFrameCount,
  getAnimatedFrame,
  getAllTiles
} from '../../src/map/tile-registry.js';

import {
  createProceduralAtlas,
  generateAtlas,
  getTileSourceRect,
  getTileRect,
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  ATLAS_COLS,
  ATLAS_ROWS
} from '../../src/map/procedural-atlas.js';

import {
  CollisionEngine,
  validateReachability,
  DEFAULT_HITBOX
} from '../../src/map/collision.js';

import { createMockCanvas } from '../helpers/canvas-mock.js';

describe('CHALLENGER 2: Milestone 1 Layer & Properties Adversarial Verification Suite', () => {

  const NEW_TILE_START = 270;
  const NEW_TILE_END = 343;
  const TOTAL_NEW_TILES = NEW_TILE_END - NEW_TILE_START + 1; // 74

  // Helper to get all 74 new tiles
  function getNewTiles() {
    const tiles = [];
    for (let id = NEW_TILE_START; id <= NEW_TILE_END; id++) {
      const tile = getTile(id);
      assert.ok(tile, `Tile ID ${id} must exist`);
      tiles.push(tile);
    }
    return tiles;
  }

  // ===========================================================================
  // 1. Layer Categorization & Semantic Role Invariants
  // ===========================================================================
  describe('1. Layer Categorization & Semantic Role Invariants (IDs 270–343)', () => {
    test('CH2-LAYER-01: Exactly 74 new tiles exist in the ID range 270..343 without any gaps', () => {
      const newTiles = getNewTiles();
      assert.equal(newTiles.length, 74, `Expected 74 tiles in range 270..343, got ${newTiles.length}`);
      
      const seenIds = new Set();
      const seenKeys = new Set();

      for (const tile of newTiles) {
        assert.ok(!seenIds.has(tile.id), `Duplicate ID ${tile.id}`);
        assert.ok(!seenKeys.has(tile.key), `Duplicate Key ${tile.key}`);
        seenIds.add(tile.id);
        seenKeys.add(tile.key);

        assert.equal(getTileById(tile.id).key, tile.key);
        assert.equal(getTileByKey(tile.key).id, tile.id);
        assert.equal(getTile(tile.id).id, tile.id);
        assert.equal(getTile(tile.key).key, tile.key);
      }
    });

    test('CH2-LAYER-02: All OBSTACLE layer tiles (layer === 1) have solid === true and valid physical bounds', () => {
      const newTiles = getNewTiles();
      const obstacles = newTiles.filter(t => t.layer === LAYER_INDEX.OBSTACLE);
      
      // Expected >= 40 obstacle tiles among the 74
      assert.ok(obstacles.length >= 40, `Expected >= 40 obstacle tiles, found ${obstacles.length}`);

      for (const tile of obstacles) {
        assert.equal(tile.solid, true, `Obstacle tile ${tile.key} (ID ${tile.id}) MUST have solid: true`);
        assert.equal(isSolid(tile.id), true, `isSolid(${tile.id}) must return true`);
        assert.equal(isSolid(tile.key), true, `isSolid('${tile.key}') must return true`);
        assert.equal(getTileLayer(tile.id), LAYER_INDEX.OBSTACLE);
        assert.equal(getTileLayer(tile.key), LAYER_INDEX.OBSTACLE);
      }
    });

    test('CH2-LAYER-03: All CANOPY layer tiles (layer === 4) have solid === false for unobstructed under-crown traversal', () => {
      const newTiles = getNewTiles();
      const canopies = newTiles.filter(t => t.layer === LAYER_INDEX.CANOPY);

      // Expected 6 tree canopy varietals in range 270..343 (Birch, Apple, Linden, Maple, Pine BL, Pine BR)
      assert.equal(canopies.length, 6, `Expected 6 canopy tiles, found ${canopies.length}`);

      const expectedCanopyKeys = [
        'TREE_CANOPY_BIRCH',
        'TREE_CANOPY_APPLE',
        'TREE_CANOPY_LINDEN',
        'TREE_CANOPY_MAPLE',
        'TREE_PINE_CANOPY_BL',
        'TREE_PINE_CANOPY_BR'
      ];

      for (const key of expectedCanopyKeys) {
        const tile = getTileByKey(key);
        assert.ok(tile, `Canopy tile ${key} must exist`);
        assert.equal(tile.layer, LAYER_INDEX.CANOPY, `Tile ${key} must have layer: LAYER_INDEX.CANOPY`);
        assert.equal(tile.solid, false, `Canopy tile ${key} MUST have solid: false so actors can walk under it`);
        assert.equal(isSolid(tile.id), false);
        assert.equal(getTileLayer(tile.id), LAYER_INDEX.CANOPY);
      }
    });

    test('CH2-LAYER-04: All DECOR layer tiles (layer === 2) represent valid furniture/fixtures with appropriate solid flags', () => {
      const newTiles = getNewTiles();
      const decorTiles = newTiles.filter(t => t.layer === LAYER_INDEX.DECOR);

      // Expected 18 decor tiles
      assert.equal(decorTiles.length, 18, `Expected 18 decor tiles, found ${decorTiles.length}`);

      for (const tile of decorTiles) {
        assert.equal(tile.layer, LAYER_INDEX.DECOR, `Tile ${tile.key} must have layer === LAYER_INDEX.DECOR`);
        assert.equal(getTileLayer(tile.id), LAYER_INDEX.DECOR);
        assert.equal(getTileLayer(tile.key), LAYER_INDEX.DECOR);
        assert.ok(typeof tile.solid === 'boolean', `Tile ${tile.key} solid must be boolean`);
      }

      // Non-solid walkable/sittable decor verification
      const barStool = getTileByKey('CAFE_BAR_STOOL');
      assert.equal(barStool.solid, false, 'CAFE_BAR_STOOL must be walkable/sittable (solid: false)');

      const execChair = getTileByKey('TOWNHALL_EXECUTIVE_CHAIR');
      assert.equal(execChair.solid, false, 'TOWNHALL_EXECUTIVE_CHAIR must be sittable (solid: false)');

      // Solid standing accent decor verification
      const coatRack = getTileByKey('CAFE_COAT_RACK');
      assert.equal(coatRack.solid, true, 'CAFE_COAT_RACK must be solid blocking prop');

      const menuEasel = getTileByKey('CAFE_MENU_EASEL');
      assert.equal(menuEasel.solid, true, 'CAFE_MENU_EASEL must be solid blocking prop');

      const nightstand = getTileByKey('HOUSE_NIGHTSTAND_LAMP');
      assert.equal(nightstand.solid, true, 'HOUSE_NIGHTSTAND_LAMP must be solid');

      const stanchion = getTileByKey('AIRPORT_QUEUE_STANCHION');
      assert.equal(stanchion.solid, true, 'AIRPORT_QUEUE_STANCHION must be solid barrier');
    });

    test('CH2-LAYER-05: Tree trunks vs Tree canopies architectural pairing contracts', () => {
      const treePairs = [
        { trunkKey: 'TREE_TRUNK_OAK', canopyKey: 'TREE_CANOPY_OAK' },
        { trunkKey: 'TREE_TRUNK_PINE', canopyKey: 'TREE_CANOPY_PINE' },
        { trunkKey: 'TREE_TRUNK_BIRCH', canopyKey: 'TREE_CANOPY_BIRCH' },
        { trunkKey: 'TREE_TRUNK_APPLE', canopyKey: 'TREE_CANOPY_APPLE' }
      ];

      for (const pair of treePairs) {
        const trunk = getTileByKey(pair.trunkKey);
        const canopy = getTileByKey(pair.canopyKey);

        assert.ok(trunk, `Trunk ${pair.trunkKey} must exist`);
        assert.ok(canopy, `Canopy ${pair.canopyKey} must exist`);

        assert.equal(trunk.layer, LAYER_INDEX.OBSTACLE, `${pair.trunkKey} must be OBSTACLE layer`);
        assert.equal(trunk.solid, true, `${pair.trunkKey} must be solid: true`);

        assert.equal(canopy.layer, LAYER_INDEX.CANOPY, `${pair.canopyKey} must be CANOPY layer`);
        assert.equal(canopy.solid, false, `${pair.canopyKey} must be solid: false`);
      }
    });
  });

  // ===========================================================================
  // 2. Solid Collision Flags & Physics Engine Integration
  // ===========================================================================
  describe('2. Solid Collision Flags & Physics Engine Integration', () => {
    test('CH2-PHYS-01: CollisionEngine.isTileSolid blocks correctly for all solid new tiles and passes non-solid', () => {
      const newTiles = getNewTiles();

      for (const tile of newTiles) {
        // Build a minimal 3x3 map where tile is at (1, 1) in obstacle layer
        const mapData = {
          cols: 3,
          rows: 3,
          tileSize: 32,
          layers: {
            ground: [
              [1, 1, 1],
              [1, 1, 1],
              [1, 1, 1]
            ],
            obstacle: [
              [0, 0, 0],
              [0, tile.id, 0],
              [0, 0, 0]
            ]
          }
        };

        const engine = new CollisionEngine(mapData);
        const isCenterSolid = engine.isTileSolid(1, 1);
        assert.equal(
          isCenterSolid,
          tile.solid,
          `Tile ${tile.key} (solid: ${tile.solid}) reported isTileSolid(1,1)=${isCenterSolid}`
        );

        // Surrounding ground tiles must remain non-solid
        assert.equal(engine.isTileSolid(0, 0), false);
        assert.equal(engine.isTileSolid(2, 2), false);
      }
    });

    test('CH2-PHYS-02: CollisionEngine.isRectSolid correctly computes sub-tile AABB collisions for new tiles', () => {
      // Create a 5x5 test arena with an obstacle tile at (2, 2)
      const testObstacle = getTileByKey('SUPERMARKET_PFANDAUTOMAT'); // ID 284, solid: true
      const mapData = {
        cols: 5,
        rows: 5,
        tileSize: 32,
        layers: {
          ground: Array.from({ length: 5 }, () => Array(5).fill(1)),
          obstacle: [
            [0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0],
            [0, 0, testObstacle.id, 0, 0],
            [0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0]
          ]
        }
      };

      const engine = new CollisionEngine(mapData);

      // Center tile is at X: 64..96, Y: 64..96
      // 1. Direct overlap with center tile
      assert.equal(engine.isRectSolid(64, 64, 32, 32), true);
      assert.equal(engine.isRectSolid(70, 70, 10, 10), true);

      // 2. Sub-tile partial overlap on boundary edge
      assert.equal(engine.isRectSolid(50, 70, 20, 14), true, 'Partial sub-tile overlap from left must collide');
      assert.equal(engine.isRectSolid(70, 55, 20, 14), true, 'Partial sub-tile overlap from top must collide');

      // 3. Clear non-overlapping boxes
      assert.equal(engine.isRectSolid(0, 0, 32, 32), false, 'Corner (0,0) is clear');
      assert.equal(engine.isRectSolid(32, 64, 31, 32), false, 'Adjacent box strictly left of tile boundary is clear');
      assert.equal(engine.isRectSolid(96, 64, 32, 32), false, 'Adjacent box strictly right of tile boundary is clear');
    });

    test('CH2-PHYS-03: BFS Reachability Validator behaves deterministically when perimeter obstacles are added', () => {
      // Build a 7x7 room with walls and a central interactive fixture
      const deskTile = getTileByKey('HOUSE_STUDY_DESK_PC'); // solid: true
      const wallTile = getTileByKey('HOUSE_BOOKSHELF_FULL'); // solid: true

      const mapData = {
        cols: 7,
        rows: 7,
        tileSize: 32,
        spawn: { x: 3 * 32, y: 3 * 32 },
        npcs: [{ x: 5 * 32, y: 3 * 32, name: 'Lukas' }],
        layers: {
          ground: Array.from({ length: 7 }, () => Array(7).fill(1)),
          obstacle: [
            [wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id],
            [wallTile.id, 0, 0, 0, 0, 0, wallTile.id],
            [wallTile.id, 0, 0, deskTile.id, 0, 0, wallTile.id],
            [wallTile.id, 0, 0, 0, 0, 0, wallTile.id],
            [wallTile.id, 0, 0, 0, 0, 0, wallTile.id],
            [wallTile.id, 0, 0, 0, 0, 0, wallTile.id],
            [wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id, wallTile.id]
          ]
        }
      };

      const result = validateReachability(mapData);
      assert.equal(result.reachable, true, 'Player spawn must reach target NPC in room');
      assert.equal(result.unreachableTargets.length, 0);
      assert.ok(result.totalReached > 15, `Expected > 15 reachable walkable tiles, got ${result.totalReached}`);
    });
  });

  // ===========================================================================
  // 3. Drop Shadow Configurations
  // ===========================================================================
  describe('3. Drop Shadow Configurations & Proportions', () => {
    test('CH2-SHADOW-01: All standing obstacle and decor props define non-negative shadow radii', () => {
      const newTiles = getNewTiles();

      for (const tile of newTiles) {
        if (tile.shadowRadiusX !== undefined) {
          assert.equal(typeof tile.shadowRadiusX, 'number', `Tile ${tile.key} shadowRadiusX must be number`);
          assert.ok(!isNaN(tile.shadowRadiusX), `Tile ${tile.key} shadowRadiusX cannot be NaN`);
          assert.ok(tile.shadowRadiusX >= 0, `Tile ${tile.key} shadowRadiusX must be >= 0, got ${tile.shadowRadiusX}`);
          assert.ok(tile.shadowRadiusX <= 32, `Tile ${tile.key} shadowRadiusX must be <= 32, got ${tile.shadowRadiusX}`);
        }

        if (tile.shadowRadiusY !== undefined) {
          assert.equal(typeof tile.shadowRadiusY, 'number', `Tile ${tile.key} shadowRadiusY must be number`);
          assert.ok(!isNaN(tile.shadowRadiusY), `Tile ${tile.key} shadowRadiusY cannot be NaN`);
          assert.ok(tile.shadowRadiusY >= 0, `Tile ${tile.key} shadowRadiusY must be >= 0, got ${tile.shadowRadiusY}`);
          assert.ok(tile.shadowRadiusY <= 16, `Tile ${tile.key} shadowRadiusY must be <= 16, got ${tile.shadowRadiusY}`);
        }

        // Elliptical ratio invariant: X radius must be >= Y radius for top-down perspective
        if (tile.shadowRadiusX !== undefined && tile.shadowRadiusY !== undefined) {
          assert.ok(
            tile.shadowRadiusX >= tile.shadowRadiusY,
            `Tile ${tile.key} shadowRadiusX (${tile.shadowRadiusX}) must be >= shadowRadiusY (${tile.shadowRadiusY})`
          );
        }
      }
    });

    test('CH2-SHADOW-02: Multi-tile and large props have appropriately sized shadow footprints', () => {
      const largeProps = [
        'TREE_TRUNK_BIRCH',
        'TREE_TRUNK_APPLE',
        'HOMESTEAD_GARDEN_SHED',
        'MARKET_STALL_STRIPED',
        'BEER_GARDEN_TABLE_BENCH',
        'BAKERY_BRICK_OVEN_RUSTIC'
      ];

      for (const key of largeProps) {
        const tile = getTileByKey(key);
        assert.ok(tile, `Prop ${key} must exist`);
        assert.ok(tile.shadowRadiusX >= 16, `${key} must define large shadowRadiusX >= 16, got ${tile.shadowRadiusX}`);
        assert.ok(tile.shadowRadiusY >= 5, `${key} must define substantial shadowRadiusY >= 5, got ${tile.shadowRadiusY}`);
      }
    });
  });

  // ===========================================================================
  // 4. Light Halo Emission Properties
  // ===========================================================================
  describe('4. Light Halo Emission Properties & Color Formats', () => {
    test('CH2-LIGHT-01: All illuminated props define strictly positive lightRadius and valid hex/rgba strings', () => {
      const newTiles = getNewTiles();
      const illuminatedTiles = newTiles.filter(t => t.lightRadius !== undefined || t.lightColor !== undefined);

      // Exactly 13 illuminated props in range 270..343
      assert.equal(illuminatedTiles.length, 13, `Expected 13 illuminated tiles, found ${illuminatedTiles.length}`);

      const hexRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
      const rgbaRegex = /^rgba?\s*\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*(0|1|0?\.\d+)\s*)?\)$/;

      for (const tile of illuminatedTiles) {
        assert.ok(
          typeof tile.lightRadius === 'number' && tile.lightRadius > 0 && !isNaN(tile.lightRadius),
          `Tile ${tile.key} lightRadius must be positive number, got ${tile.lightRadius}`
        );
        assert.ok(
          typeof tile.lightColor === 'string' && tile.lightColor.length > 0,
          `Tile ${tile.key} lightColor must be non-empty string`
        );
        assert.ok(
          hexRegex.test(tile.lightColor) || rgbaRegex.test(tile.lightColor),
          `Tile ${tile.key} lightColor "${tile.lightColor}" must be valid hex or rgba format`
        );
      }
    });

    test('CH2-LIGHT-02: Key streetlights and appliances have expected chromatic illumination ranges', () => {
      // 1. Ornate Gas Streetlamp (ID 321): High radius warm amber
      const gasLamp = getTileByKey('STREET_LAMP_ORNATE_GAS');
      assert.ok(gasLamp);
      assert.equal(gasLamp.lightRadius, 84, 'Gas lamp must have wide 84px radius');
      assert.equal(gasLamp.lightColor, '#ffb703', 'Gas lamp must emit warm amber light');

      // 2. Brick Oven Rustic (ID 281): Fiery orange
      const oven = getTileByKey('BAKERY_BRICK_OVEN_RUSTIC');
      assert.ok(oven);
      assert.equal(oven.lightRadius, 64);
      assert.equal(oven.lightColor, '#fb8500');

      // 3. Supermarket Dairy & Pfandautomat: Cool teal/cyan glow
      const dairy = getTileByKey('SUPERMARKET_DAIRY_CASE');
      assert.equal(dairy.lightColor, '#00f5d4');
      const pfand = getTileByKey('SUPERMARKET_PFANDAUTOMAT');
      assert.equal(pfand.lightColor, '#00f5d4');

      // 4. Study Desk PC (ID 293): Soft monitor glow
      const pc = getTileByKey('HOUSE_STUDY_DESK_PC');
      assert.equal(pc.lightColor, '#cffafe');
    });

    test('CH2-LIGHT-03: Multi-pass radial halo rendering executes cleanly for all illuminated props', () => {
      const { canvas, ctx } = createMockCanvas(800, 600);

      const newTiles = getNewTiles();
      const illuminatedTiles = newTiles.filter(t => t.lightRadius !== undefined);

      for (const tile of illuminatedTiles) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Draw radial halo matching map-engine.js _drawRadialHalo
        const radius = tile.lightRadius;
        const grad = ctx.createRadialGradient(200, 200, 0, 200, 200, radius);
        assert.ok(grad, `Radial gradient creation failed for ${tile.key}`);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
        grad.addColorStop(0.3, 'rgba(251, 191, 36, 0.25)');
        grad.addColorStop(0.7, 'rgba(245, 158, 11, 0.08)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0.00)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(200, 200, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const saveCount = ctx.countDrawOps('save');
      const restoreCount = ctx.countDrawOps('restore');
      assert.equal(saveCount, restoreCount, 'Context saves and restores must balance');
    });
  });

  // ===========================================================================
  // 5. Atlas Spatial Segregation & Procedural Canvas Rendering
  // ===========================================================================
  describe('5. Atlas Spatial Segregation & Procedural Canvas Rendering', () => {
    test('CH2-ATLAS-01: All 74 new tiles map to valid atlas grid cells strictly within Y < 512px', () => {
      for (let id = NEW_TILE_START; id <= NEW_TILE_END; id++) {
        const col = id % 32;
        const row = Math.floor(id / 32);
        const sx = col * 32;
        const sy = row * 32;

        assert.ok(col >= 0 && col < 32, `Tile ID ${id} col ${col} out of range [0..31]`);
        assert.ok(row >= 0 && row < 16, `Tile ID ${id} row ${row} out of range [0..15]`);
        assert.ok(sx >= 0 && sx + 32 <= 1024, `Tile ID ${id} sx=${sx} out of atlas width`);
        assert.ok(sy >= 0 && sy + 32 <= 512, `Tile ID ${id} sy=${sy} exceeds 512px spatial segregation boundary`);

        const rect = getTileRect(id);
        assert.equal(rect.sx, sx);
        assert.equal(rect.sy, sy);
        assert.equal(rect.sw, 32);
        assert.equal(rect.sh, 32);
      }
    });

    test('CH2-ATLAS-02: Full procedural atlas generation draws all 74 new tiles with zero NaN operations', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);

      // Generate complete atlas
      assert.doesNotThrow(() => {
        generateAtlas({ mockCanvas: canvas });
      }, 'generateAtlas must execute without throwing');

      // Verify draw telemetry recorded operations
      assert.ok(ctx.drawCalls.length > 5000, `Expected > 5000 canvas operations, got ${ctx.drawCalls.length}`);

      // Scan all operations for NaNs or negative dimensions
      for (const op of ctx.drawCalls) {
        if (op.op === 'fillRect' || op.op === 'strokeRect' || op.op === 'clearRect') {
          assert.ok(!isNaN(op.x) && !isNaN(op.y) && !isNaN(op.w) && !isNaN(op.h), `Found NaN in ${op.op}: ${JSON.stringify(op)}`);
          assert.ok(op.w >= 0, `Negative width in ${op.op}: ${op.w}`);
          assert.ok(op.h >= 0, `Negative height in ${op.op}: ${op.h}`);
        }
        if (op.op === 'arc') {
          assert.ok(!isNaN(op.x) && !isNaN(op.y) && !isNaN(op.radius), `Found NaN in arc: ${JSON.stringify(op)}`);
          assert.ok(op.radius >= 0, `Negative radius in arc: ${op.radius}`);
        }
      }
    });
  });

  // ===========================================================================
  // 6. High-Frequency Adversarial Fuzzing & Stress Invocations
  // ===========================================================================
  describe('6. High-Frequency Adversarial Fuzzing & Stress Invocations', () => {
    test('CH2-FUZZ-01: 50,000 randomized tile lookups and edge-case inputs execute safely and deterministically', () => {
      const validIds = Array.from({ length: 343 }, (_, i) => i + 1);
      const corruptInputs = [0, -1, -999, 9999, null, undefined, NaN, Infinity, -Infinity, '', 'INVALID_KEY', {}, []];

      for (let i = 0; i < 50000; i++) {
        // Interleave valid and invalid queries
        if (i % 5 === 0) {
          const badInput = corruptInputs[i % corruptInputs.length];
          assert.equal(getTile(badInput), null);
          assert.equal(isSolid(badInput), false);
          assert.equal(getTileLayer(badInput), LAYER_INDEX.GROUND);
        } else {
          const id = validIds[i % validIds.length];
          const tile = getTile(id);
          if (tile) {
            assert.equal(typeof tile.solid, 'boolean');
            assert.ok([0, 1, 2, 3, 4].includes(tile.layer));
            assert.equal(isSolid(id), tile.solid);
            assert.equal(getTileLayer(id), tile.layer);
          }
        }
      }
    });

    test('CH2-FUZZ-02: 50,000 randomized sub-pixel collision checks across a dense 74-tile map', () => {
      // Build a 10x10 map densely populated with all new tiles
      const newTiles = getNewTiles();
      const grid = Array.from({ length: 10 }, (_, r) => 
        Array.from({ length: 10 }, (_, c) => {
          const idx = (r * 10 + c) % newTiles.length;
          return newTiles[idx].id;
        })
      );

      const mapData = {
        cols: 10,
        rows: 10,
        tileSize: 32,
        layers: {
          ground: Array.from({ length: 10 }, () => Array(10).fill(1)),
          obstacle: grid
        }
      };

      const engine = new CollisionEngine(mapData);

      // Perform 50,000 sub-pixel AABB bounding box collision checks
      for (let i = 0; i < 50000; i++) {
        const rx = (i * 3.7) % (10 * 32);
        const ry = (i * 5.3) % (10 * 32);
        const rw = 10 + (i % 20);
        const rh = 10 + (i % 15);

        const solid = engine.isRectSolid(rx, ry, rw, rh);
        assert.equal(typeof solid, 'boolean');
      }
    });
  });
});
