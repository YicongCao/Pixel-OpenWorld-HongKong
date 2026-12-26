import test from 'node:test'
import assert from 'node:assert/strict'
import { bounds, crates, delivery, end, ground, half, junction, route, spawn, stop, trafficLanes, trees, vehicleX, walk, walkable } from '../src/walk.ts'

test('Canton design coordinates and eastbound branch', () => {
  assert.equal(route.length, 6)
  assert.equal(ground, 0.22)
  assert.equal(route[3].z, -19)
  assert.equal(junction, 26.0655)
  assert.equal(trafficLanes.taxi, 6.8)
  assert.equal(trafficLanes.bus, 3)
  assert.ok(trafficLanes.taxi - trafficLanes.bus > 2.5)
})

test('all points in both directions, without teleporting', () => {
  const p = spawn()
  for (const { x, z } of [...route, ...route.toReversed(), spawn()]) {
    const dx = x - p.x, dz = z - p.z
    walk(p, dx, dz, true, Math.hypot(dx, dz) / 4)
    assert.ok(Math.hypot(p.x - x, p.z - z) < 1e-6)
  }
  assert.ok(Math.abs(p.distance - 244.393) < 0.01)
})

test('road, furniture, wall and route bounds cannot be crossed, even on large steps', () => {
  const p = spawn()
  walk(p, 0, 1, true, 2)
  assert.ok(p.z <= -0.52 && p.z > -0.61)
  walk(p, 0, -1, true, 2)
  assert.ok(p.z >= -5.52 && p.z < -5.43)
  assert.ok(!walkable(stop.x, stop.z))
  for (const x of trees) assert.ok(!walkable(x, -0.96))
  assert.ok(walkable(half, -2))
  assert.ok(!walkable(bounds.south + 0.01, -2))
  assert.ok(!walkable(bounds.north - 0.01, -2))
  assert.ok(!walkable(junction, end))
  assert.ok(!walkable(junction + 3.1, -9))
  const q = { ...spawn(), x: trees[0], z: -3 }
  walk(q, 0, 1, true, 1)
  assert.ok(q.z < -1.75)
})

test('diagonal speed, facing and stop', () => {
  const p = spawn()
  walk(p, -1, -1, false, 0.2)
  assert.ok(Math.abs(p.distance - 0.44) < 1e-6)
  assert.equal(p.facing, 'left')
  walk(p, 0, 0, true, 1)
  assert.ok(!p.moving)
  assert.equal(p.facing, 'left')
})

test('delivery has two dwells, a carried leg, and an empty return', () => {
  assert.deepEqual(delivery(0), delivery(14))
  assert.equal(delivery(0).moving, false)
  assert.equal(delivery(0).x, crates[0])
  assert.equal(delivery(7).x, crates[1])
  assert.equal(delivery(13).x, crates[0])
  assert.ok(delivery(3).carrying && delivery(3).moving)
  assert.ok(!delivery(7.1).moving && !delivery(7.1).carrying)
  assert.ok(!delivery(10).right && !delivery(10).carrying)
  assert.ok(Math.abs(vehicleX(-12, 6, 160 / 6) + 12) < 1e-6)
})
