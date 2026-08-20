/**
 * German Learning RPG MVP - 2D Map Tile Registry & Catalog
 * 
 * Defines the standard tile size (32x32 px) and a comprehensive catalog of 80+
 * semantic tile types categorized across 5 visual and physics layers:
 *   - Layer 0: Ground (Grass, Cobblestone, Dirt, Animated Water, Tarmac, Patio, Planks)
 *   - Layer 1: Obstacles (Walls, Fachwerk, Doors, Windows, Roofs, Fences, Trees, Fountain)
 *   - Layer 2: Decor (Benches, Cafe Tables, Mailbox, Signposts, Flowerpots, Crates)
 *   - Layer 3: Entities (Dynamic depth-sorted Actors: Player, NPCs)
 *   - Layer 4: Overhead Canopy (Tree crowns, Roof eaves, Cafe awnings, Market tents)
 */

export const TILE_SIZE = 32;

export const LAYER_INDEX = {
  GROUND: 0,
  OBSTACLE: 1,
  DECOR: 2,
  ENTITIES: 3,
  CANOPY: 4
};

/**
 * Complete Semantic Tile Type Catalog (80+ distinct tile definitions)
 */
export const TILE_TYPES = {
  // ---------------------------------------------------------------------------
  // Layer 0: Ground & Base Terrain (IDs 1–19)
  // ---------------------------------------------------------------------------
  GRASS_01: {
    id: 1,
    key: 'GRASS_01',
    name: 'Gras (Basis)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#389e34',
    width: 32,
    height: 32
  },
  GRASS_FLOWERS_RED: {
    id: 2,
    key: 'GRASS_FLOWERS_RED',
    name: 'Blumenwiese (Rot)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#16a34a',
    width: 32,
    height: 32
  },
  GRASS_FLOWERS_YELLOW: {
    id: 3,
    key: 'GRASS_FLOWERS_YELLOW',
    name: 'Blumenwiese (Gelb)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#16a34a',
    width: 32,
    height: 32
  },
  GRASS_FLOWERS_BLUE: {
    id: 4,
    key: 'GRASS_FLOWERS_BLUE',
    name: 'Blumenwiese (Blau)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#16a34a',
    width: 32,
    height: 32
  },
  PATH_COBBLE: {
    id: 5,
    key: 'PATH_COBBLE',
    name: 'Kopfsteinpflaster',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#5f6c82',
    width: 32,
    height: 32
  },
  PATH_COBBLE_EDGE: {
    id: 6,
    key: 'PATH_COBBLE_EDGE',
    name: 'Pflasterrand',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#4a5568',
    width: 32,
    height: 32
  },
  PATH_DIRT: {
    id: 7,
    key: 'PATH_DIRT',
    name: 'Kiesweg / Trampelpfad',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#7d4822',
    width: 32,
    height: 32
  },
  PATH_STONE_SLAB: {
    id: 8,
    key: 'PATH_STONE_SLAB',
    name: 'Steinplatten',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#8c9ab3',
    width: 32,
    height: 32
  },
  WATER_DEEP: {
    id: 9,
    key: 'WATER_DEEP',
    name: 'Tiefes Wasser',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.GROUND,
    color: '#0f548a',
    width: 32,
    height: 32
  },
  WATER_SHALLOW: {
    id: 10,
    key: 'WATER_SHALLOW',
    name: 'Seichtes Wasser / Ufer',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.GROUND,
    color: '#1f85b8',
    width: 32,
    height: 32
  },
  WATER_FOAM: {
    id: 11,
    key: 'WATER_FOAM',
    name: 'Wellen / Schaum',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.GROUND,
    color: '#42bcf0',
    width: 32,
    height: 32
  },
  TARMAC_AIRPORT: {
    id: 12,
    key: 'TARMAC_AIRPORT',
    name: 'Flughafen-Asphalt',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#222731',
    width: 32,
    height: 32
  },
  RUNWAY_MARKING: {
    id: 13,
    key: 'RUNWAY_MARKING',
    name: 'Landebahn-Markierung',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f59e0b',
    width: 32,
    height: 32
  },
  FLOOR_WOOD_PLANKS: {
    id: 14,
    key: 'FLOOR_WOOD_PLANKS',
    name: 'Holzdielen',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#7d4822',
    width: 32,
    height: 32
  },
  FLOOR_INTERIOR_RUG: {
    id: 15,
    key: 'FLOOR_INTERIOR_RUG',
    name: 'Teppichboden (Rot)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#dc2626',
    width: 32,
    height: 32
  },
  SAND_GRAVEL: {
    id: 16,
    key: 'SAND_GRAVEL',
    name: 'Sand / Kiesbett',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#d99e5b',
    width: 32,
    height: 32
  },
  GARDEN_SOIL: {
    id: 17,
    key: 'GARDEN_SOIL',
    name: 'Gartenbeet / Humus',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#4a2814',
    width: 32,
    height: 32
  },
  PAVING_CHECKERED: {
    id: 18,
    key: 'PAVING_CHECKERED',
    name: 'Schachbrett-Fliesen',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f5ebd3',
    width: 32,
    height: 32
  },
  DOCK_WOODEN: {
    id: 19,
    key: 'DOCK_WOODEN',
    name: 'Holzsteg',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#ab6c3a',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Layer 1: Solid Obstacles & Architecture (IDs 20–49)
  // ---------------------------------------------------------------------------
  WALL_BRICK_RED: {
    id: 20,
    key: 'WALL_BRICK_RED',
    name: 'Rote Ziegelwand',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#c9461e',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_TIMBER_FACHWERK: {
    id: 21,
    key: 'WALL_TIMBER_FACHWERK',
    name: 'Fachwerkwand',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#f5ebd3',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_WHITE_STUCCO: {
    id: 22,
    key: 'WALL_WHITE_STUCCO',
    name: 'Putzfassade (Weiß)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#fffbf0',
    width: 32,
    height: 32
  },
  WALL_STONE_GREY: {
    id: 23,
    key: 'WALL_STONE_GREY',
    name: 'Bruchsteinmauer',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#5f6c82',
    width: 32,
    height: 32
  },
  DOOR_WOOD_CLOSED: {
    id: 24,
    key: 'DOOR_WOOD_CLOSED',
    name: 'Holztür (Geschlossen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32
  },
  DOOR_WOOD_OPEN: {
    id: 25,
    key: 'DOOR_WOOD_OPEN',
    name: 'Holztür (Offen / Portal)',
    solid: false,
    isTrigger: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#26150b',
    width: 32,
    height: 32
  },
  WINDOW_FLOWER_BOX: {
    id: 26,
    key: 'WINDOW_FLOWER_BOX',
    name: 'Fenster mit Blumenkasten',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#42bcf0',
    width: 32,
    height: 32
  },
  WINDOW_GLASS: {
    id: 27,
    key: 'WINDOW_GLASS',
    name: 'Glasfenster',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#e0f7fc',
    width: 32,
    height: 32
  },
  ROOF_TERRACOTTA: {
    id: 28,
    key: 'ROOF_TERRACOTTA',
    name: 'Ziegeldach (Terracotta)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#c9461e',
    width: 32,
    height: 32
  },
  ROOF_SLATE_DARK: {
    id: 29,
    key: 'ROOF_SLATE_DARK',
    name: 'Schieferdach (Dunkel)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#3a4252',
    width: 32,
    height: 32
  },
  FENCE_WOOD_PICKET: {
    id: 30,
    key: 'FENCE_WOOD_PICKET',
    name: 'Holzlattenzaun',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#ab6c3a',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 4
  },
  FENCE_IRON_GATE: {
    id: 31,
    key: 'FENCE_IRON_GATE',
    name: 'Schmiedeeisenzaun',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32
  },
  TREE_TRUNK_OAK: {
    id: 32,
    key: 'TREE_TRUNK_OAK',
    name: 'Eichenstamm',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 20,
    shadowRadiusY: 8
  },
  TREE_TRUNK_PINE: {
    id: 33,
    key: 'TREE_TRUNK_PINE',
    name: 'Kiefernstamm',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#26150b',
    width: 32,
    height: 32,
    shadowRadiusX: 18,
    shadowRadiusY: 7
  },
  HEDGE_BUSH: {
    id: 34,
    key: 'HEDGE_BUSH',
    name: 'Gartenhecke',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#1e5e22',
    width: 32,
    height: 32,
    shadowRadiusX: 15,
    shadowRadiusY: 5
  },
  FOUNTAIN_BASIN: {
    id: 35,
    key: 'FOUNTAIN_BASIN',
    name: 'Marktbrunnen',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#5f6c82',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 8
  },
  FOUNTAIN_SPOUT: {
    id: 36,
    key: 'FOUNTAIN_SPOUT',
    name: 'Brunnen-Wasserspeier',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#42bcf0',
    width: 32,
    height: 32
  },
  LAMP_POST_IRON: {
    id: 37,
    key: 'LAMP_POST_IRON',
    name: 'Straßenlaterne',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32,
    lightRadius: 72,
    lightColor: '#fef08a',
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  BARRIER_CUSTOMS: {
    id: 38,
    key: 'BARRIER_CUSTOMS',
    name: 'Zollschranke / Barriere',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#dc2626',
    width: 32,
    height: 32
  },
  CHIMNEY_SMOKE: {
    id: 39,
    key: 'CHIMNEY_SMOKE',
    name: 'Schornstein mit Rauch',
    solid: true,
    animated: true,
    frames: 4,
    frameDuration: 250,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#3a4252',
    width: 32,
    height: 32,
    smokeAnchorX: 16,
    smokeAnchorY: 2
  },
  STATUE_STONE: {
    id: 40,
    key: 'STATUE_STONE',
    name: 'Denkmal / Statue',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8c9ab3',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 6
  },
  LUGGAGE_STACK: {
    id: 41,
    key: 'LUGGAGE_STACK',
    name: 'Kofferstapel / Gepäck',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 5
  },
  FLOWER_POT_LARGE: {
    id: 42,
    key: 'FLOWER_POT_LARGE',
    name: 'Großer Blumentopf',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#c9461e',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  MARKET_STALL_WOOD: {
    id: 43,
    key: 'MARKET_STALL_WOOD',
    name: 'Marktstand (Holz)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 7
  },
  SHOP_COUNTER: {
    id: 44,
    key: 'SHOP_COUNTER',
    name: 'Verkaufstresen',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32
  },
  WALL_TIMBER_CROSS: {
    id: 45,
    key: 'WALL_TIMBER_CROSS',
    name: 'Fachwerkwand (Andreaskreuz)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#f5ebd3',
    width: 32,
    height: 32
  },
  BAKERY_WINDOW: {
    id: 46,
    key: 'BAKERY_WINDOW',
    name: 'Bäckerei-Schaufenster',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#c9461e',
    width: 32,
    height: 32
  },
  TREE_OAK_TRUNK_LARGE: {
    id: 47,
    key: 'TREE_OAK_TRUNK_LARGE',
    name: 'Großer Eichenstamm (64x64)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 24,
    shadowRadiusY: 9
  },
  TREE_PINE_TRUNK_LARGE: {
    id: 48,
    key: 'TREE_PINE_TRUNK_LARGE',
    name: 'Großer Kiefernstamm (64x64)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#26150b',
    width: 32,
    height: 32,
    shadowRadiusX: 22,
    shadowRadiusY: 8
  },
  FOUNTAIN_TIERED: {
    id: 49,
    key: 'FOUNTAIN_TIERED',
    name: 'Mehrstufiger Brunnen',
    solid: true,
    animated: true,
    frames: 4,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#5f6c82',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Layer 2: Interactive Decor & Props (IDs 50–69)
  // ---------------------------------------------------------------------------
  CAFE_TABLE_ROUND: {
    id: 50,
    key: 'CAFE_TABLE_ROUND',
    name: 'Bistrotisch',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 5
  },
  CAFE_CHAIR_WOOD: {
    id: 51,
    key: 'CAFE_CHAIR_WOOD',
    name: 'Bistrostuhl',
    solid: false,
    layer: LAYER_INDEX.DECOR,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  SIGNPOST_DIRECTIONS: {
    id: 52,
    key: 'SIGNPOST_DIRECTIONS',
    name: 'Wegweiser-Schild',
    solid: true,
    isTrigger: true,
    layer: LAYER_INDEX.DECOR,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  BENCH_PARK: {
    id: 53,
    key: 'BENCH_PARK',
    name: 'Parkbank',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 4
  },
  NOTICE_BOARD: {
    id: 54,
    key: 'NOTICE_BOARD',
    name: 'Schwarzes Brett / Infotafel',
    solid: true,
    isTrigger: true,
    layer: LAYER_INDEX.DECOR,
    color: '#ab6c3a',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 4
  },
  MAILBOX_YELLOW: {
    id: 55,
    key: 'MAILBOX_YELLOW',
    name: 'Gelber Postkasten (Deutsche Post)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#f59e0b',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  PLANTER_FLOWERS: {
    id: 56,
    key: 'PLANTER_FLOWERS',
    name: 'Blumenkübel',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#c9461e',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },
  TRASH_BIN: {
    id: 57,
    key: 'TRASH_BIN',
    name: 'Mülleimer (Grün)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#1e5e22',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  CAFE_MENU_BOARD: {
    id: 58,
    key: 'CAFE_MENU_BOARD',
    name: 'Speisekarte-Aufsteller',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#222731',
    width: 32,
    height: 32,
    shadowRadiusX: 9,
    shadowRadiusY: 3
  },
  CHECKPOINT_SIGN: {
    id: 59,
    key: 'CHECKPOINT_SIGN',
    name: 'Zollstelle-Schild (Passkontrolle)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#0f548a',
    width: 32,
    height: 32,
    shadowRadiusX: 9,
    shadowRadiusY: 3
  },
  STREET_LAMP_GLOW: {
    id: 60,
    key: 'STREET_LAMP_GLOW',
    name: 'Straßenlaterne mit Schein',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#fef08a',
    width: 32,
    height: 32,
    shadowRadiusX: 6,
    shadowRadiusY: 2,
    lightRadius: 72,
    lightColor: '#fef08a'
  },
  PUDDLE_WATER: {
    id: 61,
    key: 'PUDDLE_WATER',
    name: 'Wasserpfütze',
    solid: false,
    layer: LAYER_INDEX.DECOR,
    color: '#42bcf0',
    width: 32,
    height: 32
  },
  FLOWER_BUSH_ROSE: {
    id: 62,
    key: 'FLOWER_BUSH_ROSE',
    name: 'Rosenstrauch',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  CRATE_WOOD: {
    id: 63,
    key: 'CRATE_WOOD',
    name: 'Holzkiste',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#ab6c3a',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  BARREL_WOOD: {
    id: 64,
    key: 'BARREL_WOOD',
    name: 'Holzfass',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 9,
    shadowRadiusY: 4
  },
  CLOCK_TOWER_FACE: {
    id: 65,
    key: 'CLOCK_TOWER_FACE',
    name: 'Rathaus-Uhr',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#fae3a2',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },

  // ---------------------------------------------------------------------------
  // Layer 4: Overhead Canopy & Roof Eaves (IDs 70–85)
  // ---------------------------------------------------------------------------
  TREE_CANOPY_OAK: {
    id: 70,
    key: 'TREE_CANOPY_OAK',
    name: 'Baumkrone (Eiche)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#389e34',
    width: 32,
    height: 32
  },
  TREE_CANOPY_PINE: {
    id: 71,
    key: 'TREE_CANOPY_PINE',
    name: 'Baumkrone (Kiefer)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#143d1a',
    width: 32,
    height: 32
  },
  ROOF_EAVES_TERRACOTTA: {
    id: 72,
    key: 'ROOF_EAVES_TERRACOTTA',
    name: 'Dachüberstand / Traufe',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#c9461e',
    width: 32,
    height: 32
  },
  AWNING_CAFE_STRIPED: {
    id: 73,
    key: 'AWNING_CAFE_STRIPED',
    name: 'Gestreifte Café-Markise',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#dc2626',
    width: 32,
    height: 32
  },
  CANOPY_TENT_MARKET: {
    id: 74,
    key: 'CANOPY_TENT_MARKET',
    name: 'Marktstand-Dach / Baldachin',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#1f85b8',
    width: 32,
    height: 32
  },
  TREE_OAK_CANOPY_TL: {
    id: 75,
    key: 'TREE_OAK_CANOPY_TL',
    name: 'Eichenkrone Oben-Links',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#68c442',
    width: 32,
    height: 32
  },
  TREE_OAK_CANOPY_TR: {
    id: 76,
    key: 'TREE_OAK_CANOPY_TR',
    name: 'Eichenkrone Oben-Rechts',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#389e34',
    width: 32,
    height: 32
  },
  TREE_OAK_CANOPY_BL: {
    id: 77,
    key: 'TREE_OAK_CANOPY_BL',
    name: 'Eichenkrone Unten-Links',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#1e5e22',
    width: 32,
    height: 32
  },
  TREE_OAK_CANOPY_BR: {
    id: 78,
    key: 'TREE_OAK_CANOPY_BR',
    name: 'Eichenkrone Unten-Rechts',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#143d1a',
    width: 32,
    height: 32
  },
  TREE_PINE_CANOPY_TL: {
    id: 79,
    key: 'TREE_PINE_CANOPY_TL',
    name: 'Kiefernkrone Oben-Links',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#1e5e22',
    width: 32,
    height: 32
  },
  TREE_PINE_CANOPY_TR: {
    id: 80,
    key: 'TREE_PINE_CANOPY_TR',
    name: 'Kiefernkrone Oben-Rechts',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#143d1a',
    width: 32,
    height: 32
  },
  ROOF_EAVES_SLATE: {
    id: 81,
    key: 'ROOF_EAVES_SLATE',
    name: 'Schieferdach-Traufe',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#222731',
    width: 32,
    height: 32
  },
  AWNING_BAKERY_GOLD: {
    id: 82,
    key: 'AWNING_BAKERY_GOLD',
    name: 'Goldgelbe Bäckerei-Markise',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#eab308',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // City & Road Network (Layer 0 Ground, IDs 100–129)
  // ---------------------------------------------------------------------------
  ROAD_ASPHALT_PLAIN: {
    id: 100,
    key: 'ROAD_ASPHALT_PLAIN',
    name: 'Asphaltstraße (Basis)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_LANE_H_DASHED: {
    id: 101,
    key: 'ROAD_LANE_H_DASHED',
    name: 'Fahrbahnstreifen (Horizontal Gestrichelt)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#3d405b',
    width: 32,
    height: 32
  },
  ROAD_LANE_V_DASHED: {
    id: 102,
    key: 'ROAD_LANE_V_DASHED',
    name: 'Fahrbahnstreifen (Vertikal Gestrichelt)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#3d405b',
    width: 32,
    height: 32
  },
  ROAD_LANE_H_SOLID: {
    id: 103,
    key: 'ROAD_LANE_H_SOLID',
    name: 'Fahrbahnstreifen (Horizontal Durchgezogen)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#3d405b',
    width: 32,
    height: 32
  },
  ROAD_LANE_V_SOLID: {
    id: 104,
    key: 'ROAD_LANE_V_SOLID',
    name: 'Fahrbahnstreifen (Vertikal Durchgezogen)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#3d405b',
    width: 32,
    height: 32
  },
  ROAD_LANE_DOUBLE_YELLOW_H: {
    id: 105,
    key: 'ROAD_LANE_DOUBLE_YELLOW_H',
    name: 'Doppelte Mittellinie (Horizontal)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#fbbf24',
    width: 32,
    height: 32
  },
  ROAD_LANE_DOUBLE_YELLOW_V: {
    id: 106,
    key: 'ROAD_LANE_DOUBLE_YELLOW_V',
    name: 'Doppelte Mittellinie (Vertikal)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#fbbf24',
    width: 32,
    height: 32
  },
  ROAD_INTERSECTION_4WAY: {
    id: 107,
    key: 'ROAD_INTERSECTION_4WAY',
    name: 'Straßenkreuzung (4-Wege)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_JUNCTION_T_NORTH: {
    id: 108,
    key: 'ROAD_JUNCTION_T_NORTH',
    name: 'T-Einmündung (Nord)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_JUNCTION_T_SOUTH: {
    id: 109,
    key: 'ROAD_JUNCTION_T_SOUTH',
    name: 'T-Einmündung (Süd)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_JUNCTION_T_EAST: {
    id: 110,
    key: 'ROAD_JUNCTION_T_EAST',
    name: 'T-Einmündung (Ost)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_JUNCTION_T_WEST: {
    id: 111,
    key: 'ROAD_JUNCTION_T_WEST',
    name: 'T-Einmündung (West)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_ZEBRA_CROSSING_H: {
    id: 112,
    key: 'ROAD_ZEBRA_CROSSING_H',
    name: 'Zebrastreifen (Horizontal)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f8fafc',
    width: 32,
    height: 32
  },
  ROAD_ZEBRA_CROSSING_V: {
    id: 113,
    key: 'ROAD_ZEBRA_CROSSING_V',
    name: 'Zebrastreifen (Vertikal)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f8fafc',
    width: 32,
    height: 32
  },
  ROAD_CORNER_NE: {
    id: 114,
    key: 'ROAD_CORNER_NE',
    name: 'Straßenkurve (Nord-Ost)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_CORNER_NW: {
    id: 115,
    key: 'ROAD_CORNER_NW',
    name: 'Straßenkurve (Nord-West)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_CORNER_SE: {
    id: 116,
    key: 'ROAD_CORNER_SE',
    name: 'Straßenkurve (Süd-Ost)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_CORNER_SW: {
    id: 117,
    key: 'ROAD_CORNER_SW',
    name: 'Straßenkurve (Süd-West)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#2b2d42',
    width: 32,
    height: 32
  },
  ROAD_MANHOLE_COVER: {
    id: 118,
    key: 'ROAD_MANHOLE_COVER',
    name: 'Gullydeckel / Schachtabdeckung',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#1f2937',
    width: 32,
    height: 32
  },
  ROAD_STORM_DRAIN: {
    id: 119,
    key: 'ROAD_STORM_DRAIN',
    name: 'Straßengitter / Straßeneinlauf',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#111827',
    width: 32,
    height: 32
  },
  ROAD_ARROW_STRAIGHT: {
    id: 120,
    key: 'ROAD_ARROW_STRAIGHT',
    name: 'Fahrbahnpfeil (Geradeaus)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f8fafc',
    width: 32,
    height: 32
  },
  ROAD_ARROW_LEFT: {
    id: 121,
    key: 'ROAD_ARROW_LEFT',
    name: 'Fahrbahnpfeil (Linksabbieger)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f8fafc',
    width: 32,
    height: 32
  },
  ROAD_ARROW_RIGHT: {
    id: 122,
    key: 'ROAD_ARROW_RIGHT',
    name: 'Fahrbahnpfeil (Rechtsabbieger)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f8fafc',
    width: 32,
    height: 32
  },
  ROAD_BUS_LANE: {
    id: 123,
    key: 'ROAD_BUS_LANE',
    name: 'Busspur-Markierung (BUS)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#fbbf24',
    width: 32,
    height: 32
  },
  ROAD_SPEED_BUMP: {
    id: 124,
    key: 'ROAD_SPEED_BUMP',
    name: 'Bremsschwelle / Temposchwelle',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f59e0b',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Sidewalks, Curbs & Urban Streetscape (IDs 130–159)
  // ---------------------------------------------------------------------------
  SIDEWALK_CONCRETE_SLAB: {
    id: 130,
    key: 'SIDEWALK_CONCRETE_SLAB',
    name: 'Gehwegplatten (Beton)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#8d99ae',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_TOP: {
    id: 131,
    key: 'SIDEWALK_CURB_TOP',
    name: 'Bordstein (Oben)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_BOTTOM: {
    id: 132,
    key: 'SIDEWALK_CURB_BOTTOM',
    name: 'Bordstein (Unten)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_LEFT: {
    id: 133,
    key: 'SIDEWALK_CURB_LEFT',
    name: 'Bordstein (Links)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_RIGHT: {
    id: 134,
    key: 'SIDEWALK_CURB_RIGHT',
    name: 'Bordstein (Rechts)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_CORNER_TL: {
    id: 135,
    key: 'SIDEWALK_CURB_CORNER_TL',
    name: 'Bordstein-Ecke (Oben-Links)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_CORNER_TR: {
    id: 136,
    key: 'SIDEWALK_CURB_CORNER_TR',
    name: 'Bordstein-Ecke (Oben-Rechts)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_CORNER_BL: {
    id: 137,
    key: 'SIDEWALK_CURB_CORNER_BL',
    name: 'Bordstein-Ecke (Unten-Links)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_CURB_CORNER_BR: {
    id: 138,
    key: 'SIDEWALK_CURB_CORNER_BR',
    name: 'Bordstein-Ecke (Unten-Rechts)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#6b7280',
    width: 32,
    height: 32
  },
  SIDEWALK_TACTILE_PAVING: {
    id: 139,
    key: 'SIDEWALK_TACTILE_PAVING',
    name: 'Blindenleitsystem (Noppenpflaster)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#fbbf24',
    width: 32,
    height: 32
  },
  TRAFFIC_LIGHT_POLE: {
    id: 140,
    key: 'TRAFFIC_LIGHT_POLE',
    name: 'Verkehrsampel (Ampelmast)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#ef4444',
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  PEDESTRIAN_SIGNAL_POST: {
    id: 141,
    key: 'PEDESTRIAN_SIGNAL_POST',
    name: 'Fußgängerampel (Ampelmännchen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32,
    shadowRadiusX: 6,
    shadowRadiusY: 3
  },
  STREET_LAMP_MODERN_LED: {
    id: 142,
    key: 'STREET_LAMP_MODERN_LED',
    name: 'Moderne LED-Straßenlaterne',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8d99ae',
    width: 32,
    height: 32,
    lightRadius: 84,
    lightColor: '#ffb703',
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  BOLLARD_STREET_IRON: {
    id: 143,
    key: 'BOLLARD_STREET_IRON',
    name: 'Straßenpoller (Absperrpfosten)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32,
    shadowRadiusX: 6,
    shadowRadiusY: 3
  },
  BUS_STOP_SHELTER: {
    id: 144,
    key: 'BUS_STOP_SHELTER',
    name: 'Bushaltestelle mit Glasdach',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0e7490',
    width: 32,
    height: 32,
    shadowRadiusX: 18,
    shadowRadiusY: 6
  },
  BICYCLE_RACK_COMMUTER: {
    id: 145,
    key: 'BICYCLE_RACK_COMMUTER',
    name: 'Fahrradständer mit Stadtrad',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#6b7280',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 4
  },
  URBAN_TREE_GRATE: {
    id: 146,
    key: 'URBAN_TREE_GRATE',
    name: 'Baumrost mit Stadtbaum',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  RECYCLING_STATION_GERMAN: {
    id: 147,
    key: 'RECYCLING_STATION_GERMAN',
    name: 'Wertstoffstation (Glas/Papier/Rest)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  FIRE_HYDRANT_MODERN: {
    id: 148,
    key: 'FIRE_HYDRANT_MODERN',
    name: 'Unterflur-/Überflurhydrant (Rot)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 6,
    shadowRadiusY: 3
  },
  PARKING_METER: {
    id: 149,
    key: 'PARKING_METER',
    name: 'Parkscheinautomat',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#374151',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },

  // ---------------------------------------------------------------------------
  // Modern Building Facades & Storefronts (IDs 160–189)
  // ---------------------------------------------------------------------------
  FACADE_MODERN_GLASS: {
    id: 160,
    key: 'FACADE_MODERN_GLASS',
    name: 'Moderne Glasfassade',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0e7490',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  FACADE_CONCRETE_PANEL: {
    id: 161,
    key: 'FACADE_CONCRETE_PANEL',
    name: 'Beton-Fassadenelemente',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#e2e8f0',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  STOREFRONT_GLASS_WINDOW: {
    id: 162,
    key: 'STOREFRONT_GLASS_WINDOW',
    name: 'Schaufenster (Beleuchtet)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#cffafe',
    width: 32,
    height: 32,
    lightRadius: 56,
    lightColor: '#ffb703'
  },
  STOREFRONT_DOOR_AUTOMATIC: {
    id: 163,
    key: 'STOREFRONT_DOOR_AUTOMATIC',
    name: 'Automatische Glasschiebetür',
    solid: false,
    isTrigger: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#06b6d4',
    width: 32,
    height: 32
  },
  NEON_SIGN_CAFE: {
    id: 164,
    key: 'NEON_SIGN_CAFE',
    name: 'Leuchtreklame (CAFÉ)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#00f5d4',
    width: 32,
    height: 32,
    lightRadius: 60,
    lightColor: '#00f5d4'
  },
  NEON_SIGN_BAKERY: {
    id: 165,
    key: 'NEON_SIGN_BAKERY',
    name: 'Leuchtreklame (BÄCKEREI)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#ffb703',
    width: 32,
    height: 32,
    lightRadius: 60,
    lightColor: '#ffb703'
  },
  NEON_SIGN_SUPERMARKET: {
    id: 166,
    key: 'NEON_SIGN_SUPERMARKET',
    name: 'Leuchtreklame (SUPERMARKT)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#10b981',
    width: 32,
    height: 32,
    lightRadius: 60,
    lightColor: '#10b981'
  },
  NEON_SIGN_RATHAUS: {
    id: 167,
    key: 'NEON_SIGN_RATHAUS',
    name: 'Goldenes Stadtwappen (RATHAUS)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    lightRadius: 60,
    lightColor: '#eab308'
  },
  NEON_SIGN_AIRPORT: {
    id: 168,
    key: 'NEON_SIGN_AIRPORT',
    name: 'Terminal-Schild (FLUGHAFEN)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#457b9d',
    width: 32,
    height: 32,
    lightRadius: 60,
    lightColor: '#457b9d'
  },
  NEON_SIGN_APOTHEKE: {
    id: 169,
    key: 'NEON_SIGN_APOTHEKE',
    name: 'Apotheken-Kreuz (Grün)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#10b981',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#10b981'
  },
  FACADE_BRICK_DOWNTOWN: {
    id: 170,
    key: 'FACADE_BRICK_DOWNTOWN',
    name: 'Klinker-Ziegelfassade',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#7f1d1d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  BALCONY_RESIDENTIAL: {
    id: 171,
    key: 'BALCONY_RESIDENTIAL',
    name: 'Wohnhaus-Balkon mit Blumen',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#0f172a',
    width: 32,
    height: 32
  },
  AWNING_MODERN_BLACK: {
    id: 172,
    key: 'AWNING_MODERN_BLACK',
    name: 'Moderne schwarze Markise',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#111827',
    width: 32,
    height: 32
  },
  AWNING_GREEN_WHITE: {
    id: 173,
    key: 'AWNING_GREEN_WHITE',
    name: 'Grün-weiße Ladenmarkise',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#10b981',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Interior Flooring & Ground Decor (Layer 0 Ground, IDs 190–219)
  // ---------------------------------------------------------------------------
  FLOOR_PARQUET_HERRINGBONE: {
    id: 190,
    key: 'FLOOR_PARQUET_HERRINGBONE',
    name: 'Fischgrät-Parkett (Eiche)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#8b5a2b',
    width: 32,
    height: 32
  },
  FLOOR_CAFE_CHECKERED_BW: {
    id: 191,
    key: 'FLOOR_CAFE_CHECKERED_BW',
    name: 'Schwarz-Weiß-Bistrofliesen',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#edf2f4',
    width: 32,
    height: 32
  },
  FLOOR_TERRACOTTA_QUARRY: {
    id: 192,
    key: 'FLOOR_TERRACOTTA_QUARRY',
    name: 'Bäckerei-Terrakottafliesen',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#c9461e',
    width: 32,
    height: 32
  },
  FLOOR_SUPERMARKET_LINO: {
    id: 193,
    key: 'FLOOR_SUPERMARKET_LINO',
    name: 'Supermarkt-Linoleumboden',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#edf2f4',
    width: 32,
    height: 32
  },
  FLOOR_MARBLE_LOBBY: {
    id: 194,
    key: 'FLOOR_MARBLE_LOBBY',
    name: 'Marmor-Lobbyboden (Weiß/Grau)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#edf2f4',
    width: 32,
    height: 32
  },
  FLOOR_CARPET_ROYAL_RED: {
    id: 195,
    key: 'FLOOR_CARPET_ROYAL_RED',
    name: 'Roter Samtteppichläufer',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#e63946',
    width: 32,
    height: 32
  },
  FLOOR_CARPET_NAVY_GOLD: {
    id: 196,
    key: 'FLOOR_CARPET_NAVY_GOLD',
    name: 'Exekutiv-Teppich (Marine/Gold)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#1e3a8a',
    width: 32,
    height: 32
  },
  DOORMAT_WELCOME_DE: {
    id: 197,
    key: 'DOORMAT_WELCOME_DE',
    name: 'Fußmatte „Willkommen“',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#d4a373',
    width: 32,
    height: 32
  },
  FLOOR_AIRPORT_HAZARD_LINE: {
    id: 198,
    key: 'FLOOR_AIRPORT_HAZARD_LINE',
    name: 'Sicherheitsmarkierung (Gelb/Schwarz)',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#f59e0b',
    width: 32,
    height: 32
  },
  FLOOR_WOOD_DARK_WALNUT: {
    id: 199,
    key: 'FLOOR_WOOD_DARK_WALNUT',
    name: 'Dunkles Walnuss-Parkett',
    solid: false,
    layer: LAYER_INDEX.GROUND,
    color: '#451a03',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Interior Walls & Partitions (Layer 1 Obstacles, IDs 220–239)
  // ---------------------------------------------------------------------------
  WALL_INTERIOR_WOOD_PANEL: {
    id: 220,
    key: 'WALL_INTERIOR_WOOD_PANEL',
    name: 'Innenwand (Holzvertäfelung)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8b5a2b',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_INTERIOR_CREAM_STUCCO: {
    id: 221,
    key: 'WALL_INTERIOR_CREAM_STUCCO',
    name: 'Innenwand (Cremeputz)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#fef3c7',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_INTERIOR_WHITE_BRICK: {
    id: 222,
    key: 'WALL_INTERIOR_WHITE_BRICK',
    name: 'Weiße Innenklinkerwand',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#e2e8f0',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_INTERIOR_BAKERY_OVEN: {
    id: 223,
    key: 'WALL_INTERIOR_BAKERY_OVEN',
    name: 'Steinbackofen (Glühend)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8f2815',
    width: 32,
    height: 32,
    lightRadius: 64,
    lightColor: '#fb8500',
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  WALL_INTERIOR_GLASS_PARTITION: {
    id: 224,
    key: 'WALL_INTERIOR_GLASS_PARTITION',
    name: 'Glas-Trennwand (Stahlrahmen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0e7490',
    width: 32,
    height: 32
  },
  DOOR_INTERIOR_EXIT_MAT: {
    id: 225,
    key: 'DOOR_INTERIOR_EXIT_MAT',
    name: 'Ausgangsportal (Notausgang)',
    solid: false,
    isTrigger: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32
  },

  // ---------------------------------------------------------------------------
  // Interior Furniture & Props (IDs 240–280)
  // ---------------------------------------------------------------------------
  SUPERMARKET_GROCERY_SHELF_A: {
    id: 240,
    key: 'SUPERMARKET_GROCERY_SHELF_A',
    name: 'Supermarkt-Warenregal (Lebensmittel)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_GROCERY_SHELF_B: {
    id: 241,
    key: 'SUPERMARKET_GROCERY_SHELF_B',
    name: 'Getränkeregal (Flaschen/Dosen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#2a9d8f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_PRODUCE_STAND: {
    id: 242,
    key: 'SUPERMARKET_PRODUCE_STAND',
    name: 'Obst- & Gemüsestand (Frischware)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_REFRIGERATOR: {
    id: 243,
    key: 'SUPERMARKET_REFRIGERATOR',
    name: 'Kühlregal (Getränke / Milch)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#00f5d4',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#00f5d4',
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_CHECKOUT_COUNTER: {
    id: 244,
    key: 'SUPERMARKET_CHECKOUT_COUNTER',
    name: 'Kassenband mit Kasse & Scanner',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#3d405b',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  BAKERY_BREAD_RACK: {
    id: 245,
    key: 'BAKERY_BREAD_RACK',
    name: 'Brotregal (Bauernbrot & Brezeln)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#d4a373',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  BAKERY_PASTRY_DISPLAY: {
    id: 246,
    key: 'BAKERY_PASTRY_DISPLAY',
    name: 'Glas-Kuchentheke (Kuchen & Gebäck)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#cffafe',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  CAFE_ESPRESSO_BAR: {
    id: 247,
    key: 'CAFE_ESPRESSO_BAR',
    name: 'Espresso-Bartheke (Siebträger)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#451a03',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  CAFE_TABLE_SQUARE: {
    id: 248,
    key: 'CAFE_TABLE_SQUARE',
    name: 'Quadratischer Bistrotisch',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#e63946',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 5
  },
  CAFE_CHAIR_UPHOLSTERED: {
    id: 249,
    key: 'CAFE_CHAIR_UPHOLSTERED',
    name: 'Gepolsterter Bistrostuhl',
    solid: false,
    layer: LAYER_INDEX.DECOR,
    color: '#8b5a2b',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  AIRPORT_CHECKIN_DESK: {
    id: 250,
    key: 'AIRPORT_CHECKIN_DESK',
    name: 'Flughafen-Check-in-Schalter',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  AIRPORT_PASSPORT_BOOTH: {
    id: 251,
    key: 'AIRPORT_PASSPORT_BOOTH',
    name: 'Passkontrollkabine (Zoll)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#1e3a8a',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  AIRPORT_XRAY_CONVEYOR: {
    id: 252,
    key: 'AIRPORT_XRAY_CONVEYOR',
    name: 'Gepäck-Röntgenscanner',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#374151',
    width: 32,
    height: 32,
    shadowRadiusX: 18,
    shadowRadiusY: 6
  },
  AIRPORT_DEPARTURE_BOARD: {
    id: 253,
    key: 'AIRPORT_DEPARTURE_BOARD',
    name: 'Abflugtafel (Digitalanzeige)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#111827',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#ffb703'
  },
  AIRPORT_LOUNGE_SEATS: {
    id: 254,
    key: 'AIRPORT_LOUNGE_SEATS',
    name: 'Flughafen-Wartesitze (3er-Reihe)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#1e40af',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 5
  },
  TOWNHALL_COUNCIL_DESK: {
    id: 255,
    key: 'TOWNHALL_COUNCIL_DESK',
    name: 'Bürgeramt-Beratungstisch',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#451a03',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  TOWNHALL_FLAG_GERMAN: {
    id: 256,
    key: 'TOWNHALL_FLAG_GERMAN',
    name: 'Deutschlandfahne (Standarte)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  TOWNHALL_GRANDFATHER_CLOCK: {
    id: 257,
    key: 'TOWNHALL_GRANDFATHER_CLOCK',
    name: 'Antike Standuhr mit Pendel',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 4
  },
  FIREPLACE_BRICK_COZY: {
    id: 258,
    key: 'FIREPLACE_BRICK_COZY',
    name: 'Gemütlicher Kamin mit Feuer',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#c9461e',
    width: 32,
    height: 32,
    lightRadius: 72,
    lightColor: '#fb8500',
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_BED_DOUBLE: {
    id: 259,
    key: 'HOUSE_BED_DOUBLE',
    name: 'Doppelbett mit Bettwäsche',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 8
  },
  HOUSE_BOOKSHELF_OAK: {
    id: 260,
    key: 'HOUSE_BOOKSHELF_OAK',
    name: 'Eichen-Bücherregal (Wörterbücher)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#b45309',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_KITCHEN_COUNTER: {
    id: 261,
    key: 'HOUSE_KITCHEN_COUNTER',
    name: 'Küchenzeile mit Spüle & Herd',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#6b7280',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_SOFA_MODERN: {
    id: 262,
    key: 'HOUSE_SOFA_MODERN',
    name: 'Modernes 2er-Sofa (Blau)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_TV_ENTERTAINMENT: {
    id: 263,
    key: 'HOUSE_TV_ENTERTAINMENT',
    name: 'Flachbildfernseher & Lowboard',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#111827',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 4
  },
  HOUSE_WARDROBE_WOOD: {
    id: 264,
    key: 'HOUSE_WARDROBE_WOOD',
    name: 'Kleiderschrank (Massivholz)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  INDOOR_POTTED_PALM: {
    id: 265,
    key: 'INDOOR_POTTED_PALM',
    name: 'Zimmerpflanze (Monstera)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  CEILING_CHANDELIER_BRASS: {
    id: 266,
    key: 'CEILING_CHANDELIER_BRASS',
    name: 'Kronleuchter (Messing)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#ffb703',
    width: 32,
    height: 32,
    lightRadius: 96,
    lightColor: '#ffb703'
  },

  // ---------------------------------------------------------------------------
  // 11. Upgraded Interior Cafe & Bakery Clutter (IDs 270–281)
  // ---------------------------------------------------------------------------
  CAFE_BAR_STOOL: {
    id: 270,
    key: 'CAFE_BAR_STOOL',
    name: 'Bistro-Barhocker (Leder/Holz)',
    solid: false,
    layer: LAYER_INDEX.DECOR,
    color: '#8b5a2b',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  CAFE_PASTRY_VITRINE: {
    id: 271,
    key: 'CAFE_PASTRY_VITRINE',
    name: 'Glas-Kuchentheke / Vitrine',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#cffafe',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 48,
    lightColor: '#ffb703'
  },
  CAFE_COAT_RACK: {
    id: 272,
    key: 'CAFE_COAT_RACK',
    name: 'Garderobenständer (der Kleiderständer)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#d4a373',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  CAFE_MAGAZINE_RACK: {
    id: 273,
    key: 'CAFE_MAGAZINE_RACK',
    name: 'Zeitungsständer (der Zeitungsständer)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  CAFE_BOOTH_TABLE: {
    id: 274,
    key: 'CAFE_BOOTH_TABLE',
    name: 'Café-Sitzecke mit Tisch',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  CAFE_MENU_EASEL: {
    id: 275,
    key: 'CAFE_MENU_EASEL',
    name: 'Staffelei mit Kreidetafel',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#222731',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  CAFE_ESPRESSO_GRINDER: {
    id: 276,
    key: 'CAFE_ESPRESSO_GRINDER',
    name: 'Kaffeemühle & Siebträgerstation',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#451a03',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  BAKERY_PREP_TABLE: {
    id: 277,
    key: 'BAKERY_PREP_TABLE',
    name: 'Bäcker-Arbeitstisch mit Nudelholz',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#d4a373',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  BAKERY_FLOUR_SACKS: {
    id: 278,
    key: 'BAKERY_FLOUR_SACKS',
    name: 'Mehlsäcke-Stapel (Type 405)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#fae3a2',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  BAKERY_PRETZEL_WARMER: {
    id: 279,
    key: 'BAKERY_PRETZEL_WARMER',
    name: 'Brezelwärmer & Laugengebäck-Ständer',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#f59e0b',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5,
    lightRadius: 48,
    lightColor: '#ffb703'
  },
  BAKERY_RUSTIC_BREAD_RACK: {
    id: 280,
    key: 'BAKERY_RUSTIC_BREAD_RACK',
    name: 'Rustikales Holz-Brotregal',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  BAKERY_BRICK_OVEN_RUSTIC: {
    id: 281,
    key: 'BAKERY_BRICK_OVEN_RUSTIC',
    name: 'Traditioneller Holzbackofen',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8f2815',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 64,
    lightColor: '#fb8500'
  },

  // ---------------------------------------------------------------------------
  // 12. Supermarket & Retail Fixtures (IDs 282–290)
  // ---------------------------------------------------------------------------
  SUPERMARKET_PRODUCE_BIN: {
    id: 282,
    key: 'SUPERMARKET_PRODUCE_BIN',
    name: 'Frische-Gemüsestiege / Obstkiste',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_DAIRY_CASE: {
    id: 283,
    key: 'SUPERMARKET_DAIRY_CASE',
    name: 'Kühltheke (Milch & Käse)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#00f5d4',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 48,
    lightColor: '#00f5d4'
  },
  SUPERMARKET_PFANDAUTOMAT: {
    id: 284,
    key: 'SUPERMARKET_PFANDAUTOMAT',
    name: 'Leergut-Pfandautomat',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 36,
    lightColor: '#00f5d4'
  },
  SUPERMARKET_AISLE_SHELF: {
    id: 285,
    key: 'SUPERMARKET_AISLE_SHELF',
    name: 'Vorrats-Warenregal (Konserven/Nudeln)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_CART_BAY: {
    id: 286,
    key: 'SUPERMARKET_CART_BAY',
    name: 'Einkaufswagen-Sammelstation',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#cbd5e1',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_BASKET_STACK: {
    id: 287,
    key: 'SUPERMARKET_BASKET_STACK',
    name: 'Einkaufskörbe-Stapel (Rot)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  SUPERMARKET_CHECKOUT_LANE: {
    id: 288,
    key: 'SUPERMARKET_CHECKOUT_LANE',
    name: 'Kassenlaufband mit Warentrenner',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#3d405b',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  SUPERMARKET_PROMO_ENDCAP: {
    id: 289,
    key: 'SUPERMARKET_PROMO_ENDCAP',
    name: 'Aktions-Warenaufsteller (Sonderangebot)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#f59e0b',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  SUPERMARKET_MAGAZINE_KIOSK: {
    id: 290,
    key: 'SUPERMARKET_MAGAZINE_KIOSK',
    name: 'Drehbarer Zeitschriftenständer',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },

  // ---------------------------------------------------------------------------
  // 13. Player House Furniture & Electronics (IDs 291–301)
  // ---------------------------------------------------------------------------
  HOUSE_WARDROBE_MIRROR: {
    id: 291,
    key: 'HOUSE_WARDROBE_MIRROR',
    name: 'Kleiderschrank mit Standspiegel',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_NIGHTSTAND_LAMP: {
    id: 292,
    key: 'HOUSE_NIGHTSTAND_LAMP',
    name: 'Nachttisch mit Leselampe',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#d4a373',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4,
    lightRadius: 48,
    lightColor: '#fef08a'
  },
  HOUSE_STUDY_DESK_PC: {
    id: 293,
    key: 'HOUSE_STUDY_DESK_PC',
    name: 'Schreibtisch mit PC & Deutschbuch',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#b45309',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 40,
    lightColor: '#cffafe'
  },
  HOUSE_BOOKSHELF_FULL: {
    id: 294,
    key: 'HOUSE_BOOKSHELF_FULL',
    name: 'Großes Bücherregal (Bibliothek)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_REFRIGERATOR_MODERN: {
    id: 295,
    key: 'HOUSE_REFRIGERATOR_MODERN',
    name: 'Edelstahl-Kühlschrank',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#e2e8f0',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_KITCHEN_SINK: {
    id: 296,
    key: 'HOUSE_KITCHEN_SINK',
    name: 'Küchenspüle mit Wasserhahn',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8d99ae',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_ARMCHAIR_COZY: {
    id: 297,
    key: 'HOUSE_ARMCHAIR_COZY',
    name: 'Gemütlicher Lesesessel mit Decke',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#1e3a8a',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  HOUSE_WALL_ARTWORK: {
    id: 298,
    key: 'HOUSE_WALL_ARTWORK',
    name: 'Gerahmtes Landschaftsgemälde',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  HOUSE_FIREPLACE_TOOLS: {
    id: 299,
    key: 'HOUSE_FIREPLACE_TOOLS',
    name: 'Kaminbesteck & Holzkorb',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#0f172a',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  HOUSE_DINING_TABLE_ROUND: {
    id: 300,
    key: 'HOUSE_DINING_TABLE_ROUND',
    name: 'Runder Esstisch mit Stühlen',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#b45309',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOUSE_SHOE_RACK_ENTRY: {
    id: 301,
    key: 'HOUSE_SHOE_RACK_ENTRY',
    name: 'Schuhbank mit Schirmständer',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },

  // ---------------------------------------------------------------------------
  // 14. Airport Concourse & Terminal Props (IDs 302–310)
  // ---------------------------------------------------------------------------
  AIRPORT_FLIGHT_MONITOR: {
    id: 302,
    key: 'AIRPORT_FLIGHT_MONITOR',
    name: 'Digitale Fluganzeige-Monitore',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#111827',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#ffb703',
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },
  AIRPORT_SECURITY_SCANNER: {
    id: 303,
    key: 'AIRPORT_SECURITY_SCANNER',
    name: 'Sicherheits-Metalldetektor-Tor',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#6b7280',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  AIRPORT_BAGGAGE_CAROUSEL: {
    id: 304,
    key: 'AIRPORT_BAGGAGE_CAROUSEL',
    name: 'Gepäckausgabe-Förderband',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#374151',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  AIRPORT_PASSPORT_CONTROL: {
    id: 305,
    key: 'AIRPORT_PASSPORT_CONTROL',
    name: 'Passkontroll-Schalter (Bundespolizei)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#1e3a8a',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  AIRPORT_CHECKIN_KIOSK: {
    id: 306,
    key: 'AIRPORT_CHECKIN_KIOSK',
    name: 'Self-Check-in-Touchterminal',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#457b9d',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 4,
    lightRadius: 36,
    lightColor: '#cffafe'
  },
  AIRPORT_QUEUE_STANCHION: {
    id: 307,
    key: 'AIRPORT_QUEUE_STANCHION',
    name: 'Personenleitsystem / Absperrband',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  AIRPORT_LUGGAGE_CART: {
    id: 308,
    key: 'AIRPORT_LUGGAGE_CART',
    name: 'Gepäckwagen-Depot (Gepäckwagen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#cbd5e1',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  AIRPORT_DUTY_FREE_STAND: {
    id: 309,
    key: 'AIRPORT_DUTY_FREE_STAND',
    name: 'Duty-Free-Präsentationsregal',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6,
    lightRadius: 44,
    lightColor: '#fef08a'
  },
  AIRPORT_FICUS_PLANTER: {
    id: 310,
    key: 'AIRPORT_FICUS_PLANTER',
    name: 'Flughafen-Ficusfeige im Großkübel',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },

  // ---------------------------------------------------------------------------
  // 15. Rathaus (Town Hall) & Civic Props (IDs 311–318)
  // ---------------------------------------------------------------------------
  TOWNHALL_REGISTRY_DESK: {
    id: 311,
    key: 'TOWNHALL_REGISTRY_DESK',
    name: 'Bürgeramt-Empfangstresen (Eiche)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#451a03',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  TOWNHALL_ARCHIVE_CABINET: {
    id: 312,
    key: 'TOWNHALL_ARCHIVE_CABINET',
    name: 'Akten- und Archivschrank (Stahl)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4b5563',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  TOWNHALL_BANNER_FLAG: {
    id: 313,
    key: 'TOWNHALL_BANNER_FLAG',
    name: 'Stadtwappen-Banner & Deutschlandflagge',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  TOWNHALL_NOTICE_BOARD: {
    id: 314,
    key: 'TOWNHALL_NOTICE_BOARD',
    name: 'Amtlicher Aushangkasten (Bekanntmachungen)',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 4
  },
  TOWNHALL_EXECUTIVE_CHAIR: {
    id: 315,
    key: 'TOWNHALL_EXECUTIVE_CHAIR',
    name: 'Ratssessel (Grünes Leder)',
    solid: false,
    layer: LAYER_INDEX.DECOR,
    color: '#064e3b',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  TOWNHALL_QUEUE_DISPENSER: {
    id: 316,
    key: 'TOWNHALL_QUEUE_DISPENSER',
    name: 'Wartemarken-Automat & Ticketstation',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#3d405b',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4,
    lightRadius: 36,
    lightColor: '#cffafe'
  },
  TOWNHALL_BROCHURE_RACK: {
    id: 317,
    key: 'TOWNHALL_BROCHURE_RACK',
    name: 'Bürgerinfo-Prospektständer',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#2a9d8f',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  TOWNHALL_PORTRAIT_WALL: {
    id: 318,
    key: 'TOWNHALL_PORTRAIT_WALL',
    name: 'Historisches Bürgermeister-Porträt',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#eab308',
    width: 32,
    height: 32,
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },

  // ---------------------------------------------------------------------------
  // 16. Exterior Urban Streetscape Props (IDs 319–335)
  // ---------------------------------------------------------------------------
  MARKET_STALL_STRIPED: {
    id: 319,
    key: 'MARKET_STALL_STRIPED',
    name: 'Traditioneller Marktstand (Rot/Weiß)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#dc2626',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 7
  },
  BEER_GARDEN_TABLE_BENCH: {
    id: 320,
    key: 'BEER_GARDEN_TABLE_BENCH',
    name: 'Biergarten-Garnitur (Biertisch & Bänke)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#d4a373',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  STREET_LAMP_ORNATE_GAS: {
    id: 321,
    key: 'STREET_LAMP_ORNATE_GAS',
    name: 'Historische Gaslaterne (Gusseisen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0f172a',
    width: 32,
    height: 32,
    lightRadius: 84,
    lightColor: '#ffb703',
    shadowRadiusX: 8,
    shadowRadiusY: 3
  },
  PLANTER_STONE_CARVED: {
    id: 322,
    key: 'PLANTER_STONE_CARVED',
    name: 'Historischer Stein-Blumentrog',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#8c9ab3',
    width: 32,
    height: 32,
    shadowRadiusX: 14,
    shadowRadiusY: 5
  },
  BICYCLE_RACK_STATION: {
    id: 323,
    key: 'BICYCLE_RACK_STATION',
    name: 'Fahrradparker mit Leihrädern',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#6b7280',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 5
  },
  RECYCLING_BIN_MODERN: {
    id: 324,
    key: 'RECYCLING_BIN_MODERN',
    name: 'Moderne 4-Fach Wertstoffinsel',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 5
  },
  TOURIST_INFO_KIOSK: {
    id: 325,
    key: 'TOURIST_INFO_KIOSK',
    name: 'Tourismus-Infostele mit Stadtplan',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#0e7490',
    width: 32,
    height: 32,
    lightRadius: 48,
    lightColor: '#00f5d4',
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },
  DOCK_MOORING_POST: {
    id: 326,
    key: 'DOCK_MOORING_POST',
    name: 'Hafenpoller mit Tauwerk',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 10,
    shadowRadiusY: 4
  },
  DOCK_ROWBOAT_TIED: {
    id: 327,
    key: 'DOCK_ROWBOAT_TIED',
    name: 'Festgemachtes Holzruderboot',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#ab6c3a',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOMESTEAD_GARDEN_SHED: {
    id: 328,
    key: 'HOMESTEAD_GARDEN_SHED',
    name: 'Gartengerätehaus (Holzschuppen)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 7
  },
  HOMESTEAD_WHEELBARROW: {
    id: 329,
    key: 'HOMESTEAD_WHEELBARROW',
    name: 'Garten-Schubkarre mit Erde',
    solid: true,
    layer: LAYER_INDEX.DECOR,
    color: '#ab6c3a',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },
  HOMESTEAD_FIREWOOD_STACK: {
    id: 330,
    key: 'HOMESTEAD_FIREWOOD_STACK',
    name: 'Brennholzstapel (Buchenholz)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#b45309',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  HOMESTEAD_BEEHIVE: {
    id: 331,
    key: 'HOMESTEAD_BEEHIVE',
    name: 'Bienenbeute / Bienenstock',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#f59e0b',
    width: 32,
    height: 32,
    shadowRadiusX: 12,
    shadowRadiusY: 4
  },
  NATURE_MOSSY_LOG: {
    id: 332,
    key: 'NATURE_MOSSY_LOG',
    name: 'Moosbedeckter Baumstamm mit Pilzen',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#4a2814',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 5
  },
  NATURE_BOULDER_GRANITE: {
    id: 333,
    key: 'NATURE_BOULDER_GRANITE',
    name: 'Verwitterter Granit-Felsblock',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#5f6c82',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  NATURE_PICNIC_TABLE: {
    id: 334,
    key: 'NATURE_PICNIC_TABLE',
    name: 'Wald-Picknicktisch mit Grillstelle',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#78350f',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 6
  },
  MARKET_STALL_FLOWERS: {
    id: 335,
    key: 'MARKET_STALL_FLOWERS',
    name: 'Blumenmarktstand mit Bouquets',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#10b981',
    width: 32,
    height: 32,
    shadowRadiusX: 16,
    shadowRadiusY: 7
  },

  // ---------------------------------------------------------------------------
  // 17. Expanded Foliage & Tree Varietals (IDs 336–343)
  // ---------------------------------------------------------------------------
  TREE_TRUNK_BIRCH: {
    id: 336,
    key: 'TREE_TRUNK_BIRCH',
    name: 'Birkenstamm (Weißrinde)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#fffbf0',
    width: 32,
    height: 32,
    shadowRadiusX: 18,
    shadowRadiusY: 7
  },
  TREE_CANOPY_BIRCH: {
    id: 337,
    key: 'TREE_CANOPY_BIRCH',
    name: 'Birkenkrone (Goldgrün)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#a8e658',
    width: 32,
    height: 32
  },
  TREE_TRUNK_APPLE: {
    id: 338,
    key: 'TREE_TRUNK_APPLE',
    name: 'Apfelbaumstamm (Knorrig)',
    solid: true,
    layer: LAYER_INDEX.OBSTACLE,
    color: '#7d4822',
    width: 32,
    height: 32,
    shadowRadiusX: 18,
    shadowRadiusY: 7
  },
  TREE_CANOPY_APPLE: {
    id: 339,
    key: 'TREE_CANOPY_APPLE',
    name: 'Apfelbaumkrone mit Äpfeln',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#389e34',
    width: 32,
    height: 32
  },
  TREE_CANOPY_LINDEN: {
    id: 340,
    key: 'TREE_CANOPY_LINDEN',
    name: 'Blühende Lindenkrone (Rosa/Weiß)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#fca5a5',
    width: 32,
    height: 32
  },
  TREE_CANOPY_MAPLE: {
    id: 341,
    key: 'TREE_CANOPY_MAPLE',
    name: 'Herbst-Ahornkrone (Karmesin/Gold)',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#d97706',
    width: 32,
    height: 32
  },
  TREE_PINE_CANOPY_BL: {
    id: 342,
    key: 'TREE_PINE_CANOPY_BL',
    name: 'Kiefernkrone Unten-Links',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#1e5e22',
    width: 32,
    height: 32
  },
  TREE_PINE_CANOPY_BR: {
    id: 343,
    key: 'TREE_PINE_CANOPY_BR',
    name: 'Kiefernkrone Unten-Rechts',
    solid: false,
    layer: LAYER_INDEX.CANOPY,
    color: '#143d1a',
    width: 32,
    height: 32
  }
};

/**
 * Fast lookup maps initialized on module evaluation
 */
const TILE_MAP_BY_ID = new Map();
const TILE_MAP_BY_KEY = new Map();

for (const [key, tile] of Object.entries(TILE_TYPES)) {
  TILE_MAP_BY_ID.set(tile.id, tile);
  TILE_MAP_BY_KEY.set(key, tile);
}

/**
 * Unified tile definition getter accepting numeric ID or string key.
 * @param {number|string} tileIdOrKey
 * @returns {Object|null}
 */
export function getTile(tileIdOrKey) {
  if (typeof tileIdOrKey === 'number') {
    return TILE_MAP_BY_ID.get(tileIdOrKey) || null;
  }
  if (typeof tileIdOrKey === 'string') {
    return TILE_MAP_BY_KEY.get(tileIdOrKey) || null;
  }
  return null;
}

/**
 * Retrieves a tile definition by numeric ID with safe fallback.
 * @param {number} tileId
 * @returns {Object|null}
 */
export function getTileById(tileId) {
  if (typeof tileId !== 'number' || tileId === 0) {
    return null;
  }
  return TILE_MAP_BY_ID.get(tileId) || null;
}

/**
 * Retrieves a tile definition by string key with safe fallback.
 * @param {string} tileKey
 * @returns {Object|null}
 */
export function getTileByKey(tileKey) {
  if (typeof tileKey !== 'string') {
    return null;
  }
  return TILE_MAP_BY_KEY.get(tileKey) || null;
}

/**
 * Checks whether a given tile ID or key represents a solid/blocking physical obstacle.
 * @param {number|string} tileIdOrKey
 * @returns {boolean}
 */
export function isSolid(tileIdOrKey) {
  if (!tileIdOrKey || tileIdOrKey === 0) {
    return false;
  }
  const def = getTile(tileIdOrKey);
  return def ? Boolean(def.solid) : false;
}

/**
 * Returns the target rendering layer index for a tile ID or key.
 * @param {number|string} tileIdOrKey
 * @returns {number} 0 (Ground), 1 (Obstacle), 2 (Decor), 3 (Entities), or 4 (Canopy)
 */
export function getTileLayer(tileIdOrKey) {
  const def = getTile(tileIdOrKey);
  return def ? def.layer : LAYER_INDEX.GROUND;
}

/**
 * Checks whether a tile is animated (e.g., flowing water, fountain, chimney smoke).
 * @param {number|string} tileIdOrKey
 * @returns {boolean}
 */
export function isAnimated(tileIdOrKey) {
  const def = getTile(tileIdOrKey);
  return def ? Boolean(def.animated) : false;
}

/**
 * Returns the animation frame count for a tile.
 * @param {number|string} tileIdOrKey
 * @returns {number}
 */
export function getTileFrameCount(tileIdOrKey) {
  const def = getTile(tileIdOrKey);
  return def && def.frames ? def.frames : 1;
}

/**
 * Calculates current animated frame index (0..frames-1) based on a tick index or timestamp.
 * @param {number|string} tileIdOrKey
 * @param {number} tickOrTime - Frame tick or timestamp in ms
 * @returns {number}
 */
export function getAnimatedFrame(tileIdOrKey, tickOrTime = 0) {
  const count = getTileFrameCount(tileIdOrKey);
  if (count <= 1) return 0;
  if (tickOrTime > 1000) {
    const duration = getTile(tileIdOrKey)?.frameDuration || 250;
    return Math.floor(tickOrTime / duration) % count;
  }
  return Math.floor(tickOrTime) % count;
}

/**
 * Returns animated tile ID or frame index for a given timestamp.
 * @param {number|string} tileIdOrKey
 * @param {number} timestamp
 * @returns {number}
 */
export function getAnimatedTileId(tileIdOrKey, timestamp = 0) {
  return getAnimatedFrame(tileIdOrKey, timestamp);
}

/**
 * Returns an array of all registered tile definitions.
 * @returns {Object[]}
 */
export function getAllTiles() {
  return Array.from(TILE_MAP_BY_ID.values());
}

/**
 * Character sprite source rect helper forwarding to procedural atlas math.
 * @param {string} characterId
 * @param {string} direction
 * @param {number} frame
 * @returns {{ sx: number, sy: number, sw: number, sh: number }}
 */
export function getCharacterSpriteRect(characterId = 'player', direction = 'down', frame = 0) {
  const allKeys = [
    'player', 'schmidt', 'weber', 'lukas', 'greta', 'hans',
    'commuter', 'student', 'tourist', 'baker', 'jogger', 'polizist', 'kind', 'senior'
  ];
  const directions = ['down', 'up', 'left', 'right'];
  let charIdx = allKeys.indexOf(characterId);
  if (charIdx === -1) {
    charIdx = 0;
  }
  const dirIdx = Math.max(0, directions.indexOf(direction));
  const frameIdx = ((frame % 4) + 4) % 4;

  const baseX = (charIdx % 8) * (4 * TILE_SIZE);
  const baseY = 512 + Math.floor(charIdx / 8) * (4 * TILE_SIZE);

  return {
    sx: (baseX + frameIdx * TILE_SIZE) % 1024,
    sy: (baseY + dirIdx * TILE_SIZE) % 1024,
    sw: TILE_SIZE,
    sh: TILE_SIZE
  };
}

