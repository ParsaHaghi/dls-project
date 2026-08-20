/**
 * German Learning RPG MVP - Shop View Controller
 * 
 * Manages the German item store catalog: category filtering, item cards,
 * price badges, funds validation, purchase execution, audio effects,
 * and toast notifications.
 */

export class ShopView {
  /**
   * @param {HTMLElement} container - Root DOM element for #view-shop
   * @param {Object} engine - GameEngine instance
   * @param {Object} audio - AudioController instance
   * @param {Function} showToast - Toast notification helper
   * @param {Function} onCoinsChanged - Callback to update global player HUD
   */
  constructor(container, engine, audio, showToast, onCoinsChanged) {
    this.container = container;
    this.engine = engine;
    this.audio = audio;
    this.showToast = showToast;
    this.onCoinsChanged = onCoinsChanged;
    this.activeCategory = 'all'; // 'all', 'furniture', 'wallpaper', 'flooring', 'outfit', 'hat'
  }

  /**
   * Mounts the shop view.
   */
  mount() {
    this.render();
  }

  /**
   * Renders the complete Shop screen.
   */
  render() {
    const catalog = this.engine.getShopCatalog();
    const player = this.engine.getPlayer();
    const playerCoins = player.coins;
    const unlocked = player.inventory?.unlockedItems || [];

    // Filter items according to active category tab
    let filteredItems = catalog;
    if (this.activeCategory === 'furniture') {
      filteredItems = catalog.filter(i => i.category === 'furniture');
    } else if (this.activeCategory === 'walls_floors') {
      filteredItems = catalog.filter(i => i.category === 'wallpaper' || i.category === 'flooring');
    } else if (this.activeCategory === 'outfits_hats') {
      filteredItems = catalog.filter(i => i.category === 'outfit' || i.category === 'hat');
    }

    this.container.innerHTML = `
      <div class="shop-container">
        <!-- Shop Header -->
        <div class="shop-header">
          <div class="shop-title-group">
            <h2 class="shop-title">🛒 Der Laden (The Shop)</h2>
            <p class="shop-subtitle">
              Verdienen Sie Münzen in Sprachkämpfen und kaufen Sie Möbel, Tapeten und Kleidung!
            </p>
          </div>
          <div class="shop-balance-card">
            <span class="balance-label">Ihr Guthaben:</span>
            <span class="balance-amount" id="shop-coin-balance">🪙 ${playerCoins} Münzen</span>
          </div>
        </div>

        <!-- Category Filter Tabs -->
        <div class="shop-category-tabs">
          <button class="btn-category ${this.activeCategory === 'all' ? 'active' : ''}" data-cat="all">
            ✨ Alle Artikel (${catalog.length})
          </button>
          <button class="btn-category ${this.activeCategory === 'furniture' ? 'active' : ''}" data-cat="furniture">
            🛋️ Möbel
          </button>
          <button class="btn-category ${this.activeCategory === 'walls_floors' ? 'active' : ''}" data-cat="walls_floors">
            🎨 Wände & Böden
          </button>
          <button class="btn-category ${this.activeCategory === 'outfits_hats' ? 'active' : ''}" data-cat="outfits_hats">
            👔 Kleidung & Hüte
          </button>
        </div>

        <!-- Product Grid -->
        <div class="shop-grid" id="shop-items-grid">
          ${filteredItems.map(item => {
            const isOwned = unlocked.includes(item.id);
            const canAfford = playerCoins >= item.price;

            return `
              <div class="shop-card ${isOwned ? 'card-owned' : ''}" id="item-${item.id}" data-item-id="${item.id}">
                <div class="shop-card-badge">
                  <span class="badge-cat">${item.category}</span>
                  ${isOwned ? '<span class="badge-owned">✓ Im Besitz</span>' : ''}
                </div>

                <div class="shop-card-preview">
                  <span class="shop-item-emoji">${item.icon}</span>
                </div>

                <div class="shop-card-content">
                  <div class="shop-card-names">
                    <h3 class="item-name-german">${item.name}</h3>
                    <span class="item-name-english">${item.nameEn || item.description}</span>
                  </div>

                  <p class="item-description-german">${item.germanDescription || item.description}</p>
                </div>

                <div class="shop-card-footer">
                  <div class="item-price-tag">
                    <span class="price-val">🪙 ${item.price}</span>
                  </div>

                  <div class="item-btn-group">
                    <button class="btn-sound-preview btn-speak-text" data-text="${item.name}" title="Aussprache">🔊</button>
                    ${isOwned ? `
                      <button class="btn btn-owned btn-sm" data-action="place" data-slot="${item.slot}" data-item-id="${item.id}">
                        Im Zimmer
                      </button>
                    ` : `
                      <button class="btn ${canAfford ? 'btn-primary' : 'btn-disabled'} btn-sm btn-buy" id="buy-${item.id}" data-item-id="${item.id}" ${canAfford ? '' : 'disabled'}>
                        ${canAfford ? 'Kaufen' : 'Zu wenig 🪙'}
                      </button>
                    `}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    this._bindEvents();
  }

  /**
   * Binds interactive DOM listeners.
   * @private
   */
  _bindEvents() {
    // Category tabs
    const tabs = this.container.querySelectorAll('.btn-category');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.audio.playClick();
        this.activeCategory = tab.getAttribute('data-cat') || 'all';
        this.render();
      });
    });

    // Pronunciation speak buttons
    const speakBtns = this.container.querySelectorAll('.btn-speak-text');
    speakBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.getAttribute('data-text');
        if (text) {
          this.audio.speakGerman(text);
        }
      });
    });

    // Buy item buttons
    const buyBtns = this.container.querySelectorAll('.btn-buy');
    buyBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.getAttribute('data-item-id');
        if (itemId) {
          this.handlePurchase(itemId, btn);
        }
      });
    });

    // Place in room button (redirects to room view)
    const placeBtns = this.container.querySelectorAll('[data-action="place"]');
    placeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        const navRoom = document.querySelector('#nav-room');
        if (navRoom) navRoom.click();
      });
    });
  }

  /**
   * Executes purchase transaction.
   * 
   * @param {string} itemId 
   * @param {HTMLElement} btnElement 
   */
  handlePurchase(itemId, btnElement) {
    const result = this.engine.buyItem(itemId);

    if (result.success) {
      this.audio.playCoin();
      this.showToast?.(`Erfolgreich gekauft: ${result.item?.name}!`, 'success');
      this.onCoinsChanged?.(result.remainingCoins);
      this.render();
    } else {
      this.audio.playIncorrect();
      this.showToast?.(result.message || 'Kauf fehlgeschlagen.', 'error');
    }
  }
}
