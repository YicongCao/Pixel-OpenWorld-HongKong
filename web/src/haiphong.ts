import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded, shade } from './art'
import { finish, frontGlass, gradient, windowKit } from './facade'
import { lamp, railing } from './furniture'
import { market, mitre, shops } from './haiphongLayout'

const g = 0.22, turn = Math.PI / 2
const steel = '#535c60', dark = '#282631', silver = '#bec4c0'
const bulb = new T.SphereGeometry(0.5, 9, 6)
type Section = typeof market

// Local +X follows the park-side footway east. +Z points across the road.
// Place south-facing and north-facing shop kits in their own frontage frames.
function place(scene: T.Object3D, m: Module, name: string, p: Section, x = 0, z = 0, yaw = 0, y = g) {
  m.finish(scene, 'Haiphong · ' + name, p.x + p.c*x + p.s*z, p.z - p.s*x + p.c*z, p.yaw + yaw).position.y = y
}

function street(scene: T.Object3D, art: Art, p: Section) {
  const west = p === market
  const m = new Module(), cross = p.crossing
  const asphalt = new T.MeshLambertMaterial({ map: repeated(art.asphalt, 1, 1) })
  const paving = new T.MeshLambertMaterial({
    map: repeated(art.paving, 1, 1), color: west ? '#e7d6c9' : '#cfcbc6',
  })
  // Mitred joints share exact edges even at the deliberately compressed bend.
  const start = (d: number) => west ? 0 : -mitre*d
  const end = (d: number) => west ? p.length + mitre*d : 67.3
  function strip(mat: T.Material, y: number, a: number, b: number, l = start, r = end) {
    const geo = new T.BufferGeometry()
    const verts = [[l(a),a], [r(a),a], [r(b),b], [l(b),b]]
    geo.setAttribute('position', new T.Float32BufferAttribute(verts.flatMap(([x,z]) => [x,y,z]), 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(verts.flatMap(([x,z]) => [x/3.6,-z/3.6]), 2))
    geo.setIndex([0,2,1, 0,3,2])
    geo.computeVertexNormals()
    m.add(geo, mat, 0,0,0, 1,1,1)
  }
  strip(paving, g, -2.12, 1.62)
  strip(asphalt, 0, 1.62, 8.3)
  if(west)strip(paving,g,8.3,11.78)
  else {
    strip(paving,g,8.3,11.78,start,()=>19.7)
    strip(paving,g,8.3,11.78,()=>27.1,end)
    strip(asphalt,.002,8.3,11.78,()=>19.7,()=>27.1)
  }
  if (west) {
    // A flared, pedestrian-only transition behind the older six-metre lane.
    const quad = new T.BufferGeometry()
    const positions = [-3.04, 3.04].flatMap(dx => [dx*p.c-7*p.s,g,dx*p.s+7*p.c])
    quad.setAttribute('position', new T.Float32BufferAttribute([...positions,0,g,1.62,0,g,-2.12], 3))
    quad.setAttribute('uv', new T.Float32BufferAttribute([0,0, 1.68,0, 1.31,2, 0.27,2], 2))
    quad.setIndex([0,1,2, 0,2,3])
    quad.computeVertexNormals()
    m.add(quad, paving, 0,0,0, 1,1,1)
    m.box('#71676a', -0.14, 0.107, 6.65, 0.28, 0.214, 10.06)
  } else {
    strip(paving, g, -15.2, -2.12, () => 63.43)
    for (const [x,w] of [[23.4,7.4],[44.8,6]]) {
      m.panel(new T.MeshLambertMaterial({ map: repeated(art.asphalt, 2, 5) }), x, 0, 20.84, w, 18.2, -turn)
      if(x===23.4)continue
      m.box('#b49b7c', x, 0.11, 11.72, w, g, 0.09)
      m.box('#e7d8b6', x, 0.005, 12.27, w-0.68, 0.01, 0.26)
      m.box('#586469', x, 6.5, 29.8, w+1, 13, 1)
      for (let i=0; i<3; i++) m.box('#263641', x, 4.6+i*3.1, 29.22, w-1, 1.6, 0.2)
    }
  }
  for (const d of [1.62, 8.3]) {
    const a = start(d), b = end(d), n = Math.ceil(b-a)
    for (let i=0; i<n; i++) {
      const x = a + (i+0.5)*(b-a)/n
      if(!west && ((d>8&&x>19&&x<28)||x>59))continue
      m.box(Math.abs(x-cross)<1.8 ? '#d9a54c' : '#b5aba2', x,g/2,d, (b-a)/n-0.015,g,0.18)
    }
    m.box('#d2a339', (a+b)/2, 0.005, d + (d<2 ? 0.25 : -0.25), b-a,0.01,0.127)
  }
  for (let x=2; x<p.length; x+=5.2) {
    if (Math.abs(x-cross)>3.2) m.box('#ded5b9',x,0.006,4.96,2.1,0.012,0.113)
  }
  // Two raised crossings keep the accessible paths at the same game elevation.
  m.box('#54545d', cross,0.11,4.96,3.6,g,6.5)
  for (let i=0; i<8; i++) m.box('#e5b548',cross,g+0.003,2.21+i*0.78,3.3,0.006,0.39)
  for (const side of [-1, 1]) {
    // At Nathan Road both poles stand west of the through footway.
    const z = 4.96 + 3.54*side, x = cross + 2.16*(west ? side : -1)
    const a = start(z)+(west ? 1.24 : 0.53), b = end(z)-0.41
    if(!west && side>0){
      railing(m,a,16.6,z)
      railing(m,31.8,57,z)
    } else railing(m, a, west?cross-2.26:56.8, z)
    if (west&&b>cross+3.2) railing(m, cross+2.26, b, z)
    m.pipe(steel,x,1.98,z,0.133,3.6)
    for (let i=0; i<3; i++) {
      const y = 3.52-i*0.37
      m.box('#1b2427',x,y,z,0.39,0.38,0.32)
      m.pipe(i===0 ? '!#ec493f' : '#38423e',x,y,z-side*0.17,0.285,0.055,turn)
      m.box('#1b2427',x,y+0.151,z-side*0.268,0.36,0.053,0.24)
    }
    for (let u=7+8*side; u<p.length-4; u+=22) {
      if (u>0 && (west || u>33 && u<55) && (!west || u<20 || u>36) && Math.abs(u-cross)>3) lamp(m,u,side<0 ? 0 : Math.PI,z-side*0.12)
    }
  }
  place(scene,m,west ? 'Road · Market' : 'Road · Hankow and Lock',p,0,0,0,0)
}

// Low foreground visible from above the park even when the tree crowns and
// flyover between the camera and the character have been cut away.
function terrain(scene: T.Object3D, art: Art, p: Section) {
  const m = new Module(), rand = seeded(p===market ? 673 : 602)
  const shadeGreen = finish('#536943','#b5d16558',902)
  shadeGreen.map = repeated(shadeGreen.map!,13,6)
  const walkway = new T.MeshLambertMaterial({map: repeated(art.paving,24,1),color:'#bea891'})
  const end = p===market ? p.length : 57.12
  const centre = (end-3)/2
  m.box('#474945',centre,-0.86,0,105,0.3,83)
  m.box('#767566',centre,-0.39,25,100,0.46,29)
  m.box(shadeGreen,centre,-0.34,-16.58,end+3,1.07,28.77)
  m.panel(walkway,centre,0.199,-8.07,end+3,3.46,-turn)
  for (let i=0;i<3;i++) {
    const d=-2.29-i*0.43
    const seam = -d*mitre
    m.box(i===0 ? '#9d9580' : '#756f64',end/2+seam/2,0.399+i*0.123,d,end-seam,0.46+i*0.247,0.45)
  }
  for (let i=0;i<115;i++) {
    const x=rand()*(end-2.29),z=-3.84-rand()*1.39
    m.add(bulb,['#38573a','#71863e','#526d45'][i%3],x,0.55,z,1.66,0.53+rand()*0.98,1.25)
    if (i%3===0) m.add(bulb,i%2 ? '#da754e' : '#cdab51',x+0.24,0.97,z,0.34,0.25,0.44)
  }
  if (p===market) {
    // Return beyond the temporary market. Leave a slot for the upper deck.
    for (let i=0;i<2;i++) {
      const x=39.22+9.61*i, h=14.78+i*6.27
      m.box(i===0 ? '#cbaea1' : '#b5b6ab',x,h/2,23.2,9.6,h,7.5)
      for (let j=3;j<h;j+=3.11) {
        m.box('#43454c',x,j,19.35,9.29,1.93,0.22)
        m.box('#dcd6bc',x,j-1,19.24,9.6,0.23,0.49)
        for (let col=-5;col<=5;col++) {
          m.box('#9ba9a4',x+col*0.83,j,19.17,0.077,1.94,0.22)
          if ((col+i)%3===0) m.box('#999698',x+col*0.83,j-0.69,18.98,0.69,0.53,0.59)
        }
      }
    }
  } else {
    m.box('#a89a91',60.24,0.028,-20.25,6.62,0.365,24.25)
    m.box('#a89a91',60.24,0.028,-2.34,6.62,0.365,0.49)
    m.box('#795b49',67.16,0.1,-2,0.28,0.2,26.72)
    m.box('#605e63',65.20,0.019,-23.83,4.18,0.38,17.26)
    m.box('#565e3e',54.32,1.1,-14.69,6.4,2.2,13.04)
    const grove = new Module(), trees = art.items.clone()
    trees.repeat.set(657/1330,569/1182)
    trees.offset.set(41/1330,1-618/1182)
    const leaf = new T.MeshLambertMaterial({map:trees,alphaTest:0.45,side:T.DoubleSide})
    for (let i=0;i<17;i++) {
      const x=48+rand()*6.21, z=-22+rand()*13.29
      grove.pipe('#644133',x,4,z,0.48,6.47)
      grove.panel(leaf,x,5.4+rand()*3.92,z,7.31,6.92,-0.42,1+rand())
      grove.panel(leaf,x,7.6,z,7.31,6.92,-1.14,rand())
    }
    place(scene,grove,'North · Park gate trees',shops)
    for (const [x,zh,en] of [[20.46,'漢 口 道','Hankow Road'],[42.82,'樂 道','Lock Road'],
      [17.43,'海 防 道','Haiphong Road']] as const) {
      const d=8.449
      m.pipe(steel,x,1.85,d,0.091,3.34)
      m.box('#222933',x,3.29,d,2.49,0.77,0.11)
      m.panel(print(label(zh,en,'#191e27','#f1ede4')),x,3.29,d-0.061,2.31,0.668,0,Math.PI)
    }
  }
  place(scene,m,'Terrain · Kowloon Park '+p.x,p,0,0,0,0)
}

function park(scene: T.Object3D, art: Art, p: Section) {
  const rand = seeded(p===shops ? 481 : 619)
  const leaf = art.items.clone()
  leaf.repeat.set(657/1330,569/1182)
  leaf.offset.set(41/1330,1-618/1182)
  const canopy = new T.MeshLambertMaterial({ map: leaf, alphaTest: 0.45, side: T.DoubleSide })
  const slab = finish('#918679','#f7e3bd49',484)
  const pink = finish('#bc9083','#ffeac837',376,8)
  const shopEnd = p === shops
  const end = shopEnd ? 57.25 : p.length-2*mitre
  const start = shopEnd ? 2*mitre : 0
  for (const [a,b] of [[start,20],[20,39],[39,end]]) {
    const m = new Module(), cx = (a+b)/2, w = b-a
    m.box('#5f594e', cx,0.93,-0.99, w,1.86,1.86)
    m.box('#49593c', cx,1.49,-5.1, w,3,6.71)
    for (let i=0; i<4; i++) {
      for (let x=a; x<b;) {
        const length = Math.min(0.62+rand()*0.68, b-x)
        m.box(slab,x+length/2,0.22+i*0.434,rand()*0.051-0.106,
          Math.max(0.01,length-0.019),0.417,0.255)
        x+=length
      }
    }
    m.box('#b5ac97',cx,1.81,0.007,w,0.14,0.38)
    m.box('#877f6b',cx,2.09,-0.41,w,0.46,0.8)
    for (let x=a+0.36; x<b-0.2; x+=0.5) {
      m.add(bulb,rand()>0.42 ? '#7e9042' : '#466540',x,2.41,-0.28,0.86,rand()*0.51+0.33,0.51)
    }
    for (let x=a+1.46; x<b; x+=4.53+rand()*2) {
      const y=7.83+rand()*3.46, z=-1.08-rand()*0.48
      m.pipe('#654a39',x,y*0.5+1,z,0.34+rand()*0.21,y-2)
      for (const sign of [-1,1]) {
        m.pipe('#624b36',x+0.75*sign,y-1.71,z,0.23,3.18,0,-0.51*sign)
        m.panel(canopy,x+1.64*sign,y,z,5.96,5.12,-0.18,sign*0.58)
      }
      m.panel(canopy,x,y+0.96,z,5.94,5.33,0.53)
      m.panel(canopy,x,y,z+0.89,6.29,5.41,-0.48,turn)
      m.panel(canopy,x,y+0.67,z,6.51,4.96,-1.31)
      // Fan palms in the understorey behind the masonry coping.
      m.pipe('#725345',x+0.6,3.09,-0.42,0.163,1.52)
      for (let i=0; i<9; i++) m.box(i%2 ? '#4e7832' : '#749338',x+0.6,3.88,-0.42,
        0.22,0.047,1.51,-0.52,i*0.696)
    }
    if (a === 20 || (shopEnd && a === 39)) {
      m.box(pink,cx,3.06,0.016,6.8,6.12,0.32)
      m.box(pink,cx,5.96,-2.4,6.8,0.72,5.8)
      m.box('#353135',cx,2.86,0.19,5.8,4.96,0.064)
      for (let j=0; j<13; j++) m.box(steel,cx,3.65+j*0.12,0.26,5.8,0.069,0.18,-0.35)
      for (let j=0; j<4; j++) m.box('#584f4c',cx-2.18+j*1.46,1.94,0.243,1.4,3,0.077)
    }
    place(scene,m,'North · Kowloon Park '+a,p,0,-2.11)
  }
}

function overpass(scene: T.Object3D) {
  const m = new Module()
  for (const x of [25.2,31.42]) {
    m.box('#948981',x,7.38,3,6.12,0.63,48)
    m.box('#545563',x,7.74,3,5.88,0.125,48)
    for (const side of [-1,1]) {
      m.box('#c3bba7',x+side*2.14,6.85,3,0.69,0.63,48)
      m.box('#928779',x+side*2.99,8.02,3,0.2,0.71,48)
      m.box(silver,x+side*2.99,8.73,3,0.067,0.086,48)
      for (let i=-20; i<=26; i+=2) m.box(steel,x+side*2.99,8.54,i,0.062,0.42,0.083)
    }
    for (const z of [-4.1,17.3]) {
      m.box('#8d8376',x,3.12,z,1.33,6.24,1.66)
      m.box('#aea28c',x,6.17,z,5.7,0.74,1.91)
    }
  }
  place(scene,m,'Overpass · Kowloon Park Drive',market,0,0,0,0)
}

function bazaar(scene: T.Object3D, art: Art) {
  const m = new Module(), rand = seeded(136)
  const shadow = shade(art.contact)
  const truss = '#263340', red = '#b82633', lime = '#82a435'
  const lampShade = new T.SphereGeometry(0.5,10,5,0,2*Math.PI,0,turn)
  m.box('#976e53',0,-0.07,-3.4,26,0.14,6.8)
  m.box('#2d292e',0,2.51,-6.75,26,5.13,0.34)
  m.box(steel,0,4.88,-2.54,26,0.18,7.8)
  for (let x=-12.9; x<=13; x+=0.21) m.box('#838980',x,5,-2.54,0.108,0.092,7.8)
  for (let x=-12.87; x<13; x+=3.22) {
    m.box(truss,x,2.34,0,0.17,4.68,0.23)
    m.box(truss,x,4.67,-2.46,0.16,0.26,7.75)
    m.box(steel,x,4.33,0.49,0.084,0.099,1.55,0.67)
    m.box('!#ffeec0',x+1.3,4.35,-2.19,1.67,0.068,0.28)
    m.box(truss,x,1.98,-5.36,0.17,3.96,0.17)
    if (x<12) {
      m.box(x<1 ? '#994136' : lime,x+1.61,2.94,-5.37,3.09,1.17,0.14)
      m.box('#e9ceaa',x+1.61,2.51,-5.25,2.98,0.36,0.098)
      m.box('#91614b',x+1.61,0.54,-4.99,3.18,1.08,0.85)
      m.box(silver,x+1.61,1.09,-4.89,3.19,0.12,1.04)
    }
  }
  m.box(truss,0,4.64,1.32,26,0.32,0.16)
  m.box('#61736f',0,4.61,1.414,26,0.069,0.042)
  for (let i=0; i<15; i++) {
    const x = -12.27+1.74*i
    for (const z of [-3.64,-0.74]) {
      const y=2.81+rand()*0.75
      m.pipe(dark,x,(y+4.71)/2,z,0.021,4.71-y)
      m.add(lampShade,'!#da302d',x,y,z,0.56,0.58,0.56)
      m.add(bulb,'!#fff4ac',x,y-0.024,z,0.43,0.159,0.43)
    }
    for (let i=0; i<6; i++) m.pipe(['#f9cb56',red,'#274a32','#f9ecbe'][i%4],
      x+i*0.13,1.26,-4.51,0.113,0.22+rand()*0.15)
  }
  for (let i=0;i<7;i++) {
    const x=11.31-i*2.61, z=-2.08+rand()*0.62
    m.panel(shadow,x,0.009,z,2.17,1.79,-turn)
    m.pipe(steel,x,0.38,z,0.18,0.75)
    m.pipe('#b56737',x,0.78,z,1.28,0.098)
    for (const side of [-1,1]) {
      m.pipe('#fcf6d6',x+0.25*side,0.89,z,0.202,0.128)
      const y=z+0.78*side
      m.pipe('#bc332c',x,0.44,y,0.44,0.09)
      for (const leg of [-1,1]) m.pipe(steel,x+0.15*leg,0.22,y,0.032,0.44,0,leg*0.1)
    }
  }
  // An oblique view into the wet market. Crates stay between the columns.
  const fruit = ['#84a649','#ef9c3c','#cc3857','#c3bf59','#c9ddd0','#4b913c']
  for (let i=0;i<12;i++) {
    const x = -12.48 + 0.74*i
    m.box('#08615a',x,0.4,-0.27,0.66,0.8,0.91)
    m.box(i%2 ? '#c36b35' : '#25806f',x,0.9,-0.28,0.714,0.26,0.93,0.29)
    for (let j=0;j<16;j++) {
      const z=-0.61+0.21*Math.floor(j/4)
      m.add(bulb,fruit[(i+(rand()<0.12 ? 1 : 0))%6],x+0.165*(j%4-1.5),
        0.974-z*0.33+rand()*0.082,z,0.176,0.22,0.189,0.36)
    }
    m.box('#ffdb77',x,1.32,-0.62,0.22,0.163,0.025,-0.23)
  }
  const name = print(label('海 防 道 臨 時 街 市','HAIPHONG ROAD TEMPORARY MARKET','#fdf3d4','#155451',730))
  m.box('#90aa91',-8.52,3.81,0.17,8.37,1.273,0.26)
  m.panel(name,-8.52,3.81,0.32,8.18,1.136)
  for (const x of [-10.54,-6.28]) {
    for (let i=-8;i<=8;i++) {
      m.box(i%2 ? '#f3c69c' : '#af3e45',x+i*0.235,2.93,0.33,0.236,0.068,1.19,0.41)
      m.box(i%2 ? '#f3c69c' : '#af3e45',x+i*0.235,2.55,0.87,0.236,0.31,0.052)
    }
  }
  for (const a of [0.12,6.56]) {
    for (let x=a; x<a+5.99; x+=0.216) m.box('#c9ad93',x,2.14,-0.06,0.088,4.06,0.21)
    m.box('#392e34',a+2.98,0.079,0,6.08,0.154,0.21)
  }
  // Re-drawn luminous lettering on the timber fins, with a dark reveal behind.
  const neon = print(paint(384,384,c => {
    c.textBaseline='middle'
    c.textAlign='center'
    c.lineWidth=5
    for (const [line,ink,y] of [['海 防 道','#ffb232',62],['臨時熟食','#ff7cce',159],
      ['小販市場','#75ffe1',247],['❯  ❯  ❯','#3edefb',332]] as const) {
      c.shadowColor=c.strokeStyle=ink
      c.shadowBlur=10
      c.font='bold 71px "PingFang HK", sans-serif'
      if (y===159) for (let i=0;i<4;i++) {
        c.beginPath(); c.arc(77+i*77,y,40,0,Math.PI*2); c.stroke()
      }
      c.fillStyle=ink
      c.fillText(line,192,y,313)
      c.fillStyle='#fff4d7'
      c.font='64px "PingFang HK", sans-serif'
      c.fillText(line,192,y,313)
    }
  }))
  m.box('#362934',3.12,2.26,0.114,3.46,3.52,0.092)
  m.panel(neon,3.12,2.26,0.172,3.43,3.44)
  for (const [word,x,y,ink] of [['絲襪奶茶',7.95,1.97,'#9c2d38'],['厚多士',10.88,2.94,'#285d59'],
    ['鴛鴦奶茶',11.08,1.58,'#b9313b']] as const) {
    m.box('#edc9a8',x,y,0.069,2.15,0.747,0.074)
    m.panel(print(label(word,'','#ffebb5',ink)),x,y,0.121,2.07,0.673)
  }
  place(scene,m,'South · Haiphong Road Temporary Market',market,35,11.62,Math.PI)
}

function south(scene: T.Object3D, art: Art) {
  const sash = windowKit(614), rand = seeded(4502)
  const glass = frontGlass(), night = gradient('#233543','#4e7580','#262330')
  const stone = finish('#cbb9a8','#fff4d939',417,32)
  const cool = finish('#9eacae','#f1eece43',107,12)
  const shelves = new T.MeshLambertMaterial({ map: art.shop })
  const watch = new T.TorusGeometry(0.5,0.05,5,16)
  const gold = '#cc9255', warm = '!#ffdc91'
  const mannings = print(label('mannings 萬寧','','#fff9ed','#e56725',653))
  const seven = print(paint(160,160,c => {
    c.fillStyle='#067456'; c.fillRect(0,0,160,160)
    c.fillStyle='#f8f9ed'; c.fillRect(15,16,130,128)
    c.fillStyle='#f88026'; c.fillRect(27,25,103,24)
    c.fillStyle='#da3026'; c.beginPath(); c.moveTo(130,25); c.lineTo(130,50)
    c.lineTo(91,105); c.lineTo(91,138); c.lineTo(62,138)
    c.lineTo(62,100); c.fill()
    c.fillStyle='#fff'; c.fillRect(17,77,126,24)
    c.font='900 28px sans-serif'; c.fillStyle='#006747'; c.fillText('ELEVEN',23,99,114)
  }))
  const jewels = print(label('六 福 珠 寶','LUKFOOK JEWELLERY','#fff8e6','#642131',569))
  const buildings = [
    [market,0,22,'Silvercord',cool,7],
    [market,48,54.8,'Bo Fung',stone,6],
    [market,54.8,market.length+11.62*mitre,'Daily House',cool,5],
    [shops,-11.62*mitre,7.1,'Chung Tat',stone,5],
    [shops,7.1,19.7,'West of Hankow',cool,4],
    [shops,27.1,35.2,'47 Haiphong',stone,4],
    [shops,35.2,41.8,'Camphora',stone,4],
    [shops,47.8,64.45,'Haiphong Mansion',stone,6],
  ] as const
  for (const [p,a,b,name,skin,levels] of buildings) {
    const m = new Module(), w=b-a
    const mall=name==='Silvercord', terrace=name==='Camphora'
    const count = Math.round(w/2.98), step=w/count
    const top = 4.34+levels*3.06
    m.box(skin,0,(4.34+top)/2,-0.976,w,top-4.34,1.94)
    m.box('#8f8982',mall ? -1.77 : 0,top/2,-4.8,mall ? w-3.54 : w,top,5.72)
    m.box('#decfb6',mall ? -1.77 : 0,top+0.096,-3.6,mall ? w-3.54 : w,0.192,7.6)
    m.box('#46434a',0,1.93,-1.84,w,3.86,0.12)
    m.box('#d5ba97',0,-0.025,-0.78,w,0.05,1.84)
    const store = name==='47 Haiphong', health = name==='Chung Tat'
    const corner = name==='Haiphong Mansion'
    const signboard = mall ? print(label('SILVERCORD','新 港 中 心','#ffdfb8')) :
      terrace ? print(label('THE CAMPHORA','柏 寓','#eddaa9')) :
      name==='Bo Fung' ? print(label('寶 豐 大 廈','BO FUNG BUILDING','#edd4b3')) :
      name==='Daily House' ? print(label('海 利 行','DAILY HOUSE','#f3ecb6')) : null
    const rim = mall ? '#657886' : terrace ? '#708375' : health ? '#e76222' : corner ? '#563740' : '#7e5343'
    m.box(rim,0,3.89,0.03,w,1.19,0.52)
    m.box(steel,0,3.29,0.53,w,0.142,1.53)
    m.box(warm,0,3.19,1.21,w,0.036,0.05)
    if (signboard) m.panel(signboard,0,3.91,0.31,Math.min(w-0.35,5.35),0.971)
    if (health) {
      m.panel(mannings,0,3.91,0.311,6.3,1.11)
      m.box('#e86622',3.47,5.85,1.31,0.25,0.86,2.77)
      for (const side of [-1,1]) m.panel(mannings,3.47+side*0.13,5.85,1.31,2.71,0.61,0,turn*side)
    }
    if (store) {
      for (const [i,color] of ['#007255','#f9f1d6','#b92721','#ea702b'].entries()) {
        m.box(color,0,3.48+0.277*i,0.328,w,0.277,0.081)
      }
      m.panel(seven,0,3.92,0.381,1.44,1.44)
      m.box(steel,w/2-0.35,5.52,0.96,0.19,1.21,1.24)
      for (const side of [-1,1]) m.panel(seven,w/2-0.35+side*0.102,5.52,0.96,1.18,1.18,0,turn*side)
    }
    if (corner) {
      m.panel(jewels,-4.9,3.916,0.31,6.74,1.16)
      m.box('#812738',-4.9,6.37,0.57,9.4,2.83,0.28)
      m.panel(jewels,-4.9,6.37,0.73,9.26,2.71)
      m.box('#722436',0.08,6.18,1.22,0.22,1.16,2.66)
      for (const side of [-1,1]) m.panel(jewels,0.08+side*0.124,6.18,1.22,2.61,0.89,0,turn*side)
    }
    for (let i=0;i<count;i++) {
      const x=-w/2+step*(i+0.5)
      for (let level=0;level<levels;level++) {
        const y=6.06+level*3.06
        if (mall) {
          m.panel(night,x,y,0.013,step,3.071)
          m.panel(glass,x,y,0.034,step,3.071)
          m.box(steel,x-step/2,y,0.097,0.088,3.06,0.27)
          m.box(silver,x,y-1.47,0.186,step,0.12,0.38)
        } else if (!(corner && x<0 && !level)) {
          sash(m,x,y,step-0.396,level%2 ? steel : '#b6b1a9',!terrace && rand()<0.69)
          if (terrace) {
            m.box('#f1dbb7',x,y-1.47,0.57,step,0.18,1.32)
            m.box('#8f8977',x,y-0.89,1.13,step,0.99,0.096)
            for (let j=0;j<4;j++) m.box('#e7d9be',x,y-1.25+0.24*j,1.19,step,0.13,0.14)
          }
        }
      }
      m.box(rim,x-step/2,1.61,0.002,0.159,3.22,0.34)
      m.panel(shelves,x,1.48,-1.71,step-0.06,2.94)
      m.box('!#ffdc99',x,2.91,-0.67,step-0.21,0.057,0.42)
      const door = i===Math.floor(count/2)
      if (!door) {
        m.box(rim,x,0.461,-0.51,step-0.21,0.922,0.851)
        m.box('!#f4d5a2',x,0.96,-0.53,step-0.21,0.088,0.891)
        if (store || health || name==='Bo Fung') {
          for (let row=0;row<3;row++) {
            m.box(silver,x,1.04+0.4*row,-0.43,step-0.28,0.061,0.52)
            for (let j=-4;j<=4;j++) {
              const tint = ['#df6857','#32a68b','#e5923e','#f6edc8','#5083af'][(row+Math.floor(j/2)+i+5)%5]
              m.box(tint,x+j*0.221,1.217+0.4*row,-0.351,0.193,0.281,0.193)
            }
          }
        } else {
          for (let j=-1;j<=1;j++) {
            const y=1.21+rand()*0.2
            m.add(bulb,j===0 ? '#46404a' : '#f9dec0',x+0.61*j,y,-0.62,0.48,0.72,0.51)
            m.add(watch,gold,x+0.61*j,y+0.03,-0.49,0.396,0.42,0.71,-0.57)
            m.box(warm,x+0.61*j,y-0.145,-0.352,0.044,0.084,0.049)
          }
        }
      }
      m.panel(glass,x,1.58,door ? -0.56 : 0.014,step-0.14,3.13)
      if (door) for (const s of [-1,1]) {
        m.box(silver,x+s*0.04,1.59,-0.502,0.064,3.09,0.074)
        m.box(gold,x+s*0.17,1.23,-0.42,0.052,0.676,0.069)
      }
    }
    for (const side of [-1,1]) {
      m.pipe('#76655e',side*(w/2-0.08),top/2+2.19,0.186,0.103,top-4.38)
      m.box(steel,side*(w/2-0.06),1.61,0.002,0.12,3.22,0.36)
      if (!mall) for (let j=0;j<2;j++) {
        const z=-2.09-j*3.38
        m.box(rim,side*w/2,2.19,z,0.17,4.38,3.38)
        m.panel(night,side*(w/2+0.092),1.85,z,2.91,3.15,0,side*turn)
        for (let i=0;i<4;i++) m.panel(night,side*(w/2+0.02),6.16+3.06*i,z,2.72,1.71,0,side*turn)
      }
    }
    place(scene,m,'South · '+name,p,(a+b)/2,11.62,Math.PI)
  }
}

// East-facing entrance photographed in August 2024. The public surface stops
// in front of the stairs. Descending and rising flights are independent objects.
function station(scene: T.Object3D) {
  const m = new Module()
  const granite = finish('#a8a39d','#fcf8f456',548,32)
  const white = '#e2dace', chrome = '#a9b3b3'
  const mint = new T.MeshBasicMaterial({ color:'#9edfd5', side:T.DoubleSide,
    transparent:true, opacity:0.36, depthWrite:false })
  const roundel = print(paint(160,160,c=>{
    c.fillStyle='#bd1637'; c.beginPath(); c.arc(80,80,79,0,2*Math.PI); c.fill()
    c.strokeStyle='#fff8e9'; c.lineWidth=9; c.lineCap='round'
    c.beginPath(); c.moveTo(80,22); c.lineTo(80,138); c.stroke()
    for (const sign of [-1,1]) {
      c.beginPath(); c.moveTo(31,80+47*sign)
      c.bezierCurveTo(31,80-16*sign,129,80-16*sign,129,80+47*sign)
      c.stroke()
    }
  }))
  const stationSign = print(paint(720,136,c=>{
    c.textBaseline='middle'; c.fillStyle='#fffce6'
    c.font='600 80px "PingFang HK", sans-serif'
    c.fillText('尖沙咀站',5,68,316)
    c.font='600 41px sans-serif'
    c.fillText('Tsim Sha Tsui Station',336,77,382)
  }))
  const access = print(label('A1','','#f4f8ef','#345162',158))
  const lift = print(label('升降機','LIFT','#fef7d4','#162435',240))
  const stairs = -0.58
  for (let i=0;i<4;i++) {
    m.box(granite,stairs,0.083+i*0.155,1.155-0.31*i,4.24,0.166,0.31)
    m.box(white,stairs,0.161+i*0.155,1.30-0.31*i,4.24,0.018,0.04)
  }
  m.box('#a19377',stairs,0,1.314,4.26,0.014,0.07)
  m.box(granite,stairs,0.309,-0.43,4.25,0.619,1.01)
  m.box('#292532',0,-1.35,-3.29,5.68,0.09,4.81)
  m.box('#212632',0,0.88,-5.07,5.61,4.49,0.25)
  m.box('#222531',stairs,1.51,-4.61,4.26,3.04,0.19)
  for (let i=0;i<4;i++) {
    m.box('#60636b',stairs,1.85+i*0.137,-4.497,4.26,0.058,0.09)
    m.box('!#fcead4',-2.2+i*1.073,2.9,-4.458,0.86,0.061,0.04)
  }
  m.box(steel,stairs,2.91,-1.42,1.38,0.256,0.138)
  m.box('!#7cd782',stairs,2.91,-1.34,0.96,0.068,0.026)
  for (const x of [-2.67,-1.27,0.12,1.5]) {
    for (const z of [0.163,1.16]) m.pipe(chrome,x,z>1 ? 0.596 : 1.015,z,0.038,0.98)
    m.pipe(chrome,x,1.31,0.54,0.046,1.69,turn+0.458)
    m.box(steel,x,0.304,-2.92,0.145,1.19,4.88,-0.465)
    m.box('#232427',x,0.98,-2.92,0.169,0.083,4.93,-0.465)
    m.add(bulb,dark,x,1.69,-0.72,0.172,0.653,0.57)
  }
  for (let i=0;i<15;i++) {
    const y=0.561-0.127*i, z=-1.053-0.268*i
    m.box(steel,stairs,y,z,4.23,0.181,0.28)
    m.box(i%4 ? silver : '#cab069',stairs,y+0.092,z+0.108,4.23,0.018,0.05)
  }
  m.box(granite,2.15,1.61,-1.97,1.28,3.22,1.09)
  for (const x of [1.889,2.408]) m.box(silver,x,1.31,-1.392,0.496,2.55,0.092)
  m.panel(lift,2.15,2.86,-1.383,1.08,0.484)
  m.box('#373840',2.99,0.29,0.627,2.88,0.58,1.31)
  m.box(granite,2.99,0.967,0.627,2.88,0.776,1.31)
  m.box(white,2.99,1.371,0.61,2.93,0.048,1.36)
  m.box(granite,0,4.37,-5.12,5.83,4.48,0.24)
  for (const x of [-2.83,2.83]) {
    m.box(steel,x,3.44,0,0.23,6.88,0.23)
    m.box(chrome,x,2.17,0.063,0.261,4.34,0.215)
    m.box('#748486',x,1.55,-2.61,0.18,3.1,5.25)
    m.panel(mint,x,4.82,-2.61,5.24,4.03,0,turn)
    for (let j=0;j<=4;j++) m.box(chrome,x,5,-1.29*j,0.065,3.77,0.061)
    for (let j=0;j<4;j++) m.box(white,x,2.1+j*0.115,0.182,0.164,0.029,0.011)
    for (const y of [4.31,6.84]) m.box(steel,x,y,-2.58,0.162,0.168,5.34)
  }
  m.box(steel,0,4.23,0.04,5.83,0.58,0.27)
  m.box(chrome,0,3.99,0.193,5.76,0.125,0.03)
  m.box('#222431',0,3.64,0.08,5.51,0.571,0.19)
  m.panel(roundel,-1.786,3.65,0.186,0.49,0.49)
  m.panel(stationSign,0.147,3.647,0.186,3.265,0.517)
  m.panel(access,2.382,3.67,0.186,0.524,0.396)
  m.panel(mint,0,5.61,0,5.5,2.59)
  m.box(steel,0,6.884,-2.57,5.83,0.137,5.36)
  m.panel(mint,0,6.962,-2.57,5.85,5.44,-turn)
  m.panel(mint,0,4.83,1.11,6.05,2.37,-turn)
  for (let i=0;i<=6;i++) {
    const x=(i-3)*0.904
    m.box(steel,x,4.69,1.099,0.093,0.24,2.32)
    m.box('#d3ded5',x,4.806,1.099,0.115,0.021,2.33)
    m.box('#446065',x,5.605,0.032,0.039,2.586,0.052)
    for (const y of [4.939,6.637]) m.box(chrome,x,y,0.073,0.103,0.058,0.054)
  }
  for (let i=0;i<18;i++) m.box('#b5c9bd',0,4.824,2.28-0.127*i,5.97,0.016,0.026)
  m.pipe(steel,-3.109,1.954,-0.98,0.105,3.91)
  m.box('#1d2d35',-3.109,3.93,-0.98,0.734,0.754,0.163)
  m.panel(roundel,-3.109,3.93,-0.887,0.683,0.693)
  m.panel(roundel,-3.109,3.93,-1.073,0.683,0.693,0,Math.PI)
  // The landing belongs to the ground layer. Only the westward steps rise.
  for (let j=0;j<17;j++) {
    const x=j<4 ? 7.15 : 6.09, z=1.158-j*0.321
    const w=j<4 ? 5.41 : 6.8
    m.box(granite,x,0.076+j*0.146,z,w,0.152,0.325)
    m.box(white,x,0.147+j*0.146,z+0.148,w,0.019,0.03)
  }
  for (const x of [5.06,8.91]) {
    m.pipe(chrome,x,2.108,-1.31,0.073,5.79,turn+0.426)
    for (let i=0;i<5;i++) m.pipe(chrome,x,0.617+i*0.537,1.01-1.18*i,0.059,0.93)
  }
  m.box('#99523f',5.13,1.92,-5.13,4.41,3.84,2.46)
  m.box('#dda787',5.13,3.914,-5.13,4.48,0.15,2.57)
  m.panel(print(label('九 龍 公 園','KOWLOON PARK','#50453e','#f3e5ca')),5.13,3.348,-3.871,2.65,0.773)
  m.box('#c8b9a7',10.21,4.43,-5.1,3.46,8.86,8.52)
  for (let i=0;i<6;i++) m.box('#293e4b',8.441,6.63,-1.6-i*1.07,0.13,2.44,0.78)
  m.box(white,10.21,8.91,-5.11,3.74,0.14,8.84)
  for (const y of [2.69,5.21,8.03]) m.box(white,10.21,y,-0.77,3.54,0.148,0.31)
  for (const x of [9.39,10.23,11.07]) {
    m.box('#324248',x,6.61,-0.805,0.62,2.58,0.11)
    m.box(silver,x-0.351,6.61,-0.733,0.065,2.64,0.16)
    m.box('#aea494',x,3.93,-0.806,0.62,1.54,0.11)
  }
  m.box('#8c4936',10.05,0.69,0.058,3.11,1.38,1.85)
  m.box('#d8c3a8',10.05,1.403,0.056,3.16,0.095,1.914)
  m.pipe('#664a35',10.76,4.78,0.22,0.263,6.68,0,0.112)
  for (let j=0;j<12;j++) {
    const a=j*Math.PI/6
    m.add(bulb,j%2 ? '#5f7738' : '#446333',10.06+1.23*Math.cos(a),1.59,0.096+0.58*Math.sin(a),0.81,0.5,0.61)
    m.add(bulb,j%2 ? '#759544' : '#324e3d',10.42+1.09*Math.sin(a),8.11+(j%3)*0.18,0.23+Math.cos(a),
      0.73,0.28,2.78,0.18+j%3*0.22,a)
  }
  // Peach inset tiles in the station forecourt.
  for (let i=-3;i<=7;i+=2) m.box('#c09980',i,0.003,2.56,0.79,0.006,0.79)
  place(scene,m,'A1 · Tsim Sha Tsui Station',shops,62.12,-5.35,turn)
}

export function haiphong(scene: T.Object3D, art: Art) {
  for (const p of [market, shops]) {
    street(scene,art,p)
    terrain(scene,art,p)
    park(scene,art,p)
  }
  overpass(scene)
  bazaar(scene,art)
  south(scene,art)
  station(scene)
}
