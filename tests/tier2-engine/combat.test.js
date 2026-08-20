/**
 * Tier 2 Engine Tests: Combat State Machine & Shield Damage
 * 
 * Verifies turn-based combat lifecycle, correct/incorrect answer evaluation,
 * base damage (25 HP), streak bonus scaling, player HP penalty, victory/defeat
 * transitions, and coin reward math.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockStorage, ReferenceGameEngine, GameTestHarness } from '../helpers/game-test-harness.js';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 2: Combat Engine & Shield Mechanics', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  test('TC201: Combat initialization sets proper starting stats and active status', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);

    const combat = engine.startCombat('airport_customs');
    assert.ok(combat, 'Combat encounter should be initialized');
    assert.equal(combat.status, 'ACTIVE');
    assert.equal(combat.enemyMaxShield, 100);
    assert.equal(combat.enemyShield, 100);
    assert.equal(combat.playerHp, 100);
    assert.equal(combat.playerMaxHp, 100);
    assert.equal(combat.streak, 0);
    assert.equal(combat.turn, 1);
    assert.equal(combat.scenarioId, 'airport_customs');
    assert.ok(Array.isArray(combat.questions) && combat.questions.length >= 8);
  });

  test('TC202: Correct answer inflicts base 25 shield damage on first turn', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    engine.startCombat('airport_customs');

    const currentQ = engine.getCurrentQuestion();
    const result = engine.submitAnswer(currentQ.correctIndex);

    assert.equal(result.correct, true);
    assert.equal(result.damage, 25, 'First correct answer should inflict base 25 damage');
    assert.equal(result.playerDamage, 0);
    assert.equal(result.streak, 1);
    assert.equal(result.enemyShield, 75);
    assert.equal(result.playerHp, 100);
    assert.equal(result.isVictory, false);
    assert.equal(result.isDefeat, false);
  });

  test('TC203: Consecutive correct answers scale damage via streak multiplier', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    engine.startCombat('airport_customs');

    // Expected multiplier formula: 25 * (1.0 + min(streak, 4) * 0.25)
    // Turn 1 (streak 0): 25 * 1.0 = 25 dmg -> shield 75
    let q = engine.getCurrentQuestion();
    let res = engine.submitAnswer(q.correctIndex);
    assert.equal(res.damage, 25);
    assert.equal(res.streak, 1);
    assert.equal(res.enemyShield, 75);

    // Turn 2 (streak 1): 25 * 1.25 = 31 dmg (round 31.25) -> shield 44
    q = engine.getCurrentQuestion();
    res = engine.submitAnswer(q.correctIndex);
    assert.equal(res.damage, 31);
    assert.equal(res.streak, 2);
    assert.equal(res.enemyShield, 44);

    // Turn 3 (streak 2): 25 * 1.50 = 38 dmg (round 37.5) -> shield 6
    q = engine.getCurrentQuestion();
    res = engine.submitAnswer(q.correctIndex);
    assert.equal(res.damage, 38);
    assert.equal(res.streak, 3);
    assert.equal(res.enemyShield, 6);

    // Turn 4 (streak 3): 25 * 1.75 = 44 dmg -> breaks shield to 0 (VICTORY)
    q = engine.getCurrentQuestion();
    res = engine.submitAnswer(q.correctIndex);
    assert.equal(res.damage, 44);
    assert.equal(res.enemyShield, 0);
    assert.equal(res.isVictory, true);
  });

  test('TC204: Incorrect answer resets streak and inflicts 25 damage on player HP', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    engine.startCombat('finding_directions');

    // Answer 1 correctly to establish a streak
    let q = engine.getCurrentQuestion();
    engine.submitAnswer(q.correctIndex);
    assert.equal(engine.combatState.streak, 1);
    assert.equal(engine.combatState.enemyShield, 75);

    // Now answer incorrectly
    q = engine.getCurrentQuestion();
    const wrongIdx = (q.correctIndex + 1) % q.options.length;
    const result = engine.submitAnswer(wrongIdx);

    assert.equal(result.correct, false);
    assert.equal(result.damage, 0, 'Wrong answer should not damage enemy shield');
    assert.equal(result.playerDamage, 25, 'Player should take 25 HP damage');
    assert.equal(result.streak, 0, 'Streak should reset to 0');
    assert.equal(result.enemyShield, 75, 'Enemy shield should remain untouched');
    assert.equal(result.playerHp, 75, 'Player HP should decrease from 100 to 75');
    assert.ok(result.explanation.length > 0, 'Feedback explanation must be provided');
  });

  test('TC205: Victory condition awards base coins, streak bonus, and health bonus', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    const initialCoins = engine.playerState.coins; // 50

    engine.startCombat('cafe');

    // Answer 4 questions correctly to break shield
    for (let i = 0; i < 4; i++) {
      const q = engine.getCurrentQuestion();
      const res = engine.submitAnswer(q.correctIndex);
      if (res.isVictory) break;
    }

    assert.equal(engine.combatState.status, 'VICTORY');
    assert.equal(engine.combatState.enemyShield, 0);

    const reward = engine.combatState.reward;
    assert.ok(reward, 'Reward payload must be provided on victory');
    assert.equal(reward.baseCoins, 50, 'Base coins must be 50');
    assert.ok(reward.streakCoins >= 15, `Streak bonus expected >= 15, got ${reward.streakCoins}`);
    assert.equal(reward.healthCoins, 20, 'Full HP remaining awards 20 health coins');

    const expectedTotalReward = reward.baseCoins + reward.streakCoins + reward.healthCoins;
    assert.equal(reward.totalCoins, expectedTotalReward);
    assert.equal(engine.playerState.coins, initialCoins + expectedTotalReward);

    // Verify scenario marked completed
    assert.ok(
      engine.state.progress.completedScenarios.includes('cafe'),
      'Completed scenarios must include "cafe"'
    );
  });

  test('TC206: Defeat condition (HP <= 0) awards consolation coins without throwing', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    const initialCoins = engine.playerState.coins;

    engine.startCombat('airport_customs');

    // 4 wrong answers = 4 * 25 dmg = 100 dmg -> Defeat
    for (let i = 0; i < 4; i++) {
      const q = engine.getCurrentQuestion();
      const wrongIdx = (q.correctIndex + 1) % q.options.length;
      const res = engine.submitAnswer(wrongIdx);
      if (res.isDefeat) break;
    }

    assert.equal(engine.combatState.status, 'DEFEAT');
    assert.equal(engine.combatState.playerHp, 0);

    const reward = engine.combatState.reward;
    assert.ok(reward, 'Defeat reward payload should exist');
    assert.equal(reward.consolationCoins, 10, 'Consolation coins should be 10');
    assert.equal(engine.playerState.coins, initialCoins + 10);

    // Scenario should NOT be marked completed
    assert.ok(
      !engine.state.progress.completedScenarios.includes('airport_customs'),
      'Defeated scenario must not be marked completed'
    );
  });

  test('TC207: Actions after combat has finished are ignored safely', () => {
    const storage = new MockStorage();
    const engine = new ReferenceGameEngine(contentLoader, storage);
    engine.startCombat('airport_customs');

    // Win combat
    while (engine.combatState.status === 'ACTIVE') {
      const q = engine.getCurrentQuestion();
      engine.submitAnswer(q.correctIndex);
    }

    assert.equal(engine.combatState.status, 'VICTORY');

    // Attempt answering again
    const postVictoryResult = engine.submitAnswer(0);
    assert.equal(postVictoryResult.ignored, true);
    assert.equal(engine.combatState.enemyShield, 0);
  });
});
