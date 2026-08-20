/**
 * German Learning RPG MVP - Autonomous Vehicle Traffic Subsystem
 * 
 * Manages autonomous moving car NPCs (sedans, taxis, compacts, delivery vans,
 * sports cars, transit buses, police cruisers) navigating along urban road networks
 * and waypoint lane graphs with:
 *   - Realistic kinematics (acceleration, cruising, deceleration/braking curves)
 *   - 4-directional orientations (East/West/South/North) with proper sprite frame resolution
 *   - Forward-sensor raycast/AABB collision avoidance (yielding for lead cars, pedestrians, player)
 *   - Crosswalk safety yielding and polite German honking alerts ('Tut-tut!', 'Achtung!')
 *   - Front directional headlight cone rendering (additive warm/white lighting pass)
 *   - Tailpipe exhaust smoke particle emission via the MapEngine particle pool
 *   - Solid AABB collision footprint preventing player clipping through moving traffic
 */

import { TILE_SIZE } from './tile-registry.js';
import { getVehicleSourceRect, VEHICLE_ALIASES } from './procedural-atlas.js';

export const VEHICLE_TYPES = [
  'compact',
  'taxi',
  'van',
  'sports',
  'bus',
  'sedan',
  'police',
  'truck'
];

export class VehicleEntity {
  /**
   * @param {Object} [config={}] - Configuration options for the vehicle entity
   */
  constructor(config = {}) {
    this.id = config.id || `veh_${Math.random().toString(36).substring(2, 9)}`;
    
    // Vehicle type & visual styling
    const rawType = config.type || 'sedan';
    this.type = VEHICLE_ALIASES[rawType] || rawType;
    this.name = config.name || this._getDefaultName(this.type);
    this.color = config.color || '#dc2626';
    this.colorIndex = config.colorIndex ?? 0;

    // Spatial dimensions & position
    this.width = config.width || 48;
    this.height = config.height || 32;
    this.x = config.x ?? 0;
    this.y = config.y ?? 0;
    this.facing = config.facing || 'right'; // 'right' | 'left' | 'down' | 'up'

    // Kinematics & Speed Control (in px/sec)
    this.maxSpeed = config.maxSpeed || config.speed || 85;
    this.speed = config.initialSpeed ?? (config.currentSpeed !== undefined ? config.currentSpeed : 0);
    this.targetSpeed = this.maxSpeed;
    this.acceleration = config.acceleration || 120; // px/s^2
    this.deceleration = config.deceleration || 240; // px/s^2 (strong braking)
    this.vx = 0;
    this.vy = 0;

    // Navigation & Waypoint Route
    this.routeId = config.routeId || 'city_main_loop';
    this.waypoints = Array.isArray(config.waypoints || config.route) ? [...(config.waypoints || config.route)] : [];
    this.currentWaypointIdx = config.startWaypointIndex ?? config.currentWaypointIdx ?? (this.waypoints.length > 1 ? 1 : 0);
    this.loopRoute = config.loopRoute !== undefined ? config.loopRoute : true;

    // Behavioral AI State
    this.state = 'CRUISING'; // 'CRUISING' | 'DECELERATING' | 'WAITING' | 'TURNING' | 'STOPPED'
    this.isBraking = false;
    this.lookAheadDistance = config.lookAheadDistance || 40;
    this.blockedTimer = 0;
    this.honkTimer = 0;
    this.honkMessage = '';
    this.exhaustTimer = 0;
    this.animTimer = 0;
    this.animFrame = 0;

    // Additive Lighting Configuration
    this.headlightRadius = config.headlightRadius || 80;
    this.headlightColor = config.headlightColor || '#fef08a';

    // AABB Collision Hitbox (sub-tile footprint for player & obstacle collisions)
    this.hitbox = config.hitbox || {
      offsetX: 4,
      offsetY: 4,
      width: this.width - 8,
      height: this.height - 8
    };
  }

  get currentSpeed() {
    return this.speed;
  }

  set currentSpeed(val) {
    this.speed = val;
  }

  get currentWaypointIndex() {
    return this.currentWaypointIdx;
  }

  set currentWaypointIndex(val) {
    this.currentWaypointIdx = val;
  }

  get isBlocked() {
    return this.state === 'WAITING' || this.isBraking || this.blockedTimer > 0;
  }

  get honkText() {
    return this.honkMessage;
  }

  /**
   * Resolves authentic German vehicle names
   * @private
   */
  _getDefaultName(type) {
    switch (type) {
      case 'taxi': return 'Elfenbein-Taxi';
      case 'police': return 'Polizeiwagen';
      case 'bus': return 'Stadtbus (Linie 100)';
      case 'van': return 'Deutsche Post Lieferwagen';
      case 'sports': return 'Sportwagen (Rot)';
      case 'compact': return 'Kompaktwagen (Silber)';
      case 'truck': return 'Liefer-LKW';
      case 'sedan':
      default: return 'Limousine (Dunkelblau)';
    }
  }

  /**
   * Computes world-space axis-aligned collision bounding box
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  getHitbox() {
    return {
      x: this.x + this.hitbox.offsetX,
      y: this.y + this.hitbox.offsetY,
      width: this.hitbox.width,
      height: this.hitbox.height
    };
  }

  /**
   * Generates a forward sensor bounding box projected in front of the vehicle
   * to detect leading vehicles, players, and pedestrians in the road lane.
   * 
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  getForwardSensorBox() {
    const dist = this.lookAheadDistance;
    const hb = this.getHitbox();

    switch (this.facing) {
      case 'right':
        return {
          x: hb.x + hb.width,
          y: hb.y - 2,
          width: dist,
          height: hb.height + 4
        };
      case 'left':
        return {
          x: hb.x - dist,
          y: hb.y - 2,
          width: dist,
          height: hb.height + 4
        };
      case 'down':
        return {
          x: hb.x - 2,
          y: hb.y + hb.height,
          width: hb.width + 4,
          height: dist
        };
      case 'up':
      default:
        return {
          x: hb.x - 2,
          y: hb.y - dist,
          width: hb.width + 4,
          height: dist
        };
    }
  }

  /**
   * Helper AABB intersection check
   * @private
   */
  _intersects(rectA, rectB) {
    if (!rectA || !rectB) return false;
    return (
      rectA.x < rectB.x + rectB.width &&
      rectA.x + rectA.width > rectB.x &&
      rectA.y < rectB.y + rectB.height &&
      rectA.y + rectA.height > rectB.y
    );
  }

  /**
   * Advances physics, waypoint routing, forward collision avoidance, and animations.
   * 
   * @param {number} dt - Delta time in seconds
   * @param {Object} [collision] - Map CollisionEngine
   * @param {Object} [player] - Player entity state { x, y, hitbox }
   * @param {Array<VehicleEntity>} [vehicles=[]] - Other active vehicles
   * @param {Array<Object>} [pedestrians=[]] - Active crowd pedestrians
   * @param {Object} [particleSystem=null] - Ambient particle pool
   */
  update(dt, collision = null, player = null, vehicles = [], pedestrians = [], particleSystem = null) {
    const clampedDt = Math.min(Math.max(0, dt), 0.1);
    if (clampedDt <= 0) return;

    this.animTimer += clampedDt;

    // -------------------------------------------------------------------------
    // 1. Waypoint Navigation & Route Traversal
    // -------------------------------------------------------------------------
    if (this.waypoints.length > 0) {
      const targetWp = this.waypoints[this.currentWaypointIdx];
      if (targetWp) {
        const targetX = targetWp.x ?? targetWp[0] ?? this.x;
        const targetY = targetWp.y ?? targetWp[1] ?? this.y;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.hypot(dx, dy);

        // When reaching current waypoint radius (within 12 px), advance to next
        if (dist <= 12) {
          if (targetWp.facing) {
            this.facing = targetWp.facing;
          }
          if (typeof targetWp.speed === 'number') {
            this.maxSpeed = targetWp.speed;
          }

          if (this.currentWaypointIdx < this.waypoints.length - 1) {
            this.currentWaypointIdx++;
          } else if (this.loopRoute) {
            this.currentWaypointIdx = 0;
          }
        } else {
          // Orient vehicle towards target waypoint if dominant delta exists
          if (Math.abs(dx) > Math.abs(dy) + 4) {
            this.facing = dx > 0 ? 'right' : 'left';
          } else if (Math.abs(dy) > Math.abs(dx) + 4) {
            this.facing = dy > 0 ? 'down' : 'up';
          }
        }
      }
    }

    // -------------------------------------------------------------------------
    // 2. Forward Sensor Obstacle Detection (Lead Cars, Player, Pedestrians)
    // -------------------------------------------------------------------------
    const sensor = this.getForwardSensorBox();
    let isBlocked = false;

    // 2A. Check other vehicles ahead
    if (Array.isArray(vehicles)) {
      for (const other of vehicles) {
        if (!other || other.id === this.id) continue;
        const otherBox = typeof other.getHitbox === 'function' ? other.getHitbox() : other;
        if (this._intersects(sensor, otherBox)) {
          isBlocked = true;
          break;
        }
      }
    }

    // 2B. Check player ahead in lane or crosswalk
    if (player && !isBlocked) {
      const playerHitbox = {
        x: player.x + (player.hitbox?.offsetX ?? 6),
        y: player.y + (player.hitbox?.offsetY ?? 18),
        width: player.hitbox?.width ?? 20,
        height: player.hitbox?.height ?? 14
      };
      if (this._intersects(sensor, playerHitbox)) {
        isBlocked = true;
      }
    }

    // 2C. Check crowd pedestrians in front
    if (Array.isArray(pedestrians) && !isBlocked) {
      for (const ped of pedestrians) {
        if (!ped) continue;
        const pedBox = ped.getHitbox ? ped.getHitbox() : {
          x: ped.x + 6,
          y: ped.y + 18,
          width: 20,
          height: 14
        };
        if (this._intersects(sensor, pedBox)) {
          isBlocked = true;
          break;
        }
      }
    }

    // -------------------------------------------------------------------------
    // 3. Speed Integration & Braking State Machine
    // -------------------------------------------------------------------------
    if (isBlocked) {
      this.targetSpeed = 0;
      this.isBraking = true;
      this.state = 'WAITING';
      this.blockedTimer += clampedDt;

      // Authentic German Honking when blocked for >= 1.0 seconds
      if (this.blockedTimer >= 1.0 && this.honkTimer <= 0) {
        this.honkTimer = 2.0;
        const phrases = ['Hup! Hup!', 'Achtung!', 'Tut-tut!', 'Vorsicht!', 'Platz da!', 'Bitte weiterfahren!'];
        this.honkMessage = phrases[Math.floor(Math.random() * phrases.length)];
      }
    } else {
      this.targetSpeed = this.maxSpeed;
      this.isBraking = false;
      this.state = 'CRUISING';
      this.blockedTimer = 0;
    }

    // Smooth Acceleration and Deceleration curves
    if (this.speed < this.targetSpeed) {
      this.speed = Math.min(this.targetSpeed, this.speed + this.acceleration * clampedDt);
    } else if (this.speed > this.targetSpeed) {
      this.speed = Math.max(this.targetSpeed, this.speed - this.deceleration * clampedDt);
    }

    // Compute directional velocity vectors
    switch (this.facing) {
      case 'right':
        this.vx = this.speed;
        this.vy = 0;
        break;
      case 'left':
        this.vx = -this.speed;
        this.vy = 0;
        break;
      case 'down':
        this.vx = 0;
        this.vy = this.speed;
        break;
      case 'up':
      default:
        this.vx = 0;
        this.vy = -this.speed;
        break;
    }

    // Update World Position
    this.x += this.vx * clampedDt;
    this.y += this.vy * clampedDt;

    // Animation frame progression (Drive frame 0 vs 2, or Brake frame 1)
    if (this.isBraking || this.speed < 5) {
      this.animFrame = 1;
    } else {
      const cycle = Math.floor(this.animTimer / 0.15) % 2;
      this.animFrame = cycle === 0 ? 0 : 2;
    }

    // -------------------------------------------------------------------------
    // 4. Honk Speech Bubble Timer Countdown
    // -------------------------------------------------------------------------
    if (this.honkTimer > 0) {
      this.honkTimer -= clampedDt;
      if (this.honkTimer <= 0) {
        this.honkMessage = '';
      }
    }

    // -------------------------------------------------------------------------
    // 5. Tailpipe Exhaust Smoke Particle Emission
    // -------------------------------------------------------------------------
    if (particleSystem && this.speed > 5) {
      this.exhaustTimer += clampedDt;
      if (this.exhaustTimer >= 0.12) {
        this.exhaustTimer = 0;
        const pipe = this.getTailpipePosition();
        particleSystem.spawn({
          type: 'smoke',
          x: pipe.x,
          y: pipe.y,
          vx: (Math.random() - 0.5) * 8 - (this.vx * 0.1),
          vy: (Math.random() - 0.5) * 8 - (this.vy * 0.1) - 10,
          life: 0.8 + Math.random() * 0.4,
          size: 2.5,
          color: '#cbd5e1',
          alpha: 0.45
        });
      }
    }
  }

  /**
   * Calculates tailpipe coordinate for exhaust smoke emission
   * @returns {{ x: number, y: number, tailX: number, tailY: number }}
   */
  getTailpipePosition() {
    let tailX = this.x;
    let tailY = this.y;

    switch (this.facing) {
      case 'right':
        tailX = this.x + 2;
        tailY = this.y + this.height - 8;
        break;
      case 'left':
        tailX = this.x + this.width - 2;
        tailY = this.y + this.height - 8;
        break;
      case 'down':
        tailX = this.x + (this.width / 2) - 4;
        tailY = this.y + 4;
        break;
      case 'up':
      default:
        tailX = this.x + (this.width / 2) - 4;
        tailY = this.y + this.height - 2;
        break;
    }

    return { x: tailX, y: tailY, tailX, tailY };
  }

  /**
   * Computes headlight cone origin and geometry for additive lighting overlay
   * @returns {{ x: number, y: number, radius: number, color: string, facing: string }}
   */
  getHeadlightData() {
    let beamX = this.x + this.width / 2;
    let beamY = this.y + this.height / 2;

    switch (this.facing) {
      case 'right':
        beamX = this.x + this.width;
        beamY = this.y + this.height / 2;
        break;
      case 'left':
        beamX = this.x;
        beamY = this.y + this.height / 2;
        break;
      case 'down':
        beamX = this.x + this.width / 2;
        beamY = this.y + this.height;
        break;
      case 'up':
      default:
        beamX = this.x + this.width / 2;
        beamY = this.y;
        break;
    }

    return {
      x: beamX,
      y: beamY,
      radius: this.headlightRadius,
      color: this.headlightColor,
      facing: this.facing
    };
  }

  /**
   * Renders the vehicle drop shadow, directional sprite, brake indicators, and speech bubbles.
   * 
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} camera
   * @param {Object} [atlas]
   */
  render(ctx, camera, atlas = null) {
    if (!ctx) return;

    if (!camera.isVisible(this.x - 20, this.y - 20, this.width + 40, this.height + 40)) {
      return;
    }

    const { sx, sy } = camera.worldToScreen(this.x, this.y);

    // 1. Render Drop Shadow
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    const shadowCenterX = sx + this.width / 2;
    const shadowCenterY = sy + this.height - 3;
    const radiusX = (this.width / 2) + 2;
    const radiusY = 6;

    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(shadowCenterX, shadowCenterY, radiusX, radiusY, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(shadowCenterX, shadowCenterY, radiusX, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();

    // 2. Render Procedural Vehicle Sprite
    if (atlas && atlas.canvas && !atlas.isHeadless) {
      const src = getVehicleSourceRect(this.type, this.facing, this.animFrame);
      ctx.drawImage(
        atlas.canvas,
        src.sx,
        src.sy,
        src.sw,
        src.sh,
        sx,
        sy,
        this.width,
        this.height
      );
    } else {
      // Fallback procedural box for headless tests
      ctx.save();
      ctx.fillStyle = this.color || '#3b82f6';
      ctx.fillRect(sx, sy, this.width, this.height);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx + 4, sy + 4, this.width - 8, this.height - 8);
      ctx.restore();
    }

    // 3. Render Honking Speech Bubble Alert
    if (this.honkTimer > 0 && this.honkMessage && ctx.fillText) {
      ctx.save();
      const bubbleW = Math.max(64, this.honkMessage.length * 7 + 12);
      const bubbleH = 20;
      const bubbleX = sx + (this.width / 2) - (bubbleW / 2);
      const bubbleY = sy - bubbleH - 6;

      ctx.fillStyle = 'rgba(239, 68, 68, 0.95)'; // Alert red
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;

      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);
        ctx.strokeRect(bubbleX, bubbleY, bubbleW, bubbleH);
      }

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.honkMessage, sx + (this.width / 2), bubbleY + 14);
      ctx.restore();
    }
  }
}

// Alias export for compatibility
export const CarEntity = VehicleEntity;
