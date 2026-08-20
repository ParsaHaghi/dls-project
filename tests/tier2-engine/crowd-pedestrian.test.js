/**
 * Milestone 2: Pedestrian Crowd Subsystem & Citizen Interaction Unit Tests
 * 
 * Tests pedestrian archetypes, wander/patrol AI, collision boundaries,
 * ambient German A1 speech bubbles, street-level learning mini-quizzes,
 * and MapEngine crowd integration.
 */

import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { CrowdEntity, CrowdPedestrian, PedestrianEntity, ARCHETYPE_DIALOGUES } from '../../src/map/crowd-entity.js';
import { MapEngine } from '../../src/map/map-engine.js';
import { CollisionEngine } from '../../src/map/collision.js';
import { createDefaultMapData } from '../../src/map/map-data.js';

describe('Milestone 2: Pedestrian Crowd Subsystem Unit Tests', () => {
  let mapData;
  let collision;

  beforeEach(() => {
    mapData = createDefaultMapData();
    collision = new CollisionEngine(mapData);
  });

  describe('1. Crowd Entity Initialization & Archetypes', () => {
    test('TC-M2-CRD-01: CrowdEntity initializes with default properties and alias exports', () => {
      assert.equal(typeof CrowdEntity, 'function');
      assert.equal(CrowdEntity, CrowdPedestrian);
      assert.equal(CrowdEntity, PedestrianEntity);

      const ped = new CrowdEntity({
        id: 'crd_test_1',
        archetype: 'student',
        name: 'Felix',
        x: 400,
        y: 500,
        speed: 50
      });

      assert.equal(ped.id, 'crd_test_1');
      assert.equal(ped.archetype, 'student');
      assert.equal(ped.name, 'Felix');
      assert.equal(ped.x, 400);
      assert.equal(ped.y, 500);
      assert.equal(ped.speed, 50);
      assert.equal(ped.state, 'IDLE');
      assert.equal(ped.isTalking, false);
    });

    test('TC-M2-CRD-02: All 8 archetypes define authentic A1 German dialogues with translations', () => {
      const archetypes = ['commuter', 'student', 'tourist', 'baker', 'jogger', 'polizist', 'kind', 'senior'];

      for (const arch of archetypes) {
        const ped = new CrowdEntity({ id: `ped_${arch}`, archetype: arch });
        assert.equal(ped.archetype, arch);
        assert.ok(Array.isArray(ped.dialoguePool), `Dialogue pool for ${arch} must be an array`);
        assert.ok(ped.dialoguePool.length >= 2, `Dialogue pool for ${arch} must contain at least 2 phrases`);

        for (const line of ped.dialoguePool) {
          assert.ok(typeof line.german === 'string' && line.german.length > 0);
          assert.ok(typeof line.english === 'string' && line.english.length > 0);
        }
      }
    });
  });

  describe('2. Autonomous Wander AI & Boundary Constraints', () => {
    test('TC-M2-CRD-03: Pedestrian wanders within designated wanderRadius from home anchor', () => {
      const ped = new CrowdEntity({
        id: 'ped_wanderer',
        archetype: 'jogger',
        x: 500,
        y: 500,
        wanderRadius: 60,
        speed: 80
      });

      const startAnchorX = ped.anchorX;
      const startAnchorY = ped.anchorY;

      // Simulate 5 seconds of autonomous wandering
      for (let i = 0; i < 50; i++) {
        ped.update(0.1, collision, null, []);
        const distFromAnchor = Math.hypot(ped.x - startAnchorX, ped.y - startAnchorY);
        assert.ok(
          distFromAnchor <= ped.wanderRadius + 16,
          `Pedestrian must not exceed wanderRadius boundary (dist: ${distFromAnchor})`
        );
      }
    });

    test('TC-M2-CRD-04: Sub-tile collision prevents pedestrians from walking into solid walls', () => {
      // Place pedestrian right next to solid oak tree perimeter (e.g. col: 1, row: 1)
      const ped = new CrowdEntity({
        id: 'ped_blocked',
        archetype: 'student',
        x: 34,
        y: 34,
        speed: 100
      });

      // Force target into solid tree wall at x: 0, y: 0
      ped.state = 'WANDER';
      ped.targetX = 0;
      ped.targetY = 0;

      for (let i = 0; i < 10; i++) {
        ped.update(0.1, collision, null, []);
      }

      const hb = ped.getHitbox();
      assert.ok(hb.x >= 32, 'Pedestrian footstep hitbox must not penetrate solid tile boundary (hitbox.x >= 32)');
    });
  });

  describe('3. Ambient Speech Bubbles & Street-Level German Learning', () => {
    test('TC-M2-CRD-05: Ambient speech bubble triggers German phrase with English subtitle', () => {
      const ped = new CrowdEntity({
        id: 'ped_speaker',
        archetype: 'tourist',
        x: 600,
        y: 600
      });

      // Force speech trigger
      ped.sayRandomPhrase();

      const bubble = ped.getActiveSpeechBubble();
      assert.ok(bubble !== null, 'Speech bubble should be active');
      assert.ok(typeof bubble.german === 'string' && bubble.german.length > 0);
      assert.ok(typeof bubble.english === 'string' && bubble.english.length > 0);
      assert.ok(bubble.timer > 0);
    });

    test('TC-M2-CRD-06: Quick street interaction yields learning dialogue and rewards (+5 coins, +10 XP)', () => {
      const ped = new CrowdEntity({
        id: 'ped_teacher',
        archetype: 'baker',
        x: 700,
        y: 700
      });

      const player = { x: 720, y: 700 };

      const result = ped.interact(player);

      assert.equal(result.success, true);
      assert.equal(result.pedestrianId, 'ped_teacher');
      assert.equal(result.archetype, 'baker');
      assert.ok(typeof result.german === 'string');
      assert.ok(typeof result.english === 'string');
      assert.equal(result.rewardCoins, 5, 'Quick street chat must award +5 coins');
      assert.equal(result.rewardXP, 10, 'Quick street chat must award +10 XP');
      assert.ok(result.quiz !== null, 'Interaction should generate quick A1 mini-quiz');
      assert.ok(Array.isArray(result.quiz.options), 'Quiz options must be an array');
      assert.ok(result.quiz.options.length >= 2, 'Quiz must have multiple choices');
    });
  });

  describe('4. MapEngine Crowd Integration', () => {
    test('TC-M2-CRD-07: MapEngine manages crowd entities across urban sidewalks', () => {
      const engine = new MapEngine();
      const crowd = engine.getCrowd();

      assert.ok(Array.isArray(crowd), 'MapEngine.getCrowd() must return array');
      assert.ok(crowd.length >= 6, 'MapEngine must load default crowd pedestrians');

      for (const ped of crowd) {
        assert.ok(ped instanceof CrowdEntity);
      }

      // Add dynamic pedestrian
      const customPed = engine.addCrowdPedestrian({
        id: 'ped_market_commuter',
        archetype: 'commuter',
        x: 1700,
        y: 350
      });

      assert.ok(engine.getCrowd().includes(customPed));
    });

    test('TC-M2-CRD-08: Proximity detection and MapEngine interactWithNearbyCrowd execution', () => {
      const engine = new MapEngine();

      // Place player close to a crowd pedestrian (e.g. crowd_student_1 at 1152, 288)
      engine.setPlayerPosition(1152, 298, 'up');

      // Update engine to run proximity check
      engine.update(0.1, { x: 0, y: 0 }, false);

      const nearbyCrowd = engine.getNearbyCrowd(40);
      assert.ok(nearbyCrowd !== null, 'Should detect nearby crowd pedestrian within 40px');
      assert.equal(nearbyCrowd.archetype, 'student');

      // Interact with nearby crowd
      const interactionEvent = engine.interactWithNearbyCrowd();
      assert.ok(interactionEvent !== null);
      assert.equal(interactionEvent.success, true);
      assert.equal(interactionEvent.rewardCoins, 5);
      assert.equal(interactionEvent.rewardXP, 10);
    });
  });
});
