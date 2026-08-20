/**
 * German Learning RPG MVP - 2D Map View Controller
 * 
 * Manages the interactive 2D Map ("Sprachburg") interface in #view-hub:
 *   - 640x480 logical canvas buffer with crisp pixel art rendering
 *   - 60 FPS animation loop with requestAnimationFrame and strict mount/unmount cleanup
 *   - Multi-modal input handling: Keyboard (WASD, Arrows, E, Space, Enter),
 *     mouse click-to-move waypoints & direct NPC clicking, and touch virtual controls
 *   - Proximity HUD banner & animated floating speech bubbles (`💬 [E]`) over NPCs
 *   - Rich bilingual NPC Dialogue Modal (`#modal-npc-dialogue`):
 *     - NPC avatar/portrait, German role title, scenario mastery badges
 *     - German dialogue with subtle English translation
 *     - Web Audio speech synthesis (`🔊 Vorlesen`)
 *     - Combat scenario launcher, grammar hints, and close buttons
 */

import { MapEngine } from '../map/map-engine.js';
import { createProceduralAtlas } from '../map/procedural-atlas.js';
import { getZoneAtWorld } from '../map/map-data.js';
import { getPropVocabulary, isInspectableProp, examineProp, GENDER_COLORS } from '../map/interaction.js';

export const NPC_DATA_MAP = {
  npc_schmidt: {
    titleGerman: 'Der Zollbeamte',
    roleEn: 'Customs Officer',
    scenarioId: 'airport_customs',
    greetingDe: 'Guten Tag! Haben Sie Ihren Reisepass dabei?',
    greetingEn: 'Good day! Do you have your passport with you?',
    victoryDe: 'Sehr gut! Alles ist in Ordnung. Herzlich willkommen in Deutschland!',
    victoryEn: 'Very good! Everything is in order. Welcome to Germany!',
    defeatDe: 'Entschuldigung, Ihre Papiere sind nicht vollständig. Versuchen Sie es noch einmal.',
    defeatEn: 'Excuse me, your papers are incomplete. Please try again.',
    grammarTipTitle: 'Höfliche Bitten & Akkusativ',
    grammarTipText: 'Verwende „Zeigen Sie mir bitte...“ für höfliche Aufforderungen. Beachte den Akkusativ bei maskulinen Nomen: „der Reisepass“ ➔ „Ich habe einen / meinen Reisepass“.'
  },
  npc_weber: {
    titleGerman: 'Die Einheimische',
    roleEn: 'Local Resident',
    scenarioId: 'finding_directions',
    greetingDe: 'Hallo! Kann ich Ihnen helfen? Suchen Sie etwas in Sprachburg?',
    greetingEn: 'Hello! Can I help you? Are you looking for something in Sprachburg?',
    victoryDe: 'Wunderbar! Jetzt finden Sie sich in unserer Stadt bestimmt bestens zurecht!',
    victoryEn: 'Wonderful! Now you will surely find your way around our town perfectly!',
    defeatDe: 'Entschuldigung, ich verstehe Sie nicht ganz. Fragen Sie mich ruhig noch einmal!',
    defeatEn: 'Excuse me, I didn\'t quite catch that. Feel free to ask me again!',
    grammarTipTitle: 'Richtungen & Präpositionen mit Dativ',
    grammarTipText: 'Richtungen: „geradeaus“ (straight ahead), „nach links“ (left), „nach rechts“ (right). Orts-Präpositionen mit Dativ: „neben der Kirche“ (die Kirche ➔ der Kirche), „vor dem Bahnhof“ (der Bahnhof ➔ dem Bahnhof).'
  },
  npc_lukas: {
    titleGerman: 'Der Kellner',
    roleEn: 'Café Waiter',
    scenarioId: 'cafe',
    greetingDe: 'Hallo und herzlich willkommen im Café Sonnenschein! Was darf ich Ihnen bringen?',
    greetingEn: 'Hello and welcome to Café Sonnenschein! What may I bring you?',
    victoryDe: 'Ausgezeichnete Wahl! Ich bringe Ihre Bestellung sofort an Ihren Tisch. Guten Appetit!',
    victoryEn: 'Excellent choice! I will bring your order to your table immediately. Enjoy your meal!',
    defeatDe: 'Oh, die Bestellung habe ich leider nicht ganz verstanden. Was möchten Sie trinken?',
    defeatEn: 'Oh, I didn\'t quite catch that order. What would you like to drink?',
    grammarTipTitle: 'Bestellen & Bezahlen',
    grammarTipText: 'Höflich bestellen: „Ich möchte einen Kaffee mit Milch, bitte“ (Akkusativ maskulin: einen Kaffee). Bezahlen: „Zahlen, bitte!“ und „Zusammen oder getrennt?“ (Together or split bill?).'
  },
  npc_greta: {
    titleGerman: 'Die Nachbarin',
    roleEn: 'Neighbor & Decorator',
    scenarioId: 'room_hub',
    isSpecialHub: true,
    greetingDe: 'Guten Tag, lieber Nachbar! Möchtest du dein Zimmer neu einrichten?',
    greetingEn: 'Good day, dear neighbor! Would you like to redecorate your room?',
    victoryDe: 'Toll gemacht! Dein Zimmer wird ein echter Blickfang!',
    victoryEn: 'Great job! Your room is going to be a real eye-catcher!',
    defeatDe: 'Kein Problem, wir können später weiterdekorieren.',
    defeatEn: 'No problem, we can continue decorating later.',
    grammarTipTitle: 'Möbel & Wohnen',
    grammarTipText: 'Substantive haben drei Genera: „das Bett“ (neutral), „der Schreibtisch“ (maskulin), „die Lampe“ (feminin). Im Zimmer kannst du Möbel platzieren und Vokabeln lernen!'
  },
  npc_hans: {
    titleGerman: 'Der Händler',
    roleEn: 'Market Merchant',
    scenarioId: 'shop_hub',
    isSpecialHub: true,
    greetingDe: 'Grüß Gott! Willkommen auf dem Markt! Suchst du neue Kleidung oder Möbel?',
    greetingEn: 'Greetings! Welcome to the market! Are you looking for new outfits or furniture?',
    victoryDe: 'Danke für deinen Einkauf! Viel Freude mit den neuen Sachen!',
    victoryEn: 'Thank you for your purchase! Enjoy your new items!',
    defeatDe: 'Schau dich ruhig um, wenn du mehr Münzen hast!',
    defeatEn: 'Feel free to look around when you have more coins!',
    grammarTipTitle: 'Einkaufen & Preise',
    grammarTipText: 'Fragen nach dem Preis: „Was kostet das?“ oder „Wie viel kostet das Ticket?“. Mengenangaben: „ein Euro fünfzig“ oder „fünfzig Münzen“.'
  },
  npc_baker_schmidt: {
    titleGerman: 'Die Bäckermeisterin',
    roleEn: 'Master Baker',
    scenarioId: 'cafe',
    isSpecialHub: true,
    greetingDe: 'Guten Morgen! Frische Brötchen und leckere Brezeln gefällig?',
    greetingEn: 'Good morning! Would you like fresh bread rolls and delicious pretzels?',
    victoryDe: 'Danke für deinen Besuch in der Bäckerei! Guten Appetit!',
    victoryEn: 'Thank you for visiting the bakery! Enjoy your meal!',
    defeatDe: 'Komm bald wieder vorbei!',
    defeatEn: 'Come back again soon!',
    grammarTipTitle: 'Beim Bäcker einkaufen',
    grammarTipText: 'Beim Bäcker bestellt man mit: „Ich hätte gerne zwei Brötchen und ein Vollkornbrot, bitte.“ (Höfliche Wünsche im Alltag).'
  }
};

export class MapView {
  /**
   * @param {HTMLElement} container - Root container for #view-hub
   * @param {Object} engine - GameEngine instance
   * @param {Object} audio - AudioController instance
   * @param {Function} onStartCombat - Callback `(scenarioId, npc)`
   * @param {Function} onNavigateScreen - Callback `(screenName)`
   * @param {Function} [showToast=null] - Optional toast notification callback `(message, type)`
   */
  constructor(container, engine, audio, onStartCombat, onNavigateScreen, showToast = null) {
    this.container = container;
    this.engine = engine;
    this.audio = audio;
    this.onStartCombat = onStartCombat;
    this.onNavigateScreen = onNavigateScreen;
    this.showToast = showToast;

    this.mapEngine = null;
    this.atlas = null;
    this.canvas = null;
    this.ctx = null;

    this._isActive = false;
    this._animationFrameId = null;
    this._lastTime = 0;
    this._keysDown = new Set();
    this._touchSprintActive = false;
    this.isDialogueOpen = false;
    this.currentNpc = null;
    this._showGrammarHint = false;

    // Prop Dialogue & Vocabulary Examine State
    this.isPropDialogueOpen = false;
    this.currentPropData = null;
    this._showPropGrammarHint = false;

    // Bound listeners for strict removal on unmount
    this._boundKeydown = this._handleKeydown.bind(this);
    this._boundKeyup = this._handleKeyup.bind(this);
    this._boundCanvasClick = this._handleCanvasClick.bind(this);
    this._boundCanvasTouchStart = this._handleCanvasTouchStart.bind(this);
    this._boundCanvasTouchMove = this._handleCanvasTouchMove.bind(this);
    this._boundCanvasTouchEnd = this._handleCanvasTouchEnd.bind(this);
    this._boundLoop = this._loop.bind(this);
  }

  /**
   * Mounts the MapView, initializes canvas, attaches listeners, and starts 60fps loop.
   */
  mount() {
    this._isActive = true;
    this.isDialogueOpen = false;
    this.currentNpc = null;
    this._showGrammarHint = false;
    this.isPropDialogueOpen = false;
    this.currentPropData = null;
    this._showPropGrammarHint = false;
    this._touchSprintActive = false;
    this._keysDown.clear();

    // 1. Initialize MapEngine if not yet created
    if (!this.mapEngine) {
      const completed = this.engine?.player?.completedScenarios || [];
      const spawn = this.engine?.player?.worldPosition || { x: 160, y: 640, facing: 'down' };
      const currentSceneId = this.engine?.player?.currentScene || 'exterior_city';

      this.mapEngine = new MapEngine({
        currentSceneId,
        spawn: {
          x: typeof spawn.x === 'number' && !isNaN(spawn.x) ? spawn.x : 160,
          y: typeof spawn.y === 'number' && !isNaN(spawn.y) ? spawn.y : 640,
          facing: spawn.facing || 'down'
        },
        completedScenarios: completed,
        audio: this.audio,
        onInteraction: (event) => this._handleInteractionEvent(event),
        onCrowdInteraction: (event) => this._handleCrowdInteractionEvent(event),
        onPropInteraction: (event) => this._handlePropInteractionEvent(event)
      });

      if (this.mapEngine.sceneManager) {
        this.mapEngine.sceneManager.onSceneChange = (targetSceneId, sceneData) => {
          if (this.engine?.player) {
            this.engine.player.currentScene = targetSceneId;
            this.engine.player.worldPosition = {
              x: this.mapEngine.player.x,
              y: this.mapEngine.player.y,
              facing: this.mapEngine.player.direction
            };
            if (this.mapEngine.sceneManager?.returnPositionManager) {
              this.engine.player.exteriorReturnPositions = this.mapEngine.sceneManager.returnPositionManager.serialize();
            }
            this.engine.save();
          }
        };
      }

      if (this.engine?.player?.exteriorReturnPositions) {
        this.mapEngine.sceneManager?.returnPositionManager?.deserialize(this.engine.player.exteriorReturnPositions);
      }
    } else {
      // Sync player position & completed scenarios from engine
      const completed = this.engine?.player?.completedScenarios || [];
      this.mapEngine.setCompletedScenarios(completed);

      const spawn = this.engine?.player?.worldPosition || { x: 160, y: 640, facing: 'down' };
      this.mapEngine.setPlayerPosition(
        typeof spawn.x === 'number' && !isNaN(spawn.x) ? spawn.x : 160,
        typeof spawn.y === 'number' && !isNaN(spawn.y) ? spawn.y : 640,
        spawn.facing || 'down'
      );
    }

    // 2. Build DOM layout
    this.render();

    // 3. Setup Canvas & Context
    this.canvas = this.container.querySelector('#map-canvas');
    if (this.canvas && typeof this.canvas.getContext === 'function') {
      this.ctx = this.canvas.getContext('2d');
      if (this.ctx) {
        this.ctx.imageSmoothingEnabled = false;
      }
    }

    // 4. Initialize Procedural Atlas
    if (!this.atlas) {
      this.atlas = createProceduralAtlas();
    }

    // 5. Attach Event Listeners
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this._boundKeydown);
      window.addEventListener('keyup', this._boundKeyup);
    }

    if (this.canvas) {
      this.canvas.addEventListener('click', this._boundCanvasClick);
      this.canvas.addEventListener('touchstart', this._boundCanvasTouchStart, { passive: false });
      this.canvas.addEventListener('touchmove', this._boundCanvasTouchMove, { passive: false });
      this.canvas.addEventListener('touchend', this._boundCanvasTouchEnd, { passive: false });
    }

    // 6. Bind Virtual D-Pad & HUD buttons
    this._bindDomEvents();

    // 7. Start Animation Loop & Immediate Frame Draw
    this._lastTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    try {
      this._loop(this._lastTime);
    } catch (err) {
      console.error('MapView: Error during initial frame render:', err);
    }
    if (typeof window !== 'undefined' && window.requestAnimationFrame) {
      this._animationFrameId = window.requestAnimationFrame(this._boundLoop);
    }
  }

  /**
   * Unmounts the MapView, cancels animation loop, cleans up listeners, and saves player coordinates.
   */
  unmount() {
    this._isActive = false;

    // 1. Cancel Animation Frame
    if (this._animationFrameId && typeof window !== 'undefined' && window.cancelAnimationFrame) {
      window.cancelAnimationFrame(this._animationFrameId);
      this._animationFrameId = null;
    }

    // 2. Remove Event Listeners
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._boundKeydown);
      window.removeEventListener('keyup', this._boundKeyup);
    }

    if (this.canvas) {
      this.canvas.removeEventListener('click', this._boundCanvasClick);
      this.canvas.removeEventListener('touchstart', this._boundCanvasTouchStart);
      this.canvas.removeEventListener('touchmove', this._boundCanvasTouchMove);
      this.canvas.removeEventListener('touchend', this._boundCanvasTouchEnd);
    }

    // 3. Save current player coordinates and scene state in GameEngine
    if (this.mapEngine && this.engine?.player) {
      this.engine.player.worldPosition = {
        x: this.mapEngine.player.x,
        y: this.mapEngine.player.y,
        facing: this.mapEngine.player.direction
      };
      this.engine.player.currentScene = this.mapEngine.getCurrentSceneId();
      if (this.mapEngine.sceneManager?.returnPositionManager) {
        this.engine.player.exteriorReturnPositions = this.mapEngine.sceneManager.returnPositionManager.serialize();
      }
      this.engine.save();
    }

    // 4. Clear key state and close dialogues
    this._keysDown.clear();
    this.closeDialogue();
    this.closePropDialogue();
  }

  /**
   * Renders the complete HTML shell for the Map Hub into this.container.
   */
  render() {
    if (!this.container) return;

    const completed = this.engine?.player?.completedScenarios || [];

    this.container.innerHTML = `
      <div class="map-view-root">
        <!-- Top Map Header / Navigation Bar -->
        <div class="map-header-bar">
          <div class="map-title-group">
            <div class="map-title-row">
              <span class="map-icon">🏰</span>
              <h2 class="map-title">Sprachburg — Die 2D-Lernwelt</h2>
              <span class="map-zone-badge" id="map-zone-indicator">Zone D: Wohnhaus & Garten</span>
              <span class="map-sprint-badge hidden" id="map-sprint-indicator">⚡ Sprint (216 px/s)</span>
            </div>
            <p class="map-controls-hint">
              <span class="ctrl-tag">WASD / Pfeiltasten</span> Bewegen &bull; 
              <span class="ctrl-tag">Shift</span> Rennen &bull; 
              <span class="ctrl-tag">E / Leertaste</span> Sprechen &bull; 
              <span class="ctrl-tag">Klick / Tippen</span> Ziel ansteuern
            </p>
          </div>

          <!-- Quick Navigation Buttons -->
          <div class="map-quick-nav">
            <button class="btn btn-outline btn-sm btn-quick-nav" data-target="scenarios" id="btn-map-scenarios" title="Alle Szenarien">
              🗺️ Szenarien
            </button>
            <button class="btn btn-outline btn-sm btn-quick-nav" data-target="room" id="btn-map-room" title="Mein Zimmer">
              🛋️ Zimmer
            </button>
            <button class="btn btn-outline btn-sm btn-quick-nav" data-target="shop" id="btn-map-shop" title="Der Laden">
              🛒 Laden
            </button>
          </div>
        </div>

        <!-- Scenario Mastery Progress Bar -->
        <div class="map-mastery-bar">
          <div class="mastery-item ${completed.includes('airport_customs') ? 'mastery-done' : ''}" data-npc="npc_schmidt">
            <span class="mastery-icon">🛃</span>
            <span class="mastery-name">Herr Schmidt (Flughafen)</span>
            <span class="mastery-status">${completed.includes('airport_customs') ? '⭐⭐⭐' : '⚔️ Offen'}</span>
          </div>
          <div class="mastery-item ${completed.includes('finding_directions') ? 'mastery-done' : ''}" data-npc="npc_weber">
            <span class="mastery-icon">🧭</span>
            <span class="mastery-name">Frau Weber (Wegweiser)</span>
            <span class="mastery-status">${completed.includes('finding_directions') ? '⭐⭐⭐' : '⚔️ Offen'}</span>
          </div>
          <div class="mastery-item ${completed.includes('cafe') ? 'mastery-done' : ''}" data-npc="npc_lukas">
            <span class="mastery-icon">☕</span>
            <span class="mastery-name">Lukas (Café)</span>
            <span class="mastery-status">${completed.includes('cafe') ? '⭐⭐⭐' : '⚔️ Offen'}</span>
          </div>
        </div>

        <!-- Main 2D Map Viewport Stage -->
        <div class="map-viewport-wrapper" id="map-viewport-wrapper">
          <canvas
            id="map-canvas"
            class="map-canvas"
            width="640"
            height="480"
            role="img"
            aria-label="2D Pixel-Art Map of Sprachburg"
          ></canvas>

          <!-- Interactive Proximity HUD Banner (Appears when near NPC) -->
          <div class="map-proximity-banner hidden" id="map-proximity-banner">
            <div class="proximity-icon">💬</div>
            <div class="proximity-text" id="proximity-text">
              Drücke <strong>[E]</strong> oder <strong>[Leertaste]</strong>, um zu sprechen
            </div>
            <button class="btn btn-primary btn-sm btn-proximity-talk" id="btn-proximity-talk">
              💬 Reden
            </button>
          </div>

          <!-- On-Screen Virtual D-Pad for Touch / Mobile -->
          <div class="map-virtual-controls" id="map-virtual-controls">
            <div class="dpad-container">
              <button class="btn-dpad dpad-up" data-dir="up" title="Nach oben">▲</button>
              <div class="dpad-row">
                <button class="btn-dpad dpad-left" data-dir="left" title="Nach links">◀</button>
                <button class="btn-dpad dpad-action" data-action="interact" title="Interagieren">E</button>
                <button class="btn-dpad dpad-right" data-dir="right" title="Nach rechts">▶</button>
              </div>
              <div class="dpad-row">
                <button class="btn-dpad dpad-sprint" id="btn-touch-sprint" data-action="sprint" title="Sprinten (Shift)">🏃</button>
                <button class="btn-dpad dpad-down" data-dir="down" title="Nach unten">▼</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Rich Bilingual NPC Dialogue Modal -->
        <div class="modal-overlay hidden" id="modal-npc-dialogue">
          <div class="modal-box dialogue-modal-box">
            <!-- Modal Header -->
            <div class="dialogue-header">
              <div class="dialogue-npc-profile">
                <div class="dialogue-avatar-circle" id="dialogue-npc-avatar">👮‍♂️</div>
                <div class="dialogue-npc-meta">
                  <h3 class="dialogue-npc-name" id="dialogue-npc-name">Herr Schmidt</h3>
                  <span class="dialogue-npc-title" id="dialogue-npc-title">Der Zollbeamte</span>
                </div>
              </div>
              <div class="dialogue-header-badges">
                <span class="badge badge-gold" id="dialogue-status-badge">⚔️ Offen</span>
                <button class="btn-dialogue-close" id="btn-dialogue-close" title="Schließen">✖</button>
              </div>
            </div>

            <!-- Dialogue Body -->
            <div class="dialogue-body">
              <div class="dialogue-speech-card">
                <div class="dialogue-speech-header">
                  <span class="speech-lang-tag">🇩🇪 Deutsch</span>
                  <button class="btn-sound-preview" id="btn-dialogue-speak" title="Auf Deutsch vorlesen">
                    🔊 Vorlesen
                  </button>
                </div>
                <p class="dialogue-text-german" id="dialogue-text-german">
                  Guten Tag! Haben Sie Ihren Reisepass dabei?
                </p>
                <p class="dialogue-text-english" id="dialogue-text-english">
                  (Good day! Do you have your passport with you?)
                </p>
              </div>

              <!-- Collapsible Grammar Hint Card -->
              <div class="dialogue-grammar-card hidden" id="dialogue-grammar-card">
                <div class="grammar-card-header">
                  <span class="grammar-title" id="grammar-tip-title">💡 Grammatik-Tipp: Höfliche Bitten</span>
                </div>
                <p class="grammar-card-text" id="grammar-tip-text">
                  Verwende „Zeigen Sie mir bitte...“ für höfliche Aufforderungen.
                </p>
              </div>
            </div>

            <!-- Dialogue Action Buttons -->
            <div class="dialogue-actions" id="dialogue-actions-container">
              <button class="btn btn-primary btn-combat-launch" id="btn-dialogue-start-combat">
                ⚔️ Herausforderung starten
              </button>
              <button class="btn btn-outline" id="btn-dialogue-grammar-toggle">
                💡 Grammatik-Tipp
              </button>
              <button class="btn btn-ghost" id="btn-dialogue-farewell">
                ❌ Auf Wiedersehen!
              </button>
            </div>
          </div>
        </div>

        <!-- Rich German Learning Prop & Vocabulary Examine Modal -->
        <div class="modal-overlay hidden" id="modal-prop-dialogue">
          <div class="modal-box prop-examine-modal-box">
            <!-- Modal Header -->
            <div class="dialogue-header">
              <div class="dialogue-npc-profile">
                <div class="dialogue-avatar-circle" id="prop-avatar">🔍</div>
                <div class="dialogue-npc-meta">
                  <div class="prop-header-tags">
                    <span class="badge badge-masculine" id="prop-article-badge">der</span>
                    <span class="badge badge-gold" id="prop-category-badge">🏛️ Stadt & Alltag</span>
                    <span class="prop-reward-pill hidden" id="prop-reward-pill">✨ +10 XP +5 🪙</span>
                  </div>
                  <div class="prop-word-display">
                    <span class="prop-word-german" id="prop-word-german">Pfandautomat</span>
                    <span class="prop-word-plural" id="prop-word-plural">(Plural: die Pfandautomaten)</span>
                  </div>
                  <div class="prop-word-english" id="prop-word-english">(bottle deposit machine)</div>
                </div>
              </div>
              <div class="dialogue-header-badges">
                <button class="btn-dialogue-close" id="btn-prop-close" title="Schließen">✖</button>
              </div>
            </div>

            <!-- Dialogue Body -->
            <div class="dialogue-body">
              <div class="dialogue-speech-card">
                <div class="dialogue-speech-header">
                  <span class="speech-lang-tag">🇩🇪 Beispielsatz</span>
                  <button class="btn-sound-preview" id="btn-prop-speak" title="Auf Deutsch vorlesen">
                    🔊 Vorlesen
                  </button>
                </div>
                <p class="dialogue-text-german" id="prop-sentence-german">
                  Ich gebe die leeren Flaschen in den Pfandautomaten und erhalte den Pfandbon.
                </p>
                <p class="dialogue-text-english" id="prop-sentence-english">
                  (I put the empty bottles into the deposit machine and receive the deposit slip.)
                </p>
              </div>

              <!-- Collapsible Grammar & Culture Card -->
              <div class="dialogue-grammar-card" id="prop-grammar-card">
                <div class="grammar-card-header">
                  <span class="grammar-title" id="prop-grammar-title">💡 Grammatik-Tipp</span>
                </div>
                <p class="grammar-card-text" id="prop-grammar-text">
                  Akkusativ maskulin: in den Pfandautomaten.
                </p>
                <div class="prop-cultural-card hidden" id="prop-cultural-card">
                  <span class="grammar-title">🇩🇪 Landeskunde & Kultur:</span>
                  <p id="prop-cultural-text">In Deutschland gibt es ein Einweg- und Mehrweg-Pfandsystem.</p>
                </div>
              </div>
            </div>

            <!-- Modal Actions -->
            <div class="dialogue-actions">
              <button class="btn btn-primary" id="btn-prop-ok">
                ✅ Gelernt & Schließen
              </button>
              <button class="btn btn-outline" id="btn-prop-grammar-toggle">
                💡 Kultur & Grammatik
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Binds interactive DOM listeners for header shortcuts, proximity buttons, virtual D-pad, and dialogue modal.
   * @private
   */
  _bindDomEvents() {
    // Quick Nav Buttons
    const quickNavButtons = this.container.querySelectorAll('.btn-quick-nav');
    quickNavButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.audio?.playClick();
        const target = btn.getAttribute('data-target');
        if (target && typeof this.onNavigateScreen === 'function') {
          this.onNavigateScreen(target);
        }
      });
    });

    // Mastery Bar Items (Clicking navigates or walks toward NPC)
    const masteryItems = this.container.querySelectorAll('.mastery-item');
    masteryItems.forEach(item => {
      item.addEventListener('click', () => {
        const npcId = item.getAttribute('data-npc');
        const targetNpc = this.mapEngine?.npcs?.find(n => n.id === npcId);
        if (targetNpc) {
          this.audio?.playClick();
          this.mapEngine.setDestination(targetNpc.x + 16, targetNpc.y + 44);
        }
      });
    });

    // Proximity action button (talks to NPC, triggers Door, talks to Crowd, or examines Prop)
    const proximityTalkBtn = this.container.querySelector('#btn-proximity-talk');
    if (proximityTalkBtn) {
      proximityTalkBtn.addEventListener('click', () => {
        if (this.mapEngine?.activeNearbyNpc) {
          this.openDialogue(this.mapEngine.activeNearbyNpc);
        } else if (this.mapEngine?.activeNearbyDoor) {
          this.mapEngine.interactWithNearbyDoor();
        } else if (this.mapEngine?.activeNearbyCrowd) {
          this.mapEngine.interactWithNearbyCrowd();
        } else if (this.mapEngine?.activeNearbyProp) {
          this.openPropDialogue(this.mapEngine.activeNearbyProp);
        }
      });
    }

    // Virtual D-pad directional buttons
    const dpadButtons = this.container.querySelectorAll('.btn-dpad');
    dpadButtons.forEach(btn => {
      const dir = btn.getAttribute('data-dir');
      const action = btn.getAttribute('data-action');

      const handlePressStart = (e) => {
        e.preventDefault();
        if (dir) {
          if (dir === 'up') this._keysDown.add('KeyW');
          if (dir === 'down') this._keysDown.add('KeyS');
          if (dir === 'left') this._keysDown.add('KeyA');
          if (dir === 'right') this._keysDown.add('KeyD');
        } else if (action === 'interact') {
          if (this.mapEngine?.activeNearbyNpc) {
            this.openDialogue(this.mapEngine.activeNearbyNpc);
          } else if (this.mapEngine?.activeNearbyDoor) {
            this.mapEngine.interactWithNearbyDoor();
          } else if (this.mapEngine?.activeNearbyCrowd) {
            this.mapEngine.interactWithNearbyCrowd();
          } else if (this.mapEngine?.activeNearbyProp) {
            this.openPropDialogue(this.mapEngine.activeNearbyProp);
          }
        } else if (action === 'sprint') {
          this._touchSprintActive = !this._touchSprintActive;
          btn.classList.toggle('active', this._touchSprintActive);
          if (this.audio) this.audio.playClick();
        }
      };

      const handlePressEnd = (e) => {
        e.preventDefault();
        if (dir) {
          if (dir === 'up') this._keysDown.delete('KeyW');
          if (dir === 'down') this._keysDown.delete('KeyS');
          if (dir === 'left') this._keysDown.delete('KeyA');
          if (dir === 'right') this._keysDown.delete('KeyD');
        }
      };

      btn.addEventListener('mousedown', handlePressStart);
      btn.addEventListener('mouseup', handlePressEnd);
      btn.addEventListener('mouseleave', handlePressEnd);
      btn.addEventListener('touchstart', handlePressStart, { passive: false });
      btn.addEventListener('touchend', handlePressEnd, { passive: false });
    });

    // Dialogue Modal Buttons
    const closeBtn = this.container.querySelector('#btn-dialogue-close');
    if (closeBtn) closeBtn.addEventListener('click', () => this.closeDialogue());

    const farewellBtn = this.container.querySelector('#btn-dialogue-farewell');
    if (farewellBtn) farewellBtn.addEventListener('click', () => this.closeDialogue());

    const speakBtn = this.container.querySelector('#btn-dialogue-speak');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        const textEl = this.container.querySelector('#dialogue-text-german');
        if (textEl && textEl.textContent) {
          this.audio?.speakGerman(textEl.textContent.trim());
        }
      });
    }

    const grammarToggleBtn = this.container.querySelector('#btn-dialogue-grammar-toggle');
    if (grammarToggleBtn) {
      grammarToggleBtn.addEventListener('click', () => {
        this._showGrammarHint = !this._showGrammarHint;
        const grammarCard = this.container.querySelector('#dialogue-grammar-card');
        if (grammarCard) {
          grammarCard.classList.toggle('hidden', !this._showGrammarHint);
        }
        this.audio?.playClick();
      });
    }

    const startCombatBtn = this.container.querySelector('#btn-dialogue-start-combat');
    if (startCombatBtn) {
      startCombatBtn.addEventListener('click', () => {
        if (!this.currentNpc) return;
        const npc = this.currentNpc;

        // Save position and facing in GameEngine
        if (this.mapEngine && this.engine?.player) {
          this.engine.player.worldPosition = {
            x: this.mapEngine.player.x,
            y: this.mapEngine.player.y,
            facing: this.mapEngine.player.direction
          };
          this.engine.save();
        }

        this.closeDialogue();

        // Special Hub NPC shortcuts
        if (npc.scenarioId === 'room_hub') {
          if (typeof this.onNavigateScreen === 'function') {
            this.onNavigateScreen('room');
          }
        } else if (npc.scenarioId === 'shop_hub') {
          if (typeof this.onNavigateScreen === 'function') {
            this.onNavigateScreen('shop');
          }
        } else if (typeof this.onStartCombat === 'function') {
          this.onStartCombat(npc.scenarioId, npc);
        }
      });
    }

    // Prop Examine Modal Buttons
    const propCloseBtn = this.container.querySelector('#btn-prop-close');
    if (propCloseBtn) propCloseBtn.addEventListener('click', () => this.closePropDialogue());

    const propOkBtn = this.container.querySelector('#btn-prop-ok');
    if (propOkBtn) propOkBtn.addEventListener('click', () => this.closePropDialogue());

    const propSpeakBtn = this.container.querySelector('#btn-prop-speak');
    if (propSpeakBtn) {
      propSpeakBtn.addEventListener('click', () => {
        const sentenceEl = this.container.querySelector('#prop-sentence-german');
        const wordEl = this.container.querySelector('#prop-word-german');
        const textToSpeak = sentenceEl?.textContent?.trim() || wordEl?.textContent?.trim();
        if (textToSpeak) {
          this.audio?.speakGerman(textToSpeak);
        }
      });
    }

    const propGrammarToggleBtn = this.container.querySelector('#btn-prop-grammar-toggle');
    if (propGrammarToggleBtn) {
      propGrammarToggleBtn.addEventListener('click', () => {
        this._showPropGrammarHint = !this._showPropGrammarHint;
        const culturalCard = this.container.querySelector('#prop-cultural-card');
        if (culturalCard) {
          culturalCard.classList.toggle('hidden', !this._showPropGrammarHint);
        }
        this.audio?.playClick();
      });
    }
  }

  // ===========================================================================
  // Dialogue System
  // ===========================================================================

  /**
   * Opens the bilingual NPC Dialogue Modal for the targeted NPC.
   * @param {Object} npc - NpcEntity instance or config
   */
  openDialogue(npc) {
    if (!npc) return;

    this.isDialogueOpen = true;
    this.currentNpc = npc;
    this._showGrammarHint = false;
    this._keysDown.clear();

    if (this.mapEngine) {
      this.mapEngine.clearDestination();
    }

    npc.turnToFace?.(this.mapEngine.player.x + 16, this.mapEngine.player.y + 16);
    this.audio?.playClick();

    const npcData = NPC_DATA_MAP[npc.id] || {};
    const completed = this.engine?.player?.completedScenarios || [];
    const isMastered = npc.scenarioId ? completed.includes(npc.scenarioId) : false;

    const modal = this.container.querySelector('#modal-npc-dialogue');
    const avatarEl = this.container.querySelector('#dialogue-npc-avatar');
    const nameEl = this.container.querySelector('#dialogue-npc-name');
    const titleEl = this.container.querySelector('#dialogue-npc-title');
    const badgeEl = this.container.querySelector('#dialogue-status-badge');
    const textDeEl = this.container.querySelector('#dialogue-text-german');
    const textEnEl = this.container.querySelector('#dialogue-text-english');
    const grammarCard = this.container.querySelector('#dialogue-grammar-card');
    const grammarTitleEl = this.container.querySelector('#grammar-tip-title');
    const grammarTextEl = this.container.querySelector('#grammar-tip-text');
    const startCombatBtn = this.container.querySelector('#btn-dialogue-start-combat');

    if (avatarEl) avatarEl.textContent = npc.avatar || '👤';
    if (nameEl) nameEl.textContent = npc.name || 'NPC';
    if (titleEl) titleEl.textContent = npcData.titleGerman || npc.titleGerman || npc.title || 'Einwohner';

    if (badgeEl) {
      if (npc.isSpecialHub) {
        badgeEl.textContent = '🌟 Spezial-Ort';
        badgeEl.className = 'badge badge-info';
      } else if (isMastered) {
        badgeEl.textContent = '⭐⭐⭐ Gemeistert';
        badgeEl.className = 'badge badge-success';
      } else {
        badgeEl.textContent = '⚔️ Offen';
        badgeEl.className = 'badge badge-gold';
      }
    }

    // Determine German dialogue text and English translation
    let deText = npc.greeting || npcData.greetingDe || 'Guten Tag!';
    let enText = npcData.greetingEn || '(Good day!)';

    if (isMastered && npcData.victoryDe) {
      deText = npcData.victoryDe;
      enText = npcData.victoryEn;
    }

    if (textDeEl) textDeEl.textContent = deText;
    if (textEnEl) textEnEl.textContent = `(${enText})`;

    // Grammar hint text
    if (grammarCard) grammarCard.classList.add('hidden');
    if (grammarTitleEl) grammarTitleEl.textContent = `💡 ${npcData.grammarTipTitle || 'Grammatik-Tipp'}`;
    if (grammarTextEl) grammarTextEl.textContent = npcData.grammarTipText || 'Beantworte Fragen fehlerfrei, um den gegnerischen Schild zu brechen!';

    // Action button label
    if (startCombatBtn) {
      if (npc.scenarioId === 'room_hub') {
        startCombatBtn.textContent = '🛋️ Zum Zimmer gehen';
        startCombatBtn.className = 'btn btn-primary btn-combat-launch';
      } else if (npc.scenarioId === 'shop_hub') {
        startCombatBtn.textContent = '🛒 Zum Laden gehen';
        startCombatBtn.className = 'btn btn-primary btn-combat-launch';
      } else if (isMastered) {
        startCombatBtn.textContent = '⚔️ Nochmal spielen (Wiederholen)';
        startCombatBtn.className = 'btn btn-primary btn-combat-launch';
      } else {
        startCombatBtn.textContent = '⚔️ Herausforderung starten';
        startCombatBtn.className = 'btn btn-primary btn-combat-launch';
      }
    }

    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  /**
   * Closes the NPC dialogue modal and returns movement control to the player.
   */
  closeDialogue() {
    this.isDialogueOpen = false;
    this.currentNpc = null;
    this._showGrammarHint = false;

    const modal = this.container.querySelector('#modal-npc-dialogue');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  /**
   * Opens the German Learning Prop & Vocabulary Examine Modal.
   * @param {Object} propData - Prop metadata with tileId and vocabulary
   */
  openPropDialogue(propData) {
    if (!propData) return;

    const vocab = propData.vocabulary || getPropVocabulary(propData.tileId);
    if (!vocab) return;

    this.isPropDialogueOpen = true;
    this.currentPropData = propData;
    this._showPropGrammarHint = false;
    this._keysDown.clear();

    if (this.mapEngine) {
      this.mapEngine.clearDestination();
    }

    // Execute examination with player reward calculation
    const examResult = examineProp(vocab.tileId, this.engine?.player);

    this.audio?.playClick();
    if (examResult.isFirstDiscovery) {
      this.audio?.playCoin();
      if (typeof this.showToast === 'function') {
        this.showToast(`📖 Neue Vokabel entdeckt: „${vocab.fullGerman}“ (+${examResult.rewardCoins} 🪙, +${examResult.rewardXp} XP)`, 'success');
      }
      if (typeof window !== 'undefined' && window.gameApp && typeof window.gameApp.updateHUD === 'function') {
        window.gameApp.updateHUD();
      }
      this.engine?.save?.();
    }

    const modal = this.container.querySelector('#modal-prop-dialogue');
    const avatarEl = this.container.querySelector('#prop-avatar');
    const articleBadge = this.container.querySelector('#prop-article-badge');
    const categoryBadge = this.container.querySelector('#prop-category-badge');
    const rewardPill = this.container.querySelector('#prop-reward-pill');
    const wordGermanEl = this.container.querySelector('#prop-word-german');
    const wordPluralEl = this.container.querySelector('#prop-word-plural');
    const wordEnglishEl = this.container.querySelector('#prop-word-english');
    const sentenceGermanEl = this.container.querySelector('#prop-sentence-german');
    const sentenceEnglishEl = this.container.querySelector('#prop-sentence-english');
    const grammarTitleEl = this.container.querySelector('#prop-grammar-title');
    const grammarTextEl = this.container.querySelector('#prop-grammar-text');
    const culturalCard = this.container.querySelector('#prop-cultural-card');
    const culturalTextEl = this.container.querySelector('#prop-cultural-text');

    if (avatarEl) {
      const categoryIcons = {
        cafe: '☕',
        bakery: '🥨',
        supermarket: '🛒',
        house: '🛋️',
        airport: '🛃',
        rathaus: '🏛️',
        exterior_urban: '🏙️',
        homestead: '🌻',
        nature: '🌲',
        exterior_water: '⛵'
      };
      avatarEl.textContent = categoryIcons[vocab.category] || '🔍';
    }

    if (articleBadge) {
      articleBadge.textContent = vocab.article || 'der';
      articleBadge.className = 'badge';
      if (vocab.gender === 'maskulin') articleBadge.classList.add('badge-masculine');
      else if (vocab.gender === 'feminin') articleBadge.classList.add('badge-feminine');
      else if (vocab.gender === 'neutral') articleBadge.classList.add('badge-neuter');
      else articleBadge.classList.add('badge-plural-tag');
    }

    if (categoryBadge) {
      categoryBadge.textContent = `📍 ${vocab.category?.toUpperCase() || 'SPRACHBURG'}`;
    }

    if (rewardPill) {
      if (examResult.isFirstDiscovery) {
        rewardPill.textContent = `✨ +${examResult.rewardXp} XP +${examResult.rewardCoins} 🪙`;
        rewardPill.classList.remove('hidden');
      } else {
        rewardPill.classList.add('hidden');
      }
    }

    if (wordGermanEl) wordGermanEl.textContent = vocab.word || 'Objekt';
    if (wordPluralEl) wordPluralEl.textContent = `(Plural: ${vocab.plural || '–'})`;
    if (wordEnglishEl) wordEnglishEl.textContent = `(${vocab.english || 'object'})`;
    if (sentenceGermanEl) sentenceGermanEl.textContent = vocab.sentenceDe || 'Hier steht ein interessantes Objekt.';
    if (sentenceEnglishEl) sentenceEnglishEl.textContent = `(${vocab.sentenceEn || 'Here stands an interesting object.'})`;
    if (grammarTitleEl) grammarTitleEl.textContent = `💡 ${vocab.grammarTipTitle || 'Grammatik-Tipp'}`;
    if (grammarTextEl) grammarTextEl.textContent = vocab.grammarTipText || 'Beachte Artikel und Genusregeln beim Deutschlernen.';

    if (culturalCard && culturalTextEl) {
      culturalTextEl.textContent = vocab.culturalNote || 'In Deutschland gibt es viele interessante Alltagstraditionen.';
      culturalCard.classList.add('hidden');
    }

    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  /**
   * Closes the prop dialogue modal and resumes player controls.
   */
  closePropDialogue() {
    this.isPropDialogueOpen = false;
    this.currentPropData = null;
    this._showPropGrammarHint = false;

    const modal = this.container.querySelector('#modal-prop-dialogue');
    if (modal) {
      modal.classList.add('hidden');
    }
  }

  /**
   * Internal hook called when MapEngine triggers an interaction event.
   * @private
   */
  _handleInteractionEvent(event) {
    if (event && event.npc) {
      this.openDialogue(event.npc);
    } else if (event && event.type === 'prop_examine') {
      this.openPropDialogue(event.prop || event);
    }
  }

  /**
   * Internal hook called when MapEngine triggers a prop examination interaction event.
   * @private
   */
  _handlePropInteractionEvent(event) {
    if (event && event.prop) {
      this.openPropDialogue(event.prop);
    }
  }

  /**
   * Internal hook called when MapEngine triggers a pedestrian crowd interaction event.
   * @private
   */
  _handleCrowdInteractionEvent(event) {
    if (!event || !this.engine?.player) return;

    const coinsEarned = typeof event.rewardCoins === 'number' ? event.rewardCoins : 5;
    const xpEarned = typeof event.rewardXP === 'number' ? event.rewardXP : 10;

    this.engine.player.addCoins(coinsEarned);
    const xpResult = this.engine.player.addXp(xpEarned);

    this.audio?.playCoin();
    if (event.german) {
      this.audio?.speakGerman(event.german);
    }

    const npcName = event.name || event.npcName || 'Passant';
    const toastMsg = xpResult?.leveledUp
      ? `🎉 Stufe ${xpResult.level}! +${coinsEarned} 🪙 von ${npcName}`
      : `💬 ${npcName}: „${event.german || 'Guten Tag!'}“ (+${coinsEarned} 🪙, +${xpEarned} XP)`;

    if (typeof this.showToast === 'function') {
      this.showToast(toastMsg, 'success');
    }

    if (typeof window !== 'undefined' && window.gameApp && typeof window.gameApp.updateHUD === 'function') {
      window.gameApp.updateHUD();
    }

    this.engine.save();
  }

  // ===========================================================================
  // 60 FPS Animation & Game Loop
  // ===========================================================================

  /**
   * Main animation loop step.
   * @private
   */
  _loop(currentTime) {
    if (!this._isActive) return;

    const now = currentTime || ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now());
    const dt = Math.min(Math.max(0, (now - this._lastTime) / 1000), 0.1);
    this._lastTime = now;

    if (this.mapEngine) {
      // Input processing
      let dx = 0;
      let dy = 0;
      let actionPressed = false;

      if (!this.isDialogueOpen && !this.isPropDialogueOpen) {
        if (this._keysDown.has('KeyA') || this._keysDown.has('ArrowLeft')) dx -= 1;
        if (this._keysDown.has('KeyD') || this._keysDown.has('ArrowRight')) dx += 1;
        if (this._keysDown.has('KeyW') || this._keysDown.has('ArrowUp')) dy -= 1;
        if (this._keysDown.has('KeyS') || this._keysDown.has('ArrowDown')) dy += 1;

        if (this._keysDown.has('KeyE') || this._keysDown.has('Space') || this._keysDown.has('Enter')) {
          actionPressed = true;
          // Consume single-frame action key
          this._keysDown.delete('KeyE');
          this._keysDown.delete('Space');
          this._keysDown.delete('Enter');
        }

        // Sprint modifier: Shift key hold or Touch Sprint button toggle
        const isSprinting = Boolean(
          this._keysDown.has('Shift') ||
          this._keysDown.has('ShiftLeft') ||
          this._keysDown.has('ShiftRight') ||
          this._touchSprintActive
        );
        this.mapEngine.setSprint(isSprinting);
      }

      // Update MapEngine state
      this.mapEngine.update(dt, { x: dx, y: dy }, actionPressed);

      // Render to Canvas
      if (this.ctx) {
        this.ctx.clearRect(0, 0, 640, 480);
        this.mapEngine.render(this.ctx, this.atlas);
      }

      // Update Proximity HUD Banner
      this._updateProximityBanner();

      // Update Zone Indicator & Sprint HUD Badge
      this._updateZoneIndicator();
      this._updateSprintIndicator();
    }

    if (this._isActive && typeof window !== 'undefined' && window.requestAnimationFrame) {
      this._animationFrameId = window.requestAnimationFrame(this._boundLoop);
    }
  }

  /**
   * Updates the Sprint HUD Badge visibility.
   * @private
   */
  _updateSprintIndicator() {
    const badge = this.container.querySelector('#map-sprint-indicator');
    if (!badge || !this.mapEngine?.player) return;

    const isSprinting = this.mapEngine.player.isSprinting;
    if (isSprinting) {
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  /**
   * Updates the Proximity HUD Banner visibility and text.
   * @private
   */
  _updateProximityBanner() {
    const banner = this.container.querySelector('#map-proximity-banner');
    const textEl = this.container.querySelector('#proximity-text');
    const btnEl = this.container.querySelector('#btn-proximity-talk');
    if (!banner) return;

    const nearbyNpc = this.mapEngine?.activeNearbyNpc;
    const nearbyDoor = this.mapEngine?.activeNearbyDoor;
    const nearbyCrowd = this.mapEngine?.activeNearbyCrowd;
    const nearbyProp = this.mapEngine?.activeNearbyProp;

    if (nearbyNpc && !this.isDialogueOpen && !this.isPropDialogueOpen) {
      if (textEl) {
        textEl.innerHTML = `Drücke <strong>[E]</strong> oder <strong>[Leertaste]</strong>, um mit <strong>${nearbyNpc.name}</strong> zu sprechen`;
      }
      if (btnEl) btnEl.innerHTML = '💬 Reden';
      banner.classList.remove('hidden');
    } else if (nearbyDoor && !this.isDialogueOpen && !this.isPropDialogueOpen && !this.mapEngine?.isTransitioning) {
      const isExit = nearbyDoor.type === 'exit';
      if (textEl) {
        if (isExit) {
          textEl.innerHTML = `Drücke <strong>[E]</strong> oder <strong>[Leertaste]</strong>, um nach draußen zu gehen`;
        } else {
          textEl.innerHTML = `Drücke <strong>[E]</strong> oder <strong>[Leertaste]</strong>, um <strong>${nearbyDoor.nameDe || nearbyDoor.name || 'das Gebäude'}</strong> zu betreten`;
        }
      }
      if (btnEl) {
        btnEl.innerHTML = isExit ? '🚪 Verlassen' : '🚪 Eintreten';
      }
      banner.classList.remove('hidden');
    } else if (nearbyCrowd && !this.isDialogueOpen && !this.isPropDialogueOpen && !this.mapEngine?.isTransitioning) {
      if (textEl) {
        textEl.innerHTML = `💬 Drücke <strong>[E]</strong> oder Tippe, um mit <strong>${nearbyCrowd.name}</strong> zu sprechen (+5 🪙)`;
      }
      if (btnEl) btnEl.innerHTML = '💬 Sprechen';
      banner.classList.remove('hidden');
    } else if (nearbyProp && !this.isDialogueOpen && !this.isPropDialogueOpen && !this.mapEngine?.isTransitioning) {
      if (textEl) {
        textEl.innerHTML = `🔍 Drücke <strong>[E]</strong> oder Tippe, um <strong>${nearbyProp.vocabulary.fullGerman}</strong> anzuschauen`;
      }
      if (btnEl) btnEl.innerHTML = '🔍 Untersuchen';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  /**
   * Updates the Zone Indicator badge based on player coordinates and active scene.
   * @private
   */
  _updateZoneIndicator() {
    const indicator = this.container.querySelector('#map-zone-indicator');
    if (!indicator || !this.mapEngine?.player) return;

    if (this.mapEngine.isInterior()) {
      const currentScene = this.mapEngine.getCurrentScene();
      const zoneText = `🏠 ${currentScene?.nameDe || currentScene?.name || 'Innenbereich'}`;
      if (indicator.textContent !== zoneText) {
        indicator.textContent = zoneText;
      }
      return;
    }

    const px = this.mapEngine.player.x;
    const py = this.mapEngine.player.y;
    const zone = getZoneAtWorld(px, py);

    let zoneText = 'Zone 5: Spieler-Wohnhaus, Obstgarten & Gartenbau';
    if (zone && zone.name) {
      zoneText = `Zone ${zone.number || ''}: ${zone.name}`;
    }

    if (indicator.textContent !== zoneText) {
      indicator.textContent = zoneText;
    }
  }

  // ===========================================================================
  // Multi-Modal Input Handlers
  // ===========================================================================

  /**
   * Keyboard keydown listener.
   * @private
   */
  _handleKeydown(e) {
    if (!this._isActive) return;

    // Ignore if typing in text input or modal
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      return;
    }

    const code = e.code;
    const key = e.key;

    // Dialogue modal active navigation
    if (this.isDialogueOpen) {
      if (code === 'Escape' || code === 'KeyX') {
        e.preventDefault();
        this.closeDialogue();
      } else if (code === 'KeyE' || code === 'Enter' || code === 'Space') {
        e.preventDefault();
        const startBtn = this.container.querySelector('#btn-dialogue-start-combat');
        if (startBtn) startBtn.click();
      }
      return;
    }

    // Prop Examine modal active navigation
    if (this.isPropDialogueOpen) {
      if (code === 'Escape' || code === 'KeyX' || code === 'KeyE' || code === 'Enter' || code === 'Space') {
        e.preventDefault();
        this.closePropDialogue();
      }
      return;
    }

    // Movement & Interaction Keys
    if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
      this._keysDown.add(code);
    } else if (['ShiftLeft', 'ShiftRight'].includes(code) || key === 'Shift') {
      this._keysDown.add('Shift');
    } else if (['KeyE', 'Space', 'Enter'].includes(code)) {
      e.preventDefault();
      this._keysDown.add(code);
    }
  }

  /**
   * Keyboard keyup listener.
   * @private
   */
  _handleKeyup(e) {
    if (!this._isActive) return;
    const code = e.code;
    const key = e.key;
    if (['ShiftLeft', 'ShiftRight'].includes(code) || key === 'Shift') {
      this._keysDown.delete('Shift');
    }
    this._keysDown.delete(code);
  }

  /**
   * Mouse click on canvas coordinates.
   * @private
   */
  _handleCanvasClick(e) {
    if (!this._isActive || this.isDialogueOpen || !this.canvas || !this.mapEngine) return;

    const { worldX, worldY } = this._getCanvasWorldCoordinates(e.clientX, e.clientY);

    // Check if clicked directly on or near an NPC
    const clickedNpc = this._getNpcAtWorldCoordinates(worldX, worldY, 28);

    if (clickedNpc) {
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - (clickedNpc.x + 16),
        (this.mapEngine.player.y + 24) - (clickedNpc.y + 24)
      );

      if (dist <= clickedNpc.interactionRadius) {
        // Direct talk
        this.openDialogue(clickedNpc);
      } else {
        // Walk right in front of NPC
        this.mapEngine.setDestination(clickedNpc.x + 16, clickedNpc.y + 36);
      }
      return;
    }

    // Check if clicked directly on or near a Door Trigger
    const clickedDoor = this._getDoorAtWorldCoordinates(worldX, worldY, 32);
    if (clickedDoor) {
      const doorX = (clickedDoor.worldX ?? (clickedDoor.tileCol * 32)) + 16;
      const doorY = (clickedDoor.worldY ?? (clickedDoor.tileRow * 32)) + 16;
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - doorX,
        (this.mapEngine.player.y + 16) - doorY
      );

      if (dist <= 44 && !this.mapEngine.isTransitioning) {
        if (clickedDoor.type === 'exit') {
          this.mapEngine.exitBuilding(clickedDoor);
        } else {
          this.mapEngine.enterBuilding(clickedDoor);
        }
      } else {
        this.mapEngine.setDestination(doorX, doorY + (clickedDoor.type === 'exit' ? -16 : 16));
      }
      return;
    }

    // Check if clicked directly on or near an Inspectable Prop
    const clickedProp = this.mapEngine.getPropAt(worldX, worldY, 32);
    if (clickedProp) {
      const propCenterX = clickedProp.worldX + 16;
      const propCenterY = clickedProp.worldY + 16;
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - propCenterX,
        (this.mapEngine.player.y + 24) - propCenterY
      );

      if (dist <= 48) {
        this.openPropDialogue(clickedProp);
      } else {
        this.mapEngine.setDestination(clickedProp.worldX + 16, clickedProp.worldY + 36);
      }
      return;
    }

    // Set destination waypoint
    this.mapEngine.setDestination(worldX, worldY);
  }

  /**
   * Touchstart on canvas.
   * @private
   */
  _handleCanvasTouchStart(e) {
    if (!this._isActive || this.isDialogueOpen || this.isPropDialogueOpen || !e.touches || e.touches.length === 0) return;
    e.preventDefault();

    const touch = e.touches[0];
    const { worldX, worldY } = this._getCanvasWorldCoordinates(touch.clientX, touch.clientY);

    const clickedNpc = this._getNpcAtWorldCoordinates(worldX, worldY, 32);
    if (clickedNpc) {
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - (clickedNpc.x + 16),
        (this.mapEngine.player.y + 24) - (clickedNpc.y + 24)
      );

      if (dist <= clickedNpc.interactionRadius) {
        this.openDialogue(clickedNpc);
      } else {
        this.mapEngine.setDestination(clickedNpc.x + 16, clickedNpc.y + 36);
      }
      return;
    }

    const clickedDoor = this._getDoorAtWorldCoordinates(worldX, worldY, 32);
    if (clickedDoor) {
      const doorX = (clickedDoor.worldX ?? (clickedDoor.tileCol * 32)) + 16;
      const doorY = (clickedDoor.worldY ?? (clickedDoor.tileRow * 32)) + 16;
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - doorX,
        (this.mapEngine.player.y + 16) - doorY
      );

      if (dist <= 44 && !this.mapEngine.isTransitioning) {
        if (clickedDoor.type === 'exit') {
          this.mapEngine.exitBuilding(clickedDoor);
        } else {
          this.mapEngine.enterBuilding(clickedDoor);
        }
      } else {
        this.mapEngine.setDestination(doorX, doorY + (clickedDoor.type === 'exit' ? -16 : 16));
      }
      return;
    }

    const clickedProp = this.mapEngine.getPropAt(worldX, worldY, 32);
    if (clickedProp) {
      const propCenterX = clickedProp.worldX + 16;
      const propCenterY = clickedProp.worldY + 16;
      const dist = Math.hypot(
        (this.mapEngine.player.x + 16) - propCenterX,
        (this.mapEngine.player.y + 24) - propCenterY
      );

      if (dist <= 48) {
        this.openPropDialogue(clickedProp);
      } else {
        this.mapEngine.setDestination(clickedProp.worldX + 16, clickedProp.worldY + 36);
      }
      return;
    }

    this.mapEngine.setDestination(worldX, worldY);
  }

  /**
   * Touchmove on canvas.
   * @private
   */
  _handleCanvasTouchMove(e) {
    if (!this._isActive || this.isDialogueOpen || !e.touches || e.touches.length === 0) return;
    e.preventDefault();
    const touch = e.touches[0];
    const { worldX, worldY } = this._getCanvasWorldCoordinates(touch.clientX, touch.clientY);
    this.mapEngine.setDestination(worldX, worldY);
  }

  /**
   * Touchend on canvas.
   * @private
   */
  _handleCanvasTouchEnd(e) {
    // Keep waypoint active until arrival
  }

  /**
   * Converts client pixel coordinates into logical canvas world coordinates.
   * @private
   */
  _getCanvasWorldCoordinates(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = 640 / Math.max(1, rect.width);
    const scaleY = 480 / Math.max(1, rect.height);

    const screenX = (clientX - rect.left) * scaleX;
    const screenY = (clientY - rect.top) * scaleY;

    const worldCoord = this.mapEngine.camera.screenToWorld(screenX, screenY);
    return {
      worldX: worldCoord.wx,
      worldY: worldCoord.wy
    };
  }

  /**
   * Finds NPC or Crowd Pedestrian within a radius of world coordinates.
   * @private
   */
  _getNpcAtWorldCoordinates(worldX, worldY, radius = 28) {
    if (this.mapEngine?.npcs) {
      for (const npc of this.mapEngine.npcs) {
        const npcCenterX = npc.x + 16;
        const npcCenterY = npc.y + 16;
        const dist = Math.hypot(worldX - npcCenterX, worldY - npcCenterY);
        if (dist <= radius) {
          return npc;
        }
      }
    }

    if (this.mapEngine?.crowd) {
      for (const ped of this.mapEngine.crowd) {
        const pedCenterX = ped.x + 16;
        const pedCenterY = ped.y + 16;
        const dist = Math.hypot(worldX - pedCenterX, worldY - pedCenterY);
        if (dist <= radius) {
          return ped;
        }
      }
    }

    return null;
  }

  /**
   * Finds Door Trigger within a radius of world coordinates.
   * @private
   */
  _getDoorAtWorldCoordinates(worldX, worldY, radius = 32) {
    const doors = this.mapEngine?.mapData?.doors || [];
    for (const door of doors) {
      const doorX = (door.worldX ?? (door.tileCol * 32)) + 16;
      const doorY = (door.worldY ?? (door.tileRow * 32)) + 16;
      const dist = Math.hypot(worldX - doorX, worldY - doorY);
      if (dist <= radius) {
        return door;
      }
    }
    return null;
  }
}
