/**
 * German Learning RPG MVP - Shop Catalog & Economy
 * 
 * Provides an 18-item store catalog spanning furniture, wallpapers,
 * floorings, outfits, and hats with authentic German names, vocabulary hooks,
 * and secure purchase validation logic.
 */

export const DEFAULT_SHOP_CATALOG = [
  // --- FURNITURE (40-90 Coins) ---
  {
    id: 'furniture_basic_bed',
    name: 'Das einfache Bett',
    germanName: 'Das einfache Bett',
    nameEn: 'Simple Bed',
    category: 'furniture',
    slot: 'bed',
    price: 0,
    icon: '🛏️',
    description: 'Starting bed (das Bett).',
    germanDescription: 'Ein schlichtes Holzbett für guten Schlaf.'
  },
  {
    id: 'furniture_cozy_bed',
    name: 'Das gemütliche Bett',
    germanName: 'Das gemütliche Bett',
    nameEn: 'Cozy Luxury Bed',
    category: 'furniture',
    slot: 'bed',
    price: 80,
    icon: '🛌',
    description: 'A comfortable German feather bed.',
    germanDescription: 'Ein herrlich weiches Daunenbett.'
  },
  {
    id: 'furniture_desk_oak',
    name: 'Der Schreibtisch',
    germanName: 'Der Schreibtisch',
    nameEn: 'Study Desk',
    category: 'furniture',
    slot: 'desk',
    price: 60,
    icon: '🪑',
    description: 'Desk for studying German grammar (der Schreibtisch).',
    germanDescription: 'Ein robuster Schreibtisch aus Eichenholz.'
  },
  {
    id: 'furniture_bookshelf',
    name: 'Das Bücherregal',
    germanName: 'Das Bücherregal',
    nameEn: 'Bookshelf',
    category: 'furniture',
    slot: 'desk',
    price: 90,
    icon: '📚',
    description: 'Filled with German dictionaries (das Regal).',
    germanDescription: 'Gefüllt mit Wörterbüchern und Grammatikbüchern.'
  },
  {
    id: 'furniture_plant_monstera',
    name: 'Die Zimmerpflanze',
    germanName: 'Die Zimmerpflanze',
    nameEn: 'Houseplant',
    category: 'furniture',
    slot: 'plant',
    price: 40,
    icon: '🪴',
    description: 'Adds green life to your room (die Pflanze).',
    germanDescription: 'Eine grüne Monstera für frische Luft.'
  },
  {
    id: 'furniture_lamp_modern',
    name: 'Die Stehlampe',
    germanName: 'Die Stehlampe',
    nameEn: 'Floor Lamp',
    category: 'furniture',
    slot: 'lamp',
    price: 50,
    icon: '💡',
    description: 'Bright modern lamp (die Lampe).',
    germanDescription: 'Helles, warmes Licht zum Lesen am Abend.'
  },

  // --- WALLPAPERS (0-75 Coins) ---
  {
    id: 'wall_classic_white',
    name: 'Weiß verputzt',
    germanName: 'Weiß verputzt',
    nameEn: 'Classic White',
    category: 'wallpaper',
    slot: 'wallpaper',
    price: 0,
    icon: '⬜',
    description: 'Default neutral wall.',
    germanDescription: 'Klassische, saubere weiße Wand.'
  },
  {
    id: 'wall_berlin_brick',
    name: 'Berliner Ziegel',
    germanName: 'Berliner Ziegel',
    nameEn: 'Berlin Brick Wall',
    category: 'wallpaper',
    slot: 'wallpaper',
    price: 75,
    icon: '🧱',
    description: 'Trendy Berlin loft style.',
    germanDescription: 'Urbane rote Ziegelwand im Berliner Loft-Stil.'
  },
  {
    id: 'wall_alpine_blue',
    name: 'Alpenblau',
    germanName: 'Alpenblau',
    nameEn: 'Alpine Blue',
    category: 'wallpaper',
    slot: 'wallpaper',
    price: 75,
    icon: '🟦',
    description: 'Crisp Bavarian mountain sky color.',
    germanDescription: 'Frische, beruhigende blaue Wandfarbe.'
  },
  {
    id: 'wall_forest_green',
    name: 'Schwarzwaldgrün',
    germanName: 'Schwarzwaldgrün',
    nameEn: 'Black Forest Green',
    category: 'wallpaper',
    slot: 'wallpaper',
    price: 75,
    icon: '🟩',
    description: 'Calming Black Forest pine hue.',
    germanDescription: 'Dunkles, natürliches Waldgrün.'
  },

  // --- FLOORING (0-65 Coins) ---
  {
    id: 'floor_wood_oak',
    name: 'Eichenparkett',
    germanName: 'Eichenparkett',
    nameEn: 'Oak Parquet Floor',
    category: 'flooring',
    slot: 'flooring',
    price: 0,
    icon: '🟫',
    description: 'Standard warm hardwood floor.',
    germanDescription: 'Klassischer Holzfußboden aus deutscher Eiche.'
  },
  {
    id: 'floor_cozy_carpet',
    name: 'Kuschelteppich',
    germanName: 'Kuschelteppich',
    nameEn: 'Cozy Wool Carpet',
    category: 'flooring',
    slot: 'flooring',
    price: 65,
    icon: '🧶',
    description: 'Soft German wool carpet.',
    germanDescription: 'Sehr weicher und warmer Wollteppich.'
  },
  {
    id: 'floor_checkered_tile',
    name: 'Schachbrett-Fliesen',
    germanName: 'Schachbrett-Fliesen',
    nameEn: 'Checkered Tiles',
    category: 'flooring',
    slot: 'flooring',
    price: 65,
    icon: '🏁',
    description: 'Classic Berlin cafe tile flooring.',
    germanDescription: 'Stilvolle schwarz-weiße Fliesen.'
  },

  // --- OUTFITS & ACCESSORIES (0-150 Coins) ---
  {
    id: 'outfit_casual',
    name: 'Freizeitkleidung',
    germanName: 'Freizeitkleidung',
    nameEn: 'Casual Hoodie',
    category: 'outfit',
    slot: 'outfit',
    price: 0,
    icon: '👕',
    description: 'Comfortable study clothes.',
    germanDescription: 'Bequemer Kapuzenpullover für den Alltag.'
  },
  {
    id: 'outfit_bavarian',
    name: 'Trachten-Outfit',
    germanName: 'Trachten-Outfit',
    nameEn: 'Traditional Bavarian',
    category: 'outfit',
    slot: 'outfit',
    price: 120,
    icon: '🩳',
    description: 'Festive traditional dress.',
    germanDescription: 'Klassische bayerische Tracht fürs Oktoberfest.'
  },
  {
    id: 'outfit_business',
    name: 'Business-Anzug',
    germanName: 'Business-Anzug',
    nameEn: 'Sleek Business Suit',
    category: 'outfit',
    slot: 'outfit',
    price: 150,
    icon: '👔',
    description: 'Ready for a German corporate interview.',
    germanDescription: 'Eleganter Anzug für Vorstellungsgespräche.'
  },
  {
    id: 'hat_beret',
    name: 'Die Baskenmütze',
    germanName: 'Die Baskenmütze',
    nameEn: 'Chic Beret',
    category: 'hat',
    slot: 'hat',
    price: 45,
    icon: '🧑‍🎨',
    description: 'Artistic student headwear (die Mütze).',
    germanDescription: 'Künstlerische Kopfbedeckung für Studenten.'
  },
  {
    id: 'hat_alpine',
    name: 'Der Tirolerhut',
    germanName: 'Der Tirolerhut',
    nameEn: 'Alpine Feather Hat',
    category: 'hat',
    slot: 'hat',
    price: 70,
    icon: '🎩',
    description: 'Traditional felt alpine hat with feather.',
    germanDescription: 'Traditioneller Filzhut mit Feder.'
  }
];

export class Shop {
  /**
   * @param {Array<Object>} [customCatalog] - Optional custom catalog items
   */
  constructor(customCatalog = null) {
    this.catalog = Array.isArray(customCatalog) ? [...customCatalog] : [...DEFAULT_SHOP_CATALOG];
    this._itemMap = new Map();
    this.catalog.forEach(item => {
      this._itemMap.set(item.id, item);
    });
  }

  /**
   * Returns the entire shop item catalog.
   * @returns {Array<Object>}
   */
  getCatalog() {
    return [...this.catalog];
  }

  /**
   * Retrieves an item by ID.
   * @param {string} id
   * @returns {Object|null}
   */
  getItem(id) {
    if (!id || typeof id !== 'string') return null;
    return this._itemMap.get(id) || null;
  }

  /**
   * Retrieves items by category.
   * @param {string} category - 'furniture' | 'wallpaper' | 'flooring' | 'outfit' | 'hat'
   * @returns {Array<Object>}
   */
  getItemsByCategory(category) {
    if (!category || typeof category !== 'string') return [];
    const cat = category.toLowerCase();
    return this.catalog.filter(item => item.category.toLowerCase() === cat);
  }

  /**
   * Retrieves items matching a room/character equipment slot.
   * @param {string} slot - 'bed' | 'desk' | 'plant' | 'lamp' | 'wallpaper' | 'flooring' | 'outfit' | 'hat'
   * @returns {Array<Object>}
   */
  getItemsBySlot(slot) {
    if (!slot || typeof slot !== 'string') return [];
    const s = slot.toLowerCase();
    return this.catalog.filter(item => item.slot.toLowerCase() === s);
  }

  /**
   * Checks if player has sufficient funds to purchase an item.
   * @param {Object} player - Player instance or state object
   * @param {string} itemId
   * @returns {boolean}
   */
  canAfford(player, itemId) {
    const item = this.getItem(itemId);
    if (!item || !player) return false;
    const coins = typeof player.coins === 'number' ? player.coins : (player.player?.coins || 0);
    return coins >= item.price;
  }

  /**
   * Processes an item purchase transaction.
   * Validates existence, ownership status, funds, deducts coins, and adds item to player inventory.
   * 
   * @param {Object} player - Player model instance or mutable player state
   * @param {string} itemId - Item ID
   * @returns {{ success: boolean, code: string, message: string, item?: Object, remainingCoins?: number, deficit?: number }}
   */
  buyItem(player, itemId) {
    const item = this.getItem(itemId);
    if (!item) {
      return {
        success: false,
        code: 'ITEM_NOT_FOUND',
        message: `Item "${itemId}" does not exist in catalog.`
      };
    }

    // Check ownership
    let isOwned = false;
    if (typeof player.hasItem === 'function') {
      isOwned = player.hasItem(itemId);
    } else if (player.inventory && Array.isArray(player.inventory.unlockedItems)) {
      isOwned = player.inventory.unlockedItems.includes(itemId);
    } else if (Array.isArray(player.inventory)) {
      isOwned = player.inventory.includes(itemId);
    }

    if (isOwned) {
      return {
        success: false,
        code: 'ALREADY_OWNED',
        message: `Item "${itemId}" is already owned.`
      };
    }

    // Check funds
    const currentCoins = typeof player.coins === 'number' ? player.coins : (player.player?.coins || 0);
    if (currentCoins < item.price) {
      const deficit = item.price - currentCoins;
      return {
        success: false,
        code: 'INSUFFICIENT_FUNDS',
        message: `Nicht genug Münzen! Need ${deficit} more coins.`,
        deficit
      };
    }

    // Execute transaction
    if (typeof player.deductCoins === 'function') {
      player.deductCoins(item.price);
    } else if (typeof player.coins === 'number') {
      player.coins -= item.price;
      if (player.stats) {
        player.stats.totalCoinsSpent = (player.stats.totalCoinsSpent || 0) + item.price;
      }
    }

    // Add to inventory
    if (typeof player.addItem === 'function') {
      player.addItem(itemId);
    } else if (player.inventory && Array.isArray(player.inventory.unlockedItems)) {
      player.inventory.unlockedItems.push(itemId);
    }

    const remainingCoins = typeof player.coins === 'number' ? player.coins : 0;

    return {
      success: true,
      code: 'PURCHASE_SUCCESS',
      message: `Successfully purchased ${item.name}!`,
      item,
      remainingCoins
    };
  }
}
