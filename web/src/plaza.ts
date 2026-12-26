import * as T from 'three'
import { type Art, Module, label, paint, print, seeded } from './art'
import { frontGlass, gradient } from './facade'
import { ground } from './walk'

function bankMark() {
  return print(paint(512, 116, c => {
    c.fillStyle = '#ad1724'
    c.strokeStyle = '#fffdeb'
    c.lineWidth = 5
    c.beginPath()
    c.arc(55, 57, 48, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    c.fillStyle = '#fffdeb'
    c.textAlign = 'center'
    c.font = 'bold 46px sans-serif'
    c.fillText('CITIC', 55, 73, 82)
    c.font = 'bold 52px "Songti TC", "PingFang HK", serif'
    c.fillText('中信銀行(國際)', 301, 60, 390)
    c.font = 'bold 19px serif'
    c.fillText('CHINA CITIC BANK INTERNATIONAL', 301, 91, 386)
  }))
}

// Thin silver photovoltaic wings. Geometry follows the curved inner edge up to the cornice.
function solarWing(side: number) {
  const path = new T.Shape()
  path.moveTo(side * 1.09, 3.06)
  path.lineTo(side * 2.15, 3.06)
  path.lineTo(side * 2.15, 8.84)
  path.quadraticCurveTo(side * 1.09, 8.13, side * 1.09, 7.09)
  path.closePath()
  const geom = new T.ExtrudeGeometry(path, { depth: 0.16, bevelEnabled: false })
  const pos = geom.getAttribute('position')
  const uv = geom.getAttribute('uv')
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (Math.abs(pos.getX(i)) - 1.09) / 1.06, (pos.getY(i) - 3.06) / 5.78)
  }
  return geom
}

function perforatedGlass() {
  return print(paint(64, 256, c => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#d8edfa')
    g.addColorStop(0.58, '#91b8d2')
    g.addColorStop(1, '#53627b')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 256)
    const rand = seeded(39)
    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 64; x += 3) {
        c.fillStyle = rand() > 0.6 ? '#fffef2d9' : '#effaff40'
        c.fillRect(x, y, 1.4, 1.4)
      }
    }
    c.fillStyle = '#e7ffff'
    c.fillRect(0, 0, 2, 256)
    c.fillRect(62, 0, 2, 256)
  }))
}

export function plaza(scene: T.Object3D, art: Art) {
  const m = new Module()
  const steel = '#6c8391'
  const silver = '#aec3cc'
  const panel = perforatedGlass()
  const bank = bankMark()
  const back = gradient('#1d2530', '#60554b', '#242332')
  const glass = frontGlass('#325873')
  m.box('#17283b', 0, 11.35, -2.9, 4.3, 17.7, 4.8)
  for (let i = 0; i < 7; i++) {
    const y = 4.1 + i * 2.41
    m.panel(back, 0, y, -0.45, 4.27, 2.32)
    m.box('#1b222b', 0, y + 1.11, -0.28, 4.26, 0.17, 0.47)
    for (const x of [-0.75, 0.27, 0.83]) m.box('!#c3995b', x, y + 0.64, -0.39, 0.28, 0.035, 0.08)
  }
  for (const s of [-1, 1]) {
    m.add(solarWing(s), panel, 0, 0, -0.03, 1, 1, 1)
    m.box(silver, s * 2.13, 6.16, -0.05, 0.05, 6.52, 0.22)
    m.box(steel, s * 1.1, 5.07, 0.04, 0.065, 4.02, 0.22)
    // Arched roof trim, each piece centred on its chord.
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.5) * 2.14 / 9
      m.box(silver, s * x, 9.92 - 0.103 * x * x, 0.02, 0.267, 0.074, 0.25, 0, 0, -s * 0.206 * x)
    }
  }
  m.panel(glass, 0, 6.35, -0.09, 4.25, 6.82)
  for (const x of [-1.07, -0.54, 0, 0.54, 1.07]) {
    m.box('#253648', x, 6.47, -0.14, 0.029, 6.73, 0.059)
    for (let i = 0; i < 6; i++) m.pipe('#1e2c36', x, 3.24 + i * 1.17, -0.083, 0.092, 0.065, Math.PI/2)
  }
  m.box('#162d3c', 0, 9.07, 0.015, 4.19, 0.76, 0.126)
  m.panel(bank, 0, 9.08, 0.1, 3.31, 0.7)
  // Branch, glazed side bays and the independent Canton Plaza passage on the right.
  m.panel(gradient('#ffedb2', '#cdb17b', '#935c39'), 0, 1.53, -2.39, 4.3, 2.7)
  m.panel(gradient('#fff6d0', '#e3ceaa', '#beaea0'), 0, ground + 0.02, -1.14, 4.3, 2.42, -Math.PI/2)
  for (const x of [-2, -1.26, 1.15, 2.04]) m.box(silver, x, 1.57, -1.13, 0.24, 2.74, 2.48)
  m.box('#384249', 1.62, 1.28, -1.57, 0.7, 2.14, 0.08)
  m.panel(print(label('流尚坊', 'Canton Plaza', '#342932', '#f4f2e2', 212)), 1.61, 2.49, 0.147, 0.85, 0.36)
  m.box(steel, 0, 2.86, -0.22, 4.3, 0.57, 0.62)
  m.panel(bank, -0.15, 2.85, 0.103, 1.95, 0.42)
  m.box('#9e4b24', -0.28, 0.71, -1.13, 1.35, 0.98, 0.45)
  m.box('!#ffedb0', -0.28, 1.23, -1.13, 1.42, 0.073, 0.51)
  m.panel(print(art.screen), -0.28, 1.92, -2.27, 1.13, 0.75)
  for (const x of [-0.75, -0.12]) {
    m.pipe('#56362d', x, 0.56, -0.55, 0.05, 0.63)
    m.pipe('#d07328', x, 0.92, -0.55, 0.31, 0.12)
  }
  m.panel(glass, -0.09, 1.47, 0.017, 3.93, 2.52)
  m.finish(scene, 'Canton Plaza · CITIC', 12.45, -6.19)
}
