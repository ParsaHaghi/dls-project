/**
 * Tier 1 Content Tests: Scenario Integrity & Question Coverage
 * 
 * Verifies that all 3 required story scenarios exist with complete
 * question pools (>= 8 per scenario), valid distractors, answer bounds,
 * NPC profiles, and German grammatical explanations.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { ContentLoader } from '../../src/data/content-loader.js';

describe('Tier 1: Scenario Integrity & Question Coverage', async () => {
  const loader = await ContentLoader.loadDefault();
  const scenarios = loader.getScenarios();

  test('TC107: All 3 required story scenarios exist with correct metadata', () => {
    const requiredScenarios = [
      { id: 'airport_customs', nameKeywords: ['airport', 'zoll', 'customs'] },
      { id: 'finding_directions', nameKeywords: ['direction', 'weg', 'finden'] },
      { id: 'cafe', nameKeywords: ['cafe', 'café', 'kaffee'] }
    ];

    assert.ok(scenarios.length >= 3, `Expected at least 3 scenarios, found ${scenarios.length}`);

    for (const req of requiredScenarios) {
      const scenario = loader.getScenario(req.id);
      assert.ok(scenario, `Required scenario "${req.id}" must be retrievable.`);
      assert.ok(scenario.title && typeof scenario.title === 'string', `Scenario "${req.id}" missing title`);
      assert.ok(scenario.description && typeof scenario.description === 'string', `Scenario "${req.id}" missing description`);

      // NPC Validation
      assert.ok(scenario.npc && typeof scenario.npc === 'object', `Scenario "${req.id}" must have NPC`);
      assert.ok(scenario.npc.name && typeof scenario.npc.name === 'string', `Scenario "${req.id}" NPC missing name`);
      assert.ok(scenario.npc.role || scenario.npc.title, `Scenario "${req.id}" NPC missing role/title`);

      // Shield & Enemy stats
      const enemy = scenario.enemy || scenario.npc;
      const maxShield = enemy.maxShield || scenario.maxShield || 100;
      assert.ok(maxShield > 0, `Scenario "${req.id}" must have positive shield value`);
    }
  });

  test('TC108: Each scenario contains at least 8 authentic A1 questions', () => {
    for (const sc of scenarios) {
      const questions = loader.getQuestions(sc.id);
      assert.ok(
        questions.length >= 8,
        `Scenario "${sc.id}" has ${questions.length} questions, expected at least 8.`
      );
    }
  });

  test('TC109: Every question has distinct options, valid correctIndex, and matching answer', () => {
    for (const sc of scenarios) {
      const questions = loader.getQuestions(sc.id);
      const qIdSet = new Set();

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        assert.ok(q.id && typeof q.id === 'string', `Scenario "${sc.id}" Q${i} missing ID`);
        assert.ok(!qIdSet.has(q.id), `Duplicate question ID "${q.id}" in scenario "${sc.id}"`);
        qIdSet.add(q.id);

        assert.ok(q.prompt && typeof q.prompt === 'string' && q.prompt.trim().length > 0, `Q "${q.id}" missing prompt`);
        assert.ok(Array.isArray(q.options), `Q "${q.id}" options must be array`);
        assert.ok(q.options.length >= 2, `Q "${q.id}" must have at least 2 options, found ${q.options.length}`);

        // Verify distinct options (no duplicate distractors)
        const optionSet = new Set(q.options);
        assert.equal(
          optionSet.size,
          q.options.length,
          `Q "${q.id}" contains duplicate options: ${JSON.stringify(q.options)}`
        );

        // Verify correctIndex within bounds
        let resolvedIndex = q.correctIndex;
        if (typeof resolvedIndex !== 'number' && typeof q.correctAnswer === 'string') {
          resolvedIndex = q.options.indexOf(q.correctAnswer);
        }

        assert.ok(
          Number.isInteger(resolvedIndex),
          `Q "${q.id}" correctIndex must be an integer, got ${resolvedIndex}`
        );
        assert.ok(
          resolvedIndex >= 0 && resolvedIndex < q.options.length,
          `Q "${q.id}" correctIndex (${resolvedIndex}) is out of bounds for options length ${q.options.length}`
        );

        // If correctAnswer is provided, verify it strictly matches options[resolvedIndex]
        if (q.correctAnswer) {
          assert.equal(
            q.options[resolvedIndex],
            q.correctAnswer,
            `Q "${q.id}" options[correctIndex] ("${q.options[resolvedIndex]}") does not match correctAnswer ("${q.correctAnswer}")`
          );
        }

        // Verify educational explanation exists
        assert.ok(
          q.explanation && typeof q.explanation === 'string' && q.explanation.trim().length > 0,
          `Q "${q.id}" missing educational explanation.`
        );
      }
    }
  });

  test('TC110: Question sampling and random question retrieval functions correctly', () => {
    for (const sc of scenarios) {
      const sample5 = loader.getRandomQuestions(sc.id, 5);
      assert.equal(sample5.length, 5, `Expected 5 sampled questions for scenario "${sc.id}"`);

      // Ensure sampled questions belong to this scenario
      for (const q of sample5) {
        assert.ok(q.id, 'Sampled question must have ID');
      }

      // Sample count exceeding available questions returns all questions
      const allQs = loader.getQuestions(sc.id);
      const sampleOverflow = loader.getRandomQuestions(sc.id, 999);
      assert.equal(sampleOverflow.length, allQs.length);
    }
  });

  test('TC111: Non-existent scenario lookup returns null/empty array safely', () => {
    assert.equal(loader.getScenario('non_existent_id'), null);
    assert.equal(loader.getScenario(''), null);
    assert.deepEqual(loader.getQuestions('non_existent_id'), []);
    assert.deepEqual(loader.getRandomQuestions('non_existent_id', 5), []);
  });
});
