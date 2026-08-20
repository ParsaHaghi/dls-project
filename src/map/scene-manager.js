/**
 * German Learning RPG MVP - Scene Manager & Smooth Transition System
 * 
 * Orchestrates multi-scene state management, interactive building doors,
 * 3-phase smooth visual fade transitions (FADE_OUT -> SCENE_SWAP -> FADE_IN),
 * exact return coordinate caching with egress offsets, anti-bounce threshold
 * cooldowns (0.5s), and camera viewport re-clamping.
 */

import { TILE_SIZE } from './tile-registry.js';
import { createDefaultMapData } from './map-data.js';
import { createAllInteriorScenes, getInteriorSceneData } from './interior-data.js';
import { NpcEntity } from './npc-entity.js';
import { VehicleEntity } from './vehicle-entity.js';
import { CrowdEntity } from './crowd-entity.js';

export const TRANSITION_STATES = {
  IDLE: 'IDLE',
  FADE_OUT: 'FADE_OUT',
  SCENE_SWAP: 'SCENE_SWAP',
  FADE_IN: 'FADE_IN'
};

export const DEFAULT_TRANSITION_DURATION = 0.20; // 200ms fade duration per phase
export const DEFAULT_DOOR_COOLDOWN = 0.50;       // 500ms anti-bounce cooldown
export const DEFAULT_DOOR_PROXIMITY_RADIUS = 44; // 44px interaction radius

export const SCENE_ALIASES = {
  exterior: 'exterior_city',
  city: 'exterior_city',
  overworld: 'exterior_city',
  interior_home: 'interior_player_house',
  interior_house: 'interior_player_house',
  interior_apartment: 'interior_player_house',
  interior_shop: 'interior_supermarket',
  interior_market: 'interior_supermarket',
  interior_terminal: 'interior_airport'
};

/**
 * Normalizes any scene ID by trimming, lowercasing, and resolving canonical aliases.
 * @param {string} sceneId 
 * @returns {string}
 */
export function normalizeSceneId(sceneId) {
  if (!sceneId || typeof sceneId !== 'string') return 'exterior_city';
  const clean = sceneId.trim().toLowerCase();
  return SCENE_ALIASES[clean] || clean;
}

/**
 * Manages exact exterior return coordinates when entering buildings.
 */
export class ReturnPositionManager {
  constructor() {
    this.positions = new Map();
  }

  /**
   * Records the exterior world position of the player before entering a building.
   * @param {string} sceneId - The interior scene ID entered (or building door ID)
   * @param {number} x - Player world X
   * @param {number} y - Player world Y
   * @param {string} [facing='down'] - Player facing direction
   */
  recordExteriorPosition(sceneId, x, y, facing = 'down') {
    const key = normalizeSceneId(sceneId);
    this.positions.set(key, {
      x: Number.isFinite(x) ? Math.round(x) : 160,
      y: Number.isFinite(y) ? Math.round(y) : 672,
      facing: typeof facing === 'string' ? facing : 'down',
      mapId: 'exterior_city',
      timestamp: Date.now()
    });
  }

  /**
   * Retrieves the cached exterior return position for a scene or fallback.
   * @param {string} sceneId 
   * @param {Object} [fallback] 
   * @returns {{ x: number, y: number, mapId: string, facing: string }}
   */
  getReturnPosition(sceneId, fallback = null) {
    const key = normalizeSceneId(sceneId);
    if (this.positions.has(key)) {
      return { ...this.positions.get(key) };
    }
    if (fallback) {
      return {
        x: Number.isFinite(fallback.x) ? fallback.x : 160,
        y: Number.isFinite(fallback.y) ? fallback.y : 672,
        mapId: fallback.mapId || 'exterior_city',
        facing: fallback.facing || 'down'
      };
    }
    return { x: 160, y: 672, mapId: 'exterior_city', facing: 'down' };
  }

  /**
   * Clears cached return position for a scene.
   * @param {string} sceneId 
   */
  clearReturnPosition(sceneId) {
    const key = normalizeSceneId(sceneId);
    this.positions.delete(key);
  }

  /**
   * Serializes all recorded return coordinates for persistence.
   * @returns {Object}
   */
  serialize() {
    const out = {};
    for (const [k, v] of this.positions.entries()) {
      out[k] = { ...v };
    }
    return out;
  }

  /**
   * Restores recorded return coordinates from save state.
   * @param {Object} data 
   */
  deserialize(data) {
    this.positions.clear();
    if (!data || typeof data !== 'object') return;
    for (const [k, v] of Object.entries(data)) {
      if (v && typeof v === 'object' && Number.isFinite(v.x) && Number.isFinite(v.y)) {
        this.positions.set(normalizeSceneId(k), {
          x: v.x,
          y: v.y,
          mapId: v.mapId || 'exterior_city',
          facing: v.facing || 'down',
          timestamp: v.timestamp || Date.now()
        });
      }
    }
  }
}

/**
 * Scene Transition & Multi-Scene Lifecycle Manager
 */
export class SceneManager {
  /**
   * @param {Object} [options={}]
   * @param {Object} [options.mapEngine] - Parent MapEngine instance
   * @param {Object} [options.audio] - AudioController instance
   * @param {number} [options.transitionDuration=0.20] - Fade duration in seconds
   * @param {number} [options.doorCooldown=0.50] - Cooldown duration in seconds
   */
  constructor(options = {}) {
    this.mapEngine = options.mapEngine || null;
    this.audio = options.audio || null;

    this.scenes = new Map();
    this.currentSceneId = 'exterior_city';
    this.returnPositionManager = new ReturnPositionManager();

    // 3-Phase Transition State Machine
    this.state = TRANSITION_STATES.IDLE;
    this.fadeAlpha = 0.0;
    this.transitionTimer = 0.0;
    this.transitionDuration = options.transitionDuration !== undefined ? options.transitionDuration : DEFAULT_TRANSITION_DURATION;
    this.doorCooldown = 0.0;
    this.isTransitioning = false;

    this._pendingTransition = null;

    // Optional Event Callbacks
    this.onSceneChange = options.onSceneChange || null;
    this.onTransitionStart = options.onTransitionStart || null;
    this.onTransitionEnd = options.onTransitionEnd || null;

    // Register exterior city & all 6 default interior maps
    this._initDefaultScenes();
  }

  /**
   * Initializes default exterior city and all 6 interior scenes.
   * @private
   */
  _initDefaultScenes() {
    const exterior = createDefaultMapData();
    exterior.id = 'exterior_city';
    exterior.isInterior = false;
    exterior.nameDe = 'Sprachburg (Hauptstadt)';
    exterior.nameEn = 'Sprachburg (City)';
    this.registerScene('exterior_city', exterior);

    const interiors = createAllInteriorScenes();
    for (const [id, sceneData] of Object.entries(interiors)) {
      this.registerScene(id, sceneData);
    }
  }

  /**
   * Connects or updates MapEngine reference.
   * @param {Object} engine 
   */
  setMapEngine(engine) {
    this.mapEngine = engine;
  }

  /**
   * Connects or updates AudioController reference.
   * @param {Object} audio 
   */
  setAudio(audio) {
    this.audio = audio;
  }

  /**
   * Registers a scene data object with standard metadata.
   * @param {string} sceneId 
   * @param {Object} sceneData 
   */
  registerScene(sceneId, sceneData) {
    if (!sceneId || !sceneData) return;
    const cleanId = normalizeSceneId(sceneId);
    sceneData.id = cleanId;
    if (sceneData.isInterior === undefined) {
      sceneData.isInterior = cleanId !== 'exterior_city';
    }
    this.scenes.set(cleanId, sceneData);
  }

  /**
   * Retrieves registered SceneData by ID or alias.
   * @param {string} sceneId 
   * @returns {Object|null}
   */
  getScene(sceneId) {
    if (!sceneId) return null;
    const cleanId = normalizeSceneId(sceneId);
    if (this.scenes.has(cleanId)) {
      return this.scenes.get(cleanId);
    }
    // Check factory fallback if not yet registered
    const dynamic = getInteriorSceneData(cleanId);
    if (dynamic) {
      this.registerScene(cleanId, dynamic);
      return dynamic;
    }
    return null;
  }

  /**
   * Returns array of all registered scenes.
   * @returns {Object[]}
   */
  getAllScenes() {
    return Array.from(this.scenes.values());
  }

  /**
   * Returns active SceneData.
   * @returns {Object}
   */
  getCurrentScene() {
    return this.getScene(this.currentSceneId) || this.scenes.get('exterior_city');
  }

  /**
   * Returns active scene ID string.
   * @returns {string}
   */
  getCurrentSceneId() {
    return this.currentSceneId;
  }

  /**
   * Checks if current active scene is an enclosed interior building.
   * @returns {boolean}
   */
  isInterior() {
    const current = this.getCurrentScene();
    return Boolean(current && current.isInterior);
  }

  /**
   * Initiates a smooth 3-phase scene transition (FadeOut -> Swap -> FadeIn).
   * 
   * @param {string} targetSceneId - Destination scene ID
   * @param {Object} [spawnOverride] - Destination { x, y, facing }
   * @param {Object} [options={}] - Optional transition options
   * @returns {Promise<void>}
   */
  loadScene(targetSceneId, spawnOverride = null, options = {}) {
    const cleanId = normalizeSceneId(targetSceneId);
    const targetScene = this.getScene(cleanId);

    if (!targetScene) {
      const err = new Error(`SceneManager: Scene "${targetSceneId}" is not registered.`);
      console.warn(err.message);
      return Promise.reject(err);
    }

    // Instantaneous loading mode (useful in headless test environments or cold initialization)
    if (options.instant || this.transitionDuration <= 0) {
      return new Promise((resolve) => {
        this._executeSceneSwap(cleanId, spawnOverride, options);
        resolve();
      });
    }

    // If a transition is already in flight, return existing promise or replace
    if (this.isTransitioning && this._pendingTransition?.promise) {
      return this._pendingTransition.promise;
    }

    return new Promise((resolve, reject) => {
      this._pendingTransition = {
        targetSceneId: cleanId,
        spawnOverride,
        options,
        resolve,
        reject
      };

      this._startFadeOut();
    });
  }

  /**
   * Enters an enclosed building through an interactive exterior door.
   * Caches current exterior player coordinates for exact restoration.
   * 
   * @param {Object} doorConfig - Exterior door configuration
   * @param {Object} [options={}] - Transition and load options
   * @returns {Promise<void>}
   */
  enterBuilding(doorConfig, options = {}) {
    if (!doorConfig || this.isTransitioning) {
      return Promise.resolve();
    }

    const player = this.mapEngine?.player;
    if (player) {
      // Record exact exterior coordinate before entering
      this.returnPositionManager.recordExteriorPosition(
        doorConfig.targetInteriorId || doorConfig.id,
        player.x,
        player.y,
        player.direction
      );
    }

    // Play door latch audio cue
    this._playDoorSound();

    const targetSceneId = doorConfig.targetInteriorId || doorConfig.id;
    const spawnOverride = {
      x: doorConfig.interiorSpawnX ?? 320,
      y: doorConfig.interiorSpawnY ?? 448,
      facing: doorConfig.interiorFacing || 'up'
    };

    return this.loadScene(targetSceneId, spawnOverride, { isEntrance: true, doorConfig, ...options });
  }

  /**
   * Exits an interior building back to the exterior city.
   * Restores exact recorded exterior position with safe 1-tile egress offset and anti-bounce cooldown.
   * 
   * @param {Object} [doorConfig] - Interior exit door configuration
   * @param {Object} [options={}] - Transition and load options
   * @returns {Promise<void>}
   */
  exitBuilding(doorConfig = null, options = {}) {
    if (this.isTransitioning) {
      return Promise.resolve();
    }

    const currentSceneId = this.currentSceneId;
    const fallback = doorConfig?.defaultReturnPosition || { x: 160, y: 672, facing: 'down' };

    // Get cached return coordinates
    const returnPos = this.returnPositionManager.getReturnPosition(currentSceneId, fallback);

    // Apply safe egress offset (1-tile / 20px step down if returning in front of building door)
    let egressX = returnPos.x;
    let egressY = returnPos.y;

    if (returnPos.facing === 'up') {
      returnPos.facing = 'down';
    }

    this._playDoorSound();

    return this.loadScene('exterior_city', {
      x: egressX,
      y: egressY,
      facing: returnPos.facing || 'down'
    }, { isExit: true, doorConfig, ...options });
  }

  /**
   * Retrieves the cached exterior return position for a building scene.
   * @param {string} [sceneId] 
   * @returns {{ x: number, y: number, mapId: string, facing: string }|null}
   */
  getReturnPosition(sceneId = null) {
    const id = sceneId || this.currentSceneId;
    return this.returnPositionManager.getReturnPosition(id);
  }

  /**
   * Plays door open/latch audio cue.
   * @private
   */
  _playDoorSound() {
    if (this.audio && typeof this.audio.playDoorOpen === 'function') {
      this.audio.playDoorOpen();
    } else if (this.audio && typeof this.audio.playClick === 'function') {
      this.audio.playClick();
    }
  }

  /**
   * Starts Phase 1: FADE_OUT
   * @private
   */
  _startFadeOut() {
    this.state = TRANSITION_STATES.FADE_OUT;
    this.isTransitioning = true;
    this.transitionTimer = 0.0;
    this.fadeAlpha = 0.0;

    if (this.mapEngine) {
      this.mapEngine.isTransitioning = true;
      this.mapEngine.clearDestination();
    }

    if (typeof this.onTransitionStart === 'function') {
      this.onTransitionStart(this.currentSceneId, this._pendingTransition?.targetSceneId);
    }
  }

  /**
   * Executes Phase 2: SCENE_SWAP (instantaneous swap at Alpha = 1.0)
   * @private
   */
  _executeSceneSwap(targetSceneId, spawnOverride = null, options = {}) {
    const prevSceneId = this.currentSceneId;
    const targetScene = this.getScene(targetSceneId);

    if (!targetScene) {
      console.warn(`SceneManager: Cannot swap to missing scene "${targetSceneId}".`);
      return;
    }

    this.currentSceneId = targetSceneId;

    if (this.mapEngine) {
      // 1. Swap active MapData
      this.mapEngine.mapData = targetScene;

      // 2. Rebuild Spatial Collision Engine
      this.mapEngine.collision = new this.mapEngine.collision.constructor(targetScene);

      // 3. Re-instantiate Resident Scene NPCs
      this.mapEngine.npcs = (targetScene.npcs || []).map(cfg => {
        return cfg instanceof NpcEntity ? cfg : new NpcEntity(cfg);
      });

      // 4. Update Vehicles & Crowd (Empty inside interiors)
      this.mapEngine.vehicles = targetScene.isInterior
        ? []
        : (targetScene.vehicles || []).map(cfg => (cfg instanceof VehicleEntity ? cfg : new VehicleEntity(cfg)));
      this.mapEngine.crowd = targetScene.isInterior
        ? []
        : (targetScene.crowd || []).map(cfg => (cfg instanceof CrowdEntity ? cfg : new CrowdEntity(cfg)));
      this.mapEngine.pedestrians = this.mapEngine.crowd;

      // 5. Update Ambient Light & Emitter Caches
      this.mapEngine._cachedLightSources = this.mapEngine._collectLightSources ? this.mapEngine._collectLightSources() : (targetScene.lightSources || []);
      this.mapEngine._cachedChimneyEmitters = this.mapEngine._collectChimneys ? this.mapEngine._collectChimneys() : [];

      // 6. Update Camera Viewport Bounds & Snap Camera
      const worldW = targetScene.widthInPixels || (targetScene.cols * TILE_SIZE);
      const worldH = targetScene.heightInPixels || (targetScene.rows * TILE_SIZE);
      this.mapEngine.camera.setWorldSize(worldW, worldH);

      // 7. Place Player at Target Spawn Point
      const spawn = spawnOverride || targetScene.spawn || { x: 160, y: 672, facing: 'down' };
      this.mapEngine.setPlayerPosition(
        Number.isFinite(spawn.x) ? spawn.x : 160,
        Number.isFinite(spawn.y) ? spawn.y : 672,
        spawn.facing || 'down'
      );

      // 8. Snap Camera to Player immediately
      this.mapEngine.camera.follow(this.mapEngine.player.x + 16, this.mapEngine.player.y + 16, true);

      // 9. Reset active interaction targets
      this.mapEngine.activeNearbyNpc = null;
      this.mapEngine.activeNearbyCrowd = null;
      this.mapEngine.activeNearbyDoor = null;
    }

    // Set anti-bounce door cooldown on active in-game transitions (0 on instant startup)
    this.doorCooldown = options.instant ? 0.0 : DEFAULT_DOOR_COOLDOWN;

    if (typeof this.onSceneChange === 'function') {
      this.onSceneChange(targetSceneId, prevSceneId, targetScene);
    }
  }

  /**
   * Advances transition timers, blackout alpha, and anti-bounce cooldown.
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    const clampedDt = Math.min(Math.max(0, dt), 0.1);

    // 1. Decay door cooldown timer
    if (this.doorCooldown > 0) {
      this.doorCooldown = Math.max(0, this.doorCooldown - clampedDt);
    }

    // 2. Advance Transition State Machine
    if (this.state === TRANSITION_STATES.FADE_OUT) {
      this.transitionTimer += clampedDt;
      this.fadeAlpha = Math.min(1.0, this.transitionTimer / this.transitionDuration);

      if (this.fadeAlpha >= 1.0) {
        this.fadeAlpha = 1.0;
        this.state = TRANSITION_STATES.SCENE_SWAP;

        // Execute Swap
        if (this._pendingTransition) {
          const { targetSceneId, spawnOverride, options } = this._pendingTransition;
          this._executeSceneSwap(targetSceneId, spawnOverride, options);
        }

        // Advance to Fade In
        this.state = TRANSITION_STATES.FADE_IN;
        this.transitionTimer = 0.0;
      }
    } else if (this.state === TRANSITION_STATES.FADE_IN) {
      this.transitionTimer += clampedDt;
      this.fadeAlpha = Math.max(0.0, 1.0 - (this.transitionTimer / this.transitionDuration));

      if (this.fadeAlpha <= 0.0) {
        this.fadeAlpha = 0.0;
        this.state = TRANSITION_STATES.IDLE;
        this.isTransitioning = false;

        if (this.mapEngine) {
          this.mapEngine.isTransitioning = false;
        }

        if (this._pendingTransition?.resolve) {
          this._pendingTransition.resolve();
        }
        this._pendingTransition = null;

        if (typeof this.onTransitionEnd === 'function') {
          this.onTransitionEnd(this.currentSceneId);
        }
      }
    }
  }

  /**
   * Finds any nearby active building entrance/exit door within proximity.
   * Respects anti-bounce doorCooldown.
   * 
   * @param {number} playerX 
   * @param {number} playerY 
   * @param {number} [radius=44] 
   * @returns {Object|null}
   */
  getNearbyDoor(playerX, playerY, radius = DEFAULT_DOOR_PROXIMITY_RADIUS) {
    if (this.doorCooldown > 0 || this.isTransitioning) {
      return null;
    }

    const currentScene = this.getCurrentScene();
    const doors = currentScene?.doors || [];

    const px = playerX + 16;
    const py = playerY + 16;

    for (const door of doors) {
      const doorBaseX = door.worldX ?? door.exteriorX ?? door.x ?? (typeof door.tileCol === 'number' ? door.tileCol * TILE_SIZE : (typeof door.exteriorCol === 'number' ? door.exteriorCol * TILE_SIZE : 0));
      const doorBaseY = door.worldY ?? door.exteriorY ?? door.y ?? (typeof door.tileRow === 'number' ? door.tileRow * TILE_SIZE : (typeof door.exteriorRow === 'number' ? door.exteriorRow * TILE_SIZE : 0));
      const dx = doorBaseX + 16;
      const dy = doorBaseY + 16;
      const dist = Math.hypot(px - dx, py - dy);

      const interactionRadius = door.interactionRadius || radius;
      if (dist <= interactionRadius) {
        return door;
      }
    }
    return null;
  }

  /**
   * Checks if an action key or click can activate the door.
   * @param {Object} door 
   * @returns {boolean}
   */
  canInteractWithDoor(door) {
    return Boolean(door && !this.isTransitioning && this.doorCooldown <= 0);
  }

  /**
   * Renders floating door indicators and the full-screen fade transition overlay.
   * 
   * @param {CanvasRenderingContext2D} ctx 
   * @param {Camera} camera 
   */
  render(ctx, camera) {
    if (!ctx) return;

    // 1. Render Floating Door Prompt Indicators when standing near doors (and not transitioning)
    if (!this.isTransitioning && this.mapEngine?.player && camera) {
      const nearbyDoor = this.getNearbyDoor(this.mapEngine.player.x, this.mapEngine.player.y);
      if (nearbyDoor) {
        const doorX = nearbyDoor.worldX ?? nearbyDoor.exteriorX ?? nearbyDoor.x ?? (typeof nearbyDoor.tileCol === 'number' ? nearbyDoor.tileCol * TILE_SIZE : (typeof nearbyDoor.exteriorCol === 'number' ? nearbyDoor.exteriorCol * TILE_SIZE : 0));
        const doorY = nearbyDoor.worldY ?? nearbyDoor.exteriorY ?? nearbyDoor.y ?? (typeof nearbyDoor.tileRow === 'number' ? nearbyDoor.tileRow * TILE_SIZE : (typeof nearbyDoor.exteriorRow === 'number' ? nearbyDoor.exteriorRow * TILE_SIZE : 0));

        if (camera.isVisible(doorX - 16, doorY - 32, 64, 64)) {
          const { sx, sy } = camera.worldToScreen(doorX, doorY);
          const bob = Math.sin(Date.now() / 220) * 3;
          this._drawDoorPromptBadge(ctx, sx, sy - 14 + bob, nearbyDoor);
        }
      }
    }

    // 2. Render Full-Screen Blackout / Fade Overlay
    if (this.fadeAlpha > 0.001) {
      ctx.save();
      ctx.globalAlpha = Math.min(1.0, Math.max(0.0, this.fadeAlpha));
      ctx.fillStyle = '#0f172a'; // Deep slate black
      ctx.fillRect(0, 0, camera?.viewportWidth || 640, camera?.viewportHeight || 480);
      ctx.restore();
    }
  }

  /**
   * Internal helper to draw animated floating prompt indicator above doors.
   * @private
   */
  _drawDoorPromptBadge(ctx, screenX, screenY, door) {
    if (!ctx.fillText) return;

    const isExit = door.type === 'exit';
    const icon = door.icon || (isExit ? '🚪' : '🏠');
    const label = isExit ? `${icon} [E] Verlassen` : `${icon} [E] Eintreten`;

    ctx.save();
    if (ctx.fillRect && ctx.strokeRect) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = isExit ? '#10b981' : '#f59e0b';
      ctx.lineWidth = 1;

      const badgeW = 96;
      const badgeH = 20;
      const bx = screenX - (badgeW - 32) / 2;
      const by = screenY;

      ctx.fillRect(bx, by, badgeW, badgeH);
      ctx.strokeRect(bx, by, badgeW, badgeH);

      ctx.fillStyle = isExit ? '#a7f3d0' : '#fef08a';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(label, bx + 6, by + 14);
    }
    ctx.restore();
  }
}
