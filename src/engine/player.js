/**
 * German Learning RPG MVP - Player Model & State Management
 * 
 * Manages player profile, progression, stats, inventory, equipment,
 * and experience/level calculations with state serialization.
 */

export const INITIAL_PLAYER_COINS = 50;
export const INITIAL_PLAYER_HP = 100;
export const INITIAL_PLAYER_LEVEL = 1;

export const DEFAULT_INVENTORY_ITEMS = [
  'outfit_casual',
  'wall_classic_white',
  'floor_wood_oak',
  'furniture_basic_bed'
];

export const DEFAULT_UNLOCKED_SCENARIOS = [
  'airport_customs',
  'finding_directions',
  'cafe'
];

/**
 * Generates the clean canonical default save state structure.
 * @param {string} [name='Sprachheld']
 * @returns {Object}
 */
export function createDefaultSaveState(name = 'Sprachheld') {
  return {
    version: 1,
    timestamp: new Date().toISOString(),
    player: {
      id: 'player_default_001',
      name,
      level: INITIAL_PLAYER_LEVEL,
      xp: 0,
      coins: INITIAL_PLAYER_COINS,
      hp: INITIAL_PLAYER_HP,
      maxHp: INITIAL_PLAYER_HP,
      equipped: {
        outfit: 'outfit_casual',
        hat: null,
        accessory: null
      },
      worldPosition: {
        x: 160,
        y: 640,
        facing: 'down'
      },
      currentScene: 'exterior_city',
      exteriorReturnPositions: {}
    },
    world: {
      x: 160,
      y: 640,
      facing: 'down',
      scene: 'exterior_city'
    },
    progress: {
      completedScenarios: [],
      unlockedScenarios: [...DEFAULT_UNLOCKED_SCENARIOS],
      stats: {
        totalQuestionsAnswered: 0,
        totalCorrect: 0,
        totalWrong: 0,
        battlesWon: 0,
        battlesLost: 0,
        totalCoinsEarned: INITIAL_PLAYER_COINS,
        totalCoinsSpent: 0,
        maxStreak: 0,
        gamesPlayed: 0,
        questionsAnswered: 0,
        correctAnswers: 0
      }
    },
    inventory: {
      unlockedItems: [...DEFAULT_INVENTORY_ITEMS]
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

export class Player {
  /**
   * @param {Object} [initialData] - Optional seed data
   */
  constructor(initialData = null) {
    this.reset('Sprachheld');
    if (initialData) {
      this.deserialize(initialData);
    }
  }

  /**
   * Resets the player instance to clean default state.
   * @param {string} [name='Sprachheld']
   */
  reset(name = 'Sprachheld') {
    this.id = 'player_default_001';
    this.name = name;
    this.level = INITIAL_PLAYER_LEVEL;
    this.xp = 0;
    this.coins = INITIAL_PLAYER_COINS;
    this.hp = INITIAL_PLAYER_HP;
    this.maxHp = INITIAL_PLAYER_HP;

    this.equipped = {
      outfit: 'outfit_casual',
      hat: null,
      accessory: null
    };

    this.worldPosition = {
      x: 160,
      y: 640,
      facing: 'down'
    };

    this.currentScene = 'exterior_city';
    this.exteriorReturnPositions = {};

    this.inventory = {
      unlockedItems: [...DEFAULT_INVENTORY_ITEMS]
    };

    this.completedScenarios = [];
    this.unlockedScenarios = [...DEFAULT_UNLOCKED_SCENARIOS];

    this.stats = {
      totalQuestionsAnswered: 0,
      totalCorrect: 0,
      totalWrong: 0,
      battlesWon: 0,
      battlesLost: 0,
      totalCoinsEarned: INITIAL_PLAYER_COINS,
      totalCoinsSpent: 0,
      maxStreak: 0,
      gamesPlayed: 0,
      questionsAnswered: 0,
      correctAnswers: 0
    };
  }

  /**
   * Adds coins to player and logs to stats.
   * @param {number} amount
   * @returns {number} New coin balance
   */
  addCoins(amount) {
    const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
    this.coins += safeAmount;
    this.stats.totalCoinsEarned += safeAmount;
    return this.coins;
  }

  /**
   * Deducts coins from player if sufficient balance.
   * @param {number} amount
   * @returns {boolean} True if successful, false if insufficient balance
   */
  deductCoins(amount) {
    const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
    if (this.coins < safeAmount) {
      return false;
    }
    this.coins -= safeAmount;
    this.stats.totalCoinsSpent += safeAmount;
    return true;
  }

  /**
   * Checks if player owns an item in inventory.
   * @param {string} itemId
   * @returns {boolean}
   */
  hasItem(itemId) {
    if (!itemId || typeof itemId !== 'string') return false;
    const items = this.inventory.unlockedItems || [];
    return items.includes(itemId);
  }

  /**
   * Adds an item to the player inventory.
   * @param {string} itemId
   * @returns {boolean} True if newly added, false if already owned
   */
  addItem(itemId) {
    if (!itemId || typeof itemId !== 'string') return false;
    if (!this.inventory.unlockedItems) {
      this.inventory.unlockedItems = [];
    }
    if (this.hasItem(itemId)) {
      return false;
    }
    this.inventory.unlockedItems.push(itemId);
    return true;
  }

  /**
   * Adds XP and recalculates player level.
   * Level formula: Level 1 + floor(XP / 100)
   * @param {number} amount
   * @returns {{ xp: number, level: number, leveledUp: boolean }}
   */
  addXp(amount) {
    const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
    const previousLevel = this.level;
    this.xp += safeAmount;
    this.level = Math.max(1, Math.floor(this.xp / 100) + 1);
    return {
      xp: this.xp,
      level: this.level,
      leveledUp: this.level > previousLevel
    };
  }

  /**
   * Records question outcome in player stats.
   * @param {boolean} isCorrect
   */
  recordQuestion(isCorrect) {
    this.stats.totalQuestionsAnswered++;
    this.stats.questionsAnswered = this.stats.totalQuestionsAnswered;
    if (isCorrect) {
      this.stats.totalCorrect++;
      this.stats.correctAnswers = this.stats.totalCorrect;
    } else {
      this.stats.totalWrong++;
    }
    this.stats.gamesPlayed = this.stats.battlesWon + this.stats.battlesLost;
  }

  /**
   * Marks a scenario as completed and increments battlesWon.
   * @param {string} scenarioId
   */
  recordScenarioComplete(scenarioId) {
    if (!scenarioId) return;
    const cleanId = String(scenarioId).toLowerCase();
    const alreadyCompleted = this.completedScenarios.some(
      cs => (typeof cs === 'string' ? cs.toLowerCase() === cleanId : cs.scenarioId === cleanId)
    );

    if (!alreadyCompleted) {
      this.completedScenarios.push(cleanId);
    }
    this.stats.battlesWon++;
    this.stats.gamesPlayed = this.stats.battlesWon + this.stats.battlesLost;
  }

  /**
   * Records a battle loss.
   */
  recordBattleLost() {
    this.stats.battlesLost++;
    this.stats.gamesPlayed = this.stats.battlesWon + this.stats.battlesLost;
  }

  /**
   * Equips a cosmetic item (outfit, hat, accessory).
   * @param {string} slot - 'outfit' | 'hat' | 'accessory'
   * @param {string|null} itemId - Item ID or null to unequip
   * @returns {{ success: boolean, message: string }}
   */
  equipItem(slot, itemId) {
    const validSlots = ['outfit', 'hat', 'accessory'];
    if (!validSlots.includes(slot)) {
      return { success: false, message: `Invalid character slot "${slot}".` };
    }

    if (itemId !== null) {
      if (!this.hasItem(itemId)) {
        return { success: false, message: `Item "${itemId}" is not owned in inventory.` };
      }
    }

    if (!this.equipped) {
      this.equipped = { outfit: 'outfit_casual', hat: null, accessory: null };
    }

    this.equipped[slot] = itemId;
    return { success: true, message: `Equipped ${itemId || 'none'} in ${slot}.` };
  }

  /**
   * Unequips slot.
   * @param {string} slot
   * @returns {{ success: boolean, message: string }}
   */
  unequipItem(slot) {
    return this.equipItem(slot, null);
  }

  /**
   * Serializes player data into a plain JSON-compatible object.
   * @returns {Object}
   */
  serialize() {
    return {
      id: this.id,
      name: this.name,
      level: this.level,
      xp: this.xp,
      coins: this.coins,
      hp: this.hp,
      maxHp: this.maxHp,
      equipped: { ...this.equipped },
      currentScene: this.currentScene || 'exterior_city',
      worldPosition: this.worldPosition ? { ...this.worldPosition } : { x: 160, y: 640, facing: 'down' },
      exteriorReturnPositions: this.exteriorReturnPositions ? { ...this.exteriorReturnPositions } : {}
    };
  }

  /**
   * Populates player properties from a serialized data object with defensive sanitization.
   * @param {Object} data
   */
  deserialize(data) {
    if (!data || typeof data !== 'object') return;

    // Handle both player sub-object and direct player properties
    const p = data.player || data;

    if (p.id && typeof p.id === 'string') this.id = p.id;
    if (p.name && typeof p.name === 'string') this.name = p.name;
    if (typeof p.level === 'number') this.level = Math.max(1, Math.round(p.level));
    if (typeof p.xp === 'number') this.xp = Math.max(0, Math.round(p.xp));
    if (typeof p.coins === 'number') this.coins = Math.max(0, Math.round(p.coins));
    if (typeof p.hp === 'number') this.hp = Math.max(0, Math.round(p.hp));
    if (typeof p.maxHp === 'number') this.maxHp = Math.max(1, Math.round(p.maxHp));

    if (p.currentScene && typeof p.currentScene === 'string') {
      this.currentScene = p.currentScene;
    } else if (p.scene && typeof p.scene === 'string') {
      this.currentScene = p.scene;
    } else if (data.world && typeof data.world.scene === 'string') {
      this.currentScene = data.world.scene;
    } else {
      this.currentScene = 'exterior_city';
    }

    if (p.exteriorReturnPositions && typeof p.exteriorReturnPositions === 'object') {
      this.exteriorReturnPositions = { ...p.exteriorReturnPositions };
    } else {
      this.exteriorReturnPositions = {};
    }

    if (p.equipped && typeof p.equipped === 'object') {
      this.equipped = {
        outfit: p.equipped.outfit !== undefined ? p.equipped.outfit : 'outfit_casual',
        hat: p.equipped.hat || null,
        accessory: p.equipped.accessory || null
      };
    }

    if (p.worldPosition && typeof p.worldPosition === 'object') {
      this.worldPosition = {
        x: typeof p.worldPosition.x === 'number' && !isNaN(p.worldPosition.x) ? p.worldPosition.x : 160,
        y: typeof p.worldPosition.y === 'number' && !isNaN(p.worldPosition.y) ? p.worldPosition.y : 640,
        facing: typeof p.worldPosition.facing === 'string' ? p.worldPosition.facing : 'down'
      };
    } else if (data.world && typeof data.world === 'object') {
      this.worldPosition = {
        x: typeof data.world.x === 'number' && !isNaN(data.world.x) ? data.world.x : 160,
        y: typeof data.world.y === 'number' && !isNaN(data.world.y) ? data.world.y : 640,
        facing: typeof data.world.facing === 'string' ? data.world.facing : 'down'
      };
    } else {
      this.worldPosition = { x: 160, y: 640, facing: 'down' };
    }

    if (data.inventory && typeof data.inventory === 'object') {
      if (Array.isArray(data.inventory.unlockedItems)) {
        this.inventory.unlockedItems = Array.from(new Set(data.inventory.unlockedItems));
      }
    } else if (Array.isArray(data.inventory)) {
      this.inventory.unlockedItems = Array.from(new Set(data.inventory));
    }

    if (data.progress && typeof data.progress === 'object') {
      if (Array.isArray(data.progress.completedScenarios)) {
        this.completedScenarios = [...data.progress.completedScenarios];
      }
      if (Array.isArray(data.progress.unlockedScenarios)) {
        this.unlockedScenarios = [...data.progress.unlockedScenarios];
      }
      if (data.progress.stats && typeof data.progress.stats === 'object') {
        this.stats = {
          ...this.stats,
          ...data.progress.stats
        };
      }
    }
  }
}
