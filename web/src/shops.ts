import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded, shade } from './art'
import { ground as g, junction } from './walk'

// A faint, deliberately stylised opposite facade reflected across the panes.
// The counters, staircase, soffit and merchandise behind it have independent depth.
function glazing() {
  const map = paint(320, 128, c => {
    const gradient = c.createLinearGradient(0, 0, 0, 128)
    gradient.addColorStop(0, '#bce6ff3d')
    gradient.addColorStop(0.58, '#2a5a750f')
    gradient.addColorStop(1, '#28496226')
    c.fillStyle = gradient
    c.fillRect(0, 0, 320, 128)
    for (let i = 0; i < 8; i++) {
      const y = (i * 19) % 46
      c.fillStyle = '#2935521b'
      c.fillRect(i * 42, y, 38, 94)
      c.fillStyle = '#99bcda13'
      for (let j = 0; j < 6; j++) c.fillRect(i * 42 + j * 6, y, 4, 76)
    }
    c.fillStyle = '#d9f9ff17'
    for (let i = 0; i < 128; i++) {
      for (const x of [40, 137, 159, 275]) c.fillRect(x - Math.floor(i / 2), i, x === 159 ? 3 : 14, 1)
    }
  })
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

function wash(warm: string, mid: string, edge: string) {
  return print(paint(128, 128, c => {
    const grad = c.createRadialGradient(64, 58, 4, 64, 58, 81)
    grad.addColorStop(0, warm)
    grad.addColorStop(0.65, mid)
    grad.addColorStop(1, edge)
    c.fillStyle = grad
    c.fillRect(0, 0, 128, 128)
  }))
}

function showroom(scene: T.Object3D, art: Art) {
  const m = new Module()
  const glass = glazing()
  const light = wash('#ffffd9', '#ebab63', '#371d27')
  const floor = wash('#ffecba', '#d09e68', '#805842')
  const contact = shade(art.contact)
  const hues = ['!#ff956c', '!#73afec', '!#ea467f', '!#ffe9ba', '!#9ddacc']
  const metal = '#627784'
  m.box('#364452', 0, 6, -6.63, 22, 12, 0.2)
  for (const s of [-1, 1]) m.box(metal, 10.86 * s, 6, -3.25, 0.32, 12, 6.5)
  for (const base of [g, g + 5.16]) {
    m.box(metal, 0, base + 5.03, -3.15, 21.8, 0.26, 6.46)
    m.box('#e2ddcd', 0, base + 5.09, 0.1, 21.8, 0.05, 0.08)
    m.box('#2e2b34', 0, base + 2.47, -6.24, 21, 4.98, 0.38)
    for (const dx of [-8.68, -4.34, 0, 4.34, 8.68]) {
      m.panel(floor, dx, base + 0.01, -3.18, 4.34, 6.36, -Math.PI / 2)
    }
    for (let bay = -2; bay <= 2; bay++) {
      const x = bay * 4.16 - 0.5
      // Change the mix of device displays and backlit accessory niches by floor.
      m.box('#403d41', x, base + 2.04, -5.87, 3.76, 3.05, 0.32)
      m.panel(light, x, base + 2.06, -5.69, 3.59, 2.82)
      if ((bay + (base > 1 ? 1 : 0)) % 2) {
        m.box('#333037', x, base + 2.25, -5.54, 3, 1.75, 0.09)
        m.panel(wash('#ffefa5', bay < 0 ? '#f78886' : '#769dea', '#382873'),
          x, base + 2.25, -5.48, 2.86, 1.62)
        for (let i = -1; i <= 1; i++) {
          m.box('#191e33', x + i * 0.65, base + 2.25, -5.44, 0.52, 1, 0.04, 0, 0, -0.2)
          m.box(hues[i + 1], x + i * 0.65, base + 2.25, -5.4, 0.42, 0.88, 0.04, 0, 0, -0.2)
        }
      } else {
        for (let r = 0; r < 4; r++) {
          m.box('!#fff6ca', x, base + 0.97 + r * 0.57, -5.58, 3.52, 0.055, 0.27)
          for (let i = 0; i < 9; i++) {
            const k = (i + r * 3) % 8
            m.box(k < 5 ? hues[k] : '#545d71', x + (i - 4) * 0.37,
              base + 1.2 + r * 0.57, -5.58, 0.25, 0.37, 0.1)
          }
        }
      }
      m.box('#bf8960', x, base + 0.42, -5.51, 3.8, 0.78, 0.9)
      m.box('!#fff0bb', x, base + 4.45, -5.45, 3.9, 0.058, 0.2)
      if (bay === 2) continue
      const tx = x + 0.5
      m.panel(contact, tx, base + 0.026, -2.12, 5.4, 2.5, -Math.PI / 2)
      m.box('!#bd7a3e', tx, base + 0.96, -2.14, 3.25, 0.15, 1.26)
      m.box('!#ffd390', tx, base + 1.04, -2.14, 3.25, 0.02, 1.26)
      for (const s of [-1, 1]) m.box('#ad7043', tx + s * 1.46, base + 0.46, -2.14, 0.17, 0.92, 1.23)
      for (let i = -1; i <= 1; i++) {
        const dx = tx + i * 0.96
        const phone = (i + bay) % 3 === 0
        m.box('#a6b3bc', dx, base + 1.07, -1.98, phone ? 0.27 : 0.66, 0.046, 0.44)
        m.box('#202740', dx, base + 1.3, -2.09, phone ? 0.23 : 0.66, 0.42, 0.05, -0.3)
        m.box(hues[(i + bay + 3) % hues.length], dx, base + 1.31, -2.055, phone ? 0.16 : 0.58, 0.34, 0.02, -0.3)
      }
    }
    for (const x of [-10.37, -6.3, -2.07, 2.07, 6.3, 10.37]) {
      m.pipe('#afbec4', x, base + 2.45, -3.84, 0.45, 4.9)
      m.box('!#fff2bf', x, base + 4.87, -3.24, 0.07, 0.04, 6.1)
    }
    m.panel(glass, 0, base + 2.45, 0.02, 21.44, 4.9)
  }
  for (let i = 0; i < 24; i++) {
    m.box('#7995a1', 8.4, g + i * 0.215, -0.56 - i * 0.24, 2.42, 0.2, 0.26)
    m.box('!#dcf3ed', 8.4, g + 0.08 + i * 0.215, -0.42 - i * 0.24, 2.42, 0.024, 0.04)
    if (i % 3 === 0) m.pipe(metal, 7.25, g + 0.55 + i * 0.215, -0.53 - i * 0.24, 0.042, 1.1)
  }
  m.box('#e7dcd1', 7.25, g + 3.6, -3.37, 0.07, 0.075, 7.78, 0.731)
  for (let i = -4; i <= 4; i++) {
    m.box(metal, i * 2.42, 5.37, 0.06, 0.065, 10.68, 0.09)
    m.box('#d4d6ce', i * 2.42 - 0.029, 5.37, 0.12, 0.019, 10.68, 0.04)
  }
  for (const s of [-1, 1]) {
    m.box(metal, s * 1.22, 1.93, 0.09, 0.08, 3.4, 0.08)
    m.box('#f3deae', s * 0.12, 1.6, 0.21, 0.055, 0.94, 0.055)
  }
  // Fitted warm lights under each soffit, inset from the glass.
  for (let j = -8; j <= 8; j++) {
    for (const height of [4.83, 9.99]) {
      m.box('#433527', j * 1.2, height, -0.74, 0.31, 0.12, 0.27)
      m.box('!#ffffbe', j * 1.2, height - 0.074, -0.74, 0.22, 0.048, 0.21)
    }
  }
  m.box(metal, 0, 3.64, 0.09, 2.52, 0.08, 0.08)
  m.box(metal, 0, 0.24, 0, 21.8, 0.16, 0.18)
  m.panel(print(art.fruit), 0, 8.05, 0.2, 2.25, 2.67)
  m.box('#425867', 0, 14.8, -2.8, 22, 8.7, 5.55)
  for (let i = -5; i <= 5; i++) m.box(metal, i * 2, 14.8, 0, 0.15, 8.7, 0.15)
  m.finish(scene, 'Canton 100 · showroom', -11.9, -6.86)
}

function boutique(scene: T.Object3D, art: Art) {
  const m = new Module()
  const rand = seeded(238)
  const blush = ['!#fffdbd', '!#efa17f', '!#9e1549', '!#f59ab1', '!#7324aa', '!#ffdee1', '!#87d4c9']
  m.box('#391c31', 0, 2.51, -3.7, 9.4, 5, 0.5)
  m.box('#986d6b', 0, 0.22, -1.64, 9.4, 0.09, 3.28)
  for (const x of [-4.55, -1.4, 1.35, 4.55]) {
    m.box('#24182b', x, 2.03, -1.58, 0.15, 3.7, 3.4)
    m.box('#bb9d73', x, 2.03, 0.14, 0.034, 3.7, 0.045)
  }
  for (const x of [-3, 0, 3]) {
    const z = x === 0 ? -3.05 : -0.7
    m.box('#230b1e', x, 1.82, z - 0.42, 2.72, 3.3, 0.14)
    for (let i = 0; i < 5; i++) {
      const y = 0.68 + i * 0.52
      m.box('!#fffabe', x, y, z, 2.67, 0.06, 0.52)
      m.box('#852849', x, y - 0.06, z + 0.23, 2.67, 0.07, 0.06)
      for (let j = 0; j < 12; j++) {
        const h = 0.22 + rand() * 0.16
        const dx = x + (j - 5.5) * 0.215
        m.pipe(blush[Math.floor(rand() * blush.length)], dx, y + 0.03 + h / 2, z, 0.16, h)
        m.pipe(i % 2 ? '#b78646' : '!#fff4ec', dx, y + h + 0.065, z, 0.1, 0.07)
      }
    }
    m.box('!#ffe7b3', x, 3.42, z, 2.75, 0.13, 0.5)
  }
  m.box('#3d2134', 4.85, 2.52, -0.4, 0.81, 4.68, 1.06)
  m.box('#4b3646', -4.81, 2.52, -0.4, 0.39, 4.68, 1.06)
  m.box('#433036', 0, 0.29, -0.1, 9.24, 0.16, 0.41)
  for (const s of [-1, 1]) {
    m.box('#eeac80', s * 0.24, 1.73, 0.16, 0.045, 1.03, 0.04)
    m.box('#674751', s * 0.11, 1.92, 0.12, 0.037, 3.17, 0.04)
  }
  m.panel(glazing(), 0, 1.96, 0.08, 9.12, 3.36)
  m.box('#461328', 0, 4.22, -0.13, 9.5, 1.33, 1.56)
  m.panel(wash('#f5f9ff', '#b2cfe5', '#679aba'), 0, 4.22, 0.662, 9.38, 1.12)
  m.panel(print(art.cosmetics), 0, 4.25, 0.7, 3.13, 1.04)
  m.box('!#f13785', 0, 3.62, 0.71, 9.52, 0.083, 0.1)
  m.finish(scene, 'Canton 86–98 · cosmetics', 4, -6)
}

// Projecting sill, lintel, tiled piers, pipes, mullions, AC housings, fan hubs and brackets.
function tenement(scene: T.Object3D, art: Art, start: number, end: number, z: number,
  bays: number, yaw = 0, special = false) {
  const m = new Module()
  const width = end - start
  const step = width / bays
  const rand = seeded(Math.floor(start * 5701))
  const wall = new T.MeshLambertMaterial({ map: repeated(art.mosaic, width / 3, 5),
    color: special ? '#ffe5cf' : '#e0e0da' })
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
      if (!special && !yaw && (i * 3 + f) % 5 === 2) {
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
    if (special && i < 3) continue
    if (yaw && i % 2 === 0) {
      // Blade lights perpendicular to the side-street shopfront.
      m.box('#57423b', x, 4.89, 0.89, 0.12, 0.12, 2.01)
      m.pipe('#3a343e', x, 4.62, 1.73, 0.09, 0.52)
      m.box('#392c30', x, 4.01, 1.73, 0.84, 0.96, 0.75)
      m.box(i % 4 ? '!#ffb350' : '!#fa7250', x, 4.01, 1.73, 0.88, 0.78, 0.62)
      for (let n = -1; n <= 1; n++) m.box('#382c29', x, 4.01, 1.73 + n * 0.17, 0.91, 0.84, 0.031)
    }
    const lobby = special && i === 3
    m.box('#3b3932', x, 3.88, -0.59, step, 1.73, 1.25)
    m.box('#87756a', xo + 0.09, 2.51, -0.43, 0.24, 4.78, 1)
    m.panel(shop, x, 1.97, -0.31, step, 3.55)
    m.box('#22383b', x, 0.38, -0.2, step, 0.32, 0.27)
    m.box('#2a4141', x, 1.92, -0.11, 0.075, 3.13, 0.35)
    if (!special && i % 5 === 2) {
      for (let n = 0; n < 21; n++) {
        m.box(n % 2 ? '#7c827e' : '#919897', x, 0.39 + n * 0.131, -0.04, step - 0.27, 0.13, 0.12, 0.16)
      }
    }
    if (lobby) {
      m.box('#262b35', x, 4.15, 0, step, 1.31, 1.06)
      m.panel(print(label('文利大廈', 'MANLEY HOUSE')), x, 4.12, 0.55, step - 0.22, 0.92)
    } else {
      const color = ['#12606b', '#8f392f', '#283f52', '#2c6462'][i % 4]
      m.box(color, x, 3.64, 0.47, step - 0.08, 0.11, 1.62, 0.36)
      for (let n = 0; n < 10; n++) {
        m.box(n % 2 || i % 3 ? color : '#b6a690', xo + step * (n + 0.5) / 10, 3.69, 0.47,
          step / 10 - 0.016, 0.05, 1.58, 0.36)
      }
      m.box(color, x, 3.25, 1.23, step, 0.26, 0.08)
    }
    m.box('!#ffe3aa', x, 3.11, -0.08, step - 0.4, 0.07, 0.23)
  }
  m.box('#847164', 0, 4.86, 0.01, width, 0.18, 0.94)
  m.finish(scene, 'Shophouse · ' + start, yaw ? z : (start + end) / 2, yaw ? -(start + end) / 2 : z, yaw)
}

export function buildings(scene: T.Object3D, art: Art) {
  showroom(scene, art)
  boutique(scene, art)
  tenement(scene, art, -57, -22.82, -6, 10)
  tenement(scene, art, -1, junction - 3, -6, 7, 0, true)
  tenement(scene, art, junction + 3, 57, -6, 8)
  tenement(scene, art, 6.48, 42, junction - 3, 10, Math.PI / 2)
  tenement(scene, art, 6.48, 42, junction + 3, 10, -Math.PI / 2)
  tenement(scene, art, junction - 7, junction + 7, -42, 4)
}
