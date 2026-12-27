import { nightfall } from './solar.ts'
import * as T from 'three'
import { type Art, Module, label, paint, print, repeated, seeded } from './art'
import { type Point, gap } from './road'
import { type ResortNode, disAxis } from './resortLayout'

export const pi=Math.PI,side=[-1,1],g=.22
export const jade='#23504b',mint='#76a899',brass='#d19e55',stone='#ded0b1',chalk='#f3ecd5'
export const rose='#943540',iron='#344348',sky='#4e7d85',wood='#925e3d',navy='#27436f'
export const leaf=new T.IcosahedronGeometry(.5,0)
export const round=new T.DodecahedronGeometry(.5,0)
export const bead=new T.SphereGeometry(.5,8,5)
const trunk=new T.CylinderGeometry(.336,.51,1,8)
const hedge=['#294734','#346347','#557f49','#77a044','#97b852']
export const aim=(a:Point,b:Point)=>Math.atan2(a.z-b.z,b.x-a.x)
export const nameplate=(cn:string,en:string,bg=rose)=>print(label(cn,en,chalk,bg,512))
type Dye=T.Material|string
export function bar(m:Module,c:Dye,a:number[],b:number[],w:number,h=w) {
  const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
  m.box(c,x+dx/2,y+dy/2,z+dz/2,Math.hypot(dx,dy,dz)+.006,h,w,0,
    Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
}

// The red brick paving and pale alternate stretches share a pixel grid.
// No photograph or external surface material is sampled.
function paving(){
  return paint(192,192,c=>{
    const r=seeded(712)
    c.fillStyle='#8d7468';c.fillRect(0,0,192,192)
    for(let j=0;j<24;j++)for(let i=-1;i<12;i++){
      c.fillStyle=['#c89e85','#d0a789','#c79377','#c7a186','#bd8d78'][Math.floor(r()*5)]
      c.fillRect(i*16+8*(j%2),j*8,15,7)
    }
    for(let i=0;i<6300;i++){
      c.fillStyle=i%2?'#eee8c42b':'#4e332f1d'
      c.fillRect(Math.floor(192*r()),Math.floor(192*r()),1,1)
    }
  })
}
export type Frame={p:ResortNode,u:number,v:number,yaw:number,time:number,hour:number,rain:boolean,day:number,clock:number,follow:boolean}
type Gate=(f:Frame)=>boolean
type Cue=(f:Frame)=>number
export function resortKit(scene:T.Object3D,art:Art){
  const root=new T.Group()
  root.name='DIS · public space'
  scene.add(root)
  const lamps=new T.MeshBasicMaterial()
  const beam=new T.Color('#ffda8a'),off=new T.Color('#dfddca')
  const pixels=paving(),random=seeded(73495)
  const cells:{obj:T.Group,box:T.Box3,rule?:Gate}[]=[]
  const actions:Cue[]=[]
  const animate=(cue:Cue)=>actions.push(cue)
  function place(m:Module,name:string,origin:Point=disAxis,yaw=disAxis.yaw,rule?:Gate){
    const obj=m.finish(root,'DIS · '+name,origin.x,origin.z,yaw)
    cells.push({obj,box:new T.Box3().setFromObject(obj),rule})
    return obj
  }
  function deck(m:Module,u:number,v:number,w:number,d:number,h=g,asphalt=false){
    const map=repeated(asphalt?art.asphalt:pixels,w/4.8,d/4.8)
    m.box(asphalt?'#4d5251':'#9f8067',u,h-.205,v,w,.398,d)
    m.panel(new T.MeshLambertMaterial({map}),u,h,v,w,d,-pi/2)
  }
  const here=new T.Vector3()
  function update(p:ResortNode,yaw:number,time:number,hour:number,rain:boolean,day:number,clock=time,follow=false){
    root.visible=p.z>5200&&p.z<6070&&p.x< -1400&&p.x> -2390
    if(!root.visible)return 0
    const dx=p.x-disAxis.x,dz=p.z-disAxis.z,c=Math.cos(disAxis.yaw),s=Math.sin(disAxis.yaw)
    const f={p,u:dx*c-dz*s,v:dx*s+dz*c,yaw,time,hour,rain,day,clock,follow}
    here.set(p.x,p.y,p.z)
    for(const {box,obj,rule} of cells)obj.visible=box.distanceToPoint(here)<(p.y>1.5?442:86)&&(!rule||rule(f))
    const night=nightfall(hour)
    lamps.color.copy(off).lerp(beam,night).multiplyScalar(.73+.971*night)
    let crowd=0
    for(const act of actions)crowd+=act(f)
    return crowd
  }
  return {art,place,animate,update,root,random,deck,lamps}
}
export type Kit=ReturnType<typeof resortKit>

export function bench(m:Module,u:number,v:number,dir=1) {
  for(let i=0;i<4;i++){
    m.box(wood,u,.677,v+(i-1.5)*.127,2.194,.083,.118)
    m.box(i===3?'#bf8350':wood,u,.843+i*.117,v-(.239+i*.022)*dir,2.196,.104,.079,.172*dir)
  }
  for(const s of side){
    const x=u+.892*s
    m.box(iron,x,.597,v,.086,.114,.532)
    m.box(iron,x,.878,v-.259*dir,.077,.677,.082,.171*dir)
    m.box(iron,x,.951,v,.092,.079,.522)
    for(const t of side)m.pipe(iron,x,t===dir?.551:.412,v+.198*t,.082,t===dir?.749:.381)
  }
}

export function lantern(k:Kit,m:Module,u:number,v:number,arms=2){
  m.pipe(jade,u,2.424,v,.146,4.434)
  m.pipe(jade,u,.866,v,.302,1.332)
  for(const [y,d] of [[.328,.47],[.572,.376],[1.526,.331],[3.781,.233],[4.431,.217]]) {
    m.pipe(jade,u,y,v,d,.136)
    m.pipe(brass,u,y+.068,v,d*.89,.036)
  }
  for(let i=0;i<=arms;i++){
    const a=2*pi*i/arms,x=i?u+.748*Math.cos(a):u,z=i?v+.748*Math.sin(a):v,h=i?4.029:4.653
    if(i){
      bar(m,jade,[u,4.021,v],[x,4.021,z],.092)
      bar(m,jade,[u,3.647,v],[x,4.031,z],.069)
    }
    m.pipe(jade,x,h,z,.241,.172)
    m.add(bead,k.lamps,x,h+.341,z,.461,.597,.461)
    m.pipe(jade,x,h+.637,z,.544,.088)
    m.add(bead,jade,x,h+.709,z,.474,.177,.474)
    m.add(bead,brass,x,h+.874,z,.101,.174,.101)
  }
}

// The blade bends over the end of the stem. Serrations are geometry and
// remain visible from behind without alpha cards.
function dateFrond(){
  const pos:number[]=[],idx:number[]=[]
  for(let i=0;i<15;i++){
    const t=i/14,h=1.431*t-1.822*t*t,w=Math.sin(pi*t)**.59*(i%2?.174:.122)
    pos.push(t,h-w*.286,-w,t,h,0,t,h-w*.286,w)
    const j=i*3
    if(i)for(const a of [j,j+1])idx.push(a-3,a,a-2,a-2,a,a+1,a-2,a,a-3,a+1,a,a-2)
  }
  const form=new T.BufferGeometry()
  form.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  form.setIndex(idx)
  // Matched front and back faces need separate normals.
  const flat=form.toNonIndexed()
  flat.computeVertexNormals()
  return flat
}
const frond=dateFrond()
export function palm(m:Module,u:number,v:number,h:number){
  m.add(trunk,'#90795a',u,h/2,v,.492,h,.492)
  for(let i=1;i<7;i++)m.pipe('#725d48',u,.91*h*i/7,v,.498-i*.018,.067)
  m.add(trunk,'#6f7d40',u,h-.559,v,.583,1.612,.583)
  for(let j=0;j<13;j++){
    const a=j*2.4+h,l=2.84+(j%4)*.306
    m.add(frond,hedge[1+j%4],u,h,v,l,2.728,l,0,a,.212*(j%3)-.077)
  }
}
export function tree(k:Kit,m:Module,u:number,v:number,h:number) {
  m.add(trunk,'#6a4c37',u,h*.411,v,.124*h,h*.881,h*.124)
  for(let i=0;i<12;i++){
    const yaw=2.4*i,r=Math.sin(i*.282)*.317*h
    const x=u+r*Math.cos(yaw),z=v+r*Math.sin(yaw),y=h*(.644+i*.048)
    if(i%3===0)bar(m,'#6b573c',[u,.482*h,v],[x,y,z],h*.061)
    const w=h*(.407+.241*k.random())
    m.add(round,hedge[Math.floor(i/3)],x,y,z,w,w*.81,w,0,yaw)
  }
}
export function planter(k:Kit,m:Module,u:number,v:number,width:number,flowers=true) {
  m.box('#c4a37d',u,.399,v,width,.689,1.254)
  m.box(stone,u,.729,v,width+.167,.139,1.394)
  const n=Math.ceil(width/.447)
  for(let i=0;i<n;i++) {
    const x=u+width*((i+.5)/n-.5)
    m.add(leaf,hedge[i%4],x,.949,v,.858,.612+k.random()*.38,1.283,k.random(),.22)
    if(flowers)for(const s of side)m.add(leaf,i%3?'#b73f58':'#f9b550',
      x+.14*s,1.12+k.random()*.24,v+.408*s,.283,.221,.271)
  }
}

// Offset the two boundary lines to their common mitre at each corner.
// Use a single continuous texture coordinate along the whole chain, so
// diagonal crossings never double up the curb or draw two competing slabs.
export function walkSurface(k:Kit,points:ResortNode[],name:string,w=5){
  const m=new Module(),origin=points[0]
  let length=0
  const path=points.map((p,j)=>{
    if(j)length+=gap(points[j-1],p)
    const a=j>0?j-1:j,b=j<points.length-1?j:j-1
    const before=aim(points[a],points[a+1]),after=aim(points[b],points[b+1])
    const delta=Math.atan2(Math.sin(after-before),Math.cos(after-before))
    const yaw=before+delta*.5
    const u=points[0].y!==points.at(-1)!.y?0:j===0?-.072:j===points.length-1?.072:0
    return {p,length,x:p.x-origin.x+Math.cos(yaw)*u,z:p.z-origin.z-Math.sin(yaw)*u,
      ox:Math.sin(yaw)/Math.cos(delta*.5),oz:Math.cos(yaw)/Math.cos(delta*.5)}
  })
  const surface=(a:number,b:number,h:number,H:number,color:Dye)=>{
    const pos:number[]=[],uv:number[]=[],idx:number[]=[]
    for(const [j,{x,z,ox,oz,p,length}] of path.entries()){
      pos.push(x+ox*a,p.y+h,z+oz*a,x+ox*b,p.y+H,z+oz*b)
      uv.push(length/4.8,0,length/4.8,1)
      const i=2*j
      if(j)idx.push(i-2,i-1,i+1,i-2,i+1,i)
    }
    const form=new T.BufferGeometry()
    form.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    form.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    form.setIndex(idx)
    form.computeVertexNormals()
    m.add(form,color,0,0,0,1,1,1)
  }
  const pavement=new T.MeshLambertMaterial({map:repeated(k.art.paving,1,w/4.8),color:'#d2bfac'})
  surface(-w/2,w/2,-.007,-.007,pavement)
  for(const s of side){
    surface(s*w*.48-.096,s*w*.48+.096,.004,.004,stone)
    surface(s*w*.408-.091,s*w*.408+.091,.004,.004,'#c0a36b')
    surface(s*w/2,s*w/2,s>0?-.007:-.527,s>0?-.527:-.007,'#aa937b')
  }
  k.place(m,name,origin,0)
}
