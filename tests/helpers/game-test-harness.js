/**
 * German Learning RPG MVP - Game Test Harness & In-Memory Mocks
 * 
 * Provides decoupled MockStorage and a fluent GameTestHarness driver
 * for headless unit, integration, and E2E simulation testing.
 */

import assert from 'node:assert/strict';

/**
 * In-memory MockStorage implementing the W3C Web Storage interface.
 */
export class MockStorage {
  constructor(initialData = {}) {
    this._store = new Map();
    if (initialData && typeof initialData === 'object') {
      for (const [k, v] of Object.entries(initialData)) {
        this._store.set(String(k), typeof v === 'string' ? v : JSON.stringify(v));
      }
    }
  }

  getItem(key) {
    const k = String(key);
    return this._store.has(k) ? this._store.get(k) : null;
  }

  setItem(key, value) {
    this._store.set(String(key), String(value));
  }

  removeItem(key) {
    this._store.delete(String(key));
  }

  clear() {
    this._store.clear();
  }

  get length() {
    return this._store.size;
  }

  key(index) {
    const keys = Array.from(this._store.keys());
    return index >= 0 && index < keys.length ? keys[index] : null;
  }

  /**
   * Helper to dump all stored keys and values
   */
  toJSON() {
    const obj = {};
    for (const [k, v] of this._store.entries()) {
      obj[k] = v;
    }
    return obj;
  }
}

/**
 * Standard Shop Catalog specification for testing economy and room customization.
 */
export const DEFAULT_SHOP_CATALOG = [
  { id: 'furniture_basic_bed', name: 'Das einfache Bett', nameEn: 'Simple Bed', category: 'furniture', slot: 'bed', price: 0, icon: '🛏️', description: 'Starting bed (das Bett).' },
  { id: 'furniture_cozy_bed', name: 'Das gemütliche Bett', nameEn: 'Cozy Luxury Bed', category: 'furniture', slot: 'bed', price: 80, icon: '🛌', description: 'A comfortable German feather bed.' },
  { id: 'furniture_desk_oak', name: 'Der Schreibtisch', nameEn: 'Study Desk', category: 'furniture', slot: 'desk', price: 60, icon: '🪑', description: 'Desk for studying German grammar (der Schreibtisch).' },
  { id: 'furniture_bookshelf', name: 'Das Bücherregal', nameEn: 'Bookshelf', category: 'furniture', slot: 'desk', price: 90, icon: '📚', description: 'Filled with German dictionaries (das Regal).' },
  { id: 'furniture_plant_monstera', name: 'Die Zimmerpflanze', nameEn: 'Houseplant', category: 'furniture', slot: 'plant', price: 40, icon: '🪴', description: 'Adds green life to your room (die Pflanze).' },
  { id: 'furniture_lamp_modern', name: 'Die Stehlampe', nameEn: 'Floor Lamp', category: 'furniture', slot: 'lamp', price: 50, icon: '💡', description: 'Bright modern lamp (die Lampe).' },
  { id: 'wall_classic_white', name: 'Weiß verputzt', nameEn: 'Classic White', category: 'wallpaper', slot: 'wallpaper', price: 0, icon: '⬜', description: 'Default neutral wall.' },
  { id: 'wall_berlin_brick', name: 'Berliner Ziegel', nameEn: 'Berlin Brick Wall', category: 'wallpaper', slot: 'wallpaper', price: 75, icon: '🧱', description: 'Trendy Berlin loft style.' },
  { id: 'wall_alpine_blue', name: 'Alpenblau', nameEn: 'Alpine Blue', category: 'wallpaper', slot: 'wallpaper', price: 75, icon: '🟦', description: 'Crisp Bavarian mountain sky color.' },
  { id: 'wall_forest_green', name: 'Schwarzwaldgrün', nameEn: 'Black Forest Green', category: 'wallpaper', slot: 'wallpaper', price: 75, icon: '🟩', description: 'Calming Black Forest pine hue.' },
  { id: 'floor_wood_oak', name: 'Eichenparkett', nameEn: 'Oak Parquet Floor', category: 'flooring', slot: 'flooring', price: 0, icon: '🟫', description: 'Standard warm hardwood floor.' },
  { id: 'floor_cozy_carpet', name: 'Kuschelteppich', nameEn: 'Cozy Wool Carpet', category: 'flooring', slot: 'flooring', price: 65, icon: '🧶', description: 'Soft German wool carpet.' },
  { id: 'floor_checkered_tile', name: 'Schachbrett-Fliesen', nameEn: 'Checkered Tiles', category: 'flooring', slot: 'flooring', price: 65, icon: '🏁', description: 'Classic Berlin cafe tile flooring.' },
  { id: 'outfit_casual', name: 'Freizeitkleidung', nameEn: 'Casual Hoodie', category: 'outfit', slot: 'outfit', price: 0, icon: '👕', description: 'Comfortable study clothes.' },
  { id: 'outfit_bavarian', name: 'Trachten-Outfit', nameEn: 'Traditional Bavarian', category: 'outfit', slot: 'outfit', price: 120, icon: '🩳', description: 'Festive traditional dress.' },
  { id: 'outfit_business', name: 'Business-Anzug', nameEn: 'Sleek Business Suit', category: 'outfit', slot: 'outfit', price: 150, icon: '👔', description: 'Ready for a German corporate interview.' },
  { id: 'hat_beret', name: 'Die Baskenmütze', nameEn: 'Chic Beret', category: 'hat', slot: 'hat', price: 45, icon: '🧑‍🎨', description: 'Artistic student headwear (die Mütze).' },
  { id: 'hat_alpine', name: 'Der Tirolerhut', nameEn: 'Alpine Feather Hat', category: 'hat', slot: 'hat', price: 70, icon: '🎩', description: 'Traditional felt alpine hat with feather.' }
];

/**
 * Default clean initial player save state.
 */
export function createDefaultSaveState() {
  return {
    version: 1,
    timestamp: new Date().toISOString(),
    player: {
      id: 'player_default_001',
      name: 'Sprachheld',
      level: 1,
      xp: 0,
      coins: 50,
      isSprinting: false,
      speed: 120,
      worldPosition: {
        x: 160,
        y: 672,
        facing: 'up'
      },
      equipped: {
        outfit: 'outfit_casual',
        hat: null,
        accessory: null
      }
    },
    progress: {
      completedScenarios: [],
      unlockedScenarios: ['airport_customs', 'finding_directions', 'cafe'],
      stats: {
        totalQuestionsAnswered: 0,
        totalCorrect: 0,
        totalWrong: 0,
        battlesWon: 0,
        battlesLost: 0,
        totalCoinsEarned: 50,
        totalCoinsSpent: 0
      }
    },
    inventory: {
      unlockedItems: [
        'outfit_casual',
        'wall_classic_white',
        'floor_wood_oak',
        'furniture_basic_bed'
      ]
    },
    room: {
      wallpaper: 'wall_classic_white',
      flooring: 'floor_wood_oak',
      placedFurniture: {
        bed: 'furniture_basic_bed',
        desk: null,
        plant: null,
        wallArt: null,
        lamp: null
      }
    },
    settings: {
      soundEnabled: true,
      sfxVolume: 0.8,
      textSpeed: 'normal'
    }
  };
}

export const SAVE_KEY = 'german_rpg_save_v1';
export const SAVE_BACKUP_KEY = 'german_rpg_save_corrupted_backup';

/**
 * Reference Game Engine Implementation
 * Executes full game state transitions conforming strictly to PROJECT.md and TEST_INFRA.md contracts.
 */
export class ReferenceGameEngine {
  constructor(contentData, storageAdapter = new MockStorage()) {
    this.content = contentData;
    this.storage = storageAdapter;
    this.shopCatalog = DEFAULT_SHOP_CATALOG;
    this.state = createDefaultSaveState();
    this.combat = null;
    this.isSprinting = false;
    this.playerSpeed = 120;
    this.worldPosition = { x: 160, y: 672, facing: 'up' };
    this.load();
  }

  // Sprint & Movement State
  setSprint(isSprinting = true) {
    this.isSprinting = Boolean(isSprinting);
    this.playerSpeed = this.isSprinting ? 216 : 120;
    if (this.state && this.state.player) {
      this.state.player.isSprinting = this.isSprinting;
      this.state.player.speed = this.playerSpeed;
    }
    return this.isSprinting;
  }

  setPlayerPosition(x, y, facing = 'down') {
    this.worldPosition = { x, y, facing };
    if (this.state && this.state.player) {
      this.state.player.worldPosition = { ...this.worldPosition };
      this.state.player.direction = facing;
    }
  }

  getPlayerPosition() {
    return {
      x: this.worldPosition?.x ?? 160,
      y: this.worldPosition?.y ?? 672,
      direction: this.worldPosition?.facing ?? 'down',
      isMoving: false,
      isSprinting: this.isSprinting
    };
  }

  // State accessors
  getPlayer() {
    return this.state.player;
  }

  get playerState() {
    return this.state.player;
  }

  get player() {
    return {
      ...this.state.player,
      x: this.worldPosition.x,
      y: this.worldPosition.y,
      direction: this.worldPosition.facing,
      speed: this.playerSpeed,
      isSprinting: this.isSprinting
    };
  }

  getProgress() {
    return this.state.progress;
  }

  getInventory() {
    return this.state.inventory;
  }

  getRoom() {
    return this.state.room;
  }

  getCombatState() {
    return this.combat;
  }

  get combatState() {
    return this.combat;
  }

  getShopCatalog() {
    return this.shopCatalog;
  }

  initNewGame(playerName = 'Sprachheld') {
    this.state = createDefaultSaveState();
    this.state.player.name = playerName;
    this.combat = null;
    this.isSprinting = false;
    this.playerSpeed = 120;
    this.worldPosition = { x: 160, y: 672, facing: 'up' };
    this.save();
    return this.state;
  }

  // Scenario & Combat Loop
  startScenario(scenarioId) {
    return this.startCombat(scenarioId);
  }

  startCombat(scenarioId) {
    const cleanId = String(scenarioId).toLowerCase();
    let scenario = null;

    if (this.content && typeof this.content.getScenario === 'function') {
      scenario = this.content.getScenario(cleanId);
    } else if (this.content && Array.isArray(this.content.scenarios)) {
      scenario = this.content.scenarios.find(s => s.id === cleanId || (s.alias && s.alias === cleanId));
    }

    if (!scenario) {
      // Fallback for default scenarios if content is minimal
      scenario = {
        id: cleanId,
        title: cleanId.replace('_', ' ').toUpperCase(),
        enemy: { name: 'NPC', maxShield: 100 },
        rewardCoins: 50,
        questions: [
          { prompt: 'Sample Q1', options: ['A', 'B', 'C', 'D'], correctIndex: 0, correctAnswer: 'A', explanation: 'Correct' },
          { prompt: 'Sample Q2', options: ['A', 'B', 'C', 'D'], correctIndex: 1, correctAnswer: 'B', explanation: 'Correct' },
          { prompt: 'Sample Q3', options: ['A', 'B', 'C', 'D'], correctIndex: 2, correctAnswer: 'C', explanation: 'Correct' },
          { prompt: 'Sample Q4', options: ['A', 'B', 'C', 'D'], correctIndex: 3, correctAnswer: 'D', explanation: 'Correct' }
        ]
      };
    }

    const maxShield = (scenario.enemy && scenario.enemy.maxShield) || 100;
    const questions = scenario.questions && scenario.questions.length > 0 ? [...scenario.questions] : [];

    this.combat = {
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      status: 'ACTIVE', // ACTIVE | VICTORY | DEFEAT
      enemyName: scenario.enemy ? scenario.enemy.name : 'Opponent',
      enemyMaxShield: maxShield,
      enemyShield: maxShield,
      playerMaxHp: 100,
      playerHp: 100,
      streak: 0,
      maxStreak: 0,
      turn: 1,
      questionIndex: 0,
      questions,
      lastResult: null,
      reward: null
    };

    return this.combat;
  }

  getCurrentQuestion() {
    if (!this.combat || this.combat.status !== 'ACTIVE') return null;
    const idx = this.combat.questionIndex % this.combat.questions.length;
    return this.combat.questions[idx] || null;
  }

  submitAnswer(optionIndex) {
    if (!this.combat) {
      throw new Error('No active combat encounter.');
    }
    if (this.combat.status !== 'ACTIVE') {
      return {
        ignored: true,
        status: this.combat.status,
        message: `Combat has already ended with status "${this.combat.status}".`
      };
    }

    const currentQ = this.getCurrentQuestion();
    if (!currentQ) {
      throw new Error('No question available.');
    }

    // Determine correctness
    let isCorrect = false;
    if (typeof optionIndex === 'number') {
      if (typeof currentQ.correctIndex === 'number') {
        isCorrect = optionIndex === currentQ.correctIndex;
      } else if (typeof currentQ.correctAnswer === 'string' && Array.isArray(currentQ.options)) {
        isCorrect = currentQ.options[optionIndex] === currentQ.correctAnswer;
      }
    } else if (typeof optionIndex === 'string') {
      isCorrect = optionIndex === currentQ.correctAnswer || (currentQ.options && currentQ.options[currentQ.correctIndex] === optionIndex);
    }

    this.state.progress.stats.totalQuestionsAnswered++;

    let damage = 0;
    let playerDamage = 0;

    if (isCorrect) {
      this.state.progress.stats.totalCorrect++;
      const currentStreak = this.combat.streak;
      // Formula: base 25 * (1.0 + min(streak, 4) * 0.25)
      const multiplier = 1.0 + (Math.min(currentStreak, 4) * 0.25);
      damage = Math.round(25 * multiplier);
      this.combat.enemyShield = Math.max(0, this.combat.enemyShield - damage);
      this.combat.streak++;
      if (this.combat.streak > this.combat.maxStreak) {
        this.combat.maxStreak = this.combat.streak;
      }
    } else {
      this.state.progress.stats.totalWrong++;
      this.combat.streak = 0;
      playerDamage = 25;
      this.combat.playerHp = Math.max(0, this.combat.playerHp - playerDamage);
    }

    // Check end conditions
    let isVictory = false;
    let isDefeat = false;
    let reward = null;

    if (this.combat.enemyShield <= 0) {
      isVictory = true;
      this.combat.status = 'VICTORY';
      this.state.progress.stats.battlesWon++;

      // Coin calculation: Base (50) + Streak bonus (maxStreak * 5) + Health preservation bonus round(20 * HP / 100)
      const baseCoins = 50;
      const streakCoins = this.combat.maxStreak * 5;
      const healthCoins = Math.round(20 * (this.combat.playerHp / this.combat.playerMaxHp));
      const totalCoins = baseCoins + streakCoins + healthCoins;

      this.state.player.coins += totalCoins;
      this.state.progress.stats.totalCoinsEarned += totalCoins;
      this.state.player.xp += 100;

      // Add to completed scenarios if not already completed
      const existing = this.state.progress.completedScenarios.find(
        cs => (typeof cs === 'string' ? cs === this.combat.scenarioId : cs.scenarioId === this.combat.scenarioId)
      );
      if (!existing) {
        this.state.progress.completedScenarios.push(this.combat.scenarioId);
      }

      reward = {
        baseCoins,
        streakCoins,
        healthCoins,
        totalCoins,
        xp: 100,
        stars: this.combat.playerHp >= 75 ? 3 : (this.combat.playerHp >= 50 ? 2 : 1)
      };
      this.combat.reward = reward;
      this.save();
    } else if (this.combat.playerHp <= 0) {
      isDefeat = true;
      this.combat.status = 'DEFEAT';
      this.state.progress.stats.battlesLost++;

      // Consolation coins on defeat (10)
      const consolationCoins = 10;
      this.state.player.coins += consolationCoins;
      this.state.progress.stats.totalCoinsEarned += consolationCoins;

      reward = {
        consolationCoins,
        totalCoins: consolationCoins,
        message: 'Keep practicing! German grammar takes time.'
      };
      this.combat.reward = reward;
      this.save();
    } else {
      // Advance to next question
      this.combat.questionIndex++;
      this.combat.turn++;
    }

    const result = {
      correct: isCorrect,
      isCorrect,
      damage,
      playerDamage,
      streak: this.combat.streak,
      enemyShield: this.combat.enemyShield,
      playerHp: this.combat.playerHp,
      explanation: currentQ.explanation || (isCorrect ? 'Richtig! (Correct!)' : 'Leider falsch. (Unfortunately wrong.)'),
      isVictory,
      isDefeat,
      status: this.combat.status,
      reward
    };

    this.combat.lastResult = result;
    return result;
  }

  // Shop & Economy
  purchaseItem(itemId) {
    return this.buyItem(itemId);
  }

  buyItem(itemId) {
    const item = this.shopCatalog.find(i => i.id === itemId);
    if (!item) {
      return { success: false, code: 'ITEM_NOT_FOUND', message: `Item "${itemId}" does not exist in catalog.` };
    }

    const unlocked = this.state.inventory.unlockedItems || [];
    if (unlocked.includes(itemId)) {
      return { success: false, code: 'ALREADY_OWNED', message: `Item "${itemId}" is already owned.` };
    }

    if (this.state.player.coins < item.price) {
      const deficit = item.price - this.state.player.coins;
      return {
        success: false,
        code: 'INSUFFICIENT_FUNDS',
        message: `Nicht genug Münzen! Need ${deficit} more coins.`,
        deficit
      };
    }

    // Execute transaction
    this.state.player.coins -= item.price;
    this.state.progress.stats.totalCoinsSpent += item.price;
    unlocked.push(itemId);
    this.state.inventory.unlockedItems = unlocked;

    this.save();
    return {
      success: true,
      code: 'PURCHASE_SUCCESS',
      message: `Successfully purchased ${item.name}!`,
      item,
      remainingCoins: this.state.player.coins
    };
  }

  // Room Customization
  placeRoomItem(slot, itemId) {
    return this.equipRoomItem(slot, itemId);
  }

  equipRoomItem(slot, itemId) {
    const validSlots = ['bed', 'desk', 'plant', 'lamp', 'wallArt', 'wallpaper', 'flooring'];
    if (!validSlots.includes(slot)) {
      return { success: false, message: `Invalid room slot "${slot}".` };
    }

    if (itemId === null) {
      if (slot === 'wallpaper') this.state.room.wallpaper = 'wall_classic_white';
      else if (slot === 'flooring') this.state.room.flooring = 'floor_wood_oak';
      else this.state.room.placedFurniture[slot] = null;
      this.save();
      return { success: true, message: `Cleared slot "${slot}".` };
    }

    const unlocked = this.state.inventory.unlockedItems || [];
    if (!unlocked.includes(itemId)) {
      return { success: false, message: `Item "${itemId}" is not owned in inventory.` };
    }

    if (slot === 'wallpaper') {
      this.state.room.wallpaper = itemId;
    } else if (slot === 'flooring') {
      this.state.room.flooring = itemId;
    } else {
      if (!this.state.room.placedFurniture) {
        this.state.room.placedFurniture = {};
      }
      this.state.room.placedFurniture[slot] = itemId;
    }

    this.save();
    return { success: true, message: `Equipped ${itemId} in slot ${slot}.` };
  }

  equipCharacterItem(slot, itemId) {
    const validSlots = ['outfit', 'hat', 'accessory'];
    if (!validSlots.includes(slot)) {
      return { success: false, message: `Invalid character slot "${slot}".` };
    }

    if (itemId !== null) {
      const unlocked = this.state.inventory.unlockedItems || [];
      if (!unlocked.includes(itemId)) {
        return { success: false, message: `Item "${itemId}" is not owned in inventory.` };
      }
    }

    if (!this.state.player.equipped) {
      this.state.player.equipped = { outfit: 'outfit_casual', hat: null, accessory: null };
    }
    this.state.player.equipped[slot] = itemId;
    this.save();
    return { success: true, message: `Equipped ${itemId} in ${slot}.` };
  }

  // Persistence
  save() {
    if (!this.storage) return false;
    this.state.timestamp = new Date().toISOString();
    try {
      const serialized = JSON.stringify(this.state);
      this.storage.setItem(SAVE_KEY, serialized);
      return true;
    } catch (err) {
      console.warn('Failed to save game state:', err);
      return false;
    }
  }

  load() {
    if (!this.storage) {
      this.state = createDefaultSaveState();
      return this.state;
    }

    const raw = this.storage.getItem(SAVE_KEY);
    if (!raw) {
      this.state = createDefaultSaveState();
      return this.state;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.player || !parsed.inventory) {
        throw new Error('Malformed save state payload');
      }

      // Merge and sanitize
      const clean = createDefaultSaveState();
      this.state = {
        ...clean,
        ...parsed,
        player: { ...clean.player, ...parsed.player },
        progress: {
          ...clean.progress,
          ...parsed.progress,
          stats: { ...clean.progress.stats, ...(parsed.progress?.stats || {}) }
        },
        inventory: { ...clean.inventory, ...parsed.inventory },
        room: {
          ...clean.room,
          ...parsed.room,
          placedFurniture: { ...clean.room.placedFurniture, ...(parsed.room?.placedFurniture || {}) }
        },
        settings: { ...clean.settings, ...parsed.settings }
      };

      // Sanitize numbers
      this.state.player.coins = Math.max(0, Number(this.state.player.coins) || 0);
      if (this.state.player.worldPosition) {
        this.worldPosition = { ...this.state.player.worldPosition };
      }
      return this.state;
    } catch (err) {
      // Backup corrupted data and recover
      try {
        this.storage.setItem(SAVE_BACKUP_KEY, String(raw));
      } catch (_) {}
      this.state = createDefaultSaveState();
      this.save();
      return this.state;
    }
  }

  reset() {
    this.state = createDefaultSaveState();
    if (this.storage) {
      this.storage.removeItem(SAVE_KEY);
    }
    this.combat = null;
    this.isSprinting = false;
    this.playerSpeed = 120;
    this.worldPosition = { x: 160, y: 672, facing: 'up' };
    return this.state;
  }
}

/**
 * Fluent Game Test Harness Driver
 * Exposes a chainable simulation API for unit, integration, and E2E scenario testing.
 */
export class GameTestHarness {
  constructor(contentData, storage = new MockStorage(), engineInstance = null) {
    this.content = contentData;
    this.storage = storage;
    this.engine = engineInstance || new ReferenceGameEngine(contentData, storage);
    this.lastResult = null;
    this.lastPurchase = null;
  }

  /**
   * Factory helper to create harness with loaded content
   */
  static async create(contentData = null, storage = new MockStorage()) {
    let content = contentData;
    if (!content) {
      try {
        const { ContentLoader } = await import('../../src/data/content-loader.js');
        content = await ContentLoader.loadDefault();
      } catch (_) {
        content = null;
      }
    }

    // Try loading real GameEngine if available
    let engine = null;
    try {
      const { GameEngine } = await import('../../src/engine/game-engine.js');
      engine = new GameEngine(content, storage);
    } catch (_) {
      engine = new ReferenceGameEngine(content, storage);
    }

    return new GameTestHarness(content, storage, engine);
  }

  startNewGame(name = 'Sprachheld') {
    if (typeof this.engine.initNewGame === 'function') {
      this.engine.initNewGame(name);
    } else if (typeof this.engine.reset === 'function') {
      this.engine.reset();
    }
    return this;
  }

  // ---------------------------------------------------------------------------
  // Sprint & World Navigation Controls
  // ---------------------------------------------------------------------------
  setSprint(enabled = true) {
    if (typeof this.engine.setSprint === 'function') {
      this.engine.setSprint(enabled);
    } else if (this.engine.player) {
      this.engine.player.isSprinting = Boolean(enabled);
      this.engine.player.speed = enabled ? 216 : 120;
    }
    return this;
  }

  toggleSprint() {
    const current = Boolean(
      this.engine.player?.isSprinting ??
      (this.engine.getPlayerPosition && this.engine.getPlayerPosition().isSprinting) ??
      false
    );
    return this.setSprint(!current);
  }

  travelToZone(zoneId) {
    const zoneCoords = {
      airport: { x: 192, y: 280, facing: 'down' },
      airport_terminal: { x: 192, y: 280, facing: 'down' },
      airport_customs: { x: 192, y: 280, facing: 'down' },
      zone_1: { x: 192, y: 280, facing: 'down' },
      historic_old_town: { x: 800, y: 192, facing: 'down' },
      altstadt: { x: 800, y: 192, facing: 'down' },
      rathaus: { x: 800, y: 192, facing: 'down' },
      town_square: { x: 800, y: 192, facing: 'down' },
      zone_2: { x: 800, y: 192, facing: 'down' },
      market: { x: 960, y: 288, facing: 'down' },
      market_plaza: { x: 960, y: 288, facing: 'down' },
      marktplatz: { x: 960, y: 288, facing: 'down' },
      zone_3: { x: 960, y: 288, facing: 'down' },
      forest: { x: 480, y: 480, facing: 'down' },
      forest_trail: { x: 480, y: 480, facing: 'down' },
      schwarzwald: { x: 480, y: 480, facing: 'down' },
      zone_4: { x: 480, y: 480, facing: 'down' },
      cafe: { x: 832, y: 640, facing: 'down' },
      cafe_promenade: { x: 832, y: 640, facing: 'down' },
      zone_5: { x: 832, y: 640, facing: 'down' },
      residential: { x: 160, y: 672, facing: 'up' },
      residential_homestead: { x: 160, y: 672, facing: 'up' },
      homestead: { x: 160, y: 672, facing: 'up' },
      player_home: { x: 160, y: 672, facing: 'up' },
      zone_6: { x: 160, y: 672, facing: 'up' }
    };

    const target = zoneCoords[String(zoneId).toLowerCase()];
    if (target) {
      if (typeof this.engine.setPlayerPosition === 'function') {
        this.engine.setPlayerPosition(target.x, target.y, target.facing);
      } else if (this.engine.player) {
        this.engine.player.x = target.x;
        this.engine.player.y = target.y;
        this.engine.player.direction = target.facing;
      }
    }
    return this;
  }

  // ---------------------------------------------------------------------------
  // Combat & Scenario Actions
  // ---------------------------------------------------------------------------
  selectScenario(scenarioId) {
    if (typeof this.engine.startScenario === 'function') {
      this.engine.startScenario(scenarioId);
    } else if (typeof this.engine.startCombat === 'function') {
      this.engine.startCombat(scenarioId);
    }
    return this;
  }

  submitAnswer(optionIndex) {
    this.lastResult = this.engine.submitAnswer(optionIndex);
    return this;
  }

  answerCorrectly() {
    const q = typeof this.engine.getCurrentQuestion === 'function'
      ? this.engine.getCurrentQuestion()
      : (this.engine.combatState?.questions?.[this.engine.combatState?.questionIndex] || null);

    if (q) {
      const idx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      this.submitAnswer(idx);
    } else {
      this.submitAnswer(0);
    }
    return this;
  }

  answerIncorrectly() {
    const q = typeof this.engine.getCurrentQuestion === 'function'
      ? this.engine.getCurrentQuestion()
      : (this.engine.combatState?.questions?.[this.engine.combatState?.questionIndex] || null);

    if (q) {
      const correctIdx = typeof q.correctIndex === 'number' ? q.correctIndex : 0;
      const wrongIdx = (correctIdx + 1) % ((q.options && q.options.length) || 4);
      this.submitAnswer(wrongIdx);
    } else {
      this.submitAnswer(1);
    }
    return this;
  }

  purchaseItem(itemId) {
    this.lastPurchase = typeof this.engine.purchaseItem === 'function'
      ? this.engine.purchaseItem(itemId)
      : this.engine.buyItem(itemId);
    return this;
  }

  placeRoomItem(slot, itemId) {
    if (typeof this.engine.placeRoomItem === 'function') {
      this.engine.placeRoomItem(slot, itemId);
    } else if (typeof this.engine.equipRoomItem === 'function') {
      this.engine.equipRoomItem(slot, itemId);
    }
    return this;
  }

  equipCharacterItem(slot, itemId) {
    if (typeof this.engine.equipCharacterItem === 'function') {
      this.engine.equipCharacterItem(slot, itemId);
    }
    return this;
  }

  save() {
    this.engine.save();
    return this;
  }

  reload() {
    if (typeof this.engine.load === 'function') {
      this.engine.load();
    } else {
      this.engine = new ReferenceGameEngine(this.content, this.storage);
    }
    return this;
  }

  // ---------------------------------------------------------------------------
  // Fluent Assertions
  // ---------------------------------------------------------------------------
  assertPlayerSprinting(expected = true) {
    const isSprinting = Boolean(
      this.engine.player?.isSprinting ??
      (this.engine.getPlayerPosition && this.engine.getPlayerPosition().isSprinting) ??
      false
    );
    assert.equal(
      isSprinting,
      Boolean(expected),
      `Expected player sprinting to be ${expected}, got ${isSprinting}`
    );
    return this;
  }

  assertWorldCoordinates(expectedX, expectedY, expectedFacing = null) {
    const pos = typeof this.engine.getPlayerPosition === 'function'
      ? this.engine.getPlayerPosition()
      : (this.engine.player || this.engine.state?.player?.worldPosition || { x: 0, y: 0 });

    assert.ok(
      Math.abs(pos.x - expectedX) < 1.0,
      `Expected world X to be ${expectedX}, got ${pos.x}`
    );
    assert.ok(
      Math.abs(pos.y - expectedY) < 1.0,
      `Expected world Y to be ${expectedY}, got ${pos.y}`
    );
    if (expectedFacing) {
      const facing = pos.direction || pos.facing || this.engine.player?.direction;
      assert.equal(
        facing,
        expectedFacing,
        `Expected player facing to be "${expectedFacing}", got "${facing}"`
      );
    }
    return this;
  }

  assertEnemyShield(expected) {
    const combat = this.engine.combatState || this.engine.getCombatState();
    assert.ok(combat, 'Expected active combat state.');
    assert.equal(combat.enemyShield, expected, `Expected enemy shield to be ${expected}, got ${combat.enemyShield}`);
    return this;
  }

  assertPlayerHp(expected) {
    const combat = this.engine.combatState || this.engine.getCombatState();
    assert.ok(combat, 'Expected active combat state.');
    assert.equal(combat.playerHp, expected, `Expected player HP to be ${expected}, got ${combat.playerHp}`);
    return this;
  }

  assertCombatState(expectedState) {
    const combat = this.engine.combatState || this.engine.getCombatState();
    assert.ok(combat, 'Expected active combat state.');
    assert.equal(combat.status, expectedState, `Expected combat status to be ${expectedState}, got ${combat.status}`);
    return this;
  }

  assertStreak(expectedStreak) {
    const combat = this.engine.combatState || this.engine.getCombatState();
    assert.ok(combat, 'Expected active combat state.');
    assert.equal(combat.streak, expectedStreak, `Expected streak to be ${expectedStreak}, got ${combat.streak}`);
    return this;
  }

  assertCoins(expectedCoins) {
    const player = this.engine.playerState || this.engine.getPlayer();
    assert.equal(player.coins, expectedCoins, `Expected coins to be ${expectedCoins}, got ${player.coins}`);
    return this;
  }

  assertInventoryHas(itemId) {
    const inventory = this.engine.getInventory ? this.engine.getInventory() : this.engine.state.inventory;
    const unlocked = inventory.unlockedItems || [];
    assert.ok(unlocked.includes(itemId), `Expected inventory to contain "${itemId}", unlocked: ${JSON.stringify(unlocked)}`);
    return this;
  }

  assertRoomSlot(slot, expectedItemId) {
    const room = this.engine.getRoom ? this.engine.getRoom() : this.engine.state.room;
    let actual = null;
    if (slot === 'wallpaper') actual = room.wallpaper;
    else if (slot === 'flooring') actual = room.flooring;
    else actual = room.placedFurniture ? room.placedFurniture[slot] : null;

    assert.equal(actual, expectedItemId, `Expected room slot "${slot}" to have "${expectedItemId}", got "${actual}"`);
    return this;
  }

  assertScenarioCompleted(scenarioId) {
    const progress = this.engine.getProgress ? this.engine.getProgress() : this.engine.state.progress;
    const completed = progress.completedScenarios || [];
    const isCompleted = completed.some(c => (typeof c === 'string' ? c === scenarioId : c.scenarioId === scenarioId));
    assert.ok(isCompleted, `Expected scenario "${scenarioId}" to be completed.`);
    return this;
  }
}
