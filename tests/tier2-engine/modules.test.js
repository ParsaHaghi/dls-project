/**
 * Tier 2 Engine Tests: Direct Modular Unit Tests
 * 
 * Directly exercises StorageAdapter, LocalStorageAdapter, MemoryStorageAdapter,
 * Player, Combat, Shop, Room, and GameEngine across edge cases and APIs.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { StorageAdapter } from '../../src/storage/storage-adapter.js';
import { LocalStorageAdapter } from '../../src/storage/local-storage.js';
import { MemoryStorageAdapter } from '../../src/storage/memory-storage.js';
import { Player, createDefaultSaveState } from '../../src/engine/player.js';
import { Combat, COMBAT_PHASES } from '../../src/engine/combat.js';
import { Shop, DEFAULT_SHOP_CATALOG } from '../../src/engine/shop.js';
import { Room, ROOM_VOCABULARY_MAP } from '../../src/engine/room.js';
import { GameEngine, SAVE_KEY, SAVE_BACKUP_KEY } from '../../src/engine/game-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 2: Direct Modular Units & Edge Cases', () => {

  // --- Storage Adapters ---
  test('TC222: StorageAdapter base class methods throw descriptive errors if not implemented', () => {
    const base = new StorageAdapter();
    assert.throws(() => base.getItem('key'), /must be implemented/);
    assert.throws(() => base.setItem('key', 'val'), /must be implemented/);
    assert.throws(() => base.removeItem('key'), /must be implemented/);
    assert.throws(() => base.clear(), /must be implemented/);
    assert.throws(() => base.key(0), /must be implemented/);
    assert.throws(() => base.length, /must be implemented/);
  });

  test('TC223: MemoryStorageAdapter and LocalStorageAdapter support full Web Storage lifecycle', () => {
    const mem = new MemoryStorageAdapter({ seedKey: 'seedVal' });
    assert.equal(mem.getItem('seedKey'), 'seedVal');
    assert.equal(mem.length, 1);
    assert.equal(mem.key(0), 'seedKey');

    mem.setItem('foo', 'bar');
    assert.equal(mem.getItem('foo'), 'bar');
    assert.equal(mem.length, 2);

    const jsonDump = mem.toJSON();
    assert.deepEqual(jsonDump, { seedKey: 'seedVal', foo: 'bar' });

    mem.removeItem('seedKey');
    assert.equal(mem.getItem('seedKey'), null);
    assert.equal(mem.length, 1);

    mem.clear();
    assert.equal(mem.length, 0);
    assert.equal(mem.key(0), null);

    const local = new LocalStorageAdapter();
    local.setItem('test_local', '123');
    assert.equal(local.getItem('test_local'), '123');
    assert.ok(local.length >= 1);
    local.removeItem('test_local');
    assert.equal(local.getItem('test_local'), null);
    local.clear();
    assert.equal(local.length, 0);
  });

  // --- Player Model ---
  test('TC224: Player XP, leveling, coins, and equipment management', () => {
    const player = new Player();
    assert.equal(player.name, 'Sprachheld');
    assert.equal(player.level, 1);
    assert.equal(player.xp, 0);
    assert.equal(player.coins, 50);

    // Coins
    player.addCoins(100);
    assert.equal(player.coins, 150);
    assert.equal(player.stats.totalCoinsEarned, 150);

    const deductSuccess = player.deductCoins(60);
    assert.equal(deductSuccess, true);
    assert.equal(player.coins, 90);
    assert.equal(player.stats.totalCoinsSpent, 60);

    const deductFail = player.deductCoins(500);
    assert.equal(deductFail, false);
    assert.equal(player.coins, 90);

    // XP & Leveling
    const xpRes1 = player.addXp(50);
    assert.equal(xpRes1.level, 1);
    assert.equal(xpRes1.leveledUp, false);

    const xpRes2 = player.addXp(60); // Total 110 XP -> Level 2
    assert.equal(xpRes2.level, 2);
    assert.equal(xpRes2.leveledUp, true);
    assert.equal(player.level, 2);

    // Inventory & Equipment
    assert.equal(player.hasItem('outfit_casual'), true);
    assert.equal(player.hasItem('unowned_hat'), false);

    assert.equal(player.addItem('unowned_hat'), true);
    assert.equal(player.addItem('unowned_hat'), false); // duplicate
    assert.equal(player.hasItem('unowned_hat'), true);

    const equipRes = player.equipItem('hat', 'unowned_hat');
    assert.equal(equipRes.success, true);
    assert.equal(player.equipped.hat, 'unowned_hat');

    const unequipRes = player.unequipItem('hat');
    assert.equal(unequipRes.success, true);
    assert.equal(player.equipped.hat, null);

    const invalidSlot = player.equipItem('invalid_slot', 'unowned_hat');
    assert.equal(invalidSlot.success, false);

    // Serialization & Deserialization
    const serialized = player.serialize();
    assert.equal(serialized.coins, 90);
    assert.equal(serialized.level, 2);

    const player2 = new Player();
    player2.deserialize(createDefaultSaveState());
    assert.equal(player2.coins, 50);
  });

  // --- Combat Model ---
  test('TC225: Combat edge cases: custom scenario, string answer submission, and star ratings', () => {
    const customScenario = {
      id: 'custom_test_scenario',
      title: 'Custom German Test',
      npc: { name: 'Test NPC', role: 'Tester', avatar: '🤖' },
      enemy: { maxShield: 50 },
      questions: [
        {
          id: 'q1',
          prompt: 'Guten Tag?',
          options: ['Hallo', 'Tschüss', 'Nein', 'Bitte'],
          correctIndex: 0,
          correctAnswer: 'Hallo',
          explanation: 'Guten Tag means Hello.'
        },
        {
          id: 'q2',
          prompt: 'Wie geht es Ihnen?',
          options: ['Gut, danke', 'Ich heiße', 'Rot', 'Zehn'],
          correctIndex: 0,
          correctAnswer: 'Gut, danke',
          explanation: 'Polite answer.'
        }
      ]
    };

    const combat = new Combat(customScenario);
    assert.equal(combat.enemyMaxShield, 50);
    assert.equal(combat.enemyShield, 50);

    // Submit string answer
    const res1 = combat.submitAnswer('Hallo');
    assert.equal(res1.correct, true);
    assert.equal(res1.damage, 25);
    assert.equal(combat.enemyShield, 25);

    // Submit second answer to finish combat with high HP
    const res2 = combat.submitAnswer(0);
    assert.equal(res2.correct, true);
    assert.equal(res2.isVictory, true);
    assert.equal(res2.reward.stars, 3);
    assert.equal(combat.status, COMBAT_PHASES.VICTORY);

    // Actions after end are ignored
    const res3 = combat.submitAnswer(0);
    assert.equal(res3.ignored, true);
  });

  // --- Shop Model ---
  test('TC226: Shop category filtering, slot querying, and error handling', () => {
    const shop = new Shop();
    assert.equal(shop.getCatalog().length, 18);

    const furniture = shop.getItemsByCategory('furniture');
    assert.ok(furniture.length >= 6);

    const beds = shop.getItemsBySlot('bed');
    assert.ok(beds.length >= 2);

    const nonExistent = shop.getItem('does_not_exist');
    assert.equal(nonExistent, null);

    const player = new Player();
    player.coins = 1000;
    const invalidBuy = shop.buyItem(player, 'does_not_exist');
    assert.equal(invalidBuy.success, false);
    assert.equal(invalidBuy.code, 'ITEM_NOT_FOUND');
  });

  // --- Room Model ---
  test('TC227: Room vocabulary generation and slot manipulation', () => {
    const room = new Room();
    const vocab = room.getGermanVocabularyForRoom();
    assert.ok(Array.isArray(vocab));
    assert.ok(vocab.length >= 3, 'Default room should have vocabulary for bed, wallpaper, flooring');

    const bedEntry = vocab.find(v => v.slot === 'bed');
    assert.ok(bedEntry);
    assert.equal(bedEntry.german, 'das Bett');

    // Invalid slot placement
    const invalidSlot = room.equipItem(new Player(), 'rocket_slot', 'furniture_basic_bed');
    assert.equal(invalidSlot.success, false);

    // Clearing wallpaper resets to default
    room.wallpaper = 'wall_berlin_brick';
    room.unequipItem('wallpaper');
    assert.equal(room.wallpaper, 'wall_classic_white');
  });

  // --- GameEngine Integration ---
  test('TC228: GameEngine handles fallback scenarios and full state dump', async () => {
    const storage = new MemoryStorageAdapter();
    const engine = new GameEngine(null, storage);

    // Fallback scenario start
    const combat = engine.startCombat('unlisted_scenario');
    assert.ok(combat);
    assert.equal(combat.scenarioId, 'unlisted_scenario');

    const state = engine.getState();
    assert.ok(state.player);
    assert.ok(state.room);
    assert.ok(state.inventory);
    assert.ok(state.progress);
    assert.ok(state.combat);
  });

  test('TC229: GameTestHarness seamlessly runs against production GameEngine instance', async () => {
    const contentLoader = await ContentLoader.loadDefault();
    const storage = new MemoryStorageAdapter();
    const engine = new GameEngine(contentLoader, storage);
    const { GameTestHarness } = await import('../helpers/game-test-harness.js');
    const harness = new GameTestHarness(contentLoader, storage, engine);

    harness.startNewGame('ProTester');
    harness.assertCoins(50);

    harness.selectScenario('airport_customs');
    harness.assertCombatState('ACTIVE');
    harness.assertEnemyShield(100);

    while (harness.engine.combatState?.status === 'ACTIVE') {
      harness.answerCorrectly();
    }

    harness.assertCombatState('VICTORY');
    harness.assertEnemyShield(0);
    harness.assertScenarioCompleted('airport_customs');

    const earnedCoins = harness.engine.playerState.coins;
    assert.ok(earnedCoins >= 120);

    harness.purchaseItem('furniture_plant_monstera');
    harness.assertInventoryHas('furniture_plant_monstera');
    harness.assertCoins(earnedCoins - 40);

    harness.placeRoomItem('plant', 'furniture_plant_monstera');
    harness.assertRoomSlot('plant', 'furniture_plant_monstera');

    harness.save();

    // Reload test with new engine instance
    const freshEngine = new GameEngine(contentLoader, storage);
    freshEngine.load();
    const freshHarness = new GameTestHarness(contentLoader, storage, freshEngine);
    freshHarness.assertCoins(earnedCoins - 40);
    freshHarness.assertInventoryHas('furniture_plant_monstera');
    freshHarness.assertRoomSlot('plant', 'furniture_plant_monstera');
    freshHarness.assertScenarioCompleted('airport_customs');
  });
});
