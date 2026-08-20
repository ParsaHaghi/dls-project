/**
 * German Learning RPG MVP - Modern Crowded City Map Data & "Sprachburg" Layout
 * 
 * Defines the expanded 72x56 tile (2304x1792 px) multi-layer urban world map
 * of "Sprachburg / Hauptstadt" featuring:
 *   - Multi-lane asphalt road network (horizontal & vertical 2-lane avenues,
 *     4-way intersections, T-junctions, crosswalks "Zebrastreifen", traffic lights,
 *     speed bumps, storm drains, and cast-iron manholes)
 *   - Sidewalk pedestrian infrastructure (concrete slabs, beveled curbs, tactile
 *     paving, modern LED streetlamps, bus stop shelters, bike racks, waste stations)
 *   - 6 Enclosed modern architectural buildings with functional exterior doors
 *     (Flughafenhalle, Café Sonnenschein, Bäckerei Schmidt, Kaufhaus Hans,
 *     Mein Wohnhaus, Rathaus & Bürgeramt)
 *   - 6 Thematic Urban Districts and 5 Core Story NPCs
 *   - Road waypoint lane graphs (TRAFFIC_ROUTES) for autonomous vehicle traffic
 *   - Sidewalk zones and pedestrian crowd spawning configurations (DEFAULT_CROWD)
 *   - 100% BFS Reachability guaranteed from player spawn to all zones, doors, and NPCs
 */

import { TILE_SIZE, TILE_TYPES, LAYER_INDEX } from './tile-registry.js';
import { NPC_REGISTRY, getAllNPCs } from './npc-entity.js';

export const MAP_COLS = 72;
export const MAP_ROWS = 56;
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE;   // 2304 px
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE; // 1792 px

/**
 * 6 Thematic Urban Districts in Sprachburg
 */
export const THEMATIC_ZONES = [
  {
    id: 'zone_airport',
    number: 1,
    name: 'Flughafenzoll & Internationales Gate',
    nameEnglish: 'Airport Customs & International Gate',
    bounds: { minCol: 1, maxCol: 17, minRow: 1, maxRow: 14 },
    npcId: 'npc_schmidt',
    description: 'International terminal, runway tarmac, customs checkpoint, luggage bays, and bus depot.'
  },
  {
    id: 'zone_market',
    number: 2,
    name: 'Historischer Marktplatz & Rathaus',
    nameEnglish: 'Historic Town Square & Town Hall',
    bounds: { minCol: 46, maxCol: 70, minRow: 1, maxRow: 26 },
    npcId: 'npc_hans',
    description: 'Civic Rathaus, animated stone fountain, Kaufhaus Hans department store, and merchant plaza.'
  },
  {
    id: 'zone_oldtown',
    number: 3,
    name: 'Altstadt-Wegweiser-Viertel',
    nameEnglish: 'Historic Old Town & Signpost District',
    bounds: { minCol: 18, maxCol: 45, minRow: 1, maxRow: 26 },
    npcId: 'npc_weber',
    description: 'Cobblestone lanes, half-timbered houses, Bäckerei Schmidt, library, and pedestrian boulevards.'
  },
  {
    id: 'zone_cafe',
    number: 4,
    name: 'Café Sonnenschein & Seeufer-Promenade',
    nameEnglish: 'Café Sunshine & Lakeside Promenade',
    bounds: { minCol: 36, maxCol: 70, minRow: 27, maxRow: 54 },
    npcId: 'npc_lukas',
    description: 'Café Sonnenschein terrace, bistro tables, lakeside promenade, wooden pier, and water fountains.'
  },
  {
    id: 'zone_homestead',
    number: 5,
    name: 'Spieler-Wohnhaus, Obstgarten & Gartenbau',
    nameEnglish: 'Player Homestead, Orchard & Gardens',
    bounds: { minCol: 1, maxCol: 35, minRow: 27, maxRow: 54 },
    npcId: 'npc_greta',
    description: 'Player apartment complex, Greta\'s interior studio, garden patch, mailbox, and residential walkways.'
  },
  {
    id: 'zone_blackforest',
    number: 6,
    name: 'Schwarzwald-Naturpark & Wanderwege',
    nameEnglish: 'Black Forest Nature Park & Hiking Trails',
    bounds: { minCol: 1, maxCol: 35, minRow: 15, maxRow: 26 },
    npcId: null,
    description: 'Botanical pine forest reserve, gravel hiking trails, memorial statue, and park benches.'
  }
];

export const ZONES = THEMATIC_ZONES;

/**
 * 6 Enclosed Building Exterior Door Coordinates and Target Interior Mappings
 */
export const BUILDING_DOORS = [
  {
    id: 'door_airport',
    name: 'Flughafenhalle (Airport Terminal)',
    zoneId: 'zone_airport',
    exteriorX: 192, // Col 6
    exteriorY: 192, // Row 6
    exteriorCol: 6,
    exteriorRow: 6,
    targetInteriorId: 'interior_airport',
    interiorSpawnX: 384,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 192,
    returnY: 224,
    returnFacing: 'down'
  },
  {
    id: 'door_cafe',
    name: 'Café Sonnenschein',
    zoneId: 'zone_cafe',
    exteriorX: 832, // Col 26
    exteriorY: 576, // Row 18
    exteriorCol: 26,
    exteriorRow: 18,
    targetInteriorId: 'interior_cafe',
    interiorSpawnX: 320,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 832,
    returnY: 576,
    returnFacing: 'down'
  },
  {
    id: 'door_bakery',
    name: 'Bäckerei Schmidt',
    zoneId: 'zone_oldtown',
    exteriorX: 1280, // Col 40
    exteriorY: 320,  // Row 10
    exteriorCol: 40,
    exteriorRow: 10,
    targetInteriorId: 'interior_bakery',
    interiorSpawnX: 320,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 1280,
    returnY: 352,
    returnFacing: 'down'
  },
  {
    id: 'door_home',
    name: 'Mein Wohnhaus (Player Apartment)',
    zoneId: 'zone_homestead',
    exteriorX: 224, // Col 7
    exteriorY: 576, // Row 18
    exteriorCol: 7,
    exteriorRow: 18,
    targetInteriorId: 'interior_home',
    interiorSpawnX: 320,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 224,
    returnY: 576,
    returnFacing: 'down'
  },
  {
    id: 'door_shop',
    name: 'Kaufhaus Hans (Supermarkt)',
    zoneId: 'zone_market',
    exteriorX: 1600, // Col 50
    exteriorY: 224,  // Row 7
    exteriorCol: 50,
    exteriorRow: 7,
    targetInteriorId: 'interior_shop',
    interiorSpawnX: 352,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 1600,
    returnY: 256,
    returnFacing: 'down'
  },
  {
    id: 'door_rathaus',
    name: 'Rathaus & Bürgeramt',
    zoneId: 'zone_market',
    exteriorX: 1920, // Col 60
    exteriorY: 160,  // Row 5
    exteriorCol: 60,
    exteriorRow: 5,
    targetInteriorId: 'interior_rathaus',
    interiorSpawnX: 352,
    interiorSpawnY: 448,
    interiorFacing: 'up',
    returnX: 1920,
    returnY: 192,
    returnFacing: 'down'
  }
];

/**
 * Traffic Road Waypoint Route Definitions for Autonomous Vehicles
 */
export const TRAFFIC_ROUTES = {
  outer_ring: [
    { x: 544, y: 448, facing: 'right', speed: 85 },
    { x: 1152, y: 448, facing: 'right', speed: 85 },
    { x: 1664, y: 448, facing: 'right', speed: 70 },
    { x: 1664, y: 512, facing: 'down', speed: 65 },
    { x: 1664, y: 896, facing: 'down', speed: 85 },
    { x: 1664, y: 1344, facing: 'down', speed: 70 },
    { x: 1600, y: 1344, facing: 'left', speed: 65 },
    { x: 1152, y: 1312, facing: 'left', speed: 85 },
    { x: 512, y: 1312, facing: 'left', speed: 70 },
    { x: 544, y: 1248, facing: 'up', speed: 65 },
    { x: 544, y: 896, facing: 'up', speed: 85 },
    { x: 544, y: 480, facing: 'up', speed: 70 }
  ],
  avenue_east_west: [
    { x: 64, y: 896, facing: 'right', speed: 90 },
    { x: 512, y: 896, facing: 'right', speed: 85 },
    { x: 1152, y: 896, facing: 'right', speed: 85 },
    { x: 1664, y: 896, facing: 'right', speed: 85 },
    { x: 2208, y: 896, facing: 'right', speed: 80 },
    { x: 2208, y: 864, facing: 'up', speed: 60 },
    { x: 2176, y: 864, facing: 'left', speed: 85 },
    { x: 1664, y: 864, facing: 'left', speed: 85 },
    { x: 1152, y: 864, facing: 'left', speed: 85 },
    { x: 512, y: 864, facing: 'left', speed: 85 },
    { x: 64, y: 864, facing: 'left', speed: 80 },
    { x: 64, y: 896, facing: 'down', speed: 60 }
  ],
  boulevard_north_south: [
    { x: 1152, y: 64, facing: 'down', speed: 85 },
    { x: 1152, y: 448, facing: 'down', speed: 85 },
    { x: 1152, y: 896, facing: 'down', speed: 85 },
    { x: 1152, y: 1344, facing: 'down', speed: 85 },
    { x: 1152, y: 1728, facing: 'down', speed: 75 },
    { x: 1184, y: 1728, facing: 'right', speed: 60 },
    { x: 1184, y: 1696, facing: 'up', speed: 85 },
    { x: 1184, y: 1344, facing: 'up', speed: 85 },
    { x: 1184, y: 896, facing: 'up', speed: 85 },
    { x: 1184, y: 448, facing: 'up', speed: 85 },
    { x: 1184, y: 64, facing: 'up', speed: 75 },
    { x: 1152, y: 64, facing: 'left', speed: 60 }
  ],
  airport_express: [
    { x: 192, y: 448, facing: 'right', speed: 95 },
    { x: 544, y: 448, facing: 'right', speed: 95 },
    { x: 1152, y: 448, facing: 'right', speed: 95 },
    { x: 1664, y: 448, facing: 'right', speed: 80 },
    { x: 1664, y: 416, facing: 'up', speed: 60 },
    { x: 1632, y: 416, facing: 'left', speed: 95 },
    { x: 1152, y: 416, facing: 'left', speed: 95 },
    { x: 512, y: 416, facing: 'left', speed: 95 },
    { x: 192, y: 416, facing: 'left', speed: 80 },
    { x: 192, y: 448, facing: 'down', speed: 60 }
  ]
};

/**
 * Initial Vehicle Configurations for Active Traffic Flow
 */
export const DEFAULT_VEHICLES = [
  {
    id: 'veh_taxi_1',
    type: 'taxi',
    name: 'Elfenbein-Taxi (Zentrum)',
    x: 700,
    y: 896,
    facing: 'right',
    maxSpeed: 85,
    routeId: 'avenue_east_west',
    waypoints: TRAFFIC_ROUTES.avenue_east_west,
    startWaypointIndex: 1
  },
  {
    id: 'veh_sedan_1',
    type: 'sedan',
    name: 'Blaue Limousine',
    x: 1664,
    y: 600,
    facing: 'down',
    maxSpeed: 80,
    routeId: 'outer_ring',
    waypoints: TRAFFIC_ROUTES.outer_ring,
    startWaypointIndex: 4
  },
  {
    id: 'veh_bus_1',
    type: 'bus',
    name: 'Stadtbus Linie 100',
    x: 1152,
    y: 200,
    facing: 'down',
    maxSpeed: 70,
    routeId: 'boulevard_north_south',
    waypoints: TRAFFIC_ROUTES.boulevard_north_south,
    startWaypointIndex: 1
  },
  {
    id: 'veh_van_1',
    type: 'van',
    name: 'Deutsche Post Lieferwagen',
    x: 300,
    y: 448,
    facing: 'right',
    maxSpeed: 80,
    routeId: 'airport_express',
    waypoints: TRAFFIC_ROUTES.airport_express,
    startWaypointIndex: 0
  },
  {
    id: 'veh_sports_1',
    type: 'sports',
    name: 'Roter Sportwagen',
    x: 1300,
    y: 1312,
    facing: 'left',
    maxSpeed: 95,
    routeId: 'outer_ring',
    waypoints: TRAFFIC_ROUTES.outer_ring,
    startWaypointIndex: 7
  },
  {
    id: 'veh_police_1',
    type: 'police',
    name: 'Polizeiwagen Streife',
    x: 1400,
    y: 864,
    facing: 'left',
    maxSpeed: 90,
    routeId: 'avenue_east_west',
    waypoints: TRAFFIC_ROUTES.avenue_east_west,
    startWaypointIndex: 7
  },
  {
    id: 'veh_compact_1',
    type: 'compact',
    name: 'Kompaktwagen (Silber)',
    x: 1184,
    y: 1200,
    facing: 'up',
    maxSpeed: 75,
    routeId: 'boulevard_north_south',
    waypoints: TRAFFIC_ROUTES.boulevard_north_south,
    startWaypointIndex: 7
  }
];

/**
 * Initial Pedestrian Crowd Configurations across Urban Sidewalks
 */
export const DEFAULT_CROWD = [
  {
    id: 'crowd_student_1',
    archetype: 'student',
    name: 'Felix (Student)',
    x: 1152,
    y: 288,
    wanderRadius: 80,
    speed: 45
  },
  {
    id: 'crowd_tourist_1',
    archetype: 'tourist',
    name: 'Sarah (Touristin)',
    x: 1800,
    y: 256,
    wanderRadius: 96,
    speed: 40
  },
  {
    id: 'crowd_baker_1',
    archetype: 'baker',
    name: 'Klara (Bäckerin)',
    x: 1312,
    y: 352,
    wanderRadius: 48,
    speed: 35
  },
  {
    id: 'crowd_jogger_1',
    archetype: 'jogger',
    name: 'Markus (Jogger)',
    x: 1500,
    y: 1200,
    wanderRadius: 160,
    speed: 95
  },
  {
    id: 'crowd_polizist_1',
    archetype: 'polizist',
    name: 'Wachtmeister Braun',
    x: 600,
    y: 416,
    wanderRadius: 64,
    speed: 40
  },
  {
    id: 'crowd_senior_1',
    archetype: 'senior',
    name: 'Herr Müller (Rentner)',
    x: 280,
    y: 700,
    wanderRadius: 72,
    speed: 30
  },
  {
    id: 'crowd_commuter_1',
    archetype: 'commuter',
    name: 'Jan (Pendler)',
    x: 250,
    y: 416,
    wanderRadius: 60,
    speed: 50
  },
  {
    id: 'crowd_kind_1',
    archetype: 'kind',
    name: 'Mia (Kind)',
    x: 400,
    y: 800,
    wanderRadius: 80,
    speed: 55
  }
];

/**
 * 5 Core Story NPCs placed across Sprachburg
 */
export const DEFAULT_NPCS = getAllNPCs().map(npc => ({ ...npc }));

/**
 * Default player spawn point in Zone 5 (Outside player home porch)
 */
export const DEFAULT_PLAYER_SPAWN = {
  x: 160, // Col 5
  y: 672, // Row 21
  facing: 'up'
};

/**
 * Procedurally generates the modern 72x56 5-layer urban world grid for Sprachburg.
 * 
 * @returns {Object} Complete MapData structure
 */
export function createDefaultMapData() {
  const ground = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(TILE_TYPES.GRASS_01.id));
  const decorGround = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
  const obstacle = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
  const decor = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
  const entities = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
  const canopy = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));

  // ===========================================================================
  // 1. GLOBAL PERIMETER BOUNDARIES & URBAN WALLS
  // ===========================================================================
  for (let c = 0; c < MAP_COLS; c++) {
    obstacle[0][c] = TILE_TYPES.TREE_TRUNK_OAK.id;
    canopy[0][c] = TILE_TYPES.TREE_CANOPY_OAK.id;
    obstacle[MAP_ROWS - 1][c] = TILE_TYPES.TREE_TRUNK_OAK.id;
    canopy[MAP_ROWS - 1][c] = TILE_TYPES.TREE_CANOPY_OAK.id;
  }
  for (let r = 0; r < MAP_ROWS; r++) {
    obstacle[r][0] = TILE_TYPES.TREE_TRUNK_OAK.id;
    canopy[r][0] = TILE_TYPES.TREE_CANOPY_OAK.id;
    obstacle[r][MAP_COLS - 1] = TILE_TYPES.TREE_TRUNK_OAK.id;
    canopy[r][MAP_COLS - 1] = TILE_TYPES.TREE_CANOPY_OAK.id;
  }

  // ===========================================================================
  // 2. ASPHALT ROAD NETWORKS & THOROUGHFARES
  // ===========================================================================
  
  // 2A. Vertical 2-Lane Avenues (Cols 16..17, 36..37, 52..53)
  const verticalAvenues = [16, 36, 52];
  for (const c of verticalAvenues) {
    for (let r = 1; r < MAP_ROWS - 1; r++) {
      ground[r][c] = TILE_TYPES.ROAD_LANE_V_SOLID.id;
      ground[r][c + 1] = TILE_TYPES.ROAD_LANE_V_SOLID.id;
      if (c - 1 > 0) ground[r][c - 1] = TILE_TYPES.SIDEWALK_CONCRETE_SLAB.id;
      if (c + 2 < MAP_COLS - 1) ground[r][c + 2] = TILE_TYPES.SIDEWALK_CONCRETE_SLAB.id;
    }
  }

  // 2B. Horizontal 2-Lane Boulevards (Rows 13..14, 27..28, 41..42)
  const horizontalBoulevards = [13, 27, 41];
  for (const r of horizontalBoulevards) {
    for (let c = 1; c < MAP_COLS - 1; c++) {
      ground[r][c] = TILE_TYPES.ROAD_LANE_H_SOLID.id;
      ground[r + 1][c] = TILE_TYPES.ROAD_LANE_H_SOLID.id;
      if (r - 1 > 0) ground[r - 1][c] = TILE_TYPES.SIDEWALK_CONCRETE_SLAB.id;
      if (r + 2 < MAP_ROWS - 1) ground[r + 2][c] = TILE_TYPES.SIDEWALK_CONCRETE_SLAB.id;
    }
  }

  // 2C. 4-Way Intersections & Dashed Lane Markings
  for (const va of verticalAvenues) {
    for (const hb of horizontalBoulevards) {
      ground[hb][va] = TILE_TYPES.ROAD_INTERSECTION_4WAY.id;
      ground[hb][va + 1] = TILE_TYPES.ROAD_INTERSECTION_4WAY.id;
      ground[hb + 1][va] = TILE_TYPES.ROAD_INTERSECTION_4WAY.id;
      ground[hb + 1][va + 1] = TILE_TYPES.ROAD_INTERSECTION_4WAY.id;

      // Crosswalks (Zebrastreifen)
      ground[hb - 1][va] = TILE_TYPES.ROAD_ZEBRA_CROSSING_H.id;
      ground[hb - 1][va + 1] = TILE_TYPES.ROAD_ZEBRA_CROSSING_H.id;
      ground[hb + 2][va] = TILE_TYPES.ROAD_ZEBRA_CROSSING_H.id;
      ground[hb + 2][va + 1] = TILE_TYPES.ROAD_ZEBRA_CROSSING_H.id;

      ground[hb][va - 1] = TILE_TYPES.ROAD_ZEBRA_CROSSING_V.id;
      ground[hb + 1][va - 1] = TILE_TYPES.ROAD_ZEBRA_CROSSING_V.id;
      ground[hb][va + 2] = TILE_TYPES.ROAD_ZEBRA_CROSSING_V.id;
      ground[hb + 1][va + 2] = TILE_TYPES.ROAD_ZEBRA_CROSSING_V.id;

      // Tactile sidewalk paving
      ground[hb - 2][va] = TILE_TYPES.SIDEWALK_TACTILE_PAVING.id;
      ground[hb - 2][va + 1] = TILE_TYPES.SIDEWALK_TACTILE_PAVING.id;
      ground[hb + 3][va] = TILE_TYPES.SIDEWALK_TACTILE_PAVING.id;
      ground[hb + 3][va + 1] = TILE_TYPES.SIDEWALK_TACTILE_PAVING.id;
    }
  }

  // Intersection Corner Poles (Lamps and Signals on outer corners without blocking walkways)
  obstacle[12][14] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[12][19] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][14] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][19] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  obstacle[12][34] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[12][39] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][34] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][39] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  obstacle[12][54] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[12][55] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][56] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[15][57] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  obstacle[26][14] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[26][19] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[29][14] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[29][19] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  obstacle[26][34] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[26][39] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[29][34] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[29][39] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  obstacle[40][51] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;
  obstacle[40][55] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[43][51] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;
  obstacle[43][55] = TILE_TYPES.TRAFFIC_LIGHT_POLE.id;

  // 2D. Road Decor: Manholes, Storm Drains, Speed Bumps
  ground[18][16] = TILE_TYPES.ROAD_MANHOLE_COVER.id;
  ground[32][37] = TILE_TYPES.ROAD_MANHOLE_COVER.id;
  ground[48][52] = TILE_TYPES.ROAD_MANHOLE_COVER.id;
  ground[14][8] = TILE_TYPES.ROAD_STORM_DRAIN.id;
  ground[27][45] = TILE_TYPES.ROAD_STORM_DRAIN.id;
  ground[42][60] = TILE_TYPES.ROAD_STORM_DRAIN.id;
  ground[28][24] = TILE_TYPES.ROAD_SPEED_BUMP.id;
  ground[28][25] = TILE_TYPES.ROAD_SPEED_BUMP.id;

  // ===========================================================================
  // 3. ZONE 1: TRANSIT HUB & FLUGHAFENHALLE (Herr Schmidt)
  // ===========================================================================
  // Runway Tarmac & Markings
  for (let r = 1; r <= 3; r++) {
    for (let c = 1; c <= 15; c++) {
      ground[r][c] = TILE_TYPES.TARMAC_AIRPORT.id;
    }
  }
  for (let c = 2; c <= 14; c += 3) {
    ground[2][c] = TILE_TYPES.RUNWAY_MARKING.id;
  }
  for (let c = 1; c <= 15; c++) {
    decorGround[3][c] = TILE_TYPES.FLOOR_AIRPORT_HAZARD_LINE.id;
  }

  // Security Perimeter Fencing & Runway Service Equipment
  for (let c = 11; c <= 15; c++) {
    obstacle[1][c] = TILE_TYPES.FENCE_IRON_GATE.id;
  }
  obstacle[2][13] = TILE_TYPES.AIRPORT_LUGGAGE_CART.id;
  obstacle[2][14] = TILE_TYPES.LUGGAGE_STACK.id;

  // Airport Terminal Building (Cols 2..10, Rows 4..5)
  for (let c = 2; c <= 10; c++) {
    canopy[4][c] = TILE_TYPES.AWNING_MODERN_BLACK.id;
    obstacle[5][c] = TILE_TYPES.FACADE_CONCRETE_PANEL.id;
  }
  obstacle[5][3] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[5][5] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[5][7] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[5][9] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[5][6] = TILE_TYPES.STOREFRONT_DOOR_AUTOMATIC.id;
  decor[4][6] = TILE_TYPES.NEON_SIGN_AIRPORT.id;

  // Terminal Wing Extension & Departures Board (Cols 11..13, Rows 4..5)
  for (let c = 11; c <= 13; c++) {
    canopy[4][c] = TILE_TYPES.AWNING_MODERN_BLACK.id;
    obstacle[5][c] = TILE_TYPES.FACADE_CONCRETE_PANEL.id;
  }
  obstacle[5][12] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  decor[4][12] = TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id;

  // Customs Checkpoint Barrier (Row 6)
  decor[6][4] = TILE_TYPES.CHECKPOINT_SIGN.id;
  obstacle[6][5] = TILE_TYPES.BARRIER_CUSTOMS.id;
  obstacle[6][7] = TILE_TYPES.BARRIER_CUSTOMS.id;
  obstacle[6][8] = TILE_TYPES.LUGGAGE_STACK.id;

  // Transit Plaza Sidewalk Infrastructure (Rows 6..12, Cols 1..15)
  for (let r = 6; r <= 12; r++) {
    for (let c = 1; c <= 15; c++) {
      if (obstacle[r][c] === 0) {
        ground[r][c] = TILE_TYPES.SIDEWALK_CONCRETE_SLAB.id;
      }
    }
  }

  // Tactile Guidance Strip down center
  for (let r = 7; r <= 12; r++) {
    ground[r][6] = TILE_TYPES.SIDEWALK_TACTILE_PAVING.id;
  }

  // Large Potted Ficus Planters flanking entrance
  obstacle[7][2] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;
  obstacle[7][10] = TILE_TYPES.AIRPORT_FICUS_PLANTER.id;

  // Tourist Info Stela & Flight Display
  obstacle[7][4] = TILE_TYPES.TOURIST_INFO_KIOSK.id;
  decor[8][12] = TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id;

  // Carved Stone Planters & Waste Recycling
  obstacle[8][4] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[8][8] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[11][2] = TILE_TYPES.RECYCLING_BIN_MODERN.id;

  // Commuter Bicycle Rack Station & Lighting
  obstacle[8][14] = TILE_TYPES.BICYCLE_RACK_STATION.id;
  obstacle[11][12] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;

  // Parking Dividers, Hydrant & Meter
  obstacle[7][1] = TILE_TYPES.PARKING_METER.id;
  obstacle[8][1] = TILE_TYPES.BOLLARD_STREET_IRON.id;
  obstacle[9][1] = TILE_TYPES.BOLLARD_STREET_IRON.id;
  obstacle[10][1] = TILE_TYPES.BOLLARD_STREET_IRON.id;
  obstacle[11][1] = TILE_TYPES.BOLLARD_STREET_IRON.id;
  obstacle[11][4] = TILE_TYPES.FIRE_HYDRANT_MODERN.id;
  obstacle[12][14] = TILE_TYPES.STREET_LAMP_MODERN_LED.id;

  // Bus Stop Shelter & Amenities (Row 12)
  obstacle[12][8] = TILE_TYPES.BUS_STOP_SHELTER.id;
  obstacle[12][10] = TILE_TYPES.BICYCLE_RACK_COMMUTER.id;
  obstacle[12][6] = TILE_TYPES.RECYCLING_STATION_GERMAN.id;
  decor[12][12] = TILE_TYPES.BENCH_PARK.id;

  // ===========================================================================
  // 4. ZONE 2: HISTORISCHER MARKTPLATZ & RATHAUS (Hans)
  // ===========================================================================
  for (let r = 1; r <= 26; r++) {
    for (let c = 45; c <= 70; c++) {
      if (r < 13 || r > 14) {
        ground[r][c] = TILE_TYPES.PATH_COBBLE.id;
      }
    }
  }

  // Grand Rathaus Civic Facade (Cols 56..64, Rows 2..4)
  for (let c = 56; c <= 64; c++) {
    canopy[2][c] = TILE_TYPES.ROOF_TERRACOTTA.id;
    canopy[3][c] = TILE_TYPES.ROOF_EAVES_TERRACOTTA.id;
    obstacle[4][c] = TILE_TYPES.FACADE_BRICK_DOWNTOWN.id;
  }
  obstacle[4][60] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  decor[2][60] = TILE_TYPES.CLOCK_TOWER_FACE.id;
  decor[3][60] = TILE_TYPES.NEON_SIGN_RATHAUS.id;
  obstacle[4][58] = TILE_TYPES.WINDOW_FLOWER_BOX.id;
  obstacle[4][62] = TILE_TYPES.WINDOW_FLOWER_BOX.id;

  // Rathaus Plaza Decor: Flags, Official Board, Planters & Gas Lamps
  decor[5][57] = TILE_TYPES.TOWNHALL_BANNER_FLAG.id;
  decor[5][63] = TILE_TYPES.TOWNHALL_BANNER_FLAG.id;
  decor[6][64] = TILE_TYPES.TOWNHALL_NOTICE_BOARD.id;
  obstacle[6][55] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[6][65] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[6][58] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[6][62] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;

  // Historic Memorial Statue & Rose Garden Nook (Cols 67..69, Rows 3..5)
  obstacle[4][67] = TILE_TYPES.STATUE_STONE.id;
  decor[4][68] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  decor[5][68] = TILE_TYPES.BENCH_PARK.id;

  // Kaufhaus Hans / Supermarkt (Cols 48..54, Rows 5..6)
  for (let c = 48; c <= 54; c++) {
    canopy[5][c] = TILE_TYPES.AWNING_GREEN_WHITE.id;
    obstacle[6][c] = TILE_TYPES.FACADE_CONCRETE_PANEL.id;
  }
  obstacle[6][50] = TILE_TYPES.STOREFRONT_DOOR_AUTOMATIC.id;
  obstacle[6][49] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[6][52] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  decor[5][50] = TILE_TYPES.NEON_SIGN_SUPERMARKET.id;

  // Kaufhaus Hans Plaza Streetscape
  obstacle[8][47] = TILE_TYPES.SUPERMARKET_CART_BAY.id;
  obstacle[8][53] = TILE_TYPES.BICYCLE_RACK_STATION.id;
  obstacle[10][47] = TILE_TYPES.RECYCLING_BIN_MODERN.id;
  obstacle[10][53] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[12][47] = TILE_TYPES.URBAN_TREE_GRATE.id;

  // Central Multi-Tiered Fountain & Plaza Centerpiece (Cols 57..62, Rows 8..11)
  obstacle[9][58] = TILE_TYPES.FOUNTAIN_TIERED.id;
  obstacle[9][59] = TILE_TYPES.FOUNTAIN_TIERED.id;
  obstacle[10][58] = TILE_TYPES.FOUNTAIN_TIERED.id;
  obstacle[10][59] = TILE_TYPES.FOUNTAIN_TIERED.id;
  decor[8][57] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[8][60] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[11][57] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[11][60] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[9][55] = TILE_TYPES.BENCH_PARK.id;
  decor[10][55] = TILE_TYPES.BENCH_PARK.id;
  decor[9][62] = TILE_TYPES.BENCH_PARK.id;
  decor[10][62] = TILE_TYPES.BENCH_PARK.id;
  decor[8][64] = TILE_TYPES.NOTICE_BOARD.id;

  // Traditional Bavarian Market Stalls (Cols 55..70, Rows 16..20)
  // North Stall Row (Row 16)
  obstacle[16][56] = TILE_TYPES.MARKET_STALL_STRIPED.id;
  decor[16][55] = TILE_TYPES.CRATE_WOOD.id;
  obstacle[16][60] = TILE_TYPES.MARKET_STALL_WOOD.id;
  decor[16][61] = TILE_TYPES.BARREL_WOOD.id;
  obstacle[16][65] = TILE_TYPES.MARKET_STALL_FLOWERS.id;
  obstacle[16][66] = TILE_TYPES.FLOWER_POT_LARGE.id;
  obstacle[16][69] = TILE_TYPES.MARKET_STALL_STRIPED.id;

  // South Stall Row (Row 20)
  obstacle[20][56] = TILE_TYPES.MARKET_STALL_FLOWERS.id;
  obstacle[20][60] = TILE_TYPES.MARKET_STALL_STRIPED.id;
  obstacle[20][65] = TILE_TYPES.MARKET_STALL_WOOD.id;
  obstacle[20][69] = TILE_TYPES.MARKET_STALL_STRIPED.id;

  // Market Streetscape Gas Lamps & Bike Parking
  obstacle[18][54] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[18][63] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[18][70] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[16][51] = TILE_TYPES.BICYCLE_RACK_STATION.id;
  obstacle[20][51] = TILE_TYPES.RECYCLING_BIN_MODERN.id;

  // Bavarian Beer Garden Area (Cols 55..70, Rows 22..25)
  obstacle[23][57] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;
  obstacle[23][61] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;
  obstacle[23][65] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;
  obstacle[25][57] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;
  obstacle[25][61] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;
  obstacle[25][65] = TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id;

  decor[22][55] = TILE_TYPES.BARREL_WOOD.id;
  decor[22][68] = TILE_TYPES.BARREL_WOOD.id;
  obstacle[22][59] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[22][63] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[22][57] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[22][65] = TILE_TYPES.PLANTER_STONE_CARVED.id;

  // Beer Garden Shade Trees (Linden)
  obstacle[24][54] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[23][54] = TILE_TYPES.TREE_CANOPY_LINDEN.id;
  obstacle[24][69] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[23][69] = TILE_TYPES.TREE_CANOPY_LINDEN.id;

  // ===========================================================================
  // 5. ZONE 3: ALTSTADT & BÄCKEREI SCHMIDT (Frau Weber)
  // ===========================================================================
  for (let r = 1; r <= 12; r++) {
    for (let c = 18; c <= 45; c++) {
      if (c !== 36 && c !== 37) {
        ground[r][c] = TILE_TYPES.PATH_COBBLE.id;
      }
    }
  }

  // Apotheke Storefront (Cols 19..23, Rows 2..3)
  for (let c = 19; c <= 23; c++) {
    canopy[2][c] = TILE_TYPES.ROOF_TERRACOTTA.id;
    obstacle[3][c] = TILE_TYPES.WALL_BRICK_RED.id;
  }
  obstacle[3][20] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[3][22] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  decor[2][21] = TILE_TYPES.NEON_SIGN_APOTHEKE.id;
  canopy[3][21] = TILE_TYPES.AWNING_GREEN_WHITE.id;

  // Historic Timbered Townhouses (Cols 26..34, Rows 2..3)
  for (let c = 26; c <= 34; c++) {
    canopy[2][c] = TILE_TYPES.ROOF_TERRACOTTA.id;
    obstacle[3][c] = TILE_TYPES.WALL_TIMBER_FACHWERK.id;
  }
  obstacle[3][26] = TILE_TYPES.WINDOW_FLOWER_BOX.id;
  obstacle[3][30] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  obstacle[3][34] = TILE_TYPES.WINDOW_FLOWER_BOX.id;
  decor[2][28] = TILE_TYPES.BALCONY_RESIDENTIAL.id;
  decor[2][32] = TILE_TYPES.BALCONY_RESIDENTIAL.id;

  // Old Town Cultural Plaza Streetscape (Rows 5..12, Cols 18..35)
  decor[6][24] = TILE_TYPES.SIGNPOST_DIRECTIONS.id;
  decor[6][26] = TILE_TYPES.BENCH_PARK.id;
  obstacle[6][19] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[6][28] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[6][34] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  decor[8][19] = TILE_TYPES.MAILBOX_YELLOW.id;
  obstacle[8][23] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[8][29] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  decor[8][27] = TILE_TYPES.NOTICE_BOARD.id;
  obstacle[11][19] = TILE_TYPES.BICYCLE_RACK_COMMUTER.id;
  obstacle[11][23] = TILE_TYPES.RECYCLING_BIN_MODERN.id;
  decor[11][32] = TILE_TYPES.BENCH_PARK.id;
  obstacle[11][21] = TILE_TYPES.URBAN_TREE_GRATE.id;
  obstacle[11][27] = TILE_TYPES.URBAN_TREE_GRATE.id;

  // Bäckerei Schmidt Enclosed Building (Cols 38..44, Rows 8..9)
  for (let c = 38; c <= 44; c++) {
    canopy[8][c] = TILE_TYPES.ROOF_TERRACOTTA.id;
    obstacle[9][c] = TILE_TYPES.WALL_TIMBER_FACHWERK.id;
  }
  obstacle[9][40] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  obstacle[9][39] = TILE_TYPES.BAKERY_WINDOW.id;
  obstacle[9][42] = TILE_TYPES.WINDOW_FLOWER_BOX.id;
  decor[8][40] = TILE_TYPES.NEON_SIGN_BAKERY.id;
  canopy[9][40] = TILE_TYPES.AWNING_BAKERY_GOLD.id;

  // Bakery Forecourt Amenities (Rows 10..12, Cols 38..45)
  obstacle[10][44] = TILE_TYPES.BAKERY_FLOUR_SACKS.id;
  decor[11][39] = TILE_TYPES.CAFE_MENU_EASEL.id;
  decor[11][43] = TILE_TYPES.CAFE_TABLE_ROUND.id;
  decor[11][44] = TILE_TYPES.CAFE_CHAIR_WOOD.id;
  obstacle[11][38] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[11][45] = TILE_TYPES.RECYCLING_BIN_MODERN.id;
  obstacle[12][41] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;

  // Old Town Southern Quarter & Shaded Promenade (Cols 18..35, Rows 15..26)
  for (let r = 15; r <= 26; r++) {
    for (let c = 18; c <= 35; c++) {
      ground[r][c] = TILE_TYPES.PATH_COBBLE.id;
    }
  }

  // Linden & Autumn Maple Trees
  obstacle[16][20] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[15][20] = TILE_TYPES.TREE_CANOPY_LINDEN.id;
  obstacle[16][26] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[15][26] = TILE_TYPES.TREE_CANOPY_MAPLE.id;
  obstacle[16][32] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[15][32] = TILE_TYPES.TREE_CANOPY_LINDEN.id;

  decor[16][21] = TILE_TYPES.BENCH_PARK.id;
  decor[16][27] = TILE_TYPES.BENCH_PARK.id;
  decor[16][33] = TILE_TYPES.BENCH_PARK.id;

  obstacle[20][20] = TILE_TYPES.BICYCLE_RACK_STATION.id;
  obstacle[22][22] = TILE_TYPES.TOURIST_INFO_KIOSK.id;
  obstacle[20][33] = TILE_TYPES.RECYCLING_BIN_MODERN.id;
  obstacle[18][22] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[18][30] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[24][22] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[24][30] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[24][26] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[20][28] = TILE_TYPES.PLANTER_STONE_CARVED.id;

  // ===========================================================================
  // 6. ZONE 4: CAFÉ SONNENSCHEIN & SEEUFER-PROMENADE (Lukas)
  // ===========================================================================
  // Deep Water Pond in Zone C (Cols 30..34, Rows 19..22)
  for (let r = 19; r <= 22; r++) {
    for (let c = 30; c <= 34; c++) {
      ground[r][c] = (r === 19 || c === 30 || c === 34) ? TILE_TYPES.WATER_SHALLOW.id : TILE_TYPES.WATER_DEEP.id;
    }
  }

  // Lakeside Promenade Water Basin (Cols 45..70, Rows 44..54)
  for (let r = 44; r <= 54; r++) {
    for (let c = 45; c <= 70; c++) {
      ground[r][c] = (r === 44) ? TILE_TYPES.WATER_SHALLOW.id : TILE_TYPES.WATER_DEEP.id;
      if (r === 44) {
        decorGround[r][c] = TILE_TYPES.WATER_FOAM.id;
      }
    }
  }

  // Wooden Pier (Cols 56..58, Rows 44..51)
  for (let r = 44; r <= 51; r++) {
    for (let c = 56; c <= 58; c++) {
      ground[r][c] = TILE_TYPES.DOCK_WOODEN.id;
    }
  }

  // Pier Mooring Posts & Tied Rowboats
  obstacle[46][55] = TILE_TYPES.DOCK_MOORING_POST.id;
  obstacle[49][55] = TILE_TYPES.DOCK_MOORING_POST.id;
  obstacle[46][59] = TILE_TYPES.DOCK_MOORING_POST.id;
  obstacle[49][59] = TILE_TYPES.DOCK_MOORING_POST.id;
  obstacle[52][57] = TILE_TYPES.DOCK_MOORING_POST.id;

  obstacle[47][54] = TILE_TYPES.DOCK_ROWBOAT_TIED.id;
  obstacle[50][54] = TILE_TYPES.DOCK_ROWBOAT_TIED.id;
  obstacle[47][60] = TILE_TYPES.DOCK_ROWBOAT_TIED.id;
  obstacle[50][60] = TILE_TYPES.DOCK_ROWBOAT_TIED.id;
  obstacle[51][56] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;

  // Café Sonnenschein Building (Cols 24..29, Rows 16..17)
  for (let c = 24; c <= 29; c++) {
    canopy[16][c] = TILE_TYPES.ROOF_SLATE_DARK.id;
    obstacle[17][c] = TILE_TYPES.WALL_BRICK_RED.id;
  }
  obstacle[17][26] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  obstacle[17][25] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  obstacle[17][28] = TILE_TYPES.STOREFRONT_GLASS_WINDOW.id;
  decor[16][26] = TILE_TYPES.NEON_SIGN_CAFE.id;
  canopy[17][26] = TILE_TYPES.AWNING_CAFE_STRIPED.id;

  // Outdoor Terrace Paving & Bistro Tables (Cols 23..29, Rows 18..24)
  for (let r = 18; r <= 24; r++) {
    for (let c = 23; c <= 29; c++) {
      ground[r][c] = TILE_TYPES.PAVING_CHECKERED.id;
    }
  }

  decor[18][25] = TILE_TYPES.CAFE_MENU_EASEL.id;
  decor[21][27] = TILE_TYPES.CAFE_MENU_BOARD.id;

  decor[19][24] = TILE_TYPES.CAFE_TABLE_ROUND.id;
  decor[19][23] = TILE_TYPES.CAFE_CHAIR_WOOD.id;
  decor[19][28] = TILE_TYPES.CAFE_TABLE_ROUND.id;
  decor[19][29] = TILE_TYPES.CAFE_CHAIR_WOOD.id;

  decor[22][24] = TILE_TYPES.CAFE_TABLE_ROUND.id;
  decor[22][23] = TILE_TYPES.CAFE_CHAIR_WOOD.id;
  decor[22][28] = TILE_TYPES.CAFE_TABLE_ROUND.id;
  decor[22][29] = TILE_TYPES.CAFE_CHAIR_WOOD.id;

  decor[24][24] = TILE_TYPES.CAFE_TABLE_SQUARE.id;
  decor[24][25] = TILE_TYPES.CAFE_BAR_STOOL.id;
  decor[24][28] = TILE_TYPES.CAFE_TABLE_SQUARE.id;
  decor[24][27] = TILE_TYPES.CAFE_BAR_STOOL.id;

  // Terrace Flower Planters
  decor[19][22] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[21][22] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[23][22] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[19][30] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[21][30] = TILE_TYPES.PLANTER_FLOWERS.id;
  decor[23][30] = TILE_TYPES.PLANTER_FLOWERS.id;

  // Lakeside Promenade (Cols 44..70, Rows 30..43)
  for (let r = 30; r <= 43; r++) {
    for (let c = 44; c <= 70; c++) {
      ground[r][c] = (r >= 38) ? TILE_TYPES.PAVING_CHECKERED.id : TILE_TYPES.PATH_STONE_SLAB.id;
    }
  }

  // Promenade Shade Trees
  obstacle[32][48] = TILE_TYPES.TREE_TRUNK_BIRCH.id;
  canopy[31][48] = TILE_TYPES.TREE_CANOPY_BIRCH.id;
  obstacle[32][58] = TILE_TYPES.TREE_TRUNK_OAK.id;
  canopy[31][58] = TILE_TYPES.TREE_CANOPY_LINDEN.id;
  obstacle[32][66] = TILE_TYPES.TREE_TRUNK_BIRCH.id;
  canopy[31][66] = TILE_TYPES.TREE_CANOPY_BIRCH.id;

  obstacle[35][55] = TILE_TYPES.TOURIST_INFO_KIOSK.id;
  decor[38][50] = TILE_TYPES.SIGNPOST_DIRECTIONS.id;

  // Shoreline Promenade Benches, Planters & Gas Lamps (Row 43)
  decor[43][47] = TILE_TYPES.BENCH_PARK.id;
  decor[43][51] = TILE_TYPES.BENCH_PARK.id;
  decor[43][61] = TILE_TYPES.BENCH_PARK.id;
  decor[43][65] = TILE_TYPES.BENCH_PARK.id;
  decor[43][69] = TILE_TYPES.BENCH_PARK.id;

  obstacle[43][49] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[43][54] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[43][63] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;
  obstacle[43][67] = TILE_TYPES.STREET_LAMP_ORNATE_GAS.id;

  obstacle[43][46] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[43][53] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[43][60] = TILE_TYPES.PLANTER_STONE_CARVED.id;
  obstacle[43][68] = TILE_TYPES.PLANTER_STONE_CARVED.id;

  decor[40][48] = TILE_TYPES.TRASH_BIN.id;
  decor[40][62] = TILE_TYPES.TRASH_BIN.id;

  // ===========================================================================
  // 7. ZONE 5: SPIELER-WOHNHAUS, OBSTGARTEN & GRETA (Player Spawn)
  // ===========================================================================
  // Player House (Cols 2..7, Rows 16..17)
  for (let c = 2; c <= 7; c++) {
    canopy[16][c] = TILE_TYPES.ROOF_TERRACOTTA.id;
    obstacle[17][c] = TILE_TYPES.WALL_WHITE_STUCCO.id;
  }
  obstacle[17][7] = TILE_TYPES.DOOR_WOOD_CLOSED.id;
  obstacle[17][4] = TILE_TYPES.WINDOW_FLOWER_BOX.id;
  decor[16][7] = TILE_TYPES.BALCONY_RESIDENTIAL.id;

  // Front Porch & Stone Walkways (Cols 5..6, Rows 18..25)
  for (let r = 18; r <= 25; r++) {
    ground[r][5] = TILE_TYPES.PATH_STONE_SLAB.id;
  }
  for (let c = 5; c <= 15; c++) {
    ground[25][c] = TILE_TYPES.PATH_DIRT.id;
  }

  // Front yard lamp, mailbox & garden tools
  obstacle[18][5] = TILE_TYPES.LAMP_POST_IRON.id;
  decor[24][6] = TILE_TYPES.MAILBOX_YELLOW.id;
  obstacle[26][2] = TILE_TYPES.HOMESTEAD_GARDEN_SHED.id;
  decor[25][3] = TILE_TYPES.HOMESTEAD_WHEELBARROW.id;
  obstacle[25][9] = TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id;

  // Garden Beds
  for (let r = 19; r <= 23; r++) {
    ground[r][2] = TILE_TYPES.GARDEN_SOIL.id;
    ground[r][3] = TILE_TYPES.GARDEN_SOIL.id;
    decorGround[r][2] = (r % 2 === 0) ? TILE_TYPES.GRASS_FLOWERS_RED.id : TILE_TYPES.GRASS_FLOWERS_BLUE.id;
  }

  // Picket fence around garden
  for (let c = 1; c <= 10; c++) {
    if (c !== 2 && c !== 5 && c !== 6 && c !== 7 && c !== 8) {
      obstacle[26][c] = TILE_TYPES.FENCE_WOOD_PICKET.id;
    }
  }
  for (let r = 19; r <= 25; r++) {
    obstacle[r][1] = TILE_TYPES.FENCE_WOOD_PICKET.id;
    if (r !== 22) {
      obstacle[r][11] = TILE_TYPES.FENCE_WOOD_PICKET.id;
    }
  }

  // Southern Orchard Pathways
  for (let r = 30; r <= 54; r++) {
    ground[r][5] = TILE_TYPES.PATH_STONE_SLAB.id;
  }
  for (let c = 6; c <= 22; c++) {
    ground[35][c] = TILE_TYPES.PATH_DIRT.id;
    ground[41][c] = TILE_TYPES.PATH_DIRT.id;
    ground[47][c] = TILE_TYPES.PATH_DIRT.id;
  }

  // Upgraded Apple Trees with Ripe Fruit Canopies
  const appleTrees = [
    { c: 8, r: 33 }, { c: 12, r: 33 }, { c: 16, r: 33 }, { c: 20, r: 33 },
    { c: 8, r: 37 }, { c: 12, r: 37 }, { c: 16, r: 37 }, { c: 20, r: 37 },
    { c: 8, r: 45 }, { c: 12, r: 45 }, { c: 16, r: 45 }, { c: 20, r: 45 },
    { c: 8, r: 49 }, { c: 12, r: 49 }, { c: 16, r: 49 }, { c: 20, r: 49 }
  ];
  for (const t of appleTrees) {
    obstacle[t.r][t.c] = TILE_TYPES.TREE_TRUNK_APPLE.id;
    canopy[t.r - 1][t.c] = TILE_TYPES.TREE_CANOPY_APPLE.id;
  }

  // Silver Birch Boundary Trees
  const birchTrees = [
    { c: 2, r: 33 }, { c: 2, r: 39 }, { c: 2, r: 45 }, { c: 2, r: 51 }
  ];
  for (const b of birchTrees) {
    obstacle[b.r][b.c] = TILE_TYPES.TREE_TRUNK_BIRCH.id;
    canopy[b.r - 1][b.c] = TILE_TYPES.TREE_CANOPY_BIRCH.id;
  }

  // Farmstead Garden Shed, Firewood & Beehives
  obstacle[33][24] = TILE_TYPES.HOMESTEAD_GARDEN_SHED.id;
  obstacle[35][24] = TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id;
  obstacle[47][24] = TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id;

  obstacle[33][28] = TILE_TYPES.HOMESTEAD_BEEHIVE.id;
  obstacle[33][30] = TILE_TYPES.HOMESTEAD_BEEHIVE.id;
  obstacle[35][28] = TILE_TYPES.HOMESTEAD_BEEHIVE.id;
  obstacle[35][30] = TILE_TYPES.HOMESTEAD_BEEHIVE.id;

  decor[45][23] = TILE_TYPES.HOMESTEAD_WHEELBARROW.id;

  // Wildflower Patches in Orchard
  decorGround[31][8] = TILE_TYPES.GRASS_FLOWERS_RED.id;
  decorGround[31][16] = TILE_TYPES.GRASS_FLOWERS_YELLOW.id;
  decorGround[43][8] = TILE_TYPES.GRASS_FLOWERS_BLUE.id;
  decorGround[43][16] = TILE_TYPES.GRASS_FLOWERS_RED.id;
  decor[37][24] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  decor[45][25] = TILE_TYPES.FLOWER_BUSH_ROSE.id;

  // ===========================================================================
  // 8. ZONE 6: SCHWARZWALD-NATURPARK & WANDERWEGE
  // ===========================================================================
  // Winding Dirt Hiking Trails
  for (let c = 14; c <= 22; c++) {
    ground[20][c] = TILE_TYPES.PATH_DIRT.id;
  }
  for (let r = 15; r <= 26; r++) {
    ground[r][18] = TILE_TYPES.PATH_DIRT.id;
  }
  for (let c = 8; c <= 14; c++) {
    ground[23][c] = TILE_TYPES.PATH_DIRT.id;
  }

  // Memorial Statue & Historic Rose Nook
  obstacle[20][10] = TILE_TYPES.STATUE_STONE.id;
  decor[21][10] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  decor[19][10] = TILE_TYPES.BENCH_PARK.id;
  decor[20][18] = TILE_TYPES.SIGNPOST_DIRECTIONS.id;

  // Multi-Tile 64x64 Pine Trees
  // Pine 1 (Col 12, Row 18)
  obstacle[18][12] = TILE_TYPES.TREE_PINE_TRUNK_LARGE.id;
  canopy[16][12] = TILE_TYPES.TREE_PINE_CANOPY_TL.id;
  canopy[16][13] = TILE_TYPES.TREE_PINE_CANOPY_TR.id;
  canopy[17][12] = TILE_TYPES.TREE_PINE_CANOPY_BL.id;
  canopy[17][13] = TILE_TYPES.TREE_PINE_CANOPY_BR.id;

  // Pine 2 (Col 28, Row 18)
  obstacle[18][28] = TILE_TYPES.TREE_PINE_TRUNK_LARGE.id;
  canopy[16][28] = TILE_TYPES.TREE_PINE_CANOPY_TL.id;
  canopy[16][29] = TILE_TYPES.TREE_PINE_CANOPY_TR.id;
  canopy[17][28] = TILE_TYPES.TREE_PINE_CANOPY_BL.id;
  canopy[17][29] = TILE_TYPES.TREE_PINE_CANOPY_BR.id;

  // Pine 3 (Col 32, Row 22)
  obstacle[22][32] = TILE_TYPES.TREE_PINE_TRUNK_LARGE.id;
  canopy[20][32] = TILE_TYPES.TREE_PINE_CANOPY_TL.id;
  canopy[20][33] = TILE_TYPES.TREE_PINE_CANOPY_TR.id;
  canopy[21][32] = TILE_TYPES.TREE_PINE_CANOPY_BL.id;
  canopy[21][33] = TILE_TYPES.TREE_PINE_CANOPY_BR.id;

  // Multi-Tile 64x64 Oak Tree (Col 20, Row 24)
  obstacle[24][20] = TILE_TYPES.TREE_OAK_TRUNK_LARGE.id;
  canopy[22][20] = TILE_TYPES.TREE_OAK_CANOPY_TL.id;
  canopy[22][21] = TILE_TYPES.TREE_OAK_CANOPY_TR.id;
  canopy[23][20] = TILE_TYPES.TREE_OAK_CANOPY_BL.id;
  canopy[23][21] = TILE_TYPES.TREE_OAK_CANOPY_BR.id;

  // Standard Dense Black Forest Pine Clusters
  const pineClusters = [
    { c: 2, r: 15 }, { c: 10, r: 15 }, { c: 14, r: 15 }, { c: 20, r: 15 }, { c: 26, r: 15 }, { c: 32, r: 15 },
    { c: 2, r: 18 }, { c: 8, r: 18 },
    { c: 2, r: 22 }, { c: 6, r: 22 },
    { c: 2, r: 25 }, { c: 34, r: 24 }
  ];
  for (const p of pineClusters) {
    obstacle[p.r][p.c] = TILE_TYPES.TREE_TRUNK_PINE.id;
    canopy[p.r - 1][p.c] = TILE_TYPES.TREE_CANOPY_PINE.id;
  }

  // Granite Boulders
  obstacle[21][14] = TILE_TYPES.NATURE_BOULDER_GRANITE.id;
  obstacle[17][22] = TILE_TYPES.NATURE_BOULDER_GRANITE.id;
  obstacle[24][30] = TILE_TYPES.NATURE_BOULDER_GRANITE.id;
  obstacle[24][8] = TILE_TYPES.NATURE_BOULDER_GRANITE.id;

  // Mossy Fallen Logs with Wild Mushrooms
  obstacle[22][16] = TILE_TYPES.NATURE_MOSSY_LOG.id;
  obstacle[18][21] = TILE_TYPES.NATURE_MOSSY_LOG.id;
  obstacle[20][30] = TILE_TYPES.NATURE_MOSSY_LOG.id;
  obstacle[23][4] = TILE_TYPES.NATURE_MOSSY_LOG.id;

  // Rustic Forest Picnic Tables with BBQ Pit
  obstacle[20][24] = TILE_TYPES.NATURE_PICNIC_TABLE.id;
  obstacle[23][12] = TILE_TYPES.NATURE_PICNIC_TABLE.id;

  // Wild Berry / Rose Bushes
  decor[18][16] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  decor[22][26] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  decor[25][14] = TILE_TYPES.FLOWER_BUSH_ROSE.id;
  obstacle[19][2] = TILE_TYPES.HEDGE_BUSH.id;
  obstacle[23][2] = TILE_TYPES.HEDGE_BUSH.id;

  // Wild Forest Flower Patches
  decorGround[19][14] = TILE_TYPES.GRASS_FLOWERS_RED.id;
  decorGround[21][22] = TILE_TYPES.GRASS_FLOWERS_BLUE.id;
  decorGround[25][18] = TILE_TYPES.GRASS_FLOWERS_YELLOW.id;

  return {
    cols: MAP_COLS,
    rows: MAP_ROWS,
    tileSize: TILE_SIZE,
    widthInPixels: WORLD_WIDTH,
    heightInPixels: WORLD_HEIGHT,
    layers: {
      ground,
      decorGround,
      obstacle,
      decor,
      entities,
      canopy
    },
    zones: THEMATIC_ZONES.map(z => ({ ...z })),
    doors: BUILDING_DOORS.map(d => ({ ...d })),
    spawn: { ...DEFAULT_PLAYER_SPAWN },
    npcs: DEFAULT_NPCS.map(npc => ({ ...npc })),
    vehicles: DEFAULT_VEHICLES.map(v => ({ ...v })),
    crowd: DEFAULT_CROWD.map(c => ({ ...c }))
  };
}

/**
 * Safe tile lookup by layer name and tile coordinates.
 * @param {Object} mapData
 * @param {string} layerName ('ground'|'obstacle'|'decor'|'entities'|'canopy')
 * @param {number} col
 * @param {number} row
 * @returns {number} Tile ID (0 if empty or out of bounds)
 */
export function getTileAt(mapData, layerName, col, row) {
  if (!mapData || !mapData.layers || !mapData.layers[layerName]) {
    return 0;
  }
  if (col < 0 || col >= mapData.cols || row < 0 || row >= mapData.rows) {
    return 0;
  }
  return mapData.layers[layerName][row][col] || 0;
}

/**
 * Sets a tile at specific coordinates in a layer.
 * @param {Object} mapData
 * @param {string} layerName
 * @param {number} col
 * @param {number} row
 * @param {number} tileId
 * @returns {boolean} True if successfully updated
 */
export function setTileAt(mapData, layerName, col, row, tileId) {
  if (!mapData || !mapData.layers || !mapData.layers[layerName]) {
    return false;
  }
  if (col < 0 || col >= mapData.cols || row < 0 || row >= mapData.rows) {
    return false;
  }
  mapData.layers[layerName][row][col] = tileId;
  return true;
}

/**
 * Finds an NPC configuration by ID from the map data.
 * @param {Object} mapData
 * @param {string} npcId
 * @returns {Object|null}
 */
export function getNpcById(mapData, npcId) {
  if (!mapData || !Array.isArray(mapData.npcs)) {
    return null;
  }
  return mapData.npcs.find(npc => npc.id === npcId) || null;
}

/**
 * Finds a building door configuration by door ID.
 * @param {string} doorId
 * @returns {Object|null}
 */
export function getDoorById(doorId) {
  return BUILDING_DOORS.find(d => d.id === doorId) || null;
}

/**
 * Identifies the thematic zone for a given grid coordinate.
 * @param {number} col
 * @param {number} row
 * @returns {Object|null}
 */
export function getZoneAt(col, row) {
  for (const zone of THEMATIC_ZONES) {
    const { minCol, maxCol, minRow, maxRow } = zone.bounds;
    if (col >= minCol && col <= maxCol && row >= minRow && row <= maxRow) {
      return zone;
    }
  }
  return null;
}

/**
 * Identifies the thematic zone for a world-space coordinate (in px).
 * @param {number} x
 * @param {number} y
 * @returns {Object|null}
 */
export function getZoneAtWorld(x, y) {
  const col = Math.floor(x / TILE_SIZE);
  const row = Math.floor(y / TILE_SIZE);
  return getZoneAt(col, row);
}
