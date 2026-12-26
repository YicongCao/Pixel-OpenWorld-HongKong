import { avenue } from './avenue'
import { crossings } from './transit'
import { furniture } from './furniture'
import * as T from 'three'
import { type Art, Module, paint, repeated, seeded, shade } from './art'
import { bin, crates, ground as g, bounds, end, junction, planters, trees } from './walk'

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
  function tree(x: number, z: number, scale: number, ground: number, lift = 0) {
    const y = ground + lift + scale * 5.32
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
    // High, narrow crowns around the corner leave the shop signs visible.
    const corner = x > 10
    tree(x, -0.96, (corner ? 0.6 : 0.81) + rng() * 0.19, g, corner ? 4.32 : 0.85)
  }
  for (const x of planters) {
    m.panel(pot, x, g + 0.78, -5.16, 1.04, 1.56)
    m.panel(shadow, x, g + 0.016, -5.12, 1.65, 0.85, -Math.PI / 2)
  }
  for (const x of crates.slice(2)) {
    m.panel(boxes, x, g + 0.56, -4.92, 1.38, 1.12)
    m.panel(shadow, x, g + 0.016, -4.92, 2.37, 1.05, -Math.PI / 2)
  }
  m.panel(litter, bin.x, g + 0.55, bin.z, 0.7, 1.1)
  m.panel(shadow, bin.x, g + 0.016, bin.z, 1.4, 0.87, -Math.PI / 2)
}

export function street(scene: T.Object3D, art: Art) {
  const m = new Module()
  const road = new T.MeshLambertMaterial({ map: repeated(art.asphalt, 58, 2) })
  const paving = (u: number, v: number) => new T.MeshLambertMaterial({
    map: repeated(art.paving, u / 3.5, v / 3.5), color: '#e7ddd6',
  })
  m.panel(road, 0, 0, 5.9, 480, 13.8, -Math.PI / 2)
  const walk = paving(480, 7)
  for (const z of [-3.5, 15.3]) m.panel(walk, 0, g, z, 480, 7, -Math.PI / 2)
  for (const [x, width, depth] of [[junction, 6.08, 39], [141, 8.7, 19]]) {
    m.panel(paving(width, depth), x, g, -7 - depth/2, width, depth, -Math.PI/2)
  }
  for (const z of [0, 11.8]) {
    for (let i = -211; i < 226; i++) {
      const ramp = crossings.some(x => Math.abs(i - x) < 2)
      m.box(ramp ? '#d0a666' : '#c6baa3', i, g/2, z, 0.983, g, ramp ? 0.73 : 0.31)
    }
  }
  const post = (x: number, z: number) => {
    m.pipe('#394754', x, g + 0.5, z, 0.17, 1)
    m.pipe('#ddd0ad', x, g + 0.88, z, 0.183, 0.15)
  }
  for (let i = -3; i <= 3; i++) {
    for (const z of [-3, 14.8]) {
      post(bounds.north - 0.5, z + i * 0.86)
      post(bounds.south + 0.5, z + i * 0.86)
    }
    post(junction + i * 0.86, end)
    post(141 + i * 1.08, -23.94)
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
  return avenue(scene, art)
}
