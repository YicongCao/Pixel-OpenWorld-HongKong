import * as T from 'three'
import { actor } from './actor'
import { Module, shade, type Art } from './art'
import type { Game } from './journey'
import { crossing, refuge, delivery, meet, roadY, takeaway } from './lockhartActivity'
import { lockAxis, lockCrossings } from './lockhartLayout'
import { ease, type Walk } from './modyActivity'
import { gap, type Pose } from './road'

const pi=Math.PI, tyre='#292d37', steel='#aeb6ae', amber='#e99b2c', ink='#383e48'
const both=[-1,1], floor=.22
type Frame={u:number,v:number,yaw:number,g:Game}
type Run=(frame:Frame)=>number
const clearance=({u,v}:Frame,x:number,z:number)=>ease(Math.hypot(u-x,v-z),.54,1.1)

// Each local frame shares its origin with the corresponding shop or crossing.
// Only the visible stretch evaluates its tracks or changes atlas offsets.
function stage(parent:T.Group,name:string,at:Pose,create:(group:T.Group)=>Run){
  const group=new T.Group(),c=Math.cos(at.yaw),s=Math.sin(at.yaw)
  parent.add(group)
  group.name='Lockhart · '+name
  group.position.set(at.x,0,at.z)
  group.rotation.y=at.yaw
  const run=create(group)
  return (g:Game,yaw:number)=>{
    group.visible=gap(g.p,at)<31
    if(!group.visible)return 0
    const x=g.p.x-at.x,z=g.p.z-at.z
    return run({u:x*c-z*s,v:x*s+z*c,yaw:yaw-at.yaw,g})
  }
}

const canopy=new T.ConeGeometry(.583,.224,8)
function pedestrian(group:T.Group,art:Art,row:number,h:number,colour?:string){
  const draw=actor(group,art,row,h),brolly=new T.Group(),ribs=new Module()
  draw.mesh.name='Lockhart · walker'
  draw.mesh.material.alphaHash=true
  draw.mesh.material.alphaTest=.032
  if(colour){
    const m=new Module()
    m.box(steel,0,.418,0,.032,1.054,.032)
    m.box(ink,0,-.017,0,.058,.181,.058)
    m.finish(brolly,'Lockhart · umbrella handle')
    ribs.add(canopy,colour,0,-.112,0,1,1,1)
    for(let j=0;j<8;j++){
      const a=(j+.5)*pi/4
      ribs.box('#f3dcb9',.523*Math.sin(a),-.223,.523*Math.cos(a),.429,.033,.041,0,a)
    }
    ribs.finish(brolly,'Lockhart · folding canopy').position.y=.933
    group.add(brolly)
  }
  return (f:Frame,q:Walk|undefined,face:number,open=0,y=floor)=>{
    brolly.visible=false
    const alpha=q?q.alpha*clearance(f,q.u,q.v):0
    if(!q||alpha<.035){draw.hide();return 0}
    const side=(q.move&&Math.abs(q.du)>.05?q.du:face)*Math.cos(f.yaw)-(q.move?q.dv:0)*Math.sin(f.yaw)
    draw.mesh.material.opacity=alpha
    draw(q.u,q.v,side<0?'left':'right',q.distance,q.move,y,f.yaw,false,alpha>.55)
    const wet=f.g.rainAmount
    if(colour&&wet>.02&&alpha>.3){
      const k=ease(open*alpha,.48,1)
      brolly.visible=true
      // Collapse the ribs before swinging the folded canopy down.
      brolly.position.set(q.u-.268,y+h*.641,q.v+.217)
      ribs.root.scale.set(.138+.862*k,3.1-2.1*k,.138+.862*k)
      brolly.rotation.set(3.02*(1-ease(open*alpha,0,.48)),f.yaw,.184-.433*k,'YXZ')
    }
    return Number(alpha>.42)
  }
}

function shadow(group:T.Group,art:Art,u:number,v:number,w:number,d:number,y:number){
  const m=new Module()
  m.panel(shade(art.contact),u,y,v,w,d,-pi/2)
  m.finish(group,'Lockhart · contact')
}

// A short wheelbase box body. The real opening, sill, cargo and hatch
// share a single rear datum; the cab is at the +u end of the kerb lane.
function goodsVan(group:T.Group,art:Art){
  const m=new Module(),cream='#f4d391',glass='#314f60',ochre='#ae561f'
  m.box(tyre,2.49,.431,0,4.87,.204,1.67)
  m.box(ink,2.44,.561,0,4.93,.145,1.861)
  m.box('#96735b',1.65,.661,0,3.28,.098,1.876)
  m.box(amber,1.667,2.314,0,3.402,.118,1.94)
  m.box(ochre,3.22,1.45,0,.126,1.657,1.871)
  m.box(amber,4.128,.907,0,1.633,.79,1.841)
  m.box(glass,4.021,1.556,0,1.298,.748,1.735)
  m.box(glass,4.757,1.579,0,.229,.765,1.75,0,0,.289)
  m.box(amber,4.032,1.982,0,1.438,.174,1.853)
  m.box(ink,4.982,.867,0,.099,.378,1.19)
  for(let j=0;j<4;j++)m.box(steel,5.04,.732+j*.076,0,.04,.025,1.084)
  m.box(tyre,4.99,.542,0,.14,.184,1.926)
  m.box('#ebead7',5.073,.536,0,.04,.161,.506)
  m.box('#f9c72b',-.052,.486,0,.054,.153,.527)
  for(const s of both){
    m.box(amber,1.651,1.436,.909*s,3.292,1.706,.116)
    m.box(cream,1.654,1.253,.974*s,3.197,.292,.041)
    m.box(ochre,1.654,1.002,.976*s,3.197,.151,.04)
    for(let j=0;j<=6;j++)m.box(j%6?'#de8c27':steel,j*.538+.041,1.472,.98*s,.051,1.718,.054)
    m.box(steel,1.642,.66,.966*s,3.262,.092,.059)
    m.box(tyre,3.964,1.21,.934*s,1.193,.059,.056)
    m.box(steel,3.62,1.085,.942*s,.244,.058,.042)
    m.box(amber,3.509,1.607,.88*s,.176,.778,.103)
    m.box(amber,4.753,1.599,.89*s,.078,.786,.089,0,0,.288)
    m.box('#608595',4.162,1.829,.876*s,1.041,.093,.027)
    m.box(ink,4.69,1.367,.989*s,.086,.064,.31)
    m.box(ink,4.675,1.539,1.093*s,.213,.316,.139)
    m.box('#f9e9bb',4.975,.905,.768*s,.064,.289,.244)
    m.box('#b7392f',-.041,.69,.827*s,.085,.232,.214)
    m.box('#fac257',-.041,.913,.827*s,.087,.133,.214)
    for(const u of [1.01,4.226]){
      m.pipe(tyre,u,.359,.854*s,.718,.289,pi/2)
      m.pipe(steel,u,.359,1.003*s,.438,.031,pi/2)
      m.pipe(ink,u,.359,1.026*s,.228,.046,pi/2)
    }
  }
  for(let i=0;i<3;i++)m.box(i%2?'#916443':'#ae8561',2.117,.935+i*.443,0,1.94,.43,1.539)
  m.finish(group,'Lockhart · kerbside goods van',1,6).position.y=roadY
  shadow(group,art,3.52,6,7.2,3.12,roadY+.032)
  const door=new Module()
  door.box('#cbccc3',0,-.773,0,.076,1.548,1.787)
  for(let i=1;i<12;i++)door.box('#878783',-.048,-.128*i,0,.024,.021,1.79)
  door.box('#934d29',-.044,-.841,0,.022,.387,1.77)
  door.box(ink,-.078,-1.387,0,.085,.053,.394)
  const hatch=door.finish(group,'Lockhart · roller shutter',.937,6)
  hatch.position.y=roadY+2.281
  return hatch
}

function consignment(group:T.Group,art:Art){
  const truck=goodsVan(group,art), trolley=new Module(), box=new Module(), stand=new Module()
  const rust='#8d4540'
  for(const s of both){
    trolley.box(rust,0,.256,s*.32,1.302,.067,.042)
    trolley.box(ink,-.85,.654,s*.251,.054,.971,.061,0,0,.457)
    for(const j of both){
      trolley.pipe(tyre,s*.428,.112,j*.266,.224,.098,pi/2)
      trolley.pipe('#477c91',s*.428,.112,j*.321,.112,.022,pi/2)
    }
    box.box('#446d66',s*.256,.173,0,.062,.361,.502)
    stand.box(ink,.72+.36*s,.135,-1.14,.063,.27,.48)
  }
  for(let j=-4;j<=4;j++)trolley.box('#865844',j*.144,.258,0,.098,.062,.624)
  trolley.box(ink,-1.052,1.069,0,.061,.057,.597)
  const cart=trolley.finish(group,'Lockhart · flatbed')
  shadow(cart,art,0,0,1.82,.974,.034)
  for(let j=0;j<5;j++)box.box(j%2?'#ad6d40':'#deb277',0,j*.07+.035,0,.822,.068,.47)
  box.box('#f6e6c2',0,.173,.242,.305,.107,.014)
  const boards=box.finish(group,'Lockhart · bound boards')
  const timber=boards.children[0] as T.InstancedMesh<T.BufferGeometry,T.MeshLambertMaterial>
  timber.material=timber.material.clone()
  timber.material.alphaHash=true
  stand.box('#98806b',.72,.291,-1.14,.914,.042,.535)
  stand.finish(group,'Lockhart · receiving bench',0,0).position.y=floor
  const driver=pedestrian(group,art,1,1.697), clerk=pedestrian(group,art,3,1.663)
  const passer=pedestrian(group,art,2,1.62,'#257976')
  return (f:Frame)=>{
    const a=delivery(f.g.time,f.g.rainAmount)
    truck.scale.y=1-.955*a.shutter
    cart.position.set(a.cart.u,roadY,a.cart.v)
    const b=a.parcel
    boards.position.set(b.u,b.y,b.v)
    timber.material.opacity=b.alpha*clearance(f,b.u,b.v)
    boards.visible=timber.material.opacity>.035
    return driver(f,a.porter,1,0,roadY)+clerk(f,a.clerk,1)+passer(f,a.passer,1,a.open)
  }
}

function takeawayBags(group:T.Group,art:Art){
  const make=(tint:string)=>{
    const m=new Module()
    m.box(tint,0,0,0,.34,.306,.212)
    m.box('#f6cb83',0,-.071,0,.348,.05,.221)
    m.box('#fff3cd',0,.047,.112,.165,.086,.014)
    for(const s of both)m.box('#e8cf95',s*.08,.207,0,.029,.129,.054)
    m.box('#e8cf95',0,.263,0,.187,.029,.054)
    const bag=m.finish(group,'Lockhart · paper bag')
    return (f:Frame,p:ReturnType<typeof takeaway>['bagA'])=>{
      bag.visible=!!p&&p.alpha>.21&&clearance(f,p.u,p.v)>.26
      if(p)bag.position.set(p.u,p.y,p.v)
    }
  }
  const bagA=make('#be412f'),bagB=make('#297473')
  const counter=pedestrian(group,art,3,1.634),first=pedestrian(group,art,2,1.667,'#81365a')
  const second=pedestrian(group,art,0,1.706,'#375e86')
  return (f:Frame)=>{
    const {time,hour,rainAmount}=f.g
    const q=takeaway(time,rainAmount,hour>=11.5&&hour<14.5||hour>=17.7&&hour<19.3)
    bagA(f,q.bagA)
    bagB(f,q.bagB)
    return counter(f,q.staff,-1)+first(f,q.first,1,q.a)+second(f,q.second,-1,q.b)
  }
}

function colleagues(group:T.Group,art:Art){
  const friend=pedestrian(group,art,2,1.611,'#bb6541'),worker=pedestrian(group,art,0,1.721,'#315968')
  const folder=new Module()
  folder.box('#894737',0,0,0,.448,.297,.114)
  folder.box('#4b3641',0,.086,0,.459,.096,.127)
  folder.box(amber,0,.053,.072,.076,.062,.021)
  for(const s of both)folder.box(ink,.096*s,.173,0,.029,.119,.046)
  folder.box(ink,0,.228,0,.215,.038,.046)
  const bag=folder.finish(group,'Lockhart · folio')
  return (f:Frame)=>{
    const {time,rainAmount}=f.g
    const a=meet(time,rainAmount),p=a.worker
    bag.visible=!!p&&p.alpha>.4&&clearance(f,p.u,p.v)>.42
    if(p){
      bag.position.set(p.u+.314,.993,p.v+.183)
      bag.rotation.z=p.move?.153*Math.sin(p.distance*4.33):0
    }
    return friend(f,a.friend,-1,a.a)+worker(f,p,1,a.b)
  }
}

function lights(i:number,art:Art,group:T.Group){
  const [a,b]=lockCrossings[i],length=gap(a,b)
  const pair=[pedestrian(group,art,i%4,1.701,'#367c80'),pedestrian(group,art,(i+1)%4,1.629,'#c55b36')]
  return (f:Frame)=>{
    const {clock,hour,rainAmount,day}=f.g
    const peak=hour>=11.5&&hour<14.5||day%7<5&&(hour<9.5||hour>=17&&hour<19.6)
    const single=(j:number)=>{
      const p=peak||!j?crossing(i,clock,j):undefined
      const drop=p?ease(p.u,-.62,.48)-ease(p.u,length-.48,length+.62):0
      return pair[j](f,p,1,rainAmount,floor-.105*drop)
    }
    return single(0)+single(1)
  }
}

export function lockhartLife(top:T.Group,art:Art){
  const root=new T.Group()
  root.name='Lockhart · daily life'
  top.add(root)
  function shop(z:number,name:string,from:number,to:number,create:(group:T.Group,art:Art)=>Run){
    return stage(root,name,lockAxis(z,-9),group=>{
      const run=create(group,art)
      return f=>{
        group.visible=f.g.hour>=from&&f.g.hour<to
        return group.visible?run(f):0
      }
    })
  }
  const runs=[
    shop(-293,'goods receipt',6.25,10.75,consignment),
    shop(-361,'lunch counter',10.5,21.5,takeawayBags),
    shop(-222,'leaving work',16.75,21,colleagues),
    stage(root,'refuge queue',{...lockCrossings[7][0],yaw:0},group=>{
      const pair=[pedestrian(group,art,0,1.677,'#31736b'),pedestrian(group,art,2,1.711,'#b34d45')]
      return f=>pair.reduce((n,draw,j)=>{
        const q=refuge(f.g.clock,j)
        const drop=q?ease(q.u,-.37,.37)-ease(q.u,5.78,6.49)+ease(q.u,9.1,9.76)-ease(q.u,15.18,15.92):0
        return n+draw(f,q,1,f.g.rainAmount,floor-.109*drop)
      },0)
    }),
    ...[4,5,6].map(i=>{
      const [a,b]=lockCrossings[i]
      return stage(root,'crossing queue '+i,{...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)},group=>lights(i,art,group))
    }),
  ]
  return (g:Game,yaw:number)=>{
    const p=g.p
    root.visible=p.z> -395&&p.z< -162&&p.x>988&&p.x<1119&&Math.abs(p.y-floor)<1.63&&g.hour>=6&&g.hour<22.5
    if(!root.visible)return 0
    let count=0
    for(const run of runs)count+=run(g,yaw)
    return count
  }
}
