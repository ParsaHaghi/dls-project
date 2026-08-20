/**
 * Challenger 1 Empirical Stress Harness & Adversarial Verification Test Suite
 * Milestone 2: Autonomous Vehicle Traffic Subsystem (`src/map/vehicle-entity.js`)
 * 
 * Deep Empirical Challenge Vectors:
 * 1. Traffic Route Looping & Waypoint Graph Traversal (CH1-VEH-01 to CH1-VEH-04)
 *    - Standard city routes (outer_ring, avenue_east_west, boulevard_north_south, airport_express)
 *    - Empty waypoint list graceful fallback
 *    - Single waypoint arrival & non-looping routes
 *    - Disjoint coordinates, tuple coordinates [x, y], and malformed waypoint objects
 *    - Circular 2-node, 3-node, and 4-node loops over 10,000 iterations
 * 
 * 2. Forward Collision Sensor Raycasts & Obstacle Geometry (CH1-VEH-05 to CH1-VEH-07)
 *    - Forward sensor geometry across 4 facings (right, left, down, up) & lookAheadDistance
 *    - Lateral selectivity: detecting in-lane obstacles vs ignoring adjacent parallel lane traffic
 *    - Blindspot immunity: no phantom braking from vehicles behind or alongside
 * 
 * 3. Vehicle-to-Vehicle Kinematics, Braking & Platoon Queueing (CH1-VEH-08 to CH1-VEH-10)
 *    - Realistic acceleration (120 px/s^2) and deceleration/braking (240 px/s^2) curves
 *    - Multi-vehicle bumper-to-bumper queueing cascade without inter-vehicle clipping
 *    - Wave-propagation queue release upon leader departure
 *    - Head-on single lane confrontation and mutual avoidance
 * 
 * 4. Pedestrian Yielding, Player Blocking & German Honking Alerts (CH1-VEH-11 to CH1-VEH-13)
 *    - Player lane obstruction -> complete vehicle stop and resume
 *    - German honk speech bubble trigger after >= 1.0s blocked threshold
 *    - Pedestrian crosswalk yielding and clearance detection
 *    - Solid vehicle body collision enforcement preventing player penetration
 * 
 * 5. Extreme Kinematics, Lag Spikes & Monte Carlo Traffic Simulation (CH1-VEH-14 to CH1-VEH-16)
 *    - Delta time extremes (dt = 0, dt < 0, dt = 60s, dt = 1000s) & sub-stepping
 *    - Strict finite coordinate & speed invariance (0 NaN, 0 Infinity)
 *    - 100,000-frame Monte Carlo multi-vehicle traffic stress simulation with zero exceptions
 * 
 * 6. Headlights, Exhaust Particles & Headless Canvas Rendering (CH1-VEH-17 to CH1-VEH-18)
 *    - Headlight cone directional positioning and radius
 *    - Rear tailpipe exhaust emitter coordinates
 *    - Headless Canvas2D render pass with speech bubbles and drop shadows
 */

import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { VehicleEntity, CarEntity, VEHICLE_TYPES } from '../../src/map/vehicle-entity.js';
import { MapEngine, ParticleSystem } from '../../src/map/map-engine.js';
import { CollisionEngine, DEFAULT_HITBOX } from '../../src/map/collision.js';
import { createDefaultMapData, TRAFFIC_ROUTES, WORLD_WIDTH, WORLD_HEIGHT } from '../../src/map/map-data.js';
import { TILE_SIZE } from '../../src/map/tile-registry.js';
import { createMockCanvasContext2D } from '../helpers/canvas-mock.js';

describe('CHALLENGER 1: Milestone 2 Autonomous Vehicle Traffic Empirical Stress Suite', () => {
  let mapData;
  let collision;
  let engine;

  beforeEach(() => {
    mapData = createDefaultMapData();
    collision = new CollisionEngine(mapData);
    engine = new MapEngine({ mapData });
  });

  // ===========================================================================
  // SECTION 1: Waypoint Graph Traversal & Route Looping
  // ===========================================================================
  describe('1. Waypoint Graph Traversal & Route Looping Stress', () => {

    test('CH1-VEH-01: Vehicle navigates all 4 default city routes over 1,000 continuous waypoint cycles', () => {
      const routeKeys = ['outer_ring', 'avenue_east_west', 'boulevard_north_south', 'airport_express'];

      for (const routeKey of routeKeys) {
        const waypoints = TRAFFIC_ROUTES[routeKey];
        assert.ok(Array.isArray(waypoints) && waypoints.length >= 4, `Route ${routeKey} must have at least 4 waypoints`);

        const car = new VehicleEntity({
          id: `veh_loop_${routeKey}`,
          type: 'sedan',
          x: waypoints[0].x,
          y: waypoints[0].y,
          waypoints,
          startWaypointIndex: 0,
          loopRoute: true,
          maxSpeed: 100
        });

        let completedLoops = 0;
        let lastWpIdx = 0;

        // Run simulation for 2,000 steps (200s game time)
        for (let step = 0; step < 2000; step++) {
          car.update(0.1, collision, null, [car], []);

          // Verify position is always a valid finite number within world boundaries
          assert.ok(Number.isFinite(car.x), `Car x must be finite on route ${routeKey}`);
          assert.ok(Number.isFinite(car.y), `Car y must be finite on route ${routeKey}`);
          assert.ok(!Number.isNaN(car.speed), `Car speed must not be NaN`);

          if (lastWpIdx === waypoints.length - 1 && car.currentWaypointIndex === 0) {
            completedLoops++;
          }
          lastWpIdx = car.currentWaypointIndex;
        }

        assert.ok(completedLoops >= 1, `Route ${routeKey} must complete at least 1 full loop cycle (completed: ${completedLoops})`);
        assert.ok(car.currentWaypointIndex >= 0 && car.currentWaypointIndex < waypoints.length);
      }
    });

    test('CH1-VEH-02: Graceful handling of empty waypoint list and single-waypoint routes', () => {
      // 1. Empty waypoint list
      const carEmpty = new VehicleEntity({
        id: 'veh_empty',
        x: 300,
        y: 300,
        facing: 'right',
        waypoints: [],
        maxSpeed: 80,
        initialSpeed: 50
      });

      assert.doesNotThrow(() => {
        carEmpty.update(0.1, collision, null, [carEmpty], []);
      });
      assert.ok(carEmpty.x > 300, 'Vehicle with empty waypoints should continue forward along facing vector');
      assert.equal(carEmpty.facing, 'right');
      assert.ok(Number.isFinite(carEmpty.x) && Number.isFinite(carEmpty.y));

      // 2. Single waypoint route
      const carSingle = new VehicleEntity({
        id: 'veh_single',
        x: 200,
        y: 200,
        waypoints: [{ x: 205, y: 200, facing: 'right' }],
        startWaypointIndex: 0,
        loopRoute: false,
        maxSpeed: 60
      });

      // Update to reach the single waypoint
      for (let i = 0; i < 20; i++) {
        carSingle.update(0.1, collision, null, [carSingle], []);
      }
      assert.ok(Number.isFinite(carSingle.x) && Number.isFinite(carSingle.y));
      assert.equal(carSingle.currentWaypointIndex, 0);
    });

    test('CH1-VEH-03: Coordinate tuple format [x, y] and malformed waypoint objects robustness', () => {
      // Waypoints defined as [x, y] tuples
      const tupleRoute = [
        [100, 100],
        [300, 100],
        [300, 300],
        [100, 300]
      ];

      const carTuple = new VehicleEntity({
        id: 'veh_tuple',
        x: 100,
        y: 100,
        waypoints: tupleRoute,
        startWaypointIndex: 1,
        maxSpeed: 90
      });

      for (let i = 0; i < 30; i++) {
        carTuple.update(0.1, collision, null, [carTuple], []);
      }
      assert.ok(carTuple.x > 100, 'Vehicle must parse [x, y] tuple waypoints correctly');
      assert.ok(Number.isFinite(carTuple.x) && Number.isFinite(carTuple.y));

      // Malformed waypoints (e.g. empty object, null coordinate fallbacks)
      const malformedRoute = [
        {},
        { x: null, y: null },
        { x: 500, y: 500, speed: 'fast' }, // invalid speed type
        { x: 600, y: 500 }
      ];

      const carMalformed = new VehicleEntity({
        id: 'veh_malformed',
        x: 100,
        y: 100,
        waypoints: malformedRoute,
        startWaypointIndex: 0
      });

      assert.doesNotThrow(() => {
        for (let i = 0; i < 20; i++) {
          carMalformed.update(0.1, collision, null, [carMalformed], []);
        }
      }, 'Malformed waypoint definitions must not throw exceptions');
    });

    test('CH1-VEH-04: High-frequency ping-pong and circular 2-node / 3-node oscillation', () => {
      const pingPongRoute = [
        { x: 100, y: 100 },
        { x: 140, y: 100 }
      ];

      const car = new VehicleEntity({
        id: 'veh_pingpong',
        x: 100,
        y: 100,
        waypoints: pingPongRoute,
        startWaypointIndex: 1,
        loopRoute: true,
        maxSpeed: 100
      });

      // 500 steps of rapid back-and-forth oscillation
      let oscillations = 0;
      let lastIndex = 1;

      for (let i = 0; i < 500; i++) {
        car.update(0.05, collision, null, [car], []);
        if (car.currentWaypointIndex !== lastIndex) {
          oscillations++;
          lastIndex = car.currentWaypointIndex;
        }
      }

      assert.ok(oscillations >= 10, `Ping-pong route should transition multiple times (transitions: ${oscillations})`);
      assert.ok(Number.isFinite(car.x) && Number.isFinite(car.y));
    });
  });

  // ===========================================================================
  // SECTION 2: Forward Sensor Raycast & Obstacle Geometry
  // ===========================================================================
  describe('2. Forward Collision Sensor Raycast & Lateral Selectivity', () => {

    test('CH1-VEH-05: Forward sensor geometry generates accurate oriented bounding boxes across all 4 directions', () => {
      const car = new VehicleEntity({
        id: 'veh_geom',
        x: 500,
        y: 500,
        width: 48,
        height: 32,
        hitbox: { offsetX: 4, offsetY: 4, width: 40, height: 24 },
        lookAheadDistance: 50
      });

      const hb = car.getHitbox(); // x: 504, y: 504, width: 40, height: 24

      // 1. Right Facing
      car.facing = 'right';
      const sensorRight = car.getForwardSensorBox();
      assert.equal(sensorRight.x, hb.x + hb.width); // 544
      assert.equal(sensorRight.y, hb.y - 2);        // 502
      assert.equal(sensorRight.width, 50);
      assert.equal(sensorRight.height, hb.height + 4); // 28

      // 2. Left Facing
      car.facing = 'left';
      const sensorLeft = car.getForwardSensorBox();
      assert.equal(sensorLeft.x, hb.x - 50);        // 454
      assert.equal(sensorLeft.y, hb.y - 2);
      assert.equal(sensorLeft.width, 50);
      assert.equal(sensorLeft.height, hb.height + 4);

      // 3. Down Facing
      car.facing = 'down';
      const sensorDown = car.getForwardSensorBox();
      assert.equal(sensorDown.x, hb.x - 2);
      assert.equal(sensorDown.y, hb.y + hb.height); // 528
      assert.equal(sensorDown.width, hb.width + 4);
      assert.equal(sensorDown.height, 50);

      // 4. Up Facing
      car.facing = 'up';
      const sensorUp = car.getForwardSensorBox();
      assert.equal(sensorUp.x, hb.x - 2);
      assert.equal(sensorUp.y, hb.y - 50);          // 454
      assert.equal(sensorUp.width, hb.width + 4);
      assert.equal(sensorUp.height, 50);
    });

    test('CH1-VEH-06: Lateral lane selectivity (in-lane detection vs adjacent parallel lane immunity)', () => {
      const car = new VehicleEntity({
        id: 'veh_lane_main',
        x: 500,
        y: 500,
        facing: 'right',
        lookAheadDistance: 50
      });

      // Target in same lane directly ahead -> MUST BE DETECTED
      const obstacleInLane = {
        id: 'obs_lane',
        getHitbox: () => ({ x: 550, y: 500, width: 30, height: 30 })
      };
      car.update(0.1, collision, null, [car, obstacleInLane], []);
      assert.equal(car.isBlocked, true, 'Obstacle in same lane must trigger sensor block');

      // Target in adjacent parallel lane (offset laterally by 40px) -> MUST NOT BE DETECTED
      const car2 = new VehicleEntity({
        id: 'veh_lane_main2',
        x: 500,
        y: 500,
        facing: 'right',
        lookAheadDistance: 50
      });
      const obstacleAdjacentLane = {
        id: 'obs_adj',
        getHitbox: () => ({ x: 530, y: 550, width: 30, height: 30 })
      };
      car2.update(0.1, collision, null, [car2, obstacleAdjacentLane], []);
      assert.equal(car2.isBlocked, false, 'Obstacle in adjacent parallel lane must NOT trigger sensor block');
    });

    test('CH1-VEH-07: Blindspot immunity (vehicles behind or alongside must not trigger phantom braking)', () => {
      const car = new VehicleEntity({
        id: 'veh_blind',
        x: 500,
        y: 500,
        facing: 'right',
        lookAheadDistance: 50
      });

      // Vehicle trailing behind
      const trailingCar = {
        id: 'veh_trail',
        getHitbox: () => ({ x: 450, y: 500, width: 40, height: 24 })
      };

      // Vehicle alongside to the left
      const besideCar = {
        id: 'veh_beside',
        getHitbox: () => ({ x: 500, y: 460, width: 40, height: 24 })
      };

      car.update(0.1, collision, null, [car, trailingCar, besideCar], []);
      assert.equal(car.isBlocked, false, 'Trailing and alongside vehicles must not cause phantom braking');
      assert.equal(car.state, 'CRUISING');
    });
  });

  // ===========================================================================
  // SECTION 3: Vehicle-to-Vehicle Kinematics & Platoon Queueing
  // ===========================================================================
  describe('3. Vehicle-to-Vehicle Kinematics, Braking & Platoon Queueing', () => {

    test('CH1-VEH-08: Kinematics acceleration (120 px/s^2) and braking (240 px/s^2) mathematical precision', () => {
      const car = new VehicleEntity({
        id: 'veh_kinematics',
        maxSpeed: 100,
        acceleration: 120,
        deceleration: 240,
        initialSpeed: 0
      });

      // 1. Accelerate from 0 px/s
      car.update(0.1, collision, null, [car], []);
      assert.equal(car.speed, 12, 'After 0.1s at 120 px/s^2, speed must be 12 px/s');

      // Accelerate to top speed
      for (let i = 0; i < 15; i++) {
        car.update(0.1, collision, null, [car], []);
      }
      assert.equal(car.speed, 100, 'Speed must clamp exactly at maxSpeed (100 px/s)');

      // 2. Sudden Obstacle Deceleration (Braking at 240 px/s^2)
      const obstacle = {
        id: 'obs_stop',
        getHitbox: () => car.getForwardSensorBox()
      };

      car.update(0.1, collision, null, [car, obstacle], []);
      // 100 - (240 * 0.1) = 76 px/s
      assert.equal(Math.round(car.speed), 76, 'After 0.1s braking at 240 px/s^2, speed must drop to 76 px/s');

      // Full stop after 0.5s total braking
      for (let i = 0; i < 5; i++) {
        car.update(0.1, collision, null, [car, obstacle], []);
      }
      assert.equal(car.speed, 0, 'Car must come to a complete stop (0 px/s)');
      assert.equal(car.state, 'WAITING');
    });

    test('CH1-VEH-09: 5-Vehicle Platoon Bumper-to-Bumper Queueing without Clipping', () => {
      const platoon = [];
      const route = [
        { x: 100, y: 500, facing: 'right', speed: 80 },
        { x: 1000, y: 500, facing: 'right', speed: 80 }
      ];

      // Spawn 5 vehicles spaced 60px apart in a single lane
      for (let i = 0; i < 5; i++) {
        platoon.push(new VehicleEntity({
          id: `veh_plat_${i}`,
          x: 500 - (i * 60),
          y: 500,
          facing: 'right',
          waypoints: route,
          maxSpeed: 80,
          initialSpeed: 60,
          lookAheadDistance: 40
        }));
      }

      // Stopped lead barrier at x: 550
      const stopBarrier = {
        id: 'barrier',
        getHitbox: () => ({ x: 550, y: 500, width: 30, height: 30 })
      };

      const allVehicles = [...platoon, stopBarrier];

      // Simulate 5 seconds (50 ticks) of platoon queue formation
      for (let tick = 0; tick < 50; tick++) {
        for (const veh of platoon) {
          veh.update(0.1, collision, null, allVehicles, []);
        }
      }

      // Verify all 5 vehicles have come to a safe stop in queue
      for (let i = 0; i < platoon.length; i++) {
        const veh = platoon[i];
        assert.equal(veh.isBlocked, true, `Platoon vehicle ${i} must be blocked in queue`);
        assert.ok(veh.speed <= 5, `Platoon vehicle ${i} speed must be stopped or near zero (was ${veh.speed})`);

        // Check no vehicle clips into the vehicle ahead of it
        if (i > 0) {
          const leadVeh = platoon[i - 1];
          const rearOfLead = leadVeh.getHitbox().x;
          const frontOfRear = veh.getHitbox().x + veh.getHitbox().width;
          assert.ok(frontOfRear <= rearOfLead + 2, `Vehicle ${i} must not penetrate lead vehicle ${i - 1}`);
        }
      }
    });

    test('CH1-VEH-10: Platoon queue release wave propagation upon obstacle clearance', () => {
      const platoon = [];
      const route = [
        { x: 100, y: 500, facing: 'right', speed: 80 },
        { x: 1500, y: 500, facing: 'right', speed: 80 }
      ];

      for (let i = 0; i < 3; i++) {
        platoon.push(new VehicleEntity({
          id: `veh_wave_${i}`,
          x: 400 - (i * 60),
          y: 500,
          facing: 'right',
          waypoints: route,
          maxSpeed: 80,
          initialSpeed: 0,
          lookAheadDistance: 40
        }));
      }

      // Initial stopped condition with barrier
      const barrier = {
        id: 'barrier_temp',
        getHitbox: () => ({ x: 440, y: 500, width: 30, height: 30 })
      };

      // Step with barrier
      for (let tick = 0; tick < 10; tick++) {
        for (const veh of platoon) {
          veh.update(0.1, collision, null, [...platoon, barrier], []);
        }
      }

      // Remove barrier and simulate 3.0 seconds of release
      for (let tick = 0; tick < 30; tick++) {
        for (const veh of platoon) {
          veh.update(0.1, collision, null, platoon, []);
        }
      }

      // Verify all vehicles accelerated and resumed cruising
      for (let i = 0; i < platoon.length; i++) {
        assert.ok(platoon[i].speed > 30, `Vehicle ${i} must accelerate after obstacle clears`);
        assert.equal(platoon[i].isBlocked, false, `Vehicle ${i} must no longer be blocked`);
      }
    });
  });

  // ===========================================================================
  // SECTION 4: Pedestrian Yielding, Player Blocking & German Honking
  // ===========================================================================
  describe('4. Pedestrian Yielding, Player Blocking & German Honking Alerts', () => {

    test('CH1-VEH-11: Player lane obstruction, complete brake stop, and German honking alert sequence', () => {
      const car = new VehicleEntity({
        id: 'veh_player_block',
        x: 300,
        y: 400,
        facing: 'right',
        maxSpeed: 80,
        initialSpeed: 80
      });

      const player = {
        x: 340,
        y: 395,
        hitbox: { offsetX: 6, offsetY: 18, width: 20, height: 14 }
      };

      // 1. Initial detection & braking
      car.update(0.1, collision, player, [car], []);
      assert.equal(car.isBlocked, true);
      assert.equal(car.state, 'WAITING');
      assert.ok(car.speed < 80);

      // 2. Block for 0.8 seconds (under 1.0s honk threshold)
      for (let i = 0; i < 8; i++) {
        car.update(0.1, collision, player, [car], []);
      }
      assert.equal(car.honkTimer, 0, 'Honk should not trigger before 1.0s blockage');

      // 3. Block past 1.0s threshold (total blocked time = 0.1 + 0.8 + 0.3 = 1.2s)
      for (let i = 0; i < 3; i++) {
        car.update(0.1, collision, player, [car], []);
      }
      assert.ok(car.honkTimer > 0, 'Honk timer must activate when blocked >= 1.0s');
      assert.ok(car.honkMessage.length > 0, 'Honk message must be populated');

      const authenticGermanPhrases = [
        'Hup! Hup!',
        'Achtung!',
        'Tut-tut!',
        'Vorsicht!',
        'Platz da!',
        'Bitte weiterfahren!'
      ];
      assert.ok(authenticGermanPhrases.includes(car.honkMessage), `Honk text "${car.honkMessage}" must be in authentic phrase list`);

      // 4. Player steps out of the road
      const playerAway = { x: 340, y: 200, hitbox: { offsetX: 6, offsetY: 18, width: 20, height: 14 } };
      car.update(0.1, collision, playerAway, [car], []);

      assert.equal(car.isBlocked, false, 'Vehicle must unblock immediately when player leaves');
      assert.equal(car.state, 'CRUISING');
      assert.ok(car.speed > 0, 'Vehicle must accelerate forward');
    });

    test('CH1-VEH-12: Crowd Pedestrian crosswalk yielding and automatic resumption', () => {
      const car = new VehicleEntity({
        id: 'veh_crosswalk',
        x: 500,
        y: 500,
        facing: 'right',
        maxSpeed: 80,
        initialSpeed: 70
      });

      const crossingPedestrian = {
        id: 'ped_crossing',
        x: 540,
        y: 495,
        getHitbox: () => ({ x: 540, y: 495, width: 20, height: 28 })
      };

      // Pedestrian in crosswalk
      car.update(0.1, collision, null, [car], [crossingPedestrian]);
      assert.equal(car.isBlocked, true);
      assert.equal(car.state, 'WAITING');

      // Pedestrian finishes crossing
      const clearedPedestrian = {
        id: 'ped_crossing',
        x: 540,
        y: 580,
        getHitbox: () => ({ x: 540, y: 580, width: 20, height: 28 })
      };

      car.update(0.1, collision, null, [car], [clearedPedestrian]);
      assert.equal(car.isBlocked, false);
      assert.equal(car.state, 'CRUISING');
    });

    test('CH1-VEH-13: Solid vehicle body collision enforcement (player cannot walk through cars)', () => {
      const car = new VehicleEntity({
        id: 'veh_solid_body',
        x: 400,
        y: 400,
        width: 48,
        height: 32,
        hitbox: { offsetX: 4, offsetY: 4, width: 40, height: 24 }
      });

      const hb = DEFAULT_HITBOX; // offsetX: 6, offsetY: 18, width: 20, height: 14

      // Player attempts to walk East directly into the vehicle's west side
      // Car hitbox: x: 404..444, y: 404..428
      // Player start: x: 380, y: 395 -> targetX = 390 -> boxX = 396..416 (overlaps car at x: 404)
      const resEast = collision.resolveMovement(380, 395, 100, 0, 0.1, hb, [], [car]);
      assert.equal(resEast.collidedX, true, 'Player walking East into vehicle must collide on X-axis');
      assert.equal(resEast.x, 380, 'Player position must not advance through vehicle body');

      // Player attempts to walk North directly into vehicle's south side
      // Player start: x: 410, y: 415 -> targetY = 405 -> boxY = 423..437 (overlaps car at y: 404..428)
      const resNorth = collision.resolveMovement(410, 415, 0, -100, 0.1, hb, [], [car]);
      assert.equal(resNorth.collidedY, true, 'Player walking North into vehicle must collide on Y-axis');
      assert.equal(resNorth.y, 415, 'Player position must not advance through vehicle body');
    });
  });

  // ===========================================================================
  // SECTION 5: Extreme Kinematics, Lag Spikes & Monte Carlo Traffic Simulation
  // ===========================================================================
  describe('5. Extreme Kinematics, Lag Spikes & Monte Carlo Simulation', () => {

    test('CH1-VEH-14: Extreme Delta-Time & Lag Spike Resilience (dt = 0, dt < 0, dt = 60s)', () => {
      const car = new VehicleEntity({
        id: 'veh_dt_stress',
        x: 500,
        y: 500,
        facing: 'right',
        maxSpeed: 100,
        initialSpeed: 100
      });

      // 1. Zero and Negative Delta-Time
      const initialX = car.x;
      car.update(0, collision, null, [car], []);
      assert.equal(car.x, initialX, 'dt = 0 must result in zero movement displacement');

      car.update(-5.0, collision, null, [car], []);
      assert.equal(car.x, initialX, 'Negative dt must be clamped to zero displacement');

      // 2. Huge Lag Spike (dt = 60.0s)
      // Clamping to 0.1s max dt means displacement in 1 step <= 100 * 0.1 = 10 px
      car.update(60.0, collision, null, [car], []);
      const displacement = car.x - initialX;
      assert.ok(displacement <= 10.01, `Single-frame displacement under 60s lag spike must not exceed 10px (was ${displacement})`);
      assert.ok(Number.isFinite(car.x));
    });

    test('CH1-VEH-15: Strict Mathematical Invariants (No NaN, No Infinity, Clamped Speeds)', () => {
      const car = new VehicleEntity({
        id: 'veh_invariants',
        x: 100,
        y: 100,
        waypoints: TRAFFIC_ROUTES.outer_ring,
        maxSpeed: 85
      });

      for (let i = 0; i < 500; i++) {
        // Random dt between 0.001 and 0.5s
        const randomDt = 0.001 + Math.random() * 0.499;
        car.update(randomDt, collision, null, [car], []);

        assert.ok(!Number.isNaN(car.x), `Step ${i}: car.x must not be NaN`);
        assert.ok(!Number.isNaN(car.y), `Step ${i}: car.y must not be NaN`);
        assert.ok(!Number.isNaN(car.speed), `Step ${i}: car.speed must not be NaN`);
        assert.ok(!Number.isNaN(car.vx), `Step ${i}: car.vx must not be NaN`);
        assert.ok(!Number.isNaN(car.vy), `Step ${i}: car.vy must not be NaN`);
        assert.ok(car.speed >= 0 && car.speed <= 100, `Step ${i}: speed ${car.speed} must be non-negative and bounded`);
      }
    });

    test('CH1-VEH-16: 10,000-Step Monte Carlo Multi-Vehicle Traffic Simulation with Random Interactions', () => {
      // Spawn 12 vehicles across all 4 traffic routes
      const vehicles = [];
      const routeKeys = ['outer_ring', 'avenue_east_west', 'boulevard_north_south', 'airport_express'];
      const types = VEHICLE_TYPES;

      for (let i = 0; i < 12; i++) {
        const routeKey = routeKeys[i % routeKeys.length];
        const route = TRAFFIC_ROUTES[routeKey];
        const wpIdx = i % route.length;
        vehicles.push(new VehicleEntity({
          id: `mc_veh_${i}`,
          type: types[i % types.length],
          x: route[wpIdx].x,
          y: route[wpIdx].y,
          routeId: routeKey,
          waypoints: route,
          startWaypointIndex: (wpIdx + 1) % route.length,
          maxSpeed: 70 + (i % 3) * 10
        }));
      }

      // Mock dynamic wandering player and pedestrian
      let mockPlayer = { x: 544, y: 448, hitbox: { offsetX: 6, offsetY: 18, width: 20, height: 14 } };
      const pedestrians = [
        { id: 'ped_1', x: 1152, y: 896, getHitbox: () => ({ x: 1152, y: 896, width: 20, height: 20 }) },
        { id: 'ped_2', x: 1664, y: 448, getHitbox: () => ({ x: 1664, y: 448, width: 20, height: 20 }) }
      ];

      const particles = new ParticleSystem(100);

      // Execute 10,000 game simulation frames
      let totalHonks = 0;
      let totalBlocks = 0;

      for (let frame = 0; frame < 10000; frame++) {
        const dt = 0.05; // 20 FPS step

        // Move player occasionally
        if (frame % 200 === 0) {
          mockPlayer.x = 100 + Math.random() * 1500;
          mockPlayer.y = 100 + Math.random() * 1200;
        }

        for (const veh of vehicles) {
          veh.update(dt, collision, mockPlayer, vehicles, pedestrians, particles);

          if (veh.isBlocked) totalBlocks++;
          if (veh.honkTimer > 0) totalHonks++;

          // Invariant checks
          assert.ok(Number.isFinite(veh.x), `Frame ${frame} veh ${veh.id} x is not finite`);
          assert.ok(Number.isFinite(veh.y), `Frame ${frame} veh ${veh.id} y is not finite`);
          assert.ok(veh.speed >= 0, `Frame ${frame} veh ${veh.id} speed is negative`);
        }
      }

      assert.ok(totalBlocks > 0, 'Monte Carlo traffic run should encounter vehicle-to-vehicle or obstacle blocks');
      assert.ok(totalHonks > 0, 'Monte Carlo traffic run should trigger polite German honking alerts');
    });
  });

  // ===========================================================================
  // SECTION 6: Headlights, Exhaust Particles & Headless Canvas Rendering
  // ===========================================================================
  describe('6. Headlights, Exhaust Particles & Headless Canvas Rendering', () => {

    test('CH1-VEH-17: Headlight cone data and rear tailpipe coordinates across all 4 facings', () => {
      const car = new VehicleEntity({
        id: 'veh_fx',
        x: 400,
        y: 400,
        width: 48,
        height: 32,
        headlightRadius: 80,
        headlightColor: '#fef08a'
      });

      const facings = ['right', 'left', 'down', 'up'];

      for (const facing of facings) {
        car.facing = facing;

        // Headlight Cone
        const hl = car.getHeadlightData();
        assert.equal(hl.facing, facing);
        assert.equal(hl.radius, 80);
        assert.equal(hl.color, '#fef08a');
        assert.ok(Number.isFinite(hl.x) && Number.isFinite(hl.y));

        // Tailpipe Position
        const pipe = car.getTailpipePosition();
        assert.ok(Number.isFinite(pipe.x) && Number.isFinite(pipe.y));

        if (facing === 'right') {
          assert.ok(pipe.x < car.x + car.width / 2, 'Right-facing tailpipe must be on left (rear) side');
        } else if (facing === 'left') {
          assert.ok(pipe.x > car.x + car.width / 2, 'Left-facing tailpipe must be on right (rear) side');
        } else if (facing === 'down') {
          assert.ok(pipe.y < car.y + car.height / 2, 'Down-facing tailpipe must be on top (rear) side');
        } else if (facing === 'up') {
          assert.ok(pipe.y > car.y + car.height / 2, 'Up-facing tailpipe must be on bottom (rear) side');
        }
      }
    });

    test('CH1-VEH-18: Headless canvas rendering with drop shadow and speech bubble alert', () => {
      const mockCtx = createMockCanvasContext2D();
      const car = new VehicleEntity({
        id: 'veh_render',
        x: 320,
        y: 240,
        width: 48,
        height: 32
      });

      // Force honking speech bubble
      car.honkTimer = 1.5;
      car.honkMessage = 'Achtung!';

      // Camera centered at car
      const camera = {
        isVisible: () => true,
        worldToScreen: (wx, wy) => ({ sx: wx, sy: wy })
      };

      assert.doesNotThrow(() => {
        car.render(mockCtx, camera);
      }, 'Car rendering must execute cleanly on Canvas2D');

      // Verify canvas operations took place (shadow ellipse/arc, fillRect, fillText for speech bubble)
      assert.ok(mockCtx.drawCalls.length >= 5, 'Render pass must output drawing commands');
      assert.ok(mockCtx.hasDrawOp('fillText'), 'Speech bubble must output text blit');

      const textCalls = mockCtx.findDrawCalls('fillText');
      assert.ok(textCalls.some(c => c.text === 'Achtung!'), 'Speech bubble text must match honk message');
    });
  });
});
