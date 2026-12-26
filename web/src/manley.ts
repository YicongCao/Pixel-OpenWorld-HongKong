import * as T from 'three'
import { type Art, label, Module, paint, print, seeded, shade } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { ground } from './walk'

// The reference has a reflective blue-silver honeycomb fascia over two display bays.
function fascia() {
  return print(paint(420, 60, c => {
    const colors = ['#334254', '#869eb0', '#55667c', '#97b0c4', '#496075']
    const g = c.createLinearGradient(0, 0, 420, 0)
    colors.forEach((color, i) => g.addColorStop(i / 4, color))
    c.fillStyle = g
    c.fillRect(0, 0, 420, 60)
    c.lineWidth = 0.9
    c.strokeStyle = '#bbecf4bb'
    for (let k = -1; k < 39; k++) {
      for (let j = -1; j <= 5; j++) {
        const x = k * 12
        const y = j * 14 + k % 2 * 7
        c.beginPath()
        c.moveTo(x - 8, y)
        for (const [a, b] of [[-4,-7], [4,-7], [8,0], [4,7], [-4,7], [-8,0]]) c.lineTo(x+a, y+b)
        c.stroke()
      }
    }
  }))
}

function cosmetics(scene: T.Object3D, art: Art) {
  const m = new Module()
  const rand = seeded(238)
  const glass = frontGlass()
  const mirror = gradient('#111b2b', '#82706a', '#201927')
  const brass = '#b08e66'
  const ink = '#201b27'
  const highlight = '!#ffe4a4'
  const shelf = gradient('#714836', '#ffe39e', '#ad6941')
  const cap = ['!#f0c486', '!#ffecd2', '#31263c']
  const bottles = ['!#fbe9b4', '!#f36d73', '!#9e1549', '!#f59ab1', '!#783476', '!#ffdee1', '!#52bcaf']
  function display(x: number, z: number, width: number, rows: number, refill = false) {
    const top = 0.6 + rows * 0.45
    m.box(ink, x, (top + ground) / 2, z - 0.2, width, top - ground, 0.67)
    m.panel(shelf, x, top / 2 + 0.28, z + 0.14, width - 0.13, top - 0.56)
    const n = Math.floor(width / 0.168)
    for (let r = 0; r < rows; r++) {
      const y = 0.57 + r * 0.45
      m.box('#5b2039', x, y, z + 0.27, width - 0.07, 0.08, 0.36)
      m.box(highlight, x, y + 0.041, z + 0.447, width - 0.12, 0.024, 0.03)
      // The three upper rows receive the separately animated trays in stock.ts.
      if (refill && r > 0) continue
      for (let i = 0; i < n; i++) {
        const dx = x + (i - (n - 1) / 2) * ((width - 0.13) / n)
        const h = 0.17 + rand() * 0.14
        const color = bottles[(r * 2 + Math.floor(i / 3) + n) % bottles.length]
        if ((r + i) % 3 === 1) {
          m.box(color, dx, y + 0.05 + h / 2, z + 0.29, 0.127, h, 0.12)
        } else {
          m.pipe(color, dx, y + 0.05 + h / 2, z + 0.29, 0.128, h)
          m.pipe(cap[r % 3], dx, y + h + 0.08, z + 0.29, 0.08, 0.073)
        }
        if (i % 3) m.panel('!#fff1da', dx, y + 0.13, z + 0.36, 0.084, 0.05)
      }
    }
    for (const s of [-1, 1]) m.box(ink, x + s * (width - 0.06) / 2, top / 2 + 0.14,
      z + 0.23, 0.055, top - 0.2, 0.53)
    m.box(highlight, x, top, z + 0.14, width, 0.09, 0.71)
  }

  m.box('#422130', 0, 2.47, -4.44, 8.43, 4.62, 0.2)
  m.panel(gradient('#fff4d3', '#dab593', '#784930'), 0, ground + 0.012, -2.16, 8.34, 4.46, -Math.PI / 2)
  for (const s of [-1, 1]) {
    m.box(ink, 4.12*s, 2.45, -2, 0.21, 4.5, 4.18)
    display(s * 2.15, -3.56, 3.73, 6)
  }
  display(-3, -1.45, 1.7, 5)
  display(2.1, -1.16, 1.93, 4, true)
  display(-0.44, -2.4, 0.77, 3)
  // Opaque stockroom strips screen the turnaround behind the service aisle.
  for (let j = 0; j < 10; j++) m.box(j % 2 ? '#412133' : '#562639', -1.86 + j * 0.119,
    1.67, -2.21, 0.122, 2.86, 0.044)
  m.box(brass, -1.32, 3.14, -2.21, 1.29, 0.09, 0.11)
  // Sorting bench, standing inside the glazing and clear of both entrances.
  m.box('#77203c', 0.68, ground + 0.35, -1.27, 0.77, 0.7, 0.66)
  m.box('#e0bd91', 0.68, ground + 0.725, -1.27, 0.82, 0.05, 0.69)
  // Flush cladding between the doors leaves a continuous aisle behind it.
  m.box(ink, -0.16, 1.95, 0.025, 0.69, 3.48, 0.15)
  m.panel(mirror, -0.16, 1.95, 0.101, 0.67, 3.48)
  m.panel(print(art.cosmetics), -0.16, 2.78, 0.122, 0.61, 0.22)
  for (const x of [-4, -2.04, -0.52, 0.21, 1.11, 3.16, 3.94]) {
    m.box(ink, x, 1.92, 0, 0.072, 3.36, 0.15)
    m.box(brass, x - 0.028, 1.92, 0.09, 0.021, 3.36, 0.03)
  }
  m.panel(glass, -3.02, 1.93, 0.06, 1.96, 3.44)
  m.panel(glass, 2.56, 1.93, 0.06, 2.9, 3.44)
  for (const x of [-1.28, 0.66]) m.box(ink, x, 3.43, 0.12, x < 0 ? 1.53 : 0.92, 0.099, 0.19)
  m.box('#292028', 0, 4.18, -0.45, 8.4, 1.39, 2.17)
  m.panel(fascia(), 0, 4.29, 0.66, 8.29, 1.03)
  m.panel(print(art.cosmetics), 0.26, 4.29, 0.71, 2.87, 0.97)
  m.panel(mirror, 0, 3.62, 0.66, 8.38, 0.23)
  for (const y of [3.77, 4.8]) m.box('!#cdedff', 0, y, 0.69, 8.34, 0.048, 0.06)
  for (let i = -5; i <= 5; i++) m.pipe(highlight, i * 0.74, 3.46, 0.4, 0.155, 0.072)
  m.finish(scene, 'Manley House · Sa Sa', 3.3, -6.12)
}

// The stock animation owns both sliding leaves, with a fixed track above each entrance.
export function receivingBay(scene: T.Object3D) {
  const glass = frontGlass()
  function leaf(x: number, width: number, sign: number) {
    const m = new Module()
    m.panel(glass, 0, 1.8, 0, width, 3.17)
    for (const side of [-1, 1]) {
      m.box('#372c30', side * (width - 0.035) / 2, 1.8, 0, 0.035, 3.17, 0.041)
      m.box('#97826c', 0, 1.8 + side * 1.56, 0, width, 0.046, 0.04)
    }
    m.box('#d7a059', sign * (0.14 - width / 2), 1.62, 0.066, 0.042, 1.04, 0.047)
    const obj = m.finish(scene, 'Manley House · sliding door ' + sign, x, -5.982)
    return (amount: number) => { obj.position.x = x + sign * (width + 0.044) * amount }
  }
  const left = leaf(2.02, 1.52, -1), right = leaf(3.96, 0.9, 1)
  return (service: number, shop: number) => { left(service); right(shop) }
}

function lobby(scene: T.Object3D, art: Art) {
  const m = new Module()
  const marble = finish('#c6ad95', '#ffeada1e', 24, 32)
  const bronze = '#563526'
  const sign = (text: string, h: number, y: number) => {
    const map = label(text, '', '#ffffff')
    m.panel(print(map, '#e3b887'), 0.018, y - 0.018, 0.185, 2.28, h)
    m.panel(print(map, '#301821'), 0, y, 0.209, 2.28, h)
  }
  m.box(marble, 0, 4.11, -0.17, 2.8, 1.52, 0.68)
  sign('文 利 大 廈', 0.58, 4.35)
  sign('MANLEY HOUSE', 0.42, 3.935)
  sign('廣東道 86–98 CANTON ROAD', 0.28, 3.56)
  m.panel(gradient('#fff1c8', '#976243', '#573930'), 0, ground + 0.014, -1.48, 2.8, 3.36, -Math.PI / 2)
  m.panel(gradient('#ffeac2', '#987964', '#684b44'), 0, 1.81, -3.09, 2.8, 3.26)
  for (const s of [-1, 1]) {
    m.box(marble, 1.27*s, 1.77, -1.45, 0.26, 3.32, 3.24)
    m.box(bronze, s * 1.12, 1.8, 0, 0.075, 3.06, 0.12)
    m.box('#998369', s * 0.42, 1.32, -3.03, 0.79, 2.24, 0.06)
    m.box(bronze, s * 0.105, 1.49, 0.062, 0.034, 0.68, 0.04)
    // Paired red lanterns observed in the entrance photograph.
    m.pipe('#ae2522', s * 0.79, 3.06, -0.08, 0.38, 0.35)
    m.pipe('!#ffc259', s * 0.79, 3.06, -0.08, 0.14, 0.45)
    m.pipe('#d59535', s * 0.79, 2.72, -0.08, 0.04, 0.28)
  }
  m.box('#473535', 0, 1.69, 0.018, 0.046, 2.91, 0.05)
  for (let i = 0; i < 6; i++) {
    m.box('#503930', 0.93, 0.66 + i * 0.225, -1.8, 0.32, 0.19, 1.73)
    m.box('#e7ceb0', 0.93, 0.7 + i * 0.225, -0.927, 0.15, 0.05, 0.02)
  }
  m.panel(frontGlass(), 0, 1.79, 0.031, 2.24, 3.12)
  m.panel(shade(art.contact), 0, ground + 0.023, -0.1, 2.76, 0.77, -Math.PI / 2)
  m.box('!#ffefbc', 0, 3.31, 0, 2.1, 0.066, 0.26)
  m.finish(scene, 'Manley House · entry', 8.9, -6.16)
}

export function manley(scene: T.Object3D, art: Art) {
  cosmetics(scene, art)
  lobby(scene, art)
  const m = new Module()
  const brick = finish('#b36854', '#f1d59a22', 47, 8)
  const stone = finish('#e0c29e', '#fbe3bb2e', 55, 16)
  const window = windowKit(81)
  m.box('#634940', 0, 12.5, -3.04, 11.2, 15.48, 6)
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.19
    const z = Math.abs(i) === 2 ? 0.25 : 0
    for (let j = 0; j < 5; j++) {
      const y = 6.98 + j * 3
      m.box(brick, x, y - 1.52, z, 2.2, 1, 0.5)
      m.box('#6e4c3b', x, y - 2.02, z + 0.15, 2.2, 0.083, 0.28)
      if (z) m.box('#2e2c2a', x, y, -0.13, 2.2, 2.04, 0.29)
      window(m, x, y, 1.8, '#897968', (i + j * 3) % 3 !== 0)
    }
    if (i === -2 || i === 1) m.box(stone, x + 1.08, 12.54, 0.19, 0.37, 15.46, 0.77)
    if (i === 0 || i === 2) {
      m.pipe('#553d31', x + 1, 12.5, 0.285, 0.1, 15.4)
      for (let n = 0; n < 10; n++) m.pipe('#89705a', x + 1, 5.36 + n * 1.5, 0.285, 0.15, 0.12)
    }
  }
  m.box('#775344', 0, 4.84, 0.33, 11.25, 0.16, 1.3)
  m.box('#ddc299', 0, 4.96, 0.52, 11.25, 0.13, 1.08)
  m.finish(scene, 'Manley House · upper storeys', 4.7, -6.3)
}
