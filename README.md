# 🏰 Sprachheld — 2D German Learning RPG (CEFR A1)

> An educational, immersive 2D life-simulation RPG designed for learning **CEFR A1 German** through exploration, authentic bilingual dialogue, interactive vocabulary examine points, and turn-based language combat.

---

## 🌟 Key Features

- 🏙️ **2D Open-World City ("Sprachburg")**:
  - Explorable 72×56 tile overworld with 6 distinct districts (*Residential Homestead, Forest Trail, Airport Terminal, Historic Old Town, Market Plaza, Café Promenade*).
  - High-performance, zero-dependency 1024×1024 procedural pixel-art atlas generator with 64-color palette and Bayer dithering.
- 🚪 **Seamless Multi-Scene Interior Transitions**:
  - 6 fully furnished indoor locations: *Player Apartment, Airport Customs Terminal, Bäckerei, Café Sonnenschein, Supermarkt / General Store, and Rathaus (Town Hall)*.
  - Accurate spawn/return coordinate tracking across door transitions.
- 🚗 **Lively Traffic & Pedestrian Simulation**:
  - Autonomous vehicle system with forward raycasting collision avoidance and headlights.
  - Interactive crowd pedestrians that grant coins and XP upon greeting.
- ⚔️ **Turn-Based Language Combat**:
  - Engage in realistic CEFR A1 scenario battles (*Airport Customs, Finding Directions, Ordering at Café*).
  - Answer vocabulary and grammar challenges to deplete enemy shields and earn gold coins.
- 🛋️ **Apartment Customization & Economy**:
  - Spend earned coins at Hans's Shop to buy furniture (*Beds, Desks, Plants, Lamps, Wall Art*).
  - Fully customizable 5-slot player bedroom with persistent state.
- 🔍 **Interactive German Prop Vocabulary**:
  - 80+ inspectable world objects with German gender color-coding (*der/die/das*), example sentences, and grammar tips.
- 🔊 **Bilingual Speech Synthesis**:
  - Built-in German text-to-speech audio for dialogue and vocabulary pronunciation.

---

## 🏗️ Project Architecture & Directory Structure

```
.
├── data/
│   └── german_a1_content.json      # Complete A1 vocabulary, scenarios, grammar & dialogue DB
├── src/
│   ├── data/
│   │   └── content-loader.js       # Asynchronous content loading & schema validation
│   ├── engine/
│   │   ├── game-engine.js          # Core coordinator: state, player, inventory, economy
│   │   ├── player.js               # Player profile, stats, XP, level, coordinates
│   │   ├── combat.js               # Turn-based combat engine with shield mechanics
│   │   ├── room.js                 # 5-slot apartment furniture placement
│   │   └── shop.js                 # Item catalog, inventory purchase validation
│   ├── map/
│   │   ├── map-engine.js           # 6-layer 2.5D Canvas renderer, depth sorting, lighting halos
│   │   ├── camera.js               # Smooth lerp camera tracking with boundary clamping
│   │   ├── collision.js            # Sub-tile footstep AABB box collision & reachability
│   │   ├── scene-manager.js        # Multi-scene loading & return coordinate preservation
│   │   ├── procedural-atlas.js     # 1024x1024 programmatic pixel-art texture atlas
│   │   ├── tile-registry.js        # Tile definitions, solidity, and dimension metadata
│   │   ├── map-data.js             # Exterior city layout & district definitions
│   │   ├── interior-data.js        # Interior layouts for 6 indoor buildings
│   │   ├── npc-entity.js           # Quest NPC entities & animated walk cycles
│   │   ├── crowd-entity.js         # Pedestrian crowd simulation
│   │   ├── vehicle-entity.js       # Vehicle entities & raycasting AI
│   │   └── interaction.js          # Examine points, gender colors & vocabulary popups
│   ├── storage/
│   │   ├── local-storage.js        # Browser LocalStorage adapter with backup recovery
│   │   ├── memory-storage.js       # In-memory storage adapter for tests
│   │   └── storage-adapter.js      # Storage interface contract
│   └── ui/
│       ├── app.js                  # Main Application controller & screen routing
│       ├── map-view.js             # 2D Canvas Map controller, input & dialogue modals
│       ├── combat-view.js          # Turn-based battle arena interface
│       ├── room-view.js            # Apartment decoration UI
│       ├── shop-view.js            # Furniture store UI
│       └── audio.js                # Web Audio sound effects & German speech synthesis
├── styles/
│   ├── main.css                    # Design system, HUD, responsive grid & typography
│   ├── map.css                     # 2D Map viewport, D-pad, and dialogue modal styling
│   ├── combat.css                  # Combat arena shield bars & choice card styles
│   ├── room.css                    # Apartment customization grid styling
│   └── shop.css                    # Shop cards & coin counters
├── tests/
│   ├── helpers/                    # Mock Canvas2D context & test harnesses
│   ├── tier1-content/              # Schema validation & content DB tests
│   ├── tier2-engine/               # Core engine, procedural atlas, depth & vehicle tests
│   ├── tier3-integration/          # MapView lifecycle, dialogue & sprint mechanics tests
│   └── tier4-e2e/                  # End-to-end player journeys & storage resilience tests
├── index.html                      # Single-page application entry shell
├── server.js                       # Lightweight zero-dependency static HTTP server
├── package.json                    # Project metadata & npm test/start scripts
└── .gitignore                      # Git ignore rules for node_modules, keys & caches
```

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: `v20.0.0` or higher (No external npm packages required — 100% zero dependency!)

### 2. Running the Game
```bash
# Start the local development server
npm start
```
Open your browser and navigate to:
👉 **`http://localhost:8080`**

### 3. Running Automated Tests
The project features a comprehensive test suite (566 tests) covering all game mechanics:
```bash
npm test
```

---

## 🎮 Controls

| Action | Keyboard | Touch / Mobile |
| :--- | :--- | :--- |
| **Movement** | `W`, `A`, `S`, `D` or Arrow Keys | On-Screen Virtual D-Pad / Click-to-Move |
| **Sprint (Run)** | Hold `Shift` | Tap `🏃` Sprint Toggle Button |
| **Interact / Talk** | `E` / `Space` / `Enter` | Tap `E` / Click NPC or Prop |
| **Quick Nav** | Tab shortcuts on top HUD | Navigation buttons |

---

## 📄 License
MIT License.
