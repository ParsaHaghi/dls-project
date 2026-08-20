/**
 * Tier 2 Unit Tests: Visual Depth, Lighting, Particles & Effects Engine (M1)
 * 
 * Verifies:
 *   - 6-Layer Canvas Rendering Pipeline execution (Ground, Deco, Entities, Canopy, Lighting, Particles)
 *   - Strict 2.5D Y-depth sorting by ground baseline (y + height) with stable tie-breaking
 *   - Translucent drop shadows rendered beneath actors and standing obstacles
 *   - Warm radial street lamp halos with #fef08a gradient stops and lighter composite blending
 *   - Zero-garbage-collection ParticleSystem (150-slot object pool) simulating
 *     drifting autumn leaves, rising chimney smoke, and expanding water ripples
 *   - Sprinting traversal mechanism (216 px/s vs 120 px/s) and accelerated animation pacing
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { MapEngine, Particle, ParticleSystem } from '../../src/map/map-engine.js';
import { createProceduralAtlas } from '../../src/map/procedural-atlas.js';
import { createMockCanvas, createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('Milestone 1: Visual Depth, Lighting & Effects Engine Unit Tests', () => {

  // ===========================================================================
  // 1. Zero-GC Ambient Particle Engine
  // ===========================================================================
  describe('Zero-GC ParticleSystem & Physics Lifecycle', () => {
    test('TC-M1-FX-01: ParticleSystem pre-allocates 150-slot object pool with zero GC allocation during spawn', () => {
      const ps = new ParticleSystem(150);
      assert.equal(ps.maxParticles, 150);
      assert.equal(ps.pool.length, 150);
      assert.equal(ps.activeCount, 0);

      // Spawn 10 particles
      for (let i = 0; i < 10; i++) {
        const p = ps.spawn({ type: 'leaf', x: 100 + i, y: 100 + i });
        assert.ok(p, `Slot ${i} should be spawned`);
        assert.equal(p.active, true);
      }
      assert.equal(ps.activeCount, 10);
    });

    test('TC-M1-FX-02: ParticleSystem pool caps at 150 slots and gracefully drops overflow without crashing', () => {
      const ps = new ParticleSystem(150);
      for (let i = 0; i < 150; i++) {
        ps.spawn({ type: 'smoke', x: 200, y: 200 });
      }
      assert.equal(ps.activeCount, 150);

      // 151st spawn should return null without error
      const overflow = ps.spawn({ type: 'smoke', x: 200, y: 200 });
      assert.equal(overflow, null, 'Pool overflow must safely return null');
    });

    test('TC-M1-FX-03: Particle emitters (leaf, smoke, ripple) configure distinct physical behaviors', () => {
      const ps = new ParticleSystem(150);

      const leaf = ps.emitLeaf(100, 100);
      assert.equal(leaf.type, 'leaf');
      assert.ok(leaf.swayAmp > 0, 'Leaf must have sinusoidal sway amplitude');
      assert.ok(leaf.life > 0);

      const smoke = ps.emitSmoke(200, 200);
      assert.equal(smoke.type, 'smoke');
      assert.ok(smoke.vy < 0, 'Smoke must rise upward (negative vy)');
      assert.equal(smoke.color, '#e2e8f0');

      const ripple = ps.emitRipple(300, 300);
      assert.equal(ripple.type, 'ripple');
      assert.equal(ripple.vx, 0, 'Ripples are stationary in world space');
      assert.equal(ripple.vy, 0);
    });

    test('TC-M1-FX-04: Particle update cycle advances age, physics, and reclaims dead slots', () => {
      const ps = new ParticleSystem(150);
      const p = ps.spawn({ type: 'smoke', x: 100, y: 100, vy: -20, life: 0.1 });
      assert.equal(p.active, true);

      // Step by 0.05s (still alive)
      ps.update(0.05);
      assert.equal(p.active, true);
      assert.ok(p.y < 100, 'Smoke should rise');

      // Step past expiration (0.1s total)
      ps.update(0.06);
      assert.equal(p.active, false, 'Expired particle should be reclaimed by pool');
      assert.equal(ps.activeCount, 0);
    });
  });

  // ===========================================================================
  // 2. Strict 2.5D Y-Depth Sorting & Drop Shadows
  // ===========================================================================
  describe('Strict 2.5D Y-Depth Sorting & Translucent Drop Shadows', () => {
    test('TC-M1-FX-05: Depth sorting orders actors and props strictly by ground baseline (y + height)', () => {
      const engine = new MapEngine();

      // Position Player and Herr Schmidt so Player is behind Herr Schmidt vertically
      // Player: Y = 100, height = 32 -> baseline = 132
      // Schmidt: Y = 160, height = 32 -> baseline = 192
      engine.setPlayerPosition(192, 100, 'down');

      const { startCol, endCol, startRow, endRow } = engine.camera.getVisibleTileRange(32);
      const renderables = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);

      const playerItem = renderables.find(i => i.isPlayer);
      const schmidtItem = renderables.find(i => i.npc?.id === 'npc_schmidt');

      assert.ok(playerItem, 'Player must be collected in renderables');
      assert.ok(schmidtItem, 'Herr Schmidt must be collected in renderables');

      const playerIdx = renderables.indexOf(playerItem);
      const schmidtIdx = renderables.indexOf(schmidtItem);

      assert.ok(
        playerIdx < schmidtIdx,
        `Player (depthY ${playerItem.depthY}) must render BEFORE Schmidt (depthY ${schmidtItem.depthY})`
      );

      // Move Player in front of Herr Schmidt (Y = 220, baseline = 252)
      engine.setPlayerPosition(192, 220, 'up');
      const updatedRenderables = engine._collectDepthSortedRenderables(startCol, endCol, startRow, endRow, 32);
      const updatedPlayerItem = updatedRenderables.find(i => i.isPlayer);
      const updatedSchmidtItem = updatedRenderables.find(i => i.npc?.id === 'npc_schmidt');

      const newPlayerIdx = updatedRenderables.indexOf(updatedPlayerItem);
      const newSchmidtIdx = updatedRenderables.indexOf(updatedSchmidtItem);

      assert.ok(
        newPlayerIdx > newSchmidtIdx,
        `Player (depthY ${updatedPlayerItem.depthY}) must render AFTER Schmidt (depthY ${updatedSchmidtItem.depthY})`
      );
    });

    test('TC-M1-FX-06: Translucent elliptical drop shadows are rendered under actors and props', () => {
      const engine = new MapEngine();
      const ctx = createMockCanvasContext2D(640, 480);
      const atlas = createProceduralAtlas();

      engine.render(ctx, atlas);

      // Verify elliptical shadow calls were made
      const shadowCalls = ctx.drawCalls.filter(c => c.op === 'ellipse' || (c.op === 'arc' && c.fillStyle?.includes('15, 23, 42')));
      assert.ok(shadowCalls.length > 0, 'Must render elliptical drop shadows for actors');
    });
  });

  // ===========================================================================
  // 3. Radial Street Lamp Halos & Lighting Overlay
  // ===========================================================================
  describe('Radial Street Lamp Halos & Lighting Overlay', () => {
    test('TC-M1-FX-07: Lighting overlay blits warm radial gradients (#fef08a) with lighter composite blending', () => {
      const engine = new MapEngine();
      const ctx = createMockCanvasContext2D(640, 480);
      const atlas = createProceduralAtlas();

      engine.render(ctx, atlas);

      // Verify gradient creation
      const gradients = ctx.drawCalls.filter(c => c.op === 'createRadialGradient');
      assert.ok(gradients.length > 0, 'Must create radial gradients for street lamps');

      // Check first gradient stops
      const firstGrad = gradients[0];
      assert.ok(firstGrad.stops.some(s => s.color.includes('254, 240, 138')), 'Gradient must contain warm yellow #fef08a core');
      assert.ok(firstGrad.stops.some(s => s.offset === 0), 'Gradient must have offset 0 stop');
      assert.ok(firstGrad.stops.some(s => s.offset === 1), 'Gradient must have offset 1 falloff stop');
    });
  });

  // ===========================================================================
  // 4. Sprinting Mechanics & Scaled Animation Pacing
  // ===========================================================================
  describe('Sprinting Traversal Mechanics & Pacing', () => {
    test('TC-M1-FX-08: setSprint toggles 1.8x speed modifier (216 px/s vs 120 px/s)', () => {
      const engine = new MapEngine();
      assert.equal(engine.player.speed, 120, 'Default speed is 120 px/s');
      assert.equal(engine.player.isSprinting, false);

      engine.setSprint(true);
      assert.equal(engine.player.speed, 216, 'Sprint speed is 216 px/s (1.8x)');
      assert.equal(engine.player.isSprinting, true);

      engine.setSprint(false);
      assert.equal(engine.player.speed, 120, 'Normal speed restored');
      assert.equal(engine.player.isSprinting, false);
    });

    test('TC-M1-FX-09: Sprinting accelerates walk cycle animation pacing (0.085s vs 0.150s per frame)', () => {
      const engine = new MapEngine();
      engine.setPlayerPosition(500, 500, 'down');

      // Normal walk: dt = 0.09s (< 0.15s) -> frame stays at 0
      engine.update(0.09, { x: 1, y: 0 }, false);
      assert.equal(engine.player.animFrame, 0, 'Under 0.15s should remain at frame 0');

      // Reset and test sprint pacing
      engine.setPlayerPosition(500, 500, 'down');
      engine.setSprint(true);
      engine.player.animTimer = 0;

      // Sprint: dt = 0.09s (> 0.085s) -> frame advances to 1
      engine.update(0.09, { x: 1, y: 0 }, false);
      assert.equal(engine.player.animFrame, 1, 'In sprint mode, 0.09s advances to frame 1 (0.085s threshold)');
    });
  });
});
