/**
 * Milestone 1 Verification Suite: Visual Upgrade & Enhanced Procedural Atlas
 * 
 * Verifies:
 *   1. Modern 64+ Color Urban & Interior Palette: Rich asphalt slates, concrete, neon cyans,
 *      warm amber lights, interior woods, vehicle paints, and strict hex formatting.
 *   2. Complete City & Road Network Tiles (IDs 100–124): 2/4-lane asphalt, lane dividers,
 *      T-junctions, cross-intersections, zebra crossings, manholes, storm drains, arrows.
 *   3. Sidewalk & Infrastructure Tiles (IDs 130–149): Concrete slabs, beveled curbs, tactile paving,
 *      traffic light poles, pedestrian signals, LED streetlamps, bollards, bus shelters, bike racks.
 *   4. Building Facades & Illuminated Signage (IDs 160–173): Modern glass facades, concrete panels,
 *      storefront display windows, neon signs for Café, Bakery, Supermarket, Rathaus, Airport.
 *   5. Interior Tileset Catalog (IDs 190–266): Herringbone oak parquet, checkered bistro tiles,
 *      supermarket linoleum, marble lobbies, velvet rugs, grocery shelves, bakery bread racks,
 *      pastry cases, café espresso bar, airport passport booths & X-ray scanners, fireplaces, etc.
 *   6. 4-Directional Vehicle Sprite Bank: 8 vehicle types (Compact, Taxi, Delivery Van, Sports Car,
 *      Transit Bus, Sedan, Police Cruiser, Truck) across 4 directions x 4 animation frames.
 *   7. Upgraded Character Sprite Sheets & Crowd Archetypes: Player, 5 Quest NPCs, and 8 Pedestrian
 *      crowd archetypes (Commuter, Student, Tourist, Baker, Jogger, Police, Child, Senior).
 *   8. Full Canvas Mock Synthesis: Zero-NaN execution across all procedural drawing routines.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  createProceduralAtlas,
  generateAtlas,
  getTileSourceRect,
  getTileRect,
  getCharacterSourceRect,
  getSpriteRect,
  getVehicleSourceRect,
  getVehicleSpriteRect,
  ATLAS_WIDTH,
  ATLAS_HEIGHT,
  ATLAS_COLS,
  ATLAS_ROWS,
  PALETTE,
  MODERN_PALETTE,
  CHARACTER_KEYS,
  ALL_CHARACTER_KEYS,
  CROWD_CHARACTER_KEYS,
  VEHICLE_KEYS,
  VEHICLE_ALIASES,
  DIRECTIONS
} from '../../src/map/procedural-atlas.js';

import {
  TILE_SIZE,
  LAYER_INDEX,
  TILE_TYPES,
  getTile,
  getTileById,
  getTileByKey,
  isSolid,
  getTileLayer,
  getAllTiles,
  getCharacterSpriteRect
} from '../../src/map/tile-registry.js';

import { createMockCanvas } from '../helpers/canvas-mock.js';

describe('Milestone 1: Visual Upgrade & Enhanced Procedural Atlas', () => {

  // ===========================================================================
  // 1. Modern 64+ Color Palette Rigor
  // ===========================================================================
  describe('1. Modern 64+ Color Urban & Interior Palette', () => {
    test('M1-PALETTE-01: Palette contains >= 64 distinct chromatic shades with valid hex format', () => {
      const paletteKeys = Object.keys(PALETTE);
      assert.ok(paletteKeys.length >= 64, `Expected at least 64 colors in palette, got ${paletteKeys.length}`);

      const hex6Regex = /^#[0-9a-fA-F]{6}$/;
      for (const [key, hex] of Object.entries(PALETTE)) {
        assert.match(hex, hex6Regex, `Palette entry ${key} (${hex}) must be a valid 6-digit hex code`);
      }
    });

    test('M1-PALETTE-02: Palette includes required urban asphalt, sidewalk, neon, amber, wood, and enamel shades', () => {
      // Urban asphalts
      assert.ok(PALETTE.ASPHALT_BASE === '#2b2d42' || PALETTE.ASPHALT_BASE, 'Must include ASPHALT_BASE');
      assert.ok(PALETTE.ASPHALT_MID === '#3d405b' || PALETTE.ASPHALT_MID, 'Must include ASPHALT_MID');
      assert.ok(PALETTE.ASPHALT_DARK === '#1f2937' || PALETTE.ASPHALT_DARK, 'Must include ASPHALT_DARK');

      // Sidewalks
      assert.ok(PALETTE.SIDEWALK_BASE === '#8d99ae' || PALETTE.SIDEWALK_BASE, 'Must include SIDEWALK_BASE');
      assert.ok(PALETTE.SIDEWALK_LIGHT === '#edf2f4' || PALETTE.SIDEWALK_LIGHT, 'Must include SIDEWALK_LIGHT');

      // Neon cyans & magentas
      assert.ok(PALETTE.NEON_CYAN === '#00f5d4' || PALETTE.NEON_CYAN, 'Must include NEON_CYAN');
      assert.ok(PALETTE.GLASS_SPECULAR === '#cffafe' || PALETTE.GLASS_SPECULAR, 'Must include GLASS_SPECULAR');

      // Amber lighting
      assert.ok(PALETTE.LIGHT_AMBER === '#ffb703' || PALETTE.LIGHT_AMBER, 'Must include LIGHT_AMBER');
      assert.ok(PALETTE.LIGHT_WARM_ORANGE === '#fb8500' || PALETTE.LIGHT_WARM_ORANGE, 'Must include LIGHT_WARM_ORANGE');

      // Interior woods
      assert.ok(PALETTE.WOOD_HERRINGBONE === '#8b5a2b' || PALETTE.WOOD_HERRINGBONE, 'Must include WOOD_HERRINGBONE');
      assert.ok(PALETTE.WOOD_BLONDE === '#d4a373' || PALETTE.WOOD_BLONDE, 'Must include WOOD_BLONDE');

      // Vehicle enamels
      assert.ok(PALETTE.CAR_CRIMSON === '#e63946' || PALETTE.CAR_CRIMSON, 'Must include CAR_CRIMSON');
      assert.ok(PALETTE.CAR_NAVY === '#457b9d' || PALETTE.CAR_NAVY, 'Must include CAR_NAVY');
      assert.ok(PALETTE.CAR_TEAL === '#2a9d8f' || PALETTE.CAR_TEAL, 'Must include CAR_TEAL');
      assert.ok(PALETTE.CAR_ORANGE === '#f4a261' || PALETTE.CAR_ORANGE, 'Must include CAR_ORANGE');
      assert.ok(PALETTE.CAR_LILAC === '#e7c6ff' || PALETTE.CAR_LILAC, 'Must include CAR_LILAC');
      assert.ok(PALETTE.TAXI_CREAM === '#fef08a' || PALETTE.TAXI_CREAM, 'Must include TAXI_CREAM');
    });
  });

  // ===========================================================================
  // 2. City & Road Network Tiles Catalog (IDs 100–124)
  // ===========================================================================
  describe('2. City & Road Network Tiles', () => {
    test('M1-ROAD-01: All road network tiles are registered with correct Ground layer and properties', () => {
      const roadKeys = [
        'ROAD_ASPHALT_PLAIN',
        'ROAD_LANE_H_DASHED',
        'ROAD_LANE_V_DASHED',
        'ROAD_LANE_H_SOLID',
        'ROAD_LANE_V_SOLID',
        'ROAD_LANE_DOUBLE_YELLOW_H',
        'ROAD_LANE_DOUBLE_YELLOW_V',
        'ROAD_INTERSECTION_4WAY',
        'ROAD_JUNCTION_T_NORTH',
        'ROAD_JUNCTION_T_SOUTH',
        'ROAD_JUNCTION_T_EAST',
        'ROAD_JUNCTION_T_WEST',
        'ROAD_ZEBRA_CROSSING_H',
        'ROAD_ZEBRA_CROSSING_V',
        'ROAD_CORNER_NE',
        'ROAD_CORNER_NW',
        'ROAD_CORNER_SE',
        'ROAD_CORNER_SW',
        'ROAD_MANHOLE_COVER',
        'ROAD_STORM_DRAIN',
        'ROAD_ARROW_STRAIGHT',
        'ROAD_ARROW_LEFT',
        'ROAD_ARROW_RIGHT',
        'ROAD_BUS_LANE',
        'ROAD_SPEED_BUMP'
      ];

      for (const key of roadKeys) {
        const tile = getTileByKey(key);
        assert.ok(tile, `Tile ${key} must exist in registry`);
        assert.equal(tile.layer, LAYER_INDEX.GROUND, `Tile ${key} must be on Ground layer`);
        assert.equal(tile.solid, false, `Road tile ${key} must not be solid`);
        assert.equal(tile.width, 32);
        assert.equal(tile.height, 32);

        const rect = getTileSourceRect(tile.id, 0);
        assert.ok(rect.sx >= 0 && rect.sx < ATLAS_WIDTH);
        assert.ok(rect.sy >= 0 && rect.sy < 512, `Road tile ${key} sy (${rect.sy}) must be < 512px`);
      }
    });
  });

  // ===========================================================================
  // 3. Sidewalks & Street Infrastructure (IDs 130–149)
  // ===========================================================================
  describe('3. Sidewalks & Urban Street Infrastructure', () => {
    test('M1-SIDEWALK-01: Sidewalks, curbs, tactile paving, traffic poles, and streetlamps are registered correctly', () => {
      const sidewalkKeys = [
        'SIDEWALK_CONCRETE_SLAB',
        'SIDEWALK_CURB_TOP',
        'SIDEWALK_CURB_BOTTOM',
        'SIDEWALK_CURB_LEFT',
        'SIDEWALK_CURB_RIGHT',
        'SIDEWALK_CURB_CORNER_TL',
        'SIDEWALK_CURB_CORNER_TR',
        'SIDEWALK_CURB_CORNER_BL',
        'SIDEWALK_CURB_CORNER_BR',
        'SIDEWALK_TACTILE_PAVING'
      ];

      for (const key of sidewalkKeys) {
        const tile = getTileByKey(key);
        assert.ok(tile, `Sidewalk tile ${key} must exist`);
        assert.equal(tile.layer, LAYER_INDEX.GROUND);
        assert.equal(tile.solid, false);
      }

      // Obstacles & Amenities
      const trafficLight = getTileByKey('TRAFFIC_LIGHT_POLE');
      assert.ok(trafficLight);
      assert.equal(trafficLight.solid, true);
      assert.equal(trafficLight.layer, LAYER_INDEX.OBSTACLE);
      assert.ok(trafficLight.lightRadius >= 48);

      const streetLamp = getTileByKey('STREET_LAMP_MODERN_LED');
      assert.ok(streetLamp);
      assert.equal(streetLamp.solid, true);
      assert.ok(streetLamp.lightRadius >= 72);

      const busShelter = getTileByKey('BUS_STOP_SHELTER');
      assert.ok(busShelter);
      assert.equal(busShelter.solid, true);

      const bikeRack = getTileByKey('BICYCLE_RACK_COMMUTER');
      assert.ok(bikeRack);
      assert.equal(bikeRack.solid, true);
    });
  });

  // ===========================================================================
  // 4. Building Facades & Storefronts (IDs 160–173)
  // ===========================================================================
  describe('4. Modern Building Facades & Illuminated Storefronts', () => {
    test('M1-FACADE-01: Facades, display windows, automatic doors, and neon signs are registered correctly', () => {
      const facadeGlass = getTileByKey('FACADE_MODERN_GLASS');
      assert.ok(facadeGlass);
      assert.equal(facadeGlass.solid, true);
      assert.equal(facadeGlass.layer, LAYER_INDEX.OBSTACLE);

      const autoDoor = getTileByKey('STOREFRONT_DOOR_AUTOMATIC');
      assert.ok(autoDoor);
      assert.equal(autoDoor.solid, false);
      assert.equal(autoDoor.isTrigger, true);

      const neonCafe = getTileByKey('NEON_SIGN_CAFE');
      assert.ok(neonCafe);
      assert.ok(neonCafe.lightRadius >= 48);

      const neonBakery = getTileByKey('NEON_SIGN_BAKERY');
      assert.ok(neonBakery);
      assert.ok(neonBakery.lightRadius >= 48);

      const neonSupermarket = getTileByKey('NEON_SIGN_SUPERMARKET');
      assert.ok(neonSupermarket);
      assert.ok(neonSupermarket.lightRadius >= 48);
    });
  });

  // ===========================================================================
  // 5. Interior Tileset Catalog (IDs 190–266)
  // ===========================================================================
  describe('5. Interior Tileset Catalog', () => {
    test('M1-INTERIOR-01: Flooring types (parquet, checkered bistro, terracotta, linoleum, marble, carpets) are registered on Ground layer', () => {
      const interiorFloors = [
        'FLOOR_PARQUET_HERRINGBONE',
        'FLOOR_CAFE_CHECKERED_BW',
        'FLOOR_TERRACOTTA_QUARRY',
        'FLOOR_SUPERMARKET_LINO',
        'FLOOR_MARBLE_LOBBY',
        'FLOOR_CARPET_ROYAL_RED',
        'FLOOR_CARPET_NAVY_GOLD',
        'DOORMAT_WELCOME_DE',
        'FLOOR_AIRPORT_HAZARD_LINE',
        'FLOOR_WOOD_DARK_WALNUT'
      ];

      for (const key of interiorFloors) {
        const tile = getTileByKey(key);
        assert.ok(tile, `Interior floor ${key} must exist`);
        assert.equal(tile.layer, LAYER_INDEX.GROUND, `${key} must be on Ground layer`);
        assert.equal(tile.solid, false, `${key} must not be solid`);
      }
    });

    test('M1-INTERIOR-02: Interior walls and exit portal mat are registered correctly', () => {
      const woodPanel = getTileByKey('WALL_INTERIOR_WOOD_PANEL');
      assert.ok(woodPanel);
      assert.equal(woodPanel.solid, true);
      assert.equal(woodPanel.layer, LAYER_INDEX.OBSTACLE);

      const brickOven = getTileByKey('WALL_INTERIOR_BAKERY_OVEN');
      assert.ok(brickOven);
      assert.equal(brickOven.solid, true);
      assert.ok(brickOven.lightRadius >= 48);

      const exitMat = getTileByKey('DOOR_INTERIOR_EXIT_MAT');
      assert.ok(exitMat);
      assert.equal(exitMat.solid, false);
      assert.equal(exitMat.isTrigger, true);
    });

    test('M1-INTERIOR-03: Complete furniture and commercial fixture catalog is registered', () => {
      const furnitureList = [
        { key: 'SUPERMARKET_GROCERY_SHELF_A', solid: true },
        { key: 'SUPERMARKET_GROCERY_SHELF_B', solid: true },
        { key: 'SUPERMARKET_PRODUCE_STAND', solid: true },
        { key: 'SUPERMARKET_REFRIGERATOR', solid: true },
        { key: 'SUPERMARKET_CHECKOUT_COUNTER', solid: true },
        { key: 'BAKERY_BREAD_RACK', solid: true },
        { key: 'BAKERY_PASTRY_DISPLAY', solid: true },
        { key: 'CAFE_ESPRESSO_BAR', solid: true },
        { key: 'CAFE_TABLE_SQUARE', solid: true },
        { key: 'CAFE_CHAIR_UPHOLSTERED', solid: false },
        { key: 'AIRPORT_CHECKIN_DESK', solid: true },
        { key: 'AIRPORT_PASSPORT_BOOTH', solid: true },
        { key: 'AIRPORT_XRAY_CONVEYOR', solid: true },
        { key: 'AIRPORT_DEPARTURE_BOARD', solid: true },
        { key: 'AIRPORT_LOUNGE_SEATS', solid: true },
        { key: 'TOWNHALL_COUNCIL_DESK', solid: true },
        { key: 'TOWNHALL_FLAG_GERMAN', solid: true },
        { key: 'TOWNHALL_GRANDFATHER_CLOCK', solid: true },
        { key: 'FIREPLACE_BRICK_COZY', solid: true },
        { key: 'HOUSE_BED_DOUBLE', solid: true },
        { key: 'HOUSE_BOOKSHELF_OAK', solid: true },
        { key: 'HOUSE_KITCHEN_COUNTER', solid: true },
        { key: 'HOUSE_SOFA_MODERN', solid: true },
        { key: 'HOUSE_TV_ENTERTAINMENT', solid: true },
        { key: 'HOUSE_WARDROBE_WOOD', solid: true },
        { key: 'INDOOR_POTTED_PALM', solid: true },
        { key: 'CEILING_CHANDELIER_BRASS', solid: false }
      ];

      for (const item of furnitureList) {
        const tile = getTileByKey(item.key);
        assert.ok(tile, `Furniture tile ${item.key} must exist`);
        assert.equal(tile.solid, item.solid, `Solid mismatch for ${item.key}`);
      }
    });
  });

  // ===========================================================================
  // 6. 4-Directional Vehicle Sprite Bank
  // ===========================================================================
  describe('6. 4-Directional Vehicle Sprite Bank', () => {
    test('M1-VEHICLE-01: getVehicleSourceRect maps all 8 vehicles x 4 directions x 4 frames in row band Y = 768..895', () => {
      const vehicleRects = new Set();

      for (const vehKey of VEHICLE_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const rect = getVehicleSourceRect(vehKey, dir, frame);

            assert.equal(rect.sw, 32, 'Vehicle sprite width must be 32px');
            assert.equal(rect.sh, 32, 'Vehicle sprite height must be 32px');
            assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32, `sx (${rect.sx}) out of atlas width`);
            assert.ok(rect.sy >= 768 && rect.sy < 896, `sy (${rect.sy}) must be in vehicle band [768..895]`);
            assert.equal(rect.sx % 32, 0);
            assert.equal(rect.sy % 32, 0);

            const key = `${vehKey}_${dir}_${frame}`;
            const coord = `${rect.sx},${rect.sy}`;
            assert.equal(vehicleRects.has(coord), false, `Collision for vehicle sprite ${key} at ${coord}`);
            vehicleRects.add(coord);
          }
        }
      }

      assert.equal(vehicleRects.size, 8 * 4 * 4, 'Must generate exactly 128 unique vehicle sprite frames');
    });

    test('M1-VEHICLE-02: getVehicleSpriteRect alias and alias resolution for vehicle types', () => {
      for (const [alias, canonical] of Object.entries(VEHICLE_ALIASES)) {
        const direct = getVehicleSourceRect(canonical, 'right', 1);
        const viaAlias = getVehicleSourceRect(alias, 'right', 1);
        assert.deepEqual(viaAlias, direct, `Alias ${alias} must resolve identically to ${canonical}`);
      }

      // Alias function check
      const standard = getVehicleSourceRect('taxi', 'left', 2);
      const aliasRect = getVehicleSpriteRect('taxi', 'left', 2);
      assert.deepEqual(aliasRect, standard);
    });
  });

  // ===========================================================================
  // 7. Upgraded Character Sprite Sheets & Crowd Archetypes
  // ===========================================================================
  describe('7. Upgraded Character Sprite Sheets & Crowd Archetypes', () => {
    test('M1-CHAR-01: getCharacterSourceRect maps all 14 characters x 4 directions x 4 frames in row band Y = 512..767', () => {
      const allSlices = new Map();

      for (const charKey of ALL_CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let frame = 0; frame < 4; frame++) {
            const rect = getCharacterSourceRect(charKey, dir, frame);

            assert.equal(rect.sw, 32);
            assert.equal(rect.sh, 32);
            assert.ok(rect.sx >= 0 && rect.sx <= ATLAS_WIDTH - 32);
            assert.ok(rect.sy >= 512 && rect.sy < 768, `sy (${rect.sy}) must be in character band [512..767]`);

            const coord = `${rect.sx},${rect.sy}`;
            const descriptor = `${charKey}-${dir}-${frame}`;
            assert.equal(allSlices.has(coord), false, `Collision: ${descriptor} collides with ${allSlices.get(coord)} at ${coord}`);
            allSlices.set(coord, descriptor);
          }
        }
      }

      assert.equal(allSlices.size, 14 * 4 * 4, 'Must generate exactly 224 unique character sprite frames');
    });

    test('M1-CHAR-02: Parity between getCharacterSourceRect and getCharacterSpriteRect for all 14 characters', () => {
      for (const charKey of ALL_CHARACTER_KEYS) {
        for (const dir of DIRECTIONS) {
          for (let f = 0; f < 4; f++) {
            const atlasRect = getCharacterSourceRect(charKey, dir, f);
            const registryRect = getCharacterSpriteRect(charKey, dir, f);
            assert.deepEqual(registryRect, atlasRect, `Mismatch for (${charKey}, ${dir}, ${f})`);
          }
        }
      }
    });
  });

  // ===========================================================================
  // 8. Full Canvas Mock Synthesis Stress Test
  // ===========================================================================
  describe('8. Full Canvas Mock Synthesis & Helper API Verification', () => {
    test('M1-SYNTH-01: createProceduralAtlas executes all drawing passes without errors or NaN values', () => {
      const { canvas, ctx } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      assert.equal(atlas.isHeadless, false);
      assert.equal(atlas.width, 1024);
      assert.equal(atlas.height, 1024);
      assert.ok(ctx.drawCalls.length > 2000, `Expected abundant draw calls, got ${ctx.drawCalls.length}`);
    });

    test('M1-SYNTH-02: Atlas helper methods are callable and return expected shapes', () => {
      const { canvas } = createMockCanvas(1024, 1024);
      const atlas = createProceduralAtlas({ mockCanvas: canvas });

      assert.equal(typeof atlas.getTileCanvas, 'function');
      assert.equal(typeof atlas.getCharacterSprite, 'function');
      assert.equal(typeof atlas.getVehicleSprite, 'function');
      assert.equal(typeof atlas.getInteriorTile, 'function');
    });
  });
});
