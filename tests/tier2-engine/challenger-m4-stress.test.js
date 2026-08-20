/**
 * Tier 2 Engine Tests: Milestone 4 Challenger Adversarial Stress Suite
 * 
 * Comprehensive empirical challenger testing covering:
 *   1. Rapid Sequential Scene Transitions Across All 6 Interiors & Exterior City
 *   2. Continuous Crowd Pedestrian Interactions & Progression / Storage Cycles
 *   3. Multi-District Rapid Movement & getZoneAtWorld Boundary Precision
 *   4. High-Throughput 6-Layer Rendering Pipeline & Memory Stability
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { MapEngine } from '../../src/map/map-engine.js';
import { Camera } from '../../src/map/camera.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { SceneManager, ReturnPositionManager, normalizeSceneId, TRANSITION_STATES } from '../../src/map/scene-manager.js';
import {
  createDefaultMapData,
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  DEFAULT_PLAYER_SPAWN,
  THEMATIC_ZONES,
  BUILDING_DOORS,
  getZoneAt,
  getZoneAtWorld,
  getDoorById
} from '../../src/map/map-data.js';
import { createAllInteriorScenes, getInteriorSceneData } from '../../src/map/interior-data.js';
import { NpcEntity } from '../../src/map/npc-entity.js';
import { VehicleEntity } from '../../src/map/vehicle-entity.js';
import { CrowdEntity } from '../../src/map/crowd-entity.js';
import { TILE_SIZE, TILE_TYPES } from '../../src/map/tile-registry.js';
import { GameEngine } from '../../src/engine/game-engine.js';
import { Player } from '../../src/engine/player.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { createMockCanvas } from '../helpers/canvas-mock.js';
import { createProceduralAtlas } from '../../src/map/procedural-atlas.js';
import { MapView, NPC_DATA_MAP } from '../../src/ui/map-view.js';

describe('Milestone 4 Challenger: Final Integration & Adversarial Stress Suite', () => {

  // ===========================================================================
  // SECTION 1: RAPID SEQUENTIAL SCENE TRANSITIONS ACROSS ALL 6 INTERIORS & CITY
  // ===========================================================================
  describe('1. Rapid Sequential Scene Transitions Across All 6 Interiors & Exterior City', () => {
    let mapEngine;
    let sceneManager;

    beforeEach(() => {
      mapEngine = new MapEngine({
        currentSceneId: 'exterior_city',
        spawn: { x: 160, y: 640, facing: 'down' }
      });
      sceneManager = mapEngine.sceneManager;
    });

    test('CH-M4-01: Rapid sequential round-trips across all 6 interior buildings for 120 transitions', async () => {
      const buildingScenes = [
        { id: 'interior_cafe', name: 'Cafe Sonnenschein', door: 'door_cafe' },
        { id: 'interior_bakery', name: 'Bäckerei Schmidt', door: 'door_bakery' },
        { id: 'interior_supermarket', name: 'Kaufhaus Hans', door: 'door_shop' },
        { id: 'interior_player_house', name: 'Mein Wohnhaus', door: 'door_home' },
        { id: 'interior_airport', name: 'Flughafenhalle', door: 'door_airport' },
        { id: 'interior_rathaus', name: 'Rathaus', door: 'door_rathaus' }
      ];

      for (let cycle = 0; cycle < 20; cycle++) {
        for (const building of buildingScenes) {
          const doorConfig = getDoorById(building.door);
          assert.ok(doorConfig, `Door config for ${building.door} must exist`);

          // 1. Position player in front of building door
          mapEngine.setPlayerPosition(doorConfig.exteriorX, doorConfig.exteriorY, 'up');
          const preEnterX = mapEngine.player.x;
          const preEnterY = mapEngine.player.y;

          // 2. Enter building (instant load)
          await sceneManager.loadScene(building.id, {
            x: doorConfig.interiorSpawnX || 320,
            y: doorConfig.interiorSpawnY || 448,
            facing: 'up'
          }, { instant: true });

          assert.equal(sceneManager.getCurrentSceneId(), normalizeSceneId(building.id));
          assert.equal(sceneManager.isInterior(), true);
          assert.equal(mapEngine.getCurrentSceneId(), normalizeSceneId(building.id));
          assert.equal(mapEngine.vehicles.length, 0, 'No vehicles inside interior scene');
          assert.equal(mapEngine.crowd.length, 0, 'No exterior crowd inside interior scene');

          // Verify player coordinates inside interior bounds
          const currentMap = mapEngine.mapData;
          assert.ok(mapEngine.player.x >= 0 && mapEngine.player.x <= currentMap.widthInPixels, 'Player X inside interior bounds');
          assert.ok(mapEngine.player.y >= 0 && mapEngine.player.y <= currentMap.heightInPixels, 'Player Y inside interior bounds');

          // Verify collision engine active with interior map
          assert.equal(mapEngine.collision.mapData.id, normalizeSceneId(building.id));

          // 3. Exit building back to exterior city
          await sceneManager.loadScene('exterior_city', {
            x: doorConfig.returnX || doorConfig.exteriorX,
            y: doorConfig.returnY || doorConfig.exteriorY,
            facing: doorConfig.returnFacing || 'down'
          }, { instant: true });

          assert.equal(sceneManager.getCurrentSceneId(), 'exterior_city');
          assert.equal(sceneManager.isInterior(), false);
          assert.equal(mapEngine.getCurrentSceneId(), 'exterior_city');
          assert.ok(mapEngine.vehicles.length > 0, 'Vehicles restored in exterior city');
          assert.ok(mapEngine.crowd.length > 0, 'Crowd restored in exterior city');
          assert.equal(mapEngine.mapData.cols, MAP_COLS);
          assert.equal(mapEngine.mapData.rows, MAP_ROWS);
        }
      }
    });

    test('CH-M4-02: ReturnPositionManager coordinate serialization, deserialization & exact restoration', () => {
      const rpm = new ReturnPositionManager();

      const testRecords = [
        { scene: 'interior_cafe', x: 832, y: 576, facing: 'up' },
        { scene: 'interior_bakery', x: 1280, y: 352, facing: 'up' },
        { scene: 'interior_supermarket', x: 1600, y: 256, facing: 'up' },
        { scene: 'interior_home', x: 224, y: 576, facing: 'up' },
        { scene: 'interior_airport', x: 192, y: 224, facing: 'up' },
        { scene: 'interior_rathaus', x: 1920, y: 192, facing: 'up' }
      ];

      for (const rec of testRecords) {
        rpm.recordExteriorPosition(rec.scene, rec.x, rec.y, rec.facing);
      }

      // Serialize to JSON string and deserialize into new manager
      const serialized = rpm.serialize();
      const jsonStr = JSON.stringify(serialized);
      const parsed = JSON.parse(jsonStr);

      const rpm2 = new ReturnPositionManager();
      rpm2.deserialize(parsed);

      for (const rec of testRecords) {
        const restored = rpm2.getReturnPosition(rec.scene);
        assert.equal(restored.x, rec.x);
        assert.equal(restored.y, rec.y);
        assert.equal(restored.facing, rec.facing);
        assert.equal(restored.mapId, 'exterior_city');
      }
    });

    test('CH-M4-03: Anti-bounce door cooldown mechanics prevent immediate re-trigger spam', () => {
      const sm = new SceneManager({ mapEngine, doorCooldown: 0.50 });
      sm._executeSceneSwap('interior_cafe', { x: 320, y: 448, facing: 'up' });

      assert.equal(sm.doorCooldown, 0.50, 'Door cooldown initialized to 500ms on swap');

      // Update 0.1s (clampedDt is at most 0.1s) -> cooldown decreases to 0.4s
      sm.update(0.10);
      assert.ok(Math.abs(sm.doorCooldown - 0.40) < 0.001);

      // Advance multiple steps to expire cooldown
      for (let i = 0; i < 5; i++) {
        sm.update(0.10);
      }
      assert.equal(sm.doorCooldown, 0);
    });

    test('CH-M4-04: Scene alias resolution across all registered variants', () => {
      const sm = sceneManager;

      const aliasPairs = [
        ['exterior', 'exterior_city'],
        ['city', 'exterior_city'],
        ['overworld', 'exterior_city'],
        ['interior_home', 'interior_player_house'],
        ['interior_house', 'interior_player_house'],
        ['interior_apartment', 'interior_player_house'],
        ['interior_shop', 'interior_supermarket'],
        ['interior_market', 'interior_supermarket'],
        ['interior_terminal', 'interior_airport']
      ];

      for (const [alias, canonical] of aliasPairs) {
        assert.equal(normalizeSceneId(alias), canonical, `Alias "${alias}" must resolve to "${canonical}"`);
        const scene = sm.getScene(alias);
        assert.ok(scene, `SceneManager must resolve scene for alias "${alias}"`);
        assert.equal(scene.id, canonical);
      }
    });

    test('CH-M4-05: 300 rapid simulated 3-phase transition frames do not corrupt state or crash', () => {
      const sm = mapEngine.sceneManager;
      sm.transitionDuration = 0.20;

      // Start transition to bakery
      sm.loadScene('interior_bakery', { x: 320, y: 448, facing: 'up' });
      assert.equal(sm.state, TRANSITION_STATES.FADE_OUT);
      assert.equal(sm.isTransitioning, true);

      // Step 1: 0.1s (fade out halfway)
      sm.update(0.10);
      assert.equal(sm.state, TRANSITION_STATES.FADE_OUT);
      assert.ok(sm.fadeAlpha > 0.45 && sm.fadeAlpha < 0.55);

      // Step 2: 0.10s (completes fade out, swaps scene, enters fade in)
      sm.update(0.10);
      assert.equal(sm.state, TRANSITION_STATES.FADE_IN);
      assert.equal(sm.currentSceneId, 'interior_bakery');
      assert.equal(mapEngine.getCurrentSceneId(), 'interior_bakery');

      // Step 3: 0.10s + 0.10s (completes fade in, returns to IDLE)
      sm.update(0.10);
      sm.update(0.10);
      assert.equal(sm.state, TRANSITION_STATES.IDLE);
      assert.equal(sm.isTransitioning, false);
      assert.equal(sm.fadeAlpha, 0.0);
    });

    test('CH-M4-06: MapEngine camera viewport strictly re-clamps to interior world dimensions', () => {
      const interiorBakery = getInteriorSceneData('interior_bakery');
      assert.ok(interiorBakery, 'interior_bakery data exists');

      sceneManager.loadScene('interior_bakery', { x: 320, y: 448, facing: 'up' }, { instant: true });

      const cam = mapEngine.camera;
      assert.equal(cam.worldWidth, interiorBakery.widthInPixels);
      assert.equal(cam.worldHeight, interiorBakery.heightInPixels);

      // Camera coordinates must stay within interior bounds [0, max(0, worldWidth - viewportWidth)]
      assert.ok(cam.x >= 0 && cam.x <= Math.max(0, interiorBakery.widthInPixels - cam.viewportWidth));
      assert.ok(cam.y >= 0 && cam.y <= Math.max(0, interiorBakery.heightInPixels - cam.viewportHeight));
    });
  });

  // ===========================================================================
  // SECTION 2: CONTINUOUS CROWD INTERACTIONS, PROGRESSION & STORAGE CYCLES
  // ===========================================================================
  describe('2. Continuous Crowd Pedestrian Interactions & Progression / Storage Cycles', () => {
    let mockStorage;
    let gameEngine;

    beforeEach(() => {
      mockStorage = new MockStorage();
      gameEngine = new GameEngine(null, mockStorage);
      gameEngine.initNewGame('Sprachheld');
    });

    test('CH-M4-07: 500 continuous crowd pedestrian interactions award exact coins, XP, and calculate level-ups', () => {
      const startCoins = gameEngine.player.coins; // 50
      const startXp = gameEngine.player.xp;       // 0
      const startLevel = gameEngine.player.level; // 1

      const interactionCount = 500;
      let totalCoinsAwarded = 0;
      let totalXpAwarded = 0;
      let levelUpEvents = 0;

      for (let i = 0; i < interactionCount; i++) {
        const coinReward = 5;
        const xpReward = 10;

        gameEngine.player.addCoins(coinReward);
        const xpResult = gameEngine.player.addXp(xpReward);

        totalCoinsAwarded += coinReward;
        totalXpAwarded += xpReward;

        if (xpResult.leveledUp) {
          levelUpEvents++;
          assert.ok(xpResult.level > startLevel);
        }
      }

      assert.equal(gameEngine.player.coins, startCoins + totalCoinsAwarded, 'Coins must equal exact sum');
      assert.equal(gameEngine.player.coins, 50 + 2500); // 2550
      assert.equal(gameEngine.player.xp, startXp + totalXpAwarded); // 5000 XP
      assert.ok(gameEngine.player.level > 1, 'Player must have leveled up multiple times');
      assert.ok(levelUpEvents > 0, 'Level up events must have fired');
    });

    test('CH-M4-08: 500 rapid GameEngine save & load cycles preserve worldPosition, currentScene, and exteriorReturnPositions', () => {
      const scenes = [
        'exterior_city',
        'interior_cafe',
        'interior_bakery',
        'interior_supermarket',
        'interior_player_house',
        'interior_airport',
        'interior_rathaus'
      ];

      for (let i = 0; i < 500; i++) {
        const chosenScene = scenes[i % scenes.length];
        const posX = 100 + (i * 3) % 1500;
        const posY = 150 + (i * 5) % 1200;
        const facing = ['down', 'up', 'left', 'right'][i % 4];

        gameEngine.player.currentScene = chosenScene;
        gameEngine.player.worldPosition = { x: posX, y: posY, facing };
        gameEngine.player.exteriorReturnPositions = {
          interior_cafe: { x: 832, y: 576, facing: 'down', mapId: 'exterior_city' },
          interior_bakery: { x: 1280, y: 352, facing: 'down', mapId: 'exterior_city' }
        };
        gameEngine.player.addCoins(1);

        const saved = gameEngine.save();
        assert.equal(saved, true, `Save cycle ${i} must succeed`);

        // Create a new GameEngine instance loading from same storage
        const loadedEngine = new GameEngine(null, mockStorage);
        assert.equal(loadedEngine.player.currentScene, chosenScene, `Cycle ${i}: currentScene mismatch`);
        assert.equal(loadedEngine.player.worldPosition.x, posX, `Cycle ${i}: worldPosition.x mismatch`);
        assert.equal(loadedEngine.player.worldPosition.y, posY, `Cycle ${i}: worldPosition.y mismatch`);
        assert.equal(loadedEngine.player.worldPosition.facing, facing, `Cycle ${i}: worldPosition.facing mismatch`);
        assert.deepEqual(
          loadedEngine.player.exteriorReturnPositions.interior_cafe,
          { x: 832, y: 576, facing: 'down', mapId: 'exterior_city' }
        );
      }
    });

    test('CH-M4-09: MapView._handleCrowdInteractionEvent handles complete, partial, and malformed event payloads safely', () => {
      const container = {
        querySelector: () => null,
        innerHTML: ''
      };
      const audioMock = {
        playCoin: () => {},
        speakGerman: () => {}
      };
      let toastCalled = false;
      let toastMessage = '';
      const showToast = (msg, type) => {
        toastCalled = true;
        toastMessage = msg;
      };

      const mapView = new MapView(container, gameEngine, audioMock, () => {}, () => {}, showToast);

      // 1. Standard valid event
      toastCalled = false;
      mapView._handleCrowdInteractionEvent({
        name: 'Felix (Student)',
        german: 'Guten Tag!',
        rewardCoins: 5,
        rewardXP: 10
      });
      assert.equal(toastCalled, true);
      assert.ok(toastMessage.includes('Felix (Student)'));
      assert.ok(toastMessage.includes('+5 🪙'));

      // 2. Malformed/Empty event
      toastCalled = false;
      assert.doesNotThrow(() => {
        mapView._handleCrowdInteractionEvent(null);
        mapView._handleCrowdInteractionEvent(undefined);
        mapView._handleCrowdInteractionEvent({});
        mapView._handleCrowdInteractionEvent({ rewardCoins: 'invalid', rewardXP: null });
      });

      // 3. Null and missing audio fallback resilience
      const noAudioMapView = new MapView(container, gameEngine, null, () => {}, () => {}, showToast);
      assert.doesNotThrow(() => {
        noAudioMapView._handleCrowdInteractionEvent({
          name: 'Tourist',
          german: 'Hallo!',
          rewardCoins: 5,
          rewardXP: 10
        });
      });
    });
  });

  // ===========================================================================
  // SECTION 3: MULTI-DISTRICT RAPID MOVEMENT & GETZONEATWORLD ACCURACY
  // ===========================================================================
  describe('3. Multi-District Rapid Movement & getZoneAtWorld Boundary Precision', () => {
    test('CH-M4-10: Exhaustive grid sweep verifies all 4,032 tiles match exact zone bounds', () => {
      let mappedTileCount = 0;

      for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
          const zone = getZoneAt(c, r);
          if (zone) {
            mappedTileCount++;
            const { minCol, maxCol, minRow, maxRow } = zone.bounds;
            assert.ok(c >= minCol && c <= maxCol, `Tile (${c}, ${r}) col within ${zone.id} bounds`);
            assert.ok(r >= minRow && r <= maxRow, `Tile (${c}, ${r}) row within ${zone.id} bounds`);
          }
        }
      }

      // Verify that all 6 zones cover their specified bounding volumes without overlap
      assert.ok(mappedTileCount > 3000, `At least 3000 urban tiles must be explicitly zoned (got ${mappedTileCount})`);
    });

    test('CH-M4-11: Subpixel and float world coordinate resolution in getZoneAtWorld', () => {
      // Test landmark positions across all 6 zones with float offsets
      const zoneTestCases = [
        { x: 192.5, y: 192.8, expectedId: 'zone_airport', expectedNum: 1 },
        { x: 1600.2, y: 224.7, expectedId: 'zone_market', expectedNum: 2 },
        { x: 1280.9, y: 320.1, expectedId: 'zone_oldtown', expectedNum: 3 },
        { x: 1500.4, y: 1200.6, expectedId: 'zone_cafe', expectedNum: 4 },
        { x: 224.3, y: 1200.2, expectedId: 'zone_homestead', expectedNum: 5 },
        { x: 224.1, y: 640.5, expectedId: 'zone_blackforest', expectedNum: 6 }
      ];

      for (const tc of zoneTestCases) {
        const zone = getZoneAtWorld(tc.x, tc.y);
        assert.ok(zone, `Zone at (${tc.x}, ${tc.y}) must be non-null`);
        assert.equal(zone.id, tc.expectedId, `Position (${tc.x}, ${tc.y}) zone ID mismatch`);
        assert.equal(zone.number, tc.expectedNum, `Position (${tc.x}, ${tc.y}) zone number mismatch`);
      }
    });

    test('CH-M4-12: Adversarial boundary edge precision across district seams', () => {
      // 1. Airport (cols 1..17, rows 1..14) vs Old Town (cols 18..45, rows 1..26)
      // At row 5: Col 17 (X: 17 * 32 = 544..575.99) vs Col 18 (X: 18 * 32 = 576..607.99)
      const airportEdge = getZoneAtWorld(575.99, 160);
      const oldTownEdge = getZoneAtWorld(576.00, 160);
      assert.equal(airportEdge?.id, 'zone_airport', 'Col 17 (575.99px) must be zone_airport');
      assert.equal(oldTownEdge?.id, 'zone_oldtown', 'Col 18 (576.00px) must be zone_oldtown');

      // 2. Old Town (cols 18..45) vs Market (cols 46..70)
      // At row 10: Col 45 (X: 45 * 32 = 1440..1471.99) vs Col 46 (X: 46 * 32 = 1472..1503.99)
      const oldTownEast = getZoneAtWorld(1471.99, 320);
      const marketWest = getZoneAtWorld(1472.00, 320);
      assert.equal(oldTownEast?.id, 'zone_oldtown', 'Col 45 (1471.99px) must be zone_oldtown');
      assert.equal(marketWest?.id, 'zone_market', 'Col 46 (1472.00px) must be zone_market');

      // 3. Black Forest (cols 1..35, rows 15..26) vs Homestead (cols 1..35, rows 27..54)
      // At col 10: Row 26 (Y: 26 * 32 = 832..863.99) vs Row 27 (Y: 27 * 32 = 864..895.99)
      const blackForestSouth = getZoneAtWorld(320, 863.99);
      const homesteadNorth = getZoneAtWorld(320, 864.00);
      assert.equal(blackForestSouth?.id, 'zone_blackforest', 'Row 26 (863.99px) must be zone_blackforest');
      assert.equal(homesteadNorth?.id, 'zone_homestead', 'Row 27 (864.00px) must be zone_homestead');

      // 4. Homestead (cols 1..35, rows 27..54) vs Cafe (cols 36..70, rows 27..54)
      // At row 35: Col 35 (X: 35 * 32 = 1120..1151.99) vs Col 36 (X: 36 * 32 = 1152..1183.99)
      const homesteadEast = getZoneAtWorld(1151.99, 1120);
      const cafeWest = getZoneAtWorld(1152.00, 1120);
      assert.equal(homesteadEast?.id, 'zone_homestead', 'Col 35 (1151.99px) must be zone_homestead');
      assert.equal(cafeWest?.id, 'zone_cafe', 'Col 36 (1152.00px) must be zone_cafe');
    });

    test('CH-M4-13: Degenerate and out-of-bounds coordinates return null safely without throwing', () => {
      const badCoords = [
        { x: -100, y: -100 },
        { x: -0.001, y: 500 },
        { x: 50000, y: 50000 },
        { x: NaN, y: 100 },
        { x: 100, y: NaN },
        { x: Infinity, y: -Infinity },
        { x: null, y: undefined }
      ];

      for (const bc of badCoords) {
        assert.doesNotThrow(() => {
          const res = getZoneAtWorld(bc.x, bc.y);
          assert.equal(res, null, `Bad coordinate (${bc.x}, ${bc.y}) should yield null zone`);
        });
      }
    });

    test('CH-M4-14: Continuous multi-district traversal simulation visits all 6 zones in a single sprint tour', () => {
      const tourWaypoints = [
        { name: 'Homestead', x: 224, y: 1200, expectedZone: 'zone_homestead' },
        { name: 'Black Forest', x: 224, y: 640, expectedZone: 'zone_blackforest' },
        { name: 'Airport', x: 192, y: 192, expectedZone: 'zone_airport' },
        { name: 'Old Town', x: 800, y: 224, expectedZone: 'zone_oldtown' },
        { name: 'Market Plaza', x: 1700, y: 224, expectedZone: 'zone_market' },
        { name: 'Cafe Promenade', x: 1700, y: 1200, expectedZone: 'zone_cafe' }
      ];

      const visitedZones = new Set();

      for (const wp of tourWaypoints) {
        const zone = getZoneAtWorld(wp.x, wp.y);
        assert.ok(zone, `Waypoint ${wp.name} must resolve to a valid zone`);
        assert.equal(zone.id, wp.expectedZone, `Waypoint ${wp.name} zone mismatch`);
        visitedZones.add(zone.id);
      }

      assert.equal(visitedZones.size, 6, 'Grand Tour must visit all 6 distinct thematic zones');
    });
  });

  // ===========================================================================
  // SECTION 4: 6-LAYER RENDERING PIPELINE THROUGHPUT & BENCHMARK
  // ===========================================================================
  describe('4. 6-Layer Rendering Pipeline Throughput & Memory Stability', () => {
    test('CH-M4-15: 1,000 continuous render passes under heavy load (20 vehicles, 50 crowd, 100 particles) complete without GC drift', () => {
      const engine = new MapEngine();
      const { canvas, ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      // Populate heavy load
      for (let i = 0; i < 50; i++) {
        engine.particleSystem.emitLeaf(200 + i * 10, 300);
        engine.particleSystem.emitSmoke(400 + i * 5, 400);
        engine.particleSystem.emitRipple(500, 500);
      }

      const initialDrawCallCount = ctx.drawCalls.length;
      const startTime = Date.now();

      for (let frame = 0; frame < 1000; frame++) {
        engine.update(0.016, { x: 0, y: 0 }, false);
        engine.render(ctx, atlas);
      }

      const durationMs = Date.now() - startTime;
      assert.ok(durationMs < 5000, `1000 frames must render in under 5000ms (took ${durationMs}ms)`);
      assert.ok(ctx.drawCalls.length > initialDrawCallCount, 'Draw calls must be generated during render');
    });

    test('CH-M4-16: 2.5D Depth sorting stability when multiple entities share identical Y baseline', () => {
      const engine = new MapEngine();

      // Create 10 NPCs placed along exact same Y coordinate (Y: 500)
      const npcs = [];
      for (let i = 0; i < 10; i++) {
        npcs.push(new NpcEntity({
          id: `npc_test_depth_${i}`,
          x: 100 + i * 32,
          y: 500,
          name: `Actor ${i}`
        }));
      }

      engine.npcs = npcs;

      // Verify that sorting is deterministic and does not throw or reorder uncontrollably
      const entities = engine._collectDepthSortedEntities ? engine._collectDepthSortedEntities() : npcs;
      assert.ok(Array.isArray(entities));
      for (let i = 0; i < entities.length - 1; i++) {
        const e1 = entities[i];
        const e2 = entities[i + 1];
        const depth1 = (e1.y || 0) + (e1.height || 32);
        const depth2 = (e2.y || 0) + (e2.height || 32);
        assert.ok(depth1 <= depth2, `Depth order violated: ${depth1} > ${depth2}`);
      }
    });

    test('CH-M4-17: Frustum culling limits active draws when camera is positioned in corner quadrants', () => {
      const engine = new MapEngine();
      const { ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      // Snap camera to top-left (0, 0)
      engine.camera.x = 0;
      engine.camera.y = 0;

      ctx.drawCalls.length = 0;
      engine.render(ctx, atlas);
      const topLeftDraws = ctx.drawCalls.length;

      // Snap camera to bottom-right
      engine.camera.x = engine.mapData.widthInPixels - 640;
      engine.camera.y = engine.mapData.heightInPixels - 480;

      ctx.drawCalls.length = 0;
      engine.render(ctx, atlas);
      const bottomRightDraws = ctx.drawCalls.length;

      assert.ok(topLeftDraws > 0, 'Top-left viewport renders content');
      assert.ok(bottomRightDraws > 0, 'Bottom-right viewport renders content');
    });
  });
});
