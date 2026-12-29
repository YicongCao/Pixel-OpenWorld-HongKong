import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { finish, frontGlass, gradient } from './facade'
import { type Crown, parkLeaves, playCourt, revetment, schoolGates } from './xiquFront'
import { ground } from './walk'

// Local +Z always faces the street. Each root can be culled independently on foot.
// Provenance and assumptions: references/blocks/tst-canton-demo/north-extension.md.
const iron = '#344048', cream = '#e5daca', brass = '#bb865a'
const leaf = new T.IcosahedronGeometry(0.5, 0)
function building(scene: T.Object3D, side: 'E' | 'W', name: string, centre: number, m: Module) {
  const east = side === 'E'
  m.finish(scene, 'North · ' + side + ' · ' + name, centre, east ? -6 : 17.5, east ? 0 : Math.PI)
    .position.y = ground
}

function frontageFloor(m: Module, width: number, depth: number, color = '#b5a89c') {
  m.box(color, 0, -0.05, -depth / 2, width, 0.1, depth)
}

// Clusters lie behind the property line. The street trees use the separate street kit.
function greenery(m: Module, x: number, y: number, z: number, size: number, rand: () => number) {
  const colours = ['#193b37', '#29533d', '#41693d', '#71903f', '#a6ac51']
  m.add(leaf, colours[0], x, y, z, size * 1.5, size * 0.76, size)
  for (let i = 0; i < 13; i++) {
    const h = rand(), d = size * (0.29 + rand() * 0.42)
    m.add(leaf, colours[1 + Math.floor(h * 4)], x + (rand() - 0.5) * size,
      y + (h - 0.4) * size * 0.52, z + rand() * size * 0.41, d, d * 0.86, d, 0, rand(), rand())
  }
}

function park(scene: T.Object3D, art: Art, crown: Crown) {
  const fence = print(paint(32, 32, c => {
    c.fillStyle = '#244c44'
    for (let i = 0; i < 32; i++) {
      c.fillRect(i, i, 2, 1)
      c.fillRect(31 - i, i, 2, 1)
    }
  }))
  fence.map = repeated(fence.map!, 10, 9)
  const asphalt = new T.MeshLambertMaterial({map: repeated(art.asphalt, 4, 5)})
  const random = seeded(1766)
  // The slip road and the park are set back from the main pavement at different levels.
  for (const [start, end, rise] of [[-64, -36.9, 4.4], [-86, -64, 3.85], [-108, -86, 2.8]]) {
    const m = new Module(), w = end - start, n = Math.round(w / 2.7)
    const fork = end > -40
    const z = fork ? -8.6 : -0.79
    frontageFloor(m, w, 17, '#837b6e')
    if (fork) {
      m.panel(asphalt, 0, 0.012, -4.28, w, 8.55, -Math.PI / 2)
      // The northern tip of the fork is at -64. The foreshortened lane bends south
      // under the viaduct and vanishes behind the park wall.
      m.box('#605853', 4.42, 0.1, -3.27, 18.08, 0.2, 6.48)
      m.box('#968c78', -4.71, 0.11, -3.24, 0.19, 0.22, 6.5)
      m.box(cream, -5.02, 0.033, -3.19, 0.104, 0.036, 6.31)
      m.box(cream, -13.31, 0.033, -4.25, 0.104, 0.036, 8.42)
      for (let i = 0; i < 3; i++) m.box('#ffd05a', -9.19, 0.032, -1.25 - i * 2.8, 0.115, 0.019, 1.38)
      for (let i = 0; i < 5; i++) {
        const sx = -3.48 + 3.73 * i
        m.box('#92887b', sx, 0.48, -1.28, 3.59, 0.54, 1.52)
        crown(m, sx, 1.03, -1.48, 3.73, 1.39 + random() * 0.68)
      }
    }
    m.box(iron, 0, rise / 2, z - 2.5, w, rise, 5)
    for (let i = 0; i < 4; i++) crown(m, (i - 1.5) * w / 4, rise + 4, z - 7.3, w / 2.4, 7.9)
    m.box('#29453b', 0, rise - 0.6, z - 6.8, w, 4, 3.9)
    m.panel(revetment(w, rise), 0, rise / 2, z + 0.06, w, rise)
    for (const y of [0.16, rise]) m.box('#a49983', 0, y, z + 0.05, w, 0.23, 0.98)
    for (let i = 0; i < n; i++) {
      const step = w / n, x = -w / 2 + (i + 0.5) * step
      if (i % 2) {
        m.pipe('#383e36', x, 0.61, z + 0.12, 0.16, 0.12, Math.PI / 2)
        const cascade = random()
        crown(m, x, rise + 0.05, z + 0.53, step * (0.86 + cascade), 0.79 + cascade * 0.86)
        if (cascade > 0.52) crown(m, x - 0.33, rise - 0.45, z + 0.36, 1.82, cascade * 1.81)
      }
      m.box('#637468', x - step / 2 + 0.05, rise + 1.25, z, 0.093, 2.5, 0.093)
      m.panel(fence, x, rise + 1.27, z, step, 2.4)
      if (i % 2 === 0) {
        const top = rise + 3 + random() * 3, trunk = T.MathUtils.clamp(x, 5.48 - w / 2, w / 2 - 5.48)
        m.pipe('#574d3b', trunk, (top + rise) / 2, z - 2.8, 0.36, top - rise)
        for (const side of [-1, 1]) {
          m.pipe('#423c36', trunk + side * 0.54, top - 0.6, z - 2.8, 0.18, 2.35, 0, side * -0.51)
          crown(m, trunk + side * 1.59, top + 0.25, z - 3.2, 7.21, 6.29)
        }
      }
      crown(m, x, rise + 0.66, z - 1.34, 3.89, 1.5 + random())
    }
    m.box('#497266', 0, rise + 2.48, z, w, 0.09, 0.1)
    building(scene, 'E', fork ? 'Kowloon Park Drive fork' : 'Kowloon Park ' + start, (start + end) / 2, m)
  }
  const m = new Module()
  frontageFloor(m, 8, 15, '#7e6957')
  m.box('#3f5744', 0, 2.37, -10.4, 8, 4.75, 1.1)
  m.box('#49665a', 0, 0.08, -5.2, 7.75, 0.12, 9)
  for (const x of [-3.88, -1.6, 1.6, 3.88]) {
    m.pipe('#225752', x, 1.71, -0.52, 0.115, 3.4)
    m.box('#617671', x, 0.23, -0.52, 0.23, 0.46, 0.27)
  }
  for (const s of [-1, 1]) {
    m.panel(fence, s * 2.74, 1.73, -0.52, 2.3, 3.31)
    m.box('#e4d59f', s * 2.36, 0.66, -3.4, 1.9, 0.13, 0.63)
    for (const dx of [-0.69, 0.69]) m.box(iron, s * 2.36 + dx, 0.39, -3.4, 0.09, 0.55, 0.53)
    crown(m, s * 3.31, 2.84, -7, 2.52, 3.78)
  }
  playCourt(m, crown)
  m.box('#185246', 0, 3.27, -0.51, 7.98, 0.64, 0.3)
  m.panel(print(label('廣東道遊樂場', 'Canton Road Playground', '#f7e6b1', '', 516)), 0, 3.28, -0.345, 3.96, 0.64)
  building(scene, 'E', 'Canton Road Playground', -112, m)
}

// 180 and 178. The pale-blue curved stair tower is the marker behind the southbound stop.
function schools(scene: T.Object3D, crown: Crown) {
  const m = new Module()
  const tile = finish('#ded3bc', '#fff9ea1d', 182, 8)
  const blue = '#6d99a9'
  const mullion = '#8f9b99'
  frontageFloor(m, 24, 10)
  function classrooms(x: number, w: number, rows: number, band: string) {
    m.box(tile, x, 9.12, -5.85, w, 18.24, 6.8)
    for (let i = 0; i < 5; i++) {
      const y = 4.36 + i * 2.94
      m.box(band, x, y - 1.16, -2.34, w, 0.87, 0.44)
      m.box('#decdb1', x, y - 0.68, -2.3, w, 0.104, 0.51)
      m.box('#485155', x, y + 0.28, -2.37, w - 0.34, 1.72, 0.18)
      for (let j = 0; j < rows; j++) {
        const dx = x + (j - (rows - 1) / 2) * (w - 0.44) / rows
        const tint = ['#719195', '#42545d', '#536b70', '#395062', '!#b09866'][(i * 3 + j) % 5]
        m.box(tint, dx, y + 0.28, -2.26, (w - 0.44) / rows - 0.043, 1.62, 0.055)
        if (i < 3) {
          const dxw = (w - 0.44) / rows
          m.box('#b7b4a4', dx - dxw / 2, y + 0.28, -2.18, 0.044, 1.68, 0.064)
          m.box('#b2bbb2', dx, y - 0.21, -2.17, dxw, 0.043, 0.064)
          if ((j + i) % 3 === 2) m.box('#e6d5ad', dx, y + 0.8, -2.21, dxw - 0.07, 0.54, 0.021)
        }
        if (j % 4 === 1 && (i + j) % 3) {
          m.box('#d9cdb6', dx, y - 0.48, -2.05, 0.7, 0.46, 0.56)
          m.pipe('#655c50', dx - 0.08, y - 0.47, -1.753, 0.375, 0.04, Math.PI / 2)
          for (let k = -1; k <= 1; k++) m.box(mullion, dx, y - 0.47 + k * 0.098, -1.723, 0.58, 0.025, 0.032)
        }
      }
      m.box(mullion, x, y + 0.55, -2.203, w, 0.074, 0.095)
    }
    m.box(cream, x, 18.23, -5.57, w, 0.19, 6.97)
    m.box('#384245', x, 1.38, -2.34, w - 0.49, 2.59, 0.25)
    for (let j = 1; j < rows; j++) m.box(mullion, x - w / 2 + j * w / rows, 1.4, -2.14, 0.062, 2.57, 0.1)
  }
  classrooms(-2.85, 8.9, 12, blue)
  classrooms(5.14, 7.08, 10, '#78b099')
  for (let i = 0; i <= 5; i++) m.box(cream, 1.64 + 1.4 * i, 9.03, -2.12, 0.114, 18, 0.42)
  m.box(tile, 10.34, 9.63, -5.47, 3.32, 19.26, 7.5)
  for (let i = 0; i < 6; i++) {
    for (const x of [9.38, 10.53, 11.29]) m.box('#334249', x, 1.8 + i * 2.99, -1.697, 0.33, 0.95, 0.087)
  }
  m.box(tile, -9.65, 9.12, -5.74, 4.7, 18.24, 6.93)
  m.box('#473935', -9.29, 1.54, -2.17, 3.44, 3.08, 0.47)
  m.box('#decdb3', -9.54, 3.43, -1.65, 4.86, 0.27, 2.7)
  m.box(tile, -11.2, 11.25, -1.58, 1.55, 15.4, 1.59)
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.217
    const x = -8.96 + 1.59 * Math.sin(a), z = -2.45 + 1.59 * Math.cos(a)
    m.box(i % 2 ? '#7d9caa' : '#9eb8c5', x, 10.84, z, 0.363, 14.55, 0.28, 0, a)
    m.box('#e5dfce', x + 0.17 * Math.cos(a), 10.86, z + 0.174 - 0.17 * Math.sin(a),
      0.114, 14.65, 0.26, 0, a)
  }
  const school = print(paint(96, 576, c => {
    c.font = 'bold 78px "Songti TC", "PingFang HK", serif'
    c.textAlign = 'center'
    c.fillStyle = '#251e23'
    Array.from('麗澤中學').forEach((char, i) => c.fillText(char, 48, 96 + i * 144))
  }))
  m.panel(school, -11.16, 7.51, -0.77, 1.07, 6.34)
  schoolGates(m, crown)
  // A gated setback, a noticeboard and a sheltered entrance, clear of the platform.
  for (let i = 0; i <= 50; i++) {
    const x = -11.92 + i * 0.272
    if (i % 10 === 0) m.box('#9aa4a1', x, 1.21, -0.22, 0.16, 2.42, 0.33)
    else m.box('#495859', x, 1.12, -0.21, 0.034, 2.22, 0.068)
  }
  for (const y of [0.22, 2.18]) m.box('#405257', -5.1, y, -0.21, 13.61, 0.07, 0.12)
  m.box('#1a4c58', -4.26, 1.45, -0.13, 3.17, 1.35, 0.12)
  building(scene, 'E', '180 · Lai Chack Middle School / 178', -128, m)
}

function victoria(scene: T.Object3D, crown: Crown) {
  const m = new Module(), ramp = new Module(), random = seeded(164)
  const stone = finish('#ccb8a4', '#f7e7d926', 78, 16)
  frontageFloor(ramp, 8, 17, '#766d64')
  for (const side of [-1, 1]) {
    ramp.box(stone, side * 3.53, 1.41, -7, 0.91, 2.82, 13.62)
    ramp.box('#e9d7b2', side * 3.05, 1.02, -7, 0.047, 0.19, 13.5)
    ramp.pipe('#514532', side * 2.77, 3.63, -7.14, 0.25, 5.46)
    crown(ramp, side * 2.66, 5.62, -7.14, 6.24, 6.5)
    crown(ramp, side * 3.36, 3.06, -3.27, 2.37, 1.82)
    ramp.pipe('#e5aa3e', side * 2.81, 0.47, -0.75, 0.18, 0.94)
    for (const y of [0.28, 0.63]) ramp.pipe(iron, side * 2.81, y, -0.75, 0.19, 0.18)
    for (const z of [-2, -5, -8]) ramp.box('#e6cd93', side * 2.83, 0.012, z, 0.093, 0.022, 2.16)
  }
  ramp.box('#3f4745', 0, 4.77, -13.71, 8, 9.54, 0.64)
  ramp.box('#333d39', 0, 2.5, -8.84, 6.24, 5, 0.61)
  for (let i = 0; i < 24; i++) ramp.box('#72817b', 0, 0.09 + i * 0.157, -8.49, 6.17, 0.12, 0.11)
  ramp.box('#c0b092', 0, 4.02, -8.27, 6.28, 0.38, 1.48)
  ramp.box('!#ffe7ae', 0, 3.79, -7.78, 2.83, 0.11, 0.25)
  building(scene, 'E', 'Service setback', -144, ramp)
  frontageFloor(m, 30, 16)
  for (let i = 0; i < 5; i++) {
    const x = -12 + i * 6
    m.box(stone, x - 1.59, 1.58, -0.67, 2.75, 3.16, 1.25)
    m.box(iron, x - 1.12, 0.96, -0.037, 0.31, 0.15, 0.059)
    m.box('#394f29', x + 1.42, 1.14, -1.23, 3.32, 2.24, 1.64)
    for (let j = 0; j < 3; j++) {
      greenery(m, Math.min(13.26, x + 0.24 + 1.12 * j), 1.63, -1.67, 1.81, random)
      greenery(m, T.MathUtils.clamp(x - 2 + j * 2, -12.35, 12.35), 3.35, -2.77, 3.15, random)
    }
    m.pipe('#584332', x, 3.59, -3.42, 0.26, 3.82)
    greenery(m, x * 0.98, 5.18, -3.42, 3.91, random)
    m.box('!#ffce5d', x, 4.26, -4.96, 4.25, 0.22, 0.51)
  }
  m.box(stone, 0, 3.22, -10, 30, 6.47, 9.76)
  m.box('#e5dbc9', 0, 6.41, -6.1, 30, 0.29, 3.46)
  m.box('#49454a', 0, 18.75, -10.71, 29.96, 24.56, 9.42)
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 4.95
    m.box('#bfaf9f', x - 2.23, 18.83, -5.68, 0.52, 24.72, 0.98)
    for (let i = 0; i < 8; i++) {
      const y = 7.98 + i * 3.04
      for (let k = -1; k <= 1; k++) {
        const a = k * 0.4, dx = x + k * 1.39
        const z = -5.34 - Math.abs(k) * 0.29
        const glass = ['#69848e', '#435463', '#455963', '#759fa4', '#726151'][Math.floor(random() * 5)]
        m.box(glass, dx, y, z, 1.39, 2.45, 0.18, 0, a)
        m.box('#a4adab', dx, y - 0.61, z + 0.13, 1.44, 0.061, 0.11, 0, a)
        m.box('#c5c3ba', dx, y - 1.36, z, 1.46, 0.28, 1.26, 0, a)
      }
    }
  }
  building(scene, 'E', 'Victoria Towers gardens', -163, m)
}

// Brass curtain wall above the recessed podium. Reflected sky and buildings are pixel-painted,
// all metal ribs, reveals, canopies, lighting tracks and the inset glazed bays have real depth.
function waterfront(scene: T.Object3D) {
  const gold = print(paint(256, 192, c => {
    const random = seeded(33)
    const g = c.createLinearGradient(0, 0, 41, 192)
    g.addColorStop(0, '#e9c083')
    g.addColorStop(0.55, '#b37341')
    g.addColorStop(1, '#533733')
    c.fillStyle = g
    c.fillRect(0, 0, 256, 192)
    for (let x = 0; x < 256; x += 16) {
      const y = Math.floor(random() * 12) * 6 + 46
      c.fillStyle = x % 48 === 0 ? '#6e463c9f' : '#51373893'
      c.fillRect(x, y, 16, 192)
      for (let h = y; h < 192; h += 5) {
        c.fillStyle = random() < 0.33 ? '#a59c9299' : '#201e293b'
        c.fillRect(x + 1, h, 12, 3)
      }
    }
    for (let x = 0; x < 256; x += 8) {
      c.fillStyle = random() < 0.5 ? '#ffc36236' : '#5b2c1519'
      c.fillRect(x, 0, 7, 192)
      c.fillStyle = '#3e28309c'
      c.fillRect(x + 7, 0, 1, 192)
    }
    for (let y = 0; y < 192; y += 12) {
      c.fillStyle = '#391e2098'
      c.fillRect(0, y, 256, 1)
    }
  }))
  const glass = frontGlass('#9aafc1'), glow = gradient('#4a2d2b', '#f7c385', '#5a3b30')
  const metal = finish('#805942', '#e8b77327', 311)
  const names = ['Gateway / hotel podium', 'China Hong Kong City', 'Car park']
  const spans = [[-36.9, -62], [-62, -88], [-88, -115]]
  spans.forEach(([a, b], part) => {
    const w = a - b, m = new Module()
    frontageFloor(m, w, 15, '#80706c')
    m.box('#312530', 0, 2.11, -10, w, 4.22, 9)
    m.box(metal, 0, 6.9, -8.7, w, 5.43, 12.6)
    m.box('#3f3130', 0, 17.99, -9.6, w, 16.8, 10.1)
    m.panel(gold, 0, 17.99, -4.54, w, 16.76)
    m.panel(gold, 0, 7.58, -2.386, w, 3.98)
    for (let i = 0; i < 17; i++) {
      const x = (i - 8) * (w - 0.09) / 16
      m.box('#57362c', x, 17.99, -4.469, 0.079, 16.81, 0.23)
      m.box(brass, x, 7.62, -2.32, 0.085, 4.03, 0.22)
    }
    for (let i = 0; i < 7; i++) m.box('#925739', 0, 10.01 + i * 2.66, -4.41, w, 0.144, 0.22)
    m.box('#b5784e', 0, 9.62, -3.39, w, 0.22, 2.69)
    m.box('#392f33', 0, 4.37, -2.06, w, 0.39, 4.02)
    m.box(metal, 0, 4.92, -0.17, w, 1.18, 0.45)
    m.box('!#ffe9ad', 0, 4.25, -0.139, w, 0.08, 0.176)
    for (let j = 0; j < 6; j++) {
      const dx = w / 6, x = (j - 2.5) * dx
      const garage = part === 2 && j >= 2 && j < 5
      if (j === 0 || !garage || j === 2) {
        m.box(metal, x - dx / 2 + 0.23, 2.12, -0.76, 0.46, 4.24, 1.23)
        m.box(brass, x - dx / 2 + 0.28, 0.405, -0.76, 0.56, 0.81, 1.4)
      }
      m.box('!#ffd897', x, 4.14, -1.72, 0.085, 0.061, 2.59)
      if (garage) continue
      m.panel(glow, x, 1.97, -5.45, dx - 0.3, 3.61)
      for (let i = 0; i < 5; i++) {
        m.box('#644738', x + 0.2 + i * 0.28, 1.8, -4.89, 0.11, 3.61, 0.14)
      }
      m.box('#554142', x, 0.46, -3.69, dx - 1.15, 0.91, 0.97)
      m.box('#cd9b68', x, 0.96, -3.68, dx - 1.09, 0.1, 1.04)
      m.panel(glass, x + 0.2, 2.07, -1.93, dx - 0.24, 4.11)
      for (let s = -1; s <= 1; s++) {
        m.box('#443638', x + 0.2 + (dx - 0.25) * 0.5 * s, 2.11, -1.84, 0.089, 4.22, 0.19)
      }
      m.box(brass, x, 3.08, -1.89, dx, 0.091, 0.17)
    }
    if (part === 0) {
      m.box('#29262a', 0, 15.54, -4.01, 6.16, 3.89, 1.56)
      m.box('#b3aa95', 0, 13.73, -2.59, 6.3, 0.43, 4.97)
      m.box('#75513e', 0, 17.42, -3.34, 6.3, 0.23, 2.94)
      for (const x of [-2.8, 2.8]) m.box(brass, x, 15.57, -2.33, 0.39, 3.69, 0.61)
    } else if (part === 1) {
      m.panel(print(label('中 港 城', 'CHINA HONG KONG CITY', '#fff5d1', '', 600)), 0, 4.94, 0.068, 5.17, 1.03)
    } else {
      m.box('#191826', 2.29, 3.81, -0.534, 12.98, 0.55, 0.33)
      for (let i = 0; i < 22; i++) {
        for (const s of [-1, 1]) m.box('!#f6333e', -3.88 + i * 0.58, 3.81 + s * 0.096, -0.356, 0.235, 0.062, 0.029, 0, 0, s * 0.91)
      }
      m.box('#254cac', 9.81, 4.13, 0.06, 1.64, 1.68, 0.71)
      m.panel(print(label('P', '', '#ffffff', '#173aa9', 128)), 9.81, 4.13, 0.427, 1.63, 1.64)
      m.box('#19171e', 2.3, 1.71, -5.38, 12.98, 3.41, 0.37)
      for (const x of [-3.29, 2.29, 7.91]) m.box('#efcd61', x, 0.017, -2.61, 0.084, 0.028, 5.11)
    }
    building(scene, 'W', names[part], (a + b) / 2, m)
  })
}

function fireStation(scene: T.Object3D) {
  const m = new Module(), white = finish('#e5e4d9', '#fffad42e', 333)
  frontageFloor(m, 26, 15, '#947b6b')
  m.box(white, 0, 9.68, -8.46, 26, 19.36, 9.35)
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 3.68
    m.box('#dddccf', x - 1.77, 7.21, -3.54, 0.29, 14.42, 1.34)
    for (const y of [5.09, 7.26, 9.74, 12.26, 14.37, 18.14]) {
      m.box('#25313b', x, y, -3.77, 3.3, 0.89, 0.23)
      m.box('#aeafb2', x, y + 0.14, -3.63, 3.32, 0.083, 0.13)
      for (const dx of [-0.98, -0.32, 0.32, 0.98]) m.box('#77818b', x + dx, y, -3.63, 0.064, 0.87, 0.11)
      if (y < 16) m.box(cream, x, y - 0.56, -3.44, 3.69, 0.21, 1.08)
    }
    if (j < 2) {
      for (let i = 0; i < 17; i++) m.box('#95a0a1', x, 0.14 + i * 0.22, -3.52, 3.28, 0.21, 0.27)
      continue
    }
    m.box('#591d22', x, 1.85, -3.53, 3.36, 3.69, 0.22)
    for (let i = -5; i <= 5; i++) m.box(i % 2 ? '#b72525' : '#92222c', x + i * 0.3, 1.79, -3.38, 0.279, 3.57, 0.11)
    m.box('#454147', x, 0.08, -3.33, 3.31, 0.161, 0.26)
    m.box('!#ff6151', x - 1.78, 3.64, -2.81, 0.115, 0.262, 0.183)
    for (const s of [-1, 1]) {
      m.box('#ecce8d', x + s * 0.78, 0.98, -3.296, 0.99, 0.079, 0.038)
      m.box('#dac2a6', x + s * 1.61, 0.015, -1.42, 0.091, 0.029, 2.77)
    }
  }
  m.box(cream, 0, 4.17, -3.39, 26, 0.73, 1.21)
  m.panel(print(label('尖 沙 咀 消 防 局', 'TSIM SHA TSUI FIRE STATION', '#362932', '', 635)), 3.68, 4.17, -2.767, 3.45, 0.69)
  m.box(white, 12.86, 7.21, -3.56, 0.28, 14.42, 1.36)
  m.box(white, 8.55, 23.71, -10.89, 8.53, 9.48, 8.15)
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 5; i++) m.box('#52616b', 5.44 + i * 1.56, 20.87 + j * 2.91, -6.79, 1.17, 1.5, 0.18)
  }
  building(scene, 'W', '333 · Tsim Sha Tsui Fire Station', -128, m)
}

// Split metal veil. Each scale bends away from the shell at its lower point. The opening,
// corner returns and moving vertical seams all share the same parametric surface.
function veil(m: Module, centre: number) {
  const points: number[] = [], colours: number[] = []
  const random = seeded(2019), silver = new T.Color('#c8d4dc')
  const tri = (a: T.Vector3, b: T.Vector3, c: T.Vector3, light: number) => {
    for (const p of [a, b, c]) {
      points.push(p.x, p.y, p.z)
      colours.push(silver.r * light, silver.g * light, silver.b * light)
    }
  }
  const origin = 0.91, height = 21.4, rows = 22
  for (const side of [-1, 1]) {
    const width = 13.94 - centre * side
    const columns = Math.ceil(width / 0.54)
    function at(u: number, v: number, relief = 0) {
      const gap = Math.max(0, 1 - v * rows / 16) ** 0.84 * 7.35
      const offset = Math.sin(Math.PI * v * 2) * Math.sin(Math.PI * u) * 1.07
      const dx = gap + u * (width - gap) + offset
      const curve = 1 - Math.cos(dx / width * 1.47)
      return new T.Vector3(centre + side * dx, origin + v * height, -0.79 - 4.38 * curve + relief)
    }
    for (let j = 0; j < columns; j++) {
      const a = at(j / columns, 1), b = at((j + 1) / columns, 1)
      const c = new T.Vector3(b.x, b.y, -12), d = new T.Vector3(a.x, a.y, -12)
      tri(a, b, c, 0.73)
      tri(c, d, a, 0.73)
    }
    for (let r = 0; r < rows; r++) {
      const v0 = r / rows, v1 = (r + 1) / rows
      for (let j = 0; j < columns; j++) {
        const u0 = j / columns, u1 = (j + 1) / columns
        const a = at(u0, v0), b = at(u1, v0), c = at(u1, v1), d = at(u0, v1)
        const p = at((u0 + u1) / 2, v0 + 0.006, 0.169)
        const q = at((u0 + u1) / 2, v1, 0.046)
        const luminosity = 0.82 + random() * 0.26
        tri(a, b, p, 0.31)
        tri(a, p, d, luminosity)
        tri(p, q, d, luminosity * 0.92)
        tri(p, b, c, luminosity * 0.77)
        tri(p, c, q, luminosity * 0.84)
        tri(c, d, q, 0.4)
      }
      if (r < 16) {
        const a = at(0, v0), b = at(0, v1)
        const c = b.clone().add(new T.Vector3(0, 0, -2.46))
        const d = a.clone().add(new T.Vector3(0, 0, -2.46))
        tri(a, b, c, 0.76)
        tri(c, d, a, 0.76)
        m.box('#f3f2ec', (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + 0.16,
          0.143, a.distanceTo(b) + 0.038, 0.19, Math.atan2(b.z - a.z, b.y - a.y), 0, Math.atan2(a.x - b.x, b.y - a.y))
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  geometry.computeVertexNormals()
  m.add(geometry, new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide}), 0, 0, 0, 1, 1, 1)
}

function theatre(scene: T.Object3D) {
  const m = new Module(), plaza = new Module(), centre = 2.62
  const random = seeded(88)
  frontageFloor(plaza, 9, 16, '#bbae9b')
  plaza.box('#cabbac', 0, 0.45, -10, 9, 0.9, 11)
  for (let i = 0; i < 6; i++) plaza.box('#dbc5ad', 0, i * 0.15 + 0.074, -2.57 - i * 0.35, 9, 0.15, 0.36)
  for (const x of [-3.57, 3.57]) {
    plaza.box('#706862', x, 1.24, -6, 1.61, 0.69, 2.48)
    greenery(plaza, x, 1.68, -6.29, 1.95, random)
    plaza.pipe('#504b40', x, 2.99, -6.2, 0.22, 3.78)
    greenery(plaza, x, 5.03, -6.5, 4.95, random)
  }
  building(scene, 'W', 'Arts plaza', -145.5, plaza)
  frontageFloor(m, 28, 16, '#ccbeaa')
  m.box('#beac99', 0, 0.45, -9.05, 28, 0.91, 13.89)
  for (let i = 0; i < 6; i++) {
    m.box('#b9987c', 0, i * 0.15 + 0.075, -0.18 - i * 0.35, 28, 0.15, 0.352)
    m.box('#f6dfc7', 0, i * 0.15 + 0.143, -0.032 - i * 0.35, 28, 0.027, 0.044)
  }
  m.box('#665655', 0, 11.38, -13.75, 27.84, 20.96, 4.36)
  m.box('#44393a', 0, 16.6, -8.24, 27.84, 11.14, 7.14)
  for (const side of [-1, 1]) {
    m.box('#bbc0bc', side * 13.49, 11.6, -8.32, 0.93, 21.35, 7.12)
    for (let i = 0; i < 7; i++) m.box('#545454', side * 13.85, 11.55, -5.42 - i * 0.87, 0.28, 21.35, 0.093)
    const x = centre + side * 6.18
    m.box('#b09e8c', x, 1.39, -5.54, 1.85, 0.91, 1.85)
    m.pipe('#655338', x, 3.59, -5.54, 0.24, 4.43)
    greenery(m, x, 5.47, -5.56, 3.31, random)
  }
  // The glass lintel sits back from the folds. Clear height to the suspended ceiling is 8 m.
  m.box('#476777', centre, 13.89, -3.94, 12.16, 9.51, 1.53)
  for (let i = -7; i <= 7; i++) {
    m.box(i % 2 ? '#61848b' : '#49727d', centre + i * 0.86, 13.68, -3.11, 0.833, 8.77, 0.17)
    m.box('#a8b7b0', centre + i * 0.86 + 0.419, 13.68, -3, 0.035, 8.77, 0.12)
  }
  for (const y of [9.22, 11.66, 14.13]) m.box('#c6c9bb', centre, y, -3, 12.83, 0.132, 0.16)
  m.box('#443034', centre, 9.5, -7.68, 17.83, 0.73, 9.58)
  for (const [diam, y, tint] of [[10.67, 9.12, '#d0b388'], [9.79, 9.02, '!#ffe2ad'],
    [9.52, 8.95, '#6c392b'], [6.59, 8.89, '#b38c66'], [6.34, 8.82, '#73261b']] as const) {
    m.pipe(tint, centre, y, -7.72, diam, 0.19)
  }
  for (let j = 0; j < 40; j++) {
    const a = Math.PI * j / 20
    m.box('#e0bb89', centre + 3.91 * Math.sin(a), 8.859, -7.72 + 3.91 * Math.cos(a), 0.33, 0.18, 1.47, 0, a)
    m.box('!#ffe6ae', centre + 4.87 * Math.sin(a), 8.86, -7.72 + 4.87 * Math.cos(a), 0.08, 0.12, 0.08)
  }
  const inside = gradient('#432925', '#dea165', '#533932')
  m.panel(inside, centre, 3.99, -11.51, 16, 6.12)
  for (let j = -8; j <= 8; j++) {
    m.box('#4a3229', centre + j * 0.96, 4.56, -11.43, 0.095, 7.18, 0.16)
    m.box('#a59e8e', centre + j * 0.73, 1.48, -6.95, 0.059, 1.13, 0.066)
  }
  m.box('#f3e4cf', centre, 2.05, -6.95, 11.84, 0.075, 0.082)
  m.box('#d4b49b', centre, 5.4, -10.92, 15.61, 0.67, 1.19)
  m.box('!#ffdda5', centre, 5.01, -10.42, 15.61, 0.095, 0.19)
  veil(m, centre)
  m.box('#263743', -6.97, 2.47, -2.43, 2.51, 3.13, 0.37)
  m.panel(print(label('戲曲中心', 'Xiqu Centre', '#e8efec', '', 326)), -6.97, 3.23, -2.225, 2.28, 0.91)
  for (let i = 0; i < 5; i++) m.box(i % 2 ? '#cb3d41' : brass, -7.69 + i * 0.36, 1.81, -2.222, 0.18, 1.25, 0.034, 0, 0, 0.23)
  building(scene, 'W', 'Xiqu Centre', -164, m)
}

function bridges(scene: T.Object3D) {
  const road = new Module(), foot = new Module()
  // Heights and skew are composed for a straightened road. No pier lands on either pavement.
  road.box('#a1917e', 0, 6.77, 0, 6.9, 0.49, 35)
  road.box('#6f706e', 0, 7.05, 0, 6.81, 0.11, 35)
  road.box('#ffe4af', 0, 7.115, 0, 0.079, 0.021, 35)
  for (const s of [-1, 1]) {
    road.box('#7b7269', s * 1.92, 6.31, 0, 1.59, 0.49, 35)
    road.box('#b9ad9a', s * 3.33, 7.24, 0, 0.31, 0.91, 35)
    for (const y of [7.77, 8.01]) road.box('#676c6d', s * 3.33, y, 0, 0.096, 0.096, 35)
    for (let j = -8; j <= 8; j++) road.box('#696762', s * 3.33, 7.81, 2.15 * j, 0.107, 0.48, 0.101)
  }
  // Cut the piers with the corresponding deck to avoid a floating T in broadside shots.
  road.box('#918577', 0.18, ground + 2.89, -15.33, 1.65, 5.89, 1.45)
  road.box('#b4aa98', 0.18, ground + 5.69, -15.33, 5.86, 0.49, 1.54)
  road.finish(scene, 'Bridge · Kowloon Park Drive', -57.45, 5.75, -0.37)
  foot.box('#aaa392', 0, 13.7, -2.82, 3.85, 0.48, 37)
  for (const s of [-1, 1]) {
    foot.box('#898981', s * 1.14, 13.36, -2.82, 0.48, 0.25, 37)
    foot.box('#dedbd0', s * 1.83, 14.26, -2.82, 0.19, 1.13, 37)
    foot.box('#f7f4e2', s * 1.83, 15.13, -2.82, 0.13, 0.12, 37)
    for (let j = -16; j <= 12; j++) foot.box('#879394', s * 1.83, 14.89, 1.29 * j, 0.083, 0.51, 0.083)
  }
  const trellis = new T.TorusGeometry(1.82, 0.056, 6, 24, Math.PI)
  for (let j = 0; j < 5; j++) foot.add(trellis, '#bdc8c6', 0, 15.11, -20.67 + j * 1.29, 1, 1, 1)
  foot.box('#978b7a', 0, ground + 6.46, -21.07, 3.52, 4.16, 1.53)
  foot.box('#aba493', 0, 10.94, -20.48, 3.55, 4.99, 1.71)
  foot.finish(scene, 'Bridge · Kowloon Park', -49.56, 5.75)
}

export function cantonNorth(scene: T.Object3D, art: Art) {
  const crown = parkLeaves(art)
  park(scene, art, crown)
  schools(scene, crown)
  victoria(scene, crown)
  waterfront(scene)
  fireStation(scene)
  theatre(scene)
  bridges(scene)
}
