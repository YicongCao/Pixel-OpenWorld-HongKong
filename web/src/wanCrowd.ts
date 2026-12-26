import * as T from 'three'
import { type Art, Module } from './art'
import { actor } from './actor'
import { stream } from './islandLife'
import { clamp,gap,local,type Point } from './road'
import { courtWalk,johnstonSouth,johnstonNorth,wanRamps,wacA3,wanPaths } from './wanChaiLayout'
import { wacWalk } from './islandLayout'
import { wanAtOffset,wanRailSlope } from './wanTramLayout'

// Keep the two flows separate at the foot of the one-way morning climb.
// Nobody on these pavements may drift into a rail crossing.
export function wanCrowd(scene:T.Group,art:Art){
  const root=new T.Group()
  root.name='Wan Chai · people'
  scene.add(root)
  const [stairs,up]=wanRamps,west=wanPaths[4]
  const gate=wanPaths[7][1]
  const landing={x:1119.283,z:-34.104,y:.22},aisle={x:1119.337,z:-27.71,y:.22}
  const out=stream(root,art,'offices to Johnston Road',[wacWalk[5],wacWalk[6],wanPaths[1][1],
    ...stairs,west[1],landing,aisle,{x:1121.743,z:-24.212},wanPaths[3].at(-1)!,...johnstonNorth.slice(8,15).reverse()],9,.618)
  const inbound=stream(root,art,'A3 to offices',[wacA3,gate,{x:1128.164,z:-34.169},
    landing,wanPaths[5][1],up[1],up[0],wanPaths[2][1],wanPaths[1][1],wacWalk[6],wacWalk[5]],11,-.66)
  const stadium=stream(root,art,'court to A3',[...courtWalk.slice(0,4).reverse(),...johnstonNorth.slice(9,20),
    gate,wacA3],10,-.84)
  const westbound=stream(root,art,'street to market',johnstonSouth,29,-.668)
  const returnTrip=stream(root,art,'shops to Fleming',johnstonNorth.slice(18),13,.793)
  const crate=provisions(root,art)
  return (p:Point,time:number,hour:number,rain:boolean,day:number,yaw:number)=>{
    const midday=hour>11.7&&hour<14.2,returning=hour>16.46&&hour<19.5
    const afternoon=hour>13.8&&hour<21.4,late=hour<6.7||hour>22.91
    const offices=day%7<5,rush=offices&&(hour<9.5||returning),weekend=!offices
    const shops=late?4:midday||returning||weekend?29:18
    if(p.x>1198||p.x<1048||p.z>135||p.z< -184){root.visible=false;return 0}
    root.visible=true
    return out(time,late?1:rush&&returning||midday?9:4,rain,yaw,false,0,p)
      +inbound(time,late?1:rush&&!returning?11:5,rain,yaw,false,0,p)
      +stadium(time,late||rain?0:afternoon||weekend?10:3,false,yaw,hour<17,3.6,p)
      +westbound(time,shops,rain,yaw,returning,midday?6:2,p)
      +returnTrip(time,late?2:midday||rush?13:8,rain,yaw,!returning,0,p)
      +crate(p,time,hour,yaw)
  }
}

function provisions(root:T.Group,art:Art){
  const trolley=new Module(),stores=new Module(),steel='#a6a49a',ink='#322b30'
  const bins=['#a94335','#30594b','#ac693d']
  const attendant=actor(root,art,1,1.634)
  const pile=new Module(),box=new Module(),fruit=new T.IcosahedronGeometry(.5,0)
  for(const m of [pile,box]){
    const tint=m===pile?bins[0]:bins[1]
    m.box(tint,0,.132,0,.716,.264,.514)
    for(const d of [-1,1]){
      m.box('#dda869',d*.361,.152,0,.021,.218,.399)
      m.box('#ecbc75',0,.173,d*.264,.601,.116,.015)
      for(let n=0;n<7;n++)m.box(tint,-.264+.09*n,.173,.279*d,.052,.126,.031)
    }
    for(let i=0;i<12;i++)m.add(fruit,m===box?'#f8bc51':'#ca4831',
      -.227+i%4*.15,.31+(i%3)*.012,-.154+Math.floor(i/4)*.158,.161,.169,.164)
  }
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const x=j*.829-.412
    stores.box(bins[1+k],x,.343+k*.284,0,.759,.256,.472)
    for(let i=-3;i<=3;i++)stores.box('#9b835e',x+i*.091,.333+k*.284,.238,.056,.109,.031)
  }
  trolley.box('#477475',0,.306,0,.908,.086,.636)
  for(const d of [-1,1]){
    trolley.box(steel,-.463,.732,d*.259,.045,.981,.055,0,0,.19)
    for(const s of [-1,1])trolley.pipe(ink,.344*d,.098,s*.239,.187,.113,Math.PI/2)
  }
  trolley.box(steel,-.556,1.188,0,.067,.067,.579)
  trolley.box('#ae7f49',0,.51,0,.741,.302,.539)
  const cart=trolley.finish(root,'Johnston · hand truck'),bay=stores.finish(root,'Johnston · doorway delivery')
  const orange=box.finish(root,'Johnston · handover'),red=pile.finish(root,'Johnston · produce')
  const z=27.331,home={x:wanAtOffset(z,10.386),z,yaw:Math.atan(wanRailSlope(z))-Math.PI/2}
  bay.position.set(home.x,0,home.z)
  bay.rotation.y=home.yaw
  const station=local(home,.401,0)
  red.position.set(station.x,.771,station.z);red.rotation.y=home.yaw
  const dest=local(home,-.417,0)
  return (viewer:Point,clock:number,hour:number,angle:number)=>{
    const active=hour>=6.75&&hour<11.52
    const visible=gap(viewer,home)<44&&hour>6.4&&hour<18
    bay.visible=red.visible=orange.visible=visible
    cart.visible=visible&&active
    if(!cart.visible){
      attendant.hide()
      orange.position.set(dest.x,.774,dest.z)
      return 0
    }
    const t=clock%48
    // Freight approaches and returns along the shop side, never the tracks.
    const phase=clamp(t/15)-clamp((t-27)/15),u=15.87-phase*16.272
    const truck=local(home,u,1.363-1.994*clamp((u-14.49)/1.373))
    cart.position.set(truck.x,.22,truck.z)
    cart.rotation.y=home.yaw+Math.PI
    const reach=clamp((t-15.6)/1.31)-clamp((t-21.7)/2.56)
    const lift=clamp(t-15.47)-clamp(t-18.33)
    const pass=clamp((t-16.47)/1.86)
    if(t>41.71)orange.visible=false
    orange.position.set(truck.x+(dest.x-truck.x)*pass,.885-.111*pass+.454*lift,truck.z+(dest.z-truck.z)*pass)
    orange.rotation.y=home.yaw
    const q=local(home,u+.953-.095*reach,1.382-.787*reach-1.994*clamp((u-14.49)/1.373))
    if(t>41.71||gap(q,viewer)<.78){attendant.hide();return 0}
    const forward=Math.cos(angle-home.yaw)<0
    attendant(q.x,q.z,forward?'right':'left',phase*16.272,t<15||t>27,.22,angle)
    return 1
  }
}
