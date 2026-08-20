/**
 * German Learning RPG MVP - 2D Map Engine Facade & 6-Layer Rendering Pipeline
 * 
 * Central coordinator orchestrating:
 *   - 6-Layer Canvas Rendering: Ground, Ground Decor, 2.5D Depth-Sorted Entities,
 *     Overhead Canopy, Warm Radial Lighting Halos (#fef08a), and Ambient Particles.
 *   - Strict 2.5D Y-depth sorting by ground baseline (y + height) with stable tie-breaking
 *     for Player, Story NPCs, Crowd Pedestrians, Vehicles, and Standing Props.
 *   - Autonomous Vehicle Traffic Subsystem with forward collision avoidance,
 *     braking/yielding, headlight cones, and tailpipe exhaust smoke emissions.
 *   - Pedestrian Crowd Subsystem with autonomous wander/patrol, German A1 speech bubbles,
 *     and street-level quick learning mini-encounters.
 *   - Zero-garbage-collection ParticleSystem (150-slot object pool) simulating
 *     drifting autumn leaves, rising chimney smoke, vehicle exhaust, and expanding water ripples.
 *   - Translucent elliptical drop shadows beneath all standing actors and vehicles.
 *   - Sprinting traversal mechanism (216 px/s vs 120 px/s) with accelerated walk cycle pacing.
 *   - Sub-tile AABB footstep collision resolution with independent orthogonal wall sliding.
 *   - Dynamic proximity detection and smooth player-facing head turning (<= 44px).
 *   - Headless test environment compatibility.
 */

import { TILE_SIZE, LAYER_INDEX, getTile, isSolid, getTileLayer } from './tile-registry.js';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from './map-data.js';
import { CollisionEngine, DEFAULT_HITBOX } from './collision.js';
import { Camera } from './camera.js';
import { NpcEntity } from './npc-entity.js';
import { VehicleEntity, CarEntity } from './vehicle-entity.js';
import { CrowdEntity, CrowdPedestrian } from './crowd-entity.js';
import { createProceduralAtlas } from './procedural-atlas.js';
import { SceneManager, TRANSITION_STATES } from './scene-manager.js';
import {
  getNearbyInspectableProp,
  getInspectablePropAt,
  getPropVocabulary,
  isInspectableProp,
  examineProp,
  PropInteractionManager
} from './interaction.js';

/**
 * Individual Particle Slot in the Object Pool
 */
export class Particle {
  constructor() {
    this.active = false;
    this.type = 'leaf'; // 'leaf' | 'smoke' | 'ripple' | 'dust'
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.ax = 0;
    this.ay = 0;
    this.life = 0;
    this.maxLife = 1.0;
    this.size = 3;
    this.color = '#d97706';
    this.alpha = 1.0;
    this.rotation = 0;
    this.rotationSpeed = 0;
    this.swayFreq = 3.0;
    this.swaySpeed = 3.0;
    this.swayAmp = 0;
    this.age = 0;
  }

  reset() {
    this.active = false;
    this.age = 0;
    this.life = 0;
  }
}

/**
 * Zero-Garbage-Collection Ambient Particle Engine (150-slot pool)
 */
export class ParticleSystem {
  /**
   * @param {number} [maxParticles=150]
   */
  constructor(maxParticles = 150) {
    this.maxParticles = maxParticles;
    this.pool = Array.from({ length: maxParticles }, () => new Particle());
    this.activeCount = 0;
    this.emitTimer = 0;
  }

  /**
   * Spawns a particle from the pre-allocated pool without heap allocation.
   * @param {Object} config
   * @returns {Particle|null}
   */
  spawn(config = {}) {
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.active = true;
        p.type = config.type || 'leaf';
        p.x = config.x || 0;
        p.y = config.y || 0;
        p.vx = config.vx || 0;
        p.vy = config.vy || 0;
        p.ax = config.ax || 0;
        p.ay = config.ay || 0;
        p.life = config.life || 3.0;
        p.maxLife = p.life;
        p.size = config.size || 3;
        p.color = config.color || '#d97706';
        p.alpha = config.alpha !== undefined ? config.alpha : 1.0;
        p.rotation = config.rotation || 0;
        p.rotationSpeed = config.rotationSpeed || 0;
        p.swayFreq = config.swayFreq || config.swaySpeed || 3.0;
        p.swaySpeed = config.swaySpeed || config.swayFreq || 3.0;
        p.swayAmp = config.swayAmp || 0;
        p.age = 0;
        this.activeCount++;
        return p;
      }
    }
    return null;
  }

  /**
   * Alias for spawn
   */
  addParticle(config) {
    return this.spawn(config);
  }

  /**
   * Spawns a falling autumn leaf particle with sinusoidal wind sway.
   * @param {number} x
   * @param {number} y
   */
  emitLeaf(x, y) {
    const colors = ['#d97706', '#b45309', '#dc2626', '#ea580c', '#eab308'];
    return this.spawn({
      type: 'leaf',
      x,
      y,
      vx: 25 + Math.random() * 25,
      vy: 20 + Math.random() * 20,
      life: 4.0 + Math.random() * 2.0,
      size: 3 + Math.random() * 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotationSpeed: (Math.random() - 0.5) * 3,
      swaySpeed: 3.0 + Math.random() * 2.0,
      swayFreq: 2.5 + Math.random() * 2.0,
      swayAmp: 18 + Math.random() * 12
    });
  }

  /**
   * Spawns an expanding rising chimney smoke puff.
   * @param {number} x
   * @param {number} y
   */
  emitSmoke(x, y) {
    return this.spawn({
      type: 'smoke',
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: 3 + Math.random() * 5,
      vy: -22 - Math.random() * 10,
      life: 2.2 + Math.random() * 0.8,
      size: 3,
      color: '#e2e8f0',
      alpha: 0.65
    });
  }

  /**
   * Spawns an expanding shoreline or fountain water ripple ring.
   * @param {number} x
   * @param {number} y
   */
  emitRipple(x, y) {
    return this.spawn({
      type: 'ripple',
      x,
      y,
      vx: 0,
      vy: 0,
      life: 1.6,
      size: 2,
      color: '#bae6fd',
      alpha: 0.8
    });
  }

  /**
   * Spawns a small dust puff / motion streak beneath sprinting footsteps.
   * @param {number} x
   * @param {number} y
   */
  emitDust(x, y) {
    return this.spawn({
      type: 'dust',
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 4,
      vx: (Math.random() - 0.5) * 16,
      vy: -10 - Math.random() * 8,
      life: 0.28 + Math.random() * 0.12,
      size: 2.5,
      color: '#e2e8f0',
      alpha: 0.5
    });
  }

  /**
   * Advances physical simulation of all active particles.
   * @param {number} dt
   */
  update(dt) {
    this.activeCount = 0;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      p.life -= dt;
      p.age += dt;

      if (p.life <= 0) {
        p.active = false;
        continue;
      }

      p.vx += p.ax * dt;
      p.vy += p.ay * dt;

      let dx = p.vx * dt;
      let dy = p.vy * dt;

      if (p.swayAmp > 0) {
        dx += Math.sin(p.age * (p.swayFreq || p.swaySpeed)) * p.swayAmp * dt;
      }

      p.x += dx;
      p.y += dy;
      p.rotation += p.rotationSpeed * dt;

      const progress = p.age / p.maxLife;

      if (p.type === 'smoke') {
        p.alpha = Math.max(0, (1 - progress) * 0.65);
        p.size += dt * 3.0;
      } else if (p.type === 'leaf') {
        if (progress < 0.1) p.alpha = progress * 10;
        else if (progress > 0.8) p.alpha = Math.max(0, (1 - progress) * 5);
        else p.alpha = 1.0;
      } else if (p.type === 'ripple') {
        p.alpha = Math.max(0, (1 - progress) * 0.8);
        p.size += dt * 10;
      } else if (p.type === 'dust') {
        p.alpha = Math.max(0, (1 - progress) * 0.5);
        p.size = Math.max(1, p.size - dt * 2.5);
      }

      this.activeCount++;
    }
  }

  /**
   * Renders all visible active particles to canvas.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Camera} camera
   */
  render(ctx, camera) {
    if (!ctx) return;

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (!p.active) continue;

      if (!camera.isVisible(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2)) {
        continue;
      }

      const { sx, sy } = camera.worldToScreen(p.x, p.y);

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      if (p.type === 'smoke') {
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'ripple') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (typeof ctx.ellipse === 'function') {
          ctx.ellipse(sx, sy, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
        } else {
          ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        }
        ctx.stroke();
      } else if (p.type === 'dust') {
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1, p.size), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(sx, sy, p.size, p.size);
      }

      ctx.restore();
    }
  }
}

export class MapEngine {
  /**
   * @param {Object} [options={}] - MapEngine configuration options
   */
  constructor(options = {}) {
    this.mapData = options.mapData || createDefaultMapData();
    this.collision = new CollisionEngine(this.mapData);

    const initialViewportW = options.viewportWidth || 640;
    const initialViewportH = options.viewportHeight || 480;

    this.camera = new Camera(
      initialViewportW,
      initialViewportH,
      this.mapData.widthInPixels || WORLD_WIDTH,
      this.mapData.heightInPixels || WORLD_HEIGHT,
      options.lerpSpeed || 0.12
    );

    // Player Entity State
    const spawn = options.spawn || this.mapData.spawn || { x: 160, y: 672, facing: 'up' };
    this.baseSpeed = options.playerSpeed || 120;
    this.sprintSpeed = options.sprintSpeed || 216;

    this.player = {
      x: spawn.x,
      y: spawn.y,
      width: 32,
      height: 32,
      hitbox: { ...DEFAULT_HITBOX },
      speed: this.baseSpeed,
      isSprinting: false,
      direction: spawn.facing || 'up',
      isMoving: false,
      animFrame: 1,
      animTimer: 0,
      idleTimer: 0,
      sprite: 'player'
    };

    // Initialize NPC Entities
    this.npcs = (this.mapData.npcs || []).map(cfg => (cfg instanceof NpcEntity ? cfg : new NpcEntity(cfg)));

    // Initialize Vehicle Traffic Entities
    this.vehicles = (this.mapData.vehicles || []).map(cfg => (cfg instanceof VehicleEntity ? cfg : new VehicleEntity(cfg)));

    // Initialize Pedestrian Crowd Entities
    this.crowd = (this.mapData.crowd || []).map(cfg => (cfg instanceof CrowdEntity ? cfg : new CrowdEntity(cfg)));
    this.pedestrians = this.crowd;

    // Zero-GC Particle System
    this.particleSystem = new ParticleSystem(150);
    this.ambientParticleTimer = 0;

    // Navigation & Interaction State
    this.destination = { x: null, y: null, active: false };
    this.activeNearbyNpc = null;
    this.activeNearbyCrowd = null;
    this.activeNearbyDoor = null;
    this.activeNearbyProp = null;
    this.isTransitioning = false;

    // Global Animation Timers
    this.globalAnimTimer = 0;
    this.waterFrame = 0;

    // Optional Event Hooks
    this.onInteraction = options.onInteraction || null;
    this.onCrowdInteraction = options.onCrowdInteraction || null;
    this.onPropInteraction = options.onPropInteraction || null;
    this.onFootstep = options.onFootstep || null;
    this.completedScenarios = Array.isArray(options.completedScenarios) ? [...options.completedScenarios] : [];

    // Prop Interaction Manager Subsystem
    this.propInteractionManager = options.propInteractionManager || new PropInteractionManager();

    // Cache light sources and chimneys
    this._cachedLightSources = this._collectLightSources();
    this._cachedChimneyEmitters = this._collectChimneys();

    // Scene Manager Subsystem
    this.sceneManager = options.sceneManager || new SceneManager({
      mapEngine: this,
      audio: options.audio,
      transitionDuration: options.transitionDuration,
      doorCooldown: options.doorCooldown
    });
    this.sceneManager.setMapEngine(this);

    if (options.currentSceneId || options.currentScene) {
      const initScene = options.currentSceneId || options.currentScene;
      this.sceneManager.loadScene(initScene, options.spawn, { instant: true });
    }
    this.currentSceneId = this.sceneManager.getCurrentSceneId();

    // Center camera on initial player position
    this.camera.follow(this.player.x + 16, this.player.y + 16, true);
  }

  /**
   * Toggles sprinting speed modifier (216 px/s vs 120 px/s) and adjusts animation pacing.
   * @param {boolean} isSprinting
   */
  setSprint(isSprinting) {
    this.player.isSprinting = Boolean(isSprinting);
    this.player.speed = this.player.isSprinting ? this.sprintSpeed : this.baseSpeed;
  }

  /**
   * Returns list of active vehicle entities
   * @returns {Array<VehicleEntity>}
   */
  getVehicles() {
    return this.vehicles;
  }

  /**
   * Returns list of active crowd pedestrian entities
   * @returns {Array<CrowdEntity>}
   */
  getCrowd() {
    return this.crowd;
  }

  /**
   * Dynamically adds a new vehicle to the traffic network
   * @param {Object} vehicleConfig
   * @returns {VehicleEntity}
   */
  addVehicle(vehicleConfig) {
    const veh = vehicleConfig instanceof VehicleEntity ? vehicleConfig : new VehicleEntity(vehicleConfig);
    this.vehicles.push(veh);
    return veh;
  }

  /**
   * Dynamically adds a new crowd pedestrian
   * @param {Object} crowdConfig
   * @returns {CrowdEntity}
   */
  addCrowdPedestrian(crowdConfig) {
    const ped = crowdConfig instanceof CrowdEntity ? crowdConfig : new CrowdEntity(crowdConfig);
    this.crowd.push(ped);
    return ped;
  }

  /**
   * Collects all light-emitting props (Street lamps, glowing fixtures, traffic signals).
   * @private
   * @returns {Array<{ x: number, y: number, radius: number, color: string }>}
   */
  _collectLightSources() {
    const sources = [];
    const layers = this.mapData.layers || {};

    for (const layerKey of ['obstacle', 'decor']) {
      const grid = layers[layerKey];
      if (!grid) continue;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          const id = grid[r][c];
          if (!id) continue;

          // Check for registered lightRadius or standard light fixture IDs
          const tileDef = getTile(id);
          if (id === 37 || id === 60 || id === 140 || id === 142 || (id >= 164 && id <= 169) || (tileDef && tileDef.lightRadius)) {
            sources.push({
              x: c * TILE_SIZE,
              y: r * TILE_SIZE,
              radius: (id === 37 || id === 60) ? 72 : (tileDef?.lightRadius || 72),
              color: tileDef?.lightColor || '#fef08a'
            });
          }
        }
      }
    }
    return sources;
  }

  /**
   * Collects all chimney smoke emitter points.
   * @private
   * @returns {Array<{ x: number, y: number }>}
   */
  _collectChimneys() {
    const chimneys = [];
    const layers = this.mapData.layers || {};
    const grid = layers.obstacle;
    if (!grid) return chimneys;

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === 39) {
          chimneys.push({
            x: c * TILE_SIZE + 16,
            y: r * TILE_SIZE + 2
          });
        }
      }
    }
    return chimneys;
  }

  /**
   * Spawns an external particle via the engine particle pool.
   * @param {Object} particleConfig
   */
  addParticle(particleConfig) {
    return this.particleSystem.spawn(particleConfig);
  }

  /**
   * Advances particle simulation by dt.
   * @param {number} dt
   */
  updateParticles(dt) {
    this.particleSystem.update(dt);
  }

  /**
   * Loads a scene by ID (exterior or interior building) with smooth transition.
   * @param {string} sceneId 
   * @param {Object} [spawnOverride] 
   * @param {Object} [options={}] 
   * @returns {Promise<void>}
   */
  loadScene(sceneId, spawnOverride = null, options = {}) {
    if (this.sceneManager) {
      return this.sceneManager.loadScene(sceneId, spawnOverride, options);
    }
    return Promise.resolve();
  }

  /**
   * Enters an enclosed building through an interactive door.
   * @param {Object} doorConfig 
   * @param {Object} [options={}]
   * @returns {Promise<void>}
   */
  enterBuilding(doorConfig, options = {}) {
    if (this.sceneManager) {
      return this.sceneManager.enterBuilding(doorConfig, options);
    }
    return Promise.resolve();
  }

  /**
   * Exits an interior building back to the exterior city.
   * @param {Object} [doorConfig] 
   * @param {Object} [options={}]
   * @returns {Promise<void>}
   */
  exitBuilding(doorConfig = null, options = {}) {
    if (this.sceneManager) {
      return this.sceneManager.exitBuilding(doorConfig, options);
    }
    return Promise.resolve();
  }

  /**
   * Returns active SceneData.
   * @returns {Object}
   */
  getCurrentScene() {
    return this.sceneManager ? this.sceneManager.getCurrentScene() : this.mapData;
  }

  /**
   * Returns active scene ID string.
   * @returns {string}
   */
  getCurrentSceneId() {
    return this.sceneManager ? this.sceneManager.getCurrentSceneId() : (this.currentSceneId || 'exterior_city');
  }

  /**
   * Checks if current active scene is an enclosed interior building.
   * @returns {boolean}
   */
  isInterior() {
    return this.sceneManager ? this.sceneManager.isInterior() : false;
  }

  /**
   * Retrieves the cached exterior return position for a building scene.
   * @param {string} [sceneId] 
   * @returns {Object|null}
   */
  getReturnPosition(sceneId = null) {
    return this.sceneManager ? this.sceneManager.getReturnPosition(sceneId) : null;
  }

  /**
   * Main game loop update step. Updates physics, navigation, actors, vehicles, crowd, particles, and camera.
   * 
   * @param {number} dt - Delta time in seconds
   * @param {{ x: number, y: number }} [inputVector={ x: 0, y: 0 }] - Normalized movement vector
   * @param {boolean} [actionPressed=false] - True if interact key was triggered
   * @returns {Object|null} Interaction event if an NPC, crowd, or door interaction was triggered, else null
   */
  update(dt, inputVector = { x: 0, y: 0 }, actionPressed = false) {
    const clampedDt = Math.min(Math.max(0, dt), 0.1);

    // 0. Update SceneManager & Transition Input Lockout
    if (this.sceneManager) {
      this.isTransitioning = this.sceneManager.isTransitioning;
      if (this.isTransitioning) {
        inputVector = { x: 0, y: 0 };
        this.destination.active = false;
      }
      this.sceneManager.update(clampedDt);
      this.currentSceneId = this.sceneManager.getCurrentSceneId();
    }

    // 1. Advance Global Animated Tile Ticks
    this.globalAnimTimer += clampedDt;
    if (this.globalAnimTimer >= 0.25) {
      this.globalAnimTimer -= 0.25;
      this.waterFrame = (this.waterFrame + 1) % 4;
    }

    // 2. Advance Story NPCs
    for (const npc of this.npcs) {
      npc.update(clampedDt);
    }

    // 3. Advance Autonomous Moving Vehicles
    for (const vehicle of this.vehicles) {
      vehicle.update(clampedDt, this.collision, this.player, this.vehicles, this.crowd, this.particleSystem);
    }

    // 4. Advance Pedestrian Crowd AI
    for (const ped of this.crowd) {
      ped.update(clampedDt, this.collision, this.player, this.vehicles);
    }

    // 5. Process Player Movement (Keyboard vs Click-to-Move Waypoint)
    let vx = 0;
    let vy = 0;
    const hasKeyboardInput = (Math.abs(inputVector.x) > 0.001 || Math.abs(inputVector.y) > 0.001);

    if (hasKeyboardInput) {
      this.destination.active = false;
      const len = Math.hypot(inputVector.x, inputVector.y);
      if (len > 1) {
        vx = (inputVector.x / len) * this.player.speed;
        vy = (inputVector.y / len) * this.player.speed;
      } else {
        vx = inputVector.x * this.player.speed;
        vy = inputVector.y * this.player.speed;
      }

      if (Math.abs(vx) > Math.abs(vy)) {
        this.player.direction = vx > 0 ? 'right' : 'left';
      } else if (Math.abs(vy) > 0) {
        this.player.direction = vy > 0 ? 'down' : 'up';
      }
    } else if (this.destination.active && this.destination.x !== null && this.destination.y !== null) {
      const playerCenterX = this.player.x + 16;
      const playerCenterY = this.player.y + 25;

      const dx = this.destination.x - playerCenterX;
      const dy = this.destination.y - playerCenterY;
      const dist = Math.hypot(dx, dy);

      if (dist <= 4) {
        this.destination.active = false;
        vx = 0;
        vy = 0;
      } else {
        vx = (dx / dist) * this.player.speed;
        vy = (dy / dist) * this.player.speed;

        if (Math.abs(dx) > Math.abs(dy)) {
          this.player.direction = dx > 0 ? 'right' : 'left';
        } else {
          this.player.direction = dy > 0 ? 'down' : 'up';
        }
      }
    }

    // 6. Resolve Movement Physics & Slide Collisions (including solid vehicles)
    if (vx !== 0 || vy !== 0) {
      this.player.isMoving = true;
      this.player.animTimer += clampedDt;
      this.player.idleTimer = 0;

      const frameDuration = this.player.isSprinting ? 0.085 : 0.150;
      const walkFrameCycle = [0, 1, 2, 1];
      const cycleIndex = Math.floor(this.player.animTimer / frameDuration) % 4;
      this.player.animFrame = walkFrameCycle[cycleIndex];

      const res = this.collision.resolveMovement(
        this.player.x,
        this.player.y,
        vx,
        vy,
        clampedDt,
        this.player.hitbox,
        this.npcs,
        this.vehicles
      );

      this.player.x = res.x;
      this.player.y = res.y;

      if (this.destination.active && res.collidedX && res.collidedY) {
        this.destination.active = false;
      }

      if (typeof this.onFootstep === 'function') {
        this.onFootstep(this.player);
      }

      if (this.player.isSprinting) {
        this.sprintParticleTimer = (this.sprintParticleTimer || 0) + clampedDt;
        if (this.sprintParticleTimer >= 0.05) {
          this.sprintParticleTimer = 0;
          this.particleSystem.emitDust(this.player.x + 16, this.player.y + 26);
        }
      }
    } else {
      this.player.isMoving = false;
      this.player.animFrame = 1;
      this.player.animTimer = 0;
      this.player.idleTimer += clampedDt;
      this.sprintParticleTimer = 0;
    }

    // 7. Update Story NPC Proximity Detection & Head Turning
    const closestNpc = this.collision.getClosestNpc(this.player, this.npcs, 44);
    if (closestNpc !== this.activeNearbyNpc) {
      if (this.activeNearbyNpc) {
        this.activeNearbyNpc.resetFacing();
      }
      this.activeNearbyNpc = closestNpc;
    }
    if (this.activeNearbyNpc) {
      this.activeNearbyNpc.turnToFace(this.player.x + 16, this.player.y + 16);
    }

    // 8. Update Crowd Pedestrian Proximity Detection
    const closestCrowd = this.collision.getClosestCrowd(this.player, this.crowd, 40);
    this.activeNearbyCrowd = closestCrowd;

    // 9. Update Building Door Proximity Detection
    this.activeNearbyDoor = this.getNearbyDoor(44);

    // 9B. Update Inspectable German Learning Prop Proximity Detection
    this.activeNearbyProp = this.getNearbyProp(44);

    // 10. Action Button Triggering (Story NPC -> Building Door -> Crowd Pedestrian -> Inspectable Prop)
    let interactionResult = null;
    if (actionPressed && !this.isTransitioning) {
      if (this.activeNearbyNpc) {
        interactionResult = this.interactWithNearbyNPC();
      } else if (this.activeNearbyDoor) {
        interactionResult = this.interactWithNearbyDoor();
      } else if (this.activeNearbyCrowd) {
        interactionResult = this.interactWithNearbyCrowd();
      } else if (this.activeNearbyProp) {
        interactionResult = this.interactWithNearbyProp();
      }
    }

    // 11. Ambient Particle Emitters (Leaves, Chimney Smoke)
    this.ambientParticleTimer += clampedDt;
    if (this.ambientParticleTimer >= 0.18) {
      this.ambientParticleTimer = 0;
      const leafX = this.camera.x + Math.random() * this.camera.viewportWidth;
      const leafY = this.camera.y - 10;
      this.particleSystem.emitLeaf(leafX, leafY);

      for (const chimney of this._cachedChimneyEmitters) {
        if (this.camera.isVisible(chimney.x - 20, chimney.y - 20, 40, 40)) {
          this.particleSystem.emitSmoke(chimney.x, chimney.y);
        }
      }
    }

    this.particleSystem.update(clampedDt);

    // 12. Update Camera Tracking with frame-rate independent exponential decay
    this.camera.follow(this.player.x + 16, this.player.y + 16, clampedDt);

    return interactionResult;
  }

  /**
   * Sets a click-to-move destination in world-space coordinates.
   * @param {number} worldX
   * @param {number} worldY
   */
  setDestination(worldX, worldY) {
    const maxX = (this.mapData.widthInPixels || WORLD_WIDTH) - 16;
    const maxY = (this.mapData.heightInPixels || WORLD_HEIGHT) - 16;

    this.destination = {
      x: Math.max(16, Math.min(maxX, worldX)),
      y: Math.max(16, Math.min(maxY, worldY)),
      active: true
    };
  }

  /**
   * Clears any active destination waypoint.
   */
  clearDestination() {
    if (this.destination) {
      this.destination.active = false;
    }
  }

  /**
   * Safely sets the player's world position and facing direction.
   * 
   * @param {number} x - Target world X
   * @param {number} y - Target world Y
   * @param {string} [direction='down'] - 'down'|'up'|'left'|'right'
   */
  setPlayerPosition(x, y, direction = 'down') {
    const worldW = this.mapData.widthInPixels || WORLD_WIDTH;
    const worldH = this.mapData.heightInPixels || WORLD_HEIGHT;

    const safeX = Number.isFinite(x) ? x : (this.mapData.spawn?.x ?? 160);
    const safeY = Number.isFinite(y) ? y : (this.mapData.spawn?.y ?? 672);

    const minX = -this.player.hitbox.offsetX;
    const maxX = worldW - this.player.hitbox.offsetX - this.player.hitbox.width;
    const minY = -this.player.hitbox.offsetY;
    const maxY = worldH - this.player.hitbox.offsetY - this.player.hitbox.height;

    this.player.x = Math.max(minX, Math.min(maxX, safeX));
    this.player.y = Math.max(minY, Math.min(maxY, safeY));
    this.player.direction = typeof direction === 'string' ? direction : 'down';
    this.player.isMoving = false;
    this.player.animTimer = 0;
    this.player.animFrame = 1;
    if (this.destination) {
      this.destination.active = false;
    }

    this.camera.follow(this.player.x + 16, this.player.y + 16, true);
  }

  /**
   * Returns a copy of the player's current spatial position and direction.
   * @returns {{ x: number, y: number, direction: string, isMoving: boolean, isSprinting: boolean }}
   */
  getPlayerPosition() {
    return {
      x: this.player.x,
      y: this.player.y,
      direction: this.player.direction,
      isMoving: this.player.isMoving,
      isSprinting: this.player.isSprinting
    };
  }

  /**
   * Sets completed scenario IDs for rendering mastery badges above NPCs.
   * @param {string[]} scenarios
   */
  setCompletedScenarios(scenarios) {
    this.completedScenarios = Array.isArray(scenarios) ? [...scenarios] : [];
  }

  /**
   * Returns the Story NPC currently in proximity or null.
   * @param {number} [radius=44]
   * @returns {NpcEntity|null}
   */
  getNearbyNPC(radius = 44) {
    return this.collision.getClosestNpc(this.player, this.npcs, radius);
  }

  /**
   * Returns the Crowd Pedestrian currently in proximity or null.
   * @param {number} [radius=44]
   * @returns {CrowdEntity|null}
   */
  getNearbyCrowd(radius = 44) {
    return this.collision.getClosestCrowd(this.player, this.crowd, radius);
  }

  /**
   * Finds any nearby building door trigger within proximity radius.
   * @param {number} [radius=44]
   * @returns {Object|null}
   */
  getNearbyDoor(radius = 44) {
    if (this.sceneManager) {
      return this.sceneManager.getNearbyDoor(this.player.x, this.player.y, radius);
    }
    const doors = this.mapData.doors || [];
    const px = this.player.x + 16;
    const py = this.player.y + 16;

    for (const door of doors) {
      const dx = (door.exteriorX ?? (door.exteriorCol * TILE_SIZE)) + 16;
      const dy = (door.exteriorY ?? (door.exteriorRow * TILE_SIZE)) + 16;
      const dist = Math.hypot(px - dx, py - dy);

      if (dist <= radius) {
        return door;
      }
    }
    return null;
  }

  /**
   * Triggers an interaction with the active nearby Door Trigger (Entering or Exiting building).
   * @returns {Object|null}
   */
  interactWithNearbyDoor() {
    if (!this.activeNearbyDoor || this.isTransitioning) {
      return null;
    }

    const door = this.activeNearbyDoor;
    if (door.type === 'exit') {
      this.exitBuilding(door);
      return {
        success: true,
        type: 'door_exit',
        door
      };
    } else {
      this.enterBuilding(door);
      return {
        success: true,
        type: 'door_entrance',
        door
      };
    }
  }

  /**
   * Triggers an interaction with the active nearby Story NPC.
   * @returns {Object|null}
   */
  interactWithNearbyNPC() {
    if (!this.activeNearbyNpc || this.isTransitioning) {
      return null;
    }

    const event = {
      success: true,
      npc: this.activeNearbyNpc,
      scenarioId: this.activeNearbyNpc.scenarioId,
      isSpecialHub: this.activeNearbyNpc.isSpecialHub,
      greeting: this.activeNearbyNpc.greeting,
      dialogue: this.activeNearbyNpc.dialogue
    };

    if (typeof this.onInteraction === 'function') {
      this.onInteraction(event);
    }

    return event;
  }

  /**
   * Triggers an interaction with the active nearby Crowd Pedestrian.
   * @returns {Object|null}
   */
  interactWithNearbyCrowd() {
    if (!this.activeNearbyCrowd || this.isTransitioning) {
      return null;
    }

    const event = this.activeNearbyCrowd.interact(this.player);

    if (typeof this.onCrowdInteraction === 'function') {
      this.onCrowdInteraction(event);
    }

    return event;
  }

  /**
   * Finds the closest inspectable German learning prop within proximity radius.
   * @param {number} [radius=44]
   * @returns {Object|null}
   */
  getNearbyProp(radius = 44) {
    return getNearbyInspectableProp(this.player.x, this.player.y, this.mapData, radius);
  }

  /**
   * Finds an inspectable prop at or near specific world coordinates.
   * @param {number} worldX
   * @param {number} worldY
   * @param {number} [radius=32]
   * @returns {Object|null}
   */
  getPropAt(worldX, worldY, radius = 32) {
    return getInspectablePropAt(worldX, worldY, this.mapData, radius);
  }

  /**
   * Triggers an interaction with the active nearby Inspectable Prop.
   * @returns {Object|null}
   */
  interactWithNearbyProp() {
    if (!this.activeNearbyProp || this.isTransitioning) {
      return null;
    }

    const examResult = examineProp(this.activeNearbyProp.tileId, this.player);
    const event = {
      success: examResult.success,
      type: 'prop_examine',
      prop: this.activeNearbyProp,
      vocabulary: examResult.vocabulary,
      isFirstDiscovery: examResult.isFirstDiscovery,
      rewardCoins: examResult.rewardCoins,
      rewardXp: examResult.rewardXp
    };

    if (this.propInteractionManager && examResult.vocabulary?.tileKey) {
      this.propInteractionManager.discover(examResult.vocabulary.tileKey);
    }

    if (typeof this.onPropInteraction === 'function') {
      this.onPropInteraction(event);
    }
    if (typeof this.onInteraction === 'function') {
      this.onInteraction(event);
    }

    return event;
  }

  /**
   * 6-Layer Rendering Pipeline
   * 
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} [atlas] - Master procedural texture atlas
   */
  render(ctx, atlas) {
    if (!ctx) return;

    const tileSize = this.mapData.tileSize || TILE_SIZE;
    const { startCol, endCol, startRow, endRow } = this.camera.getVisibleTileRange(tileSize);
    const { layers } = this.mapData;

    // =========================================================================
    // 1. Layer 1: Ground Terrain (Asphalt, Sidewalks, Grass, Cobblestone, Water)
    // =========================================================================
    if (layers.ground) {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const tileId = layers.ground[r]?.[c];
          if (tileId) {
            this._drawTile(ctx, atlas, tileId, c * tileSize, r * tileSize, this.waterFrame);
          }
        }
      }
    }

    // =========================================================================
    // 2. Layer 2: Ground Decoration / Markings (Manholes, Drains, Rugs)
    // =========================================================================
    if (layers.decorGround) {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const tileId = layers.decorGround[r]?.[c];
          if (tileId) {
            this._drawTile(ctx, atlas, tileId, c * tileSize, r * tileSize, 0);
          }
        }
      }
    }

    // =========================================================================
    // 3. Layer 3: Dynamic 2.5D Depth-Sorted Entities, Vehicles & Standing Props
    // =========================================================================
    const renderables = this._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, tileSize);

    // 3A. Draw Translucent Drop Shadows for standing entities
    for (const item of renderables) {
      if (item.isActor) {
        const { sx, sy } = this.camera.worldToScreen(item.x + 16, item.y + item.height - 3);
        this._drawDropShadow(ctx, sx, sy, 9, 3.5);
      } else if (item.isVehicle) {
        const { sx, sy } = this.camera.worldToScreen(item.x + item.width / 2, item.y + item.height - 3);
        this._drawDropShadow(ctx, sx, sy, item.shadowRadiusX || 24, item.shadowRadiusY || 6);
      } else if (item.isStandingProp && item.shadowRadiusX) {
        const { sx, sy } = this.camera.worldToScreen(item.x + (item.width || 32) / 2, item.y + (item.height || 32) - 3);
        this._drawDropShadow(ctx, sx, sy, item.shadowRadiusX, item.shadowRadiusY || 4);
      }
    }

    // 3B. Draw Depth-Sorted Sprites
    for (const item of renderables) {
      if (item.isActor) {
        if (item.isCrowd && item.ped) {
          item.ped.render(ctx, this.camera, atlas);
        } else {
          const { sx, sy } = this.camera.worldToScreen(item.x, item.y + item.idleBob);
          this._drawCharacter(ctx, atlas, item.sprite, item.direction, item.animFrame, sx, sy);

          if (!item.isPlayer && item.npc?.scenarioId && this.completedScenarios.includes(item.npc.scenarioId)) {
            this._drawMasteryBadge(ctx, sx, sy - (item.npc === this.activeNearbyNpc ? 20 : 8));
          }

          if (!item.isPlayer && item.npc === this.activeNearbyNpc) {
            const bob = Math.sin(Date.now() / 200) * 3;
            this._drawInteractionIndicator(ctx, sx, sy - 8 + bob);
          }
        }
      } else if (item.isVehicle && item.vehicle) {
        item.vehicle.render(ctx, this.camera, atlas);
      } else if (item.isStandingProp) {
        this._drawTile(ctx, atlas, item.tileId, item.x, item.y, this.waterFrame);
      }
    }

    // =========================================================================
    // 4. Layer 4: Overhead Canopy Layer (Tree crowns, Roof Traufe, Awnings)
    // =========================================================================
    if (layers.canopy) {
      for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
          const tileId = layers.canopy[r]?.[c];
          if (tileId) {
            this._drawTile(ctx, atlas, tileId, c * tileSize, r * tileSize, 0);
          }
        }
      }
    }

    // =========================================================================
    // 5. Layer 5: Atmospheric Lighting Overlay & Vehicle Headlight Cones
    // =========================================================================
    this._renderLightingOverlay(ctx, this.camera);
    this._renderVehicleHeadlights(ctx, this.camera);

    // =========================================================================
    // 6. Layer 6: Ambient Weather & Particles (Leaves, Smoke, Ripples)
    // =========================================================================
    if (this.particleSystem) {
      this.particleSystem.render(ctx, this.camera);
    }

    // =========================================================================
    // 7. Navigation Waypoint Marker
    // =========================================================================
    if (this.destination.active && this.destination.x !== null && this.destination.y !== null) {
      const { sx, sy } = this.camera.worldToScreen(this.destination.x, this.destination.y);
      this._drawWaypointMarker(ctx, sx, sy);
    }

    // =========================================================================
    // 8. Scene Transition & Floating Door Prompt Overlay
    // =========================================================================
    if (this.sceneManager) {
      this.sceneManager.render(ctx, this.camera);
    }
  }

  /**
   * Gathers and sorts all entities, vehicles, and standing props by ground baseline (y + height).
   * @private
   */
  _collectDepthSortedRenderables(startCol, endCol, startRow, endRow, tileSize) {
    const list = [];

    // 1. Add Player Actor
    const playerIdleBob = this.player.isMoving ? 0 : Math.sin(this.player.idleTimer * Math.PI * 2.5) * 0.75;
    list.push({
      id: 'actor_player',
      isActor: true,
      isPlayer: true,
      sprite: this.player.sprite || 'player',
      x: this.player.x,
      y: this.player.y,
      width: this.player.width || 32,
      height: this.player.height || 32,
      direction: this.player.direction,
      animFrame: this.player.animFrame,
      depthY: this.player.y + this.player.height,
      idleBob: playerIdleBob
    });

    // 2. Add Story NPC Actors
    for (const npc of this.npcs) {
      if (this.camera.isVisible(npc.x, npc.y, npc.width, npc.height)) {
        list.push({
          id: `actor_${npc.id}`,
          isActor: true,
          isPlayer: false,
          npc,
          sprite: npc.sprite,
          x: npc.x,
          y: npc.y,
          width: npc.width || 32,
          height: npc.height || 32,
          direction: npc.facing,
          animFrame: npc.isTalking ? 1 : (npc.animFrame === 0 ? 1 : 0),
          depthY: npc.y + npc.height,
          idleBob: npc.idleBobOffset || 0
        });
      }
    }

    // 3. Add Crowd Pedestrians
    for (const ped of this.crowd) {
      if (this.camera.isVisible(ped.x - 10, ped.y - 10, ped.width + 20, ped.height + 20)) {
        list.push({
          id: `crowd_${ped.id}`,
          isActor: true,
          isCrowd: true,
          ped,
          sprite: ped.archetype,
          x: ped.x,
          y: ped.y,
          width: ped.width || 32,
          height: ped.height || 32,
          direction: ped.facing,
          animFrame: ped.animFrame,
          depthY: ped.y + ped.height,
          idleBob: ped.idleBobOffset || 0
        });
      }
    }

    // 4. Add Vehicles
    for (const vehicle of this.vehicles) {
      if (this.camera.isVisible(vehicle.x - 20, vehicle.y - 20, vehicle.width + 40, vehicle.height + 40)) {
        list.push({
          id: `veh_${vehicle.id}`,
          isVehicle: true,
          vehicle,
          x: vehicle.x,
          y: vehicle.y,
          width: vehicle.width || 48,
          height: vehicle.height || 32,
          depthY: vehicle.y + vehicle.height,
          shadowRadiusX: (vehicle.width / 2) + 2,
          shadowRadiusY: 6
        });
      }
    }

    // 5. Add Standing Props from Obstacle & Decor Layers
    const layers = this.mapData.layers || {};
    for (const layerKey of ['obstacle', 'decor']) {
      const grid = layers[layerKey];
      if (!grid) continue;
      for (let r = startRow; r <= endRow; r++) {
        if (!grid[r]) continue;
        for (let c = startCol; c <= endCol; c++) {
          const tileId = grid[r][c];
          if (!tileId) continue;
          const tileDef = getTile(tileId);
          list.push({
            id: `prop_${layerKey}_${r}_${c}`,
            isStandingProp: true,
            tileId,
            x: c * tileSize,
            y: r * tileSize,
            width: tileDef?.width || 32,
            height: tileDef?.height || 32,
            depthY: r * tileSize + (tileDef?.height || 32),
            shadowRadiusX: tileDef?.shadowRadiusX,
            shadowRadiusY: tileDef?.shadowRadiusY
          });
        }
      }
    }

    // Deterministic Stable Sort by Ground Baseline Y, with X tie-break
    list.sort((a, b) => {
      if (a.depthY !== b.depthY) {
        return a.depthY - b.depthY;
      }
      if (a.x !== b.x) {
        return a.x - b.x;
      }
      return (a.id || '').localeCompare(b.id || '');
    });

    return list;
  }

  /**
   * Internal helper to draw translucent drop shadow ellipse.
   * @private
   */
  _drawDropShadow(ctx, screenX, screenY, radiusX = 9, radiusY = 3.5) {
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(screenX, screenY, radiusX, radiusY, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(screenX, screenY, radiusX, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  /**
   * Internal helper to render warm radial lantern light halos.
   * @private
   */
  _renderLightingOverlay(ctx, camera) {
    if (!ctx) return;

    ctx.save();
    const prevGCO = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';

    // 1. Additive radial light halos for on-screen lamps and signage
    const lamps = this.mapData.lightSources || this._cachedLightSources || [];
    for (const lamp of lamps) {
      if (camera.isVisible(lamp.x - (lamp.radius || 72), lamp.y - (lamp.radius || 72), (lamp.radius || 72) * 2, (lamp.radius || 72) * 2)) {
        const { sx, sy } = camera.worldToScreen(lamp.x + 16, lamp.y + 8);
        this._drawRadialHalo(ctx, sx, sy, lamp.radius || 72, lamp.color || '#fef08a');
      }
    }

    ctx.globalCompositeOperation = prevGCO || 'source-over';
    ctx.restore();
  }

  /**
   * Internal helper to render vehicle forward headlight cones.
   * @private
   */
  _renderVehicleHeadlights(ctx, camera) {
    if (!ctx || !Array.isArray(this.vehicles) || this.vehicles.length === 0) return;

    ctx.save();
    const prevGCO = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';

    for (const vehicle of this.vehicles) {
      if (typeof vehicle.getHeadlightData === 'function') {
        const hl = vehicle.getHeadlightData();
        if (camera.isVisible(hl.x - hl.radius, hl.y - hl.radius, hl.radius * 2, hl.radius * 2)) {
          const { sx, sy } = camera.worldToScreen(hl.x, hl.y);
          this._drawHeadlightCone(ctx, sx, sy, hl.radius, hl.color, hl.facing);
        }
      }
    }

    ctx.globalCompositeOperation = prevGCO || 'source-over';
    ctx.restore();
  }

  /**
   * Draws a warm radial gradient halo centered at (screenX, screenY).
   * @private
   */
  _drawRadialHalo(ctx, screenX, screenY, radius = 72, hexColor = '#fef08a') {
    if (typeof ctx.createRadialGradient === 'function') {
      const grad = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, radius);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      grad.addColorStop(0.3, 'rgba(251, 191, 36, 0.25)');
      grad.addColorStop(0.7, 'rgba(245, 158, 11, 0.08)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0.00)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
      ctx.fillRect(screenX - radius / 2, screenY - radius / 2, radius, radius);
    }
  }

  /**
   * Draws a directional headlight beam cone for moving vehicles.
   * @private
   */
  _drawHeadlightCone(ctx, screenX, screenY, radius = 80, hexColor = '#fef08a', facing = 'right') {
    if (typeof ctx.createRadialGradient === 'function') {
      let targetX = screenX;
      let targetY = screenY;
      switch (facing) {
        case 'right': targetX += radius * 0.5; break;
        case 'left': targetX -= radius * 0.5; break;
        case 'down': targetY += radius * 0.5; break;
        case 'up': targetY -= radius * 0.5; break;
      }
      const grad = ctx.createRadialGradient(screenX, screenY, 4, targetX, targetY, radius);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.40)');
      grad.addColorStop(0.4, 'rgba(251, 191, 36, 0.20)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0.00)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.20)';
      ctx.fillRect(screenX - radius / 2, screenY - radius / 2, radius, radius);
    }
  }

  /**
   * Internal helper to blit a tile to canvas.
   * @private
   */
  _drawTile(ctx, atlas, tileId, worldX, worldY, animFrame = 0) {
    const { sx: screenX, sy: screenY } = this.camera.worldToScreen(worldX, worldY);

    if (atlas && atlas.canvas && !atlas.isHeadless) {
      const src = atlas.getTileSourceRect(tileId, animFrame);
      ctx.drawImage(
        atlas.canvas,
        src.sx,
        src.sy,
        src.sw,
        src.sh,
        screenX,
        screenY,
        TILE_SIZE,
        TILE_SIZE
      );
    } else {
      ctx.fillStyle = '#5f6c82';
      ctx.fillRect(screenX, screenY, TILE_SIZE, TILE_SIZE);
    }
  }

  /**
   * Internal helper to blit a character sprite.
   * @private
   */
  _drawCharacter(ctx, atlas, spriteKey, direction, animFrame, screenX, screenY) {
    if (atlas && atlas.canvas && !atlas.isHeadless) {
      const src = atlas.getCharacterSourceRect(spriteKey, direction, animFrame);
      ctx.drawImage(
        atlas.canvas,
        src.sx,
        src.sy,
        src.sw,
        src.sh,
        screenX,
        screenY,
        32,
        32
      );
    } else {
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(screenX, screenY, 32, 32);
    }
  }

  /**
   * Internal helper to draw animated speech bubble indicator.
   * @private
   */
  _drawInteractionIndicator(ctx, screenX, screenY) {
    if (ctx.fillText) {
      if (ctx.fillStyle && ctx.fillRect && ctx.strokeRect) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1;
        ctx.fillRect(screenX - 8, screenY - 14, 48, 16);
        ctx.strokeRect(screenX - 8, screenY - 14, 48, 16);
      }
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('💬 [E]', screenX - 4, screenY - 2);
    }
  }

  /**
   * Internal helper to draw mastery stars above completed scenario NPCs.
   * @private
   */
  _drawMasteryBadge(ctx, screenX, screenY) {
    if (ctx.fillText) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('⭐', screenX + 8, screenY);
    }
  }

  /**
   * Internal helper to draw waypoint indicator on screen.
   * @private
   */
  _drawWaypointMarker(ctx, screenX, screenY) {
    if (ctx.arc && ctx.stroke) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(screenX, screenY, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
