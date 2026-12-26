import * as T from 'three'
import { type Art, Module, label, print, shade } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { ground } from './walk'

// 122–126 and 116–120 Canton Road. Local origin is the centre of each threshold.
// Historical exteriors only. Retail displays and lobby depths are game designs.
const graphite = '#262730'
const brass = '#be9461'

function entrance(m: Module, art: Art, vip: boolean) {
  const stone = vip ? finish('#703931', '#ffc69a29', 17) : finish('#cfc2ab', '#ffe1be19', 42, 32)
  const x = 2.18
  const trim = vip ? brass : graphite
  const glass = frontGlass(vip ? '#a1a7a6' : '#8fb2c9')
  m.box('#26262b', 0, 10, -4, 7, 20, 1)
  m.box('#726758', 0, 0.04, -1.76, 7, 0.08, 3.5)
  for (const dx of [-3.37, 0.9, 3.37]) m.box(stone, dx, 1.87, -1.74, 0.26, 3.74, 3.57)
  m.box(graphite, 0, 3.64, -1.57, 7, 0.23, 3.84)

  // Recessed lift doors and illuminated inner transom behind the street glass.
  m.box('#35252b', x, 1.57, -2.79, 2.14, 3, 0.42)
  m.panel(gradient('#ffbf66', '#835644', '#463338'), x, 1.41, -2.56, 1.52, 2.61)
  m.box(graphite, x, 1.41, -2.53, 0.023, 2.64, 0.04)
  m.box('!#ffebc0', x, 2.56, -2.31, 1.62, 0.07, 0.45)
  m.panel(shade(art.contact), x, 0.087, -1.32, 2.07, 1.86, -Math.PI / 2)
  m.panel(glass, x, 1.38, -0.48, 2.11, 2.53)
  for (const s of [-1, 1]) {
    m.box(trim, x + s * 0.91, 1.36, -0.45, 0.057, 2.55, 0.091)
    m.pipe('#eed8ac', x + s * 0.1, 1.24, -0.373, 0.047, 0.88)
    for (const y of [0.87, 1.61]) m.pipe(trim, x + s * 0.1, y, -0.42, 0.05, 0.11, Math.PI / 2)
    m.box('!#fff2b9', x + s * 0.53, 2.59, -0.16, 0.31, 0.035, 0.28)
  }
  m.box(trim, x, 1.36, -0.46, 0.042, 2.55, 0.071)
  m.box(vip ? stone : brass, x, 3.08, -0.24, 2.42, 0.93, 0.77)
  const plaque = vip ? label('海威商業中心', 'V.I.P. COMMERCIAL CENTRE', '#ffe0a1', '', 450)
    : label('中 港 中 心', 'CHINA HONG KONG CENTRE', '#251d1e', '', 411)
  m.panel(print(plaque), x, 3.1, 0.155, 2.27, 0.77)
  if (!vip) m.pipe('#a3292d', 3.37, 3.11, 0.09, 0.196, 0.15, Math.PI / 2)

  // The shop front is set behind the structural piers. Nothing opens onto the path.
  m.panel(glass, -1.17, 1.79, -0.115, 4.11, 3.37)
  for (const dx of [-3.19, -1.17, 0.73]) m.box(trim, dx, 1.8, -0.09, 0.075, 3.52, 0.16)
  for (const y of [0.16, 2.98, 3.47]) m.box(trim, -1.17, y, -0.11, 4.13, 0.12, 0.21)
  for (let i = 0; i < 6; i++) {
    m.box('!#ffefbf', -2.93 + 0.68 * i, 3.38, -0.47, 0.21, 0.055, 0.29)
  }
}

function chinaHongKong(scene: T.Object3D, art: Art) {
  const m = new Module()
  entrance(m, art, false)
  const dusk = gradient('#181e2b', '#716056', '#252837')
  const bronze = new T.TorusGeometry(0.5, 0.09, 8, 28)
  m.panel(dusk, -1.17, 1.8, -2.1, 4.19, 3.54)
  for (let i = -1; i <= 1; i++) {
    const x = -1.17 + i * 1.23
    const h = 0.94 - i * 0.19
    m.box('#484044', x, h / 2, -1.03, 0.77, h, 0.72)
    m.box('!#ffce8d', x, h, -1.03, 0.79, 0.033, 0.76)
    m.add(bronze, i ? '#c98e54' : '#ffdd99', x, h + 0.51, -1.03, 0.68, 0.84, 0.64, 0, i * 0.46)
  }

  // Twin vertical light strips, black steel screen and limestone cheeks.
  const limestone = finish('#decfb5', '#f2e8cf26', 675, 32)
  m.box(limestone, -1.08, 6.01, -1.77, 4.84, 4.56, 3.47)
  m.panel(dusk, -1.12, 5.97, 0.005, 3.93, 4.54)
  for (let i = -3; i <= 3; i++) {
    const x = -1.12 + 0.65 * i
    m.box(graphite, x, 5.98, 0.095, 0.065, 4.54, 0.18)
    if (i % 2 === 0) for (const d of [0.09, 0.16]) {
      m.box('!#dbd8be', x + d, 5.96, 0.032, 0.021, 4.41, 0.034)
    }
  }
  for (const y of [3.76, 4.21, 6.39, 7.1, 8.22]) m.box(graphite, -1.12, y, 0.12, 3.97, 0.094, 0.18)
  m.box('#302b32', 2.42, 3.96, -0.38, 2.16, 0.47, 1.31)
  for (let i = 0; i < 4; i++) {
    m.box(graphite, 1.56 + i * 0.54, 4.21, 0.36, 0.38, 0.18, 0.44, -0.2)
    m.box(i === 2 ? '!#afebef' : '!#ffe7a7', 1.56 + i * 0.54, 4.15, 0.57, 0.29, 0.085, 0.06)
  }

  // The lower and upper masses share a narrow, recessed service court.
  m.box('#373639', 2.42, 12.08, -2.21, 2.16, 15.84, 2.64)
  for (const x of [1.89, 2.9]) {
    m.pipe('#9d8b75', x - 0.48, 12, -0.57, 0.073, 15.6)
    for (let i = 0; i < 6; i++) {
      const y = 4.92 + 1.34 * i + (x > 2 ? 0.33 : 0)
      m.box('#9a9283', x, y, -0.54, 0.84, 0.77, 0.72)
      m.pipe('#393d44', x, y, -0.165, 0.58, 0.055, Math.PI / 2)
      for (let j = -2; j <= 2; j++) m.box('#898982', x, y + j * 0.107, -0.119, 0.62, 0.029, 0.039)
      m.box(graphite, x, y - 0.42, -0.48, 0.91, 0.081, 0.86)
    }
  }
  m.box('#283c52', -1.08, 14.14, -1.77, 4.84, 11.72, 3.5)
  const blue = gradient('#36617e', '#7796ac', '#254961')
  for (let i = 0; i < 6; i++) {
    const x = -3.1 + 0.807 * i
    m.panel(blue, x, 14.14, 0.013, 0.785, 11.69)
    if (i % 3 === 1) m.box('#294457', x, 9.7 + i, 0.16, 0.76, 0.79, 0.058, -0.38)
  }
  for (let i = 0; i < 14; i++) m.box(graphite, -1.08, 8.31 + i * 0.85, 0.024, 4.84, 0.025, 0.035)
  m.finish(scene, '122–126 · China Hong Kong Centre', -33.4, -6).position.y = ground
}

// One folded metal diamond. Individual facets catch the moving view's daylight.
function diamond() {
  const shape = new T.BufferGeometry()
  const corners = [[0.5, 0], [0, 0.5], [-0.5, 0], [0, -0.5]]
  const faces = corners.flatMap(([x, y], i) => [x, y, 0, ...corners[(i + 1) % 4], 0, 0.08, 0.07, 1])
  shape.setAttribute('position', new T.Float32BufferAttribute(faces, 3))
  shape.computeVertexNormals()
  return shape
}

function vipCommercial(scene: T.Object3D, art: Art) {
  const m = new Module()
  entrance(m, art, true)
  const amber = gradient('#502825', '#cf8144', '#733832')
  m.panel(amber, -1.17, 1.83, -1.85, 4.15, 3.42)
  const cartons = ['#8e3133', '#b18842', '#db9552', '#3a6459', '#e8c590']
  for (let i = 0; i < 4; i++) {
    const y = 0.51 + i * 0.58
    m.box('#662323', -1.17, y, -1.32, 4.04, 0.093, 0.66)
    m.box('!#ffd094', -1.17, y, -0.975, 4.04, 0.036, 0.037)
    for (let j = 0; j < 13; j++) {
      const x = -3 + 0.304 * j
      const h = 0.28 + (i + j) % 3 * 0.061
      m.box(cartons[(Math.floor(j / 2) + i * 2) % 5], x, y + 0.05 + h / 2, -1.26, 0.255, h, 0.23)
      m.box('#f9dfb5', x, y + 0.18, -1.14, 0.173, 0.088, 0.03)
    }
  }
  m.box('#e4d9bf', 0, 3.69, -0.15, 7, 0.28, 1.57)
  m.box('#877966', 0, 3.88, -1.6, 7, 0.1, 3.86)
  m.box('#887c69', 0, 6.33, -1.62, 7, 4.86, 3.89)
  const facet = diamond()
  for (let row = 0; row < 19; row++) {
    for (let j = 0; j < 14 - row % 2; j++) {
      m.add(facet, '#c4c4b8', -3.25 + j * 0.5 + row % 2 * 0.25,
        4.1 + row * 0.246, 0.33, 0.5, 0.492, 0.134)
    }
  }
  for (const x of [-3.43, 3.43]) m.box('#d5c6ad', x, 6.3, 0.345, 0.14, 4.86, 0.26)
  m.box('#423634', 0, 8.73, 0.12, 7, 0.13, 0.93)

  const concrete = finish('#baa586', '#ffca9c20', 84)
  const office = windowKit(116)
  m.box(concrete, 0, 14.35, -1.76, 7, 11.3, 3.45)
  m.box('#887970', -2.58, 14.36, 0.05, 1.38, 11.28, 0.24)
  m.pipe('#514947', -1.74, 14.36, 0.14, 0.105, 11.28)
  for (const y of [10.47, 13.93, 17.39]) {
    m.pipe('#ddc8a8', -2.58, y, 0.187, 0.79, 0.14, Math.PI / 2)
    m.pipe('#203344', -2.58, y, 0.23, 0.69, 0.117, Math.PI / 2)
    office(m, 0.91, y + 0.26, 4.69, graphite, true)
  }
  m.finish(scene, '116–120 · VIP Commercial Centre', -26.4, -6).position.y = ground
}

export function north(scene: T.Object3D, art: Art) {
  chinaHongKong(scene, art)
  vipCommercial(scene, art)
}
