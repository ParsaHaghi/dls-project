/**
 * Tier 2 Engine Tests: Adversarial Visual Effects, 2.5D Depth Sorting, Particle Pooling & Sprint Stress Suite (M1)
 * 
 * Empirical challenger test suite validating:
 *   1. 2.5D Depth sorting with identical baselines, negative positions, large entities, and rapid entity insertions/removals
 *   2. Particle pool stress testing with rapid spawn bursts (>150 particles), zero memory leaks, and recycling invariance
 *   3. Lighting halo calculations, radial gradient falloff points, lighter composite blending, and drop shadow bounds
 *   4. Player sprinting physics, diagonal normalization, and animation frame scaling under fluctuating deltaTimes
 *   5. Pathological deltaTimes, degenerate entity inputs, and headless rendering resilience
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine, Particle, ParticleSystem } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { NpcEntity } from '../../src/map/npc-entity.js';
import { createProceduralAtlas } from '../../src/map/procedural-atlas.js';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { TILE_SIZE, TILE_TYPES, getTile } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('Tier 2: Adversarial Visual Effects, Depth Sorting, Particle Pooling & Sprint Stress Suite', () => {

  // ===========================================================================
  // 1. 2.5D Depth Sorting Adversarial Stress Tests
  // ===========================================================================
  describe('1. 2.5D Depth Sorting Stress & Adversarial Edge Cases', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
    });

    test('TC-ADV-DEPTH-01: Identical baseline Y values strictly break ties by X ascending, then ID ascending', () => {
      // Create 30 NPCs sharing the EXACT same baseline Y = 300 (y = 268, height = 32)
      const npcs = [];
      for (let i = 0; i < 30; i++) {
        const xPos = 200 + (i % 5) * 40; // 5 distinct X positions (6 NPCs at each X position)
        npcs.push(new NpcEntity({
          id: `npc_tie_${String(i).padStart(3, '0')}`,
          x: xPos,
          y: 268,
          width: 32,
          height: 32,
          sprite: 'schmidt'
        }));
      }

      engine.npcs = npcs;
      engine.setPlayerPosition(200, 268, 'down'); // Player also at baseline 300

      const { startCol, endCol, startRow, endRow } = engine.camera.getVisibleTileRange(32);
      const renderables = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);

      // Verify all renderables in this cluster are collected
      const cluster = renderables.filter(r => r.depthY === 300);
      assert.ok(cluster.length >= 30, `Expected at least 30 entities at depthY 300, got ${cluster.length}`);

      // Verify sorting order: depthY non-decreasing, then X non-decreasing, then ID lexicographically
      for (let i = 1; i < renderables.length; i++) {
        const prev = renderables[i - 1];
        const curr = renderables[i];

        if (prev.depthY === curr.depthY) {
          if (prev.x === curr.x) {
            const cmp = (prev.id || '').localeCompare(curr.id || '');
            assert.ok(
              cmp <= 0,
              `ID tie-breaking failed at index ${i}: prev ID '${prev.id}' vs curr ID '${curr.id}'`
            );
          } else {
            assert.ok(
              prev.x < curr.x,
              `X tie-breaking failed at index ${i}: prev X ${prev.x} vs curr X ${curr.x}`
            );
          }
        } else {
          assert.ok(
            prev.depthY < curr.depthY,
            `DepthY ordering failed at index ${i}: prev depthY ${prev.depthY} vs curr depthY ${curr.depthY}`
          );
        }
      }
    });

    test('TC-ADV-DEPTH-02: Entities with negative coordinates and negative baselines maintain strict sort integrity', () => {
      const npcs = [
        new NpcEntity({ id: 'npc_neg_far', x: -100, y: -200, width: 32, height: 32 }), // depthY = -168
        new NpcEntity({ id: 'npc_neg_mid', x: 50, y: -80, width: 32, height: 32 }),     // depthY = -48
        new NpcEntity({ id: 'npc_zero', x: 100, y: -32, width: 32, height: 32 }),       // depthY = 0
        new NpcEntity({ id: 'npc_pos', x: 150, y: 50, width: 32, height: 32 })          // depthY = 82
      ];

      // Custom camera positioned to view negative region
      engine.camera.x = -150;
      engine.camera.y = -250;
      engine.npcs = npcs;

      const renderables = engine._collectDepthSortedRenderables(0, 10, 0, 10, 32);

      // Verify monotonic ascending order of depthY
      for (let i = 1; i < renderables.length; i++) {
        assert.ok(
          renderables[i - 1].depthY <= renderables[i].depthY,
          `Negative depth sort violation: [${i - 1}] depthY=${renderables[i - 1].depthY} > [${i}] depthY=${renderables[i].depthY}`
        );
      }
    });

    test('TC-ADV-DEPTH-03: Large entities (height 96, 128) correctly sort behind/in-front based on ground baseline', () => {
      // Scenario: An obstacle prop at Row 5, Col 10 (X: 320, Y: 160, H: 32) -> baseline Y = 192
      const customMap = createDefaultMapData();
      customMap.layers.obstacle[5][10] = 32; // TREE_TRUNK_OAK (solid obstacle at Row 5, Col 10)
      engine.mapData = customMap;

      // Case A: Player is standing ABOVE prop baseline (Y = 150, H = 32 -> baseline = 182)
      // Visual: Player is standing BEHIND the prop (since 182 < 192). Prop must render AFTER player.
      engine.setPlayerPosition(320, 150, 'down');

      const { startCol, endCol, startRow, endRow } = engine.camera.getVisibleTileRange(32);
      const renderablesBehind = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);

      const playerBehind = renderablesBehind.find(r => r.isPlayer);
      const propBehind = renderablesBehind.find(r => r.isStandingProp && r.x === 10 * 32 && r.y === 5 * 32);

      assert.ok(playerBehind, 'Player must be found in renderables');
      assert.ok(propBehind, 'Prop must be found in renderables');

      assert.ok(
        renderablesBehind.indexOf(playerBehind) < renderablesBehind.indexOf(propBehind),
        `Player (depthY ${playerBehind.depthY}) must render BEFORE prop (depthY ${propBehind.depthY}) when standing behind`
      );

      // Case B: Player is standing BELOW prop baseline (Y = 180, H = 32 -> baseline = 212)
      // Visual: Player is standing IN FRONT OF the prop (since 212 > 192). Player must render AFTER prop.
      engine.setPlayerPosition(320, 180, 'down');
      const renderablesInFront = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);

      const playerInFront = renderablesInFront.find(r => r.isPlayer);
      const propInFront = renderablesInFront.find(r => r.isStandingProp && r.x === 10 * 32 && r.y === 5 * 32);

      assert.ok(playerInFront, 'Player must be found in renderables');
      assert.ok(propInFront, 'Prop must be found in renderables');

      assert.ok(
        renderablesInFront.indexOf(playerInFront) > renderablesInFront.indexOf(propInFront),
        `Player (depthY ${playerInFront.depthY}) must render AFTER prop (depthY ${propInFront.depthY}) when standing in front`
      );
    });

    test('TC-ADV-DEPTH-04: Rapid dynamic insertion, removal, and mutation of 500+ NPCs maintains 100% sort determinism', () => {
      const initialNpcs = [];
      for (let i = 0; i < 500; i++) {
        initialNpcs.push(new NpcEntity({
          id: `npc_dynamic_${i}`,
          x: (i * 17) % (WORLD_WIDTH - 64),
          y: (i * 23) % (WORLD_HEIGHT - 64),
          width: 32,
          height: 32
        }));
      }

      engine.npcs = initialNpcs;

      // Simulate 100 frames of dynamic entity churn: adding, deleting, repositioning
      const ctx = createMockCanvasContext2D(640, 480);

      for (let frame = 0; frame < 100; frame++) {
        // Randomly reposition 50 NPCs
        for (let j = 0; j < 50; j++) {
          const idx = (frame * 5 + j) % engine.npcs.length;
          engine.npcs[idx].x = (engine.npcs[idx].x + 5) % (WORLD_WIDTH - 64);
          engine.npcs[idx].y = (engine.npcs[idx].y + 7) % (WORLD_HEIGHT - 64);
        }

        // Dynamically add 10 new NPCs
        if (frame % 5 === 0) {
          engine.npcs.push(new NpcEntity({
            id: `npc_spawn_f${frame}_${engine.npcs.length}`,
            x: 200 + (frame * 10) % 300,
            y: 200 + (frame * 15) % 300
          }));
        }

        // Remove 5 NPCs
        if (frame % 10 === 0 && engine.npcs.length > 50) {
          engine.npcs.splice(0, 5);
        }

        // Collect and verify depth sort
        const { startCol, endCol, startRow, endRow } = engine.camera.getVisibleTileRange(32);
        const renderables = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);

        // Verify sorted invariant
        for (let k = 1; k < renderables.length; k++) {
          assert.ok(
            renderables[k - 1].depthY <= renderables[k].depthY,
            `Depth sort invariant broken at frame ${frame}, index ${k}`
          );
        }

        // Render scene to mock canvas
        ctx.clearDrawCalls();
        assert.doesNotThrow(() => {
          engine.render(ctx, null);
        });
      }
    });

    test('TC-ADV-DEPTH-05: Entities with null, undefined, or empty string IDs do not cause sort comparison crashes', () => {
      const corruptNpcs = [
        new NpcEntity({ id: null, x: 200, y: 200 }),
        new NpcEntity({ id: undefined, x: 200, y: 200 }),
        new NpcEntity({ id: '', x: 200, y: 200 }),
        new NpcEntity({ id: 'valid_npc', x: 200, y: 200 })
      ];

      engine.npcs = corruptNpcs;
      engine.setPlayerPosition(200, 200, 'down');

      const { startCol, endCol, startRow, endRow } = engine.camera.getVisibleTileRange(32);

      assert.doesNotThrow(() => {
        const renderables = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);
        assert.ok(renderables.length >= 4);
      }, 'Depth sorting must handle null/undefined IDs safely');
    });
  });

  // ===========================================================================
  // 2. Particle Pool Saturation & Stress Tests
  // ===========================================================================
  describe('2. Particle Pool Saturation, Burst & Memory Safety Stress', () => {
    test('TC-ADV-PART-01: Rapid spawn bursts (>150 particles) gracefully reject overflow without exceptions or pool expansion', () => {
      const ps = new ParticleSystem(150);
      assert.equal(ps.pool.length, 150);
      assert.equal(ps.activeCount, 0);

      // Burst spawn 500 particles in a single synchronous burst
      const spawned = [];
      for (let i = 0; i < 500; i++) {
        const p = ps.spawn({
          type: i % 2 === 0 ? 'leaf' : 'smoke',
          x: 100 + i,
          y: 100 + i,
          life: 2.0
        });
        spawned.push(p);
      }

      // First 150 should be valid active Particle instances
      for (let i = 0; i < 150; i++) {
        assert.ok(spawned[i] instanceof Particle, `Particle ${i} must be an active Particle instance`);
        assert.equal(spawned[i].active, true);
      }

      // 151 through 500 must all be strictly null (graceful overflow drop)
      for (let i = 150; i < 500; i++) {
        assert.equal(spawned[i], null, `Particle ${i} beyond pool capacity must be null`);
      }

      assert.equal(ps.pool.length, 150, 'Pool length must remain strictly 150');
      assert.equal(ps.activeCount, 150, 'Active count must be capped at 150');
    });

    test('TC-ADV-PART-02: Zero-GC memory invariance under 10,000 continuous spawn-decay-recycle steps', () => {
      const ps = new ParticleSystem(150);

      // Snapshot the exact reference identities of the 150 pool objects
      const originalObjectReferences = [...ps.pool];
      assert.equal(originalObjectReferences.length, 150);

      let seed = 42;
      function pseudoRandom() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      }

      // Run 10,000 steps of stochastic particle churning
      for (let step = 0; step < 10000; step++) {
        // Randomly spawn between 1 and 20 particles
        const spawnCount = Math.floor(pseudoRandom() * 20);
        for (let s = 0; s < spawnCount; s++) {
          const typeChoice = pseudoRandom();
          const pType = typeChoice < 0.33 ? 'leaf' : (typeChoice < 0.66 ? 'smoke' : 'ripple');
          ps.spawn({
            type: pType,
            x: 200 + pseudoRandom() * 400,
            y: 200 + pseudoRandom() * 400,
            life: 0.02 + pseudoRandom() * 0.1, // Fast decay: 20ms to 120ms
            vx: (pseudoRandom() - 0.5) * 50,
            vy: (pseudoRandom() - 0.5) * 50
          });
        }

        // Advance simulation by variable dt
        const dt = 0.01 + pseudoRandom() * 0.03;
        ps.update(dt);

        assert.ok(ps.activeCount >= 0 && ps.activeCount <= 150, `activeCount out of bounds at step ${step}: ${ps.activeCount}`);
      }

      // Assert zero object reallocations: every single slot in ps.pool must be the EXACT original object reference
      assert.equal(ps.pool.length, 150, 'Pool size must remain exactly 150');
      for (let i = 0; i < 150; i++) {
        assert.equal(
          ps.pool[i],
          originalObjectReferences[i],
          `Pool object identity changed at slot ${i}! Memory leak / garbage collection detected.`
        );
      }
    });

    test('TC-ADV-PART-03: Slot recycling cleanly sanitizes particle properties across different particle types', () => {
      const ps = new ParticleSystem(1); // 1-slot pool for surgical inspection

      // 1. Spawn Leaf with distinct sway & rotation
      const leaf = ps.spawn({
        type: 'leaf',
        x: 111,
        y: 222,
        life: 0.05,
        swayAmp: 25,
        swaySpeed: 4.5,
        rotationSpeed: 3.14
      });
      assert.equal(leaf.type, 'leaf');
      assert.equal(leaf.swayAmp, 25);
      assert.equal(leaf.rotationSpeed, 3.14);

      // Expire the leaf
      ps.update(0.1);
      assert.equal(leaf.active, false);
      assert.equal(ps.activeCount, 0);

      // 2. Reuse the exact same slot to spawn Smoke
      const smoke = ps.spawn({
        type: 'smoke',
        x: 333,
        y: 444,
        life: 0.05,
        vy: -20
      });
      assert.equal(smoke, leaf, 'Smoke must reuse the exact same memory slot');
      assert.equal(smoke.type, 'smoke');
      assert.equal(smoke.x, 333);
      assert.equal(smoke.y, 444);
      assert.equal(smoke.swayAmp, 0, 'Sway amplitude from previous leaf must be reset to 0');
      assert.equal(smoke.rotationSpeed, 0, 'Rotation speed from previous leaf must be reset to 0');
      assert.equal(smoke.age, 0, 'Age must reset to 0');

      // Expire smoke
      ps.update(0.1);
      assert.equal(smoke.active, false);

      // 3. Reuse slot for Ripple
      const ripple = ps.spawn({
        type: 'ripple',
        x: 555,
        y: 666,
        life: 1.0
      });
      assert.equal(ripple.type, 'ripple');
      assert.equal(ripple.x, 555);
      assert.equal(ripple.y, 666);
    });

    test('TC-ADV-PART-04: Ambient engine emitters run 5,000 updates without memory accumulation or NaN drift', () => {
      const engine = new MapEngine();

      for (let i = 0; i < 5000; i++) {
        engine.update(0.016, { x: 0, y: 0 }, false);
      }

      assert.equal(engine.particleSystem.pool.length, 150);
      assert.ok(engine.particleSystem.activeCount <= 150);

      // Check all particles for numerical sanity
      for (const p of engine.particleSystem.pool) {
        assert.ok(Number.isFinite(p.x), 'Particle X must be finite');
        assert.ok(Number.isFinite(p.y), 'Particle Y must be finite');
        assert.ok(Number.isFinite(p.life), 'Particle life must be finite');
        assert.ok(Number.isFinite(p.alpha), 'Particle alpha must be finite');
      }
    });
  });

  // ===========================================================================
  // 3. Lighting Halos & Drop Shadows Precision Tests
  // ===========================================================================
  describe('3. Lighting Halos, Radial Gradient Falloff & Drop Shadow Precision', () => {
    let engine;
    let ctx;

    beforeEach(() => {
      engine = new MapEngine();
      ctx = createMockCanvasContext2D(640, 480);
    });

    test('TC-ADV-LIGHT-01: Street lamp radial gradients specify 4 precise falloff stops (0.0 -> 0.3 -> 0.7 -> 1.0)', () => {
      // Place a street lamp at tile (5, 5) -> World (160, 160)
      engine.mapData.layers.obstacle[5][5] = 37; // LAMP_POST_IRON
      engine._cachedLightSources = engine._collectLightSources();

      engine.camera.follow(160, 160, true);
      engine.render(ctx, null);

      const radialGradients = ctx.drawCalls.filter(c => c.op === 'createRadialGradient');
      assert.ok(radialGradients.length > 0, 'Must create radial gradient for visible street lamp');

      const grad = radialGradients.find(g => g.r1 === 72) || radialGradients[0];
      assert.equal(grad.r0, 0, 'Inner radius must be 0');
      assert.equal(grad.r1, 72, 'Outer radius must match default lamp radius 72px');

      // Verify all 4 stops
      const stops = grad.stops;
      assert.equal(stops.length, 4, 'Must define exactly 4 gradient falloff stops');

      // Stop 0: Core warm glow (0.45 alpha)
      assert.equal(stops[0].offset, 0.0);
      assert.ok(stops[0].color.includes('254, 240, 138') && stops[0].color.includes('0.45'));

      // Stop 1: Mid-core halo (0.25 alpha)
      assert.equal(stops[1].offset, 0.3);
      assert.ok(stops[1].color.includes('251, 191, 36') && stops[1].color.includes('0.25'));

      // Stop 2: Outer corona (0.08 alpha)
      assert.equal(stops[2].offset, 0.7);
      assert.ok(stops[2].color.includes('245, 158, 11') && stops[2].color.includes('0.08'));

      // Stop 3: Zero-alpha boundary falloff
      assert.equal(stops[3].offset, 1.0);
      assert.ok(stops[3].color.includes('0.00'));
    });

    test('TC-ADV-LIGHT-02: Lighting overlay sets globalCompositeOperation to lighter and restores safely', () => {
      engine.mapData.layers.obstacle[5][5] = 37;
      engine._cachedLightSources = engine._collectLightSources();
      engine.camera.follow(160, 160, true);

      ctx.globalCompositeOperation = 'source-over';
      engine.render(ctx, null);

      // Verify that 'lighter' was activated during halo drawing
      const gcoSets = ctx.drawCalls.filter(c => c.op === 'setGlobalCompositeOperation');
      const hasLighter = gcoSets.some(c => c.value === 'lighter');
      assert.equal(hasLighter, true, "globalCompositeOperation must be set to 'lighter' for additive lighting");

      // Verify context state is restored back after render
      assert.equal(ctx.globalCompositeOperation, 'source-over', 'Context GCO must be restored to source-over');
    });

    test('TC-ADV-LIGHT-03: Light sources outside camera viewport + radius are strictly frustum culled', () => {
      // Create two lamps: one on-screen at (200, 200), one far off-screen at (2000, 1500)
      engine.mapData.lightSources = [
        { x: 200, y: 200, radius: 72, color: '#fef08a' },
        { x: 2000, y: 1500, radius: 72, color: '#fef08a' }
      ];

      engine.camera.x = 0;
      engine.camera.y = 0; // Viewport: X [0..640], Y [0..480]

      ctx.clearDrawCalls();
      engine._renderLightingOverlay(ctx, engine.camera);

      const radialGrads = ctx.drawCalls.filter(c => c.op === 'createRadialGradient');
      assert.equal(radialGrads.length, 1, 'Only the on-screen light source should be rendered');

      // Check coordinates of rendered light: (200 + 16, 200 + 8) -> (216, 208)
      assert.equal(radialGrads[0].x0, 216);
      assert.equal(radialGrads[0].y0, 208);
    });

    test('TC-ADV-SHADOW-01: Actor drop shadows render translucent ellipses at exact contact baseline', () => {
      engine.setPlayerPosition(300, 400, 'down');
      engine.camera.x = 0;
      engine.camera.y = 0;

      ctx.clearDrawCalls();
      engine.render(ctx, null);

      // Find drop shadow calls
      const ellipseCalls = ctx.drawCalls.filter(c => c.op === 'ellipse');
      assert.ok(ellipseCalls.length > 0, 'Must render elliptical drop shadows');

      // Player shadow: x = 300 + 16 = 316, y = 400 + 32 - 3 = 429
      const playerShadow = ellipseCalls.find(c => c.x === 316 && c.y === 429);
      assert.ok(playerShadow, 'Player drop shadow must be positioned at (316, 429)');
      assert.equal(playerShadow.radiusX, 9, 'Player shadow radiusX must be 9');
      assert.equal(playerShadow.radiusY, 3.5, 'Player shadow radiusY must be 3.5');
    });

    test('TC-ADV-SHADOW-02: Standing obstacle props utilize custom tile shadow radii (e.g. tree shadowRadiusX: 20)', () => {
      const customMap = createDefaultMapData();
      // Place TREE_TRUNK_OAK (Tile ID 32) at Row 8, Col 8 (X: 256, Y: 256)
      customMap.layers.obstacle[8][8] = 32;
      engine.mapData = customMap;

      engine.camera.x = 0;
      engine.camera.y = 0;

      ctx.clearDrawCalls();
      engine.render(ctx, null);

      const treeTileDef = getTile(32);
      assert.ok(treeTileDef.shadowRadiusX, 'Tile 32 must define shadowRadiusX');

      const ellipseCalls = ctx.drawCalls.filter(c => c.op === 'ellipse');
      const targetPropShadow = ellipseCalls.find(c => c.x === (256 + 16) && c.y === (256 + 32 - 3));
      assert.ok(targetPropShadow, 'Must find standing prop shadow at world coordinates (272, 285)');
      assert.equal(targetPropShadow.radiusX, treeTileDef.shadowRadiusX, `Prop shadow radiusX must equal ${treeTileDef.shadowRadiusX}`);
      assert.equal(targetPropShadow.radiusY, treeTileDef.shadowRadiusY || 4, `Prop shadow radiusY must equal ${treeTileDef.shadowRadiusY}`);
    });
  });

  // ===========================================================================
  // 4. Sprinting Physics & Delta Scaling Stress Tests
  // ===========================================================================
  describe('4. Player Sprinting Physics, Diagonal Math & Animation Delta Scaling', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
    });

    test('TC-ADV-SPRINT-01: Sprint velocity toggle guarantees 1.8x speed boost (216 px/s vs 120 px/s)', () => {
      engine.setPlayerPosition(500, 500, 'right');

      // 1. Walk 100ms
      engine.setSprint(false);
      engine.update(0.1, { x: 1, y: 0 }, false);
      const walkDelta = engine.player.x - 500;
      assert.ok(Math.abs(walkDelta - 12.0) < 0.001);

      // 2. Sprint 100ms
      engine.setPlayerPosition(500, 500, 'right');
      engine.setSprint(true);
      engine.update(0.1, { x: 1, y: 0 }, false);
      const sprintDelta = engine.player.x - 500;
      assert.ok(Math.abs(sprintDelta - 21.6) < 0.001);

      assert.ok(Math.abs((sprintDelta / walkDelta) - 1.8) < 0.001, 'Ratio must be exactly 1.8x');
    });

    test('TC-ADV-SPRINT-02: Diagonal sprinting normalized to 216 px/s total magnitude under fluctuating dt', () => {
      engine.setSprint(true);

      const deltaTimes = [0.005, 0.01667, 0.03333, 0.05, 0.08, 0.1];
      const expectedSpeed = 216.0;

      for (const dt of deltaTimes) {
        engine.setPlayerPosition(500, 500, 'down');
        // Diagonal input (1, 1)
        engine.update(dt, { x: 1, y: 1 }, false);

        const dx = engine.player.x - 500;
        const dy = engine.player.y - 500;
        const dist = Math.hypot(dx, dy);
        const actualSpeed = dist / dt;

        assert.ok(
          Math.abs(actualSpeed - expectedSpeed) < 0.01,
          `Diagonal sprint speed at dt=${dt} must be 216.0 px/s (got ${actualSpeed})`
        );
      }
    });

    test('TC-ADV-SPRINT-03: Animation pacing cycle under 5,000 stochastic frame delta times', () => {
      engine.setPlayerPosition(500, 500, 'down');
      engine.setSprint(true);

      let seed = 777;
      function nextDt() {
        seed = (seed * 16807) % 2147483647;
        // Jitter between 2ms and 95ms
        return 0.002 + (seed / 2147483647) * 0.093;
      }

      for (let step = 0; step < 5000; step++) {
        const dt = nextDt();
        engine.update(dt, { x: 1, y: 0 }, false);

        // animFrame must always be in { 0, 1, 2 }
        assert.ok(
          [0, 1, 2].includes(engine.player.animFrame),
          `Invalid animFrame ${engine.player.animFrame} at step ${step}`
        );
      }
    });

    test('TC-ADV-SPRINT-04: Sprint walk-cycle completes 1.765x faster than normal walk-cycle', () => {
      // Normal walk cycle duration = 4 frames * 0.150s = 0.600s
      // Sprint cycle duration = 4 frames * 0.085s = 0.340s
      // Speedup ratio = 0.600 / 0.340 ≈ 1.7647x

      // 1. Walk: simulate exactly 0.340s
      engine.setSprint(false);
      engine.setPlayerPosition(500, 500, 'right');
      engine.player.animTimer = 0;
      engine.update(0.1, { x: 1, y: 0 }, false);
      engine.update(0.1, { x: 1, y: 0 }, false);
      engine.update(0.1, { x: 1, y: 0 }, false);
      engine.update(0.04, { x: 1, y: 0 }, false); // total 0.34s

      // At 0.34s walk: cycle index = floor(0.34 / 0.15) = 2 -> [0, 1, 2, 1][2] = Frame 2 (only half-way)
      assert.equal(engine.player.animFrame, 2, 'At 0.34s walk, player is only midway through cycle');

      // 2. Sprint: simulate exactly 0.340s
      engine.setSprint(true);
      engine.setPlayerPosition(500, 500, 'right');
      engine.player.animTimer = 0;
      engine.update(0.085, { x: 1, y: 0 }, false); // 1
      engine.update(0.085, { x: 1, y: 0 }, false); // 2
      engine.update(0.085, { x: 1, y: 0 }, false); // 3 (index 3 -> frame 1)
      engine.update(0.085, { x: 1, y: 0 }, false); // 4 (index 4 -> wrap to index 0 -> frame 0)

      assert.equal(engine.player.animFrame, 0, 'At 0.34s sprint, player has completed a full 4-frame cycle');
    });

    test('TC-ADV-SPRINT-05: Instant idle stance reset and idle breathing accumulator when movement stops', () => {
      engine.setPlayerPosition(500, 500, 'right');
      engine.setSprint(true);

      // Move for 10 frames
      for (let i = 0; i < 10; i++) {
        engine.update(0.05, { x: 1, y: 0 }, false);
      }
      assert.equal(engine.player.isMoving, true);

      // Stop moving (input = { x: 0, y: 0 })
      engine.update(0.05, { x: 0, y: 0 }, false);
      assert.equal(engine.player.isMoving, false);
      assert.equal(engine.player.animFrame, 1, 'animFrame must immediately reset to neutral stance (1)');
      assert.equal(engine.player.animTimer, 0, 'animTimer must reset to 0');
      assert.ok(engine.player.idleTimer > 0, 'idleTimer must start accumulating');

      // Accumulate idle time for breathing bob
      for (let i = 0; i < 20; i++) {
        engine.update(0.05, { x: 0, y: 0 }, false);
      }
      assert.ok(engine.player.idleTimer >= 1.0, 'idleTimer should accumulate during idle');
    });
  });

  // ===========================================================================
  // 5. Corrupt Inputs, Lag Spikes & Headless Rendering
  // ===========================================================================
  describe('5. Pathological Inputs, Degenerate States & Headless Rendering', () => {
    let engine;

    beforeEach(() => {
      engine = new MapEngine();
    });

    test('TC-ADV-CORRUPT-01: Negative or massive deltaTimes are sanitized without state explosion', () => {
      engine.setPlayerPosition(500, 500, 'right');

      // 1. Negative dt (-10.0s) -> clamped to 0
      engine.update(-10.0, { x: 1, y: 0 }, false);
      assert.equal(engine.player.x, 500, 'Negative dt must not move player backward');

      // 2. Huge lag spike (dt = 100.0s) -> clamped to 0.1s max (21.6px in sprint)
      engine.setSprint(true);
      engine.update(100.0, { x: 1, y: 0 }, false);
      assert.ok(Math.abs(engine.player.x - 521.6) < 0.001, 'Huge dt must be clamped to 0.1s max displacement');
    });

    test('TC-ADV-CORRUPT-02: setPlayerPosition sanitizes NaN, null, and out-of-bounds coordinates', () => {
      // 1. NaN inputs
      engine.setPlayerPosition(NaN, NaN);
      assert.ok(Number.isFinite(engine.player.x), 'NaN X must fallback to finite value');
      assert.ok(Number.isFinite(engine.player.y), 'NaN Y must fallback to finite value');

      // 2. Out-of-bounds negative teleport
      engine.setPlayerPosition(-9999, -9999);
      assert.ok(engine.player.x >= -engine.player.hitbox.offsetX, 'Negative X must clamp to world bounds');
      assert.ok(engine.player.y >= -engine.player.hitbox.offsetY, 'Negative Y must clamp to world bounds');

      // 3. Out-of-bounds positive teleport
      engine.setPlayerPosition(99999, 99999);
      const maxX = (engine.mapData.widthInPixels || WORLD_WIDTH) - engine.player.hitbox.offsetX - engine.player.hitbox.width;
      assert.ok(engine.player.x <= maxX, 'Oversized X must clamp to world bounds');
    });

    test('TC-ADV-CORRUPT-03: Full render loop executes headlessly with null/stub atlas and mock canvas', () => {
      const ctx = createMockCanvasContext2D(640, 480);
      const proceduralAtlas = createProceduralAtlas();

      // Render with procedural atlas
      assert.doesNotThrow(() => {
        engine.render(ctx, proceduralAtlas);
      });

      // Render with null atlas
      assert.doesNotThrow(() => {
        engine.render(ctx, null);
      });

      // Render with null context (safe no-op)
      assert.doesNotThrow(() => {
        engine.render(null, proceduralAtlas);
      });
    });
  });
});
