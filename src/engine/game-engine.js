/**
 * German Learning RPG MVP - Central Game Engine Facade
 * 
 * Orchestrates all core game subsystems: ContentLoader, StorageAdapter,
 * Player State, Combat State Machine, Shop Economy, and Room Customization.
 * Provides unified APIs for UI binding, auto-saving, corruption recovery,
 * and deterministic simulation.
 */

import { StorageAdapter } from '../storage/storage-adapter.js';
import { LocalStorageAdapter } from '../storage/local-storage.js';
import { MemoryStorageAdapter } from '../storage/memory-storage.js';
import { Player, createDefaultSaveState } from './player.js';
import { Combat, COMBAT_PHASES } from './combat.js';
import { Shop, DEFAULT_SHOP_CATALOG } from './shop.js';
import { Room } from './room.js';

export const SAVE_KEY = 'german_rpg_save_v1';
export const SAVE_BACKUP_KEY = 'german_rpg_save_corrupted_backup';

export class GameEngine {
  /**
   * @param {Object|ContentLoader} [contentData] - Loaded German content data or ContentLoader instance
   * @param {StorageAdapter} [storageAdapter] - LocalStorageAdapter or MemoryStorageAdapter
   */
  constructor(contentData = null, storageAdapter = null) {
    this.content = contentData;
    
    // Choose storage adapter
    if (storageAdapter) {
      this.storage = storageAdapter;
    } else if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      this.storage = new LocalStorageAdapter();
    } else {
      this.storage = new MemoryStorageAdapter();
    }

    this.player = new Player();
    this.shop = new Shop();
    this.room = new Room();
    this.combat = null;
    this.shopCatalog = this.shop.getCatalog();

    this._syncState();
    this.load();
  }

  /**
   * Synchronizes the unified `state` object reference structure.
   * @private
   */
  _syncState() {
    this.state = {
      version: 1,
      timestamp: new Date().toISOString(),
      player: this.player,
      world: {
        ...(this.player.worldPosition || { x: 160, y: 640, facing: 'down' }),
        scene: this.player.currentScene || 'exterior_city',
        exteriorReturnPositions: this.player.exteriorReturnPositions || {}
      },
      progress: {
        completedScenarios: this.player.completedScenarios,
        unlockedScenarios: this.player.unlockedScenarios,
        stats: this.player.stats
      },
      inventory: this.player.inventory,
      room: this.room,
      settings: {
        soundEnabled: true,
        sfxVolume: 0.8,
        textSpeed: 'normal'
      }
    };
  }

  // ==========================================
  // State Accessors & Getters
  // ==========================================

  getPlayer() {
    return this.player;
  }

  get playerState() {
    return this.player;
  }

  getProgress() {
    return {
      completedScenarios: this.player.completedScenarios,
      unlockedScenarios: this.player.unlockedScenarios,
      stats: this.player.stats
    };
  }

  getInventory() {
    return this.player.inventory;
  }

  getRoom() {
    return this.room;
  }

  getCombatState() {
    return this.combat;
  }

  get combatState() {
    return this.combat;
  }

  getShopCatalog() {
    return this.shop.getCatalog();
  }

  getState() {
    return {
      version: 1,
      timestamp: new Date().toISOString(),
      player: this.player.serialize(),
      world: {
        ...(this.player.worldPosition || { x: 160, y: 640, facing: 'down' }),
        scene: this.player.currentScene || 'exterior_city',
        exteriorReturnPositions: this.player.exteriorReturnPositions || {}
      },
      progress: this.getProgress(),
      inventory: this.getInventory(),
      room: this.room.serialize(),
      combat: this.combat,
      settings: { ...this.state.settings }
    };
  }

  // ==========================================
  // Game Lifecycle Management
  // ==========================================

  /**
   * Initializes a fresh new game profile and persists it.
   * @param {string} [playerName='Sprachheld']
   * @returns {Object}
   */
  initNewGame(playerName = 'Sprachheld') {
    this.player.reset(playerName);
    this.room.reset();
    this.combat = null;
    this._syncState();
    this.save();
    return this.state;
  }

  // ==========================================
  // Scenario & Combat Workflow
  // ==========================================

  /**
   * Starts a combat scenario.
   * @param {string} scenarioId - 'airport_customs' | 'finding_directions' | 'cafe'
   * @returns {Combat}
   */
  startScenario(scenarioId) {
    return this.startCombat(scenarioId);
  }

  /**
   * Starts a combat encounter by loading scenario from content database.
   * @param {string} scenarioId
   * @returns {Combat}
   */
  startCombat(scenarioId) {
    const cleanId = String(scenarioId).trim().toLowerCase();
    let scenario = null;

    if (this.content && typeof this.content.getScenario === 'function') {
      scenario = this.content.getScenario(cleanId);
    } else if (this.content && Array.isArray(this.content.scenarios)) {
      scenario = this.content.scenarios.find(
        s => s.id?.toLowerCase() === cleanId || s.alias?.toLowerCase() === cleanId
      );
    } else if (this.content && typeof this.content === 'object' && this.content.scenarios) {
      const list = Array.isArray(this.content.scenarios)
        ? this.content.scenarios
        : Object.values(this.content.scenarios);
      scenario = list.find(s => s.id?.toLowerCase() === cleanId || s.alias?.toLowerCase() === cleanId);
    }

    if (!scenario) {
      // Robust fallback scenario definition if content is minimal or headless
      scenario = {
        id: cleanId,
        title: cleanId.replace(/_/g, ' ').toUpperCase(),
        npc: { name: 'NPC Opponent', role: 'German Speaker', avatar: '🧑‍💼' },
        enemy: { name: 'NPC Opponent', maxShield: 100 },
        questions: [
          { prompt: 'Frage 1: Wie heißt das?', options: ['Option A', 'Option B', 'Option C', 'Option D'], correctIndex: 0, correctAnswer: 'Option A', explanation: 'Richtig!' },
          { prompt: 'Frage 2: Wo ist der Bahnhof?', options: ['Links', 'Geradeaus', 'Rechts', 'Oben'], correctIndex: 1, correctAnswer: 'Geradeaus', explanation: 'Richtig!' },
          { prompt: 'Frage 3: Was kostet das?', options: ['Ein Euro', 'Zwei Euro', 'Drei Euro', 'Vier Euro'], correctIndex: 2, correctAnswer: 'Drei Euro', explanation: 'Richtig!' },
          { prompt: 'Frage 4: Wie spät ist es?', options: ['12 Uhr', '13 Uhr', '14 Uhr', '15 Uhr'], correctIndex: 3, correctAnswer: '15 Uhr', explanation: 'Richtig!' }
        ]
      };
    }

    this.combat = new Combat(scenario);
    return this.combat;
  }

  /**
   * Retrieves the currently active question from combat.
   * @returns {Object|null}
   */
  getCurrentQuestion() {
    if (!this.combat || this.combat.status !== COMBAT_PHASES.ACTIVE) {
      return null;
    }
    return this.combat.getCurrentQuestion();
  }

  /**
   * Submits an answer choice in the active combat encounter.
   * Updates stats, awards rewards on victory/defeat, and auto-saves.
   * 
   * @param {number|string} optionIndex - Chosen option index or text
   * @returns {Object} Detailed turn result
   */
  submitAnswer(optionIndex) {
    if (!this.combat) {
      throw new Error('No active combat encounter.');
    }

    if (this.combat.status !== COMBAT_PHASES.ACTIVE) {
      return {
        ignored: true,
        status: this.combat.status,
        phase: this.combat.phase,
        message: `Combat has already ended with status "${this.combat.status}".`
      };
    }

    const result = this.combat.submitAnswer(optionIndex);
    this.player.recordQuestion(result.correct);

    if (result.isVictory) {
      if (result.reward) {
        this.player.addCoins(result.reward.totalCoins);
        this.player.addXp(result.reward.xp);
      }
      this.player.recordScenarioComplete(this.combat.scenarioId);
      this.save();
    } else if (result.isDefeat) {
      if (result.reward) {
        this.player.addCoins(result.reward.consolationCoins || result.reward.totalCoins || 10);
      }
      this.player.recordBattleLost();
      this.save();
    }

    return result;
  }

  // ==========================================
  // Shop & Economy
  // ==========================================

  /**
   * Buys an item from the shop.
   * @param {string} itemId
   * @returns {{ success: boolean, code: string, message: string, item?: Object, remainingCoins?: number }}
   */
  purchaseItem(itemId) {
    return this.buyItem(itemId);
  }

  /**
   * Buys an item from the shop and auto-saves on success.
   * @param {string} itemId
   * @returns {{ success: boolean, code: string, message: string, item?: Object, remainingCoins?: number }}
   */
  buyItem(itemId) {
    const result = this.shop.buyItem(this.player, itemId);
    if (result.success) {
      this.save();
    }
    return result;
  }

  // ==========================================
  // Room & Character Customization
  // ==========================================

  /**
   * Equips or clears an item in the room layout.
   * @param {string} slot - 'bed' | 'desk' | 'plant' | 'lamp' | 'wallArt' | 'wallpaper' | 'flooring'
   * @param {string|null} itemId
   * @returns {{ success: boolean, message: string }}
   */
  placeRoomItem(slot, itemId) {
    return this.equipRoomItem(slot, itemId);
  }

  /**
   * Equips or clears an item in the room layout and auto-saves on success.
   * @param {string} slot
   * @param {string|null} itemId
   * @returns {{ success: boolean, message: string }}
   */
  equipRoomItem(slot, itemId) {
    const result = this.room.equipItem(this.player, slot, itemId);
    if (result.success) {
      this.save();
    }
    return result;
  }

  /**
   * Equips or unequips a character cosmetic item (outfit, hat, accessory).
   * @param {string} slot - 'outfit' | 'hat' | 'accessory'
   * @param {string|null} itemId
   * @returns {{ success: boolean, message: string }}
   */
  equipCharacterItem(slot, itemId) {
    const result = this.player.equipItem(slot, itemId);
    if (result.success) {
      this.save();
    }
    return result;
  }

  // ==========================================
  // Persistence & Corruption Recovery
  // ==========================================

  /**
   * Serializes current game state and writes to storage.
   * @returns {boolean} True if successfully saved
   */
  save() {
    if (!this.storage) return false;
    try {
      const payload = {
        version: 1,
        timestamp: new Date().toISOString(),
        player: this.player.serialize(),
        world: this.player.worldPosition ? { ...this.player.worldPosition } : { x: 160, y: 640, facing: 'down' },
        progress: {
          completedScenarios: [...this.player.completedScenarios],
          unlockedScenarios: [...this.player.unlockedScenarios],
          stats: { ...this.player.stats }
        },
        inventory: {
          unlockedItems: [...(this.player.inventory.unlockedItems || [])]
        },
        room: this.room.serialize(),
        settings: { ...this.state.settings }
      };

      const serialized = JSON.stringify(payload);
      this.storage.setItem(SAVE_KEY, serialized);
      return true;
    } catch (err) {
      console.warn('GameEngine: Failed to save game state:', err);
      return false;
    }
  }

  /**
   * Loads game state from storage.
   * If corrupted or missing, gracefully recovers to default state with backup.
   * 
   * @returns {Object} Loaded and sanitized state object
   */
  load() {
    if (!this.storage) {
      this.initNewGame('Sprachheld');
      return this.state;
    }

    const raw = this.storage.getItem(SAVE_KEY);
    if (!raw) {
      this.initNewGame('Sprachheld');
      return this.state;
    }

    try {
      const parsed = JSON.parse(raw);

      // Validate required minimum schema structure
      if (!parsed || typeof parsed !== 'object' || !parsed.player || typeof parsed.player !== 'object' || !parsed.inventory || typeof parsed.inventory !== 'object') {
        throw new Error('Malformed or incomplete save state payload.');
      }

      // Restore sub-models
      this.player.deserialize(parsed);
      this.room.deserialize(parsed);

      if (parsed.settings && typeof parsed.settings === 'object') {
        this.state.settings = { ...this.state.settings, ...parsed.settings };
      }

      // Defensive bounds sanitization
      this.player.coins = Math.max(0, Number(this.player.coins) || 0);

      this._syncState();
      return this.state;
    } catch (err) {
      console.warn('GameEngine.load(): Save state corrupted or invalid. Recovering to clean state:', err);

      // Backup corrupted payload
      try {
        this.storage.setItem(SAVE_BACKUP_KEY, String(raw));
      } catch (_) {}

      // Reset and save fresh clean state
      this.initNewGame('Sprachheld');
      return this.state;
    }
  }

  /**
   * Resets game state to clean defaults and removes save from storage.
   * @returns {Object} Clean state
   */
  reset() {
    if (this.storage) {
      this.storage.removeItem(SAVE_KEY);
    }
    this.player.reset('Sprachheld');
    this.room.reset();
    this.combat = null;
    this._syncState();
    return this.state;
  }
}
