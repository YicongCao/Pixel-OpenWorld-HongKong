import * as T from 'three'
import { type Art, Module, paint, print, seeded, shade } from './art'
import { obstacles } from './avenueLayout'
import { lamp, railing } from './furniture'
import { crossings, gateway, kmbPeking, peking, xiqu } from './transit'
import { ground as g } from './walk'

const steel = '#919fa2', dark = '#303942', white = '#dfddd0', amber = '#efb530'
const branch = new T.CylinderGeometry(0.31, 0.5, 1, 8)
const bud = new T.IcosahedronGeometry(0.5)
const pot = new T.CylinderGeometry(0.5, 0.37, 1, 12)
const disk = new T.CylinderGeometry(0.5, 0.5, 1, 28)
const pi = Math.PI

// Use the archived pixel canopy on intersecting planes, with a real tapered trunk,
// forks, tree grate and two-sided cutouts for viewing from a passing upper deck.
export function vegetation(art: Art) {
  const map = art.items.clone()
  map.repeat.set(657 / 1330, 569 / 1182)
  map.offset.set(41 / 1330, 1 - 618 / 1182)
  const leaves = new T.MeshLambertMaterial({ map, alphaTest: 0.51, side: T.DoubleSide })
  const shadow = shade(art.contact)
  function tree(m: Module, x: number, z: number, seed: number) {
    const rand = seeded(seed)
    const scale = 0.69 + rand() * 0.24
    const y = g + 6.35 + rand() * 1.31
    m.box('#353637', x, g + 0.013, z, 1.11, 0.039, 0.89)
    for (let j = -5; j <= 5; j++) m.box('#6a6255', x + 0.1 * j, g + 0.044, z, 0.045, 0.028, 0.87)
    m.panel(shadow, x, g + 0.066, z, 3.78, 1.66, -pi / 2)
    m.add(branch, '#6f4c32', x, (g + y) / 2, z, 0.39, y - g, 0.39)
    for (const sign of [-1, 1]) {
      const h = y - 1.29 + 0.23 * sign
      m.add(branch, '#684631', x + sign * 0.52, h, z, 0.2, 2.61, 0.2, 0, 0, -sign * 0.44)
      m.panel(leaves, x + sign * scale * 1.09, y - 0.37, z - 0.23, 3.39 * scale, 3.27 * scale,
        0.07, sign * -0.59)
    }
    m.panel(leaves, x, y + 0.18, z + 0.09, scale * 4.76, scale * 4.15, -0.13, 0.18)
    m.panel(leaves, x, y + 0.43, z, scale * 4.18, scale * 3.59, -1.19)
    m.panel(leaves, x, y - 0.12, z, scale * 3.03, scale * 3.34, 0.24, 1.32)
  }
  function flowers(m: Module, x: number, z: number, seed: number) {
    const rand = seeded(seed), tint = rand() > 0.55 ? '#8d4838' : '#8f8577'
    m.panel(shadow, x, g + 0.023, z, 1.78, 1.17, -pi / 2)
    m.add(pot, tint, x, g + 0.31, z, 0.79, 0.62, 0.79)
    m.pipe('#ceab86', x, g + 0.56, z, 0.83, 0.105)
    m.pipe('#504038', x, g + 0.621, z, 0.71, 0.045)
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, h = 0.86 + rand() * 0.42
      const dx = Math.sin(a), dz = Math.cos(a)
      m.add(bud, ['#285c3a', '#558140', '#99a74b'][i % 3], x + dx * 0.22, g + h - 0.13,
        z + dz * 0.22, 0.35, h - 0.47, 0.24, 0.51, a)
      if (i % 2) m.add(bud, i % 3 ? '#ea7374' : '#fbaf78', x + dx * 0.29, g + h + 0.13, z + dz * 0.29,
        0.171, 0.143, 0.182)
    }
  }
  return { tree, flowers }
}

// WestK's Jan 2025 guide shows a green canopy by Victoria Towers and yellow-framed
// route panels by the school. The shelter and H2 boarding areas are separate.
// https://webmedia.westkowloon.hk/documents/BFA-route-11-Austin-Road-TC-tagged.pdf#page=1
export function shelter(m: Module, x: number, z: number) {
  const green = '#396b60'
  m.box('#6c9580', x, g + 2.78, z + 0.32, 5.32, 0.164, 1.86, -0.041)
  m.box(green, x, g + 2.77, z + 1.23, 5.36, 0.248, 0.12)
  m.box('#abbea0', x, g + 2.871, z + 1.29, 5.33, 0.027, 0.024)
  for (const s of [-1, 0, 1]) {
    const dx = x + s * 2.43
    m.box(green, dx, g + 1.33, z - 0.29, 0.107, 2.66, 0.13)
    m.box(dark, dx, g + 0.106, z - 0.29, 0.198, 0.212, 0.192)
    m.box(steel, dx, g + 2.397, z + 0.13, 0.073, 1.02, 0.088, 1.05)
    m.box(green, dx, g + 2.625, z + 0.31, 0.12, 0.101, 1.72)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) m.box('#668979', x + s * 1.19, g + 0.49, z + i * 0.168,
      2.23, 0.086, 0.139)
    for (const dx of [-0.81, 0.81]) {
      m.box(dark, x + s * 1.19 + dx, g + 0.236, z + 0.16, 0.1, 0.47, 0.39)
      m.box(green, x + s * 1.19 + dx, g + 0.67, z + 0.17, 0.07, 0.28, 0.092)
    }
  }
}

function letter(c: CanvasRenderingContext2D, s: string, y: number, size: number, w = 228) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold ' + size + 'px Arial, "PingFang HK", sans-serif'
  c.fillText(s, 128, y, w)
}

export function stopPole(m: Module, x: number, z: number, worldX: number, target?: typeof xiqu, road = ['廣東道','Canton Road'], service='') {
  // Match the archived door anchors, not a heading or the order of the stops.
  const station = target ?? [xiqu, peking, kmbPeking].reduce((a, b) =>
    Math.abs(a.x - worldX) < Math.abs(b.x - worldX) ? a : b)
  const kmb = station === kmbPeking || service==='2'
  const frame = kmb ? '#a81f32' : '#eea921', face = kmb ? '#ba1b30' : '#124683'
  m.pipe(dark, x, g + 0.074, z, 0.25, 0.148)
  m.pipe(steel, x, g + 1.61, z, 0.107, 3.22)
  for (const y of [0.31, 0.83, 2.32, 2.52]) m.pipe(dark, x, g + y, z, 0.139, 0.093)
  if (kmb) {
    for (const [colour, r, d] of [[dark, 1.1, 0.1], [white, 1.065, 0.153], [face, 1.015, 0.187]] as const) {
      m.add(disk, colour, x, g + 3.08, z + d, r, 0.063, r, pi / 2)
    }
  } else {
    m.box(dark, x, g + 3, z + 0.091, 0.91, 0.82, 0.127)
    m.box(amber, x, g + 3, z + 0.18, 0.883, 0.793, 0.064)
  }
  const logo = print(paint(256, 202, c => {
    c.fillStyle = kmb ? '#fffbed' : '#183f78'
    letter(c, kmb ? '九巴' : '城巴', 58, 105)
    letter(c, kmb ? 'KMB' : 'Citybus', 155, kmb ? 85 : 71)
    if (!kmb) {
      c.fillStyle = '#d5412c'
      c.fillRect(0, 193, 256, 8)
    }
  }))
  m.panel(logo, x, g + (kmb ? 3.08 : 3), z + 0.229, 0.785, 0.621)
  m.box(frame, x, g + 1.677, z + 0.103, 0.784, 1.413, 0.19)
  m.box(steel, x, g + 1.677, z + 0.2, 0.717, 1.342, 0.035)
  m.box(frame, x, g + 2.43, z + 0.117, 0.878, 0.092, 0.43)
  for (const s of [-1, 1]) {
    m.box(frame, x + s * 0.373, g + 1.69, z + 0.188, 0.053, 1.4, 0.11)
    for (const y of [1.01, 2.34]) m.pipe(dark, x + s * 0.372, g + y, z + 0.222, 0.046, 0.063, pi / 2)
  }
  // Only route and stop identities from the archive. No inferred departures or fares.
  const sheet = print(paint(256, 480, c => {
    c.fillStyle = '#fff6de'
    c.fillRect(0, 0, 256, 480)
    c.fillStyle = '#24283a'
    letter(c, station.name, 55, 75)
    letter(c, station.en, 113, 38)
    c.fillStyle = face
    c.fillRect(0, 153, 256, 192)
    c.fillStyle = kmb ? '#fff9ef' : '#ffd54a'
    letter(c, service || (kmb ? '271' : 'H2'), 253, 166)
    c.fillStyle = '#303443'
    letter(c, road[0], 385, 51)
    letter(c, road[1], 442, 32)
  }))
  m.panel(sheet, x, g + 1.676, z + 0.228, 0.684, 1.292)
}

// The two signal states share geometry. Paint the small LED figures once rather than
// creating an object per lamp or per pixel. Dark lenses remain visible when unlit.
function signalFace(walk: boolean, vehicle: boolean) {
  return paint(72, vehicle ? 216 : 144, c => {
    const lens = (y: number, colour: string) => {
      c.fillStyle = colour
      c.beginPath()
      c.arc(36, y, 32, 0, pi * 2)
      c.fill()
    }
    if (vehicle) {
      lens(36, walk ? '#ff342e' : '#42212b')
      lens(108, '#463728')
      lens(180, walk ? '#133f38' : '#34fca2')
      return
    }
    for (const green of [false, true]) {
      const y = green ? 108 : 36
      lens(y, '#10191d')
      const figure = green ? [
        '     ## ', '     ## ', '   ###  ', '  ####  ', ' ## # # ', ' #  #  #',
        '    #   ', '   ###  ', '   # #  ', '  #   # ', ' #    # ', '##    ##',
      ] : [
        '   ##   ', '   ##   ', '  ####  ', ' ###### ', ' # ## # ', ' # ## # ',
        ' # ## # ', '   ##   ', '   ##   ', '   ##   ', '   ##   ', '  ####  ',
      ]
      c.fillStyle = green ? (walk ? '#4bff90' : '#193831') : (walk ? '#3b202b' : '#ff3e38')
      figure.forEach((line, j) => {
        for (let i = 0; i < 8; i++) if (line[i] === '#') c.fillRect(16 + i * 5, y - 27 + j * 4.5, 5, 5)
      })
    }
  })
}

// Yellow stripes and paired studs follow the Hong Kong green-man crossing type.
// https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_2_for_pedestrians/using_green_man_crossings_/
// The locations come from tour-v1, dimensions and simplified phasing are staged.
function crossing(scene: T.Object3D, center: number, people: T.Texture[], cars: T.Texture[]) {
  const m = new Module()
  const pedestrian = print(people[0]), vehicle = print(cars[0])
  for (const [worldX, z] of obstacles) {
    if ((z !== -0.54 && z !== 12.34) || Math.abs(worldX - center) > 4) continue
    const east = z < 0, side = east ? 1 : -1, x = worldX - center
    m.pipe(dark, x, g + 0.076, z, 0.291, 0.152)
    m.pipe('#818a89', x, g + 1.96, z, 0.138, 3.92)
    for (const h of [0.63, 1.22, 2.12, 2.87, 3.84]) m.pipe(dark, x, g + h, z, 0.172, 0.113)
    m.box('#e1a931', x, g + 1.1, z - 0.13 * side, 0.199, 0.38, 0.19)
    m.pipe(dark, x, g + 1.11, z - 0.233 * side, 0.132, 0.051, pi / 2)
    m.box('#262f37', x, g + 2.49, z + side * 0.138, 0.504, 0.94, 0.228)
    m.panel(pedestrian, x, g + 2.49, z + side * 0.259, 0.454, 0.911, 0, east ? 0 : pi)
    for (const dy of [2.49, 2.95]) m.box('#243036', x, g + dy, z + 0.333 * side, 0.494, 0.039, 0.23)
    m.box('#212833', x - side * 0.111, g + 3.54, z, 0.183, 1.072, 0.376)
    m.panel(vehicle, x - side * 0.213, g + 3.54, z, 0.334, 1.014, 0, -side * pi / 2)
    for (const dy of [3.37, 3.71, 4.05]) m.box('#2a323b', x - side * 0.256, g + dy, z, 0.19, 0.038, 0.368)
    // Paired road studs at either edge and a white stop line on each approach.
    for (let i = 0; i < 16; i++) m.box(white, 1.57 * side, 0.023, 0.41 + i * 0.731, 0.092, 0.033, 0.127)
    m.box(white, -side * 3.31, 0.014, east ? 4.47 : 9.94, 0.27, 0.017, east ? 7.54 : 2.94)
  }
  for (let i = 0; i < 12; i++) m.box(amber, 0, 0.015, 0.62 + i * 0.96, 2.64, 0.017, 0.46)
  m.finish(scene, 'Avenue · Crossing ' + center, center)
  return (active: number | undefined) => {
    const i = Number(active === center)
    pedestrian.map = people[i]
    vehicle.map = cars[i]
  }
}

function roadKit() {
  const stopPaint = print(paint(256, 464, c => {
    c.fillStyle = '#e4e1cb'
    letter(c, '巴', 51, 97)
    letter(c, '士', 144, 97)
    letter(c, '站', 237, 97)
    letter(c, 'BUS', 325, 92)
    letter(c, 'STOP', 412, 92)
  }))
  const grate = print(paint(72, 32, c => {
    c.fillStyle = '#34333a'
    c.fillRect(0, 0, 72, 32)
    c.fillStyle = '#776e68'
    for (let i = 0; i < 12; i++) c.fillRect(i * 6 + 1, 2, 2, 28)
    c.fillRect(0, 15, 72, 2)
  }))
  // A shared bay at Peking Road. Keep Gateway's markings south of the crossing.
  const bays = [
    [xiqu.x - 10.81, xiqu.x + 1.93], [gateway.x - 5.21, gateway.x + 2],
    [peking.x - 10.81, kmbPeking.x + 1.91],
  ]
  const clear = crossings.map(x => [x - 2, x + 2])
  const east = [...clear, ...bays, [-68, -60.4], [88.7, 93], [136.6, 145.9], [155.8, 160]]
  const west = [...clear, [-140, -116], [-110, -107], [-97.3, -94], [103, 108], [117, 122], [166, 174]]
  return (m: Module, center: number, start: number, end: number) => {
    function line(z: number, w: number, tint: string, holes: number[][]) {
      let x = start
      for (const [a, b] of holes.slice().sort((u, v) => u[0] - v[0]).concat([[end, end]])) {
        if (a > x) {
          const span = Math.min(a, end) - x
          m.box(tint, x + span / 2 - center, 0.012, z, span, 0.015, w)
        }
        x = Math.max(x, b)
        if (x >= end) break
      }
    }
    for (const d of [0.61, 0.847]) {
      line(d, 0.091, amber, east)
      line(11.8 - d, 0.091, amber, west)
    }
    for (const z of [8.306, 8.51]) line(z, 0.091, white, clear)
    const within = (x: number) => x >= start && x < end
    for (let x = -175; x < 206; x += 5.8) {
      if (!within(x) || crossings.some(c => Math.abs(x - c) < 5)) continue
      m.box(white, x - center, 0.012, 4.93, 2.47, 0.015, 0.114)
      for (const z of [0.329, 11.471]) m.panel(grate, x - center, 0.022, z, 0.84, 0.339, -pi / 2)
    }
    for (const [a, b] of bays) {
      for (const x of [a, b]) if (within(x)) m.box(white, x - center, 0.013, 1.64, 0.09, 0.016, 2.65)
      const n = Math.ceil((b - a) / 1.79)
      for (let j = 0; j < n; j++) {
        const x = a + (j + 0.5) * (b - a) / n
        if (within(x)) m.box(white, x - center, 0.013, 2.95, 0.97, 0.016, 0.105)
      }
    }
    for (const x of [xiqu.x - 4.7, gateway.x - 1.6, peking.x - 4.7, kmbPeking.x - 4.7]) {
      if (within(x)) m.panel(stopPaint, x - center, 0.023, 1.63, 1.95, 4.01, -pi / 2, -pi / 2)
    }
  }
}

export function avenue(scene: T.Object3D, art: Art) {
  const { tree, flowers } = vegetation(art)
  const markings = roadKit()
  const people = [signalFace(false, false), signalFace(true, false)]
  const cars = [signalFace(false, true), signalFace(true, true)]
  const signals = crossings.map(x => crossing(scene, x, people, cars))
  for (let start = -178; start < 207; start += 20) {
    const end = Math.min(start + 20, 207), center = (start + end) / 2
    const m = new Module()
    // The near kerb shares the cutaway of the west shopfront in profile.
    // Keep entire trunks and lamp standards on this layer, never the paving.
    const west = new Module()
    markings(m, center, start, end)
    for (const [worldX, z, halfWidth] of obstacles) {
      if (worldX < start || worldX >= end) continue
      const x = worldX - center, seed = Math.floor((worldX + 235) * 347)
      switch (z) {
        case -0.19: case 11.99: railing(m, x - halfWidth + 0.39, x + halfWidth - 0.39, z); break
        case -0.08: case 11.88: lamp(z>0?west:m, x, (z > 0 ? pi : 0) + (seed % 2 ? 0.56 : -0.56), z); break
        case -0.94: case 12.74: tree(z>0?west:m, x, z, seed); break
        case -5.27: case 16.83: flowers(m, x, z, seed); break
        case -0.47: stopPole(m, x, z, worldX); break
        case -5.06: shelter(m, x, z); break
        // The paired crossing poles are separate groups with a per-crossing signal state.
      }
    }
    west.finish(scene, 'Avenue · west trees and lamps ' + start, center)
    m.finish(scene, 'Avenue · ' + start + ' to ' + end, center)
  }
  let last: number | undefined
  return (active: number | undefined) => {
    if (active === last) return
    last = active
    for (const set of signals) set(active)
  }
}
