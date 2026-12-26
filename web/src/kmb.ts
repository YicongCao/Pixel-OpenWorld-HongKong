import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { doubleDecker, setDoors } from './bus.ts'

export { setDoors as setKmbDoors }

// Self-contained LED board. Rows run top to bottom, high bit on the left.
// Keep the route legible without a DOM canvas, system font or downloaded sign.
function destination() {
  const w = 86, h = 21
  const pixels = new Uint8Array(w * h * 4)
  for (let i = 0; i < pixels.length; i += 4) pixels.set([15, 19, 26, 255], i)
  function glyph(x: number, y: number, width: number, rows: number[], scale = 1) {
    rows.forEach((mask, j) => {
      for (let i = 0; i < width; i++) {
        if (!(mask & 1 << (width - 1 - i))) continue
        for (let t = 0; t < scale; t++) for (let s = 0; s < scale; s++) {
          pixels.set([255, 178, 54, 255], 4 * ((h - y - 1 - j * scale - t) * w + x + i * scale + s))
        }
      }
    })
  }
  // 大埔 富亨
  glyph(3, 1, 11, [32, 32, 32, 32, 2047, 32, 80, 80, 136, 260, 514, 1025])
  glyph(15, 1, 11, [522, 639, 520, 1800, 639, 585, 639, 585, 895, 1609, 73, 75])
  glyph(29, 1, 11, [32, 2047, 1025, 508, 0, 508, 260, 508, 1022, 546, 1022, 546, 1022])
  glyph(41, 1, 11, [32, 2047, 0, 508, 260, 508, 0, 1022, 8, 16, 32, 32, 96])
  // TAI PO (FU HENG)
  const latin = [
    [7,2,2,2,2], [2,5,7,5,5], [7,2,2,2,7], [], [6,5,6,4,4], [2,5,5,5,2],
    [1,2,2,2,1], [7,4,6,4,4], [5,5,5,5,7], [], [5,5,7,5,5], [7,4,6,4,7],
    [5,7,7,7,5], [7,4,5,5,7], [4,2,2,2,4],
  ]
  let x = 2
  for (const rows of latin) {
    glyph(x, 15, 3, rows)
    x += rows.length ? 4 : 1
  }
  glyph(58, 3, 4, [6, 9, 1, 2, 4, 8, 15], 2)
  glyph(68, 3, 4, [15, 1, 1, 2, 4, 4, 4], 2)
  glyph(78, 3, 3, [2, 6, 2, 2, 2, 2, 7], 2)
  const map = new T.DataTexture(pixels, w, h)
  map.colorSpace = T.SRGBColorSpace
  map.needsUpdate = true
  return new T.MeshBasicMaterial({ map })
}

/** 271 towards Tai Po (Fu Heng). Sources in references/blocks/tst-canton-demo/kmb-271.md. */
export function createKmb(toward?:string): T.Group {
  const bus = doubleDecker('271')
  const deck = bus.getObjectByName('upperDeck')!
  const boards: T.BufferGeometry[] = []
  const livery: T.BufferGeometry[] = []
  const vent: T.BufferGeometry[] = []
  function board(x: number, y: number, z: number, yaw: number, width: number) {
    boards.push(new T.PlaneGeometry(width, width * 21 / 86).rotateY(yaw).translate(x, y, z))
  }
  function badge(x: number, y: number, z: number, yaw: number, unit: number) {
    const rows = ['10001 10001 11110', '10010 11011 10001', '10100 10101 10001',
      '11000 10101 11110', '10100 10001 10001', '10010 10001 10001', '10001 10001 11110']
    rows.forEach((row, j) => {
      for (const { 0: ink, index } of row.matchAll(/1+/g)) {
        const dx = index + (ink.length - row.length) / 2
        livery.push(new T.PlaneGeometry(ink.length * unit, unit)
          .translate(dx * unit, (3 - j) * unit, 0).rotateY(yaw).translate(x, y, z))
      }
    })
  }
  board(5.641, 2.70, 0, Math.PI / 2, 2.25)
  board(-5.725, 2.82, 0, -Math.PI / 2, 1.8)
  badge(-5.724, 2.505, 0, -Math.PI / 2, 0.018)
  for (const side of [-1, 1]) {
    const yaw = side < 0 ? Math.PI : 0
    board(4.505, 2.69, side * 1.245, yaw, 2.0)
    badge(-4.4, 2.8, side * 1.245, yaw, 0.069)
    const pulse = [[-3.72,0],[-2.04,0],[-1.93,0.08],[-1.78,-0.09],[-1.59,0.24],
      [-1.38,-0.21],[-1.24,0],[-0.8,0],[-0.8,0.12],[-0.62,0.12],[-0.62,0.07],
      [-0.49,0.07],[-0.49,0.24],[-0.41,0.3],[-0.33,0.24],[-0.33,0.07],[-0.25,0.07],
      [-0.25,0.18],[-0.07,0.18],[-0.07,0],[0.46,0],[0.58,0.1],[0.77,-0.14],[0.91,0.07],[1.01,0],[3.4,0]]
    for (let i = 1; i < pulse.length; i++) {
      const [a, b] = pulse[i - 1], [c, d] = pulse[i]
      livery.push(new T.PlaneGeometry(Math.hypot(c - a, d - b) + 0.017, 0.032)
        .rotateY(yaw).rotateZ(Math.atan2(d - b, c - a))
        .translate((a + c) / 2, 2.78 + (b + d) / 2, side * 1.245))
    }
    for (let i = 0; i < 12; i++) {
      vent.push(new T.BoxGeometry(0.049, 0.014, 0.63).translate(-5.18 + i * 0.11, 4.58, side * 0.49))
    }
  }
  function mount(parent: T.Object3D, name: string, parts: T.BufferGeometry[], material: T.Material) {
    const mesh = new T.Mesh(mergeGeometries(parts), material)
    mesh.name = name
    parent.add(mesh)
  }
  if(toward) {
    const board=document.createElement('canvas')
    board.width=344; board.height=84
    const c=board.getContext('2d')!
    c.fillStyle='#0d111a';c.fillRect(0,0,344,84)
    c.fillStyle='#ffbd52';c.textAlign='center'
    c.font='700 42px PingFang HK,sans-serif';c.fillText(toward,134,46,258)
    c.font='bold 21px sans-serif';c.fillText(toward.startsWith('尖')?'STAR FERRY':'SO UK ESTATE',134,73,248)
    c.font='bold 82px monospace';c.fillText('2',302,70)
    const map=new T.CanvasTexture(board)
    map.colorSpace=T.SRGBColorSpace
    map.magFilter=T.NearestFilter
    bus.name='KMB-2 · '+toward
    mount(deck,'2 '+toward,boards,new T.MeshBasicMaterial({map}))
  }else mount(deck, '271 大埔富亨', boards, destination())
  mount(deck, 'KMB', livery, new T.MeshStandardMaterial({ color: 0xfff8ed }))
  mount(deck.getObjectByName('canopy')!, 'Air intake', vent, new T.MeshStandardMaterial({ color: 0x343641 }))
  return bus
}
