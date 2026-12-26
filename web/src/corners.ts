import * as T from 'three'
import { label, Module, paint, print, seeded } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { ground, junction } from './walk'

// Both frontages turn onto the pedestrian branch. For a side facing -X,
// increasing local X runs back towards Canton Road.
const front = 6.18
export const returnDepth = 18.18
const depth = returnDepth - front

function imperial(scene: T.Object3D) {
  const edge = junction - 3
  const width = edge - 18.65
  const concrete = finish('#afaeaa', '#f7e9df29', 34, 32)
  const window = windowKit(73)
  const reveal = gradient('#28192b', '#562536', '#1e1526')
  const display = gradient('#8b4738', '#fed097', '#63352d')
  const glass = frontGlass('#a68b96')
  const title = print(label('帝 國 大 廈', 'IMPERIAL BUILDING', '#ffdea3'))
  const steel = '#464149'
  const gold = '#b48359'
  for (const side of [false, true]) {
    const m = new Module()
    const span = side ? depth : width
    const bays = side ? 5 : 2
    const step = span / bays
    m.box(concrete, 0, 13.92, -0.42, span, 13.06, 0.82)
    m.box('#361e2c', 0, 5.7, -0.25, span, 3.45, 0.4)
    m.panel(reveal, 0, 6.12, 0.008, span, 2.53)
    m.box('#251b24', 0, 3.94, -0.03, span, 1.14, 0.41)
    for (let i = 0; i < bays; i++) {
      const x = step * (i + 0.5) - span / 2
      for (let f = 0; f < 4; f++) {
        const y = 9.04 + f * 3.13
        window(m, x, y, step - 0.36, steel, (i + f) % 3 === 1)
        m.box(steel, x, y + 1.01, 0.22, step, 0.18, 0.57)
        m.box(steel, x, y - 0.59, 0.45, step, 0.047, 0.05)
        for (const s of [-1, 1]) m.box(steel, x + s * step * 0.33, y - 0.79, 0.45, 0.045, 0.43, 0.05)
      }
      m.box(concrete, x - step / 2 + 0.08, 13.92, 0.15, 0.18, 13.06, 0.48)
      m.pipe('#676063', x - step / 2 + 0.21, 13.86, 0.26, 0.09, 12.97)
      // Maroon vertical blades and the projecting wraparound fascia survive
      // the change of tenants. No current brand inferred from historic banners.
      for (let j = 0; j < 4; j++) {
        const dx = x + (j - 1.5) * step / 4
        m.box('#812643', dx, 6.07, 0.17, 0.1, 2.61, 0.49, 0, -0.14)
        m.box('#cc6076', dx - 0.035, 6.07, 0.405, 0.058, 2.61, 0.051)
      }
      m.box('#362322', x, 1.84, -0.56, step, 3.3, 0.2)
      m.panel(display, x, 1.84, -0.449, step - 0.26, 2.84)
      m.box('#4a2724', x, 0.56, -0.21, step, 0.68, 0.48)
      m.box(gold, x, 0.91, -0.2, step, 0.046, 0.49)
      for (let j = -1; j <= 1; j++) {
        const h = j ? 0.33 : 0.58
        const dx = x + j * step * 0.25
        m.box('#bf8851', dx, 0.94 + h / 2, -0.23, 0.41, h, 0.31)
        m.box('!#fee0a4', dx, 0.95 + h, -0.23, 0.43, 0.045, 0.32)
        m.pipe('#6a3536', dx, 1.11 + h, -0.23, 0.19, 0.28)
        m.pipe('!#ffeeaf', dx, 1.24 + h, -0.23, 0.2, 0.039)
      }
      m.panel(glass, x, 2.13, 0.039, step, 2.44)
      m.box('#32282e', x - step / 2 + 0.063, 1.81, -0.08, 0.137, 3.18, 0.49)
      m.box(gold, x - step / 2 + 0.063, 1.82, 0.17, 0.052, 3.2, 0.036)
      m.box('!#ffcd87', x, 3.34, 0.064, step - 0.16, 0.056, 0.12)
      m.pipe('!#ffe3b4', x, 4.4, 0.64, 0.19, 0.06)
    }
    m.panel(title, 0, 3.88, 0.199, 2.88, 0.88)
    // The front canopy caps the side return at the outside corner.
    m.box('#872446', side ? 0 : 0.48, 4.59, 0.41, span + (side ? 0 : 0.96), 0.34, 1.1)
    m.box('#d88c74', side ? 0 : 0.48, 4.74, 0.95, span + (side ? 0 : 0.96), 0.051, 0.045)
    m.box(concrete, 0, 7.42, 0.14, span, 0.21, 0.69)
    if (side) m.finish(scene, 'Imperial · Haiphong', edge, -front - depth / 2, Math.PI / 2)
    else m.finish(scene, 'Imperial · Canton', edge - width / 2, -front)
  }
}

// Low-contrast reflections span the mullions. Narrow bands of individual
// panes have a slightly different tint, without a per-frame capture.
function reflectedStreet(bays: number) {
  const w = bays * 72
  return print(paint(w, 288, c => {
    const rand = seeded(301)
    const g = c.createLinearGradient(0, 0, 0, 288)
    g.addColorStop(0, '#6b96ae')
    g.addColorStop(0.48, '#aac5c3')
    g.addColorStop(1, '#4d6a76')
    c.fillStyle = g
    c.fillRect(0, 0, w, 288)
    for (let x = -12; x < w;) {
      const y = Math.floor(40 + rand() * 178)
      const span = Math.floor(39 + rand() * 66)
      c.fillStyle = '#1b3554a1'
      c.fillRect(x, y, span, 288 - y)
      c.fillRect(x + 9, y - 7, span - 24, 7)
      for (let u = x + 3; u < x + span - 6; u += 9) {
        for (let v = y + 4; v < 288; v += 19) {
          c.fillStyle = rand() < 0.19 ? '#ffcb8c50' : '#10263655'
          c.fillRect(u, v, 6, 14)
        }
      }
      x += span + 3
    }
    for (let x = 0; x < w; x += 24) {
      c.fillStyle = rand() < 0.6 ? '#20385847' : '#32486a73'
      c.fillRect(x, 0, 24, 288)
      c.fillStyle = '#c5edf535'
      c.fillRect(x + 1, 0, 1, 288)
    }
    for (let y = 0; y < 288; y++) {
      for (let x = 64; x < w + 128; x += 211) {
        c.fillStyle = '#ceefe91f'
        c.fillRect(x - Math.floor(y * 0.45), y, 37, 1)
      }
    }
  }))
}

function silvercord(scene: T.Object3D) {
  const edge = junction + 3
  const width = 44
  const mullion = '#566677'
  const light = '!#ffeac3'
  const glass = frontGlass()
  const inside = gradient('#95744e', '#eccda0', '#4d362b')
  const name = print(label('SILVERCORD', '新  港  中  心', '#ffebc7', '', 512))
  // A simplified retail podium with a suspended glass canopy. Leave tenants unassigned.
  for (const side of [false, true]) {
    const m = new Module()
    const span = side ? depth : width
    const bays = side ? 3 : 11
    const step = span / bays
    m.box('#233142', 0, 12.09, -0.49, span, 16.52, 0.97)
    m.panel(reflectedStreet(bays), 0, 12.78, 0.024, span, 14.84)
    m.box('#202a36', 0, 4.64, 0, span, 1.53, 0.57)
    m.box('#493d32', 0, 2.12, -1.27, span, 4, 0.13)
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step - span / 2
      const entry = !side && i === 1
      m.panel(inside, x, 2.06, -1.18, step, 3.69)
      m.box('#a69884', x, ground - 0.034, -0.59, step, 0.068, 1.21)
      if (entry) {
        m.panel(name, x, 4.84, 0.298, 3.81, 0.99)
        for (const s of [-1, 1]) {
          m.box('#383a42', x + s * 0.83, 1.85, -0.98, 1.53, 3.4, 0.22)
          m.pipe('#dca666', x + s * 0.17, 1.44, 0.13, 0.059, 1.17)
        }
      } else if (i % 3 === 2) {
        m.box('#503837', x, 1.98, -0.92, step, 3.62, 0.47)
        for (let j = -2; j <= 2; j++) {
          const dx = x + j * 0.7
          m.box('#755e46', dx, 1.99, -0.52, 0.63, 3.54, 0.26)
          for (let k = 0; k < 4; k++) {
            const y = 0.68 + k * 0.71
            m.box('#392831', dx, y, -0.31, 0.63, 0.08, 0.31)
            m.box(light, dx, y + 0.037, -0.14, 0.59, 0.03, 0.03)
            m.box((j + k) % 2 ? '#bb7045' : '#33272e', dx, y + 0.2, -0.27, 0.43, 0.31, 0.17)
            m.box('#cc9457', dx, y + 0.412, -0.27, 0.16, 0.14, 0.033)
          }
        }
      } else {
        m.box('#3d4149', x, 0.53, -0.51, step, 0.62, 1.11)
        for (let j = -1; j <= 1; j++) {
          const dx = x + j * 0.94
          m.pipe(j ? '#474552' : '#af8959', dx, 1.09, -0.65, 0.71, j ? 0.53 : 0.88)
          m.box(light, dx, 3.72, -0.63, 0.48, 0.08, 0.31)
          m.box(['#884b33', '#392d3c', '#b69363'][(j + i + 1) % 3], dx, j ? 1.57 : 1.75, -0.65, 0.49, 0.44, 0.25)
          m.box('#c49251', dx, j ? 1.86 : 2.04, -0.65, 0.17, 0.17, 0.048)
        }
      }
      m.panel(glass, x, 2.05, 0.063, step, 3.67)
      for (let k = 0; k < 3; k++) {
        const dx = x + (k - 1) * step / 3
        m.box(mullion, dx - step / 6, 12.81, 0.084, 0.05, 14.89, 0.13)
      }
      m.box('#a49783', x - step / 2 + 0.09, 2.11, -0.44, 0.23, 3.8, 1.21)
      m.box(mullion, x, 2.02, 0.079, 0.064, 3.6, 0.069)
      m.box(mullion, x, 4.04, 0.78, 0.098, 0.12, 1.38)
      m.box('#909598', x, 4.57, 0.81, 0.044, 0.052, 1.57, 0.73)
    }
    m.box(mullion, 0, 4, 1.45, span, 0.108, 0.08)
    m.box(light, 0, 3.91, 0.24, span, 0.049, 0.1)
    m.panel(glass, 0, 4.09, 0.84, span, 1.31, -Math.PI / 2)
    for (let i = 0; i < 6; i++) {
      m.box(mullion, 0, 5.41 + i * 2.93, 0.13, span, 0.21, 0.22)
      m.box('#b4bac2', 0, 5.47 + i * 2.93, 0.25, span, 0.044, 0.061)
    }
    if (side) m.finish(scene, 'Silvercord · Haiphong', edge, -front - depth / 2, -Math.PI / 2)
    else m.finish(scene, 'Silvercord · Canton', edge + width / 2, -front)
  }
}

export function corners(scene: T.Object3D) {
  imperial(scene)
  silvercord(scene)
}
