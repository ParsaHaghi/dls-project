/**
 * German Learning RPG MVP - Combat View Controller
 * 
 * Manages the turn-based language combat arena: enemy shield meters,
 * question prompts, interactive 4-option response buttons with keyboard shortcuts,
 * visual feedback animations, and educational grammar explanations.
 */

export class CombatView {
  /**
   * @param {HTMLElement} container - Root DOM element for #view-combat
   * @param {Object} engine - GameEngine instance
   * @param {Object} audio - AudioController instance
   * @param {Function} onCombatEnd - Callback when combat ends (isVictory or isDefeat)
   * @param {Function} onExit - Callback when player exits back to scenario selection
   */
  constructor(container, engine, audio, onCombatEnd, onExit) {
    this.container = container;
    this.engine = engine;
    this.audio = audio;
    this.onCombatEnd = onCombatEnd;
    this.onExit = onExit;

    this.isEvaluating = false;
    this._boundKeyHandler = this._handleKeydown.bind(this);
    this._isActive = false;
  }

  /**
   * Activates combat screen and attaches keyboard listeners.
   */
  mount() {
    this._isActive = true;
    window.addEventListener('keydown', this._boundKeyHandler);
    this.render();
  }

  /**
   * Deactivates combat screen and cleans up listeners.
   */
  unmount() {
    this._isActive = false;
    window.removeEventListener('keydown', this._boundKeyHandler);
  }

  /**
   * Keyboard shortcut handler (1-4 keys).
   * @private
   */
  _handleKeydown(e) {
    if (!this._isActive || this.isEvaluating) return;

    // Ignore if input/textarea is focused
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      return;
    }

    const key = e.key;
    if (['1', '2', '3', '4'].includes(key)) {
      const idx = parseInt(key, 10) - 1;
      const buttons = this.container.querySelectorAll('.btn-option');
      if (buttons && buttons[idx]) {
        e.preventDefault();
        buttons[idx].click();
      }
    }
  }

  /**
   * Renders the complete combat arena.
   */
  render() {
    const combat = this.engine.getCombatState();
    if (!combat) {
      this.container.innerHTML = `
        <div class="combat-empty-state">
          <p>Kein aktives Szenario ausgewählt.</p>
          <button id="btn-combat-exit" class="btn btn-primary">Zurück zu den Szenarien</button>
        </div>
      `;
      const exitBtn = this.container.querySelector('#btn-combat-exit');
      if (exitBtn) exitBtn.addEventListener('click', () => this.onExit?.());
      return;
    }

    const currentQ = this.engine.getCurrentQuestion() || combat.questions?.[combat.questionIndex] || null;
    const player = this.engine.getPlayer();

    const enemyShieldPct = Math.max(0, Math.round((combat.enemyShield / combat.enemyMaxShield) * 100));
    const playerHpPct = Math.max(0, Math.round((combat.playerHp / combat.playerMaxHp) * 100));

    const streakMultiplier = 1.0 + (Math.min(combat.streak, 4) * 0.25);
    const grammarCategory = currentQ?.grammarCategory || currentQ?.category || combat.scenarioTitle;

    this.container.innerHTML = `
      <div class="combat-arena">
        <!-- Top Navigation Bar -->
        <div class="combat-top-bar">
          <button id="btn-combat-leave" class="btn btn-ghost btn-sm" title="Szenario verlassen">
            ← Szenario verlassen
          </button>
          <div class="combat-turn-indicator">
            <span class="badge badge-outline">Runde ${combat.turn}</span>
            <span class="combat-scenario-name">${combat.scenarioTitle}</span>
          </div>
        </div>

        <!-- Enemy HUD Card -->
        <div class="combat-hud enemy-hud" id="combat-enemy-card">
          <div class="npc-profile">
            <div class="npc-avatar-frame">
              <span class="npc-avatar">${combat.npc?.avatar || '🧑‍💼'}</span>
            </div>
            <div class="npc-info">
              <h3 class="npc-name" id="combat-enemy-name">${combat.enemyName}</h3>
              <span class="npc-role" id="combat-enemy-role">${combat.npc?.role || 'German Speaker'}</span>
            </div>
          </div>

          <div class="meter-container shield-meter-container">
            <div class="meter-header">
              <span class="meter-label">🛡️ Schild (${combat.enemyShield} / ${combat.enemyMaxShield} HP)</span>
              <span class="meter-pct" id="combat-shield-pct">${enemyShieldPct}%</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill meter-shield" id="combat-shield-bar" style="width: ${enemyShieldPct}%;"></div>
            </div>
          </div>
        </div>

        <!-- Question & Dialogue Prompt Box -->
        <div class="question-container" id="combat-question-box">
          <div class="question-header">
            <span class="grammar-pill" id="combat-grammar-category">
              🏷️ ${grammarCategory}
            </span>
            <button id="btn-audio-prompt" class="btn-icon-sound" title="Auf Deutsch vorlesen">
              🔊 Anhören
            </button>
          </div>

          <div class="question-dialogue">
            <div class="dialogue-bubble">
              <p class="dialogue-german" id="combat-prompt-text">
                ${currentQ ? currentQ.prompt : 'Herausforderung geladen...'}
              </p>
            </div>
          </div>
        </div>

        <!-- 4 Option Buttons Grid -->
        <div class="options-container" id="combat-options-grid">
          ${currentQ && Array.isArray(currentQ.options) ? currentQ.options.map((opt, idx) => `
            <button class="btn-option" data-index="${idx}" id="option-${idx}">
              <span class="option-key-badge">${idx + 1}</span>
              <span class="option-text">${opt}</span>
              <button class="btn-option-speak" data-text="${opt.replace(/"/g, '&quot;')}" title="Aussprache">🔊</button>
            </button>
          `).join('') : '<p class="text-muted">Keine Optionen vorhanden.</p>'}
        </div>

        <!-- Immediate Feedback Toast/Banner -->
        <div class="feedback-banner hidden" id="combat-feedback-banner">
          <div class="feedback-icon" id="feedback-icon"></div>
          <div class="feedback-body">
            <div class="feedback-headline" id="feedback-headline"></div>
            <div class="feedback-explanation" id="feedback-explanation"></div>
          </div>
        </div>

        <!-- Player Combat HUD -->
        <div class="combat-hud player-hud" id="combat-player-card">
          <div class="player-profile-mini">
            <div class="player-avatar-mini">
              ${player.equipped?.hat ? '🎩' : '🧑‍🎓'}
            </div>
            <div class="player-info-mini">
              <span class="player-name-mini">${player.name} (Stufe ${player.level})</span>
              <span class="streak-pill ${combat.streak > 0 ? 'streak-active' : ''}" id="combat-streak-pill">
                🔥 ${combat.streak}x Serie (${streakMultiplier.toFixed(2)}x Schaden)
              </span>
            </div>
          </div>

          <div class="meter-container hp-meter-container">
            <div class="meter-header">
              <span class="meter-label">❤️ Lebenspunkte (${combat.playerHp} / ${combat.playerMaxHp} HP)</span>
              <span class="meter-pct" id="combat-hp-pct">${playerHpPct}%</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill meter-hp" id="combat-player-hp-bar" style="width: ${playerHpPct}%;"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  /**
   * Binds interactive DOM listeners.
   * @private
   */
  _bindEvents() {
    // Leave combat button
    const leaveBtn = this.container.querySelector('#btn-combat-leave');
    if (leaveBtn) {
      leaveBtn.addEventListener('click', () => {
        this.audio.playClick();
        this.onExit?.();
      });
    }

    // Audio read prompt button
    const promptAudioBtn = this.container.querySelector('#btn-audio-prompt');
    if (promptAudioBtn) {
      promptAudioBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentQ = this.engine.getCurrentQuestion();
        if (currentQ) {
          this.audio.speakGerman(currentQ.prompt);
        }
      });
    }

    // Option speak buttons
    const speakBtns = this.container.querySelectorAll('.btn-option-speak');
    speakBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const text = btn.getAttribute('data-text');
        if (text) {
          this.audio.speakGerman(text);
        }
      });
    });

    // Option response buttons
    const optionButtons = this.container.querySelectorAll('.btn-option');
    optionButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // If clicking the speak button inside, do not trigger answer
        if (e.target.closest('.btn-option-speak')) return;
        const idx = parseInt(btn.getAttribute('data-index'), 10);
        this.handleAnswer(idx, btn);
      });
    });
  }

  /**
   * Evaluates player's selected option and triggers visual / audio feedback.
   * 
   * @param {number} optionIndex 
   * @param {HTMLElement} clickedBtn 
   */
  handleAnswer(optionIndex, clickedBtn) {
    if (this.isEvaluating) return;
    this.isEvaluating = true;

    // Disable all option buttons to avoid multi-clicks
    const allOptions = this.container.querySelectorAll('.btn-option');
    allOptions.forEach(b => b.classList.add('disabled'));

    const result = this.engine.submitAnswer(optionIndex);

    // Visual & Audio triggers
    const enemyCard = this.container.querySelector('#combat-enemy-card');
    const playerCard = this.container.querySelector('#combat-player-card');
    const feedbackBanner = this.container.querySelector('#combat-feedback-banner');
    const feedbackIcon = this.container.querySelector('#feedback-icon');
    const feedbackHeadline = this.container.querySelector('#feedback-headline');
    const feedbackExplanation = this.container.querySelector('#feedback-explanation');

    if (result.correct) {
      clickedBtn?.classList.add('btn-correct');
      this.audio.playCorrect();
      this.audio.playShieldHit();

      // Shield shake & spark animation on enemy
      enemyCard?.classList.add('anim-shake', 'anim-hit');
      setTimeout(() => {
        enemyCard?.classList.remove('anim-shake', 'anim-hit');
      }, 500);

      if (feedbackHeadline) {
        feedbackHeadline.innerHTML = `✅ <strong>Richtig!</strong> +${result.damage} Schildschaden (${result.multiplier.toFixed(2)}x Multiplikator)`;
      }
      if (feedbackIcon) feedbackIcon.textContent = '🎉';
      feedbackBanner?.classList.remove('hidden', 'feedback-error');
      feedbackBanner?.classList.add('feedback-success');
    } else {
      clickedBtn?.classList.add('btn-incorrect');
      this.audio.playIncorrect();

      // Highlight the correct answer
      if (typeof result.correctIndex === 'number' && allOptions[result.correctIndex]) {
        allOptions[result.correctIndex].classList.add('btn-correct-hint');
      }

      // Player hurt animation
      playerCard?.classList.add('anim-shake', 'anim-hurt');
      setTimeout(() => {
        playerCard?.classList.remove('anim-shake', 'anim-hurt');
      }, 500);

      if (feedbackHeadline) {
        feedbackHeadline.innerHTML = `❌ <strong>Leider falsch!</strong> -${result.playerDamage} LP`;
      }
      if (feedbackIcon) feedbackIcon.textContent = '⚠️';
      feedbackBanner?.classList.remove('hidden', 'feedback-success');
      feedbackBanner?.classList.add('feedback-error');
    }

    if (feedbackExplanation) {
      feedbackExplanation.textContent = result.explanation || '';
    }

    // Update Meter Bars
    this._updateMeters();

    // Check Combat End Transition
    if (result.isVictory) {
      this.audio.playShieldBreak();
      setTimeout(() => {
        this.audio.playVictory();
        this.isEvaluating = false;
        this.onCombatEnd?.(result);
      }, 1400);
    } else if (result.isDefeat) {
      setTimeout(() => {
        this.audio.playDefeat();
        this.isEvaluating = false;
        this.onCombatEnd?.(result);
      }, 1400);
    } else {
      // Advance to next question after short delay
      setTimeout(() => {
        this.isEvaluating = false;
        this.render();
      }, 1600);
    }
  }

  /**
   * Updates HUD meters with animated CSS transitions.
   * @private
   */
  _updateMeters() {
    const combat = this.engine.getCombatState();
    if (!combat) return;

    const shieldBar = this.container.querySelector('#combat-shield-bar');
    const shieldPctText = this.container.querySelector('#combat-shield-pct');
    const playerHpBar = this.container.querySelector('#combat-player-hp-bar');
    const playerHpPctText = this.container.querySelector('#combat-hp-pct');
    const streakPill = this.container.querySelector('#combat-streak-pill');

    const shieldPct = Math.max(0, Math.round((combat.enemyShield / combat.enemyMaxShield) * 100));
    const hpPct = Math.max(0, Math.round((combat.playerHp / combat.playerMaxHp) * 100));

    if (shieldBar) shieldBar.style.width = `${shieldPct}%`;
    if (shieldPctText) shieldPctText.textContent = `${shieldPct}%`;

    if (playerHpBar) playerHpBar.style.width = `${hpPct}%`;
    if (playerHpPctText) playerHpPctText.textContent = `${hpPct}%`;

    if (streakPill) {
      const mult = 1.0 + (Math.min(combat.streak, 4) * 0.25);
      streakPill.textContent = `🔥 ${combat.streak}x Serie (${mult.toFixed(2)}x Schaden)`;
      if (combat.streak > 0) {
        streakPill.classList.add('streak-active');
      } else {
        streakPill.classList.remove('streak-active');
      }
    }
  }
}
