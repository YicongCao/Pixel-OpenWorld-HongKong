import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { createBus, setDoors } from '../src/bus.ts'
import { createKmb, setKmbDoors } from '../src/kmb.ts'

const down = new Vector3(0, -1, 0)
const up = new Vector3(0, 1, 0)
const inward = new Vector3(0, 0, 1)
const cast = (bus, x, y, z, dir, distance = 3) =>
  new Raycaster(new Vector3(x, y, z), dir, 0, distance).intersectObject(bus, true)[0]

for (const [route, create, animate] of [['H2', createBus, setDoors], ['271', createKmb, setKmbDoors]]) {
  test(route + ' kerbside doors fold clear, close, and clamp to the valid range', () => {
    const bus = create()
    bus.updateMatrixWorld(true)
    const frames = bus.getObjectByName('doorFrames')
    const original = frames.instanceMatrix.array.slice()
    for (const opening of [0, 0.5, 1, 2, -1]) {
      animate(bus, opening)
      assert.deepEqual(frames.instanceMatrix.array, bus.getObjectByName('doorWindows').instanceMatrix.array)
      for (const x of [0.64, 4.99]) {
        for (const y of [0.44, 1.29, 2.18]) {
          const hit = cast(bus, x + 0.08, y, -1.48, inward, 1.48)
          assert.equal(!hit, opening > 0, 'door at X=' + x)
          if (opening >= 1) {
            for (const dx of [-0.33, 0.33]) assert(!cast(bus, x + dx, y, -1.48, inward, 1.48))
          }
        }
      }
    }
    assert.deepEqual(frames.instanceMatrix.array, original)
  })

  test(route + ' decks, stairs, door landings and four window seats have real support', () => {
    const bus = create()
    animate(bus, 1)
    bus.updateMatrixWorld(true)
    function check(x, y, z) {
      const floor = cast(bus, x, y + 0.075, z, down, 0.09)
      assert(floor && Math.abs(floor.point.y - y) < 0.012, 'missing floor at ' + [x,y,z])
      const hit = cast(bus, x, y + 0.015, z, up, 1.885)
      assert(!hit, 'headroom at ' + [x,y,z] + ' blocked by ' + hit?.object.name)
    }
    for (const z of [-0.2, 0, 0.2]) {
      for (let x = 0.64; x < 5.1; x += 0.15) check(x, 0.36, z)
      for (let x = -4.4; x < 4.9; x += 0.15) check(x, 2.46, z)
    }
    for (const x of [4.99, 0.64]) check(x, 0.36, -1.18)
    for (const z of [0.31, 0.53, 0.73]) {
      check(3.08, 0.36, z)
      check(0.29, 2.46, z)
    }
    for (let i = 0; i < 11; i++) {
      check(3 - (i + 0.5) * 2.65 / 11, 0.36 + (i + 1) * 2.1 / 11, 0.73)
    }
    for (const x of [-2.2, 4.4]) for (const z of [-0.83, 0.83]) {
      const seat = cast(bus, x, 3.8, z, down)
      assert.equal(seat?.object.name, 'Upper seats')
      assert(Math.abs(seat.point.y - 2.91) < 0.001)
      assert.equal(cast(bus, x, 3.8, z, up)?.object.name, route === '271' || x > 0 ? 'canopy' : undefined)
    }
  })
}
