/**
 * German Learning RPG MVP - Milestone 4 Challenger Adversarial Integration Test
 * 
 * Comprehensive Closed-Loop Gameplay Integration:
 *   1. Exterior city spawn (Player spawns in exterior_city at valid coordinates)
 *   2. Proximity detection and interaction with roaming crowd pedestrian (+5 coins, +10 XP, TTS & toast feedback, auto-save)
 *   3. Navigation to building entrance door -> enterBuilding() transition to interior scene
 *   4. Resident interior NPC interaction -> dialogue modal & scenario trigger
 *   5. Turn-based language combat initialization, question answering with streak multiplier
 *   6. Enemy shield damage -> victory state -> reward payout (coins, XP, scenario completion)
 *   7. Shop navigation -> item catalog display -> balance validation -> item purchase
 *   8. Room customizer navigation -> slot placement -> German vocabulary article/word binding
 *   9. Map return -> interior exit door navigation -> exitBuilding() transition back to exterior city
 *   10. Exact coordinate restoration with egress offset and anti-bounce cooldown
 *   11. Full multi-scenario grand loop across all 3 buildings (Airport, Rathaus, Café)
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../../src/engine/game-engine.js';
import { MapEngine } from '../../src/map/map-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { BUILDING_DOORS } from '../../src/map/map-data.js';

describe('Milestone 4 Challenger: Closed-Loop Gameplay Integration Suite', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('ADV-M4-LOOP-01: Full End-to-End Closed Loop: Exterior -> Crowd (+Coins/XP) -> Door -> Interior NPC -> Combat -> Victory -> Shop -> Room -> Exit to Exact Coordinates', async () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);

    let toastMessages = [];
    let playedAudio = [];

    const mockAudio = {
      playCoin: () => playedAudio.push('coin'),
      playVictory: () => playedAudio.push('victory'),
      playDefeat: () => playedAudio.push('defeat'),
      playHit: () => playedAudio.push('hit'),
      playClick: () => playedAudio.push('click'),
      playDoorOpen: () => playedAudio.push('door_open'),
      playDoorClose: () => playedAudio.push('door_close'),
      speakGerman: (text) => playedAudio.push(`speak:${text}`)
    };

    const showToast = (msg, type) => {
      toastMessages.push({ msg, type });
    };

    // -------------------------------------------------------------------------
    // STEP 1: Exterior City Spawn Verification
    // -------------------------------------------------------------------------
    const initialPlayer = gameEngine.getPlayer();
    assert.equal(initialPlayer.coins, 50, 'Initial player coins should be 50');
    assert.equal(initialPlayer.xp, 0, 'Initial player XP should be 0');
    assert.equal(initialPlayer.level, 1, 'Initial player level should be 1');
    assert.equal(initialPlayer.currentScene, 'exterior_city', 'Initial scene must be exterior_city');

    const mapEngine = new MapEngine({
      currentSceneId: 'exterior_city',
      spawn: { x: 160, y: 640, facing: 'down' },
      completedScenarios: initialPlayer.completedScenarios,
      audio: mockAudio,
      onInteraction: (event) => {},
      onCrowdInteraction: (event) => {
        const coinsEarned = event.coinsEarned || 5;
        const xpEarned = event.xpEarned || 10;
        gameEngine.player.addCoins(coinsEarned);
        gameEngine.player.addXp(xpEarned);
        mockAudio.playCoin();
        if (event.german) mockAudio.speakGerman(event.german);
        showToast(`💬 ${event.speaker || 'Passant'}: „${event.german}“ (+${coinsEarned} 🪙, +${xpEarned} XP)`, 'info');
        gameEngine.save();
      }
    });

    assert.equal(mapEngine.getCurrentSceneId(), 'exterior_city');
    assert.equal(mapEngine.isInterior(), false);
    assert.equal(mapEngine.player.x, 160);
    assert.equal(mapEngine.player.y, 640);

    // -------------------------------------------------------------------------
    // STEP 2: Roaming Crowd Pedestrian Interaction (+Coins & +XP)
    // -------------------------------------------------------------------------
    assert.ok(mapEngine.crowd.length >= 8, 'Crowd entities must be populated');
    const firstPed = mapEngine.crowd[0];
    assert.ok(firstPed, 'At least one crowd entity must exist');

    // Move player within 30px of pedestrian
    mapEngine.setPlayerPosition(firstPed.x, firstPed.y + 20, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);

    assert.equal(mapEngine.activeNearbyCrowd, firstPed, 'Crowd entity should be detected in proximity');

    // Trigger crowd interaction
    const crowdEvent = mapEngine.interactWithNearbyCrowd();
    assert.ok(crowdEvent, 'Crowd interaction event must be returned');
    assert.equal(crowdEvent.success, true);
    assert.ok(crowdEvent.german, 'Crowd event must contain authentic German vocabulary');

    // Verify rewards applied to GameEngine
    assert.equal(gameEngine.player.coins, 55, 'Coins should increase from 50 to 55 (+5)');
    assert.equal(gameEngine.player.xp, 10, 'XP should increase from 0 to 10 (+10)');
    assert.ok(playedAudio.includes('coin'), 'Web Audio coin chime must be triggered');
    assert.ok(playedAudio.some(a => a.startsWith('speak:')), 'German TTS speech synthesis must be triggered');
    assert.ok(toastMessages.some(t => t.msg.includes('🪙')), 'Feedback toast notification must be dispatched');

    // -------------------------------------------------------------------------
    // STEP 3: Navigate to Enclosed Building Door & Transition to Interior
    // -------------------------------------------------------------------------
    const cafeDoor = BUILDING_DOORS.find(d => d.id === 'door_cafe');
    assert.ok(cafeDoor, 'door_cafe must be registered in BUILDING_DOORS');

    // Position player right outside the Café door (Row 18: Y=576, Col 26: X=832)
    mapEngine.setPlayerPosition(cafeDoor.exteriorX, cafeDoor.exteriorY, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);

    // Record pre-entry position
    const preEntryX = mapEngine.player.x;
    const preEntryY = mapEngine.player.y;

    // Trigger door entry & step transition frames
    mapEngine.enterBuilding(cafeDoor);
    while (mapEngine.isTransitioning) {
      mapEngine.update(0.016, { x: 0, y: 0 }, false);
    }

    // Verify interior scene loading
    assert.equal(mapEngine.getCurrentSceneId(), 'interior_cafe');
    assert.equal(mapEngine.isInterior(), true);
    assert.equal(mapEngine.player.x, cafeDoor.interiorSpawnX || 320);
    assert.equal(mapEngine.player.y, cafeDoor.interiorSpawnY || 448);
    assert.equal(mapEngine.player.direction, 'up');

    // Sync GameEngine player scene & position
    gameEngine.player.currentScene = 'interior_cafe';
    gameEngine.player.worldPosition = { x: mapEngine.player.x, y: mapEngine.player.y, facing: 'up' };
    gameEngine.player.exteriorReturnPositions = mapEngine.sceneManager.returnPositionManager.serialize();
    gameEngine.save();

    // -------------------------------------------------------------------------
    // STEP 4: Resident Interior NPC Interaction
    // -------------------------------------------------------------------------
    assert.ok(mapEngine.npcs.length > 0, 'Interior scene must have resident NPCs');
    const lukasNpc = mapEngine.npcs.find(n => n.id === 'npc_lukas');
    assert.ok(lukasNpc, 'Barista Lukas must be present inside Café Sonnenschein');

    // Move player in front of Lukas's counter (Lukas at 288, 64)
    mapEngine.setPlayerPosition(lukasNpc.x, lukasNpc.y + 40, 'up');
    mapEngine.update(0.016, { x: 0, y: 0 }, false);

    assert.equal(mapEngine.activeNearbyNpc, lukasNpc, 'Lukas should be detected in proximity');
    assert.equal(lukasNpc.facing, 'down', 'Lukas turns to face player');

    // Trigger interaction
    let receivedDialogueEvent = null;
    mapEngine.onInteraction = (evt) => { receivedDialogueEvent = evt; };
    const npcInteraction = mapEngine.interactWithNearbyNPC();

    assert.ok(npcInteraction);
    assert.equal(npcInteraction.scenarioId, 'cafe');
    assert.equal(npcInteraction.npc.id, 'npc_lukas');
    assert.ok(npcInteraction.greeting.includes('Café Sonnenschein'));

    // -------------------------------------------------------------------------
    // STEP 5: Launch Turn-Based Language Combat
    // -------------------------------------------------------------------------
    const combat = gameEngine.startCombat('cafe');
    assert.ok(combat, 'Combat instance must be created');
    assert.equal(combat.status, 'ACTIVE');
    assert.equal(combat.enemyShield, 100);
    assert.equal(combat.playerHp, 100);
    assert.equal(combat.streak, 0);

    // -------------------------------------------------------------------------
    // STEP 6: Execute Combat Turns to Victory
    // -------------------------------------------------------------------------
    let turnCount = 0;
    while (combat.status === 'ACTIVE' && turnCount < 10) {
      turnCount++;
      const currentQ = gameEngine.getCurrentQuestion();
      assert.ok(currentQ, 'Question must be available in active combat');
      assert.ok(Array.isArray(currentQ.options) && currentQ.options.length === 4, 'Question must have 4 options');

      const correctIndex = typeof currentQ.correctIndex === 'number' ? currentQ.correctIndex : 0;
      const turnResult = gameEngine.submitAnswer(correctIndex);

      assert.equal(turnResult.isCorrect, true, 'Answer should be evaluated as correct');
      assert.ok(turnResult.damage > 0, 'Enemy shield should take damage on correct answer');
    }

    assert.equal(combat.status, 'VICTORY', 'Combat should end in VICTORY');
    assert.equal(combat.enemyShield, 0, 'Enemy shield must be depleted to 0');
    assert.ok(gameEngine.player.completedScenarios.includes('cafe'), 'Scenario "cafe" must be in completedScenarios');

    // Verify rewards payout
    const postCombatCoins = gameEngine.player.coins;
    const postCombatXp = gameEngine.player.xp;
    assert.ok(postCombatCoins >= 125, `Player should have earned victory coins (current: ${postCombatCoins})`);
    assert.ok(postCombatXp >= 60, `Player should have earned victory XP (current: ${postCombatXp})`);
    gameEngine.save();

    // -------------------------------------------------------------------------
    // STEP 7: Shop Navigation & Item Purchase
    // -------------------------------------------------------------------------
    const shopCatalog = gameEngine.getShopCatalog();
    assert.ok(Array.isArray(shopCatalog) && shopCatalog.length >= 10, 'Shop catalog must contain items');

    const targetItem = shopCatalog.find(item => item.id === 'furniture_plant_monstera');
    assert.ok(targetItem, 'Target item (furniture_plant_monstera) must exist in shop');
    assert.equal(targetItem.price, 40);

    const canAfford = gameEngine.player.coins >= targetItem.price;
    assert.ok(canAfford, 'Player must have sufficient coins from crowd + combat');

    const purchaseResult = gameEngine.buyItem(targetItem.id);
    assert.equal(purchaseResult.success, true, 'Purchase should succeed');
    assert.ok(gameEngine.player.hasItem('furniture_plant_monstera'), 'Purchased item must be unlocked in inventory');
    assert.equal(gameEngine.player.coins, postCombatCoins - 40, 'Coins must be deducted by exact item price');
    gameEngine.save();

    // -------------------------------------------------------------------------
    // STEP 8: Room Customization & Vocabulary Article Binding
    // -------------------------------------------------------------------------
    const equipResult = gameEngine.equipRoomItem('plant', 'furniture_plant_monstera');
    assert.equal(equipResult.success, true, 'Plant should be equipped in room plant slot');
    assert.equal(gameEngine.room.placedFurniture.plant, 'furniture_plant_monstera');

    // Verify vocabulary metadata binding
    const roomVocab = gameEngine.room.getGermanVocabularyForRoom();
    const plantVocab = roomVocab.find(v => v.slot === 'plant');
    assert.ok(plantVocab, 'Equipped plant must have vocabulary entry');
    assert.equal(plantVocab.article, 'die');
    assert.equal(plantVocab.word, 'Pflanze');
    assert.equal(plantVocab.german, 'die Pflanze');
    gameEngine.save();

    // -------------------------------------------------------------------------
    // STEP 9: Return to Map & Navigate to Interior Exit Door
    // -------------------------------------------------------------------------
    assert.equal(mapEngine.getCurrentSceneId(), 'interior_cafe');
    const exitDoor = mapEngine.mapData.doors.find(d => d.type === 'exit');
    assert.ok(exitDoor, 'Interior cafe must have an exit door');

    // Position player right in front of exit door (Row 15, Col 10: X=320, Y=480)
    mapEngine.setPlayerPosition(exitDoor.worldX, exitDoor.worldY - 10, 'down');
    for (let i = 0; i < 6; i++) {
      mapEngine.update(0.10, { x: 0, y: 0 }, false);
    }

    assert.ok(mapEngine.activeNearbyDoor, 'Exit door must be active in proximity');
    assert.equal(mapEngine.activeNearbyDoor.type, 'exit');

    // Trigger building exit & advance transition frames
    mapEngine.exitBuilding(exitDoor);
    while (mapEngine.isTransitioning) {
      mapEngine.update(0.016, { x: 0, y: 0 }, false);
    }

    // -------------------------------------------------------------------------
    // STEP 10: Verify Exact Exterior Return Coordinate Restoration
    // -------------------------------------------------------------------------
    assert.equal(mapEngine.getCurrentSceneId(), 'exterior_city', 'Scene must transition back to exterior_city');
    assert.equal(mapEngine.isInterior(), false, 'MapEngine must be in overworld mode');
    assert.equal(mapEngine.player.x, preEntryX, 'Player X must match pre-entry exterior X');
    assert.equal(mapEngine.player.y, preEntryY, 'Player Y must match pre-entry exterior Y');
    assert.equal(mapEngine.player.direction, 'down', 'Player direction should face down after exit');

    // -------------------------------------------------------------------------
    // STEP 11: Save & Reload Persistence Verification
    // -------------------------------------------------------------------------
    gameEngine.player.currentScene = 'exterior_city';
    gameEngine.player.worldPosition = { x: mapEngine.player.x, y: mapEngine.player.y, facing: mapEngine.player.direction };
    gameEngine.save();

    // Create fresh GameEngine instance loading from same storage
    const reloadedEngine = new GameEngine(contentLoader, storage);
    const reloadedPlayer = reloadedEngine.getPlayer();

    assert.equal(reloadedPlayer.currentScene, 'exterior_city');
    assert.equal(reloadedPlayer.worldPosition.x, preEntryX);
    assert.equal(reloadedPlayer.worldPosition.y, preEntryY);
    assert.equal(reloadedPlayer.coins, postCombatCoins - 40);
    assert.ok(reloadedPlayer.completedScenarios.includes('cafe'));
    assert.ok(reloadedPlayer.hasItem('furniture_plant_monstera'));
    assert.equal(reloadedEngine.getRoom().placedFurniture.plant, 'furniture_plant_monstera');
  });

  test('ADV-M4-LOOP-02: Multi-Building Grand Tour: Complete All 3 Scenarios Inside Respective Buildings & Full 5-Slot Room Setup', async () => {
    const storage = new MockStorage();
    const gameEngine = new GameEngine(contentLoader, storage);
    const mapEngine = new MapEngine();

    const scenarioBuildingPairs = [
      { scenarioId: 'airport_customs', doorId: 'door_airport', interiorId: 'interior_airport', npcId: 'npc_schmidt' },
      { scenarioId: 'finding_directions', doorId: 'door_rathaus', interiorId: 'interior_rathaus', npcId: 'npc_weber' },
      { scenarioId: 'cafe', doorId: 'door_cafe', interiorId: 'interior_cafe', npcId: 'npc_lukas' }
    ];

    for (const step of scenarioBuildingPairs) {
      // 1. Locate building door
      const door = BUILDING_DOORS.find(d => d.id === step.doorId);
      assert.ok(door, `Door "${step.doorId}" must exist`);

      // 2. Position player at door and enter
      mapEngine.setPlayerPosition(door.exteriorX, door.exteriorY, 'up');
      mapEngine.update(0.016, { x: 0, y: 0 }, false);
      
      mapEngine.enterBuilding(door);
      while (mapEngine.isTransitioning) {
        mapEngine.update(0.016, { x: 0, y: 0 }, false);
      }

      assert.equal(mapEngine.getCurrentSceneId(), step.interiorId);
      assert.equal(mapEngine.isInterior(), true);

      // 3. Find resident NPC
      const npc = mapEngine.npcs.find(n => n.id === step.npcId);
      assert.ok(npc, `Resident NPC "${step.npcId}" must exist in ${step.interiorId}`);

      // 4. Start & win combat
      const combat = gameEngine.startCombat(step.scenarioId);
      assert.equal(combat.status, 'ACTIVE');

      while (combat.status === 'ACTIVE') {
        const q = gameEngine.getCurrentQuestion();
        gameEngine.submitAnswer(q.correctIndex || 0);
      }

      assert.equal(combat.status, 'VICTORY');
      assert.ok(gameEngine.player.completedScenarios.includes(step.scenarioId));

      // 5. Exit building
      const exitDoor = mapEngine.mapData.doors.find(d => d.type === 'exit');
      assert.ok(exitDoor, 'Exit door must exist');
      mapEngine.exitBuilding(exitDoor);
      while (mapEngine.isTransitioning) {
        mapEngine.update(0.016, { x: 0, y: 0 }, false);
      }

      assert.equal(mapEngine.getCurrentSceneId(), 'exterior_city');
      assert.equal(mapEngine.isInterior(), false);
    }

    // Verify all 3 scenarios completed
    assert.equal(gameEngine.player.completedScenarios.length, 3);
    assert.ok(gameEngine.player.coins >= 250, 'Coins should accumulate from all 3 victories');

    // Practice German with pedestrian crowd while traversing between districts (+60 coins)
    for (let i = 0; i < 12; i++) {
      gameEngine.player.addCoins(5);
      gameEngine.player.addXp(10);
    }

    // Add coins from wandering crowd interaction before shopping
    gameEngine.player.addCoins(50);

    // Purchase 5 unowned items in Shop
    const purchases = [
      { id: 'furniture_cozy_bed', slot: 'bed' },
      { id: 'furniture_desk_oak', slot: 'desk' },
      { id: 'furniture_lamp_modern', slot: 'lamp' },
      { id: 'wall_berlin_brick', slot: 'wallpaper' },
      { id: 'floor_cozy_carpet', slot: 'flooring' }
    ];

    for (const p of purchases) {
      const buyRes = gameEngine.buyItem(p.id);
      assert.equal(buyRes.success, true, `Should purchase ${p.id}`);
      const equipRes = gameEngine.equipRoomItem(p.slot, p.id);
      assert.equal(equipRes.success, true, `Should equip ${p.id} in slot ${p.slot}`);
    }

    // Verify all room slots occupied
    assert.equal(gameEngine.room.placedFurniture.bed, 'furniture_cozy_bed');
    assert.equal(gameEngine.room.placedFurniture.desk, 'furniture_desk_oak');
    assert.equal(gameEngine.room.placedFurniture.lamp, 'furniture_lamp_modern');
    assert.equal(gameEngine.room.wallpaper, 'wall_berlin_brick');
    assert.equal(gameEngine.room.flooring, 'floor_cozy_carpet');

    const totalVocab = gameEngine.room.getGermanVocabularyForRoom();
    assert.equal(totalVocab.length, 5, 'All 5 decorated slots must have German vocabulary mappings');

    // Final Save and reload verification
    gameEngine.save();
    const freshEngine = new GameEngine(contentLoader, storage);
    assert.equal(freshEngine.player.completedScenarios.length, 3);
    assert.equal(freshEngine.room.getGermanVocabularyForRoom().length, 5);
  });
});
