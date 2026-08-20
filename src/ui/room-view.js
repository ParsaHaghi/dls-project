/**
 * German Learning RPG MVP - Room View Controller
 * 
 * Manages the interactive 5-slot bedroom customization view:
 * visual room canvas, live placed furniture slots, German vocabulary
 * hover tooltips with audio pronunciation, and the inventory drawer
 * for equipping/swapping owned items.
 */

import { ROOM_VOCABULARY_MAP } from '../engine/room.js';

export class RoomView {
  /**
   * @param {HTMLElement} container - Root DOM element for #view-room
   * @param {Object} engine - GameEngine instance
   * @param {Object} audio - AudioController instance
   * @param {Function} showToast - Toast notification helper
   */
  constructor(container, engine, audio, showToast) {
    this.container = container;
    this.engine = engine;
    this.audio = audio;
    this.showToast = showToast;
    this.activeDrawerSlot = null; // null for all, or 'bed', 'desk', 'plant', 'lamp', 'wallpaper', 'flooring'
  }

  /**
   * Mounts the room view.
   */
  mount() {
    this.render();
  }

  /**
   * Renders the complete Room Customization screen.
   */
  render() {
    const room = this.engine.getRoom();
    const shopCatalog = this.engine.getShopCatalog();
    const player = this.engine.getPlayer();

    // Map item IDs to catalog details
    const catalogMap = new Map();
    shopCatalog.forEach(item => catalogMap.set(item.id, item));

    const wallpaperItem = catalogMap.get(room.wallpaper) || { name: 'Weiß verputzt', icon: '⬜' };
    const flooringItem = catalogMap.get(room.flooring) || { name: 'Eichenparkett', icon: '🟫' };

    const bedItem = room.placedFurniture.bed ? catalogMap.get(room.placedFurniture.bed) : null;
    const deskItem = room.placedFurniture.desk ? catalogMap.get(room.placedFurniture.desk) : null;
    const plantItem = room.placedFurniture.plant ? catalogMap.get(room.placedFurniture.plant) : null;
    const lampItem = room.placedFurniture.lamp ? catalogMap.get(room.placedFurniture.lamp) : null;

    // Vocab stats count
    const placedVocab = room.getGermanVocabularyForRoom ? room.getGermanVocabularyForRoom() : [];

    this.container.innerHTML = `
      <div class="room-container">
        <!-- Room Header & Vocabulary Banner -->
        <div class="room-header">
          <div class="room-title-group">
            <h2 class="room-title">🛋️ Mein Zimmer (My Room)</h2>
            <p class="room-subtitle">
              Gestalten Sie Ihr Zimmer mit gelernten deutschen Vokabeln. Klicken Sie auf Gegenstände zum Anhören!
            </p>
          </div>
          <div class="room-stats-badge">
            <span class="badge badge-gold">📚 ${placedVocab.length} Vokabeln im Raum platziert</span>
          </div>
        </div>

        <div class="room-layout-grid">
          <!-- Interactive Visual Room Stage -->
          <div class="room-stage-wrapper">
            <div class="room-stage theme-${room.wallpaper} floor-${room.flooring}" id="room-canvas">
              
              <!-- Background Wall & Floor Visual Elements -->
              <div class="room-wall-layer">
                <div class="wall-decor-indicator">
                  <span class="room-slot-badge" data-slot="wallpaper">🎨 ${wallpaperItem.name}</span>
                </div>
              </div>
              <div class="room-floor-layer">
                <div class="floor-decor-indicator">
                  <span class="room-slot-badge" data-slot="flooring">🪵 ${flooringItem.name}</span>
                </div>
              </div>

              <!-- 5 Interactive Furniture Slots -->
              <div class="room-furniture-grid">
                
                <!-- Slot 1: Bed (das Bett) -->
                <div class="room-slot slot-bed ${bedItem ? 'has-item' : 'is-empty'}" id="slot-bed" data-slot="bed" data-item-id="${bedItem?.id || ''}">
                  <div class="slot-visual">
                    <span class="slot-emoji">${bedItem ? bedItem.icon : '🛏️'}</span>
                  </div>
                  <div class="slot-meta">
                    <span class="slot-article article-das">das</span>
                    <span class="slot-word">${bedItem ? (ROOM_VOCABULARY_MAP[bedItem.id]?.word || 'Bett') : 'Bett (Leer)'}</span>
                  </div>
                  ${this._renderSlotTooltip(bedItem ? ROOM_VOCABULARY_MAP[bedItem.id] : null, 'das Bett', 'Bed')}
                </div>

                <!-- Slot 2: Desk (der Schreibtisch / das Regal) -->
                <div class="room-slot slot-desk ${deskItem ? 'has-item' : 'is-empty'}" id="slot-desk" data-slot="desk" data-item-id="${deskItem?.id || ''}">
                  <div class="slot-visual">
                    <span class="slot-emoji">${deskItem ? deskItem.icon : '🪑'}</span>
                  </div>
                  <div class="slot-meta">
                    <span class="slot-article article-${deskItem?.id === 'furniture_bookshelf' ? 'das' : 'der'}">${deskItem?.id === 'furniture_bookshelf' ? 'das' : 'der'}</span>
                    <span class="slot-word">${deskItem ? (ROOM_VOCABULARY_MAP[deskItem.id]?.word || 'Schreibtisch') : 'Schreibtisch (Leer)'}</span>
                  </div>
                  ${this._renderSlotTooltip(deskItem ? ROOM_VOCABULARY_MAP[deskItem.id] : null, 'der Schreibtisch', 'Study Desk')}
                </div>

                <!-- Slot 3: Plant (die Pflanze) -->
                <div class="room-slot slot-plant ${plantItem ? 'has-item' : 'is-empty'}" id="slot-plant" data-slot="plant" data-item-id="${plantItem?.id || ''}">
                  <div class="slot-visual">
                    <span class="slot-emoji">${plantItem ? plantItem.icon : '🪴'}</span>
                  </div>
                  <div class="slot-meta">
                    <span class="slot-article article-die">die</span>
                    <span class="slot-word">${plantItem ? (ROOM_VOCABULARY_MAP[plantItem.id]?.word || 'Pflanze') : 'Pflanze (Leer)'}</span>
                  </div>
                  ${this._renderSlotTooltip(plantItem ? ROOM_VOCABULARY_MAP[plantItem.id] : null, 'die Pflanze', 'Houseplant')}
                </div>

                <!-- Slot 4: Lamp (die Lampe) -->
                <div class="room-slot slot-lamp ${lampItem ? 'has-item lamp-lit' : 'is-empty'}" id="slot-lamp" data-slot="lamp" data-item-id="${lampItem?.id || ''}">
                  <div class="slot-visual">
                    <span class="slot-emoji">${lampItem ? lampItem.icon : '💡'}</span>
                  </div>
                  <div class="slot-meta">
                    <span class="slot-article article-die">die</span>
                    <span class="slot-word">${lampItem ? (ROOM_VOCABULARY_MAP[lampItem.id]?.word || 'Lampe') : 'Lampe (Leer)'}</span>
                  </div>
                  ${this._renderSlotTooltip(lampItem ? ROOM_VOCABULARY_MAP[lampItem.id] : null, 'die Lampe', 'Floor Lamp')}
                </div>

              </div>
            </div>

            <!-- Vocabulary Quick Bar -->
            <div class="room-vocab-bar">
              <span class="vocab-bar-title">🔊 Deutsche Raumvokabeln:</span>
              <div class="vocab-chips">
                <button class="vocab-chip chip-das btn-speak-text" data-text="das Bett">das Bett (Bed) 🔊</button>
                <button class="vocab-chip chip-der btn-speak-text" data-text="der Schreibtisch">der Schreibtisch (Desk) 🔊</button>
                <button class="vocab-chip chip-die btn-speak-text" data-text="die Pflanze">die Pflanze (Plant) 🔊</button>
                <button class="vocab-chip chip-die btn-speak-text" data-text="die Lampe">die Lampe (Lamp) 🔊</button>
                <button class="vocab-chip chip-das btn-speak-text" data-text="das Zimmer">das Zimmer (Room) 🔊</button>
              </div>
            </div>
          </div>

          <!-- Room Customization Drawer / Sidebar -->
          <div class="room-drawer-card">
            <div class="drawer-header">
              <h3 class="drawer-title">🎒 Inventar & Möbel</h3>
              <p class="drawer-subtitle">Wählen Sie einen Platz, um Möbel auszustatten:</p>
            </div>

            <!-- Slot Filter Tabs -->
            <div class="drawer-tabs">
              <button class="drawer-tab ${!this.activeDrawerSlot ? 'active' : ''}" data-slot="">Alle</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'bed' ? 'active' : ''}" data-slot="bed">🛏️ Bett</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'desk' ? 'active' : ''}" data-slot="desk">🪑 Tisch/Regal</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'plant' ? 'active' : ''}" data-slot="plant">🪴 Pflanze</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'lamp' ? 'active' : ''}" data-slot="lamp">💡 Lampe</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'wallpaper' ? 'active' : ''}" data-slot="wallpaper">🎨 Wand</button>
              <button class="drawer-tab ${this.activeDrawerSlot === 'flooring' ? 'active' : ''}" data-slot="flooring">🪵 Boden</button>
            </div>

            <!-- Drawer Item List -->
            <div class="drawer-items-list" id="drawer-items-container">
              ${this._renderInventoryList(player, room, catalogMap)}
            </div>
          </div>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  /**
   * Helper to render hover vocabulary tooltip.
   * @private
   */
  _renderSlotTooltip(vocabData, fallbackGerman, fallbackEn) {
    const german = vocabData?.german || fallbackGerman;
    const article = vocabData?.article || 'das';
    const english = vocabData?.english || fallbackEn;

    return `
      <div class="slot-tooltip">
        <div class="tooltip-header">
          <span class="tooltip-article article-${article}">${article}</span>
          <span class="tooltip-german">${german}</span>
        </div>
        <span class="tooltip-english">${english}</span>
        <button class="btn-tooltip-speak btn-speak-text" data-text="${german}" title="Aussprache">
          🔊 Anhören
        </button>
      </div>
    `;
  }

  /**
   * Renders the list of owned inventory items matching current drawer filter.
   * @private
   */
  _renderInventoryList(player, room, catalogMap) {
    const unlockedIds = player.inventory?.unlockedItems || [];
    let items = unlockedIds.map(id => catalogMap.get(id)).filter(Boolean);

    // Filter by slot if active
    if (this.activeDrawerSlot) {
      items = items.filter(item => item.slot === this.activeDrawerSlot);
    }

    if (items.length === 0) {
      return `
        <div class="drawer-empty">
          <span class="drawer-empty-icon">🛒</span>
          <p>Keine passenden Gegenstände im Inventar.</p>
          <button id="btn-goto-shop" class="btn btn-outline btn-sm">Zum Shop gehen</button>
        </div>
      `;
    }

    return items.map(item => {
      // Determine if item is currently equipped
      let isEquipped = false;
      if (item.slot === 'wallpaper') {
        isEquipped = room.wallpaper === item.id;
      } else if (item.slot === 'flooring') {
        isEquipped = room.flooring === item.id;
      } else {
        isEquipped = room.placedFurniture[item.slot] === item.id;
      }

      return `
        <div class="drawer-item-card ${isEquipped ? 'item-equipped' : ''}" data-item-id="${item.id}" data-slot="${item.slot}">
          <div class="drawer-item-icon">${item.icon}</div>
          <div class="drawer-item-details">
            <h4 class="drawer-item-name">${item.name}</h4>
            <span class="drawer-item-sub">${item.nameEn || item.description}</span>
          </div>
          <div class="drawer-item-actions">
            ${isEquipped ? `
              <span class="badge badge-success">Ausgerüstet</span>
              <button class="btn btn-ghost btn-xs btn-unequip" data-slot="${item.slot}">Entfernen</button>
            ` : `
              <button class="btn btn-primary btn-sm btn-equip" data-slot="${item.slot}" data-item-id="${item.id}">
                Platzieren
              </button>
            `}
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Binds UI events.
   * @private
   */
  _bindEvents() {
    // Drawer slot filter tabs
    const tabs = this.container.querySelectorAll('.drawer-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.audio.playClick();
        this.activeDrawerSlot = tab.getAttribute('data-slot') || null;
        this.render();
      });
    });

    // Room stage slot clicks (filters drawer directly to that slot)
    const slotElements = this.container.querySelectorAll('.room-slot, .room-slot-badge');
    slotElements.forEach(slotEl => {
      slotEl.addEventListener('click', (e) => {
        if (e.target.closest('.btn-speak-text')) return;
        const slot = slotEl.getAttribute('data-slot');
        if (slot) {
          this.audio.playClick();
          this.activeDrawerSlot = slot;
          this.render();
        }
      });
    });

    // Speech button clicks
    const speakButtons = this.container.querySelectorAll('.btn-speak-text');
    speakButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.getAttribute('data-text');
        if (text) {
          this.audio.speakGerman(text);
        }
      });
    });

    // Equip item buttons
    const equipButtons = this.container.querySelectorAll('.btn-equip');
    equipButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slot = btn.getAttribute('data-slot');
        const itemId = btn.getAttribute('data-item-id');
        this.equipItem(slot, itemId);
      });
    });

    // Unequip item buttons
    const unequipButtons = this.container.querySelectorAll('.btn-unequip');
    unequipButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slot = btn.getAttribute('data-slot');
        this.equipItem(slot, null);
      });
    });

    // Go to shop button
    const gotoShopBtn = this.container.querySelector('#btn-goto-shop');
    if (gotoShopBtn) {
      gotoShopBtn.addEventListener('click', () => {
        const navShop = document.querySelector('#nav-shop');
        if (navShop) navShop.click();
      });
    }
  }

  /**
   * Equips or removes an item in the room slot.
   * 
   * @param {string} slot 
   * @param {string|null} itemId 
   */
  equipItem(slot, itemId) {
    const res = this.engine.equipRoomItem(slot, itemId);
    if (res.success) {
      this.audio.playClick();
      if (itemId) {
        this.showToast?.(`Ausgerüstet: ${slot}!`, 'success');
      } else {
        this.showToast?.(`Platz "${slot}" geleert.`, 'info');
      }
      this.render();
    } else {
      this.showToast?.(res.message || 'Fehler beim Ausrüsten.', 'error');
    }
  }
}
