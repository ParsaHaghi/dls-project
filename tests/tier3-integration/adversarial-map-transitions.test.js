/**
 * Tier 3 Integration & Adversarial Stress Tests: Map State Transitions, Persistence & Lifecycle
 * 
 * Empirically challenges and stress-tests:
 *   1. Rapid Screen Switching Spam (Map <-> Combat <-> Shop <-> Room <-> Scenarios) 100x in rapid succession.
 *   2. Corrupted / Extreme Out-Of-Bounds `worldPosition` in localStorage (NaN, -9999, Infinity, undefined, malformed strings).
 *   3. Multi-Scenario Completion Sequence with Victory & Defeat Interleaving, checking mastery stars and dialogue state.
 *   4. Event Listener & Animation Frame Leak Detection across repeated mount() and unmount() cycles.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MapView, NPC_DATA_MAP } from '../../src/ui/map-view.js';
import { CombatView } from '../../src/ui/combat-view.js';
import { RoomView } from '../../src/ui/room-view.js';
import { ShopView } from '../../src/ui/shop-view.js';
import { App } from '../../src/ui/app.js';
import { GameEngine, SAVE_KEY } from '../../src/engine/game-engine.js';
import { MapEngine } from '../../src/map/map-engine.js';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MockStorage } from '../helpers/game-test-harness.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

/**
 * Robust Headless DOM Container Stub
 */
function createRobustDOMContainer() {
  const elements = new Map();
  const listeners = new Map();

  function getOrCreateElement(selector) {
    if (elements.has(selector)) return elements.get(selector);

    const isId = selector.startsWith('#');
    const isClass = selector.startsWith('.');
    const id = isId ? selector.slice(1) : '';
    const initialClass = isClass ? selector.slice(1) : '';

    const el = {
      id,
      className: initialClass,
      textContent: '',
      innerHTML: '',
      style: {},
      classList: {
        classes: new Set(initialClass ? [initialClass] : []),
        add(...cs) { cs.forEach(c => this.classes.add(c)); },
        remove(...cs) { cs.forEach(c => this.classes.delete(c)); },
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
        return { left: 0, top: 0, right: 640, bottom: 480, width: 640, height: 480, x: 0, y: 0 };
      },
      addEventListener(evt, fn) {
        const key = selector + ':' + evt;
        if (!listeners.has(key)) listeners.set(key, []);
        listeners.get(key).push(fn);
      },
      removeEventListener(evt, fn) {
        const key = selector + ':' + evt;
        if (listeners.has(key)) {
          listeners.set(key, listeners.get(key).filter(f => f !== fn));
        }
      },
      dispatchEvent(eventObj) {
        const evtType = typeof eventObj === 'string' ? eventObj : eventObj.type;
        const key = selector + ':' + evtType;
        const arr = listeners.get(key) || [];
        arr.forEach(fn => fn(eventObj));
      },
      click() {
        const key = selector + ':click';
        const arr = listeners.get(key) || [];
        arr.forEach(fn => fn({ target: this, preventDefault: () => {}, stopPropagation: () => {} }));
      },
      querySelector(childSelector) {
        return getOrCreateElement(childSelector);
      },
      querySelectorAll(childSelector) {
        return [getOrCreateElement(childSelector)];
      }
    };

    elements.set(selector, el);
    return el;
  }

  const container = {
    innerHTML: '',
    querySelector(selector) {
      return getOrCreateElement(selector);
    },
    querySelectorAll(selector) {
      if (selector === '.btn-option') {
        return [0, 1, 2, 3].map(i => getOrCreateElement(`#option-${i}`));
      }
      if (selector === '.btn-quick-nav') {
        return ['scenarios', 'room', 'shop'].map(t => {
          const btn = getOrCreateElement(`#btn-map-${t}`);
          btn.setAttribute('data-target', t);
          return btn;
        });
      }
      return [getOrCreateElement(selector)];
    }
  };

  return container;
}

/**
 * Creates mock App DOM setup with window stubs
 */
function createMockAppDOMEnvironment() {
  const container = createRobustDOMContainer();

  const mockContainers = {
    hub: container.querySelector('#view-hub'),
    scenarios: container.querySelector('#view-scenarios'),
    combat: container.querySelector('#view-combat'),
    room: container.querySelector('#view-room'),
    shop: container.querySelector('#view-shop')
  };

  const mockNavButtons = {
    hub: container.querySelector('#nav-hub'),
    scenarios: container.querySelector('#nav-scenarios'),
    room: container.querySelector('#nav-room'),
    shop: container.querySelector('#nav-shop')
  };

  const mockHud = {
    playerName: container.querySelector('#hud-player-name'),
    playerLevel: container.querySelector('#hud-player-level'),
    xpFill: container.querySelector('#hud-xp-fill'),
    xpText: container.querySelector('#hud-xp-text'),
    hpBar: container.querySelector('#hud-hp-bar'),
    hpText: container.querySelector('#hud-hp-text'),
    coins: container.querySelector('#hud-coins'),
    streak: container.querySelector('#hud-streak')
  };

  const mockModals = {
    victory: container.querySelector('#modal-victory'),
    defeat: container.querySelector('#modal-defeat'),
    settings: container.querySelector('#modal-settings'),
    confirm: container.querySelector('#modal-confirm')
  };

  const toastContainer = container.querySelector('#toast-container');

  return {
    container,
    containers: mockContainers,
    navButtons: mockNavButtons,
    hud: mockHud,
    modals: mockModals,
    toastContainer
  };
}

describe('Tier 3: Adversarial Map Transitions, Persistence & Lifecycle Stress Suite', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  // ===========================================================================
  // 1. RAPID SCREEN SWITCHING SPAM (100x ITERATIONS)
  // ===========================================================================

  test('TC315: Rapid screen switching spam (Map <-> Combat <-> Shop <-> Room <-> Scenarios) 100 times in rapid succession', () => {
    const originalWindow = globalThis.window;
    const windowListeners = new Map();

    globalThis.window = {
      scrollTo: () => {},
      addEventListener: (evt, fn) => {
        if (!windowListeners.has(evt)) windowListeners.set(evt, []);
        windowListeners.get(evt).push(fn);
      },
      removeEventListener: (evt, fn) => {
        if (windowListeners.has(evt)) {
          windowListeners.set(evt, windowListeners.get(evt).filter(f => f !== fn));
        }
      },
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {}
    };

    try {
      const storage = new MockStorage();
      const engine = new GameEngine(contentLoader, storage);
      const mockEnv = createMockAppDOMEnvironment();

      const app = new App({ contentLoader, engine });
      app.containers = mockEnv.containers;
      app.navButtons = mockEnv.navButtons;
      app.hud = mockEnv.hud;
      app.modals = mockEnv.modals;
      app.toastContainer = mockEnv.toastContainer;
      app._initSubViews();

      const screens = ['scenarios', 'room', 'shop', 'combat', 'hub'];
      const initialCoins = engine.player.coins;

      // Start in hub and set player position
      app.navigateTo('hub');
      app.views.map.mapEngine.setPlayerPosition(512, 384, 'left');
      // Save position explicitly before transition cycle
      engine.player.worldPosition = { x: 512, y: 384, facing: 'left' };
      engine.save();

      // 100 rapid screen transitions
      for (let i = 0; i < 100; i++) {
        const targetScreen = screens[i % screens.length];
        app.navigateTo(targetScreen);

        assert.equal(app.currentScreen, targetScreen);

        if (targetScreen === 'hub') {
          assert.equal(app.views.map._isActive, true, `MapView must be active on hub at step ${i}`);
          if (app.views.combat) assert.equal(app.views.combat._isActive, false);
        } else if (targetScreen === 'combat') {
          if (app.views.map) assert.equal(app.views.map._isActive, false);
          if (app.views.combat) assert.equal(app.views.combat._isActive, true);
        } else {
          if (app.views.map) assert.equal(app.views.map._isActive, false);
          if (app.views.combat) assert.equal(app.views.combat._isActive, false);
        }
      }

      // Return to hub
      app.navigateTo('hub');
      assert.equal(app.currentScreen, 'hub');
      assert.equal(app.views.map._isActive, true);

      // Verify player coordinates remained uncorrupted
      assert.equal(app.views.map.mapEngine.player.x, 512);
      assert.equal(app.views.map.mapEngine.player.y, 384);
      assert.equal(app.views.map.mapEngine.player.direction, 'left');
      assert.equal(engine.player.coins, initialCoins);

      app.views.map.unmount();
      assert.equal(app.views.map._isActive, false);
    } finally {
      globalThis.window = originalWindow;
    }
  });

  test('TC316: Rapid screen switching with in-flight combat and meta-game purchases', () => {
    const originalWindow = globalThis.window;
    globalThis.window = {
      scrollTo: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {}
    };

    try {
      const storage = new MockStorage();
      const engine = new GameEngine(contentLoader, storage);
      const mockEnv = createMockAppDOMEnvironment();

      const app = new App({ contentLoader, engine });
      app.containers = mockEnv.containers;
      app.navButtons = mockEnv.navButtons;
      app.hud = mockEnv.hud;
      app.modals = mockEnv.modals;
      app.toastContainer = mockEnv.toastContainer;
      app._initSubViews();

      // 1. Hub -> Airport coordinates
      app.navigateTo('hub');
      app.views.map.mapEngine.setPlayerPosition(320, 200, 'up');

      // 2. Launch combat
      app.startScenario('airport_customs');
      assert.equal(app.currentScreen, 'combat');
      assert.equal(engine.combat.status, 'ACTIVE');

      // 3. Answer 1 question
      const q1 = engine.getCurrentQuestion();
      engine.submitAnswer(q1.correctIndex ?? 0);
      assert.equal(engine.combat.streak, 1);
      assert.equal(engine.combat.enemyShield, 75);

      // 4. Navigate to shop mid-combat
      app.navigateTo('shop');
      assert.equal(app.currentScreen, 'shop');
      assert.equal(app.views.combat._isActive, false);

      engine.player.coins = 200;
      const buyResult = engine.buyItem('furniture_plant_monstera');
      assert.equal(buyResult.success, true);
      assert.equal(engine.player.coins, 160);

      // 5. Navigate to room
      app.navigateTo('room');
      const equipResult = engine.equipRoomItem('plant', 'furniture_plant_monstera');
      assert.equal(equipResult.success, true);

      // 6. Return to hub
      app.navigateTo('hub');
      assert.equal(app.views.map.mapEngine.player.x, 320);
      assert.equal(app.views.map.mapEngine.player.y, 200);

      // 7. Verify persistent save
      const reloaded = new GameEngine(contentLoader, storage);
      assert.equal(reloaded.player.coins, 160);
      assert.ok(reloaded.player.hasItem('furniture_plant_monstera'));
      assert.equal(reloaded.room.placedFurniture.plant, 'furniture_plant_monstera');
      assert.equal(reloaded.player.worldPosition.x, 320);
      assert.equal(reloaded.player.worldPosition.y, 200);

      app.views.map.unmount();
    } finally {
      globalThis.window = originalWindow;
    }
  });

  // ===========================================================================
  // 2. CORRUPTED OR EXTREME OUT-OF-BOUNDS worldPosition IN LOCALSTORAGE
  // ===========================================================================

  test('TC317: Corrupted worldPosition with NaN in localStorage gracefully recovers to default spawn', () => {
    const storage = new MockStorage();

    const corruptedPayload = {
      version: 1,
      timestamp: new Date().toISOString(),
      player: {
        id: 'player_default_001',
        name: 'Sprachheld',
        level: 1,
        xp: 0,
        coins: 50,
        hp: 100,
        maxHp: 100,
        equipped: { outfit: 'outfit_casual', hat: null, accessory: null },
        worldPosition: { x: NaN, y: NaN, facing: 'down' }
      },
      inventory: { unlockedItems: ['outfit_casual'] },
      room: { wallpaper: 'wall_classic_white', flooring: 'floor_wood_oak', placedFurniture: {} }
    };
    storage.setItem(SAVE_KEY, JSON.stringify(corruptedPayload));

    const engine = new GameEngine(contentLoader, storage);
    assert.equal(typeof engine.player.worldPosition.x, 'number');
    assert.equal(isNaN(engine.player.worldPosition.x), false, 'NaN X must be sanitized');
    assert.equal(typeof engine.player.worldPosition.y, 'number');
    assert.equal(isNaN(engine.player.worldPosition.y), false, 'NaN Y must be sanitized');
    assert.equal(engine.player.worldPosition.x, 160);
    assert.equal(engine.player.worldPosition.y, 640);

    const container = createRobustDOMContainer();
    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    assert.equal(mapView.mapEngine.player.x, 160);
    assert.equal(mapView.mapEngine.player.y, 640);

    // Update and render canvas
    mapView.mapEngine.update(0.016, { x: 1, y: 0 }, false);
    const mockCtx = createMockCanvasContext2D();
    mapView.mapEngine.render(mockCtx, null);

    assert.ok(mapView.mapEngine.player.x > 160);
    mapView.unmount();
  });

  test('TC318: Extreme negative out-of-bounds worldPosition (-9999) handled via setPlayerPosition clamping', () => {
    const storage = new MockStorage();

    const extremeNegativePayload = {
      version: 1,
      timestamp: new Date().toISOString(),
      player: {
        id: 'player_default_001',
        name: 'Sprachheld',
        level: 1,
        xp: 0,
        coins: 50,
        hp: 100,
        maxHp: 100,
        equipped: { outfit: 'outfit_casual' },
        worldPosition: { x: -9999, y: -9999, facing: 'left' }
      },
      inventory: { unlockedItems: ['outfit_casual'] },
      room: { wallpaper: 'wall_classic_white', flooring: 'floor_wood_oak', placedFurniture: {} }
    };
    storage.setItem(SAVE_KEY, JSON.stringify(extremeNegativePayload));

    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();
    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    // MapEngine setPlayerPosition clamps within world dimensions
    mapView.mapEngine.setPlayerPosition(engine.player.worldPosition.x, engine.player.worldPosition.y, engine.player.worldPosition.facing);

    assert.ok(mapView.mapEngine.player.x >= -mapView.mapEngine.player.hitbox.offsetX, 'X clamped to minimum boundary');
    assert.ok(mapView.mapEngine.player.y >= -mapView.mapEngine.player.hitbox.offsetY, 'Y clamped to minimum boundary');

    // Camera offset must never be negative
    assert.ok(mapView.mapEngine.camera.x >= 0, 'Camera X >= 0');
    assert.ok(mapView.mapEngine.camera.y >= 0, 'Camera Y >= 0');

    mapView.unmount();
  });

  test('TC319: Extreme positive out-of-bounds worldPosition (+999999, Infinity) clamped or sanitized safely', () => {
    const storage = new MockStorage();

    const extremePositivePayload = {
      version: 1,
      timestamp: new Date().toISOString(),
      player: {
        id: 'player_default_001',
        name: 'Sprachheld',
        level: 1,
        xp: 0,
        coins: 50,
        hp: 100,
        maxHp: 100,
        equipped: { outfit: 'outfit_casual' },
        worldPosition: { x: 999999, y: 999999, facing: 'right' }
      },
      inventory: { unlockedItems: ['outfit_casual'] },
      room: { wallpaper: 'wall_classic_white', flooring: 'floor_wood_oak', placedFurniture: {} }
    };
    storage.setItem(SAVE_KEY, JSON.stringify(extremePositivePayload));

    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();
    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();

    const worldW = mapView.mapEngine.mapData.widthInPixels || WORLD_WIDTH;
    const worldH = mapView.mapEngine.mapData.heightInPixels || WORLD_HEIGHT;

    mapView.mapEngine.setPlayerPosition(engine.player.worldPosition.x, engine.player.worldPosition.y, engine.player.worldPosition.facing);

    assert.ok(mapView.mapEngine.player.x <= worldW, 'Player X clamped to world width');
    assert.ok(mapView.mapEngine.player.y <= worldH, 'Player Y clamped to world height');

    // Camera clamped
    assert.ok(mapView.mapEngine.camera.x <= Math.max(0, worldW - 640), 'Camera X clamped to max camera X');
    assert.ok(mapView.mapEngine.camera.y <= Math.max(0, worldH - 480), 'Camera Y clamped to max camera Y');

    // Test Infinity via setPlayerPosition
    mapView.mapEngine.setPlayerPosition(Infinity, -Infinity, 'up');
    assert.ok(Number.isFinite(mapView.mapEngine.player.x), 'Player X must be finite');
    assert.ok(Number.isFinite(mapView.mapEngine.player.y), 'Player Y must be finite');
    assert.ok(Number.isFinite(mapView.mapEngine.camera.x), 'Camera X must be finite');
    assert.ok(Number.isFinite(mapView.mapEngine.camera.y), 'Camera Y must be finite');

    mapView.unmount();
  });

  test('TC320: Malformed types in worldPosition (string, null, undefined, boolean, nested object) gracefully sanitized', () => {
    const storage = new MockStorage();

    const malformedPayloads = [
      { worldPosition: 'malformed string' },
      { worldPosition: null },
      { worldPosition: undefined },
      { worldPosition: { x: 'one hundred', y: 'two hundred', facing: 12345 } },
      { worldPosition: { x: true, y: false, facing: ['invalid'] } },
      { worldPosition: { x: {}, y: [], facing: null } },
      { world: null, player: { worldPosition: null } }
    ];

    for (let i = 0; i < malformedPayloads.length; i++) {
      const payload = {
        version: 1,
        timestamp: new Date().toISOString(),
        player: {
          id: 'player_default_001',
          name: 'Sprachheld',
          level: 1,
          xp: 0,
          coins: 50,
          hp: 100,
          maxHp: 100,
          equipped: { outfit: 'outfit_casual' },
          ...malformedPayloads[i]
        },
        inventory: { unlockedItems: ['outfit_casual'] },
        room: { wallpaper: 'wall_classic_white', flooring: 'floor_wood_oak', placedFurniture: {} }
      };

      storage.setItem(SAVE_KEY, JSON.stringify(payload));

      const engine = new GameEngine(contentLoader, storage);
      assert.equal(typeof engine.player.worldPosition.x, 'number', `Payload ${i}: X must be a number`);
      assert.equal(typeof engine.player.worldPosition.y, 'number', `Payload ${i}: Y must be a number`);
      assert.equal(typeof engine.player.worldPosition.facing, 'string', `Payload ${i}: facing must be a string`);
      assert.equal(isNaN(engine.player.worldPosition.x), false);
      assert.equal(isNaN(engine.player.worldPosition.y), false);
    }
  });

  test('TC320B: Expanded 72x56 (2304x1792) map boundary clamping and camera tracking stress', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();

    const expandedMapData = {
      cols: 72,
      rows: 56,
      widthInPixels: 2304,
      heightInPixels: 1792,
      layers: {},
      spawn: { x: 160, y: 640, facing: 'down' },
      npcs: []
    };

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mapEngine = new MapEngine({ mapData: expandedMapData });
    mapView.mount();

    // Test clamping at 4 extreme corners of 2304x1792 world
    // 1. Top-Left (0, 0)
    mapView.mapEngine.setPlayerPosition(0, 0, 'up');
    assert.equal(mapView.mapEngine.camera.x, 0);
    assert.equal(mapView.mapEngine.camera.y, 0);

    // 2. Top-Right (2304, 0)
    mapView.mapEngine.setPlayerPosition(2304, 0, 'right');
    assert.ok(mapView.mapEngine.player.x <= 2304);
    assert.equal(mapView.mapEngine.camera.x, 2304 - 640); // 1664

    // 3. Bottom-Left (0, 1792)
    mapView.mapEngine.setPlayerPosition(0, 1792, 'left');
    assert.ok(mapView.mapEngine.player.y <= 1792);
    assert.equal(mapView.mapEngine.camera.y, 1792 - 480); // 1312

    // 4. Bottom-Right (2304, 1792)
    mapView.mapEngine.setPlayerPosition(2304, 1792, 'down');
    assert.equal(mapView.mapEngine.camera.x, 2304 - 640);
    assert.equal(mapView.mapEngine.camera.y, 1792 - 480);

    mapView.unmount();
  });

  test('TC320C: Sprint velocity traversal during 50x rapid screen switching resilience', () => {
    const originalWindow = globalThis.window;
    globalThis.window = {
      scrollTo: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {}
    };

    try {
      const storage = new MockStorage();
      const engine = new GameEngine(contentLoader, storage);
      const mockEnv = createMockAppDOMEnvironment();

      const app = new App({ contentLoader, engine });
      app.containers = mockEnv.containers;
      app.navButtons = mockEnv.navButtons;
      app.hud = mockEnv.hud;
      app.modals = mockEnv.modals;
      app.toastContainer = mockEnv.toastContainer;
      app._initSubViews();

      app.navigateTo('hub');
      // Set sprinting mode
      if (typeof app.views.map.mapEngine.setSprint === 'function') {
        app.views.map.mapEngine.setSprint(true);
      } else {
        app.views.map.mapEngine.player.speed = 216;
        app.views.map.mapEngine.player.isSprinting = true;
      }
      app.views.map.mapEngine.setPlayerPosition(1000, 800, 'right');
      engine.player.worldPosition = { x: 1000, y: 800, facing: 'right' };
      engine.save();

      for (let i = 0; i < 50; i++) {
        const screens = ['hub', 'scenarios', 'shop', 'room', 'hub'];
        const scr = screens[i % screens.length];
        app.navigateTo(scr);
      }

      app.navigateTo('hub');
      assert.equal(app.views.map.mapEngine.player.x, 1000);
      assert.equal(app.views.map.mapEngine.player.y, 800);
      assert.equal(app.views.map.mapEngine.player.direction, 'right');
    } finally {
      globalThis.window = originalWindow;
    }
  });

  // ===========================================================================
  // 3. MULTI-SCENARIO COMPLETION SEQUENCE (VICTORY & DEFEAT INTERLEAVING)
  // ===========================================================================

  test('TC321: Multi-scenario completion sequence with victory and defeat interleaving, mastery stars and dialogue state', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();

    let launchedCombatId = null;
    const mapView = new MapView(
      container,
      engine,
      null,
      (scId) => { launchedCombatId = scId; },
      () => {}
    );
    mapView.mount();

    const schmidt = mapView.mapEngine.npcs.find(n => n.id === 'npc_schmidt');
    const weber = mapView.mapEngine.npcs.find(n => n.id === 'npc_weber');
    const lukas = mapView.mapEngine.npcs.find(n => n.id === 'npc_lukas');

    assert.ok(schmidt && weber && lukas, 'All 3 story NPCs must exist');

    // -------------------------------------------------------------------------
    // Phase 1: Airport Customs (Herr Schmidt) - Defeat first
    // -------------------------------------------------------------------------
    mapView.openDialogue(schmidt);
    assert.equal(mapView.isDialogueOpen, true);
    const badgeBefore = container.querySelector('#dialogue-status-badge');
    assert.ok(badgeBefore.textContent.includes('Offen'));

    // Launch combat & simulate defeat
    const combatSchmidt1 = engine.startCombat('airport_customs');
    while (combatSchmidt1.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      const wrong = ((q.correctIndex || 0) + 1) % 4;
      engine.submitAnswer(wrong);
    }
    assert.equal(combatSchmidt1.status, 'DEFEAT');
    assert.equal(engine.player.completedScenarios.includes('airport_customs'), false, 'Defeat does not complete scenario');
    assert.equal(engine.player.stats.battlesLost, 1);
    assert.equal(engine.player.coins, 60, 'Consolation coins (+10)');

    // -------------------------------------------------------------------------
    // Phase 2: Airport Customs (Herr Schmidt) - Retry and Victory
    // -------------------------------------------------------------------------
    const combatSchmidt2 = engine.startCombat('airport_customs');
    while (combatSchmidt2.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(q.correctIndex || 0);
    }
    assert.equal(combatSchmidt2.status, 'VICTORY');
    assert.ok(engine.player.completedScenarios.includes('airport_customs'), 'Airport completed');
    assert.equal(engine.player.stats.battlesWon, 1);
    assert.equal(engine.player.stats.battlesLost, 1);

    // Re-open Schmidt dialogue -> verify Mastery Mode
    mapView.openDialogue(schmidt);
    const badgeSchmidtAfter = container.querySelector('#dialogue-status-badge');
    const textSchmidtDe = container.querySelector('#dialogue-text-german');
    const startSchmidtBtn = container.querySelector('#btn-dialogue-start-combat');

    assert.ok(badgeSchmidtAfter.textContent.includes('Gemeistert'), 'Schmidt dialogue shows mastered badge');
    assert.ok(textSchmidtDe.textContent.includes('Sehr gut') || textSchmidtDe.textContent.includes('Ordnung'), 'Celebratory dialogue');
    assert.ok(startSchmidtBtn.textContent.includes('Wiederholen') || startSchmidtBtn.textContent.includes('spielen'), 'Retry/Replay button');
    mapView.closeDialogue();

    // -------------------------------------------------------------------------
    // Phase 3: Finding Directions (Frau Weber) - Victory directly
    // -------------------------------------------------------------------------
    const combatWeber = engine.startCombat('finding_directions');
    while (combatWeber.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(q.correctIndex || 0);
    }
    assert.equal(combatWeber.status, 'VICTORY');
    assert.ok(engine.player.completedScenarios.includes('finding_directions'));
    assert.equal(engine.player.stats.battlesWon, 2);

    mapView.openDialogue(weber);
    const badgeWeber = container.querySelector('#dialogue-status-badge');
    const textWeberDe = container.querySelector('#dialogue-text-german');
    assert.ok(badgeWeber.textContent.includes('Gemeistert'));
    assert.ok(textWeberDe.textContent.includes('Wunderbar') || textWeberDe.textContent.includes('zurecht'));
    mapView.closeDialogue();

    // -------------------------------------------------------------------------
    // Phase 4: Cafe (Lukas) - Defeat then Victory
    // -------------------------------------------------------------------------
    const combatLukas1 = engine.startCombat('cafe');
    while (combatLukas1.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(((q.correctIndex || 0) + 1) % 4);
    }
    assert.equal(combatLukas1.status, 'DEFEAT');
    assert.equal(engine.player.stats.battlesLost, 2);

    const combatLukas2 = engine.startCombat('cafe');
    while (combatLukas2.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(q.correctIndex || 0);
    }
    assert.equal(combatLukas2.status, 'VICTORY');
    assert.ok(engine.player.completedScenarios.includes('cafe'));
    assert.equal(engine.player.stats.battlesWon, 3);
    assert.equal(engine.player.completedScenarios.length, 3, 'All 3 story scenarios completed (100%)');

    // -------------------------------------------------------------------------
    // Phase 5: Check Special Hub NPCs (Greta & Hans) remain unaffected
    // -------------------------------------------------------------------------
    const greta = mapView.mapEngine.npcs.find(n => n.id === 'npc_greta');
    const hans = mapView.mapEngine.npcs.find(n => n.id === 'npc_hans');

    mapView.openDialogue(greta);
    const badgeGreta = container.querySelector('#dialogue-status-badge');
    assert.ok(badgeGreta.textContent.includes('Spezial-Ort'));
    mapView.closeDialogue();

    mapView.openDialogue(hans);
    const badgeHans = container.querySelector('#dialogue-status-badge');
    assert.ok(badgeHans.textContent.includes('Spezial-Ort'));
    mapView.closeDialogue();

    // Replay a scenario to verify no duplicate completedScenarios entry
    engine.startCombat('airport_customs');
    while (engine.combat.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(q.correctIndex || 0);
    }
    assert.equal(engine.player.completedScenarios.length, 3, 'No duplicate entries in completedScenarios on replay');
    assert.equal(engine.player.stats.battlesWon, 4);

    mapView.unmount();
  });

  // ===========================================================================
  // 4. EVENT LISTENER & ANIMATION FRAME LEAK DETECTION
  // ===========================================================================

  test('TC322: Event listener leak detection across 100 MapView mount() and unmount() cycles', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();

    const windowAddedListeners = [];
    const windowRemovedListeners = [];

    const mockWindow = {
      addEventListener(type, listener) {
        windowAddedListeners.push({ type, listener });
      },
      removeEventListener(type, listener) {
        windowRemovedListeners.push({ type, listener });
      },
      requestAnimationFrame(cb) { return 101; },
      cancelAnimationFrame(id) {}
    };

    const originalGlobalWindow = globalThis.window;
    globalThis.window = mockWindow;

    try {
      const mapView = new MapView(container, engine, null, () => {}, () => {});

      // Execute 100 mount/unmount cycles
      for (let i = 0; i < 100; i++) {
        mapView.mount();
        assert.equal(mapView._isActive, true);

        mapView.unmount();
        assert.equal(mapView._isActive, false);
      }

      // Check window listener parity
      const keydownAdds = windowAddedListeners.filter(l => l.type === 'keydown').length;
      const keydownRemoves = windowRemovedListeners.filter(l => l.type === 'keydown').length;
      const keyupAdds = windowAddedListeners.filter(l => l.type === 'keyup').length;
      const keyupRemoves = windowRemovedListeners.filter(l => l.type === 'keyup').length;

      assert.equal(keydownAdds, 100, 'Exactly 100 keydown listeners attached');
      assert.equal(keydownRemoves, 100, 'Exactly 100 keydown listeners removed');
      assert.equal(keyupAdds, 100, 'Exactly 100 keyup listeners attached');
      assert.equal(keyupRemoves, 100, 'Exactly 100 keyup listeners removed');

      assert.equal(keydownAdds - keydownRemoves, 0, 'Zero leaked keydown listeners');
      assert.equal(keyupAdds - keyupRemoves, 0, 'Zero leaked keyup listeners');
    } finally {
      globalThis.window = originalGlobalWindow;
    }
  });

  test('TC323: CombatView event listener leak detection across 100 mount() and unmount() cycles', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();

    const added = [];
    const removed = [];

    const mockWindow = {
      addEventListener(type, listener) { added.push({ type, listener }); },
      removeEventListener(type, listener) { removed.push({ type, listener }); }
    };

    const originalGlobalWindow = globalThis.window;
    globalThis.window = mockWindow;

    try {
      const combatView = new CombatView(container, engine, null, () => {}, () => {});

      for (let i = 0; i < 100; i++) {
        combatView.mount();
        assert.equal(combatView._isActive, true);

        combatView.unmount();
        assert.equal(combatView._isActive, false);
      }

      const keydownAdds = added.filter(l => l.type === 'keydown').length;
      const keydownRemoves = removed.filter(l => l.type === 'keydown').length;

      assert.equal(keydownAdds, 100);
      assert.equal(keydownRemoves, 100);
      assert.equal(keydownAdds - keydownRemoves, 0, 'Zero leaked keydown listeners in CombatView');
    } finally {
      globalThis.window = originalGlobalWindow;
    }
  });

  test('TC324: Unmounted MapView does not process input or leak state when keys are pressed', () => {
    const storage = new MockStorage();
    const engine = new GameEngine(contentLoader, storage);
    const container = createRobustDOMContainer();

    const mapView = new MapView(container, engine, null, () => {}, () => {});
    mapView.mount();
    mapView.mapEngine.setPlayerPosition(200, 200, 'down');

    mapView.unmount();
    assert.equal(mapView._isActive, false);

    mapView._handleKeydown({ code: 'KeyD', key: 'd', preventDefault: () => {} });
    assert.equal(mapView._keysDown.size, 0, 'Keydown must be ignored when _isActive is false');

    mapView.mapEngine.update(0.1, { x: 0, y: 0 }, false);
    assert.equal(mapView.mapEngine.player.x, 200, 'Player X must remain unchanged when unmounted');
    assert.equal(mapView.mapEngine.player.y, 200, 'Player Y must remain unchanged when unmounted');
  });
});
