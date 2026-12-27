import {lungFungOpen} from './mongKokShops'
import {replenish} from './consignment'
import {shoppingWalk,stallHours,deliveryPose,finished} from './marketDay'
import * as T from 'three'
import { Module, paint, print, seeded, type Art } from './art'
import { actor } from './actor'
import type { Node } from './network'
import { local, type Pose } from './road'
import { createTaxi } from './taxi'
import { mongKokTraffic } from './mongKokLayout'

const pi=Math.PI,iron='#403841',silver='#a79983',warm='!#ffda80'
const fabric=['#c75647','#5771ae','#e9c572','#448689','#c17e99','#cec4ac','#90518b','#527846']
const paired=[-1,1],shade=new T.ConeGeometry(.5,1,10)
const red='#d83e47',grey='#3e4450'

function striped() {
  return new T.MeshLambertMaterial({map:paint(104,112,c=>{
    for(let j=0;j<26;j++){
      c.fillStyle=['#354f8a','#e1cab6','#cd4d4d','#efe3c8'][j%4]
      c.fillRect(j*4,0,4,112)
      c.fillStyle='#2c253536'; c.fillRect(j*4,0,1,112)
    }
    for(let i=0;i<10;i++){
      c.fillStyle=i%2?'#09163b1a':'#eddece3f';c.fillRect(0,i*11,104,11)
    }
  })})
}

function bazaar(scene:T.Object3D) {
  const rand=seeded(893),stripe=striped(),ring=new T.TorusGeometry(.44,.053,6,12)
  const base=new Module(), closed=new Module()
  const awnings:T.Group[]=[],goods:T.Group[]=[]
  for(const side of paired)for(let j=0;j<8;j++){
    const rack=new Module(),roof=new Module()
    const x=-945.61+3.916*j,z=-243.66+side*2.248,w=3.104+rand()*.523
    // The fitted bag shop replaces one pitch. Keep all other seeded heights.
    if(side===-1&&j===4){for(let k=0;k<6;k++)rand();continue}
    for(let n=0;n<2;n++){
      const q=x+(n?.97:-.81)
      base.box('#907250',q,.596,z-.574*side,.973,.557,.113)
      base.box('#594438',q,.656,z-.639*side,.389,.072,.055)
      for(const s of paired)base.box('#543e39',q+s*.379,.569,z-.637*side,.082,.514,.054)
    }
    const colour=fabric[(j+(side>0?0:3))%8]
    // Remove the frames as well as the fabric after closing.
    base.box(iron,x,.876,z,w,.133,1.225)
    base.box('#907156',x,.443,z-side*.22,w-.15,.865,.75)
    closed.box(j%2?stripe:'#577991',x,1.164,z,w,.55,1.3)
    for(const d of paired){
      roof.pipe(iron,d*(w/2-.15),1.491,-.569,.078,2.598)
      base.pipe(silver,x+d*(w/2-.11),.567,z-side*.452,.068,.754)
      base.box('#735541',x+d*.84,.55,z-side*.485,1.295,.621,.214)
    }
    roof.box(silver,0,2.727,-.574,w+.094,.066,.085)
    roof.box(j%3?stripe:colour,0,2.887,0,w+.167,.089,2.621,-.125)
    roof.box(j%3?stripe:colour,0,2.611,1.27,w+.16,.269,.054)
    roof.box(warm,0,2.58,.651,w-.426,.066,.061)
    for(let i=0;i<3;i++)roof.box('#665652',(i-1)*(w/2-.11),2.821,0,.063,.056,2.534,-.126)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*w/6,c=fabric[(i+j*3)%8]
      rack.box(c,u,1.094,.372,.45,.343,.427)
      for(let k=0;k<3;k++)rack.box(fabric[(k+j+i)%8],u,1.21+.055*k,.385,.424,.054,.431)
      const y=1.934+rand()*.271
      rack.pipe(silver,u,2.455,-.32,.024,.486)
      if(j%3===0){
        rack.box(c,u,y,-.297,.318,.67,.1,0,0,.036)
        for(const s of paired)rack.box(c,u+.19*s,y+.1,-.3,.116,.278,.087,0,0,s*.403)
        rack.box('#faf1dd',u,y+.117,-.242,.174,.111,.029)
        rack.box('#4a4550',u,y+.287,-.235,.133,.066,.032)
        for(const s of paired)rack.box('#e2cec2',u+s*.228,y+.019,-.28,.128,.039,.104,0,0,.43*s)
        if(i%2)for(let n=0;n<3;n++)rack.box('#e3c891',u,y-.081-.058*n,-.237,.299,.022,.032)
      }else if(j%3===1){
        rack.add(ring,iron,u,y+.173,-.331,.305,.375,.23)
        rack.box(c,u,y-.13,-.286,.439,.39,.18)
        rack.box('#cba776',u,y-.032,-.177,.419,.039,.025)
        rack.box('#ffdb65',u,y-.065,-.156,.061,.05,.019)
        for(let k=-1;k<=1;k++)rack.box(iron,u+k*.103,y-.226,-.174,.037,.187,.043,0,0,-.163)
        if(i%2===0)rack.box('#fad4aa',u+.173,y-.159,-.112,.107,.153,.033,0,0,.276)
      }else{
        for(let k=0;k<4;k++){
          rack.add(ring,silver,u,y+.261-.17*k,-.294,.122,.137,.19)
          rack.pipe(fabric[(k+i)%8],u,y+.178-.17*k,-.247,.169,.058,pi/2)
        }
      }
      if(i%3===0)rack.box('!#f3ce66',u,1.177,.646,.157,.104,.024,0,0,-.084)
    }
    for(let k=0;k<6;k++){
      roof.box(k%2?'!#efb26a':'!#fff8cf',-.45*w+w*.18*k,2.477,.692,.06,.136,.055)
      if(j%2===0)roof.box(k%2?'#f6d59b':'#a86145',-.446*w+w*.179*k,2.477,1.286,.084,.16,.037)
    }
    if(j%3===2) {
      roof.add(shade,j===2?'#6561a6':'#d7c7a5',.53,2.815,.946,2.73,.691,2.73)
      roof.pipe(silver,.53,1.963,.75,.047,2.32)
    }
    const yaw=side>0?pi:0
    awnings.push(roof.finish(scene,'Tung Choi · canvas',x,z,yaw))
    goods.push(rack.finish(scene,'Tung Choi · displays',x,z,yaw))
  }
  const tables=base.finish(scene,'Tung Choi · tables')
  const tarps=closed.finish(scene,'Tung Choi · folded')
  return ({x,z}:Node,yaw:number,hour:number,rain:boolean,day:number)=>{
    const state=stallHours(hour),open=state==='trading'
    const zone=Math.abs(z+243.66)<=16.43&&x> -970&&x< -897
    tables.visible=state!=='away'
    tarps.visible=state==='packing'
    const sheltered=rain||hour>=(day%7===6?12:16)
    for(const [i,roof] of awnings.entries()){
      const dx=roof.position.x-x,dz=roof.position.z-z
      const foreground=dx*Math.sin(yaw)+dz*Math.cos(yaw)>.02
      if(!zone||dx*dx+dz*dz>21*21){roof.visible=goods[i].visible=false;continue}
      roof.visible=open&&(sheltered||i%3!==1)&&(!foreground||Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))>3.22)
      // Drop down the hanging goods in front of the player's head while
      // retaining the table, leaving the opposite stall fully merchandised.
      goods[i].visible=open
      goods[i].scale.y=foreground&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<2.603?.592:1
    }
    return open
  }
}

function vehicle(scene:T.Object3D){
  const m=new Module(),sign=print(paint(170,61,c=>{
    c.fillStyle='#efb33e';c.fillRect(0,0,170,61)
    c.font='bold 43px Arial';c.fillStyle='#212335';c.fillText('56  31',16,46)
  }))
  m.box('#e4dfca',0,1.123,0,4.836,1.45,1.854)
  m.box('#e9e5d6',-.37,1.921,0,4.097,.49,1.754)
  m.box('#343e4d',1.863,1.674,0,.071,.947,1.641,0,0,.357)
  m.box('#e4dfca',2.074,1.063,0,.823,.459,1.855)
  m.box(grey,2.483,.79,0,.105,.497,1.111)
  m.box(silver,0,.499,0,4.943,.175,1.935)
  for(const s of paired) {
    m.box('#2c4958',1.32,1.647,s*.936,1.034,.757,.03)
    m.box('#3b5466',-.31,1.722,s*.941,1.601,.618,.04)
    m.box('#b87056',-.47,1.245,s*.946,3.831,.139,.062)
    m.box('#28353a',.94,1.137,s*.962,.272,.052,.035)
    m.box('#fff1b0',2.496,.966,s*.73,.034,.239,.27)
    m.box(red,-2.43,.899,s*.744,.062,.49,.273)
    m.box(grey,-2.429,1.692,s*.408,.054,.509,.743)
    m.box(grey,1.798,1.462,1.006*s,.219,.269,.196)
    for(const u of [-1.538,1.487]){
      m.pipe('#29282b',u,.374,.863*s,.733,.27,pi/2)
      m.pipe('#bcbfb6',u,.374,1.004*s,.413,.023,pi/2)
      m.pipe(grey,u,.374,1.024*s,.19,.032,pi/2)
    }
  }
  m.panel(sign,-2.427,.861,0,.633,.192,0,-pi/2)
  return m.finish(scene,'Mong Kok · van')
}

function traffic(scene:T.Object3D){
  const group=new T.Group();scene.add(group);group.name='Mong Kok · traffic'
  const taxi=createTaxi(),van=vehicle(group)
  const cars=[taxi,van,van.clone(),taxi.clone(),taxi.clone()]
  group.add(...cars)
  const parked=van.clone(); parked.position.set(-909.81,.22,-229);parked.rotation.y=pi/2
  group.add(parked)
  const axles=cars.map(car=>['frontAxle','rearAxle'].map(n=>car.getObjectByName(n)))
  return (p:Node,t:number)=>{
    const poses=mongKokTraffic(t)
    for(const [i,car] of cars.entries()){
      const {x,z,yaw}=poses[i]
      car.visible=x> -993&&x< -875&&Math.abs(z-p.z)<34&&Math.abs(x-p.x)<43
      if(!car.visible)continue
      car.position.set(x,.22,z);car.rotation.y=yaw
      for(const axle of axles[i])if(axle)axle.rotation.z=-t*(i<2?5.2:5.8)/.32
    }
  }
}

function people(scene:T.Object3D,art:Art) {
  const group=new T.Group();group.name='Mong Kok · pedestrians';scene.add(group)
  const rand=seeded(163)
  const paths:[Pose,number,number][]=[
    [{x:-944.78,z:-243.21,yaw:0},26.8,8],[{x:-918.43,z:-244.16,yaw:pi},25.72,7],
    [{x:-944.56,z:-248.53,yaw:0},26.68,4],[{x:-918.17,z:-238.8,yaw:pi},26.2,5],
    [{x:-945.76,z:-273.83,yaw:0},27.5,6],[{x:-918.43,z:-265.42,yaw:pi},26.72,5],
    [{x:-946.07,z:-221.73,yaw:0},27.78,5],[{x:-917.66,z:-213.08,yaw:pi},27.88,4],
    [{x:-949.17,z:-222.75,yaw:pi/2},15.2,4],[{x:-949.42,z:-248.96,yaw:pi/2},15.6,4],
    [{x:-956.07,z:-264.59,yaw:-pi/2},16.2,5],[{x:-953.68,z:-198.72,yaw:pi/2},14.73,5],
    [{x:-949.05,z:-204.37,yaw:pi/2},8.19,4],[{x:-914.48,z:-222.65,yaw:pi/2},15.6,4],
  ]
  const walkers=paths.flatMap(([a,len,n],id)=>Array.from({length:n},(_,i)=>{
    const v=rand(),offset=rand()*.457-.228
    return {a,len,id,ratio:(i+.5)/n,v,offset,
      pose:actor(group,art,(i+id)%4,1.39+rand()*.412)}
  }))
  const regulars=Array.from({length:4},(_,i)=>actor(group,art,i,1.514+i*.052))
  const clerks=Array.from({length:8},(_,i)=>actor(group,art,(i+1)%4,1.39+.291*rand()))
  const delivery=actor(group,art,2,1.67)
  const cart=new Module()
  cart.box('#768494',0,.227,0,.693,.144,.938)
  for(const s of paired) {
    cart.pipe(grey,.265*s,.132,.181,.239,.106,0,pi/2)
    cart.pipe(silver,.24*s,.648,.37,.047,.891)
  }
  cart.box(iron,0,1.091,.37,.533,.062,.078)
  for(let i=0;i<3;i++){
    cart.box(i%2?'#97623f':'#be935e',0,.445+i*.276,-.08,.622,.254,.711)
    cart.box('#f1d4ab',0,.443+i*.276,-.087,.124,.266,.723)
  }
  const trolley=cart.finish(group,'Delivery trolley')
  const parasols=walkers.map(({id},i)=>{
    const m=new Module()
    m.add(shade,fabric[(id+i)%8],0,1.992,0,1.503,.488,1.503)
    m.pipe(silver,.19,1.652,0,.037,.727)
    return m.finish(group,'Umbrella')
  })
  const retail=[
    [-946.51,-251.31],[-946.32,-258.66],[-959.03,-252.45],[-958.99,-260.03],
    [-932.67,-276.051],[-930.747,-276.05],[-922.332,-276.18],[-938.15,-276.1],
    [-917.7,-205.736],[-939.77,-224.05],[-968.004,-224.12],[-974.036,-224.11],
  ].map(([x,z],i)=>({x,z,pose:actor(group,art,(1+i)%4,1.45+.234*rand())}))
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,day:number,open:boolean,wet:number,since:number,seconds:number)=>{
    const weekend=day%7>=5
    const busy=(weekend?1:.82)*(rain?.64:1)*(hour<7||hour>23?.11:hour<10?.36:hour>15.5&&hour<21?1:.72)
    const truck=open&&seconds>0&&seconds<finished?deliveryPose(seconds).cart:null
    const avoid=(x:number,z:number)=>{
      if(!truck)return z
      const distance=Math.abs(x-truck.x)
      const blend=Math.max(0,Math.min(1,(3.21-distance)/1.863))
      return z+blend*Math.max(0,-243.63-z)
    }
    const sx=Math.sin(yaw),cx=Math.cos(yaw)
    const clear=(x:number,z:number)=>{
      const u=x-p.x,v=z-p.z
      return (p.y??.22)<2.16&&u*u+v*v<17.6*17.6&&u*u+v*v>1.08&&
        (u*sx+v*cx<-.17||Math.abs(u*cx-v*sx)>1.02||u*u+v*v>49)
    }
    let count=0
    for(const [i,draw] of regulars.entries()){
      const q=shoppingWalk(time,i,rain,since)
      if(!q.covered&&!q.turn)q.z=avoid(q.x,q.z)
      if(!open||!clear(q.x,q.z)){draw.hide();continue}
      draw(q.x,q.z,q.east?'right':'left',time*1.5,true,.22,yaw)
      count++
    }
    for(let i=0;i<walkers.length;i++){
      const {a,len,id,ratio,v,pose,offset}=walkers[i],shade=parasols[i]
      shade.visible=false
      if(Math.abs(p.x-a.x)>54||Math.abs(p.z-a.z)>48||ratio>busy*(id<2&&!open?.34:1)){
        pose.hide();continue
      }
      const t=time*(.864+(id%4)*.118)+ratio*len*2
      const k=t%(len*2+3.4),reverse=k>len+1.7
      const progress=Math.min(len,reverse?k-len-1.7:k)
      // Through the street the pitches are solid. Shoppers on the outside
      // move into the shop recesses. In the middle they move under canvas.
      const inset=id===2||id===3?-.281*wet:id===0?.192*wet:id===1?.12*wet:0
      const {x,z:base}=local(a,reverse?len-progress:progress,offset+inset)
      const z=id===1?avoid(x,base):base
      if(!clear(x,z)){pose.hide();continue}
      const facing=(Math.cos(a.yaw-yaw)<0)!==reverse?'left':'right'
      pose(x,z,facing,t,progress<len,.22,yaw)
      if(rain&&v>.45&&id>3){shade.visible=true;shade.position.set(x,.22,z)}
      count++
    }
    for(const [i,pose] of clerks.entries()){
      if(i===4){pose.hide();continue}
      const x=-943.28+i*3.895,z=-243.66+(i%2?1:-1)*1.093
      if(!open||!clear(x,z)){pose.hide();continue}
      pose(x,z,i%2?'left':'right',0,false,.22,yaw);count++
    }
    for(const [i,{x,z,pose}] of retail.entries()){
      if(!(i===0?lungFungOpen(hour,day):open)||!clear(x,z)||(!weekend&&i%3===2)){pose.hide();continue}
      const t=(time+4.48*i)%9, moving=t>5.9&&t<7.6
      const shift=moving?.412*Math.sin((t-5.9)*1.847):0
      pose(x+(i<4||i===8?0:shift),z+(i<4||i===8?shift:0),t<6.75?'left':'right',time,moving,.22,yaw)
      count++
    }
    const t=time%32,x=-912.36-.57*Math.min(6,t,32-t),z=-230.21
    trolley.visible=hour>6.25&&hour<11&&clear(x,z)
    if(trolley.visible){
      trolley.position.set(x,.22,z)
      trolley.rotation.y=t<16?pi/2:-pi/2
      delivery(x+(t<16?.72:-.72),z,t<16?'left':'right',time,t<6||t>26,.22,yaw);count++
    }else delivery.hide()
    return count
  }
}

export function market(scene:T.Object3D,art:Art){
  const show=replenish(scene,art),move=traffic(scene),stalls=bazaar(scene),crowd=people(scene,art)
  return (p:Node,yaw:number,time:number,hour:number,rain:boolean,day:number,wet:number,seconds:number,since:number)=>{
    move(p,time)
    return show(p,yaw,time,hour,wet,seconds)+crowd(p,yaw,time,hour,rain,day,stalls(p,yaw,hour,rain,day),wet,since,seconds)
  }
}
