# Project: German Learning RPG Dense Object Population & Visual Upgrade

## Architecture
The German Learning RPG employs an HTML5 Canvas 2D engine with a zero-dependency procedural pixel-art asset pipeline. The world is structured across:
- **5-Layer Grid Architecture**:
  - Layer 0 (`ground`): Walkable terrain and flooring (tiles, cobblestone, grass, parquet, marble).
  - Layer 0 Decor (`decorGround`): Non-colliding ground accents (rugs, road markings, manhole covers, dropped leaves).
  - Layer 1 (`obstacle`): Colliding obstacles (walls, solid furniture, counters, tree trunks, fences).
  - Layer 2 (`decor`): Interactive & decorative standing objects (benches, potted plants, chairs, notice boards).
  - Layer 3 (`entities`): Dynamic actors (Player, Story NPCs, Crowd pedestrians, Vehicles) with Y-depth sorting.
  - Layer 4 (`canopy`): Overhead crowns, roof eaves, and awnings drawn above entities.
- **Procedural Pixel-Art Atlas (`src/map/procedural-atlas.js`)**:
  - 1024×1024 Canvas texture atlas generated deterministically at startup with 64-color palette, Bayer dithering, and procedural detail algorithms.
- **2.5D Depth Sorting & Collision (`src/map/map-engine.js`, `src/map/collision.js`)**:
  - Dynamic entities and standing props sorted by ground baseline `depthY = y + height`.
  - Sub-tile footstep AABB collision sliding (`DEFAULT_HITBOX = 20×14 px`) with BFS reachability.
- **Multi-Scene Management (`src/map/scene-manager.js`, `src/map/interior-data.js`, `src/map/map-data.js`)**:
  - 72×56 exterior overworld with 6 distinct districts + 6 enclosed interior maps.

---

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Tree & Foliage Graphics Overhaul | Replace primitive geometric trees with multi-tier dithered organic canopies, textured bark grain, root flares, and multi-tile 64×64/96×96 structures (Oak, Pine, Birch, Apple, Linden) | M1 | ORIGINAL_REQUEST §R2 |
| 2 | Premium Tile & Prop Asset Registry | Register 40+ new semantic tile IDs for interior furniture, store equipment, airport concourse, town hall decor, and urban streetscape | M1 | ORIGINAL_REQUEST §R2 |
| 3 | Procedural Atlas Prop Drawing Routines | Implement crisp pixel-art drawing functions in procedural-atlas.js for all newly registered tiles (counters, displays, electronics, seating, signage) | M1 | ORIGINAL_REQUEST §R2 |
| 4 | Interior Cafe & Bakery Dense Population | Densely decorate Cafe and Bakery with espresso bars, pastry cases, dining tables, cafe booths, chalkboard menus, flour sacks, ovens, and lighting | M2 | ORIGINAL_REQUEST §R1 |
| 5 | Interior Supermarket & Player House Dense Population | Populate Supermarket with shelves, produce stands, Pfandautomat, checkout, and House with bed, nightstands, wardrobe, PC desk, kitchen, and fireplace | M2 | ORIGINAL_REQUEST §R1 |
| 6 | Interior Airport & Rathaus Dense Population | Populate Airport with check-in desks, security scanners, luggage conveyor, departure monitors, seating, and Rathaus with council desks, archives, flags, and seals | M2 | ORIGINAL_REQUEST §R1 |
| 7 | Exterior Zones 1-3 Dense Streetscape | Densely decorate Airport Exterior Plaza, Market Square (stalls, fountains, beer garden), and Old Town (historic lanterns, planters, bike racks) | M3 | ORIGINAL_REQUEST §R1 |
| 8 | Exterior Zones 4-6 Dense Scenery & Nature | Populate Promenade/Pier (benches, boat docks, cafe patio), Homestead (gardens, fences, orchard trees), and Black Forest (dense multi-tile pines, rocks, fallen logs) | M3 | ORIGINAL_REQUEST §R1 |
| 9 | Interaction & German Vocabulary Enrichment | Add inspectable German learning tooltips and interaction points to new prominent furniture and street props | M4 | ORIGINAL_REQUEST §R1 |
| 10 | Depth Sorting & Collision Reachability Audit | Verify exact AABB collision boundaries, drop shadow alignment, and 100% BFS reachability from spawn points to all NPCs and exits | M4 | ORIGINAL_REQUEST §Acceptance Criteria |
| 11 | Comprehensive E2E Testing Suite | Verify 100% test pass rate, 0 console errors, asset rendering integrity, layer consistency, and map traversal across all scenes | M5 | ORIGINAL_REQUEST §Acceptance Criteria |

---

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Asset & Tree Visual Upgrades | Upgrade tree/foliage rendering, register 40+ new tile types, implement procedural pixel-art drawing for all props | none | DONE |
| M2 | Interior Locations Dense Population | Densely populate and decorate all 6 interior buildings (Cafe, Bakery, Supermarket, House, Airport, Rathaus) | M1 | DONE |
| M3 | Exterior Districts Dense Population | Densely populate and landscape all 6 exterior districts (Airport, Market, Old Town, Promenade, Homestead, Forest) | M1 | DONE |
| M4 | Interaction, Depth Sorting & Collision Verification | Wire inspectable props with German vocabulary, verify 2.5D depth sorting, shadow rendering, and collision reachability | M2, M3 | IN_PROGRESS |
| M5 | E2E Testing & Final Verification Gate | Comprehensive multi-tier test execution, browser/headless validation, reachability and visual integrity check | M4 | PLANNED |

---

## Interface Contracts

### Tile Registry Contract (`src/map/tile-registry.js` ↔ `src/map/procedural-atlas.js`)
- Each new tile type is registered in `TILE_TYPES[KEY]` with:
  ```javascript
  {
    id: Number,           // Unique ID (e.g., 270..350)
    key: String,          // Unique semantic key (e.g., 'PROP_ESPRESSO_MACHINE')
    name: String,         // German/English descriptive name (e.g., 'Espressomaschine')
    solid: Boolean,       // Collision flag (true for obstacles, false for decor)
    layer: Number,        // LAYER_INDEX (0: GROUND, 1: OBSTACLE, 2: DECOR, 4: CANOPY)
    color: String,        // Hex color fallback
    width: 32,
    height: 32,
    shadowRadiusX: Number, // Drop shadow horizontal radius (0 for flat floor decor)
    shadowRadiusY: Number, // Drop shadow vertical radius
    lightRadius: Number,   // Optional light halo radius (e.g., 48 for lamps)
    lightColor: String     // Optional light color (e.g., 'rgba(255, 210, 140, 0.4)')
  }
  ```
- `procedural-atlas.js` provides `_drawTile(ctx, id, destX, destY, size)` handling each newly registered tile ID.

### Map Layer Contract (`src/map/map-data.js` & `src/map/interior-data.js` ↔ `src/map/map-engine.js`)
- Each map returns `layers: { ground: [], decorGround: [], obstacle: [], decor: [], canopy: [] }`.
- Array dimensions: `width * height` 1D array with row-major indexing `row * width + col`.
- Layer 1 (`obstacle`) tiles automatically block actor movement via `isTileSolid(col, row)`.
- Layer 2 (`decor`) tiles render with 2.5D depth-sorting at `depthY = (row + 1) * 32`.
- Layer 4 (`canopy`) tiles render on top of entities with transparency support.
- All spawn points, doors, and NPCs MUST remain reachable via 4-directional BFS flood-fill.

---

## Code Layout
- `src/map/tile-registry.js` — Semantic tile definitions, collision attributes, lighting configs, layer mappings.
- `src/map/procedural-atlas.js` — 1024×1024 procedural pixel-art atlas generator, tree rendering, prop rendering routines.
- `src/map/interior-data.js` — Layout generators for all 6 interior buildings with 5-layer grid arrays.
- `src/map/map-data.js` — Layout generator for 72×56 overworld with 6 districts and road/foliage networks.
- `src/map/interaction.js` — Interactive object registry, examine tooltips, German learning dialogues.
- `src/map/map-engine.js` — Multi-pass canvas rendering engine, 2.5D depth-sorting, lighting, particles.
- `src/map/collision.js` — Collision resolution, AABB footstep hitbox, BFS reachability validation.
- `tests/` — Test suites for map generation, tile registry, reachability, depth sorting, and rendering.
