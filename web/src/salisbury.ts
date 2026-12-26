import * as T from 'three'
import { type Art, Module, paint, print, repeated, seeded } from './art'
import { finish, frontGlass, gradient } from './facade'
import { ground } from './walk'

// Local +X is east, local +Z points south to the waterfront. Street sequence,
// compressed dimensions and exterior references are documented in salisbury.md.
const pi = Math.PI, sides = [-1, 1]
const moulding = '#f3ead6', stone = '#d6bea0', shadow = '#675a55', rail = '#454448'
const bronze = '#aa8052', granite = '#9a938d', black = '#1c2833', light = '!#ffe6b7'
const topiary = new T.IcosahedronGeometry(0.5,1)
const arch = new T.TorusGeometry(0.46,0.041,6,18,pi)
const oct = new T.CylinderGeometry(0.5,0.5,1,8).rotateY(pi/8)

function place(m: Module, scene: T.Object3D, name: string, x: number, z: number) {
  m.finish(scene,'Salisbury · '+name,x,z,pi/2).position.y = ground
}
function kit(art: Art) {
  return {
    ivory: finish('#e1d0bb','#fffbe780',1928,32), grey: finish('#a69081','#dbc7a940',41,16),
    pavers: new T.MeshLambertMaterial({map: repeated(art.paving,6,4)}),
    glass: frontGlass('#85a8ba'), lobby: gradient('#704831','#d19a69','#4f2f28'),
    silver: gradient('#364c62','#94bcc7','#263c54'),
  }
}
type Kit = ReturnType<typeof kit>

function nameplate(str: string, color = '#ffe4aa', serif = true) {
  return print(paint(512,72,c => {
    c.fillStyle = color
    c.font = (serif ? 'bold 55px Georgia' : 'bold 56px sans-serif')
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str,256,39,504)
  }))
}

// Draw distant curtains, transoms and partially open blinds in a single sheet.
// Parapets, deep reveals, spandrels and every ground-floor opening use geometry.
function rooms(n: number, levels: number, sill: string, frame: string, seed: number, ribbon=false) {
  const rand = seeded(seed)
  const map = paint(n*32,levels*32,c => {
    c.fillStyle=sill
    c.fillRect(0,0,n*32,levels*32)
    for (let j=0;j<levels;j++) for (let i=0;i<n;i++) {
      const x=i*32, y=j*32, a=ribbon ? 1 : 6, w=32-a*2
      const lit = rand()<0.087
      c.fillStyle='#534e51'
      c.fillRect(x+a-1,y+4,w+2,23)
      c.fillStyle=lit ? '#e0ae75' : ['#344956','#293744','#31424a','#385664'][Math.floor(rand()*4)]
      c.fillRect(x+a,y+5,w,22)
      c.fillStyle=lit ? '#fae4ad' : '#9da6a5'
      c.fillRect(x+a+1,y+6,1+Math.floor(rand()*6),20)
      c.fillRect(x+29-a,y+6,2,20)
      if (rand()<0.54) c.fillRect(x+a,y+6,w,rand()*9)
      c.fillStyle=frame
      c.fillRect(x+15,y+5,2,22)
      c.fillRect(x+a,y+11,w,1)
      c.fillStyle='#00000052'
      c.fillRect(x+a,y+4,w,3)
      c.fillStyle='#ffffff8a'
      c.fillRect(x+a-2,y+27,w+4,2)
    }
  })
  return new T.MeshLambertMaterial({map})
}

function lamp(m: Module, x: number, z: number) {
  m.pipe(rail,x,1.29,z,0.112,2.58)
  m.pipe(rail,x,0.33,z,0.27,0.66)
  m.pipe(bronze,x,2.51,z,0.37,0.16)
  m.add(oct,light,x,2.86,z,0.39,0.61,0.39)
  m.add(oct,rail,x,3.21,z,0.48,0.13,0.48)
  m.pipe(bronze,x,3.35,z,0.091,0.25)
}

function portico(m: Module, k: Kit, x: number, z: number, width: number, count: number) {
  const pitch = width/count
  for (let i=0; i<count; i++) {
    const u = x - width/2 + (i+0.5)*pitch
    const mode = (i + Math.floor(width)) % 5
    m.panel(mode === 3 || mode === 1 ? k.silver : k.lobby,u,2.18,z+0.05,pitch-0.21,4.29)
    for (const s of sides) {
      m.box(bronze,u+s*pitch*0.276,2.19,z+0.33,0.094,4.23,0.12)
      m.box(light,u+s*pitch*0.32,3.57,z+0.43,0.09,0.43,0.11)
      m.box('#c39862',u+s*0.135,1.37,z+0.58,0.051,0.72,0.101)
    }
    if (mode===0 || mode===2) {
      m.box('#492c2b',u,0.44,z+0.39,1.48,0.86,0.45)
      m.box(stone,u,0.92,z+0.39,1.56,0.087,0.51)
      m.add(oct,i%2 ? '#ad7645':'#633a33',u,1.26,z+0.39,0.64,0.55,0.37)
      m.box(bronze,u,1.52,z+0.37,0.26,0.23,0.14)
      m.box('#d8bf91',u,1.73,z+0.41,0.47,0.16,0.15)
    } else if (mode===1) {
      for (const s of sides) {
        m.box('#294244',u+s*0.62,1.19,z+0.35,0.92,2.3,0.09)
        m.box(bronze,u+s*0.62,2.38,z+0.35,1.15,0.07,0.14)
      }
      m.box('#ded5c4',u,0.55,z+0.37,0.56,1.11,0.39)
      m.add(topiary,'#34644e',u,1.35,z+0.37,0.84,0.96,0.42)
    } else if (mode===4) {
      for (let j=0; j<3; j++) {
        m.box('#8a5637',u,0.51+j*0.78,z+0.34,2.31,0.099,0.44)
        for (const s of sides) {
          m.box(s<0 ? '#714032':'#b77f4b',u+0.52*s,0.78+j*0.78,z+0.35,0.69,0.45,0.21)
          m.box(bronze,u+0.52*s,1.04+j*0.78,z+0.35,0.28,0.14,0.073)
        }
      }
    }
    m.box(black,u,2.88,z+0.63,pitch,0.12,0.18)
    m.panel(k.glass,u,2.25,z+0.68,pitch-0.18,4.35)
    m.box(light,u,4.37,z+0.67,pitch-0.48,0.071,0.12)
  }
}

function roundHouse(scene: T.Object3D,k: Kit) {
  const m = new Module()
  m.box(k.pavers,0,0.039,0,21.6,0.078,11.9)
  m.box(k.ivory,0,2.39,-1.41,21.26,4.76,8.21)
  m.box(moulding,0,4.78,-1.28,21.51,0.36,8.91)
  for (let i=0;i<5;i++) {
    const u = -8.35+i*4.18
    m.box('#34434a',u,1.43,2.74,2.67,2.81,0.16)
    m.pipe('#34434a',u,2.82,2.75,2.66,0.16,pi/2)
    m.add(arch,moulding,u,2.81,2.97,2.93,2.9,4)
    for (const s of sides) m.box(moulding,u+s*1.36,1.39,2.95,0.22,2.78,0.32)
    for (let j=-4;j<=4;j++) m.box('#8a7457',u+j*0.26,1.35,2.88,0.073,2.6,0.09)
  }
  for (let i=-14;i<=14;i++) m.pipe(moulding,i*0.74,5.42,2.9,0.14,0.92)
  m.box(moulding,0,5.91,2.9,21.42,0.18,0.27)
  m.box('#33483a',6.08,6.36,-0.61,8.02,2.82,3.62)
  m.panel(nameplate('1881 HERITAGE'),6.08,6.99,1.23,6.37,0.87)
  const u = -3.45
  for (const [d,h,y,c] of [[6.5,0.49,5.12,stone],[5.92,6.38,8.28,'#ebdec2'],
    [6.38,0.46,11.4,moulding],[6.8,0.19,11.7,shadow],[6.93,0.37,11.94,moulding]] as const) {
    m.pipe(c,u,y,-0.95,d,h)
  }
  for (let i=0;i<12;i++) {
    const a = pi*(i+0.5)/6
    const sin=Math.sin(a), cos=Math.cos(a)
    m.box('#47534b',u+2.9*sin,8.39,-0.95+2.9*cos,0.82,2.5,0.16,0,a)
    for (const y of [7.06,9.72]) m.box(stone,u+3*sin,y,-0.95+3*cos,1.07,0.19,0.32,0,a)
    m.pipe(rail,u+3.18*sin,12.62,-0.95+3.18*cos,0.072,1.03)
  }
  m.add(new T.TorusGeometry(3.16,0.055,6,24),rail,u,13.14,-0.95,1,1,1,pi/2)
  m.pipe(rail,u,15.49,-0.95,0.141,7.05)
  m.add(new T.SphereGeometry(0.5,16,9),'#292d31',u,17.28,-0.95,1.37,1.37,1.37)
  for (const s of sides) lamp(m,s*9.76,4.52)
  place(m,scene,'1881 · Round House',213.56,-18.28)
}

function ymca(scene: T.Object3D,k: Kit) {
  const m = new Module(), wall = rooms(12,9,'#b3a394','#9da19c',41)
  m.box(k.grey,0,14.82,-2,39.4,29.62,22.21)
  m.panel(wall,0,17.91,9.14,38.89,22.91)
  for (const s of sides) {
    m.panel(wall,s*19.75,17.91,-2,21.83,22.91,0,s*pi/2)
    m.box(granite,s*9.37,18.17,9.43,1.27,23.6,0.85)
    m.box('#786b62',s*9.37,18.17,9.91,0.73,23.6,0.28)
    m.box(k.grey,s*11.7,4.78,10.68,15.97,9.54,3.17)
    portico(m,k,s*11.7,12.29,15.92,4)
    for (let i=0;i<5;i++) m.box(stone,s*(4.1+i*3.83),2.61,13.18,0.51,5.22,1.18)
    m.box(stone,s*11.7,5.28,13.07,16.16,0.42,2.33)
  }
  // Projecting rounded glass bay between the two masonry wings.
  for (let i=-5;i<=5;i++) {
    const a=i*0.22, x=6.4*Math.sin(a), z=8.02+6.4*Math.cos(a)
    m.panel(k.silver,x,18.39,z,1.49,24.11,0,a)
    m.box('#c9cfd1',x,18.4,z,0.073,24.28,0.198,0,a)
    for (let j=0;j<=9;j++) m.box(j===9 ? stone : '#61767b',x,6.45+j*2.66,z,
      1.48,j===9 ? 0.48 : 0.18,0.34,0,a)
  }
  portico(m,k,0,9.13,7.21,3)
  m.box('#394952',0,4.92,11.86,10.72,0.54,5.6)
  m.box('#404e58',0,5.86,14.53,10.51,1.42,0.35)
  m.panel(nameplate('THE SALISBURY'),0,5.89,14.73,8.65,1.22)
  m.panel(nameplate('YMCA','#ffdfbf',false),-13.1,7.48,12.35,6.32,1.62)
  m.box(stone,0,29.77,-1.84,39.78,0.33,22.83)
  for (let j=0;j<7;j++) m.box('#6e7878',j*3.96-11.87,30.81,-6.93,3.28,1.84,6.61)
  place(m,scene,'The Salisbury · YMCA',202,-53)
}

function peninsula(scene: T.Object3D,k: Kit) {
  const m = new Module(), rand = seeded(1928)
  m.box(k.pavers,0,0.033,0,54.97,0.061,33.43)
  m.box(k.ivory,0,12.19,-8.06,54.42,24.38,15.48)
  const facade = (x: number, z: number, width: number, n: number, yaw = 0, entry = false) => {
    const f = new Module(), pitch = width/n
    const panes = rooms(n*2,6,'#dfd2bf','#d6cbb6',233+n)
    f.panel(panes,0,14.51,0.072,width,16.72)
    portico(f,k,0,0.05,width,n)
    for (const [y,h,d] of [[5.72,0.48,0.89],[6.12,0.21,0.67],[9.02,0.18,0.42],
      [19.94,0.22,0.56],[22.91,0.33,0.9],[23.2,0.18,1.14],[24.24,0.31,0.89]]) {
      f.box(moulding,0,y,0.31,width+0.28,h,d)
    }
    for (let i=0; i<=n; i++) {
      const u = -width/2 + i*pitch
      f.box(stone,u,2.79,0.53,0.62,5.58,1.08)
      f.box(moulding,u,0.49,0.68,0.78,0.98,1.06)
      f.box(moulding,u,5.26,0.69,0.85,0.48,1.22)
      f.box('#e2d2ba',u,13.14,0.24,0.48,13.64,0.42)
      f.box(moulding,u,13.14,0.51,0.31,13.66,0.214)
      for (const y of [6.65,19.42,22.6,23.66]) f.box(moulding,u,y,0.36,0.78,0.36,0.7)
      f.add(oct,moulding,u,24.71,0.17,0.46,0.68,0.46)
      if(i===n) continue
      const c = u+pitch/2
      f.add(arch,moulding,c,3.48,0.89,pitch-0.24,3.88,3.2)
      f.box(moulding,c,5.18,1.06,0.39,0.62,0.55)
      // Alternating dark blue and off-white lobby awnings.
      for (let j=0; j<11; j++) {
        const awning = j%2 ? '#344554' : '#e1d9be'
        f.box(awning,u+0.38+(j+0.5)*(pitch-0.76)/11,3.74,1.04,(pitch-0.76)/11,0.13,1.42,0.311)
      }
      f.box('#333841',c,3.46,1.71,pitch-0.76,0.19,0.1)
      for (const y of [6.41,17.36,23.38]) {
        f.box(moulding,c,y,0.41,pitch-0.38,0.18,0.72)
        f.box(y>23 ? stone : rail,c,y+0.61,0.72,pitch-0.35,0.083,0.092)
        for (let j=1; j<=7; j++) f.box(y>23 ? stone : rail,u+j*pitch/8,y+0.34,0.72,
          y>23 ? 0.12 : 0.043,0.59,0.044)
      }
      if (entry && Math.abs(c)<6.4) {
        f.box('#bea46f',c,2.09,0.84,2.83,4.02,0.12)
        f.box('#523627',c,2.02,0.93,2.54,3.87,0.093)
        for (const s of sides) f.box(k.lobby,c+s*0.62,2.17,1.01,1.01,2.94,0.05)
      }
    }
    f.finish(m.root,'The Peninsula · arcade',x,z,yaw)
  }
  facade(0,-0.26,25.41,5,0,true)
  for (const s of sides) {
    m.box(k.ivory,s*19.94,12.16,6.41,14.62,24.32,13.56)
    facade(s*19.94,13.19,14.56,3)
    facade(s*12.57,6.55,13.29,3,-s*pi/2)
    facade(s*27.28,-1.29,28.82,6,s*pi/2)
    m.box(moulding,s*19.94,24.47,6.42,14.72,0.26,13.73)
    for (const u of [-4,4]) {
      m.box(stone,s*19.94+u,25.05,3.73,1.36,1.21,1.56)
      m.box(granite,s*19.94+u,25.69,3.73,1.65,0.11,1.85)
    }
  }
  // Tower behind the original court. Set back mechanical crown and twin pads.
  const tower = rooms(13,14,'#c7c5b9','#cecfc7',1994,true)
  m.box('#d7d3c4',0,42.2,-8.17,29.27,36.01,13.79)
  for (const s of sides) {
    m.panel(tower,0,42.23,-8.17+s*6.93,28.75,35.66,0,s>0?0:pi)
    m.panel(tower,s*14.68,42.23,-8.17,13.5,35.66,0,s*pi/2)
    for (let j=0; j<=13; j++) m.box('#eee4cc',-14.33+j*2.205,42.23,-8.17+s*7.03,0.14,35.96,0.28)
    m.box(stone,s*13.82,42.14,-8.17,1.19,37.04,14.6)
    m.box('#b5b2a7',s*7.1,61.4,-8.17,12.19,2.45,10.22)
    m.pipe('#7c8886',s*7.1,62.78,-8.17,11.57,0.29)
    m.add(new T.TorusGeometry(3.68,0.093,5,32),chalkWhite,s*7.1,62.97,-8.17,1,1,1,pi/2)
    for(const a of sides) m.box(chalkWhite,s*7.1+a*1.25,62.96,-8.17,0.33,0.037,3.98)
    m.box(chalkWhite,s*7.1,62.96,-8.17,2.5,0.037,0.32)
  }
  m.box(moulding,0,60.2,-8.17,30.41,0.7,14.65)
  m.box('#544536',0,23.98,0.72,13.94,1.84,0.26)
  m.panel(nameplate('THE PENINSULA'),0,23.98,0.914,12.71,1.65)
  // Projecting porte-cochère. Glazed roof, hanging lanterns and fluted columns.
  m.box('#47606a',0,5.26,4.38,14.54,0.38,7.46)
  for (let i=-9;i<=9;i++) m.box(bronze,i*0.8,5.52,4.36,0.117,0.14,7.61)
  m.box('#ae894f',0,5.22,8.08,14.89,0.42,0.22)
  m.box('#3b473c',0,4.87,8.11,14.76,0.38,0.14)
  m.panel(nameplate('THE PENINSULA'),0,5.09,8.23,6.41,0.79)
  for (const s of sides) {
    for(const z of [2.34,7.21]) {
      m.pipe(bronze,s*6.48,2.51,z,0.32,5.02)
      m.pipe(rail,s*6.48,0.59,z,0.56,1.18)
      m.pipe(stone,s*6.48,4.93,z,0.67,0.45)
      m.pipe(light,s*5.83,4.18,z,0.32,0.61)
      m.pipe(rail,s*5.83,4.79,z,0.082,0.63)
    }
    lamp(m,s*8.58,10.4)
    m.box(stone,s*10.27,0.3,7.79,1.77,0.61,10.62)
    for (let i=0;i<14;i++) m.add(topiary,rand()<0.5 ? '#476b45':'#588248',s*10.27,
      1.04+rand()*0.26,3.21+i*0.704,1.42,1.39,1.4)
  }
  for (const [d,h,y,col] of [[6.23,0.21,0.16,granite],[5.67,0.52,0.46,stone],
    [5.26,0.088,0.76,'#71b2c0'],[1.18,1.02,1.19,moulding],[2.78,0.21,1.72,stone],
    [0.37,0.77,2.11,'#b0d8d5']] as const) m.pipe(col,0,y,12.63,d,h)
  for (let i=0;i<15;i++) m.pipe('#a2d2d5',1.31*Math.cos(i*2*pi/15),1.24,
    12.63+1.31*Math.sin(i*2*pi/15),0.041,1)
  place(m,scene,'The Peninsula Hong Kong',202.56,-107)
}
const chalkWhite = '#f2efe6'

function sheraton(scene: T.Object3D,k: Kit) {
  const m = new Module()
  const bands = rooms(18,10,'#cabfb1','#b5af9d',20,true)
  m.box('#cdc7bc',0,19.56,-2.43,43.23,38.98,24.49)
  m.box('#3e4448',0,4.83,11.54,43.49,9.55,3.62)
  portico(m,k,0,13.38,42.56,11)
  const ends = new Module()
  portico(ends,k,0,0.03,26.78,7)
  ends.box('#634b38',0,6.94,0.11,26.82,4.76,0.37)
  for (let j=-18; j<=18; j++) ends.box('#a58a68',0.712*j,6.89,0.36,0.132,4.38,0.34)
  ends.box(bronze,0,4.71,0.63,26.86,0.36,1.38)
  ends.box('#46392f',0,6.93,0.59,10.78,2.11,0.27)
  ends.panel(nameplate('SHERATON'),0,6.99,0.76,8.64,1.57)
  ends.finish(m.root,'Nathan Road · west arcade',-21.77,0,-pi/2)
  for (let i=0; i<=11; i++) {
    const x = -21.27+3.868*i
    m.box('#a2886a',x,4.68,14.14,0.38,9.36,0.8)
    m.box('#d9be92',x,3.05,14.56,0.13,6.08,0.14)
  }
  m.box('#968166',0,4.7,14.86,43.49,0.41,2)
  m.box('#5f5044',0,7.06,13.72,43.52,4.29,1.41)
  for (let i=-29;i<=29;i++) m.box('#a8865b',i*0.73,7.06,14.52,0.122,3.97,0.39)
  m.box('#433d39',0,7.12,14.92,19.65,2.74,0.35)
  m.panel(nameplate('SHERATON'),0,7.18,15.13,14.69,2.17)
  for (const s of sides) {
    m.panel(bands,0,24.33,-2.43+s*12.27,42.99,28.96,0,s<0?pi:0)
    m.panel(bands,s*21.66,24.33,-2.43,24.28,28.96,0,s*pi/2)
    for (let i=0;i<11;i++) {
      const y = 9.84+2.91*i
      m.box(chalkWhite,0,y,-2.43+s*12.37,43.96,0.52,0.85)
      m.box(chalkWhite,s*21.81,y,-2.45,0.82,0.52,24.12)
    }
    m.box('#c9b8a4',s*16.09,24.52,10.09,1.27,30.42,1.62)
  }
  m.box('#adb5ad',0,39.51,-2.43,44.15,0.7,25.98)
  m.box('#637987',-1,41.11,-2.32,30.57,2.88,17.35)
  m.box(chalkWhite,-1,42.57,-2.32,31.2,0.34,18.01)
  for (let i=0; i<7;i++) m.pipe(granite,16.71,40.24,-9.31+i*2.12,1.74,0.92)
  place(m,scene,'Sheraton Hong Kong Hotel & Towers',203,-182.9)
}

function nathan(scene:T.Object3D,art: Art,k: Kit) {
  const m = new Module()
  const road = new T.MeshLambertMaterial({map: repeated(art.asphalt,6,12)})
  m.box(road,0,-0.25,0,13.82,0.062,35)
  for (const s of sides) {
    m.box(k.pavers,s*8.61,-0.111,0,3.42,0.22,35)
    m.box(granite,s*6.92,-0.113,0,0.24,0.234,35)
    for (const x of [0.13,6.51,6.29]) m.box(x>5?'#d7aa4e':'#e7dfc9',s*x,-0.209,0,0.085,0.022,34.91)
    for (let j=-4;j<=4;j++) m.box('#e7dfc9',3.41*s,-0.208,j*3.7,0.119,0.022,1.71)
  }
  place(m,scene,'Nathan Road · surface',202.7,-147.5)
}

function middleRoad(scene:T.Object3D, k:Kit) {
  const m = new Module()
  m.box(k.pavers,0,-0.048,0,56.9,0.091,34.27)
  // Older office and hotel returns, separated by the service lane. Curtain
  // variation is sampled once in the texture, not instanced per window.
  for (const [x,z,w,d,h,n,f] of [[-19.5,-3,14,21,26,6,8],[-6.9,-6,10.85,18,20,4,6],
    [14.4,-4,23.8,23,44,9,14]]) {
    const newer = x>0
    const panes = rooms(n,f,newer?'#705e54':'#a79b8c',newer?'#a77b57':'#b8b3a6',n*7,true)
    m.box(newer ? '#64544d' : '#b5a090',x,h/2,z,w,h,d)
    for (const s of sides) {
      m.panel(panes,x+s*(w/2+0.024),h/2+2,z,d,h-4,0,s*pi/2)
      m.panel(panes,x,h/2+2,z+s*(d/2+0.021),w,h-4,0,s<0?pi:0)
    }
    for (let j=0; j<=n; j++) m.box(newer ? bronze : stone,x-w/2+w*j/n,h/2+2,
      z+d/2+0.19,0.19,h-4,0.42)
    m.box('#554b46',x,4.21,z+d/2+0.57,w+0.12,0.3,1.48)
    m.panel(k.silver,x,2.05,z+d/2+0.23,w,4.1)
    for (let j=0; j<=n; j++) {
      m.box('#373f46',x-w/2+w*j/n,2.05,z+d/2+0.36,0.14,4.1,0.21)
      if (j<n) m.box(light,x-w/2+w*(j+0.5)/n,3.81,z+d/2+0.35,1.24,0.061,0.12)
    }
    m.box(rail,x,3.16,z+d/2+0.32,w,0.128,0.12)
    m.box('#273245',x,1.51,z+d/2+0.42,3.09,3.03,0.23)
    for (const s of sides) m.box(bronze,x+s*0.18,1.49,z+d/2+0.61,0.077,0.83,0.113)
    m.box('#93938b',x,h+0.73,z-1.21,w*0.75,1.46,d*0.6)
    if (!newer) for (let j=0; j<5; j++) {
      m.box('#c2bcb0',x-w/2+1.17,6+j*2.87,z+d/2+0.35,1.13,0.67,0.61)
      m.pipe('#525563',x-w/2+1.26,6+j*2.87,z+d/2+0.68,0.45,0.089,pi/2)
    }
  }
  for (let i=0;i<2;i++) {
    const x = i ? -9 : 17.8
    m.box('#848487',x,0.38,12.46,13,0.78,3.78)
    for (let j=0; j<12; j++) m.add(topiary,j%2 ? '#496a48' : '#557846',x-5.61+j*1.03,
      1.21+0.18*Math.sin(j),12.46,1.87,2,2.72)
  }
  place(m,scene,'Middle Road · boundary',202.5,-235)
}

function signalHill(scene:T.Object3D) {
  const m = new Module(), rand = seeded(1907)
  m.add(new T.SphereGeometry(0.5,24,10,0,2*pi,0,pi/2),'#486b49',0,0,0,47,22.8,31)
  for (let i=0; i<68; i++) {
    const a=i*2.4, r=Math.sqrt(0.13+rand()*0.83)
    m.add(topiary,['#496e40','#567842','#375d48','#819256'][i%4],
      21.8*Math.cos(a)*r,11.4*Math.sqrt(1-r*r),14.12*Math.sin(a)*r,3.6+rand()*2.64,4.93,4.97)
  }
  m.box('#a54c3b',0,17.79,0,5.82,13.98,5.82)
  for (const y of [11.68,16.48,21.02,24.84]) m.box(stone,0,y,0,6.43,0.52,6.43)
  for (const s of sides) for (const t of sides) m.box(stone,s*2.71,17.9,t*2.71,0.61,13.77,0.61)
  for(let i=0;i<4;i++) {
    const f = new Module()
    for (const y of [14,18.64,22.94]) {
      f.box(darkPane,0,y,2.96,1.51,1.72,0.113)
      f.pipe(darkPane,0,y+0.79,2.96,1.51,0.124,pi/2)
      f.add(arch,moulding,0,y+0.79,3.04,1.83,1.86,2.1)
      for (const s of sides) f.box(stone,s*0.83,y,3.03,0.19,1.69,0.19)
    }
    f.finish(m.root,'Signal Tower · opening',0,0,i*pi/2)
  }
  m.add(oct,moulding,0,25.59,0,5.54,1.08,5.54)
  m.add(new T.SphereGeometry(0.5,16,6,0,pi*2,0,pi/2),'#66574d',0,26.03,0,4.93,3.1,4.93)
  m.pipe(rail,0,28.53,0,0.096,2.31)
  m.box('#8d8573',0,0.69,15.68,46.6,1.39,0.67)
  for (let i=-8; i<=8; i++) m.box(stone,i*2.87,1.03,15.68,0.43,2.06,0.84)
  place(m,scene,'Signal Hill · view',202.1,-289.78)
}
const darkPane = '#3b3c3c'

export function salisbury(scene: T.Object3D, art: Art) {
  const k = kit(art)
  roundHouse(scene,k)
  ymca(scene,k)
  peninsula(scene,k)
  nathan(scene,art,k)
  sheraton(scene,k)
  middleRoad(scene,k)
  signalHill(scene)
}
