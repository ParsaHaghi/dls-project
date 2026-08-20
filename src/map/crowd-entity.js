/**
 * German Learning RPG MVP - Pedestrian Crowd & Street German Subsystem
 * 
 * Manages diverse ambient citizen NPCs (Commuters, Students, Tourists, Bakers,
 * Joggers, Police Officers, Children, Seniors) across city sidewalks with:
 *   - Autonomous wander and cyclic sidewalk patrol behaviors
 *   - 4-directional 4-frame walk cycles and idle breathing micro-animations
 *   - Ambient floating German speech bubbles with A1 vocabulary and English subtitles
 *   - Street-level quick German interactions rewarding +5 coins and +10 XP
 *   - Dynamic player-proximity orientation and interaction prompts
 */

import { TILE_SIZE } from './tile-registry.js';
import { getCharacterSourceRect, CROWD_CHARACTER_KEYS } from './procedural-atlas.js';
import { DEFAULT_HITBOX } from './collision.js';

export const CROWD_ARCHETYPES = [
  'commuter',
  'student',
  'tourist',
  'baker',
  'jogger',
  'polizist',
  'kind',
  'senior'
];

/**
 * Curated A1 German ambient dialogues and street phrases categorized by archetype
 */
export const ARCHETYPE_DIALOGUES = {
  commuter: [
    { german: 'Guten Morgen! Die S-Bahn hat heute keine Verspätung.', english: 'Good morning! The train has no delay today.' },
    { german: 'Ich muss pünktlich zur Arbeit kommen.', english: 'I have to get to work on time.' },
    { german: 'Einen schönen Arbeitstag wünsche ich!', english: 'Have a great working day!' },
    { german: 'Entschuldigung, wie spät ist es?', english: 'Excuse me, what time is it?' }
  ],
  student: [
    { german: 'Ich lerne gerade für die Deutschprüfung.', english: 'I am currently studying for the German exam.' },
    { german: 'Die Bibliothek in der Altstadt ist super ruhig.', english: 'The library in Old Town is super quiet.' },
    { german: 'Wo gibt es hier den besten Kaffee?', english: 'Where can I find the best coffee here?' },
    { german: 'Übung macht den Meister!', english: 'Practice makes perfect!' }
  ],
  tourist: [
    { german: 'Entschuldigung, wo ist das Rathaus?', english: 'Excuse me, where is the Town Hall?' },
    { german: 'Sprachburg ist eine wunderschöne Stadt!', english: 'Sprachburg is a beautiful city!' },
    { german: 'Darf ich hier ein Foto machen?', english: 'May I take a photo here?' },
    { german: 'Können Sie mir den Weg zum Markt zeigen?', english: 'Can you show me the way to the market?' }
  ],
  baker: [
    { german: 'Frische Brötchen und Brezeln duften herrlich!', english: 'Fresh bread rolls and pretzels smell wonderful!' },
    { german: 'Möchten Sie ein Stück Apfelkuchen probieren?', english: 'Would you like to try a piece of apple cake?' },
    { german: 'Das Brot ist heute besonders knusprig.', english: 'The bread is especially crispy today.' },
    { german: 'Guten Appetit!', english: 'Enjoy your meal!' }
  ],
  jogger: [
    { german: 'Ein schöner Tag für eine Runde um den See!', english: 'A nice day for a run around the lake!' },
    { german: 'Sport am Morgen vertreibt Kummer und Sorgen.', english: 'Morning exercise keeps sorrow away.' },
    { german: 'Immer in Bewegung bleiben!', english: 'Always keep moving!' },
    { german: 'Hallo! Schönen Tag noch!', english: 'Hello! Have a great day!' }
  ],
  polizist: [
    { german: 'Bitte achten Sie auf den Zebrastreifen!', english: 'Please pay attention to the crosswalk!' },
    { german: 'Bei Rot bleiben wir stehen, bei Grün dürfen wir gehen.', english: 'At red we stop, at green we go.' },
    { german: 'Alles in bester Ordnung in Sprachburg!', english: 'Everything is in great order in Sprachburg!' },
    { german: 'Guten Tag! Kann ich Ihnen helfen?', english: 'Good day! Can I help you?' }
  ],
  kind: [
    { german: 'Schau mal, die bunten Blumen im Park!', english: 'Look at the colorful flowers in the park!' },
    { german: 'Ich fahre gerne mit dem Fahrrad.', english: 'I like riding my bicycle.' },
    { german: 'Hallo! Spielst du mit mir?', english: 'Hello! Will you play with me?' },
    { german: 'Mein Lieblingseis ist Erdbeere!', english: 'My favorite ice cream is strawberry!' }
  ],
  senior: [
    { german: 'Ein gemütlicher Spaziergang tut der Seele gut.', english: 'A leisurely walk is good for the soul.' },
    { german: 'Früher gab es hier nur Pflastersteine.', english: 'In the past there was only cobblestone here.' },
    { german: 'Guten Tag, junger Freund!', english: 'Good day, young friend!' },
    { german: 'Genießen Sie das herrliche Wetter!', english: 'Enjoy the wonderful weather!' }
  ]
};

export class CrowdEntity {
  /**
   * @param {Object} [config={}] - Pedestrian configuration options
   */
  constructor(config = {}) {
    this.id = config.id || `crowd_${Math.random().toString(36).substring(2, 9)}`;
    this.archetype = config.archetype || 'commuter';
    this.name = config.name || this._getDefaultName(this.archetype);
    this.titleGerman = config.titleGerman || this._getDefaultTitle(this.archetype);

    // Spatial Position
    this.x = config.x ?? 0;
    this.y = config.y ?? 0;
    this.width = config.width || 32;
    this.height = config.height || 32;
    this.facing = config.facing || 'down'; // 'down' | 'up' | 'left' | 'right'
    this.defaultFacing = this.facing;

    // Movement & Kinematics (in px/sec)
    this.speed = config.speed || (this.archetype === 'jogger' ? 95 : 50);
    this.originX = this.x;
    this.originY = this.y;
    this.wanderRadius = config.wanderRadius || 96; // px
    this.patrolPath = Array.isArray(config.patrolPath) ? [...config.patrolPath] : [];
    this.currentPatrolIdx = 0;

    // Behavioral AI State Machine
    this.state = config.initialState || (this.patrolPath.length > 0 ? 'PATROL' : 'IDLE');
    this.stateTimer = 0;
    this.idleDuration = 2.0 + Math.random() * 2.5;
    this.targetX = this.x;
    this.targetY = this.y;

    // Sub-tile Hitbox
    this.hitbox = config.hitbox || { ...DEFAULT_HITBOX };
    this.interactionRadius = config.interactionRadius || 40;

    // German Speech Bubbles & Vocabulary
    this.dialogues = Array.isArray(config.dialogues) && config.dialogues.length > 0
      ? config.dialogues
      : (ARCHETYPE_DIALOGUES[this.archetype] || ARCHETYPE_DIALOGUES.commuter);
    
    this.currentBubble = null;
    this.bubbleTimer = 0;
    this.bubbleInterval = 4.0 + Math.random() * 6.0;
    this.bubbleDisplayDuration = 3.5;

    // Quick Street Interaction & Quiz
    this.quickQuiz = config.quickQuiz || this._generateQuickQuiz(this.archetype);
    this.hasInteracted = false;
    this.interactionCooldown = 0;

    // Visual Animation States
    this.animFrame = 1; // 0=step left, 1=idle 1, 2=step right, 3=idle 2
    this.animTimer = 0;
    this.idleBobOffset = 0;
    this.isTalking = false;
  }

  get anchorX() {
    return this.originX;
  }

  get anchorY() {
    return this.originY;
  }

  get dialoguePool() {
    return this.dialogues;
  }

  _getDefaultName(archetype) {
    switch (archetype) {
      case 'student': return 'Felix (Student)';
      case 'tourist': return 'Sarah (Touristin)';
      case 'baker': return 'Klara (Bäckerin)';
      case 'jogger': return 'Markus (Jogger)';
      case 'polizist': return 'Wachtmeister Braun';
      case 'kind': return 'Mia (Kind)';
      case 'senior': return 'Herr Müller (Rentner)';
      case 'commuter':
      default: return 'Jan (Pendler)';
    }
  }

  _getDefaultTitle(archetype) {
    switch (archetype) {
      case 'student': return 'Student der Universität';
      case 'tourist': return 'Besucherin aus Wien';
      case 'baker': return 'Bäckermeisterin';
      case 'jogger': return 'Hobbysportler';
      case 'polizist': return 'Streifenpolizist';
      case 'kind': return 'Schulkind';
      case 'senior': return 'Rentner auf Spaziergang';
      case 'commuter':
      default: return 'Täglicher Berufspendler';
    }
  }

  /**
   * Generates a mini German grammar/vocab multiple choice quiz for street interactions
   * @private
   */
  _generateQuickQuiz(archetype) {
    switch (archetype) {
      case 'baker':
        return {
          questionGerman: 'Was bestellt man in der Bäckerei?',
          questionEnglish: 'What do you order in the bakery?',
          options: ['Ein Brötchen bitte!', 'Eine Fahrkarte bitte!', 'Ein Buch bitte!'],
          correctIndex: 0,
          rewardCoins: 5,
          rewardXP: 10
        };
      case 'polizist':
        return {
          questionGerman: 'Welche Farbe bedeutet "Gehen"?',
          questionEnglish: 'Which color means "Go"?',
          options: ['Grün', 'Rot', 'Gelb'],
          correctIndex: 0,
          rewardCoins: 5,
          rewardXP: 10
        };
      case 'student':
        return {
          questionGerman: 'Wo lernt man viele Bücher?',
          questionEnglish: 'Where do you study many books?',
          options: ['In der Bibliothek', 'Im Kino', 'Am Bahnhof'],
          correctIndex: 0,
          rewardCoins: 5,
          rewardXP: 10
        };
      default:
        return {
          questionGerman: 'Wie sagt man "Good morning" auf Deutsch?',
          questionEnglish: 'How do you say "Good morning" in German?',
          options: ['Guten Morgen', 'Gute Nacht', 'Auf Wiedersehen'],
          correctIndex: 0,
          rewardCoins: 5,
          rewardXP: 10
        };
    }
  }

  /**
   * Computes sub-tile collision bounding box
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  getHitbox() {
    return {
      x: this.x + (this.hitbox?.offsetX ?? 6),
      y: this.y + (this.hitbox?.offsetY ?? 18),
      width: this.hitbox?.width ?? 20,
      height: this.hitbox?.height ?? 14
    };
  }

  /**
   * Triggers an ambient speech bubble immediately
   */
  sayRandomPhrase() {
    const line = this.dialogues[Math.floor(Math.random() * this.dialogues.length)];
    this.currentBubble = { ...line };
    this.bubbleTimer = this.bubbleDisplayDuration;
    return this.currentBubble;
  }

  /**
   * Returns current active speech bubble or null
   */
  getActiveSpeechBubble() {
    if (this.bubbleTimer > 0 && this.currentBubble) {
      return {
        german: this.currentBubble.german,
        english: this.currentBubble.english,
        timer: this.bubbleTimer
      };
    }
    return null;
  }

  /**
   * Street-level quick interaction triggered by player [E] key
   * 
   * @param {{ x: number, y: number }} playerPos
   * @returns {Object}
   */
  interact(playerPos = null) {
    if (playerPos) {
      this.turnToFace(playerPos.x + 16, playerPos.y + 16);
    }

    this.state = 'TALKING';
    this.isTalking = true;
    this.stateTimer = 4.0;

    const line = this.sayRandomPhrase();

    return {
      success: true,
      pedestrianId: this.id,
      archetype: this.archetype,
      name: this.name,
      titleGerman: this.titleGerman,
      german: line.german,
      english: line.english,
      rewardCoins: 5,
      rewardXP: 10,
      quiz: this.quickQuiz
    };
  }

  /**
   * Turns pedestrian to face a specific world coordinate
   * @param {number} targetX
   * @param {number} targetY
   */
  turnToFace(targetX, targetY) {
    const dx = targetX - (this.x + 16);
    const dy = targetY - (this.y + 16);

    if (Math.abs(dx) > Math.abs(dy)) {
      this.facing = dx > 0 ? 'right' : 'left';
    } else {
      this.facing = dy > 0 ? 'down' : 'up';
    }
  }

  /**
   * Resets facing direction to default
   */
  resetFacing() {
    this.facing = this.defaultFacing;
    this.isTalking = false;
  }

  /**
   * AI Update Step: Wander/Patrol state machine, collision boundaries, and bubble timers.
   * 
   * @param {number} dt
   * @param {Object} [collision]
   * @param {Object} [player]
   * @param {Array} [vehicles]
   */
  update(dt, collision = null, player = null, vehicles = []) {
    const clampedDt = Math.min(Math.max(0, dt), 0.1);
    if (clampedDt <= 0) return;

    this.animTimer += clampedDt;

    // 1. Update Ambient Speech Bubble Timer
    if (this.bubbleTimer > 0) {
      this.bubbleTimer -= clampedDt;
      if (this.bubbleTimer <= 0) {
        this.currentBubble = null;
      }
    } else {
      this.bubbleInterval -= clampedDt;
      if (this.bubbleInterval <= 0) {
        this.bubbleInterval = 6.0 + Math.random() * 8.0;
        this.sayRandomPhrase();
      }
    }

    // 2. Behavioral State Machine
    if (this.state === 'TALKING') {
      this.stateTimer -= clampedDt;
      if (this.stateTimer <= 0) {
        this.state = 'IDLE';
        this.isTalking = false;
        this.resetFacing();
      }
      this.animFrame = 1;
      return;
    }

    if (this.state === 'IDLE') {
      this.stateTimer += clampedDt;
      this.idleBobOffset = Math.sin(this.animTimer * Math.PI * 2) * 0.75;
      this.animFrame = 1;

      if (this.stateTimer >= this.idleDuration) {
        this.stateTimer = 0;
        this.idleDuration = 2.0 + Math.random() * 3.0;

        if (this.patrolPath.length > 0) {
          this.state = 'PATROL';
          this.currentPatrolIdx = (this.currentPatrolIdx + 1) % this.patrolPath.length;
          const wp = this.patrolPath[this.currentPatrolIdx];
          this.targetX = wp.x ?? wp[0];
          this.targetY = wp.y ?? wp[1];
        } else {
          // Pick a random target within wanderRadius around origin
          const angle = Math.random() * Math.PI * 2;
          const dist = 24 + Math.random() * (this.wanderRadius - 24);
          this.targetX = this.originX + Math.cos(angle) * dist;
          this.targetY = this.originY + Math.sin(angle) * dist;
          this.state = 'WANDER';
        }
      }
      return;
    }

    // 3. Movement towards targetX, targetY
    const dx = this.targetX - this.x;
    const dy = this.targetY - this.y;
    const distToTarget = Math.hypot(dx, dy);

    if (distToTarget <= 4) {
      this.state = 'IDLE';
      this.stateTimer = 0;
      this.animFrame = 1;
      return;
    }

    // Determine facing direction
    if (Math.abs(dx) > Math.abs(dy)) {
      this.facing = dx > 0 ? 'right' : 'left';
    } else {
      this.facing = dy > 0 ? 'down' : 'up';
    }

    const vx = (dx / distToTarget) * this.speed;
    const vy = (dy / distToTarget) * this.speed;

    // Advance 4-frame walk cycle animation
    const cycleIndex = Math.floor(this.animTimer / 0.15) % 4;
    const walkFrames = [0, 1, 2, 1];
    this.animFrame = walkFrames[cycleIndex];

    // Resolve collision with environment
    if (collision && typeof collision.resolveMovement === 'function') {
      const res = collision.resolveMovement(this.x, this.y, vx, vy, clampedDt, this.hitbox);
      this.x = res.x;
      this.y = res.y;

      if (res.collidedX || res.collidedY) {
        this.state = 'IDLE';
        this.stateTimer = 0;
      }
    } else {
      this.x += vx * clampedDt;
      this.y += vy * clampedDt;
    }

    // Constrain within wanderRadius of origin
    const distFromOrigin = Math.hypot(this.x - this.originX, this.y - this.originY);
    if (distFromOrigin > this.wanderRadius) {
      const angle = Math.atan2(this.y - this.originY, this.x - this.originX);
      this.x = this.originX + Math.cos(angle) * this.wanderRadius;
      this.y = this.originY + Math.sin(angle) * this.wanderRadius;
      this.state = 'IDLE';
      this.stateTimer = 0;
    }
  }

  /**
   * Renders pedestrian drop shadow, character sprite, and ambient speech bubbles.
   * 
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} camera
   * @param {Object} [atlas]
   */
  render(ctx, camera, atlas = null) {
    if (!ctx) return;

    if (!camera.isVisible(this.x - 10, this.y - 10, this.width + 20, this.height + 20)) {
      return;
    }

    const { sx, sy } = camera.worldToScreen(this.x, this.y + (this.idleBobOffset || 0));

    // 1. Render Drop Shadow
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    const shadowX = sx + 16;
    const shadowY = sy + this.height - 3;
    if (typeof ctx.ellipse === 'function') {
      ctx.ellipse(shadowX, shadowY, 9, 3.5, 0, 0, Math.PI * 2);
    } else {
      ctx.arc(shadowX, shadowY, 9, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();

    // 2. Render Procedural Character Sprite
    if (atlas && atlas.canvas && !atlas.isHeadless) {
      const src = getCharacterSourceRect(this.archetype, this.facing, this.animFrame);
      ctx.drawImage(
        atlas.canvas,
        src.sx,
        src.sy,
        src.sw,
        src.sh,
        sx,
        sy,
        32,
        32
      );
    } else {
      // Headless fallback
      ctx.save();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx, sy, 32, 32);
      ctx.restore();
    }

    // 3. Render Ambient German Speech Bubble with English Subtitle
    if (this.currentBubble && this.bubbleTimer > 0 && ctx.fillText) {
      ctx.save();
      const germanText = this.currentBubble.german;
      const englishText = this.currentBubble.english;
      const bubbleW = Math.max(120, Math.min(220, germanText.length * 6.5 + 16));
      const bubbleH = 34;
      const bubbleX = sx + 16 - (bubbleW / 2);
      const bubbleY = sy - bubbleH - 8;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;

      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 4);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(bubbleX, bubbleY, bubbleW, bubbleH);
        ctx.strokeRect(bubbleX, bubbleY, bubbleW, bubbleH);
      }

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(germanText, sx + 16, bubbleY + 13, bubbleW - 8);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'italic 9px sans-serif';
      ctx.fillText(englishText, sx + 16, bubbleY + 26, bubbleW - 8);
      ctx.restore();
    }
  }
}

// Alias exports
export const CrowdPedestrian = CrowdEntity;
export const PedestrianEntity = CrowdEntity;
