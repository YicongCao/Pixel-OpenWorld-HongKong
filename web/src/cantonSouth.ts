import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { ground } from './walk'

// Local +Z looks out of the shop. Distances and photo keys are in
// references/blocks/tst-canton-demo/south-extension.md.
const ink = '#23232b', cream = '#e6d7bd', brass = '#b48d5b', porcelain = '#f1e8d8'
const ring = new T.TorusGeometry(0.5, 0.078, 5, 16)
const globe = new T.IcosahedronGeometry(0.5, 1)
const leaf = new T.OctahedronGeometry(0.5)

function finishes(art: Art) {
  return {
    glass: frontGlass('#83a9be'),
    daylight: gradient('#315575', '#7aa0b3', '#283748'),
    amber: gradient('#965235', '#ffdc94', '#66332d'),
    night: gradient('#1a1221', '#805445', '#211c2a'),
    stone: finish('#d2bca6', '#ffefcc2e', 44, 32),
    paving: new T.MeshLambertMaterial({map: repeated(art.paving, 6, 4)}),
    aperture: windowKit(5721),
  }
}
type Kit = ReturnType<typeof finishes>
function streetSide(scene: T.Object3D, m: Module, name: string, x: number, west = false) {
  m.finish(scene, 'South · ' + (west ? 'W' : 'E') + ' · ' + name, x,
    west ? 17.5 : -6, west ? Math.PI : 0).position.y = ground
}

// Independent wordmarks for the verified locations. No shop name is baked into the shell.
function wordmark(text: string, colour = '#ffebba') {
  return print(paint(512, 94, c => {
    c.fillStyle = colour
    c.textAlign = 'center'
    c.font = (text === 'LOUIS VUITTON' ? 'bold 63px sans-serif' : 'bold 80px "Times New Roman", serif')
    c.fillText(text, 256, 73, 496)
  }))
}

function crown(m: Module, x: number, y: number, z: number) {
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.26
    m.box('!#efb648', x + 0.16 * i, y - i * i * 0.017, z, 0.064, 0.54, 0.062, 0, 0, -a)
    m.add(globe, '!#ffd876', x + 0.16 * i + 0.27 * Math.sin(a), y + 0.27 - i * i * 0.026,
      z, 0.087, 0.087, 0.087)
  }
  m.add(ring, '!#efb648', x, y - 0.28, z, 0.46, 0.115, 0.34)
}

type Case = 'door' | 'leather' | 'watch' | 'dress' | 'lobby'
// Window displays have a real gap between merchandise, lit backboard and reflective pane.
function display(m: Module, k: Kit, x: number, w: number, style: Case, trim: string, seed: number) {
  const rand = seeded(seed)
  const open = style === 'door' || style === 'lobby'
  const z = open ? -0.51 : -0.106
  const colours = ['#de7732', '#c14b3a', '#4a7277', '#cead78', '#433344', '#e9ceaa']
  m.box(ink, x, 1.85, -3.95, w, 3.7, 3.15)
  m.panel(seed % 3 || open ? k.amber : k.night, x, 1.8, -2.35, w, 3.6)
  m.box('#9d8b77', x, 0.021, -1.2, w, 0.042, 2.4)
  m.panel(k.glass, x, 1.79, z, w - 0.11, 3.53)
  for (const s of [-1, 1]) {
    m.box(trim, x + s * (w / 2 - 0.072), 1.81, -1.18, 0.14, 3.62, 2.44)
    m.box('!#ffebbc', x + s * w * 0.28, 3.41, -0.61, 0.33, 0.05, 0.25)
  }
  m.box(trim, x, 3.55, -1.16, w, 0.15, 2.45)
  if (open) {
    m.box(trim, x, 2.65, z + 0.023, w - 0.2, 0.075, 0.095)
    for (const dx of [-0.97, 0, 0.97]) m.box(trim, x + dx, 1.34, z, 0.041, 2.6, 0.09)
    for (const side of [-1, 1]) {
      m.pipe(cream, x + side * 0.137, 1.33, z + 0.097, 0.046, 1.19)
      m.box('#51342b', x + side * w * 0.26, 1.31, -2.24, w * 0.37, 2.61, 0.126)
      m.box('!#ffbc67', x + side * w * 0.26, 2.61, -2.19, w * 0.37, 0.05, 0.13)
    }
    m.box(style === 'lobby' ? '#8b2736' : '#33333a', x, 0.051, -1.13, w * 0.65, 0.013, 2.18)
    return
  }
  m.box(trim, x, 0.19, -0.75, w - 0.24, 0.36, 1.47)
  m.box('!#ffe7ae', x, 0.376, -0.82, w - 0.29, 0.023, 1.4)
  for (let j = -1; j <= 1; j++) {
    const dx = x + j * w * 0.254
    const cloth = colours[Math.floor(rand() * colours.length)]
    if (style === 'dress') {
      m.pipe(brass, dx, 0.87, -0.88, 0.035, 0.92)
      m.add(globe, cream, dx, 2.06, -0.88, 0.282, 0.35, 0.299)
      m.add(globe, cloth, dx, 1.6, -0.88, 0.55, 0.69, 0.35)
      m.box(cloth, dx, 1.19, -0.88, 0.44, 0.55, 0.31, 0, j * 0.33)
      m.box(brass, dx, 1.42, -0.88, 0.45, 0.067, 0.35)
      continue
    }
    const h = (j === 0 ? 1.31 : 0.82) + rand() * 0.23
    m.box('#604336', dx, (h + 0.39) / 2, -0.88, 0.66, h - 0.39, 0.67)
    m.box('!#ffdfa5', dx, h, -0.88, 0.7, 0.044, 0.73)
    if (style === 'watch') {
      m.box(cloth, dx, h + 0.26, -0.83, 0.123, 0.47, 0.126, -0.29)
      for (const [r, tint] of [[0.231, brass], [0.186, ink]] as const) {
        m.pipe(tint, dx, h + 0.28, -0.716 - (0.23 - r), r, 0.063, 1.32)
      }
    } else {
      m.add(ring, cloth, dx, h + 0.389, -0.83, 0.29, 0.32, 0.25)
      m.box(cloth, dx, h + 0.21, -0.83, 0.52, 0.36, 0.221)
      m.box(brass, dx, h + 0.25, -0.71, 0.09, 0.076, 0.04)
    }
  }
}

function bays(m: Module, k: Kit, w: number, layout: Case[], trim: string, seed: number) {
  const step = w / layout.length
  layout.forEach((style, i) => display(m, k, (i + 0.5) * step - w / 2, step, style, trim, seed + i))
}

// Each tower is a separate upper volume. Alternate recessed dark office bands,
// folded ribbons of sun shades and curtain wall modules.
function tower(m: Module, k: Kit, w: number, base: number, tint: string, rhythm: 'fin' | 'band' | 'glass') {
  const n = Math.round(w / 1.43)
  const step = w / n, h = 20 - base
  m.box(tint, 0, base + h / 2, -3.15, w, h, 5.74)
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * step
    m.panel(k.daylight, x, base + h / 2, -0.25, step - 0.034, h)
    m.box(i % 3 ? '#52606b' : '#889594', x - step / 2 + 0.041, base + h / 2, -0.18, 0.079, h, 0.22)
    if (i % 4 === 1) m.box('#35404a', x, base + 1.32, -0.222, step - 0.05, 1.72, 0.024)
  }
  for (let y = base + 0.068; y < 19.8; y += 2.99) {
    m.box(tint, 0, y, -0.06, w, rhythm === 'band' ? 0.93 : 0.18, 0.52)
    m.box('#4f5e68', 0, y + 1.53, -0.12, w, 0.065, 0.31)
    if (rhythm === 'fin') for (let j = 0; j < 4; j++) {
      m.box(cream, 0, y + 0.24 * j, 0.05, w, 0.105, 0.83, -0.21)
    }
  }
}

function silvercord(scene: T.Object3D, k: Kit) {
  const m = new Module(), a = 57.0655, w = 88.7 - a
  bays(m, k, w, ['watch', 'door', 'watch', 'watch', 'dress', 'dress', 'door', 'dress'], '#64452d', 76)
  m.box('#37313a', 0, 6.12, -2.68, w, 5.02, 5.33)
  const bronze = finish('#a97643', '#ffd7934c', 94)
  for (let i = 0; i < 48; i++) {
    const x = -(i + 0.5) * w / 96
    const offset = Math.sin(x * 0.85) * 0.24
    const depth = 0.47 + offset
    m.box(bronze, x, 6.12, depth / 2, 0.153, 4.99, depth + 0.08)
    m.box(i % 4 ? '#dbab67' : '!#ffe298', x, 6.12, depth + 0.048, 0.081, 4.96, 0.025)
  }
  const lace = paint(24, 24, c => {
    c.fillStyle = '#b6c4c7'
    c.fillRect(0, 0, 24, 24)
    c.fillStyle = '#505968'
    for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
      c.fillRect(col * 6 + row % 2 * 3, row * 4, 2, 2)
    }
  })
  m.panel(print(repeated(lace, 12, 4)), w / 4, 6.12, 0.081, w / 2, 5)
  for (let i = 0; i < 9; i++) m.box('#f0ebe6', i * w / 18, 6.12, 0.113, 0.06, 5.01, 0.15)
  m.box(ink, 0, 3.78, -0.11, w, 0.34, 1.8)
  m.box('!#ffdd9e', 0, 3.79, 0.806, w, 0.074, 0.035)
  m.box('#222c37', 0, 4.65, 0.45, 6.74, 1.39, 0.83)
  m.panel(print(label('新  港  中  心', 'SILVERCORD', '#ffecbc', '', 412)), 0, 4.66, 0.881, 4.95, 1.26)
  tower(m, k, w, 8.63, '#87939c', 'glass')
  streetSide(scene, m, 'Silvercord · Tower 1', a + w / 2)
}

function sunArcade(scene: T.Object3D, k: Kit) {
  const m = new Module(), w = 24
  bays(m, k, w, ['dress', 'leather', 'door', 'door', 'watch', 'dress'], '#44332f', 29)
  m.box(k.stone, 0, 6.47, -2.75, w, 5.73, 5.4)
  for (const y of [4.18, 7.71, 8.45, 8.92, 9.39]) {
    m.box('#967e65', 0, y - 0.12, 0, w, 0.145, 0.42)
    m.box(cream, 0, y, 0.129, w, 0.155, 0.71)
  }
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 4
    m.panel(k.night, x, 5.96, 0.04, 3.5, 3.17)
    for (const dx of [-1.81, 1.81]) m.box(cream, x + dx, 5.96, 0.05, 0.34, 3.17, 0.55)
    for (const dx of [-0.62, 0.62]) m.box(brass, x + dx, 5.96, 0.11, 0.058, 3.17, 0.138)
    m.box('#7c695c', x, 3.68, 0.29, 4, 0.27, 1.44)
    for (const dx of [-1, 1]) {
      m.box('!#ffebb4', x + dx, 3.539, 0.3, 1.91, 0.023, 1.19)
      m.box(brass, x + dx, 4.14, 0.48, 0.052, 1.28, 0.05, -0.84)
    }
  }
  // Sunburst and two projecting jambs mark the double entrance.
  for (const x of [-4, 4]) m.box('#994036', x, 3.67, -0.16, 0.38, 7.34, 0.46)
  m.box('#6c2630', 0, 4.81, 0.365, 8.4, 1.6, 0.55)
  m.panel(print(label('新 太 陽 廣 場', 'THE SUN ARCADE', '#ffefbd', '', 512)), 0, 4.83, 0.662, 5.96, 1.48)
  m.pipe('!#ffd289', 0, 6.49, 0.42, 0.84, 0.26, Math.PI / 2)
  for (let i = -6; i <= 6; i++) {
    const a = i * Math.PI / 12
    m.box(brass, 0.86 * Math.sin(a), 6.49 + 0.86 * Math.cos(a), 0.42, 0.085, 0.69, 0.16, 0, 0, -a)
  }
  tower(m, k, w, 9.4, '#4f7798', 'glass')
  streetSide(scene, m, 'Lippo Sun Plaza · The Sun Arcade', 105)
}

function trades(scene: T.Object3D, k: Kit) {
  for (const [a, b, name] of [
    [117, 122.4, 'Canton plots 693737392 / 693737393'], [122.4, 129.5, 'Chung Fung Commercial Building'],
    [129.5, 136.9, 'Pacific Star corner · 4–8'],
  ] as const) {
    const m = new Module(), w = b - a
    const watch = b === 136.9, brick = b === 129.5
    const tint = brick ? '#ae6b56' : watch ? '#ce9b7f' : '#8b9693'
    bays(m, k, w, watch ? ['watch', 'door', 'watch'] : ['door', brick ? 'watch' : 'leather'], ink, 13)
    m.box(tint, 0, 13.51, -2.8, w, 13, 5.59)
    for (let i = 0; i < 4; i++) {
      const y = 8.71 + i * 3.15
      if (watch) {
        m.box('#493a39', 0, y, 0.022, w - 0.95, 2.14, 0.18)
        m.panel(k.night, 0, y, 0.122, w - 1.34, 1.81)
        for (let j = -2; j <= 2; j++) m.box('#23242a', j, y, 0.15, 0.06, 1.87, 0.09)
      } else {
        k.aperture(m, -0.36, y, w - 1.2, brick ? '#375749' : '#37363e', i % 2 === 0)
        m.pipe('#755845', w / 2 - 0.27, y, 0.116, 0.14, 3.16)
      }
    }
    m.box(watch ? '#8f6638' : brick ? porcelain : '#373537', 0, 5.35, -2.59, w, 3.51, 5.41)
    if (watch) {
      for (let j = 0; j < 34; j++) {
        const x = w * ((j + 0.5) / 34 - 0.5)
        m.box('#e5ba76', x, 5.35, 0.18, 0.096, 3.48, 0.23, 0, 0.29)
      }
      m.box('#14372e', 0, 5.25, 0.32, 3.4, 2.79, 0.2)
      m.panel(wordmark('ROLEX'), 0, 4.88, 0.44, 4.68, 0.79)
      crown(m, 0, 5.67, 0.468)
    } else if (brick) {
      for (let i = 0; i < 14; i++) m.box('#b1aba5', 0, 3.76 + i * 0.19, 0.181, w, 0.047, 0.19, -0.45)
      m.pipe(brass, 0, 5.08, 0.326, 2.11, 0.26, Math.PI / 2)
      m.pipe('#223340', 0, 5.08, 0.474, 1.89, 0.075, Math.PI / 2)
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6
        m.box('!#f5dea5', Math.sin(a) * 0.82, 5.08 + Math.cos(a) * 0.82, 0.54,
          0.043, i % 3 ? 0.084 : 0.173, 0.048, 0, 0, -a)
      }
      m.box(cream, 0.286, 5.29, 0.56, 0.07, 0.73, 0.042, 0, 0, -0.945)
      m.box(brass, -0.198, 5.23, 0.58, 0.09, 0.57, 0.042, 0, 0, 0.94)
      m.box('#43302d', 0, 6.78, 0.18, w, 0.76, 0.39)
      m.panel(print(label('松鳳商業大廈', 'CHUNG FUNG COMMERCIAL BUILDING', '#ffe4b2', '', 536)), 0, 6.78, 0.392, 4.53, 0.71)
    } else {
      m.panel(k.night, 0, 5.49, 0.139, w - 0.4, 2.78)
      for (let i = -4; i <= 4; i++) m.box(brass, i * 0.56, 5.49, 0.2, 0.075, 2.76, 0.31)
    }
    m.box(watch ? brass : ink, 0, 3.68, 0.21, w, 0.28, 1.01)
    m.box('!#ffdfaa', 0, 3.67, 0.73, w, 0.048, 0.044)
    streetSide(scene, m, name, (a + b) / 2)
  }
}

// Vehicle openings stop inside the property. No kerb cuts, sidewalks or paths are generated here.
function access(scene: T.Object3D, k: Kit, a: number, b: number,
  kind: 'court' | 'ramp' | 'gateway' | 'peking' | 'passage') {
  const m = new Module(), w = b - a
  const west = kind !== 'peking' && kind !== 'ramp'
  if (kind === 'passage') {
    m.box(k.paving, 0, -0.05, -7, w, 0.1, 14)
    m.box('#332e36', 0, 3, -13.99, w, 6, 0.1)
    for (const s of [-1, 1]) {
      m.box(k.stone, s * 1.92, 2.96, -7, 0.16, 5.92, 14)
      for (let i = 0; i < 5; i++) {
        m.box('!#ffe3bb', s * 1.79, 2.65, -1.3 - i * 2.75, 0.16, 0.57, 0.21)
      }
    }
    streetSide(scene, m, 'Star House passage', (a + b) / 2, west)
    return
  }
  // OSM 1485907562 is layer −1. The sloping reveal only suggests the garage beyond.
  const drop = kind === 'ramp' ? 0.16 : 0, pitch = -Math.atan(drop), scale = Math.hypot(1, drop)
  m.box('#47434a', 0, -0.05 - drop * 7, -7, w, 0.1, 14 * scale, pitch)
  m.box('#20202a', 0, 3 - drop * 7, -13.9, w, 6 + drop * 14, 0.2)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.23)
    m.box(k.stone, x, 2.36 - drop * 7, -6.9, 0.46, 4.72 + drop * 14, 13.8)
    m.box('#bcb094', x - s * 0.27, 0.09 - drop * 6.9, -6.9, 0.35, 0.18, 13.8 * scale, pitch)
    m.box('#28252c', x, 0.79, -0.03, 0.32, 1.48, 0.095)
    for (let j = 0; j < 4; j++) {
      const z = -1.63 - j * 3
      m.box('#e0b042', x, 0.24 + j * 0.32, 0.028, 0.28, 0.175, 0.046, 0, 0, s * 0.39)
      m.box('#ece4d2', x - s * 0.6, 0.015 + drop * z, z, 0.092, 0.025, 2.85 * scale, pitch)
      m.box('!#ffdc9e', x - s * 0.245, 3.16, -1.4 - j * 3.4, 0.097, 0.21, 0.67)
    }
  }
  if (kind === 'ramp' || kind === 'court') {
    m.box('#736c6f', 0, 6.61, -6.9, w, 4, 13.8)
    m.box(ink, 0, 4.78, 0.06, w, 0.47, 0.24)
    for (let j = 0; j < 15; j++) m.box('#474b51', 0, 5.34 + j * 0.197, 0.07, w - 0.43, 0.116, 0.31, 0.4)
  }
  const name = { gateway: 'Gateway Boulevard', peking: 'Peking service access',
    ramp: 'Silvercord service ramp', court: 'Loading court ' + a }[kind]
  streetSide(scene, m, name, (a + b) / 2, west)
}

function pedestrianBridge(scene: T.Object3D, k: Kit) {
  const m = new Module()
  // Underside at Y=6.3 over the road. Independent root, no path links or street supports.
  m.box('#394c5c', 0, 6.49, 0, 3.76, 0.38, 23.8)
  m.box('#768d98', 0, 9.94, 0, 4.03, 0.29, 23.8)
  for (const s of [-1, 1]) {
    const x = s * 1.85
    m.box('#536576', x, 6.98, 0, 0.16, 0.7, 23.76)
    m.panel(k.daylight, x, 8.54, 0, 23.79, 2.41, 0, s * Math.PI / 2)
    for (let j = 0; j <= 15; j++) {
      const z = (j - 7.5) * 1.575
      m.box('#adc2c1', x, 8.52, z, 0.163, 2.56, 0.083)
      if (s > 0 && j % 3 === 0) m.box('#455c67', 0, 6.48, z, 3.85, 0.32, 0.22)
    }
    for (const y of [6.67, 7.37, 9.27, 9.79]) m.box('#cfcebf', x, y, 0, 0.21, 0.095, 23.8)
  }
  m.finish(scene, 'Bridge · Silvercord – Harbour City', 41.7, 5.75)
}

function harbourCity(scene: T.Object3D, k: Kit) {
  const hotels = ['PRINCE', 'GATEWAY', 'MARCO POLO']
  const bronze = finish('#ac875c', '#ffdda532', 429, 32)
  for (const [a, b, name, title, base, accent] of [
    [-36.9, -19, 'Gateway Tower 1', 'HARBOUR CITY', '#363b46', '#8099a0'],
    [-19, 0, 'Prince Hotel', hotels[0], '#473237', '#cfaa70'],
    [0, 24.5, 'Gateway Arcade', 'HERMÈS', '#a75f35', '#ddb689'],
    [24.5, 50, 'Gateway Hotel', hotels[1], '#27323e', '#b6c6c1'],
    [50, 77, 'World Commerce Centre', 'PRADA', '#29403e', '#7faaa4'],
    [77, 103, 'Wharf T&T Centre', 'GUCCI', '#413831', '#b8a57c'],
    [108, 117, 'Ocean Centre north', '海 洋 中 心', '#32424b', '#9aabae'],
    [122, 146, 'Ocean Centre', 'LOUIS VUITTON', '#654336', '#c4a67c'],
    [146, 166, 'Ocean Centre south', 'OCEAN CENTRE', '#27363c', '#acd0cb'],
    [174, 199, 'Marco Polo Hongkong Hotel', hotels[2], '#533832', '#c89f68'],
    [203, 207, 'Star House edge', '', '#384456', '#899594'],
  ] as const) {
    const m = new Module(), w = b - a, hotel = hotels.includes(title)
    const ocean = a >= 108, baysWide = Math.round(w / 4), middle = Math.floor(baysWide / 2)
    const layout: Case[] = []
    for (let i = 0; i < baysWide; i++) {
      const door = i === middle || (hotel && i === middle - 1)
      layout.push(door ? hotel ? 'lobby' : 'door' : hotel ? 'watch' : i % 3 ? 'leather' : 'dress')
    }
    bays(m, k, w, layout, hotel ? brass : base, Math.round(a) + 98)
    m.box(base, 0, 6.26, -2.78, w, 5.34, 5.5)
    if (hotel) {
      for (let i = 0; i < baysWide; i++) {
        const step = w / baysWide, x = (i + 0.5) * step - w / 2
        m.panel(k.night, x, 6.56, 0.023, step - 0.22, 4)
        for (let j = -2; j <= 2; j++) m.box(accent, x + j * step / 5, 6.57, 0.07, 0.08, 4.09, 0.33)
        m.box(base, x, 4.16, 0.32, step, 0.83, 2.24)
        m.box('!#ffe4aa', x, 3.727, 0.56, step - 0.18, 0.034, 1.57)
        m.box(cream, x + step / 2 - 0.17, 1.84, -0.16, 0.34, 3.68, 0.41)
      }
      m.box(brass, 0, 4.46, 1.46, w, 0.068, 0.046)
    } else if (title === 'HERMÈS') {
      // Staggered metal scales with an undulating leading edge.
      for (let i = 0; i < 9; i++) for (let j = 0; j < 35 - i % 2; j++) {
        const x = (j - 17 + 0.5 * (i % 2)) * 0.69
        const wave = Math.sin(x * 0.86 + i * 0.39)
        m.box(wave > 0 ? '#c79165' : '#986649', x, 3.98 + i * 0.568, 0.136 + 0.08 * wave,
          0.68, 0.61, 0.105, -0.25, wave * 0.16)
      }
    } else if (title === 'LOUIS VUITTON' || title === 'GUCCI') {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 34; j++) {
        const turn = (j + i) % 2
        m.box(turn ? bronze : accent, (j - 16.5) * w / 34, 3.93 + i * 0.66, 0.057,
          w / 34 - 0.023, 0.644, 0.165, 0, turn ? 0.159 : -0.159)
      }
    } else {
      const n = Math.round(w / (title === 'PRADA' ? 0.245 : 0.42))
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * w / n - w / 2
        const depth = 0.18 + Math.cos(x * 0.73) * 0.128
        m.box(accent, x, 6.29, depth / 2, 0.117, 5.28, depth + 0.13, 0, -0.211)
      }
    }
    if (title) {
      const signW = title.length > 8 ? 8.24 : 5.65
      if (!hotel) m.box(base, 0, 4.53, 0.328, signW, 1.52, 0.27)
      const sign = title === '海 洋 中 心' ? print(label(title, 'OCEAN CENTRE')) : wordmark(title)
      m.panel(sign, 0, hotel ? 4.11 : 4.54, hotel ? 1.461 : 0.48,
        signW - 0.37, hotel ? 0.71 : 1.03)
    }
    m.box(accent, 0, 8.93, 0.043, w, 0.24, 0.75)
    tower(m, k, w, 9.04, ocean ? '#a0a5ab' : '#adad9c', ocean ? 'band' : hotel ? 'glass' : 'fin')
    streetSide(scene, m, name, (a + b) / 2, true)
  }
  access(scene, k, 103, 108, 'court')
  access(scene, k, 117, 122, 'court')
  access(scene, k, 166, 174, 'gateway')
  access(scene, k, 199, 203, 'passage')
}

function palm(m: Module, x: number, y: number, z: number, h: number) {
  m.pipe('#826044', x, y + h / 2, z, 0.235, h)
  for (let j = 0; j < 10; j++) {
    m.pipe('#ac8055', x, y + h - j * 0.23, z, 0.27, 0.094)
    const a = j * 2.4
    const high = j % 3 === 0
    const colour = high ? '#94a33e' : j % 2 ? '#577c38' : '#2e6244'
    for (const [d, rise, pitch] of [[0.65, 0.25, -0.4], [1.76, 0.23, 0.43]]) {
      m.add(leaf, colour, x + d * Math.sin(a), y + h + rise + (high ? d * 0.49 : 0), z + d * Math.cos(a),
        0.76, 0.31, 1.67, pitch - (high ? 0.4 : 0), a)
    }
  }
}

function peking(scene: T.Object3D, k: Kit) {
  // Viewed from Canton Road. The first 5.6 m on the left wrap the Pacific Star corner.
  const m = new Module()
  m.box('#a57c60', 0, 10, -0.19, 18, 20, 0.36)
  for (let i = 0; i < 6; i++) {
    const x = 3 * i - 7.5
    m.panel(i < 2 ? k.amber : k.night, x, 1.71, 0.019, 2.62, 3.35)
    m.panel(k.glass, x, 1.71, 0.051, 2.52, 3.32)
    for (const dx of [-1.31, 0, 1.31]) m.box(ink, x + dx, 1.72, 0.029, 0.071, 3.42, 0.085)
    for (const y of [3.41, 3.7]) m.box(brass, x, y, 0.156, 3, 0.18, 0.79)
    m.box('!#ffdfa4', x, 3.35, 0.38, 2.78, 0.059, 0.27)
    m.box(i < 2 ? brass : '#673037', x, 5.16, 0.026, 2.99, 2.86, 0.16)
    for (let j = -3; j <= 3; j++) m.box(i < 2 ? '#e4af58' : '#9f574b', x + j * 0.41,
      5.17, 0.137, 0.076, 2.87, 0.21)
    for (let j = 0; j < 4; j++) {
      m.panel(k.night, x, 8.62 + 3.19 * j, 0.042, 2.43, 1.74)
      m.box(cream, x, 7.71 + 3.19 * j, 0.107, 2.73, 0.17, 0.315)
    }
  }
  m.finish(scene, 'South · E · Peking Road north return', 136.9, -15, Math.PI / 2).position.y = ground

  // Garden wall, recessed paving and granite coping remain on the private side of both pavements.
  const s = new Module(), rand = seeded(1881)
  s.box(k.paving, 0, -0.061, -9, 10, 0.12, 18)
  s.box('#66594d', 0, 1.54, -10.91, 9.97, 3.08, 14.16)
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 1.41
    s.box(k.stone, x, 0.59, -1.41, 1.396, 1.18, 0.65)
    s.box(cream, x, 1.22, -1.41, 1.41, 0.127, 0.73)
    s.box(k.stone, -4.69, 0.87, -16.75 + 2.5 * i, 0.62, 1.74, 2.47)
    s.box(cream, -4.69, 1.81, -16.75 + 2.5 * i, 0.62, 0.13, 2.49)
    for (let j = 0; j < 7; j++) {
      s.add(globe, ['#405532', '#3f663d', '#729445'][j % 3], x * 0.83 + (rand() - 0.5),
        1.4 + rand() * 1.47, -2.58 - rand() * 1.4, 1.89, 1.79, 1.81)
      if (j < 3) s.add(globe, '#497449', -3.43 + rand(), 2.57 + rand(), -16.49 + 2.47 * i, 2.49, 1.53, 2.55)
    }
  }
  for (const x of [-2.1, 2.12]) palm(s, x, 3.05, -5.41, x > 0 ? 4.51 : 3.44)
  s.box('#915f43', 0, 0.79, -1.036, 4.18, 0.82, 0.14)
  s.panel(wordmark('1881 HERITAGE'), 0, 0.78, -0.947, 3.82, 0.61)
  streetSide(scene, s, 'Peking Road south return · garden', 150.8)
  access(scene, k, 155.8, 160, 'peking')

  // The distant turn remains a separate visual layer, beyond the end of the playable spur.
  const end = new Module()
  end.box('#72645b', 0, -0.072, -6.53, 8.9, 0.14, 13.06)
  end.box('#746868', 0, 8.51, -13.61, 20, 17.08, 1.26)
  for (let j = 0; j < 5; j++) {
    const y = j * 3.26 + 1.51
    end.panel(j ? k.daylight : k.amber, 0, y, -12.93, 18.8, 2.46)
    end.box(cream, 0, y + 1.39, -12.75, 19, 0.18, 0.58)
  }
  for (let i = -6; i <= 6; i++) end.box(ink, i * 1.48, 8.38, -12.89, 0.14, 16.37, 0.25)
  end.finish(scene, 'South · E · Peking Road backdrop', 141.35, -24).position.y = ground
}

// Solid spandrel surrounding a segmental arch. The opening is real, including the curved soffit.
function arch() {
  const shape = new T.Shape()
  shape.moveTo(-0.5, 0)
  shape.absellipse(0, 0, 0.5, 0.86, Math.PI, 0, true)
  shape.lineTo(0.5, 1)
  shape.lineTo(-0.5, 1)
  shape.closePath()
  return new T.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 9 })
}

function fountain(m: Module) {
  const stone = '#af8269'
  for (let i = 0; i < 3; i++) {
    const r = 5.73 - i * 1.32
    m.pipe(stone, 0, 0.22 + 0.35 * i, -3.69, r, 0.44)
    m.pipe('#5fa6af', 0, 0.458 + 0.35 * i, -3.69, r - 0.36, 0.051)
    m.add(ring, '#f1c5a9', 0, 0.45 + 0.35 * i, -3.69, r - 0.16, r - 0.16, 1.08, Math.PI / 2)
  }
  m.pipe(cream, 0, 1.67, -3.69, 0.64, 1.16)
  m.pipe(stone, 0, 2.17, -3.69, 1.44, 0.185)
  m.add(globe, '#d2a16c', 0, 2.55, -3.69, 0.73, 0.71, 0.73)
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * 0.2 * i
    for (let j = 0; j < 7; j++) {
      const t = j / 6, r = 0.52 + 1.95 * t
      m.add(globe, j % 2 ? '!#c0e5e5' : '#89ccdd', r * Math.sin(a), 2.13 + t - 2.61 * t * t,
        -3.69 + r * Math.cos(a), 0.069, 0.12, 0.069)
    }
  }
}

function heritage(scene: T.Object3D, k: Kit) {
  const arcade = arch()
  for (const plaza of [false, true]) {
    const m = new Module(), w = plaza ? 15.5 : 31.5, n = plaza ? 4 : 7, step = (w - 0.74) / n
    const depth = plaza ? -10.52 : -0.94, lift = plaza ? 1.28 : 0
    m.box(k.paving, 0, -0.067, -8.2, w, 0.13, 16.4)
    if (plaza) {
      fountain(m)
      for (let i = 0; i < 8; i++) m.box(i % 2 ? cream : '#ceb097', 0, 0.08 + i * 0.16, -12.1 - i * 0.19,
        w, 0.16, 8.6 - i * 0.38)
      for (const s of [-1, 1]) {
        const x = s * 5.09
        m.pipe('#be9b7a', x, 0.33, -4.55, 4.41, 0.66)
        m.pipe('#697c42', x, 0.71, -4.55, 4.29, 0.17)
        palm(m, x, 0.8, -4.55, 5.91)
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI / 5
          m.add(globe, i % 3 ? '#819747' : '#cc767c', x + 1.55 * Math.sin(a), 0.84, -4.55 + 1.55 * Math.cos(a),
            1.1, 0.91, 1.1)
        }
        m.pipe(ink, s * 4.65, 1.72, -1.41, 0.122, 3.44)
        m.pipe(ink, s * 4.65, 0.41, -1.41, 0.31, 0.82)
        m.add(globe, '!#fff1bf', s * 4.65, 3.54, -1.41, 0.46, 0.53, 0.46)
      }
    }
    const levels = plaza ? 3 : 2
    m.box('#a58165', 0, lift + levels * 2.24, depth - 3.34, w, 4.48 * levels, 1.16)
    for (let l = 0; l < levels; l++) {
      const y = l * 4.48 + lift, z = depth - l * 0.52
      m.box('#c6a384', 0, y + 4.35, z - 1.26, w, 0.26, 3.73)
      m.box(porcelain, 0, y + 4.51, z - 1.29, w, 0.13, 3.97)
      m.box(cream, 0, y + 5.36, z + 0.26, w, 0.137, 0.39)
      for (let j = 0; j <= n; j++) {
        const x = (j - n / 2) * step
        m.box(cream, x, y + 2.12, z, 0.49, 4.24, 0.72)
        for (const h of [0.42, 2.68, 4.92]) {
          m.box(porcelain, x, y + h, z + (h > 4 ? 0.21 : 0), 0.72, h === 2.68 ? 0.23 : 0.86, 0.91)
          m.box('#b3997a', x, y + h + 0.086, z + 0.41, 0.65, 0.066, 0.14)
        }
        if (j === n) continue
        const bx = x + step / 2
        m.add(arcade, cream, bx, y + 2.67, z - 0.34, step - 0.47, 1.57, 0.69)
        m.box(porcelain, bx, y + 4.03, z + 0.34, 0.29, 0.54, 0.2)
        m.panel((j + l) % 3 ? k.night : k.amber, bx, y + 1.99, depth - 2.71, step - 0.42, 3.93)
        for (const dx of [-0.91, 0, 0.91]) m.box('#342e30', bx + dx, y + 1.81, depth - 2.63, 0.097, 3.6, 0.19)
        m.box(brass, bx, y + 2.51, depth - 2.61, step - 0.39, 0.089, 0.24)
        m.pipe(ink, bx, y + 3.66, z - 0.52, 0.056, 0.92)
        m.add(globe, '!#ffe3a3', bx, y + 3.14, z - 0.52, 0.35, 0.48, 0.35)
        if (!plaza && l === 0 && j === 0) {
          // Recessed service core. No public entrance or path to the emergency egress.
          m.box(k.stone, bx, 1.51, z - 1.54, step - 0.47, 3.02, 1.65)
          for (const side of [-1, 1]) {
            m.box('#515858', bx + side * 0.55, 1.27, z - 0.63, 1.07, 2.54, 0.197)
            m.box(brass, bx + side * 0.12, 1.15, z - 0.47, 0.061, 0.4, 0.098)
          }
          for (let i = 0; i < 9; i++) m.box('#303238', bx, 1.67 + i * 0.081, z - 0.51, 1.89, 0.047, 0.11)
        } else if (!l && j % 3 !== 0) {
          const velvet = j % 2 ? '#513035' : '#174242'
          m.box(velvet, bx, y + 0.43, depth - 2.09, step - 1.06, 0.86, 0.96)
          m.box('!#ffcf83', bx, y + 0.88, depth - 2.07, step - 1.01, 0.045, 0.97)
          for (let i = -1; i <= 1; i++) {
            const h = i === 0 ? 0.75 : 0.52
            m.add(globe, cream, bx + i * 0.76, y + 0.89 + h * 0.5, depth - 2.03, 0.51, h, 0.33)
            m.add(ring, brass, bx + i * 0.76, y + 0.91 + h * 0.57, depth - 1.94, 0.37, h * 0.49, 0.48, -0.54)
          }
          m.panel(k.glass, bx, y + 1.44, depth - 1.5, step - 0.95, 2.62)
        } else if (l > 0 && !plaza) {
          for (const side of [-1, 1]) {
            m.box('#304e42', bx + side * 1.43, y + 1.7, depth - 2.55, 0.87, 2.84, 0.19)
            for (let i = 0; i < 9; i++) m.box('#5a7b63', bx + side * 1.43, y + 0.52 + i * 0.286,
              depth - 2.43, 0.76, 0.17, 0.11, 0.42)
          }
        }
        for (let b = 1; b < 11; b++) {
          const dx = x + b * step / 11
          m.pipe(cream, dx, y + 4.91, z + 0.26, 0.104, 0.79)
          m.pipe(porcelain, dx, y + 4.83, z + 0.26, 0.17, 0.29)
        }
      }
    }
    if (!plaza) {
      // The high terrace and palms sit behind the parapet, clear of the bus stop.
      for (const x of [-5.5, 4.63]) palm(m, x, 9.07, -3.61, 3.68)
      m.box('#865a3f', 0, 4.51, depth + 0.68, 7.49, 1.12, 0.27)
      m.panel(wordmark('1881 HERITAGE'), 0, 4.54, depth + 0.84, 6.91, 0.96)
    }
    streetSide(scene, m, '1881 Heritage · ' + (plaza ? 'Fountain court' : 'North terrace'), plaza ? 199.25 : 175.75)
  }
}

export function cantonSouth(scene: T.Object3D, art: Art) {
  const k = finishes(art)
  silvercord(scene, k)
  access(scene, k, 88.7, 93, 'ramp')
  sunArcade(scene, k)
  trades(scene, k)
  peking(scene, k)
  heritage(scene, k)
  harbourCity(scene, k)
  pedestrianBridge(scene, k)
}
