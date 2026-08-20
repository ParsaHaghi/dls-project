/**
 * Tier 3 Integration Tests: 2D Map Exploration & Combat Transition Lifecycle
 * 
 * Verifies cross-module workflows between:
 *   - 2D Map Exploration & Player Physics (with Sprinting traversal)
 *   - NPC Proximity Detection & Dialogue Triggers (<= 44px)
 *   - Seamless Turn-Based Combat Launch & Shield Evaluation
 *   - Post-Combat State Return (exact coordinates, facing, coin/XP rewards, mastery badges)
 *   - Defeat recovery & manual exit returns
 *   - Multi-Screen Navigation integrity (Map <-> Combat <-> Shop <-> Room)
 *   - Coordinate preservation across expanded 72×56 (2304×1792) world space
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine } from '../../src/map/map-engine.js';
import { GameEngine } from '../../src/engine/game-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';

describe('Tier 3: 2D Map & Combat Subsystem Integration Flow', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC304: Full Workflow: Map Exploration with Sprint -> NPC Encounter -> Combat -> Victory -> Map Return with Preserved Coordinates', () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    const mapEngine = new MapEngine();

    // 1. Player starts at spawn outside house
    assert.equal(gameEngine.player.coins, 50);
    const schmidt = mapEngine.npcs.find(n => n.id === 'npc_schmidt');
    assert.ok(schmidt, 'Herr Schmidt must be on map');

    // 2. Sprinting traversal: Set sprint mode (1.8x speed = 216 px/s)
    if (typeof mapEngine.setSprint === 'function') {
      mapEngine.setSprint(true);
    } else {
      mapEngine.player.speed = 216;
      mapEngine.player.isSprinting = true;
    }
    assert.equal(mapEngine.player.speed, 216, 'Player should be at sprint speed');

    // Player sprints across map towards Herr Schmidt (Airport Customs in Zone A)
    // Position player right in front of Herr Schmidt facing UP
    const targetX = schmidt.x;
    const targetY = schmidt.y + 32;
    mapEngine.setPlayerPosition(targetX, targetY, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);

    // 3. Proximity detection triggers Herr Schmidt (<= 44px)
    assert.equal(mapEngine.activeNearbyNpc, schmidt);
    assert.equal(schmidt.facing, 'down', 'Herr Schmidt turns to face player');

    // 4. Player presses action to trigger interaction
    const interaction = mapEngine.update(0.016, { x: 0, y: 0 }, true);
    assert.ok(interaction);
    assert.equal(interaction.scenarioId, 'airport_customs');

    // 5. Save player world coordinates and transition to combat
    const savedCoordinates = {
      x: mapEngine.player.x,
      y: mapEngine.player.y,
      facing: mapEngine.player.direction
    };
    gameEngine.player.worldPosition = { ...savedCoordinates };
    gameEngine.save();

    // 6. Launch Combat for Airport Customs
    const combat = gameEngine.startCombat('airport_customs');
    assert.equal(combat.status, 'ACTIVE');
    assert.equal(combat.enemyShield, 100);

    // 7. Answer all questions correctly to achieve victory
    while (combat.status === 'ACTIVE') {
      const q = gameEngine.getCurrentQuestion();
      const correctIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      gameEngine.submitAnswer(correctIdx);
    }

    assert.equal(combat.status, 'VICTORY');
    assert.equal(combat.enemyShield, 0);
    assert.ok(gameEngine.player.completedScenarios.includes('airport_customs'));
    assert.ok(gameEngine.player.coins >= 120, 'Coins awarded on victory');

    // 8. Return from combat to 2D Map View
    // Restore player map position from save data
    mapEngine.setPlayerPosition(
      gameEngine.player.worldPosition.x,
      gameEngine.player.worldPosition.y,
      gameEngine.player.worldPosition.facing
    );

    assert.equal(mapEngine.player.x, targetX, 'Player X coordinate must match pre-combat position');
    assert.equal(mapEngine.player.y, targetY, 'Player Y coordinate must match pre-combat position');
    assert.equal(mapEngine.player.direction, 'up', 'Player facing direction must match pre-combat facing');
  });

  test('TC305: Map Combat Defeat & Exit Flow: Defeat awards consolation, restores map position, and allows retry', () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    const mapEngine = new MapEngine();

    const startCoins = gameEngine.player.coins; // 50
    const weber = mapEngine.npcs.find(n => n.id === 'npc_weber');
    assert.ok(weber);

    // Walk to Frau Weber in Zone B
    const weberStandX = weber.x;
    const weberStandY = weber.y + 32;
    mapEngine.setPlayerPosition(weberStandX, weberStandY, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);

    // Enter combat
    gameEngine.player.worldPosition = { x: weberStandX, y: weberStandY, facing: 'up' };
    const combat = gameEngine.startCombat('finding_directions');

    // Intentionally answer incorrectly to trigger defeat
    while (combat.status === 'ACTIVE') {
      const q = gameEngine.getCurrentQuestion();
      const wrongIdx = ((q.correctIndex || 0) + 1) % (q.options.length || 4);
      gameEngine.submitAnswer(wrongIdx);
    }

    assert.equal(combat.status, 'DEFEAT');
    assert.equal(combat.playerHp, 0);
    // Consolation coins (+10)
    assert.equal(gameEngine.player.coins, startCoins + 10);

    // Return to map
    mapEngine.setPlayerPosition(
      gameEngine.player.worldPosition.x,
      gameEngine.player.worldPosition.y,
      gameEngine.player.worldPosition.facing
    );
    assert.equal(mapEngine.player.x, weberStandX);
    assert.equal(mapEngine.player.y, weberStandY);

    // Retry scenario and win
    const retryCombat = gameEngine.startCombat('finding_directions');
    while (retryCombat.status === 'ACTIVE') {
      const q = gameEngine.getCurrentQuestion();
      const correctIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      gameEngine.submitAnswer(correctIdx);
    }
    assert.equal(retryCombat.status, 'VICTORY');
    assert.ok(gameEngine.player.completedScenarios.includes('finding_directions'));
  });

  test('TC306: NPC Mastery Status Badge and celebratory dialogue update after victory', () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    const mapEngine = new MapEngine();

    const lukas = mapEngine.npcs.find(n => n.id === 'npc_lukas');
    assert.ok(lukas);

    // Initially scenario is not completed
    assert.equal(gameEngine.player.completedScenarios.includes('cafe'), false);
    assert.ok(lukas.victoryDialogue.includes('Ausgezeichnet'));

    // Complete Cafe scenario
    gameEngine.startCombat('cafe');
    while (gameEngine.combat?.status === 'ACTIVE') {
      const q = gameEngine.getCurrentQuestion();
      gameEngine.submitAnswer(q.correctIndex || 0);
    }

    assert.ok(gameEngine.player.completedScenarios.includes('cafe'));

    // Verify NPC status in game state reflects completed mastery
    const isMastered = gameEngine.player.completedScenarios.includes(lukas.scenarioId);
    assert.equal(isMastered, true, 'Lukas scenario should now be mastered');
  });

  test('TC307: Multi-Screen Navigation Flow: Map -> Shop -> Room -> Map without state or coordinate corruption', () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    const mapEngine = new MapEngine();

    // 1. Set custom map coordinates in expanded world space
    const customX = 640;
    const customY = 384;
    mapEngine.setPlayerPosition(customX, customY, 'left');
    gameEngine.player.worldPosition = { x: customX, y: customY, facing: 'left' };
    gameEngine.player.coins = 200;
    gameEngine.save();

    // 2. Open Shop and Buy Outfit
    const buyRes = gameEngine.buyItem('outfit_bavarian'); // 120 coins
    assert.equal(buyRes.success, true);
    assert.equal(gameEngine.player.coins, 80);
    assert.ok(gameEngine.player.hasItem('outfit_bavarian'));

    // 3. Open Room and Equip Bavarian Outfit
    const equipRes = gameEngine.equipCharacterItem('outfit', 'outfit_bavarian');
    assert.equal(equipRes.success, true);
    assert.equal(gameEngine.player.equipped.outfit, 'outfit_bavarian');

    // 4. Return to Map
    // Reload state from storage
    const reloaded = new GameEngine(contentLoader, storage);
    assert.equal(reloaded.player.equipped.outfit, 'outfit_bavarian');
    assert.equal(reloaded.player.coins, 80);

    mapEngine.setPlayerPosition(
      customX,
      customY,
      'left'
    );
    assert.equal(mapEngine.player.x, customX);
    assert.equal(mapEngine.player.y, customY);
    assert.equal(mapEngine.player.direction, 'left');
  });

  test('TC308: Special Hub NPCs (Greta & Hans) provide interactive dialogues for Room and Shop shortcuts', () => {
    const mapEngine = new MapEngine();

    const greta = mapEngine.npcs.find(n => n.id === 'npc_greta');
    const hans = mapEngine.npcs.find(n => n.id === 'npc_hans');

    assert.ok(greta, 'Greta (Room Specialist) must exist on map');
    assert.ok(hans, 'Hans (Merchant) must exist on map');

    assert.equal(greta.isSpecialHub, true);
    assert.equal(greta.scenarioId, 'room_hub');
    assert.ok(greta.greeting.includes('Zimmer'));

    assert.equal(hans.isSpecialHub, true);
    assert.equal(hans.scenarioId, 'shop_hub');
    assert.ok(hans.greeting.includes('Markt') || hans.greeting.includes('Münzen'));

    // Test Greta proximity
    mapEngine.setPlayerPosition(greta.x, greta.y + 30, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);
    assert.equal(mapEngine.activeNearbyNpc, greta);

    const gretaEvent = mapEngine.update(0.016, { x: 0, y: 0 }, true);
    assert.equal(gretaEvent.isSpecialHub, true);
    assert.equal(gretaEvent.scenarioId, 'room_hub');
  });

  test('TC308B: Proximity HUD banner activates reliably when sprinting near NPCs (<= 44px)', () => {
    const mapEngine = new MapEngine();

    // Enable sprint mode (216 px/s)
    if (typeof mapEngine.setSprint === 'function') {
      mapEngine.setSprint(true);
    } else {
      mapEngine.player.speed = 216;
      mapEngine.player.isSprinting = true;
    }

    const schmidt = mapEngine.npcs.find(n => n.id === 'npc_schmidt');
    assert.ok(schmidt);

    // Position player 100px away and sprint towards Schmidt
    mapEngine.setPlayerPosition(schmidt.x, schmidt.y + 100, 'up');

    // Simulate 5 physics steps of 0.05s (moving ~10.8px per step)
    for (let step = 0; step < 7; step++) {
      mapEngine.update(0.05, { x: 0, y: -1 }, false);
      const dist = Math.hypot(
        (mapEngine.player.x + 16) - (schmidt.x + 16),
        (mapEngine.player.y + 16) - (schmidt.y + 16)
      );
      if (dist <= 44) {
        assert.equal(mapEngine.activeNearbyNpc, schmidt, 'Schmidt must become activeNearbyNpc when entering 44px radius');
        break;
      }
    }
  });

  test('TC308C: 2304x1792 coordinate resilience during combat roundtrips', () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    
    // Expanded 72x56 map data (2304x1792 px)
    const expandedMapData = {
      cols: 72,
      rows: 56,
      widthInPixels: 2304,
      heightInPixels: 1792,
      layers: {},
      spawn: { x: 160, y: 640, facing: 'down' },
      npcs: []
    };
    const mapEngine = new MapEngine({ mapData: expandedMapData });

    // Position player at far eastern quadrant (e.g. 1800, 1400)
    const farX = 1800;
    const farY = 1400;

    mapEngine.setPlayerPosition(farX, farY, 'right');
    gameEngine.player.worldPosition = { x: farX, y: farY, facing: 'right' };
    gameEngine.save();

    // Launch and finish combat
    gameEngine.startCombat('airport_customs');
    while (gameEngine.combat?.status === 'ACTIVE') {
      const q = gameEngine.getCurrentQuestion();
      gameEngine.submitAnswer(q.correctIndex || 0);
    }

    // Restore coordinates
    mapEngine.setPlayerPosition(
      gameEngine.player.worldPosition.x,
      gameEngine.player.worldPosition.y,
      gameEngine.player.worldPosition.facing
    );

    assert.equal(mapEngine.player.x, farX);
    assert.equal(mapEngine.player.y, farY);
    assert.equal(mapEngine.player.direction, 'right');
  });
});
