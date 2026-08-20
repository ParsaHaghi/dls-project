/**
/**
 * Tier 2 Engine Adversarial & Stress Tests: Combat State Machine, Damage Calculations,
 * Streak Scaling, Out-of-Bounds Inputs, and Boundary Conditions.
 * 
 * Author: challenger_1 (teamwork_preview_challenger)
 * 
 * Coverage:
 * - Suite 1: Extreme streak values (100+ consecutive answers) & multiplier cap
 * - Suite 2: Out-of-bounds, NaN, null, undefined, malformed option inputs
 * - Suite 3: Rapid & post-termination answer submissions (IDLE, VICTORY, DEFEAT)
 * - Suite 4: Shield exact 0 vs overkill damage clamping
 * - Suite 5: Player exact 0 HP defeat vs consolation reward boundaries & no double rewards
 * - Suite 6: Star rating thresholds & health preservation coin calculations
 * - Suite 7: Scenario switching mid-combat & invalid scenario fallbacks
 * - Suite 8: Question pool cycling & empty question edge cases
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { Combat, COMBAT_PHASES, COMBAT_CONSTANTS } from '../../src/engine/combat.js';
import { GameEngine } from '../../src/engine/game-engine.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { MemoryStorageAdapter } from '../../src/storage/memory-storage.js';
import { MockStorage, ReferenceGameEngine } from '../helpers/game-test-harness.js';

describe('Adversarial Combat Suite: Stress Testing & Boundary Invariants', async () => {
  let contentLoader;

  beforeEach(async () => {
    contentLoader = await ContentLoader.loadDefault();
  });

  // =========================================================================
  // SUITE 1: EXTREME STREAK SCALING & MULTIPLIER CAP
  // =========================================================================
  describe('Suite 1: Extreme Streak Scaling (100+ consecutive answers)', () => {
    test('TC-ADV-01: Multiplier strictly caps at 2.0x and damage caps at 50 for 150 consecutive correct answers', () => {
      // Create a scenario with enormous shield (10,000 HP) and 10 repeating questions
      const bigScenario = {
        id: 'super_boss',
        title: 'Super Boss Arena',
        enemy: { name: 'Giant German Grammar Golem', maxShield: 10000 },
        questions: Array.from({ length: 10 }, (_, i) => ({
          prompt: `Question ${i}`,
          options: ['Correct', 'Wrong 1', 'Wrong 2', 'Wrong 3'],
          correctIndex: 0,
          correctAnswer: 'Correct',
          explanation: 'Good job'
        }))
      };

      const combat = new Combat(bigScenario);
      assert.equal(combat.enemyShield, 10000);

      // Verify progression up to streak 150
      for (let i = 0; i < 150; i++) {
        const expectedStreakBeforeHit = i;
        const currentQ = combat.getCurrentQuestion();
        const res = combat.submitAnswer(currentQ.correctIndex);

        assert.equal(res.correct, true, `Answer ${i} should be evaluated as correct`);
        assert.equal(res.streak, i + 1, `Streak should be ${i + 1}`);
        assert.equal(combat.streak, i + 1);

        if (expectedStreakBeforeHit === 0) {
          assert.equal(res.multiplier, 1.0);
          assert.equal(res.damage, 25);
        } else if (expectedStreakBeforeHit === 1) {
          assert.equal(res.multiplier, 1.25);
          assert.equal(res.damage, 31);
        } else if (expectedStreakBeforeHit === 2) {
          assert.equal(res.multiplier, 1.50);
          assert.equal(res.damage, 38);
        } else if (expectedStreakBeforeHit === 3) {
          assert.equal(res.multiplier, 1.75);
          assert.equal(res.damage, 44);
        } else {
          // Streak 4 to 150 MUST all be capped at 2.0x and 50 damage
          assert.equal(res.multiplier, 2.0, `Turn ${i}: Multiplier must cap at 2.0, got ${res.multiplier}`);
          assert.equal(res.damage, 50, `Turn ${i}: Damage must cap at 50, got ${res.damage}`);
        }

        assert.ok(!Number.isNaN(res.damage), 'Damage must not be NaN');
        assert.ok(Number.isFinite(res.damage), 'Damage must be finite');
      }

      assert.equal(combat.maxStreak, 150);
      assert.equal(combat.status, COMBAT_PHASES.ACTIVE);
      assert.equal(combat.playerHp, 100, 'Player HP should remain 100');
    });

    test('TC-ADV-02: Victory reward calculation with 150 streak does not overflow or produce NaN', () => {
      const scenario = {
        id: 'streak_victory',
        enemy: { maxShield: 25 },
        questions: [{ prompt: 'Q', options: ['A'], correctIndex: 0 }]
      };
      const combat = new Combat(scenario);
      combat.maxStreak = 150; // Artificially high streak

      // Finish battle on turn 1 (25 damage breaks 25 shield)
      const res = combat.submitAnswer(0);
      assert.equal(res.isVictory, true);
      assert.ok(res.reward);
      assert.equal(res.reward.baseCoins, 50);
      assert.equal(res.reward.streakCoins, 150 * 5); // 750 coins
      assert.equal(res.reward.healthCoins, 20);
      assert.equal(res.reward.totalCoins, 50 + 750 + 20); // 820 coins
      assert.ok(!Number.isNaN(res.reward.totalCoins));

      // Test when combat.streak is 150 (deals 50 capped damage to 50 shield)
      const scenario2 = {
        id: 'streak_victory_2',
        enemy: { maxShield: 50 },
        questions: [{ prompt: 'Q', options: ['A'], correctIndex: 0 }]
      };
      const combat2 = new Combat(scenario2);
      combat2.streak = 150;
      combat2.maxStreak = 150;

      const res2 = combat2.submitAnswer(0);
      assert.equal(res2.isVictory, true);
      assert.equal(res2.damage, 50);
      assert.equal(combat2.maxStreak, 151);
      assert.equal(res2.reward.streakCoins, 151 * 5); // 755 coins
      assert.equal(res2.reward.totalCoins, 50 + 755 + 20); // 825 coins
    });

    test('TC-ADV-03: Alternating correct and incorrect answers resets streak and drops multiplier back to 1.0x repeatedly', () => {
      const scenario = {
        id: 'alternating_test',
        enemy: { maxShield: 1000 },
        questions: [{ prompt: 'Q', options: ['Correct', 'Wrong'], correctIndex: 0 }]
      };
      const combat = new Combat(scenario);

      for (let cycle = 0; cycle < 3; cycle++) {
        // Correct answer
        const resCorrect = combat.submitAnswer(0);
        assert.equal(resCorrect.correct, true);
        assert.equal(resCorrect.streak, 1);
        assert.equal(resCorrect.multiplier, 1.0);
        assert.equal(resCorrect.damage, 25);

        // Incorrect answer
        const resWrong = combat.submitAnswer(1);
        assert.equal(resWrong.correct, false);
        assert.equal(resWrong.streak, 0);
        assert.equal(resWrong.playerDamage, 25);
        assert.equal(combat.streak, 0);
      }
    });
  });

  // =========================================================================
  // SUITE 2: MALFORMED AND OUT-OF-BOUNDS OPTION INPUTS
  // =========================================================================
  describe('Suite 2: Malformed and Out-of-Bounds Option Inputs', () => {
    const invalidInputs = [
      { label: 'negative index -1', input: -1 },
      { label: 'negative index -999', input: -999 },
      { label: 'negative Infinity', input: -Infinity },
      { label: 'out of bounds index 4', input: 4 },
      { label: 'out of bounds index 99999', input: 99999 },
      { label: 'positive Infinity', input: Infinity },
      { label: 'NaN', input: NaN },
      { label: 'undefined', input: undefined },
      { label: 'null', input: null },
      { label: 'empty object {}', input: {} },
      { label: 'array []', input: [] },
      { label: 'boolean true', input: true },
      { label: 'boolean false', input: false },
      { label: 'symbol', input: Symbol('test') },
      { label: 'non-matching string', input: 'completely_wrong_answer_string' },
      { label: 'empty string', input: '' }
    ];

    for (const { label, input } of invalidInputs) {
      test(`TC-ADV-04: Malformed input (${label}) is handled safely without throwing, counts as wrong answer`, () => {
        const engine = new GameEngine(contentLoader, new MemoryStorageAdapter());
        engine.startCombat('airport_customs');

        const initialHp = engine.combatState.playerHp;
        const initialShield = engine.combatState.enemyShield;

        const result = engine.submitAnswer(input);

        assert.equal(result.correct, false, `Input "${label}" must evaluate to false`);
        assert.equal(result.isCorrect, false);
        assert.equal(result.damage, 0, 'No enemy damage should be dealt');
        assert.equal(result.playerDamage, 25, 'Player should take standard 25 HP penalty');
        assert.equal(engine.combatState.playerHp, initialHp - 25);
        assert.equal(engine.combatState.enemyShield, initialShield);
        assert.equal(engine.combatState.streak, 0, 'Streak should reset to 0');
        assert.ok(typeof result.explanation === 'string' && result.explanation.length > 0);
      });
    }

    test('TC-ADV-05: String input matching exact correct answer text is evaluated as correct', () => {
      const engine = new GameEngine(contentLoader, new MemoryStorageAdapter());
      engine.startCombat('airport_customs');

      const q = engine.getCurrentQuestion();
      assert.ok(q);
      const correctAnswerText = q.options[q.correctIndex];

      const res = engine.submitAnswer(correctAnswerText);
      assert.equal(res.correct, true, 'Matching answer text string must evaluate as correct');
      assert.equal(res.damage, 25);
      assert.equal(res.streak, 1);
    });
  });

  // =========================================================================
  // SUITE 3: PHASE INVARIANTS & RAPID / POST-TERMINATION SUBMISSIONS
  // =========================================================================
  describe('Suite 3: Phase Invariants & Rapid Submissions', () => {
    test('TC-ADV-06: Submitting answer before combat is started throws descriptive Error', () => {
      const engine = new GameEngine(contentLoader, new MemoryStorageAdapter());
      assert.equal(engine.combat, null);

      assert.throws(() => {
        engine.submitAnswer(0);
      }, /No active combat encounter/);
    });

    test('TC-ADV-07: Post-VICTORY spamming (10 rapid calls) is strictly ignored and does NOT award extra coins/XP', () => {
      const storage = new MemoryStorageAdapter();
      const engine = new GameEngine(contentLoader, storage);
      engine.startCombat('cafe');

      // Win the combat
      while (engine.combatState.status === COMBAT_PHASES.ACTIVE) {
        const q = engine.getCurrentQuestion();
        engine.submitAnswer(q.correctIndex);
      }

      assert.equal(engine.combatState.status, COMBAT_PHASES.VICTORY);
      const coinsAtVictory = engine.player.coins;
      const xpAtVictory = engine.player.xp;
      const completedCount = engine.player.completedScenarios.length;

      // Spam 10 answers after victory
      for (let i = 0; i < 10; i++) {
        const res = engine.submitAnswer(0);
        assert.equal(res.ignored, true, `Post-victory submit ${i} must be ignored`);
        assert.equal(res.status, COMBAT_PHASES.VICTORY);
      }

      // Assert economy invariants: coins and XP must NOT have increased
      assert.equal(engine.player.coins, coinsAtVictory, 'Coins must not increase on ignored submissions');
      assert.equal(engine.player.xp, xpAtVictory, 'XP must not increase on ignored submissions');
      assert.equal(engine.player.completedScenarios.length, completedCount);
      assert.equal(engine.combatState.enemyShield, 0);
    });

    test('TC-ADV-08: Post-DEFEAT spamming (10 rapid calls) is strictly ignored and does NOT duplicate consolation coins', () => {
      const storage = new MemoryStorageAdapter();
      const engine = new GameEngine(contentLoader, storage);
      const initialCoins = engine.player.coins; // 50
      engine.startCombat('airport_customs');

      // Lose the combat (4 wrong answers = 100 dmg)
      for (let i = 0; i < 4; i++) {
        const q = engine.getCurrentQuestion();
        const wrongIdx = (q.correctIndex + 1) % q.options.length;
        engine.submitAnswer(wrongIdx);
      }

      assert.equal(engine.combatState.status, COMBAT_PHASES.DEFEAT);
      assert.equal(engine.player.coins, initialCoins + 10, 'Should have received exactly 10 consolation coins');
      const coinsAtDefeat = engine.player.coins;

      // Spam 10 answers post defeat
      for (let i = 0; i < 10; i++) {
        const res = engine.submitAnswer(0);
        assert.equal(res.ignored, true);
        assert.equal(res.status, COMBAT_PHASES.DEFEAT);
      }

      assert.equal(engine.player.coins, coinsAtDefeat, 'Consolation coins must not be duplicated');
      assert.equal(engine.combatState.playerHp, 0);
    });
  });

  // =========================================================================
  // SUITE 4: EXACT 0 VS OVERKILL SHIELD DAMAGE BOUNDARIES
  // =========================================================================
  describe('Suite 4: Exact 0 vs Overkill Shield Damage Boundaries', () => {
    test('TC-ADV-09: Overkill damage clamps enemy shield strictly to 0 (never negative)', () => {
      const lowShieldScenario = {
        id: 'low_shield',
        enemy: { maxShield: 10 },
        questions: [{ prompt: 'Q1', options: ['A'], correctIndex: 0 }]
      };
      const combat = new Combat(lowShieldScenario);
      assert.equal(combat.enemyShield, 10);

      // Hit for 25 damage against 10 shield
      const res = combat.submitAnswer(0);
      assert.equal(res.correct, true);
      assert.equal(res.damage, 25);
      assert.equal(res.enemyShield, 0, 'Enemy shield must be 0, not -15');
      assert.equal(combat.enemyShield, 0);
      assert.equal(res.isVictory, true);
      assert.equal(combat.status, COMBAT_PHASES.VICTORY);
    });

    test('TC-ADV-10: Exact 0 shield on multi-turn hit triggers VICTORY immediately', () => {
      // 25 + 25 = 50 shield
      const scenario = {
        id: 'exact_50',
        enemy: { maxShield: 56 }, // 25 + 31 = 56
        questions: [
          { prompt: 'Q1', options: ['A'], correctIndex: 0 },
          { prompt: 'Q2', options: ['A'], correctIndex: 0 }
        ]
      };
      const combat = new Combat(scenario);

      // Turn 1: 25 dmg -> shield 31
      let res = combat.submitAnswer(0);
      assert.equal(res.damage, 25);
      assert.equal(res.enemyShield, 31);
      assert.equal(res.isVictory, false);

      // Turn 2: 31 dmg -> shield exactly 0
      res = combat.submitAnswer(0);
      assert.equal(res.damage, 31);
      assert.equal(res.enemyShield, 0);
      assert.equal(res.isVictory, true);
      assert.equal(combat.status, COMBAT_PHASES.VICTORY);
    });
  });

  // =========================================================================
  // SUITE 5: PLAYER EXACT 0 HP DEFEAT & CONSOLATION REWARD BOUNDARIES
  // =========================================================================
  describe('Suite 5: Player Exact 0 HP Defeat & Consolation Reward Boundaries', () => {
    test('TC-ADV-11: Player taking overkill damage clamps player HP strictly to 0 (never negative)', () => {
      const scenario = {
        id: 'custom_defeat',
        enemy: { maxShield: 100 },
        questions: [{ prompt: 'Q', options: ['A', 'B'], correctIndex: 0 }]
      };
      const combat = new Combat(scenario);
      combat.playerHp = 10; // Artificially low HP

      const res = combat.submitAnswer(1); // Takes 25 dmg
      assert.equal(res.correct, false);
      assert.equal(res.playerDamage, 25);
      assert.equal(res.playerHp, 0, 'Player HP must clamp to 0, not -15');
      assert.equal(combat.playerHp, 0);
      assert.equal(res.isDefeat, true);
      assert.equal(combat.status, COMBAT_PHASES.DEFEAT);
      assert.ok(res.reward);
      assert.equal(res.reward.consolationCoins, 10);
    });

    test('TC-ADV-12: Player surviving on 25 HP does NOT trigger defeat, can recover and win', () => {
      const engine = new GameEngine(contentLoader, new MemoryStorageAdapter());
      engine.startCombat('airport_customs');

      // 3 wrong answers -> 75 damage taken, 25 HP remaining
      for (let i = 0; i < 3; i++) {
        const q = engine.getCurrentQuestion();
        const wrongIdx = (q.correctIndex + 1) % q.options.length;
        const res = engine.submitAnswer(wrongIdx);
        assert.equal(res.isDefeat, false);
      }

      assert.equal(engine.combatState.playerHp, 25);
      assert.equal(engine.combatState.status, COMBAT_PHASES.ACTIVE);

      // Now answer 4 correct in a row to win
      while (engine.combatState.status === COMBAT_PHASES.ACTIVE) {
        const q = engine.getCurrentQuestion();
        engine.submitAnswer(q.correctIndex);
      }

      assert.equal(engine.combatState.status, COMBAT_PHASES.VICTORY);
      assert.equal(engine.combatState.playerHp, 25);
      assert.equal(engine.combatState.reward.stars, 1, '25 HP remaining should award 1 star');
    });
  });

  // =========================================================================
  // SUITE 6: STAR RATING & HEALTH REWARD THRESHOLD BOUNDARIES
  // =========================================================================
  describe('Suite 6: Star Rating & Health Reward Threshold Boundaries', () => {
    const starTestCases = [
      { hp: 100, expectedStars: 3, expectedHealthCoins: 20 },
      { hp: 75, expectedStars: 3, expectedHealthCoins: 15 },
      { hp: 74, expectedStars: 2, expectedHealthCoins: 15 },
      { hp: 50, expectedStars: 2, expectedHealthCoins: 10 },
      { hp: 49, expectedStars: 1, expectedHealthCoins: 10 },
      { hp: 25, expectedStars: 1, expectedHealthCoins: 5 },
      { hp: 1, expectedStars: 1, expectedHealthCoins: 0 }
    ];

    for (const tc of starTestCases) {
      test(`TC-ADV-13: Victory at exact ${tc.hp} HP awards ${tc.expectedStars} stars and ${tc.expectedHealthCoins} health coins`, () => {
        const scenario = {
          id: `star_test_${tc.hp}`,
          enemy: { maxShield: 20 },
          questions: [{ prompt: 'Q', options: ['A'], correctIndex: 0 }]
        };
        const combat = new Combat(scenario);
        combat.playerHp = tc.hp;

        const res = combat.submitAnswer(0);
        assert.equal(res.isVictory, true);
        assert.equal(res.reward.stars, tc.expectedStars, `Expected ${tc.expectedStars} stars at ${tc.hp} HP`);
        assert.equal(res.reward.healthCoins, tc.expectedHealthCoins, `Expected ${tc.expectedHealthCoins} health coins at ${tc.hp} HP`);
      });
    }
  });

  // =========================================================================
  // SUITE 7: MID-COMBAT SCENARIO SWITCHING & FALLBACK HANDLING
  // =========================================================================
  describe('Suite 7: Mid-Combat Scenario Switching & Fallback Handling', () => {
    test('TC-ADV-14: Switching scenario mid-combat cleanly resets combat state without corrupting player state', () => {
      const storage = new MemoryStorageAdapter();
      const engine = new GameEngine(contentLoader, storage);

      // Start Scenario 1 and make progress
      engine.startCombat('airport_customs');
      const q1 = engine.getCurrentQuestion();
      engine.submitAnswer(q1.correctIndex); // Streak = 1, shield = 75

      assert.equal(engine.combatState.scenarioId, 'airport_customs');
      assert.equal(engine.combatState.streak, 1);
      assert.equal(engine.combatState.enemyShield, 75);

      // Abruptly switch to Scenario 2
      engine.startCombat('cafe');

      assert.equal(engine.combatState.scenarioId, 'cafe');
      assert.equal(engine.combatState.streak, 0, 'New combat must have streak 0');
      assert.equal(engine.combatState.enemyShield, 100, 'New combat must have 100 shield');
      assert.equal(engine.combatState.turn, 1, 'New combat must be on turn 1');
      assert.equal(engine.combatState.playerHp, 100, 'New combat must have full player HP');
      assert.equal(engine.combatState.status, COMBAT_PHASES.ACTIVE);
    });

    test('TC-ADV-15: Starting combat with unknown or non-existent scenario ID creates playable fallback scenario', () => {
      const engine = new GameEngine(contentLoader, new MemoryStorageAdapter());
      const combat = engine.startCombat('non_existent_alien_scenario');

      assert.ok(combat, 'Combat instance should be created even for unknown scenario ID');
      assert.equal(combat.status, COMBAT_PHASES.ACTIVE);
      assert.ok(combat.questions.length > 0, 'Fallback question pool must be populated');

      const q = engine.getCurrentQuestion();
      assert.ok(q);
      assert.ok(Array.isArray(q.options) && q.options.length > 0);

      // Answer question
      const res = engine.submitAnswer(q.correctIndex);
      assert.equal(res.correct, true);
      assert.equal(res.damage, 25);
    });
  });

  // =========================================================================
  // SUITE 8: QUESTION POOL CYCLING & EMPTY QUESTION EDGE CASES
  // =========================================================================
  describe('Suite 8: Question Pool Cycling & Edge Cases', () => {
    test('TC-ADV-16: Small question pool (2 questions) cycles smoothly across 20 turns without error', () => {
      const scenario = {
        id: 'cycle_test',
        enemy: { maxShield: 10000 },
        questions: [
          { prompt: 'Q0', options: ['A', 'B'], correctIndex: 0 },
          { prompt: 'Q1', options: ['A', 'B'], correctIndex: 1 }
        ]
      };
      const combat = new Combat(scenario);

      for (let turn = 1; turn <= 20; turn++) {
        const q = combat.getCurrentQuestion();
        assert.ok(q, `Turn ${turn}: Question should not be null`);
        const expectedIndex = (turn - 1) % 2;
        assert.equal(q.prompt, `Q${expectedIndex}`);

        const res = combat.submitAnswer(q.correctIndex);
        assert.equal(res.correct, true);
        assert.equal(combat.turn, turn + 1);
      }
    });

    test('TC-ADV-17: Scenario with empty question pool throws descriptive Error when submitting answer', () => {
      const emptyScenario = {
        id: 'empty_pool',
        enemy: { maxShield: 100 },
        questions: []
      };
      const combat = new Combat(emptyScenario);
      assert.equal(combat.getCurrentQuestion(), null);

      assert.throws(() => {
        combat.submitAnswer(0);
      }, /No question available in current combat encounter/);
    });
  });
});
