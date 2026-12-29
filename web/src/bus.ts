import * as T from 'three'
import { h2Saloon } from './h2Saloon.ts'
import { airportCoach, airportSeat } from './airportCoach.ts'
import { resortBus, resortOrange, resortSeat, resortWaist } from './resortBus.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const axles = [-4, -2.75, 3.8]
const radius = 0.49
const doors = [4.99, 0.64]
const doorHalf = 0.54
const lower = 0.36, upper = 2.46
const yellow = 0xffbd21, gold = 0xe38a18, blue = 0x135996, sky = 0x49bad9
const trim = 0x182533, glass = 0x49788b, steel = 0xadc4c9, ivory = 0xfff9da
const sides = [-1, 1]

// Reuse the interior and side-window meshes. The driver's screens stay
// untreated so an upper- or lower-deck view never looks through a lit pane.
export function saloonLight(bus:T.Group) {
  const seats=bus.getObjectByName('Lower seats') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
  const door=bus.getObjectByName('doorWindows') as T.Mesh<T.BufferGeometry,T.MeshPhongMaterial>
  const trim=seats.material.clone(),windows=door.material.clone()
  trim.emissive.setHex(0xffce95)
  windows.emissive.setHex(0xffd8ab)
  for(const name of ['Lower seats','Upper seats','Stairs','driver','A21 · luggage rack and suitcases',
    'A21 · stair guard and bell','R8 · luggage bay','R8 · orange handrails and LCD']){
    const piece=bus.getObjectByName(name)
    if(piece instanceof T.Mesh)piece.material=trim
  }
  for(const name of ['doorWindows','Offside glass','Kerbside glass','Upper left glass','Upper right glass']){
    const pane=bus.getObjectByName(name)
    if(pane instanceof T.Mesh)pane.material=windows
  }
  if (bus.name === 'Sightseeing-H2') return h2Saloon(bus, trim, windows)
  return (light:number,inside:boolean)=>{
    trim.color.setRGB(1+light*1.54,1+light*.89,1+light*.4)
    trim.emissiveIntensity=.009*light
    windows.emissiveIntensity=(inside?.008:.098)*light
  }
}

// Two inward-folding pairs per opening. Panels pivot at the jamb, meet at the
// moving elbow and remain inside the vehicle even when parked at a high kerb.
export function setDoors(bus: T.Group, open: number) {
  const angle = T.MathUtils.clamp(open, 0, 1) * 1.44
  const solid = bus.getObjectByName('doorFrames') as T.InstancedMesh
  const glass = bus.getObjectByName('doorWindows') as T.InstancedMesh
  const matrix = new T.Matrix4()
  const width = doorHalf / 2
  let i = 0
  for (const center of doors) for (const s of sides) for (const j of [0, 1]) {
    const x = center + s * (doorHalf - (j + 0.5) * width * Math.cos(angle))
    matrix.makeRotationY(s * (j ? -angle : angle)).setPosition(x, 0, -1.223 + width * 0.5 * Math.sin(angle))
    solid.setMatrixAt(i, matrix)
    glass.setMatrixAt(i++, matrix)
  }
  for (const mesh of [solid, glass]) {
    mesh.instanceMatrix.needsUpdate = true
    mesh.boundingSphere = null
  }
}

/**
 * Sightseeing, KMB, Cityflyer and Long Win share a chassis and door pivots. +X
 * forward, -Z kerb. The passenger layout is design staging, not a survey.
 * Axles 0…2 rotate around local Z by -distance / 0.49 radians.
 */
export function createBus(code = 'H2'): T.Group {
  return doubleDecker(code)
}

export function doubleDecker(route: string): T.Group {
  const airport = route === 'A21'
  const resort = route === 'R8'
  const coach = airport || resort
  const enclosed = coach || route === '271'
  const body = resort ? resortOrange : airport ? 0xb41c32 : enclosed ? 0xd71f36 : yellow
  const handrail = resort ? 0xff9429 : airport ? 0xbf1835 : yellow
  const bus = new T.Group()
  bus.name = resort ? 'Long Win-R8' : airport ? 'Cityflyer-A21' : enclosed ? 'KMB-271' : 'Sightseeing-'+route
  const deck = new T.Group()
  deck.name = 'upperDeck'
  bus.add(deck)
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 })
  const glazing = new T.MeshPhongMaterial({
    vertexColors: true, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide,
    specular: 0xb2dce6, shininess: 45,
  })
  glazing.forceSinglePass = true
  const opaque: T.BufferGeometry[] = [], panes: T.BufferGeometry[] = []
  function part(g: T.BufferGeometry, color: number, transparent = false) {
    const geometry = g.index ? g.toNonIndexed() : g
    const data = new Float32Array(geometry.getAttribute('position').count * 3)
    const tint = new T.Color(color)
    for (let i = 0; i < data.length; i += 3) tint.toArray(data, i)
    geometry.setAttribute('color', new T.BufferAttribute(data, 3))
    const parts = transparent ? panes : opaque
    parts.push(geometry)
  }
  function box(c: number, x: number, y: number, z: number, w: number, h: number, d: number,
    roll = 0, pitch = 0) {
    part(new T.BoxGeometry(w, h, d).rotateZ(roll).rotateX(pitch).translate(x, y, z), c)
  }
  function rod(c: number, x: number, y: number, z: number, r: number, h: number,
    roll = 0, pitch = 0) {
    part(new T.CylinderGeometry(r, r, h, 8).rotateZ(roll).rotateX(pitch).translate(x, y, z), c)
  }
  function shell(c: number, profile: T.Shape, z: number, depth: number) {
    part(new T.ExtrudeGeometry(profile, {
      depth, bevelEnabled: false, curveSegments: 8,
    }).translate(0, 0, z - depth / 2), c)
  }
  function batch(parent: T.Group, name: string) {
    const mesh = new T.Mesh(mergeGeometries(opaque.splice(0)), paint)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    parent.add(mesh)
    if (panes.length) {
      const windows = new T.Mesh(mergeGeometries(panes.splice(0)), glazing)
      windows.name = name + ' glass'
      parent.add(windows)
    }
    return mesh
  }
  function instances(parent: T.Group, name: string, count: number, transparent = false) {
    const parts = transparent ? panes : opaque
    const mesh = new T.InstancedMesh(mergeGeometries(parts.splice(0)), transparent ? glazing : paint, count)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = !transparent
    parent.add(mesh)
    return mesh
  }

  // Independent side skins, real wheel cutouts and three pairs of wheel wells.
  // The low floor continues through both door sills and down the central aisle.
  function skirt(s: number, a: number, b: number) {
    const shape = new T.Shape().moveTo(a, 0.29)
    for (const x of axles) {
      if (x < a || x > b) continue
      shape.lineTo(x - 0.56, 0.29).absarc(x, radius, 0.56, Math.PI, 0, true)
        .lineTo(x + 0.56, 0.29)
    }
    shape.lineTo(b, 0.29).lineTo(b, 1.1).lineTo(a, 1.1).closePath()
    shell(body, shape, s * 1.188, 0.084)
  }
  const streetSide = new T.Group()
  streetSide.name = 'streetSide'
  bus.add(streetSide)
  for (const s of sides) {
    const side = s > 0 ? streetSide : bus
    function decal(c: number, x: number, y: number, w: number, h: number, z: number) {
      part(new T.PlaneGeometry(w, h).rotateY(s < 0 ? Math.PI : 0).translate(x, y, s * z), c)
    }
    function routeNumber(x: number, y: number, unit: number, c: number, z: number) {
      const digits:Record<string,string[]> = {
        H:['101','101','111','101','101'], K:['101','101','110','101','101'],
        '1':['010','110','010','010','111'], '2':['111','001','111','100','111'],
        '3':['111','001','111','001','111'], '4':['101','101','111','001','001'],
      }
      for(let j=0;j<5;j++) {
        const row=[...route].map(c=>digits[c][j]).join(' ')
        for (const run of row.matchAll(/1+/g)) {
          const w = run[0].length
          const dx = run.index + (w - row.length) / 2
          decal(c, x + s * dx * unit, y + (2 - j) * unit, w * unit, unit, z)
        }
      }
    }
    const ranges = s > 0 ? [[-5.73, 5.64]] : [
      [-5.73, doors[1] - doorHalf], [doors[1] + doorHalf, doors[0] - doorHalf], [doors[0] + doorHalf, 5.64],
    ]
    for (const [a, b] of ranges) {
      skirt(s, a, b)
      const center = (a + b) / 2
      const start = Math.max(a, -2.02), end = Math.min(b, 3.1)
      if (!enclosed && end > start) {
        decal(blue, (start + end) / 2, 0.73, end - start, 0.68, 1.236)
        decal(sky, (start + end) / 2, 0.48, end - start, 0.085, 1.245)
      }
      box(trim, center, 1.13, s * 1.19, b - a, 0.065, 0.09)
      const count = Math.max(1, Math.round((b - a) / 1.15))
      const width = (b - a) / count
      for (let i = 0; i < count; i++) {
        const x = a + (i + 0.5) * width
        box(trim, x - width / 2 + 0.031, 1.74, s * 1.19, 0.062, 1.19, 0.081)
        if (width < 0.2) continue
        part(new T.PlaneGeometry(width - 0.055, 1.18).translate(x + 0.03, 1.74, s * 1.2), glass, true)
        box(steel, x - width / 2 + 0.027, 1.74, s * 1.235, 0.017, 1.17, 0.01)
        box(trim, x, 2.08, s * 1.198, width, 0.04, 0.05)
        decal(0x557786, x, 2.28, width, 0.06, 1.209)
      }
    }
    box(trim, -0.04, 2.34, s * 1.19, 11.3, 0.105, 0.1)
    box(body, -5.47, 1.75, s * 1.183, 0.52, 1.21, 0.098)
    for (const x of [-5.04, -1.67, resort && s > 0 ? 2.42 : 1.97, 4.75]) {
      if (s > 0 || x < 4) box(gold, x, 0.62, s * 1.241, 0.2, 0.095, 0.028)
    }
    for (let i = 0; i < 6; i++) decal(trim, -5.1, 0.51 + i * 0.091, 0.77, 0.044, 1.24)
    // Shorter stalks keep the joint-operation stop flag clear on R8.
    const mirror = resort ? 1.322 : 1.362
    box(trim, 5.52, 2.29, s * (mirror - 0.088), 0.12, 0.065, 0.18)
    box(trim, 5.52, 2.13, s * mirror, 0.17, 0.36, 0.085)
    batch(side, s > 0 ? 'Offside' : 'Kerbside')

    if (resort && s > 0) {
      const [aft, window, fore] = resortWaist()
      shell(body, aft, 1.185, 0.098)
      shell(body, fore, 1.185, 0.098)
      part(new T.ShapeGeometry(window).translate(0, 0, 1.19), glass, true)
    } else box(body, -0.05, 2.795, s * 1.185, 11.35, 0.76, 0.098)
    if (enclosed) {
      // Full-height windows continue aft of the front bay on service buses.
      part(new T.PlaneGeometry(11.12, 1.21).translate(-0.1, 3.786, s * 1.19), glass, true)
      for (let i = 0; i <= 10; i++) {
        box(trim, -5.66 + i * 1.112, 3.79, s * 1.19, coach ? 0.057 : 0.081, 1.25, 0.08)
      }
      for (const y of [3.194, 4.35]) box(trim, -0.1, y, s * 1.19, 11.2, 0.094, 0.086)
      box(body, -5.49, 3.77, s * 1.194, 0.45, 1.27, 0.102)
      batch(deck, s > 0 ? 'Upper right' : 'Upper left')
      continue
    }
    // Sightseeing livery and LED route panel above the opening.
    decal(blue, -1.46, 2.88, 8.16, 0.51, 1.241)
    decal(sky, -1.46, 2.67, 8.16, 0.064, 1.246)
    routeNumber(3.52, 2.92, 0.086, 0xa51d29, 1.245)
    for (let i = 0; i < 28; i++) {
      const h = 0.08 + ((i * 3) % 7) * 0.041
      const x = -5.36 + 0.284 * i
      decal(i % 4 === 1 ? yellow : ivory, x, 2.711 + h / 2, 0.233, h, 1.25)
      if (i % 7 === 2) decal(ivory, x, 3.063, 0.037, 0.08, 1.25)
    }
    box(trim, 4.86, 2.543, s * 1.235, 1.21, 0.42, 0.03)
    routeNumber(4.86, 2.543, 0.063, 0xffad32, 1.257)
    box(steel, -1.65, 3.56, s * 1.189, 8.08, 0.052, 0.059)
    for (let i = 0; i < 9; i++) {
      box(steel, -5.65 + i, 3.36, s * 1.189, 0.041, 0.41, 0.048)
    }
    part(new T.PlaneGeometry(3.12, 1.21).translate(3.914, 3.786, s * 1.19), glass, true)
    for (const x of [2.35, 3.88, 5.46]) box(trim, x, 3.79, s * 1.19, 0.078, 1.25, 0.08)
    box(trim, 3.9, 3.18, s * 1.19, 3.17, 0.065, 0.086)
    batch(deck, s > 0 ? 'Upper right' : 'Upper left')
  }

  // Cab, small fare reader, rear engine cover and a ribbed low-floor aisle.
  box(0x414960, -0.06, lower - 0.075, 0, 11.28, 0.15, 2.36)
  for (const s of sides) {
    box(steel, -0.31, lower + 0.003, s * 0.27, 10.53, 0.008, 0.025)
    for (const x of axles) {
      box(trim, x, 0.701, s * 0.894, 1.12, 0.686, 0.52)
      box(0x555661, x, 1.053, s * 0.894, 1.14, 0.042, 0.55)
    }
    box(trim, s * 5.68, 0.435, 0, 0.22, 0.139, 2.46)
    if (!coach) box(ivory, 5.71, 0.71, s * 0.95, 0.13, 0.18, 0.35)
    box(0xc52024, -5.714, 0.78, s * 1.15, 0.11, 0.39, 0.18)
    box(trim, 5.66, 1.72, s * 1.14, 0.104, 1.33, 0.106, 0.085)
  }
  for (const x of doors) {
    box(steel, x, 0.305, -1.184, doorHalf * 2, 0.11, 0.132)
    for (const z of [-1.102, -1.03]) box(yellow, x, lower + 0.005, z, 1.05, 0.01, 0.045)
    for (const s of sides) rod(handrail, x + s * 0.565, 1.32, -0.891, 0.035, 1.92)
  }
  box(body, -5.662, 1.34, 0, 0.14, 2.1, 2.36)
  box(body, 5.67, 0.73, 0, 0.17, 0.77, 2.36)
  box(trim, 5.6, 2.31, 0, 0.097, 0.13, 2.36)
  part(new T.PlaneGeometry(2.29, 1.21).rotateY(Math.PI / 2).rotateZ(0.085)
    .translate(5.665, 1.694, 0), glass, true)
  box(trim, 4.77, 0.92, 0.325, 1.48, 1.12, 0.078)
  box(yellow, 4.77, 1.49, 0.325, 1.48, 0.05, 0.079)
  box(trim, 5.429, 0.921, 0.754, 0.359, 0.384, 0.77)
  box(0x526876, 5.301, 1.119, 0.76, 0.193, 0.107, 0.651)
  rod(trim, 5.173, 1.056, 0.76, 0.047, 0.38, 0.887)
  part(new T.TorusGeometry(0.184, 0.021, 6, 20).rotateY(Math.PI / 2).rotateZ(0.69)
    .translate(5.09, 1.18, 0.752), trim)
  rod(steel, 4.413, 0.788, -0.525, 0.035, 0.856)
  box(0x27323c, 4.413, 1.215, -0.525, 0.17, 0.361, 0.195)
  box(0x79d9bf, 4.506, 1.279, -0.525, 0.023, 0.085, 0.153)
  box(yellow, 4.507, 1.137, -0.525, 0.023, 0.095, 0.117)
  batch(bus, 'Lower cabin')

  // One blank for all eight door leaves, split by material for depth sorting.
  for (const s of sides) {
    box(trim, s * 0.118, 1.32, 0, 0.034, 1.9, 0.052)
    box(trim, 0, 1.32 + s * 0.878, 0, 0.215, 0.144, 0.052)
  }
  box(yellow, 0, 1.178, 0, 0.215, 0.052, 0.047)
  part(new T.PlaneGeometry(0.216, 1.625).translate(0, 1.32, 0), glass, true)
  instances(bus, 'doorFrames', 8)
  instances(bus, 'doorWindows', 8, true)
  setDoors(bus, 0)

  // Split the slab around a real stairwell. The stair climbs from the front
  // landing (3, .36, .73) towards (.35, 2.46, .73) on the driver's side.
  const start = 3, end = 0.35, rise = upper - lower, run = start - end
  const steps = 11, pitch = Math.atan2(rise, run)
  function floor(x0: number, x1: number, z0: number, z1: number) {
    box(0x494f59, (x0+x1)/2, upper - 0.065, (z0+z1)/2, x1-x0, 0.13, z1-z0)
  }
  floor(-5.71, 5.61, -1.16, 0.32)
  floor(-5.71, end, 0.32, 1.16)
  floor(start + 0.13, 5.61, 0.32, 1.16)
  for (const s of sides) {
    box(steel, -0.04, upper + 0.005, s * 0.274, 11.11, 0.01, 0.025)
    box(ivory, -2.709, upper - 0.15, s * 0.75, 5.31, 0.043, 0.064)
    box(trim, 5.535, 3.793, s * 1.138, 0.088, 1.25, 0.107, 0.081)
  }
  box(body, -5.66, 2.798, 0, 0.1, 0.766, 2.31)
  if (enclosed) {
    part(new T.PlaneGeometry(2.28, 1.22).rotateY(-Math.PI/2).translate(-5.66, 3.79, 0), glass, true)
    for (const y of [3.194, 4.35]) box(trim, -5.66, y, 0, 0.1, 0.094, 2.37)
  } else box(steel, -5.65, 3.56, 0, 0.052, 0.052, 2.43)
  box(body, 5.562, 2.797, 0, 0.14, 0.768, 2.36)
  box(trim, 5.53, 3.195, 0, 0.147, 0.045, 2.357)
  part(new T.PlaneGeometry(2.284, 1.218).rotateY(Math.PI / 2).rotateZ(0.081)
    .translate(5.535, 3.793, 0), glass, true)
  box(handrail, 1.936, upper + 0.926, 0.32, 2.4, 0.046, 0.047)
  box(handrail, 3.129, upper + 0.926, 0.736, 0.047, 0.046, 0.842)
  for (const x of [0.738, 1.946, 3.129]) rod(handrail, x, upper + 0.47, 0.32, 0.025, 0.94)
  batch(deck, 'Mezzanine')

  for (let i = 0; i < steps; i++) {
    const x = start - (i + 0.5) * run / steps
    const y = lower + (i + 1) * rise / steps
    box(0x606b77, x, y - 0.058, 0.73, run / steps, 0.116, 0.795)
    box(trim, x, y - rise / steps / 2, 0.73, 0.092, rise / steps, 0.782)
    box(yellow, x + (run / steps - 0.043) / 2, y + 0.003, 0.73, 0.043, 0.006, 0.795)
  }
  for (const z of [0.341, 1.116]) {
    const rail = Math.hypot(run, rise)
    box(trim, (start + end) / 2, lower + rise / 2, z, rail, 0.074, 0.051, -pitch)
    box(handrail, (start + end) / 2, lower + rise / 2 + 0.951, z, rail * 0.74, 0.052, 0.049, -pitch)
    for (const t of [0.14, 0.5, 0.86]) {
      rod(coach ? handrail : steel, start - run * t, lower + rise * t + 0.47, z, 0.024, 0.94)
    }
  }
  batch(bus, 'Stairs')

  // Front canopy can be hidden independently for shoulder-height boarding views.
  const roofStart = enclosed ? -5.72 : 2.29
  shell(body, new T.Shape().moveTo(roofStart, 4.4).lineTo(5.56, 4.4)
    .quadraticCurveTo(5.51, 4.575, 5.21, 4.575).lineTo(roofStart, 4.575), 0, 2.5)
  for (const z of [-0.71, 0, 0.71]) {
    if (enclosed) {
      if (!coach && z) box(ivory, -0.1, 4.39, z, 10.72, 0.02, 0.065)
    } else {
      box(gold, 3.77, 4.58, z, 2.45, 0.02, 0.045)
      if (z) box(ivory, 3.81, 4.39, z, 2.74, 0.02, 0.065)
    }
  }
  batch(deck, 'canopy')

  // Repeated molded seats, shared between floors. +X is the viewing direction.
  // Four player window seats are at X = -2.2 / 4.4, Z = ±0.83, cushion Y = 2.91.
  box(trim, 0, 0.169, 0, 0.18, 0.338, 0.362)
  if (airport) airportSeat({ box, rod, part })
  else if (resort) resortSeat({ box, rod, part })
  else {
    box(enclosed ? 0x543442 : 0x204977, 0, 0.354, 0, 0.477, 0.108, 0.551)
    box(enclosed ? 0x8e2b42 : 0x2977a3, 0.01, 0.416, 0, 0.477, 0.068, 0.53)
    box(enclosed ? 0x633644 : blue, -0.226, 0.66, 0, 0.104, 0.657, 0.56, 0.137)
    box(enclosed ? 0xb13850 : 0x2596be, -0.173, 0.703, 0, 0.037, 0.497, 0.484, 0.137)
    box(enclosed ? 0xda5960 : sky, -0.272, 1.021, 0, 0.115, 0.085, 0.485)
    for (const s of sides) {
      box(trim, -0.076, 0.61, s * 0.281, 0.298, 0.033, 0.032)
      box(steel, -0.27, 1.085, s * 0.137, 0.049, 0.095, 0.044)
    }
    rod(yellow, -0.27, 1.128, 0, 0.024, 0.315, 0, Math.PI / 2)
  }
  const upperRows: number[][] = [], lowerRows = [[4.682, 0.644, 0.755]]
  for (const s of sides) {
    for (const x of [-4.4, -3.3, -2.2, -1.1, 1.1, 2.2, 3.52, 4.4]) {
      if (s > 0 && x > 0 && x < 3.5) continue
      upperRows.push([x, upper, s * 0.83])
    }
    for (const x of [-4.95, -4, -2.75, -1.66, -0.61]) {
      lowerRows.push([x, axles.includes(x) ? 1.076 : lower, s * 0.832])
    }
  }
  const upperSeats = instances(deck, 'Upper seats', upperRows.length)
  const lowerSeats = new T.InstancedMesh(upperSeats.geometry, paint, lowerRows.length)
  lowerSeats.castShadow = lowerSeats.receiveShadow = true
  lowerSeats.name = 'Lower seats'
  bus.add(lowerSeats)
  upperRows.forEach(([x,y,z], i) => upperSeats.setMatrixAt(i, new T.Matrix4().makeTranslation(x,y,z)))
  lowerRows.forEach(([x,y,z], i) => lowerSeats.setMatrixAt(i, new T.Matrix4().makeTranslation(x,y,z)))

  // A seated driver with hands on the wheel, removable for a future actor rig.
  const navy = 0x294263, skin = 0xb97b5a
  box(navy, 4.744, 1.353, 0.754, 0.256, 0.518, 0.41)
  box(skin, 4.789, 1.733, 0.754, 0.245, 0.274, 0.234)
  box(0x27222c, 4.759, 1.86, 0.754, 0.26, 0.109, 0.261)
  box(navy, 4.796, 1.919, 0.754, 0.315, 0.092, 0.29)
  box(trim, 4.929, 1.88, 0.754, 0.17, 0.032, 0.282)
  for (const s of sides) {
    const z = 0.754 + s * 0.16
    box(navy, 4.877, 1.128, z, 0.341, 0.124, 0.146)
    box(trim, 5.019, 0.919, z, 0.127, 0.41, 0.137)
    box(navy, 4.804, 1.431, z + s * 0.056, 0.251, 0.121, 0.107, -0.75)
    box(skin, 4.968, 1.331, z, 0.21, 0.069, 0.079, -0.14)
  }
  batch(bus, 'driver')

  for (const s of sides) {
    function disc(c: number, r: number, z: number, depth: number) {
      part(new T.CylinderGeometry(r, r, depth, 24).rotateX(Math.PI / 2)
        .translate(0, 0, z * s), c)
    }
    disc(0x1e1e26, radius, 1.056, 0.334)
    disc(steel, 0.304, 1.23, 0.028)
    disc(trim, 0.244, 1.247, 0.016)
    disc(steel, 0.139, 1.255, 0.025)
    if (coach) {
      for (const r of [0.351, 0.436]) {
        part(new T.TorusGeometry(r, 0.009, 4, 24).translate(0, 0, s * 1.221), 0x303036)
      }
      disc(0x6a7478, 0.087, 1.267, 0.019)
    }
    for (let i = 0; i < 8; i++) {
      part(new T.BoxGeometry(0.07, 0.134, 0.023)
        .translate(0, 0.19, s * 1.249).rotateZ(i * Math.PI / 4), steel)
      if (coach) {
        part(new T.CylinderGeometry(0.016, 0.016, 0.025, 6).rotateX(Math.PI/2)
          .translate(0, 0.112, s*1.269).rotateZ(i*Math.PI/4), trim)
      }
    }
  }
  const wheels = batch(bus, route + ' wheels')
  wheels.removeFromParent()
  axles.forEach((x, i) => {
    const axle = new T.Group()
    axle.name = `axle${i}`
    axle.position.set(x, radius, 0)
    axle.add(wheels.clone())
    bus.add(axle)
  })
  if (airport) airportCoach(bus, deck, streetSide, { box, rod, part, batch })
  else if (resort) resortBus(bus, deck, streetSide, { box, rod, part, batch })
  return bus
}
