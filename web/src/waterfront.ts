import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { ground } from './walk'

// Local X runs east, Z towards the harbour. Each landmark is independently
// cullable, including its signs, shadows, roof and forecourt. All lengths are
// game metres. See references/blocks/tst-canton-demo/waterfront.md.
const pi = Math.PI, sides = [-1,1], chalk = '#f1e7d2', sand = '#c5ae96'
const metal = '#43505b', brass = '#c49461', dark = '#23333d', jade = '#0a6657'
const octagon = new T.CylinderGeometry(0.5, 0.5, 1, 8).rotateY(pi/8)
const vault = new T.SphereGeometry(0.5, 32, 14, 0, 2*pi, 0, pi/2)
const shrub = new T.IcosahedronGeometry(0.5)
const hoop = new T.TorusGeometry(0.46, 0.04, 6, 36)
const arch = new T.TorusGeometry(0.45, 0.05, 6, 24, pi)
type XYZ = [number, number, number]

function place(m: Module, scene: T.Object3D, name: string, x: number, z: number) {
  const root = m.finish(scene, name, x, z, pi/2)
  root.position.y = ground
  return root
}
function sign(m: Module, text: string, en: string, x: number, y: number, z: number, w: number,
  ink = chalk, back = dark, yaw = z < 0 ? pi : 0) {
  m.panel(print(label(text, en, ink, back, 640)), x, y, z, w, w*0.195, 0, yaw)
}
function tiles(cols: number, rows: number, palette: string[], bond = false) {
  const rand = seeded(1931)
  const map = paint(cols*8, rows*5, c => {
    c.fillStyle = palette[0]
    c.fillRect(0, 0, cols*8, rows*5)
    for (let j=0; j<rows; j++) for (let i=-1; i<cols; i++) {
      c.fillStyle = palette[1+Math.floor(rand()*(palette.length-1))]
      c.fillRect(i*8 + (bond && j%2 ? 4 : 0), j*5, 7, 4)
    }
  })
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide })
}

// A strip of four-corner surfaces with proportional mapping along each course.
function skin(m: Module, material: T.Material, panels: XYZ[][], width = 1) {
  const vertices: number[] = [], uv: number[] = []
  panels.forEach((panel, i) => {
    for (const j of [0,1,2,0,2,3]) {
      vertices.push(...panel[j])
      uv.push((i + Number(j===1 || j===2))/width, Number(j>=2))
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  m.add(g, material, 0,0,0,1,1,1)
}
function windows(m: Module, x: number, y: number, z: number, width: number, height: number,
  count: number, edge = metal, side = Math.sign(z)) {
  const pitch = width / count
  const colors = ['#314d5e','#355a69','#3b5a68','#486978','#31515b']
  m.box(dark, x, y, z, width, height, 0.28)
  for (let i=0; i<count; i++) {
    const u = x - width/2 + (i+0.5)*pitch
    m.box(colors[(i*7+Math.floor(i/4))%5], u, y, z+side*0.15, pitch-0.073, height-0.16, 0.08)
    m.box(edge, u-pitch/2, y, z+side*0.2, 0.087, height, 0.12)
    m.box(i%5===0 ? '!#f4d2a1' : '#7296a1', u, y+height*0.33, z+side*0.2, pitch-0.12, 0.075, 0.06)
    if (i%7===2) m.box(brass, u+0.18, y-0.33, z+side*0.24, 0.058, 0.79, 0.09)
  }
  for (const h of [-0.5,0.21,0.5]) m.box(edge, x, y+h*height, z+side*0.22, width, 0.097, 0.14)
}
function bench(m: Module, x: number, z: number) {
  for (const s of sides) m.box(metal, x+s*0.88, 0.22, z, 0.112, 0.44, 0.58)
  for (let i=-2; i<=2; i++) {
    m.box(i%2 ? '#a35f40' : '#ba8055', x, 0.46, z+i*0.127, 2.48, 0.092, 0.11)
  }
}
// Folded leaflets share one instanced geometry. The spine arcs up before
// dropping past the trunk, so the silhouette holds up from the upper deck.
function palmLeaf(){
  const vertices:number[]=[]
  const point=(t:number,side=0)=>{
    const w=.43*Math.sin(Math.PI*t)**.64
    return [w*side,2.18*t-3.07*t*t-.37*w*Math.abs(side),2.52*t]
  }
  for(let i=0;i<11;i++)for(const side of sides){
    const a=point(i/11),b=point((i+1)/11)
    const c=point((i+1)/11,side),d=point((i+.17)/11,side)
    vertices.push(...a,...b,...c,...a,...c,...d,...a,...c,...b,...a,...d,...c)
  }
  const leaf=new T.BufferGeometry()
  leaf.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  leaf.computeVertexNormals()
  return leaf
}
const frond=palmLeaf()
function palm(m: Module, x: number, z: number, h: number) {
  m.pipe('#8b674c', x, h/2, z, 0.31, h)
  for (let i=0; i<18; i++) {
    const a=i*2.4+z*.33
    if(i<9)m.pipe('#624934', x, h-.42-i*.18, z, .35, .059)
    m.add(frond,['#638356','#547d49','#3d664e','#7a9647'][i%4],x,h-.018*i,z,
      .95,.93,.75+.28*i/17,-.82+i*.057,a,.08*Math.sin(i))
  }
  m.pipe(sand, x, 0.23, z, 1.54, 0.46)
  m.pipe('#55734a', x, 0.49, z, 1.42, 0.15)
}

function tower(scene: T.Object3D, art: Art) {
  const m = new Module()
  const brick = tiles(19, 142, ['#9b5c4b','#bc5642','#b75542','#ca624a','#b64b39'], true)
  const stone = '#c2b8a9'
  // Baked falloff on the base and the clock cornice. Warm pools are
  // projected onto the paving, never onto the moving passengers.
  brick.emissiveMap=paint(96,256,c=>{
    const wash=c.createLinearGradient(0,0,0,256)
    for(const [t,tone] of [[0,'#dfad81'],[.18,'#ffc89a'],[.28,'#985e42'],[.62,'#622b1d'],[.89,'#cd845a'],[1,'#ffc584']] as const)
      wash.addColorStop(t,tone)
    c.fillStyle=wash
    c.fillRect(0,0,96,256)
  })
  brick.emissive.set('#ffd4ab')
  const spill=new T.MeshBasicMaterial({map:paint(96,96,c=>{
    const light=c.createRadialGradient(48,48,0,48,48,48)
    light.addColorStop(0,'#ffbd71')
    light.addColorStop(.46,'#ffb35666')
    light.addColorStop(1,'#ffae4800')
    c.fillStyle=light
    c.fillRect(0,0,96,96)
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const lamps=new T.MeshBasicMaterial()
  const shutters=new T.MeshLambertMaterial({color:'#2e4049',emissive:'#ffad4a'})
  const hands:T.Group[]=[]
  m.box(brick, 0, 14.4, 0, 6.43, 28.8, 6.43)
  for (const [y,h,d] of [[0.16,0.32,8.28],[0.51,0.38,7.8],[1.53,1.66,7.14],[2.45,0.21,7.34],
    [6.64,0.26,7],[7.02,0.41,7.31],[7.44,0.28,7.58],[22.82,0.23,7],[23.2,0.38,7.35],
    [28.24,0.31,7.07],[28.58,0.35,7.44],[28.89,0.27,7.89],[29.24,0.46,7.32]]) {
    m.box(y%1>0.5 ? chalk : stone, 0, y, 0, d, h, d)
  }
  for (const a of sides) for (const b of sides) {
    m.box(stone, 2.98*a, 15.19, 2.98*b, 0.74, 25.78, 0.74)
    for (let i=0; i<32; i++) m.box(i%2 ? '#ded4bf' : '#d0c3b1',
      2.93*a, 2.84+i*0.798, 2.93*b, i%2 ? 1.16 : 0.92, 0.755, i%2 ? 0.92 : 1.16)
  }
  const dial = print(paint(256,256,c => {
    c.fillStyle = '#faf2d8'
    c.beginPath(); c.arc(128,128,127,0,2*pi); c.fill()
    c.translate(128,128)
    c.fillStyle = '#292733'
    for (let i=0; i<60; i++) {
      c.rotate(pi/30)
      if (i%5) c.fillRect(-1.4,-120,2.8,8)
      else c.fillRect(-4.5,-120,9,24)
    }
  }))
  for (let i=0; i<4; i++) {
    const f = new Module()
    for (const y of [4,10.42,15.25,20.08]) {
      f.box('#51443b', 0, y, 3.25, 1.77, 2.8, 0.2)
      for (const s of sides) {
        f.box(chalk, s*1.01, y, 3.35, 0.26, 3.08, 0.43)
        f.box(shutters, s*0.392, y, 3.37, 0.708, 2.53, 0.07)
        f.box(stone, s*0.61, y+1.82, 3.45, 1.43, 0.18, 0.45, 0,0,-0.37*s)
        f.box(chalk, 0, y+s*1.46, 3.42, 2.54, 0.21, 0.58)
      }
      for (let j=-2; j<3; j++) f.box('#8b806c', 0, y+j*0.48, 3.44, 1.6, 0.049, 0.087)
    }
    for(const u of [-2.38,2.38]){
      f.box(metal,u,.44,3.865,.46,.32,.41)
      f.box(lamps,u,.63,3.85,.33,.122,.29)
      f.box(lamps,u,7.64,3.52,.46,.087,.24)
      f.panel(spill,u,.038,4.03,6.06,6.93,-pi/2)
    }
    f.add(hoop, chalk, 0,25.79,3.29,4.74,4.74,4.74)
    f.add(hoop, metal, 0,25.79,3.38,4.15,4.15,2.15)
    f.panel(dial, 0,25.79,3.41,3.93,3.93)
    for (let j=-4; j<=4; j++) f.box(stone, j*0.68,28.021,3.37,0.29,0.26,0.31)
    // Rotate each hand around its own hub in the local dial plane.
    for(const [length,width,depth] of [[1.13,.145,3.43],[1.63,.086,3.46]]){
      const needle=new Module()
      needle.box('#241e2b',0,length/2-.14,0,width,length+.28,.036)
      hands.push(needle.finish(f.root,'KCR · hand',0,depth).translateY(25.79))
    }
    f.finish(m.root, 'Clock face ' + i, 0,0,i*pi/2)
  }
  for (const [y,h,d] of [[29.75,0.64,6.4],[33.53,0.68,6.46],[34.11,0.51,5.55]]) {
    m.add(octagon, chalk, 0,y,0,d,h,d)
  }
  for (let i=0; i<8; i++) {
    const a = i*pi/4, b = a+pi/8
    m.pipe(stone, 2.68*Math.sin(b),31.66,2.68*Math.cos(b),0.435,3.34)
    m.add(arch, chalk, 2.46*Math.sin(a),32.36,2.46*Math.cos(a),2.16,2.16,3.1,0,a)
    m.box('#797164', 2.611*Math.sin(a),29.72,2.611*Math.cos(a),0.35,0.35,0.72,0,a,pi/4)
  }
  m.add(vault, '#7c8879', 0,34.32,0,5.47,3.83,5.47)
  m.pipe(stone, 0,36.39,0,0.82,0.64)
  m.pipe(metal, 0,39.23,0,0.106,5.8)
  for (const s of sides) m.pipe(metal, s*0.22,38.1,0,0.056,3.74,0,0.106*s)
  place(m,scene,'KCR · Clock Tower',271,14)

  const p = new Module()
  p.box(new T.MeshLambertMaterial({ map: repeated(art.paving,3,9) }),0,0.044,0,15.9,0.087,32.6)
  p.box(stone,0,0.16,0,5.7,0.32,25)
  p.box('#51888b',0,0.345,0,5.25,0.06,24.5)
  for (let i=0; i<24; i++) p.box(i%2 ? '#77a7a7':'#6999a0', Math.sin(i)*1.34,
    0.382, i-11.5, 0.67+i%4*0.35, 0.01, 0.048)
  for (const s of sides) {
    for (let j=-2; j<=2; j++) palm(p,s*5.42,j*6.1,6.4 + (j+2)%3*0.61)
    for(let j=-2;j<2;j++){
      const z=j*6.1+3.06
      bench(p,s*5.29,z)
      p.box(lamps,s*2.78,.32,z, .09,.08,1.84)
      p.pipe(metal,s*3.62,.47,z,.18,.87)
      p.pipe(lamps,s*3.62,.98,z,.162,.19)
      p.panel(spill,s*3.62,.12,z,4.6,5.36,-pi/2)
    }
  }
  place(p,scene,'Clock Tower · pool',264,27.5)
  const edge=new Module()
  for(const z of [11.6,25.2,38.8]){
    edge.pipe(metal,295.48,.32,z,.31,.64)
    edge.pipe(metal,295.48,2,z,.125,3.48)
    edge.pipe(brass,295.48,3.58,z,.34,.12)
    edge.pipe(lamps,295.48,3.92,z,.36,.62)
    edge.pipe(metal,295.48,4.26,z,.57,.12)
    edge.panel(spill,293.69,.26,z,9.13,9.4,-pi/2)
    edge.panel(spill,295.22,3.92,z,1.93,2.23,0,-pi/2)
  }
  edge.finish(scene,'Harbour · promenade rail lights')
  return (hour:number,dusk:number)=>{
    lamps.color.set('#ffdec0').multiplyScalar(.33+dusk*1.04)
    spill.opacity=.82*dusk
    brick.emissiveIntensity=.58*dusk
    shutters.emissiveIntensity=.38*dusk
    for(const [i,hand] of hands.entries())hand.rotation.z=-2*pi*hour/(i%2?1:12)
  }
}

function culture(scene: T.Object3D) {
  const m = new Module()
  const shell = tiles(152,96,['#c89985','#d9ad99','#deb3a1','#d5ab97','#e1b9a5'])
  const roof = new T.MeshLambertMaterial({ color:'#b18c7a', side:T.DoubleSide })
  const cream = '#efd0b5', rose = '#c58c73'
  // Swept, largely blind auditorium walls meet a shallow central valley.
  const sections = 48
  const profile = (i: number, side: number): XYZ => {
    const r = (i/sections)*2-1
    return [r*36.4, 14.8 + 14*r*r + 1.84*r*side, side*(12.69-3.2*r*r)]
  }
  const top: XYZ[][] = []
  for (const side of sides) {
    const wall: XYZ[][] = []
    for (let i=0; i<sections; i++) {
      const a = profile(i,side), b = profile(i+1,side)
      const foot = (p:XYZ): XYZ => [p[0]*0.979,5.4,p[2]*0.83]
      wall.push([foot(a),foot(b),b,a])
      const u = (a[0]+b[0])/2, v = (a[2]+b[2])/2, h = (a[1]+b[1])/2
      m.box(cream,u,h+0.13,v,Math.hypot(b[0]-a[0],b[1]-a[1])+0.1,0.42,0.47,
        0,0,Math.atan2(b[1]-a[1],b[0]-a[0]))
      if (side > 0) top.push([a,b,profile(i+1,-1),profile(i,-1)])
      if (i%6===2) {
        const d = a[1]-5.42
        m.box(rose, a[0]*0.99,d/2+5.44,a[2]*0.921,0.15,d,0.24,
          Math.atan2(a[2]*0.17,d),0,-Math.atan2(a[0]*0.02,d))
      }
    }
    skin(m,shell,wall,sections)
    const a = profile(side>0 ? sections:0,1), b = profile(side>0 ? sections:0,-1)
    skin(m,shell,[[[a[0]*0.979,5.4,a[2]*0.83],[b[0]*0.979,5.4,b[2]*0.83],b,a]])
    for (let i=0; i<3; i++) windows(m,(i-1)*22.8,2.56,side*8.5,22.8,4.52,12,brass)
    // Twin series of inclined piers under the tiled soffit.
    for (let j=-5; j<=5; j++) {
      const x = j*6.34
      m.box(cream,x,2.66,side*11.25,0.86,5.93,1.4,side*0.42)
      m.box(rose,x,2.69,side*9.68,0.57,5.53,0.64,-side*0.242)
      m.box('!#ffdf9e',x+1.25,4.95,side*11.25,1.46,0.045,0.42)
    }
    m.box(cream,0,5.54,side*12.41,72.8,0.86,1.04)
    m.box('#845f58',0,5.36,side*13.05,72.8,0.146,0.33)
    for (let i=0; i<3; i++) {
      const x = side*(16+i*4.5)
      m.pipe(metal,x,3.97,side*14.95,0.08,7.94)
      m.box(['#6e627b','#ad514b','#97755a'][i],x+0.52,6.12,side*14.95,1,3.12,0.067)
      m.box(chalk,x+0.52,6.28,side*14.95,0.49,0.51,0.09,0,0,pi/4)
    }
    for (const x of [-12.4,11.9]) {
      bench(m,x,13.99*side)
      m.box('#6d564b',x+2.05,1.21,13.64*side,0.93,2.42,0.2)
      m.box('#be7255',x+2.05,1.41,13.77*side,0.81,1.83,0.08)
      for (let j=0; j<4; j++) m.box('#fbd8a5',x+1.83+j*0.142,1.45,13.83*side,
         0.086,1.32-j*0.23,0.038,0,0,-0.12)
    }
    sign(m,'香港文化中心','HONG KONG CULTURAL CENTRE',0,5.86,side*13.27,9.25,chalk,'#825543')
    for (const x of [-36.75,36.75]) {
      m.box(cream,x,3.72,side*4.05,2.97,7.44,7.9)
      for (let i=0; i<5; i++) m.box(sand,x,7.48-i*0.2,side*(8.2+i*0.29),2.98,0.21,0.32)
    }
  }
  skin(m,roof,top)
  m.box('#5b4238',0,2.55,0,69,5.1,16.91)
  m.box('#cf9882',0,5.4,0,72.8,0.86,25.3)
  place(m,scene,'Hong Kong Cultural Centre',266,-43)
}

function spaceMuseum(scene: T.Object3D) {
  const m = new Module()
  const shell = tiles(42,24,['#c6c0b7','#f1f0ea','#eeeae1','#e2dfd7'])
  const concrete = '#bba28c'
  m.box('#a17b67',-10.1,4.9,0,16.9,9.8,22.01)
  m.box(concrete,-10.13,9.98,0,17.73,0.52,22.55)
  m.box(sand,-11.9,10.84,1.3,9,1.36,9.81)
  for (let i=0; i<8; i++) m.box(steelColor(i),-11.9,11.56,i-2.3,7.62,0.08,0.4)
  for (const s of sides) {
    windows(m,-10.1,2.14,11.07*s,16.84,4.17,11,metal)
    m.box(creamColor,-10.1,4.61,12.22*s,17.34,0.54,3.6)
    for (let i=0; i<13; i++) m.box('#e3cebe',-18.02+i*1.32,7.14,11.19*s,0.52,4.43,0.67)
    sign(m,'香港太空館','HONG KONG SPACE MUSEUM',-10.12,4.9,14.062*s,8.38)
    m.pipe(concrete,-16.96,2.21,s*13.25,0.56,4.42)
  }
  // Flattened drum and egg-shaped eastern shell with discrete aluminium seams.
  m.add(new T.CylinderGeometry(0.5,0.5,1,36),'#6e7374',8.36,1.77,0,22.04,3.54,27.8)
  m.add(vault,shell,8.36,3.38,0,22.56,29.6,28.2)
  const rib = new T.TorusGeometry(0.5,0.0021,5,28,pi)
  for (let i=0; i<11; i++) {
    const a = pi*i/11
    const w = 1/Math.hypot(Math.cos(a)/22.62,Math.sin(a)/28.24)
    m.add(rib,'#cbc9c3',8.36,3.38,0,w,29.7,w,0,a)
  }
  for (let j=0; j<4; j++) {
    const a = j*0.326, k = Math.cos(a)
    m.add(new T.TorusGeometry(0.5,0.003,6,48),'#c4c1b9',8.36,3.38+14.8*Math.sin(a),0,
      22.62*k,28.24*k,21,pi/2)
  }
  place(m,scene,'Hong Kong Space Museum',265,-104)
}

const creamColor = '#e4d7c4'
const steelColor = (i:number) => i%2 ? '#82929a' : '#536574'

function artMuseum(scene: T.Object3D) {
  const m = new Module()
  const fold = new T.MeshLambertMaterial({ color:'#dededb', side:T.DoubleSide, flatShading:true })
  const panels: XYZ[][] = []
  m.box('#424b57',0,10.72,0,44.81,21.42,22)
  for (const s of sides) {
    windows(m,0,2.42,11.08*s,44.7,4.72,22)
    windows(m,0,19.94,11.08*s,44.7,3.1,20)
    const turn = new Module()
    windows(turn,0,2.42,0.11,21.82,4.72,11,metal)
    windows(turn,0,19.97,0.11,21.82,3.1,10,metal)
    for (let i=0; i<28; i++) turn.box(i%4===2 ? '#c1c2c9':'#d7d5d0',
      (i-13.5)*0.85,11.47,0.19,0.79,13.27,0.19,0,0.13*Math.sin(i))
    turn.finish(m.root,'HKMoA · return',s*22.13,0,s*pi/2)
    for (const j of [-1,0,1]) {
      const x = 15.6*j
      m.box('#bdc1c4',x,11.45,0,12.96,13.28,24.6)
      // Folded fibre-cement plates catch different light at each course.
      for (let r=0; r<12; r++) for (let i=0; i<6; i++) {
        const u = x-6.48+i*2.16, y = 4.81+r*1.1
        const z = 12.36*s
        const ridge = u+1.1+0.48*Math.sin(i*0.79+r*0.67)
        const reach = (0.31+0.22*Math.cos(r*0.59+i*0.96))*s
        const a:XYZ=[ridge,y,z+reach], b:XYZ=[ridge+0.13,y+1.09,z+reach]
        panels.push([[u,y,z],a,b,[u,y+1.09,z]], [a,[u+2.16,y,z],[u+2.16,y+1.09,z],b])
      }
      m.box('#e8e4dc', x,2.28,11.91*s,0.82,4.56,0.77)
    }
    m.box(creamColor,0,4.68,12.61*s,29.24,0.28,5.51)
    m.box('#795740',0,4.5,14.74*s,11.75,0.12,1.38)
    sign(m,'香港藝術館','HONG KONG MUSEUM OF ART',0,4.8,15.44*s,8.78)
    for (let j=0; j<8; j++) m.box(brass,-13.3+j*3.8,4.51,14.35*s,0.08,0.19,1.75)
    for (const x of [-7.77,7.77]) windows(m,x,11.52,11.19*s,2.58,13.2,2)
  }
  skin(m,fold,panels)
  m.box('#d4d5d2',0,21.72,0,45.86,0.44,23.97)
  m.box('#59775f',-10.1,22,0,21,0.31,18)
  for (let i=0; i<8; i++) m.box(steelColor(i),10.8,22.26,i*1.75-6.13,16.86,0.6,1.36)
  place(m,scene,'Hong Kong Museum of Art',264.6,-157)
}

function musea(scene: T.Object3D) {
  const m = new Module(), rand = seeded(2019)
  const limestone = tiles(13,18,['#b49973','#e3cb9f','#d9bf96','#dcc29e','#d4b68f'])
  const hedge = tiles(17,31,['#38573c','#587944','#577d5c','#294d3b','#799953'])
  const brassEdge = '#bf8c53'
  m.box('#604a3a',0,14.8,0,73.4,29.6,20.8)
  for (const s of sides) {
    windows(m,0,3.11,s*10.54,72.98,6.19,41,brassEdge)
    for (let i=0; i<5; i++) {
      windows(m,0,8.64+i*4.68,s*10.54,73.19,4.52,24,brassEdge)
      m.box('#ac8a6a',0,6.45+i*4.68,s*10.83,73.66,0.42,0.58)
    }
    for (const [x,w,h] of [[-32,9,26],[-21,9,21],[-11.8,7.3,24],[9.8,7.37,18],[20,8,25],[31.2,9.8,22]]) {
      m.box(limestone,x,6.27+h/2,s*12.04,w,h,2.63)
      m.box('#7e5b3f',x,6.17,s*12.35,w+0.31,0.47,3.36)
      m.box(brassEdge,x,h+6.36,s*12.05,w+0.28,0.22,2.87)
      const garden = x === -21 || x === 20
      if (garden) {
        m.box(hedge,x,6.74+h/2,s*13.49,w-0.9,h-1.3,0.44)
        for (let j=0;j<68;j++) {
          const f = rand()
          m.add(shrub, ['#42633e','#5b843c','#335941','#658f52'][j%4],
            x+(rand()-0.5)*(w-1.9),7.46+(h-2)*rand(),s*13.84,0.72+f,0.56+f,0.74)
        }
      } else {
        m.box('#4a392b',x,h/2+6.51,s*13.41,w-2.29,h-6.5,0.22)
        for (let i=0; i<3; i++) {
          const dh = (h-7.09)/3
          windows(m,x,6.43+h/2+(i-1)*dh,s*13.55,w-2.66,dh-0.31,3,brassEdge)
        }
      }
      for (const a of sides) m.box('#ddc1a0',x+a*(w/2-0.26),6.27+h/2,s*13.51,0.3,h,0.45)
    }
    m.box('#80573b',0,5.24,s*12.81,15.65,0.46,3.79)
    for (let i=0; i<18; i++) m.box(brassEdge,-7.34+i*0.86,5.02,12.93*s,0.105,0.12,3.74)
    sign(m,'K11 MUSEA','',0,6.25,14.74*s,9.12,'#efd09b','#553d30')
    for (let j=0; j<5; j++) {
      const u = -5.6+j*2.8
      m.box('#ecc994',u,2.4,s*11.28,0.24,4.81,0.32)
      m.box('!#ffdea4',u,3.79,s*11.48,0.08,1.48,0.05)
    }
    for (const x of [-26,27]) {
      m.box(limestone,x,3.14,11.7*s,1.79,6.28,2.45)
      m.box('#ce9668',x,0.35,11.78*s,2.14,0.66,2.8)
    }
    // Tall western entrance set between planting and a folded stone arch.
    m.box(limestone,s*38.16,15.61,0,3.19,31.2,23.1)
    for (const a of sides) {
      m.box(hedge,s*39.83,13.32,a*8.6,0.39,24.45,4.06)
      m.box(brassEdge,s*40.28,12.14,a*5.97,0.92,24.28,0.68)
    }
    m.box('#304656',39.86*s,10.9,0,0.32,21.8,11.66)
    for (let j=-4; j<=4; j++) m.box(brassEdge,40.14*s,10.86,j*1.25,0.28,21.72,0.099)
    for (const h of [4.92,9.7,14.5,19.29,21.84]) m.box(brassEdge,s*40.18,h,0,0.33,0.33,11.72)
    m.add(hoop,brassEdge,s*40.3,13.67,0,10.42,10.42,5.9,0,pi/2)
    m.box('#916640',s*40.57,5.02,0,3.69,0.39,13.45)
    sign(m,'K11 MUSEA','',42.46*s,5.8,0,8.54,'#f8d291','#513e30',s*pi/2)
  }
  // Roof garden, planted terraces and sloped conservatory glass.
  m.box('#527346',2,29.72,0,67.51,0.76,20.98)
  m.box('#598396',4,32.23,0,27.65,4.64,15.58)
  for (const s of sides) {
    m.box('#80a8b8',4,35.64,s*3.93,27.98,0.37,8.41,s*0.27)
    for (let i=0; i<14; i++) {
      m.box(chalk,-9.32+i*2.04,35.89,s*3.94,0.135,0.16,8.29,s*0.27)
      m.box(chalk,-9.32+i*2.04,32.39,s*7.89,0.142,4.82,0.15)
    }
    for (let i=0; i<14; i++) m.add(shrub,i%2 ? '#739247':'#4b743d',s*(20+13*rand()),30.72,
      16*rand()-8,2.42,2.63+rand()*1.74,2.28)
  }
  place(m,scene,'K11 MUSEA · Victoria Dockside',267,-236)
}

function pier(scene: T.Object3D) {
  const m = new Module()
  const white = '#e8e5d6', green = '#1e6c58'
  m.box('#75838a',-3.8,0.114,0,25.8,0.228,36.4)
  for (const s of sides) {
    m.box(white,-3.4,2.43,s*13.38,25.86,4.58,7.63)
    m.box('#aab4b5',-3.4,6.94,s*13.38,25.6,4.17,7.58)
    for (const h of [2.42,6.68]) {
      windows(m,-3.4,h,s*17.19,24.42,2.58,16,green)
      for (let j=0; j<9; j++) m.box(white,-15.34+j*2.99,h,s*17.54,0.24,3.82,0.37)
    }
    for (const h of [4.62,8.93]) {
      m.box(white,-3.48,h,s*13.39,26.46,0.43,8.91)
      m.box(green,-3.48,h-0.16,s*17.88,26.56,0.15,0.181)
    }
    m.box('#a6b0b3',-2.4,9.53,s*13.31,11.9,0.92,3.57)
    const end = new Module()
    windows(end,0,6.77,0.13,7.34,2.89,5,green)
    end.box(green,0,2.37,0.1,6.88,3.67,0.34)
    for (let j=-3;j<=3;j++) end.box(dark,j*0.926,2.27,0.28,0.8,3.28,0.089)
    end.finish(m.root,'Pier · entry',9.49,s*13.38,pi/2)
    for (let i=0; i<6; i++) m.pipe(metal,-7.22+i*1.92,10.09,s*13.32,1.37,0.21)
    for (let i=0; i<5; i++) {
      const x = -12.1+i*4.55
      m.pipe(green,x,2.07,s*8.3,0.3,4.14)
      m.box('#d9dcd4',x,4.21,s*8.3,4.55,0.25,3.61)
      m.box('!#ffecbc',x,4.02,s*8.31,2.03,0.049,0.21)
    }
    for (let i=0;i<3;i++) m.pipe(white,5.06-i*2.92,11.6,s*16.01,0.085,5.54)
  }
  m.box('#cecfc3',-14.22,4.44,0,4.57,8.61,24.6)
  m.box(white,-14.53,8.95,0,4.97,0.43,25.27)
  for (const s of sides) {
    m.box(green,-16.59,5.36,s*7.23,0.25,1.79,12.66)
    m.box('#4d6c74',-16.61,2.94,s*7.23,0.25,2.68,12.66)
    for (let i=0;i<8;i++) m.box(white,-16.84,2.88,s*(1.26+i*1.65),0.38,3.04,0.156)
  }
  // Facing the forecourt, with covered approach ramps to both levels.
  for (const s of sides) {
    m.box('#9dadae',2.12,2.33,s*3.64,14.84,0.31,3.68,0,0,-0.285)
    for (const v of sides) {
      for (let i=0; i<=10; i++) m.pipe(metal,-4.92+i*1.41,4.99-i*0.414,s*3.64+v*1.75,0.08,1.02)
      m.box(green,2.12,3.45,s*3.64+v*1.75,14.81,0.098,0.101,0,0,-0.285)
    }
    m.box('#d4dfdb',2.15,5.39,s*3.64,14.85,0.29,4.26,0,0,-0.285)
    for (let i=0; i<4; i++) m.pipe(green,-4.63+i*4.5,5.37-i*1.32,s*5.48,0.15,3.07)
  }
  m.box(white,-8.79,4.63,0,8.24,0.56,20.94)
  m.box(white,-8.78,8.77,0,8.27,0.53,21.74)
  for (let i=0; i<=10; i++) m.pipe(green,-6.08,4.38,i*1.83-9.15,0.31,8.76)
  m.box(green,8.88,8.13,0,0.43,1.96,30.87)
  for (const s of sides) m.box(white,8.88,3.6,s*7.59,0.49,7.19,0.49)
  sign(m,'天星小輪','STAR FERRY',9.13,8.13,0,9.69,white,'#1e6c58',pi/2)
  for (const s of sides) sign(m,s===1 ? '中環' : '灣仔',s===1 ? 'CENTRAL':'WAN CHAI',
    9.13,8.13,s*10.6,6.78,white,'#1e6c58',pi/2)
  for (const s of sides) {
    for (let j=0; j<4; j++) m.pipe(green,9.65,0.36,s*(1.48+j*1.55),0.16,0.72)
    sign(m,'天星小輪','STAR FERRY',-3.4,4.66,18.01*s,6.76,white,'#1e6c58')
  }
  place(m,scene,'Star Ferry · Kowloon Point',266,61)
}

function avenue(scene: T.Object3D) {
  const p = new Module()
  for (const x of [-11.19,-4.13,3.37,10.95]) {
    const h = 3.56 + Math.cos(x)*0.25
    p.box('#e8e9df',x,h/2,0,0.33,h,0.52)
    for (const s of sides) {
      p.box('#d7dacf',x+s*0.86,h-0.79,0,0.16,2.53,0.26,0,0,-s*0.74)
      p.add(octagon,'#e8e5dc',x,h,s*1.5,6.61,0.31,4.46,0.092*s,0,0.049)
      p.add(octagon,'#55805a',x,h+0.21,s*1.5,6.25,0.18,4.06,0.092*s,0,0.049)
    }
    for (let i=0; i<6; i++) p.add(shrub,i%2 ? '#7f9d50':'#508451',x+Math.sin(i)*2.47,
      h+0.41,Math.cos(i)*2.79,0.87,0.7,1.06)
    bench(p,x,1.52)
    if (x>0) {
      p.pipe('#b65a42',x+0.87,0.69,1.53,0.134,0.32)
      p.pipe('#fff6dc',x+0.87,0.86,1.53,0.14,0.031)
    }
  }
  place(p,scene,'Avenue of Stars · garden',277.5,-297)
  // Thin posts, rice-husk finish and small inlaid bronze plaques. Breaks keep
  // all four reserved transverse pedestrian strips clear, even at the ends.
  for (const [a,b] of [[-314,-191.6],[-182.4,-132.6],[-124.4,1.4],[9.6,41.4],[50.6,82]]) {
    const parts = Math.ceil((b-a)/44)
    for (let i=0;i<parts;i++) {
      const r = new Module(), length = (b-a)/parts, n = Math.ceil(length/2.13)
      const pitch = length/n
      for (let j=0; j<=n; j++) {
        const u = j*pitch-length/2
        r.box(metal,u,0.54,0,0.065,1.08,0.072)
        r.box('#929d9c',u,0.089,0,0.175,0.178,0.142)
        if (j===n) continue
        const plaque = a < -90 && j%3===0
        if (plaque) {
          r.box('#675544',u+0.86,1.066,-0.07,0.45,0.083,0.41)
          r.box(brass,u+0.86,1.114,-0.07,0.37,0.023,0.342)
          for (const k of sides) r.pipe('#86613e',u+0.86+k*0.077,1.131,-0.077,0.096,0.012)
        }
        if (j%17===10) {
          r.add(hoop,'#e36533',u+0.4,0.65,-0.151,0.65,0.65,1.92)
          for (const s of sides) r.box(chalk,u+0.4,0.65+s*0.29,-0.15,0.079,0.085,0.16)
        }
      }
      r.box('#936240',0,1.041,0,length,0.09,0.24)
      for (const y of [0.28,0.49,0.72]) r.box('#81959c',0,y,0,length,0.032,0.03)
      place(r,scene,'Harbour · promenade rail',296,a+length*(i+0.5))
    }
  }
}

function ferry(scene: T.Object3D) {
  const m = new Module(), white = '#f6f0dc', hull = '#165044'
  function ribbon(c: string, y: number, h: number, length: number, width: number) {
    const a = length/2, d = width/2
    const shape = new T.Shape().moveTo(-a,0)
    shape.quadraticCurveTo(-a+1,d,-a+5.1,d).lineTo(a-5.1,d).quadraticCurveTo(a-1,d,a,0)
      .quadraticCurveTo(a-1,-d,a-5.1,-d).lineTo(-a+5.1,-d).quadraticCurveTo(-a+1,-d,-a,0)
    const g = new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,curveSegments:8}).rotateX(-pi/2)
    m.add(g,c,0,y,0,1,1,1)
  }
  ribbon(hull,-0.93,1.87,27.69,6.19)
  ribbon('#202e34',0.77,0.28,28.24,6.51)
  ribbon(jade,1.05,0.95,28.03,6.47)
  ribbon(white,3.39,0.31,26.92,6.32)
  ribbon(white,3.69,0.87,25.94,6.12)
  ribbon('#cbd5c9',6.07,0.26,21.63,5.99)
  for (const s of sides) {
    for (let i=-7; i<=7; i++) {
      const x = i*1.19
      m.pipe(white,x,2.69,s*2.96,0.113,1.42)
      m.pipe(white,x,5.31,s*2.72,0.121,1.55)
      m.box('#9d704b',x,4.67,s*2.19,0.081,0.54,0.936)
      m.box('#b47e4c',x,2.1,s*2.19,0.086,0.52,0.947)
      if (i%3===0) m.add(hoop,'#242e33',x,0.94,s*3.26,0.81,0.81,1.79)
    }
    m.box(white,0,5.88,s*2.92,17.64,0.39,0.15)
    m.box(hull,0,4.51,s*3.06,17.93,0.083,0.083)
    for (const x of [-7.28,-2.23,2.23,7.28]) {
      m.add(hoop,'#ec7042',x,3.98,s*3.11,0.77,0.77,2.18)
      m.box(white,x,4.32,s*3.11,0.1,0.12,0.2)
    }
    m.box(white,s*9.98,4.97,0,2.29,2.57,3.3)
    m.box('#355968',s*9.98,5.31,0,2.43,1.05,3.4)
    m.box(white,s*9.98,6.12,0,2.86,0.26,3.91)
    for (const z of [-1.54,0,1.54]) m.box(white,s*11.19,5.29,z,0.094,1.15,0.118)
    m.pipe(metal,s*11.43,5.7,0,0.089,4.6)
    m.pipe(metal,s*11.43,7.42,0,0.075,1.74,pi/2)
    m.box('!#fff3c9',s*11.43,8.06,0,0.13,0.21,0.13)
    m.pipe('#d7dad4',0,6.91,s*1.93,0.69,12.81,0,pi/2)
    for (let i=-3; i<=3; i++) m.box(metal,i*1.93,6.59,1.92*s,0.078,0.64,0.87)
  }
  m.pipe('#16252a',0,7.76,0,2.15,2.98)
  m.pipe('#081319',0,9.24,0,2.33,0.24)
  const star = new T.Shape()
  for (let i=0; i<10; i++) {
    const a = i*pi/5, r = i%2 ? 0.227 : 0.56
    if (i===0) star.moveTo(0,r)
    else star.lineTo(r*Math.sin(a),r*Math.cos(a))
  }
  star.closePath()
  const badge = new T.ShapeGeometry(star)
  for (let i=0;i<4;i++) {
    const a = i*pi/2
    m.add(badge,white,1.095*Math.sin(a),7.87,1.095*Math.cos(a),1,1,1,0,a)
  }
  const boat = m.finish(scene,'Star Ferry · harbour crossing')
  const foam = new Module()
  for (const s of sides) for (let j=0; j<15; j++) {
    foam.box(j%3 ? '#a6c6c3':'#d0e3d9', -4-j*1.29,0.085,s*(3.63+j*0.247),
      0.92+(j*7%5)*0.28,0.029,0.067+(j%3)*0.06,0,s*0.19)
  }
  const wake = foam.finish(scene,'Star Ferry · wake')
  const move = (time: number) => {
    const a = time*2*pi/164
    const z = -112+185*Math.cos(a), x = 319+13*Math.sin(a)**2
    boat.position.set(x,-0.65+0.061*Math.sin(time*1.61),z)
    boat.rotation.set(0.019*Math.sin(time*1.16),pi/2-0.139*Math.cos(a),0.01*Math.sin(time*1.47),'YXZ')
    wake.position.set(x,-0.65,z)
    wake.rotation.y = boat.rotation.y + (Math.sin(a)<0 ? pi : 0)
    wake.scale.x = Math.max(0.01, Math.abs(Math.sin(a)))
    wake.visible = wake.scale.x>0.13
  }
  move(0)
  return move
}

// Pass legacy=true only for the archived scenic loop, without starTst or
// the rideable vessel. The old opaque upper storey fills the new footpath.
export function waterfront(scene: T.Object3D, art: Art, legacy=false) {
  const clock=tower(scene,art)
  culture(scene)
  spaceMuseum(scene)
  artMuseum(scene)
  musea(scene)
  avenue(scene)
  if(legacy)pier(scene)
  const crossing=legacy?ferry(scene):undefined
  return (seconds:number,hour=14,dusk=0)=>{
    clock(hour,dusk)
    crossing?.(seconds)
  }
}
