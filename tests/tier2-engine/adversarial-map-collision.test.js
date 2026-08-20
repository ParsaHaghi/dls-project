/**
 * Tier 2 Engine Tests: Adversarial & Stress Testing for Map Collision and Physics
 * 
 * Verifies that the CollisionEngine and MapEngine are completely resilient against
 * boundary penetration, extreme delta-time spikes (anti-tunneling), NaN coordinates,
 * high-velocity impulses, and rapid multi-modal input contention.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultMapData, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { MapEngine } from '../../src/map/map-engine.js';

describe('Tier 2: Adversarial Map Collision & Physics Stress Tests', () => {
  let mapData;
  let collision;
  let engine;

  beforeEach(() => {
    mapData = createDefaultMapData();
    collision = new CollisionEngine(mapData);
    engine = new MapEngine({ mapData });
  });

  test('TC240: World boundary clamping under extreme velocities (Anti-Tunneling)', () => {
    const worldW = mapData.widthInPixels || WORLD_WIDTH;
    const worldH = mapData.heightInPixels || WORLD_HEIGHT;

    // Attempt to fling player beyond top-left boundary (-5000, -5000)
    const resultTopLeft = collision.resolveMovement(10, 10, -5000, -5000, 0.1);
    assert.ok(resultTopLeft.x >= 0, `X (${resultTopLeft.x}) must not be negative`);
    assert.ok(resultTopLeft.y >= 0, `Y (${resultTopLeft.y}) must not be negative`);

    // Attempt to fling player beyond bottom-right boundary (100000, 100000)
    const resultBottomRight = collision.resolveMovement(worldW - 50, worldH - 50, 100000, 100000, 0.1);
    const maxAllowedX = worldW - DEFAULT_HITBOX.offsetX - DEFAULT_HITBOX.width;
    const maxAllowedY = worldH - DEFAULT_HITBOX.offsetY - DEFAULT_HITBOX.height;

    assert.ok(resultBottomRight.x <= maxAllowedX, `X (${resultBottomRight.x}) must not exceed ${maxAllowedX}`);
    assert.ok(resultBottomRight.y <= maxAllowedY, `Y (${resultBottomRight.y}) must not exceed ${maxAllowedY}`);
  });

  test('TC241: Extreme, negative, and zero delta-time robustness', () => {
    const startX = 512;
    const startY = 416;

    // Zero delta time: should produce zero displacement
    const zeroDt = collision.resolveMovement(startX, startY, 120, 120, 0);
    assert.equal(zeroDt.x, startX);
    assert.equal(zeroDt.y, startY);

    // Negative delta time: should be sanitized to 0
    const negDt = collision.resolveMovement(startX, startY, 120, 120, -0.5);
    assert.equal(negDt.x, startX);
    assert.equal(negDt.y, startY);

    // Massive delta time spike (e.g., 60 seconds from tab sleep): must be capped to 0.1s
    const spikeDt = collision.resolveMovement(startX, startY, 120, 0, 60);
    const maxDisplacement = 120 * 0.1; // 12px max
    assert.ok(spikeDt.x <= startX + maxDisplacement + 0.01, `Displacement (${spikeDt.x - startX}) must be capped`);
  });

  test('TC242: Corner walking and 45-degree acute angle sliding', () => {
    engine.setPlayerPosition(560, 416, 'up');

    // Walk diagonally directly into the corner
    for (let i = 0; i < 20; i++) {
      engine.update(0.05, { x: 1, y: -1 });
    }

    const pos = engine.getPlayerPosition();
    assert.ok(Number.isFinite(pos.x), 'Position X must remain finite');
    assert.ok(Number.isFinite(pos.y), 'Position Y must remain finite');
    assert.ok(!isNaN(pos.x));
    assert.ok(!isNaN(pos.y));
  });

  test('TC243: Crowded solid NPC cluster collision prevents trapping and tunneling', () => {
    const crowdedNpcs = [
      { id: 'npc_north', x: 500, y: 488 },
      { id: 'npc_south', x: 500, y: 512 },
      { id: 'npc_east', x: 514, y: 500 },
      { id: 'npc_west', x: 486, y: 500 }
    ];

    // Try moving towards North NPC
    const hitNorth = collision.resolveMovement(500, 500, 0, -120, 0.05, DEFAULT_HITBOX, crowdedNpcs);
    assert.equal(hitNorth.collidedY, true, 'North NPC footprint must block vertical movement');
    assert.equal(hitNorth.y, 500, 'Must not penetrate North NPC');

    // Try moving towards East NPC
    const hitEast = collision.resolveMovement(500, 500, 120, 0, 0.05, DEFAULT_HITBOX, crowdedNpcs);
    assert.equal(hitEast.collidedX, true, 'East NPC footprint must block horizontal movement');
    assert.equal(hitEast.x, 500, 'Must not penetrate East NPC');
  });

  test('TC244: Sanitization of corrupted, NaN, or non-finite position calls', () => {
    engine.setPlayerPosition(NaN, 500);
    let pos = engine.getPlayerPosition();
    assert.ok(!isNaN(pos.x) && !isNaN(pos.y), 'NaN coordinates must be sanitized');

    engine.setPlayerPosition(Infinity, -Infinity);
    pos = engine.getPlayerPosition();
    assert.ok(Number.isFinite(pos.x) && Number.isFinite(pos.y));
  });

  test('TC245: Rapid input contention and waypoint cancellation', () => {
    engine.setPlayerPosition(512, 416);

    // 1. Activate mouse waypoint
    engine.setDestination(800, 800);
    assert.equal(engine.destination.active, true);

    // 2. Immediate keyboard input cancels waypoint
    engine.update(0.05, { x: -1, y: 0 });
    assert.equal(engine.destination.active, false, 'Keyboard input must cancel active waypoint');
    assert.equal(engine.getPlayerPosition().direction, 'left');
  });
});
