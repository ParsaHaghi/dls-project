/**
 * German Learning RPG MVP - Content Loader & Schema Validator
 * 
 * ESM class providing deep schema validation, dual-environment loading
 * (Node.js filesystem / Browser fetch), and structured query getters for
 * German A1 curriculum vocabulary, grammar rules, and story combat scenarios.
 */

export class ContentLoader {
  /**
   * Required scenario identifiers (accepts canonical IDs or standard aliases).
   */
  static REQUIRED_SCENARIOS = [
    { canonical: 'airport_customs', aliases: ['airport_customs', 'scenario_airport', 'airport'] },
    { canonical: 'finding_directions', aliases: ['finding_directions', 'scenario_directions', 'directions'] },
    { canonical: 'cafe', aliases: ['cafe', 'scenario_cafe', 'cafe_scenario'] }
  ];

  /**
   * Deeply validates the raw content database object against the A1 schema.
   * 
   * @param {unknown} rawData - Parsed JSON content data
   * @returns {{ valid: boolean, errors: string[], data: Object|null }}
   */
  static validate(rawData) {
    const errors = [];

    if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
      return {
        valid: false,
        errors: ['Content database root must be a non-null object.'],
        data: null
      };
    }

    // 1. Validate Metadata
    if (!rawData.metadata || typeof rawData.metadata !== 'object') {
      errors.push('Missing required "metadata" object.');
    } else {
      const meta = rawData.metadata;
      if (!meta.schemaVersion || typeof meta.schemaVersion !== 'string') {
        errors.push('metadata.schemaVersion must be a non-empty string.');
      }
      if (meta.targetLevel !== 'A1') {
        errors.push(`metadata.targetLevel must be "A1", received "${meta.targetLevel}".`);
      }
      if (!meta.language || typeof meta.language !== 'string' || !meta.language.startsWith('de')) {
        errors.push(`metadata.language must be a German locale string (e.g., "de-DE"), received "${meta.language}".`);
      }
    }

    // 2. Validate Vocabulary Catalog
    if (!Array.isArray(rawData.vocabulary)) {
      errors.push('Missing required "vocabulary" array.');
    } else if (rawData.vocabulary.length < 5) {
      errors.push(`Vocabulary array must contain at least 5 items, found ${rawData.vocabulary.length}.`);
    } else {
      const vocabIds = new Set();
      rawData.vocabulary.forEach((item, idx) => {
        if (!item || typeof item !== 'object') {
          errors.push(`vocabulary[${idx}] must be a non-null object.`);
          return;
        }
        if (!item.id || typeof item.id !== 'string') {
          errors.push(`vocabulary[${idx}].id must be a non-empty string.`);
        } else if (vocabIds.has(item.id)) {
          errors.push(`Duplicate vocabulary ID "${item.id}" at index ${idx}.`);
        } else {
          vocabIds.add(item.id);
        }

        if (!item.german || typeof item.german !== 'string') {
          errors.push(`vocabulary[${idx}].german must be a non-empty string.`);
        }
        if (!item.english || typeof item.english !== 'string') {
          errors.push(`vocabulary[${idx}].english must be a non-empty string.`);
        }
        if (!item.partOfSpeech || typeof item.partOfSpeech !== 'string') {
          errors.push(`vocabulary[${idx}].partOfSpeech must be a valid part of speech string.`);
        }
        const theme = item.theme || item.category;
        if (!theme || typeof theme !== 'string') {
          errors.push(`vocabulary[${idx}] must have a valid "theme" or "category" string.`);
        }
      });
    }

    // 3. Validate Grammar Categories
    const grammarList = Array.isArray(rawData.grammarCategories)
      ? rawData.grammarCategories
      : (rawData.grammarCategories && typeof rawData.grammarCategories === 'object')
        ? Object.values(rawData.grammarCategories)
        : null;

    if (!grammarList || grammarList.length === 0) {
      errors.push('Missing required "grammarCategories" array or object.');
    } else {
      grammarList.forEach((cat, idx) => {
        if (!cat || typeof cat !== 'object') {
          errors.push(`grammarCategories[${idx}] must be a non-null object.`);
          return;
        }
        if (!cat.id || typeof cat.id !== 'string') {
          errors.push(`grammarCategories[${idx}].id must be a non-empty string.`);
        }
        if (!cat.title || typeof cat.title !== 'string') {
          errors.push(`grammarCategories[${idx}].title must be a non-empty string.`);
        }
        if (!cat.description || typeof cat.description !== 'string') {
          errors.push(`grammarCategories[${idx}].description must be a non-empty string.`);
        }
      });
    }

    // 4. Validate Scenarios & Scenario Questions
    const scenarioList = Array.isArray(rawData.scenarios)
      ? rawData.scenarios
      : (rawData.scenarios && typeof rawData.scenarios === 'object')
        ? Object.values(rawData.scenarios)
        : null;

    if (!scenarioList || scenarioList.length === 0) {
      errors.push('Missing required "scenarios" array or object.');
    } else {
      const scenarioMap = new Map();
      scenarioList.forEach((sc, idx) => {
        if (!sc || typeof sc !== 'object') {
          errors.push(`scenarios[${idx}] must be a non-null object.`);
          return;
        }
        if (!sc.id || typeof sc.id !== 'string') {
          errors.push(`scenarios[${idx}].id must be a non-empty string.`);
          return;
        }

        scenarioMap.set(sc.id.toLowerCase(), sc);
        if (sc.alias && typeof sc.alias === 'string') {
          scenarioMap.set(sc.alias.toLowerCase(), sc);
        }

        if (!sc.title || typeof sc.title !== 'string') {
          errors.push(`Scenario "${sc.id}" missing valid "title".`);
        }
        if (!sc.npc || typeof sc.npc !== 'object' || !sc.npc.name) {
          errors.push(`Scenario "${sc.id}" missing valid "npc" with "name".`);
        }

        // Validate Scenario Questions
        if (!Array.isArray(sc.questions) || sc.questions.length === 0) {
          errors.push(`Scenario "${sc.id}" must contain a non-empty "questions" array.`);
        } else {
          const qIds = new Set();
          sc.questions.forEach((q, qIdx) => {
            if (!q || typeof q !== 'object') {
              errors.push(`Scenario "${sc.id}" questions[${qIdx}] must be an object.`);
              return;
            }
            if (!q.id || typeof q.id !== 'string') {
              errors.push(`Scenario "${sc.id}" questions[${qIdx}].id must be a non-empty string.`);
            } else if (qIds.has(q.id)) {
              errors.push(`Scenario "${sc.id}" duplicate question ID "${q.id}" at index ${qIdx}.`);
            } else {
              qIds.add(q.id);
            }

            if (!q.prompt || typeof q.prompt !== 'string') {
              errors.push(`Question "${q.id || qIdx}" in scenario "${sc.id}" missing valid "prompt".`);
            }

            if (!Array.isArray(q.options) || q.options.length < 2) {
              errors.push(`Question "${q.id || qIdx}" in scenario "${sc.id}" must have at least 2 options.`);
            } else {
              // Validate correct index / answer
              let resolvedIndex = q.correctIndex;
              if (typeof resolvedIndex !== 'number' && typeof q.correctAnswer === 'string') {
                resolvedIndex = q.options.indexOf(q.correctAnswer);
              }

              if (typeof resolvedIndex !== 'number' || !Number.isInteger(resolvedIndex) || resolvedIndex < 0 || resolvedIndex >= q.options.length) {
                errors.push(`Question "${q.id || qIdx}" in scenario "${sc.id}" has invalid correctIndex (${q.correctIndex}) for ${q.options.length} options.`);
              }
            }

            if (!q.explanation || typeof q.explanation !== 'string') {
              errors.push(`Question "${q.id || qIdx}" in scenario "${sc.id}" missing valid "explanation".`);
            }
          });
        }
      });

      // Verify all 3 required scenarios exist
      ContentLoader.REQUIRED_SCENARIOS.forEach(({ canonical, aliases }) => {
        const found = aliases.some(alias => scenarioMap.has(alias.toLowerCase()));
        if (!found) {
          errors.push(`Missing required scenario "${canonical}" (or aliases: ${aliases.join(', ')}).`);
        }
      });
    }

    return {
      valid: errors.length === 0,
      errors,
      data: errors.length === 0 ? rawData : null
    };
  }

  /**
   * Creates a ContentLoader instance from validated content data.
   * 
   * @param {Object} contentData - Validated database object
   */
  constructor(contentData) {
    const validation = ContentLoader.validate(contentData);
    if (!validation.valid) {
      throw new Error(`ContentLoader validation failed:\n- ${validation.errors.join('\n- ')}`);
    }

    this.data = contentData;
    this._scenarioMap = new Map();
    this._vocabMap = new Map();
    this._vocabByTheme = new Map();
    this._grammarMap = new Map();

    this._indexData();
  }

  /**
   * Internal method to build lookups for fast retrieval.
   * @private
   */
  _indexData() {
    // Index Scenarios
    const scenarios = Array.isArray(this.data.scenarios)
      ? this.data.scenarios
      : Object.values(this.data.scenarios);

    scenarios.forEach(sc => {
      this._scenarioMap.set(sc.id.toLowerCase(), sc);
      if (sc.alias) {
        this._scenarioMap.set(sc.alias.toLowerCase(), sc);
      }
    });

    // Map required scenario aliases so canonical lookups always work
    ContentLoader.REQUIRED_SCENARIOS.forEach(({ canonical, aliases }) => {
      const matched = aliases.map(a => this._scenarioMap.get(a.toLowerCase())).find(Boolean);
      if (matched) {
        aliases.forEach(a => {
          this._scenarioMap.set(a.toLowerCase(), matched);
        });
      }
    });

    // Index Vocabulary
    this.data.vocabulary.forEach(item => {
      this._vocabMap.set(item.id, item);
      const theme = (item.theme || item.category || 'general').toLowerCase();
      if (!this._vocabByTheme.has(theme)) {
        this._vocabByTheme.set(theme, []);
      }
      this._vocabByTheme.get(theme).push(item);
    });

    // Index Grammar
    const grammarList = Array.isArray(this.data.grammarCategories)
      ? this.data.grammarCategories
      : Object.values(this.data.grammarCategories);

    grammarList.forEach(g => {
      this._grammarMap.set(g.id, g);
    });
  }

  /**
   * Gets database metadata.
   * @returns {Object}
   */
  getMetadata() {
    return { ...this.data.metadata };
  }

  /**
   * Returns list of all available scenarios.
   * @returns {Array<Object>}
   */
  getScenarios() {
    const unique = new Set();
    const result = [];
    const rawList = Array.isArray(this.data.scenarios)
      ? this.data.scenarios
      : Object.values(this.data.scenarios);

    rawList.forEach(sc => {
      if (!unique.has(sc.id)) {
        unique.add(sc.id);
        result.push(sc);
      }
    });
    return result;
  }

  /**
   * Retrieves a scenario by ID or alias.
   * 
   * @param {string} scenarioId - 'airport_customs' | 'finding_directions' | 'cafe' (or aliases)
   * @returns {Object|null}
   */
  getScenario(scenarioId) {
    if (!scenarioId || typeof scenarioId !== 'string') {
      return null;
    }
    const cleanId = scenarioId.trim().toLowerCase();
    return this._scenarioMap.get(cleanId) || null;
  }

  /**
   * Returns canonical scenario IDs.
   * @returns {string[]}
   */
  getScenarioIds() {
    return this.getScenarios().map(s => s.id);
  }

  /**
   * Returns all vocabulary items.
   * @returns {Array<Object>}
   */
  getVocabulary() {
    return [...this.data.vocabulary];
  }

  /**
   * Returns a vocabulary item by ID.
   * @param {string} id 
   * @returns {Object|null}
   */
  getVocabularyById(id) {
    return this._vocabMap.get(id) || null;
  }

  /**
   * Returns vocabulary items filtered by theme or category.
   * 
   * @param {string} theme - e.g. 'greetings', 'travel_airport', 'city_directions', 'food_drinks'
   * @returns {Array<Object>}
   */
  getVocabularyByTheme(theme) {
    if (!theme || typeof theme !== 'string') {
      return [];
    }
    const cleanTheme = theme.trim().toLowerCase();
    return this._vocabByTheme.get(cleanTheme) || [];
  }

  /**
   * Returns all grammar categories.
   * @returns {Array<Object>}
   */
  getGrammarCategories() {
    return Array.isArray(this.data.grammarCategories)
      ? [...this.data.grammarCategories]
      : Object.values(this.data.grammarCategories);
  }

  /**
   * Returns a grammar category by ID.
   * @param {string} id 
   * @returns {Object|null}
   */
  getGrammarCategory(id) {
    return this._grammarMap.get(id) || null;
  }

  /**
   * Returns all questions for a scenario.
   * 
   * @param {string} scenarioId 
   * @returns {Array<Object>}
   */
  getQuestions(scenarioId) {
    const scenario = this.getScenario(scenarioId);
    return scenario && Array.isArray(scenario.questions) ? [...scenario.questions] : [];
  }

  /**
   * Returns a randomized subset of questions for a scenario.
   * 
   * @param {string} scenarioId - Scenario ID
   * @param {number} [count=5] - Number of questions to return
   * @returns {Array<Object>}
   */
  getRandomQuestions(scenarioId, count = 5) {
    const questions = this.getQuestions(scenarioId);
    if (questions.length === 0) {
      return [];
    }

    // Fisher-Yates shuffle on a shallow copy
    const shuffled = [...questions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, Math.min(count, shuffled.length));
  }

  /**
   * Factory: creates ContentLoader instance from raw JSON string.
   * 
   * @param {string} jsonString 
   * @returns {ContentLoader}
   */
  static fromJSON(jsonString) {
    if (typeof jsonString !== 'string') {
      throw new TypeError('ContentLoader.fromJSON expects a JSON string.');
    }
    const parsed = JSON.parse(jsonString);
    return new ContentLoader(parsed);
  }

  /**
   * Factory: creates ContentLoader instance from a file path (Node.js) or URL (Browser).
   * 
   * @param {string} filePath - Absolute/relative filesystem path or resource path
   * @returns {Promise<ContentLoader>}
   */
  static async fromFile(filePath) {
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      // Node.js environment
      const fs = await import('node:fs/promises');
      const content = await fs.readFile(filePath, 'utf-8');
      return ContentLoader.fromJSON(content);
    } else {
      // Browser or web worker environment fallback
      return ContentLoader.fromUrl(filePath);
    }
  }

  /**
   * Factory: creates ContentLoader instance from a remote or local URL using fetch.
   * 
   * @param {string} url - Fetch URL
   * @returns {Promise<ContentLoader>}
   */
  static async fromUrl(url) {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch content database from "${url}": HTTP ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    return new ContentLoader(data);
  }

  /**
   * Smart loader: loads the default bundled German A1 database.
   * Resolves relative path correctly in Node.js (via import.meta.url) and browser.
   * 
   * @param {string} [customPath] - Optional override path
   * @returns {Promise<ContentLoader>}
   */
  static async loadDefault(customPath) {
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      const path = await import('node:path');
      const url = await import('node:url');
      const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
      const targetPath = customPath || path.resolve(__dirname, '../../data/german_a1_content.json');
      return ContentLoader.fromFile(targetPath);
    } else {
      const targetUrl = customPath || './data/german_a1_content.json';
      return ContentLoader.fromUrl(targetUrl);
    }
  }
}
