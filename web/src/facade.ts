import * as T from 'three'
import { Module, paint, print, seeded } from './art'

// One pattern per finish, reused across faces. Values are in the module's local metres.
export function finish(base: string, light: string, seed: number, tile = 0) {
  const rand = seeded(seed)
  const map = paint(128, 128, c => {
    c.fillStyle = base
    c.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 3600; i++) {
      c.fillStyle = rand() < 0.46 ? '#1c0a0812' : light
      c.fillRect(Math.floor(rand() * 128), Math.floor(rand() * 128), 1 + Math.floor(rand() * 4), 1)
    }
    if (tile) {
      for (let i = 0; i < 128; i += tile) {
        c.fillStyle = '#130a0c32'
        c.fillRect(i, 0, 1, 128)
        c.fillRect(0, i, 128, 1)
      }
    }
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, '#271a1f59')
    g.addColorStop(0.2, '#271a1f08')
    g.addColorStop(0.91, '#f8e8c309')
    g.addColorStop(1, '#2e1e2230')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  return new T.MeshLambertMaterial({ map })
}

export function gradient(top: string, middle: string, bottom: string) {
  return print(paint(32, 96, c => {
    const g = c.createLinearGradient(0, 0, 0, 96)
    g.addColorStop(0, top)
    g.addColorStop(0.5, middle)
    g.addColorStop(1, bottom)
    c.fillStyle = g
    c.fillRect(0, 0, 32, 96)
  }))
}

export function frontGlass(tint = '#5d93b3') {
  const map = paint(128, 128, c => {
    const g = c.createLinearGradient(0, 0, 0, 128)
    g.addColorStop(0, tint + '6a')
    g.addColorStop(0.58, tint + '13')
    g.addColorStop(1, '#2634513d')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 128; i++) {
      c.fillStyle = '#deffff1b'
      c.fillRect(36 - Math.floor(i * 0.37), i, 12, 1)
      c.fillRect(52 - Math.floor(i * 0.37), i, 2, 1)
      c.fillRect(122 - Math.floor(i * 0.37), i, 7, 1)
    }
  })
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

// Deep-set window, sill and top hung sash. Curtains and blinds sit behind the frame.
export function windowKit(seed: number) {
  const rand = seeded(seed)
  const windows = [
    gradient('#11202a', '#324548', '#161924'), gradient('#1b252e', '#466061', '#17252c'),
    gradient('#412b24', '#d09051', '#694127'), gradient('#151c26', '#2d3742', '#13212c'),
  ]
  const vent = print(paint(60, 44, c => {
    c.fillStyle = '#b7b3a5'
    c.fillRect(0, 0, 60, 44)
    c.fillStyle = '#303533'
    c.beginPath()
    c.arc(22, 22, 18, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#8a8578'
    for (let r = 4; r < 41; r += 4) {
      c.fillRect(3, r, 39, 1)
      c.fillRect(r, 3, 1, 38)
      c.fillRect(46, r, 10, 2)
    }
    c.fillStyle = '#bfb7a4'
    c.fillRect(18, 18, 8, 8)
  }))
  return (m: Module, x: number, y: number, w: number, metal: string, air: boolean) => {
    const curtain = rand()
    const pane = windows[Math.floor(rand() * windows.length)]
    m.panel(pane, x, y, 0.035, w, 1.79)
    for (let i = 0; i <= 4; i++) {
      m.box(metal, x + w * (i / 4 - 0.5), y, 0.103, i % 2 ? 0.04 : 0.064, 1.82, 0.145)
    }
    for (const h of [-0.89, 0.41, 0.89]) m.box(metal, x, y + h, 0.113, w, 0.065, 0.164)
    if (curtain < 0.34) {
      for (let n = 0; n < 6; n++) {
        m.box(n % 2 ? '#baa87e' : '#918563', x - w * 0.35 + n * 0.052,
          y - 0.22, 0.067, 0.053, 1.2, 0.017)
      }
    } else if (curtain < 0.65) {
      for (let n = 0; n < 8; n++) m.box('#adb0a5', x + w * 0.25, y + 0.33 - n * 0.105,
        0.066, w * 0.45, 0.052, 0.028, 0.3)
    } else {
      m.box(metal, x + w * 0.125, y + 0.61, 0.23, w * 0.25, 0.47, 0.06, -0.48)
      m.box('#415a60', x + w * 0.125, y + 0.62, 0.27, w * 0.21, 0.38, 0.04, -0.48)
    }
    m.box('#d7c5ae', x, y - 0.97, 0.19, w + 0.22, 0.12, 0.5)
    if (air) {
      const ax = x + (rand() > 0.5 ? 1 : -1) * (w / 2 - 0.37)
      m.box('#b7b09c', ax, y - 1.26, 0.35, 0.78, 0.54, 0.61)
      m.panel(vent, ax, y - 1.26, 0.664, 0.76, 0.53)
      for (const s of [-1, 1]) {
        m.box('#464143', ax + s * 0.3, y - 1.56, 0.37, 0.054, 0.064, 0.72)
        m.box('#494240', ax + s * 0.3, y - 1.72, 0.26, 0.053, 0.055, 0.52, -0.66)
      }
    }
  }
}
