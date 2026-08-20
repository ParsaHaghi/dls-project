import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultMapData,
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  DEFAULT_PLAYER_SPAWN,
  BUILDING_DOORS,
  THEMATIC_ZONES
} from '../../src/map/map-data.js';
import { TILE_TYPES, TILE_SIZE } from '../../src/map/tile-registry.js';
import { CollisionEngine, validateReachability } from '../../src/map/collision.js';

describe('Milestone 3: Exterior Districts Dense Population & Map Data Suite', () => {
  const mapData = createDefaultMapData();
  const collision = new CollisionEngine(mapData);

  // ===========================================================================
  // 1. GRID DIMENSIONS, LAYERS & SCHEMA CONTRACTS
  // ===========================================================================
  test('TC-EXT-01: Map grid dimensions and 6-layer architecture schema', () => {
    assert.equal(mapData.cols, 72, 'Map columns must be 72');
    assert.equal(mapData.rows, 56, 'Map rows must be 56');
    assert.equal(mapData.tileSize, 32, 'Tile size must be 32px');
    assert.equal(mapData.widthInPixels, 2304, 'World pixel width must be 2304px');
    assert.equal(mapData.heightInPixels, 1792, 'World pixel height must be 1792px');

    const requiredLayers = ['ground', 'decorGround', 'obstacle', 'decor', 'entities', 'canopy'];
    for (const layerName of requiredLayers) {
      assert.ok(mapData.layers[layerName], `Layer ${layerName} must exist`);
      assert.equal(mapData.layers[layerName].length, 56, `Layer ${layerName} row count must be 56`);
      for (let r = 0; r < 56; r++) {
        assert.equal(
          mapData.layers[layerName][r].length,
          72,
          `Layer ${layerName} row ${r} column count must be 72`
        );
      }
    }
  });

  test('TC-EXT-02: All placed tile IDs exist and are registered in TILE_TYPES', () => {
    const validIds = new Set(Object.values(TILE_TYPES).map(t => t.id));
    validIds.add(0); // 0 is empty

    for (const [layerName, grid] of Object.entries(mapData.layers)) {
      for (let r = 0; r < 56; r++) {
        for (let c = 0; c < 72; c++) {
          const tileId = grid[r][c];
          assert.ok(
            validIds.has(tileId),
            `Invalid tile ID ${tileId} found at layer ${layerName}, row ${r}, col ${c}`
          );
        }
      }
    }
  });

  // ===========================================================================
  // 2. ZONE 1: AIRPORT EXTERIOR & TRANSIT PLAZA
  // ===========================================================================
  test('TC-EXT-03: Zone 1 (Airport/Transit) is densely populated with transit and terminal props', () => {
    const { ground, decorGround, obstacle, decor, canopy } = mapData.layers;

    // Runway tarmac & hazard lines
    assert.equal(ground[2][1], TILE_TYPES.TARMAC_AIRPORT.id);
    assert.equal(ground[2][2], TILE_TYPES.RUNWAY_MARKING.id);
    assert.equal(decorGround[3][5], TILE_TYPES.FLOOR_AIRPORT_HAZARD_LINE.id);

    // Airport building facade, automatic door and flight monitors
    assert.equal(obstacle[5][6], TILE_TYPES.STOREFRONT_DOOR_AUTOMATIC.id);
    assert.equal(decor[4][6], TILE_TYPES.NEON_SIGN_AIRPORT.id);
    assert.equal(decor[4][12], TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id);
    assert.equal(decor[8][12], TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id);

    // Customs barriers & luggage stack
    assert.equal(obstacle[6][5], TILE_TYPES.BARRIER_CUSTOMS.id);
    assert.equal(obstacle[6][7], TILE_TYPES.BARRIER_CUSTOMS.id);
    assert.equal(obstacle[6][8], TILE_TYPES.LUGGAGE_STACK.id);
    assert.equal(decor[6][4], TILE_TYPES.CHECKPOINT_SIGN.id);

    // Streetscape: Ficus planters, tourist kiosk, bike racks, recycling bin, bollards
    assert.equal(obstacle[7][2], TILE_TYPES.AIRPORT_FICUS_PLANTER.id);
    assert.equal(obstacle[7][10], TILE_TYPES.AIRPORT_FICUS_PLANTER.id);
    assert.equal(obstacle[7][4], TILE_TYPES.TOURIST_INFO_KIOSK.id);
    assert.equal(obstacle[8][4], TILE_TYPES.PLANTER_STONE_CARVED.id);
    assert.equal(obstacle[8][8], TILE_TYPES.PLANTER_STONE_CARVED.id);
    assert.equal(obstacle[8][14], TILE_TYPES.BICYCLE_RACK_STATION.id);
    assert.equal(obstacle[11][2], TILE_TYPES.RECYCLING_BIN_MODERN.id);
    assert.equal(obstacle[8][1], TILE_TYPES.BOLLARD_STREET_IRON.id);
    assert.equal(obstacle[7][1], TILE_TYPES.PARKING_METER.id);
    assert.equal(obstacle[11][4], TILE_TYPES.FIRE_HYDRANT_MODERN.id);

    // Bus shelter & commuter amenities
    assert.equal(obstacle[12][8], TILE_TYPES.BUS_STOP_SHELTER.id);
    assert.equal(obstacle[12][10], TILE_TYPES.BICYCLE_RACK_COMMUTER.id);
    assert.equal(obstacle[12][6], TILE_TYPES.RECYCLING_STATION_GERMAN.id);
    assert.equal(decor[12][12], TILE_TYPES.BENCH_PARK.id);
  });

  // ===========================================================================
  // 3. ZONE 2: HISTORISCHER MARKTPLATZ & RATHAUS
  // ===========================================================================
  test('TC-EXT-04: Zone 2 (Market Square & Rathaus) contains tiered fountain, market stalls, beer garden and civic decor', () => {
    const { ground, obstacle, decor, canopy } = mapData.layers;

    // Rathaus civic building & clock tower
    assert.equal(obstacle[4][60], TILE_TYPES.DOOR_WOOD_CLOSED.id);
    assert.equal(decor[2][60], TILE_TYPES.CLOCK_TOWER_FACE.id);
    assert.equal(decor[3][60], TILE_TYPES.NEON_SIGN_RATHAUS.id);
    assert.equal(decor[5][57], TILE_TYPES.TOWNHALL_BANNER_FLAG.id);
    assert.equal(decor[5][63], TILE_TYPES.TOWNHALL_BANNER_FLAG.id);
    assert.equal(decor[6][64], TILE_TYPES.TOWNHALL_NOTICE_BOARD.id);

    // Multi-tiered central fountain
    assert.equal(obstacle[9][58], TILE_TYPES.FOUNTAIN_TIERED.id);
    assert.equal(obstacle[9][59], TILE_TYPES.FOUNTAIN_TIERED.id);
    assert.equal(obstacle[10][58], TILE_TYPES.FOUNTAIN_TIERED.id);
    assert.equal(obstacle[10][59], TILE_TYPES.FOUNTAIN_TIERED.id);

    // Memorial statue and rose garden
    assert.equal(obstacle[4][67], TILE_TYPES.STATUE_STONE.id);
    assert.equal(decor[4][68], TILE_TYPES.FLOWER_BUSH_ROSE.id);

    // Traditional Bavarian striped & flower market stalls
    assert.equal(obstacle[16][56], TILE_TYPES.MARKET_STALL_STRIPED.id);
    assert.equal(obstacle[16][60], TILE_TYPES.MARKET_STALL_WOOD.id);
    assert.equal(obstacle[16][65], TILE_TYPES.MARKET_STALL_FLOWERS.id);
    assert.equal(obstacle[20][56], TILE_TYPES.MARKET_STALL_FLOWERS.id);
    assert.equal(obstacle[20][60], TILE_TYPES.MARKET_STALL_STRIPED.id);
    assert.equal(obstacle[20][65], TILE_TYPES.MARKET_STALL_WOOD.id);

    // Bavarian beer garden long tables & benches
    assert.equal(obstacle[23][57], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
    assert.equal(obstacle[23][61], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
    assert.equal(obstacle[23][65], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
    assert.equal(obstacle[25][57], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
    assert.equal(obstacle[25][61], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);
    assert.equal(obstacle[25][65], TILE_TYPES.BEER_GARDEN_TABLE_BENCH.id);

    // Beer garden shade Linden trees
    assert.equal(obstacle[24][54], TILE_TYPES.TREE_TRUNK_OAK.id);
    assert.equal(canopy[23][54], TILE_TYPES.TREE_CANOPY_LINDEN.id);
    assert.equal(obstacle[24][69], TILE_TYPES.TREE_TRUNK_OAK.id);
    assert.equal(canopy[23][69], TILE_TYPES.TREE_CANOPY_LINDEN.id);
  });

  // ===========================================================================
  // 4. ZONE 3: ALTSTADT & BÄCKEREI SCHMIDT
  // ===========================================================================
  test('TC-EXT-05: Zone 3 (Old Town Cultural Quarter) contains timbered buildings, bakery forecourt, gas lamps and maple trees', () => {
    const { obstacle, decor, canopy } = mapData.layers;

    // Apotheke storefront
    assert.equal(obstacle[3][20], TILE_TYPES.STOREFRONT_GLASS_WINDOW.id);
    assert.equal(decor[2][21], TILE_TYPES.NEON_SIGN_APOTHEKE.id);
    assert.equal(canopy[3][21], TILE_TYPES.AWNING_GREEN_WHITE.id);

    // Bakery building & forecourt
    assert.equal(obstacle[9][40], TILE_TYPES.DOOR_WOOD_CLOSED.id);
    assert.equal(obstacle[9][39], TILE_TYPES.BAKERY_WINDOW.id);
    assert.equal(decor[8][40], TILE_TYPES.NEON_SIGN_BAKERY.id);
    assert.equal(canopy[9][40], TILE_TYPES.AWNING_BAKERY_GOLD.id);
    assert.equal(obstacle[10][44], TILE_TYPES.BAKERY_FLOUR_SACKS.id);
    assert.equal(decor[11][39], TILE_TYPES.CAFE_MENU_EASEL.id);
    assert.equal(decor[11][43], TILE_TYPES.CAFE_TABLE_ROUND.id);
    assert.equal(decor[11][44], TILE_TYPES.CAFE_CHAIR_WOOD.id);

    // Historic streetscape & Deutsche Post mailbox
    assert.equal(decor[8][19], TILE_TYPES.MAILBOX_YELLOW.id);
    assert.equal(obstacle[8][23], TILE_TYPES.PLANTER_STONE_CARVED.id);
    assert.equal(obstacle[8][29], TILE_TYPES.PLANTER_STONE_CARVED.id);
    assert.equal(obstacle[11][19], TILE_TYPES.BICYCLE_RACK_COMMUTER.id);
    assert.equal(obstacle[11][23], TILE_TYPES.RECYCLING_BIN_MODERN.id);
    assert.equal(obstacle[6][19], TILE_TYPES.STREET_LAMP_ORNATE_GAS.id);
    assert.equal(obstacle[6][28], TILE_TYPES.STREET_LAMP_ORNATE_GAS.id);

    // Autumn maple and linden trees along promenade
    assert.equal(canopy[15][20], TILE_TYPES.TREE_CANOPY_LINDEN.id);
    assert.equal(canopy[15][26], TILE_TYPES.TREE_CANOPY_MAPLE.id);
    assert.equal(canopy[15][32], TILE_TYPES.TREE_CANOPY_LINDEN.id);
  });

  // ===========================================================================
  // 5. ZONE 4: CAFÉ SONNENSCHEIN & SEEUFER-PROMENADE
  // ===========================================================================
  test('TC-EXT-06: Zone 4 (Cafe Promenade & Pier) contains outdoor patio, wooden pier, mooring posts, tied rowboats and birch trees', () => {
    const { ground, decorGround, obstacle, decor, canopy } = mapData.layers;

    // Deep water and shore foam
    assert.equal(ground[44][50], TILE_TYPES.WATER_SHALLOW.id);
    assert.equal(ground[48][50], TILE_TYPES.WATER_DEEP.id);
    assert.equal(decorGround[44][50], TILE_TYPES.WATER_FOAM.id);

    // Wooden pier
    assert.equal(ground[46][57], TILE_TYPES.DOCK_WOODEN.id);

    // Mooring posts and tied rowboats
    assert.equal(obstacle[46][55], TILE_TYPES.DOCK_MOORING_POST.id);
    assert.equal(obstacle[49][55], TILE_TYPES.DOCK_MOORING_POST.id);
    assert.equal(obstacle[47][54], TILE_TYPES.DOCK_ROWBOAT_TIED.id);
    assert.equal(obstacle[50][54], TILE_TYPES.DOCK_ROWBOAT_TIED.id);

    // Cafe Sonnenschein building & patio
    assert.equal(obstacle[17][26], TILE_TYPES.DOOR_WOOD_CLOSED.id);
    assert.equal(decor[16][26], TILE_TYPES.NEON_SIGN_CAFE.id);
    assert.equal(canopy[17][26], TILE_TYPES.AWNING_CAFE_STRIPED.id);
    assert.equal(ground[20][25], TILE_TYPES.PAVING_CHECKERED.id);

    // Bistro round & square tables, chairs and stools
    assert.equal(decor[18][25], TILE_TYPES.CAFE_MENU_EASEL.id);
    assert.equal(decor[21][27], TILE_TYPES.CAFE_MENU_BOARD.id);
    assert.equal(decor[19][24], TILE_TYPES.CAFE_TABLE_ROUND.id);
    assert.equal(decor[19][23], TILE_TYPES.CAFE_CHAIR_WOOD.id);
    assert.equal(decor[24][24], TILE_TYPES.CAFE_TABLE_SQUARE.id);
    assert.equal(decor[24][25], TILE_TYPES.CAFE_BAR_STOOL.id);

    // Silver birch trees along lakeside
    assert.equal(obstacle[32][48], TILE_TYPES.TREE_TRUNK_BIRCH.id);
    assert.equal(canopy[31][48], TILE_TYPES.TREE_CANOPY_BIRCH.id);
    assert.equal(obstacle[32][66], TILE_TYPES.TREE_TRUNK_BIRCH.id);
    assert.equal(canopy[31][66], TILE_TYPES.TREE_CANOPY_BIRCH.id);

    // Promenade gas lamps, benches and carved planters
    assert.equal(obstacle[43][49], TILE_TYPES.STREET_LAMP_ORNATE_GAS.id);
    assert.equal(decor[43][47], TILE_TYPES.BENCH_PARK.id);
    assert.equal(obstacle[43][46], TILE_TYPES.PLANTER_STONE_CARVED.id);
  });

  // ===========================================================================
  // 6. ZONE 5: WOHNHAUS & OBSTGARTEN (HOMESTEAD & ORCHARD)
  // ===========================================================================
  test('TC-EXT-07: Zone 5 (Homestead & Orchard) contains apple trees, garden shed, firewood, beehives, wheelbarrow and fence', () => {
    const { ground, obstacle, decor, canopy } = mapData.layers;

    // Player house
    assert.equal(obstacle[17][7], TILE_TYPES.DOOR_WOOD_CLOSED.id);
    assert.equal(obstacle[17][4], TILE_TYPES.WINDOW_FLOWER_BOX.id);
    assert.equal(decor[16][7], TILE_TYPES.BALCONY_RESIDENTIAL.id);
    assert.equal(obstacle[18][5], TILE_TYPES.LAMP_POST_IRON.id);
    assert.equal(decor[24][6], TILE_TYPES.MAILBOX_YELLOW.id);

    // Garden shed, firewood stacks & wheelbarrows
    assert.equal(obstacle[26][2], TILE_TYPES.HOMESTEAD_GARDEN_SHED.id);
    assert.equal(obstacle[33][24], TILE_TYPES.HOMESTEAD_GARDEN_SHED.id);
    assert.equal(decor[25][3], TILE_TYPES.HOMESTEAD_WHEELBARROW.id);
    assert.equal(decor[45][23], TILE_TYPES.HOMESTEAD_WHEELBARROW.id);
    assert.equal(obstacle[25][9], TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id);
    assert.equal(obstacle[35][24], TILE_TYPES.HOMESTEAD_FIREWOOD_STACK.id);

    // Beehives
    assert.equal(obstacle[33][28], TILE_TYPES.HOMESTEAD_BEEHIVE.id);
    assert.equal(obstacle[33][30], TILE_TYPES.HOMESTEAD_BEEHIVE.id);
    assert.equal(obstacle[35][28], TILE_TYPES.HOMESTEAD_BEEHIVE.id);
    assert.equal(obstacle[35][30], TILE_TYPES.HOMESTEAD_BEEHIVE.id);

    // Upgraded Apple trees with fruit canopy
    assert.equal(obstacle[33][8], TILE_TYPES.TREE_TRUNK_APPLE.id);
    assert.equal(canopy[32][8], TILE_TYPES.TREE_CANOPY_APPLE.id);
    assert.equal(obstacle[37][12], TILE_TYPES.TREE_TRUNK_APPLE.id);
    assert.equal(canopy[36][12], TILE_TYPES.TREE_CANOPY_APPLE.id);
    assert.equal(obstacle[49][16], TILE_TYPES.TREE_TRUNK_APPLE.id);
    assert.equal(canopy[48][16], TILE_TYPES.TREE_CANOPY_APPLE.id);

    // Birch trees
    assert.equal(obstacle[33][2], TILE_TYPES.TREE_TRUNK_BIRCH.id);
    assert.equal(canopy[32][2], TILE_TYPES.TREE_CANOPY_BIRCH.id);

    // Wooden picket fence
    assert.equal(obstacle[26][1], TILE_TYPES.FENCE_WOOD_PICKET.id);
    assert.equal(obstacle[20][1], TILE_TYPES.FENCE_WOOD_PICKET.id);
  });

  // ===========================================================================
  // 7. ZONE 6: SCHWARZWALD-NATURPARK & WANDERWEGE
  // ===========================================================================
  test('TC-EXT-08: Zone 6 (Black Forest Nature Reserve) contains multi-tile 64x64 pines and oaks, boulders, mossy logs and picnic tables', () => {
    const { obstacle, decor, canopy } = mapData.layers;

    // Multi-tile Pine 1 (64x64)
    assert.equal(obstacle[18][12], TILE_TYPES.TREE_PINE_TRUNK_LARGE.id);
    assert.equal(canopy[16][12], TILE_TYPES.TREE_PINE_CANOPY_TL.id);
    assert.equal(canopy[16][13], TILE_TYPES.TREE_PINE_CANOPY_TR.id);
    assert.equal(canopy[17][12], TILE_TYPES.TREE_PINE_CANOPY_BL.id);
    assert.equal(canopy[17][13], TILE_TYPES.TREE_PINE_CANOPY_BR.id);

    // Multi-tile Pine 2 (64x64)
    assert.equal(obstacle[18][28], TILE_TYPES.TREE_PINE_TRUNK_LARGE.id);
    assert.equal(canopy[16][28], TILE_TYPES.TREE_PINE_CANOPY_TL.id);
    assert.equal(canopy[16][29], TILE_TYPES.TREE_PINE_CANOPY_TR.id);
    assert.equal(canopy[17][28], TILE_TYPES.TREE_PINE_CANOPY_BL.id);
    assert.equal(canopy[17][29], TILE_TYPES.TREE_PINE_CANOPY_BR.id);

    // Multi-tile Oak (64x64)
    assert.equal(obstacle[24][20], TILE_TYPES.TREE_OAK_TRUNK_LARGE.id);
    assert.equal(canopy[22][20], TILE_TYPES.TREE_OAK_CANOPY_TL.id);
    assert.equal(canopy[22][21], TILE_TYPES.TREE_OAK_CANOPY_TR.id);
    assert.equal(canopy[23][20], TILE_TYPES.TREE_OAK_CANOPY_BL.id);
    assert.equal(canopy[23][21], TILE_TYPES.TREE_OAK_CANOPY_BR.id);

    // Granite boulders & mossy fallen logs
    assert.equal(obstacle[21][14], TILE_TYPES.NATURE_BOULDER_GRANITE.id);
    assert.equal(obstacle[17][22], TILE_TYPES.NATURE_BOULDER_GRANITE.id);
    assert.equal(obstacle[22][16], TILE_TYPES.NATURE_MOSSY_LOG.id);
    assert.equal(obstacle[18][21], TILE_TYPES.NATURE_MOSSY_LOG.id);

    // Rustic picnic tables
    assert.equal(obstacle[20][24], TILE_TYPES.NATURE_PICNIC_TABLE.id);
    assert.equal(obstacle[23][12], TILE_TYPES.NATURE_PICNIC_TABLE.id);

    // Memorial statue and direction signs
    assert.equal(obstacle[20][10], TILE_TYPES.STATUE_STONE.id);
    assert.equal(decor[20][18], TILE_TYPES.SIGNPOST_DIRECTIONS.id);
  });

  // ===========================================================================
  // 8. 100% BFS REACHABILITY & ZERO ISOLATED TILES CONTRACT
  // ===========================================================================
  test('TC-EXT-09: 100% BFS reachability from player spawn to all walkable tiles, NPCs, and building doors', () => {
    const result = validateReachability(mapData);
    assert.equal(result.reachable, true, 'Every walkable tile must be connected via BFS from player spawn');
    assert.equal(
      result.totalReached,
      result.totalWalkable,
      `All ${result.totalWalkable} walkable tiles must be reachable`
    );
    assert.equal(result.unreachableTargets.length, 0, 'No target doors or NPCs should be unreachable');
    assert.equal(result.unreachableTiles.length, 0, 'No isolated tile islands should exist');
  });

  // ===========================================================================
  // 9. THEMATIC ZONES, DOORS, AND NPC SPAWN VERIFICATION
  // ===========================================================================
  test('TC-EXT-10: All 6 Thematic Zones, 6 Building Doors, and 5 Core NPCs are mapped and non-solid', () => {
    assert.equal(mapData.zones.length, 6, 'There must be exactly 6 thematic zones');
    assert.equal(mapData.doors.length, 6, 'There must be exactly 6 building doors');
    assert.equal(mapData.npcs.length, 5, 'There must be exactly 5 core NPCs');

    // Verify all NPC positions are walkable
    for (const npc of mapData.npcs) {
      const col = Math.floor(npc.x / TILE_SIZE);
      const row = Math.floor(npc.y / TILE_SIZE);
      assert.equal(
        collision.isTileSolid(col, row),
        false,
        `NPC ${npc.id} at tile (${col}, ${row}) must not be solid`
      );
    }

    // Verify player spawn is walkable
    const spawnCol = Math.floor(mapData.spawn.x / TILE_SIZE);
    const spawnRow = Math.floor(mapData.spawn.y / TILE_SIZE);
    assert.equal(
      collision.isTileSolid(spawnCol, spawnRow),
      false,
      `Player spawn at tile (${spawnCol}, ${spawnRow}) must not be solid`
    );
  });
});
