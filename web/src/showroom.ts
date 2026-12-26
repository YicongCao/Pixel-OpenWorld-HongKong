import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { type Art, Module, paint, print, seeded, shade } from './art'
import { ground } from './walk'

// Canton Road 100. The official R499 gallery informs the two visible levels,
// the Avenue at the back, the upstairs Forum and the stairs on the right.
// These are compressed stage dimensions, in metres relative to the front door.
export const showroomLevel = 5.16
const level = showroomLevel
const trim = '#344550', light = '!#fff6d2', ice = '!#cfe7eb'
const flat = -Math.PI / 2

// A cool reflected street at low opacity. Keep the display lighting, glazing
// and the silver uprights independent, especially in the close camera.
function curtainWall() {
  const map = paint(512, 256, ctx => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256)
    gradient.addColorStop(0, '#314b6d55')
    gradient.addColorStop(0.33, '#96c4e21c')
    gradient.addColorStop(0.49, '#30537612')
    gradient.addColorStop(0.51, '#5679a326')
    gradient.addColorStop(0.84, '#78a2c306')
    gradient.addColorStop(1, '#44668528')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 512, 256)
    const rand = seeded(499)
    for (let x = 0; x < 512;) {
      const w = 39 + Math.floor(rand() * 52)
      const y = Math.floor(rand() * 118)
      ctx.fillStyle = '#142f4910'
      ctx.fillRect(x, y, w, 208 - y)
      ctx.fillStyle = '#dcf5ff0e'
      for (let j = x + 2; j < x + w - 6; j += 9) {
        for (let i = y + 3; i < 196; i += 19) ctx.fillRect(j, i, 6, 15)
      }
      x += w + 2
    }
    for (let y = 0; y < 256; y++) {
      const d = Math.floor(0.49 * y)
      for (const x of [97, 208, 412, 541]) {
        ctx.fillStyle = '#f1fcff12'
        ctx.fillRect(x - d, y, 27, 1)
        ctx.fillStyle = '#ebfaff22'
        ctx.fillRect(x - d - 7, y, 3, 1)
      }
    }
  })
  return shade(map)
}

function finishes(art: Art) {
  const stone = paint(448, 160, ctx => {
    const rand = seeded(100)
    ctx.fillStyle = '#c3b5a5'
    ctx.fillRect(0, 0, 448, 160)
    for (let x = 0; x < 448; x += 32) {
      for (let y = 0; y < 160; y += 32) {
        ctx.fillStyle = rand() > 0.5 ? '#f6ebdc' : '#f0e4d0'
        ctx.fillRect(x, y, 31, 31)
      }
    }
    const wash = ctx.createLinearGradient(0, 0, 0, 160)
    wash.addColorStop(0, '#634b44ac')
    wash.addColorStop(0.47, '#efc58844')
    wash.addColorStop(0.82, '#efc58800')
    wash.addColorStop(1, '#57607174')
    ctx.fillStyle = wash
    ctx.fillRect(0, 0, 448, 160)
    for (let x = 12; x < 448; x += 54) {
      const gleam = ctx.createLinearGradient(x - 10, 0, x + 10, 0)
      gleam.addColorStop(0, '#fffffa00')
      gleam.addColorStop(0.5, '#fffffab2')
      gleam.addColorStop(1, '#fffffa00')
      ctx.fillStyle = gleam
      ctx.fillRect(x - 10, 30, 20, 119)
    }
  })
  // A cylindrical UV wrap keeps a cool reflection and a warm specular edge
  // even under the overhang, where the street's directional light is blocked.
  const satin = paint(128, 96, ctx => {
    const band = ctx.createLinearGradient(0, 0, 128, 0)
    const stops = ['#637886', '#ffedc6', '#47525f', '#698190', '#d1d6d3',
      '#fff6db', '#b7c8cf', '#91a2af', '#828d97', '#394557', '#b8c7c7', '#768993']
    stops.forEach((color, i) => band.addColorStop(i / (stops.length - 1), color))
    ctx.fillStyle = band
    ctx.fillRect(0, 0, 128, 96)
    const ends = ctx.createLinearGradient(0, 0, 0, 96)
    ends.addColorStop(0, '#171f2499')
    ends.addColorStop(0.08, '#fff0d52a')
    ends.addColorStop(0.78, '#8e7c5e00')
    ends.addColorStop(0.96, '#ffe2b26e')
    ends.addColorStop(1, '#37262499')
    ctx.fillStyle = ends
    ctx.fillRect(0, 0, 128, 96)
  })
  const wall = paint(128, 96, ctx => {
    const g = ctx.createRadialGradient(64, 37, 9, 64, 30, 84)
    g.addColorStop(0, '#fffcda')
    g.addColorStop(0.54, '#e5c897')
    g.addColorStop(0.89, '#ac8765')
    g.addColorStop(1, '#63473a')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 96)
  })
  function lit(map: T.Texture, gain: number) {
    return new T.MeshLambertMaterial({
      map, color: '#c8c4bb', emissive: '#fff3d9', emissiveMap: map, emissiveIntensity: gain,
    })
  }
  return {
    floor: lit(stone, 0.47), oak: lit(art.oak, 0.51), wall: print(wall),
    satin: new T.MeshBasicMaterial({ map: satin }),
    contact: shade(art.contact), screens: print(art.screen), cases: print(art.accessories),
    glass: new T.MeshBasicMaterial({ color: '#87cde3', transparent: true,
      opacity: 0.23, side: T.DoubleSide, depthWrite: false }),
    // A second, warm screen treatment for the small table displays.
    coral: print(paint(64, 48, ctx => {
      const g = ctx.createLinearGradient(0, 0, 42, 48)
      g.addColorStop(0, '#ffeab9')
      g.addColorStop(0.42, '#ff8969')
      g.addColorStop(1, '#932067')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 64, 48)
      for (let i = 0; i < 64; i++) {
        ctx.fillStyle = '#7e1d6477'
        ctx.fillRect(i, Math.round(9 + 21 * Math.sin(i / 22)), 1, 32)
      }
    })),
  }
}
type Finishes = ReturnType<typeof finishes>

function avenue(m: Module, f: Finishes, y: number, upper: boolean) {
  // The back wall is offset from the curtain, with the stock set into niches.
  for (let i = 0; i < 4; i++) {
    const x = -8.37 + 4.23 * i
    const forum = upper && i === 3
    m.box('#564837', x, y + 2.22, -5.87, 4.21, 4.43, 0.33)
    m.panel(f.wall, x, y + 2.23, -5.68, 4.16, 4.35)
    m.box(f.oak, x, y + 0.38, -5.26, 4.1, 0.61, 0.71)
    for (let k = -1; k <= 1; k++) {
      m.box('#895431', x + k * 1.02, y + 0.37, -4.897, 0.019, 0.58, 0.025)
    }
    m.box(light, x, y + 0.69, -5.21, 3.96, 0.028, 0.66)
    if (forum) {
      m.box(trim, x, y + 1.93, -5.49, 3.88, 2.29, 0.24)
      m.panel(f.screens, x, y + 1.93, -5.355, 3.77, 2.18)
    } else if (i === (upper ? 1 : 2) || i === 0) {
      for (const s of [-1, 1]) {
        m.panel(f.cases, x + s * 0.91, y + 1.8, -5.44, 1.82, 2.13)
      }
      for (let j = 0; j < 3; j++) {
        m.box(f.oak, x, y + 0.81 + j * 0.654, -5.39, 3.66, 0.045, 0.21)
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const px = x + (j - 1) * 1.19
        m.box('#7f613f', px, y + 1.81, -5.47, 1.11, 1.93, 0.16)
        m.panel(j === 1 ? f.coral : f.screens, px, y + 1.81, -5.38, 1.06, 1.87)
        m.box('#eee5d0', px, y + 0.8, -5.03, 0.67, 0.16, 0.25)
      }
    }
    m.box('#6d523d', x, y + 3.05, -5.37, 3.93, 0.12, 0.56)
    m.box(light, x, y + 2.99, -5.09, 3.86, 0.047, 0.07)
  }
}

function tables(m: Module, f: Finishes, y: number, upper: boolean) {
  const shell = new RoundedBoxGeometry(1, 1, 1, 1, 0.105)
  const bar = new RoundedBoxGeometry(1, 1, 1, 1, 0.035)
  for (const [bay, x] of [-8.2, -4.18, 0.04, 4.25].entries()) {
    const z = (bay === 2 && !upper) ? -3.31 : -2.18
    if (bay === 3 && upper) {
      for (const row of [-2.57, -1.44]) {
        for (const dx of [-1.16, 0, 1.16]) {
          m.panel(f.contact, x + dx, y + 0.021, row, 1.37, 1.12, flat)
          m.add(bar, f.oak, x + dx, y + 0.27, row, 0.84, 0.54, 0.75)
          m.box('#78543a', x + dx, y + 0.05, row, 0.86, 0.08, 0.77)
        }
      }
      continue
    }
    const width = bay === 2 ? 2.75 : 3.08
    m.panel(f.contact, x, y + 0.024, z, width * 1.53, 2.78, flat)
    m.add(bar, f.oak, x, y + 0.96, z, width, 0.13, 1.37)
    m.box('#ac7245', x, y + 0.875, z, width - 0.15, 0.052, 1.25)
    for (const s of [-1, 1]) {
      const dx = x + s * (width / 2 - 0.135)
      m.box(f.oak, dx, y + 0.44, z, 0.19, 0.88, 1.26)
      m.box('#8e6144', dx, y + 0.034, z, 0.197, 0.065, 1.27)
      m.panel(f.contact, dx, y + 0.03, z, 0.84, 2.37, flat)
    }
    const phones = (bay + Number(upper)) % 3 === 1
    const desktop = bay === 3 || (bay === 0 && upper)
    const n = phones ? 5 : 3
    for (let i = 0; i < n; i++) {
      const dx = x + (i - (n - 1) / 2) * width / n
      const w = phones ? 0.2 : desktop ? 0.72 : 0.61
      const h = phones ? 0.38 : desktop ? 0.48 : 0.4
      const lift = desktop ? 0.18 : 0.05
      const py = y + 1.025 + lift + h / 2
      const pz = z + (phones ? 0.24 : 0.06)
      const pitch = phones ? -0.36 : -0.17
      m.box('#bcc2bd', dx, y + 1.05, pz + 0.084, w * (desktop ? 0.54 : 1), 0.05, 0.34)
      if (desktop) m.box(trim, dx, y + 1.16, pz, 0.096, 0.18, 0.05)
      m.add(shell, '#1e2631', dx, py, pz, w, h, 0.055, pitch)
      m.panel((i + bay) % 3 ? f.screens : f.coral, dx, py + 0.014, pz + 0.035, w - 0.04, h - 0.05, pitch)
      if (!phones) {
        m.box(trim, dx, y + 1.08, pz + 0.17, w * 0.72, 0.018, 0.145)
        m.box(light, dx + w * 0.55, y + 1.082, pz + 0.27, 0.104, 0.098, 0.022, -0.63)
      }
    }
  }
}

function stair(m: Module, f: Finishes) {
  // Full-height void in the mezzanine. The handrails and stringers join the
  // landing at the same pitch as the run of frosted glass treads.
  const steps = 26, run = 6.24, front = -0.48
  const midZ = front - run / 2
  const angle = Math.atan2(level, run)
  const length = Math.hypot(level, run)
  const profile = new T.Shape().moveTo(front, 0).lineTo(front, 1.11)
    .lineTo(front - run, level + 1.11).lineTo(front - run, level)
  const sheet = new T.ShapeGeometry(profile)
  for (let i = 0; i < steps; i++) {
    const y = ground + level * (i + 1) / steps
    const z = front - (i + 0.5) * run / steps
    m.box('#6c8e9c', 8.52, y - 0.046, z, 2.46, 0.088, 0.258)
    m.panel('!#b6d7dc', 8.52, y, z, 2.45, 0.246, flat)
    m.box(ice, 8.52, y - 0.027, z + 0.136, 2.48, 0.045, 0.029)
  }
  for (const s of [-1, 1]) {
    const x = 8.52 + s * 1.254
    m.add(sheet, f.glass, x, ground, 0, 1, 1, 1, 0, -Math.PI / 2)
    m.box(trim, x, ground + level / 2, midZ, 0.1, 0.17, length, angle)
    m.box(ice, x, ground + level / 2 + 1.11, midZ, 0.069, 0.074, length, angle)
    for (let i = 0; i <= 5; i++) {
      m.pipe('#b6c5c9', x, ground + level * i / 5 + 0.56, front - run * i / 5, 0.05, 1.12)
    }
  }
  m.box('#455661', 8.5, ground + level - 0.12, -7.1, 4.5, 0.24, 0.77)
  m.panel(f.glass, 6.36, ground + level + 0.55, -3.38, 6.65, 1.1, 0, Math.PI / 2)
  m.box(ice, 6.36, ground + level + 1.1, -3.38, 0.045, 0.046, 6.65)
}

export function showroom(scene: T.Object3D, art: Art) {
  const m = new Module()
  const f = finishes(art)
  const column = new T.CylinderGeometry(0.5, 0.5, 1, 32, 1, true).rotateY(Math.PI)
  m.box('#444b56', 0, 5.44, -7.58, 22, 10.88, 0.18)
  m.box('#584c44', -2.2, 5.31, -6.11, 17.12, 10.36, 0.28)
  for (const s of [-1, 1]) {
    m.box('#697982', s * 10.86, 5.32, -3.74, 0.28, 10.46, 7.54)
    m.box(trim, s * 10.79, 5.32, 0.053, 0.32, 10.52, 0.23)
  }
  for (const upper of [false, true]) {
    const y = ground + (upper ? level : 0)
    // End each slab short of the open stair. The main floor has a full base.
    m.box('#9f9586', -2.2, y - 0.13, -3.55, 17.12, 0.26, 7.1)
    m.panel(f.floor, -2.2, y + 0.01, -3.55, 17.12, 7.1, flat)
    m.box('#4c5c63', -2.2, y - 0.16, 0.027, 17.12, 0.18, 0.09)
    m.box('!#dce2dc', -2.2, y - 0.046, 0.068, 17.12, 0.059, 0.06)
    for (const x of [-10.2, -6.1, -2.2, 2.2, 6.1]) {
      m.add(column, f.satin, x, y + 2.45, -3.77, 0.55, 4.9, 0.55)
      m.pipe(trim, x, y + 0.069, -3.77, 0.56, 0.126)
      m.panel(f.contact, x, y + 0.024, -3.77, 1.5, 1.44, flat)
    }
    avenue(m, f, y, upper)
    tables(m, f, y, upper)
    for (let j = -7; j <= 4; j++) {
      const x = j * 1.38
      m.box('#52493d', x, y + 4.85, -2.84, 0.11, 0.11, 5.65)
      m.box(light, x, y + 4.789, -2.84, 0.057, 0.055, 5.64)
      m.box(light, x, y + 4.77, -0.075, 0.16, 0.066, 0.17)
    }
  }
  m.box('#92a1ab', 8.54, ground - 0.125, -3.72, 4.36, 0.25, 7.45)
  stair(m, f)
  m.box('#435968', 0, 14.8, -3.35, 22, 8.88, 6.58)
  for (let i = -4; i <= 4; i++) {
    m.box('#637b89', 2.4 * i, 14.8, 0.01, 0.072, 8.8, 0.16)
  }
  // Offset glazing joints from the central doors and suspended independent logo.
  const glass = curtainWall()
  m.panel(glass, 0, ground + 5.08, 0.025, 21.38, 10.12)
  for (let i = -5; i < 5; i++) {
    const x = (i + 0.5) * 2.36
    m.box(trim, x, 5.29, 0.014, 0.046, 10.14, 0.112)
    m.box('!#d5ded9', x - 0.016, 5.29, 0.084, 0.019, 10.14, 0.037)
  }
  m.box('#907f6c', 0, ground - 0.051, 0.43, 21.54, 0.102, 0.86)
  m.box('#ddd2bd', 0, ground + 0.014, 0.43, 21.54, 0.032, 0.86)
  m.box(trim, 0, ground + 3.3, 0.088, 2.43, 0.097, 0.11)
  m.box(ice, 0, ground + 3.32, 0.148, 2.42, 0.031, 0.03)
  for (const s of [-1, 1]) {
    m.box('#61707a', s * 0.016, ground + 1.65, 0.08, 0.023, 3.28, 0.083)
    for (const y of [0.83, 1.88]) m.pipe(trim, s * 0.153, ground + y, 0.157, 0.067, 0.21, Math.PI / 2)
    m.add(column, f.satin, s * 0.153, ground + 1.355, 0.26, 0.068, 1.12, 0.068)
    m.box('#6f7c82', s * 0.59, ground + 0.116, 0.092, 1.15, 0.153, 0.044)
    m.box('#d0c89f', s * 0.59, ground + 0.197, 0.092, 1.15, 0.025, 0.046)
  }
  m.panel(print(art.fruit), 0, 8.15, 0.16, 1.73, 2.06)
  const shell = m.finish(scene, 'Canton 100 · showroom', -11.9, -6.86)
  for (const mesh of shell.children) {
    if (mesh instanceof T.Mesh && mesh.material === glass) mesh.renderOrder = 2
  }
}
