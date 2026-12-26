import * as T from 'three'
import { type Module, paint, print } from './art'
import { ground as g, sign, stop } from './walk'

const zinc = '#9aa8aa'
const iron = '#39424a'
const red = '#b82032'
const alongZ = Math.PI / 2

function railing(m: Module, start: number, finish: number) {
  const z = -0.19
  const length = finish - start
  const bays = Math.ceil(length / 1.8)
  const span = length / bays
  const bars = Math.round(span / 0.23)
  const enamel = '#533b41'
  for (let i = 0; i <= bays; i++) {
    const x = start + i * span
    m.pipe(iron, x, g + 0.03, z, 0.165, 0.06)
    m.pipe(enamel, x, g + 0.51, z, 0.087, 1.01)
    m.pipe('#835a50', x, g + 1.01, z, 0.1, 0.045)
    for (const y of [0.24, 0.93]) m.pipe(iron, x, g + y, z, 0.11, 0.104)
    if (i === bays) break
    for (let j = 1; j < bars; j++) {
      m.box('#583f42', x + span * j / bars, g + 0.585, z, 0.033, 0.69, 0.041)
    }
  }
  for (const y of [0.24, 0.93]) m.box(enamel, start + length / 2, g + y, z, length, 0.065, 0.065)
}

function lettering(c: CanvasRenderingContext2D, text: string, size: number, x: number, y: number, w: number) {
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold ' + size + 'px Arial, "PingFang HK", sans-serif'
  c.fillText(text, x, y, w)
}

// 2024 Haiphong Road reference and HyD H2206D. Enlarged for the game camera.
function streetNames(m: Module) {
  const { x, z } = sign
  m.pipe(zinc, x, g + 1.91, z, 0.113, 3.82)
  m.pipe(iron, x, g + 0.05, z, 0.22, 0.1)
  m.pipe('#687982', x, g + 3.82, z, 0.143, 0.08)
  for (const [y, en, zh] of [[3.38, 'Canton Road', '廣 東 道'], [2.68, 'Haiphong Road', '海 防 道']] as const) {
    const plate = print(paint(480, 128, c => {
      c.fillStyle = '#151b21'
      c.fillRect(0, 0, 480, 128)
      c.fillStyle = '#f7f6ea'
      c.beginPath()
      c.moveTo(5, 64)
      c.lineTo(48, 5)
      c.lineTo(432, 5)
      c.lineTo(475, 64)
      c.lineTo(432, 123)
      c.lineTo(48, 123)
      c.fill()
      c.fillStyle = '#141821'
      lettering(c, en, 48, 240, 37, 373)
      lettering(c, zh, 54, 240, 94, 311)
    }))
    for (const dy of [-0.19, 0.19]) {
      m.pipe(iron, x, g + y + dy, z, 0.18, 0.085)
      m.box(zinc, x, g + y + dy, z + 0.092, 1.88, 0.062, 0.066)
    }
    m.box(iron, x, g + y, z + 0.14, 2.37, 0.63, 0.055)
    m.panel(plate, x, g + y, z + 0.175, 2.35, 0.62)
  }
}

function gatewayHotel(m: Module) {
  const { x, z } = stop
  m.pipe(iron, x, g + 0.075, z, 0.23, 0.15)
  m.pipe(zinc, x, g + 1.57, z, 0.103, 3.14)
  for (const y of [0.23, 0.93, 2.33, 2.62]) m.pipe(iron, x, g + y, z, 0.137, 0.08)
  const disk = new T.CylinderGeometry(0.5, 0.5, 1, 32)
  m.add(disk, iron, x, g + 3.1, z + 0.08, 1.12, 0.093, 1.12, alongZ)
  m.add(disk, '#f7ebd1', x, g + 3.1, z + 0.13, 1.09, 0.035, 1.09, alongZ)
  m.add(disk, red, x, g + 3.1, z + 0.15, 1.02, 0.03, 1.02, alongZ)
  const header = print(paint(192, 152, c => {
    c.fillStyle = '#fff9eb'
    lettering(c, '九巴', 83, 96, 46, 158)
    lettering(c, 'KMB', 66, 96, 121, 175)
  }))
  m.panel(header, x, g + 3.1, z + 0.173, 0.77, 0.61)
  // TD 13364, route identities from bus.json. No timetable or direction implied.
  const sheet = print(paint(224, 396, c => {
    c.fillStyle = '#f7f1df'
    c.fillRect(0, 0, 224, 396)
    c.fillStyle = '#1b242e'
    lettering(c, '港威酒店', 61, 112, 42, 212)
    lettering(c, 'Gateway Hotel', 33, 112, 90, 210)
    c.fillStyle = red
    c.fillRect(0, 118, 224, 107)
    c.fillStyle = '#fffbed'
    lettering(c, '271', 111, 112, 177, 201)
    c.fillStyle = '#24323c'
    for (const [i, route] of ['271A', '271B', '271P', '271X'].entries()) {
      const left = i % 2 * 112
      const top = 225 + Math.floor(i / 2) * 85
      c.strokeStyle = '#897e73'
      c.lineWidth = 3
      c.strokeRect(left, top, 112, 85)
      lettering(c, route, 47, left + 56, top + 45, 99)
    }
  }))
  m.box('#801e2c', x, g + 1.67, z + 0.1, 0.76, 1.46, 0.144)
  m.box(zinc, x, g + 1.67, z + 0.18, 0.69, 1.31, 0.03)
  m.panel(sheet, x, g + 1.67, z + 0.205, 0.64, 1.245)
  m.box(red, x, g + 2.425, z + 0.13, 0.86, 0.066, 0.4)
  for (const side of [-1, 1]) {
    m.box(red, x + side * 0.358, g + 1.67, z + 0.188, 0.05, 1.41, 0.065)
    for (const y of [1, 2.32]) m.pipe(zinc, x + side * 0.318, g + y, z + 0.192, 0.046, 0.069, alongZ)
  }
}

const arm = new T.TubeGeometry(new T.QuadraticBezierCurve3(
  new T.Vector3(0, 7.07, 0), new T.Vector3(0, 8, 0), new T.Vector3(0, 8, 1.55)), 10, 0.051, 8)
const head = new T.SphereGeometry(0.5, 12, 8)

// Game placement at the curb outside the walkable strip. The lamp is off in daylight.
function lamp(m: Module, x: number, yaw: number) {
  const z = -0.08
  m.pipe(iron, x, g + 0.065, z, 0.294, 0.13)
  m.pipe('#65747b', x, g + 0.86, z, 0.202, 1.62)
  m.box(iron, x, g + 0.78, z + 0.086, 0.116, 0.53, 0.047)
  m.box('#829291', x, g + 0.78, z + 0.115, 0.096, 0.48, 0.018)
  m.pipe(zinc, x, g + 4.36, z, 0.132, 5.45)
  for (const y of [0.19, 1.63, 7.04]) m.pipe(iron, x, g + y, z, y > 2 ? 0.162 : 0.221, 0.078)
  const dx = Math.sin(yaw), dz = Math.cos(yaw)
  m.add(arm, zinc, x, g, z, 1, 1, 1, 0, yaw)
  m.add(head, '#59666e', x + dx * 1.92, g + 8, z + dz * 1.92, 0.49, 0.295, 1.04, 0, yaw)
  m.add(head, '#f8dfab', x + dx * 2, g + 7.925, z + dz * 2, 0.429, 0.259, 0.825, 0, yaw)
}

export function furniture(m: Module) {
  for (const [start, finish] of [[-34, -30], [-26, -20], [-17, -9], [-7, -3], [0, 3], [7, 11],
    [14, 18], [21.8, 23], [29, 33.7]]) railing(m, start, finish)
  streetNames(m)
  gatewayHotel(m)
  lamp(m, -16.8, 0.77)
  lamp(m, 10.8, -0.77)
  lamp(m, 29.25, -0.77)
}
