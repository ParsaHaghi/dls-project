/**
 * Tier 1 Content Tests: Schema & Structural Validation
 * 
 * Verifies that the JSON database conforms to schema requirements,
 * contains metadata, valid vocabulary entries with articles/genders,
 * grammar categories, and that ContentLoader properly validates valid and invalid data.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ContentLoader } from '../../src/data/content-loader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONTENT_PATH = path.resolve(__dirname, '../../data/german_a1_content.json');

describe('Tier 1: Content Database Schema Validation', () => {
  let rawContent;
  let parsedJson;

  test('TC101: JSON file exists and is valid readable JSON', () => {
    assert.ok(fs.existsSync(CONTENT_PATH), `Content file must exist at ${CONTENT_PATH}`);
    rawContent = fs.readFileSync(CONTENT_PATH, 'utf-8');
    assert.ok(rawContent.length > 0, 'Content file must not be empty');
    parsedJson = JSON.parse(rawContent);
    assert.equal(typeof parsedJson, 'object', 'Root JSON must be an object');
    assert.ok(parsedJson !== null, 'Root JSON must not be null');
  });

  test('TC102: Database metadata complies with A1 specification', () => {
    const meta = parsedJson.metadata;
    assert.ok(meta, 'Must contain metadata object');
    assert.equal(typeof meta.schemaVersion, 'string', 'schemaVersion must be string');
    assert.equal(meta.targetLevel, 'A1', 'targetLevel must be "A1"');
    assert.ok(meta.language.startsWith('de'), 'language must be German locale');
    assert.ok(meta.title.length > 0, 'title must be non-empty string');
    assert.ok(meta.description.length > 0, 'description must be non-empty string');
  });

  test('TC103: Vocabulary catalog contains rich A1 terms with valid fields', () => {
    const vocab = parsedJson.vocabulary;
    assert.ok(Array.isArray(vocab), 'vocabulary must be an array');
    assert.ok(vocab.length >= 30, `Expected at least 30 vocabulary items, found ${vocab.length}`);

    const idSet = new Set();
    const validGenders = ['masculine', 'feminine', 'neuter', null];
    const validArticles = ['der', 'die', 'das', null];
    const validPartsOfSpeech = ['noun', 'verb', 'adjective', 'preposition', 'phrase', 'pronoun', 'adverb', 'conjunction', 'number', 'numeral'];

    for (const item of vocab) {
      assert.ok(item.id && typeof item.id === 'string', `Item missing id: ${JSON.stringify(item)}`);
      assert.ok(!idSet.has(item.id), `Duplicate vocabulary ID found: "${item.id}"`);
      idSet.add(item.id);

      assert.ok(item.german && typeof item.german === 'string', `Item "${item.id}" missing german term`);
      assert.ok(item.english && typeof item.english === 'string', `Item "${item.id}" missing english term`);
      assert.ok(validPartsOfSpeech.includes(item.partOfSpeech), `Item "${item.id}" has invalid partOfSpeech: ${item.partOfSpeech}`);

      // Noun-specific rules
      if (item.partOfSpeech === 'noun') {
        assert.ok(validGenders.includes(item.gender), `Noun "${item.id}" has invalid gender: ${item.gender}`);
        assert.ok(validArticles.includes(item.article), `Noun "${item.id}" has invalid article: ${item.article}`);
        // In German, nouns must start with a capital letter (or the article before it)
        const pureGermanWord = item.german.replace(/^(der|die|das)\s+/i, '');
        assert.equal(
          pureGermanWord[0],
          pureGermanWord[0].toUpperCase(),
          `German noun "${item.german}" must be capitalized.`
        );
      }

      // Check sample sentences & theme
      assert.ok(item.sampleSentenceGerman && typeof item.sampleSentenceGerman === 'string', `Item "${item.id}" missing sampleSentenceGerman`);
      assert.ok(item.sampleSentenceEnglish && typeof item.sampleSentenceEnglish === 'string', `Item "${item.id}" missing sampleSentenceEnglish`);
      const theme = item.theme || item.category;
      assert.ok(theme && typeof theme === 'string', `Item "${item.id}" missing theme/category`);
    }
  });

  test('TC104: Grammar categories cover core A1 pedagogical topics', () => {
    const grammar = parsedJson.grammarCategories;
    assert.ok(grammar, 'Must contain grammarCategories');
    const categories = Array.isArray(grammar) ? grammar : Object.values(grammar);
    assert.ok(categories.length >= 4, `Expected at least 4 grammar categories, found ${categories.length}`);

    const expectedCategoryKeys = ['articles', 'conjugation', 'prepositions', 'modal', 'fragen'];
    const foundIds = categories.map(c => (c.id || '').toLowerCase());

    for (const expected of expectedCategoryKeys) {
      const match = foundIds.some(id => id.includes(expected));
      assert.ok(match, `Expected grammar categories to cover topic containing "${expected}", found: ${foundIds.join(', ')}`);
    }

    for (const cat of categories) {
      assert.ok(cat.id && typeof cat.id === 'string', 'Category must have id');
      assert.ok(cat.title && typeof cat.title === 'string', `Category "${cat.id}" must have title`);
      assert.ok(cat.description && typeof cat.description === 'string', `Category "${cat.id}" must have description`);
    }
  });

  test('TC105: ContentLoader class successfully validates and loads data', async () => {
    const validation = ContentLoader.validate(parsedJson);
    assert.equal(validation.valid, true, `ContentLoader validation failed with errors: ${validation.errors.join(', ')}`);
    assert.equal(validation.errors.length, 0);

    const loader = new ContentLoader(parsedJson);
    assert.ok(loader, 'ContentLoader instance should be instantiated');

    const meta = loader.getMetadata();
    assert.equal(meta.targetLevel, 'A1');

    const allVocab = loader.getVocabulary();
    assert.ok(allVocab.length >= 30);

    const greetingsVocab = loader.getVocabularyByTheme('greetings');
    assert.ok(Array.isArray(greetingsVocab));
    assert.ok(greetingsVocab.length > 0, 'Should find vocabulary in "greetings" theme');

    const loadedViaDefault = await ContentLoader.loadDefault();
    assert.ok(loadedViaDefault, 'ContentLoader.loadDefault() must resolve successfully');
  });

  test('TC106: ContentLoader rejects malformed or incomplete data', () => {
    // Null / non-object root
    assert.equal(ContentLoader.validate(null).valid, false);
    assert.equal(ContentLoader.validate([]).valid, false);

    // Missing metadata
    const noMeta = { ...parsedJson, metadata: null };
    assert.equal(ContentLoader.validate(noMeta).valid, false);

    // Invalid targetLevel
    const badLevel = { ...parsedJson, metadata: { ...parsedJson.metadata, targetLevel: 'C2' } };
    assert.equal(ContentLoader.validate(badLevel).valid, false);

    // Missing scenarios
    const noScenarios = { ...parsedJson, scenarios: [] };
    assert.equal(ContentLoader.validate(noScenarios).valid, false);

    // Missing required scenario
    const partialScenarios = {
      ...parsedJson,
      scenarios: [parsedJson.scenarios[0]]
    };
    assert.equal(ContentLoader.validate(partialScenarios).valid, false);
  });
});
