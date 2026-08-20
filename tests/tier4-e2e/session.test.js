/**
 * Tier 4 E2E Tests: Full Player Lifecycle Session Simulations
 * 
 * Implements the 5 complete real-world player lifecycle simulation suites
 * defined in TEST_INFRA.md.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  MockStorage,
  GameTestHarness,
  SAVE_KEY,
  SAVE_BACKUP_KEY
} from '../helpers/game-test-harness.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 4: End-to-End Player Lifecycle Simulations', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC401: E2E Playthrough 1 — First-Time Player Journey', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);

    // 1. Cold Start & Profile Creation
    harness.startNewGame('NoviceLearner');
    harness.assertCoins(50);

    // 2. Select Scenario 1 (Airport Customs)
    harness.selectScenario('airport_customs');
    harness.assertCombatState('ACTIVE');
    harness.assertEnemyShield(100);

    // 3. Answer 4 consecutive questions correctly
    for (let i = 0; i < 4; i++) {
      harness.answerCorrectly();
    }

    // 4. Verify Victory and Shield depletion
    harness.assertCombatState('VICTORY');
    harness.assertEnemyShield(0);
    harness.assertScenarioCompleted('airport_customs');

    // 5. Open Shop & Purchase Desk Lamp (50 coins)
    const coinsBeforeBuy = harness.engine.playerState.coins;
    assert.ok(coinsBeforeBuy >= 120);
    harness.purchaseItem('furniture_lamp_modern');
    harness.assertInventoryHas('furniture_lamp_modern');
    harness.assertCoins(coinsBeforeBuy - 50);

    // 6. Open Room and Place Desk Lamp into 'lamp' slot
    harness.placeRoomItem('lamp', 'furniture_lamp_modern');
    harness.assertRoomSlot('lamp', 'furniture_lamp_modern');

    // 7. Trigger Manual Save & Simulate Page Reload
    harness.save();
    const reloaded = new GameTestHarness(contentLoader, storage);
    reloaded.reload();

    // 8. Verify exact state persistence across sessions
    reloaded.assertCoins(coinsBeforeBuy - 50);
    reloaded.assertInventoryHas('furniture_lamp_modern');
    reloaded.assertRoomSlot('lamp', 'furniture_lamp_modern');
    reloaded.assertScenarioCompleted('airport_customs');
  });

  test('TC402: E2E Playthrough 2 — Full Scenario Mastery (All 3 Scenarios)', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);
    harness.startNewGame('GrandMaster');

    const scenarioList = ['airport_customs', 'finding_directions', 'cafe'];

    for (const scId of scenarioList) {
      harness.selectScenario(scId);
      harness.assertCombatState('ACTIVE');

      while (harness.engine.combatState?.status === 'ACTIVE') {
        harness.answerCorrectly();
      }

      harness.assertCombatState('VICTORY');
      harness.assertScenarioCompleted(scId);
    }

    const progress = harness.engine.getProgress();
    assert.equal(progress.completedScenarios.length, 3);
    assert.ok(progress.stats.battlesWon >= 3);
    assert.ok(progress.stats.totalQuestionsAnswered >= 10);
    assert.equal(progress.stats.totalWrong, 0);
    assert.ok(harness.engine.playerState.coins >= 250);
  });

  test('TC403: E2E Playthrough 3 — Recovery from Combat Defeat & Retry Victory', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);
    harness.startNewGame('DeterminedStudent');

    const startingCoins = harness.engine.playerState.coins; // 50

    // Enter Finding Directions and intentionally make mistakes
    harness.selectScenario('finding_directions');
    harness.assertCombatState('ACTIVE');

    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerIncorrectly();
    }

    // Assert Defeat and 10 consolation coins
    harness.assertCombatState('DEFEAT');
    harness.assertPlayerHp(0);
    harness.assertCoins(startingCoins + 10);

    // Save & Reload
    harness.save();
    harness.reload();
    harness.assertCoins(startingCoins + 10);

    // Retry finding_directions and answer correctly to claim victory
    harness.selectScenario('finding_directions');
    harness.assertCombatState('ACTIVE');
    harness.assertPlayerHp(100);

    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }

    harness.assertCombatState('VICTORY');
    harness.assertScenarioCompleted('finding_directions');
    assert.ok(harness.engine.playerState.coins > startingCoins + 60);
  });

  test('TC404: E2E Playthrough 4 — Shopaholic Economy & Full 5-Slot Room Decoration', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);
    harness.startNewGame('InteriorDesigner');

    // Win multiple battles to fund a shopping spree
    for (let run = 0; run < 5; run++) {
      harness.selectScenario('airport_customs');
      while (harness.engine.combatState?.status === 'ACTIVE') {
        harness.answerCorrectly();
      }
    }

    const totalBank = harness.engine.playerState.coins;
    assert.ok(totalBank >= 350, `Expected at least 350 coins for full shopping, got ${totalBank}`);

    // Buy furniture across all slots:
    // Bed: furniture_cozy_bed (80)
    // Desk: furniture_desk_oak (60)
    // Plant: furniture_plant_monstera (40)
    // Lamp: furniture_lamp_modern (50)
    // Wallpaper: wall_forest_green (75)
    // Flooring: floor_checkered_tile (65)
    const shoppingList = [
      { id: 'furniture_cozy_bed', slot: 'bed' },
      { id: 'furniture_desk_oak', slot: 'desk' },
      { id: 'furniture_plant_monstera', slot: 'plant' },
      { id: 'furniture_lamp_modern', slot: 'lamp' },
      { id: 'wall_forest_green', slot: 'wallpaper' },
      { id: 'floor_checkered_tile', slot: 'flooring' }
    ];

    for (const item of shoppingList) {
      harness.purchaseItem(item.id);
      assert.equal(harness.lastPurchase.success, true, `Failed to buy ${item.id}: ${harness.lastPurchase?.message}`);
      harness.placeRoomItem(item.slot, item.id);
      harness.assertRoomSlot(item.slot, item.id);
    }

    // Save state and reload
    harness.save();
    const freshSession = new GameTestHarness(contentLoader, storage);
    freshSession.reload();

    // Verify all 5 room slots + floor/wall are decorated
    freshSession.assertRoomSlot('bed', 'furniture_cozy_bed');
    freshSession.assertRoomSlot('desk', 'furniture_desk_oak');
    freshSession.assertRoomSlot('plant', 'furniture_plant_monstera');
    freshSession.assertRoomSlot('lamp', 'furniture_lamp_modern');
    freshSession.assertRoomSlot('wallpaper', 'wall_forest_green');
    freshSession.assertRoomSlot('flooring', 'floor_checkered_tile');

    // Test item swapping: replace desk with bookshelf
    // First complete one more scenario to earn coins for bookshelf (90)
    freshSession.selectScenario('cafe');
    while (freshSession.engine.combatState?.status === 'ACTIVE') {
      freshSession.answerCorrectly();
    }
    freshSession.purchaseItem('furniture_bookshelf');
    freshSession.placeRoomItem('desk', 'furniture_bookshelf');
    freshSession.assertRoomSlot('desk', 'furniture_bookshelf');
    freshSession.save();
  });

  test('TC405: E2E Playthrough 5 — Storage Corruption Resilience & Clean Recovery', async () => {
    const storage = new MockStorage();

    // Store corrupted malformed garbage into storage
    const corruptedPayload = '{"version": "BROKEN", "player": { "coins": "NaN" }, !!malformed}';
    storage.setItem(SAVE_KEY, corruptedPayload);

    // Launch game engine
    const harness = new GameTestHarness(contentLoader, storage);
    harness.reload();

    // Engine must not crash and must provide clean working profile
    harness.assertCoins(50);
    assert.equal(harness.engine.playerState.name, 'Sprachheld');

    // Backup should be safely preserved in backup key
    const backupData = storage.getItem(SAVE_BACKUP_KEY);
    assert.equal(backupData, corruptedPayload);

    // User can immediately play, win, and save a clean state over corrupted data
    harness.selectScenario('airport_customs');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }

    harness.assertCombatState('VICTORY');
    harness.save();

    // Validate clean save key in storage
    const newSave = JSON.parse(storage.getItem(SAVE_KEY));
    assert.equal(newSave.version, 1);
    assert.ok(newSave.player.coins > 50);
  });
});
