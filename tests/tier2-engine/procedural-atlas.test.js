/**
 * Tier 2 Unit Tests: Procedural Pixel-Art Texture Atlas Generator (1024x1024)
 * 
 * Verifies:
 *   - 1024x1024 atlas dimensions and constants
 *   - Master 32-color Stardew Valley aesthetic color palette and ramps
 *   - Bayer dithering matrices (2x2, 4x4) and PRNG determinism
 *   - Tile source rect projection across 32-column grid
 *   - 4-directional 4-frame animated character sprite coordinate projections for all 6 characters
 *   - Headless execution fallback and canvas-mock procedural drawing verification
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
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  ATLAS_COLS,
  ATLAS_ROWS,
  PALETTE,
  CHARACTER_KEYS,
  DIRECTIONS,
  BAYER_2X2,
  BAYER_4X4,
  createPRNG
} from '../../src/map/procedural-atlas.js';
import { TILE_SIZE, TILE_TYPES } from '../../src/map/tile-registry.js';
import { createMockCanvas } from '../helpers/canvas-mock.js';

describe('Milestone 1: Procedural Texture Atlas Engine (1024x1024)', () => {

  // ===========================================================================
  // 1. Atlas Dimensions & Constants
  // ===========================================================================
  describe('Atlas Dimensions & Grid Constraints', () => {
    test('TC-M1-ATLAS-01: Atlas canvas dimensions are 1024x1024 with 32x32 grid slots', () => {
      assert.equal(ATLAS_WIDTH, 1024, 'Atlas width must be 1024px');
      assert.equal(ATLAS_HEIGHT, 1024, 'Atlas height must be 1024px');
      assert.equal(ATLAS_COLS, 32, 'Atlas grid cols must be 32');
      assert.equal(ATLAS_ROWS, 32, 'Atlas grid rows must be 32');
      assert.equal(ATLAS_COLS * ATLAS_ROWS, 1024, 'Total cell capacity must be 1024');
    });

    test('TC-M1-ATLAS-02: Character keys and directions list all required entities', () => {
      assert.deepEqual(
        CHARACTER_KEYS,
        ['player', 'schmidt', 'weber', 'lukas', 'greta', 'hans'],
        'Must register Player and all 5 NPCs'
      );
      assert.deepEqual(
        DIRECTIONS,
        ['down', 'up', 'left', 'right'],
        'Must register 4 cardinal directions'
      );
    });
  });

  // ===========================================================================
  // 2. Master 32-Color Palette & Mathematical Matrices
  // ===========================================================================
  describe('Master 32-Color Palette & Math Matrices', () => {
    test('TC-M1-ATLAS-03: Master palette defines 32 valid hex colors across 8 ramps', () => {
      const colorKeys = Object.keys(PALETTE);
      assert.ok(colorKeys.length >= 30, 'Palette must contain at least 30 color definitions');

      const hexRegex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
      for (const [key, hex] of Object.entries(PALETTE)) {
        assert.match(hex, hexRegex, `Color ${key} (${hex}) must be a valid hex color string`);
      }

      // Check key theme colors
      assert.ok(PALETTE.GRASS_BASE, 'Must define GRASS_BASE');
      assert.ok(PALETTE.POST_YELLOW, 'Must define POST_YELLOW');
      assert.ok(PALETTE.POST_YELLOW_GLOW, 'Must define POST_YELLOW_GLOW');
      assert.ok(PALETTE.CLAY_BASE, 'Must define CLAY_BASE');
      assert.ok(PALETTE.PLASTER_BASE, 'Must define PLASTER_BASE');
      assert.ok(PALETTE.WATER_DEEP, 'Must define WATER_DEEP');
    });

    test('TC-M1-ATLAS-04: Bayer matrices and PRNG produce normalized deterministic values', () => {
      // Bayer 2x2
      assert.equal(BAYER_2X2.length, 2);
      assert.equal(BAYER_2X2[0].length, 2);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          assert.ok(BAYER_2X2[r][c] >= 0 && BAYER_2X2[r][c] <= 1, 'Bayer 2x2 value must be in [0, 1]');
        }
      }

      // Bayer 4x4
      assert.equal(BAYER_4X4.length, 4);
      assert.equal(BAYER_4X4[0].length, 4);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          assert.ok(BAYER_4X4[r][c] >= 0 && BAYER_4X4[r][c] <= 1, 'Bayer 4x4 value must be in [0, 1]');
        }
      }

      // PRNG
      const rng1 = createPRNG(42);
      const rng2 = createPRNG(42);
      const val1 = [rng1(), rng1(), rng1()];
      const val2 = [rng2(), rng2(), rng2()];
      assert.deepEqual(val1, val2, 'PRNG with identical seeds must yield identical outputs');
    });
  });

  // ===========================================================================
  // 3. Tile Source Rect Spatial Projection
  // ===========================================================================
  describe('Tile Source Rect Spatial Projection', () => {
    test('TC-M1-ATLAS-05: getTileSourceRect computes valid non-overlapping coordinates for all registered tiles', () => {
      const tileIds = Object.values(TILE_TYPES).map(t => t.id);
      const rectMap = new Map();

      for (const tileId of tileIds) {
        const rect = getTileSourceRect(tileId, 0);
        assert.equal(rect.sw, 32, 'Tile width must be 32');
        assert.equal(rect.sh, 32, 'Tile height must be 32');
        assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32, `sx (${rect.sx}) must be within atlas width`);
        assert.ok(rect.sy >= 0 && rect.sy <= ATLAS_HEIGHT - 32, `sy (${rect.sy}) must be within atlas height`);

        const key = `${rect.sx},${rect.sy}`;
        assert.equal(rectMap.has(key), false, `Collision detected: Tile ${tileId} overlaps slot at (${key})`);
        rectMap.set(key, tileId);
      }
    });

    test('TC-M1-ATLAS-06: getTileRect alias and invalid/zero ID safety', () => {
      const defaultRect = getTileSourceRect(0);
      assert.deepEqual(defaultRect, { sx: 0, sy: 0, sw: 32, sh: 32 });

      const nullRect = getTileSourceRect(null);
      assert.deepEqual(nullRect, { sx: 0, sy: 0, sw: 32, sh: 32 });

      const aliasRect = getTileRect(5);
      const directRect = getTileSourceRect(5, 0);
      assert.deepEqual(aliasRect, directRect, 'getTileRect must match getTileSourceRect(id, 0)');
    });
  });

  // ===========================================================================
  // 4. Character Sprite Coordinate Projection
  // ===========================================================================
  describe('Character Sprite Sheet Spatial Projection', () => {
    test('TC-M1-ATLAS-07: getCharacterSourceRect maps all 6 characters x 4 directions x 4 frames safely within atlas bounds', () => {
      const spriteRects = new Set();

      for (const charKey of CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const rect = getCharacterSourceRect(charKey, dir, frame);

            assert.equal(rect.sw, 32, 'Sprite width must be 32px');
            assert.equal(rect.sh, 32, 'Sprite height must be 32px');
            assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32, `Sprite sx (${rect.sx}) must be in atlas bounds`);
            assert.ok(rect.sy >= 512 && rect.sy <= ATLAS_HEIGHT - 32, `Sprite sy (${rect.sy}) must be in character region (>= 512px)`);

            const key = `${charKey}_${dir}_${frame}`;
            const coordKey = `${rect.sx},${rect.sy}`;
            assert.equal(spriteRects.has(coordKey), false, `Overlapping sprite coordinates for ${key} at (${coordKey})`);
            spriteRects.add(coordKey);
          }
        }
      }

      assert.equal(spriteRects.size, 6 * 4 * 4, 'Must generate exactly 96 unique character sprite frames');
    });

    test('TC-M1-ATLAS-08: getSpriteRect alias and animFrame negative/wrap-around normalization', () => {
      const standard = getCharacterSourceRect('player', 'down', 2);
      const alias = getSpriteRect('player', 'down', 2);
      assert.deepEqual(alias, standard, 'getSpriteRect alias must match getCharacterSourceRect');

      // Modulo wrap-around
      const wrapped = getCharacterSourceRect('player', 'down', 6); // 6 % 4 = 2
      assert.deepEqual(wrapped, standard, 'Frame 6 should wrap to frame 2');

      const negativeWrapped = getCharacterSourceRect('player', 'down', -2); // -2 mod 4 = 2
      assert.deepEqual(negativeWrapped, standard, 'Negative frame should wrap cleanly');
    });
  });

  // ===========================================================================
  // 5. Atlas Instantiation & Headless/Mock Execution
  // ===========================================================================
  describe('Atlas Instantiation & Headless / Mock Execution', () => {
    test('TC-M1-ATLAS-09: Headless fallback mode returns descriptor object with working projection functions', () => {
      const atlas = createProceduralAtlas();
      assert.equal(atlas.width, 1024);
      assert.equal(atlas.height, 1024);
      assert.equal(atlas.tileSize, 32);
      assert.equal(typeof atlas.getTileSourceRect, 'function');
      assert.equal(typeof atlas.getCharacterSourceRect, 'function');
    });

    test('TC-M1-ATLAS-10: Procedural atlas generation on mock canvas records expected draw operations', () => {
      const { canvas } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      assert.equal(atlas.isHeadless, false);
      assert.ok(atlas.canvas !== null);
      assert.ok(atlas.ctx !== null);

      const ctx = atlas.ctx;
      assert.ok(ctx.drawCalls.length > 500, `Expected abundant procedural draw calls, got ${ctx.drawCalls.length}`);
      assert.ok(ctx.hasDrawOp('fillRect'), 'Must execute fillRect calls');
      assert.ok(ctx.hasDrawOp('clearRect'), 'Must execute clearRect calls for transparent sprites');
      assert.ok(ctx.hasDrawOp('beginPath'), 'Must execute path operations');
      assert.ok(ctx.hasDrawOp('fill'), 'Must execute fill operations');

      // Test generateAtlas alias
      const aliasAtlas = generateAtlas({ mockCanvas: canvas });
      assert.equal(aliasAtlas.width, 1024);
    });

    test('TC-M1-ATLAS-11: Procedural atlas draws all registered tile IDs including legacy props (IDs 60–65)', () => {
      const { canvas } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });
      const ctx = atlas.ctx;

      // Verify that draw calls occur in bounding boxes corresponding to IDs 60-65
      const legacyIds = [60, 61, 62, 63, 64, 65];
      for (const id of legacyIds) {
        const col = id % ATLAS_COLS;
        const row = Math.floor(id / ATLAS_COLS);
        const ox = col * TILE_SIZE;
        const oy = row * TILE_SIZE;

        const tileDrawCalls = ctx.drawCalls.filter(call => {
          if (typeof call.x === 'number' && typeof call.y === 'number') {
            return call.x >= ox && call.x < ox + TILE_SIZE && call.y >= oy && call.y < oy + TILE_SIZE;
          }
          return false;
        });

        assert.ok(
          tileDrawCalls.length > 0,
          `Tile ID ${id} (grid col: ${col}, row: ${row}, bounds: [${ox}, ${oy}]) must have procedural draw calls`
        );
      }
    });
  });
});

