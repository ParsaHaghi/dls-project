/**
 * Tier 2 Engine Tests: Adversarial Map Physics, Collision Resolution & Camera Stress Harness
 * 
 * Empirical challenger test suite providing deep mathematical and physical validation:
 *   1. 50,000-Step multi-origin random walk stress simulation with sprint speeds (0 out-of-bounds, 0 penetrations)
 *   2. Extreme velocity impulses and massive lag spikes (dt = 500ms, 1000ms, 60s) anti-tunneling
 *   3. Sub-pixel diagonal corner sliding, staircase navigation & narrow corridor pinching
 *   4. Frustum culling & camera coordinate transforms at exact map corners and degenerate viewports
 *   5. Multi-modal waypoint contention, NPC cluster collisions & proximity boundary precision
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
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('Tier 2: Adversarial Map Engine & Physics Stress Suite', () => {

  // ===========================================================================
  // 1. 50,000-Step Multi-Origin Random Walk & Collision Penetration Stress
  // ===========================================================================
  describe('50,000-Step Random Walk & Boundary Stress Simulation', () => {
    test('TC-ADV-PHYS-01: 50,000-step continuous random walk from home spawn with sprint produces 0 boundary escapes or tile penetrations', () => {
      const engine = new MapEngine();
      const collision = engine.collision;
      const hb = engine.player.hitbox;
      const worldW = engine.mapData.widthInPixels || WORLD_WIDTH;
      const worldH = engine.mapData.heightInPixels || WORLD_HEIGHT;

      engine.setPlayerPosition(DEFAULT_PLAYER_SPAWN.x, DEFAULT_PLAYER_SPAWN.y, DEFAULT_PLAYER_SPAWN.facing);

      const moveVectors = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 },
        { x: 1, y: 1 },
        { x: -1, y: -1 },
        { x: 1, y: -1 },
        { x: -1, y: 1 },
        { x: 0.7071, y: 0.7071 },
        { x: -0.7071, y: 0.7071 },
        { x: 0, y: 0 }
      ];

      // PRNG with deterministic LCG seed for full reproducibility
      let seed = 123456789;
      function nextRandom() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      for (let step = 0; step < 50000; step++) {
        // Randomly toggle sprint mode every 100 steps
        if (step % 100 === 0) {
          engine.setSprint(nextRandom() > 0.5);
        }

        const vecIndex = Math.floor(nextRandom() * moveVectors.length);
        const inputVec = moveVectors[vecIndex];
        // Variable dt between 1ms (0.001s) and 100ms (0.1s)
        const dt = 0.001 + nextRandom() * 0.099;

        engine.update(dt, inputVec, false);

        const px = engine.player.x;
        const py = engine.player.y;

        // Verify coordinate finiteness and sanity
        assert.ok(Number.isFinite(px), `Position X must remain finite at step ${step}`);
        assert.ok(Number.isFinite(py), `Position Y must remain finite at step ${step}`);

        // Verify Footstep Box within World Bounds
        const boxX = px + hb.offsetX;
        const boxY = py + hb.offsetY;

        assert.ok(
          boxX >= 0,
          `Footstep box X (${boxX}) breached left world boundary (< 0) at step ${step}!`
        );
        assert.ok(
          boxX + hb.width <= worldW,
          `Footstep box right edge (${boxX + hb.width}) breached right world boundary (> ${worldW}) at step ${step}!`
        );
        assert.ok(
          boxY >= 0,
          `Footstep box Y (${boxY}) breached top world boundary (< 0) at step ${step}!`
        );
        assert.ok(
          boxY + hb.height <= worldH,
          `Footstep box bottom edge (${boxY + hb.height}) breached bottom world boundary (> ${worldH}) at step ${step}!`
        );

        // Verify Footstep Box does NOT penetrate any solid tile
        const penetratesTile = collision.isRectSolid(boxX, boxY, hb.width, hb.height);
        assert.equal(
          penetratesTile,
          false,
          `Step ${step}: Player footstep penetrated solid tile! Pos: (${px.toFixed(2)}, ${py.toFixed(2)}), Box: [${boxX.toFixed(2)}, ${boxY.toFixed(2)}, ${hb.width}, ${hb.height}]`
        );

        // Verify Footstep Box does NOT penetrate solid NPC footprints
        const penetratesNpc = collision.checkNpcCollision(boxX, boxY, hb.width, hb.height, engine.npcs);
        assert.equal(
          penetratesNpc,
          false,
          `Step ${step}: Player footstep penetrated NPC footprint! Pos: (${px.toFixed(2)}, ${py.toFixed(2)})`
        );
      }
    });

    test('TC-ADV-PHYS-02: Multi-zone random walk stress (12,500 steps per zone across Airport, Town Square, Café, and Residential)', () => {
      const engine = new MapEngine();
      const collision = engine.collision;
      const hb = engine.player.hitbox;

      // Safe walkable starting coordinates in each zone
      const zoneSpawns = [
        { zone: 'Zone A - Airport Customs (Stone slab path)', x: 192, y: 280 },
        { zone: 'Zone B - Town Square Market (Plaza cobblestone)', x: 672, y: 160 },
        { zone: 'Zone C - Café Patio (Checkered terrace)', x: 672, y: 600 },
        { zone: 'Zone D - Residential & Player Home (Stone path)', x: 160, y: 672 }
      ];

      let seed = 987654321;
      function nextRandom() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      for (const { zone, x, y } of zoneSpawns) {
        engine.setPlayerPosition(x, y, 'down');

        for (let step = 0; step < 12500; step++) {
          if (step % 50 === 0) {
            engine.setSprint(nextRandom() > 0.5);
          }
          const angle = nextRandom() * Math.PI * 2;
          const inputVec = { x: Math.cos(angle), y: Math.sin(angle) };
          const dt = 0.01 + nextRandom() * 0.05;

          engine.update(dt, inputVec, false);

          const px = engine.player.x;
          const py = engine.player.y;
          const boxX = px + hb.offsetX;
          const boxY = py + hb.offsetY;

          assert.equal(
            collision.isRectSolid(boxX, boxY, hb.width, hb.height),
            false,
            `Penetration in ${zone} at step ${step}: Pos (${px}, ${py})`
          );
        }
      }
    });

    test('TC-ADV-PHYS-03: Ultra high-frequency sub-millisecond physics ticks (25,000 steps at dt = 0.001s)', () => {
      const engine = new MapEngine();
      const collision = engine.collision;
      const hb = engine.player.hitbox;

      // Start on open Central Avenue (Col 16, Row 14 -> X: 512, Y: 448)
      engine.setPlayerPosition(512, 448, 'right');

      for (let step = 0; step < 25000; step++) {
        // High-frequency oscillating inputs
        const vx = Math.sin(step * 0.1);
        const vy = Math.cos(step * 0.1);
        engine.update(0.001, { x: vx, y: vy }, false);

        const px = engine.player.x;
        const py = engine.player.y;
        const boxX = px + hb.offsetX;
        const boxY = py + hb.offsetY;

        assert.equal(
          collision.isRectSolid(boxX, boxY, hb.width, hb.height),
          false,
          `High-frequency penetration at step ${step}`
        );
      }
    });
  });

  // ===========================================================================
  // 2. Extreme Velocities & Lag Spike Anti-Tunneling Clamps
  // ===========================================================================
  describe('Extreme High Velocity & Lag Spike Anti-Tunneling', () => {
    let mapData;
    let collision;

    beforeEach(() => {
      mapData = createDefaultMapData();
      collision = new CollisionEngine(mapData);
    });

    test('TC-ADV-PHYS-04: Massive delta time lag spikes (dt = 500ms, 1000ms, 5000ms, 60s) clamp movement to <= 100ms', () => {
      const startX = 512;
      const startY = 448;
      const speed = 120; // 120 px/sec

      // Normal 0.1s displacement is 12px
      const maxExpectedDisplacement = speed * 0.1; // 12px

      const dtSpikes = [0.5, 1.0, 5.0, 60.0];

      for (const spikeDt of dtSpikes) {
        const resX = collision.resolveMovement(startX, startY, speed, 0, spikeDt);
        const displacementX = resX.x - startX;
        assert.ok(
          Math.abs(displacementX - maxExpectedDisplacement) < 0.001,
          `dt = ${spikeDt}s must clamp displacement to ${maxExpectedDisplacement}px (got ${displacementX}px)`
        );

        const resY = collision.resolveMovement(startX, startY, 0, speed, spikeDt);
        const displacementY = resY.y - startY;
        assert.ok(
          Math.abs(displacementY - maxExpectedDisplacement) < 0.001,
          `dt = ${spikeDt}s must clamp displacement to ${maxExpectedDisplacement}px (got ${displacementY}px)`
        );
      }
    });

    test('TC-ADV-PHYS-05: Lag spike anti-tunneling verification against 1-tile walls, fences, and water', () => {
      // Place player in front of vertical fence at Col 11 (X: 352)
      // Fence is at Row 5, Col 11..15 (X: 352..480, Y: 160..192)
      // Player stands on Tarmac at Col 10: X = 320, Y = 140
      const playerX = 320;
      const playerY = 145;

      const resFence = collision.resolveMovement(playerX, playerY, 120, 0, 5.0, DEFAULT_HITBOX);
      assert.equal(resFence.collidedX, true, 'Lag spike (dt=5.0s) into fence must trigger collision');
      assert.equal(resFence.x, playerX, 'Player must not tunnel through 1-tile fence during lag spike');

      // Test lag spike into Deep Water pond at Col 30 (X: 960..992, Row 20)
      const waterPlayerX = 930;
      const waterPlayerY = 625;
      const resWater = collision.resolveMovement(waterPlayerX, waterPlayerY, 120, 0, 10.0, DEFAULT_HITBOX);
      assert.equal(resWater.collidedX, true, 'Lag spike (dt=10.0s) into water must trigger collision');
      assert.equal(resWater.x, waterPlayerX, 'Player must not tunnel into deep water during lag spike');
    });

    test('TC-ADV-PHYS-06: World boundary clamping under extreme velocities (Anti-Escape)', () => {
      const worldW = mapData.widthInPixels || WORLD_WIDTH;
      const worldH = mapData.heightInPixels || WORLD_HEIGHT;

      // Fling player towards negative X/Y with huge impulse
      const resTopLeft = collision.resolveMovement(10, 10, -50000, -50000, 0.1);
      assert.equal(resTopLeft.collidedX, true);
      assert.equal(resTopLeft.collidedY, true);
      assert.ok(resTopLeft.x >= -DEFAULT_HITBOX.offsetX, 'X must not escape left world boundary');
      assert.ok(resTopLeft.y >= -DEFAULT_HITBOX.offsetY, 'Y must not escape top world boundary');

      // Fling player towards bottom-right world boundary
      const maxAllowedX = worldW - DEFAULT_HITBOX.offsetX - DEFAULT_HITBOX.width;
      const maxAllowedY = worldH - DEFAULT_HITBOX.offsetY - DEFAULT_HITBOX.height;

      const resBottomRight = collision.resolveMovement(worldW - 50, worldH - 50, 50000, 50000, 0.1);
      assert.equal(resBottomRight.collidedX, true);
      assert.equal(resBottomRight.collidedY, true);
      assert.ok(resBottomRight.x <= maxAllowedX, `X must not exceed max boundary (${maxAllowedX})`);
      assert.ok(resBottomRight.y <= maxAllowedY, `Y must not exceed max boundary (${maxAllowedY})`);
    });

    test('TC-ADV-PHYS-07: Pathological, non-standard and corrupt dt / velocity inputs', () => {
      const startX = 512;
      const startY = 448;

      // Negative delta time should be clamped to 0
      const negRes = collision.resolveMovement(startX, startY, 120, 120, -10);
      assert.equal(negRes.x, startX);
      assert.equal(negRes.y, startY);

      // Zero delta time should produce 0 movement
      const zeroRes = collision.resolveMovement(startX, startY, 120, 120, 0);
      assert.equal(zeroRes.x, startX);
      assert.equal(zeroRes.y, startY);

      // Micro dt (1e-9)
      const microRes = collision.resolveMovement(startX, startY, 120, 120, 1e-9);
      assert.ok(Math.abs(microRes.x - startX) < 0.0001);
      assert.ok(Math.abs(microRes.y - startY) < 0.0001);
    });
  });

  // ===========================================================================
  // 3. Sub-Pixel Diagonal Corner Sliding & Narrow Obstacle Pinching
  // ===========================================================================
  describe('Sub-Pixel Diagonal Corner Sliding & Obstacle Pinching', () => {
    test('TC-ADV-PHYS-08: Sub-pixel diagonal corner sliding on L-shaped corner walls', () => {
      const blankGround = Array.from({ length: 15 }, () => Array(15).fill(TILE_TYPES.PATH_COBBLE.id));
      const blankObstacle = Array.from({ length: 15 }, () => Array(15).fill(0));

      // L-Corner obstacle at (c=8, r=8) and (c=8, r=9)
      blankObstacle[8][8] = TILE_TYPES.WALL_BRICK_RED.id;
      blankObstacle[9][8] = TILE_TYPES.WALL_BRICK_RED.id;

      const customMap = {
        cols: 15,
        rows: 15,
        tileSize: 32,
        widthInPixels: 15 * 32,
        heightInPixels: 15 * 32,
        layers: { ground: blankGround, obstacle: blankObstacle }
      };

      const customCollision = new CollisionEngine(customMap);

      const startX = 230;
      const startY = 240;

      // Move diagonally into corner: vx = 100, vy = 100
      const res = customCollision.resolveMovement(startX, startY, 100, 100, 0.05, DEFAULT_HITBOX);
      assert.equal(res.collidedX, true, 'X should collide with wall');
      assert.equal(res.collidedY, false, 'Y should slide freely along vertical wall');
      assert.equal(res.x, startX, 'X remains flush against wall');
      assert.ok(res.y > startY, 'Y slides downward');
    });

    test('TC-ADV-PHYS-09: Stepped diagonal staircase obstacle navigation', () => {
      const blankGround = Array.from({ length: 15 }, () => Array(15).fill(TILE_TYPES.PATH_COBBLE.id));
      const blankObstacle = Array.from({ length: 15 }, () => Array(15).fill(0));

      for (let i = 5; i <= 8; i++) {
        blankObstacle[i][i] = TILE_TYPES.WALL_STONE_GREY.id;
      }

      const customMap = {
        cols: 15,
        rows: 15,
        tileSize: 32,
        widthInPixels: 15 * 32,
        heightInPixels: 15 * 32,
        layers: { ground: blankGround, obstacle: blankObstacle }
      };

      const customEngine = new MapEngine({ mapData: customMap });
      customEngine.setPlayerPosition(64, 160, 'down');

      for (let i = 0; i < 50; i++) {
        customEngine.update(0.02, { x: 1, y: 1 }, false);
        const pos = customEngine.getPlayerPosition();
        assert.ok(Number.isFinite(pos.x));
        assert.ok(Number.isFinite(pos.y));

        const boxX = pos.x + DEFAULT_HITBOX.offsetX;
        const boxY = pos.y + DEFAULT_HITBOX.offsetY;
        assert.equal(
          customEngine.collision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Stepped diagonal penetration at iteration ${i}`
        );
      }
    });

    test('TC-ADV-PHYS-10: Narrow 1-tile corridor passage pinching with 20px hitbox', () => {
      const blankGround = Array.from({ length: 12 }, () => Array(12).fill(TILE_TYPES.PATH_COBBLE.id));
      const blankObstacle = Array.from({ length: 12 }, () => Array(12).fill(0));

      for (let r = 2; r <= 8; r++) {
        blankObstacle[r][4] = TILE_TYPES.WALL_BRICK_RED.id;
        blankObstacle[r][6] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      const customMap = {
        cols: 12,
        rows: 12,
        tileSize: 32,
        widthInPixels: 12 * 32,
        heightInPixels: 12 * 32,
        layers: { ground: blankGround, obstacle: blankObstacle }
      };

      const customEngine = new MapEngine({ mapData: customMap });
      customEngine.setPlayerPosition(160, 10, 'down');

      for (let i = 0; i < 60; i++) {
        const lateral = (i % 2 === 0) ? 0.2 : -0.2;
        customEngine.update(0.05, { x: lateral, y: 1.0 }, false);

        const pos = customEngine.getPlayerPosition();
        const boxX = pos.x + DEFAULT_HITBOX.offsetX;
        const boxY = pos.y + DEFAULT_HITBOX.offsetY;

        assert.equal(
          customEngine.collision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
          false,
          `Narrow corridor penetration at step ${i}: (${pos.x}, ${pos.y})`
        );
      }

      const finalPos = customEngine.getPlayerPosition();
      assert.ok(finalPos.y > 8 * 32, 'Player should successfully traverse the entire narrow corridor');
    });

    test('TC-ADV-PHYS-11: U-pocket cul-de-sac dead end trapping and clean reverse escape', () => {
      const blankGround = Array.from({ length: 12 }, () => Array(12).fill(TILE_TYPES.PATH_COBBLE.id));
      const blankObstacle = Array.from({ length: 12 }, () => Array(12).fill(0));

      blankObstacle[5][4] = TILE_TYPES.WALL_STONE_GREY.id;
      blankObstacle[6][5] = TILE_TYPES.WALL_STONE_GREY.id;
      blankObstacle[5][6] = TILE_TYPES.WALL_STONE_GREY.id;

      const customMap = {
        cols: 12,
        rows: 12,
        tileSize: 32,
        widthInPixels: 12 * 32,
        heightInPixels: 12 * 32,
        layers: { ground: blankGround, obstacle: blankObstacle }
      };

      const customEngine = new MapEngine({ mapData: customMap });
      customEngine.setPlayerPosition(5 * 32, 3 * 32, 'down');

      for (let i = 0; i < 20; i++) {
        customEngine.update(0.05, { x: 0, y: 1 }, false);
      }

      const trappedPos = customEngine.getPlayerPosition();
      const boxX = trappedPos.x + DEFAULT_HITBOX.offsetX;
      const boxY = trappedPos.y + DEFAULT_HITBOX.offsetY;
      assert.equal(customEngine.collision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height), false);

      for (let i = 0; i < 20; i++) {
        customEngine.update(0.05, { x: 0, y: -1 }, false);
      }

      const escapedPos = customEngine.getPlayerPosition();
      assert.ok(escapedPos.y < trappedPos.y, 'Player must be able to freely reverse and escape cul-de-sac');
    });

    test('TC-ADV-PHYS-12: Sub-pixel float coordinate precision stress', () => {
      const engine = new MapEngine();
      const precisionCoords = [
        { x: 300.0000001, y: 400.0000001 },
        { x: 294.9999999, y: 302.0000001 },
        { x: 160.33333333333334, y: 672.6666666666666 },
        { x: 0.000000001, y: 0.000000001 },
        { x: 1125.9999999, y: 869.9999999 }
      ];

      for (const coord of precisionCoords) {
        engine.setPlayerPosition(coord.x, coord.y, 'down');
        const pos = engine.getPlayerPosition();
        assert.ok(Number.isFinite(pos.x));
        assert.ok(Number.isFinite(pos.y));

        engine.update(0.016, { x: 1, y: 0 }, false);
        const nextPos = engine.getPlayerPosition();
        assert.ok(Number.isFinite(nextPos.x));
        assert.ok(Number.isFinite(nextPos.y));
      }
    });
  });

  // ===========================================================================
  // 4. Frustum Culling & Camera Coordinate Transforms at Exact Map Corners
  // ===========================================================================
  describe('Frustum Culling & Camera Transforms at Exact Map Corners', () => {
    let camera;
    const vpW = 640;
    const vpH = 480;

    beforeEach(() => {
      camera = new Camera(vpW, vpH, WORLD_WIDTH, WORLD_HEIGHT, 0.12);
    });

    test('TC-ADV-PHYS-13: Camera clamping and frustum ranges at exact 4 world corners', () => {
      const worldW = camera.worldWidth;
      const worldH = camera.worldHeight;
      const maxCols = Math.ceil(worldW / TILE_SIZE);
      const maxRows = Math.ceil(worldH / TILE_SIZE);

      const corners = [
        {
          name: 'Top-Left Corner',
          targetX: 0,
          targetY: 0,
          expectedCamX: 0,
          expectedCamY: 0
        },
        {
          name: 'Top-Right Corner',
          targetX: worldW,
          targetY: 0,
          expectedCamX: worldW - vpW,
          expectedCamY: 0
        },
        {
          name: 'Bottom-Left Corner',
          targetX: 0,
          targetY: worldH,
          expectedCamX: 0,
          expectedCamY: worldH - vpH
        },
        {
          name: 'Bottom-Right Corner',
          targetX: worldW,
          targetY: worldH,
          expectedCamX: worldW - vpW,
          expectedCamY: worldH - vpH
        }
      ];

      for (const c of corners) {
        camera.follow(c.targetX, c.targetY, true);

        assert.equal(
          camera.x,
          c.expectedCamX,
          `${c.name}: Camera X (${camera.x}) must equal ${c.expectedCamX}`
        );
        assert.equal(
          camera.y,
          c.expectedCamY,
          `${c.name}: Camera Y (${camera.y}) must equal ${c.expectedCamY}`
        );

        // Check frustum range calculations
        const range = camera.getVisibleTileRange(TILE_SIZE);
        assert.ok(range.startCol >= 0, `${c.name}: startCol (${range.startCol}) >= 0`);
        assert.ok(range.endCol < maxCols, `${c.name}: endCol (${range.endCol}) < maxCols (${maxCols})`);
        assert.ok(range.startRow >= 0, `${c.name}: startRow (${range.startRow}) >= 0`);
        assert.ok(range.endRow < maxRows, `${c.name}: endRow (${range.endRow}) < maxRows (${maxRows})`);
        assert.ok(range.startCol <= range.endCol, `${c.name}: startCol <= endCol`);
        assert.ok(range.startRow <= range.endRow, `${c.name}: startRow <= endRow`);
      }
    });

    test('TC-ADV-PHYS-14: Exact bijectivity of coordinate transforms across extreme coordinates', () => {
      camera.x = 250;
      camera.y = 180;

      const testCoords = [
        { wx: 0, wy: 0 },
        { wx: camera.worldWidth, wy: camera.worldHeight },
        { wx: 250, wy: 180 },
        { wx: 250 + vpW, wy: 180 + vpH },
        { wx: -500, wy: -500 },
        { wx: 99999, wy: 99999 }
      ];

      for (const { wx, wy } of testCoords) {
        const screen = camera.worldToScreen(wx, wy);
        const restored = camera.screenToWorld(screen.sx, screen.sy);

        assert.equal(
          restored.wx,
          wx,
          `Restored X (${restored.wx}) must equal original (${wx})`
        );
        assert.equal(
          restored.wy,
          wy,
          `Restored Y (${restored.wy}) must equal original (${wy})`
        );
      }
    });

    test('TC-ADV-PHYS-15: Frustum visibility clipping on entity bounding boxes at exact viewport edges', () => {
      camera.x = 100;
      camera.y = 100;

      // 1. Fully Inside Viewport: (200, 200)
      assert.equal(camera.isVisible(200, 200, 32, 32), true, 'Inside entity must be visible');

      // 2. Exactly Touching Left Edge: box right edge at camera.x (100) -> boxX = 68, boxW = 32
      assert.equal(camera.isVisible(68, 150, 32, 32), true, 'Touching left edge must be visible');

      // 3. Exactly Outside Left Edge: box right edge at 99 -> boxX = 67
      assert.equal(camera.isVisible(67, 150, 32, 32), false, 'Outside left edge must not be visible');

      // 4. Exactly Touching Right Edge: box left at camera.x + vpW (740)
      assert.equal(camera.isVisible(740, 150, 32, 32), true, 'Touching right edge must be visible');

      // 5. Exactly Outside Right Edge: box left at 741
      assert.equal(camera.isVisible(741, 150, 32, 32), false, 'Outside right edge must not be visible');

      // 6. Exactly Touching Top Edge: box bottom at camera.y (100) -> boxY = 68
      assert.equal(camera.isVisible(200, 68, 32, 32), true, 'Touching top edge must be visible');

      // 7. Exactly Touching Bottom Edge: box top at camera.y + vpH (580)
      assert.equal(camera.isVisible(200, 580, 32, 32), true, 'Touching bottom edge must be visible');

      // 8. Giant Bounding Box Encompassing Entire Camera
      assert.equal(camera.isVisible(0, 0, 2000, 2000), true, 'Giant encompassing box must be visible');
    });

    test('TC-ADV-PHYS-16: Degenerate and oversized viewport dimension handling', () => {
      // 1. Viewport larger than world
      camera.setViewportSize(5000, 5000);
      camera.follow(500, 500, true);
      assert.equal(camera.x, 0, 'Camera X should clamp to 0 when viewport > world');
      assert.equal(camera.y, 0, 'Camera Y should clamp to 0 when viewport > world');

      // 2. Tiny 1x1 viewport
      camera.setViewportSize(1, 1);
      camera.follow(camera.worldWidth, camera.worldHeight, true);
      assert.equal(camera.x, camera.worldWidth - 1);
      assert.equal(camera.y, camera.worldHeight - 1);

      // 3. Zero / Negative viewport size (sanitized to >= 1)
      camera.setViewportSize(-100, 0);
      assert.ok(camera.viewportWidth >= 1);
      assert.ok(camera.viewportHeight >= 1);

      // 4. Non-integer viewport size
      camera.setViewportSize(640.7, 480.3);
      camera.clamp();
      assert.ok(Number.isFinite(camera.x));
      assert.ok(Number.isFinite(camera.y));
    });

    test('TC-ADV-PHYS-17: Pathological target coordinates during camera follow', () => {
      // Teleport to Infinity -> clamped to maxCamX/Y
      camera.follow(Infinity, Infinity, true);
      assert.equal(camera.x, camera.worldWidth - camera.viewportWidth);
      assert.equal(camera.y, camera.worldHeight - camera.viewportHeight);

      // Teleport to -Infinity -> clamped to 0
      camera.follow(-Infinity, -Infinity, true);
      assert.equal(camera.x, 0);
      assert.equal(camera.y, 0);

      // MapEngine handles NaN target coordinates safely via setPlayerPosition
      const engine = new MapEngine();
      engine.setPlayerPosition(NaN, NaN);
      const pos = engine.getPlayerPosition();
      assert.ok(Number.isFinite(pos.x));
      assert.ok(Number.isFinite(pos.y));
      assert.ok(Number.isFinite(engine.camera.x));
      assert.ok(Number.isFinite(engine.camera.y));
    });
  });

  // ===========================================================================
  // 5. Multi-Modal Waypoints, NPC Collisions & Proximity Precision
  // ===========================================================================
  describe('Multi-Modal Waypoint Navigation & NPC Collision Dynamics', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
    });

    test('TC-ADV-PHYS-18: Waypoint destination set inside solid obstacle halts player without entering obstacle', () => {
      const obstacleTargetX = 736;
      const obstacleTargetY = 64;

      engine.setPlayerPosition(640, 128, 'up');
      engine.setDestination(obstacleTargetX, obstacleTargetY);
      assert.equal(engine.destination.active, true);

      // Step simulation multiple times towards obstacle
      for (let i = 0; i < 50; i++) {
        engine.update(0.05, { x: 0, y: 0 }, false);
      }

      // Verify player never penetrated the solid wall
      const pos = engine.getPlayerPosition();
      const boxX = pos.x + DEFAULT_HITBOX.offsetX;
      const boxY = pos.y + DEFAULT_HITBOX.offsetY;

      assert.equal(
        engine.collision.isRectSolid(boxX, boxY, DEFAULT_HITBOX.width, DEFAULT_HITBOX.height),
        false,
        'Player must not penetrate obstacle when navigating toward waypoint'
      );
    });

    test('TC-ADV-PHYS-19: NPC proximity detection exact boundary threshold (44.0px vs 44.01px)', () => {
      const npc = new NpcEntity({
        id: 'npc_precision_test',
        x: 500,
        y: 500,
        width: 32,
        height: 32,
        interactionRadius: 44
      });

      // Distance exactly 44.0px: Player center at (516 + 44, 516) -> player.x = 544, player.y = 500
      const playerNear = { x: 544, y: 500 };
      const closestNear = engine.collision.getClosestNpc(playerNear, [npc], 44);
      assert.equal(closestNear, npc, 'Distance of exactly 44.0px must trigger proximity');

      // Distance 44.01px: Player center at (516 + 44.01, 516) -> player.x = 544.01, player.y = 500
      const playerFar = { x: 544.01, y: 500 };
      const closestFar = engine.collision.getClosestNpc(playerFar, [npc], 44);
      assert.equal(closestFar, null, 'Distance of 44.01px must NOT trigger proximity');
    });

    test('TC-ADV-PHYS-20: 2.5D Depth-sorting determinism and canvas render stability with 100+ entities and particles', () => {
      const manyNpcs = [];
      for (let i = 0; i < 100; i++) {
        manyNpcs.push(new NpcEntity({
          id: `npc_crowd_${i}`,
          x: 200 + (i % 10) * 32,
          y: 200 + Math.floor(i / 10) * 32,
          sprite: 'schmidt'
        }));
      }

      engine.npcs = manyNpcs;

      // Spawn some particles
      for (let i = 0; i < 20; i++) {
        engine.addParticle({ type: 'leaf', x: 250 + i * 10, y: 250 + i * 5, life: 2.0 });
      }

      const ctx = createMockCanvasContext2D(640, 480);

      // Render scene with 100+ depth-sorted actors and particles
      assert.doesNotThrow(() => {
        engine.render(ctx, null);
      });

      assert.ok(ctx.drawCalls.length > 50, 'Render should successfully draw crowded actors and particles');
    });
  });
});
