import * as T from 'three'
import { Module, label, print, repeated, type Art } from './art'
import { mongKokCrossings } from './mongKokLayout'
import { shops } from './mongKokShops'
import { forest } from './mongKokForest'
import { market } from './mongKokMarket'
import type { Node } from './network'

const pi=Math.PI,iron='#30333e',stone='#8e8883',ochre='#dcab47'
function pavement(scene:T.Object3D,solid:T.Object3D,art:Art) {
  const m=new Module(),road=new T.MeshLambertMaterial({map:repeated(art.asphalt,3,12)})
  const brick=new T.MeshLambertMaterial({map:repeated(art.paving,5,11),color:'#bd8369'})
  const pale=new T.MeshLambertMaterial({map:repeated(art.paving,5,11),color:'#cfc0ac'})
  m.box('#736764',-938,.018,-247,142,.282,96)
  for(const [x,z,w,d,finish] of [
    [-935,-237.03,44,74,brick],[-948.63,-206.69,15.8,14.14,pale],
    [-942.6,-259,53,35,pale],[-969,-282.03,27.4,19.97,pale],
  ] as const)m.box(finish,x,.186,z,w,.064,d)
  // Both lanes and crossings use the player's .22 datum. No implicit
  // grade change where the two pedestrian streets meet Nathan's pavement.
  m.box(brick,-939,.194,-244,142,.044,60.6)
  m.box(pale,-934,.191,-246,65,.052,90.5)
  for(const x of [-952.72,-910.396]){
    const west=x< -940?-219.562:-201.48
    const d=290+west
    m.box(road,x,.202,west-d/2,3.448,.037,d)
    for(const s of [-1,1]){
      m.box(ochre,x+1.511*s,.225,west-d/2,.061,.006,d)
      m.box(stone,x+1.727*s,.224,west-d/2,.162,.018,d)
    }
  }
  for(const z of [-217.65,-269.87]){
    m.box(road,-935,.213,z,144,.019,4.18)
    for(const x of [-980.47,-931.56,-889.17]){
      const w=x< -960?51:x< -900?38:38.21
      for(const s of [-1,1]) {
        m.box(stone,x,.227,z+s*2.112,w,.02,.199)
        for(const shift of [1.91,1.78])m.box(ochre,x,.23,z+shift*s,w,.011,.06)
      }
      for(let i=-3;i<=3;i++)m.box('#dfdbce',x+4.45*i,.229,z,1.196,.011,.074)
    }
  }
  const stripe='#d6af55'
  for(const z of [-220.17,-238.496,-248.929,-264.67,-275.33])for(let i=0;i<31;i++){
    m.box(i%6===0?'#ad803b':stripe,-916.87-i*.995,.225,z,.973,.011,.229)
    if(i%6===0)for(let j=-2;j<=2;j++)m.box('#6b624e',-916.87-i*.995+j*.141,.234,z,.049,.008,.117)
  }
  for(const x of [-948.32,-955.11,-913.069])for(const z of [-230.521,-256.663]) {
    m.box('#cca250',x,.224,z,.253,.011,17.92)
    for(let i=-4;i<=4;i++)m.box('#ac8861',x,.231,z+i*1.984,.267,.005,.021)
  }
  for(const x of [-946.051,-929.51,-917.234]) {
    m.pipe('#433f3f',x,.225,-242.97,.755,.011)
    m.pipe('#726658',x,.233,-242.97,.672,.012)
    for(let i=-2;i<=2;i++)m.box('#463d38',x,.241,-242.97+i*.089,.434,.005,.033)
  }
  m.finish(scene,'Mong Kok · pavement')
  const controls=mongKokCrossings.map(([a,b])=>{
    const m=new Module(),dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
    const red=new T.MeshBasicMaterial(),green=new T.MeshBasicMaterial()
    for(let i=-4;i<=4;i++)m.box('#ebba4e',i*.493,.246,0,.253,.009,2.22)
    for(const s of [-1,1]){
      const x=(length/2-1.308)*s,z=1.522*s
      m.box('#be9336',x,.241,0,.458,.019,2.128)
      const pole=new Module()
      pole.pipe(stone,x,1.684,z,.103,2.941)
      pole.box(iron,x,2.637,z,.321,.842,.418)
      for(const f of [-1,1]){
        pole.pipe(f>0?red:green,x-.178*s,2.63+f*.177,z,.239,.051,0,pi/2)
        pole.box(iron,x-.229*s,2.776+f*.177,z,.176,.037,.313)
      }
      pole.finish(solid,'Mong Kok · signal',(a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(-dz,dx))
    }
    m.finish(scene,'Mong Kok · crossing',(a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(-dz,dx))
    return (active:boolean)=>{
      red.color.set(active?'#592d34':'#ff4d39')
      green.color.set(active?'#57ed92':'#435b54')
    }
  })
  return (wet:boolean,active?:number)=>{
    road.color.set(wet?'#92abc3':'#e8ded3')
    brick.color.set(wet?'#966c67':'#bd8369')
    controls.forEach((pair,i)=>pair(i===active))
  }
}

function signs(scene:T.Object3D) {
  const plates=[
    ['奶路臣街','Nelson St',-954.78,-213.63,.43],
    ['西洋菜南街','Sai Yeung Choi St S',-946.52,-220.095,pi],
    ['山東街','Shantung St',-912.68,-210.23,pi/2],
    ['通菜街','Tung Choi St',-912.44,-240.779,0],
    ['花園街','Fa Yuen St',-958.09,-272.547,pi/2],
  ] as const
  for(const [zh,en,x,z,yaw] of plates){
    const m=new Module()
    m.pipe('#747175',0,1.918,0,.087,3.478)
    m.box(iron,0,3.368,0,2.621,.702,.116)
    const plate=print(label(zh,en,'#232c32','#eee6d7'))
    for(const s of [-1,1])m.panel(plate,0,3.366,s*.069,2.559,.641,0,s>0?0:pi)
    m.pipe('#a2998c',0,.384,0,.143,.306)
    m.finish(scene,'Mong Kok · '+zh,x,z,yaw)
  }
}

export function mongKok(scene:T.Object3D,art:Art){
  const root=new T.Group()
  root.name='Mong Kok'
  scene.add(root)
  const solid=new T.Group()
  root.add(solid)
  const light=pavement(root,solid,art)
  const windows=shops(solid,art)
  signs(solid)
  const climb=forest(solid,art)
  const life=market(root,art)
  const forms=solid.children.map(obj=>{
    const box=new T.Box3().setFromObject(obj).expandByScalar(obj.name.includes('Mong Kok ·')?.65:.18)
    const shop=obj.name.startsWith('Shop')
    // Keep the masonry shell and silhouette at distance. Lighting, labels
    // and fittings only matter on the nearer facades in this narrow grid.
    const trim=shop?obj.children.filter(child=>child instanceof T.InstancedMesh&&
      child.geometry.type!=='BoxGeometry'&&child.count<25):[]
    return {obj,box,trim,shop,centre:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5)}
  })
  const point=new T.Vector3(),dir=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3()
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,day:number,activeCrossing?:number,wet=+rain,seconds=0,since=60)=>{
    root.visible=p.x> -1031&&p.x< -850&&p.z> -344&&p.z< -154
    if(!root.visible)return 0
    point.set(p.x,p.y??.22,p.z)
    dir.set(Math.sin(yaw),.493,Math.cos(yaw)).normalize()
    point.y+=1.56
    ray.set(point,dir)
    point.y-=1.56
    const u=Math.sin(yaw),v=Math.cos(yaw)
    for(const {obj,box,centre,half,shop,trim} of forms){
      const d=box.distanceToPoint(point)
      obj.visible=d<(shop?34:obj.name.includes('Mong Kok ·')?23:52)
      if(shop)for(const mesh of trim)mesh.visible=d<18
      if(!obj.visible)continue
      if(obj.name.includes('flights')||obj.name.endsWith('podium'))continue
      // A single centre ray keeps the hat exposed but can leave only a
      // slit for its surroundings. Cut foreground blocks across the street
      // camera's narrowing frustum, leaving opposing counters and corners.
      if(shop||obj.name==='MOK · E2'||obj.name.includes('FOREST · N')||obj.name.includes('G3')){
        const x=centre.x-p.x,z=centre.z-p.z
        const side=Math.abs(x*v-z*u)-Math.abs(v)*half.x-Math.abs(u)*half.z
        const front=x*u+z*v
        if(front>1&&!(p.z> -204&&obj.name.includes('bank')&&obj.rotation.y<0)&&side<Math.max(3,10.8-front*.24)&&front<36&&box.max.y>point.y+front*.4){
          obj.visible=false;continue
        }
      }
      if((obj.name.endsWith('garden')||obj.name.endsWith('first floor'))&&point.y>box.min.y-.3)continue
      if(ray.intersectBox(box,hit)&&hit.distanceToSquared(point)<39*39)obj.visible=false
    }
    const guests=climb(p,yaw,time,hour,rain)
    light(rain,activeCrossing)
    windows(hour,rain,time,p,day)
    return guests+life(p,yaw,time,hour,rain,day,wet,seconds,since)
  }
}
