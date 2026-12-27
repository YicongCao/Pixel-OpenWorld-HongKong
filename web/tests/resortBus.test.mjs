import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Raycaster, Scene, Vector3 } from 'three'
import { createBus, setDoors } from '../src/bus.ts'
import { updateResortBus } from '../src/resortBus.ts'
import { r8a, r8b } from '../src/resortDriveService.ts'
import { frontDoor, middleDoor } from '../src/road.ts'
import { aisleFraction, setback } from '../src/shoulder.ts'
import { seats } from '../src/journey.ts'
import { timetable } from '../src/transit.ts'
import { roadClearance } from './road-clearance.mjs'

const ray = (bus, x, y, z, direction, far) =>
  new Raycaster(new Vector3(x, y, z), direction, 0, far).intersectObject(bus, true)[0]
const up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0)
const inward = new Vector3(0, 0, 1)

test('R8 · both directions show R8 externally and the next actual stop inside', () => {
  const bus = createBus('R8')
  const screen = name => bus.getObjectByName('R8 · ' + name).material
  const front = screen('front LED'), side = screen('side LED'), cabin = screen('next stop')
  assert.equal(cabin, screen('lower display'))
  assert.equal(side, screen('rear LED'))
  const original = front.map
  for (const [route, direction, destination] of [[r8a, 1, '青嶼轉車站'], [r8b, -1, '迪士尼樂園']]) {
    for (const stop of route.stops.slice(1)) {
      updateResortBus(bus, 130, stop.name, true, direction)
      for (const led of [front, side]) {
        assert(led.map.name.startsWith('R8 · ' + destination))
        assert(!led.map.name.includes('迪欣湖'))
      }
      const current = cabin.map
      for (const lcd of [cabin, screen('cabin repeater')]) assert(lcd.map.name.includes(stop.name))
      assert(bus.getObjectByName('R8 · rain on glass').visible)
      const blade = bus.getObjectByName('R8 · wiper -1'), angle = blade.rotation.x
      updateResortBus(bus, 131, stop.name, false, direction)
      assert.equal(cabin.map, current)
      assert(!bus.getObjectByName('R8 · rain on glass').visible)
      assert.notEqual(blade.rotation.x, angle)
    }
  }
  updateResortBus(bus, 200, undefined, false, 1)
  assert.equal(front.map, original)
  assert.equal(cabin.map.name, 'R8 · 青嶼轉車站')
})

test('R8 · luggage, bells and LCD clear open doors, passengers and each tread', () => {
  const bus = createBus('R8')
  updateResortBus(bus, .5, '迪欣湖活動中心', true, 1)
  for (const open of [0, 1]) {
    setDoors(bus, open)
    bus.updateMatrixWorld(true)
    for (const door of [frontDoor, middleDoor]) {
      for (const dx of [-.33, .08, .33]) for (const y of [.44, 1.29, 2.18]) {
        assert.equal(!ray(bus, door + dx, y, -1.48, inward, 1.48), !!open)
      }
    }
  }
  function stand(x, y, z) {
    const support = ray(bus, x, y + .08, z, down, .1)
    assert(support && Math.abs(support.point.y - y) < .012, 'no floor at ' + [x, y, z])
    const hit = ray(bus, x, y + .015, z, up, 1.885)
    assert(!hit, hit?.object.name + ' blocks ' + [x, y, z])
  }
  for (const z of [-.2, 0, .2]) {
    for (let x = -1.27; x < 5.1; x += .153) stand(x, .36, z)
    for (let x = -2.2; x < 4.9; x += .239) stand(x, 2.46, z)
  }
  for (const [x, side] of [[-1.27, 1], [-.22, -1]]) {
    for (let z = .24; z <= .84; z += .06) stand(x, .36, z * side)
  }
  for (let i = 0; i < 11; i++) {
    for (const z of [.53, .73, .93]) stand(3 - (i + .5) * 2.65 / 11, .36 + (i + 1) * 2.1 / 11, z)
  }
  for (const {x, z} of seats) {
    const cushion = ray(bus, x, 3.8, z, down, 1)
    assert.equal(cushion?.object.name, 'Upper seats')
    assert(Math.abs(cushion.point.y - 2.91) < .001)
  }
})

test('R8 · shoulder sightlines, window views and the open stair glazing survive repaint', () => {
  const bus = createBus('R8')
  bus.updateMatrixWorld(true)
  for (const {x, z} of seats) {
    const from = new Vector3(x - setback, 4.08, z * aisleFraction)
    const sight = new Vector3(x, 3.75, z).sub(from)
    const hit = new Raycaster(from, sight.clone().normalize(), 0, sight.length()).intersectObject(bus, true)[0]
    assert(!hit, 'shoulder camera blocked by ' + hit?.object.name)
    const forward = x > 0
    const yaw = -Math.PI / 2 - Math.sign(z) * (forward ? .047 : 1.06)
    const axis = new Vector3(0, 0, -1).applyAxisAngle(up, yaw)
    const pane = ray(bus, x + (forward ? .57 : .24), 3.95, z * (forward ? .85 : 1), axis, 1.2)
    assert(pane?.object.material.transparent, 'window blocked by ' + pane?.object.name)
  }
  const lower = new Vector3(0, 0, -1).applyAxisAngle(up, 1.13 - Math.PI/2)
  assert.equal(ray(bus, 3.52, 1.83, -.48, lower, 1.18)?.object.name, 'Kerbside glass')
  assert.equal(ray(bus, 1.62, 2.79, 1.44, inward.clone().negate(), .36)?.object.name, 'Upper right glass')
  bus.getObjectByName('canopy').visible = false
  const visible = new Set()
  bus.traverseVisible(o => visible.add(o.name))
  for (const key of ['Upper right glass', 'R8 · upper stair sash', 'R8 · next stop']) assert(!visible.has(key))
  for (const key of ['Upper seats', 'Stairs', 'Upper left glass']) assert(visible.has(key))
})

test('R8 · both queues and all alighting paths clear shelter benches, railings and stop poles', async () => {
  const actors = new Scene()
  let crowd
  const clear = await roadClearance(async (scene, art) => {
    const { passengers } = await import('../src/passengers.ts')
    const { resort } = await import('../src/resort.ts')
    const { lantauBBI } = await import('../src/lantauBBI.ts')
    const { flyoverDeck } = await import('../src/flyoverDeck.ts')
    const { resortDriveRoad } = await import('../src/resortDriveRoad.ts')
    const { flyoverStops } = await import('../src/flyoverStops.ts')
    resort(scene, art)
    lantauBBI(scene, art)
    flyoverDeck(scene)(r8a.stops[2], 120)
    resortDriveRoad(scene)({...r8b.stops[0], y:0}, 136)
    flyoverStops(scene)(r8a.stops[2], true)
    crowd = passengers(actors, art)
  }, mesh => {
    for (let p = mesh; p; p = p.parent) {
      if (p.name.startsWith('Island · people') || p.name === 'BBI · travellers' || p.name === 'BBI · underpass') return true
    }
    return false
  })
  const body = new Box3(new Vector3(-.18,.1,-.18), new Vector3(.18,1.74,.18))
  const riders = actors.getObjectByName('Bus passengers').children.filter(o => o.name.startsWith('R8'))
  const visited = new Set(), stops = new Set()
  for (let t = 0; t < r8a.duration; t += .117) {
    crowd(t, timetable(t), 0, '', '')
    for (const actor of riders) {
      if (!actor.visible || actor.position.y - actor.scale.y/2 - .015 > .22001) continue
      const {x, z} = actor.position
      const key = actor.name + x.toFixed(3) + '/' + z.toFixed(3)
      if (visited.has(key)) continue
      visited.add(key)
      clear({x, z, y:.22}, body)
      const line = actor.name === 'R8A passenger' ? r8a : r8b
      const index = line.stops.findIndex(s => Math.hypot(x - s.x, z - s.z) < 14)
      assert(index >= 0)
      stops.add(line.code + index)
    }
  }
  assert.equal(stops.size, r8a.stops.length + r8b.stops.length)
})
