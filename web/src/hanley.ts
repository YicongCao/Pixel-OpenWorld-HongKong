import * as T from 'three'
import { type Art, Module, paint, print } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'

// Hanley House, shop 4. A reduced game-scale lockup based on the retailer's
// crown and store directory. Keep the name separate from the brass surround.
function fascia() {
  return print(paint(512, 128, c => {
    c.fillStyle = c.strokeStyle = '#fff1b6'
    c.lineWidth = 7
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(56, 82)
    c.bezierCurveTo(-8, 12, 61, 23, 79, 37)
    c.bezierCurveTo(99, 23, 162, 12, 103, 82)
    c.moveTo(79, 15)
    c.lineTo(79, 80)
    c.moveTo(69, 21)
    c.lineTo(89, 21)
    c.stroke()
    c.fillRect(49, 64, 60, 20)
    c.fillRect(48, 90, 62, 7)
    c.textAlign = 'center'
    c.font = 'bold 68px "Songti TC", "PingFang HK", serif'
    c.fillText('英皇珠寶', 315, 73)
    c.font = 'bold 32px Georgia, serif'
    c.fillText('EMPEROR JEWELLERY', 315, 112, 360)
  }))
}

// The archival photographs show a floodlit billboard below the apartments.
// Use an original, unlettered illustration in place of the historic campaign.
function jewelleryPanel() {
  return print(paint(160, 88, c => {
    for (let y = 0; y < 88; y++) {
      for (let x = 0; x < 160; x++) {
        const wave = x * 0.067 + Math.sin(y / 35) * 2
        const value = Math.round(3 + 2 * Math.cos(wave) + Math.sin(2 * wave + 0.4))
        c.fillStyle = `rgb(${8 + value * 3},${27 + value * 14},${36 + value * 10})`
        c.fillRect(x, y, 1, 1)
      }
    }
    c.translate(81, 50)
    c.rotate(-0.47)
    for (const [offset, colour] of ['#714321', '#fff2ab', '#d3974d', '#fff8da'].entries()) {
      c.strokeStyle = colour
      c.lineWidth = 2
      c.beginPath()
      c.ellipse(0, offset * 2, 32, 16, 0, 0, Math.PI * 2)
      c.stroke()
    }
    const facets = ['#fffde3', '#b7eef3', '#eefaff', '#6992b5', '#c7e4e3']
    const rim = [[-18, -26], [-9, -34], [10, -34], [18, -26], [0, -10], [-18, -26]]
    for (let i = 1; i < rim.length; i++) {
      c.fillStyle = facets[i - 1]
      c.beginPath()
      c.moveTo(rim[i - 1][0], rim[i - 1][1])
      c.lineTo(rim[i][0], rim[i][1])
      c.lineTo(-4, -25)
      c.fill()
    }
    c.fillStyle = '#fffce8'
    for (const [x, y] of [[10, -32], [-23, 16]]) {
      c.fillRect(x - 8, y, 17, 1)
      c.fillRect(x, y - 8, 1, 17)
    }
  }))
}

function displayCase(m: Module, art: Art) {
  const bronze = '#9a653b'
  const gold = '!#ffd082'
  const glass = frontGlass('#dec5a3')
  const glow = gradient('#bd753c', '#fff3b4', '#dd9553')
  const floor = new T.MeshLambertMaterial({ map: art.oak, color: '#d8a277' })
  m.box(floor, 0, 0.24, -1.61, 4.05, 0.04, 3.22)
  m.box('#412538', 0, 1.84, -3.25, 4.05, 3.24, 0.1)
  for (const s of [-1, 1]) m.box('#845338', s * 1.94, 1.85, -1.6, 0.17, 3.26, 3.2)
  // An illuminated niche behind the recessed door, with a row of pendant lamps.
  m.panel(glow, 0.98, 1.96, -3.18, 1.7, 2.59)
  for (let i = 0; i < 3; i++) {
    const x = 0.63 + i * 0.44
    const drop = i === 1 ? 0.94 : 0.61
    m.pipe(bronze, x, 3.42 - drop / 2, -1.45, 0.03, drop)
    m.pipe('!#fff6be', x, 3.3 - drop, -1.45, 0.15, 0.26)
  }
  m.box('#904325', 1.04, 0.71, -2.25, 1.44, 0.91, 0.6)
  m.box('!#ffdda3', 1.04, 1.19, -2.25, 1.5, 0.07, 0.64)
  m.panel(glass, 1.09, 1.86, -0.35, 1.46, 3.16)
  for (const x of [0.43, 1.78]) m.pipe(bronze, x, 1.87, -0.31, 0.06, 3.2)
  m.pipe(gold, 0.56, 1.51, -0.22, 0.054, 0.89)
  for (const y of [1.09, 1.94]) m.pipe(bronze, 0.56, y, -0.28, 0.055, 0.13, Math.PI / 2)

  m.box('#382329', -0.78, 1.87, -1.08, 2.16, 3.2, 0.13)
  m.panel(glow, -0.78, 2.17, -1, 2.09, 2.43)
  for (let i = 0; i < 12; i++) {
    m.box('#b98146', -1.77 + i * 0.18, 2.39, -0.965, 0.038, 2.08, 0.055)
  }
  m.box('#39212a', -0.78, 0.59, -0.52, 2.12, 0.66, 0.92)
  m.box(gold, -0.78, 0.94, -0.51, 2.14, 0.06, 0.96)
  m.box('#5b3142', -0.78, 0.99, -0.52, 2.09, 0.05, 0.9)
  // The necklace stands have rounded shoulders, tapered bases and separate chains.
  const bust = new T.LatheGeometry([[0, 0], [0.13, 0], [0.28, 0.46], [0.12, 0.57],
    [0.11, 0.67], [0, 0.67]].map(([x, y]) => new T.Vector2(x, y)), 12)
  for (let i = -1; i <= 1; i++) {
    const x = -0.78 + i * 0.65
    const h = i ? 0.17 : 0.45
    const velvet = i ? '#193f40' : '#482339'
    m.box(velvet, x, 1.02 + h / 2, -0.61, 0.56, h, 0.42)
    m.add(bust, velvet, x, 1.02 + h, -0.61, 1, 1, 0.57)
    for (const s of [-1, 1]) {
      m.box(gold, x + s * 0.072, 1.4 + h, -0.465, 0.03, 0.34, 0.038, 0, 0, -s * 0.45)
    }
    m.box(i ? '!#fffbe3' : '!#65fbcd', x, 1.22 + h, -0.458, 0.1, 0.1, 0.05, 0, 0, 0.785)
    m.pipe('!#fff4c7', x, 3.31, -0.54, 0.15, 0.11)
  }
  m.panel(glass, -0.78, 2.19, -0.064, 2.12, 2.4)
  for (const x of [-1.93, 0.3, 1.93]) {
    m.box(bronze, x, 1.85, -0.47, 0.18, 3.26, 1)
    m.box('!#f3c17f', x, 1.87, 0.041, 0.036, 3.17, 0.02)
  }
  m.box('#49272b', 0, 4, -0.61, 4.05, 1.2, 2)
  m.panel(gradient('#45292d', '#845039', '#47252b'), 0, 4, 0.394, 3.96, 1.08)
  m.panel(fascia(), 0, 4, 0.405, 3.64, 0.96)
  for (const y of [3.45, 4.55]) m.box(gold, 0, y, 0.405, 4.03, 0.045, 0.05)
}

export function hanley(scene: T.Object3D, art: Art) {
  const m = new Module()
  displayCase(m, art)
  const tile = finish('#dfb49c', '#fff3e31d', 248, 8)
  m.box('#736257', 0, 12.3, -2.76, 4.05, 15.4, 4.8)
  m.box(tile, 0, 13.4, -0.335, 4.04, 13.2, 0.06)
  for (const s of [-1, 1]) m.box('#e0d7bf', s * 1.82, 13.4, -0.13, 0.41, 13.2, 0.59)
  const windows = new Module()
  const inset = windowKit(54186)
  for (let i = 0; i < 4; i++) {
    const y = 8.89 + 3.13 * i
    for (const s of [-1, 1]) inset(windows, s * 0.88, y, 1.32, '#4c5252', i % 3 === s + 1)
    m.box('#c69882', 0, y - 1.31, -0.096, 3.24, 0.52, 0.47)
    m.box('#f1ceb0', 0, y - 1.05, 0.14, 3.24, 0.06, 0.06)
  }
  windows.finish(m.root, 'Hanley · windows', 0, -0.29)
  m.box('#394449', 0, 5.78, -0.02, 4.05, 2.36, 0.7)
  m.panel(jewelleryPanel(), 0, 5.78, 0.344, 3.9, 2.23)
  for (const x of [-1.53, -0.51, 0.51, 1.53]) {
    m.box('#47413f', x, 7.05, 0.07, 0.047, 0.32, 0.47, 0.28)
    m.box('#36373c', x, 7.19, 0.286, 0.42, 0.22, 0.19, 0.51)
    m.box('!#ffe6b9', x, 7.14, 0.37, 0.33, 0.117, 0.024, 0.51)
  }
  m.finish(scene, 'Canton 68–80 · Hanley House · 4', 16.625, -6)
}
