/**
 * German Learning RPG MVP - Combat State Machine
 * 
 * Manages turn-based combat encounters against German story NPCs.
 * Calculates shield damage, streak multipliers, player health penalties,
 * victory/defeat transitions, and educational feedback.
 */

export const COMBAT_PHASES = {
  IDLE: 'IDLE',
  QUESTION: 'QUESTION',
  EVALUATING: 'EVALUATING',
  ACTIVE: 'ACTIVE',
  VICTORY: 'VICTORY',
  DEFEAT: 'DEFEAT'
};

export const COMBAT_CONSTANTS = {
  BASE_DAMAGE: 25,
  PLAYER_PENALTY: 25,
  BASE_VICTORY_COINS: 50,
  COINS_PER_STREAK: 5,
  MAX_HEALTH_BONUS_COINS: 20,
  CONSOLATION_COINS: 10,
  VICTORY_XP: 100,
  DEFAULT_MAX_SHIELD: 100,
  DEFAULT_PLAYER_HP: 100
};

export class Combat {
  /**
   * @param {Object} scenario - Validated scenario object
   * @param {Array<Object>} [questions] - Optional explicit question pool override
   */
  constructor(scenario, questions = null) {
    if (!scenario || typeof scenario !== 'object') {
      throw new Error('Combat requires a valid scenario object.');
    }

    this.scenarioId = scenario.id || 'scenario_default';
    this.scenarioTitle = scenario.title || 'German Challenge';
    
    // NPC Details
    const npc = scenario.npc || {};
    const enemy = scenario.enemy || {};
    this.npc = {
      name: npc.name || enemy.name || 'NPC',
      role: npc.role || npc.title || 'German Speaker',
      avatar: npc.avatar || npc.icon || '🧑‍💼'
    };
    this.enemyName = this.npc.name;

    // Health and Shields
    const maxShield = enemy.maxShield || scenario.maxShield || COMBAT_CONSTANTS.DEFAULT_MAX_SHIELD;
    this.enemyMaxShield = maxShield;
    this.enemyShield = maxShield;

    this.playerMaxHp = COMBAT_CONSTANTS.DEFAULT_PLAYER_HP;
    this.playerHp = COMBAT_CONSTANTS.DEFAULT_PLAYER_HP;

    // Turn & Streak Tracking
    this.streak = 0;
    this.maxStreak = 0;
    this.turn = 1;
    this.questionIndex = 0;

    // Question Pool
    const pool = questions || scenario.questions || [];
    this.questions = Array.isArray(pool) ? [...pool] : [];

    // State Machine
    this.status = COMBAT_PHASES.ACTIVE;
    this.phase = COMBAT_PHASES.ACTIVE;
    this.lastResult = null;
    this.reward = null;
  }

  /**
   * Returns current active question object.
   * @returns {Object|null}
   */
  get currentQuestion() {
    return this.getCurrentQuestion();
  }

  /**
   * Retrieves the current active question.
   * @returns {Object|null}
   */
  getCurrentQuestion() {
    if (this.status !== COMBAT_PHASES.ACTIVE || this.questions.length === 0) {
      return null;
    }
    const idx = this.questionIndex % this.questions.length;
    return this.questions[idx] || null;
  }

  /**
   * Evaluates player's selected answer option and advances combat state.
   * 
   * @param {number|string} selectedOptionIndex - Index of selected option (0..N) or answer text
   * @returns {Object} Turn outcome result object
   */
  submitAnswer(selectedOptionIndex) {
    if (this.status !== COMBAT_PHASES.ACTIVE) {
      return {
        ignored: true,
        status: this.status,
        phase: this.phase,
        message: `Combat has already ended with status "${this.status}".`
      };
    }

    const currentQ = this.getCurrentQuestion();
    if (!currentQ) {
      throw new Error('No question available in current combat encounter.');
    }

    // Determine correct option index
    let resolvedCorrectIndex = currentQ.correctIndex;
    if (typeof resolvedCorrectIndex !== 'number' && typeof currentQ.correctAnswer === 'string' && Array.isArray(currentQ.options)) {
      resolvedCorrectIndex = currentQ.options.indexOf(currentQ.correctAnswer);
    }

    // Evaluate correctness
    let isCorrect = false;
    if (typeof selectedOptionIndex === 'number') {
      if (typeof resolvedCorrectIndex === 'number') {
        isCorrect = selectedOptionIndex === resolvedCorrectIndex;
      } else if (typeof currentQ.correctAnswer === 'string' && Array.isArray(currentQ.options)) {
        isCorrect = currentQ.options[selectedOptionIndex] === currentQ.correctAnswer;
      }
    } else if (typeof selectedOptionIndex === 'string') {
      if (typeof currentQ.correctAnswer === 'string') {
        isCorrect = selectedOptionIndex === currentQ.correctAnswer;
      } else if (Array.isArray(currentQ.options) && typeof resolvedCorrectIndex === 'number') {
        isCorrect = currentQ.options[resolvedCorrectIndex] === selectedOptionIndex;
      }
    }

    let damage = 0;
    let playerDamage = 0;
    let multiplier = 1.0;

    if (isCorrect) {
      // Multiplier formula: 1.0 + (min(streak, 4) * 0.25)
      // Streak 0: 1.0x -> 25 dmg
      // Streak 1: 1.25x -> 31 dmg (round 31.25)
      // Streak 2: 1.50x -> 38 dmg (round 37.5)
      // Streak 3: 1.75x -> 44 dmg (round 43.75)
      // Streak 4+: 2.0x -> 50 dmg
      multiplier = 1.0 + (Math.min(this.streak, 4) * 0.25);
      damage = Math.round(COMBAT_CONSTANTS.BASE_DAMAGE * multiplier);
      this.enemyShield = Math.max(0, this.enemyShield - damage);

      this.streak++;
      if (this.streak > this.maxStreak) {
        this.maxStreak = this.streak;
      }
    } else {
      this.streak = 0;
      playerDamage = COMBAT_PENALTY_OR_DAMAGE(COMBAT_CONSTANTS.PLAYER_PENALTY);
      this.playerHp = Math.max(0, this.playerHp - playerDamage);
    }

    // Check Victory / Defeat Transitions
    let isVictory = false;
    let isDefeat = false;
    let reward = null;

    if (this.enemyShield <= 0) {
      isVictory = true;
      this.status = COMBAT_PHASES.VICTORY;
      this.phase = COMBAT_PHASES.VICTORY;

      const baseCoins = COMBAT_CONSTANTS.BASE_VICTORY_COINS;
      const streakCoins = this.maxStreak * COMBAT_CONSTANTS.COINS_PER_STREAK;
      const healthCoins = Math.round(COMBAT_CONSTANTS.MAX_HEALTH_BONUS_COINS * (this.playerHp / this.playerMaxHp));
      const totalCoins = baseCoins + streakCoins + healthCoins;

      const stars = this.playerHp >= 75 ? 3 : (this.playerHp >= 50 ? 2 : 1);

      reward = {
        baseCoins,
        streakCoins,
        healthCoins,
        totalCoins,
        xp: COMBAT_CONSTANTS.VICTORY_XP,
        stars
      };
      this.reward = reward;
    } else if (this.playerHp <= 0) {
      isDefeat = true;
      this.status = COMBAT_PHASES.DEFEAT;
      this.phase = COMBAT_PHASES.DEFEAT;

      const consolationCoins = COMBAT_CONSTANTS.CONSOLATION_COINS;
      reward = {
        consolationCoins,
        totalCoins: consolationCoins,
        message: 'Keep practicing! German grammar takes time.'
      };
      this.reward = reward;
    } else {
      // Advance to next turn
      this.questionIndex++;
      this.turn++;
    }

    const defaultExplanation = isCorrect
      ? 'Richtig! (Correct!)'
      : 'Leider falsch. (Unfortunately wrong.)';

    const result = {
      correct: isCorrect,
      isCorrect,
      selectedIndex: selectedOptionIndex,
      correctIndex: resolvedCorrectIndex,
      damage,
      playerDamage,
      streak: this.streak,
      multiplier,
      enemyShield: this.enemyShield,
      maxShield: this.enemyMaxShield,
      playerHp: this.playerHp,
      maxPlayerHp: this.playerMaxHp,
      explanation: currentQ.explanation || defaultExplanation,
      feedback: isCorrect ? 'Richtig!' : 'Falsch!',
      isVictory,
      isDefeat,
      status: this.status,
      phase: this.phase,
      reward
    };

    this.lastResult = result;
    return result;
  }
}

function COMBAT_PENALTY_OR_DAMAGE(val) {
  return val;
}
