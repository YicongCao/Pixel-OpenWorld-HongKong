import * as T from 'three'
import { Module, label, print, seeded } from './art'
import type { Game } from './journey'
import { wekBridge, wekLift } from './westWalkLayout.ts'
import { beam, bridgeV, deck, floorGroup, guide, ink, iron, pi, sides, silver, tube, white, type Pt, type Surface } from './westHallKit'

const [low,high]=wekLift,u=high.z,v=-high.x
const mDoor=wekBridge[4].z,end=wekBridge.at(-1)!.z

// The M lift serves both public floors at the same horizontal position.
// The open camera side exposes the car during the 14.32 m vertical run.
export function lift(parent:T.Group,f:Surface){
  const link=floorGroup(parent,'lift',0),shaft=new Module(),cabin=new Module()
  const h=high.y-low.y+3.86
  const angle=-pi/2
  shaft.box('#536473',0,h*.5,-1.96,5.7,h,.22)
  for(const s of sides){
    shaft.box(silver,s*2.83,h*.5,-1.72,.169,h,.16)
    shaft.box(iron,s*2.34,h*.5,-1.74,.106,h,.165)
    if(s<0)shaft.box(f.glazing,s*2.83,h*.5,-.14,.106,h,3.17)
    for(const y of [0,h-3.86]){
      // L1 doubles back tightly on the south side of the landing.
      if(y>0||s>0)continue
      shaft.box(silver,s*2.84,y+1.85,1.37,.242,3.76,.355)
      shaft.box(ink,s*2.81,y+1.26,1.44,.206,.583,.154)
      shaft.box(tube,s*2.81,y+1.37,1.56,.095,.092,.065)
      shaft.box(iron,s*2.88,y+1.41,1.24,.168,2.76,.103)
    }
  }
  for(let i=0;i<13;i++){
    const y=.32+i*1.43
    shaft.box(silver,0,y,-1.729,5.57,.081,.128)
    shaft.box(f.light,-2.56,y,-1.58,.161,.092,.141)
  }
  const frame=shaft.finish(link,'WEK · lift frame',u,v,angle)
  frame.position.y=low.y
  // This long wall and the glass shaft remain in place while the two
  // passenger decks cut over at mid travel.
  const atrium=new Module()
  atrium.box('#667783',0,h/2,-17.2,46,h+4,.35)
  for(let i=-10;i<10;i++){
    const x=i*2.14
    atrium.box(silver,x,h/2,-16.81,.133,h+4,.31)
    for(let j=0;j<6;j++)atrium.box((i+j)%5?'#7d96a2':'#9aabb4',x+1.06,1.9+j*3.29,-16.96,2.08,3.21,.31)
  }
  for(let j=0;j<3;j++){
    const y=5.13+j*4.19
    atrium.box(white,0,y,-15.99,42,.43,2.1)
    atrium.box(f.light,0,y-.233,-15.06,42,.077,.115)
    atrium.box(f.glazing,0,y+.74,-15.07,42,1.08,.104)
    atrium.box(silver,0,y+1.31,-15.07,42,.082,.122)
  }
  atrium.finish(link,'WEK · shaft atrium',u,v).position.y=low.y
  const rear=new Module()
  rear.box('#577991',0,h/2,-2.36,2.97,h,.092)
  for(const s of sides){
    rear.box(steel,s*1.376,h/2,-2.28,.178,h,.271)
    rear.box(iron,s*1.24,h/2,-2.298,.089,h,.195)
    for(let j=0;j<12;j++)rear.box(white,s*1.376,.45+j*1.47,-2.15,.199,.035,.054)
  }
  const back=rear.finish(link,'WEK · shaft spine',u,v)
  back.position.y=low.y
  const base=new Module()
  base.box('#8a99a6',0,-.069,.096,5.55,.159,3.32)
  base.box('#d6d5cb',0,.006,.083,5.41,.021,3.11)
  const deck=base.finish(link,'WEK · car floor',u,v,angle)
  cabin.box('#94a3ac',0,1.35,-1.572,5.55,2.7,.081)
  cabin.box('#93b3bd',0,1.517,-1.505,5.267,1.93,.103)
  for(let k=-2;k<=2;k++)cabin.box(iron,k*.92,1.42,-1.434,.046,2.62,.053)
  cabin.box(f.light,0,2.636,-1.381,5.24,.076,.118)
  cabin.box(white,0,.876,-1.328,5.23,.069,.112)
  const car=cabin.finish(link,'WEK · car',u,v,angle)
  const mirror=new Module()
  mirror.box(steel,0,1.48,0,3.37,2.97,.122)
  mirror.box('#517988',0,1.53,.064,3.16,1.96,.067)
  for(const s of sides){
    mirror.box(white,s*1.642,1.49,.132,.094,2.95,.117)
    mirror.box(f.light,s*1.24,1.532,.133,.075,1.99,.107)
  }
  mirror.box(silver,0,.9,.181,2.78,.073,.114)
  mirror.box(ink,-1.192,1.32,.135,.257,.661,.057)
  for(let j=0;j<4;j++)mirror.pipe(j===2?tube:silver,-1.192,1.53-j*.135,.077,.086,pi/2)
  mirror.box(f.light,0,2.608,.116,3.24,.08,.171)
  guide(mirror,0,3.226,.051,'lift',3.67)
  mirror.finish(car,'WEK · car mirror',-2.08,0,pi/2)
  const indicators=['B1','L1'].map(level=>{
    const m=new Module()
    m.panel(print(label(level,'','#ffc65f','#1e303c',138)),.814,2.14,.156,.69,.487)
    return m.finish(car,'WEK · '+level+' indicator',-2.08,0,pi/2)
  })
  const leaf=sides.map(s=>{
    const m=new Module()
    m.box(f.glazing,0,1.331,1.316,2.56,2.606,.113)
    m.box(steel,0,.42,1.334,2.58,.819,.117)
    m.box(iron,-1.24*s,1.338,1.335,.073,2.628,.123)
    m.box(white,0,1.27,1.326,2.53,.064,.143)
    return m.finish(car,'WEK · car door '+s)
  })
  return (g:Game)=>{
    const dist=Math.hypot(g.p.x-high.x,g.p.z-high.z)
    link.visible=dist<42
    if(!link.visible)return
    const y=deck.position.y=car.position.y=T.MathUtils.clamp(g.p.y,low.y,high.y)
    // On L1 the path doubles back behind the shaft. Cut the front wall
    // to the sill after the player steps out and heads towards M.
    const behind=g.p.y>high.y-.01&&-g.p.x<v-1.35
    frame.scale.y=back.scale.y=behind?(high.y-low.y-.12)/h:1
    car.visible=!behind
    const delta=Math.min(y-low.y,high.y-y)
    const open=(1-T.MathUtils.smoothstep(dist,3.7,5.63))*(1-T.MathUtils.smoothstep(delta,.05,.87))
    for(let i=0;i<2;i++){
      leaf[i].position.x=sides[i]*(1.29+open*2.41)
      leaf[i].visible=open<.985
      indicators[i].visible=i===Number(y>(high.y+low.y)*.5)
    }
  }
}
const steel='#bcc3c6'

function lounge(m:Module,f:Surface){
  // L1 wraps behind the lift core. The long notch leaves the moving floor
  // visible from above. The car covers the last approach to the sill.
  const mat=f.slate
  deck(m,mat,[[161.67,254.44,266.45],[167.82,254.05,266.45],
    [169.85,253.77,261.03],[mDoor,252.24,260.99]],-.008)
  m.box('#798a95',168.27,.002,262.99,1.14,.039,5.65)
  m.box('#7a878d',165.56,2.311,253.98,7.62,4.68,.27)
  for(let i=0;i<5;i++){
    m.box(f.silverSky,162.732+i*1.43,2.23,254.21,1.339,3.52,.155)
    m.box(white,162.732+i*1.43,3.917,254.32,1.39,.138,.12)
  }
  guide(m,166.14,3.01,254.57,'M',5.48)
  m.box('#8899a1',161.78,.028,260.06,.21,1.72,12.86)
  m.box(f.glazing,161.78,2.57,260.06,.12,3.29,12.86)
  m.box(white,161.78,4.2,260.06,.221,.28,12.86)
  for(let i=0;i<7;i++)m.box(silver,161.78,2.18,254.12+2.041*i,.156,4.36,.133)
  m.box('#84939b',165.26,-.52,266.37,7.22,.98,.31)
  m.box(steel,165.26,-.052,266.41,7.22,.107,.38)
  m.box('#798991',174.18,-.395,260.94,4.29,.791,.205)
  m.box(steel,174.18,-.072,260.99,4.29,.131,.207)
  m.box('#8899a1',172.51,.226,253.08,6.89,.53,.23,0,.207)
  for(let j=0;j<5;j++){
    const x=169.72+j*1.38,z=253.84-.21*(x-169.72)
    m.box(silver,x,2.19,z,.088,4.39,.131)
    m.box(f.glazing,x+.68,2.2,z-.151,1.416,4.21,.051,0,.21)
  }
  m.box(silver,mDoor,2.01,254.04,.45,4.24,.388)
  for(const j of [-1,0,1]){
    const x=mDoor+j*.072
    m.box(white,x,.012,257.27,.05,.019,5.24)
  }
  // Automatic glass portal outside M. A wide, permanently clear centre
  // avoids putting moving leaves in the pedestrian's crossing line.
  const z=bridgeV(mDoor)-2.59
  m.box(silver,mDoor,1.881,z,.12,3.79,.126)
  m.box(f.glazing,mDoor,1.74,z-.289,.128,3.51,.647)
  m.box(white,mDoor,1.06,z-.283,.213,.082,.69)
  for(let i=1;i<=3;i++){
    const a=wekBridge[i],b=wekBridge[i+1]
    for(const j of [-1,0,1])beam(m,'#d9d9cb',[a.z,.013,-a.x+.083*j],[b.z,.013,-b.x+.083*j],.048,.015)
  }
  for(const x of [171.04,171.93])m.pipe(silver,x,1.16,254.19,.053,2.33)
  m.box(ink,171.485,1.47,254.19,.976,1.69,.12)
  m.panel(print(label('M','','#fff','#316487',128)),171.485,1.82,254.261,.73,.73)
  m.panel(print(label('06:00 – 24:00','','#1e3244','#dddde1',224)),171.485,1.062,254.261,.838,.542)
  guide(m,mDoor-.48,3.23,bridgeV(mDoor)-2.58,'station',5.32)
  for(const s of sides)m.pipe(silver,mDoor-.48+s*2.37,4.11,bridgeV(mDoor)-2.58,.068,.95)
}

function sky(parent:T.Group,f:Surface){
  const m=new Module(),rnd=seeded(367)
  m.box(f.sky,190,5.4,227.6,82,45,.16)
  for(let i=0;i<15;i++){
    const x=159+4.64*i,h=3+rnd()*13,z=229.72+rnd()*6
    m.box(i%2?'#566e84':'#8a9da4',x,h/2-6,z,4.31,h,4.36)
    for(let j=0;j<h-1;j+=1.05){
      m.box('#496578',x,j-5,z+2.23,3.92,.69,.134)
      if(rnd()<.55)m.box('#caa679',x+rnd()*2.96-1.48,j-5,z+2.33,.67,.63,.099)
    }
  }
  const city=m.finish(parent,'WEK · skyline')
  const opposite=city.clone()
  opposite.name='WEK · skyline from Elements'
  opposite.rotation.y=pi
  opposite.position.set(380,0,514)
  parent.add(opposite)
  return (yaw:number)=>{
    city.visible=yaw<0
    opposite.visible=!city.visible
  }
}

export function coveredBridge(parent:T.Group,f:Surface) {
  const m=new Module()
  lounge(m,f)
  const skyline=sky(parent,f)
  m.box('#636d76',188,-14.89,252,88,.32,64)
  for(const side of sides)m.box(white,188,-14.69,246+side*3,85,.068,.23)
  const count=16,start=mDoor,step=(end-start)/count
  const rows=Array.from({length:count+1},(_,i)=>{
    const x=start+step*i,a=bridgeV(x)
    const taper=Math.max(0,(i-count+2)*.5)
    return [x,a-5.86+taper*2.61,a+2.83+taper*.42]
  })
  rows.push([end+1.3,bridgeV(end+1.3)-3.25,bridgeV(end+1.3)+3.25])
  deck(m,f.slate,rows,-.009)
  const shrub=new T.IcosahedronGeometry(.5)
  const profile=[[0,.47],[1.13,.25],[3.36,0],[4.02,.24],[4.66,.89],[4.94,1.85],[5.01,3.45]]
  for(let i=0;i<count;i++){
    const [x,a,b]=rows[i],[y,c,d]=rows[i+1]
    const rib=(j:number):Pt=>[x,profile[j][0],a+profile[j][1]]
    for(let j=1;j<profile.length;j++)beam(m,white,rib(j-1),rib(j),.152,.125)
    m.box(iron,x,.477,b,.087,.966,.089)
    const run=(color:string|T.Material,z:number,h:number,w:number,t:number,near=false)=>
      beam(m,color,[x,h,(near?b:a)+z],[y,h,(near?d:c)+z],w,t)
    run(silver,.22,.39,.35,.78)
    run(f.glazing,.179,2.29,.071,3.19)
    run(iron,.16,2.43,.121,.064)
    run(steel,.42,1.06,.123,.074)
    run(f.glazing,0,.48,.053,.931,true)
    run(silver,0,.941,.102,.08,true)
    run(ink,0,.082,.142,.126,true)
    run('#8a9ca7',0,-.398,.221,.81,true)
    run(steel,0,-.807,.228,.106,true)
    run('#aab5bf',1.77,4.836,3.21,.171)
    m.box(ink,x,4.893,a+1.91,.166,.217,3.33)
    for(const z of [.73,1.77,2.86])m.pipe(f.light,x,5.007,a+z,.127,.059)
    run('#a5afb1',.76,.57,.69,.34)
    for(let k=0;k<5;k++)m.add(shrub,k%2?'#739654':'#446d50',x+k*.426,.86,a+.74+k*.2*(c-a),.633,.54,.55)
    const centre=(t:number)=>bridgeV(t)
    for(let k=-1;k<=1;k++)beam(m,'#d9d9cb',[x,.013,centre(x)+.794+k*.076],[y,.013,centre(y)+.794+k*.076],.046,.017)
    if(i<2||i>=count-2)continue
    // Moving walk on the far side, with a continuous pedestrian bypass.
    run('#3f4a52',5.86-3.425,.067,1.49,.143)
    for(const side of sides){
      const z=5.86-3.425+side*.836
      run(silver,z,.312,.146,.49)
      run(f.glazing,z,.756,.094,.61)
      run(ink,z,1.09,.165,.098)
    }
    for(let j=0;j<6;j++){
      const t=x+j*step/6
      m.box(silver,t,.136,centre(t)-3.425,.045,.018,1.49)
    }
    m.panel(f.gleam,x,.021,centre(x)-.51,2.73,5.49,-pi/2)
  }
  guide(m,190,3.442,bridgeV(190)-3.89,'rail',4.65)
  for(const s of sides)m.pipe(silver,190+1.86*s,4.39,bridgeV(190)-3.89,.048,1.13)
  m.finish(parent,'WEK · M footbridge')
  return skyline
}
