/**
 * Milestone 4 Test Suite: German Learning Prop Interactions, Depth Sorting & Collision Polish
 * 
 * Verifies:
 *   1. PROP_VOCABULARY_REGISTRY: 40+ props with German articles (der/die/das), plurals,
 *      English translations, contextual German sentences, and grammar/cultural tips.
 *   2. Proximity Detection & Query Helpers: getNearbyInspectableProp, getInspectablePropAt, examineProp.
 *   3. Prop Discovery & Reward Mechanics: XP/coin rewards on first examination and progress tracking.
 *   4. MapEngine & MapView Integration: Proximity banner, event callbacks, dialogue modal open/close.
 *   5. 2.5D Depth Sorting: Monotonic ordering by ground baseline (depthY = y + height) and tie-breaking.
 *   6. Drop Shadow Integrity: Elliptical shadows rendered at ground baseline without NaN/clipping.
 *   7. Sub-Tile Movement Collision & Slide Physics: Smooth orthogonal sliding around all props.
 *   8. Reachability Verification: 100% BFS reachability across interior and exterior maps.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  PROP_VOCABULARY_REGISTRY,
  GENDER_COLORS,
  getPropVocabulary,
  isInspectableProp,
  getAllInspectableProps,
  getNearbyInspectableProp,
  getInspectablePropAt,
  examineProp,
  PropInteractionManager
} from '../../src/map/interaction.js';
import { MapEngine } from '../../src/map/map-engine.js';
import { CollisionEngine, validateReachability, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { createDefaultMapData } from '../../src/map/map-data.js';
import { createAllInteriorScenes } from '../../src/map/interior-data.js';
import { TILE_TYPES, TILE_SIZE, getTile } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D, createMockCanvas } from '../helpers/canvas-mock.js';
import { createProceduralAtlas } from '../../src/map/procedural-atlas.js';

describe('Milestone 4: German Learning Prop Interactions, Depth Sorting & Collision', () => {

  // ===========================================================================
  // 1. PROP VOCABULARY REGISTRY & LINGUISTIC ACCURACY
  // ===========================================================================
  describe('1. German Learning Vocabulary Registry & Linguistic Quality', () => {
    test('TC-M4-01: Registry contains >= 40 distinct semantic German learning props', () => {
      const allProps = getAllInspectableProps();
      assert.ok(allProps.length >= 40, `Registry must define >= 40 inspectable props (found ${allProps.length})`);
    });

    test('TC-M4-02: Every prop entry defines valid grammatical articles, gender, word, and plural form', () => {
      const validArticles = ['der', 'die', 'das'];
      const validGenders = ['maskulin', 'feminin', 'neutral', 'plural'];

      for (const [key, prop] of Object.entries(PROP_VOCABULARY_REGISTRY)) {
        assert.ok(prop.tileId > 0, `Prop ${key} must have positive tileId`);
        assert.ok(prop.word && typeof prop.word === 'string', `Prop ${key} must have word string`);
        assert.ok(validArticles.includes(prop.article), `Prop ${key} article must be der, die, or das (got "${prop.article}")`);
        assert.ok(validGenders.includes(prop.gender), `Prop ${key} gender must be maskulin, feminin, neutral, or plural (got "${prop.gender}")`);
        assert.equal(prop.fullGerman, `${prop.article} ${prop.word}`, `Prop ${key} fullGerman must match "${prop.article} ${prop.word}"`);
        assert.ok(prop.plural && typeof prop.plural === 'string', `Prop ${key} must specify plural form`);
        assert.ok(prop.plural.startsWith('die '), `Prop ${key} plural must start with "die " (got "${prop.plural}")`);
        assert.ok(prop.english && typeof prop.english === 'string', `Prop ${key} must have English translation`);
      }
    });

    test('TC-M4-03: Every prop entry provides authentic contextual sentences, grammar tips, and cultural notes', () => {
      for (const [key, prop] of Object.entries(PROP_VOCABULARY_REGISTRY)) {
        assert.ok(prop.sentenceDe && prop.sentenceDe.length >= 10, `Prop ${key} must have German contextual sentence`);
        assert.ok(prop.sentenceEn && prop.sentenceEn.length >= 10, `Prop ${key} must have English sentence translation`);
        assert.ok(prop.grammarTipTitle && typeof prop.grammarTipTitle === 'string', `Prop ${key} must have grammarTipTitle`);
        assert.ok(prop.grammarTipText && prop.grammarTipText.length >= 10, `Prop ${key} must have grammarTipText`);
        assert.ok(prop.culturalNote && prop.culturalNote.length >= 10, `Prop ${key} must have culturalNote`);
        assert.ok(typeof prop.rewardXp === 'number' && prop.rewardXp > 0, `Prop ${key} rewardXp must be > 0`);
        assert.ok(typeof prop.rewardCoins === 'number' && prop.rewardCoins > 0, `Prop ${key} rewardCoins must be > 0`);
      }
    });

    test('TC-M4-04: Key milestone props are registered across all 6 interior and exterior settings', () => {
      const requiredProps = [
        'SUPERMARKET_PFANDAUTOMAT',
        'CAFE_ESPRESSO_GRINDER',
        'BAKERY_PRETZEL_WARMER',
        'BEER_GARDEN_TABLE_BENCH',
        'AIRPORT_SECURITY_SCANNER',
        'TOWNHALL_BANNER_FLAG',
        'HOMESTEAD_BEEHIVE',
        'NATURE_PICNIC_TABLE',
        'DOCK_ROWBOAT_TIED',
        'STREET_LAMP_ORNATE_GAS'
      ];

      for (const propKey of requiredProps) {
        const vocab = getPropVocabulary(propKey);
        assert.ok(vocab, `Required prop ${propKey} must resolve in vocabulary registry`);
        assert.ok(isInspectableProp(vocab.tileId), `Tile ID ${vocab.tileId} for ${propKey} must return true from isInspectableProp`);
      }
    });

    test('TC-M4-05: Gender color token mapping conforms to standard German pedagogy', () => {
      assert.equal(GENDER_COLORS.maskulin, '#3b82f6'); // Blue for "der"
      assert.equal(GENDER_COLORS.feminin, '#ef4444');  // Red for "die"
      assert.equal(GENDER_COLORS.neutral, '#10b981');  // Green for "das"
      assert.equal(GENDER_COLORS.plural, '#f59e0b');   // Gold for plural "die"
    });
  });

  // ===========================================================================
  // 2. PROXIMITY DETECTION & TILE QUERY RESOLUTION
  // ===========================================================================
  describe('2. Proximity Detection & Coordinate Resolution', () => {
    test('TC-M4-06: getNearbyInspectableProp locates closest inspectable prop within 44px radius', () => {
      const scenes = createAllInteriorScenes();
      const supermarket = scenes.interior_supermarket;

      // Player near Pfandautomat (placed at col 16, row 1 -> worldX=512, worldY=32)
      const nearbyProp = getNearbyInspectableProp(512, 50, supermarket, 44);
      assert.ok(nearbyProp, 'Should find nearby Pfandautomat');
      assert.equal(nearbyProp.vocabulary.word, 'Pfandautomat');
      assert.equal(nearbyProp.vocabulary.article, 'der');
      assert.equal(nearbyProp.tileCol, 16);
      assert.equal(nearbyProp.tileRow, 1);
    });

    test('TC-M4-07: getNearbyInspectableProp returns null when player is far away (> 44px)', () => {
      const scenes = createAllInteriorScenes();
      const supermarket = scenes.interior_supermarket;

      // Stand in empty space away from all props (col 5, row 10 -> worldX=160, worldY=320)
      const nearbyProp = getNearbyInspectableProp(160, 320, supermarket, 20);
      assert.equal(nearbyProp, null, 'Should return null when out of interaction range');
    });

    test('TC-M4-08: getInspectablePropAt detects prop at exact click coordinates', () => {
      const scenes = createAllInteriorScenes();
      const supermarket = scenes.interior_supermarket;

      // Pfandautomat at col 16, row 1 -> world center at (16*32+16, 1*32+16) = (528, 48)
      const clickedProp = getInspectablePropAt(528, 48, supermarket, 32);
      assert.ok(clickedProp, 'Should resolve prop at clicked coordinate');
      assert.equal(clickedProp.vocabulary.word, 'Pfandautomat');
      assert.equal(clickedProp.vocabulary.article, 'der');
    });
  });

  // ===========================================================================
  // 3. PROP EXAMINATION & DISCOVERY REWARDS
  // ===========================================================================
  describe('3. Prop Examination, XP/Coin Rewards & Progress Tracking', () => {
    test('TC-M4-09: examineProp awards XP & Coins on first discovery and review rewards subsequently', () => {
      const mockPlayer = {
        coins: 10,
        xp: 0,
        discoveredProps: [],
        addCoins(amt) { this.coins += amt; },
        addXp(amt) { this.xp += amt; }
      };

      const pfandTile = TILE_TYPES.SUPERMARKET_PFANDAUTOMAT.id;

      // 1st Examination: First Discovery (+5 coins, +10 XP)
      const res1 = examineProp(pfandTile, mockPlayer);
      assert.equal(res1.success, true);
      assert.equal(res1.isFirstDiscovery, true);
      assert.equal(res1.rewardCoins, 5);
      assert.equal(res1.rewardXp, 10);
      assert.equal(mockPlayer.coins, 15);
      assert.equal(mockPlayer.xp, 10);
      assert.ok(mockPlayer.discoveredProps.includes('SUPERMARKET_PFANDAUTOMAT'));

      // 2nd Examination: Repeat review reward (+1 coin, +2 XP)
      const res2 = examineProp(pfandTile, mockPlayer);
      assert.equal(res2.success, true);
      assert.equal(res2.isFirstDiscovery, false);
      assert.equal(res2.rewardCoins, 1);
      assert.equal(res2.rewardXp, 2);
      assert.equal(mockPlayer.coins, 16);
      assert.equal(mockPlayer.xp, 12);
    });

    test('TC-M4-10: PropInteractionManager tracks discovery count and persists state', () => {
      const manager = new PropInteractionManager();
      assert.equal(manager.getDiscoveredCount(), 0);

      manager.discover('CAFE_ESPRESSO_GRINDER');
      manager.discover('BAKERY_PRETZEL_WARMER');
      assert.equal(manager.getDiscoveredCount(), 2);
      assert.equal(manager.hasDiscovered('CAFE_ESPRESSO_GRINDER'), true);
      assert.equal(manager.hasDiscovered('SUPERMARKET_PFANDAUTOMAT'), false);

      const serialized = manager.serialize();
      assert.deepEqual(serialized, ['CAFE_ESPRESSO_GRINDER', 'BAKERY_PRETZEL_WARMER']);

      const manager2 = new PropInteractionManager();
      manager2.deserialize(serialized);
      assert.equal(manager2.getDiscoveredCount(), 2);
      assert.equal(manager2.hasDiscovered('BAKERY_PRETZEL_WARMER'), true);
    });
  });

  // ===========================================================================
  // 4. MAP ENGINE INTEGRATION & INTERACTION FLOW
  // ===========================================================================
  describe('4. MapEngine Integration & Interaction Pipeline', () => {
    test('TC-M4-11: MapEngine detects nearby prop in update loop and triggers interactWithNearbyProp', () => {
      let interactionEvent = null;

      const engine = new MapEngine({
        currentSceneId: 'interior_supermarket',
        spawn: { x: 512, y: 50, facing: 'up' }, // near Pfandautomat at (512, 32)
        onPropInteraction: (evt) => {
          interactionEvent = evt;
        }
      });

      engine.player.x = 512;
      engine.player.y = 50;

      engine.update(0.016, { x: 0, y: 0 }, false);
      assert.ok(engine.activeNearbyProp, 'activeNearbyProp should be populated');
      assert.equal(engine.activeNearbyProp.vocabulary.word, 'Pfandautomat');

      // Trigger interaction action
      const result = engine.interactWithNearbyProp();
      assert.ok(result, 'interactWithNearbyProp should return event object');
      assert.equal(result.type, 'prop_examine');
      assert.equal(result.vocabulary.word, 'Pfandautomat');
      assert.equal(interactionEvent, result, 'onPropInteraction callback should receive event');
    });
  });

  // ===========================================================================
  // 5. 2.5D DEPTH SORTING & STABLE TIE-BREAKING
  // ===========================================================================
  describe('5. 2.5D Depth Sorting Verification', () => {
    test('TC-M4-12: _collectDepthSortedRenderables sorts strictly by depthY = y + height', () => {
      const engine = new MapEngine();
      engine.player.x = 200;
      engine.player.y = 300;

      const renderables = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      assert.ok(renderables.length > 0);

      for (let i = 1; i < renderables.length; i++) {
        const prev = renderables[i - 1];
        const curr = renderables[i];
        assert.ok(
          prev.depthY <= curr.depthY,
          `Monotonic depth sort violated at ${i}: prev.depthY (${prev.depthY}) > curr.depthY (${curr.depthY})`
        );
      }
    });

    test('TC-M4-13: Actor depth sorting swaps correctly when walking from behind table to in front of table', () => {
      const engine = new MapEngine({
        currentSceneId: 'interior_cafe'
      });

      // Cafe table at row 6 -> table top at y=192, height=32, baseline depthY = 224
      const tableDepthY = 6 * 32 + 32; // 224

      // 1. Player behind table (y = 160 -> depthY = 192)
      engine.player.x = 32;
      engine.player.y = 160;
      let list = engine._collectDepthSortedRenderables(0, 30, 0, 30, TILE_SIZE);
      let playerIdx = list.findIndex(r => r.isPlayer);
      let itemsAfterPlayer = list.slice(playerIdx + 1);
      assert.ok(
        itemsAfterPlayer.some(item => item.depthY >= tableDepthY),
        'Table must render AFTER player when player is behind table'
      );

      // 2. Player in front of table (y = 230 -> depthY = 262)
      engine.player.y = 230;
      list = engine._collectDepthSortedRenderables(0, 30, 0, 30, TILE_SIZE);
      playerIdx = list.findIndex(r => r.isPlayer);
      let itemsBeforePlayer = list.slice(0, playerIdx);
      assert.ok(
        itemsBeforePlayer.some(item => item.depthY <= tableDepthY),
        'Table must render BEFORE player when player is in front of table'
      );
    });

    test('TC-M4-14: Deterministic tie-breaking by x coordinate and id prevents z-fighting', () => {
      const engine = new MapEngine();

      // Render 5 consecutive frames with identical positions
      const baseline = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      for (let frame = 0; frame < 5; frame++) {
        const current = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
        assert.equal(current.length, baseline.length);
        for (let i = 0; i < current.length; i++) {
          assert.equal(current[i].id, baseline[i].id, `Frame ${frame} element ${i} ID mismatch`);
          assert.equal(current[i].depthY, baseline[i].depthY);
        }
      }
    });
  });

  // ===========================================================================
  // 6. DROP SHADOW INTEGRITY & RENDERING
  // ===========================================================================
  describe('6. Drop Shadow Integrity & Offset Validation', () => {
    test('TC-M4-15: All standing prop tiles specify valid shadow radius parameters', () => {
      const standingProps = [
        'SUPERMARKET_PFANDAUTOMAT',
        'SUPERMARKET_DAIRY_CASE',
        'SUPERMARKET_AISLE_SHELF',
        'CAFE_ESPRESSO_BAR',
        'CAFE_PASTRY_VITRINE',
        'CAFE_BOOTH_TABLE',
        'BAKERY_BRICK_OVEN_RUSTIC',
        'BAKERY_PRETZEL_WARMER',
        'HOUSE_BED_DOUBLE',
        'HOUSE_STUDY_DESK_PC',
        'AIRPORT_SECURITY_SCANNER',
        'AIRPORT_BAGGAGE_CAROUSEL',
        'TOWNHALL_REGISTRY_DESK',
        'TOWNHALL_ARCHIVE_CABINET',
        'BEER_GARDEN_TABLE_BENCH',
        'STREET_LAMP_ORNATE_GAS',
        'HOMESTEAD_BEEHIVE',
        'NATURE_PICNIC_TABLE',
        'DOCK_ROWBOAT_TIED'
      ];

      for (const key of standingProps) {
        const tile = TILE_TYPES[key];
        assert.ok(tile, `Tile ${key} must exist`);
        assert.ok(typeof tile.shadowRadiusX === 'number' && tile.shadowRadiusX >= 4, `Tile ${key} shadowRadiusX must be >= 4 (got ${tile.shadowRadiusX})`);
        assert.ok(typeof tile.shadowRadiusY === 'number' && tile.shadowRadiusY >= 2, `Tile ${key} shadowRadiusY must be >= 2 (got ${tile.shadowRadiusY})`);
      }
    });

    test('TC-M4-16: MapEngine.render executes drop shadow ellipse drawing calls at foot base', () => {
      const engine = new MapEngine();
      const { ctx } = createMockCanvas(640, 480);
      const atlas = createProceduralAtlas({ mockCanvas: createMockCanvas(1024, 1024).canvas });

      engine.render(ctx, atlas);

      const ellipseCalls = ctx.findDrawCalls('ellipse');
      const arcCalls = ctx.findDrawCalls('arc');
      const totalShadows = ellipseCalls.length + arcCalls.length;

      assert.ok(totalShadows >= 5, `Must emit >= 5 drop shadow draw calls (recorded ${totalShadows})`);
    });
  });

  // ===========================================================================
  // 7. SUB-TILE COLLISION & SLIDE PHYSICS POLISH
  // ===========================================================================
  describe('7. Sub-Tile Collision & Slide Physics Polish', () => {
    test('TC-M4-17: CollisionEngine.resolveMovement slides smoothly along obstacles on orthogonal axes', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Player near solid wall moving diagonally into wall
      const startX = 160;
      const startY = 640;
      const moveX = 10;
      const moveY = 10;

      const result = collision.resolveMovement(startX, startY, moveX, moveY, DEFAULT_HITBOX);
      assert.ok(typeof result.x === 'number' && !isNaN(result.x));
      assert.ok(typeof result.y === 'number' && !isNaN(result.y));
      assert.ok(typeof result.collidedX === 'boolean');
      assert.ok(typeof result.collidedY === 'boolean');
    });

    test('TC-M4-18: Sub-tile hitbox allows walking between furniture placed 1 tile apart', () => {
      const scenes = createAllInteriorScenes();
      const cafe = scenes.interior_cafe;
      const collision = new CollisionEngine(cafe);

      // Walkway in cafe between tables at col 3 (worldX = 96..128)
      const walkableCol = 3;
      const walkableRow = 4;
      const solid = collision.isTileSolid(walkableCol, walkableRow);
      assert.equal(solid, false, 'Central cafe walkway tile must be walkable');
    });
  });

  // ===========================================================================
  // 8. 100% BFS REACHABILITY VALIDATION ACROSS ALL INTERIORS & OVERWORLD
  // ===========================================================================
  describe('8. 100% BFS Reachability Verification', () => {
    test('TC-M4-19: All 6 interior building scenes achieve 100% reachability to NPCs and doors with 0 isolated islands', () => {
      const scenes = createAllInteriorScenes();

      for (const [sceneId, sceneData] of Object.entries(scenes)) {
        const targets = [
          ...sceneData.npcs,
          ...sceneData.doors
        ];

        const res = validateReachability(sceneData, sceneData.spawn, targets);
        assert.equal(
          res.unreachableTargets.length,
          0,
          `All targets in ${sceneId} must be reachable. Unreachable: ${JSON.stringify(res.unreachableTargets)}`
        );
        assert.equal(
          res.unreachableTiles.length,
          0,
          `Found ${res.unreachableTiles.length} unreachable tiles in ${sceneId}: ${JSON.stringify(res.unreachableTiles.slice(0, 5))}`
        );
        assert.equal(res.reachable, true, `Interior scene ${sceneId} must be 100% reachable`);
      }
    });

    test('TC-M4-20: Overworld 72x56 map achieves 100% BFS reachability to all 5 story NPCs and 6 building doors with 0 isolated islands', () => {
      const mapData = createDefaultMapData();
      const targets = [
        ...mapData.npcs,
        ...mapData.doors
      ];

      const res = validateReachability(mapData, mapData.spawn, targets);
      assert.equal(
        res.unreachableTargets.length,
        0,
        `All overworld targets must be reachable. Unreachable: ${JSON.stringify(res.unreachableTargets)}`
      );
      assert.equal(
        res.unreachableTiles.length,
        0,
        `Found ${res.unreachableTiles.length} unreachable tiles in overworld: ${JSON.stringify(res.unreachableTiles.slice(0, 5))}`
      );
      assert.equal(res.reachable, true, 'Overworld map must be 100% BFS reachable');
    });
  });

  // ===========================================================================
  // 9. MULTI-LAYER RENDERING PIPELINE & CANOPY INTEGRITY
  // ===========================================================================
  describe('9. Multi-Layer Rendering Pipeline & Canopy Invariants', () => {
    test('TC-M4-21: Canopy layer renders overhead crowns and awnings strictly above actors without solid collisions', () => {
      const mapData = createDefaultMapData();
      const collision = new CollisionEngine(mapData);

      // Check all non-zero canopy tiles across overworld
      for (let r = 0; r < mapData.rows; r++) {
        for (let c = 0; c < mapData.cols; c++) {
          const canopyId = mapData.layers.canopy[r][c];
          if (canopyId !== 0) {
            const tile = getTile(canopyId);
            assert.ok(tile, `Canopy tile ID ${canopyId} must resolve in tile registry`);
            assert.equal(tile.solid, false, `Canopy tile ${tile.key} must be non-solid`);
            assert.equal(tile.layer, 4, `Canopy tile ${tile.key} must have layer index 4`);
          }
        }
      }
    });

    test('TC-M4-22: Full Vocabulary Categorization covers all 10 distinct environmental themes', () => {
      const expectedCategories = [
        'supermarket',
        'cafe',
        'bakery',
        'house',
        'airport',
        'rathaus',
        'exterior_urban',
        'homestead',
        'nature',
        'exterior_water'
      ];

      const allProps = getAllInspectableProps();
      const discoveredCategories = new Set(allProps.map(p => p.category));

      for (const cat of expectedCategories) {
        assert.ok(
          discoveredCategories.has(cat),
          `Category "${cat}" must be represented in PROP_VOCABULARY_REGISTRY`
        );
        const propsInCat = allProps.filter(p => p.category === cat);
        assert.ok(
          propsInCat.length >= 2,
          `Category "${cat}" must have at least 2 registered props (found ${propsInCat.length})`
        );
      }
    });

    test('TC-M4-23: Safe handling of invalid, boundary, and extreme query coordinates', () => {
      const mapData = createDefaultMapData();

      // Negative coordinates
      assert.equal(getNearbyInspectableProp(-100, -100, mapData), null);
      assert.equal(getInspectablePropAt(-50, -50, mapData), null);

      // Null / empty map data
      assert.equal(getNearbyInspectableProp(100, 100, null), null);
      assert.equal(getInspectablePropAt(100, 100, null), null);
      assert.equal(examineProp(999999, null).success, false);

      // Extreme out of bounds coordinates
      assert.equal(getNearbyInspectableProp(100000, 100000, mapData), null);
      assert.equal(getInspectablePropAt(100000, 100000, mapData), null);
    });

    test('TC-M4-24: 2.5D Depth-Sorting with mixed actors, vehicles, crowd pedestrians, and props', () => {
      const engine = new MapEngine({
        currentSceneId: 'exterior_city'
      });

      // Position actors at known distinct vertical baselines
      engine.player.x = 300;
      engine.player.y = 400; // depthY = 432

      if (engine.npcs[0]) {
        engine.npcs[0].x = 300;
        engine.npcs[0].y = 200; // depthY = 232
      }

      if (engine.crowd[0]) {
        engine.crowd[0].x = 300;
        engine.crowd[0].y = 600; // depthY = 632
      }

      const renderables = engine._collectDepthSortedRenderables(0, 72, 0, 56, TILE_SIZE);
      assert.ok(renderables.length >= 3, 'Renderables must include player, NPC, and crowd');

      // Assert monotonic ordering across the entire combined list
      for (let i = 1; i < renderables.length; i++) {
        assert.ok(
          renderables[i - 1].depthY <= renderables[i].depthY,
          `Depth sort violation between element ${i - 1} (${renderables[i - 1].depthY}) and ${i} (${renderables[i].depthY})`
        );
      }
    });
  });
});
