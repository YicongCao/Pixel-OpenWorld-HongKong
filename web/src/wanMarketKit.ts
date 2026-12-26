import * as T from 'three'
import { Module, label, paint, print, seeded, type Art } from './art'
import { gap, local, type Point, type Pose } from './road'
import { along, type MarketNode } from './wanMarketLayout'

export const pi=Math.PI,half=pi/2,sides=[-1,1]
export const ink='#302939',iron='#424550',zinc='#919d9e',cream='#f9e9c8',light='!#ffefa2'
export const red='#bc2c2c',jade='#206565',navy='#233c54',amber='#f1ac3a',white='#efeeec'
export const glass=new T.MeshPhongMaterial({color:'#b1dcdf',transparent:true,opacity:.21,
  side:T.DoubleSide,depthWrite:false})
glass.forceSinglePass=true
export const zero={x:0,z:0,yaw:0}
export const axis=(p:Pose,u:number,v:number,turn=0):Pose=>({...local(p,u,v),yaw:p.yaw+turn})
export const midpoint=(a:Point,b:Point)=>axis(along(a,b),gap(a,b)*.5,0)
export const v3=(x:number,y:number,z:number):MarketNode=>({x,y,z})
export type Paint=string|T.Material
export type Frame=MarketNode & {angle:number,time:number,hour:number,rain:number,day:number,
  lower:boolean,indoors:boolean,active?:number}
type Cut='wall'|'low'|'deck'|'sub'|'subDeck'|'any'|'anyDeck'
type Rule=(f:Frame)=>boolean
type Cell={obj:T.Group,box:T.Box3,cut:Cut,dist:number,x:number,z:number,c:number,s:number,rule?:Rule,
  shadows:T.Object3D[]}
export const face=(a:string,b='',bg=navy,fg=cream,w=420)=>print(label(a,b,fg,bg,w))
export function board(m:Module,texture:T.Material,x:number,y:number,z:number,w:number,h:number,yaw=0,rim=ink) {
  m.box(rim,x,y,z,w+.077,h+.079,.117,0,yaw)
  m.panel(texture,x+.064*Math.sin(yaw),y,z+.064*Math.cos(yaw),w,h,0,yaw)
}
export function beam(m:Module,a:MarketNode,b:MarketNode,color:Paint,d=.05,h=d){
  const len=gap(a,b),dy=b.y-a.y
  m.box(color,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,Math.hypot(len,dy)+.01,h,d,
    0,Math.atan2(a.z-b.z,b.x-a.x),Math.atan2(dy,len))
}

// Mipmapped hand-set tiles. A single material serves contiguous strips of
// different lengths, including mitred joints, with no change of pixel scale.
function masonry(tints:string[],rows:number,cols:number,offset:boolean,seed:number){
  const random=seeded(seed)
  const map=paint(192,192,c=>{
    c.fillStyle='#56535a';c.fillRect(0,0,192,192)
    for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
      const w=192/cols,h=192/rows,u=w*(x+(offset&&y%2?.5:0)),v=h*y
      c.fillStyle=tints[Math.floor(random()*tints.length)]
      c.fillRect(u,v,w-1,h-1)
      c.fillStyle='#fff0ba28';c.fillRect(u,v,w-1,1)
      c.fillStyle='#231e3142';c.fillRect(u,v+h-2,w-1,1)
      c.fillRect(u+w-2,v,1,h-1)
    }
    for(let j=0;j<5600;j++){
      c.fillStyle=j%2?'#ffffff16':'#3824351d'
      c.fillRect(Math.floor(random()*192),Math.floor(random()*192),1+(j%5===2?1:0),1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
}
export function strip(parent:T.Object3D,path:Point[],v0:number,v1:number,y:number,surface:Paint,name:string,scale=3.8) {
  const pos:number[]=[],uv:number[]=[],tris:number[]=[]
  let d=0
  for(let i=0;i<path.length;i++) {
    if(i)d+=gap(path[i-1],path[i])
    const a=along(path[Math.max(0,i-1)],path[Math.max(1,i)]).yaw
    const b=along(path[Math.min(path.length-2,i)],path[Math.min(path.length-1,i+1)]).yaw
    const x=Math.sin(a)+Math.sin(b),z=Math.cos(a)+Math.cos(b)
    const k=1/Math.max(.62,1+Math.cos(a-b))
    const lip=i===0?-.014:i===path.length-1?.014:0
    for(const v of [v0,v1]){
      pos.push(path[i].x+x*k*v+z*lip,y,path[i].z+z*k*v-x*lip)
      uv.push(d/scale,v/scale)
    }
    if(i)tris.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tris)
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,typeof surface==='string'?new T.MeshLambertMaterial({color:surface}):surface)
  mesh.receiveShadow=true
  mesh.name=name
  parent.add(mesh)
  return mesh
}

// Bounds in each module's own frame stop a long diagonal building from
// cutting out merely because its world AABB overlaps a neighbouring path.
export function marketKit(parent:T.Group,art:Art) {
  const cells:Cell[]=[]
  const envelopes=new Map<string,T.Box3>()
  let indoors=false
  const surface=new T.Group(),below=new T.Group()
  surface.name='WAC · outdoor pavements'
  below.name='WAC · below Lee Tung'
  parent.add(surface,below)
  const paving=masonry(['#b5a69a','#c3b2a4','#a2958e','#bcaba0','#baada1'],12,6,true,191)
  const brick=masonry(['#ad796b','#b07863','#956d60','#9a675c','#98665b'],16,8,true,627)
  const sett=masonry(['#817872','#93867b','#97857a','#857569','#766f6a'],16,12,true,779)
  const stone=masonry(['#d2c5aa','#d6c7af','#cdc0ad','#d3c6b1'],6,6,false,319)
  const mosaic=masonry(['#babab7','#b8bcb6','#b1b4b0','#bac0ba'],12,12,false,392)
  const texture=art.asphalt.clone()
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  const asphalt=new T.MeshLambertMaterial({map:texture})
  const register=(obj:T.Group,name:string,p:Pose=zero,cut:Cut='wall',dist=46,rule?:Rule)=>{
    obj.name='WAC · '+name
    obj.userData.indoors=indoors
    parent.add(obj)
    let box=new T.Box3().setFromObject(obj)
    if((cut==='wall'||cut==='sub')&&p!==zero){
      // A row's upper rooms, bracing, projecting sign and ground unit form
      // a single cut, even when their individual depth extents differ.
      const key=[p.x,p.z,p.yaw,cut].join('/')
      const block=envelopes.get(key)
      if(block)box=block.union(box)
      else envelopes.set(key,box)
    }
    obj.position.set(p.x,0,p.z)
    obj.rotation.y=p.yaw
    const shadows=obj.children.filter(m=>m.castShadow)
    cells.push({obj,box,cut,dist,x:p.x,z:p.z,c:Math.cos(p.yaw),s:Math.sin(p.yaw),rule,shadows})
    return obj
  }
  const place=(m:Module,name:string,p:Pose=zero,cut:Cut='wall',dist=46,rule?:Rule)=>
    register(m.finish(parent,name),name,p,cut,dist,rule)
  function show(f:Frame){
    surface.visible=!f.lower
    below.visible=f.lower
    const ca=Math.cos(f.angle),sa=Math.sin(f.angle)
    for(const {obj,cut,box:{min:a,max:b},x,z,c,s,dist,rule,shadows} of cells){
      obj.visible=false
      if(f.indoors&&!obj.userData.indoors&&cut!=='deck'&&cut!=='anyDeck')continue
      if(rule&&!rule(f))continue
      if(cut!=='any'&&cut!=='anyDeck'&&((cut==='sub'||cut==='subDeck')!==f.lower))continue
      const dx=f.x-x,dz=f.z-z,u=c*dx-s*dz,v=s*dx+c*dz
      const du=Math.max(0,a.x-u,u-b.x),dv=Math.max(0,a.z-v,v-b.z)
      if(du*du+dv*dv>dist*dist)continue
      const hu=sa*c-ca*s,hv=ca*c+sa*s
      const cx=(b.x+a.x)*.5-u,cz=(b.z+a.z)*.5-v
      const w=(b.x-a.x)*.5,d=(b.z-a.z)*.5
      const depth=hu*cx+hv*cz,sideGap=Math.abs(hv*cx-hu*cz)-Math.abs(hv)*w-Math.abs(hu)*d
      const front=depth+Math.abs(hu)*w+Math.abs(hv)*d
      if(sideGap>17.2-.38*Math.min(18,front)||front< -42)continue
      // The elevated market hall is inside the podium. Its stalls cannot
      // be seen through the solid shopfronts across from the toy street.
      if(obj.userData.indoors&&!f.indoors&&cut==='low'&&du*du+dv*dv>81)continue
      if(cut==='low'&&(front< -23||depth-Math.abs(hu)*w-Math.abs(hv)*d>10))continue
      if(cut==='wall'||cut==='sub'){
        // Open a coherent viewing window, including its left and right edges.
        // The facade, windows, cables and projecting signs share the same cut.
        if(sideGap<12.6&&depth>-.26)continue
        if(sideGap<12.1&&hv<-.22&&front>1.7&&v>0)continue
      }
      const height=obj.userData.lift??0
      if(cut!=='deck'&&cut!=='subDeck'&&cut!=='anyDeck'&&b.y+height>f.y+.44){
        // The orbit, street pitch and rise are continuous. Use a conservative
        // envelope of the three lenses through the hero's hat and feet.
        const side=cut==='low'?.68:1.15
        const iu=1/(Math.abs(hu)<.00001?.00001:hu),iv=1/(Math.abs(hv)<.00001?.00001:hv)
        const padU=Math.abs(hv)*side+.14,padV=Math.abs(hu)*side+.14
        const xmin=(a.x-u-padU)*iu,xmax=(b.x-u+padU)*iu
        const zmin=(a.z-v-padV)*iv,zmax=(b.z-v+padV)*iv
        const near=Math.max(.08,Math.min(xmin,xmax),Math.min(zmin,zmax),(a.y+height-f.y-2.34)/.62)
        const far=Math.min(44,Math.max(xmin,xmax),Math.max(zmin,zmax),(b.y+height-f.y-.12)/.428)
        if(far>=near)continue
      }
      // Keep shadows on building massing. Outside the close foreground,
      // fittings and the wheels beneath the counters need no second pass.
      const shade=cut==='wall'&&b.y>8||du*du+dv*dv<139
      for(const mesh of shadows)mesh.castShadow=shade&&(!obj.userData.trim||du*du+dv*dv<37)
      obj.visible=true
    }
  }
  return {parent,place,register,show,surface,below,paving,brick,sett,stone,mosaic,asphalt,
    interior:(enabled:boolean)=>{indoors=enabled}}
}
export type MarketKit=ReturnType<typeof marketKit>
