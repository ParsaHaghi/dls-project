/**
 * Tier 3 Integration Tests: End-to-End Subsystem Integration Flow
 * 
 * Verifies cross-module interactions across Combat -> Coin Rewards ->
 * Shop Purchases -> Room Customization -> Storage Persistence -> Reload ->
 * Subsequent Scenarios -> Progression Gates.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockStorage, GameTestHarness } from '../helpers/game-test-harness.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 3: Multi-Subsystem Game Flow Integration', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC301: Full Cycle: Start -> Fight -> Victory Coins -> Shop -> Room -> Save -> Reload -> Verify', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);

    // 1. Start new game
    harness.startNewGame('Alex');
    harness.assertCoins(50);

    // 2. Enter Scenario: Airport Customs
    harness.selectScenario('airport_customs');
    harness.assertCombatState('ACTIVE');
    harness.assertEnemyShield(100);

    // 3. Answer questions correctly until shield breaks
    while (harness.engine.combatState && harness.engine.combatState.status === 'ACTIVE') {
      harness.answerCorrectly();
    }

    // 4. Assert Victory and Coin Reward
    harness.assertCombatState('VICTORY');
    harness.assertEnemyShield(0);
    harness.assertScenarioCompleted('airport_customs');

    const coinsAfterWin = harness.engine.playerState.coins;
    assert.ok(coinsAfterWin >= 120, `Expected at least 120 coins after victory, got ${coinsAfterWin}`);

    // 5. Visit Shop & Buy Plant (costs 40)
    harness.purchaseItem('furniture_plant_monstera');
    harness.assertInventoryHas('furniture_plant_monstera');
    harness.assertCoins(coinsAfterWin - 40);

    // 6. Equip Plant into Room slot 'plant'
    harness.placeRoomItem('plant', 'furniture_plant_monstera');
    harness.assertRoomSlot('plant', 'furniture_plant_monstera');

    // 7. Save game explicitly
    harness.save();

    // 8. Simulate page reload / new engine instance loading from storage
    const reloadedHarness = new GameTestHarness(contentLoader, storage);
    reloadedHarness.reload();

    // 9. Verify state is 100% preserved
    reloadedHarness.assertCoins(coinsAfterWin - 40);
    reloadedHarness.assertInventoryHas('furniture_plant_monstera');
    reloadedHarness.assertRoomSlot('plant', 'furniture_plant_monstera');
    reloadedHarness.assertScenarioCompleted('airport_customs');
    assert.equal(reloadedHarness.engine.playerState.name, 'Alex');
  });

  test('TC302: Multi-Scenario Progression & Cumulative Economy Workflow', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);
    harness.startNewGame('Maria');

    // Complete Scenario 1: Airport Customs
    harness.selectScenario('airport_customs');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }
    harness.assertScenarioCompleted('airport_customs');
    const coins1 = harness.engine.playerState.coins;

    // Complete Scenario 2: Finding Directions
    harness.selectScenario('finding_directions');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }
    harness.assertScenarioCompleted('finding_directions');
    const coins2 = harness.engine.playerState.coins;
    assert.ok(coins2 > coins1, 'Coins should accumulate across scenarios');

    // Complete Scenario 3: Cafe
    harness.selectScenario('cafe');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }
    harness.assertScenarioCompleted('cafe');
    const coins3 = harness.engine.playerState.coins;
    assert.ok(coins3 > coins2);

    // Assert all 3 scenarios completed
    const completed = harness.engine.getProgress().completedScenarios;
    assert.ok(completed.includes('airport_customs'));
    assert.ok(completed.includes('finding_directions'));
    assert.ok(completed.includes('cafe'));

    // Spend accumulated riches on luxury items
    harness.purchaseItem('furniture_cozy_bed'); // 80
    harness.purchaseItem('wall_berlin_brick'); // 75
    harness.placeRoomItem('bed', 'furniture_cozy_bed');
    harness.placeRoomItem('wallpaper', 'wall_berlin_brick');

    harness.save();

    // Verify after reload
    const fresh = new GameTestHarness(contentLoader, storage);
    fresh.reload();
    fresh.assertRoomSlot('bed', 'furniture_cozy_bed');
    fresh.assertRoomSlot('wallpaper', 'wall_berlin_brick');
    assert.equal(fresh.engine.getProgress().completedScenarios.length, 3);
  });

  test('TC303: Defeat recovery and retry loop seamlessly preserves coin gains', async () => {
    const storage = new MockStorage();
    const harness = new GameTestHarness(contentLoader, storage);
    harness.startNewGame('Klara');

    const startCoins = harness.engine.playerState.coins; // 50

    // Enter Directions scenario and fail on purpose
    harness.selectScenario('finding_directions');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerIncorrectly();
    }

    harness.assertCombatState('DEFEAT');
    harness.assertPlayerHp(0);
    // Consolation coins (+10) awarded
    harness.assertCoins(startCoins + 10);

    // Save and Reload
    harness.save();
    harness.reload();
    harness.assertCoins(startCoins + 10);

    // Retry scenario and win this time
    harness.selectScenario('finding_directions');
    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }

    harness.assertCombatState('VICTORY');
    harness.assertScenarioCompleted('finding_directions');
    assert.ok(harness.engine.playerState.coins > startCoins + 50);
  });
});
