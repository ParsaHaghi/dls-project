/**
 * German Learning RPG MVP - Audio Controller & Speech Synthesis
 * 
 * Provides zero-asset Web Audio API synthesized sound effects
 * (chimes, hits, coins, fanfare) and browser SpeechSynthesis
 * for authentic German (de-DE) word and sentence pronunciation.
 */

export class AudioController {
  constructor() {
    this.soundEnabled = true;
    this.speechEnabled = true;
    this.volume = 0.8;
    this.speechRate = 0.9;
    this.ctx = null;
    this._germanVoice = null;
    this._initialized = false;

    // Load persisted settings if available
    this._loadSettings();
  }

  /**
   * Initializes or resumes the AudioContext on first user gesture.
   */
  init() {
    if (this._initialized && this.ctx && this.ctx.state === 'running') {
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!this.ctx) {
          this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this._initialized = true;
      }
    } catch (_) {
      // Graceful fallback for non-browser or restricted environments
    }

    this._initSpeechVoice();
  }

  /**
   * Caches available German speech synthesis voice.
   * @private
   */
  _initSpeechVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const findVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices || voices.length === 0) return;

      // Prefer high-quality German voice (de-DE, de-AT, de-CH)
      this._germanVoice = voices.find(v => v.lang === 'de-DE') ||
                          voices.find(v => v.lang.startsWith('de')) ||
                          null;
    };

    findVoice();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = findVoice;
    }
  }

  /**
   * Loads audio preferences from localStorage.
   * @private
   */
  _loadSettings() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem('german_rpg_audio_settings');
        if (saved) {
          const cfg = JSON.parse(saved);
          if (typeof cfg.soundEnabled === 'boolean') this.soundEnabled = cfg.soundEnabled;
          if (typeof cfg.speechEnabled === 'boolean') this.speechEnabled = cfg.speechEnabled;
          if (typeof cfg.volume === 'number') this.volume = cfg.volume;
        }
      }
    } catch (_) {}
  }

  /**
   * Saves audio preferences to localStorage.
   * @private
   */
  _saveSettings() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem('german_rpg_audio_settings', JSON.stringify({
          soundEnabled: this.soundEnabled,
          speechEnabled: this.speechEnabled,
          volume: this.volume
        }));
      }
    } catch (_) {}
  }

  // ==========================================
  // Settings & Toggles
  // ==========================================

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    this._saveSettings();
    return this.soundEnabled;
  }

  toggleSpeech() {
    this.speechEnabled = !this.speechEnabled;
    this._saveSettings();
    return this.speechEnabled;
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0.8));
    this._saveSettings();
  }

  // ==========================================
  // Synthesized Sound Effects (Web Audio API)
  // ==========================================

  /**
   * Plays a single tone with envelope.
   * @private
   */
  _playTone(freq, type = 'sine', duration = 0.2, startTimeOffset = 0, gainLevel = 0.3) {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime + startTimeOffset;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      const targetGain = gainLevel * this.volume;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, targetGain), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    } catch (_) {}
  }

  /**
   * UI Click sound.
   */
  playClick() {
    this._playTone(600, 'triangle', 0.05, 0, 0.2);
  }

  /**
   * Joyful chime for correct German answer (C5 -> E5 -> G5).
   */
  playCorrect() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(523.25, 'triangle', 0.15, 0.00, 0.35); // C5
    this._playTone(659.25, 'triangle', 0.18, 0.08, 0.40); // E5
    this._playTone(783.99, 'sine', 0.30, 0.16, 0.45);     // G5
  }

  /**
   * Low buzzy tone for incorrect answer.
   */
  playIncorrect() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(220.00, 'sawtooth', 0.18, 0.00, 0.25); // A3
    this._playTone(196.00, 'sawtooth', 0.25, 0.10, 0.30); // G3
  }

  /**
   * Punchy hit/impact sound for shield damage.
   */
  playShieldHit() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);

      gain.gain.setValueAtTime(0.3 * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
    } catch (_) {}
  }

  /**
   * Crystalline shatter effect when enemy shield breaks to 0.
   */
  playShieldBreak() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(880, 'triangle', 0.2, 0.00, 0.4);
    this._playTone(1174.66, 'sine', 0.25, 0.06, 0.45);
    this._playTone(1760, 'sine', 0.35, 0.12, 0.5);
  }

  /**
   * Double high-pitch sparkle chime for coin gain / shop buy.
   */
  playCoin() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(987.77, 'sine', 0.12, 0.00, 0.35); // B5
    this._playTone(1318.51, 'triangle', 0.25, 0.08, 0.4); // E6
  }

  /**
   * Celebratory victory fanfare.
   */
  playVictory() {
    if (!this.soundEnabled) return;
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      this._playTone(freq, 'triangle', 0.3, i * 0.12, 0.4);
    });
  }

  /**
   * Descending tone for defeat.
   */
  playDefeat() {
    if (!this.soundEnabled) return;
    this.init();
    const notes = [392.00, 349.23, 311.13, 293.66]; // G4, F4, Eb4, D4
    notes.forEach((freq, i) => {
      this._playTone(freq, 'sine', 0.35, i * 0.16, 0.35);
    });
  }

  /**
   * Door opening latch & chime sound effect for building transitions.
   */
  playDoorOpen() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(280, 'triangle', 0.10, 0.00, 0.25);
    this._playTone(440, 'sine', 0.18, 0.04, 0.30);
    this._playTone(660, 'triangle', 0.22, 0.09, 0.35);
  }

  /**
   * Door closing thud & latch sound effect.
   */
  playDoorClose() {
    if (!this.soundEnabled) return;
    this.init();
    this._playTone(220, 'square', 0.08, 0.00, 0.30);
    this._playTone(110, 'sine', 0.16, 0.04, 0.35);
  }

  // ==========================================
  // German Speech Synthesis (de-DE)
  // ==========================================

  /**
   * Pronounces a German word or sentence with native TTS.
   * @param {string} text - German text to pronounce
   * @param {number} [rate=0.9] - Speech rate (0.5 to 1.5)
   */
  speakGerman(text, rate = null) {
    if (!this.speechEnabled || !text) return;
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending utterance

      const cleanText = String(text).replace(/[\/()[\]]/g, ' ').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'de-DE';
      utterance.rate = rate || this.speechRate;
      utterance.volume = this.volume;

      if (this._germanVoice) {
        utterance.voice = this._germanVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  }
}
