import { cantonNorth } from './cantonNorth'
import { cantonSouth } from './cantonSouth'
import * as T from 'three'
import { type Art, Module, paint, print, repeated, seeded } from './art'
import { junction } from './walk'
import { showroom } from './showroom'
import { manley } from './manley'
import { hanley } from './hanley'
import { plaza } from './plaza'
import { corners, returnDepth } from './corners'
import { north } from './north'

// Projecting sill, lintel, tiled piers, pipes, mullions, AC housings, fan hubs and brackets.
function tenement(scene: T.Object3D, art: Art, start: number, end: number, z: number,
  bays: number, yaw = 0) {
  const m = new Module()
  const width = end - start
  const step = width / bays
  const rand = seeded(Math.floor(start * 5701))
  const wall = new T.MeshLambertMaterial({ map: repeated(art.mosaic, width / 3, 5),
    color: '#e0e0da' })
  const windowColors = ['#b5a28d', '#d6dce0', '#bad3ca', '#ecd4b8']
    .map(color => new T.MeshLambertMaterial({ map: art.window, color }))
  const shop = new T.MeshLambertMaterial({ map: art.shop })
  const vent = print(paint(48, 32, c => {
    c.fillStyle = '#c3bbaa'
    c.fillRect(0, 0, 48, 32)
    c.fillStyle = '#493f3a'
    c.beginPath()
    c.arc(16, 16, 13, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#948b78'
    for (let i = 5; i < 30; i += 3) {
      c.fillRect(i, 4, 1, 24)
      c.fillRect(4, i, 26, 1)
      c.fillRect(34, i, 11, 1)
    }
    c.fillStyle = '#cdc6b6'
    c.fillRect(13, 13, 6, 6)
  }))
  const metal = '#454a4a'
  const sill = '#c4b29b'
  m.box('#776555', 0, 12.32, -3.2, width, 15.24, 6.1)
  m.panel(wall, 0, 12.32, -0.137, width, 15.24)
  m.box('#433938', 0, 2.54, -3.68, width, 4.85, 1.2)
  for (let i = 0; i < bays; i++) {
    const xo = -width / 2 + step * i
    const x = xo + step / 2
    m.box('#ab9179', xo + 0.13, 12.3, 0, 0.24, 15.26, 0.39)
    if (i % 3 === 0) {
      m.pipe(metal, xo + 0.12, 12.32, 0.32, 0.146, 15.27)
      for (let n = 0; n < 8; n++) m.pipe(sill, xo + 0.12, 5.5 + 1.88 * n, 0.32, 0.185, 0.12)
    }
    for (let f = 0; f < 5; f++) {
      const y = 6.26 + f * 3.02
      m.panel(windowColors[Math.floor(rand() * 4)], x + 0.1, y, -0.104, step - 0.4, 2.95)
      m.box(sill, x + 0.1, y - 0.33, 0.045, step - 0.58, 0.086, 0.43)
      m.box('#8b7562', x + 0.1, y + 1.12, 0.035, step - 0.52, 0.13, 0.38)
      if ((i + f * 3) % 4 === 2) {
        // Alternate open slats, blinds and short balconies at the same structural pitch.
        const tone = ['#b09371', '#698084', '#b4b298'][(i + f) % 3]
        for (let j = 0; j < 6; j++) {
          m.box(tone, x + 0.1, y + 0.96 - j * 0.113, 0.021, step - 0.79, 0.084, 0.095, -0.2)
        }
      }
      if (!yaw && (i * 3 + f) % 5 === 2) {
        m.box(sill, x, y - 0.35, 0.4, step - 0.17, 0.15, 0.95)
        m.box(metal, x, y + 0.46, 0.84, step - 0.17, 0.06, 0.055)
        for (let j = -6; j <= 6; j++) m.pipe(metal, x + j * (step - 0.2) / 12, y + 0.06, 0.84, 0.04, 0.8)
        for (const s of [-1, 1]) m.box(metal, x + s * (step - 0.2) / 2, y + 0.46, 0.45, 0.06, 0.06, 0.82)
      }
      if (rand() > 0.58) {
        for (let b = -1; b <= 1; b++) m.box(metal, x + 0.1 + b * step * 0.18, y + 0.43, 0,
          0.035, 1.34, 0.22)
      }
      if (rand() > 0.37) {
        const a = x + step * 0.31
        m.box('#ddd3b5', a, y - 0.86, 0.18, 0.86, 0.57, 0.62)
        m.panel(vent, a, y - 0.86, 0.502, 0.83, 0.55)
        for (const s of [-1, 1]) m.box(metal, a + s * 0.29, y - 1.18, 0.2, 0.079, 0.09, 0.74)
      }
    }
    if (yaw && i % 2 === 0) {
      // Blade lights perpendicular to the side-street shopfront.
      m.box('#57423b', x, 4.89, 0.89, 0.12, 0.12, 2.01)
      m.pipe('#3a343e', x, 4.62, 1.73, 0.09, 0.52)
      m.box('#392c30', x, 4.01, 1.73, 0.84, 0.96, 0.75)
      m.box(i % 4 ? '!#ffb350' : '!#fa7250', x, 4.01, 1.73, 0.88, 0.78, 0.62)
      for (let n = -1; n <= 1; n++) m.box('#382c29', x, 4.01, 1.73 + n * 0.17, 0.91, 0.84, 0.031)
    }
    m.box('#3b3932', x, 3.88, -0.59, step, 1.73, 1.25)
    m.box('#87756a', xo + 0.09, 2.51, -0.43, 0.24, 4.78, 1)
    m.panel(shop, x, 1.97, -0.31, step, 3.55)
    m.box('#22383b', x, 0.38, -0.2, step, 0.32, 0.27)
    m.box('#2a4141', x, 1.92, -0.11, 0.075, 3.13, 0.35)
    if (i % 5 === 2) {
      for (let n = 0; n < 21; n++) {
        m.box(n % 2 ? '#7c827e' : '#919897', x, 0.39 + n * 0.131, -0.04, step - 0.27, 0.13, 0.12, 0.16)
      }
    }
    const color = ['#12606b', '#8f392f', '#283f52', '#2c6462'][i % 4]
    m.box(color, x, 3.64, 0.47, step - 0.08, 0.11, 1.62, 0.36)
    for (let n = 0; n < 10; n++) {
      m.box(n % 2 || i % 3 ? color : '#b6a690', xo + step * (n + 0.5) / 10, 3.69, 0.47,
        step / 10 - 0.016, 0.05, 1.58, 0.36)
    }
    m.box(color, x, 3.25, 1.23, step, 0.26, 0.08)
    m.box('!#ffe3aa', x, 3.11, -0.08, step - 0.4, 0.07, 0.23)
  }
  m.box('#847164', 0, 4.86, 0.01, width, 0.18, 0.94)
  m.finish(scene, 'Shophouse · ' + start, yaw ? z : (start + end) / 2, yaw ? -(start + end) / 2 : z, yaw)
}

export function buildings(scene: T.Object3D, art: Art) {
  showroom(scene, art)
  north(scene, art)
  manley(scene, art)
  plaza(scene, art)
  hanley(scene, art)
  corners(scene)
  cantonNorth(scene, art)
  cantonSouth(scene, art)
  tenement(scene, art, returnDepth, 42, junction - 3, 7, Math.PI / 2)
  tenement(scene, art, returnDepth, 42, junction + 3, 7, -Math.PI / 2)
  tenement(scene, art, junction - 7, junction + 7, -42, 4)
}
