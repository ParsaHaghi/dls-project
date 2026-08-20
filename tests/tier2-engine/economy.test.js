/**
 * Tier 2 Engine Tests: Shop Economy & Room Customization Logic
 * 
 * Verifies catalog pricing, purchase transactions, fund validation,
 * duplicate purchase prevention, inventory unlocks, and 5-slot room placement.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockStorage, ReferenceGameEngine, DEFAULT_SHOP_CATALOG } from '../helpers/game-test-harness.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 2: Economy, Shop & Room Customization', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC208: Shop catalog contains valid items across all categories with positive prices', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    const catalog = engine.getShopCatalog();

    assert.ok(Array.isArray(catalog));
    assert.ok(catalog.length >= 10, `Expected at least 10 shop items, got ${catalog.length}`);

    const validCategories = ['furniture', 'wallpaper', 'flooring', 'outfit', 'hat', 'accessory'];
    const validSlots = ['bed', 'desk', 'plant', 'lamp', 'wallpaper', 'flooring', 'outfit', 'hat', 'accessory', 'wallArt'];

    for (const item of catalog) {
      assert.ok(item.id && typeof item.id === 'string');
      assert.ok(item.name && typeof item.name === 'string');
      assert.ok(validCategories.includes(item.category), `Invalid category "${item.category}" on ${item.id}`);
      assert.ok(validSlots.includes(item.slot), `Invalid slot "${item.slot}" on ${item.id}`);
      assert.ok(typeof item.price === 'number' && item.price >= 0);
      assert.ok(item.icon, `Missing icon on ${item.id}`);
    }
  });

  test('TC209: Successful item purchase deducts coins and unlocks item in inventory', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Initial state: 50 coins
    assert.equal(engine.playerState.coins, 50);

    // Buy plant (costs 40 coins)
    const result = engine.buyItem('furniture_plant_monstera');
    assert.equal(result.success, true);
    assert.equal(result.code, 'PURCHASE_SUCCESS');
    assert.equal(engine.playerState.coins, 10, 'Coins should be 50 - 40 = 10');
    assert.ok(
      engine.getInventory().unlockedItems.includes('furniture_plant_monstera'),
      'Plant should be unlocked in inventory'
    );
    assert.equal(engine.getProgress().stats.totalCoinsSpent, 40);
  });

  test('TC210: Purchasing without sufficient coins is rejected with INSUFFICIENT_FUNDS', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Player has 50 coins, trying to buy cozy bed (80 coins)
    const result = engine.buyItem('furniture_cozy_bed');
    assert.equal(result.success, false);
    assert.equal(result.code, 'INSUFFICIENT_FUNDS');
    assert.equal(engine.playerState.coins, 50, 'Coins must not be deducted');
    assert.ok(
      !engine.getInventory().unlockedItems.includes('furniture_cozy_bed'),
      'Item must not be unlocked'
    );
  });

  test('TC211: Attempting to purchase an already owned item is rejected with ALREADY_OWNED', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Default inventory has "furniture_basic_bed"
    const result = engine.buyItem('furniture_basic_bed');
    assert.equal(result.success, false);
    assert.equal(result.code, 'ALREADY_OWNED');
    assert.equal(engine.playerState.coins, 50);
  });

  test('TC212: Equipping owned furniture into room slots succeeds and updates room layout', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Buy plant
    engine.buyItem('furniture_plant_monstera');

    // Equip plant into 'plant' slot
    const equipResult = engine.equipRoomItem('plant', 'furniture_plant_monstera');
    assert.equal(equipResult.success, true);
    assert.equal(engine.getRoom().placedFurniture.plant, 'furniture_plant_monstera');

    // Clear slot
    const clearResult = engine.equipRoomItem('plant', null);
    assert.equal(clearResult.success, true);
    assert.equal(engine.getRoom().placedFurniture.plant, null);
  });

  test('TC213: Equipping unowned item into room is rejected', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Player does not own 'furniture_lamp_modern'
    const result = engine.equipRoomItem('lamp', 'furniture_lamp_modern');
    assert.equal(result.success, false);
    assert.equal(engine.getRoom().placedFurniture.lamp, null);
  });

  test('TC214: Wallpaper and flooring slots update correctly when equipped', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    // Give player enough coins for test
    engine.playerState.coins = 200;

    // Buy wallpaper and floor
    engine.buyItem('wall_berlin_brick'); // 75 coins
    engine.buyItem('floor_cozy_carpet'); // 65 coins

    engine.equipRoomItem('wallpaper', 'wall_berlin_brick');
    engine.equipRoomItem('flooring', 'floor_cozy_carpet');

    assert.equal(engine.getRoom().wallpaper, 'wall_berlin_brick');
    assert.equal(engine.getRoom().flooring, 'floor_cozy_carpet');
  });

  test('TC215: Character outfit and hat equipping updates player equipped state', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    engine.playerState.coins = 200;
    engine.buyItem('hat_beret'); // 45 coins

    const res = engine.equipCharacterItem('hat', 'hat_beret');
    assert.equal(res.success, true);
    assert.equal(engine.getPlayer().equipped.hat, 'hat_beret');

    // Unequip
    engine.equipCharacterItem('hat', null);
    assert.equal(engine.getPlayer().equipped.hat, null);
  });
});
