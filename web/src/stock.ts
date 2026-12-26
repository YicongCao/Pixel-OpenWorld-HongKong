import * as T from 'three'
import { regulars } from './calendar'
import { actor } from './actor'
import { type Art, Module, shade } from './art'
import { receivingBay } from './manley'
import { ground } from './walk'

// Authored daytime shift. No public-road vehicle, destination or timetable is implied.
// All events are sampled from the same clock, including the return through the stockroom.
const lane = -3.9, bay = -4.92, deck = 0.49
// The opaque strips at z=-8.33 screen the turn before the rear shelving.
const behindCurtain = -8.64
const kraft = '#d29a62', tape = '#faddaa', steel = '#586375'
const colours = ['#ed4e74', '#50c8be', '#ea9e3a']
const mix = T.MathUtils.lerp
const progress = (t: number, start: number, end: number) => T.MathUtils.smoothstep(t, start, end)
const pulse = (t: number, a: number, b: number, c: number, d: number) =>
  progress(t, a, b) - progress(t, c, d)

function staging(scene: T.Object3D, art: Art) {
  const m = new Module(), shadow = shade(art.contact)
  // Both permanent stands fit the existing 1.42 by 0.76 m obstacle footprints.
  for (const x of [1, 6.3]) {
    m.panel(shadow, x, 0.017, bay, 1.88, 0.97, -Math.PI / 2)
    for (const dx of [-0.56, 0, 0.56]) m.box('#87634d', x + dx, 0.073, bay, 0.12, 0.14, 0.69)
    m.box('#bc916a', x, 0.162, bay, 1.38, 0.05, 0.722)
    m.box('#203848', x, 0.337, bay, 1.31, 0.3, 0.672)
    for (let j = 0; j < 14; j++) m.box('#357789', x + j * 0.093 - 0.605, 0.34, bay + 0.338,
      0.03, 0.284, 0.039)
    m.box('#396b78', x, 0.481, bay, 1.37, 0.061, 0.704)
    m.box(tape, x, 0.357, bay + 0.367, 0.29, 0.123, 0.02)
    m.box('#343444', x, 0.358, bay + 0.384, 0.18, 0.043, 0.019)
  }
  m.finish(scene, 'Receiving · stands').position.y = ground
}

function handcart(scene: T.Object3D, art: Art) {
  const m = new Module(), tyre = new Module()
  m.panel(shade(art.contact), 0, 0.017, 0, 1.69, 0.86, -Math.PI / 2)
  m.box('#0d4d64', 0, 0.222, 0, 0.93, 0.097, 0.61)
  m.box(steel, 0, 0.35, 0, 0.78, 0.19, 0.56)
  m.box('#398ca0', 0, deck - 0.039, 0, 0.94, 0.078, 0.628)
  for (const s of [-1, 1]) {
    m.pipe(steel, -0.42, 0.56, s * 0.237, 0.046, 0.695)
    m.box('#f4bb53', 0, 0.45, s * 0.317, 0.56, 0.03, 0.019)
  }
  m.pipe('#2b2430', -0.42, 0.909, 0, 0.071, 0.57, Math.PI / 2)
  const body = m.finish(scene, 'Receiving · handcart')
  tyre.pipe('#282331', 0, 0, 0, 0.212, 0.073, Math.PI / 2)
  tyre.pipe('#a4a1a0', 0, 0, 0, 0.111, 0.081, Math.PI / 2)
  tyre.box('#686571', 0.033, 0, 0, 0.034, 0.025, 0.089)
  const axle = tyre.finish(body, 'Receiving · wheels')
  const wheels = [axle, axle.clone(), axle.clone(), axle.clone()]
  wheels.forEach((w, i) => {
    w.position.set(i % 2 ? 0.32 : -0.32, 0.106, i < 2 ? -0.245 : 0.245)
    body.add(w)
  })
  return (x: number, z: number, yaw: number, visible: boolean) => {
    body.visible = visible
    body.position.set(x, ground, z)
    body.rotation.y = yaw
    for (const w of wheels) w.rotation.z = -(x - z * Math.sin(yaw)) / 0.106
  }
}

function carton(scene: T.Object3D, row: number) {
  const m = new Module()
  m.box('#805137', 0, 0.013, 0, 0.61, 0.024, 0.44)
  for (const sign of [-1, 1]) {
    m.box(kraft, 0, 0.157, sign * 0.218, 0.61, 0.314, 0.018)
    m.box('#ba814b', sign * 0.295, 0.157, 0, 0.019, 0.314, 0.42)
    m.box(tape, 0, 0.157, sign * 0.229, 0.071, 0.313, 0.009)
  }
  m.box('#f9ecd8', -0.156, 0.157, 0.233, 0.197, 0.138, 0.008)
  for (let i = 0; i < 6; i++) m.box('#47323b', -0.226 + 0.022 * i, 0.14, 0.24, 0.011, 0.049, 0.007)
  m.box(colours[row], 0.198, 0.228, 0.233, 0.11, 0.081, 0.012)
  const body = m.finish(scene, 'Receiving · carton ' + row)
  const flaps = [-1, 1].map(sign => {
    const lid = new Module()
    lid.box('#dca56d', -sign * 0.146, 0, 0, 0.292, 0.012, 0.435)
    lid.box(tape, -sign * 0.272, 0.009, 0, 0.036, 0.009, 0.435)
    const pivot = lid.finish(body, 'Lid', sign * 0.294, 0)
    pivot.position.y = 0.315
    return pivot
  })
  return (x: number, z: number, y: number, open: number, flat: number, visible: boolean, yaw: number) => {
    body.visible = visible
    body.position.set(x, y + ground, z)
    body.rotation.y = yaw
    body.scale.y = 1 - 0.93 * flat
    flaps.forEach((lid, i) => { lid.rotation.z = (i ? -1 : 1) * 1.87 * open * (1 - flat) })
  }
}

// Three small trays per carton. Their final locations use the front right shelf's actual pitch.
function tray(scene: T.Object3D, row: number, slot: number) {
  const m = new Module(), count = 3
  m.box('#6c3349', 0, 0.01, 0, 0.522, 0.02, 0.176)
  for (let j = 0; j < count; j++) {
    const dx = (j - 1) * 0.166, h = 0.168 + (j + slot) % 2 * 0.064
    m.box('!' + colours[row], dx, h / 2 + 0.022, 0, 0.132, h, 0.126)
    m.box('!#fff1db', dx, 0.123, 0.067, 0.087, 0.053, 0.014)
    m.box(row === 1 ? '#2a2350' : '!#ffe7ae', dx, h + 0.048, 0, 0.081, 0.055, 0.087)
  }
  return m.finish(scene, 'Sa Sa · tray ' + row + '/' + slot)
}

function orderBag(scene: T.Object3D) {
  const m = new Module()
  m.box('#c42061', 0, 0.198, 0, 0.51, 0.396, 0.26)
  m.box('#f84f93', 0, 0.263, 0.135, 0.49, 0.23, 0.017)
  for (const s of [-1, 1]) m.box('#e8c79f', s * 0.105, 0.461, 0, 0.021, 0.146, 0.029)
  m.box('#f0d3ad', 0, 0.535, 0, 0.227, 0.025, 0.029)
  return m.finish(scene, 'Sa Sa · collection')
}

type Pose = ReturnType<typeof actor>
function drawWorker(pose: Pose, x: number, z: number, left: boolean, moving: boolean, bend: number) {
  pose(x, z, left ? 'left' : 'right', Math.abs(x) + Math.abs(z), moving)
  // A short lean during each transfer, keeping the foot anchor fixed on the pavement.
  const a = bend * (left ? 0.149 : -0.149)
  pose.mesh.rotation.z = a
  pose.mesh.position.x -= Math.sin(a) * pose.mesh.scale.y / 2
  pose.mesh.position.y -= (1 - Math.cos(a)) * pose.mesh.scale.y / 2
}

function courierAt(t: number, u: number) {
  const push = pulse(u, 1.38, 6, 7.81, 12.76)
  const collect = pulse(t, 43, 46.71, 51.55, 53.6)
  const threshold = pulse(t, 51.55, 53.6, 104.39, 106.3)
  const exit = progress(t, 55.1, 61), enter = progress(t, 98.4, 103.25)
  const angle = Math.PI / 2 * (progress(t, 53.6, 55.1) + 2 * progress(t, 68, 90)
    + progress(t, 103.25, 104.39))
  // Swing the nose in before the handle. Keep the worker clear of the public walking lane.
  const x = 1.08 + (t < 42 ? 4.89 * push : 2.02 * collect + 0.97 * threshold) +
    0.387 * pulse(t, 52.3, 53.6, 55.1, 56.1)
  const z = lane - 5.67 * (exit - enter) - 0.806 * Math.sin(angle) * (1 - exit)
  const moving = (t < 42 && (push > 0 && push < 1)) || t > 43 && t < 46.71 ||
    t > 51.55 && t < 61 || t > 98.4 && t < 106.3
  const lift = t < 42 ? pulse(u, 0, 0.46, 0.89, 1.38) + pulse(u, 6, 6.64, 7.28, 7.8) : pulse(t, 106.4, 107, 110.9, 111.6)
  return { x, z, angle, moving, lift, workerX: x - 0.806 * Math.cos(angle) + 0.21 * lift,
    workerZ: z + 0.806 * Math.sin(angle) - 0.22 * lift }
}

// One clerk handles each delivery then packs an order after the display has stood full.
function clerkAt(t: number) {
  if (t < 46) {
    const u = t < 4 ? t : 4 + (t - 4) % 14
    const approach = pulse(u, 4.32, 5.02, 11.91, 12.5)
    const outside = pulse(u, 5.04, 6.46, 10.49, 11.92)
    const pickup = pulse(u, 6.46, 7.69, 9.18, 10.48)
    const fill = t < 14 ? 0 : pulse(u, 13.85, 16.66, 16.74, 17.94)
    return {x: 4.36 - 0.4 * approach + 1.24 * pickup + 1.29 * fill, z: -6.46 + 1.39 * outside,
      left: u < 6.46 || u > 9.14 && u < 13.85 || u > 16.7,
      moving: u > 4.32 && u < 7.69 || u > 9.18 && u < 12.5 || fill > 0,
      bend: pulse(u, 7.72, 8.25, 8.74, 9.14) + pulse(u, 12.45, 12.95, 13.45, 13.88)}
  }
  const returns = pulse(t, 47, 47.72, 53.69, 54.3)
  const outside = pulse(t, 47.72, 49.4, 52, 53.69)
  const picking = t >= 74 && t < 92 ? pulse((t - 74) % 6, 0, 1.62, 3.46, 5.83) : 0
  const backroom = pulse(t, 92.15, 94.21, 99.4, 101.93)
  const depth = pulse(t, 94.22, 96.06, 97.54, 99.39)
  return {x: 4.36 - 0.4 * returns + 1.2 * picking - 2.36 * backroom,
    z: -6.46 + 1.84 * outside - 1.91 * depth,
    left: t < 52 || t >= 74 && (t - 74) % 6 >= 3.5 && t < 92 || t >= 92 && t < 97.54,
    moving: returns > 0 && returns < 1 || outside > 0 && outside < 1 ||
      picking > 0 && picking < 1 || backroom > 0 && backroom < 1 || depth > 0 && depth < 1,
    bend: pulse(t, 49.44, 50, 50.87, 51.33)}
}

export function stock(scene: T.Object3D, art: Art) {
  const root = new T.Group()
  root.name = 'Manley House · daytime deliveries'
  scene.add(root)
  staging(root, art)
  const cart = handcart(root, art), doors = receivingBay(root)
  const porter=actor(root,art,1),clerk=actor(root,art,3,1.71)
  const bag = orderBag(root)
  const cartons = colours.map((_, i) => carton(root, i))
  const shelves = colours.map((_, i) => [0, 1, 2].map(j => tray(root, i, j)))

  return (time: number,city=time,hour=14) => {
    const onShift=(i:number)=>hour>=regulars[i].start&&hour<regulars[i].end
    porter.shift(onShift(1)?1:2)
    clerk.shift(onShift(0)?3:0)
    const t = T.MathUtils.euclideanModulo(time, 112), u = t % 14
    const c = courierAt(t, u), s = clerkAt(t)
    if (t===68) {
      const inspect=(city-68)%24
      s.x+=1.02*pulse(inspect,2,4,8,10)
      s.moving=inspect>2&&inspect<4 || inspect>8&&inspect<10
      s.bend=pulse(inspect,5,6,6.5,7.5)
      s.left=inspect>8
    }
    const active = t < 42
    const shopDoor = active ? pulse(u, 4.24, 5.02, 11.93, 12.63) : pulse(t, 46.92, 47.71, 53.7, 54.57)
    doors(pulse(t, 55.3, 56.1, 58.73, 59.5) + pulse(t, 98.8, 99.5, 102.46, 103.13), shopDoor)
    cart(c.x, c.z, c.angle, c.z > behindCurtain)
    if (c.workerZ <= behindCurtain) porter.hide()
    else drawWorker(porter, c.workerX, c.workerZ, active ? u > 7.8 && u < 13.59 :
      t > 51.55 && t < 62 || t > 104.38 && t < 106.3, c.moving, c.lift)
    drawWorker(clerk, s.x, s.z, s.left, s.moving, s.bend)

    const pack = progress(t, 73.2, 74), carried = progress(t, 91.4, 92.19)
    bag.visible = pack > 0 && t < 96.7
    bag.scale.y = Math.max(0.01, pack)
    // Clear the front edge of the bench before lowering the bag.
    bag.position.set(mix(3.98, s.x - 0.33, carried), ground + 0.75 - 0.39 * progress(carried, 0.61, 1),
      mix(-7.39, s.z + 0.07, carried))

    let stocked = 0, boxes = 0
    for (let i = 0; i < 3; i++) {
      const age = t - i * 14
      const lift = progress(age, 0, 1.36), setDown = progress(age, 6.04, 7.69)
      const take = progress(age, 7.88, 9.04), lay = progress(age, 11.92, 12.68)
      const open = progress(age, 12.68, 13.61), flat = progress(age, 17.24, 17.94)
      const stacked = 0.513 + (2 - i) * 0.339
      let x = mix(mix(1, c.x, lift), 5.99, setDown)
      let y = mix(mix(stacked, deck, lift), 0.513, setDown) +
        0.32 * Math.sin(Math.PI * lift) + 0.24 * Math.sin(Math.PI * setDown)
      let z = mix(mix(bay, c.z, lift), bay, setDown)
      if (age >= 7.88) {
        const hand = 0.356 * (1 - progress(age, 8.88, 10.14))
        x = mix(mix(5.99, s.x + hand, take), 3.98, lay)
        y = mix(mix(0.513, 0.761, take), 0.754 + 0.025 * i, lay)
        z = mix(mix(bay, s.z + 0.105, take), -7.39, lay)
      }
      if (t >= 46) {
        // The clerk returns the flattened stack to the same handcart.
        const pickUp = progress(t, 46.19, 47.06), putBack = progress(t, 49.47, 51.44)
        // Lift straight off the bench until the clerk is centred in the doorway.
        x = mix(mix(3.98, Math.min(3.98, s.x) - 0.274 * progress(t, 48.52, 49.39), pickUp), c.x, putBack)
        y = mix(0.754 + 0.13 * Math.sin(Math.PI * pickUp), deck, putBack) + 0.025 * i
        z = mix(mix(-7.39, s.z + 0.119, pickUp), c.z, putBack)
      }
      const next = t >= 97.1
      if (next) {
        // The next load comes out through the curtained stockroom before the clock wraps.
        const start = 106.31 + (2 - i) * 1.47
        const unload = progress(t, start, start + 1.4)
        x = mix(c.x, 1, unload)
        y = mix(deck + i * 0.339, stacked, unload) + 0.37 * Math.sin(Math.PI * unload)
        z = mix(c.z, bay, unload)
      }
      const visible = (t < 60 || next) && c.z > behindCurtain
      cartons[i](x, z, y, next ? 0 : open, next ? 0 : flat, visible, t >= 51.44 ? c.angle : 0)
      if (visible && (next || age < 12.68)) boxes++

      // The same three trays travel from the open carton to the shelf and later into the bag.
      const order = t - 74 - i * 6
      if (age >= 17.18 && order < 2.01) stocked++
      for (let j = 0; j < 3; j++) {
        const obj = shelves[i][j]
        const placed = progress(age, 13.74 + j * 0.87, 15.43 + j * 0.87)
        const taken = progress(order, 2.01 + (2 - j) * 0.89, 3.84 + (2 - j) * 0.89)
        obj.visible = age > 13.56 && taken < 1
        if (!obj.visible) continue
        // Move out in front of the stile, across the display, then over
        // the brass lip and down onto the shelf. Reverse for collection.
        const show = placed - taken
        const slide = T.MathUtils.clamp((show - 0.14) / 0.68, 0, 1)
        const lift = progress(show, 0, 0.64)
        obj.scale.set(0.81 + 0.19 * show, 0.36 + 0.64 * show, 1)
        obj.position.set(mix(3.98, 4.83 + j * 0.566, slide),
          mix(ground + 0.879, 1.102 + i * 0.45, lift) - 0.041 * progress(show, 0.95, 1),
          -7.39 + 0.756 * progress(show, 0, 0.195) - 0.354 * progress(show, 0.82, 1))
      }
    }

    const phase = active ?
      u >= 12.68 ? 'unpack' : t >= 14 && u < 3.18 ? 'stocking' :
        u < 1.38 ? 'loading' : u < 6 ? 'pushing' : u < 7.81 ? 'unloading' : 'receiving'
      : t < 45.18 ? 'stocking' : t < 53.6 ? 'recycling' : t < 61 ? 'returning' :
        t < 74 ? 'display' : t < 97.1 ? 'packing' : 'arriving'
    return { deliveryX: c.workerX, deliveryPhase: active ? u : 14, stocked, boxes, phase }
  }
}
