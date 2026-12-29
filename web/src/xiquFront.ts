import * as T from 'three'
import {type Art, Module, label, paint, print, seeded} from './art'

// East side of Canton Road. See references/blocks/tst-canton-demo/xiqu-ride.md.
export function parkLeaves(art: Art) {
  // The same crown cut as the pavement trees. Tint only the deep, shaded layer.
  const map = art.items.clone()
  map.repeat.set(657 / 1330, 569 / 1182)
  map.offset.set(41 / 1330, 1 - 618 / 1182)
  const crown = new T.MeshLambertMaterial({map, alphaTest: 0.43, side: T.DoubleSide})
  const shade = crown.clone()
  shade.color.set('#87aa95')
  return (m: Module, x: number, y: number, z: number, w: number, h: number) => {
    m.panel(shade, x, y, z - 0.35, w, h)
    m.panel(crown, x - w * 0.19, y + h * 0.17, z, w * 0.66, h * 0.93, 0, -0.21)
    m.panel(crown, x + w * 0.21, y + h * 0.14, z + 0.16, w * 0.58, h * 0.78, -0.12, 0.27)
  }
}

export type Crown = ReturnType<typeof parkLeaves>

// Continuous courses over the compressed slope. A different cut per stone,
// with deep joints and warm aggregate catching light along the chipped edges.
export function revetment(w: number, h: number) {
  const width = Math.round(w * 40), height = Math.round(h * 40)
  const rng = seeded(width * 7 + height)
  const map = paint(width, height, c => {
    c.fillStyle = '#504c42'
    c.fillRect(0, 0, width, height)
    const count = Math.round(h / 0.44), dy = height / count
    for (let i = 0; i < count; i++) {
      const y = Math.floor(i * dy)
      for (let x = -Math.floor(22 * rng()); x < width;) {
        const dx = 17 + Math.floor(27 * rng()), cut = 2 + Math.floor(5 * rng())
        c.fillStyle = ['#a89c83','#817767','#827e6b','#c2ad91','#96866c','#b9aa94'][Math.floor(6 * rng())]
        c.beginPath()
        c.moveTo(x + 1, y + cut)
        c.lineTo(x + cut, y + 1)
        c.lineTo(x + dx - 3, y + 1)
        c.lineTo(x + dx, y + dy - cut)
        c.lineTo(x + dx - cut, y + dy)
        c.lineTo(x + 2, y + dy - 1)
        c.fill()
        c.fillStyle = '#ffefd07a'
        c.fillRect(x + cut, y + 1, dx - cut - 4, 1)
        c.fillStyle = '#3a28243d'
        c.fillRect(x + 2, y + dy - 3, dx - cut, 2)
        for (let j = 0; j < 33; j++) {
          c.fillStyle = j % 3 ? '#311d1519' : '#fffbdd33'
          c.fillRect(x + Math.floor(rng() * dx), y + Math.floor(rng() * dy), 1 + Math.floor(rng() * 4), 2)
        }
        x += dx
      }
    }
    const stain = c.createLinearGradient(0, 0, 0, height)
    stain.addColorStop(0, '#27251fea')
    stain.addColorStop(0.18, '#27251f11')
    stain.addColorStop(0.77, '#41562d00')
    stain.addColorStop(1, '#25301678')
    c.fillStyle = stain
    c.fillRect(0, 0, width, height)
  })
  return new T.MeshLambertMaterial({map})
}

export function playCourt(m: Module, crown: Crown) {
  const teal = '#146957', white = '#f8efcd'
  // South end elevation faces the court, beyond the play area.
  m.box('#c4ba99', -3.68, 5.2, -6.43, 0.56, 10.4, 10)
  for (let i = 0; i < 3; i++) {
    const y = 2.6 + i * 2.85
    m.box('#7bb79c', -3.33, y, -6.31, 0.23, 0.84, 9.68)
    m.box('#314853', -3.36, y + 1.25, -6.31, 0.15, 1.5, 9.4)
    for (let j = 0; j < 12; j++) m.box(white, -3.24, y + 1.25, -2.1 - j * 0.77, 0.12, 1.59, 0.065)
  }
  for (const s of [-1, 1]) {
    m.pipe('#534233', 2.25 * s, 3.1, -10.4, 0.25, 6.2)
    crown(m, 2.25 * s, 5.4, -9.2, 6.4, 6.8)
    m.box(white, s * 2.37, 0.17, -7.12, 0.065, 0.04, 5.07)
    m.box(white, 0, 0.17, -7.12 + s * 2.5, 4.8, 0.04, 0.065)
    m.pipe('#d8af3d', s * 2.5, 0.95, -7.12, 0.11, 1.65)
  }
  m.box('#327c90', 0, 0.14, -7.12, 4.72, 0.04, 4.98)
  m.panel(print(paint(240, 40, c => {
    c.fillStyle = '#1e322b'
    for (let x = 0; x < 240; x += 4) c.fillRect(x, 0, 1, 40)
    for (let y = 0; y < 40; y += 4) c.fillRect(0, y, 240, 1)
  })), 0, 1.3, -7.12, 5, 0.79)
  m.box(white, 0, 1.71, -7.12, 5, 0.083, 0.054)
  // Recessed play surfaces and colour blocks from the 2024 district survey.
  m.box('#a04d42', 0, 0.15, -3.26, 2.61, 0.04, 1.86)
  for (const s of [-1, 1]) {
    m.pipe('#eba22f', 0.51 * s, 0.79, -3.38, 0.108, 1.32)
    m.pipe('#fbce47', 0.51 * s, 1.46, -3.38, 0.16, 0.1)
  }
  m.box('#3a56ab', 0, 0.82, -3.38, 0.93, 0.94, 0.15)
  m.pipe('#86c558', 0, 0.92, -3.27, 0.69, 0.13, Math.PI / 2)
  m.pipe('#fcc23c', 0, 0.92, -3.17, 0.31, 0.11, Math.PI / 2)
  for (const s of [-1, 1]) {
    m.box(teal, s * 1.7, 1.52, -0.5, 0.22, 3.04, 0.32)
    m.box('#bdb99b', s * 1.7, 0.46, -0.48, 0.46, 0.92, 0.51)
    m.box('#e4d59f', s * 2.36, 1.02, -3.64, 1.9, 0.34, 0.11)
  }
  m.box('#659370', 0, 3.62, -0.83, 7.98, 0.18, 1.25)
  m.box('#f4c155', 0, 2.97, -0.42, 3.76, 0.053, 0.15)
}

export function schoolGates(m: Module, crown: Crown) {
  const cream = '#e8dac1', green = '#27706b'
  // 178. A paired grille, a centre pier and a deep green band below the classrooms.
  m.box('#b3a38f', 5.14, 0.1, -1.26, 7.05, 0.2, 2.31)
  m.box('#247464', 5.14, 3.12, -1.96, 7.05, 0.67, 0.23)
  m.box(cream, 5.14, 2.76, -1.57, 7.26, 0.21, 1.95)
  for (const x of [1.77, 3.88, 6.4, 8.51]) m.box(cream, x, 1.42, -1.22, 0.31, 2.76, 0.66)
  for (const x of [2.82, 7.46]) {
    m.box('#668882', x, 0.72, -1.27, 1.84, 1.11, 0.14)
    for (let i = -5; i <= 5; i++) m.box('#9baea3', x + i * 0.166, 1.42, -1.2, 0.044, 2.48, 0.07)
    for (const y of [0.24, 1.14, 2.07, 2.49]) m.box(green, x, y, -1.16, 1.92, 0.09, 0.096)
    m.box('!#fff3c6', x, 2.59, -0.93, 1.26, 0.06, 0.18)
  }
  m.box('#edd9c2', 5.14, 1.42, -1.26, 2.34, 2.57, 0.45)
  m.panel(print(label('178', 'CANTON ROAD', '#ebd6ad', '#215457', 291)), 5.14, 1.72, -1.024, 1.59, 0.75)
  for (const x of [1.73, 8.55, 11.89]) {
    m.pipe('#a99577', x, 6.06, -1.56, 0.12, 12.12)
    for (let j = 0; j < 4; j++) m.pipe('#64594c', x, 1.24 + j * 2.94, -1.56, 0.16, 0.12)
  }
  m.pipe('#544436', 10.31, 2.36, -0.93, 0.23, 4.72)
  crown(m, 10.31, 4.84, -1.15, 3.27, 4.02)
  // 180. Deep doors and granite piers behind the railings.
  for (const x of [-11.48, -7.12]) {
    m.box('#b3a18f', x, 1.45, -0.56, 0.79, 2.9, 0.83)
    m.box('#6f5954', x, 0.56, -0.55, 0.89, 1.12, 0.93)
    m.box('#ebd7b4', x, 2.89, -0.56, 0.94, 0.17, 1.05)
  }
  for (const dx of [-1.21, -0.4, 0.4, 1.21]) {
    m.box('#487978', -9.29 + dx, 1.23, -1.88, 0.74, 2.45, 0.14)
    m.box('#90b8b0', -9.29 + dx, 1.73, -1.78, 0.68, 1.32, 0.08)
  }
  m.box('#4b3733', -9.28, 2.89, -0.54, 3.58, 0.84, 0.39)
  m.panel(print(label('麗澤中學', 'LAI CHACK MIDDLE SCHOOL', '#ffe6b5', '', 494)), -9.28, 2.91, -0.333, 3.44, 0.81)
  const rng = seeded(180)
  const board = paint(315, 125, c => {
    c.fillStyle = '#173a48'
    c.fillRect(0, 0, 315, 125)
    for (let i = 0; i < 5; i++) {
      const x = 11 + i * 60, y = 9 + Math.floor(15 * rng())
      const ink = ['#478eb1', '#e08042', '#477865', '#b84851', '#5062a3'][i]
      c.fillStyle = '#fff4d5'
      c.fillRect(x, y, 53, 88)
      c.fillStyle = ink
      c.fillRect(x, y, 53, 17)
      for (let j = 0; j < 18; j++) c.fillRect(x + 4 + Math.floor(rng() * 32), y + 22 + Math.floor(rng() * 23), 11, 10)
      for (let j = 0; j < 5; j++) c.fillRect(x + 3, y + 60 + j * 5, 24 + Math.floor(rng() * 21), 2)
    }
  })
  m.panel(new T.MeshLambertMaterial({map: board}), -4.26, 1.45, -0.035, 3.1, 1.24)
  m.pipe('#574335', -0.93, 1.82, -1.22, 0.28, 3.64)
  crown(m, -0.93, 3.86, -1.27, 4.74, 3.34)
}
