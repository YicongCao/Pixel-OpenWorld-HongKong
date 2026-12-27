import * as T from 'three'
import { Module, paint, seeded } from './art'
import { clamp } from './road'
import { type LinkKit, iron, mark, pi, sides } from './lantauLinkKit'
import { north, yi, lantau, ma, tang, tanks, parkIsland } from './lantauLinkCoast'
import { interchangeTerrace, pennyGrade, roadside } from './pennyBayLayout'

const crown=new T.IcosahedronGeometry(.5,0)
const brush=new T.OctahedronGeometry(.5,0)
const soil=['#647956','#577356','#4e6d54','#627951','#51715f','#627c58']
const trees=['#385839','#4d6a3e','#4d784c','#63854e','#6f8947','#314e43']
const ridge=['#537064','#5c7870','#517766','#476655','#547865']
const between=(a:number,b:number,t:number)=>a+(b-a)*t
const sq=(n:number)=>n*n
// Continue the cutting under the Cheung Tsing tube to its viaduct seam.
const zones=new Map<number,ReturnType<typeof mark>[]>()
for(let s=2550;s<10536;s+=12){
  const q=mark(s)
  // The railway and bus platforms use the low terraces at the three
  // western approaches. The suspension spans need a deeper cutting.
  if(s<7060)q.y=7.45
  const first=Math.floor((q.z-302)/100),last=Math.floor((q.z+302)/100)
  for(let j=first;j<=last;j++){
    if(!zones.has(j))zones.set(j,[])
    zones.get(j)!.push(q)
  }
}

// Projected peaks determine the ridgelines. A continuous clearance cut is
// evaluated at the nearest sample of the actual drive, including both seams.
function road(x:number,z:number) {
  let r=300*300,y=0
  for(const p of zones.get(Math.floor(z/100))??[]) {
    const d=sq(x-p.x)+sq(z-p.z)
    if(d<r){r=d;y=p.y}
  }
  return {d:Math.sqrt(r),y}
}
function relief(x:number,z:number,hills:number[][]){
  let height=0
  for(const [a,b,h,w,d] of hills){
    const r=sq((x-a)/w)+sq((z-b)/d)
    if(r<1)height=Math.max(height,h*Math.pow(1-r,1.63))
  }
  const ripple=1.46*Math.sin(x*.037+z*.069)+2.41*Math.cos(x*.063-z*.029)+1.56*Math.sin(z*.125)
  const {d,y}=road(x,z)
  const cap=Math.min(y-7.74,16)+Math.max(0,d-33)*.846
  return Math.min(cap,height*(1+.067*ripple)+ripple*.76+2)
}

export function shoreline(k:LinkKit,name:string,ring:number[][],hills:number[][],map:T.Texture) {
  const palette=[...soil,...ridge].map(c=>new T.Color(c))
  const rock=new T.Color('#8d897c'),r=k.random
  const m=new Module(),grove=new Module(),coast=new Module()
  const coords:number[]=[],colors:number[]=[]
  // This is the southern tile of lantau-shore.json. Snap the old
  // overview's two cut corners to the detailed north shore at z=6065.
  const path=ring.map(([x,z])=>name==='Lantau'&&z===6070?
    new T.Vector2(x===-2834?-2839.72:x,6065):new T.Vector2(x,z))
  const penny=name==='Lantau'||name==='North Lantau · 0'
  const outline=path.map((a,i)=>{
    const b=path[(i+1)%path.length]
    const dx=b.x-a.x,dz=b.y-a.y
    return {x:a.x,z:a.y,dx,dz,l2:dx*dx+dz*dz}
  })
  function vertex(x:number,z:number){
    let d2=80*80
    for(const edge of outline){
      if(name.startsWith('North Lantau')&&edge.dz===0&&(edge.z-6065)%510===0)continue
      const u=x-edge.x,v=z-edge.z,f=clamp((u*edge.dx+v*edge.dz)/edge.l2)
      d2=Math.min(d2,sq(u-f*edge.dx)+sq(v-f*edge.dz))
    }
    const h=relief(x,z,hills)
    if(name.startsWith('North Lantau')){
      const yard=z>7870&&z<8850&&road(x,z).d<185
      const shore=Math.sqrt(d2)
      const y=yard?-.327:Math.max(-.47,Math.min(h,.46+.96*shore))
      return new T.Vector3(x,penny?pennyGrade(x,z,y):y,z)
    }
    const y=h<0?h:Math.min(h,.34+.695*Math.sqrt(d2))
    return new T.Vector3(x,penny?pennyGrade(x,z,y):y,z)
  }
  function face(a:T.Vector3,b:T.Vector3,c:T.Vector3,color:T.Color){
    coords.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
  }
  // Bisect the longest projected edge to preserve the coastline exactly
  // while adding enough interior samples for relief and road cuttings.
  const length=(a:T.Vector3,b:T.Vector3)=>sq(a.x-b.x)+sq(a.z-b.z)
  function priority(a:T.Vector3,b:T.Vector3){
    const d=length(a,b)
    if(!penny||d<11*11)return d
    if(d>32*32)return d+1024
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    if(x< -3010||z<5340||z>6120)return d
    // Decide from the edge alone so both adjacent faces use its midpoint.
    const portal=x> -2440&&x< -2280&&z>5864&&z<5937
    const lake=x> -2270&&z>5710&&z<5910
    if(interchangeTerrace(x,z)||portal||lake||roadside(x,z).d<38)return d+1024
    return d
  }
  function subdivide(a:T.Vector3,b:T.Vector3,c:T.Vector3) {
    const ab=priority(a,b),bc=priority(b,c),ca=priority(c,a)
    if(Math.max(ab,bc,ca)>32*32){
      if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a]
      else if(ca>ab&&ca>bc)[a,b,c]=[c,a,b]
      const mid=vertex((a.x+b.x)/2,(a.z+b.z)/2)
      subdivide(a,mid,c);subdivide(mid,b,c)
      return
    }
    const x=(a.x+b.x+c.x)/3,y=(a.y+b.y+c.y)/3,z=(a.z+b.z+c.z)/3
    const industrial=name==='Tsing Yi' && x> -2945 && z>3210
    const index=y>32?soil.length+Math.floor(r()*ridge.length):Math.floor(r()*soil.length)
    face(a,b,c,industrial?rock:palette[index])
    if(y<.34||industrial||r()>.42||Math.max(ab,bc,ca)<12*12)return
    if(name==='Ma Wan'&&x< -3298&&z<4571)return
    if(penny&&z>5270&&z<6150&&(interchangeTerrace(x,z)||roadside(x,z).d<31))return
    const dist=road(x,z).d
    if(dist<29||dist>=285||dist>132&&r()>.59)return
    const size=4.1+r()*9.32
    for(let i=0;i<3;i++){
      const w=size*(.48+r()*.442)
      grove.add(i?brush:crown,trees[Math.floor(r()*trees.length)],x+r()*7-3.5,y+1.024,z+r()*4-2,w,w*.886,w*.917,r(),r())
    }
  }
  const pts=path.map(v=>vertex(v.x,v.y))
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(path,[]))subdivide(pts[a],pts[c],pts[b])
  for(const [i,a] of pts.entries()){
    const b=pts[(i+1)%pts.length]
    // These are clipping seams, not coast. The next tile and the resort
    // pavement continue through them at a different local grade.
    if(name==='Lantau'&&a.x===-1880&&b.x===-1880)continue
    if(penny&&a.z===6065&&b.z===6065)continue
    const u=new T.Vector3(a.x,-5,a.z),v=new T.Vector3(b.x,-5,b.z)
    face(a,u,b,rock);face(b,u,v,rock)
    const len=a.distanceTo(b)
    if(name.startsWith('North Lantau')&&a.z===b.z&&(a.z-6065)%510===0)continue
    for(let j=0;j<len/17;j++){
      const t=j*17/len,x=between(a.x,b.x,t),z=between(a.z,b.z,t)
      if(road(x,z).d>270)continue
      coast.add(crown,'#797b70',x,-2.32,z,10+r()*8,6+r()*3,9+r()*8,r()*.22,r()*pi)
      coast.add(crown,'#b1ab91',x+4,-3.611,z-2,7.31,2.41,6.81,r()*.17,r())
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const uv:number[]=[]
  for(let i=0;i<coords.length;i+=3)uv.push(coords[i]/39+coords[i+1]/141,coords[i+2]/39+coords[i+1]/76)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const land=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map}))
  land.receiveShadow=true
  m.root.add(land)
  k.place(m,name+' relief',900)
  if(grove.batches.size)k.place(grove,name+' groves',668)
  if(coast.batches.size)k.place(coast,name+' breakwater',657)
}

function estates(k:LinkKit) {
  const m=new Module(),r=seeded(244)
  const wall=paint(94,288,c=>{
    c.fillStyle='#d8cabc';c.fillRect(0,0,94,288)
    for(let i=0;i<24;i++)for(let j=0;j<6;j++){
      const x=3+j*15,y=12*i+2
      c.fillStyle=['#728990','#335463','#567279','#476977'][Math.floor(r()*4)]
      c.fillRect(x,y,12,7)
      c.fillStyle='#9ba298';c.fillRect(x+6,y,1,7)
      if(r()<.43){c.fillStyle='#eee5d3';c.fillRect(x+2,y+7,7,3)}
    }
  })
  const apartment=new T.MeshLambertMaterial({map:wall})
  function housing(x:number,z:number,floors:number,base:number,yaw:number) {
    const h=floors*1.36,w=11.36
    m.box('#899a98',x,base/2-1.7,z,14.86,base+3.68,13.841,0,yaw)
    m.box('#d2bfb0',x,base+h/2,z,w,h,9.54,0,yaw)
    for(let j=0;j<3;j++){
      m.box('#6f8584',x,base-1.827-j*2.551,z,15.018,.973,13.911,0,yaw)
      m.box('#b7b5a7',x,base-1.073-j*2.551,z,15.162,.496,14.173,0,yaw)
    }
    for(const d of sides) {
      m.panel(apartment,x+Math.sin(yaw)*d*4.82,base+h/2,z+Math.cos(yaw)*d*4.82,w,h,0,yaw+(d>0?0:pi))
      m.panel(apartment,x+Math.cos(yaw)*d*5.741,base+h/2,z-Math.sin(yaw)*d*5.741,9.52,h,0,yaw+d*pi/2)
      m.box('#af9c8a',x+Math.sin(yaw)*d*5.13,base+h*.5,z+Math.cos(yaw)*d*5.13,1.38,h+.72,1.71,0,yaw)
    }
    m.box('#dfd8c4',x,base+h,z,11.888,1.114,10.181,0,yaw)
    m.box('#a9a89c',x,base+h+.963,z,6.984,1.85,5.714,0,yaw)
  }
  for(const [x,z,n] of parkIsland)housing(x,z,n,11.76,-.535)
  for(let i=0;i<19;i++)housing(-4047-r()*42,3777+i*20,19+Math.round(r()*15),17,.314)
  k.place(m,'Park Island and distant housing',850)

  const villages=new Module()
  for(const [cx,cz] of [[-3350,4740],[-3418,4649],[-3343,4629],[-3217,4602],[-3195,4669]]){
    for(let i=0;i<14;i++){
      const x=cx+22*(r()-.5),z=cz+38*(r()-.5),h=7+r()*6,a=-.17+r()*.322
      if(road(x,z).d<27)continue
      villages.box('#ddceb5',x,h/2,z,4.421,h,5.271,0,a)
      villages.box(i%2?'#517987':'#9e5340',x,h+.192,z,4.878,.433,5.621,0,a)
      for(const d of sides)villages.box(iron,x+2.229*d,h-1.17,z,.31,.686,3.003)
    }
  }
  k.place(villages,'Ma Wan villages',566)
}

function storage(k:LinkKit) {
  const m=new Module()
  for(const [x,z,d] of tanks){
    const h=5.322+.221*d
    m.pipe('#d2cec0',x,h/2,z,d,h)
    m.pipe('#9fa59f',x,h+.169,z,d+.384,.381)
    m.pipe('#e3dccc',x,h+.341,z,d*.893,.154)
    m.pipe('#bb694a',x,h-1.115,z,d+.094,.396)
    m.pipe('#929785',x,1.101,z,d+.157,.93)
    m.box(iron,x-d*.501,h/2,z,.16,h+.41,.423)
    m.box('#f2e9ce',x-d*.501,h/2,z+.254,.141,h+.463,.139)
  }
  for(const z of [3305,3336,3373]) {
    m.box('#cabaa2',-2893,3.064,z,24.52,6.121,13.41)
    m.box('#4d7882',-2893,6.314,z,25.02,.582,13.83)
    m.box(iron,-2893,4.111,z+6.797,21.33,1.342,.247)
  }
  k.place(m,'Tsing Yi terminals',737)
}

export function shrubMap(){
  const rng=seeded(5087)
  const map=paint(96,96,c=>{
    c.fillStyle='#e5e1d4';c.fillRect(0,0,96,96)
    for(let i=0;i<2190;i++){
      c.fillStyle=i%2?'#f9f5d887':'#555b5330'
      c.fillRect(Math.floor(rng()*96),Math.floor(rng()*96),1+Math.floor(5*rng()),1+Math.floor(4*rng()))
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}
export function terrain(k:LinkKit) {
  const map=shrubMap()
  shoreline(k,'Lantau',lantau,[
    [-3108,5171,49,161,219],[-2661,5360,117,316,366],[-2616,5812,82,420,325],
    [-2867,5381,33,166,337],[-2460,5012,34,234,181],[-2299,5195,64,292,245],
  ],map)
  shoreline(k,'Ma Wan',ma,[
    [-3544,4585,19,138,187],[-3062,4587,29,171,159],[-3062,4446,14,97,119],
    [-3286,4615,17,97,86],[-3139,4511,12,86,111],[-3333,4806,7,84,89],
  ],map)
  shoreline(k,'Tsing Yi',yi,[
    [-3387,3231,91,223,215],[-3061,3075,90,224,257],[-3466,2951,59,181,266],
    [-3156,3221,73,145,161],[-3341,3417,26,146,121],[-2718,2774,112,246,220],
    [-3346,3048,64,212,201],[-3592,3134,42,179,262],[-3145,3462,21,101,78],
  ],map)
  shoreline(k,'North shore',north,[
    [-4333,4798,67,496,431],[-4283,4254,113,357,516],[-4271,3436,99,273,503],
    [-4306,2978,112,382,269],[-4215,5260,78,298,411],[-4353,3828,143,309,543],
  ],map)
  shoreline(k,'Tang Lung Chau',tang,[[-2795,4512,12,74,65]],map)
  estates(k)
  storage(k)
}
