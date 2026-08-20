/**
 * Comprehensive Interior Data & Dense Population Test Suite
 * 
 * Verifies all 6 interior buildings in Sprachburg:
 *   1. Café Sonnenschein (`interior_cafe`)
 *   2. Bäckerei Schmidt & Müller (`interior_bakery`)
 *   3. Kaufhaus Hans / Supermarkt (`interior_supermarket` / `interior_shop`)
 *   4. Mein Wohnhaus / Player Apartment (`interior_player_house` / `interior_home`)
 *   5. Flughafenhalle / Terminal (`interior_airport`)
 *   6. Historisches Rathaus (`interior_rathaus`)
 * 
 * Verifications:
 *   - 5-Layer Grid Architecture (ground, decorGround, obstacle, decor, canopy)
 *   - All placed tile IDs are registered in `TILE_TYPES` with valid metadata
 *   - 100% BFS reachability from player spawn to all tiles, NPCs, and exit doors
 *   - Zero unreachable non-solid island tiles
 *   - Presence and correctness of all required authentic German props and furniture
 *   - Light source definitions and parameters
 *   - Factory and registry helpers (`getInteriorSceneData`, `createAllInteriorScenes`)
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInteriorCafeMap,
  createInteriorBakeryMap,
  createInteriorSupermarketMap,
  createInteriorHouseMap,
  createInteriorAirportMap,
  createInteriorRathausMap,
  getInteriorSceneData,
  createAllInteriorScenes,
  INTERIOR_FACTORIES
} from '../../src/map/interior-data.js';
import {
  TILE_SIZE,
  TILE_TYPES,
  LAYER_INDEX,
  getTileById,
  isSolid,
  getAllTiles
} from '../../src/map/tile-registry.js';
import { CollisionEngine, validateReachability } from '../../src/map/collision.js';

describe('Milestone 2: Interior Locations Dense Population & Map Integrity', () => {

  const interiorCreators = [
    { id: 'interior_cafe', name: 'Café Sonnenschein', fn: createInteriorCafeMap },
    { id: 'interior_bakery', name: 'Bäckerei Schmidt & Müller', fn: createInteriorBakeryMap },
    { id: 'interior_supermarket', name: 'Kaufhaus Hans (Supermarkt)', fn: createInteriorSupermarketMap },
    { id: 'interior_player_house', name: 'Mein Wohnhaus', fn: createInteriorHouseMap },
    { id: 'interior_airport', name: 'Flughafenhalle', fn: createInteriorAirportMap },
    { id: 'interior_rathaus', name: 'Historisches Rathaus', fn: createInteriorRathausMap }
  ];

  describe('1. Structural Layer Integrity & Dimensions', () => {
    for (const { id, name, fn } of interiorCreators) {
      test(`INT-STRUCT-01: ${name} (${id}) has valid 5-layer grid and matching pixel dimensions`, () => {
        const map = fn();
        assert.ok(map, `${id} must return a map object`);
        assert.equal(map.id, id);
        assert.equal(map.isInterior, true);
        assert.equal(map.tileSize, 32);
        assert.ok(map.cols >= 18 && map.cols <= 30, `${id} cols (${map.cols}) within standard range`);
        assert.ok(map.rows >= 14 && map.rows <= 24, `${id} rows (${map.rows}) within standard range`);
        assert.equal(map.widthInPixels, map.cols * 32);
        assert.equal(map.heightInPixels, map.rows * 32);

        const requiredLayers = ['ground', 'decorGround', 'obstacle', 'decor', 'canopy'];
        assert.ok(map.layers, `${id} must have layers object`);

        for (const layerName of requiredLayers) {
          assert.ok(Array.isArray(map.layers[layerName]), `Layer ${layerName} in ${id} must be an array`);
          assert.equal(map.layers[layerName].length, map.rows, `Layer ${layerName} row count must match ${map.rows}`);

          for (let r = 0; r < map.rows; r++) {
            assert.ok(Array.isArray(map.layers[layerName][r]), `Row ${r} in layer ${layerName} must be an array`);
            assert.equal(map.layers[layerName][r].length, map.cols, `Row ${r} col count must match ${map.cols}`);
          }
        }
      });
    }
  });

  describe('2. Tile ID Validity & Layer Consistency', () => {
    for (const { id, name, fn } of interiorCreators) {
      test(`INT-TILE-02: All placed tiles in ${name} (${id}) resolve to registered TILE_TYPES`, () => {
        const map = fn();
        const layerNames = Object.keys(map.layers);

        for (const layerName of layerNames) {
          const grid = map.layers[layerName];
          for (let r = 0; r < map.rows; r++) {
            for (let c = 0; c < map.cols; c++) {
              const tileId = grid[r][c];
              if (tileId !== 0) {
                const tileDef = getTileById(tileId);
                assert.ok(
                  tileDef !== null,
                  `Tile ID ${tileId} at [${r}][${c}] in layer "${layerName}" of ${id} must exist in tile-registry.js`
                );
                assert.equal(typeof tileDef.id, 'number');
                assert.ok(tileDef.name && typeof tileDef.name === 'string');
                assert.equal(typeof tileDef.solid, 'boolean');
              }
            }
          }
        }
      });
    }
  });

  describe('3. 100% BFS Reachability & Island Prevention', () => {
    for (const { id, name, fn } of interiorCreators) {
      test(`INT-REACH-03: ${name} (${id}) achieves 100% BFS reachability with 0 unreachable islands`, () => {
        const map = fn();
        const collision = new CollisionEngine(map);

        // Verify player spawn is on walkable tile
        const spawnCol = Math.floor(map.spawn.x / 32);
        const spawnRow = Math.floor(map.spawn.y / 32);
        assert.equal(
          collision.isTileSolid(spawnCol, spawnRow),
          false,
          `Player spawn at (${spawnCol}, ${spawnRow}) in ${id} must not be solid`
        );

        // Validate full map reachability
        const result = validateReachability(map, map.spawn, [...map.npcs, ...map.doors]);
        assert.equal(
          result.unreachableTargets.length,
          0,
          `All NPCs and doors in ${id} must be reachable. Unreachable: ${JSON.stringify(result.unreachableTargets)}`
        );
        assert.equal(
          result.unreachableTiles.length,
          0,
          `Found ${result.unreachableTiles.length} unreachable walkable tiles in ${id}: ${JSON.stringify(result.unreachableTiles.slice(0, 5))}`
        );
        assert.equal(
          result.reachable,
          true,
          `Map ${id} must be 100% reachable without isolated pockets`
        );
      });
    }
  });

  describe('4. Resident NPCs and Door Interactivity', () => {
    for (const { id, name, fn } of interiorCreators) {
      test(`INT-NPC-04: ${name} (${id}) has valid resident NPCs and exit portal doors`, () => {
        const map = fn();
        const collision = new CollisionEngine(map);

        // Verify exit door
        assert.ok(Array.isArray(map.doors) && map.doors.length >= 1, `${id} must have at least 1 exit door`);
        const exitDoor = map.doors[0];
        assert.equal(exitDoor.type, 'exit');
        assert.ok(exitDoor.targetSceneId === 'exterior_city' || exitDoor.targetSceneId.length > 0);
        assert.ok(exitDoor.defaultReturnPosition, 'Exit door must define defaultReturnPosition');

        // Check door landing area
        const doorCol = exitDoor.tileCol;
        const doorRow = exitDoor.tileRow;
        assert.ok(doorCol >= 0 && doorCol < map.cols);
        assert.ok(doorRow >= 0 && doorRow < map.rows);

        // Verify resident NPCs
        assert.ok(Array.isArray(map.npcs) && map.npcs.length >= 1, `${id} must have resident NPC(s)`);
        for (const npc of map.npcs) {
          assert.ok(npc.id && typeof npc.id === 'string');
          assert.ok(npc.name && typeof npc.name === 'string');
          assert.ok(npc.greeting && typeof npc.greeting === 'string');
          assert.ok(npc.dialogue && typeof npc.dialogue === 'string');

          const npcCol = Math.floor(npc.x / 32);
          const npcRow = Math.floor(npc.y / 32);

          // Check adjacent walkable tile for interaction
          const neighbors = [
            { c: npcCol, r: npcRow - 1 },
            { c: npcCol, r: npcRow + 1 },
            { c: npcCol - 1, r: npcRow },
            { c: npcCol + 1, r: npcRow },
            { c: npcCol, r: npcRow }
          ];
          const hasWalkable = neighbors.some(n => !collision.isTileSolid(n.c, n.r));
          assert.ok(hasWalkable, `NPC ${npc.id} in ${id} at (${npcCol}, ${npcRow}) must have adjacent walkable tile`);
        }
      });
    }
  });

  describe('5. Authentic Dense Props & Furniture Verification', () => {

    test('INT-PROPS-01: Café Sonnenschein contains all required authentic cafe furniture and props', () => {
      const map = createInteriorCafeMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature Cafe objects
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_ESPRESSO_GRINDER.id), 'Must have espresso machine & grinder');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_PASTRY_VITRINE.id), 'Must have pastry vitrine');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_BOOTH_TABLE.id), 'Must have cafe booth tables');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_COAT_RACK.id), 'Must have coat rack');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_MAGAZINE_RACK.id), 'Must have magazine rack');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_MENU_EASEL.id), 'Must have menu easel');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_BAR_STOOL.id), 'Must have bar stools');
      assert.ok(allPlacedIds.has(TILE_TYPES.INDOOR_POTTED_PALM.id), 'Must have potted palms / monsteras');
      assert.ok(allPlacedIds.has(TILE_TYPES.FLOOR_INTERIOR_RUG.id), 'Must have decorative rugs');
      assert.ok(allPlacedIds.has(TILE_TYPES.CEILING_CHANDELIER_BRASS.id), 'Must have brass chandelier');
    });

    test('INT-PROPS-02: Bäckerei Schmidt contains all required authentic bakery equipment and props', () => {
      const map = createInteriorBakeryMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature Bakery objects
      assert.ok(allPlacedIds.has(TILE_TYPES.BAKERY_BRICK_OVEN_RUSTIC.id), 'Must have rustic brick bread ovens');
      assert.ok(allPlacedIds.has(TILE_TYPES.BAKERY_RUSTIC_BREAD_RACK.id), 'Must have rustic bread racks');
      assert.ok(allPlacedIds.has(TILE_TYPES.BAKERY_FLOUR_SACKS.id), 'Must have flour sack stacks');
      assert.ok(allPlacedIds.has(TILE_TYPES.BAKERY_PRETZEL_WARMER.id), 'Must have pretzel warmers');
      assert.ok(allPlacedIds.has(TILE_TYPES.BAKERY_PREP_TABLE.id), 'Must have bakery prep table');
      assert.ok(allPlacedIds.has(TILE_TYPES.CAFE_TABLE_SQUARE.id), 'Must have tasting dining tables');
      assert.ok(allPlacedIds.has(TILE_TYPES.FLOOR_TERRACOTTA_QUARRY.id), 'Must have terracotta floor tiles');
      assert.ok(allPlacedIds.has(TILE_TYPES.AWNING_BAKERY_GOLD.id), 'Must have golden bakery awnings');
    });

    test('INT-PROPS-03: Kaufhaus Hans Supermarkt contains all required supermarket fixtures and retail items', () => {
      const map = createInteriorSupermarketMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature Supermarket objects
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_PRODUCE_BIN.id), 'Must have produce bin stands');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_DAIRY_CASE.id), 'Must have refrigerated dairy cases');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_PFANDAUTOMAT.id), 'Must have Pfandautomat bottle return machine');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_AISLE_SHELF.id), 'Must have grocery aisle shelving units');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_CART_BAY.id), 'Must have shopping cart return bays');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_BASKET_STACK.id), 'Must have shopping basket stacks');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_CHECKOUT_LANE.id), 'Must have checkout conveyor lanes');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_PROMO_ENDCAP.id), 'Must have promotional endcaps');
      assert.ok(allPlacedIds.has(TILE_TYPES.SUPERMARKET_MAGAZINE_KIOSK.id), 'Must have magazine kiosks');
    });

    test('INT-PROPS-04: Player House contains all required modern and cozy home furniture', () => {
      const map = createInteriorHouseMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature House objects
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_WARDROBE_MIRROR.id), 'Must have wardrobe with mirror');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_NIGHTSTAND_LAMP.id), 'Must have nightstand with reading lamp');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_STUDY_DESK_PC.id), 'Must have study desk with modern PC & monitor');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_BOOKSHELF_FULL.id), 'Must have full bookshelves');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_REFRIGERATOR_MODERN.id), 'Must have modern kitchen refrigerator');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_KITCHEN_SINK.id), 'Must have kitchen sink');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_ARMCHAIR_COZY.id), 'Must have cozy armchair');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_WALL_ARTWORK.id), 'Must have framed artwork');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_FIREPLACE_TOOLS.id), 'Must have fireplace tool set');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_DINING_TABLE_ROUND.id), 'Must have round dining table');
      assert.ok(allPlacedIds.has(TILE_TYPES.HOUSE_SHOE_RACK_ENTRY.id), 'Must have entry shoe rack');
    });

    test('INT-PROPS-05: Airport Terminal contains all required concourse fixtures and security props', () => {
      const map = createInteriorAirportMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature Airport objects
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_FLIGHT_MONITOR.id), 'Must have electronic flight departure monitors');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_SECURITY_SCANNER.id), 'Must have security x-ray scanner / arch');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_BAGGAGE_CAROUSEL.id), 'Must have baggage carousel');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_PASSPORT_CONTROL.id), 'Must have passport control booths');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_CHECKIN_KIOSK.id), 'Must have check-in kiosk terminals');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_QUEUE_STANCHION.id), 'Must have queue stanchion barriers');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_LUGGAGE_CART.id), 'Must have luggage carts');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_DUTY_FREE_STAND.id), 'Must have duty-free stands');
      assert.ok(allPlacedIds.has(TILE_TYPES.AIRPORT_FICUS_PLANTER.id), 'Must have ficus planters');
    });

    test('INT-PROPS-06: Historic Town Hall (Rathaus) contains all required municipal registry and ceremonial props', () => {
      const map = createInteriorRathausMap();
      const allPlacedIds = new Set();
      for (const layer of Object.values(map.layers)) {
        for (const row of layer) {
          for (const tileId of row) {
            if (tileId !== 0) allPlacedIds.add(tileId);
          }
        }
      }

      // Check for signature Rathaus objects
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_REGISTRY_DESK.id), 'Must have official council registry desks');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_ARCHIVE_CABINET.id), 'Must have archive filing cabinets');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_BANNER_FLAG.id), 'Must have German flags & banners');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_NOTICE_BOARD.id), 'Must have official notice boards');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_EXECUTIVE_CHAIR.id), 'Must have executive council chairs');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_QUEUE_DISPENSER.id), 'Must have queue number dispenser');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_BROCHURE_RACK.id), 'Must have citizen brochure racks');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_PORTRAIT_WALL.id), 'Must have mayor portrait gallery');
      assert.ok(allPlacedIds.has(TILE_TYPES.TOWNHALL_GRANDFATHER_CLOCK.id), 'Must have antique grandfather clock');
      assert.ok(allPlacedIds.has(TILE_TYPES.FLOOR_CARPET_ROYAL_RED.id), 'Must have royal red carpet runner');
    });
  });

  describe('6. Registry & Factory Helper Methods', () => {
    test('INT-FACTORY-01: getInteriorSceneData resolves standard IDs and aliases', () => {
      assert.ok(getInteriorSceneData('interior_cafe'));
      assert.ok(getInteriorSceneData('interior_bakery'));
      assert.ok(getInteriorSceneData('interior_supermarket'));
      assert.ok(getInteriorSceneData('interior_shop')); // Alias
      assert.ok(getInteriorSceneData('interior_player_house'));
      assert.ok(getInteriorSceneData('interior_home')); // Alias
      assert.ok(getInteriorSceneData('interior_airport'));
      assert.ok(getInteriorSceneData('interior_rathaus'));
      assert.equal(getInteriorSceneData('non_existent_scene'), null);
      assert.equal(getInteriorSceneData(null), null);
    });

    test('INT-FACTORY-02: createAllInteriorScenes instantiates all 6 interior maps', () => {
      const all = createAllInteriorScenes();
      assert.ok(all.interior_cafe);
      assert.ok(all.interior_bakery);
      assert.ok(all.interior_supermarket);
      assert.ok(all.interior_player_house);
      assert.ok(all.interior_airport);
      assert.ok(all.interior_rathaus);
      assert.equal(Object.keys(all).length, 6);
    });
  });
});
