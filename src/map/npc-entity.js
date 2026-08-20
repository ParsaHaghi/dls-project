/**
 * German Learning RPG MVP - NPC Entity Model & Registry
 * 
 * Manages NPC world position, collision footprint, 4-directional facing states,
 * dynamic idle breathing animation cycles, player proximity orientation (`turnToFace`),
 * contextual bilingual German/English dialogues, scenario bindings, and helper queries.
 */

import { DEFAULT_HITBOX } from './collision.js';

/**
 * Master NPC definitions across the 6 thematic zones of Sprachburg
 */
export const NPC_REGISTRY = {
  npc_schmidt: {
    id: 'npc_schmidt',
    name: 'Herr Schmidt',
    title: 'Customs Officer',
    titleGerman: 'Zollbeamter',
    avatar: '👮‍♂️',
    sprite: 'schmidt',
    zoneId: 'zone_airport',
    zoneName: 'Flughafenzoll & Internationales Gate',
    x: 192, // Col 6 (6 * 32)
    y: 160, // Row 5 (5 * 32)
    facing: 'down',
    scenarioId: 'airport_customs',
    isSpecialHub: false,
    interactionRadius: 44,
    greeting: 'Guten Tag! Haben Sie Ihren Reisepass dabei?',
    greetingEnglish: 'Good day! Do you have your passport with you?',
    dialogue: [
      'Willkommen am Flughafen von Sprachburg!',
      'Haben Sie etwas zu verzollen?',
      'Bitte zeigen Sie Ihre Dokumente und Ihr Gepäck.'
    ],
    dialogueEnglish: [
      'Welcome to Sprachburg Airport!',
      'Do you have anything to declare?',
      'Please show your documents and luggage.'
    ],
    defeatDialogue: 'Entschuldigung, Ihre Papiere sind nicht vollständig. Versuchen Sie es noch einmal.',
    defeatDialogueEnglish: 'Excuse me, your papers are incomplete. Please try again.',
    victoryDialogue: 'Sehr gut! Alles ist in Ordnung. Herzlich willkommen in Deutschland!',
    victoryDialogueEnglish: 'Very good! Everything is in order. Welcome to Germany!'
  },
  npc_weber: {
    id: 'npc_weber',
    name: 'Frau Weber',
    title: 'Local Resident',
    titleGerman: 'Die Einheimische',
    avatar: '👵',
    sprite: 'weber',
    zoneId: 'zone_oldtown',
    zoneName: 'Altstadt-Wegweiser-Viertel',
    x: 800, // Col 25 (25 * 32)
    y: 192, // Row 6 (6 * 32)
    facing: 'down',
    scenarioId: 'finding_directions',
    isSpecialHub: false,
    interactionRadius: 44,
    greeting: 'Hallo! Kann ich Ihnen helfen? Suchen Sie etwas in Sprachburg?',
    greetingEnglish: 'Hello! Can I help you? Are you looking for something in Sprachburg?',
    dialogue: [
      'Der Marktplatz ist wunderschön, nicht wahr?',
      'Zum Bahnhof geht es hier geradeaus und dann links!',
      'Viel Spaß beim Erkunden unserer schönen Stadt!'
    ],
    dialogueEnglish: [
      'The town square is beautiful, isn\'t it?',
      'To the train station, go straight ahead and then left!',
      'Have fun exploring our beautiful town!'
    ],
    defeatDialogue: 'Entschuldigung, ich verstehe Sie nicht ganz. Fragen Sie mich ruhig noch einmal!',
    defeatDialogueEnglish: 'Sorry, I did not quite understand. Feel free to ask me again!',
    victoryDialogue: 'Wunderbar! Jetzt finden Sie sich in unserer Stadt bestimmt bestens zurecht!',
    victoryDialogueEnglish: 'Wonderful! Now you will surely find your way around our town perfectly!'
  },
  npc_lukas: {
    id: 'npc_lukas',
    name: 'Lukas',
    title: 'Café Owner & Barista',
    titleGerman: 'Der Barista',
    avatar: '☕',
    sprite: 'lukas',
    zoneId: 'zone_cafe',
    zoneName: 'Café Sonnenschein & Seeufer-Promenade',
    x: 832, // Col 26 (26 * 32)
    y: 640, // Row 20 (20 * 32)
    facing: 'down',
    scenarioId: 'cafe',
    isSpecialHub: false,
    interactionRadius: 44,
    greeting: 'Hallo! Willkommen im Café „Zum Gemütlichen Lukas“! Was darf ich Ihnen bringen?',
    greetingEnglish: 'Hello! Welcome to Café "Zum Gemütlichen Lukas"! What may I get for you?',
    dialogue: [
      'Wir haben heute frischen Apfelkuchen und leckeren Cappuccino!',
      'Nehmen Sie gerne draußen auf der Sonnenterrasse Platz.',
      'Einen wunderschönen Tag wünsche ich Ihnen!'
    ],
    dialogueEnglish: [
      'Today we have fresh apple cake and delicious cappuccino!',
      'Please feel free to take a seat outside on the sun terrace.',
      'I wish you a wonderful day!'
    ],
    defeatDialogue: 'Oh, die Bestellung habe ich leider nicht ganz verstanden. Was möchten Sie trinken?',
    defeatDialogueEnglish: 'Oh, unfortunately I did not quite catch the order. What would you like to drink?',
    victoryDialogue: 'Ausgezeichnet! Ihr Kaffee und Kuchen kommen sofort. Guten Appetit!',
    victoryDialogueEnglish: 'Excellent! Your coffee and cake are coming right up. Enjoy your meal!'
  },
  npc_greta: {
    id: 'npc_greta',
    name: 'Greta',
    title: 'Neighbor & Room Specialist',
    titleGerman: 'Die Nachbarin',
    avatar: '🏡',
    sprite: 'greta',
    zoneId: 'zone_homestead',
    zoneName: 'Spieler-Wohnhaus, Obstgarten & Gartenbau',
    x: 224, // Col 7 (7 * 32)
    y: 640, // Row 20 (20 * 32)
    facing: 'down',
    scenarioId: 'room_hub',
    isSpecialHub: true,
    interactionRadius: 44,
    greeting: 'Guten Tag, lieber Nachbar! Möchtest du dein Zimmer neu einrichten?',
    greetingEnglish: 'Good day, dear neighbor! Would you like to furnish your room anew?',
    dialogue: [
      'Dein Haus sieht schon richtig gemütlich aus!',
      'Im Zimmer kannst du Möbel aufstellen und die Wände streichen.',
      'Schau doch mal in dein Zimmer!'
    ],
    dialogueEnglish: [
      'Your house already looks really cozy!',
      'In your room you can place furniture and paint the walls.',
      'Take a look at your room!'
    ],
    defeatDialogue: 'Kein Problem, wir können später weiterdekorieren.',
    defeatDialogueEnglish: 'No problem, we can continue decorating later.',
    victoryDialogue: 'Toll gemacht! Dein Zimmer wird ein echter Blickfang!',
    victoryDialogueEnglish: 'Well done! Your room is going to be a real eye-catcher!'
  },
  npc_hans: {
    id: 'npc_hans',
    name: 'Hans',
    title: 'Merchant & Trader',
    titleGerman: 'Der Händler',
    avatar: '🛒',
    sprite: 'hans',
    zoneId: 'zone_market',
    zoneName: 'Historischer Marktplatz & Rathaus',
    x: 960, // Col 30 (30 * 32)
    y: 288, // Row 9 (9 * 32)
    facing: 'down',
    scenarioId: 'shop_hub',
    isSpecialHub: true,
    interactionRadius: 44,
    greeting: 'Grüß Gott! Willkommen auf dem Markt! Suchst du neue Kleidung oder Möbel?',
    greetingEnglish: 'Greetings! Welcome to the market! Are you looking for new clothes or furniture?',
    dialogue: [
      'Ich habe die besten Angebote der ganzen Stadt!',
      'Mit deinen verdienten Münzen kannst du tolle Dinge kaufen.',
      'Komm bald wieder an meinen Stand!'
    ],
    dialogueEnglish: [
      'I have the best offers in the whole town!',
      'With your earned coins you can buy great items.',
      'Come back to my stall soon!'
    ],
    defeatDialogue: 'Schau dich ruhig um, wenn du mehr Münzen hast!',
    defeatDialogueEnglish: 'Feel free to look around when you have more coins!',
    victoryDialogue: 'Danke für deinen Einkauf! Viel Freude mit den neuen Sachen!',
    victoryDialogueEnglish: 'Thank you for your purchase! Enjoy the new items!'
  }
};

/**
 * Retrieves an NPC configuration by unique ID.
 * @param {string} id
 * @returns {Object|null}
 */
export function getNPCById(id) {
  if (!id || typeof id !== 'string') return null;
  return NPC_REGISTRY[id] || null;
}

/**
 * Retrieves all NPC configurations belonging to a specific zone.
 * @param {string|number} zoneId
 * @returns {Object[]}
 */
export function getNPCsByZone(zoneId) {
  if (!zoneId) return [];
  const strId = String(zoneId).toLowerCase();
  return Object.values(NPC_REGISTRY).filter(npc => {
    return (
      npc.zoneId === strId ||
      npc.zoneId === `zone_${strId}` ||
      String(npc.zone).toLowerCase() === strId
    );
  });
}

/**
 * Returns all registered NPC configurations.
 * @returns {Object[]}
 */
export function getAllNPCs() {
  return Object.values(NPC_REGISTRY);
}

/**
 * NpcEntity Model & State Machine Class
 */
export class NpcEntity {
  /**
   * @param {Object} config - NPC initialization parameters
   */
  constructor(config = {}) {
    this.id = config.id || 'npc_generic';
    this.name = config.name || 'Einwohner';
    this.title = config.title || 'Resident';
    this.titleGerman = config.titleGerman || 'Einwohner';
    this.avatar = config.avatar || '👤';
    this.sprite = config.sprite || 'schmidt';
    this.zoneId = config.zoneId || 'zone_general';
    this.zoneName = config.zoneName || 'Sprachburg';

    this.x = typeof config.x === 'number' ? config.x : 0;
    this.y = typeof config.y === 'number' ? config.y : 0;
    this.width = config.width || 32;
    this.height = config.height || 32;

    this.hitbox = config.hitbox
      ? { ...config.hitbox }
      : { ...DEFAULT_HITBOX };

    this.facing = config.facing || 'down';
    this.defaultFacing = this.facing;

    this.scenarioId = config.scenarioId || null;
    this.isSpecialHub = Boolean(config.isSpecialHub);

    this.greeting = config.greeting || '';
    this.greetingEnglish = config.greetingEnglish || '';
    this.dialogue = Array.isArray(config.dialogue) ? [...config.dialogue] : [];
    this.dialogueEnglish = Array.isArray(config.dialogueEnglish) ? [...config.dialogueEnglish] : [];
    this.defeatDialogue = config.defeatDialogue || '';
    this.defeatDialogueEnglish = config.defeatDialogueEnglish || '';
    this.victoryDialogue = config.victoryDialogue || '';
    this.victoryDialogueEnglish = config.victoryDialogueEnglish || '';

    this.interactionRadius = config.interactionRadius || 44;

    // Animation & State
    this.animTimer = 0;
    this.animFrame = 0;
    this.idleBobOffset = 0;
    this.isTalking = false;
  }

  /**
   * Advances idle bobbing and breathing animation timers.
   * @param {number} dt - Delta time in seconds
   */
  update(dt) {
    const clampedDt = Math.min(Math.max(0, dt), 0.1);
    this.animTimer += clampedDt;

    // Gentle 0.6-second idle breathing cycle
    if (this.animTimer >= 0.6) {
      this.animTimer -= 0.6;
      this.animFrame = (this.animFrame + 1) % 2;
    }

    // Micro-bobbing displacement for lively pixel art
    this.idleBobOffset = Math.sin(this.animTimer * Math.PI * 3.33) * 1.0;
  }

  /**
   * Turns the NPC to face towards a world coordinate (e.g. the player).
   * 
   * @param {number} targetX - Target world X (usually player center)
   * @param {number} targetY - Target world Y (usually player center)
   */
  turnToFace(targetX, targetY) {
    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;

    const dx = targetX - centerX;
    const dy = targetY - centerY;

    if (Math.abs(dx) > Math.abs(dy)) {
      this.facing = dx > 0 ? 'right' : 'left';
    } else {
      this.facing = dy > 0 ? 'down' : 'up';
    }
  }

  /**
   * Resets facing direction back to default spawn orientation.
   */
  resetFacing() {
    this.facing = this.defaultFacing;
    this.isTalking = false;
  }

  /**
   * Returns the center world coordinates of the NPC.
   * @returns {{ x: number, y: number }}
   */
  getCenter() {
    return {
      x: this.x + this.width / 2,
      y: this.y + this.height / 2
    };
  }

  /**
   * Returns the world-space AABB bounding box for footstep collision.
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  getFootprint() {
    return {
      x: this.x + (this.hitbox.offsetX ?? DEFAULT_HITBOX.offsetX),
      y: this.y + (this.hitbox.offsetY ?? DEFAULT_HITBOX.offsetY),
      width: this.hitbox.width ?? DEFAULT_HITBOX.width,
      height: this.hitbox.height ?? DEFAULT_HITBOX.height
    };
  }

  /**
   * Serializes current NPC state.
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      title: this.title,
      titleGerman: this.titleGerman,
      avatar: this.avatar,
      sprite: this.sprite,
      zoneId: this.zoneId,
      x: this.x,
      y: this.y,
      facing: this.facing,
      scenarioId: this.scenarioId,
      isSpecialHub: this.isSpecialHub
    };
  }
}
