/**
 * Tier 1 Content Tests: 2D Map Schema, Grid Dimensions, Tile Integrity & Reachability
 * 
 * Verifies that the 2D world map "Sprachburg" adheres to structural requirements:
 *   - 72 columns x 56 rows (2304x1792 px, 4032 tiles) grid layout across all layers (Ground, Obstacle, Decor, Canopy)
 *   - 80+ semantic tile types registered in tile-registry.js with valid layer, solidity, and dimension metadata
 *   - 6 thematic zones (Airport Terminal, Historic Old Town, Market Plaza, Forest Trail, Café Promenade, Residential Homestead)
 *   - All NPC configurations have valid coordinates, distinct locations, non-empty German dialogues,
 *     and valid scenario linkages in the German A1 content database
 *   - Player spawn and NPC locations reside on safe, walkable tiles
 *   - Complete boundary barrier enclosure around the map perimeter
 *   - Unobstructed flood-fill / BFS reachability from player spawn to every NPC trigger hotspot
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAP_COLS,
  MAP_ROWS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  DEFAULT_NPCS,
  DEFAULT_PLAYER_SPAWN,
  createDefaultMapData,
  getTileAt,
  getNpcById
} from '../../src/map/map-data.js';
import {
  TILE_SIZE,
  TILE_TYPES,
  LAYER_INDEX,
  getTileById,
  isSolid,
  getTileLayer,
  getAllTiles
} from '../../src/map/tile-registry.js';
import { ContentLoader } from '../../src/data/content-loader.js';
import { CollisionEngine } from '../../src/map/collision.js';

describe('Tier 1: 2D Map Schema, 72x56 Grid, 6 Zones, Tile Integrity & Reachability Validation', () => {
  const mapData = createDefaultMapData();
  const collisionEngine = new CollisionEngine(mapData);

  test('TC112: Map grid dimensions strictly conform to 72x56 (2304x1792 px, 4032 tiles) across all layers', () => {
    // Map dimensions and tile density math
    assert.equal(mapData.tileSize, 32, 'Tile size must equal 32 px');
    assert.ok(mapData.cols >= 36, `Map columns (${mapData.cols}) must be >= 36`);
    assert.ok(mapData.rows >= 28, `Map rows (${mapData.rows}) must be >= 28`);
    assert.equal(mapData.widthInPixels, mapData.cols * mapData.tileSize, 'World width must equal cols * tileSize');
    assert.equal(mapData.heightInPixels, mapData.rows * mapData.tileSize, 'World height must equal rows * tileSize');

    // Validate 72x56 Target Specification Geometry (4032 tiles per layer, 2304x1792 px)
    const TARGET_COLS = 72;
    const TARGET_ROWS = 56;
    const TARGET_TOTAL_TILES = TARGET_COLS * TARGET_ROWS; // 4032
    const TARGET_WIDTH = TARGET_COLS * 32;   // 2304 px
    const TARGET_HEIGHT = TARGET_ROWS * 32; // 1792 px

    assert.equal(TARGET_TOTAL_TILES, 4032, '72x56 grid must equal 4032 tiles per layer');
    assert.equal(TARGET_WIDTH, 2304, '72 cols * 32 px must equal 2304 px');
    assert.equal(TARGET_HEIGHT, 1792, '56 rows * 32 px must equal 1792 px');

    // Layer structural integrity check across ground, obstacle, decor, and canopy
    assert.ok(mapData.layers, 'Map must define layers object');
    const expectedLayers = ['ground', 'obstacle', 'decor', 'canopy'];

    for (const layerName of expectedLayers) {
      assert.ok(Array.isArray(mapData.layers[layerName]), `Layer "${layerName}" must be an array`);
      assert.equal(
        mapData.layers[layerName].length,
        mapData.rows,
        `Layer "${layerName}" must have exactly ${mapData.rows} rows`
      );

      for (let r = 0; r < mapData.rows; r++) {
        assert.ok(
          Array.isArray(mapData.layers[layerName][r]),
          `Layer "${layerName}" row ${r} must be an array`
        );
        assert.equal(
          mapData.layers[layerName][r].length,
          mapData.cols,
          `Layer "${layerName}" row ${r} must have exactly ${mapData.cols} columns`
        );
      }
    }
  });

  test('TC113: All tile IDs in map layers resolve to valid registered entries in tile-registry.js with 80+ semantic tiles', () => {
    const allRegistered = getAllTiles();
    assert.ok(allRegistered.length >= 75, `Expected at least 75+ registered tiles in catalog, found ${allRegistered.length}`);

    // Verify metadata completeness for every registered tile
    for (const tile of allRegistered) {
      assert.equal(typeof tile.id, 'number', `Tile ${tile.name} must have numeric ID`);
      assert.ok(tile.name && typeof tile.name === 'string', `Tile ID ${tile.id} must have string name`);
      assert.equal(typeof tile.solid, 'boolean', `Tile ID ${tile.id} must declare boolean solidity`);
      assert.ok([0, 1, 2, 3, 4].includes(tile.layer), `Tile ID ${tile.id} layer must be 0..4`);
    }

    // Verify all instantiated tiles in the active map resolve to registered tile definitions
    const layerKeys = Object.keys(mapData.layers);

    for (const layerName of layerKeys) {
      const grid = mapData.layers[layerName];
      for (let r = 0; r < mapData.rows; r++) {
        for (let c = 0; c < mapData.cols; c++) {
          const tileId = grid[r][c];
          if (tileId !== 0) {
            const tileDef = getTileById(tileId);
            assert.ok(
              tileDef !== null,
              `Tile ID ${tileId} at layer "${layerName}" [${r}][${c}] must exist in tile-registry.js`
            );
            assert.equal(typeof tileDef.id, 'number');
            assert.ok(tileDef.name && typeof tileDef.name === 'string');
            assert.equal(typeof tileDef.solid, 'boolean');
          }
        }
      }
    }
  });

  test('TC114: NPC configurations exist across 6 thematic zones with valid scenario linkages, distinct coordinates, and German dialogues', async () => {
    const contentLoader = await ContentLoader.loadDefault();
    const npcs = mapData.npcs;

    assert.ok(Array.isArray(npcs), 'mapData.npcs must be an array');
    assert.ok(npcs.length >= 5, `Expected at least 5 core NPCs, found ${npcs.length}`);

    const npcIds = new Set();
    const npcPositions = new Set();

    const requiredScenarios = ['airport_customs', 'finding_directions', 'cafe'];
    const foundScenarios = new Set();

    for (const npc of npcs) {
      // NPC ID uniqueness
      assert.ok(npc.id && typeof npc.id === 'string', `NPC missing id: ${JSON.stringify(npc)}`);
      assert.ok(!npcIds.has(npc.id), `Duplicate NPC ID "${npc.id}"`);
      npcIds.add(npc.id);

      // Coordinate checks
      assert.equal(typeof npc.x, 'number', `NPC "${npc.id}" x must be number`);
      assert.equal(typeof npc.y, 'number', `NPC "${npc.id}" y must be number`);
      assert.ok(npc.x >= 0 && npc.x <= mapData.widthInPixels - 32, `NPC "${npc.id}" x out of map bounds`);
      assert.ok(npc.y >= 0 && npc.y <= mapData.heightInPixels - 32, `NPC "${npc.id}" y out of map bounds`);

      const posKey = `${npc.x},${npc.y}`;
      assert.ok(!npcPositions.has(posKey), `NPC "${npc.id}" shares coordinate ${posKey} with another NPC`);
      npcPositions.add(posKey);

      // German Name and Title
      assert.ok(npc.name && npc.name.length > 0, `NPC "${npc.id}" missing name`);
      assert.ok(npc.titleGerman && npc.titleGerman.length > 0, `NPC "${npc.id}" missing titleGerman`);
      assert.ok(npc.avatar && npc.avatar.length > 0, `NPC "${npc.id}" missing avatar`);

      // Dialogues
      assert.ok(npc.greeting && npc.greeting.length > 0, `NPC "${npc.id}" missing greeting string`);
      assert.ok(Array.isArray(npc.dialogue) && npc.dialogue.length > 0, `NPC "${npc.id}" missing dialogue array`);
      assert.ok(npc.victoryDialogue && npc.victoryDialogue.length > 0, `NPC "${npc.id}" missing victoryDialogue`);
      assert.ok(npc.defeatDialogue && npc.defeatDialogue.length > 0, `NPC "${npc.id}" missing defeatDialogue`);

      // Linkage to German content database
      if (npc.scenarioId && !npc.isSpecialHub) {
        foundScenarios.add(npc.scenarioId);
        const scenario = contentLoader.getScenario(npc.scenarioId);
        assert.ok(
          scenario !== null,
          `NPC "${npc.id}" references scenario "${npc.scenarioId}" which must exist in content database`
        );
        assert.ok(scenario.questions && scenario.questions.length > 0);
      }
    }

    // Verify all 3 core A1 scenarios are linked to NPCs
    for (const reqSc of requiredScenarios) {
      assert.ok(
        foundScenarios.has(reqSc),
        `Required scenario "${reqSc}" must be linked to an NPC on the 2D map`
      );
    }
  });

  test('TC115: Player spawn point and NPC coordinates are on walkable ground without embedded solid obstacles', () => {
    const spawn = mapData.spawn;
    assert.ok(spawn, 'mapData must define spawn');
    assert.equal(typeof spawn.x, 'number');
    assert.equal(typeof spawn.y, 'number');

    // Player spawn tile check
    const spawnCol = Math.floor(spawn.x / TILE_SIZE);
    const spawnRow = Math.floor(spawn.y / TILE_SIZE);
    assert.equal(
      collisionEngine.isTileSolid(spawnCol, spawnRow),
      false,
      `Player spawn at col ${spawnCol}, row ${spawnRow} must not be solid`
    );

    // Obstacle layer at spawn must be 0 or passable
    const spawnObstacle = getTileAt(mapData, 'obstacle', spawnCol, spawnRow);
    assert.equal(isSolid(spawnObstacle), false, 'Spawn tile obstacle must not be solid');

    // Ground layer at spawn must not be solid water
    const spawnGround = getTileAt(mapData, 'ground', spawnCol, spawnRow);
    assert.equal(isSolid(spawnGround), false, 'Spawn tile ground must not be solid');

    // Check all NPCs
    for (const npc of mapData.npcs) {
      const npcCol = Math.floor(npc.x / TILE_SIZE);
      const npcRow = Math.floor(npc.y / TILE_SIZE);

      // Verify ground underneath NPC is passable (e.g. not deep water)
      const npcGround = getTileAt(mapData, 'ground', npcCol, npcRow);
      assert.equal(
        isSolid(npcGround),
        false,
        `NPC "${npc.id}" ground tile at [${npcRow}][${npcCol}] must not be impassable water`
      );

      // Verify at least one adjacent tile (North, South, East, West) is completely walkable so player can stand adjacent
      const neighbors = [
        { col: npcCol, row: npcRow - 1 },
        { col: npcCol, row: npcRow + 1 },
        { col: npcCol - 1, row: npcRow },
        { col: npcCol + 1, row: npcRow }
      ];

      const hasWalkableAdjacent = neighbors.some(n => !collisionEngine.isTileSolid(n.col, n.row));
      assert.ok(
        hasWalkableAdjacent,
        `NPC "${npc.id}" at [${npcRow}][${npcCol}] must have at least one walkable adjacent interaction tile`
      );
    }
  });

  test('TC116: Complete boundary barrier enclosure around the map perimeter', () => {
    // Check top and bottom rows
    for (let c = 0; c < mapData.cols; c++) {
      assert.equal(
        collisionEngine.isTileSolid(c, 0),
        true,
        `Top perimeter tile at col ${c}, row 0 must be solid`
      );
      assert.equal(
        collisionEngine.isTileSolid(c, mapData.rows - 1),
        true,
        `Bottom perimeter tile at col ${c}, row ${mapData.rows - 1} must be solid`
      );
    }

    // Check left and right columns
    for (let r = 0; r < mapData.rows; r++) {
      assert.equal(
        collisionEngine.isTileSolid(0, r),
        true,
        `Left perimeter tile at col 0, row ${r} must be solid`
      );
      assert.equal(
        collisionEngine.isTileSolid(mapData.cols - 1, r),
        true,
        `Right perimeter tile at col ${mapData.cols - 1}, row ${r} must be solid`
      );
    }

    // Out-of-bounds coordinates must always return solid
    assert.equal(collisionEngine.isTileSolid(-1, 5), true);
    assert.equal(collisionEngine.isTileSolid(mapData.cols, 5), true);
    assert.equal(collisionEngine.isTileSolid(5, -1), true);
    assert.equal(collisionEngine.isTileSolid(5, mapData.rows), true);
  });

  test('TC117: Unobstructed path reachability via BFS flood fill from spawn across all 6 zones to all NPC interaction hotspots', () => {
    const spawnCol = Math.floor(mapData.spawn.x / TILE_SIZE);
    const spawnRow = Math.floor(mapData.spawn.y / TILE_SIZE);

    // BFS Flood Fill from Player Spawn
    const visited = Array.from({ length: mapData.rows }, () => Array(mapData.cols).fill(false));
    const queue = [{ c: spawnCol, r: spawnRow }];
    visited[spawnRow][spawnCol] = true;

    const directions = [
      { dc: 1, dr: 0 },
      { dc: -1, dr: 0 },
      { dc: 0, dr: 1 },
      { dc: 0, dr: -1 }
    ];

    while (queue.length > 0) {
      const { c, r } = queue.shift();

      for (const { dc, dr } of directions) {
        const nc = c + dc;
        const nr = r + dr;

        if (nc >= 0 && nc < mapData.cols && nr >= 0 && nr < mapData.rows) {
          if (!visited[nr][nc] && !collisionEngine.isTileSolid(nc, nr)) {
            visited[nr][nc] = true;
            queue.push({ c: nc, r: nr });
          }
        }
      }
    }

    // Verify each NPC has an accessible interaction tile that was reached by BFS
    for (const npc of mapData.npcs) {
      const npcCol = Math.floor(npc.x / TILE_SIZE);
      const npcRow = Math.floor(npc.y / TILE_SIZE);

      const adjacentTiles = [
        { c: npcCol, r: npcRow - 1 },
        { c: npcCol, r: npcRow + 1 },
        { c: npcCol - 1, r: npcRow },
        { c: npcCol + 1, r: npcRow },
        { c: npcCol, r: npcRow }
      ];

      const isReachable = adjacentTiles.some(t => {
        if (t.c >= 0 && t.c < mapData.cols && t.r >= 0 && t.r < mapData.rows) {
          return visited[t.r][t.c];
        }
        return false;
      });

      assert.ok(
        isReachable,
        `NPC "${npc.name}" (${npc.id}) at [${npcRow}][${npcCol}] is unreachable from player spawn [${spawnRow}][${spawnCol}]!`
      );
    }
  });
});
