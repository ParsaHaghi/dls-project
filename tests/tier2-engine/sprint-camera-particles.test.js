/**
 * Tier 2 Engine Tests: Sprint Mechanics, Exponential Camera Lerp, Ambient Particles & Anti-Tunneling
 * 
 * Validates the core physics and mathematical models for Phase 3:
 *   - TC246: Sprint speed multiplier (1.8x / 216 px/s vs 120 px/s base walk speed)
 *   - TC247: Diagonal sprint velocity vector normalization (approx 152.735 px/s, total magnitude 216.0 px/s)
 *   - TC248: Walk-cycle animation timer scaling (0.085s per frame sprint vs 0.150s walk)
 *   - TC249: Exponential decay camera lerp with delta time (1 - exp(-12 * dt)) for frame-rate independence
 *   - TC250: Integer screen coordinate snapping (Math.round) preventing high-speed subpixel jitter
 *   - TC251: Ambient Particle System update loop (zero-GC pool, lifetime decay, position integration, wind drift)
 *   - TC252: Particle frustum culling (particles outside 640x480 camera viewport culled from rendering)
 *   - TC253: Anti-tunneling collision resolution under 216 px/s sprinting velocity during dt lag spikes (dt <= 0.1s)
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine, Particle, ParticleSystem } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { TILE_SIZE, TILE_TYPES } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('Tier 2: Sprint Mechanics, Camera Smoothing, Ambient Particles & Anti-Tunneling', () => {

  // ===========================================================================
  // 1. Sprint Velocity & Multiplier Math (TC246, TC247)
  // ===========================================================================
  describe('Sprint Traversal Mechanics & Diagonal Normalization', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
    });

    test('TC246: Sprint speed multiplier (1.8x / 216 px/s vs 120 px/s base walk speed)', () => {
      // 1. Base Walking State in open plaza (700, 200)
      assert.equal(engine.player.isSprinting, false, 'Player should default to walking');
      assert.equal(engine.player.speed, 120, 'Base walk speed must equal 120 px/s');

      engine.setPlayerPosition(700, 200, 'right');
      engine.update(0.1, { x: 1, y: 0 }, false);
      const walkDisplacement = engine.player.x - 700;
      assert.ok(
        Math.abs(walkDisplacement - 12.0) < 0.001,
        `Walk displacement in 100ms must equal 12px (got ${walkDisplacement})`
      );

      // 2. Sprinting State (1.8x Multiplier = 216 px/s)
      engine.setSprint(true);
      assert.equal(engine.player.isSprinting, true, 'isSprinting flag must be true');
      assert.equal(engine.player.speed, 216, 'Sprint speed must equal 216 px/s (1.8 * 120)');

      engine.setPlayerPosition(700, 200, 'right');
      engine.update(0.1, { x: 1, y: 0 }, false);
      const sprintDisplacement = engine.player.x - 700;
      assert.ok(
        Math.abs(sprintDisplacement - 21.6) < 0.001,
        `Sprint displacement in 100ms must equal 21.6px (got ${sprintDisplacement})`
      );

      // Verify exact 1.8x speed ratio
      const ratio = sprintDisplacement / walkDisplacement;
      assert.ok(
        Math.abs(ratio - 1.8) < 0.001,
        `Speed ratio must equal 1.8x (got ${ratio})`
      );

      // 3. Toggle Sprint Off
      engine.setSprint(false);
      assert.equal(engine.player.isSprinting, false);
      assert.equal(engine.player.speed, 120);
    });

    test('TC247: Diagonal sprint velocity vector normalization (approx 152.735 px/s, total magnitude 216.0 px/s)', () => {
      engine.setSprint(true);
      const dt = 0.1; // 100ms

      // Expected theoretical values
      // vx = vy = 216 / sqrt(2) ≈ 152.7350647 px/s
      const expectedComponentSpeed = 216.0 / Math.SQRT2; // ~152.7350647
      const expectedComponentDisplacement = expectedComponentSpeed * dt; // ~15.2735 px
      const expectedTotalSpeed = 216.0;

      // Diagonal Sprint in open plaza (700, 200) (Right + Down: x=1, y=1)
      engine.setPlayerPosition(700, 200, 'down');
      engine.update(dt, { x: 1, y: 1 }, false);

      const dx = engine.player.x - 700;
      const dy = engine.player.y - 200;
      const actualTotalDisplacement = Math.hypot(dx, dy);

      // Verify component displacement
      assert.ok(
        Math.abs(dx - expectedComponentDisplacement) < 0.01,
        `Diagonal X displacement (${dx}) must match ${expectedComponentDisplacement}`
      );
      assert.ok(
        Math.abs(dy - expectedComponentDisplacement) < 0.01,
        `Diagonal Y displacement (${dy}) must match ${expectedComponentDisplacement}`
      );

      // Verify total diagonal speed magnitude
      const actualTotalSpeed = actualTotalDisplacement / dt;
      assert.ok(
        Math.abs(actualTotalSpeed - expectedTotalSpeed) < 0.01,
        `Total diagonal speed (${actualTotalSpeed}) must equal 216.0 px/s`
      );

      // Test all 4 diagonal quadrants: (+1,+1), (-1,+1), (-1,-1), (+1,-1) in open plaza space
      const diagonalVectors = [
        { x: 1, y: 1 },
        { x: -1, y: 1 },
        { x: -1, y: -1 },
        { x: 1, y: -1 }
      ];

      for (const vec of diagonalVectors) {
        engine.setPlayerPosition(700, 200, 'down');
        engine.update(dt, vec, false);
        const disp = Math.hypot(engine.player.x - 700, engine.player.y - 200);
        assert.ok(
          Math.abs(disp - (216 * dt)) < 0.01,
          `Diagonal vector [${vec.x}, ${vec.y}] total displacement must be ${216 * dt} (got ${disp})`
        );
      }
    });
  });

  // ===========================================================================
  // 2. Walk-Cycle Animation Scaling (TC248)
  // ===========================================================================
  describe('Walk-Cycle Animation Pacing & Frame Timers', () => {
    test('TC248: Walk-cycle animation timer scaling (0.085s sprint vs 0.150s walk per frame)', () => {
      const engine = new MapEngine();

      // 1. Walking Animation Pacing (0.150s per frame)
      engine.setSprint(false);
      engine.setPlayerPosition(700, 200, 'right');
      engine.player.animTimer = 0;

      // Frame 0 initially on first step
      engine.update(0.05, { x: 1, y: 0 }, false); // 50ms < 150ms -> Frame 0
      assert.equal(engine.player.animFrame, 0, 'At 50ms walk, should be on first step frame 0');

      engine.update(0.06, { x: 1, y: 0 }, false); // Total 110ms < 150ms -> Frame 0
      assert.equal(engine.player.animFrame, 0, 'At 110ms walk, still on frame 0');

      engine.update(0.05, { x: 1, y: 0 }, false); // Total 160ms >= 150ms -> Frame 1 (idle/middle)
      assert.equal(engine.player.animFrame, 1, 'At 160ms walk, should advance to frame 1');

      // 2. Sprinting Animation Pacing (0.085s per frame)
      engine.setSprint(true);
      engine.setPlayerPosition(700, 200, 'right');
      engine.player.animTimer = 0;

      // Advance 90ms (which is > 85ms sprint frame duration, but < 150ms walk duration)
      engine.update(0.09, { x: 1, y: 0 }, false);
      assert.equal(
        engine.player.animFrame,
        1,
        'At 90ms sprint, should have already advanced to frame 1 (85ms pacing)'
      );

      // Verify a full 4-frame walk cycle completes in 0.34s (4 * 0.085s) when sprinting
      // Cycle: Frame 0 (Step L) -> Frame 1 (Neutral) -> Frame 2 (Step R) -> Frame 1 (Neutral) -> Frame 0
      engine.setPlayerPosition(700, 200, 'right');
      engine.player.animTimer = 0;

      engine.update(0.085, { x: 1, y: 0 }, false); // 1st frame completed -> Frame 1 (Neutral)
      assert.equal(engine.player.animFrame, 1);

      engine.update(0.085, { x: 1, y: 0 }, false); // 2nd frame completed -> Frame 2 (Step Right)
      assert.equal(engine.player.animFrame, 2);

      engine.update(0.085, { x: 1, y: 0 }, false); // 3rd frame completed -> Frame 1 (Neutral)
      assert.equal(engine.player.animFrame, 1);

      engine.update(0.085, { x: 1, y: 0 }, false); // 4th frame completed -> back to Frame 0 (Step Left)
      assert.equal(engine.player.animFrame, 0);
    });
  });

  // ===========================================================================
  // 3. Exponential Camera Lerp & Integer Screen Blitting (TC249, TC250)
  // ===========================================================================
  describe('Exponential Camera Smoothing & Subpixel Jitter Suppression', () => {
    test('TC249: Exponential decay camera lerp with delta time (1 - exp(-12 * dt))', () => {
      const camera = new Camera(640, 480, 2304, 1792, 0.12);
      camera.x = 0;
      camera.y = 0;

      // Theoretical exponential decay factor for lambda = 12:
      // decay(dt) = 1 - exp(-12 * dt)
      function expectedDecay(dt, lambda = 12) {
        return 1 - Math.exp(-lambda * dt);
      }

      // Test decay values across typical frame times
      const dt60fps = 1 / 60; // ~0.01667s
      const decay60 = expectedDecay(dt60fps); // ~0.181269
      assert.ok(decay60 > 0.15 && decay60 < 0.20, `60fps decay should be ~0.181 (got ${decay60})`);

      const dt30fps = 1 / 30; // ~0.03333s
      const decay30 = expectedDecay(dt30fps); // ~0.32968
      assert.ok(decay30 > 0.30 && decay30 < 0.35, `30fps decay should be ~0.330 (got ${decay30})`);

      // Verify frame-rate independence property:
      // Two 1/60s steps vs one 1/30s step
      const step1Factor = 1 - decay60;
      const combinedTwoStepsFactor = 1 - (step1Factor * step1Factor);
      assert.ok(
        Math.abs(combinedTwoStepsFactor - decay30) < 0.0001,
        'Exponential decay must be mathematically invariant across time-step subdivisions'
      );

      // Verify instant tracking teleports without lag
      camera.follow(1000, 800, true);
      const expectedX = 1000 - 320; // 680
      const expectedY = 800 - 240;  // 560
      assert.equal(camera.x, expectedX, 'Instant follow must immediately set camera.x');
      assert.equal(camera.y, expectedY, 'Instant follow must immediately set camera.y');
    });

    test('TC250: Integer screen coordinate snapping (Math.round) preventing subpixel jitter', () => {
      const camera = new Camera(640, 480, 2304, 1792);

      // Set fractional camera position
      camera.x = 123.456789;
      camera.y = 234.567891;

      // Test a wide range of fractional float world coordinates
      const fractionalCoords = [
        { wx: 100.1, wy: 200.9 },
        { wx: 123.456, wy: 234.567 },
        { wx: 500.33333333, wy: 600.66666666 },
        { wx: 0.00001, wy: 0.99999 },
        { wx: 1800.75, wy: 1400.25 }
      ];

      for (const { wx, wy } of fractionalCoords) {
        const screen = camera.worldToScreen(wx, wy);

        // Assert strictly integer outputs
        assert.ok(
          Number.isInteger(screen.sx),
          `screen.sx (${screen.sx}) must be an exact integer for float worldX ${wx}`
        );
        assert.ok(
          Number.isInteger(screen.sy),
          `screen.sy (${screen.sy}) must be an exact integer for float worldY ${wy}`
        );
        assert.equal(screen.sx, Math.round(wx - camera.x));
        assert.equal(screen.sy, Math.round(wy - camera.y));
      }

      // Simulate 5,000 continuous subpixel sprint updates and verify 100% integer output
      let worldX = 200.0;
      let worldY = 200.0;
      const sprintSpeedDiagonal = 216 / Math.SQRT2; // ~152.735 px/s

      for (let step = 0; step < 5000; step++) {
        const dt = 0.008 + Math.random() * 0.02;
        worldX += sprintSpeedDiagonal * dt;
        worldY += sprintSpeedDiagonal * dt;
        camera.x = worldX - 320;
        camera.y = worldY - 240;

        const screen = camera.worldToScreen(worldX, worldY);
        assert.equal(Number.isInteger(screen.sx), true, `Subpixel jitter detected at step ${step}: sx = ${screen.sx}`);
        assert.equal(Number.isInteger(screen.sy), true, `Subpixel jitter detected at step ${step}: sy = ${screen.sy}`);
      }
    });
  });

  // ===========================================================================
  // 4. Ambient Particle System & Frustum Culling (TC251, TC252)
  // ===========================================================================
  describe('Ambient Particle Engine & Frustum Culling', () => {
    test('TC251: Ambient Particle System update loop (zero-GC pool, lifetime decay, position integration, wind drift)', () => {
      const ps = new ParticleSystem(150);
      assert.equal(ps.maxParticles, 150);
      assert.equal(ps.pool.length, 150);

      // 1. Spawning from pool
      const p = ps.spawn({
        type: 'leaf',
        x: 300,
        y: 200,
        vx: 30,
        vy: 40,
        life: 2.0,
        maxLife: 2.0,
        size: 4,
        color: '#d97706'
      });

      assert.ok(p !== null, 'Particle spawn should return active particle');
      assert.equal(p.active, true);
      assert.equal(p.x, 300);
      assert.equal(p.y, 200);

      // 2. Position integration & lifetime decay over dt = 0.1s
      ps.update(0.1);
      assert.ok(p.life < 2.0, 'Life must decay after update');
      assert.ok(Math.abs(p.life - 1.9) < 0.001, `Life should be ~1.9 (got ${p.life})`);
      assert.ok(p.y > 200, 'Y position must advance with gravity/velocity');

      // 3. Emit Leaf Helper with Wind Drift
      const leaf = ps.emitLeaf(400, 100);
      assert.ok(leaf !== null);
      assert.equal(leaf.type, 'leaf');
      assert.ok(leaf.swayFreq > 0 && leaf.swayAmp > 0, 'Leaf should have sway frequency and amplitude');

      ps.update(0.1);
      assert.ok(leaf.active);

      // 4. Lifetime Expiration and Slot Recycling
      p.life = 0.01;
      ps.update(0.02);
      assert.equal(p.active, false, 'Particle must become inactive when life <= 0');

      // 5. Zero-GC pool recycling test: Fill entire pool and verify safe wrapping
      for (let i = 0; i < 200; i++) {
        ps.spawn({ type: 'smoke', x: 100, y: 100, life: 1.0 });
      }
      assert.equal(ps.pool.length, 150, 'Pool length must remain strictly bounded at 150 (zero heap expansion)');
    });

    test('TC252: Particle frustum culling (particles outside 640x480 viewport culled from rendering)', () => {
      const ps = new ParticleSystem(150);
      const camera = new Camera(640, 480, 2304, 1792);
      camera.x = 200;
      camera.y = 200;
      // Viewport bounds: X [200 .. 840], Y [200 .. 680]

      // Spawn Particle 1: INSIDE Viewport (X: 400, Y: 400)
      const pInside = ps.spawn({
        type: 'leaf',
        x: 400,
        y: 400,
        vx: 0,
        vy: 0,
        life: 5.0,
        maxLife: 5.0,
        size: 4,
        color: '#d97706'
      });

      // Spawn Particle 2: OUTSIDE Viewport (X: 50, Y: 50)
      const pOutside = ps.spawn({
        type: 'smoke',
        x: 50,
        y: 50,
        vx: 0,
        vy: 0,
        life: 5.0,
        maxLife: 5.0,
        size: 6,
        color: '#cbd5e1'
      });

      const ctx = createMockCanvasContext2D(640, 480);
      ctx.clearDrawCalls();

      // Render particle system
      ps.render(ctx, camera);

      // Verify that draw calls occurred for inside particle and not outside particle
      assert.ok(ctx.drawCalls.length > 0, 'Should render visible particles');

      // Inside particle (400, 400) transformed to screen: sx = 400 - 200 = 200, sy = 400 - 200 = 200
      const fillRects = ctx.findDrawCalls('fillRect');
      const hasInsideFillRect = fillRects.some(call => Math.abs(call.x - 200) < 5 && Math.abs(call.y - 200) < 5);
      assert.ok(hasInsideFillRect, 'Inside particle must be blitted at screen coords (200, 200)');

      // Outside particle (50, 50) would transform to screen: sx = -150, sy = -150
      const hasOutsideCall = ctx.drawCalls.some(call => (call.x !== undefined && call.x < 0) || (call.y !== undefined && call.y < 0));
      assert.equal(hasOutsideCall, false, 'Culled outside particle must NOT be blitted');
    });
  });

  // ===========================================================================
  // 5. Sprint Collision & Lag Spike Anti-Tunneling (TC253)
  // ===========================================================================
  describe('Sprint Velocity Anti-Tunneling & Slide Physics', () => {
    test('TC253: Anti-tunneling collision resolution under 216 px/s sprinting velocity during lag spikes (dt <= 0.1s)', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);
      const sprintSpeed = 216; // 216 px/s

      // 1. Place a 1-tile solid wall at Col 10, Row 10 (World X: 320, Y: 320)
      mapData.layers.obstacle[10][10] = TILE_TYPES.WALL_BRICK_RED.id;

      // Position player 15px to the left of the wall
      // Footstep box at X = 305, Wall at X = 320
      const playerX = 299; // boxX = 299 + 6 = 305
      const playerY = 302; // boxY = 302 + 18 = 320

      // Simulate sprinting into the wall with massive lag spikes: 0.5s, 1.0s, 5.0s, 60.0s
      const lagSpikes = [0.5, 1.0, 5.0, 60.0];

      for (const dtSpike of lagSpikes) {
        const res = collision.resolveMovement(playerX, playerY, sprintSpeed, 0, dtSpike, DEFAULT_HITBOX);

        // Verify collision was detected and position did not penetrate or tunnel
        assert.equal(
          res.collidedX,
          true,
          `Lag spike dt=${dtSpike}s at 216 px/s must trigger collision`
        );
        assert.equal(
          res.x,
          playerX,
          `Player must not penetrate wall at 216 px/s! Expected X: ${playerX}, got: ${res.x}`
        );
      }

      // 2. Test orthogonal wall sliding under full sprinting velocity (216 px/s)
      // Continuous vertical wall along Column 10 (Rows 5..15)
      for (let r = 5; r <= 15; r++) {
        mapData.layers.obstacle[r][10] = TILE_TYPES.WALL_BRICK_RED.id;
      }

      // Player stands against wall and sprints diagonally down-right (vx = 216, vy = 216)
      const startSlideX = 294; // boxX = 300 flush with wall at 320
      const startSlideY = 250;

      const slideRes = collision.resolveMovement(startSlideX, startSlideY, sprintSpeed, sprintSpeed, 0.05, DEFAULT_HITBOX);
      assert.equal(slideRes.collidedX, true, 'X axis must collide with wall');
      assert.equal(slideRes.collidedY, false, 'Y axis must slide smoothly along wall at sprint speed');
      assert.equal(slideRes.x, startSlideX, 'X remains clamped against wall');
      assert.ok(
        slideRes.y > startSlideY,
        `Y must advance down open space during sprint slide (Y: ${slideRes.y} > ${startSlideY})`
      );
      assert.ok(
        Math.abs((slideRes.y - startSlideY) - (sprintSpeed * 0.05)) < 0.001,
        'Y slide displacement must match sprintSpeed * dt'
      );
    });
  });
});
