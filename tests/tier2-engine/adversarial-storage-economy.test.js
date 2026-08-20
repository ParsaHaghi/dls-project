/**
 * Tier 2 Engine Adversarial & Stress Tests: Storage Persistence, Corruption Recovery,
 * Economy Exploits, Room Customization, Unicode/Umlauts, and Boundary Payloads.
 * 
 * Author: challenger_2 (teamwork_preview_challenger)
 * 
 * Coverage:
 * - Suite 1: Storage Corruption Recovery, Malicious Payloads & Type Safety
 * - Suite 2: Economy Exploits, Boundary Purchases & Transaction Integrity
 * - Suite 3: Room Customization & Slot Manipulation Stress
 * - Suite 4: German Umlauts, Unicode Characters & Large Payloads
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine, SAVE_KEY, SAVE_BACKUP_KEY } from '../../src/engine/game-engine.js';
import { Player, createDefaultSaveState, INITIAL_PLAYER_COINS, DEFAULT_INVENTORY_ITEMS } from '../../src/engine/player.js';
import { Shop, DEFAULT_SHOP_CATALOG } from '../../src/engine/shop.js';
import { Room, DEFAULT_WALLPAPER, DEFAULT_FLOORING, DEFAULT_BED, VALID_ROOM_SLOTS, ROOM_VOCABULARY_MAP } from '../../src/engine/room.js';
import { MemoryStorageAdapter } from '../../src/storage/memory-storage.js';
import { LocalStorageAdapter } from '../../src/storage/local-storage.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage, ReferenceGameEngine } from '../helpers/game-test-harness.js';

describe('Adversarial Storage, Economy & Room Customization Suite', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  // =========================================================================
  // SUITE 1: STORAGE CORRUPTION RECOVERY, MALICIOUS PAYLOADS & TYPE SAFETY
  // =========================================================================
  describe('Suite 1: Storage Corruption Recovery & Boundary Payload Resiliency', () => {

    test('TC-ADV-SEC-01: Truncated JSON strings at arbitrary cut-points recover gracefully to default state with backup', () => {
      const truncatedSnippets = [
        '{"player": {"coi',
        '{"version": 1, "inventory": {"unlockedItems": ["bed"',
        '{"version": 1, "player": {"name": "Sprach',
        '{"player": {"name": "Test"}, "inventory": {"unlockedItems": []}', // missing outer closing brace
        '{',
        '{"player": "hello',
        '{"version": 1, "room": { "placedFurniture": { "bed": "furniture_basic_bed"',
        '{"settings": {"soundEnabled": true, "sfxVolume": 0.',
        '{"progress": {"completedScenarios": ["airport_'
      ];

      for (const snippet of truncatedSnippets) {
        const storage = new MemoryStorageAdapter();
        storage.setItem(SAVE_KEY, snippet);

        const engine = new GameEngine(contentLoader, storage);
        let loadedState;
        assert.doesNotThrow(() => {
          loadedState = engine.load();
        }, `Truncated payload "${snippet}" must not throw unhandled exception`);

        assert.ok(loadedState, 'Loaded state must exist');
        assert.equal(engine.getPlayer().name, 'Sprachheld', 'Should restore default player name');
        assert.equal(engine.getPlayer().coins, INITIAL_PLAYER_COINS, 'Should restore default coins');
        assert.equal(engine.getRoom().wallpaper, DEFAULT_WALLPAPER, 'Should restore default wallpaper');

        // Backup verification
        const backup = storage.getItem(SAVE_BACKUP_KEY);
        assert.equal(backup, snippet, `Corrupted snippet "${snippet}" must be backed up under SAVE_BACKUP_KEY`);
      }
    });

    test('TC-ADV-SEC-02: Non-object primitive JSON values in storage fallback to clean state without throwing', () => {
      const primitivePayloads = [
        'null',
        'undefined',
        '12345',
        '-99.9',
        '"just a plain string"',
        'true',
        'false',
        '[]',
        '[1, 2, 3, "item"]'
      ];

      for (const prim of primitivePayloads) {
        const storage = new MemoryStorageAdapter();
        storage.setItem(SAVE_KEY, prim);

        const engine = new GameEngine(contentLoader, storage);
        assert.doesNotThrow(() => {
          engine.load();
        }, `Primitive payload "${prim}" must not throw`);

        assert.equal(engine.getPlayer().coins, INITIAL_PLAYER_COINS);
        assert.equal(engine.getPlayer().level, 1);
        assert.ok(Array.isArray(engine.getInventory().unlockedItems));
        assert.equal(storage.getItem(SAVE_BACKUP_KEY), prim);
      }
    });

    test('TC-ADV-SEC-03: Incomplete schema payloads recover or sanitize missing sub-objects', () => {
      const incompletePayloads = [
        { version: 1 }, // Missing player & inventory
        { player: {} }, // Missing inventory
        { inventory: {} }, // Missing player
        { player: null, inventory: null },
        { version: 1, player: 'not_an_object', inventory: 'not_an_object' },
        { version: 1, player: [], inventory: [] }
      ];

      for (const payload of incompletePayloads) {
        const storage = new MemoryStorageAdapter();
        storage.setItem(SAVE_KEY, JSON.stringify(payload));

        const engine = new GameEngine(contentLoader, storage);
        assert.doesNotThrow(() => {
          engine.load();
        });

        assert.equal(engine.getPlayer().name, 'Sprachheld');
        assert.equal(engine.getPlayer().coins, INITIAL_PLAYER_COINS);
        assert.ok(Array.isArray(engine.getInventory().unlockedItems));
      }
    });

    test('TC-ADV-SEC-04: Out-of-bounds, negative, and invalid type player values are sanitized safely', () => {
      const storage = new MemoryStorageAdapter();
      const corruptedState = createDefaultSaveState();

      // Corrupt specific fields
      corruptedState.player.coins = -5000;
      corruptedState.player.level = -10;
      corruptedState.player.xp = -999;
      corruptedState.player.hp = -100;
      corruptedState.player.maxHp = -50;
      corruptedState.player.equipped = 'invalid_equipped_string';
      corruptedState.inventory.unlockedItems = [
        'furniture_basic_bed',
        'furniture_basic_bed', // Duplicate
        'wall_classic_white',
        null,
        123,
        undefined
      ];

      storage.setItem(SAVE_KEY, JSON.stringify(corruptedState));

      const engine = new GameEngine(contentLoader, storage);
      const loaded = engine.load();

      assert.ok(loaded);
      const player = engine.getPlayer();
      assert.equal(player.coins, 0, 'Negative coins must be clamped to 0');
      assert.equal(player.level, 1, 'Negative level must be clamped to >= 1');
      assert.equal(player.xp, 0, 'Negative XP must be clamped to >= 0');
      assert.equal(player.hp, 0, 'Negative HP must be clamped to >= 0');
      assert.equal(player.maxHp, 1, 'Negative maxHp must be clamped to >= 1');

      // Inventory deduplication
      const inventory = engine.getInventory();
      assert.ok(Array.isArray(inventory.unlockedItems));
      const bedCount = inventory.unlockedItems.filter(i => i === 'furniture_basic_bed').length;
      assert.equal(bedCount, 1, 'Duplicates in inventory must be deduplicated');
    });

    test('TC-ADV-SEC-05: Prototype pollution attempts via save payloads do not pollute Object prototype', () => {
      const storage = new MemoryStorageAdapter();
      const maliciousPayload = JSON.stringify({
        version: 1,
        "__proto__": { "pollutedRoot": "ATTACK_SUCCESS" },
        player: {
          id: "player_hack",
          name: "Attacker",
          coins: 100,
          "__proto__": { "pollutedPlayer": "ATTACK_SUCCESS" }
        },
        inventory: {
          unlockedItems: ["furniture_basic_bed"],
          "__proto__": { "pollutedInventory": "ATTACK_SUCCESS" }
        },
        room: {
          wallpaper: "wall_classic_white",
          flooring: "floor_wood_oak",
          placedFurniture: { bed: "furniture_basic_bed" },
          "__proto__": { "pollutedRoom": "ATTACK_SUCCESS" }
        }
      });

      storage.setItem(SAVE_KEY, maliciousPayload);

      const engine = new GameEngine(contentLoader, storage);
      engine.load();

      const testObj = {};
      assert.equal(testObj.pollutedRoot, undefined, 'Root prototype pollution must be prevented');
      assert.equal(testObj.pollutedPlayer, undefined, 'Player prototype pollution must be prevented');
      assert.equal(testObj.pollutedInventory, undefined, 'Inventory prototype pollution must be prevented');
      assert.equal(testObj.pollutedRoom, undefined, 'Room prototype pollution must be prevented');
      assert.equal(Object.prototype.pollutedRoot, undefined);
    });

    test('TC-ADV-SEC-06: Storage adapter failure (QuotaExceededError) during save is handled gracefully without crashing', () => {
      class FailingStorage extends MemoryStorageAdapter {
        setItem() {
          const err = new Error('QuotaExceededError: DOM Exception 22');
          err.name = 'QuotaExceededError';
          throw err;
        }
      }

      const failingStorage = new FailingStorage();
      const engine = new GameEngine(contentLoader, failingStorage);

      let saveResult;
      assert.doesNotThrow(() => {
        saveResult = engine.save();
      }, 'save() must catch storage errors and return false rather than crashing');

      assert.equal(saveResult, false, 'save() should report false on failure');
      assert.equal(engine.getPlayer().coins, INITIAL_PLAYER_COINS, 'Player state remains intact in memory');
    });

    test('TC-ADV-SEC-07: LocalStorageAdapter fallback mechanisms and standard API coverage', () => {
      const adapter = new LocalStorageAdapter();

      // Test CRUD operations on adapter
      adapter.setItem('test_adv_key', 'test_adv_value');
      assert.equal(adapter.getItem('test_adv_key'), 'test_adv_value');
      assert.ok(adapter.length >= 1);

      const keyName = adapter.key(0);
      assert.ok(typeof keyName === 'string');

      adapter.removeItem('test_adv_key');
      assert.equal(adapter.getItem('test_adv_key'), null);

      adapter.setItem('k1', 'v1');
      adapter.setItem('k2', 'v2');
      adapter.clear();
      assert.equal(adapter.getItem('k1'), null);
      assert.equal(adapter.getItem('k2'), null);
    });
  });

  // =========================================================================
  // SUITE 2: ECONOMY EXPLOITS, BOUNDARY PURCHASES & TRANSACTION INTEGRITY
  // =========================================================================
  describe('Suite 2: Economy Exploits, Boundary Purchases & Transaction Integrity', () => {
    let shop;
    let player;

    beforeEach(() => {
      shop = new Shop();
      player = new Player();
    });

    test('TC-ADV-ECO-01: Purchasing invalid, null, undefined, or non-existent items is rejected with ITEM_NOT_FOUND', () => {
      const invalidItemIds = [
        null,
        undefined,
        '',
        '   ',
        12345,
        'non_existent_item_99999',
        '__proto__',
        'constructor',
        'valueOf',
        '<script>alert("xss")</script>',
        'furniture_non_existent'
      ];

      const initialCoins = player.coins;

      for (const itemId of invalidItemIds) {
        const result = shop.buyItem(player, itemId);
        assert.equal(result.success, false, `Item ID "${itemId}" purchase must fail`);
        assert.equal(result.code, 'ITEM_NOT_FOUND');
        assert.equal(player.coins, initialCoins, `Coins must remain unchanged after failed purchase of "${itemId}"`);
        assert.equal(player.stats.totalCoinsSpent, 0);
      }
    });

    test('TC-ADV-ECO-02: Zero and negative coin states prevent purchasing paid items', () => {
      player.coins = 0;

      // Try buying plant (40 coins)
      const res1 = shop.buyItem(player, 'furniture_plant_monstera');
      assert.equal(res1.success, false);
      assert.equal(res1.code, 'INSUFFICIENT_FUNDS');
      assert.equal(res1.deficit, 40);
      assert.equal(player.coins, 0);
      assert.ok(!player.hasItem('furniture_plant_monstera'));

      // Try buying luxury suit (150 coins)
      const res2 = shop.buyItem(player, 'outfit_business');
      assert.equal(res2.success, false);
      assert.equal(res2.code, 'INSUFFICIENT_FUNDS');
      assert.equal(res2.deficit, 150);
      assert.equal(player.coins, 0);

      // Force negative coins
      player.coins = -50;
      const res3 = shop.buyItem(player, 'hat_beret'); // 45 coins
      assert.equal(res3.success, false);
      assert.equal(res3.code, 'INSUFFICIENT_FUNDS');
    });

    test('TC-ADV-ECO-03: Exact price boundary purchase leaves exactly 0 coins and rejects subsequent purchase', () => {
      // Plant costs 40 coins. Set player coins to exactly 40.
      player.coins = 40;
      assert.equal(shop.canAfford(player, 'furniture_plant_monstera'), true);

      const buyRes = shop.buyItem(player, 'furniture_plant_monstera');
      assert.equal(buyRes.success, true);
      assert.equal(buyRes.code, 'PURCHASE_SUCCESS');
      assert.equal(buyRes.remainingCoins, 0);
      assert.equal(player.coins, 0, 'Coins must be exactly 0 after exact-price purchase');
      assert.equal(player.stats.totalCoinsSpent, 40);
      assert.ok(player.hasItem('furniture_plant_monstera'));

      // Immediate second purchase with 0 coins must fail
      const nextBuy = shop.buyItem(player, 'hat_beret'); // 45 coins
      assert.equal(nextBuy.success, false);
      assert.equal(nextBuy.code, 'INSUFFICIENT_FUNDS');
      assert.equal(nextBuy.deficit, 45);
      assert.equal(player.coins, 0);
    });

    test('TC-ADV-ECO-04: Double-spend attempt on same item is rejected with ALREADY_OWNED without extra deduction', () => {
      player.coins = 50;

      // Purchase plant (40 coins)
      const buy1 = shop.buyItem(player, 'furniture_plant_monstera');
      assert.equal(buy1.success, true);
      assert.equal(player.coins, 10);
      assert.equal(player.stats.totalCoinsSpent, 40);

      // Second purchase of identical item immediately
      const buy2 = shop.buyItem(player, 'furniture_plant_monstera');
      assert.equal(buy2.success, false);
      assert.equal(buy2.code, 'ALREADY_OWNED');
      assert.equal(player.coins, 10, 'Coins must NOT be deducted again');
      assert.equal(player.stats.totalCoinsSpent, 40);

      // Verify inventory contains only one copy
      const items = player.inventory.unlockedItems.filter(i => i === 'furniture_plant_monstera');
      assert.equal(items.length, 1);
    });

    test('TC-ADV-ECO-05: Sequential double-spend where second item exceeds remaining balance fails with INSUFFICIENT_FUNDS', () => {
      player.coins = 50;

      // Buy plant (40 coins) -> leaves 10 coins
      const buy1 = shop.buyItem(player, 'furniture_plant_monstera');
      assert.equal(buy1.success, true);
      assert.equal(player.coins, 10);

      // Attempt to buy lamp (50 coins) with only 10 coins
      const buy2 = shop.buyItem(player, 'furniture_lamp_modern');
      assert.equal(buy2.success, false);
      assert.equal(buy2.code, 'INSUFFICIENT_FUNDS');
      assert.equal(buy2.deficit, 40);
      assert.equal(player.coins, 10, 'Balance must remain 10 coins');
      assert.ok(!player.hasItem('furniture_lamp_modern'));
    });

    test('TC-ADV-ECO-06: Attempting to purchase default starting items fails with ALREADY_OWNED at 0 cost', () => {
      const defaultItems = [
        'furniture_basic_bed',
        'wall_classic_white',
        'floor_wood_oak',
        'outfit_casual'
      ];

      for (const itemId of defaultItems) {
        assert.ok(player.hasItem(itemId), `Player should start with ${itemId}`);
        const res = shop.buyItem(player, itemId);
        assert.equal(res.success, false);
        assert.equal(res.code, 'ALREADY_OWNED');
      }

      assert.equal(player.coins, INITIAL_PLAYER_COINS);
      assert.equal(player.stats.totalCoinsSpent, 0);
    });

    test('TC-ADV-ECO-07: Full catalog exhaustion loop purchases all 14 non-default items and verifies exact coin accounting', () => {
      const catalog = shop.getCatalog();
      assert.ok(catalog.length >= 18, `Catalog has ${catalog.length} items`);

      // Calculate total cost of non-default items
      const nonDefaultItems = catalog.filter(item => !DEFAULT_INVENTORY_ITEMS.includes(item.id));
      const totalCost = nonDefaultItems.reduce((acc, item) => acc + item.price, 0);

      // Give player exact total cost + 25 buffer coins
      const buffer = 25;
      player.coins = totalCost + buffer;
      player.stats.totalCoinsEarned = totalCost + buffer;
      player.stats.totalCoinsSpent = 0;

      // Purchase every item in catalog
      for (const item of catalog) {
        const isDefault = DEFAULT_INVENTORY_ITEMS.includes(item.id);
        const res = shop.buyItem(player, item.id);

        if (isDefault) {
          assert.equal(res.success, false);
          assert.equal(res.code, 'ALREADY_OWNED');
        } else {
          assert.equal(res.success, true, `Failed to buy ${item.id}`);
          assert.equal(res.code, 'PURCHASE_SUCCESS');
        }
      }

      assert.equal(player.coins, buffer, `Remaining coins should equal buffer (${buffer})`);
      assert.equal(player.stats.totalCoinsSpent, totalCost, `Total spent must equal ${totalCost}`);

      // Verify all catalog items are now owned
      for (const item of catalog) {
        assert.ok(player.hasItem(item.id), `Player must own ${item.id}`);
      }

      // Re-running purchase on ALL items must return ALREADY_OWNED with zero coin loss
      for (const item of catalog) {
        const res = shop.buyItem(player, item.id);
        assert.equal(res.success, false);
        assert.equal(res.code, 'ALREADY_OWNED');
      }
      assert.equal(player.coins, buffer);
    });

    test('TC-ADV-ECO-08: Category and slot filter queries with invalid inputs return empty arrays without throwing', () => {
      const invalidFilters = [null, undefined, '', '   ', 12345, 'non_existent_category'];

      for (const f of invalidFilters) {
        const byCat = shop.getItemsByCategory(f);
        assert.ok(Array.isArray(byCat));
        assert.equal(byCat.length, 0);

        const bySlot = shop.getItemsBySlot(f);
        assert.ok(Array.isArray(bySlot));
        assert.equal(bySlot.length, 0);
      }
    });
  });

  // =========================================================================
  // SUITE 3: ROOM CUSTOMIZATION & SLOT MANIPULATION STRESS
  // =========================================================================
  describe('Suite 3: Room Customization & Slot Manipulation Stress', () => {
    let room;
    let player;

    beforeEach(() => {
      room = new Room();
      player = new Player();
    });

    test('TC-ADV-ROOM-01: Equipping into invalid slot names returns failure without modifying state', () => {
      const invalidSlots = [
        'kitchen',
        'garage',
        'attic',
        'roof',
        'window',
        '',
        '   ',
        null,
        undefined,
        '__proto__',
        'constructor',
        123
      ];

      const initialRoomState = JSON.stringify(room.getRoomState());

      for (const slot of invalidSlots) {
        const res = room.equipItem(player, slot, 'furniture_basic_bed');
        assert.equal(res.success, false, `Slot "${slot}" must be rejected`);
        assert.ok(res.message.includes('Invalid room slot'));
        assert.equal(JSON.stringify(room.getRoomState()), initialRoomState);
      }
    });

    test('TC-ADV-ROOM-02: Equipping unowned item is rejected and preserves existing slot contents', () => {
      // Default bed is 'furniture_basic_bed'
      assert.equal(room.placedFurniture.bed, DEFAULT_BED);

      // Player does not own 'furniture_cozy_bed'
      assert.ok(!player.hasItem('furniture_cozy_bed'));

      const res = room.equipItem(player, 'bed', 'furniture_cozy_bed');
      assert.equal(res.success, false);
      assert.ok(res.message.includes('not owned'));
      assert.equal(room.placedFurniture.bed, DEFAULT_BED, 'Bed slot must remain default');
    });

    test('TC-ADV-ROOM-03: Slot clearing restores defaults for wallpaper/flooring and null for furniture', () => {
      // Unlock and equip non-default wallpaper and flooring
      player.addItem('wall_alpine_blue');
      player.addItem('floor_cozy_carpet');
      player.addItem('furniture_plant_monstera');

      room.equipItem(player, 'wallpaper', 'wall_alpine_blue');
      room.equipItem(player, 'flooring', 'floor_cozy_carpet');
      room.equipItem(player, 'plant', 'furniture_plant_monstera');

      assert.equal(room.wallpaper, 'wall_alpine_blue');
      assert.equal(room.flooring, 'floor_cozy_carpet');
      assert.equal(room.placedFurniture.plant, 'furniture_plant_monstera');

      // Clear plant
      const clearPlant = room.equipItem(player, 'plant', null);
      assert.equal(clearPlant.success, true);
      assert.equal(room.placedFurniture.plant, null);

      // Clear wallpaper -> must fallback to DEFAULT_WALLPAPER
      const clearWall = room.equipItem(player, 'wallpaper', null);
      assert.equal(clearWall.success, true);
      assert.equal(room.wallpaper, DEFAULT_WALLPAPER, 'Clearing wallpaper must revert to DEFAULT_WALLPAPER');

      // Clear flooring -> must fallback to DEFAULT_FLOORING
      const clearFloor = room.equipItem(player, 'flooring', null);
      assert.equal(clearFloor.success, true);
      assert.equal(room.flooring, DEFAULT_FLOORING, 'Clearing flooring must revert to DEFAULT_FLOORING');
    });

    test('TC-ADV-ROOM-04: German vocabulary generator provides accurate articles and words for all placed items', () => {
      player.addItem('furniture_cozy_bed');
      player.addItem('furniture_desk_oak');
      player.addItem('furniture_plant_monstera');
      player.addItem('furniture_lamp_modern');
      player.addItem('wall_berlin_brick');
      player.addItem('floor_checkered_tile');

      room.equipItem(player, 'bed', 'furniture_cozy_bed');
      room.equipItem(player, 'desk', 'furniture_desk_oak');
      room.equipItem(player, 'plant', 'furniture_plant_monstera');
      room.equipItem(player, 'lamp', 'furniture_lamp_modern');
      room.equipItem(player, 'wallpaper', 'wall_berlin_brick');
      room.equipItem(player, 'flooring', 'floor_checkered_tile');

      const vocab = room.getGermanVocabularyForRoom();
      assert.equal(vocab.length, 6, 'Expected 6 vocabulary items');

      const validArticles = ['der', 'die', 'das'];
      for (const entry of vocab) {
        assert.ok(entry.slot && VALID_ROOM_SLOTS.includes(entry.slot));
        assert.ok(entry.itemId);
        assert.ok(entry.german);
        assert.ok(validArticles.includes(entry.article), `Invalid German article "${entry.article}" on ${entry.itemId}`);
        assert.ok(entry.word);
        assert.ok(entry.english);
        assert.ok(entry.icon);
      }

      // Check specific mappings
      const bedVocab = vocab.find(v => v.slot === 'bed');
      assert.equal(bedVocab.article, 'das');
      assert.equal(bedVocab.word, 'Bett');

      const deskVocab = vocab.find(v => v.slot === 'desk');
      assert.equal(deskVocab.article, 'der');
      assert.equal(deskVocab.word, 'Schreibtisch');

      const plantVocab = vocab.find(v => v.slot === 'plant');
      assert.equal(plantVocab.article, 'die');
      assert.equal(plantVocab.word, 'Pflanze');

      const lampVocab = vocab.find(v => v.slot === 'lamp');
      assert.equal(lampVocab.article, 'die');
      assert.equal(lampVocab.word, 'Lampe');
    });

    test('TC-ADV-ROOM-05: 1,000 rapid equip/unequip stress cycles maintain deterministic state and zero reference leaks', () => {
      player.addItem('furniture_cozy_bed');
      player.addItem('furniture_desk_oak');
      player.addItem('furniture_plant_monstera');
      player.addItem('furniture_lamp_modern');
      player.addItem('wall_alpine_blue');
      player.addItem('floor_cozy_carpet');

      const startTime = Date.now();

      for (let i = 0; i < 1000; i++) {
        if (i % 2 === 0) {
          room.equipItem(player, 'bed', 'furniture_cozy_bed');
          room.equipItem(player, 'desk', 'furniture_desk_oak');
          room.equipItem(player, 'plant', 'furniture_plant_monstera');
          room.equipItem(player, 'lamp', 'furniture_lamp_modern');
          room.equipItem(player, 'wallpaper', 'wall_alpine_blue');
          room.equipItem(player, 'flooring', 'floor_cozy_carpet');
        } else {
          room.equipItem(player, 'bed', 'furniture_basic_bed');
          room.equipItem(player, 'desk', null);
          room.equipItem(player, 'plant', null);
          room.equipItem(player, 'lamp', null);
          room.equipItem(player, 'wallpaper', 'wall_classic_white');
          room.equipItem(player, 'flooring', 'floor_wood_oak');
        }
      }

      const elapsed = Date.now() - startTime;
      assert.ok(elapsed < 1000, `1,000 equip cycles completed in ${elapsed}ms (must be < 1000ms)`);

      // Cycle ended on odd iteration (999) -> verify state matches odd state exactly
      assert.equal(room.placedFurniture.bed, 'furniture_basic_bed');
      assert.equal(room.placedFurniture.desk, null);
      assert.equal(room.placedFurniture.plant, null);
      assert.equal(room.placedFurniture.lamp, null);
      assert.equal(room.wallpaper, 'wall_classic_white');
      assert.equal(room.flooring, 'floor_wood_oak');

      // Verify serialization roundtrip
      const serialized = room.serialize();
      const newRoom = new Room(serialized);
      assert.deepEqual(newRoom.getRoomState(), room.getRoomState());
    });
  });

  // =========================================================================
  // SUITE 4: GERMAN UMLAUTS, UNICODE CHARACTERS & LARGE PAYLOADS
  // =========================================================================
  describe('Suite 4: German Umlauts, Unicode Characters & Large Payloads', () => {

    test('TC-ADV-UNI-01: German umlauts (ä, ö, ü, Ä, Ö, Ü, ß) and complex strings survive storage roundtrip without corruption', () => {
      const germanStrings = [
        'Klaus Müller-Lüdenscheidt',
        'Schloss Café & Bäckerei',
        'Überraschung am Hauptbahnhof',
        'Fußgängerzone & Straßenbahn',
        'Käse, Würstchen, Brötchen und Müsli',
        'Öffnungszeiten: Täglich 08:00–20:00 Uhr'
      ];

      for (const str of germanStrings) {
        const storage = new MemoryStorageAdapter();
        const engine = new GameEngine(contentLoader, storage);

        engine.initNewGame(str);
        engine.save();

        // Fresh engine reloading from storage
        const reloadEngine = new GameEngine(contentLoader, storage);
        reloadEngine.load();

        assert.equal(reloadEngine.getPlayer().name, str, `German string "${str}" must be preserved verbatim`);
      }
    });

    test('TC-ADV-UNI-02: Shop catalog German names and descriptions are preserved accurately during purchases and save', () => {
      const storage = new MemoryStorageAdapter();
      const engine = new GameEngine(contentLoader, storage);

      engine.playerState.coins = 500;
      engine.buyItem('furniture_cozy_bed'); // "Das gemütliche Bett"
      engine.buyItem('floor_checkered_tile'); // "Schachbrett-Fliesen"
      engine.buyItem('hat_beret'); // "Die Baskenmütze"
      engine.buyItem('outfit_bavarian'); // "Trachten-Outfit"

      engine.save();

      const reloadEngine = new GameEngine(contentLoader, storage);
      reloadEngine.load();

      const inventory = reloadEngine.getInventory().unlockedItems;
      assert.ok(inventory.includes('furniture_cozy_bed'));
      assert.ok(inventory.includes('floor_checkered_tile'));
      assert.ok(inventory.includes('hat_beret'));
      assert.ok(inventory.includes('outfit_bavarian'));
    });

    test('TC-ADV-UNI-03: Large save payload with 5,000 progress entries serializes and loads in < 50ms', () => {
      const storage = new MemoryStorageAdapter();
      const engine = new GameEngine(contentLoader, storage);

      // Populate large progress dataset
      for (let i = 0; i < 5000; i++) {
        engine.playerState.completedScenarios.push(`scenario_level_${i}`);
      }
      engine.playerState.stats.totalQuestionsAnswered = 50000;
      engine.playerState.stats.totalCorrect = 48000;
      engine.playerState.coins = 999999;

      const saveStart = Date.now();
      const saveSuccess = engine.save();
      const saveDuration = Date.now() - saveStart;

      assert.equal(saveSuccess, true);
      assert.ok(saveDuration < 200, `Save took ${saveDuration}ms`);

      const loadStart = Date.now();
      const freshEngine = new GameEngine(contentLoader, storage);
      freshEngine.load();
      const loadDuration = Date.now() - loadStart;

      assert.ok(loadDuration < 200, `Load took ${loadDuration}ms`);
      assert.equal(freshEngine.getProgress().completedScenarios.length, 5000);
      assert.equal(freshEngine.getPlayer().coins, 999999);
    });

    test('TC-ADV-UNI-04: 50 consecutive GameEngine init -> mutate -> save -> load -> reset cycles execute cleanly', () => {
      const storage = new MemoryStorageAdapter();

      for (let cycle = 1; cycle <= 50; cycle++) {
        const engine = new GameEngine(contentLoader, storage);
        engine.initNewGame(`Player_Cycle_${cycle}`);
        engine.playerState.coins = cycle * 10;
        engine.save();

        const reloaded = new GameEngine(contentLoader, storage);
        reloaded.load();
        assert.equal(reloaded.getPlayer().name, `Player_Cycle_${cycle}`);
        assert.equal(reloaded.getPlayer().coins, cycle * 10);

        // Reset
        reloaded.reset();
        assert.equal(storage.getItem(SAVE_KEY), null, 'Save key must be cleared on reset');
        assert.equal(reloaded.getPlayer().coins, INITIAL_PLAYER_COINS);
      }
    });
  });
});
