/**
 * Tier 2 Engine Tests: Save System & Persistence Robustness
 * 
 * Verifies serialization/deserialization, MockStorage adapter integration,
 * default state initialization, state restoration across reloads,
 * and graceful fallback on corrupted storage data.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  MockStorage,
  ReferenceGameEngine,
  SAVE_KEY,
  SAVE_BACKUP_KEY,
  createDefaultSaveState
} from '../helpers/game-test-harness.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 2: State Persistence & Storage Adapter', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC216: Default initialization populates valid starting state when storage is empty', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    const player = engine.getPlayer();
    assert.equal(player.name, 'Sprachheld');
    assert.equal(player.level, 1);
    assert.equal(player.coins, 50);

    const inventory = engine.getInventory();
    assert.ok(Array.isArray(inventory.unlockedItems));
    assert.ok(inventory.unlockedItems.includes('furniture_basic_bed'));

    const room = engine.getRoom();
    assert.equal(room.wallpaper, 'wall_classic_white');
    assert.equal(room.flooring, 'floor_wood_oak');
  });

  test('TC217: Game state changes serialize to MockStorage under canonical key', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    engine.playerState.coins = 175;
    engine.playerState.name = 'Klaus';
    engine.save();

    const raw = storage.getItem(SAVE_KEY);
    assert.ok(raw, `Storage must contain item at key "${SAVE_KEY}"`);
    const parsed = JSON.parse(raw);
    assert.equal(parsed.player.coins, 175);
    assert.equal(parsed.player.name, 'Klaus');
    assert.equal(parsed.version, 1);
  });

  test('TC218: Reloading engine from storage accurately restores mutated state', () => {
    const storage = new MockStorage();
    const engine1 = new ReferenceGameEngine(contentLoader, storage);

    // Modify engine state
    engine1.playerState.coins = 350;
    engine1.buyItem('furniture_plant_monstera'); // costs 40 -> 310 coins
    engine1.equipRoomItem('plant', 'furniture_plant_monstera');
    engine1.state.progress.completedScenarios.push('airport_customs');
    engine1.save();

    // Instantiate fresh engine on same storage
    const engine2 = new ReferenceGameEngine(contentLoader, storage);
    engine2.load();

    assert.equal(engine2.getPlayer().coins, 310);
    assert.ok(engine2.getInventory().unlockedItems.includes('furniture_plant_monstera'));
    assert.equal(engine2.getRoom().placedFurniture.plant, 'furniture_plant_monstera');
    assert.ok(engine2.getProgress().completedScenarios.includes('airport_customs'));
  });

  test('TC219: Corrupted JSON string in storage recovers gracefully to default state with backup', () => {
    const storage = new MockStorage();
    // Simulate corrupt string in storage
    const corruptData = '{{CORRUPTED_JSON_STRING_XYZ&&%%';
    storage.setItem(SAVE_KEY, corruptData);

    const engine = new ReferenceGameEngine(contentLoader, storage);
    // Loading corrupt state should not throw
    const state = engine.load();

    assert.ok(state, 'State must be returned');
    assert.equal(state.player.coins, 50, 'Should fall back to default coins');
    assert.equal(state.player.name, 'Sprachheld');

    // Verify backup created
    const backup = storage.getItem(SAVE_BACKUP_KEY);
    assert.equal(backup, corruptData, 'Corrupted data should be backed up');
  });

  test('TC220: Malformed partial payload is sanitized without throwing', () => {
    const storage = new MockStorage();
    // Valid structure with negative coins
    const base = createDefaultSaveState();
    base.player.coins = -50;
    storage.setItem(SAVE_KEY, JSON.stringify(base));

    const engine = new ReferenceGameEngine(contentLoader, storage);
    const loaded = engine.load();

    assert.ok(loaded);
    assert.equal(loaded.player.coins, 0, 'Negative coins should be clamped to 0');
    assert.ok(Array.isArray(loaded.inventory.unlockedItems), 'Inventory should be array');

    // Missing critical sub-structure falls back to default state
    const incomplete = { version: 1, player: null, inventory: null };
    storage.setItem(SAVE_KEY, JSON.stringify(incomplete));
    const fallbackEngine = new ReferenceGameEngine(contentLoader, storage);
    const fallbackState = fallbackEngine.load();
    assert.ok(fallbackState);
    assert.equal(fallbackState.player.coins, 50, 'Fallback state should have default 50 coins');
  });

  test('TC221: Reset command purges save and returns clean state', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    engine.playerState.coins = 999;
    engine.save();
    assert.ok(storage.getItem(SAVE_KEY));

    engine.reset();
    assert.equal(storage.getItem(SAVE_KEY), null, 'Save key should be removed from storage');
    assert.equal(engine.getPlayer().coins, 50);
  });
});
