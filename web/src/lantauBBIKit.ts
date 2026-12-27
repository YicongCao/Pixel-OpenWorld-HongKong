import * as T from 'three'
import { label, Module, paint, print, seeded, type Art } from './art'
import { beam } from './lantauLinkKit'
import { bbiBelow, bbiRelative } from './lantauBBILayout'
import { clamp, type Point, type Pose } from './road'

export const pi=Math.PI,half=pi/2,sides=[-1,1]
export const steel='#71848a',silver='#a7b5b5',iron='#3a4951',rail='#d0d6c7'
export const shell='#e0dfd2',pearl='#f8efd8',cream='#efdfb5',ivory='#e8eadc'
export const navy='#1d3245',ink='#192933',glaze='#497284',lime='#7fb548'
export const teal='#2c7269',darkTeal='#22514d',aqua='#579e96',jade='#5b8f73'
export const red='#bb4237',coral='#d8632c',gold='#e9b22c',sun='#face45'
export const pearlLight='!#ffedbb',tube='!#f0f6e9'
type XYZ=[number,number,number]
type Ink=string|T.Material
export const bar=(m:Module,c:Ink,[x,y,z]:XYZ,[u,h,v]:XYZ,w=.088,d=w,round=false)=>
  beam(m,c,{x,y,z},{x:u,y:h,z:v},w,d,round)
export const plate=(main:string,en='',bg=navy,fg=pearl,w=354)=>print(label(main,en,fg,bg,w))
export function face(m:Module,sign:T.Material,x:number,y:number,z:number,w:number,h:number,yaw=0,
  edge:Ink=iron,both=false){
  m.box(edge,x,y,z,w+.07,h+.076,.092,0,yaw)
  for(const s of both?sides:[1]){
    m.panel(sign,x+.049*s*Math.sin(yaw),y,z+.049*s*Math.cos(yaw),w,h,0,yaw+(s<0?pi:0))
  }
}

// Each material represents one fixed-size tile of the procedural paving.
// Panels are laid out in metres, so large and small sections share the bond.
type Finish='red brick'|'sand brick'|'walk'|'wall'|'pier'|'mosaic'
function tile(finish:Finish){
  const tile=finish==='wall'||finish==='pier',shop=finish==='mosaic'
  const colors=finish==='red brick'?['#936e5f','#946f5c','#8a6c65','#977261','#ad8470','#927267']:
    finish==='sand brick'?['#b9a380','#ba9f7e','#b99a7f','#cbb07d','#b89576']:
    finish==='wall'?['#e6e4cb','#e3dfcb','#e7e1ce','#dedfce','#e0decb']:
    finish==='pier'?['#a6a8a2','#999d99','#9ca09b','#a8aba2']:
    ['#ac9c88','#b29e83','#beae97','#ad9c87','#a19481']
  const r=seeded(colors.length*73+457)
  const map=paint(256,256,c=>{
    c.fillStyle=tile?'#959c99':shop?'#c9cdbb':'#564f50'
    c.fillRect(0,0,256,256)
    const w=shop?8:tile||finish==='walk'?32:16,h=shop?8:tile?32:finish==='walk'?32:8
    for(let j=0;j<256/h;j++)for(let i=-1;i<256/w;i++){
      const x=i*w+(w>h&&j%2?w*.5:0),y=h*j
      const wave=2.12*Math.sin(i*pi/16)+1.33*Math.sin(i*pi/8)
      const band=wave+j
      c.fillStyle=shop?(band<8?'#dfdfc9':band<12?'#6fbbb3':band<13?'#dc9f41':
        band<22?'#367b8e':band<25?'#ecebcf':'#295267'):colors[Math.floor(r()*colors.length)]
      c.fillRect(x,y,w-1,h-1)
      c.fillStyle='#e9efdc47';c.fillRect(x,y,w-1,1)
      if(tile||shop)continue
      c.fillStyle='#503d3322';c.fillRect(x,y+h-2,w-1,1)
      for(let k=0;k<3;k++)c.fillRect(x+r()*(w-2),y+1+r()*(h-2),1,1)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const material=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:'#ffffff',
    emissiveIntensity:finish==='wall'?.4:shop?.43:finish==='walk'?.288:.014})
  return {map,material}
}
type Sheet=ReturnType<typeof tile>

export type BbiCamera=Point & {y?:number}
type Cut='solid'|'keep'|'roof'|'stair'
type Section='subway'|'surface'|'joint'
type Cell={g:T.Group,q:Pose,b:T.Box3,range:number,cut:Cut,level:Section}
export function bbiKit(parent:T.Group,art:Art){
  const root=new T.Group(),surface=new T.Group(),subway=new T.Group(),joint=new T.Group()
  root.name='Lantau Link · bus interchange'
  surface.name='BBI · surface'
  subway.name='BBI · underpass'
  joint.name='BBI · light wells'
  parent.add(root);root.add(surface,subway,joint)
  const mats=new Map<Finish,Sheet>()
  function paving(m:Module,finish:Finish,rim:[number,number][],height=.224,repeat=3.662){
    if(!mats.has(finish))mats.set(finish,tile(finish))
    const a=mats.get(finish)!
    const g=new T.ShapeGeometry(new T.Shape(rim.map(([x,z])=>new T.Vector2(x,-z))))
    const uv=g.getAttribute('uv')
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/repeat,uv.getY(i)/repeat)
    m.add(g,a.material,0,height,0,1,1,1,-half)
  }
  function sheet(m:Module,finish:Finish,u:number,y:number,v:number,w:number,h:number,
    repeat=3.662,horizontal=true,yaw=0,phaseU=0,phaseV=0){
    if(!mats.has(finish))mats.set(finish,tile(finish))
    const a=mats.get(finish)!
    // Keep a single material across cuts. UV phase follows the ground grid.
    const unit=new T.PlaneGeometry(1,1)
    const uv=unit.getAttribute('uv')
    for(let i=0;i<uv.count;i++)uv.setXY(i,
      (phaseU+u+(uv.getX(i)-.5)*w)/repeat,
      (phaseV+(horizontal?-v:y)+(uv.getY(i)-.5)*h)/repeat)
    m.add(unit,a.material,u,y,v,w,h,1,horizontal?-half:0,yaw)
  }
  const lamps=new T.MeshBasicMaterial({color:'#ffeeba'})
  const cells:Cell[]=[]
  function place(m:Module,q:Pose,title:string,level:Section='surface',cut:Cut='solid',range=127) {
    const target=level==='surface'?surface:level==='subway'?subway:joint
    const g=m.finish(target,'BBI · '+title,q.x,q.z,q.yaw)
    const b=new T.Box3()
    for(const child of g.children)if(child instanceof T.InstancedMesh){
      child.computeBoundingBox()
      if(child.boundingBox)b.union(child.boundingBox)
      if(level==='subway'||range>248)child.castShadow=false
    }
    cells.push({g,q,b,range,cut,level})
    return g
  }

  function activate(p:BbiCamera,yaw:number,hour:number,rain:number,follow:boolean){
    const y=p.y??.22,low=bbiBelow(p)
    root.visible=Math.abs(p.x+2900)<459&&Math.abs(p.z-5500)<530
    if(!root.visible)return null
    const dark=Math.max(clamp((hour-17.78)/1.43),clamp((6.97-hour)/1.58))
    lamps.color.setRGB(.73+.84*dark+.271*rain,.67+.655*dark,.49+.319*dark)
    surface.visible=!low
    subway.visible=low
    for(const {g,b,q,level,cut,range} of cells){
      if(level==='surface'&&low||level==='subway'&&!low)continue
      g.visible=false
      const {u,v}=bbiRelative(p,q),{max,min}=b
      const dx=Math.max(0,u-max.x,min.x-u),dz=Math.max(0,v-max.z,min.z-v)
      const r=dx*dx+dz*dz
      if(r>range*range)continue
      const sn=Math.sin(yaw-q.yaw),cs=Math.cos(yaw-q.yaw)
      const du=(max.x+min.x)*.5-u,dv=(max.z+min.z)*.5-v
      const x=(max.x-min.x)*.5,z=(max.z-min.z)*.5
      const depth=du*sn+dv*cs,extent=Math.abs(sn)*x+Math.abs(cs)*z
      const side=Math.abs(du*cs-dv*sn)-Math.abs(cs)*x-Math.abs(sn)*z
      if(follow){
        if(side>21-.51*Math.min(depth+extent,14)||depth-extent>33||depth+extent< -73)continue
        if(cut==='stair'&&low&&cs>0)continue
        const eye=y+(y>2?-.47:.92)
        if(cut==='roof'&&r<16*16&&y<1.67)continue
        if(cut!=='keep'&&r<35*35&&max.y>eye-.49){
          const margin=cut==='roof'?1.87:cut==='stair'?.24:.57
          const w=margin*Math.abs(cs)+.021,d=margin*Math.abs(sn)+.021
          const invX=1/(Math.abs(sn)<.00001?.00001:sn),invZ=1/(Math.abs(cs)<.00001?.00001:cs)
          const a=(min.x-w-u)*invX,c=(max.x+w-u)*invX
          const e=(min.z-d-v)*invZ,h=(max.z+d-v)*invZ
          const lo=Math.max(.05,Math.min(a,c),Math.min(e,h),(min.y-eye-1.071)/.734)
          const hi=Math.min(34,Math.max(a,c),Math.max(e,h),(max.y-eye+.571)/.349)
          if(hi>lo)continue
        }
      }else if(depth-extent>11||side>17+1.814*Math.max(0,extent-depth))continue
      g.visible=true
    }
    return {low,dark}
  }
  return {root,surface,subway,joint,art,place,sheet,paving,lamps,activate}
}
export type BbiKit=ReturnType<typeof bbiKit>
