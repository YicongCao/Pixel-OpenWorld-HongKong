import * as T from 'three'
import sheet from '../../assets/blocks/tst-nathan-haiphong/generated/hero/frames.json'
import { type Art, shade } from './art'
import { type Facing, delivery, ground, spawn, trafficLanes, vehicleX } from './walk'
import { showroomLevel } from './showroom'
import { createBus } from './bus'
import { createTaxi } from './taxi'

// Top-left alpha bounds of the adopted NPC atlas (the sheet is not an even grid).
const cuts = [
  [[158,16,153,283],[417,17,138,285],[704,17,153,282],[962,16,162,283]],
  [[133,315,184,295],[397,315,181,295],[685,315,182,296],[949,315,185,295]],
  [[127,633,183,281],[387,633,176,282],[683,633,173,281],[951,633,175,281]],
  [[129,930,191,309],[395,931,186,308],[684,931,188,308],[952,932,186,307]],
]
const heroFrames = sheet.frames.map(({rect: r}) => [r.x, sheet.height - r.y - r.height, r.width, r.height])
const unitPlane = new T.PlaneGeometry()
const facing: Facing[] = ['front', 'right', 'back', 'left']

function actor(scene: T.Object3D, art: Art, row = -1, h = 1.79, floor = ground) {
  const hero = row === -1
  const map = (hero ? art.hero : art.npc).clone()
  const material = new T.MeshLambertMaterial({
    map, alphaTest: 0.5, side: T.DoubleSide, emissive: '#ffffff',
    emissiveMap: map, emissiveIntensity: hero ? 0.42 : 0.18,
  })
  const mesh = new T.Mesh(unitPlane, material)
  mesh.castShadow = mesh.receiveShadow = true
  const contact = new T.Mesh(unitPlane, shade(art.contact))
  contact.rotation.x = -Math.PI / 2
  contact.scale.set(1.37, 0.68, 1)
  scene.add(mesh, contact)
  return (x: number, z: number, dir: Facing, dist: number, moving: boolean) => {
    const first = hero ? facing.indexOf(dir) * 7 : 0
    const stride = hero ? 6 : 4
    const index = moving ? Math.floor(dist / 1.45 * stride) % stride + Number(hero) : 0
    const frames = hero ? heroFrames : cuts[row]
    const [u, v, w, height] = frames[first + index]
    const unit = h / frames[first][3]
    const flip = !hero && dir === 'left'
    const iw = hero ? sheet.width : 1243
    const ih = hero ? sheet.height : 1265
    map.offset.set((u + (flip ? w : 0)) / iw, 1 - (v + height) / ih)
    map.repeat.set((flip ? -w : w) / iw, height / ih)
    mesh.scale.set(w * unit, height * unit, 1)
    mesh.position.set(x, floor + height * unit / 2 + 0.015, z)
    contact.position.set(x, floor + 0.023, z)
  }
}

function vehicle(scene: T.Object3D, art: Art, body: T.Group, x: number, bus: boolean) {
  const axles = (bus ? ['axle0', 'axle1', 'axle2'] : ['frontAxle', 'rearAxle'])
    .map(name => body.getObjectByName(name)!)
  const under = new T.Mesh(unitPlane, shade(art.contact))
  under.rotation.x = -Math.PI / 2
  under.scale.set(bus ? 16 : 7, bus ? 4 : 3.35, 1)
  under.position.y = 0.025
  body.add(under)
  body.position.z = bus ? trafficLanes.bus : trafficLanes.taxi
  scene.add(body)
  return (time: number) => {
    const speed = bus ? 5.5 : 6
    body.position.x = vehicleX(x, speed, time)
    for (const axle of axles) axle.rotation.z = -time * speed / (bus ? 0.49 : 0.32)
  }
}

export function life(scene: T.Object3D, art: Art) {
  const hero = actor(scene, art, -1, 1.9)
  // Display-table customers on the far side of the glass, clear of the stair aisle.
  actor(scene, art, 3, 1.72)(-15.3, -10.22, 'left', 0, false)
  actor(scene, art, 0, 1.67)(-7.56, -10.28, 'right', 0, false)
  actor(scene, art, 2, 1.75, ground + showroomLevel)(-16.8, -10.33, 'right', 0, false)
  const worker = actor(scene, art, 1)
  const parcel = new T.Mesh(new T.BoxGeometry(0.56, 0.43, 0.48), new T.MeshLambertMaterial({ color: '#d19c63' }))
  const tape = new T.Mesh(new T.BoxGeometry(0.09, 0.435, 0.49), new T.MeshLambertMaterial({ color: '#ffe1ad' }))
  parcel.castShadow = true
  parcel.add(tape)
  scene.add(parcel)
  const car = createTaxi()
  const vehicles = [vehicle(scene, art, createBus(), -61, true),
    vehicle(scene, art, car.clone(), -12, false), vehicle(scene, art, car, 32, false)]
  // Side-on passers-by. Enter and leave outside the camera, with a stop by a window.
  const walkers = [
    { row: 0, z: -3.12, start: -13, speed: 1.29, pauseX: -8 },
    { row: 2, z: -1.98, start: 8, speed: -1.05, pauseX: 4 },
    { row: 3, z: -2.64, start: 23, speed: -1.16, pauseX: -12 },
    { row: 2, z: -2.15, start: -29, speed: 1, pauseX: -24 },
    { row: 0, z: -3.12, start: 34, speed: 1.29, pauseX: 42 },
  ].map(p => ({ ...p, draw: actor(scene, art, p.row) }))
  return (time: number, p: ReturnType<typeof spawn>) => {
    hero(p.x, p.z, p.facing, p.distance, p.moving)
    for (const move of vehicles) move(time)
    for (const { draw, z, speed, start, pauseX } of walkers) {
      const s = Math.sign(speed)
      const v = Math.abs(speed)
      const t = (time + (s * start + 72) / v) % (144 / v + 3)
      const arrived = (s * pauseX + 72) / v
      const elapsed = t - Math.min(3, Math.max(0, t - arrived))
      const x = s * (elapsed * v - 72)
      const shift = Math.max(0, 1 - Math.abs(x - p.x) / 1.5) * Math.max(0, 1 - Math.abs(z - p.z))
      const side = z > -2.6 ? -1 : 1
      const dz = side * shift
      draw(x, z + dz, s > 0 ? 'right' : 'left', elapsed * v,
        t < arrived || t > arrived + 3)
    }
    const state = delivery(time)
    worker(state.x, -3.89, state.right ? 'right' : 'left', state.x, state.moving)
    parcel.visible = state.carrying
    parcel.position.set(state.x + 0.38, ground + 0.91, -3.68)
  }
}
