import * as T from 'three'
import {Module,print,label,seeded,type Art} from './art'
import {actor} from './actor'
import {gap,clamp} from './road'
import {car} from './coachRoadside'
import {at,type Site} from './princeLayout'
import type {Game} from './journey'

const colours=['#cc5751','#e7b14f','#488faa','#479783','#b1c27d','#b46975','#65527f']
const ivory='#f0e5c6',iron='#39454a',box='#c09d6f',sides=[-1,1],pi=Math.PI
const fruit=new T.IcosahedronGeometry(1,0)

// Fictional shifts. The barrows, queues and two product lines stay clear
// of the central through lane in the morning, in trade and during pack-up.
export function stallHours(hour:number,day:number,clock:number){
  const busy=day%7>=5
  const end=busy?20:19
  const goods=clamp((hour-6)*.52)*clamp((end+.92-hour)*.78)
  const loading=hour>=6&&hour<8.2,packing=hour>=end-.7&&hour<end+1
  const t=clock%34
  const out=clamp((t-1)/12),back=clamp((t-17)/12)
  const u=out-back
  return {busy,goods,loading,packing,barrow:loading||packing,x:-1230+16*u,distance:16*(out+back),
    moving:out>0&&out<1||back>0&&back<1,loaded:packing?t>=15:t<15}
}

function market(scene:T.Group,people:T.Group,art:Art){
  const rng=seeded(2304)
  const modules:{stock:T.Group,door:T.Group,shade:T.Group,i:number}[]=[]
  for(const side of sides)for(let i=0;i<6;i++){
    const clothes=(i+(side>0?2:0))%3===0
    const x=-1229.95+i*3.949,z=-265.16+side*3.51,yaw=side<0?0:pi
    const steel=new Module(),canopy=new Module(),shelf=new Module(),closed=new Module()
    const color=colours[(i*5+(side<0?1:0))%7]
    steel.box('#66544a',0,.48,0,3.64,.517,1.283)
    steel.box('#79604e',0,1.393,-.519,3.716,2.132,.162)
    for(const j of sides){
      steel.box(iron,j*1.827,1.48,.019,.085,2.575,1.32)
      steel.pipe('#969188',j*1.779,1.636,.783,.066,2.769)
      steel.box('#b5b8a6',j*1.409,.824,.175,.641,.135,.769)
    }
    steel.box('#aa8053',0,.75,.247,3.147,.112,.82)
    for(let k=0;k<14;k++)closed.box(k%2?'#707979':'#718384',0,.883+.122*k,.736,3.51,.098,.083)
    closed.box(iron,0,.87,.809,3.596,.144,.165)
    canopy.box(color,0,2.945,.329,3.89,.14,2.24,.15)
    for(let k=0;k<8;k++){
      canopy.box(k%2===0?ivory:color,(k-3.5)*.485,2.98,.327,.486,.093,2.346,.15)
      canopy.box(k%2===0?ivory:color,(k-3.5)*.485,2.68,1.472,.485,.339,.084)
    }
    canopy.box('#946b55',0,2.685,.216,3.86,.112,.194)
    for(const s of sides){
      canopy.box('!#fff0ba',s*.771,2.578,.24,.951,.087,.091)
      canopy.box(iron,s*1.782,2.631,.764,.069,.085,1.276)
    }
    if(clothes){
      shelf.box('#aaaca0',0,2.427,.256,3.412,.068,.07)
      for(let j=0;j<7;j++){
        const x=(j-3)*.478,tone=colours[(i+j)%7]
        shelf.pipe('#acb3ad',x,2.33,.329,.023,.26)
        shelf.box(tone,x,1.878,.36,.393,.754,.086)
        for(const s of sides)shelf.box(tone,x+s*.232,2.153,.356,.207,.227,.077,0,0,-s*.517)
        shelf.box(ivory,x,2.169,.434,.133,.032,.016)
        if(j%3===0)shelf.box('#355262',x,1.958,.448,.242,.14,.022)
        for(let l=0;l<3;l++)shelf.box(colours[(i+j+l)%7],x,.881+l*.113,.391,.41,.106,.548)
      }
    }else{
      for(let row=0;row<3;row++){
        const y=.92+row*.438,t=.661-row*.404
        shelf.box('#82543d',0,y-.149,t,3.348,.102,.548)
        for(let j=0;j<4;j++){
          const u=(j-1.5)*.84
          shelf.box('#b67742',u,y-.047,t,.799,.153,.489)
          const hue=['#a2b345','#cd4530','#de7e23','#649045','#dcbe43','#eea73c'][(j+row*2+i*3)%6]
          for(let k=0;k<10;k++)shelf.add(fruit,hue,u+(k%5-2)*.134,y+.106+rng()*.05,t+(k>4?-.109:.109),
            .094,.098,.108,rng(),0,rng())
          if(!row)for(let k=-2;k<=2;k++)shelf.box('#774732',u+k*.146,y-.049,t+.261,.094,.043,.013)
        }
      }
    }
    if(i%2===1)shelf.panel(print(label(clothes?'$39':'$12','','#31291f','#ffe57b',221)),.962,1.282,1.051,.532,.337)
    steel.finish(scene,'Prince · stall',x,z,yaw)
    const shade=canopy.finish(scene,'Prince · awning',x,z,yaw)
    const stock=shelf.finish(scene,'Prince · produce',x,z,yaw)
    const door=closed.finish(scene,'Prince · shutter',x,z,yaw)
    modules.push({stock,door,shade,i})
  }
  const frame=new Module(),cargo=new Module()
  frame.box(iron,0,.448,0,1.289,.075,.663)
  for(const s of sides){
    frame.box('#90a5b1',-.625,.88,.318*s,.067,.971,.055)
    for(const j of sides)frame.box('#25272b',j*.462,.34,s*.288,.216,.231,.107)
  }
  frame.box('#6d7377',-.625,1.331,0,.073,.082,.661)
  for(let i=0;i<2;i++)for(const j of sides){
    cargo.box(box,j*.289,.661+i*.362,0,.551,.351,.629)
    cargo.box('#dbb671',j*.289,.661+i*.362,0,.167,.362,.634)
  }
  const trolley=frame.finish(people,'Prince · trolley'),load=cargo.finish(trolley,'Prince · goods')
  const hand=actor(people,art,2,1.74)
  return (g:Game,yaw:number)=>{
    const state=stallHours(g.hour,g.day,g.clock)
    for(const {shade,stock,door,i} of modules){
      const open=state.goods>.08+i*.109
      shade.scale.z=g.rain&&open?1.135:open?1:.59
      door.visible=door.visible&&!open
      stock.visible=stock.visible&&open
    }
    trolley.visible=state.barrow&&Math.hypot(g.p.x-state.x,g.p.z+266.63)<31
    if(!trolley.visible){hand.hide();return 0}
    trolley.position.set(state.x,0,-266.63)
    load.visible=state.loaded
    const px=state.x-.869
    const t=Math.abs(px-g.p.x)<1.36?-.347:0
    hand(px,-266.63+t,'right',state.distance,state.moving,.22,yaw)
    return 1
  }
}

export function princeLife(scene:T.Group,people:T.Group,art:Art){
  const shift=market(scene,people,art)
  const traffic=[
    [-1002.32,-320,125,pi/2],[-1005.8,-326,138,-pi/2],[-1241.67,-252.62,110.76,-pi/2],
    [-1239.03,-252.62,110.76,pi/2],[-1190,-290.71,70,0],[-1190,-286.83,70,pi],
  ].map(([x,z,d,yaw],i)=>{
    const base=new Module()
    car(base,{x:0,z:0,yaw:0},.235,i)
    for(const s of sides)base.box('!#fff1b4',2.198,.624,.617*s,.044,.12,.337)
    const body=base.finish(people,'Prince · passing',x,z,yaw)
    return (g:Game)=>{
      const u=(g.clock*(4.86+i*.283)+i*16.879)%d-d/2
      const dx=x+Math.cos(yaw)*u,dz=z-Math.sin(yaw)*u
      body.position.set(dx,0,dz)
      body.visible=Math.hypot(g.p.x-dx,g.p.z-dz)<51
    }
  })
  const walkers:[
    Site,Site,number,number,number
  ][]=[
    [at(-995.87,-299.68),at(-995.87,-318.53),3,0,1.72],
    [at(-998.29,-326.36),at(-998.29,-337.25),2,0,1.29],
    [at(-995.94,-277.08),at(-995.94,-290.25),2,0,1.32],
    [at(-999.8,-354.12,6.6),at(-1014.8,-348.42,6.6),2,0,1.37],
    [at(-1037,-342.89,10.22),at(-1062.3,-339.7,10.22),3,0,1.52],
    [at(-1063,-341.68,10.22),at(-1087,-337.06,10.22),3,0,1.36],
    [at(-1088.36,-341.85,10.22),at(-1087.65,-348.53,10.22),2,0,1.081],
    [at(-1099.87,-347.91,10.22),at(-1102.7,-341.4,10.22),2,0,1.408],
    [at(-1145.44,-297.27),at(-1145.51,-309.62),2,0,1.48],
    [at(-1151.73,-296.1),at(-1177.91,-295.17),3,0,1.39],
    [at(-1180,-295.23),at(-1217.3,-294.43),3,0,1.55],
    [at(-1233.03,-240.68),at(-1233.48,-257.82),3,0,1.447],
    [at(-1232.68,-214.65),at(-1233.03,-229.8),2,0,1.4],
    [at(-1229.01,-263.72),at(-1209.25,-263.79),4,1,1.079],
    [at(-1228.06,-266.57),at(-1209.34,-266.63),3,2,.893],
  ]
  const guests=walkers.flatMap(([a,b,count,kind,v],j)=>Array.from({length:count},(_,i)=>{
    const draw=actor(people,art,(j+i)%4,1.58+(j+i)%4*.069)
    const d=gap(a,b),offset=(i+.17*j)/count
    return (g:Game,yaw:number,open:boolean,picking:boolean)=>{
      const t=(g.clock*v/d*.5+offset)%1,dir=t<.5?1:-1
      const k=1-Math.abs(2*t-1),dx=b.x-a.x,dz=b.z-a.z
      const u=(i%2?-.172:.175),x=a.x+dx*k-dz*u/d,z=a.z+dz*k+dx*u/d
      const dist=Math.hypot(g.p.x-x,g.p.z-z)
      if(dist>28.7||kind&&!open||kind===2&&picking||g.hour<6&&i>0||dist<.74){
        draw.hide();return 0
      }
      draw(x,z,(dx*Math.cos(yaw)-dz*Math.sin(yaw))*dir>0?'right':'left',g.clock*v,true,a.y,yaw)
      return 1
    }
  }))
  return (g:Game,yaw:number)=>{
    for(const drive of traffic)drive(g)
    const state=stallHours(g.hour,g.day,g.clock)
    const count=shift(g,yaw)
    let n=count
    for(const visitor of guests)n+=visitor(g,yaw,state.goods>.092,state.loading||state.packing)
    return n
  }
}
