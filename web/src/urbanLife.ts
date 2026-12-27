import * as T from 'three'
import { actor } from './actor'
import { Module, type Art } from './art'
import { parasol } from './weather'
import { ground } from './walk'
import { openings } from './nathan'
import { nathanCentre } from './nathanLayout'
import type { Game } from './journey'
import type { Fixtures } from './urbanFronts'

const {lerp,smoothstep,euclideanModulo:mod}=T.MathUtils
const inOut=(t:number,a:number,b:number,c:number,d:number)=>smoothstep(t,a,b)-smoothstep(t,c,d)
const steel='#475058'
const wheel=new T.CylinderGeometry(.099,.099,.065,10)

// Two people share a single tote. The attendant takes it off the trolley,
// sets it down on the sorting bench, then brings the empty shell back.
export function serviceAt(time:number,hour:number,rain:number){
  const t=mod(time,48)
  const stop=inOut(t,1,10,13,22)
  const z=lerp(-25.55,-17.35-2.8*rain,stop)
  const reach=inOut(t,22,23,37,38),carry=inOut(t,23,28,32,37)
  const lift=inOut(t,22,22.7,28,28.6)+inOut(t,31.4,32,37.3,38)
  const cleaning=hour>=18||hour<6
  const porterZ=z-.89
  const carrierX=lerp(144.04,139.69,carry)
  return {
    t,z,porterZ,carrierX,cleaning,
    toteX:lerp(144.95,carrierX+.24,reach),toteY:.71+.22*lift,
    toteZ:lerp(z,-25.25,reach),cartMoving:t>1&&t<10||t>13&&t<22,
    lifting:reach>.01,moving:t>23&&t<28||t>32&&t<37,
  }
}
function cart(root:T.Group){
  const m=new Module()
  m.box('#275958',0,.246,0,.77,.11,.92)
  m.box('#56777a',0,.63,0,.75,.082,.92)
  for(const s of [-1,1]){
    m.pipe(steel,s*.349,.588,-.406,.044,.951)
    m.pipe(steel,s*.349,.447,.409,.045,.463)
    for(const j of [-1,1]){
      m.add(wheel,'#2e2731',s*.277,.103,j*.321,1,1,1,0,0,Math.PI/2)
      m.box(steel,s*.277,.171,j*.321,.092,.137,.095)
    }
  }
  m.box(steel,0,1.046,-.401,.722,.05,.056)
  for(let j=0;j<4;j++)m.box(j%2?'#bca385':'#d1bc9e',0,.328+j*.075,0,.59,.065,.66)
  return m.finish(root,'Peking · linen trolley')
}
function service(parent:T.Group,art:Art,k:Fixtures){
  const root=new T.Group()
  root.name='Peking · shift'
  parent.add(root)
  const bench=new Module()
  bench.box('#415857',139.93,.86,-25.25,1.54,.12,.79)
  for(const x of [139.32,140.56]){
    bench.box(steel,x,.537,-25.25,.095,.64,.69)
    bench.box('#8d9293',x,.39,-25.26,.21,.07,.71)
  }
  bench.panel(k.wet,141.88,.252,-24.86,6.3,2.1,-Math.PI/2)
  bench.finish(root,'Peking · sorting bench')
  const trolley=cart(root),bin=new Module(),wash=new Module()
  bin.box('#b6552c',0,.164,0,.631,.32,.693)
  bin.box('#e38437',0,.306,0,.658,.067,.719)
  bin.box('#56332d',0,.35,0,.594,.031,.618)
  for(let i=-3;i<=3;i++)bin.box('#d77e3c',i*.081,.158,.341,.028,.267,.017)
  bin.box('#efd9a8',0,.173,.358,.24,.14,.018)
  const tote=bin.finish(root,'Peking · handover')
  wash.pipe('#efb24a',0,.25,0,.475,.49)
  wash.pipe('#ffd164',0,.48,0,.52,.059)
  wash.pipe('#4e7e83',0,.512,0,.435,.014)
  wash.pipe(steel,0,.81,-.016,.055,1.19,0,.217)
  const bucket=wash.finish(root,'Peking · wash pail')
  const porter=actor(root,art,3,1.74),counter=actor(root,art,1,1.62)
  const mop=new Module()
  mop.pipe('#deac68',0,.79,0,.045,1.67,0,-.32)
  mop.box('#386b6d',-.248,.092,0,.49,.128,.22)
  for(let j=-3;j<=3;j++)mop.box('#c0bfb3',-.248+j*.074,.047,.063,.063,.079,.174,.16)
  const brush=mop.finish(root,'Peking · floor squeegee')
  return (g:Game,yaw:number)=>{
    const p=g.p
    root.visible=Math.abs(p.x-141)<32&&p.z> -24&&p.z<15&&Math.cos(yaw)>.28
    if(!root.visible)return 0
    const s=serviceAt(g.time,g.hour,g.rainAmount)
    const working=g.hour>=6&&g.hour<23.5
    counter.hide();porter.hide()
    trolley.visible=working&&!s.cleaning
    tote.visible=trolley.visible
    bucket.visible=brush.visible=working&&s.cleaning
    if(!working)return 0
    if(s.cleaning){
      const f=Math.sin(.59*g.time)
      const z=-20.05+1.47*Math.cos(.321*g.time)
      bucket.position.set(145.07,ground,-22.74)
      brush.position.set(144.956,ground,z+.54+.27*f)
      brush.rotation.y=f*.55+.43
      porter(144.96,z,'left',g.time*.63,Math.abs(Math.sin(.321*g.time))>.38,ground,yaw)
      return 1
    }
    trolley.position.set(144.95,ground,s.z)
    tote.position.set(s.toteX,ground+s.toteY,s.toteZ)
    porter(144.95,s.porterZ,s.t<12?'right':'left',Math.abs(s.z+25.55),s.cartMoving,ground,yaw)
    counter(s.carrierX,-25.97,s.t<30&&s.lifting?'left':'right',145-s.carrierX,s.moving,ground+.017,yaw)
    return 2
  }
}

type Stop={name:string,x:number,z:number,yaw:number,length:number,offset:number}
const rendezvous:Stop[]=[
  {name:'Haiphong · takeaway',x:24.746,z:-9.06,yaw:Math.PI/2,length:9.26,offset:0},
  {name:'China Hong Kong · collection',x:-31.91,z:-4.83,yaw:0,length:6.17,offset:4},
  {name:'Chung Fung · collection',x:121.76,z:-4.91,yaw:0,length:6.48,offset:1},
  {name:'Gateway · arrival',x:44.57,z:16.54,yaw:Math.PI,length:5.94,offset:12},
]
// Stay on the private side of the railings. These are authored, short local
// errands; unlike through traffic, people stop and exchange a parcel.
for(const [x,side] of [[-543,1],[-379,-1],[-800,-1],[-356,1],[-574,-1],[-725,1]]){
  const width=openings.find(([origin])=>origin===x)![1]
  const u=x-side*(width/2-.661)
  rendezvous.push({name:'Nathan · delivery '+x,x:u,z:nathanCentre(u)+11.96*side,
    yaw:-side*Math.PI/2,length:6.86,offset:Math.abs(x)%8})
}
export function meetingAt(time:number,hour:number,rain:number,length:number){
  const t=mod(time,37)
  const late=hour>=17.5,contact=late?19:14
  // Rain shortens the exposed leg. A visitor folds the umbrella under the
  // eaves, then leaves together in the evening instead of collecting a bag.
  const approach=inOut(t,0,8,contact+2,contact+10)
  const together=late?inOut(t,contact+2,contact+10,31,37):0
  const head=length-rain*.67
  const a=(head-1.12)*approach,b=head-(head-1.12)*together
  const pass=smoothstep(t,12.5,13.5)
  return {a,b,late,umbrella:rain*(1-inOut(t,5.31,8,contact+2,contact+4.7)),
    packet:lerp(b-.3,a+.3,pass),receive:pass,walking:t<8||t>contact+2&&t<contact+10,
    partner:late&&(t>contact+2&&t<contact+10||t>31),
    fade:inOut(t,0,.85,contact+9,contact+10),partnerFade:late?1-inOut(t,28,29,36,37):1}
}

function meeting(parent:T.Group,art:Art,r:Stop,id:number){
  const group=new T.Group(),side=id>3
  group.name=r.name
  parent.add(group)
  const one=actor(group,art,id%4,1.68),two=actor(group,art,(id+2)%4,1.61)
  const umbrella=parasol(id+2)
  group.add(umbrella)
  const box=new Module()
  box.box(id%2?'#e9b852':'#b13936',0,0,0,.35,.326,.195)
  box.box('#eed3a8',0,.037,.106,.256,.088,.023)
  for(const s of [-1,1])box.box('#674637',s*.09,.185,0,.025,.142,.032)
  box.box('#674637',0,.256,0,.213,.025,.032)
  const bag=box.finish(group,'Urban · takeaway bag')
  const c=Math.cos(r.yaw),s=Math.sin(r.yaw)
  for(const draw of [one,two]){
    draw.mesh.material.alphaTest=.032
    draw.mesh.material.alphaHash=true
  }
  return (g:Game,yaw:number)=>{
    const p=g.p
    const d=Math.hypot(p.x-r.x,p.z-r.z)
    group.visible=d<(g.phase==='seated'?46:24)&&g.hour>=7&&g.hour<22.75&&
      (!side||g.phase==='seated'||Math.cos(yaw)*s>-.26)
    if(!group.visible)return 0
    const q=meetingAt(g.time+r.offset,g.hour,g.rainAmount,r.length)
    const ax=r.x+q.a*c,az=r.z-q.a*s,bx=r.x+q.b*c,bz=r.z-q.b*s
    const toward=c*Math.cos(yaw)+s*Math.sin(yaw)>0?'right':'left'
    const away=toward==='right'?'left':'right'
    const clear=(x:number,z:number)=>smoothstep(Math.hypot(p.x-x,p.z-z),.56,1.19)
    const fa=q.fade*clear(ax,az),fb=q.partnerFade*clear(bx,bz)
    one.mesh.material.opacity=fa
    two.mesh.material.opacity=fb
    if(fa>.01)one(ax,az,q.a>0&&q.a<r.length-1.8&&q.receive>.5?away:toward,q.a,q.walking,ground,yaw,false,fa>.6)
    else one.hide()
    if(fb>.01)two(bx,bz,away,q.b,q.partner,ground,yaw,false,fb>.6)
    else two.hide()
    umbrella.visible=fa>.1&&q.umbrella>.08
    if(umbrella.visible){
      umbrella.position.set(ax,ground+1.987,az)
      umbrella.scale.setScalar(Math.min(fa,q.umbrella))
    }
    bag.visible=!q.late&&(q.receive>.5?fa:fb)>.51
    if(bag.visible)bag.position.set(r.x+q.packet*c+s*.36,.99+Math.sin(Math.PI*q.receive)*.16,r.z-q.packet*s+c*.36)
    return Number(fa>.4)+Number(fb>.4)
  }
}

export function urbanLife(root:T.Group,art:Art,k:Fixtures){
  const change=service(root,art,k),meet=rendezvous.map((spot,i)=>meeting(root,art,spot,i))
  return (g:Game,yaw:number)=>{
    let count=change(g,yaw)
    for(const update of meet)count+=update(g,yaw)
    return count
  }
}
