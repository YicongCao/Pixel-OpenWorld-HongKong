import * as T from 'three'
import { type Art, Module, paint, print, label, seeded } from './art'
import { crossStops } from './crossHarbourLayout'
import { actor } from './actor'
import { local, gap, type Point } from './road'
import { roundel } from './railModels'

// Cross-Harbour Tunnel southbound interchange, local +X along Hong Chong Road.
// The through walk and the two stair approaches stay behind the yellow lines.
// Sources and staging notes in references/blocks/tst-canton-demo/huh-reel.md.
const south = crossStops[0]
const enamel = '#eee6d1', navy = '#133952', steel = '#647b81', light = '!#ffe0aa'

// The long shelter on the station side carries a wide advertising band.
// Original pixel illustration in place of a time-specific advertiser.
function harbourPanel() {
  return print(paint(1080, 124, c => {
    const rng = seeded(1476)
    for (let y = 0; y < 86; y++) {
      const sky = ['#345179','#526b8c','#837397','#bd7990','#ed857e','#ffa567','#ffcd81']
      c.fillStyle = sky[Math.floor(y / 13)]
      c.fillRect(0, y, 1080, 1)
    }
    c.fillStyle = '#ffe19a'
    for (let y = -29; y <= 29; y++) {
      const w = Math.round(Math.sqrt(842 - y*y))
      c.fillRect(128 - w, 53 + y, w*2, 1)
    }
    for (let j = 0; j < 60; j++) {
      c.fillStyle = j % 3 ? '#efad9669' : '#ffeda079'
      c.fillRect(Math.floor(rng()*1080), Math.floor(rng()*70), Math.floor(rng()*56), 2)
    }
    for (let layer = 0; layer < 2; layer++) {
      for (let x = -3; x < 1080;) {
        const w = 9 + Math.floor(rng()*14), h = Math.floor(12 + rng()*(layer ? 31 : 50))
        c.fillStyle = layer ? '#163e51' : '#6c5b78'
        c.fillRect(x, 89 - h, w, h)
        c.fillRect(x + 4, 84 - h, w - 8, 6)
        c.fillStyle = layer ? '#ffcd7d' : '#ffd1ae'
        for (let j = 4; j < h; j += 5) {
          if (rng() > .45) c.fillRect(x+2, 89-j, w-5, 1)
        }
        x += w + Math.floor(rng()*4)
      }
    }
    c.fillStyle = '#14566a'
    c.fillRect(0, 89, 1080, 35)
    for (let i = 0; i < 520; i++) {
      c.fillStyle = ['#20818e','#359ca2','#ffc87b','#326d8a'][i%4]
      c.fillRect(Math.floor(rng()*1080), 90+Math.floor(rng()*34), 4+Math.floor(rng()*19), 1)
    }
    for (const [x, y, w, h] of [[38, 79, 46, 48],[94, 80, 64, 69],[159, 84, 37, 36]]) {
      c.fillStyle = '#182e3f'
      c.fillRect(x+9, y-h-4, 3, h+18)
      for (let j = 0; j < h; j++) {
        const k = j/h, offset = Math.floor(w*(.2 - .19 * Math.sin(k*Math.PI)))
        c.fillStyle = (j % 9) < 2 ? '#6f2337' : j % 9 === 2 ? '#ff8d44' : '#d7342d'
        c.fillRect(x + offset, y-h+j, Math.round(w*(.59 + k*.38))-offset, 1)
      }
    }
    c.fillStyle = '#142939'
    for (let i = 0; i < 14; i++) c.fillRect(27+2*i, 89+i, 176-4*i, 1)
    c.fillStyle = '#ffbf5c'
    c.fillRect(37, 92, 154, 2)
    for (let i=0; i<9; i++) c.fillRect(64+i*12, 86, 6, 4)
  }))
}

function shelter(m: Module) {
  const sea = harbourPanel()
  // Mount the band on the back beam. The removable front roof can still
  // peel away for boarding without taking the shelter identity with it.
  m.box(navy, -6, 4.47, -5.95, 24.22, 2.5, .35)
  m.panel(sea, -6, 4.47, -5.76, 23.96, 2.37)
  for (const y of [3.23, 5.74]) m.box('#73adbe', -6, y, -5.93, 24.31, .092, .54)
  m.box('#112f48', -6.24, 4.51, -5.73, 11.87, 1.94, .09)
  m.panel(print(label('海底隧道巴士轉乘站', 'Cross Harbour Tunnel Bus-Bus Interchange', '#fff5da', '', 914)),
    -6.24, 4.49, -5.672, 11.47, 1.68)
  m.box('#f9ae53', -12.19, 4.51, -5.67, .13, 1.93, .081)
  m.box('#f9ae53', -.29, 4.51, -5.67, .13, 1.93, .081)

  for (let x = -34; x <= 26; x += 4) {
    // Porcelain tiled piers and stainless protection at the foot.
    m.pipe(enamel, x, 1.82, -5.56, .41, 3.34)
    m.pipe(steel, x, .49, -5.56, .445, .54)
    for (const y of [.82, 1.44, 2.06, 2.68, 3.12]) m.pipe('#a7a49b', x, y, -5.56, .424, .029)
    m.box('#307992', x, 2.72, -5.52, .44, .21, .44)
    if (x === 26) break
    m.box('#76a8b5', x+2, 3.37, -5.37, 4.02, .29, .49)
    m.box('#c9c3b6', x+2, 3.16, -5.47, 4.02, .13, .58)
    m.box(light, x+2, 3.05, -5.21, 2.64, .086, .096)
    if (x === -14) continue
    m.box('#346272', x+2, 1.27, -6.08, 3.91, .42, .11)
    m.box('#9bc4bd', x+2, .87, -6.08, 3.91, .23, .12)
    for (const dx of [1, 2, 3]) m.box(steel, x+dx, .83, -6.014, .052, 1.26, .062)
  }
  // Tile bands are flush with the existing pavement at y=.22.
  for (const x of [-28, -12, 1, 15, 24]) {
    m.box('#5ea7cb', x, .224, -2.87, .76, .009, 4.52)
    m.box('#385a6b', x+.42, .224, -2.87, .055, .009, 4.52)
  }
  for (const z of [-1.37,-2.66,-4.51]) {
    for (let i=-16; i<=12; i++) m.box('#ecbd50', i*2, .231, z, 1.81, .009, .084)
  }
  const seats = [-25.82, -19.72, -4.03, 10.14, 20.07]
  for (const x of seats) {
    for (let j=0; j<3; j++) {
      m.box('#8a6652', x, .72, -5.15+j*.129, 2.76, .084, .104)
      m.box('#a4825c', x, 1.04+j*.128, -5.29, 2.76, .092, .094)
    }
    for (const s of [-1, 1]) m.box(steel, x+s, .46, -5.08, .124, .5, .43)
  }
  // Keep an unobstructed 4 m gap at the base of the north-facing transfer stairs.
  m.box(navy, -12, 2.71, -5.37, 3.71, .8, .17)
  m.panel(print(label('紅磡站 ↑', 'Hung Hom Station', '#fff7df', navy, 382)), -11.63, 2.71, -5.265, 2.62, .76)
  m.panel(roundel(), -13.37, 2.71, -5.262, .61, .61)
  m.box(navy, 16, 2.71, -5.38, 6.32, .82, .18)
  m.panel(print(label('往香港島', 'To Hong Kong Island', '#fff9de', navy, 440)), 16, 2.71, -5.27, 4.32, .79)
}

function booth(m: Module, x: number, base: string) {
  m.box(base, x, 1.58, -5.93, 2.88, 2.75, 1.54)
  m.box(enamel, x, 1.58, -5.12, 2.77, .79, .1)
  m.box('#214253', x, 1.97, -5.01, 2.64, 1.22, .15)
  for (const u of [-.93, -.31, .31, .93]) {
    m.box(u < 0 ? '#599094' : '#3f6568', x+u, 1.94, -4.922, .53, 1.08, .033)
    m.box('#92a6a2', x+u, 2.23, -4.892, .59, .051, .037)
  }
  m.box('#677371', x, 1.33, -4.96, 2.75, .13, .45)
  m.box(base, x, 2.88, -5.7, 3.04, .32, 1.98)
  m.box(light, x, 2.69, -4.94, 2.46, .067, .22)
  for (const u of [-.55, .14, .83]) {
    m.box('#edddbf', x+u, .89, -5.128, .51, .56, .074)
    m.box(base, x+u, 1.08, -5.077, .47, .086, .029)
    for (let j=0; j<3; j++) m.box(steel, x+u, .95-j*.09, -5.074, .38, .033, .024)
  }
}

function carPark(m: Module) {
  const lamp = '!#ffdea0'
  for (let i=0; i<3; i++) {
    const y = i*3.43
    m.box('#516773', -14.94, y+1.25, -19.98, 56.41, .47, .28)
    m.box('#75a7b5', -14.94, y+1.57, -20.1, 56.41, .12, .4)
    for (let j=0; j<18; j++) {
      const x = -41.33 + j*3.09
      if ((j+i)%3) m.box(lamp, x, y+3.21, -21.03, 2.19, .081, .22)
      if (j%2) m.box('#c4b290', x, y+1.83, -19.98, .42, 3.48, .53)
      m.box('#45555d', x, y+3.69, -20.21, 3.12, .24, .56)
    }
  }
  for (const x of [-35, 7]) {
    m.box('#2b5069', x, 3.53, -19.45, 7.18, 1.89, .46)
    m.panel(print(label('紅磡站停車場','Hung Hom Station Car Park','#fffae9','#174564',563)), x, 3.52, -19.197, 6.87, 1.61)
    for (let i=0; i<7; i++) m.box(i%2?'#e4aa43':'#252e32', x-2.81+i*.93, 2.55, -19.38, .93, .18, .51)
  }
}

export function huhInterchange(scene:T.Group) {
  const m = new Module()
  shelter(m)
  booth(m, -24, '#be4436')
  booth(m, 4, '#ec9e21')
  carPark(m)
  m.finish(scene, 'East · Hung Hom southbound concourse', south.x, south.z, south.yaw)
}

// Commuters pass behind a waiting family and two people consulting the booths.
// Reverse journeys dwell briefly, keeping real walk and stair openings clear.
export function waitingRoom(scene:T.Group, art:Art) {
  const walk = [
    [-33, 23, -3.42, 1.3], [-24, 21, -3.96, 1.06], [-10, 31, -3.02, 1.23],
    [-28, 12, -2.47, 1.17], [-25, 26, -1.28, 1.41],
  ]
  const wait = [[-9.4,-4.26],[-8.5,-4.28],[-7.47,-4.16],[-4.43,-4.99],[-3.6,-4.99],
    [3.89,-4.17],[13.12,-4.14],[-23.73,-4.02],[-25.41,-5.03]]
  const people = Array.from({length: walk.length + wait.length}, (_, i) => actor(scene, art, i%4, 1.55+(i*7%5)*.064))
  return (eye: Point, angle:number, time:number) => {
    if (gap(eye, south) > 74) {
      for (const draw of people) draw.hide()
      return
    }
    const aligned = Math.cos(angle-south.yaw) > 0
    for (const [i, draw] of people.entries()) {
      if (i < walk.length) {
        const [a,b,v,speed] = walk[i], len = b-a, d = (i*13.51 + speed*time)%(2*len + 11)
        const x = a + T.MathUtils.clamp(Math.min(d, 2*len+6-d),0,len)
        const p = local(south,x,v)
        draw(p.x, p.z, (d < len+6) === aligned ? 'right' : 'left', d, d < len || (d > len+6 && d < 2*len+6), .22, angle)
      } else {
        const [u,v] = wait[i-walk.length], p = local(south,u,v), sit = v < -4.8
        draw(p.x,p.z, ((i%3 === 1) !== aligned) ? 'left' : 'right', 0, false, sit ? .74 : .22, angle, sit)
      }
    }
  }
}
