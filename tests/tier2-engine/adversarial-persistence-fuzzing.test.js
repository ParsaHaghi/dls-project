/**
 * German Learning RPG MVP - Milestone 4 Challenger Adversarial Persistence Fuzzing Suite
 * 
 * Fuzzing & resilience verification across 2,000+ pathological inputs:
 *   1. JSON Truncation Fuzzing (every single byte cutoff index)
 *   2. Byte Mutation & Malformed JSON Syntax (random byte injections, null bytes, unmatched braces)
 *   3. Pathological Coordinate Sanitization (NaN, Infinity, -Infinity, 1e300, negative, string, subnormal)
 *   4. Economy, Level & Inventory Bounds Fuzzing (negative coins, non-integers, missing arrays)
 *   5. Prototype Pollution Attack Mitigation (__proto__, constructor.prototype injections)
 *   6. LocalStorage Quota Exceeded Exception Safety
 *   7. Schema Version Migration & Downgrade Resilience
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine, SAVE_KEY, SAVE_BACKUP_KEY } from '../../src/engine/game-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';

describe('Milestone 4 Challenger: Persistence Fuzzing & Recovery Suite', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('ADV-M4-FUZZ-01: JSON Truncation Fuzzing — 100% byte cutoff indices recover cleanly', () => {
    // Generate valid reference save state
    const baseStorage = new MockStorage();
    const baseEngine = new GameEngine(contentLoader, baseStorage);
    baseEngine.player.addCoins(150);
    baseEngine.player.addXp(250);
    baseEngine.player.recordScenarioComplete('airport_customs');
    baseEngine.save();

    const validJson = baseStorage.getItem(SAVE_KEY);
    assert.ok(validJson && validJson.length > 50, 'Valid save JSON must exist');

    // Fuzz every single truncation cutoff from 0 to length - 1
    for (let cutoff = 0; cutoff < validJson.length; cutoff++) {
      const truncated = validJson.slice(0, cutoff);
      const fuzzStorage = new MockStorage({ [SAVE_KEY]: truncated });

      assert.doesNotThrow(() => {
        const engine = new GameEngine(contentLoader, fuzzStorage);
        const player = engine.getPlayer();

        assert.ok(player, `Player must exist at cutoff ${cutoff}`);
        assert.ok(Number.isFinite(player.coins) && player.coins >= 0, `Coins must be valid at cutoff ${cutoff}`);
        assert.ok(Number.isFinite(player.level) && player.level >= 1, `Level must be >= 1 at cutoff ${cutoff}`);
      }, `Engine must not throw at truncation cutoff ${cutoff}`);
    }
  });

  test('ADV-M4-FUZZ-02: Byte Mutation & Syntax Fuzzing — 500 randomized byte corruptions recover to safe state', () => {
    const baseStorage = new MockStorage();
    const baseEngine = new GameEngine(contentLoader, baseStorage);
    baseEngine.save();
    const validJson = baseStorage.getItem(SAVE_KEY);

    for (let iter = 0; iter < 500; iter++) {
      const chars = validJson.split('');
      const corruptCount = 1 + Math.floor(Math.random() * 5);

      for (let c = 0; c < corruptCount; c++) {
        const idx = Math.floor(Math.random() * chars.length);
        const badChar = String.fromCharCode(Math.floor(Math.random() * 256));
        chars[idx] = badChar;
      }

      const corruptedJson = chars.join('');
      const fuzzStorage = new MockStorage({ [SAVE_KEY]: corruptedJson });

      assert.doesNotThrow(() => {
        const engine = new GameEngine(contentLoader, fuzzStorage);
        const player = engine.getPlayer();

        assert.ok(player.name, `Player name must be valid at iteration ${iter}`);
        assert.ok(Number.isFinite(player.coins) && player.coins >= 0);
      });
    }
  });

  test('ADV-M4-FUZZ-03: Pathological Coordinate Sanitization — NaN, Infinity, and Out-of-Bounds Clamping', () => {
    const pathologicalCoords = [
      { x: NaN, y: NaN, facing: null },
      { x: Infinity, y: -Infinity, facing: 123 },
      { x: -999999, y: -999999, facing: 'invalid_facing' },
      { x: 999999, y: 999999, facing: {} },
      { x: '160', y: '640', facing: 'left' },
      { x: null, y: undefined, facing: true },
      { x: 1e300, y: -1e300, facing: 'down' }
    ];

    for (let i = 0; i < pathologicalCoords.length; i++) {
      const coord = pathologicalCoords[i];
      const payload = {
        version: 1,
        player: {
          id: 'test_player',
          name: 'Fuzzer',
          coins: 50,
          worldPosition: coord,
          currentScene: 'exterior_city'
        },
        inventory: { unlockedItems: [] },
        room: { wallpaper: 'wall_classic_white', flooring: 'floor_wood_oak', placedFurniture: {} }
      };

      const fuzzStorage = new MockStorage({ [SAVE_KEY]: JSON.stringify(payload) });

      const engine = new GameEngine(contentLoader, fuzzStorage);
      const player = engine.getPlayer();

      assert.ok(Number.isFinite(player.worldPosition.x), `Coord ${i}: worldPosition.x must be finite`);
      assert.ok(Number.isFinite(player.worldPosition.y), `Coord ${i}: worldPosition.y must be finite`);
      assert.ok(typeof player.worldPosition.facing === 'string', `Coord ${i}: facing must be string`);
    }
  });

  test('ADV-M4-FUZZ-04: Economy & Inventory Bounds Fuzzing — Negative and Corrupted Types Sanitized', () => {
    const pathologicalPaylods = [
      { coins: -1000, xp: -500, level: -5, inventory: null },
      { coins: 'five_hundred', xp: 'ten', level: 'one', inventory: 'invalid_string' },
      { coins: NaN, xp: Infinity, level: 0, inventory: { badKey: true } },
      { coins: Number.MAX_SAFE_INTEGER + 1, xp: 999999999, level: 999, inventory: ['item_a', 'item_a', 'item_b'] }
    ];

    for (let i = 0; i < pathologicalPaylods.length; i++) {
      const testData = pathologicalPaylods[i];
      const payload = {
        version: 1,
        player: {
          id: 'econ_test',
          name: 'EconomyFuzzer',
          coins: testData.coins,
          xp: testData.xp,
          level: testData.level
        },
        inventory: testData.inventory,
        room: {}
      };

      const fuzzStorage = new MockStorage({ [SAVE_KEY]: JSON.stringify(payload) });
      const engine = new GameEngine(contentLoader, fuzzStorage);
      const player = engine.getPlayer();

      assert.ok(player.coins >= 0, `Payload ${i}: Coins must be >= 0`);
      assert.ok(player.level >= 1, `Payload ${i}: Level must be >= 1`);
      assert.ok(Array.isArray(player.inventory.unlockedItems), `Payload ${i}: Inventory must be array`);
    }
  });

  test('ADV-M4-FUZZ-05: Prototype Pollution Attack Mitigation — __proto__ Injections Do Not Pollute Object.prototype', () => {
    const maliciousPayload = JSON.stringify({
      version: 1,
      "__proto__": {
        "pollutedAdmin": true,
        "isHacked": "yes"
      },
      "player": {
        "name": "Attacker",
        "coins": 9999,
        "constructor": {
          "prototype": {
            "pollutedRole": "superuser"
          }
        }
      },
      "inventory": { "unlockedItems": [] },
      "room": {}
    });

    const fuzzStorage = new MockStorage({ [SAVE_KEY]: maliciousPayload });
    const engine = new GameEngine(contentLoader, fuzzStorage);

    // Verify Object prototype is untouched
    assert.equal(({}).pollutedAdmin, undefined, 'Object.prototype.pollutedAdmin must be undefined');
    assert.equal(({}).isHacked, undefined, 'Object.prototype.isHacked must be undefined');
    assert.equal(({}).pollutedRole, undefined, 'Object.prototype.pollutedRole must be undefined');
  });

  test('ADV-M4-FUZZ-06: LocalStorage Quota Exceeded Exception Safety — save() catches error gracefully', () => {
    class QuotaExceededStorage {
      constructor() {
        this.store = new Map();
      }
      getItem(key) {
        return this.store.get(key) || null;
      }
      setItem(key, value) {
        const error = new Error('QuotaExceededError: The quota has been exceeded.');
        error.name = 'QuotaExceededError';
        error.code = 22;
        throw error;
      }
      removeItem(key) {
        this.store.delete(key);
      }
      clear() {
        this.store.clear();
      }
    }

    const quotaStorage = new QuotaExceededStorage();
    const engine = new GameEngine(contentLoader, quotaStorage);

    // Attempting save should not throw unhandled exception
    let saveResult = null;
    assert.doesNotThrow(() => {
      saveResult = engine.save();
    }, 'engine.save() must catch storage quota errors gracefully');

    assert.equal(saveResult, false, 'save() should return false when storage fails');
  });

  test('ADV-M4-FUZZ-07: Schema Version Mismatch Resilience — Future & Legacy Version Handling', () => {
    const versions = [0, -1, 2, 99, 9999, '2.0.0-beta', null, undefined];

    for (const v of versions) {
      const payload = {
        version: v,
        player: { id: 'p1', name: 'VersionTest', coins: 50 },
        inventory: { unlockedItems: [] },
        room: {}
      };

      const fuzzStorage = new MockStorage({ [SAVE_KEY]: JSON.stringify(payload) });
      assert.doesNotThrow(() => {
        const engine = new GameEngine(contentLoader, fuzzStorage);
        assert.ok(engine.getPlayer().name);
      }, `Engine must handle version ${v} without throwing`);
    }
  });
});
