/**
 * German Learning RPG MVP - 2D Spatial & AABB Collision Engine
 * 
 * Provides sub-tile footstep bounding box collision detection, axis-separated
 * slide movement resolution, delta-time anti-tunneling clamps, NPC footprint
 * collision testing, proximity queries, and 100% BFS reachability validation.
 */

import { TILE_SIZE, isSolid } from './tile-registry.js';

export const DEFAULT_HITBOX = {
  offsetX: 6,
  offsetY: 18,
  width: 20,
  height: 14
};

/**
 * Full BFS Reachability Validator across the world tilemap.
 * Ensures unblocked pathways connecting player spawn to all NPCs, doors, and landmarks.
 * 
 * @param {Object} mapData - The active map data object
 * @param {{ x: number, y: number }} [spawnPoint] - Optional spawn override
 * @param {Array<{ x: number, y: number, name?: string, id?: string }>} [targets] - Target locations to verify
 * @returns {{ reachable: boolean, totalWalkable: number, totalReached: number, unreachableTargets: Array, unreachableTiles: Array }}
 */
export function validateReachability(mapData, spawnPoint = null, targets = null) {
  if (!mapData || !mapData.layers) {
    return { reachable: false, totalWalkable: 0, totalReached: 0, unreachableTargets: [], unreachableTiles: [] };
  }

  const { cols, rows } = mapData;
  const tileSize = mapData.tileSize || TILE_SIZE;
  const collisionEngine = new CollisionEngine(mapData);

  const spawn = spawnPoint || mapData.spawn || { x: 160, y: 672 };
  const spawnCol = Math.floor(spawn.x / tileSize);
  const spawnRow = Math.floor(spawn.y / tileSize);

  if (collisionEngine.isTileSolid(spawnCol, spawnRow)) {
    return {
      reachable: false,
      totalWalkable: 0,
      totalReached: 0,
      unreachableTargets: targets || mapData.npcs || [],
      unreachableTiles: [{ col: spawnCol, row: spawnRow }]
    };
  }

  // 1. BFS Flood Fill from Player Spawn
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue = [{ c: spawnCol, r: spawnRow }];
  visited[spawnRow][spawnCol] = true;
  let totalReached = 0;

  const directions = [
    { dc: 1, dr: 0 },
    { dc: -1, dr: 0 },
    { dc: 0, dr: 1 },
    { dc: 0, dr: -1 }
  ];

  while (queue.length > 0) {
    const { c, r } = queue.shift();
    totalReached++;

    for (const { dc, dr } of directions) {
      const nc = c + dc;
      const nr = r + dr;

      if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
        if (!visited[nr][nc] && !collisionEngine.isTileSolid(nc, nr)) {
          visited[nr][nc] = true;
          queue.push({ c: nc, r: nr });
        }
      }
    }
  }

  // 2. Count total walkable (non-solid) tiles and collect unreachable islands
  let totalWalkable = 0;
  const unreachableTiles = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!collisionEngine.isTileSolid(c, r)) {
        totalWalkable++;
        if (!visited[r][c]) {
          unreachableTiles.push({ col: c, row: r });
        }
      }
    }
  }

  // 3. Verify Reachability for All Targets (or Map NPCs)
  const targetList = targets || mapData.npcs || [];
  const unreachableTargets = [];

  for (const target of targetList) {
    const rawX = (typeof target.x === 'number')
      ? target.x
      : (typeof target.exteriorX === 'number'
        ? target.exteriorX
        : (typeof target.worldX === 'number'
          ? target.worldX
          : ((target.exteriorCol ?? target.tileCol ?? target.col ?? 0) * tileSize)));

    const rawY = (typeof target.y === 'number')
      ? target.y
      : (typeof target.exteriorY === 'number'
        ? target.exteriorY
        : (typeof target.worldY === 'number'
          ? target.worldY
          : ((target.exteriorRow ?? target.tileRow ?? target.row ?? 0) * tileSize)));

    const tCol = Math.floor(rawX / tileSize);
    const tRow = Math.floor(rawY / tileSize);

    const checkCoords = [
      { c: tCol, r: tRow },
      { c: tCol, r: tRow - 1 },
      { c: tCol, r: tRow + 1 },
      { c: tCol - 1, r: tRow },
      { c: tCol + 1, r: tRow }
    ];

    const isReachable = checkCoords.some(coord => {
      if (coord.c >= 0 && coord.c < cols && coord.r >= 0 && coord.r < rows) {
        return visited[coord.r][coord.c];
      }
      return false;
    });

    if (!isReachable) {
      unreachableTargets.push(target);
    }
  }

  return {
    reachable: unreachableTargets.length === 0 && unreachableTiles.length === 0,
    totalWalkable,
    totalReached,
    unreachableTargets,
    unreachableTiles
  };
}

export class CollisionEngine {
  /**
   * @param {Object} mapData - The active map data object with layers and dimensions
   * @param {Object} [tileRegistry] - Optional tile registry override
   */
  constructor(mapData, tileRegistry = null) {
    this.mapData = mapData;
    this.tileRegistry = tileRegistry;
    this.tileSize = (mapData && mapData.tileSize) || TILE_SIZE;
  }

  /**
   * Checks whether a tile at grid coordinates (col, row) is solid.
   * Out-of-bounds coordinates are always treated as solid boundaries.
   * 
   * @param {number} col - Column index (0 .. cols-1)
   * @param {number} row - Row index (0 .. rows-1)
   * @returns {boolean}
   */
  isTileSolid(col, row) {
    if (!this.mapData || !this.mapData.layers) {
      return true;
    }

    const { cols, rows, layers } = this.mapData;

    // Out-of-bounds is impenetrable
    if (col < 0 || col >= cols || row < 0 || row >= rows) {
      return true;
    }

    // Check Obstacle Layer (Layer 1)
    if (layers.obstacle && layers.obstacle[row]) {
      const obstacleId = layers.obstacle[row][col];
      if (obstacleId && isSolid(obstacleId)) {
        return true;
      }
    }

    // Check Ground Layer (Layer 0, e.g. Deep Water)
    if (layers.ground && layers.ground[row]) {
      const groundId = layers.ground[row][col];
      if (groundId && isSolid(groundId)) {
        return true;
      }
    }

    return false;
  }

  /**
   * Alias for isTileSolid.
   * @param {number} col
   * @param {number} row
   * @returns {boolean}
   */
  isSolid(col, row) {
    return this.isTileSolid(col, row);
  }

  /**
   * Checks if an arbitrary world-space bounding box overlaps any solid map tile.
   * 
   * @param {number} boxX - Bounding box left in pixels
   * @param {number} boxY - Bounding box top in pixels
   * @param {number} boxW - Bounding box width in pixels
   * @param {number} boxH - Bounding box height in pixels
   * @returns {boolean}
   */
  isRectSolid(boxX, boxY, boxW, boxH) {
    if (boxW <= 0 || boxH <= 0) {
      return false;
    }

    const minCol = Math.floor(boxX / this.tileSize);
    const maxCol = Math.floor((boxX + boxW - 0.0001) / this.tileSize);
    const minRow = Math.floor(boxY / this.tileSize);
    const maxRow = Math.floor((boxY + boxH - 0.0001) / this.tileSize);

    for (let r = minRow; r <= maxRow; r++) {
      for (let c = minCol; c <= maxCol; c++) {
        if (this.isTileSolid(c, r)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Alias for isRectSolid.
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @returns {boolean}
   */
  isSolidWorld(x, y, width, height) {
    return this.isRectSolid(x, y, width, height);
  }

  /**
   * Checks if an arbitrary bounding box overlaps with any solid NPC footprint.
   * 
   * @param {number} boxX
   * @param {number} boxY
   * @param {number} boxW
   * @param {number} boxH
   * @param {Array} npcs - Array of NPC entities or configs
   * @param {string} [ignoreNpcId=null] - Optional NPC ID to exclude
   * @returns {boolean}
   */
  checkNpcCollision(boxX, boxY, boxW, boxH, npcs = [], ignoreNpcId = null) {
    if (!Array.isArray(npcs) || npcs.length === 0) {
      return false;
    }

    for (const npc of npcs) {
      if (npc.id === ignoreNpcId) continue;

      const npcHitbox = npc.hitbox || DEFAULT_HITBOX;
      const npcBoxX = npc.x + (npcHitbox.offsetX ?? DEFAULT_HITBOX.offsetX);
      const npcBoxY = npc.y + (npcHitbox.offsetY ?? DEFAULT_HITBOX.offsetY);
      const npcBoxW = npcHitbox.width ?? DEFAULT_HITBOX.width;
      const npcBoxH = npcHitbox.height ?? DEFAULT_HITBOX.height;

      // Standard AABB Intersection
      if (
        boxX < npcBoxX + npcBoxW &&
        boxX + boxW > npcBoxX &&
        boxY < npcBoxY + npcBoxH &&
        boxY + boxH > npcBoxY
      ) {
        return true;
      }
    }

    return false;
  }

  /**
   * Checks if an arbitrary bounding box overlaps with any solid vehicle footprint.
   * 
   * @param {number} boxX
   * @param {number} boxY
   * @param {number} boxW
   * @param {number} boxH
   * @param {Array} vehicles - Array of Vehicle entities
   * @returns {boolean}
   */
  checkVehicleCollision(boxX, boxY, boxW, boxH, vehicles = []) {
    if (!Array.isArray(vehicles) || vehicles.length === 0) {
      return false;
    }

    for (const vehicle of vehicles) {
      if (!vehicle) continue;

      const vehBox = typeof vehicle.getHitbox === 'function' ? vehicle.getHitbox() : {
        x: vehicle.x + 4,
        y: vehicle.y + 4,
        width: (vehicle.width || 48) - 8,
        height: (vehicle.height || 32) - 8
      };

      if (
        boxX < vehBox.x + vehBox.width &&
        boxX + boxW > vehBox.x &&
        boxY < vehBox.y + vehBox.height &&
        boxY + boxH > vehBox.y
      ) {
        return true;
      }
    }

    return false;
  }

  /**
   * Axis-separated movement resolution with independent X and Y collision checking.
   * Enables smooth diagonal wall sliding without sticking on boundaries.
   * 
   * @param {number} currentX - Player world X position
   * @param {number} currentY - Player world Y position
   * @param {number} vx - Horizontal velocity in px/sec
   * @param {number} vy - Vertical velocity in px/sec
   * @param {number} dt - Delta time in seconds (clamped to <= 0.1s)
   * @param {Object} [hitbox] - Footstep hitbox definition
   * @param {Array} [npcs] - Array of solid NPCs in the world
   * @param {Array} [vehicles] - Array of solid vehicles in the world
   * @returns {{ x: number, y: number, vx: number, vy: number, collidedX: boolean, collidedY: boolean }}
   */
  resolveMovement(currentX, currentY, vx, vy, dt, hitbox = null, npcs = [], vehicles = []) {
    const hb = hitbox || DEFAULT_HITBOX;
    const clampedDt = Math.min(Math.max(0, dt), 0.1);

    const worldW = (this.mapData && this.mapData.widthInPixels) || (72 * this.tileSize);
    const worldH = (this.mapData && this.mapData.heightInPixels) || (56 * this.tileSize);

    let resolvedX = currentX;
    let resolvedY = currentY;
    let collidedX = false;
    let collidedY = false;

    // -------------------------------------------------------------------------
    // 1. Resolve Horizontal (X-Axis) Movement
    // -------------------------------------------------------------------------
    if (vx !== 0) {
      const targetX = currentX + vx * clampedDt;
      // World boundary clamping for footstep box
      const minX = -hb.offsetX;
      const maxX = worldW - hb.offsetX - hb.width;
      const clampedTargetX = Math.max(minX, Math.min(maxX, targetX));

      const boxX = clampedTargetX + hb.offsetX;
      const boxY = currentY + hb.offsetY;

      const hitTile = this.isRectSolid(boxX, boxY, hb.width, hb.height);
      const hitNpc = this.checkNpcCollision(boxX, boxY, hb.width, hb.height, npcs);
      const hitVehicle = this.checkVehicleCollision(boxX, boxY, hb.width, hb.height, vehicles);

      if (hitTile || hitNpc || hitVehicle || clampedTargetX !== targetX) {
        collidedX = true;
        resolvedX = currentX;
      } else {
        resolvedX = clampedTargetX;
      }
    }

    // -------------------------------------------------------------------------
    // 2. Resolve Vertical (Y-Axis) Movement
    // -------------------------------------------------------------------------
    if (vy !== 0) {
      const targetY = currentY + vy * clampedDt;
      // World boundary clamping for footstep box
      const minY = -hb.offsetY;
      const maxY = worldH - hb.offsetY - hb.height;
      const clampedTargetY = Math.max(minY, Math.min(maxY, targetY));

      const boxX = resolvedX + hb.offsetX;
      const boxY = clampedTargetY + hb.offsetY;

      const hitTile = this.isRectSolid(boxX, boxY, hb.width, hb.height);
      const hitNpc = this.checkNpcCollision(boxX, boxY, hb.width, hb.height, npcs);
      const hitVehicle = this.checkVehicleCollision(boxX, boxY, hb.width, hb.height, vehicles);

      if (hitTile || hitNpc || hitVehicle || clampedTargetY !== targetY) {
        collidedY = true;
        resolvedY = currentY;
      } else {
        resolvedY = clampedTargetY;
      }
    }

    return {
      x: resolvedX,
      y: resolvedY,
      vx: collidedX ? 0 : vx,
      vy: collidedY ? 0 : vy,
      collidedX,
      collidedY
    };
  }

  /**
   * Calculates Euclidean distance between two actor centers and checks proximity.
   * 
   * @param {{ x: number, y: number, width?: number, height?: number }} actorA
   * @param {{ x: number, y: number, width?: number, height?: number }} actorB
   * @param {number} [radius=44]
   * @returns {boolean}
   */
  checkProximity(actorA, actorB, radius = 44) {
    if (!actorA || !actorB) return false;
    const ax = actorA.x + (actorA.width ? actorA.width / 2 : 16);
    const ay = actorA.y + (actorA.height ? actorA.height / 2 : 16);
    const bx = actorB.x + (actorB.width ? actorB.width / 2 : 16);
    const by = actorB.y + (actorB.height ? actorB.height / 2 : 16);

    const dist = Math.hypot(ax - bx, ay - by);
    return dist <= radius;
  }

  /**
   * Finds the closest NPC within proximity radius from a position.
   * 
   * @param {{ x: number, y: number }} position
   * @param {Array} npcs
   * @param {number} [radius=44]
   * @returns {Object|null}
   */
  getClosestNpc(position, npcs = [], radius = 44) {
    if (!position || !Array.isArray(npcs) || npcs.length === 0) {
      return null;
    }

    let closestNpc = null;
    let minDistance = Infinity;

    const px = position.x + 16;
    const py = position.y + 16;

    for (const npc of npcs) {
      const nx = npc.x + 16;
      const ny = npc.y + 16;
      const dist = Math.hypot(px - nx, py - ny);
      const effectiveRadius = npc.interactionRadius || radius;

      if (dist <= effectiveRadius && dist < minDistance) {
        minDistance = dist;
        closestNpc = npc;
      }
    }

    return closestNpc;
  }

  /**
   * Finds the closest crowd pedestrian within proximity radius.
   * 
   * @param {{ x: number, y: number }} position
   * @param {Array} crowd
   * @param {number} [radius=44]
   * @returns {Object|null}
   */
  getClosestCrowd(position, crowd = [], radius = 44) {
    if (!position || !Array.isArray(crowd) || crowd.length === 0) {
      return null;
    }

    let closestCrowd = null;
    let minDistance = Infinity;

    const px = position.x + 16;
    const py = position.y + 16;

    for (const ped of crowd) {
      const nx = ped.x + 16;
      const ny = ped.y + 16;
      const dist = Math.hypot(px - nx, py - ny);
      const effectiveRadius = ped.interactionRadius || radius;

      if (dist <= effectiveRadius && dist < minDistance) {
        minDistance = dist;
        closestCrowd = ped;
      }
    }

    return closestCrowd;
  }

  /**
   * Finds the closest vehicle within proximity radius.
   * 
   * @param {{ x: number, y: number }} position
   * @param {Array} vehicles
   * @param {number} [radius=64]
   * @returns {Object|null}
   */
  getClosestVehicle(position, vehicles = [], radius = 64) {
    if (!position || !Array.isArray(vehicles) || vehicles.length === 0) {
      return null;
    }

    let closestVeh = null;
    let minDistance = Infinity;

    const px = position.x + 16;
    const py = position.y + 16;

    for (const veh of vehicles) {
      const vx = veh.x + (veh.width || 48) / 2;
      const vy = veh.y + (veh.height || 32) / 2;
      const dist = Math.hypot(px - vx, py - vy);

      if (dist <= radius && dist < minDistance) {
        minDistance = dist;
        closestVeh = veh;
      }
    }

    return closestVeh;
  }

  /**
   * Validates BFS reachability on this collision engine instance.
   * @param {{ x: number, y: number }} [spawnPoint]
   * @param {Array} [targets]
   * @returns {Object}
   */
  validateReachability(spawnPoint = null, targets = null) {
    return validateReachability(this.mapData, spawnPoint, targets);
  }
}
