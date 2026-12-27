import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { createBus, setDoors } from '../src/bus.ts'
import { airportDisplay } from '../src/airportCoach.ts'
import { createKmb, setKmbDoors } from '../src/kmb.ts'

const down = new Vector3(0, -1, 0)
const up = new Vector3(0, 1, 0)
const inward = new Vector3(0, 0, 1)
const cast = (bus, x, y, z, dir, distance = 3) =>
  new Raycaster(new Vector3(x, y, z), dir, 0, distance).intersectObject(bus, true)[0]

for (const [route, create, animate] of [
  ['H2', createBus, setDoors], ['271', createKmb, setKmbDoors], ['A21', () => createBus('A21'), setDoors],
]) {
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
      assert.equal(cast(bus, x, 3.8, z, up)?.object.name, route !== 'H2' || x > 0 ? 'canopy' : undefined)
    }
  })
}

test('A21 cycles its destination independently of the actual next stop', () => {
  const bus = createBus('A21')
  const inside = bus.getObjectByName('A21 · next stop').material
  const front = bus.getObjectByName('A21 · front LED').material
  assert.equal(front, bus.getObjectByName('A21 · side LED').material)
  assert.equal(inside, bus.getObjectByName('A21 · lower display').material)
  const next = '港珠澳大橋香港口岸'
  airportDisplay(bus, 0, next)
  const first = inside.map, terminus = front.map
  for (const [i, label] of ['紅磡站', '經旺角', '紅磡站', '經尖沙咀', '紅磡站'].entries()) {
    airportDisplay(bus, i * 3, next)
    assert(front.map.name.includes(label))
    assert.equal(first, inside.map)
    assert(inside.map.name.includes(next))
  }
  airportDisplay(bus, 12.5, '青嶼幹線巴士轉乘站')
  assert.equal(terminus, front.map)
  assert(inside.map.name.includes('青嶼幹線'))
})

test('A21 luggage stays out of the aisle, folded doors and downstairs window view', () => {
  const bus = createBus('A21')
  setDoors(bus, 1)
  bus.updateMatrixWorld(true)
  const rack = bus.getObjectByName('A21 · luggage rack and suitcases')
  rack.geometry.computeBoundingBox()
  const {min, max} = rack.geometry.boundingBox
  assert(min.x > 0.64 + 0.54 && max.x < 3.8 - 0.56)
  assert(min.z > -1.19 && max.z < -0.45)
  const eye = new Vector3(3.52, 1.83, -0.48)
  const sight = new Vector3(0, 0, -1).applyAxisAngle(up, 1.13 - Math.PI/2)
  const view = new Raycaster(eye, sight, 0, 1.18).intersectObject(bus, true)
  assert.deepEqual(view.map(hit => hit.object.name), ['Kerbside glass'])
})

test('A21 wipes in the plane of the windscreen and parks dry without obstructing boarding', () => {
  const bus = createBus('A21')
  const blades = [-1, 1].map(s => bus.getObjectByName('A21 · wiper ' + s))
  const drops = bus.getObjectByName('A21 · rain on glass')
  const parked = blades.map(o => o.rotation.x)
  const meshPoint = new Vector3()
  setDoors(bus, 1)
  for (let step = 0; step <= 24; step++) {
    airportDisplay(bus, step / 16, '青嶼幹線巴士轉乘站', true)
    bus.updateMatrixWorld(true)
    assert(drops.visible && drops.geometry.drawRange.count > 0)
    for (const wiper of blades) {
      const vertices = wiper.geometry.attributes.position
      for (let i = 0; i < vertices.count; i++) {
        meshPoint.fromBufferAttribute(vertices, i).applyMatrix4(wiper.matrixWorld)
        const {x, y, z} = meshPoint
        assert(Math.abs(z) < 1.12 && y > 1.1 && y < 2.23)
        const glass = 5.665 - Math.tan(.085) * (y - 1.694)
        assert(x > glass && x < glass + .064)
      }
    }
    if (step === 12) {
      assert(blades.every((o, i) => parked[i] * o.rotation.x < 0))
      for (const x of [4.99, 0.64]) assert(!cast(bus, x, 1.28, -1.48, inward, 1.48))
    }
  }
  airportDisplay(bus, 1.6)
  assert(!drops.visible)
  assert.deepEqual(blades.map(o => o.rotation.x), parked)
})

test('A21 cutaway reveals upper landing while retaining the seats and stairs', () => {
  const bus = createBus('A21')
  const roof = bus.getObjectByName('canopy')
  roof.visible = false
  const visible = new Set()
  bus.traverseVisible(o => visible.add(o.name))
  for (const key of ['Upper seats', 'Stairs', 'Upper left glass']) assert(visible.has(key))
  for (const key of ['Upper right', 'Upper right glass', 'A21 · offside upper trim']) assert(!visible.has(key))
})
