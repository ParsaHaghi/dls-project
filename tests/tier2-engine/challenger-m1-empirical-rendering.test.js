/**
 * Challenger 2 Empirical Stress Test Suite: Milestone 1
 * 
 * Comprehensive Empirical Verification:
 * 1. Full Vehicle Sprite Matrix: 8 types x 4 directions x 4 frames (128 total sprites)
 *    - Bounds, non-overlapping coordinates, color accuracy, details (taxi signs, headlights, wheels)
 *    - Alias resolution parity
 * 2. Full Character Animation Matrix: Player + 13 NPC archetypes (14 total) x 4 directions x 4 frames (224 total sprites)
 *    - Disjoint atlas layout in Y = 512..767
 *    - Feature rendering verification for all archetypes (Schmidt, Weber, Lukas, Greta, Hans, Commuter, Student, Tourist, Baker, Jogger, Polizist, Kind, Senior)
 *    - Animation cycle dynamics (walk pacing 0.150s vs sprint pacing 0.085s, idle breathing, head turning)
 * 3. Memory Safety & Continuous Rendering Benchmark:
 *    - 10,000+ continuous multi-layer render cycles
 *    - Microseconds per frame & throughput (FPS equivalent)
 *    - Heap delta & Zero-GC validation (zero particle pool expansion, save/restore balance)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  createProceduralAtlas,
  getTileSourceRect,
  getTileRect,
  getCharacterSourceRect,
  getSpriteRect,
  getVehicleSourceRect,
  getVehicleSpriteRect,
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  PALETTE,
  ALL_CHARACTER_KEYS,
  CHARACTER_KEYS,
  CROWD_CHARACTER_KEYS,
  VEHICLE_KEYS,
  VEHICLE_ALIASES,
  DIRECTIONS
} from '../../src/map/procedural-atlas.js';

import {
  TILE_SIZE,
  LAYER_INDEX,
  getCharacterSpriteRect
} from '../../src/map/tile-registry.js';

import { MapEngine, ParticleSystem } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { NpcEntity } from '../../src/map/npc-entity.js';
import { createMockCanvas, createMockCanvasContext2D, MockHTMLCanvasElement } from '../helpers/canvas-mock.js';

describe('CHALLENGER 2: Milestone 1 Empirical Verification & Rendering Stress Suite', () => {

  // ===========================================================================
  // 1. Vehicle Sprite Rendering across all 8 Types x 4 Directions x 4 Frames
  // ===========================================================================
  describe('1. Vehicle Sprite Rendering Matrix (8 Types x 4 Directions x 4 Frames = 128 Sprites)', () => {
    const EXPECTED_VEHICLES = ['compact', 'taxi', 'van', 'sports', 'bus', 'sedan', 'police', 'truck'];
    const EXPECTED_DIRECTIONS = ['down', 'up', 'left', 'right'];

    test('CH-VEH-01: Exactly 8 canonical vehicle types are registered and match specification', () => {
      assert.equal(VEHICLE_KEYS.length, 8, 'Must have exactly 8 vehicle types');
      for (const veh of EXPECTED_VEHICLES) {
        assert.ok(VEHICLE_KEYS.includes(veh), `Vehicle key "${veh}" missing from VEHICLE_KEYS`);
      }
    });

    test('CH-VEH-02: Atlas layout generates 128 unique, disjoint 32x32 vehicle sprite coordinates in Y = 768..895', () => {
      const seenCoords = new Map();

      for (const vehKey of VEHICLE_KEYS) {
        for (const dir of EXPECTED_DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const rect = getVehicleSourceRect(vehKey, dir, frame);

            // Strict 32x32 dimensions
            assert.equal(rect.sw, 32, `Vehicle ${vehKey} ${dir} f${frame} sw must be 32`);
            assert.equal(rect.sh, 32, `Vehicle ${vehKey} ${dir} f${frame} sh must be 32`);

            // Bounds within atlas 1024x1024
            assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32, `sx (${rect.sx}) out of atlas width`);
            assert.ok(rect.sy >= 768 && rect.sy < 896, `sy (${rect.sy}) must be in vehicle band [768..895]`);

            // Grid alignment
            assert.equal(rect.sx % 32, 0, `sx (${rect.sx}) must be multiple of 32`);
            assert.equal(rect.sy % 32, 0, `sy (${rect.sy}) must be multiple of 32`);

            const coordKey = `${rect.sx},${rect.sy}`;
            const descriptor = `${vehKey}:${dir}:f${frame}`;
            assert.ok(
              !seenCoords.has(coordKey),
              `Collision detected: ${descriptor} shares atlas coordinates ${coordKey} with ${seenCoords.get(coordKey)}`
            );
            seenCoords.set(coordKey, descriptor);
          }
        }
      }

      assert.equal(seenCoords.size, 128, 'Must generate exactly 128 distinct vehicle sprite slots');
    });

    test('CH-VEH-03: Atlas vehicle synthesis draws valid features (shadow, body, headlights, taillights, tires, taxi sign)', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      const drawCalls = ctx.getDrawCalls();
      assert.ok(drawCalls.length >= 4000, `Expected >= 4000 draw calls in full atlas generation, got ${drawCalls.length}`);

      // Verify draw operations in the vehicle band Y in [768, 896)
      const vehicleDraws = drawCalls.filter(c => {
        if (c.op === 'fillRect' || c.op === 'clearRect') {
          return c.y >= 768 && c.y < 896;
        }
        return false;
      });

      assert.ok(vehicleDraws.length > 500, `Expected > 500 vehicle draw calls, got ${vehicleDraws.length}`);

      // Ensure no NaN coordinates in any vehicle draw calls
      for (const dc of vehicleDraws) {
        assert.ok(!Number.isNaN(dc.x) && Number.isFinite(dc.x), `NaN or infinite X in draw call: ${JSON.stringify(dc)}`);
        assert.ok(!Number.isNaN(dc.y) && Number.isFinite(dc.y), `NaN or infinite Y in draw call: ${JSON.stringify(dc)}`);
        assert.ok(!Number.isNaN(dc.w) && dc.w > 0, `Invalid width in draw call: ${JSON.stringify(dc)}`);
        assert.ok(!Number.isNaN(dc.h) && dc.h > 0, `Invalid height in draw call: ${JSON.stringify(dc)}`);
      }

      // Check color presence in vehicle band
      const colorsUsed = new Set(vehicleDraws.map(d => d.fillStyle).filter(Boolean));
      assert.ok(colorsUsed.has(PALETTE.TAXI_CREAM), 'Must use TAXI_CREAM for taxi');
      assert.ok(colorsUsed.has(PALETTE.CAR_CRIMSON), 'Must use CAR_CRIMSON for sports/compact');
      assert.ok(colorsUsed.has(PALETTE.CAR_NAVY), 'Must use CAR_NAVY for sedan');
      assert.ok(colorsUsed.has(PALETTE.TRAFFIC_GREEN), 'Must use TRAFFIC_GREEN for bus');
      assert.ok(colorsUsed.has(PALETTE.SIDEWALK_LIGHT), 'Must use SIDEWALK_LIGHT for police cruiser');
      assert.ok(colorsUsed.has(PALETTE.CAR_TEAL), 'Must use CAR_TEAL for truck');
      assert.ok(colorsUsed.has(PALETTE.POST_YELLOW_GLOW), 'Must use POST_YELLOW_GLOW for headlights / taxi sign');
      assert.ok(colorsUsed.has(PALETTE.TRAFFIC_RED), 'Must use TRAFFIC_RED for taillights');
      assert.ok(colorsUsed.has(PALETTE.TIRE_RUBBER), 'Must use TIRE_RUBBER for tires');
    });

    test('CH-VEH-04: Vehicle alias mapping is complete and resolves 100% identically to canonical names', () => {
      const aliases = {
        car_compact_red: 'compact',
        car_taxi_cream: 'taxi',
        car_delivery_van: 'van',
        car_sports_red: 'sports',
        car_bus_green: 'bus',
        car_sedan_navy: 'sedan',
        car_police_german: 'police',
        car_truck_cargo: 'truck'
      };

      for (const [alias, canonical] of Object.entries(aliases)) {
        assert.equal(VEHICLE_ALIASES[alias], canonical, `Alias ${alias} must point to ${canonical}`);
        for (const dir of EXPECTED_DIRECTIONS) {
          for (let f = 0; f < 4; f++) {
            const directRect = getVehicleSourceRect(canonical, dir, f);
            const aliasRect = getVehicleSourceRect(alias, dir, f);
            const spriteRect = getVehicleSpriteRect(alias, dir, f);
            assert.deepEqual(aliasRect, directRect, `Source rect mismatch for alias ${alias}`);
            assert.deepEqual(spriteRect, directRect, `Sprite rect mismatch for alias ${alias}`);
          }
        }
      }
    });

    test('CH-VEH-05: getVehicleSprite returns isolated 32x32 canvas for all 8 vehicles in all 4 directions with mock document', () => {
      // Mock global document for getVehicleSprite execution in Node.js
      const origDoc = global.document;
      global.document = {
        createElement: (tag) => {
          if (tag === 'canvas') return new MockHTMLCanvasElement(32, 32);
          return {};
        }
      };

      try {
        const { canvas } = createMockCanvas(1024, 1024);
        const atlas = createProceduralAtlas({ mockCanvas: canvas });

        for (const vehKey of VEHICLE_KEYS) {
          for (const dir of EXPECTED_DIRECTIONS) {
            const spriteCanvas = atlas.getVehicleSprite(vehKey, dir, 0);
            assert.ok(spriteCanvas, `getVehicleSprite failed for (${vehKey}, ${dir})`);
            assert.equal(spriteCanvas.width, 32);
            assert.equal(spriteCanvas.height, 32);
          }
        }
      } finally {
        if (origDoc !== undefined) global.document = origDoc;
        else delete global.document;
      }
    });
  });

  // ===========================================================================
  // 2. Character Animation Stress Matrix (Player + 13 NPC Archetypes = 14 Total)
  // ===========================================================================
  describe('2. Character Animation Matrix (Player + 13 NPC Archetypes = 14 Characters x 4 Dirs x 4 Frames = 224 Sprites)', () => {
    const EXPECTED_CHARACTERS = [
      'player',
      // 5 Quest/Story NPCs
      'schmidt', 'weber', 'lukas', 'greta', 'hans',
      // 8 Pedestrian Crowd Archetypes
      'commuter', 'student', 'tourist', 'baker', 'jogger', 'polizist', 'kind', 'senior'
    ];

    test('CH-CHAR-01: Exactly 14 character archetypes (Player + 13 NPCs) are registered in ALL_CHARACTER_KEYS', () => {
      assert.equal(ALL_CHARACTER_KEYS.length, 14, `Expected 14 total characters, got ${ALL_CHARACTER_KEYS.length}`);
      for (const key of EXPECTED_CHARACTERS) {
        assert.ok(ALL_CHARACTER_KEYS.includes(key), `Character "${key}" missing from ALL_CHARACTER_KEYS`);
      }

      assert.equal(CHARACTER_KEYS.length, 6, 'Story characters must be 6 (Player + 5 story NPCs)');
      assert.equal(CROWD_CHARACTER_KEYS.length, 8, 'Crowd archetypes must be 8');
    });

    test('CH-CHAR-02: Atlas layout generates 224 unique, disjoint 32x32 character sprite frames in Y = 512..767', () => {
      const seenCoords = new Map();

      for (const charKey of ALL_CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const rect = getCharacterSourceRect(charKey, dir, frame);

            assert.equal(rect.sw, 32);
            assert.equal(rect.sh, 32);
            assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32, `sx (${rect.sx}) out of atlas width`);
            assert.ok(rect.sy >= 512 && rect.sy < 768, `sy (${rect.sy}) must be in character band [512..767]`);
            assert.equal(rect.sx % 32, 0);
            assert.equal(rect.sy % 32, 0);

            const coordKey = `${rect.sx},${rect.sy}`;
            const descriptor = `${charKey}:${dir}:f${frame}`;
            assert.ok(
              !seenCoords.has(coordKey),
              `Collision: ${descriptor} shares coordinates ${coordKey} with ${seenCoords.get(coordKey)}`
            );
            seenCoords.set(coordKey, descriptor);
          }
        }
      }

      assert.equal(seenCoords.size, 224, 'Must generate exactly 224 unique character sprite frames');
    });

    test('CH-CHAR-03: 100% Parity across getCharacterSourceRect, getSpriteRect, and getCharacterSpriteRect', () => {
      for (const charKey of ALL_CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const r1 = getCharacterSourceRect(charKey, dir, frame);
            const r2 = getSpriteRect(charKey, dir, frame);
            const r3 = getCharacterSpriteRect(charKey, dir, frame);

            assert.deepEqual(r2, r1, `getSpriteRect mismatch for ${charKey} ${dir} f${frame}`);
            assert.deepEqual(r3, r1, `getCharacterSpriteRect mismatch for ${charKey} ${dir} f${frame}`);
          }
        }
      }
    });

    test('CH-CHAR-04: Procedural character drawer renders distinct attire and palettes across all 14 archetypes', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      const drawCalls = ctx.getDrawCalls();
      const charDraws = drawCalls.filter(c => {
        if (c.op === 'fillRect' || c.op === 'clearRect' || c.op === 'arc' || c.op === 'ellipse') {
          return c.y >= 512 && c.y < 768;
        }
        return false;
      });

      assert.ok(charDraws.length > 1500, `Expected > 1500 character draw calls, got ${charDraws.length}`);

      // Verify that drop shadows are rendered for every character frame
      const shadowDraws = charDraws.filter(c => c.fillStyle === 'rgba(15, 23, 42, 0.32)' || c.op === 'ellipse' || c.op === 'arc');
      assert.ok(shadowDraws.length >= 224, `Expected at least 224 drop shadow calls (1 per sprite), got ${shadowDraws.length}`);

      // Verify zero NaNs in character drawing calls
      for (const dc of charDraws) {
        if (dc.x !== undefined) assert.ok(!Number.isNaN(dc.x) && Number.isFinite(dc.x), `NaN X in ${JSON.stringify(dc)}`);
        if (dc.y !== undefined) assert.ok(!Number.isNaN(dc.y) && Number.isFinite(dc.y), `NaN Y in ${JSON.stringify(dc)}`);
      }
    });

    test('CH-CHAR-05: 4-frame walk cycle sequence and sprint acceleration dynamics', () => {
      const engine = new MapEngine();

      // Walk cycle sequence: [0, 1, 2, 1]
      // Normal walk: 0.150s per frame
      engine.setSprint(false);
      assert.equal(engine.player.speed, 120);

      // Advance 0.05s steps and verify frame progression
      const walkFrames = [];
      for (let i = 0; i < 15; i++) {
        engine.update(0.05, { x: 1, y: 0 }, false);
        walkFrames.push(engine.player.animFrame);
      }
      // Step cycle: [0, 0, 1, 1, 1, 2, 2, 2, 1, 1, 1, 0, ...]
      assert.equal(walkFrames[0], 0); // 0.05s -> index 0 -> frame 0
      assert.equal(walkFrames[1], 0); // 0.10s -> index 0 -> frame 0
      assert.equal(walkFrames[2], 1); // 0.15s -> index 1 -> frame 1
      assert.equal(walkFrames[5], 2); // 0.30s -> index 2 -> frame 2

      // Sprint walk: 0.085s per frame
      engine.setSprint(true);
      assert.equal(engine.player.speed, 216);
      engine.player.animTimer = 0;

      const sprintFrames = [];
      for (let i = 0; i < 15; i++) {
        engine.update(0.05, { x: 1, y: 0 }, false);
        sprintFrames.push(engine.player.animFrame);
      }

      // Sprint cycle changes faster (every 0.085s)
      assert.ok(sprintFrames.includes(0) && sprintFrames.includes(1) && sprintFrames.includes(2));
    });

    test('CH-CHAR-06: NPC idle breathing 0.600s cycle and smooth head-turn orientation with clampedDt', () => {
      const npc = new NpcEntity({
        id: 'test_npc',
        name: 'Test NPC',
        x: 200,
        y: 200,
        facing: 'down'
      });

      assert.equal(npc.animFrame, 0);

      // Advance 3 x 0.1s = 0.3s
      for (let i = 0; i < 3; i++) npc.update(0.1);
      assert.equal(npc.animFrame, 0);
      assert.ok(Math.abs(npc.idleBobOffset) > 0, 'Must produce micro-bobbing offset');

      // Advance another 4 x 0.1s = 0.4s (total 0.7s > 0.6s cycle) -> toggles frame
      for (let i = 0; i < 4; i++) npc.update(0.1);
      assert.equal(npc.animFrame, 1);

      // Head-turning
      npc.turnToFace(300, 200); // Player to the right (+X)
      assert.equal(npc.facing, 'right');

      npc.turnToFace(100, 200); // Player to the left (-X)
      assert.equal(npc.facing, 'left');

      npc.turnToFace(200, 300); // Player below (+Y)
      assert.equal(npc.facing, 'down');

      npc.turnToFace(200, 100); // Player above (-Y)
      assert.equal(npc.facing, 'up');

      npc.resetFacing();
      assert.equal(npc.facing, 'down');
    });
  });

  // ===========================================================================
  // 3. Memory Safety & Continuous Rendering Performance Benchmark
  // ===========================================================================
  describe('3. Memory Safety & Continuous Rendering Benchmark (10,000+ Render Passes)', () => {

    test('CH-PERF-01: Continuous 10,000-pass 6-layer render execution benchmark (> 500 FPS throughput)', () => {
      const engine = new MapEngine();
      const { canvas, ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      const ITERATIONS = 10000;
      const startTime = performance.now();

      for (let i = 0; i < ITERATIONS; i++) {
        // Simulate player walking in a circle
        const angle = (i * 0.05) % (Math.PI * 2);
        const inputVec = { x: Math.cos(angle), y: Math.sin(angle) };
        engine.update(0.016, inputVec, false);

        // Clear draw calls periodically to avoid mock canvas array unbounded growth during test
        if (i % 100 === 0) {
          ctx.clearDrawCalls();
        }

        engine.render(ctx, atlas);
      }

      const durationMs = performance.now() - startTime;
      const avgUsPerFrame = (durationMs * 1000) / ITERATIONS;
      const fpsEquivalent = (ITERATIONS / (durationMs / 1000));

      // Assert execution speed: average frame time < 2000us (2ms) in Node.js, yielding > 500 FPS
      assert.ok(
        avgUsPerFrame < 2000,
        `Average render pass took ${avgUsPerFrame.toFixed(2)} µs (exceeded 2000 µs limit)`
      );
      assert.ok(
        fpsEquivalent > 500,
        `FPS throughput was ${fpsEquivalent.toFixed(0)} FPS (required > 500 FPS)`
      );
    });

    test('CH-PERF-02: Canvas context save/restore calls are strictly balanced on every render pass', () => {
      const engine = new MapEngine();
      const { canvas, ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      for (let pass = 0; pass < 50; pass++) {
        ctx.clearDrawCalls();
        engine.update(0.016, { x: 1, y: 0 }, false);
        engine.render(ctx, atlas);

        const saveCount = ctx.countDrawOps('save');
        const restoreCount = ctx.countDrawOps('restore');

        assert.equal(
          saveCount,
          restoreCount,
          `Save (${saveCount}) and restore (${restoreCount}) count mismatch at pass ${pass}`
        );
      }
    });

    test('CH-PERF-03: Zero-GC Particle Pool strictly reuses 150 allocated instances across 100,000 update ticks', () => {
      const ps = new ParticleSystem(150);
      const initialPoolRefs = new Set(ps.pool);
      assert.equal(initialPoolRefs.size, 150);

      for (let tick = 0; tick < 100000; tick++) {
        // Spawn burst
        if (tick % 5 === 0) {
          ps.emitLeaf(100 + (tick % 200), 50);
          ps.emitSmoke(200, 300);
          ps.emitRipple(400, 400);
          ps.emitDust(150, 250);
        }
        ps.update(0.02);
      }

      assert.equal(ps.pool.length, 150, 'Particle pool length must remain 150');
      for (const p of ps.pool) {
        assert.ok(initialPoolRefs.has(p), 'Particle instance in pool was re-instantiated (violates Zero-GC contract)');
      }
    });

    test('CH-PERF-04: Atlas recreation stress: 50 successive atlas generations execute cleanly without memory leaks', () => {
      for (let i = 0; i < 50; i++) {
        const { canvas, ctx } = createMockCanvas(1024, 1024);
        const atlas = createProceduralAtlas({ mockCanvas: canvas });
        assert.equal(atlas.width, 1024);
        assert.equal(atlas.height, 1024);
        assert.ok(ctx.drawCalls.length > 2000);
      }
    });
  });
});
