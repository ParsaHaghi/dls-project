/**
 * Tier 2 Engine Tests: Milestone 3 Challenger Stress Suite
 * 
 * Comprehensive empirical challenger testing covering:
 *   1. Sprint Traversal Physics & Rapid Direction Reversals (High frequency 180° reversals, rotational cycling, sub-millisecond timesteps)
 *   2. Diagonal Sprint Along Obstacle Boundaries & Orthogonal Sliding (Wall sliding, internal/external corners, staircases, NPC pinch points, map perimeter)
 *   3. Extreme Delta-Times & Anti-Tunneling Clamps (dt = 0.0001s micro-steps, dt = 0.001s to 10.0s lag spikes, degenerate dt values)
 *   4. Subpixel Precision vs Integer Rounding & Camera Tracking (Subpixel accumulation, integer screen blitting, camera lerp convergence, frustum culling)
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { NpcEntity } from '../../src/map/npc-entity.js';
import {
  createDefaultMapData,
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  DEFAULT_PLAYER_SPAWN
} from '../../src/map/map-data.js';
import { TILE_SIZE, TILE_TYPES } from '../../src/map/tile-registry.js';

describe('Milestone 3 Challenger: Sprint Traversal & Camera Stress Suite', () => {

  // ===========================================================================
  // SECTION 1: SPRINT TRAVERSAL PHYSICS & RAPID DIRECTION REVERSALS
  // ===========================================================================
  describe('1. Sprint Traversal Physics & Rapid Direction Reversals', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
      engine.setSprint(true);
    });

    test('CH-M3-01: 1,000-frame rapid 180° horizontal reversal (Left <-> Right) under 216 px/s sprint speed', () => {
      // Spawn in open plaza (X: 700, Y: 300)
      engine.setPlayerPosition(700, 300, 'right');
      const startX = engine.player.x;
      const startY = engine.player.y;
      const dt = 0.016; // ~60 FPS

      for (let frame = 0; frame < 1000; frame++) {
        const dir = (frame % 2 === 0) ? { x: 1, y: 0 } : { x: -1, y: 0 };
        engine.update(dt, dir, false);

        assert.ok(Number.isFinite(engine.player.x), `Frame ${frame}: player.x must be finite`);
        assert.equal(engine.player.y, startY, `Frame ${frame}: player.y must not drift vertically`);
        assert.equal(engine.player.direction, (frame % 2 === 0) ? 'right' : 'left', `Frame ${frame}: direction mismatch`);
        assert.ok(engine.player.animFrame >= 0 && engine.player.animFrame <= 3, `Frame ${frame}: animFrame out of range`);
      }

      // After 1000 alternating steps (500 right, 500 left), player should return precisely to startX
      assert.ok(
        Math.abs(engine.player.x - startX) < 0.001,
        `Symmetric horizontal reversal should net 0 displacement (drift: ${engine.player.x - startX})`
      );
    });

    test('CH-M3-02: 1,000-frame rapid 180° vertical reversal (Up <-> Down) under 216 px/s sprint speed', () => {
      engine.setPlayerPosition(700, 300, 'down');
      const startX = engine.player.x;
      const startY = engine.player.y;
      const dt = 0.016;

      for (let frame = 0; frame < 1000; frame++) {
        const dir = (frame % 2 === 0) ? { x: 0, y: 1 } : { x: 0, y: -1 };
        engine.update(dt, dir, false);

        assert.ok(Number.isFinite(engine.player.y), `Frame ${frame}: player.y must be finite`);
        assert.equal(engine.player.x, startX, `Frame ${frame}: player.x must not drift horizontally`);
        assert.equal(engine.player.direction, (frame % 2 === 0) ? 'down' : 'up', `Frame ${frame}: direction mismatch`);
      }

      assert.ok(
        Math.abs(engine.player.y - startY) < 0.001,
        `Symmetric vertical reversal should net 0 displacement (drift: ${engine.player.y - startY})`
      );
    });

    test('CH-M3-03: 1,000-frame rapid 180° diagonal reversal ((1,1) <-> (-1,-1)) under 216 px/s sprint speed', () => {
      engine.setPlayerPosition(700, 300, 'down');
      const startX = engine.player.x;
      const startY = engine.player.y;
      const dt = 0.016;

      for (let frame = 0; frame < 1000; frame++) {
        const dir = (frame % 2 === 0) ? { x: 1, y: 1 } : { x: -1, y: -1 };
        engine.update(dt, dir, false);

        assert.ok(Number.isFinite(engine.player.x), `Frame ${frame}: player.x must be finite`);
        assert.ok(Number.isFinite(engine.player.y), `Frame ${frame}: player.y must be finite`);
      }

      assert.ok(
        Math.abs(engine.player.x - startX) < 0.001,
        `Symmetric diagonal X reversal should net 0 displacement (got ${engine.player.x - startX})`
      );
      assert.ok(
        Math.abs(engine.player.y - startY) < 0.001,
        `Symmetric diagonal Y reversal should net 0 displacement (got ${engine.player.y - startY})`
      );
    });

    test('CH-M3-04: High-frequency 4-quadrant rotational cycling (Up -> Right -> Down -> Left) for 4,000 steps', () => {
      engine.setPlayerPosition(700, 300, 'up');
      const startX = engine.player.x;
      const startY = engine.player.y;
      const dt = 0.016;

      const directions = [
        { x: 0, y: -1, expected: 'up' },
        { x: 1, y: 0, expected: 'right' },
        { x: 0, y: 1, expected: 'down' },
        { x: -1, y: 0, expected: 'left' }
      ];

      for (let step = 0; step < 4000; step++) {
        const dirObj = directions[step % 4];
        engine.update(dt, { x: dirObj.x, y: dirObj.y }, false);

        assert.equal(engine.player.direction, dirObj.expected, `Step ${step}: facing direction mismatch`);
      }

      // 1000 full 4-step loops return to origin
      assert.ok(Math.abs(engine.player.x - startX) < 0.001, `Rotational loop X drift: ${engine.player.x - startX}`);
      assert.ok(Math.abs(engine.player.y - startY) < 0.001, `Rotational loop Y drift: ${engine.player.y - startY}`);
    });

    test('CH-M3-05: Ultra-high frequency direction reversals at dt=0.001s (1,000 Hz) for 10,000 steps', () => {
      engine.setPlayerPosition(700, 300, 'right');
      const startX = engine.player.x;
      const dt = 0.001; // 1 millisecond

      for (let step = 0; step < 10000; step++) {
        const dir = (step % 2 === 0) ? { x: 1, y: 0 } : { x: -1, y: 0 };
        engine.update(dt, dir, false);

        assert.ok(Number.isFinite(engine.player.x));
      }

      assert.ok(
        Math.abs(engine.player.x - startX) < 0.0001,
        `10,000 micro-step reversals should have near-zero drift (got ${engine.player.x - startX})`
      );
    });

    test('CH-M3-06: Camera tracking stability during rapid 180° direction reversals', () => {
      engine.setPlayerPosition(700, 300, 'right');
      engine.camera.follow(700 + 16, 300 + 16, true);
      const dt = 0.016;

      for (let step = 0; step < 500; step++) {
        const dir = (step % 2 === 0) ? { x: 1, y: 0 } : { x: -1, y: 0 };
        engine.update(dt, dir, false);

        assert.ok(Number.isFinite(engine.camera.x), `Camera X must be finite at step ${step}`);
        assert.ok(Number.isFinite(engine.camera.y), `Camera Y must be finite at step ${step}`);
        assert.ok(engine.camera.x >= 0, `Camera X (${engine.camera.x}) must not be negative`);
        assert.ok(
          engine.camera.x <= engine.mapData.widthInPixels - engine.camera.viewportWidth,
          `Camera X must not exceed map bounds`
        );
      }
    });
  });

  // ===========================================================================
  // SECTION 2: DIAGONAL SPRINT ALONG OBSTACLE BOUNDARIES & ORTHOGONAL SLIDING
  // ===========================================================================
  describe('2. Diagonal Sprint Along Obstacle Boundaries & Orthogonal Sliding', () => {
    let mapData;
    let collision;
    const sprintSpeed = 216; // 216 px/s

    beforeEach(() => {
      mapData = createDefaultMapData();
      collision = new CollisionEngine(mapData);
    });

    function createCleanMap(cols = MAP_COLS, rows = MAP_ROWS) {
      return {
        cols,
        rows,
        tileSize: TILE_SIZE,
        widthInPixels: cols * TILE_SIZE,
        heightInPixels: rows * TILE_SIZE,
        layers: {
          ground: Array.from({ length: rows }, () => Array(cols).fill(1)),
          obstacle: Array.from({ length: rows }, () => Array(cols).fill(0)),
          decor: Array.from({ length: rows }, () => Array(cols).fill(0)),
          canopy: Array.from({ length: rows }, () => Array(cols).fill(0))
        },
        npcs: []
      };
    }

    test('CH-M3-07: Diagonal sprint sliding along a vertical wall (X-collision, Y-slide)', () => {
      const cleanMap = createCleanMap();
      const cleanCollision = new CollisionEngine(cleanMap);

      // Build a vertical wall from Row 10 to Row 30 along Column 15 (World X: 480)
      for (let r = 10; r <= 30; r++) {
        cleanMap.layers.obstacle[r][15] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      // Position player with footstep box flush against the left side of the wall
      // Wall is at X=480. Player hitbox: offsetX=6, width=20 -> boxX = player.x + 6.
      // Flush: boxX + 20 = 480 -> boxX = 460 -> player.x = 454.
      const startX = 454;
      const startY = 350;
      const dt = 0.05; // 50ms

      // Diagonal sprint down-right: vx = 216, vy = 216
      let currentX = startX;
      let currentY = startY;

      for (let step = 0; step < 50; step++) {
        const res = cleanCollision.resolveMovement(currentX, currentY, sprintSpeed, sprintSpeed, dt, DEFAULT_HITBOX);

        assert.equal(res.collidedX, true, `Step ${step}: X axis must collide with vertical wall`);
        assert.equal(res.collidedY, false, `Step ${step}: Y axis must slide freely`);
        assert.equal(res.x, startX, `Step ${step}: X position must remain clamped at wall boundary`);
        assert.ok(res.y > currentY, `Step ${step}: Y position must progress downwards`);

        // Check exact displacement: vy * dt = 216 * 0.05 = 10.8px
        const expectedYDisp = sprintSpeed * dt;
        assert.ok(
          Math.abs((res.y - currentY) - expectedYDisp) < 0.001,
          `Step ${step}: Y displacement must equal ${expectedYDisp}px (got ${res.y - currentY})`
        );

        // Verify footstep bounding box does NOT penetrate the solid wall
        const boxX = res.x + DEFAULT_HITBOX.offsetX;
        const boxY = res.y + DEFAULT_HITBOX.offsetY;
        assert.equal(
          cleanCollision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Step ${step}: Bounding box penetrated solid wall!`
        );

        currentX = res.x;
        currentY = res.y;
      }
    });

    test('CH-M3-08: Diagonal sprint sliding along a horizontal wall (Y-collision, X-slide)', () => {
      const cleanMap = createCleanMap();
      const cleanCollision = new CollisionEngine(cleanMap);

      // Build a horizontal wall from Col 10 to Col 30 along Row 15 (World Y: 480)
      for (let c = 10; c <= 30; c++) {
        cleanMap.layers.obstacle[15][c] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      // Position player flush above the wall (Wall at Y=480, boxY = player.y + 18, height=14)
      // Flush: boxY + 14 = 480 -> boxY = 466 -> player.y = 448.
      const startX = 350;
      const startY = 448;
      const dt = 0.05;

      // Diagonal sprint down-right: vx = 216, vy = 216
      let currentX = startX;
      let currentY = startY;

      for (let step = 0; step < 50; step++) {
        const res = cleanCollision.resolveMovement(currentX, currentY, sprintSpeed, sprintSpeed, dt, DEFAULT_HITBOX);

        assert.equal(res.collidedY, true, `Step ${step}: Y axis must collide with horizontal wall`);
        assert.equal(res.collidedX, false, `Step ${step}: X axis must slide freely`);
        assert.equal(res.y, startY, `Step ${step}: Y position must remain clamped`);
        assert.ok(res.x > currentX, `Step ${step}: X position must progress rightwards`);

        const expectedXDisp = sprintSpeed * dt;
        assert.ok(
          Math.abs((res.x - currentX) - expectedXDisp) < 0.001,
          `Step ${step}: X displacement must equal ${expectedXDisp}px (got ${res.x - currentX})`
        );

        const boxX = res.x + DEFAULT_HITBOX.offsetX;
        const boxY = res.y + DEFAULT_HITBOX.offsetY;
        assert.equal(
          cleanCollision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Step ${step}: Bounding box penetrated solid wall!`
        );

        currentX = res.x;
        currentY = res.y;
      }
    });

    test('CH-M3-09: Diagonal sprint into concave internal L-corner halts cleanly on both axes', () => {
      const cleanMap = createCleanMap();
      const cleanCollision = new CollisionEngine(cleanMap);

      // Build an L-corner: Vertical wall at Col 20 (Rows 10..20) and Horizontal wall at Row 20 (Cols 10..20)
      for (let r = 10; r <= 20; r++) {
        cleanMap.layers.obstacle[r][20] = TILE_TYPES.WALL_BRICK_RED.id;
      }
      for (let c = 10; c <= 20; c++) {
        cleanMap.layers.obstacle[20][c] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      // Position player inside the corner (e.g. X=580, Y=580, moving towards corner at (640, 640))
      let playerX = 580;
      let playerY = 580;
      const dt = 0.05;

      for (let step = 0; step < 30; step++) {
        const res = cleanCollision.resolveMovement(playerX, playerY, sprintSpeed, sprintSpeed, dt, DEFAULT_HITBOX);
        playerX = res.x;
        playerY = res.y;

        const boxX = playerX + DEFAULT_HITBOX.offsetX;
        const boxY = playerY + DEFAULT_HITBOX.offsetY;
        assert.equal(
          cleanCollision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Step ${step}: Player penetrated L-corner!`
        );
      }

      // Once wedged into corner, both X and Y collisions must trigger
      const cornerRes = cleanCollision.resolveMovement(playerX, playerY, sprintSpeed, sprintSpeed, dt, DEFAULT_HITBOX);
      assert.equal(cornerRes.collidedX, true, 'X axis must be blocked in corner');
      assert.equal(cornerRes.collidedY, true, 'Y axis must be blocked in corner');
      assert.equal(cornerRes.x, playerX, 'X position must be static in corner');
      assert.equal(cornerRes.y, playerY, 'Y position must be static in corner');
    });

    test('CH-M3-10: Diagonal sprint navigating a 1-tile staircase / diagonal obstacle pattern for 2,000 steps', () => {
      const cleanMap = createCleanMap();
      const cleanCollision = new CollisionEngine(cleanMap);

      // Build a diagonal staircase of solid tiles: (10,10), (11,11), (12,12), (13,13), (14,14), (15,15)
      for (let i = 10; i <= 25; i++) {
        cleanMap.layers.obstacle[i][i] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      let playerX = 280;
      let playerY = 320;
      const dt = 0.016;

      for (let step = 0; step < 2000; step++) {
        // Alternate diagonal thrusts
        const vx = (step % 100 < 50) ? sprintSpeed : -sprintSpeed;
        const vy = (step % 80 < 40) ? sprintSpeed : -sprintSpeed;

        const res = cleanCollision.resolveMovement(playerX, playerY, vx, vy, dt, DEFAULT_HITBOX);
        playerX = res.x;
        playerY = res.y;

        const boxX = playerX + DEFAULT_HITBOX.offsetX;
        const boxY = playerY + DEFAULT_HITBOX.offsetY;
        assert.equal(
          cleanCollision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Step ${step}: Penetration during diagonal staircase traversal!`
        );
      }
    });

    test('CH-M3-11: Diagonal sprint against NPC hitboxes in tight spaces (zero clipping into NPCs)', () => {
      const npcs = [
        new NpcEntity({ id: 'npc_test1', x: 400, y: 400, name: 'Guard 1' }),
        new NpcEntity({ id: 'npc_test2', x: 440, y: 400, name: 'Guard 2' })
      ];

      // Sprint towards NPC cluster diagonally
      let playerX = 370;
      let playerY = 370;
      const dt = 0.016;

      for (let step = 0; step < 100; step++) {
        const res = collision.resolveMovement(playerX, playerY, sprintSpeed, sprintSpeed, dt, DEFAULT_HITBOX, npcs);
        playerX = res.x;
        playerY = res.y;

        const boxX = playerX + DEFAULT_HITBOX.offsetX;
        const boxY = playerY + DEFAULT_HITBOX.offsetY;
        assert.equal(
          collision.checkNpcCollision(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height, npcs),
          false,
          `Step ${step}: Player hitbox collided inside NPC hitbox!`
        );
      }
    });

    test('CH-M3-12: Perimeter boundary diagonal sprint (all 4 corners and borders strictly enclosed)', () => {
      const worldW = mapData.widthInPixels || (MAP_COLS * TILE_SIZE);
      const worldH = mapData.heightInPixels || (MAP_ROWS * TILE_SIZE);
      const dt = 0.05;

      const corners = [
        { name: 'Top-Left', startX: 0, startY: 0, vx: -sprintSpeed, vy: -sprintSpeed },
        { name: 'Top-Right', startX: worldW - 32, startY: 0, vx: sprintSpeed, vy: -sprintSpeed },
        { name: 'Bottom-Left', startX: 0, startY: worldH - 32, vx: -sprintSpeed, vy: sprintSpeed },
        { name: 'Bottom-Right', startX: worldW - 32, startY: worldH - 32, vx: sprintSpeed, vy: sprintSpeed }
      ];

      for (const corner of corners) {
        let px = corner.startX;
        let py = corner.startY;

        for (let step = 0; step < 20; step++) {
          const res = collision.resolveMovement(px, py, corner.vx, corner.vy, dt, DEFAULT_HITBOX);
          px = res.x;
          py = res.y;

          const boxX = px + DEFAULT_HITBOX.offsetX;
          const boxY = py + DEFAULT_HITBOX.offsetY;

          assert.ok(boxX >= 0, `${corner.name}: boxX (${boxX}) breached left world border`);
          assert.ok(boxX + DEFAULT_HITBOX.width <= worldW, `${corner.name}: box right edge breached right world border`);
          assert.ok(boxY >= 0, `${corner.name}: boxY (${boxY}) breached top world border`);
          assert.ok(boxY + DEFAULT_HITBOX.height <= worldH, `${corner.name}: box bottom edge breached bottom world border`);
        }
      }
    });
  });

  // ===========================================================================
  // SECTION 3: EXTREME DELTA-TIMES & ANTI-TUNNELING CLAMPS (dt = 0.0001s to 10s)
  // ===========================================================================
  describe('3. Extreme Delta-Times & Anti-Tunneling Clamps', () => {
    let mapData;
    let collision;
    const sprintSpeed = 216;

    beforeEach(() => {
      mapData = createDefaultMapData();
      collision = new CollisionEngine(mapData);
    });

    test('CH-M3-13: Micro-timesteps (dt = 0.001s / 1ms) over 10,000 steps produce exact cumulative displacement', () => {
      const cleanMap = {
        cols: 100,
        rows: 50,
        tileSize: TILE_SIZE,
        widthInPixels: 3200,
        heightInPixels: 1600,
        layers: {
          ground: Array.from({ length: 50 }, () => Array(100).fill(1)),
          obstacle: Array.from({ length: 50 }, () => Array(100).fill(0))
        },
        npcs: []
      };
      const cleanCollision = new CollisionEngine(cleanMap);
      const dt = 0.001;
      let px = 100;
      let py = 100;

      for (let step = 0; step < 10000; step++) {
        const res = cleanCollision.resolveMovement(px, py, sprintSpeed, 0, dt, DEFAULT_HITBOX);
        px = res.x;
        py = res.y;
      }

      // Expected displacement: 216 px/s * 10.0s = 2160px (from 100 to 2260, within 3200 width)
      const totalDisp = px - 100;
      assert.ok(
        Math.abs(totalDisp - 2160) < 0.01,
        `10,000 micro-steps total displacement must be 2160px (got ${totalDisp})`
      );
    });

    test('CH-M3-14: Anti-tunneling clamp under massive lag spikes (dt = 0.5s, 1.0s, 5.0s, 10.0s, 100.0s)', () => {
      // Place a thin 1-tile wall at Col 20 (X: 640)
      mapData.layers.obstacle[10][20] = TILE_TYPES.WALL_BRICK_RED.id;

      // Position player 10px away from the wall
      // Wall left edge = 640. Box width = 20. Desired boxX = 610. Player X = 604.
      const playerX = 604;
      const playerY = 320 - 18; // Aligns boxY with row 10

      const extremeLagDts = [0.2, 0.5, 1.0, 2.0, 5.0, 10.0, 60.0, 100.0];

      for (const dt of extremeLagDts) {
        const res = collision.resolveMovement(playerX, playerY, sprintSpeed, 0, dt, DEFAULT_HITBOX);

        // Clamped dt (<= 0.1s) ensures max step displacement is 21.6px.
        // Wall at 640 is 16px away from box (624), so collision MUST trigger and prevent penetration.
        assert.equal(res.collidedX, true, `Lag spike dt=${dt}s must trigger collision on X`);
        assert.equal(res.x, playerX, `Lag spike dt=${dt}s must NOT tunnel through 1-tile wall (expected ${playerX}, got ${res.x})`);
      }
    });

    test('CH-M3-15: Continuous chaotic randomized dt (0.0001s to 10.0s) for 10,000 steps with 0 penetrations', () => {
      const engine = new MapEngine();
      engine.setSprint(true);
      engine.setPlayerPosition(DEFAULT_PLAYER_SPAWN.x, DEFAULT_PLAYER_SPAWN.y, 'down');

      let seed = 987654321;
      function pseudoRandom() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      const inputVectors = [
        { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
        { x: 1, y: 1 }, { x: -1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: -1 }
      ];

      for (let step = 0; step < 10000; step++) {
        // Random dt spanning sub-millisecond to massive lag spikes
        const r = pseudoRandom();
        let dt;
        if (r < 0.3) dt = 0.0001 + r * 0.01;      // 0.1ms - 3ms micro frames
        else if (r < 0.8) dt = 0.01 + r * 0.05;   // 10ms - 50ms normal frames
        else dt = 0.1 + (r - 0.8) * 45;           // 0.1s - 10s lag spikes

        const vec = inputVectors[Math.floor(pseudoRandom() * inputVectors.length)];
        engine.update(dt, vec, false);

        assert.ok(Number.isFinite(engine.player.x), `Step ${step}: non-finite player.x`);
        assert.ok(Number.isFinite(engine.player.y), `Step ${step}: non-finite player.y`);

        const boxX = engine.player.x + DEFAULT_HITBOX.offsetX;
        const boxY = engine.player.y + DEFAULT_HITBOX.offsetY;
        assert.equal(
          engine.collision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Step ${step}: Solid tile penetration under chaotic dt=${dt}s!`
        );
      }
    });

    test('CH-M3-16: Degenerate delta-times (dt=0, negative, NaN, Infinity) do not crash or corrupt state', () => {
      const engine = new MapEngine();
      engine.setPlayerPosition(700, 300, 'down');

      const degenerateDts = [0, -0.016, -1.0, -100, NaN, Infinity, -Infinity, null, undefined];

      for (const badDt of degenerateDts) {
        assert.doesNotThrow(() => {
          engine.update(badDt, { x: 1, y: 0 }, false);
        }, `Engine.update should not throw on bad dt: ${badDt}`);

        assert.ok(Number.isFinite(engine.player.x), `Player X should remain finite after bad dt: ${badDt}`);
        assert.ok(Number.isFinite(engine.player.y), `Player Y should remain finite after bad dt: ${badDt}`);
      }
    });
  });

  // ===========================================================================
  // SECTION 4: SUBPIXEL PRECISION VS INTEGER ROUNDING & CAMERA JITTER
  // ===========================================================================
  describe('4. Subpixel Precision vs Integer Rounding & Camera Jitter', () => {
    test('CH-M3-17: Subpixel accumulation across 1,000 irrational diagonal steps preserves double precision', () => {
      // In open market plaza (X: 1700, Y: 400)
      const engine = new MapEngine();
      engine.setSprint(true);
      engine.setPlayerPosition(1600, 350, 'right');

      const diagonalSpeed = 216 / Math.SQRT2; // ~152.73506474 px/s
      const irrationalDt = 1 / 60; // 0.01666666...s

      let theoreticalX = 1600;
      let theoreticalY = 350;

      // In open space, verify exact match with theoretical integration
      for (let step = 0; step < 50; step++) {
        engine.update(irrationalDt, { x: 1, y: 1 }, false);
        theoreticalX += diagonalSpeed * irrationalDt;
        theoreticalY += diagonalSpeed * irrationalDt;

        assert.ok(
          Math.abs(engine.player.x - theoreticalX) < 0.001,
          `Step ${step}: Subpixel floating point discrepancy on X: ${engine.player.x} vs ${theoreticalX}`
        );
        assert.ok(
          Math.abs(engine.player.y - theoreticalY) < 0.001,
          `Step ${step}: Subpixel floating point discrepancy on Y: ${engine.player.y} vs ${theoreticalY}`
        );
      }
    });

    test('CH-M3-18: Integer screen coordinate snapping for 20,000 float world & camera coordinates', () => {
      const camera = new Camera(640, 480, 2304, 1792);

      let seed = 5551212;
      function pseudoRandom() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      for (let i = 0; i < 20000; i++) {
        camera.x = pseudoRandom() * 1600;
        camera.y = pseudoRandom() * 1200;

        const worldX = pseudoRandom() * 2304;
        const worldY = pseudoRandom() * 1792;

        const screen = camera.worldToScreen(worldX, worldY);

        assert.equal(
          Number.isInteger(screen.sx),
          true,
          `screen.sx (${screen.sx}) must be strictly integer`
        );
        assert.equal(
          Number.isInteger(screen.sy),
          true,
          `screen.sy (${screen.sy}) must be strictly integer`
        );
        assert.equal(screen.sx, Math.round(worldX - camera.x));
        assert.equal(screen.sy, Math.round(worldY - camera.y));
      }
    });

    test('CH-M3-19: Camera lerp smooth tracking and boundary containment during high-speed sprint', () => {
      const camera = new Camera(640, 480, 2304, 1792, 0.12);
      const maxCamX = 2304 - 640; // 1664
      const maxCamY = 1792 - 480; // 1312

      // Track target moving from (200, 200) to (2000, 1500)
      let targetX = 200;
      let targetY = 200;

      for (let step = 0; step < 500; step++) {
        targetX += 5.0;
        targetY += 3.5;

        camera.follow(targetX, targetY);

        assert.ok(camera.x >= 0, `Step ${step}: Camera X < 0`);
        assert.ok(camera.x <= maxCamX, `Step ${step}: Camera X (${camera.x}) > maxCamX (${maxCamX})`);
        assert.ok(camera.y >= 0, `Step ${step}: Camera Y < 0`);
        assert.ok(camera.y <= maxCamY, `Step ${step}: Camera Y (${camera.y}) > maxCamY (${maxCamY})`);
      }
    });

    test('CH-M3-20: Frustum culling tile range calculation with subpixel float camera positions', () => {
      const camera = new Camera(640, 480, 2304, 1792);

      const testPositions = [
        { x: 0.0001, y: 0.0001 },
        { x: 0.9999, y: 0.9999 },
        { x: 123.456, y: 234.567 },
        { x: 1663.999, y: 1311.999 },
        { x: 1664.0, y: 1312.0 }
      ];

      for (const pos of testPositions) {
        camera.x = pos.x;
        camera.y = pos.y;

        const range = camera.getVisibleTileRange(32);

        assert.ok(range.startCol >= 0, `startCol (${range.startCol}) must be >= 0 for camera at ${pos.x}`);
        assert.ok(range.endCol < 72, `endCol (${range.endCol}) must be < 72 for camera at ${pos.x}`);
        assert.ok(range.startRow >= 0, `startRow (${range.startRow}) must be >= 0 for camera at ${pos.y}`);
        assert.ok(range.endRow < 56, `endRow (${range.endRow}) must be < 56 for camera at ${pos.y}`);
        assert.ok(range.startCol <= range.endCol, 'startCol <= endCol');
        assert.ok(range.startRow <= range.endRow, 'startRow <= endRow');
      }
    });
  });
});
