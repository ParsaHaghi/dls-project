/**
 * German Learning RPG MVP - Room Customization & Slot Engine
 * 
 * Manages the interactive 5-slot bedroom layout (Bed, Desk, Plant, Lamp, Wall Art)
 * alongside wallpaper and flooring customization, equipped state persistence,
 * and German vocabulary tooltips.
 */

export const DEFAULT_WALLPAPER = 'wall_classic_white';
export const DEFAULT_FLOORING = 'floor_wood_oak';
export const DEFAULT_BED = 'furniture_basic_bed';

export const VALID_ROOM_SLOTS = [
  'bed',
  'desk',
  'plant',
  'lamp',
  'wallArt',
  'wallpaper',
  'flooring'
];

/**
 * German vocabulary definitions mapped to room furniture and decoration items.
 */
export const ROOM_VOCABULARY_MAP = {
  furniture_basic_bed: { german: 'das Bett', article: 'das', word: 'Bett', english: 'Bed', icon: '🛏️' },
  furniture_cozy_bed: { german: 'das Bett', article: 'das', word: 'Bett', english: 'Cozy Bed', icon: '🛌' },
  furniture_desk_oak: { german: 'der Schreibtisch', article: 'der', word: 'Schreibtisch', english: 'Desk', icon: '🪑' },
  furniture_bookshelf: { german: 'das Regal / die Bücher', article: 'das', word: 'Regal', english: 'Bookshelf', icon: '📚' },
  furniture_plant_monstera: { german: 'die Pflanze', article: 'die', word: 'Pflanze', english: 'Houseplant', icon: '🪴' },
  furniture_lamp_modern: { german: 'die Lampe', article: 'die', word: 'Lampe', english: 'Floor Lamp', icon: '💡' },
  wall_classic_white: { german: 'die Wand', article: 'die', word: 'Wand', english: 'White Wall', icon: '⬜' },
  wall_berlin_brick: { german: 'die Ziegelwand', article: 'die', word: 'Ziegelwand', english: 'Brick Wall', icon: '🧱' },
  wall_alpine_blue: { german: 'die Wandfarbe', article: 'die', word: 'Wandfarbe', english: 'Alpine Wall', icon: '🟦' },
  wall_forest_green: { german: 'die Wand', article: 'die', word: 'Wand', english: 'Forest Wall', icon: '🟩' },
  floor_wood_oak: { german: 'das Parkett / der Boden', article: 'das', word: 'Parkett', english: 'Oak Floor', icon: '🟫' },
  floor_cozy_carpet: { german: 'der Teppich', article: 'der', word: 'Teppich', english: 'Wool Carpet', icon: '🧶' },
  floor_checkered_tile: { german: 'die Fliesen', article: 'die', word: 'Fliesen', english: 'Tiles', icon: '🏁' }
};

export class Room {
  /**
   * @param {Object} [initialData]
   */
  constructor(initialData = null) {
    this.reset();
    if (initialData) {
      this.deserialize(initialData);
    }
  }

  /**
   * Resets room to starting default decorations.
   */
  reset() {
    this.wallpaper = DEFAULT_WALLPAPER;
    this.flooring = DEFAULT_FLOORING;
    this.placedFurniture = {
      bed: DEFAULT_BED,
      desk: null,
      plant: null,
      wallArt: null,
      lamp: null
    };
  }

  /**
   * Returns complete current room state.
   * @returns {{ wallpaper: string, flooring: string, placedFurniture: Object }}
   */
  getRoomState() {
    return {
      wallpaper: this.wallpaper,
      flooring: this.flooring,
      placedFurniture: { ...this.placedFurniture }
    };
  }

  /**
   * Equips or clears an item in a room slot.
   * Validates slot validity and player inventory ownership.
   * 
   * @param {Object} player - Player instance or object with inventory
   * @param {string} slot - 'bed' | 'desk' | 'plant' | 'lamp' | 'wallArt' | 'wallpaper' | 'flooring'
   * @param {string|null} itemId - Item ID or null to clear slot
   * @returns {{ success: boolean, message: string }}
   */
  equipItem(player, slot, itemId) {
    if (!slot || !VALID_ROOM_SLOTS.includes(slot)) {
      return { success: false, message: `Invalid room slot "${slot}".` };
    }

    // Clear slot case
    if (itemId === null || itemId === undefined) {
      if (slot === 'wallpaper') {
        this.wallpaper = DEFAULT_WALLPAPER;
      } else if (slot === 'flooring') {
        this.flooring = DEFAULT_FLOORING;
      } else {
        this.placedFurniture[slot] = null;
      }
      return { success: true, message: `Cleared slot "${slot}".` };
    }

    // Check ownership in player inventory
    let isOwned = false;
    if (player && typeof player.hasItem === 'function') {
      isOwned = player.hasItem(itemId);
    } else if (player?.inventory && Array.isArray(player.inventory.unlockedItems)) {
      isOwned = player.inventory.unlockedItems.includes(itemId);
    } else if (Array.isArray(player?.inventory)) {
      isOwned = player.inventory.includes(itemId);
    }

    if (!isOwned) {
      return {
        success: false,
        message: `Item "${itemId}" is not owned in inventory.`
      };
    }

    // Place item
    if (slot === 'wallpaper') {
      this.wallpaper = itemId;
    } else if (slot === 'flooring') {
      this.flooring = itemId;
    } else {
      if (!this.placedFurniture) {
        this.placedFurniture = {};
      }
      this.placedFurniture[slot] = itemId;
    }

    return {
      success: true,
      message: `Equipped ${itemId} in slot ${slot}.`
    };
  }

  /**
   * Unequips/clears a specific room slot.
   * @param {string} slot
   * @returns {{ success: boolean, message: string }}
   */
  unequipItem(slot) {
    return this.equipItem(null, slot, null);
  }

  /**
   * Generates German language vocabulary information for all currently placed room items.
   * @returns {Array<{ slot: string, itemId: string, german: string, article: string, word: string, english: string, icon: string }>}
   */
  getGermanVocabularyForRoom() {
    const vocabList = [];

    // Wallpaper
    if (this.wallpaper && ROOM_VOCABULARY_MAP[this.wallpaper]) {
      vocabList.push({
        slot: 'wallpaper',
        itemId: this.wallpaper,
        ...ROOM_VOCABULARY_MAP[this.wallpaper]
      });
    }

    // Flooring
    if (this.flooring && ROOM_VOCABULARY_MAP[this.flooring]) {
      vocabList.push({
        slot: 'flooring',
        itemId: this.flooring,
        ...ROOM_VOCABULARY_MAP[this.flooring]
      });
    }

    // Furniture slots
    for (const [slot, itemId] of Object.entries(this.placedFurniture)) {
      if (itemId && ROOM_VOCABULARY_MAP[itemId]) {
        vocabList.push({
          slot,
          itemId,
          ...ROOM_VOCABULARY_MAP[itemId]
        });
      }
    }

    return vocabList;
  }

  /**
   * Serializes room state to JSON-compatible object.
   * @returns {Object}
   */
  serialize() {
    return {
      wallpaper: this.wallpaper,
      flooring: this.flooring,
      placedFurniture: { ...this.placedFurniture }
    };
  }

  /**
   * Deserializes and restores room state with defensive validation.
   * @param {Object} data
   */
  deserialize(data) {
    if (!data || typeof data !== 'object') return;
    const r = data.room || data;

    if (r.wallpaper && typeof r.wallpaper === 'string') {
      this.wallpaper = r.wallpaper;
    }
    if (r.flooring && typeof r.flooring === 'string') {
      this.flooring = r.flooring;
    }
    if (r.placedFurniture && typeof r.placedFurniture === 'object') {
      this.placedFurniture = {
        bed: r.placedFurniture.bed !== undefined ? r.placedFurniture.bed : DEFAULT_BED,
        desk: r.placedFurniture.desk || null,
        plant: r.placedFurniture.plant || null,
        wallArt: r.placedFurniture.wallArt || null,
        lamp: r.placedFurniture.lamp || null
      };
    }
  }
}
