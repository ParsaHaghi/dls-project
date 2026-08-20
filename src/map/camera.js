/**
 * German Learning RPG MVP - 2D Viewport & Camera Engine
 * 
 * Provides smooth linear interpolation (lerp) tracking of the player entity,
 * strict world boundary clamping (eliminating black void borders), world-to-screen
 * coordinate transforms, and frustum culling tile range calculations.
 */

import { WORLD_WIDTH, WORLD_HEIGHT } from './map-data.js';

export const DEFAULT_VIEWPORT_WIDTH = 640;
export const DEFAULT_VIEWPORT_HEIGHT = 480;
export const DEFAULT_LERP_SPEED = 0.12;

export class Camera {
  /**
   * @param {number} [viewportWidth=640] - Logical camera width in pixels
   * @param {number} [viewportHeight=480] - Logical camera height in pixels
   * @param {number} [worldWidth=1152] - Total world width in pixels
   * @param {number} [worldHeight=896] - Total world height in pixels
   * @param {number} [lerpSpeed=0.12] - Interpolation speed factor (0.01 - 1.0)
   */
  constructor(
    viewportWidth = DEFAULT_VIEWPORT_WIDTH,
    viewportHeight = DEFAULT_VIEWPORT_HEIGHT,
    worldWidth = WORLD_WIDTH,
    worldHeight = WORLD_HEIGHT,
    lerpSpeed = DEFAULT_LERP_SPEED
  ) {
    this.viewportWidth = Math.max(1, viewportWidth);
    this.viewportHeight = Math.max(1, viewportHeight);
    this.worldWidth = Math.max(1, worldWidth);
    this.worldHeight = Math.max(1, worldHeight);
    this.lerpSpeed = Math.min(1, Math.max(0.01, lerpSpeed));

    // Camera offset in world pixels (top-left of viewport)
    this.x = 0;
    this.y = 0;
  }

  /**
   * Smoothly lerps or immediately centers the camera onto target coordinates.
   * Uses delta-time exponential decay (1 - exp(-12 * dt)) for frame-rate-independent smoothing.
   * Clamps camera so the viewport never shows area outside the map boundary.
   * 
   * @param {number} targetCenterX - World X coordinate of target center
   * @param {number} targetCenterY - World Y coordinate of target center
   * @param {number|boolean} [dtOrInstant=false] - Delta time in seconds, or boolean for instant follow
   * @param {boolean} [maybeInstant=false] - If true, teleports immediately without lerp
   */
  follow(targetCenterX, targetCenterY, dtOrInstant = false, maybeInstant = false) {
    let dt = null;
    let instant = false;

    if (typeof dtOrInstant === 'boolean') {
      instant = dtOrInstant;
    } else if (typeof dtOrInstant === 'number') {
      dt = dtOrInstant;
      instant = Boolean(maybeInstant);
    }

    const desiredX = targetCenterX - this.viewportWidth / 2;
    const desiredY = targetCenterY - this.viewportHeight / 2;

    const maxCamX = Math.max(0, this.worldWidth - this.viewportWidth);
    const maxCamY = Math.max(0, this.worldHeight - this.viewportHeight);

    const clampedTargetX = Math.max(0, Math.min(maxCamX, desiredX));
    const clampedTargetY = Math.max(0, Math.min(maxCamY, desiredY));

    if (instant) {
      this.x = clampedTargetX;
      this.y = clampedTargetY;
    } else {
      // Exponential decay: factor = 1 - exp(-lambda * dt) with lambda = 12
      // If dt is omitted/null, falls back to this.lerpSpeed for backward compatibility
      const factor = (dt !== null && dt > 0)
        ? (1 - Math.exp(-12 * dt))
        : this.lerpSpeed;

      this.x += (clampedTargetX - this.x) * factor;
      this.y += (clampedTargetY - this.y) * factor;

      // Snap micro-jitter
      if (Math.abs(clampedTargetX - this.x) < 0.05) {
        this.x = clampedTargetX;
      }
      if (Math.abs(clampedTargetY - this.y) < 0.05) {
        this.y = clampedTargetY;
      }
    }

    // Strict boundary safety clamp
    this.x = Math.max(0, Math.min(maxCamX, this.x));
    this.y = Math.max(0, Math.min(maxCamY, this.y));
  }

  /**
   * Updates viewport dimensions and re-clamps camera position.
   * @param {number} width
   * @param {number} height
   */
  setViewportSize(width, height) {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
    this.clamp();
  }

  /**
   * Updates total world dimensions and re-clamps camera position.
   * @param {number} width
   * @param {number} height
   */
  setWorldSize(width, height) {
    this.worldWidth = Math.max(1, width);
    this.worldHeight = Math.max(1, height);
    this.clamp();
  }

  /**
   * Re-clamps camera offset within world bounds.
   */
  clamp() {
    const maxCamX = Math.max(0, this.worldWidth - this.viewportWidth);
    const maxCamY = Math.max(0, this.worldHeight - this.viewportHeight);
    this.x = Math.max(0, Math.min(maxCamX, this.x));
    this.y = Math.max(0, Math.min(maxCamY, this.y));
  }

  /**
   * Transforms world-space coordinates to screen-space pixel coordinates.
   * @param {number} worldX
   * @param {number} worldY
   * @returns {{ sx: number, sy: number }}
   */
  worldToScreen(worldX, worldY) {
    return {
      sx: Math.round(worldX - this.x),
      sy: Math.round(worldY - this.y)
    };
  }

  /**
   * Transforms screen-space coordinates to world-space pixel coordinates.
   * @param {number} screenX
   * @param {number} screenY
   * @returns {{ wx: number, wy: number }}
   */
  screenToWorld(screenX, screenY) {
    return {
      wx: screenX + this.x,
      wy: screenY + this.y
    };
  }

  /**
   * Computes the visible grid tile column and row range with 1-tile padding.
   * Used for high-performance frustum culling.
   * 
   * @param {number} [tileSize=32]
   * @returns {{ startCol: number, endCol: number, startRow: number, endRow: number }}
   */
  getVisibleTileRange(tileSize = 32) {
    const maxCols = Math.ceil(this.worldWidth / tileSize);
    const maxRows = Math.ceil(this.worldHeight / tileSize);

    const startCol = Math.max(0, Math.floor(this.x / tileSize) - 1);
    const endCol = Math.min(maxCols - 1, Math.ceil((this.x + this.viewportWidth) / tileSize) + 1);

    const startRow = Math.max(0, Math.floor(this.y / tileSize) - 1);
    const endRow = Math.min(maxRows - 1, Math.ceil((this.y + this.viewportHeight) / tileSize) + 1);

    return {
      startCol,
      endCol,
      startRow,
      endRow
    };
  }

  /**
   * Checks if an entity or bounding box in world space intersects the camera frustum.
   * @param {number} boxX
   * @param {number} boxY
   * @param {number} boxW
   * @param {number} boxH
   * @returns {boolean}
   */
  isVisible(boxX, boxY, boxW, boxH) {
    return (
      boxX + boxW >= this.x &&
      boxX <= this.x + this.viewportWidth &&
      boxY + boxH >= this.y &&
      boxY <= this.y + this.viewportHeight
    );
  }
}
