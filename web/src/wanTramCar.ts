import * as T from 'three'
import { actor } from './actor'
import { type Art, Module, label, paint, print, seeded, shade } from './art'
import { type TramState, halfWheelbase, onTrack, tramDoor, wanRailSlope } from './wanTramLayout'

const pi=Math.PI, sides=[-1,1]
const iron='#22313a', rubber='#14222d', tin='#94a8aa', cream='#ffedc3', brass='#d69c58'
const wood='#915338', oak='#bc8154', leather='#723427', jade='#284841'
const loop=new T.TorusGeometry(.055,.011,5,12)
const globe=new T.SphereGeometry(.5,10,6)
const glass=new T.MeshBasicMaterial({
  color:'#477284',transparent:true,opacity:.29,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
})
type Surface=string|T.Material

// Painted in a narrow pixel band between the decks. The two liveries are
// original pelagic and floral patterns, independent of commercial wraps.
function livery(east:boolean){
  return print(paint(768,96,c=>{
    const rng=seeded(317)
    c.fillStyle=east?'#11766c':'#ad3e3d'
    c.fillRect(0,0,768,96)
    if(east){
      c.fillStyle='#ffda82'
      c.beginPath();c.arc(549,38,24,0,pi*2);c.fill()
      for(let i=0;i<3;i++)for(let x=0;x<768;x+=2){
        const y=Math.round(46+14*i+8*Math.cos(.021*x+i)+6*Math.sin(.06*x+3*i)+rng()*2)
        c.fillStyle=['#39a98f','#205657','#192f3f'][i]
        c.fillRect(x,y,2,96-y)
        if(i===1 && rng()<.19) {
          const h=6+Math.floor(rng()*28)
          c.fillRect(x,y-h,4+rng()*7,h+5)
          c.fillStyle='#efbe6f'
          for(let k=0;k<h-2;k+=5)if(rng()<.63)c.fillRect(x+1,y-h+k+2,2,2)
        }
      }
      for(let i=0;i<120;i++){
        c.fillStyle=i%2?'#58aea2':cream
        c.fillRect(rng()*768,77+rng()*11,rng()*12,1)
      }
      c.fillStyle=cream
      for(const [x,y] of [[68,19],[84,24],[262,13],[481,21],[495,15],[635,25],[642,31]]){
        for(let i=-5;i<=5;i++)c.fillRect(x+i,y-Math.floor(Math.abs(i)/2),1,2)
      }
    } else {
      for(let i=0;i<24;i++){
        const x=rng()*768,y=rng()*86+5,r=rng()*13+4
        c.fillStyle=['#8e2631','#f2a373','#e8735a','#ffdeb1'][i%4]
        for(let k=0;k<5;k++){
          const a=2*pi*(k+i*.22)/5
          c.beginPath()
          c.ellipse(x+r*.9*Math.cos(a),y+r*.9*Math.sin(a),r,r*.63,a,0,2*pi)
          c.fill()
        }
        c.fillStyle='#632237'
        c.beginPath();c.arc(x,y,r*.42,0,2*pi);c.fill()
        c.fillStyle='#ffdb86';c.fillRect(x-2,y-2,4,4)
      }
    }
    for(const y of [1,92]){c.fillStyle=cream;c.fillRect(0,y,768,2)}
  }))
}

function underframe(m:Module,art:Art) {
  m.panel(shade(art.contact),0,.045,0,10.6,3.21,-pi/2)
  m.box(rubber,0,.316,0,7.84,.235,1.489)
  m.box(iron,0,.241,0,4.37,.168,1.183)
  for(const s of sides) {
    m.box(rubber,0,.33,s*.807,4.31,.401,.119)
    m.box(tin,0,.215,s*.873,4.15,.035,.039)
    for(const y of [.274,.427])m.box(iron,0,y,s*.908,4.51,.051,.057)
    for(let j=-3;j<=3;j++)m.box('#617177',j*.67,.325,s*.912,.047,.217,.04)
    m.pipe(rubber,s*halfWheelbase,.313,0,.235,1.46,pi/2)
    for(const t of sides) {
      const x=s*halfWheelbase
      m.pipe(iron,x,.339,t*.5335,.62,.101,pi/2)
      m.pipe(rubber,x,.339,t*.476,.658,.037,pi/2)
      m.pipe(tin,x,.339,t*.589,.501,.023,pi/2)
      m.pipe(iron,x,.339,t*.619,.459,.036,pi/2)
      m.pipe(brass,x,.339,t*.649,.168,.053,pi/2)
      m.box('#42505a',x,.267,t*.687,.222,.213,.131)
    }
  }
}

function saloons(m:Module,lamps:T.Material){
  // Both deck slabs have real stair openings on the offside.
  m.box('#734634',0,.353,0,8.237,.126,1.86)
  m.box(oak,0,.411,0,8.136,.042,1.834)
  m.box(wood,0,2.50,-.358,8.149,.111,1.152)
  m.box(wood,0,2.50,.573,4.06,.111,.729)
  for(const s of sides){
    for(let i=0;i<10;i++){
      const u=s*(2.08+.198*i)
      m.box(oak,u,.553+.213*i,.579,.211,.095,.654)
      m.box(brass,u-s*.097,.586+.213*i,.579,.023,.046,.661)
    }
    m.box(tin,3.053*s,2.37,.237,2.798,.037,.04,0,0,s*.816)
    for(let i=0;i<4;i++)m.pipe(iron,s*(2.186+i*.534),1.23+i*.571,.236,.038,.978)
    // Slat-backed seats facing forwards above and facing the aisle below.
    for(let i=-4;i<=4;i++){
      const x=.82*i+.065, z=s*.588
      if(s>0 && Math.abs(i)>2) continue
      m.box(iron,x,2.754,z,.069,.365,.47)
      m.box(leather,x,2.951,z,.487,.092,.531)
      for(let j=0;j<3;j++)m.box(j===2?oak:wood,x-.245-j*.014,3.111+j*.154,z,.055,.136,.517)
      m.pipe(tin,x-.29,3.522,z,.038,.537,pi/2)
    }
    const w=s<0?4.95:3.67
    m.box(leather,0,.863,s*.71,w,.122,.428)
    for(let i=0;i<3;i++)m.box(wood,0,1.024+i*.123,s*.895,w,.112,.046)
    for(let j=-1;j<=1;j++){
      m.pipe(brass,j*1.793,1.443,s*.523,.037,2.053)
      m.pipe(iron,j*1.793,1.373,s*.523,.046,.37)
    }
    m.pipe(brass,0,2.259,s*.446,.035,4.81,0,pi/2)
    for(let i=-3;i<=3;i++){
      m.box(tin,i*.66,2.168,s*.446,.027,.18,.03)
      m.add(loop,cream,i*.66,2.025,s*.446,1,1,1)
    }
    for(const y of [2.411,4.441])m.box(lamps,s*1.739,y,-.187,2.743,.039,.113)
  }
  // Driving console, wheel, front fare reader and rotary barrier at the back.
  m.box(jade,3.985,.948,.061,.436,1.037,1.26)
  m.box(iron,3.976,1.498,.065,.47,.095,1.275)
  m.box(leather,3.657,.954,.135,.403,.164,.351)
  m.box(iron,3.631,.69,.137,.255,.41,.261)
  m.add(loop,iron,3.739,1.497,.092,2.25,2.25,2.25,-1.23)
  m.box('#b59463',2.781,1.029,-.591,.233,1.223,.302)
  m.box(iron,2.782,1.622,-.591,.241,.113,.32,0,0,-.14)
  m.box('!#7ddee1',2.768,1.689,-.591,.152,.013,.225,0,0,-.14)
  m.pipe(iron,-2.783,.922,-.617,.112,.967)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3
    m.box(brass,-2.783+.19*Math.cos(a),1.29,-.617-.19*Math.sin(a),.391,.034,.034,0,a)
  }
}

function sideshell(m:Module,east:boolean,color:string,edge:string,side:number) {
  const motif=livery(east)
  for(const s of sides){
    if(s!==side)continue
    const z=.948*s, face=s===1?0:pi
    const plank=(c:Surface,x:number,y:number,w:number,h:number,d=.068,offset=0)=>
      m.box(c,x,y,z+s*offset,w,h,d)
    plank(color,0,2.79,8.136,1.123)
    plank(cream,0,4.465,8.136,.176)
    plank(edge,0,4.557,8.153,.043,.095)
    m.panel(motif,0,2.791,s*.987,8.116,1.068,0,face)
    for(const y of [2.245,3.341])plank(cream,0,y,8.144,.048,.083)
    for(let i=0;i<9;i++){
      const x=(i-4)*1.011
      plank(cream,x,3.866,.058,1.068)
      if(i===8)continue
      const cx=x+.5055
      m.panel(glass,cx,3.855,s*.95,.972,1.036,0,face)
      for(const t of sides)plank(iron,cx+.465*t,3.866,.022,1.034,.029,.015)
      for(const y of [3.393,4.179,4.352])plank(iron,cx,y,.942,.032,.027,.016)
      plank(tin,cx,4.2,.945,.022,.041,.019)
      plank('#39616b',cx,4.272,.902,.116,.026,-.017)
      plank(cream,cx,3.377,.966,.039,.059,.017)
      plank(tin,cx-.198,3.426,.119,.033,.029,.022)
    }
    const w=s<0?5.671:8.093
    plank(color,0,.85,w,.753)
    plank(edge,0,.476,w,.094,.078)
    plank(cream,0,1.203,w,.074,.081)
    plank(brass,0,.701,w,.021,.077)
    if(s===1){
      for(const t of sides)plank(color,3.243*t,.386,1.656,.201,.079)
    }
    const count=s<0?5:7, bay=w/count
    for(let i=0;i<=count;i++){
      const x=-w/2+bay*i
      plank(edge,x,1.726,.064,1.016)
      if(i===count)continue
      const cx=x+bay/2
      m.panel(glass,cx,1.731,s*.95,bay-.043,1.033,0,face)
      for(const t of sides)plank(iron,cx+(bay/2-.046)*t,1.723,.031,.99,.062)
      for(const y of [1.252,2.052,2.2])plank(iron,cx,y,bay-.061,.035,.061)
      plank('#3a626c',cx,2.122,bay-.116,.114,.044,-.018)
      plank(tin,cx,2.076,bay-.062,.019,.042,.021)
      plank(edge,x,.857,.028,.591,.04,.015)
      for(const y of [.607,1.119])plank(tin,x+.057,y,.022,.022,.026,.029)
    }
  }
  for(const s of sides){
    if(side>0)break
    const x=s*tramDoor
    for(const t of sides){
      m.box(edge,x+t*.537,1.308,-.948,.066,1.934,.079)
      m.box(brass,x+t*.493,1.411,-.811,.036,1.631,.036)
    }
    m.box(color,s*4.008,1.274,-.948,.113,1.985,.072)
    m.box(iron,x,2.241,-.946,1.14,.078,.106)
    m.box(iron,x,.342,-.884,1.109,.144,.202)
    m.box('#ffd05d',x,.413,-.949,1.098,.032,.084)
  }
}

function ends(m:Module,east:boolean,color:string,edge:string,number:string,lamps:T.Material) {
  const digits=print(label(number,'',iron,cream,221))
  const to=print(label(east?'筲箕灣':'西港城',east?'SHAU KEI WAN':'WESTERN MARKET','#ffac35','#1c1719',363))
  const cap=[[4.035,-.952],[4.224,-.878],[4.399,-.351],[4.399,.351],[4.224,.878],[4.035,.952]]
  for(const s of sides) {
    for(let i=0;i<cap.length-1;i++){
      const [a,b]=cap[i],[c,d]=cap[i+1]
      const x=s*(a+c)/2,z=(b+d)/2, w=Math.hypot(c-a,d-b), yaw=Math.atan2(s*(d-b),a-c)
      const dx=Math.sin(yaw),dz=Math.cos(yaw)
      const plate=(surface:Surface,y:number,h:number,depth=.064,out=0,width=w+.016,off=0)=>
        m.box(surface,x+dx*out+dz*off,y,z+dz*out-dx*off,width,h,depth,0,yaw)
      plate(rubber,.343,.379,.111)
      plate(color,.88,.702)
      plate(cream,1.222,.061,.082)
      plate(color,2.781,1.116)
      plate(brass,2.284,.036,.083)
      plate(cream,3.354,.079,.086)
      plate(cream,4.464,.177)
      plate(edge,4.558,.042,.089)
      if(s===1 && i>0 && i<4)plate(cream,.308,.065,.019,.06,w*.976)
      if(i===0||i===4){
        for(const y of [1.735,3.855])plate(y>3?cream:edge,y,1.052)
        continue
      }
      for(const y of [1.739,3.867]){
        m.panel(glass,x,y,z,w,1.016,0,yaw)
        for(const t of sides){
          plate(iron,y+t*.487,.041,.051)
          plate(iron,y,1.017,.046,0,.053,t*(w/2-.038))
          plate(y>3?cream:edge,y,1.031,.063,.006,.035,t*(w/2-.008))
        }
      }
      if(i!==2) {
        m.panel(digits,x+.036*dx,4.471,z+.036*dz,.271,.135,0,yaw)
        for(const y of [.861,1.013]) {
          m.add(globe,iron,x+.038*dx,y,z+.038*dz,.131,.131,.131)
          m.add(globe,y<.9?'!#fa5431':'!#ffb54f',x+.073*dx,y,z+.073*dz,.104,.089,.104)
        }
      }
    }
    for(const y of [.365,2.491,4.50])m.box(y<1?rubber:wood,4.211*s,y,0,.324,.094,1.327)
    m.box(iron,4.429*s,2.779,0,.061,.48,1.069)
    m.panel(to,4.463*s,2.784,0,1.01,.391,0,s*pi/2)
    m.pipe(rubber,4.433*s,.791,0,.349,.138,0,pi/2)
    m.pipe(tin,4.512*s,.791,0,.295,.047,0,pi/2)
    m.add(globe,s===1?lamps:edge,4.554*s,.791,0,.114,.239,.239)
    m.box(iron,4.448*s,1.548,.039,.027,.596,.024,-.311)
    m.box(rubber,4.455*s,1.717,.111,.038,.621,.031,-.073)
    // Bent white roof number board, legible from above and both kerbs.
    m.box(cream,3.71*s,4.736,0,.551,.272,1.06)
    for(const t of sides){
      m.panel(digits,s*3.71,4.735,t*.538,.542,.254,0,t>0?0:pi)
      m.box(iron,s*3.71,4.602,t*.431,.678,.059,.058)
    }
    m.panel(digits,s*3.994,4.737,0,1.017,.262,0,s*pi/2)
    m.panel(digits,s*3.71,4.877,0,1.015,.46,-pi/2,s*pi/2)
  }
}

function roof(m:Module) {
  m.box('#e9dec7',0,4.532,0,8.246,.164,1.818)
  for(const s of sides) {
    m.box('#c3bfb5',0,4.56,.898*s,8.158,.088,.163,s*.38)
    m.box('#c3bfb5',4.227*s,4.542,0,.276,.122,1.224)
    for(let j=0;j<5;j++)m.box('#c5c9bf',(.53+j*.78)*s,4.621,0,.038,.022,1.699)
    m.box(tin,s*1.971,4.671,.341,.932,.119,.597)
    for(let j=0;j<8;j++)m.box(iron,s*(1.62+.102*j),4.732,.341,.037,.019,.503)
    m.pipe('#52646c',0,4.653,.681*s,.046,6.343,0,pi/2)
    for(const x of [-.221,.832])m.pipe(rubber,x,4.689,.223*s,.139,.157)
  }
  m.box(iron,.312,4.79,0,1.27,.088,.672)
  m.pipe(rubber,.312,4.847,0,.463,.103)
  m.pipe(tin,.312,4.881,0,.39,.117)
}

function movingDoors(parent:T.Group) {
  const leaves:{root:T.Group,sign:number}[]=[]
  for(const end of sides)for(const sign of sides) {
    const m=new Module(),x=-sign*.252
    for(const t of sides)m.box(tin,x+t*.223,1.333,0,.044,1.789,.059)
    for(const y of [.487,1.31,2.189])m.box(iron,x,y,0,.481,.078,.062)
    m.box(cream,x,1.251,0,.486,.033,.059)
    m.box('#4b646c',x,.657,0,.411,.227,.048)
    m.panel(glass,x,1.452,0,.441,1.42)
    m.box(rubber,x-sign*.239,1.337,0,.029,1.756,.047)
    const root=m.finish(parent,'Tram · door',end*tramDoor+sign*.503,-.946)
    leaves.push({root,sign})
  }
  return (fraction:number)=>{
    const arc=1.553*(.5-.5*Math.cos(pi*fraction))
    for(const leaf of leaves)leaf.root.rotation.y=leaf.sign*arc
  }
}

export const wireHeight=6.16
function collector(parent:T.Group) {
  const m=new Module()
  m.box(iron,.5,0,0,1,.059,.06)
  m.box(tin,.46,.027,0,.86,.014,.027)
  m.box(rubber,.113,.007,0,.174,.122,.104)
  for(const u of [.126,.197,.871,.931])m.box(brass,u,0,0,.013,.098,.083)
  const arm=m.finish(parent,'Tram · collector',.312,0)
  arm.position.y=4.924
  arm.rotation.order='YXZ'
  const tip=new Module()
  tip.box(rubber,0,0,0,.33,.044,.077)
  tip.pipe(brass,0,.052,0,.093,.052,pi/2)
  const shoe=tip.finish(parent,'Tram · contact shoe')
  return (p:TramState)=>{
    // A rigid pole hinged above the roof trails the wire through both bends.
    // Solve in world horizontal coordinates, then pose in the car's frame.
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    const pivotX=p.x+.312*c, pivotZ=p.z-.312*s
    const projected=3.884/Math.hypot(1,wanRailSlope(p.z))
    let z=pivotZ-p.dir*projected, q=onTrack(z,p.dir)
    for(let i=0;i<3;i++){
      const ratio=3.884/Math.hypot(q.x-pivotX,z-pivotZ)
      z=pivotZ+(z-pivotZ)*ratio
      q=onTrack(z,p.dir)
    }
    const u=(q.x-pivotX)*c-(z-pivotZ)*s, v=(q.x-pivotX)*s+(z-pivotZ)*c
    const rise=wireHeight-.096-arm.position.y
    arm.rotation.y=Math.atan2(-v,u)
    arm.rotation.z=Math.atan2(rise,3.884)
    arm.scale.x=Math.hypot(3.884,rise)
    shoe.rotation.y=q.yaw-p.yaw
    shoe.position.set(.312+u,wireHeight-.096,v)
  }
}

export function tramCar(parent:T.Group,art:Art,dir:-1|1,lamps:T.Material) {
  const m=new Module(),east=dir===-1
  const color=east?'#127766':'#b13739', edge=east?'#13483e':'#78212b', number=east?'173':'60'
  underframe(m,art)
  saloons(m,lamps)
  sideshell(m,east,color,edge,1)
  ends(m,east,color,edge,number,lamps)
  roof(m)
  const root=m.finish(parent,'Tram · '+number)
  const left=new Module()
  sideshell(left,east,color,edge,-1)
  const shell=left.finish(root,'Tram · nearside')
  const doors=movingDoors(root), wire=collector(root)
  const cast=[
    [3.636,.133,1.016,1],[-3.281,-.527,2.973,2],[-1.615,-.573,2.973,0],
    [-1.575,.588,2.973,3],[1.694,-.589,2.973,1],[3.312,-.6,2.973,0],
    [-1.068,.662,.922,2],[1.197,-.664,.922,3],
  ].map(([x,z,y,row],i)=>{
    const rider=actor(root,art,i && !east?(row+1)%4:row,1.69+(i%3)*.041)
    return {rider,x,z,y}
  })
  return (p:TramState,yaw:number,near:boolean,section=false)=>{
    root.visible=near
    if(!near)return 0
    root.position.set(p.x,0,p.z)
    root.rotation.y=p.yaw
    shell.visible=!section
    doors(p.doors)
    wire(p)
    for(const {rider,x,z,y} of cast)rider(x,z,Math.cos(yaw-p.yaw)<0?'left':'right',0,false,y,yaw-p.yaw,true,false)
    return cast.length
  }
}
