/**
 * Milestone 2: Vehicle Traffic & Autonomous Car Navigation Unit Tests
 * 
 * Tests vehicle kinematics, waypoint navigation, route looping,
 * forward sensor collision detection, honking alerts, headlight data,
 * exhaust particle emitters, and MapEngine traffic subsystem integration.
 */

import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { VehicleEntity, CarEntity, VEHICLE_TYPES } from '../../src/map/vehicle-entity.js';
import { MapEngine } from '../../src/map/map-engine.js';
import { CollisionEngine } from '../../src/map/collision.js';
import { createDefaultMapData, TRAFFIC_ROUTES } from '../../src/map/map-data.js';

describe('Milestone 2: Vehicle Traffic Subsystem Unit Tests', () => {
  let mapData;
  let collision;

  beforeEach(() => {
    mapData = createDefaultMapData();
    collision = new CollisionEngine(mapData);
  });

  describe('1. Vehicle Initialization & Configuration', () => {
    test('TC-M2-VEH-01: VehicleEntity initializes with default properties and alias export', () => {
      assert.equal(typeof VehicleEntity, 'function');
      assert.equal(VehicleEntity, CarEntity, 'CarEntity must be an alias for VehicleEntity');

      const car = new VehicleEntity({
        id: 'veh_test_1',
        type: 'taxi',
        name: 'Test Taxi',
        x: 500,
        y: 400,
        facing: 'right',
        maxSpeed: 80
      });

      assert.equal(car.id, 'veh_test_1');
      assert.equal(car.type, 'taxi');
      assert.equal(car.name, 'Test Taxi');
      assert.equal(car.x, 500);
      assert.equal(car.y, 400);
      assert.equal(car.facing, 'right');
      assert.equal(car.maxSpeed, 80);
      assert.equal(car.currentSpeed, 0);
      assert.equal(car.isBlocked, false);
      assert.equal(car.honkTimer, 0);
    });

    test('TC-M2-VEH-02: All vehicle archetype dimensions match procedural atlas standards', () => {
      const types = ['compact', 'taxi', 'van', 'sports', 'bus', 'sedan', 'police', 'truck'];

      for (const type of types) {
        const veh = new VehicleEntity({ id: `veh_${type}`, type });
        assert.ok(veh.width >= 32, `Vehicle ${type} width must be >= 32`);
        assert.ok(veh.height >= 24, `Vehicle ${type} height must be >= 24`);
        assert.ok(veh.maxSpeed > 0, `Vehicle ${type} maxSpeed must be > 0`);
      }
    });
  });

  describe('2. Kinematics & Waypoint Navigation', () => {
    test('TC-M2-VEH-03: Vehicle accelerates forward along waypoint path and loops route', () => {
      const route = [
        { x: 100, y: 100, facing: 'right', speed: 100 },
        { x: 200, y: 100, facing: 'right', speed: 100 },
        { x: 200, y: 200, facing: 'down', speed: 80 },
        { x: 100, y: 200, facing: 'left', speed: 80 }
      ];

      const car = new VehicleEntity({
        id: 'veh_patrol',
        type: 'sedan',
        x: 100,
        y: 100,
        waypoints: route,
        startWaypointIndex: 1
      });

      // Update for 0.5s -> should accelerate and move towards (200, 100)
      for (let i = 0; i < 5; i++) {
        car.update(0.1, collision, null, [car], []);
      }

      assert.ok(car.currentSpeed > 0, 'Car should have accelerated');
      assert.ok(car.x > 100, 'Car should have moved towards waypoint 1');
      assert.equal(car.facing, 'right');
    });

    test('TC-M2-VEH-04: Vehicle transitions to next waypoint upon arrival within threshold', () => {
      const route = [
        { x: 100, y: 100 },
        { x: 105, y: 100 },
        { x: 200, y: 100 }
      ];

      const car = new VehicleEntity({
        id: 'veh_short',
        type: 'compact',
        x: 100,
        y: 100,
        waypoints: route,
        startWaypointIndex: 1
      });

      // Update enough to cover 5px
      car.currentSpeed = 50;
      car.update(0.2, collision, null, [car], []);

      assert.equal(car.currentWaypointIndex, 2, 'Car should have advanced to waypoint index 2');
    });
  });

  describe('3. Forward Sensor Collision Avoidance & German Honking', () => {
    test('TC-M2-VEH-05: Forward sensor yields and brakes when approaching player in traffic lane', () => {
      const route = [
        { x: 100, y: 100, facing: 'right', speed: 100 },
        { x: 300, y: 100, facing: 'right', speed: 100 }
      ];

      const car = new VehicleEntity({
        id: 'veh_braking',
        type: 'sports',
        x: 100,
        y: 100,
        waypoints: route,
        startWaypointIndex: 1
      });

      car.currentSpeed = 90;

      // Place player directly in front of vehicle sensor (e.g. at x: 140, y: 100)
      const mockPlayer = {
        x: 140,
        y: 100,
        hitbox: { offsetX: 6, offsetY: 18, width: 20, height: 14 }
      };

      // Update simulation
      car.update(0.1, collision, mockPlayer, [car], []);

      assert.equal(car.isBlocked, true, 'Car should detect obstacle ahead and flag isBlocked');
      assert.ok(car.currentSpeed < 90, 'Car should decelerate/brake when blocked');
    });

    test('TC-M2-VEH-06: Prolonged blockage triggers authentic German honk speech bubble', () => {
      const car = new VehicleEntity({
        id: 'veh_honker',
        type: 'taxi',
        x: 200,
        y: 200,
        facing: 'right'
      });

      const mockLeadVehicle = {
        id: 'veh_lead',
        x: 235,
        y: 200,
        getHitbox: () => ({ x: 235, y: 200, width: 40, height: 26 })
      };

      // Simulate 1.5 seconds of continuous blockage
      for (let i = 0; i < 15; i++) {
        car.update(0.1, collision, null, [car, mockLeadVehicle], []);
      }

      assert.equal(car.isBlocked, true);
      assert.ok(car.honkTimer > 0, 'Honk timer should be active');
      assert.ok(typeof car.honkText === 'string' && car.honkText.length > 0, 'Honk text must be populated');
      const validHonks = ['Hup! Hup!', 'Achtung!', 'Tut-tut!', 'Vorsicht!', 'Platz da!', 'Bitte weiterfahren!'];
      assert.ok(validHonks.includes(car.honkText), `Honk text "${car.honkText}" must be authentic German phrase`);
    });
  });

  describe('4. Headlight Data, Tailpipe Emitter & Hitbox Queries', () => {
    test('TC-M2-VEH-07: getHeadlightData returns directional cone coordinates matching facing', () => {
      const car = new VehicleEntity({
        id: 'veh_lights',
        type: 'bus',
        x: 400,
        y: 300,
        facing: 'right'
      });

      const hlRight = car.getHeadlightData();
      assert.equal(hlRight.facing, 'right');
      assert.ok(hlRight.x > car.x, 'Right headlight source must be in front of car');
      assert.ok(hlRight.radius >= 60, 'Headlight radius must provide adequate visibility cone');

      car.facing = 'down';
      const hlDown = car.getHeadlightData();
      assert.equal(hlDown.facing, 'down');
      assert.ok(hlDown.y > car.y, 'Down headlight source must be below car');
    });

    test('TC-M2-VEH-08: getTailpipePosition calculates rear exhaust emission coordinates', () => {
      const car = new VehicleEntity({
        id: 'veh_exhaust',
        type: 'van',
        x: 500,
        y: 500,
        facing: 'right'
      });

      const pipeRight = car.getTailpipePosition();
      assert.ok(pipeRight.x <= car.x + 8, 'Right facing tailpipe must be near rear (left side) of car');

      car.facing = 'left';
      const pipeLeft = car.getTailpipePosition();
      assert.ok(pipeLeft.x >= car.x + car.width - 8, 'Left facing tailpipe must be near rear (right side) of car');
    });

    test('TC-M2-VEH-09: getHitbox returns tight sub-tile collision boundaries', () => {
      const car = new VehicleEntity({
        id: 'veh_box',
        type: 'police',
        x: 600,
        y: 700
      });

      const hb = car.getHitbox();
      assert.equal(typeof hb.x, 'number');
      assert.equal(typeof hb.y, 'number');
      assert.ok(hb.width > 0 && hb.width <= car.width);
      assert.ok(hb.height > 0 && hb.height <= car.height);
    });
  });

  describe('5. MapEngine Vehicle Traffic Integration', () => {
    test('TC-M2-VEH-10: MapEngine instantiates and manages vehicle traffic entities', () => {
      const engine = new MapEngine();
      const vehicles = engine.getVehicles();

      assert.ok(Array.isArray(vehicles), 'MapEngine.getVehicles() must return an array');
      assert.ok(vehicles.length >= 4, 'MapEngine must load default vehicles on city map');

      for (const v of vehicles) {
        assert.ok(v instanceof VehicleEntity, 'All vehicle items must be VehicleEntity instances');
      }

      // Add dynamic vehicle
      const newCar = engine.addVehicle({
        id: 'veh_custom',
        type: 'truck',
        x: 800,
        y: 896
      });

      assert.ok(engine.getVehicles().includes(newCar));
    });

    test('TC-M2-VEH-11: MapEngine update advances vehicle positions and emits exhaust smoke', () => {
      const engine = new MapEngine();
      const firstCar = engine.getVehicles()[0];
      const initialX = firstCar.x;
      const initialY = firstCar.y;

      // Update engine simulation for 1.0 second
      for (let i = 0; i < 10; i++) {
        engine.update(0.1, { x: 0, y: 0 }, false);
      }

      const moved = (firstCar.x !== initialX || firstCar.y !== initialY);
      assert.ok(moved, 'Vehicles must advance along traffic routes during engine update');
    });
  });
});
