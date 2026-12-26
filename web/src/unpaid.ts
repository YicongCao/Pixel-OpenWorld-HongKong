import * as T from 'three'
import { actor } from './actor'
import { type Art, label, Module, paint, print, repeated, seeded } from './art'
import { corridorPose, inUnpaid, spans, unpaidLength } from './unpaidLayout'
import { clamp, gap, type Point } from './road'

const floorY=spans[0].y, depth=2.9
const brass='#e2ae3c', dark='#2a3745', steel='#9ea9ac', lamp='!#fff8cf'
const sign=(cn:string,en:string)=>print(label(cn,en,'#fffdf4','#192738',512))

// A tiled ribbon, with actual mitred corners rather than overlapping slabs.
// Cross-sections follow the walking outline, including both narrow bends.
function paving(root:T.Group) {
  const rand=seeded(1967)
  const tile=paint(256,256,c=>{
    c.fillStyle='#777f87'
    c.fillRect(0,0,256,256)
    for(let i=0;i<4;i++) for(let j=0;j<8;j++) {
      c.fillStyle=['#b6b9b7','#bfc1bd','#bdbfbc','#bcbfbe'][Math.floor(rand()*4)]
      c.fillRect(i*64,j*32,63,31)
    }
    for(let i=0;i<5200;i++){
      c.fillStyle=i%2?'#2c241721':'#fffef742'
      c.fillRect(Math.floor(rand()*256),Math.floor(rand()*256),1,1)
    }
    for(const z of [8,238]) {
      c.fillStyle='#747a7a';c.fillRect(0,z,256,11)
      c.fillStyle='#d4bf83';c.fillRect(0,z+4,256,3)
    }
    c.fillStyle='#87632b';c.fillRect(0,121,256,14)
    c.fillStyle='#d7ab56';c.fillRect(0,122,256,12)
    for(let i=0;i<8;i++) {
      c.fillStyle='#ffe69a';c.fillRect(i*32,123,29,2);c.fillRect(i*32,130,29,2)
    }
  })
  tile.wrapS=T.RepeatWrapping
  const pos:number[]=[],uv:number[]=[],index:number[]=[]
  for(const span of spans) {
    const n=Math.ceil(span.length/0.5)
    for(let u=0;u<=n;u++) for(let v=0;v<=4;v++){
      const d=span.at+span.length*u/n, side=(v/2-1)*depth
      const i=pos.length/3, p=corridorPose(d,side)
      pos.push(p.x,0,p.z)
      uv.push(d/2.96,1-v/4)
      if(u<n && v<4) index.push(i,i+5,i+1,i+1,i+5,i+6)
    }
  }
  const form=new T.BufferGeometry()
  form.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  form.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  form.setIndex(index)
  form.computeVertexNormals()
  const mesh=new T.Mesh(form,new T.MeshLambertMaterial({map:tile}))
  mesh.receiveShadow=true
  root.add(mesh)
  return tile
}

function yellowTile() {
  const rand=seeded(2004)
  return paint(192,128,c=>{
    c.fillStyle='#74654b'
    c.fillRect(0,0,192,128)
    for(let i=0;i<24;i++)for(let j=0;j<16;j++){
      const light=j<3 || j>11 || j===10 && i%4===2
      const shades=light?['#f8db8d','#f9c966','#edb850']:['#ebebd7','#e3e2cf','#f0efe2']
      c.fillStyle=shades[Math.floor(rand()*3)]
      c.fillRect(i*8,j*8,7.5,7.5)
    }
  })
}

// Utility panels, system maps and intercoms sit behind the walking envelope.
function service(m:Module,x:number,kind:number) {
  if(kind===0) {
    m.box(dark,x,1.26,-2.692,1.84,2.49,0.13)
    for(const s of [-1,1]){
      m.box('#829195',x+0.44*s,1.21,-2.602,0.86,2.33,0.06)
      for(let i=0;i<7;i++) m.box('#505d63',x+0.446*s,0.27+i*0.056,-2.566,0.65,0.023,0.016)
      m.box(steel,x+0.129*s,1.03,-2.54,0.055,0.31,0.093)
    }
    m.box('!#cfedbe',x,2.581,-2.611,0.47,0.135,0.063)
  } else if(kind===1) {
    m.box('#962936',x,0.71,-2.649,0.71,1.32,0.29)
    m.box('#cc4755',x,0.71,-2.481,0.613,1.25,0.048)
    m.box('#eee9cd',x,1.08,-2.446,0.27,0.25,0.031)
    m.pipe('#ac3538',x,1.81,-2.661,0.23,0.14,Math.PI/2)
    m.box(dark,x+0.64,1.44,-2.612,0.356,0.577,0.192)
    m.box(brass,x+0.64,1.41,-2.48,0.289,0.439,0.083)
    for(const y of [1.37,1.44,1.51]) m.box(dark,x+0.64,y,-2.431,0.145,0.026,0.025)
  } else {
    m.box(dark,x,1.658,-2.704,2.32,1.62,0.199)
    m.box('!#e9eee4',x,1.617,-2.586,2.13,1.36,0.052)
    for(let i=-2;i<=2;i++) {
      m.box('#cfd3bc',x+i*0.393,1.62,-2.546,0.234,1.06,0.024)
      m.box(i===1?'#4682a5':'#86a776',x+i*0.393,1.41+i%2*0.28,-2.521,0.198,0.32,0.029)
    }
    m.box('#bc3148',x,1.662,-2.498,1.8,0.038,0.026,0,0,0.26)
    m.box('#26767c',x-0.26,1.661,-2.462,1.23,0.045,0.044,0,0,-0.95)
    m.pipe('#bc3148',x-0.2,1.61,-2.407,0.152,0.05,Math.PI/2)
  }
}

export function unpaid(scene:T.Object3D,art:Art) {
  const root=new T.Group()
  root.name='Middle Road · unpaid passage'
  root.visible=false
  root.position.y=floorY
  scene.add(root)
  const floorTile=paving(root)
  const tst=sign('← 尖沙咀站','Tsim Sha Tsui Station')
  const line=sign('← 荃灣綫','Tsuen Wan Line')
  const ets=sign('尖東站  →','East Tsim Sha Tsui Station')
  const j=sign('出口 J  →','Exit J   /   Salisbury Road')
  const district=sign('中間道','Middle Road')
  const ceramic=yellowTile()
  const kick=new T.MeshLambertMaterial({map:art.mosaic,color:'#798689'})
  // Continue each cutaway past the transfer trigger. These short aprons are
  // scenery only, not a second physical path into a paid concourse.
  for(const tstEnd of [false,true]){
    const p=corridorPose(tstEnd?unpaidLength:0), side=tstEnd?-1:1
    const m=new Module()
    m.box('#303b46',5*side,-0.48,0,10,0.78,2*depth)
    const tile=new T.MeshLambertMaterial({map:repeated(floorTile,10/2.96,1)})
    m.panel(tile,5*side,0,0,10,2*depth,-Math.PI/2)
    m.box('#303b46',5*side,-0.386,2.81,10,0.754,0.157)
    if(!tstEnd) {
      m.box(steel,5,0.039,-2.82,10,0.126,0.115)
      m.finish(root,'J threshold',p.x,p.z,p.yaw)
      continue
    }
    m.box('#cca23a',5*side,1.73,-2.889,10,3.46,0.24)
    m.box(dark,5*side,0.21,-2.745,10,0.42,0.19)
    for(const x of [0.18,4.91,9.61]){
      m.box(steel,x*side,1.735,-2.68,0.35,3.47,0.46)
      m.box(dark,x*side,0.178,-2.677,0.362,0.356,0.482)
    }
    m.box(dark,5*side,3.34,-2.22,10,0.365,1.49)
    m.box(lamp,5*side,3.14,-1.79,10,0.034,0.176)
    m.panel(sign('尖沙咀站','Tsim Sha Tsui Station'),2.56*side,1.914,-2.659,3.94,1.06)
    service(m,7.31*side,2)
    m.finish(root,'Passage threshold',p.x,p.z,p.yaw)
  }
  const pieces=spans.map((p,i)=>{
    const m=new Module()
    const from=p.start*depth, to=-p.length+p.end*depth
    const width=from-to, n=Math.max(1,Math.round(width/3.42)), span=width/n
    const wall=new T.MeshLambertMaterial({map:repeated(ceramic,n,1)})
    function strip(color:string|T.Material,y:number,z:number,h:number,d:number) {
      m.box(color,-(p.length+z*(p.start+p.end))/2,y,z,p.length+z*(p.end-p.start)+0.015,h,d)
    }
    strip('#303b46',-0.386,2.81,0.754,0.157)
    strip(steel,0.001,2.827,0.067,0.103)
    strip('#384250',1.39,-2.984,4.26,0.184)
    strip(wall,1.658,-2.863,2.97,0.131)
    strip(kick,0.151,-2.774,0.302,0.152)
    strip('#566477',0.324,-2.711,0.05,0.065)
    strip(brass,0.644,-2.777,0.11,0.051)
    strip('#d08721',2.846,-2.755,0.252,0.115)
    strip(steel,3.124,-2.692,0.229,0.381)
    strip('#3c5057',3.401,i?-2.383:-2.747,0.301,i?1.179:0.412)
    strip(lamp,3.227,i?-1.961:-2.491,0.054,0.143)
    for(const z of i?[-2.29,-2.45,-2.61]:[-2.61]) strip(steel,3.226,z,0.08,0.073)
    for(let k=0;k<n;k++){
      const x=from-(k+0.5)*span
      m.box(steel,x+span/2,1.64,-2.727,0.085,2.91,0.17)
      m.box(lamp,x,3.01,-2.496,span*0.83,0.074,0.169)
      if(k && i) m.box('#c1c4bd',x+span/2,3.378,-1.579,0.11,0.164,1.33)
      if(span<2.3) continue
      const bay=i+k
      if(i===3 && k===0 || i===2 && k===1 || i===10 && k===0) service(m,x,0)
      else if(i===4 && k===1) service(m,x,2)
      else if(k===0 || bay%4===0){
        const way=i===0?j:i===spans.length-1&&k===n-1?line:
          k===0&&[2,5,8,9].includes(i)?district:bay%3===0?ets:tst
        m.box(dark,x,1.994,-2.644,span*0.865,0.97,0.23)
        m.panel(way,x,2.002,-2.503,span*0.813,0.781)
        m.box(brass,x,1.55,-2.497,span*0.857,0.045,0.045)
      } else if(bay%2===1) service(m,x,(i+Math.floor(k/2))%3)
      else {
        m.box('#767d79',x,2.44,-2.721,1.574,0.294,0.151)
        for(let v=0;v<4;v++) m.box('#354453',x,2.36+0.057*v,-2.63,1.43,0.023,0.062)
      }
    }
    const obj=m.finish(root,'Middle Road · '+i,p.x,p.z,p.yaw)
    return { obj, p }
  })
  const people=Array.from({length:16},(_,i)=>{
    const draw=actor(root,art,(i+Math.floor(i/6))%4,1.63+i%4*0.04,0)
    draw.mesh.material.transparent=true
    draw.mesh.material.alphaTest=0.15
    return { draw, sign:i%2?1:-1, offset:Math.floor(i/2)*unpaidLength/8+(i%2)*8.2 }
  })
  return (time:number,yaw:number,p:Point)=>{
    root.visible=inUnpaid(p)
    if(!root.visible)return
    for(const {obj,p:q} of pieces) {
      const t=clamp(((q.x-p.x)*q.c+(p.z-q.z)*q.s)/q.length)
      obj.visible=Math.hypot(q.x-q.c*t*q.length-p.x,q.z+q.s*t*q.length-p.z)<22
    }
    for(const {draw,sign,offset} of people){
      const walk=time*(sign>0?1.32:1.12)
      const d=((sign*walk+offset)%unpaidLength+unpaidLength)%unpaidLength
      const q=corridorPose(d,sign*1.07)
      const range=gap(q,p)
      if(range>19 || d<2.3 || d>unpaidLength-0.9) {draw.hide();continue}
      const side=1.07+clamp((2.7-range)/1.64)*1.04
      const pos=corridorPose(d,sign*side)
      const right=sign*Math.cos(q.yaw-yaw)<0
      const fade=clamp(Math.min(d-2.3,unpaidLength-0.9-d,19-range)*0.5)
      draw.mesh.material.opacity=fade
      draw(pos.x,pos.z,right?'right':'left',walk,true,0,yaw,false,fade>0.7)
    }
  }
}
