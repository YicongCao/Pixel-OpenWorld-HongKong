import { westReel } from './westReel'
import * as T from 'three'
import { type Art, Module, paint, print, repeated, seeded, label } from './art'
import { finish, frontGlass } from './facade'
import { stopPole, vegetation } from './avenue'
import { type Point, type Pose, gap, local } from './road'
import { ground as g } from './walk'
import { iccLink } from './kowloonDriveLayout'
import { arc, museumDrive, austinRoad, westRing, westStop, tunnels, roundabout,
  footways, plazas, westWalkable, beside, seats } from './westLayout'

const pi = Math.PI
const sides = [-1, 1]
const graphite = '#32383e', inox = '#b6c5c2'
const smallLeaf = new T.IcosahedronGeometry(.5, 0)
const disc = new T.CylinderGeometry(.5, .5, 1, 48)
type Surface = T.Material | string

// A continuous strip with road-relative UVs. The same section normals set the
// kerbs, guard rails and lane centres, so the 12 m body has room in the bends.
function strip(m: Module, path: Pose[], material: T.Material, from: number, to: number,
  y: number, tile: number, otherY = y) {
  const xyz: number[] = [], uv: number[] = [], index: number[] = []
  let s = 0
  for (let i = 0; i < path.length; i++) {
    const a = local(path[i], 0, from), b = local(path[i], 0, to)
    if (i) {
      const k = 2*i
      s += gap(path[i-1], path[i])
      index.push(k-2,k-1,k, k,k-1,k+1)
    }
    xyz.push(a.x,y,a.z, b.x,otherY,b.z)
    uv.push(s/tile,0, s/tile,Math.hypot(to-from,otherY-y)/tile)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, material)
  mesh.receiveShadow = true
  m.root.add(mesh)
}

function run(m: Module, color: Surface, a: Point, b: Point, y: number, w: number, h: number, extra = .028) {
  m.box(color, (a.x + b.x)/2, y, (a.z + b.z)/2, gap(a,b)+extra, h, w, 0,
    Math.atan2(a.z - b.z, b.x - a.x))
}

function bollard(m: Module, x: number, z: number) {
  m.pipe(graphite, x, g+.42, z, .143, .84)
  m.pipe(inox, x, g+.76, z, .166, .081)
  m.pipe('!#f7dc9c', x, g+.872, z, .15, .063)
}

function light(m: Module, p: Pose, side: number) {
  const base = local(p, 0, side * 6.68)
  m.pipe('#4f5d60', base.x, 3.81, base.z, .128, 7.62)
  m.pipe('#61676a', base.x, .8, base.z, .218, 1.2)
  const arm = local(p, 0, side * 5.87), cap = local(p, 0, side * 4.97)
  m.box('#546568', arm.x, 7.6, arm.z, .115, .109, 1.82, .153*side, p.yaw)
  m.box(graphite, cap.x, 7.74, cap.z, .38, .133, .82, 0, p.yaw)
  m.box('!#f1e8c9', cap.x, 7.66, cap.z, .31, .049, .66, 0, p.yaw)
}

function streets(scene: T.Object3D, art: Art) {
  const asphalt = new T.MeshLambertMaterial({ map: repeated(art.asphalt, 1, 1) })
  const walkway = new T.MeshLambertMaterial({ map: repeated(art.paving, 1, 1), color: '#dad6cf' })
  const kerb = new T.MeshLambertMaterial({ color: '#cdbfae', side: T.DoubleSide })
  const both = [...museumDrive.slice().reverse().map(s => ({ ...s, yaw: s.yaw + pi })), ...austinRoad.slice(1)]
  function lay(path: Pose[], ring: boolean) {
    const half = ring ? 3.25 : 5.9
    const laneY = ring ? .025 : .012
    const m = new Module()
    // The western kerb ends where the turning lane merges with the through
    // lane on Canton Road. Continuing it across the junction cuts through 271.
    const merge = ring ? -1 : path.findIndex(p => local(p,0,-half).z < 5.45)
    // The ICC feeder crosses one arm and enters the other at grade. End
    // only the affected kerbs, with enough room for the rear overhang.
    const gaps = sides.map(side => path.map(p => {
      if (ring || p.z < 370 || p.z > 420) return false
      const q = local(p,0,side*6.9)
      return iccLink.some((b,i) => i && beside(q,iccLink[i-1],b)<5)
    }))
    const opening = (side:number,i:number) => {
      const arm = gaps[side>0 ? 1:0]
      return arm[i] || arm[i-1]
    }
    strip(m, path, asphalt, -half, half, laneY, 5.1)
    let s = 0, paintAt = 2, lampAt = 8, railAt = 0
    for (let i = 1; i < path.length; i++) {
      const a = path[i-1], b = path[i], length = gap(a,b)
      const covered = inTunnel(b.z)
      for (const side of sides) {
        if (ring && side === 1 && (i <= 12 || i > path.length-13)) continue
        if (side < 0 && merge >= 0 && i >= merge || opening(side,i)) continue
        const edge = (v: number) => local(v === 0 ? a : b, 0, side*(half-.23))
        run(m, '#e3dabc', edge(0), edge(1), laneY+.012, .094, .014)
      }
      if (!ring) {
        while (paintAt < s+length) {
          const t = (paintAt-s) / length
          const p = { x: a.x + (b.x-a.x)*t, z: a.z + (b.z-a.z)*t,
            yaw: Math.atan2(a.z-b.z,b.x-a.x) }
          m.box('#ede6cd', p.x, laneY+.012, p.z, 2.82, .012, .134, 0, p.yaw)
          paintAt += 6.2
        }
        if (s+length > lampAt && !covered && (b.z>413 || b.z<372)) {
          light(m, b, (Math.floor(s/17) % 2 || b.z > 460) ? -1 : 1)
          lampAt = s+length + 17
        }
        if (b.z < 410 && b.z > 25 && !covered) {
          for (const side of sides) {
            if (opening(side,i)) continue
            const u = local(a,0,side*6.38), v = local(b,0,side*6.38)
            run(m, '#788983', u, v, .83, .09, .24)
            run(m, '#afb9b8', u, v, .96, .126, .05)
            if (s > railAt) {
              m.box('#647376', u.x, .47, u.z, .154, .9, .11, 0,a.yaw)
              m.box('!#f8ad55',u.x,.85,u.z,.106,.098,.184,0,a.yaw)
            }
          }
          if (s > railAt) railAt = s+2
        }
      }
      s += length
    }
    for (const sign of sides) {
      // The inside edge of the turning circle ends at the splitter island.
      const flank = ring && sign > 0 ? path.slice(12,-12) :
        sign < 0 && merge >= 0 ? path.slice(0,merge) : path
      const z = sign*half
      const outer = sign * (ring ? half+.85 : half+2.16)
      let start = 0
      for (let i=1; i<=flank.length; i++) {
        if (i<flank.length && !opening(sign,i)) continue
        const span = flank.slice(start,i)
        if (span.length>1) {
          strip(m,span,kerb,z,z,laneY,2,g-.024)
          strip(m,span,walkway,Math.min(z,outer),Math.max(z,outer),g-.024,3.8)
        }
        start = i
      }
    }
    m.finish(scene, ring ? 'west · Museum turnaround' : 'west · Museum Drive to Austin Road')
  }
  lay(both, false)
  lay(westRing, true)

  const island = new Module(), rand = seeded(185)
  island.add(disc, '#a29883', 0,.08,0,19.25,.16,19.25)
  island.add(disc, '#829654', 0,.195,0,18.44,.142,18.44)
  for (let i=0; i<44; i++) {
    const t = i*pi*2/44, r = 7.8+rand()*.55
    island.add(smallLeaf, i%4 === 1 ? '#e78a69' : '#56793e', Math.sin(t)*r,.45,Math.cos(t)*r,
      1.73,.57+rand()*.54,1.38,0,t)
  }
  for (const angle of [0,.6,1.2,1.8,2.4,3,3.6,4.2,4.8,5.4,6]) {
    const x = 8*Math.sin(angle), z = 8*Math.cos(angle)
    island.pipe(inox,x,.77,z,.092,1.17)
    island.box('#383d45',x,1.46,z,1.37,.77,.115,0,angle)
    for (const i of [-1,1]) for (const s of sides) {
      island.box('#fff2c9',x + .12*Math.sin(angle) + .287*i*Math.cos(angle),1.46 + s*.15,
        z + .12*Math.cos(angle) - .287*i*Math.sin(angle),.39,.134,.07,0,angle,-s*.91)
    }
  }
  island.finish(scene,'west · Palace Museum island', roundabout.x, roundabout.z)
}

function inTunnel(z: number) {
  return tunnels.some(([entry,exit]) => z < entry.z+.1 && z > exit.z-.1)
}

function cover(scene: T.Object3D) {
  for (const [index, [a,b]] of tunnels.entries()) {
    const wall=new Module()
    const m = new Module(), length = gap(a,b), yaw = Math.atan2(a.z-b.z, b.x-a.x)
    m.box('#4f575d',0,7.28,0,length,1,15.3)
    const n = Math.ceil(length / 2.8)
    for (let i = 0; i<n; i++) {
      const u = length*((i+.5)/n-.5)
      m.box('#676f70',u,6.73,0,.26,.28,14.2)
      for (const s of sides) {
        const side=s<0?wall:m
        side.box('#3b4246',u,6.48,s*4.28,.36,.23,.77)
        side.box('!#ffedb2',u,6.32,s*4.28,2.26,.074,.38)
        side.box('!#f2e899',u,.62,s*6.24,.31,.16,.14)
      }
    }
    for (const s of sides) {
      const side=s<0?wall:m
      side.box('#858d8a',0,3.35,6.86*s,length,6.7,1.02)
      side.box('#626d71',0,.77,s*6.31,length,1.41,.22)
      for (const y of [1.87,2.24,2.42]) side.box(index ? '#6b9995' : '#ad7759',0,y,6.3*s,length,.094,.13)
      for (let i=0; i<n; i++) {
        const u = length*((i+.5)/n-.5)
        side.box('#636f72',u,4.08,s*6.32,.04,5.14,.15)
        if (i%5 === 0) side.box('#e49045',u,2.33,6.19*s,.39,.7,.21)
      }
      m.box('#bbc1b2',s*length/2,7.44,0,.41,1.8,16.34)
      for (let j=-7; j<=7; j++) {
        m.box(j%2 ? '#d9b461' : '#354251',s*(length/2+.22),6.88,j,.16,.34,1,0,0)
      }
      for (const y of [8.73,9.13]) m.box('#697474',s*length/2,y,0,.13,.098,16.47)
      for (let i=-6; i<=6; i++) m.box('#586363',s*length/2,8.75,i*1.28,.102,.94,.103)
    }
    // Keep the far wall and its fixtures in the street cutaway.
    wall.box('#596464',0,7.18,-5.68,length,.99,3.91)
    wall.box('#a49989',0,7.74,-5.68,length,.23,4.26)
    for(let i=0;i<n;i++){
      const x=length*((i+.5)/n-.5)
      wall.box('!#8f8777',x,4.14,-6.31,length/n-.057,3.13,.09)
      wall.box('!#aba389',x,5.88,-6.3,length/n-.057,.27,.13)
      wall.box('!#ffeea7',x,6.45,-3.86,length/n-.32,.126,.13)
      wall.box('#73796d',x,8.18,-4.44,.11,.85,.1)
    }
    wall.box('#889c8d',0,8.56,-4.44,length,.13,.12)
    wall.finish(scene,'west · Austin retaining wall '+index,(a.x+b.x)/2,(a.z+b.z)/2,yaw)
    m.finish(scene, 'west · tunnel · Austin '+index, (a.x+b.x)/2,(a.z+b.z)/2,yaw)
  }
}

function bench(m: Module, x: number, z: number, yaw = 0) {
  const p = { x,z,yaw }
  for (const s of sides) {
    const q = local(p,s*.88,0)
    m.box(graphite,q.x,g+.22,q.z,.124,.44,.58,0,yaw)
  }
  for (let i=-2;i<=2;i++) {
    const q = local(p,0,i*.115)
    m.box(i%2 ? '#ad7145' : '#d2965e', q.x,g+.48,q.z,2.41,.093,.101,0,yaw)
  }
}

function platform(scene: T.Object3D, art: Art) {
  const m = new Module()
  const floor = new T.MeshLambertMaterial({ map: repeated(art.paving, 16, 2), color: '#e2d8ce' })
  m.box(floor,-3,g/2,-3.55,62,g,7.1)
  for (let i=-34;i<28;i++) {
    m.box(i%3 ? '#c3b9a7' : '#d2cdbd',i+.5,g+.008,-.132,.978,.061,.265)
    if (i%8 === 3) m.box(graphite,i+.5,.027,.15,.58,.043,.2)
  }
  stopPole(m,1.8,-.48,westStop.x,westStop,['博物館道','Museum Drive'])
  for (const x of [-9.25,-6.75]) bench(m,x,-5.99)
  const way = print(label('← 九龍站','Kowloon Station','#f7ecd2','#334949',404))
  m.pipe(graphite,-19.54,1.58,-7.04,.106,3.16)
  m.box(graphite,-19.54,2.81,-7.02,3.29,1.08,.17)
  m.panel(way,-19.54,2.81,-6.923,3.21,1.014)
  for (const u of [-30,-23,-16,9,16,22]) {
    m.box('#b3aa91',u,.51,-7.62,4.88,.65,1.71)
    m.box('#617c46',u,.96,-7.62,4.77,.53,1.55)
    for (let i=0;i<10;i++) {
      m.add(smallLeaf,i%2 ? '#678b53':'#8e9a57',u+i*.463-2.09,1.23,-7.44,.85,.68,.91,0,i)
    }
  }
  for (const u of [-13.5,-3,4.5,12,20]) bollard(m,u,-6.85)
  m.finish(scene, 'west · West Kowloon Cultural District H2', westStop.x,westStop.z,westStop.yaw)
}


// The side walls splay from the red gate to the eaves. The cladding's seams
// follow the sloping wall, including the open reveal of the upper terrace.
function palace(scene: T.Object3D) {
  const m = new Module()
  const red = finish('#a32f24','#ffc07823',64,32)
  const beige = finish('#d8ba91','#ffedba27',81)
  const glass = frontGlass('#9dc4d2')
  const cladding = new T.MeshLambertMaterial({ map: paint(512,256,c => {
    const random = seeded(818)
    c.fillStyle = '#a17e59'
    c.fillRect(0,0,512,256)
    for (let j=0;j<16;j++) for (let i=0;i<32;i++) {
      const tint = Math.floor(random()*13)
      c.fillStyle = 'rgb('+(200+tint)+','+(175+tint)+','+(143+tint)+')'
      c.fillRect(i*16,j*16,15,15)
      c.fillStyle = '#e8cc9e'
      c.fillRect(i*16,j*16,15,1)
      c.fillStyle = '#f7e1a923'
      c.fillRect(i*16+2,j*16+2,5,13)
      for (let v=3;v<14;v+=3) for (let u=2;u<14;u+=3) {
        c.fillStyle = '#99775883'
        c.fillRect(i*16+u,j*16+v,1,1)
      }
    }
  }) })
  // Build two inclined wings around a glazed atrium. Ribs sit on the same
  // horizontal datums on both sides of the taller glazed portion.
  const body = new T.BoxGeometry()
  const attrs = body.getAttribute('position')
  for (let i=0;i<attrs.count;i++) attrs.setZ(i,attrs.getZ(i)*(1+.42*attrs.getY(i)))
  body.computeVertexNormals()
  for (const [x,w] of [[-19.8,8.6],[9.6,29]]) {
    m.add(body,cladding,x,16.64,0,w,20.2,39.6)
    for (let i=0;i<=46;i++) {
      const y=6.64+i*.433, z=15.69+(y-6.54)*.412
      m.box(i%3 ? '#d3b384':'#dfc394',x,y,z,w,.077,.124,-.08)
    }
  }
  m.box('#887459',-10.2,16.63,-4.3,10.64,20.19,21.3)
  m.box('#67848b',-10.2,16.14,8.21,10.68,19.2,3.86)
  for(let i=0;i<33;i++) {
    const x=-15.28+i*.3175
    m.box(i%3 ? '#c39a62' : '#e6b46d',x,22.42+1.7*Math.sin(i*.124),12.93,.133,3.42,5.41)
  }
  for(let i=-4;i<=4;i++){
    const x=-10.2+i*1.25
    m.box('#56676d',x,16.61,15.32,.086,20.23,.19)
    m.panel(glass,x,16.61,15.42,1.24,20.04)
  }
  for(let i=0;i<8;i++) m.box('#a0a69c',-10.2,8.1+i*2.49,15.49,10.61,.094,.149)
  m.box('#9b7354',-10.2,25.72,18,10.64,2.03,11.4)
  m.box('#cbb78c',-10.2,13.22,13.22,10.68,.45,5.97)
  m.box(beige,0,26.79,0,48.8,.33,48.41)
  m.box('#958366',0,26.99,0,46.2,.15,46.2)
  m.box('#3b4344',0,3.31,0,45.9,6.62,27.9)
  m.box('#d0bfac',0,.09,0,49,.18,43.81)
  m.box('#9c6b49',0,6.28,0,48.24,.72,31.97)
  for (const s of sides) {
    for (let i=-22;i<=22;i++) {
      m.box('#c9a677',i,6.03,s*16.83,.35,.238,5.48)
      m.box('#edc48e',i+.46,6.14,s*17.1,.156,.166,5.62)
    }
    m.box('#d3b381',0,6.26,s*19.51,46,.54,.43)
    for (let j=-4;j<=4;j++) {
      m.box('#49616b',s*23.01,3.1,j*3.05,.2,5.92,2.84)
      m.box('#c8c2ae',s*23.16,3,j*3.05+1.45,.33,5.96,.14)
    }
    m.box('#637580',s*24.13,17.3,0,.17,6.19,17.2)
    m.box('#554637',s*24.78,14.13,0,1.54,.43,17.55)
    m.box('#81684d',s*24.69,20.54,0,1.39,.48,17.55)
    for (let i=-6;i<=6;i++) m.box('#c4bca6',s*24.24,17.3,i*1.36,.21,6.08,.08)
    for (let i=-9;i<=9;i++) m.box(inox,s*25.28,14.85,i*.95,.062,1.06,.073)
    m.box('#dbcdb4',s*25.28,15.41,0,.12,.079,17.21)
  }
  for (let i=0;i<23;i++) {
    const x = i*2-22
    m.box(i%3 ? '#4e6971':'#56717e',x,2.94,13.98,1.93,5.78,.25)
    m.box('#c7bba8',x+.97,2.93,14.2,.051,5.82,.15)
  }
  // Studded jambs at the recessed opening. Side walls and canopy keep their
  // own depth so the red fascia is readable from both the park and the coach.
  m.box(red,-10.2,4.82,17.81,21,2.12,1.61)
  const text = print(label('香港故宮文化博物館','HONG KONG PALACE MUSEUM','#f7e6c8','',704))
  m.panel(text,-10.2,4.8,18.64,10.2,1.66)
  for (const side of sides) {
    const x = -10.2 + side*7.62
    m.box(red,x,1.95,17.51,5.75,3.9,2.25)
    for (let j=0;j<5;j++) for (let k=0;k<9;k++) {
      m.pipe('#e0ba67',x-2.42+k*.6,.54+j*.64,18.71,.107,.154,pi/2)
    }
    m.box('#c6412a',x-side*2.83,1.91,16.12,.31,3.8,4.9)
    m.box('#f9c26a',x-side*2.19,1.24,18.79,.14,1.03,.13)
  }
  for (let i=-4;i<=4;i++) {
    const x = -10.2 + i*1.01
    m.box(i%2 ? '#5f4830' : '#533323', x,1.8,14.19,.99,3.48,.11)
    m.box('#a19274',x+.49,1.81,15.72,.052,3.62,.11)
    m.box('!#ffdf9a',x,3.62,15.81,.78,.042,1.29)
    m.panel(glass,x,1.8,15.83,.99,3.56)
  }
  for (let i=0;i<6;i++) m.box('#8b8481',3.55+i*3.55,3,15.43,.32,6,.35)
  for (const x of [-22,1.24,8.48,16.1]) bollard(m,x,19.86)
  for (const s of sides) {
    const x = -10.2+s*7.71
    m.box('#a1937a',x,.41,20.24,3.72,.48,.97)
    m.box('#777053',x,.68,20.24,3.4,.14,.83)
    for(let j=-4;j<5;j++) m.add(smallLeaf,j%2?'#627051':'#687d47',x+.38*j,.94,20.24,
      .62,.48,.77,0,j)
  }
  m.finish(scene,'west · Hong Kong Palace Museum',-218.3,601.7,pi)
}

function mPlus(scene: T.Object3D) {
  const m = new Module(), rand = seeded(198)
  const enamel = '#456864', ridge = '#68867d', reveal = '#22373a'
  const stone = finish('#afa793','#ffedad2a',27,32), glass = frontGlass()
  const green = new T.MeshLambertMaterial({ map: paint(384,192,c => {
    for (let j=0;j<16;j++) for (let i=0;i<48;i++) {
      c.fillStyle = rand()>.4 ? '#3e605d' : '#4c7069'
      c.fillRect(i*8,j*12,8,12)
      c.fillStyle = '#253e42'
      c.fillRect(i*8,j*12,2,12)
      c.fillStyle = '#7b9182'
      c.fillRect(i*8+3,j*12,2,11)
      c.fillStyle = '#829d8f'
      c.fillRect(i*8+6,j*12+3,1,2)
    }
  }) })
  // The cantilever and roof garden run around the low block. The broad face
  // of the thin tower is on the harbour side, perpendicular to Museum Drive.
  m.box(stone,0,.092,0,55,.184,61.3)
  m.box('#243239',0,2.28,0,49.3,4.41,54)
  m.box('#807e71',0,4.62,0,54,.56,60.62)
  m.box(green,0,8.02,0,54,6.28,60.62)
  m.box(ridge,0,11.18,0,54.04,.15,60.72)
  m.box('#7a8c56',0,11.27,0,52.8,.11,59.51)
  m.box(green,0,23.94,-1.34,44,25.91,6.86)
  m.box('#92a094',0,36.98,-1.34,44.14,.24,7.07)
  for (let i=-32; i<=32; i++) {
    m.box(i%2 ? ridge:enamel,i*.678,24.02,2.172,.18,25.78,.24)
    m.box(reveal,i*.678,24.02,-4.87,.187,25.78,.23)
  }
  for (let i=0;i<13;i++) {
    m.box('#82948b',0,11.49+i*2.035,2.28,44,.05,.047)
    for (const s of sides) {
      m.box('#34505a',s*22.02,12.49+i*1.937,-1.34,.08,1.19,6.7)
      m.box('#63847c',s*22.12,11.76+i*1.937,-1.34,.33,.24,6.8)
    }
  }
  const roof = (x: number, z: number) => {
    m.pipe('#76593d',x,12.25,z,.14,2.07)
    m.add(smallLeaf, '#63804a',x,13.46,z,2.51,2.59,2.61,0,x)
  }
  for (const side of sides) {
    for (let i=-5; i<=5; i++) {
      if (i%3) roof(i*4.2,side*(23+rand()*2.4))
      m.box(inox,i*5.22,11.64,side*29.63,.057,.91,.063)
    }
    m.box(inox,0,12.07,side*29.63,52.52,.078,.074)
    for (let i=-8;i<=8;i++) {
      m.box(stone,side*24.9,2.26,i*3.42,.58,4.29,.293)
      m.box(i%3 ? '#47666c':'#3f4a4d',side*24.68,2.22,i*3.4,.178,3.87,3.21)
      m.box('#9e927d',side*24.81,2.1,i*3.4+.8,.21,4.1,.063)
      m.box('#9e927d',side*24.81,2.1,i*3.4-.8,.21,4.1,.063)
    }
    for (let i=-47;i<=47;i++) {
      m.box(i%5 ? ridge:enamel,i*.563,8.03,side*30.34,.189,6.24,.184)
    }
  }
  for (let i=-12;i<=12;i++) {
    const x = i*1.956
    m.box(i%3 === 0 ? '#765b3a' : '#394e52',x,2.15,27.06,1.88,4,.1)
    m.panel(glass,x,2.24,27.64,1.94,4.11)
    m.box('#a6afa6',x-.977,2.16,27.58,.07,4.13,.15)
    m.box('#bbb8ae',x,3.48,27.6,1.96,.068,.11)
    if (i%3 === 0) m.box(stone,x+.95,2.32,29.1,.54,4.28,.54)
    if (Math.abs(i)<4) {
      m.box('#6f684b',x,1.82,27.19,.78,1.1,.17)
      m.box('!#ffe0a5',x,3.93,28.32,1.77,.047,.092)
      m.box(inox,x+.135,1.36,27.69,.071,1.24,.12)
    }
  }
  {
    const y = 7.06, x = -10.4
    // Graphic mark made of independent extruded strokes.
    const ink = '!#fff8df'
    for (const s of sides) {
      m.box(ink,x-1.3+s*.976,y,30.58,.46,2.53,.17)
      m.box(ink,x-1.3+s*.431,y+.34,30.58,.45,1.87,.17,0,0,-s*.433)
    }
    m.box(ink,x+.99,y+.351,30.58,1.83,.42,.17)
    m.box(ink,x+.99,y+.351,30.58,.42,1.87,.17)
  }
  for (const s of sides) {
    const x=s*8.17
    // Freestanding lobby displays use abstract colour blocks. No exhibition
    // titles, dates or unauthorised poster originals are attached.
    m.box('#232b2c',x,1.79,28.22,1.56,3.24,.17)
    m.box(s>0 ? '#af5232':'#da9b4e',x,1.89,28.32,1.41,2.65,.071)
    for(let j=-3;j<=3;j++) {
      m.box(j%2?'#2d4243':'#f1e2bb',x+j*.16,2.15,28.38,.093,1.49,.058,0,0,j*.086)
    }
    for(let j=0;j<3;j++) m.box('#f9e4cb',x-.24,.82+j*.126,28.37,.8,.038,.065)
    for(let i=0;i<7;i++) {
      m.box('!#ffd494',x+s*i*2.19,4.19,29.98,1.73,.067,.087)
      m.box('#d7c5a3',x+s*i*2.19,1.45,27.71,1.83,.048,.073)
    }
  }
  m.finish(scene,'west · M+ podium and tower',-165.6,427.54,pi/2)
}

function artsPavilion(scene: T.Object3D) {
  const m = new Module()
  const mirror = new T.MeshBasicMaterial({ map: paint(256,96,c => {
    const rand = seeded(710)
    c.fillStyle='#abc8cf'
    c.fillRect(0,0,256,96)
    for (let i=0;i<128;i++) {
      c.fillStyle='#7b997c'
      c.fillRect(2*i,45+Math.floor(rand()*6),2,60)
      c.fillStyle='#48675a'
      c.fillRect(i*2,72-Math.floor(rand()*7),2,12)
    }
    for (let i=0;i<9;i++){
      c.fillStyle='#6b8066'
      const x = Math.floor(rand()*245)
      c.fillRect(x,35,2,44)
      c.fillStyle = '#536c56'
      c.fillRect(x-8,27,21,24)
      c.fillStyle='#aabb82'
      c.fillRect(x-1,21,16,15)
    }
    c.fillStyle='#d3eedf61'
    for(let i=0;i<96;i++) c.fillRect(150-i, i, 14,1)
  })})
  m.box('#898880',0,1.64,0,11,3.26,7.54)
  for (const s of sides) {
    for (let i=-3;i<=3;i++) m.box('#b2ac9e',i*2.87,1.55,s*4.67,.24,3.1,.32)
    m.box('#c2beb4',0,3.15,s*4.37,21.8,.32,4)
    for(let i=-7;i<=7;i++) m.box('#c2c9bc',i*1.421,5.22,s*6.44,.035,4.02,.062)
  }
  m.box(mirror,0,5.23,0,21.3,4.09,12.8)
  m.box('#c3c1b1',0,7.32,0,21.43,.13,12.85)
  m.finish(scene,'west · Arts Pavilion',-149.5,523,.32)
}


function park(scene: T.Object3D, art: Art) {
  const rand = seeded(88)
  const lawn = paint(128,128,c => {
    c.fillStyle = '#7e984f'
    c.fillRect(0,0,128,128)
    for (let i=0;i<1200;i++) {
      c.fillStyle = ['#6b884b','#9aa758','#99ae60','#809455','#8d994d'][i%5]
      c.fillRect(Math.floor(rand()*128),Math.floor(rand()*128),1+rand()*3,1)
    }
  })
  const grass = new T.MeshLambertMaterial({ map: repeated(lawn,27,35) })
  const deck = new T.MeshLambertMaterial({ map: repeated(art.paving,3,3),color:'#eadfca' })
  const m = new Module()
  m.box(grass,-236,-.23,510,252,.42,332)
  m.box('#aeaa9c',-277,-.29,168.9,182,.45,350.5)
  m.box('#b8ad94',-218,.065,588,61,.24,31.24)
  m.box('#afada1',-137.62,.07,430,15.4,.25,45.4)
  // The collision bands in westLayout and these hardscape polygons share
  // identical centre lines, including the round joins between paths.
  for (const [j,[path,r]] of footways.entries()) {
    const top = g-.026+j*.004
    for (let i=0;i<path.length;i++) {
      const p = path[i], q = path[i+1]
      m.add(disc,deck,p.x,top/2-.002,p.z,2*r,top,2*r)
      if (!q) continue
      run(m,deck,p,q,top/2,2*r,top)
      const yaw = Math.atan2(p.z-q.z,q.x-p.x)
      for (const side of sides) {
        const a = local({...p,yaw},0,side*(r-.085)), b = local({...q,yaw},0,side*(r-.085))
        run(m, '#ccbea1',a,b,top+.001,.17,.007)
      }
      for(let u=1;u<gap(p,q)-.5;u+=2.25) {
        const a=local({...p,yaw},u,0)
        m.box('#a59f90',a.x,top+.002,a.z,.025,.006,r*1.91,0,yaw)
      }
    }
  }
  for (const [x,z,w,d] of plazas) {
    m.box(deck,x,g/2,z,w*2,g,d*2)
    for (const s of sides) m.box('#a19d8c',x+s*(w-.19),g+.004,z,.12,.012,d*2)
  }
  for (const [x,z,yaw] of seats) {
    bench(m,x,z,yaw)
    const p = local({x,z,yaw},2.1,0)
    m.pipe('#316568',p.x,g+.42,p.z,.57,.87)
    m.pipe('#173a42',p.x,g+.94,p.z,.61,.19)
    m.pipe('#b4b09b',p.x,g+1.06,p.z,.63,.09)
  }
  m.finish(scene,'west · Art Park and museum entrances')

  // Clustered island planting stays off the walk surfaces. The same 3-plane
  // crown and tree grate as Canton Road makes the transition less abrupt.
  const { tree } = vegetation(art)
  const zones = [
    [-177,-116,457,545],[-168,-116,544,615],[-286,-228,469,575],
    [-265,-241,105,360],[-209,-191,103,361],[-270,-231,8,124],
  ]
  for (const [index,[xmin,xmax,zmin,zmax]] of zones.entries()) {
    const grove = new Module()
    for (let n=0;n<Math.floor((xmax-xmin)*(zmax-zmin)/92);n++) {
      const x=xmin+rand()*(xmax-xmin), z=zmin+rand()*(zmax-zmin), q={x,z}
      if (x>-179&&x< -153 && z>477 && z<516)continue
      if ((x > -163 && x < -136 && z>512 && z<534) || (z>569 && x< -188 && x> -245)) continue
      if ([museumDrive,austinRoad,westRing].some(line =>
        line.some((b,i) => i && beside(q,line[i-1],b)<11))) continue
      if (westWalkable(x,z) || plazas.some(([u,v,w,d]) => Math.abs(x-u)<w+2.4 && Math.abs(z-v)<d+2.4) ||
          footways.some(([line,r]) => line.some((b,i) => i && beside(q,line[i-1],b)<r+2.4))) continue
      if (n%2) tree(grove,x,z,1037*index+n)
      for (let i=0;i<9;i++) {
        const t = i*2.4, radius = .32+rand()*.96
        const color = ['#445c34','#547344','#98a550','#547444','#6d8d4e'][i%5]
        grove.add(smallLeaf,color,x+radius*Math.cos(t),.34+rand()*.25,z+radius*Math.sin(t),
          .71+rand(),.65+rand()*.78,1.31,.18,t)
      }
    }
    grove.finish(scene, 'west · Trees '+index).position.y = -g-.028
  }
}

function promenade(scene: T.Object3D) {
  const m = new Module()
  m.box('#a89885',-110.19,-.95,510,1.6,2.36,330)
  const ring = new T.TorusGeometry(.267,.071,8,24)
  for (let i=0;i<82;i++) {
    const z = 387+2*i
    m.box(graphite,-110.95,g+.54,z,.093,1.1,.077)
    for (const y of [.29,.47,.65,.83,1.1]) m.box(y>1 ? '#bbc9bf' : '#44525b',-110.95,g+y,z+1,.086,.045,2.01)
    if (i%13===8) {
      m.box('#e75d2f',-110.99,g+.63,z,.18,.88,.87)
      m.add(ring,'#fff4d8',-111.14,g+.64,z,1,1,1,0,-pi/2)
      for (const a of [0,pi/2,pi,1.5*pi]) {
        m.box('#be442d',-111.14,g+.64+.26*Math.sin(a),z+.26*Math.cos(a),.161,.118,.157,-a)
      }
    }
  }
  for (let i=0;i<13;i++) {
    const z=396+i*12
    m.pipe(graphite,-121.52,2.13,z,.094,4.26)
    m.pipe('#72807e',-121.52,4.33,z,.42,.17)
    m.pipe('!#fff5c9',-121.52,4.19,z,.29,.16)
  }
  const rnd=seeded(211)
  const sea = paint(256,256,c => {
    c.fillStyle='#438298'
    c.fillRect(0,0,256,256)
    for(let i=0;i<1700;i++) {
      c.fillStyle=['#649fa5','#397e95','#377388','#5a8c9d','#7aabac'][i%5]
      c.fillRect(randPixel(),randPixel(),rnd()*9+1,1)
    }
    function randPixel() { return Math.floor(rnd()*256) }
  })
  m.panel(new T.MeshBasicMaterial({ map:repeated(sea,9,14) }),-5,-1.1,510,362,210,-pi/2,pi/2)
  for (let i=0; i<420; i++) {
    m.box(i%5 ? '!#81afb3':'!#c2d5cb',-109+rnd()*59,-1+rnd()*.07,390+165*rnd(),
      .034+rnd()*.12,.044,rnd()*1.91+.08)
  }
  // Small, unbranded harbour workboat. Its deck stays beyond the promenade rail.
  m.box('#592d2d',-78,-.71,457,4.8,.73,15.4)
  m.box('#273941',-78,-.2,457,4.9,.83,14.97)
  m.box('#ead8ac',-78,.31,457,4.8,.25,15.68)
  m.box('#d8dacd',-78,1.64,459,4.04,2.43,5.31)
  for (let i=-2;i<=2;i++) {
    m.box('#2b4b5d',-78,2.14,459+i,4.18,.93,.81)
    m.add(ring,graphite,-80.54,-.12,456+i*2.38,1.68,1.68,1.68,0,pi/2)
  }
  m.box('#607e73',-78,2.98,459,4.43,.38,6.35)
  m.pipe(inox,-78,4.66,459,.106,3.37)
  m.box(inox,-78,5.82,459,1.57,.078,.087)
  m.finish(scene,'west · WestK Promenade')
}


// Common façade bays are repeated within each of the buildings, while their
// massing, balcony depth, crowns and street-level arcades remain independent.
function city(scene: T.Object3D) {
  const rand = seeded(9301)
  const base = '#b5aea1'
  function tower(name: string,x: number,z: number,w: number,d: number,h: number,
    yaw: number, palette: string[], balcony = false) {
    const m = new Module()
    const [wall,face,trim] = palette
    const podium = 5.6, n = Math.floor((h-podium)/2.55), storey = (h-podium)/n
    m.box(wall,0,h/2,0,w,h,d)
    m.box(face,0,2.64,0,w+.84,5.22,d+.84)
    m.box(trim,0,5.17,0,w+2.4,.59,d+2.4)
    m.box(trim,0,h+.26,0,w+.22,.58,d+.22)
    m.box(wall,w*.12,h+1.4,0,w*.63,2.3,d*.81)
    m.box(face,w*.16,h+2.69,0,w*.31,.41,d*.56)
    for(const s of sides) {
      const u = s*(w/2-.61)
      m.box(trim,u,(h+podium)/2,0,1.21,h-podium,d+.83)
      for(let i=0;i<n;i++) {
        const y = podium + (i+.5)*storey
        m.box(face,0,y,s*d/2,w-2,storey*.8,.38)
        m.box(face,s*w/2,y,0,.38,storey*.81,d-2)
        if (balcony || i%7===1) {
          m.box(trim,0,y-storey*.43,s*(d/2+.39),w,.205,1.2)
          m.box('#657a7c',0,y-storey*.27,s*(d/2+.91),w-1,.7,.083)
          m.box(inox,0,y-storey*.136,s*(d/2+.94),w-.96,.045,.083)
        }
        if (i%4 === 2) m.box(rand()>.68 ? '#d5bc93' : '#93b2bd',
          (rand()-.5)*(w-4),y,s*(d/2+.235),1.1,storey*.62,.12)
      }
      for (let j=-2;j<=2;j++) {
        const v = j*(w-1.8)/5.1
        m.box(trim,v,2.64,s*(d/2+.71),.38,5.23,.54)
        m.box(trim,v,(h+podium)/2,s*(d/2+.26),.122,h-podium,.16)
        m.box(trim,s*(w/2+.23),(h+podium)/2,j*(d-1.8)/5.1,.135,h-podium,.19)
        m.box('!#fae3ac',v,4.84,s*(d/2+.86),1.6,.063,.073)
      }
    }
    // Light occupied bays separately from the structural column grid.
    for(const s of sides){
      for(let i=0;i<6;i++){
        const u=(i-2.5)*w/6.7
        if((Math.round(-x)+i)%3!==0){
          m.box(i%2?'!#9e7856':'!#80634a',u,2.61,s*(d/2+.45),w/6.7-.17,2.52,.107)
          m.box('!#e9c98b',u,3.79,s*(d/2+.52),w/6.7-.2,.072,.08)
          m.box(trim,u,2.61,s*(d/2+.55),.067,2.49,.06)
        }
        const v=(i-2.5)*d/6.7
        if((Math.round(z)+i)%3!==1){
          m.box(i%2?'!#886749':'!#738e8d',s*(w/2+.45),2.62,v,.105,2.48,d/6.7-.17)
          m.box('!#e5cb9b',s*(w/2+.52),3.72,v,.08,.071,d/6.7-.23)
          m.box(trim,s*(w/2+.55),2.61,v,.06,2.49,.066)
        }
      }
    }
    m.finish(scene,'west · '+name,x,z,yaw)
  }
  const mint = ['#98b5ac','#496475','#b1c6bf']
  const clay = ['#c19774','#43545e','#d3b590']
  const slate = ['#677c84','#375060','#94acab']
  const cream = ['#c8c2b1','#5f747f','#e7d9bd']
  tower('WKCDA Tower',-216,403,18,12,43,.08,slate)
  tower('Conservation and Storage Facility',-211,426.6,13.6,18,22,.08,mint)
  tower('Western crossing offices',-255,446,18.6,14,13,-.32,cream)
  tower('Kowloon Station north',-259,315,14,17,67,-.19,mint,true)
  tower('Kowloon Station centre',-257,294,13.6,15.5,61,-.19,mint,true)
  tower('Kowloon Station south',-255,274,12.6,15.7,64,-.19,mint,true)
  tower('Suntower',-252,235,15,15,66,.44,clay,true)
  tower('Moontower',-263,217,14,15,62,.44,clay,true)
  tower('Startower',-281,216,14,13,62,.42,clay,true)
  tower('Austin north',-263,36,15,18,56,.19,cream,true)
  tower('Austin middle',-245,27,14.6,16,53,.22,cream,true)
  tower('Austin south',-227,22.2,13,15,48,.2,cream,true)

  // Outer edges of the cultural district construction zones. No shopfronts
  // are inferred from plan polygons. The covered exits have a parapet at grade.
  const district = new Module()
  for(let i=0; i<45; i++) {
    const z=92+i*6, x=-190-.063*(z-92)
    district.box(i%4 ? '#667f83':'#516b71',x,1.9,z,.21,3.79,6.01,0,-.063)
    district.box(i%4 ? '#dda03f':'#b15c35',x-.16,.75,z,.18,.334,6.04,0,-.063)
    district.box(inox,x-.1,3.78,z,.26,.17,6.15,0,-.063)
    district.box(base,x-.2,1.89,z-2.94,.26,3.75,.098)
  }
  for (const [x,z,h] of [[-172,318,13],[-179,266,17],[-170,189,11],[-162,154,8]]) {
    district.box('#8c8982',x,h/2,z,37,h,42)
    for(let i=0;i<Math.floor(h/3);i++) {
      district.box('#4f7572',x-18.7,2.2+i*3,z,.34,1.8,42)
      district.box('#c9bda1',x-18.9,1.19+i*3,z,.44,.21,42.33)
    }
  }
  district.finish(scene,'west · Cultural district hoardings')

  const corner = new Module()
  corner.box('#ae9a80',0,2.6,0,15.82,5.18,14.4)
  corner.box(base,0,5.12,0,16.31,.46,15.87)
  for (let i=-3;i<=3;i++) {
    corner.box('#433d3a',i*2.06,2.59,7.26,1.95,3.53,.24)
    for (let j=0;j<10;j++) corner.box('#9b9188',i*2.06,1+j*.345,7.42,1.87,.066,.17)
  }
  corner.box('#d5b694',0,19.31,-.84,13.5,27.99,11.6)
  for (let j=0;j<9;j++) {
    for (let i=-3;i<=3;i++) {
      corner.box((i+j)%5 ? '#547280':'#7d8b8c',i*1.84,7.18+j*2.97,5,1.71,1.91,.19)
      corner.box('#d7c9ac',i*1.84,6.14+j*2.97,5.28,1.83,.19,.7)
    }
    for(const s of sides) corner.box('#a99172',s*5.42,7.57+j*2.97,5.1,.32,2.97,.65)
  }
  corner.finish(scene,'west · Victoria Towers corner',-186.52,-13.37,0)
}


// OSM layer 1 at Nga Cheung Road is a separate roundabout, over the
// ground-level turn. No connection is added to the two elevated spurs.
function upperRoad(scene: T.Object3D) {
  const m = new Module()
  const stone = '#a1998d', trim = '#658695'
  const centre = { x:-272, z:398.2 }
  function deck(a:Point,b:Point,w:number) {
    run(m,stone,a,b,8.25,w,1.18,.35)
    run(m,'#5c6971',a,b,7.64,w-.92,.24)
    run(m,'#726e61',a,b,9.04,w-.3,.43)
    const yaw = Math.atan2(a.z-b.z,b.x-a.x)
    for(const k of sides) {
      const p=local({...a,yaw},0,k*(w/2-.2)), q=local({...b,yaw},0,k*(w/2-.2))
      run(m,trim,p,q,9.44,.22,.72,.13)
      run(m,'#b8bcb9',p,q,10.1,.09,.096,.13)
      for(let i=0;i<gap(a,b);i+=1.93) {
        const v = local({...p,yaw},i,0)
        m.box(trim,v.x,9.93,v.z,.07,.47,.086,0,yaw)
      }
    }
  }
  const ringPath=arc(centre,6.25,0,2*pi)
  for(let i=1;i<ringPath.length;i++) deck(ringPath[i-1],ringPath[i],5.1)
  const next = {x:-296,z:382}
  deck({x:-277,z:395},next,7.12)
  deck(next,{x:-374,z:341},7.12)
  deck({x:-268,z:394},{x:-254,z:379},7)
  deck({x:-254,z:379},{x:-245,z:362},7)
  for (const [x,z] of [[-321,369],[-296,382],[-256,381],[-245,362],[-273.9,399.3],[-269.3,396.4]]) {
    m.box(stone,x,3.64,z,2.23,7.28,1.82,0,.9)
    m.box('#888985',x,6.99,z,4.6,1.03,2.51,0,.9)
  }
  const board=print(label('柯士甸道西','Austin Road West','#fcfff4','#1b5081',512))
  m.box('#656968',-268,8.94,405.66,7.43,2.01,.21,0,.37)
  m.panel(board,-267.94,8.94,405.81,7.31,1.91,0,.37)
  m.finish(scene,'west · bridge · Nga Cheung Road')

}

function edges(scene:T.Object3D, art:Art) {
  const { tree } = vegetation(art)
  const m = new Module(), rand = seeded(784)
  const pink = ['#f0987c','#eb825d','#e7c58e']
  // Layer the planting so the first-person view has foreground parallax.
  for (const [slot,line] of [museumDrive,austinRoad].entries()) {
    const road = new Module()
    let planted = 0
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i]
      planted += gap(a,b)
      if (planted<6.5 || inTunnel(b.z) || Math.abs(b.z-394)<24) continue
      planted=0
      for(const s of sides) {
        if (!slot && s===-1 && b.z>465) continue
        if (slot && b.z<25) continue
        const p = local(b,0,s*9.95)
        if (s>0 && b.z>528) continue
        if (b.z>420 && b.z<454 && s>0 && slot) continue
        if (rand()<.83) tree(road,p.x,p.z,1106*i+s)
        for(let j=0;j<7;j++){
          const q=local(b,j*.92-2.6,s*8.93)
          road.add(smallLeaf, j%4===0?'#89994f':'#65854b',q.x,.56,q.z,1.32,.75+rand()*.34,1.37,0,b.yaw)
          if (rand()>.57) road.add(smallLeaf,pink[j%3],q.x,1.03,q.z,.36,.28,.37)
        }
      }
    }
    road.finish(scene,'west · Road gardens '+slot).position.y = -g-.028
  }
  for (const u of [-33,-24,-14,-2,6,14,23]) {
    const p=local(westStop,u,-10.45)
    tree(m,p.x,p.z,109+u)
    for(let i=0;i<15;i++) {
      const q=local(westStop,u+(i-7)*.54,-9.76+rand()*.71)
      m.add(smallLeaf, i%3?'#6c8e43':'#63904b',q.x,.46,q.z,.92,.92,.83,0,u)
      if (i%3===0) m.add(smallLeaf,pink[i%5%3],q.x,.89,q.z,.32,.28,.37)
    }
  }
  for(let i=0;i<10;i++){
    const p=local(westStop,3.9,16+2.1*i)
    m.add(smallLeaf,i%2?'#638442':'#87a14f',p.x,.49,p.z,2.7,.93,2.77,0,i)
  }
  for(const [x,z] of [[-219,573],[-225,570],[-230,565],[-238,560],[-187,587],[-191,581],
    [-211,541],[-209,535],[-217,532],[-214,519],[-225,510]]) tree(m,x,z,Math.abs(x+z))
  m.finish(scene,'west · Museum forecourt trees').position.y=-g-.034

  const detail = new Module()
  for (let i=-32;i<27;i++) {
    if (i>=-7 && i<=2) continue
    if (i%2===0) {
      detail.box('#536064',i,g+.52,-.35,.071,1.04,.079)
      detail.box('#c7c6b2',i,g+.12,-.35,.103,.21,.107)
    }
  }
  for(const [a,b] of [[-32,-8],[4,26]]){
    for(const y of [.45,.86,1]) detail.box(y===1 ? '#b8bcb4':'#4e686a',(a+b)/2,g+y,-.35,b-a,.056,.058)
  }
  for (const door of [0,-4.35]) {
    for(let i=-7;i<=7;i++) for(let j=0;j<3;j++){
      detail.box('#dbb665',door+i*.105,g+.023,-.44-j*.11,.067,.043,.067)
    }
  }
  // One bilingual stopping-bay stencil for both the arrival and departure view.
  const bus = print(label('巴 士 站','BUS STOP','#ffeaa8','',320))
  detail.panel(bus,-5.65,.058,1.72,2.21,3.46,-pi/2,-pi/2)
  for(let i=0;i<10;i++) {
    detail.box('#ecddaa',-13.2+i*1.81,.031,3.24,1.17,.019,.133)
  }
  detail.finish(scene,'west · Museum Drive platform fittings',westStop.x,westStop.z,westStop.yaw)
}

// Scene dressing for the Art Park lawn, outside every walkable footprint.
function parkLife(scene:T.Object3D) {
  const m = new Module()
  for(const [x,z,yaw,color] of [[-147,484,.26,'#a84d34'],[-154,475,-.3,'#437b89'],
    [-126,485,.45,'#b2994b'],[-151,546,-.1,'#ebc896']] as const) {
    m.box(color,x,.002,z,3.21,.048,2.2,0,yaw)
    for(const s of sides){
      const p = local({x,z,yaw},s*1.3,0)
      m.box('#f4deb1',p.x,.041,p.z,.18,.017,2.2,0,yaw)
    }
    m.box('#996735',x-.51,.23,z,.59,.41,.48,0,yaw)
    m.box('#d59853',x-.51,.45,z,.62,.066,.53,0,yaw)
    m.pipe('#e5d8c2',x+.32,.12,z-.32,.51,.12)
    for(let i=0;i<5;i++) {
      m.add(smallLeaf,i%2 ? '#ee6840':'#ffd567',x+.31+.15*Math.sin(i),.248,z-.32+.14*Math.cos(i),
        .154,.15,.16)
    }
    m.pipe('#23757d',x+.65,.26,z+.17,.165,.41)
    m.pipe('#ded7bd',x+.65,.49,z+.17,.177,.09)
  }
  for (const [x,z] of [[-150,479],[-125,492]]) {
    m.pipe('#b1a27c',x,1.36,z,.061,2.72)
    const canopy = new T.ConeGeometry(1.59,.73,12)
    m.add(canopy,'#d38049',x,2.47,z,1,1,1)
    for(let i=0;i<12;i++) {
      const a=i*pi/6
      m.box('#fcd595',x+.76*Math.sin(a),2.49,z+.76*Math.cos(a),.14,.034,1.73,.438,a)
    }
  }
  m.finish(scene,'west · Art Park picnic lawn')
}

export function westKowloon(scene: T.Object3D, art: Art) {
  streets(scene,art)
  cover(scene)
  platform(scene,art)
  park(scene,art)
  promenade(scene)
  palace(scene)
  mPlus(scene)
  artsPavilion(scene)
  city(scene)
  upperRoad(scene)
  edges(scene,art)
  parkLife(scene)
  westReel(scene,art)
}
