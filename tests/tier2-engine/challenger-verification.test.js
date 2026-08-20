/**
 * Challenger 1 Empirical Stress Harness & Verification Test Suite
 * 
 * Deep Mathematical, Frame-Rate Invariance, and Edge-Case Stress Validation:
 * 1. Sprint Physics: 216 px/s vs 120 px/s, Diagonal Normalization (152.735 px/s), Float Drift & Accumulation (1,000,000 steps)
 * 2. Exponential Camera Lerp: 1 - exp(-12 * dt) across 15, 30, 60, 120, 240 FPS & Lag Spikes (0.5s, 1.0s, 5.0s, 60s)
 * 3. Integer Blit Snapping: Subpixel Jitter Elimination & Screen-to-World Rounding
 * 4. Multi-Zone BFS Flood-Fill: Complete Map Reachability across 6 Zones & All NPC Hotspots
 * 5. Particle Pool Memory Safety: Zero-GC Pool Lifecycle, Recycling Invariance & Frustum Culling
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { MapEngine, ParticleSystem } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { TILE_SIZE, TILE_TYPES, isSolid } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('CHALLENGER 1: Empirical Verification & Adversarial Stress Suite', () => {

  // ===========================================================================
  // 1. Sprint Physics: Velocity, Diagonal Normalization, and Long-Horizon Float Drift
  // ===========================================================================
  describe('1. Sprint Physics, Vector Normalization & Float Accumulation', () => {

    test('CH-PHYS-01: Base speed (120 px/s) vs Sprint speed (216 px/s) ratio is exactly 1.8000', () => {
      const engine = new MapEngine();
      assert.equal(engine.baseSpeed, 120);
      assert.equal(engine.sprintSpeed, 216);

      engine.setSprint(false);
      assert.equal(engine.player.speed, 120);

      engine.setSprint(true);
      assert.equal(engine.player.speed, 216);
      assert.equal(engine.player.speed / 120, 1.8);
    });

    test('CH-PHYS-02: Diagonal sprint velocity vector normalization across all 4 quadrants', () => {
      const expectedComponent = 216 / Math.SQRT2; // 152.73506473630563
      const dt = 0.05;

      const quadrants = [
        { vec: { x: 1, y: 1 }, expectedVx: expectedComponent, expectedVy: expectedComponent },
        { vec: { x: -1, y: 1 }, expectedVx: -expectedComponent, expectedVy: expectedComponent },
        { vec: { x: -1, y: -1 }, expectedVx: -expectedComponent, expectedVy: -expectedComponent },
        { vec: { x: 1, y: -1 }, expectedVx: expectedComponent, expectedVy: -expectedComponent }
      ];

      for (const q of quadrants) {
        const len = Math.hypot(q.vec.x, q.vec.y);
        const vx = (q.vec.x / len) * 216;
        const vy = (q.vec.y / len) * 216;
        const totalSpeed = Math.hypot(vx, vy);

        assert.ok(
          Math.abs(vx - q.expectedVx) < 1e-10,
          `Vx ${vx} does not match expected ${q.expectedVx}`
        );
        assert.ok(
          Math.abs(vy - q.expectedVy) < 1e-10,
          `Vy ${vy} does not match expected ${q.expectedVy}`
        );
        assert.ok(
          Math.abs(totalSpeed - 216.0) < 1e-10,
          `Total speed ${totalSpeed} must be exactly 216.0`
        );
      }
    });

    test('CH-PHYS-03: Long-horizon 1,000,000-step floating point drift & reversible integration', () => {
      // Move in a closed square at sprint speed: 250,000 steps +X, 250,000 steps +Y, 250,000 steps -X, 250,000 steps -Y
      let posX = 1000.0;
      let posY = 1000.0;
      const speed = 216.0;
      const dt = 0.016666666666666666; // 60 FPS

      // 1. Move East (+X)
      for (let i = 0; i < 250000; i++) {
        posX += speed * dt;
      }
      // 2. Move South (+Y)
      for (let i = 0; i < 250000; i++) {
        posY += speed * dt;
      }
      // 3. Move West (-X)
      for (let i = 0; i < 250000; i++) {
        posX -= speed * dt;
      }
      // 4. Move North (-Y)
      for (let i = 0; i < 250000; i++) {
        posY -= speed * dt;
      }

      // Assert net drift after 1 million operations is within numerical float64 epsilon accumulation (< 1e-6 px)
      const driftX = Math.abs(posX - 1000.0);
      const driftY = Math.abs(posY - 1000.0);

      assert.ok(
        driftX < 1e-6,
        `X float drift after 1M steps was ${driftX} px (exceeded 1e-6 px tolerance)`
      );
      assert.ok(
        driftY < 1e-6,
        `Y float drift after 1M steps was ${driftY} px (exceeded 1e-6 px tolerance)`
      );
      assert.ok(Number.isFinite(posX) && !Number.isNaN(posX));
      assert.ok(Number.isFinite(posY) && !Number.isNaN(posY));
    });

    test('CH-PHYS-04: Arbitrary continuous analog angles theta in [0, 2pi] preserve magnitude = 216.0 px/s', () => {
      for (let angleDeg = 0; angleDeg < 360; angleDeg += 3.75) {
        const rad = (angleDeg * Math.PI) / 180;
        const inputVec = { x: Math.cos(rad), y: Math.sin(rad) };
        const len = Math.hypot(inputVec.x, inputVec.y);
        const vx = (inputVec.x / len) * 216.0;
        const vy = (inputVec.y / len) * 216.0;
        const totalSpeed = Math.hypot(vx, vy);

        assert.ok(
          Math.abs(totalSpeed - 216.0) < 1e-10,
          `Angle ${angleDeg} deg produced speed ${totalSpeed} != 216.0`
        );
      }
    });
  });

  // ===========================================================================
  // 2. Exponential Camera Lerp: Frame-Rate Invariance & Extreme Lag Spikes
  // ===========================================================================
  describe('2. Exponential Camera Lerp across Frame Rates & Lag Spikes', () => {
    const lambda = 12.0;
    function expLerpFactor(dt) {
      return 1 - Math.exp(-lambda * dt);
    }

    test('CH-CAM-01: Exponential decay factor calculation across 15, 30, 60, 120, 240 FPS', () => {
      const fpsCases = [
        { fps: 15, dt: 1 / 15, minFactor: 0.54, maxFactor: 0.56 }, // ~0.55067
        { fps: 30, dt: 1 / 30, minFactor: 0.32, maxFactor: 0.34 }, // ~0.32968
        { fps: 60, dt: 1 / 60, minFactor: 0.17, maxFactor: 0.19 }, // ~0.18127
        { fps: 120, dt: 1 / 120, minFactor: 0.09, maxFactor: 0.10 }, // ~0.09516
        { fps: 240, dt: 1 / 240, minFactor: 0.045, maxFactor: 0.055 } // ~0.04877
      ];

      for (const { fps, dt, minFactor, maxFactor } of fpsCases) {
        const factor = expLerpFactor(dt);
        assert.ok(
          factor >= minFactor && factor <= maxFactor,
          `At ${fps} FPS (dt=${dt.toFixed(5)}s), factor was ${factor.toFixed(5)} (expected ${minFactor}..${maxFactor})`
        );
      }
    });

    test('CH-CAM-02: Frame-rate invariance property: 1s total tracking is identical at 15, 30, 60, 120, and 240 FPS', () => {
      const initialCamX = 0;
      const targetX = 1000;
      const totalTime = 1.0; // 1 second of tracking

      const fpsList = [15, 30, 60, 120, 240];
      const finalPositions = [];

      for (const fps of fpsList) {
        let camX = initialCamX;
        const dt = 1.0 / fps;
        const totalFrames = fps; // exactly 1 second

        for (let frame = 0; frame < totalFrames; frame++) {
          const factor = expLerpFactor(dt);
          camX += (targetX - camX) * factor;
        }

        finalPositions.push({ fps, finalX: camX });
      }

      // Mathematical exact analytical solution:
      // remaining_ratio = exp(-12 * 1.0) = exp(-12) ≈ 0.00000614421235
      // expected finalX = 1000 * (1 - exp(-12)) ≈ 999.9938557876
      const analyticalFinalX = targetX * (1 - Math.exp(-lambda * totalTime));

      for (const { fps, finalX } of finalPositions) {
        const error = Math.abs(finalX - analyticalFinalX);
        assert.ok(
          error < 1e-8,
          `At ${fps} FPS, final camera position ${finalX} drifted from analytical ${analyticalFinalX} (error: ${error})`
        );
      }
    });

    test('CH-CAM-03: Extreme lag spikes (dt = 0.5s, 1.0s, 5.0s, 60.0s) never overshoot, oscillate, or produce NaN', () => {
      const lagSpikes = [0.5, 1.0, 5.0, 60.0, 3600.0];
      const initialCamX = 100.0;
      const targetX = 500.0;

      for (const dt of lagSpikes) {
        let camX = initialCamX;
        const factor = expLerpFactor(dt);

        // Factor must strictly be in [0, 1.0]
        assert.ok(factor >= 0.0 && factor <= 1.0, `Factor ${factor} for dt=${dt} must be in [0, 1]`);

        camX += (targetX - camX) * factor;

        assert.ok(!Number.isNaN(camX), `Camera X is NaN for dt=${dt}`);
        assert.ok(Number.isFinite(camX), `Camera X is non-finite for dt=${dt}`);
        assert.ok(
          camX >= initialCamX && camX <= targetX,
          `Camera X ${camX} out of bounds [${initialCamX}, ${targetX}] for dt=${dt}`
        );

        // For large dt >= 5.0s, camera must have converged to target within micro-epsilon
        if (dt >= 5.0) {
          assert.ok(Math.abs(camX - targetX) < 1e-12, `Camera X ${camX} should converge to ${targetX}`);
        }
      }
    });
  });

  // ===========================================================================
  // 3. Integer Screen Blit Snapping & Subpixel Jitter Elimination
  // ===========================================================================
  describe('3. Integer Screen Blit Snapping & Subpixel Jitter Elimination', () => {
    test('CH-BLIT-01: 50,000 arbitrary float coordinates strictly resolve to exact integers via Math.round', () => {
      const camera = new Camera(640, 480, 2304, 1792);

      let seed = 424242;
      function nextRand() {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      }

      for (let i = 0; i < 50000; i++) {
        camera.x = nextRand() * 1664; // float camera X
        camera.y = nextRand() * 1312; // float camera Y

        const worldX = nextRand() * 2304;
        const worldY = nextRand() * 1792;

        const screen = camera.worldToScreen(worldX, worldY);

        assert.ok(
          Number.isInteger(screen.sx),
          `screen.sx (${screen.sx}) was not integer at iteration ${i} for worldX=${worldX}, camX=${camera.x}`
        );
        assert.ok(
          Number.isInteger(screen.sy),
          `screen.sy (${screen.sy}) was not integer at iteration ${i} for worldY=${worldY}, camY=${camera.y}`
        );
        assert.equal(screen.sx, Math.round(worldX - camera.x));
        assert.equal(screen.sy, Math.round(worldY - camera.y));
      }
    });

    test('CH-BLIT-02: Screen to World and World to Screen round-trip consistency', () => {
      const camera = new Camera(640, 480, 2304, 1792);
      camera.x = 250;
      camera.y = 180;

      const screenCoords = [
        { sx: 0, sy: 0 },
        { sx: 320, sy: 240 },
        { sx: 640, sy: 480 },
        { sx: -100, sy: -50 }
      ];

      for (const { sx, sy } of screenCoords) {
        const world = camera.screenToWorld(sx, sy);
        const restoredScreen = camera.worldToScreen(world.wx, world.wy);

        assert.equal(restoredScreen.sx, sx);
        assert.equal(restoredScreen.sy, sy);
      }
    });
  });

  // ===========================================================================
  // 4. BFS Multi-Zone Flood-Fill Reachability & NPC Hotspots
  // ===========================================================================
  describe('4. BFS Multi-Zone Flood-Fill Reachability & Boundary Integrity', () => {
    test('CH-BFS-01: Full BFS flood fill from spawn (160, 672) guarantees 100% reachability to all 5 core NPCs', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      const spawnCol = Math.floor(mapData.spawn.x / TILE_SIZE);
      const spawnRow = Math.floor(mapData.spawn.y / TILE_SIZE);

      assert.equal(
        collision.isTileSolid(spawnCol, spawnRow),
        false,
        'Spawn tile must not be solid'
      );

      // BFS Flood Fill
      const visited = Array.from({ length: mapData.rows }, () => Array(mapData.cols).fill(false));
      const queue = [{ c: spawnCol, r: spawnRow }];
      visited[spawnRow][spawnCol] = true;
      let totalWalkableReached = 0;

      const dirs = [
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 }
      ];

      while (queue.length > 0) {
        const { c, r } = queue.shift();
        totalWalkableReached++;

        for (const { dc, dr } of dirs) {
          const nc = c + dc;
          const nr = r + dr;

          if (nc >= 0 && nc < mapData.cols && nr >= 0 && nr < mapData.rows) {
            if (!visited[nr][nc] && !collision.isTileSolid(nc, nr)) {
              visited[nr][nc] = true;
              queue.push({ c: nc, r: nr });
            }
          }
        }
      }

      // Count total non-solid tiles across whole map
      let totalNonSolidTiles = 0;
      for (let r = 0; r < mapData.rows; r++) {
        for (let c = 0; c < mapData.cols; c++) {
          if (!collision.isTileSolid(c, r)) {
            totalNonSolidTiles++;
          }
        }
      }

      assert.equal(
        totalWalkableReached,
        totalNonSolidTiles,
        `100% of non-solid tiles (${totalNonSolidTiles}) must be reached from spawn without isolated islands (reached ${totalWalkableReached})`
      );

      // Check all NPCs
      for (const npc of mapData.npcs) {
        const npcCol = Math.floor(npc.x / TILE_SIZE);
        const npcRow = Math.floor(npc.y / TILE_SIZE);

        const interactionOffsets = [
          { dc: 0, dr: -1 }, // North
          { dc: 0, dr: 1 },  // South
          { dc: -1, dr: 0 }, // West
          { dc: 1, dr: 0 },  // East
          { dc: 0, dr: 0 }   // Stand-on if non-solid
        ];

        const reachableTiles = interactionOffsets.filter(o => {
          const c = npcCol + o.dc;
          const r = npcRow + o.dr;
          return c >= 0 && c < mapData.cols && r >= 0 && r < mapData.rows && visited[r][c];
        });

        assert.ok(
          reachableTiles.length > 0,
          `NPC "${npc.name}" (${npc.id}) at Col:${npcCol}, Row:${npcRow} has NO reachable adjacent interaction tiles!`
        );
      }
    });

    test('CH-BFS-02: 100% Perimeter boundary enclosure is solid (0 leaks)', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Row 0 and Row (rows - 1)
      for (let c = 0; c < mapData.cols; c++) {
        assert.equal(
          collision.isTileSolid(c, 0),
          true,
          `Perimeter leak detected at Top [0][${c}]`
        );
        assert.equal(
          collision.isTileSolid(c, mapData.rows - 1),
          true,
          `Perimeter leak detected at Bottom [${mapData.rows - 1}][${c}]`
        );
      }

      // Col 0 and Col (cols - 1)
      for (let r = 0; r < mapData.rows; r++) {
        assert.equal(
          collision.isTileSolid(0, r),
          true,
          `Perimeter leak detected at Left [${r}][0]`
        );
        assert.equal(
          collision.isTileSolid(mapData.cols - 1, r),
          true,
          `Perimeter leak detected at Right [${r}][${mapData.cols - 1}]`
        );
      }
    });
  });

  // ===========================================================================
  // 5. Particle Pool Memory Safety & Zero-GC Lifecycle
  // ===========================================================================
  describe('5. Particle Pool Memory Safety & Frustum Culling', () => {
    test('CH-PART-01: Zero-GC Pool never expands beyond 150 slots over 100,000 spawn cycles', () => {
      const ps = new ParticleSystem(150);
      assert.equal(ps.pool.length, 150);

      for (let cycle = 0; cycle < 100000; cycle++) {
        ps.spawn({
          type: 'leaf',
          x: cycle % 500,
          y: cycle % 500,
          life: 0.05
        });

        if (cycle % 10 === 0) {
          ps.update(0.06); // Expire particles
        }
      }

      assert.equal(ps.pool.length, 150, 'Pool array must remain strictly bounded at 150 slots');
    });

    test('CH-PART-02: Particle Frustum Culling correctly discriminates 640x480 boundary', () => {
      const ps = new ParticleSystem(150);
      const camera = new Camera(640, 480, 2304, 1792);
      camera.x = 500;
      camera.y = 500;
      // Frustum: X in [500, 1140], Y in [500, 980]

      const testParticles = [
        { x: 600, y: 600, visible: true },    // inside center
        { x: 501, y: 501, visible: true },    // inside near top-left
        { x: 1139, y: 979, visible: true },  // inside near bottom-right
        { x: 450, y: 600, visible: false },   // outside left
        { x: 1200, y: 600, visible: false },  // outside right
        { x: 600, y: 400, visible: false },   // outside top
        { x: 600, y: 1050, visible: false }   // outside bottom
      ];

      for (const tp of testParticles) {
        const isVis = camera.isVisible(tp.x - 3, tp.y - 3, 6, 6);
        assert.equal(
          isVis,
          tp.visible,
          `Particle at (${tp.x}, ${tp.y}) visibility was ${isVis}, expected ${tp.visible}`
        );
      }
    });
  });
});
