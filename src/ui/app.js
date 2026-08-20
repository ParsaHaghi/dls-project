/**
 * German Learning RPG MVP - Root UI Application Coordinator
 * 
 * Orchestrates all frontend view components, screen routing, HUD state synchronization,
 * scenario launches, modals, audio triggers, and local storage integration.
 */

import { ContentLoader } from '../data/content-loader.js';
import { GameEngine } from '../engine/game-engine.js';
import { LocalStorageAdapter } from '../storage/local-storage.js';
import { MemoryStorageAdapter } from '../storage/memory-storage.js';
import { AudioController } from './audio.js';
import { MapView } from './map-view.js';
import { CombatView } from './combat-view.js';
import { RoomView } from './room-view.js';
import { ShopView } from './shop-view.js';

export class App {
  /**
   * @param {Object} [options]
   * @param {ContentLoader} [options.contentLoader]
   * @param {GameEngine} [options.engine]
   * @param {AudioController} [options.audio]
   */
  constructor(options = {}) {
    this.contentLoader = options.contentLoader || null;
    this.engine = options.engine || null;
    this.audio = options.audio || new AudioController();

    this.currentScreen = 'hub';
    this.views = {};
    this.toastContainer = null;
    this.initialized = false;
  }

  /**
   * Asynchronous startup and initialization.
   */
  async init() {
    if (this.initialized) return;

    try {
      // 1. Load German A1 Content Database if not provided
      if (!this.contentLoader) {
        try {
          this.contentLoader = await ContentLoader.loadDefault();
        } catch (e) {
          console.warn('App.init(): Falling back to built-in content:', e);
        }
      }

      // 2. Initialize Game Engine if not provided
      if (!this.engine) {
        const storage = (typeof window !== 'undefined' && window.localStorage)
          ? new LocalStorageAdapter()
          : new MemoryStorageAdapter();
        this.engine = new GameEngine(this.contentLoader, storage);
      }

      // 3. Initialize DOM References and Sub-Views
      this._initDom();
      this._initSubViews();
      this._bindGlobalEvents();

      // 4. Update HUD and render initial Hub screen
      this.updateHUD();
      this.navigateTo('hub');

      this.initialized = true;
    } catch (err) {
      console.error('App.init() failed:', err);
    }
  }

  /**
   * Caches DOM elements and containers.
   * @private
   */
  _initDom() {
    this.containers = {
      hub: document.querySelector('#view-hub'),
      scenarios: document.querySelector('#view-scenarios'),
      combat: document.querySelector('#view-combat'),
      room: document.querySelector('#view-room'),
      shop: document.querySelector('#view-shop')
    };

    this.navButtons = {
      hub: document.querySelector('#nav-hub'),
      scenarios: document.querySelector('#nav-scenarios'),
      room: document.querySelector('#nav-room'),
      shop: document.querySelector('#nav-shop')
    };

    this.hud = {
      playerName: document.querySelector('#hud-player-name'),
      playerLevel: document.querySelector('#hud-player-level'),
      xpFill: document.querySelector('#hud-xp-fill'),
      xpText: document.querySelector('#hud-xp-text'),
      hpBar: document.querySelector('#hud-hp-bar'),
      hpText: document.querySelector('#hud-hp-text'),
      coins: document.querySelector('#hud-coins'),
      streak: document.querySelector('#hud-streak')
    };

    this.modals = {
      victory: document.querySelector('#modal-victory'),
      defeat: document.querySelector('#modal-defeat'),
      settings: document.querySelector('#modal-settings'),
      confirm: document.querySelector('#modal-confirm')
    };

    this.toastContainer = document.querySelector('#toast-container');
  }

  /**
   * Initializes screen view controllers.
   * @private
   */
  _initSubViews() {
    // 2D Map View
    if (this.containers.hub) {
      this.views.map = new MapView(
        this.containers.hub,
        this.engine,
        this.audio,
        (scenarioId, npc) => this.startScenario(scenarioId),
        (screen) => this.navigateTo(screen),
        (msg, type) => this.showToast(msg, type)
      );
    }

    // Combat View
    if (this.containers.combat) {
      this.views.combat = new CombatView(
        this.containers.combat,
        this.engine,
        this.audio,
        (result) => this._handleCombatEnd(result),
        () => this.navigateTo('hub')
      );
    }

    // Room View
    if (this.containers.room) {
      this.views.room = new RoomView(
        this.containers.room,
        this.engine,
        this.audio,
        (msg, type) => this.showToast(msg, type)
      );
    }

    // Shop View
    if (this.containers.shop) {
      this.views.shop = new ShopView(
        this.containers.shop,
        this.engine,
        this.audio,
        (msg, type) => this.showToast(msg, type),
        () => this.updateHUD()
      );
    }
  }

  /**
   * Binds global navigation, audio toggles, and modal handlers.
   * @private
   */
  _bindGlobalEvents() {
    // Navigation bar tabs
    Object.entries(this.navButtons).forEach(([screen, btn]) => {
      if (btn) {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.navigateTo(screen);
        });
      }
    });

    // Settings Button in HUD
    const btnSettings = document.querySelector('#btn-settings');
    if (btnSettings) {
      btnSettings.addEventListener('click', () => {
        this.audio.playClick();
        this.openModal('settings');
      });
    }

    // Settings Modal controls
    const toggleSoundBtn = document.querySelector('#setting-toggle-sound');
    if (toggleSoundBtn) {
      toggleSoundBtn.addEventListener('click', () => {
        const enabled = this.audio.toggleSound();
        toggleSoundBtn.textContent = enabled ? '🔊 Sound: An' : '🔇 Sound: Aus';
        this.showToast(`Sound ${enabled ? 'aktiviert' : 'deaktiviert'}.`, 'info');
      });
    }

    const toggleSpeechBtn = document.querySelector('#setting-toggle-speech');
    if (toggleSpeechBtn) {
      toggleSpeechBtn.addEventListener('click', () => {
        const enabled = this.audio.toggleSpeech();
        toggleSpeechBtn.textContent = enabled ? '🗣️ Sprachausgabe: An' : '🔇 Sprachausgabe: Aus';
        this.showToast(`Deutsche Aussprache ${enabled ? 'aktiviert' : 'deaktiviert'}.`, 'info');
      });
    }

    const btnResetGame = document.querySelector('#btn-reset-game');
    if (btnResetGame) {
      btnResetGame.addEventListener('click', () => {
        this.closeModal('settings');
        this.openModal('confirm');
      });
    }

    // Confirmation Reset Modal
    const btnConfirmReset = document.querySelector('#btn-confirm-reset');
    if (btnConfirmReset) {
      btnConfirmReset.addEventListener('click', () => {
        this.engine.reset();
        this.updateHUD();
        this.closeModal('confirm');
        this.showToast('Spielstand wurde zurückgesetzt!', 'success');
        this.navigateTo('hub');
      });
    }

    const btnCancelReset = document.querySelector('#btn-cancel-reset');
    if (btnCancelReset) {
      btnCancelReset.addEventListener('click', () => {
        this.closeModal('confirm');
      });
    }

    // Modal close buttons
    const closeButtons = document.querySelectorAll('.btn-close-modal');
    closeButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (modal) modal.classList.add('hidden');
      });
    });

    // Victory Modal Continue Button (Returns to Map Hub)
    const btnVictoryContinue = document.querySelector('#btn-victory-continue');
    if (btnVictoryContinue) {
      btnVictoryContinue.addEventListener('click', () => {
        this.closeModal('victory');
        this.navigateTo('hub');
      });
    }

    // Defeat Modal Buttons
    const btnDefeatRetry = document.querySelector('#btn-defeat-retry');
    if (btnDefeatRetry) {
      btnDefeatRetry.addEventListener('click', () => {
        this.closeModal('defeat');
        const lastScenario = this.engine.combat?.scenarioId || 'airport_customs';
        this.startScenario(lastScenario);
      });
    }

    const btnDefeatHub = document.querySelector('#btn-defeat-hub');
    if (btnDefeatHub) {
      btnDefeatHub.addEventListener('click', () => {
        this.closeModal('defeat');
        this.navigateTo('hub');
      });
    }

    // Global click listener to unlock AudioContext
    window.addEventListener('click', () => {
      this.audio.init();
    }, { once: true });
  }

  // ==========================================
  // Screen Router & Navigation
  // ==========================================

  /**
   * Switches active screen view.
   * @param {string} screen - 'hub' | 'scenarios' | 'combat' | 'room' | 'shop'
   */
  navigateTo(screen) {
    if (!this.containers[screen] && screen !== 'combat') {
      return;
    }

    // Clean up active views when leaving screens
    if (this.currentScreen === 'hub' && screen !== 'hub') {
      this.views.map?.unmount();
    }
    if (this.currentScreen === 'combat' && screen !== 'combat') {
      this.views.combat?.unmount();
    }

    this.currentScreen = screen;

    // Update view visibility
    Object.entries(this.containers).forEach(([key, container]) => {
      if (container) {
        if (key === screen) {
          container.classList.remove('hidden');
        } else {
          container.classList.add('hidden');
        }
      }
    });

    // Update Navigation bar active styling
    Object.entries(this.navButtons).forEach(([key, btn]) => {
      if (btn) {
        if (key === screen) {
          btn.classList.add('nav-active');
        } else {
          btn.classList.remove('nav-active');
        }
      }
    });

    // Render targeted view
    if (screen === 'hub') {
      if (this.views.map) {
        this.views.map.mount();
      } else {
        this.renderHub();
      }
    } else if (screen === 'scenarios') {
      this.renderScenarios();
    } else if (screen === 'combat') {
      this.views.combat?.mount();
    } else if (screen === 'room') {
      this.views.room?.mount();
    } else if (screen === 'shop') {
      this.views.shop?.mount();
    }

    this.updateHUD();
    window.scrollTo(0, 0);
  }

  // ==========================================
  // HUD Synchronization
  // ==========================================

  /**
   * Updates global player status HUD in header.
   */
  updateHUD() {
    const player = this.engine.getPlayer();
    if (!player) return;

    if (this.hud.playerName) this.hud.playerName.textContent = player.name;
    if (this.hud.playerLevel) this.hud.playerLevel.textContent = `Stufe ${player.level}`;

    // XP Progress
    const xpIntoLevel = player.xp % 100;
    const xpPct = Math.min(100, xpIntoLevel);
    if (this.hud.xpFill) this.hud.xpFill.style.width = `${xpPct}%`;
    if (this.hud.xpText) this.hud.xpText.textContent = `${xpIntoLevel} / 100 XP`;

    // HP Bar
    const hpPct = Math.max(0, Math.round((player.hp / player.maxHp) * 100));
    if (this.hud.hpBar) this.hud.hpBar.style.width = `${hpPct}%`;
    if (this.hud.hpText) this.hud.hpText.textContent = `${player.hp} / ${player.maxHp} HP`;

    // Coins and Streak
    if (this.hud.coins) this.hud.coins.textContent = String(player.coins);
    if (this.hud.streak) {
      const combat = this.engine.getCombatState();
      this.hud.streak.textContent = combat ? String(combat.streak) : '0';
    }
  }

  // ==========================================
  // Hub Screen Renderer
  // ==========================================

  /**
   * Renders the Hub / Startseite overview.
   */
  renderHub() {
    const hubContainer = this.containers.hub;
    if (!hubContainer) return;

    const player = this.engine.getPlayer();
    const progress = this.engine.getProgress();
    const stats = progress.stats || {};
    const completed = progress.completedScenarios || [];

    // Word of the day logic
    const words = [
      { de: 'das Abenteuer', en: 'Adventure', art: 'das', ex: 'Unser deutsches Abenteuer beginnt hier!' },
      { de: 'die Sprachreise', en: 'Language Journey', art: 'die', ex: 'Jedes Wort bringt Sie weiter.' },
      { de: 'der Erfolg', en: 'Success', art: 'der', ex: 'Übung macht den Meister!' },
      { de: 'die Gemütlichkeit', en: 'Cozy Atmosphere', art: 'die', ex: 'Gestalten Sie Ihr eigenes Zimmer.' }
    ];
    const dailyWord = words[Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % words.length] || words[0];

    const accuracy = stats.totalQuestionsAnswered > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestionsAnswered) * 100)
      : 100;

    hubContainer.innerHTML = `
      <div class="hub-hero">
        <div class="hero-content">
          <div class="hero-badge">🇩🇪 Willkommen, ${player.name}!</div>
          <h1 class="hero-title">Lerne Deutsch durch interaktive Rollenspiele</h1>
          <p class="hero-desc">
            Breche Schilde in Sprachduellen, meistere A1-Grammatik und verdiene Münzen für dein Traumzimmer!
          </p>
          <div class="hero-actions">
            <button id="btn-quick-play" class="btn btn-primary btn-lg">
              ⚔️ Jetzt Spielen (Szenarien)
            </button>
            <button id="btn-quick-room" class="btn btn-outline btn-lg">
              🛋️ Mein Zimmer öffnen
            </button>
          </div>
        </div>

        <!-- Word / Tip of the Day Card -->
        <div class="wotd-card">
          <div class="wotd-header">
            <span class="wotd-pill">💡 Wort des Tages</span>
            <button class="btn-sound-preview btn-speak-text" data-text="${dailyWord.de}" title="Anhören">🔊</button>
          </div>
          <h3 class="wotd-word">${dailyWord.de}</h3>
          <p class="wotd-meaning">🇬🇧 <em>${dailyWord.en}</em></p>
          <p class="wotd-example">„${dailyWord.ex}“</p>
        </div>
      </div>

      <!-- Overview Cards Grid -->
      <div class="hub-grid">
        <!-- Player Character Card -->
        <div class="hub-card character-card">
          <div class="card-header">
            <h3 class="card-title">🧑‍🎓 Dein Charakter</h3>
            <span class="badge badge-gold">Stufe ${player.level}</span>
          </div>
          <div class="char-preview">
            <div class="char-avatar-box">
              <span class="char-avatar-emoji">${player.equipped?.hat ? '🎩' : '🧑‍🎓'}</span>
            </div>
            <div class="char-meta">
              <h4 class="char-name">${player.name}</h4>
              <span class="char-title">A1 Sprachheld</span>
              <div class="char-equipment-tags">
                <span class="tag">👕 ${player.equipped?.outfit || 'Freizeitkleidung'}</span>
                ${player.equipped?.hat ? `<span class="tag">🎩 ${player.equipped.hat}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="card-footer-stats">
            <div class="stat-pill">
              <span class="stat-num">🪙 ${player.coins}</span>
              <span class="stat-lbl">Münzen</span>
            </div>
            <div class="stat-pill">
              <span class="stat-num">🏆 ${stats.battlesWon || 0}</span>
              <span class="stat-lbl">Siege</span>
            </div>
            <div class="stat-pill">
              <span class="stat-num">🎯 ${accuracy}%</span>
              <span class="stat-lbl">Trefferquote</span>
            </div>
          </div>
        </div>

        <!-- Scenario Progress Overview Card -->
        <div class="hub-card progress-card">
          <div class="card-header">
            <h3 class="card-title">🗺️ Story-Fortschritt</h3>
            <span class="badge badge-info">${completed.length} / 3 Abgeschlossen</span>
          </div>
          <div class="scenario-mini-list">
            <div class="scenario-mini-item ${completed.includes('airport_customs') ? 'sc-done' : ''}">
              <span class="sc-mini-icon">🛃</span>
              <div class="sc-mini-info">
                <strong>Flughafenzoll (Airport Customs)</strong>
                <span>Herr Schmidt • A1 Begrüßung & Pässe</span>
              </div>
              <span class="sc-mini-status">${completed.includes('airport_customs') ? '⭐⭐⭐' : 'Offen'}</span>
            </div>

            <div class="scenario-mini-item ${completed.includes('finding_directions') ? 'sc-done' : ''}">
              <span class="sc-mini-icon">🧭</span>
              <div class="sc-mini-info">
                <strong>Nach dem Weg fragen (Directions)</strong>
                <span>Frau Weber • Orientierung & Höflichkeit</span>
              </div>
              <span class="sc-mini-status">${completed.includes('finding_directions') ? '⭐⭐⭐' : 'Offen'}</span>
            </div>

            <div class="scenario-mini-item ${completed.includes('cafe') ? 'sc-done' : ''}">
              <span class="sc-mini-icon">☕</span>
              <div class="sc-mini-info">
                <strong>Im Café (In the Café)</strong>
                <span>Lukas • Essen & Trinken bestellen</span>
              </div>
              <span class="sc-mini-status">${completed.includes('cafe') ? '⭐⭐⭐' : 'Offen'}</span>
            </div>
          </div>
          <button id="btn-hub-all-scenarios" class="btn btn-outline btn-block mt-3">
            Alle Szenarien anzeigen →
          </button>
        </div>
      </div>
    `;

    // Bind Hub Events
    const btnQuickPlay = hubContainer.querySelector('#btn-quick-play');
    if (btnQuickPlay) {
      btnQuickPlay.addEventListener('click', () => {
        this.audio.playClick();
        this.navigateTo('scenarios');
      });
    }

    const btnQuickRoom = hubContainer.querySelector('#btn-quick-room');
    if (btnQuickRoom) {
      btnQuickRoom.addEventListener('click', () => {
        this.audio.playClick();
        this.navigateTo('room');
      });
    }

    const btnHubAllScenarios = hubContainer.querySelector('#btn-hub-all-scenarios');
    if (btnHubAllScenarios) {
      btnHubAllScenarios.addEventListener('click', () => {
        this.audio.playClick();
        this.navigateTo('scenarios');
      });
    }

    const speakBtns = hubContainer.querySelectorAll('.btn-speak-text');
    speakBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.getAttribute('data-text');
        if (text) this.audio.speakGerman(text);
      });
    });
  }

  // ==========================================
  // Scenarios Screen Renderer
  // ==========================================

  /**
   * Renders the Scenario Selection screen.
   */
  renderScenarios() {
    const scContainer = this.containers.scenarios;
    if (!scContainer) return;

    const completed = this.engine.getProgress().completedScenarios || [];

    const scenarios = [
      {
        id: 'airport_customs',
        title: 'Flughafenzoll',
        titleEn: 'Airport Customs',
        desc: 'Sie landen am Frankfurter Flughafen und müssen die Passkontrolle bei Herrn Schmidt bestehen.',
        npc: 'Herr Schmidt',
        role: 'Zollbeamter',
        avatar: '🧑‍✈️',
        level: 'A1 Basis',
        difficulty: 'Einfach',
        rewardCoins: '50-80 🪙'
      },
      {
        id: 'finding_directions',
        title: 'Nach dem Weg fragen',
        titleEn: 'Finding Directions',
        desc: 'In Berlin möchten Sie zum Brandenburger Tor. Fragen Sie Frau Weber höflich nach dem Weg.',
        npc: 'Frau Weber',
        role: 'Passantin',
        avatar: '👩‍💼',
        level: 'A1 Präpositionen',
        difficulty: 'Mittel',
        rewardCoins: '50-85 🪙'
      },
      {
        id: 'cafe',
        title: 'Im Café',
        titleEn: 'In the Café',
        desc: 'Bestellen Sie Kaffee, Kuchen und bezahlen Sie bei Kellner Lukas in einem gemütlichen Münchner Café.',
        npc: 'Lukas',
        role: 'Kellner',
        avatar: '🧑‍🍳',
        level: 'A1 Akkusativ',
        difficulty: 'Mittel',
        rewardCoins: '50-90 🪙'
      }
    ];

    scContainer.innerHTML = `
      <div class="scenarios-container">
        <div class="scenarios-header">
          <h2 class="scenarios-title">🗺️ Wähle dein Sprachabenteuer</h2>
          <p class="scenarios-subtitle">
            Beantworte Fragen fehlerfrei, um gegnerische Schilde zu brechen und Siegermünzen zu sammeln!
          </p>
        </div>

        <div class="scenarios-grid">
          ${scenarios.map(sc => {
            const isCompleted = completed.includes(sc.id);
            return `
              <div class="scenario-card ${isCompleted ? 'scenario-mastered' : ''}" data-id="${sc.id}">
                <div class="scenario-card-header">
                  <span class="badge ${isCompleted ? 'badge-success' : 'badge-gold'}">
                    ${isCompleted ? '⭐ Gemeistert' : sc.difficulty}
                  </span>
                  <span class="scenario-level-tag">${sc.level}</span>
                </div>

                <div class="scenario-npc-preview">
                  <div class="scenario-avatar-circle">${sc.avatar}</div>
                  <div class="scenario-npc-meta">
                    <h4 class="scenario-npc-name">${sc.npc}</h4>
                    <span class="scenario-npc-role">${sc.role}</span>
                  </div>
                </div>

                <div class="scenario-card-body">
                  <h3 class="scenario-card-title">${sc.title}</h3>
                  <span class="scenario-card-en">(${sc.titleEn})</span>
                  <p class="scenario-card-desc">${sc.desc}</p>
                </div>

                <div class="scenario-card-footer">
                  <div class="scenario-reward-info">
                    <span>Belohnung:</span>
                    <strong>${sc.rewardCoins}</strong>
                  </div>
                  <button class="btn btn-primary btn-sm btn-start-scenario" data-scenario-id="${sc.id}">
                    ${isCompleted ? 'Wiederholen ⚔️' : 'Starten ⚔️'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Bind start buttons
    const startBtns = scContainer.querySelectorAll('.btn-start-scenario');
    startBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.audio.playClick();
        const scId = btn.getAttribute('data-scenario-id');
        if (scId) {
          this.startScenario(scId);
        }
      });
    });
  }

  /**
   * Starts a combat encounter and switches to the combat arena.
   * Saves worldPosition if map is active.
   * @param {string} scenarioId 
   */
  startScenario(scenarioId) {
    if (this.views.map?.mapEngine) {
      this.engine.player.worldPosition = {
        x: this.views.map.mapEngine.player.x,
        y: this.views.map.mapEngine.player.y,
        facing: this.views.map.mapEngine.player.direction
      };
      this.engine.save();
    }
    this.engine.startCombat(scenarioId);
    this.navigateTo('combat');
  }

  // ==========================================
  // Combat Completion Handler
  // ==========================================

  /**
   * Called by CombatView upon Victory or Defeat.
   * @private
   */
  _handleCombatEnd(result) {
    this.updateHUD();

    if (result.isVictory) {
      const reward = result.reward || {};
      const stars = reward.stars || 3;
      const starsDisplay = '⭐'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars));

      const starsEl = document.querySelector('#victory-stars');
      const baseCoinsEl = document.querySelector('#victory-base-coins');
      const streakCoinsEl = document.querySelector('#victory-streak-coins');
      const healthCoinsEl = document.querySelector('#victory-health-coins');
      const totalCoinsEl = document.querySelector('#victory-total-coins');
      const xpEl = document.querySelector('#victory-xp');

      if (starsEl) starsEl.textContent = starsDisplay;
      if (baseCoinsEl) baseCoinsEl.textContent = `+${reward.baseCoins || 50}`;
      if (streakCoinsEl) streakCoinsEl.textContent = `+${reward.streakCoins || 0}`;
      if (healthCoinsEl) healthCoinsEl.textContent = `+${reward.healthCoins || 0}`;
      if (totalCoinsEl) totalCoinsEl.textContent = `🪙 +${reward.totalCoins || 50}`;
      if (xpEl) xpEl.textContent = `+${reward.xp || 100} XP`;

      this.openModal('victory');
      this.showToast(`Sieg! +${reward.totalCoins} Münzen erhalten!`, 'success');
    } else if (result.isDefeat) {
      const consolationEl = document.querySelector('#defeat-consolation-coins');
      if (consolationEl) consolationEl.textContent = `+10`;

      this.openModal('defeat');
      this.showToast('Du hast tapfer gekämpft! Versuche es noch einmal.', 'info');
    }
  }

  // ==========================================
  // Modal Management
  // ==========================================

  openModal(name) {
    if (this.modals[name]) {
      this.modals[name].classList.remove('hidden');
    }
  }

  closeModal(name) {
    if (this.modals[name]) {
      this.modals[name].classList.add('hidden');
    }
  }

  // ==========================================
  // Toast Notifications
  // ==========================================

  /**
   * Displays an animated toast message in the bottom corner.
   * 
   * @param {string} message 
   * @param {'info'|'success'|'error'} [type='info'] 
   * @param {number} [duration=3000] 
   */
  showToast(message, type = 'info', duration = 3000) {
    if (!this.toastContainer) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type} show`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '⚠️';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-text">${message}</span>
    `;

    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }
}

// Auto-boot in browser environment
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const boot = async () => {
    try {
      if (!window.gameApp) {
        const app = new App();
        window.gameApp = app;
        await app.init();
      }
    } catch (e) {
      console.error('Failed to auto-boot Sprachheld Game:', e);
    }
  };

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}

