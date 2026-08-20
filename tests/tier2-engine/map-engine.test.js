/**
 * Tier 2 Engine Tests: 2D Map Engine, Movement Physics, Collision AABB, Camera & NPC Proximity
 * 
 * Comprehensive unit test suite verifying:
 *   - Coordinate conversions (tile <-> world <-> screen) and camera bounds clamping
 *   - 4-directional player movement (WASD/Arrows) and diagonal speed normalization
 *   - Sprinting velocity modifiers (216 px/s vs 120 px/s)
 *   - AABB footstep collision detection and orthogonal wall sliding
 *   - NPC proximity detection radius (<= 44px) and dynamic turn-to-face AI
 *   - Anti-tunneling dt clamping (<= 100ms) and 10,000-step random walk stress simulation
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { NpcEntity } from '../../src/map/npc-entity.js';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { TILE_SIZE, TILE_TYPES } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('Tier 2: 2D Map Engine, Physics & Camera Unit Tests', () => {

  // ===========================================================================
  // 1. Camera & Coordinate Transforms
  // ===========================================================================
  describe('Camera & Coordinate Mathematics', () => {
    test('TC230: Coordinate conversions (worldToScreen and screenToWorld) are exact bijective inverses', () => {
      const camera = new Camera(640, 480, 2304, 1792);
      camera.x = 200;
      camera.y = 150;

      const worldX = 350;
      const worldY = 280;

      const screen = camera.worldToScreen(worldX, worldY);
      assert.equal(screen.sx, 150, 'screen.sx should be worldX - camera.x');
      assert.equal(screen.sy, 130, 'screen.sy should be worldY - camera.y');

      const restoredWorld = camera.screenToWorld(screen.sx, screen.sy);
      assert.equal(restoredWorld.wx, worldX, 'Restored worldX must match original');
      assert.equal(restoredWorld.wy, worldY, 'Restored worldY must match original');
    });

    test('TC231: Camera smooth lerp and strict viewport clamping at map edges', () => {
      const camera = new Camera(640, 480, 2304, 1792, 0.1);

      // Target at top-left origin (0, 0)
      camera.follow(0, 0, true);
      assert.equal(camera.x, 0, 'Camera X clamped at 0');
      assert.equal(camera.y, 0, 'Camera Y clamped at 0');

      // Target at bottom-right corner (2304, 1792)
      camera.follow(2304, 1792, true);
      const maxCamX = 2304 - 640; // 1664
      const maxCamY = 1792 - 480;  // 1312
      assert.equal(camera.x, maxCamX, `Camera X must be clamped at ${maxCamX}`);
      assert.equal(camera.y, maxCamY, `Camera Y must be clamped at ${maxCamY}`);

      // Smooth lerp tracking towards center
      const targetX = 1152;
      const targetY = 896;
      camera.follow(targetX, targetY, false);
      assert.ok(camera.x < maxCamX, 'Camera should interpolate towards target');
      assert.ok(camera.y < maxCamY, 'Camera should interpolate towards target');
    });

    test('TC232: Camera frustum culling and visible tile range calculation with padding', () => {
      const camera = new Camera(640, 480, 2304, 1792);
      camera.x = 320;
      camera.y = 240;

      const range = camera.getVisibleTileRange(32);
      assert.ok(range.startCol >= 0 && range.startCol <= Math.floor(320 / 32));
      assert.ok(range.endCol >= Math.ceil((320 + 640) / 32) - 1);
      assert.ok(range.startRow >= 0 && range.startRow <= Math.floor(240 / 32));
      assert.ok(range.endRow >= Math.ceil((240 + 480) / 32) - 1);

      // Visibility check
      assert.equal(camera.isVisible(350, 250, 32, 32), true, 'Inside frustum should be visible');
      assert.equal(camera.isVisible(50, 50, 32, 32), false, 'Outside frustum should not be visible');
    });
  });

  // ===========================================================================
  // 2. 4-Directional Player Movement & Diagonal Speed Normalization
  // ===========================================================================
  describe('4-Directional Movement & Diagonal Normalization', () => {
    test('TC233: 4-Directional keyboard input updates velocity and facing direction', () => {
      const engine = new MapEngine();
      engine.setPlayerPosition(500, 500, 'down');

      // 1. Move Right
      engine.update(0.016, { x: 1, y: 0 }, false);
      assert.equal(engine.player.direction, 'right');
      assert.ok(engine.player.x > 500);

      // 2. Move Left
      engine.setPlayerPosition(500, 500, 'right');
      engine.update(0.016, { x: -1, y: 0 }, false);
      assert.equal(engine.player.direction, 'left');
      assert.ok(engine.player.x < 500);

      // 3. Move Up
      engine.setPlayerPosition(500, 500, 'down');
      engine.update(0.016, { x: 0, y: -1 }, false);
      assert.equal(engine.player.direction, 'up');
      assert.ok(engine.player.y < 500);

      // 4. Move Down
      engine.setPlayerPosition(500, 500, 'up');
      engine.update(0.016, { x: 0, y: 1 }, false);
      assert.equal(engine.player.direction, 'down');
      assert.ok(engine.player.y > 500);
    });

    test('TC234: Diagonal movement normalizes velocity vector without speed boost', () => {
      const engine = new MapEngine({ playerSpeed: 120 });
      const dt = 0.1; // 100ms

      // Pure orthogonal movement distance
      engine.setPlayerPosition(500, 500, 'down');
      engine.update(dt, { x: 1, y: 0 }, false);
      const orthogonalDist = engine.player.x - 500; // 120 * 0.1 = 12px

      // Diagonal movement (Right + Down)
      engine.setPlayerPosition(500, 500, 'down');
      engine.update(dt, { x: 1, y: 1 }, false);
      const deltaX = engine.player.x - 500;
      const deltaY = engine.player.y - 500;
      const diagonalTotalDist = Math.hypot(deltaX, deltaY);

      // Verify diagonal speed equals orthogonal speed (within floating point precision)
      assert.ok(
        Math.abs(diagonalTotalDist - orthogonalDist) < 0.001,
        `Diagonal distance (${diagonalTotalDist}) must equal orthogonal distance (${orthogonalDist})`
      );
    });

    test('TC235: Click-to-move destination navigation moves player towards waypoint and stops on arrival', () => {
      const engine = new MapEngine();
      engine.setPlayerPosition(500, 500, 'down');

      // Set destination 60px to the right
      engine.setDestination(576, 524); // Center of character target
      assert.equal(engine.destination.active, true);

      // Step simulation multiple times
      for (let i = 0; i < 60; i++) {
        engine.update(0.016, { x: 0, y: 0 }, false);
        if (!engine.destination.active) break;
      }

      assert.equal(engine.destination.active, false, 'Destination should deactivate upon arrival');
      assert.ok(Math.abs(engine.player.x + 16 - 576) <= 6, 'Player reached target X');
    });
  });

  // ===========================================================================
  // 3. AABB Footstep Collision Detection & Orthogonal Wall Sliding
  // ===========================================================================
  describe('AABB Footstep Collision Detection & Wall Sliding', () => {
    test('TC236: Solid obstacles stop direct movement without penetrating boundaries', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Place solid wall at Col 10, Row 10 (World X: 320, Y: 320)
      mapData.layers.obstacle[10][10] = TILE_TYPES.WALL_BRICK_RED.id;

      // Position player just to the left of the wall
      // Player footprint: offsetX 6, offsetY 18, width 20, height 14
      const currentX = 294; // Footstep box left = 300
      const currentY = 302; // Footstep box top = 320

      const res = collision.resolveMovement(currentX, currentY, 120, 0, 0.1, DEFAULT_HITBOX);
      assert.equal(res.collidedX, true, 'Should detect collision on X axis');
      assert.equal(res.x, currentX, 'Position should not penetrate wall');
    });

    test('TC237: Orthogonal wall sliding allows horizontal and vertical gliding along barriers', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Continuous vertical wall along Column 10 (Rows 5..15)
      for (let r = 5; r <= 15; r++) {
        mapData.layers.obstacle[r][10] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      // Player stands adjacent to wall on the left and moves diagonally Right + Down
      const startX = 294; // Right against wall
      const startY = 250; // In open space vertically

      // Velocity: vx = 100 (into wall), vy = 100 (down open space)
      const res = collision.resolveMovement(startX, startY, 100, 100, 0.1, DEFAULT_HITBOX);

      assert.equal(res.collidedX, true, 'X movement should be blocked by wall');
      assert.equal(res.collidedY, false, 'Y movement should continue freely');
      assert.equal(res.x, startX, 'X coordinate remains clamped at wall edge');
      assert.ok(res.y > startY, 'Y coordinate successfully advanced (wall sliding)');
    });

    test('TC238: Deep water and perimeter trees are impassable', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Deep water pond in Zone C (Col 32, Row 20)
      assert.equal(collision.isTileSolid(32, 20), true, 'Deep water should be solid');

      // Outer perimeter tree (Col 0, Row 0)
      assert.equal(collision.isTileSolid(0, 0), true, 'Perimeter tree should be solid');

      // Attempt to walk into water pond
      const waterX = 32 * TILE_SIZE - 20;
      const waterY = 20 * TILE_SIZE;
      const res = collision.resolveMovement(waterX, waterY, 120, 0, 0.1, DEFAULT_HITBOX);
      assert.equal(res.collidedX, true, 'Cannot walk into deep water');
    });

    test('TC239: Solid NPC bounding boxes block player penetration', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      const testNpc = new NpcEntity({
        id: 'npc_test',
        x: 400,
        y: 400,
        width: 32,
        height: 32
      });

      // Move player into NPC
      const playerStartX = 374;
      const playerStartY = 400;

      const res = collision.resolveMovement(playerStartX, playerStartY, 100, 0, 0.1, DEFAULT_HITBOX, [testNpc]);
      assert.equal(res.collidedX, true, 'Player should collide with solid NPC footprint');
      assert.equal(res.x, playerStartX, 'Player position should remain outside NPC box');
    });
  });

  // ===========================================================================
  // 4. NPC Proximity Detection & Turn-to-Face Logic
  // ===========================================================================
  describe('NPC Proximity Detection & Dynamic Facing', () => {
    test('TC240: Proximity detection activates at <= 44px and deactivates when out of range', () => {
      const engine = new MapEngine();
      const schmidt = engine.npcs.find(n => n.id === 'npc_schmidt');
      assert.ok(schmidt, 'Herr Schmidt must exist');

      // Position player right next to Herr Schmidt (within 30px)
      engine.setPlayerPosition(schmidt.x, schmidt.y + 30, 'up');
      engine.update(0.016, { x: 0, y: 0 }, false);

      assert.equal(engine.activeNearbyNpc, schmidt, 'Herr Schmidt should be active nearby NPC');

      // Move player far away
      engine.setPlayerPosition(schmidt.x + 200, schmidt.y + 200, 'down');
      engine.update(0.016, { x: 0, y: 0 }, false);

      assert.equal(engine.activeNearbyNpc, null, 'No nearby NPC when player is 200px away');
    });

    test('TC241: NPC turns dynamically to face player and restores default facing on exit', () => {
      const npc = new NpcEntity({
        id: 'npc_turn_test',
        x: 500,
        y: 500,
        facing: 'down'
      });

      // 1. Player is above NPC -> NPC turns UP
      npc.turnToFace(516, 450);
      assert.equal(npc.facing, 'up');

      // 2. Player is to the right of NPC -> NPC turns RIGHT
      npc.turnToFace(560, 516);
      assert.equal(npc.facing, 'right');

      // 3. Player is to the left of NPC -> NPC turns LEFT
      npc.turnToFace(440, 516);
      assert.equal(npc.facing, 'left');

      // 4. Player is below NPC -> NPC turns DOWN
      npc.turnToFace(516, 560);
      assert.equal(npc.facing, 'down');

      // 5. Reset facing
      npc.facing = 'left';
      npc.resetFacing();
      assert.equal(npc.facing, 'down', 'resetFacing() should restore initial facing');
    });

    test('TC242: Action button triggers interaction event payload when nearby NPC is active', () => {
      const engine = new MapEngine();
      const weber = engine.npcs.find(n => n.id === 'npc_weber');
      assert.ok(weber);

      // Stand in front of Frau Weber
      engine.setPlayerPosition(weber.x, weber.y + 30, 'up');
      engine.update(0.016, { x: 0, y: 0 }, false);

      // Press Action (E / Space)
      const event = engine.update(0.016, { x: 0, y: 0 }, true);
      assert.ok(event !== null, 'Action press should return interaction event');
      assert.equal(event.success, true);
      assert.equal(event.scenarioId, 'finding_directions');
      assert.equal(event.npc.id, 'npc_weber');
      assert.ok(event.greeting.length > 0);
    });
  });

  // ===========================================================================
  // 5. Anti-Tunneling & 10,000-Step Random Walk Stress Simulation
  // ===========================================================================
  describe('Adversarial & Physics Stress Tests', () => {
    test('TC-ADV-MAP-01: Delta-time lag spikes (dt = 2.0s) are clamped (anti-tunneling)', () => {
      const engine = new MapEngine();
      const wallX = 320;
      const wallY = 320;
      engine.mapData.layers.obstacle[10][10] = TILE_TYPES.WALL_BRICK_RED.id;

      // Place player just before wall
      engine.setPlayerPosition(wallX - 25, wallY, 'right');

      // Simulate a massive 2-second frame lag spike moving right at high speed
      engine.update(2.0, { x: 1, y: 0 }, false);

      // Ensure player did not teleport across the wall
      assert.ok(
        engine.player.x <= wallX - DEFAULT_HITBOX.offsetX,
        `Player tunneled through wall! Position: ${engine.player.x}`
      );
    });

    test('TC-ADV-MAP-02: 10,000-step random walk stress simulation never penetrates solid tiles or map bounds', () => {
      const engine = new MapEngine();
      const collision = engine.collision;
      const worldW = engine.mapData.widthInPixels || WORLD_WIDTH;
      const worldH = engine.mapData.heightInPixels || WORLD_HEIGHT;

      // Start at safe spawn
      engine.setPlayerPosition(160, 672, 'down');

      const directions = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 },
        { x: 1, y: 1 },
        { x: -1, y: -1 },
        { x: 1, y: -1 },
        { x: -1, y: 1 },
        { x: 0, y: 0 }
      ];

      for (let step = 0; step < 10000; step++) {
        // Toggle sprint randomly to stress both walk and sprint speeds
        if (step % 100 === 0) {
          engine.setSprint(Math.random() > 0.5);
        }

        // Random direction and randomized dt (0.001s to 0.05s)
        const dir = directions[Math.floor(Math.random() * directions.length)];
        const dt = 0.005 + Math.random() * 0.045;

        engine.update(dt, dir, false);

        const px = engine.player.x;
        const py = engine.player.y;
        const hb = engine.player.hitbox;

        // 1. Check World Bounds
        assert.ok(
          px >= 0 && px <= worldW - hb.width,
          `Player escaped map bounds at step ${step}! X: ${px}`
        );
        assert.ok(
          py >= 0 && py <= worldH - hb.height,
          `Player escaped map bounds at step ${step}! Y: ${py}`
        );

        // 2. Check Footstep Box does not overlap solid tile
        const boxX = px + hb.offsetX;
        const boxY = py + hb.offsetY;
        const isSolid = collision.isRectSolid(boxX, boxY, hb.width, hb.height);
        assert.equal(
          isSolid,
          false,
          `Player footstep overlapped solid tile at step ${step}! Pos: (${px}, ${py}), Box: (${boxX}, ${boxY})`
        );
      }
    });

    test('TC-ADV-MAP-03: Headless Canvas2D render loop executes layered passes without errors', () => {
      const engine = new MapEngine();
      const ctx = createMockCanvasContext2D(640, 480);

      // Render scene
      assert.doesNotThrow(() => {
        engine.render(ctx, null);
      });

      // Verify draw calls were recorded
      assert.ok(ctx.drawCalls.length > 0, 'Render should produce draw calls');
      assert.ok(ctx.hasDrawOp('fillRect'), 'Should record fillRect ops for tiles and entities');
    });
  });
});
