import * as T from 'three'
import { type Art, label, Module, paint, print, repeated, seeded, shade } from './art'
import { bin, crates, ground as g, half, end, junction, planters, sign, stop, trees } from './walk'

function prop(art: Art, x: number, y: number, w: number, h: number) {
  const map = art.items.clone()
  map.repeat.set(w / 1330, h / 1182)
  map.offset.set(x / 1330, 1 - (y + h) / 1182)
  return new T.MeshLambertMaterial({ map, alphaTest: 0.45, side: T.DoubleSide })
}

function planting(m: Module, art: Art) {
  const leaves = prop(art, 41, 49, 657, 569)
  const pot = prop(art, 812, 45, 393, 591)
  const boxes = prop(art, 734, 712, 513, 418)
  const litter = prop(art, 221, 678, 286, 452)
  const shadow = shade(art.contact)
  const rng = seeded(197)
  function tree(x: number, z: number, scale: number, ground: number) {
    const y = ground + scale * 5.32
    m.pipe('#684735', x, (ground + y) / 2, z, 0.39 * scale, y - ground)
    for (const s of [-1, 1]) {
      m.pipe('#704e38', x + s * 0.47 * scale, y - scale * 1.44, z, 0.18 * scale,
        2.2 * scale, 0, -0.45 * s)
      m.panel(leaves, x + s * 1.12 * scale, y - 0.36 * scale, z - 0.39, 3.84 * scale,
        (2.96 + rng()) * scale, -0.12, s * -0.52)
    }
    m.panel(leaves, x, y + scale * 0.28, z + 0.12, 4.89 * scale, 4.36 * scale)
    m.panel(leaves, x + 0.54 * scale, y, z + 0.84, 3.4 * scale, 2.91 * scale, 0.5, 0.39)
    m.panel(leaves, x, y + 0.32, z, 4.52 * scale, 3.58 * scale, -1.05)
    m.panel(shadow, x, ground + 0.02, z, 4.5, 1.96, -Math.PI / 2)
  }
  for (const x of trees) {
    m.box('#3b3a34', x, g, -0.96, 1.16, 0.11, 1.01)
    for (let n = -5; n <= 5; n++) m.box('#6d6051', x + n * 0.1, g + 0.06, -0.96, 0.045, 0.03, 0.9)
    tree(x, -0.96, 0.81 + rng() * 0.19, g)
  }
  for (const x of [-41, -23, -14, 5, 21, 35]) tree(x, 15.4, 0.81 + rng() * 0.15, g)
  for (const x of planters) {
    m.panel(pot, x, g + 0.78, -5.16, 1.04, 1.56)
    m.panel(shadow, x, g + 0.016, -5.12, 1.65, 0.85, -Math.PI / 2)
  }
  for (const x of crates) {
    m.panel(boxes, x, g + 0.56, -4.92, 1.38, 1.12)
    m.panel(shadow, x, g + 0.016, -4.92, 2.37, 1.05, -Math.PI / 2)
  }
  m.panel(litter, bin.x, g + 0.55, bin.z, 0.7, 1.1)
  m.panel(shadow, bin.x, g + 0.016, bin.z, 1.4, 0.87, -Math.PI / 2)
}

function furniture(m: Module) {
  const steel = '#465152'
  const red = '#b32331'
  for (const [start, finish] of [[-34, -30], [-26, -20], [-17, -9], [-7, -3], [0, 3], [7, 11],
    [14, 18], [21.8, 23], [29, 33.7]]) {
    const n = Math.ceil((finish - start) / 1.8)
    for (let i = 0; i <= n; i++) {
      const x = start + (finish - start) * i / n
      m.pipe(steel, x, g + 0.5, -0.19, 0.064, 1)
      m.pipe(steel, x, g + 0.04, -0.19, 0.16, 0.08)
    }
    for (const y of [0.26, 0.91]) {
      m.pipe(steel, (start + finish) / 2, g + y, -0.19, 0.063, finish - start, 0, Math.PI / 2)
    }
    for (let x = start + 0.22; x < finish; x += 0.245) m.pipe(steel, x, g + 0.58, -0.19, 0.026, 0.65)
  }
  const { x, z } = stop
  m.pipe(red, x, g + 1.58, z, 0.083, 3.16)
  m.pipe('#ffebdf', x, g + 3.07, z, 1.1, 0.096, Math.PI / 2)
  m.pipe(red, x, g + 3.07, z + 0.04, 1.04, 0.088, Math.PI / 2)
  m.panel(print(label('九巴', 'KMB', '#fff9d9', '', 168)), x, g + 3.07, z + 0.1, 0.8, 0.61)
  m.box(red, x, g + 1.69, z, 0.75, 1.41, 0.12)
  m.box('#ffede4', x, g + 1.69, z + 0.04, 0.69, 1.32, 0.1)
  m.panel(print(label('港威酒店', 'Gateway Hotel', '#29293a', '#fffbeb', 310)), x, g + 2.17, z + 0.1, 0.66, 0.3)
  m.panel(print(label('271', '', '#b01426', '#fffdf4', 206)), x, g + 1.78, z + 0.1, 0.62, 0.36)
  m.box(red, x, g + 2.44, z, 0.91, 0.06, 0.41)
  for (let i = 0; i < 4; i++) m.box(steel, x, g + 1.2 + i * 0.083, z + 0.1, 0.53, 0.027, 0.026)
  m.pipe(steel, sign.x, g + 1.91, sign.z, 0.126, 3.82)
  for (const [i, text, eng] of [[0, '廣東道', 'Canton Road'], [1, '海防道', 'Haiphong Road']] as const) {
    const dx = sign.x + (i ? 0.88 : -0.88)
    const y = g + 3.4 - i * 0.79
    m.box('#e1e0d3', dx, y, sign.z, 2.48, 0.77, 0.11)
    m.panel(print(label(text, eng, '#fffef4', '#194439')), dx, y, sign.z + 0.066, 2.39, 0.7)
  }
}

export function street(scene: T.Object3D, art: Art) {
  const m = new Module()
  const road = new T.MeshLambertMaterial({ map: repeated(art.asphalt, 18, 2) })
  const paving = (u: number, v: number) => new T.MeshLambertMaterial({
    map: repeated(art.paving, u / 3.5, v / 3.5), color: '#e7ddd6',
  })
  m.panel(road, 0, 0, 6, 124, 14, -Math.PI / 2)
  m.panel(paving(120, 7), 0, g, -3.5, 120, 7, -Math.PI / 2)
  m.panel(paving(6, 39), junction, g, -26.5, 6, 39, -Math.PI / 2)
  m.box('#9e9590', 0, 0, 14, 118, g * 2, 5)
  const grate = print(paint(80, 32, c => {
    c.fillStyle = '#2d2e32'
    c.fillRect(0, 0, 80, 32)
    c.fillStyle = '#766f67'
    for (let i = 0; i < 13; i++) c.fillRect(6 * i + 1, 2, 2, 28)
  }))
  for (let i = -48; i < 48; i++) {
    m.box('#c6baa3', i * 1.18, g * 0.51, 0, 1.16, g, 0.31)
    if (i % 5 === 0) {
      m.panel(grate, i * 1.18, 0.014, 0.43, 1.02, 0.45, -Math.PI / 2)
      m.box('#dfdcd0', i * 1.18, 0.006, 4.99, 2.6, 0.01, 0.13)
    }
  }
  for (const z of [0.79, 1.03]) m.box('#e7b136', 0, 0.006, z, 114, 0.008, 0.106)
  // Physical limits of this slice, separate from map facts.
  for (const x of [-half, half, junction]) {
    const side = x === junction
    for (let i = -3; i <= 3; i++) {
      const dx = side ? x + i * 0.86 : x
      const z = side ? end : -3 + i * 0.86
      m.pipe('#394754', dx, g + 0.5, z, 0.17, 1)
      m.pipe('#ddd0ad', dx, g + 0.88, z, 0.183, 0.15)
    }
  }
  // Cast shadows from the far pavement and mottled light under the trees.
  // Only the ground receives these broad penumbras. Small shadows use the live sun.
  const shadeField = paint(1536, 288, c => {
    const rand = seeded(331)
    const gradient = c.createLinearGradient(0, 0, 0, 288)
    gradient.addColorStop(0, '#170e1fdc')
    gradient.addColorStop(0.11, '#3415221c')
    gradient.addColorStop(0.31, '#1d244200')
    gradient.addColorStop(0.58, '#14132e48')
    gradient.addColorStop(1, '#090f22ba')
    c.fillStyle = gradient
    c.fillRect(0, 0, 1536, 288)
    c.clearRect(768 + (junction - 3) * 16, 0, 6 * 16, 32)
    for (const x of trees) {
      for (let i = 0; i < 800; i++) {
        const t = rand() * Math.PI * 2
        const r = rand()
        const dx = 768 + x * 16 + Math.cos(t) * r * 79
        const dy = 73 + Math.sin(t) * r * 43
        c.fillStyle = '#080c2426'
        c.fillRect(dx + (80 - dy) * 0.87, dy, rand() * 8 + 2, rand() * 6 + 2)
      }
    }
  })
  const upper = shadeField.clone()
  upper.repeat.y = 6.36 / 18
  upper.offset.y = 1 - upper.repeat.y
  shadeField.repeat.y = upper.offset.y
  m.panel(shade(upper), 0, g + 0.004, -3.18, 96, 6.36, -Math.PI / 2)
  m.panel(shade(shadeField), 0, 0.005, 5.82, 96, 11.64, -Math.PI / 2)
  furniture(m)
  planting(m, art)
  m.finish(scene, 'Canton Road · surface and street furniture')
}
