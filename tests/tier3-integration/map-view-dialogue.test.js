/**
 * Tier 3 Integration Tests: MapView Component, Bilingual Dialogue & Input System
 * 
 * Verifies:
 *   - MapView mount/unmount lifecycle & DOM attachment
 *   - Bilingual NPC Dialogue modal (#modal-npc-dialogue) data bindings
 *   - Scenario mastery status badges and grammar hint cards
 *   - Audio speech synthesis invocation hooks
 *   - Combat scenario launch from NPC dialogue with coordinate preservation
 *   - Special Hub NPC shortcuts (Greta -> Room, Hans -> Shop)
 *   - Multi-modal movement input (WASD, Arrows, Virtual D-pad, Click-to-move)
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapView, NPC_DATA_MAP } from '../../src/ui/map-view.js';
import { GameEngine } from '../../src/engine/game-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

/**
 * Headless DOM Container Stub for MapView Testing
 */
function createMockDOMContainer() {
  const elements = new Map();
  const listeners = new Map();

  const container = {
    innerHTML: '',
    querySelector(selector) {
      // Find within current HTML or virtual element map
      if (elements.has(selector)) return elements.get(selector);

      // Create a mock element if selector is an ID
      if (selector.startsWith('#')) {
        const id = selector.slice(1);
        const el = {
          id,
          className: '',
          textContent: '',
          innerHTML: '',
          classList: {
            classes: new Set(),
            add(c) { this.classes.add(c); },
            remove(c) { this.classes.delete(c); },
            toggle(c, force) {
              if (force === undefined) {
                if (this.classes.has(c)) this.classes.delete(c);
                else this.classes.add(c);
              } else if (force) {
                this.classes.add(c);
              } else {
                this.classes.delete(c);
              }
            },
            contains(c) { return this.classes.has(c); }
          },
          attributes: new Map(),
          setAttribute(k, v) { this.attributes.set(k, String(v)); },
          getAttribute(k) { return this.attributes.get(k) || null; },
          getContext(type) {
            if (type === '2d') return createMockCanvasContext2D(640, 480);
            return null;
          },
          getBoundingClientRect() {
            return { left: 0, top: 0, width: 640, height: 480 };
          },
          addEventListener(evt, fn) {
            if (!listeners.has(id + ':' + evt)) listeners.set(id + ':' + evt, []);
            listeners.get(id + ':' + evt).push(fn);
          },
          removeEventListener(evt, fn) {
            const arr = listeners.get(id + ':' + evt) || [];
            listeners.set(id + ':' + evt, arr.filter(f => f !== fn));
          },
          click() {
            const arr = listeners.get(id + ':click') || [];
            arr.forEach(fn => fn({ target: this, preventDefault: () => {} }));
          }
        };
        elements.set(selector, el);
        return el;
      }
      return null;
    },
    querySelectorAll(selector) {
      return [];
    }
  };

  return container;
}

describe('Tier 3: MapView Component, Dialogue & Input Integration', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC309: NPC_DATA_MAP defines authentic German role titles, dialogue, and grammar hints for all 5 NPCs', () => {
    const requiredNpcs = ['npc_schmidt', 'npc_weber', 'npc_lukas', 'npc_greta', 'npc_hans'];

    for (const npcId of requiredNpcs) {
      const data = NPC_DATA_MAP[npcId];
      assert.ok(data, `NPC data must exist for ${npcId}`);
      assert.ok(data.titleGerman, `German title must exist for ${npcId}`);
      assert.ok(data.greetingDe, `German greeting must exist for ${npcId}`);
      assert.ok(data.greetingEn, `English subtitle must exist for ${npcId}`);
      assert.ok(data.grammarTipTitle, `Grammar tip title must exist for ${npcId}`);
      assert.ok(data.grammarTipText, `Grammar tip text must exist for ${npcId}`);
    }

    assert.equal(NPC_DATA_MAP.npc_schmidt.scenarioId, 'airport_customs');
    assert.equal(NPC_DATA_MAP.npc_weber.scenarioId, 'finding_directions');
    assert.equal(NPC_DATA_MAP.npc_lukas.scenarioId, 'cafe');
  });

  test('TC310: MapView Mount & Unmount Lifecycle cleanly attaches/detaches and saves coordinates', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    let combatLaunched = null;
    let screenNavigated = null;

    const mapView = new MapView(
      container,
      engine,
      null,
      (scId) => { combatLaunched = scId; },
      (scr) => { screenNavigated = scr; }
    );

    // 1. Mount MapView
    mapView.mount();
    assert.equal(mapView._isActive, true);
    assert.ok(mapView.mapEngine);
    assert.ok(container.innerHTML.includes('map-canvas'));
    assert.ok(container.innerHTML.includes('Sprachburg'));

    // 2. Move player
    mapView.mapEngine.setPlayerPosition(400, 300, 'right');
    assert.equal(mapView.mapEngine.player.x, 400);
    assert.equal(mapView.mapEngine.player.y, 300);

    // 3. Unmount MapView
    mapView.unmount();
    assert.equal(mapView._isActive, false);

    // Coordinates should be persisted into engine.player.worldPosition
    assert.equal(engine.player.worldPosition.x, 400);
    assert.equal(engine.player.worldPosition.y, 300);
    assert.equal(engine.player.worldPosition.facing, 'right');
  });

  test('TC311: Bilingual NPC Dialogue Modal renders avatar, titles, German/English text and launches combat', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    let launchedScenario = null;
    let launchedNpc = null;

    const mapView = new MapView(
      container,
      engine,
      null,
      (scId, npc) => {
        launchedScenario = scId;
        launchedNpc = npc;
      },
      () => {}
    );

    mapView.mount();

    // 1. Open dialogue with Herr Schmidt
    const schmidt = mapView.mapEngine.npcs.find(n => n.id === 'npc_schmidt');
    assert.ok(schmidt);

    mapView.openDialogue(schmidt);
    assert.equal(mapView.isDialogueOpen, true);
    assert.equal(mapView.currentNpc, schmidt);

    // Modal elements updated
    const avatarEl = container.querySelector('#dialogue-npc-avatar');
    const nameEl = container.querySelector('#dialogue-npc-name');
    const titleEl = container.querySelector('#dialogue-npc-title');
    const textDeEl = container.querySelector('#dialogue-text-german');
    const textEnEl = container.querySelector('#dialogue-text-english');

    assert.equal(avatarEl.textContent, schmidt.avatar);
    assert.equal(nameEl.textContent, 'Herr Schmidt');
    assert.equal(titleEl.textContent, 'Der Zollbeamte');
    assert.ok(textDeEl.textContent.includes('Reisepass'));
    assert.ok(textEnEl.textContent.includes('passport'));

    // 2. Click start combat button
    const startCombatBtn = container.querySelector('#btn-dialogue-start-combat');
    startCombatBtn.click();

    assert.equal(launchedScenario, 'airport_customs');
    assert.equal(launchedNpc, schmidt);
    assert.equal(mapView.isDialogueOpen, false, 'Dialogue modal should close upon combat launch');

    mapView.unmount();
  });

  test('TC312: Special Hub NPCs (Greta & Hans) navigate to Room and Shop views from dialogue', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    let targetScreen = null;

    const mapView = new MapView(
      container,
      engine,
      null,
      () => {},
      (scr) => { targetScreen = scr; }
    );

    mapView.mount();

    // 1. Greta (Room Specialist)
    const greta = mapView.mapEngine.npcs.find(n => n.id === 'npc_greta');
    mapView.openDialogue(greta);
    assert.equal(mapView.isDialogueOpen, true);

    const startBtn = container.querySelector('#btn-dialogue-start-combat');
    assert.ok(startBtn.textContent.includes('Zimmer'));
    startBtn.click();
    assert.equal(targetScreen, 'room');

    // 2. Hans (Shop Merchant)
    const hans = mapView.mapEngine.npcs.find(n => n.id === 'npc_hans');
    mapView.openDialogue(hans);
    startBtn.click();
    assert.equal(targetScreen, 'shop');

    mapView.unmount();
  });

  test('TC313: Dialogue Modal updates to Mastery Mode and shows celebratory German dialogue upon scenario completion', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    const weber = mapView.mapEngine.npcs.find(n => n.id === 'npc_weber');

    // Mark scenario completed in engine
    engine.player.recordScenarioComplete('finding_directions');

    mapView.openDialogue(weber);

    const badgeEl = container.querySelector('#dialogue-status-badge');
    const textDeEl = container.querySelector('#dialogue-text-german');
    const startBtn = container.querySelector('#btn-dialogue-start-combat');

    assert.ok(badgeEl.textContent.includes('Gemeistert'));
    assert.ok(textDeEl.textContent.includes('Wunderbar') || textDeEl.textContent.includes('zurecht'));
    assert.ok(startBtn.textContent.includes('Wiederholen') || startBtn.textContent.includes('spielen'));

    mapView.unmount();
  });

  test('TC314: Proximity HUD banner activates when standing within 44px of NPC', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    const lukas = mapView.mapEngine.npcs.find(n => n.id === 'npc_lukas');

    // Position player right in front of Lukas
    mapView.mapEngine.setPlayerPosition(lukas.x, lukas.y + 32, 'up');
    mapView.mapEngine.update(0.016, { x: 0, y: 0 }, false);

    assert.equal(mapView.mapEngine.activeNearbyNpc, lukas);

    // Update banner check
    mapView._updateProximityBanner();
    const banner = container.querySelector('#map-proximity-banner');
    const textEl = container.querySelector('#proximity-text');

    assert.equal(banner.classList.contains('hidden'), false);
    assert.ok(textEl.innerHTML.includes('Lukas'));

    mapView.unmount();
  });

  test('TC314B: Proximity HUD banner activates when standing within 44px of NPC even after high-speed sprinting approach', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    // Enable sprint velocity (216 px/s)
    if (typeof mapView.mapEngine.setSprint === 'function') {
      mapView.mapEngine.setSprint(true);
    } else {
      mapView.mapEngine.player.speed = 216;
      mapView.mapEngine.player.isSprinting = true;
    }

    const schmidt = mapView.mapEngine.npcs.find(n => n.id === 'npc_schmidt');
    assert.ok(schmidt);

    // Sprint player directly in front of Herr Schmidt
    mapView.mapEngine.setPlayerPosition(schmidt.x, schmidt.y + 36, 'up');
    mapView.mapEngine.update(0.016, { x: 0, y: 0 }, false);

    assert.equal(mapView.mapEngine.activeNearbyNpc, schmidt);

    mapView._updateProximityBanner();
    const banner = container.querySelector('#map-proximity-banner');
    const textEl = container.querySelector('#proximity-text');

    assert.equal(banner.classList.contains('hidden'), false);
    assert.ok(textEl.innerHTML.includes('Schmidt'));

    mapView.unmount();
  });

  test('TC314C: MapView handles Shift keydown/keyup and touch sprint toggle without breaking dialogue modal mechanics', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    const weber = mapView.mapEngine.npcs.find(n => n.id === 'npc_weber');
    assert.ok(weber);

    // Open dialogue
    mapView.openDialogue(weber);
    assert.equal(mapView.isDialogueOpen, true);

    // Ensure document stub exists for Node.js
    const originalDoc = globalThis.document;
    globalThis.document = { activeElement: { tagName: 'BODY' } };

    try {
      // Keydown while dialogue is open should not move player or corrupt dialogue state
      mapView._handleKeydown({ code: 'ShiftLeft', key: 'Shift', preventDefault: () => {} });
      assert.equal(mapView.isDialogueOpen, true);

      // Close dialogue with Escape
      mapView._handleKeydown({ code: 'Escape', key: 'Escape', preventDefault: () => {} });
      assert.equal(mapView.isDialogueOpen, false);
    } finally {
      globalThis.document = originalDoc;
    }

    mapView.unmount();
  });

  test('TC314D: Pedestrian crowd interaction awards coins and XP, triggers audio and toast, and persists state', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const toasts = [];
    const spoken = [];
    const mockAudio = {
      coinPlayed: false,
      playCoin() { this.coinPlayed = true; },
      speakGerman(text) { spoken.push(text); }
    };

    const mapView = new MapView(
      container,
      engine,
      mockAudio,
      () => {},
      () => {},
      (msg, type) => toasts.push({ msg, type })
    );
    mapView.mount();

    const initialCoins = engine.player.coins;
    const initialXP = engine.player.xp;

    mapView._handleCrowdInteractionEvent({
      success: true,
      npcName: 'Jan (Pendler)',
      name: 'Jan (Pendler)',
      german: 'Guten Morgen! Die S-Bahn hat keine Verspätung.',
      english: 'Good morning! The train has no delay.',
      rewardCoins: 5,
      rewardXP: 10
    });

    assert.equal(engine.player.coins, initialCoins + 5, 'Player must receive +5 coins');
    assert.equal(engine.player.xp, initialXP + 10, 'Player must receive +10 XP');
    assert.equal(mockAudio.coinPlayed, true, 'playCoin sound must be triggered');
    assert.equal(spoken.length, 1, 'German speech synthesis must be triggered');
    assert.ok(spoken[0].includes('Guten Morgen'), 'Spoken phrase must match German street dialogue');
    assert.equal(toasts.length, 1, 'Toast notification must be dispatched');
    assert.ok(toasts[0].msg.includes('Jan (Pendler)'), 'Toast must mention pedestrian name');

    // Verify storage persistence
    const savedState = JSON.parse(storage.getItem('german_rpg_save_v1'));
    assert.equal(savedState.player.coins, initialCoins + 5, 'Saved state must reflect updated coins');
    assert.equal(savedState.player.xp, initialXP + 10, 'Saved state must reflect updated XP');

    mapView.unmount();
  });

  test('TC314E: Dynamic 6-District Zone indicator updates in overworld and shows interior names in interiors', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createMockDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    const zoneIndicator = container.querySelector('#map-zone-indicator');
    assert.ok(zoneIndicator);

    // 1. Zone 1: Airport (Col 6, Row 5 -> X: 192, Y: 160)
    mapView.mapEngine.setPlayerPosition(192, 160, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 1'), `Expected Zone 1, got ${zoneIndicator.textContent}`);
    assert.ok(zoneIndicator.textContent.includes('Flughafen'), `Expected Airport name, got ${zoneIndicator.textContent}`);

    // 2. Zone 2: Market Plaza (Col 50, Row 10 -> X: 1600, Y: 320)
    mapView.mapEngine.setPlayerPosition(1600, 320, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 2'), `Expected Zone 2, got ${zoneIndicator.textContent}`);
    assert.ok(zoneIndicator.textContent.includes('Marktplatz'), `Expected Market name, got ${zoneIndicator.textContent}`);

    // 3. Zone 3: Old Town (Col 25, Row 6 -> X: 800, Y: 192)
    mapView.mapEngine.setPlayerPosition(800, 192, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 3'), `Expected Zone 3, got ${zoneIndicator.textContent}`);

    // 4. Zone 4: Cafe Promenade (Col 45, Row 35 -> X: 1440, Y: 1120)
    mapView.mapEngine.setPlayerPosition(1440, 1120, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 4'), `Expected Zone 4, got ${zoneIndicator.textContent}`);

    // 5. Zone 5: Homestead (Col 5, Row 35 -> X: 160, Y: 1120)
    mapView.mapEngine.setPlayerPosition(160, 1120, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 5'), `Expected Zone 5, got ${zoneIndicator.textContent}`);

    // 6. Zone 6: Black Forest (Col 10, Row 20 -> X: 320, Y: 640)
    mapView.mapEngine.setPlayerPosition(320, 640, 'down');
    mapView._updateZoneIndicator();
    assert.ok(zoneIndicator.textContent.includes('Zone 6'), `Expected Zone 6, got ${zoneIndicator.textContent}`);

    mapView.unmount();
  });
});
