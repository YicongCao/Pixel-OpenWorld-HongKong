import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, Vector3 } from 'three'
import { roadClearance } from './road-clearance.mjs'
import { local, gap } from '../src/road.ts'
import { lines, vehicleAt, afterRun } from '../src/transit.ts'
import { resortWalkable } from '../src/resortLayout.ts'
import { shuttleWalkable } from '../src/resortDriveWalk.ts'
import { circulation, fantasyLoop, resortCab } from '../src/resortCabs.ts'

const step = .028

// Separating axes of both vehicles, including mirrors and enough padding
// for half a sample of longitudinal travel and rotation on the roundabout.
function overlaps(cab, coach) {
  const x = cab.x - coach.x, z = cab.z - coach.z
  if (Math.abs(x) > 11 || Math.abs(z) > 11) return false
  const c = Math.abs(Math.cos(cab.yaw - coach.yaw)), s = Math.abs(Math.sin(cab.yaw - coach.yaw))
  for (const [p, a, b] of [[coach, 6.14 + 2.58*c + 1.3*s, 1.69 + 2.58*s + 1.3*c],
    [cab, 2.58 + 6.14*c + 1.69*s, 1.3 + 6.14*s + 1.69*c]]) {
    if (Math.abs(x*Math.cos(p.yaw) - z*Math.sin(p.yaw)) > a ||
        Math.abs(x*Math.sin(p.yaw) + z*Math.cos(p.yaw)) > b) return false
  }
  return true
}

test('Fantasy Road · all three taxis clear both R8 services over their entire shared cycle', () => {
  const period = lines.r8a.duration
  assert.equal(period, lines.r8b.duration)
  assert(15 * fantasyLoop.end < period)
  // Sample all four passenger legs, including both visits to the same
  // roundabout. Include parked buses but exclude their offstage interval.
  let previous = [0,1,2].map(i => resortCab(-step, i))
  for (let t = 0; t < period; t += step) {
    const cars = [0,1,2].map(i => resortCab(t, i))
    for (const [i, p] of cars.entries()) {
      assert(gap(p, previous[i]) <= step*11.13, 'cab position jumps at ' + t)
      assert(Math.abs(p.meters - previous[i].meters) <= step*11.13)
      assert(gap(p, cars[(i+1)%3]) > 5.5)
    }
    for (const line of ['r8a','r8b']) {
      const coach = vehicleAt(line, t)
      if (!afterRun(coach)) for (const cab of cars) {
        assert(!overlaps(cab, coach), line + ' collision at ' + t + ', s=' + coach.s)
      }
    }
    previous = cars
  }
})

test('Fantasy Road · animated cabs use the service clock even after a replay or clock jump', () => {
  const root = new Group()
  let move
  circulation({ root, animate: fn => { move = fn } })
  const fleet = root.children[0].children
  assert.equal(fleet.length, 3)
  for (const clock of [0, 123, 840, 123, -115, 36000]) {
    move({ clock, time:0, p:{x:-1930, z:5666} })
    for (const [i, car] of fleet.entries()) {
      const expected = resortCab(clock, i)
      assert(gap(car.position, expected) < .001)
      assert(gap(car.position, resortCab(clock + lines.r8b.duration, i)) < .001)
      assert.equal(car.getObjectByName('frontAxle').rotation.z, -expected.meters/.32)
    }
  }
})

test('Fantasy Road · cab envelope clears verges, trees and walking paths in both directions', async () => {
  const clear = await roadClearance(async (scene, art) => {
    const { resort } = await import('../src/resort.ts')
    const { resortDriveRoad } = await import('../src/resortDriveRoad.ts')
    resort(scene, art)
    resortDriveRoad(scene)({x:-1900, z:5660, y:0}, 200)
  }, mesh => {
    for (let p = mesh; p; p = p.parent) {
      if (p.name === 'DIS · Fantasy Road traffic' || p.name.startsWith('Island · people')) return true
    }
    return false
  })
  const body = new Box3(new Vector3(-2.55,.073,-1.17), new Vector3(2.55,1.85,1.17))
  for (let t = 0; t < fantasyLoop.end; t += step) {
    const p = fantasyLoop.sample(t)
    clear(p, body)
    for (const x of [-2.67, 0, 2.67]) for (const z of [-1.38, 0, 1.38]) {
      const q = local(p, x, z)
      assert(!resortWalkable(q.x, q.z) && !shuttleWalkable(q.x, q.z, .22), 'pavement at ' + [q.x,q.z])
    }
  }
})
