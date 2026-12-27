import * as T from 'three'
import { Module, paint, print } from './art'
import { streetSection } from './flyoverSection'
import { section } from './resortDriveRoad'
import { bbiEast, bbiRelative, bbiWest } from './lantauBBILayout'
import { aqua, bar, coral, cream, darkTeal, face, gold, half, ink, iron, ivory, lime, navy,
  pearl, pi, plate, rail, red, shell, sides, silver, steel, sun, teal, tube, type BbiKit } from './lantauBBIKit'
import type { Pose } from './road'

type UV=[number,number]
const kerb='#b0afa8',brown='#968374',soil='#807669',green='#24725b'
const roofEdge='#68aa9c',concrete='#a4a7a4',white='#ebdfc6'
const yellow='#ebbe4e',maroon='#973042'
const grey='#8b948d',charcoal='#4e595d'

function paving(k:BbiKit,west:boolean){
  const q=west?bbiWest:bbiEast
  const m=new Module(),lip=new Module()
  // The through service creates the A21 deck. Its new facing follows the
  // exact curve; on the opposite side we also supply the kerb and the slab.
  const start=west?6934:6776,end=west?6991:6824
  const rim:UV[]=[],pavers:UV[]=[]
  for(let s=start;s<=end;s++){
    const p=west?section(s):streetSection(s)
    const {u,v:edge}=bbiRelative(p.at(p.left),q)
    // On entry the front overhang reaches the kerb before the bus is
    // parallel. Taper the last six metres outside the boarding rectangle.
    const v=edge-(west?.495*Math.min(1,Math.max(0,(-11-u)/6)):0)
    rim.push([u,v])
    pavers.push([u,v-(west?.16:.781)])
  }
  const near=rim[0][0],far=rim.at(-1)![0],back=west?-4.539:-9.046
  k.paving(m,'red brick',[...pavers,[far,back],[near,back]],.232)
  if(west){
    for(let i=1;i<rim.length;i++){
      const [a,b]=rim[i-1],[u,v]=rim[i]
      const w=u-a,x=(u+a)*.5,z=(v+b)*.5
      m.box(brown,x,-.183,(z+back)*.5-.096,w+.017,.788,z-back+.026)
      bar(lip,kerb,[a,-.162,b-.106],[u,-.162,v-.106],.269,.773)
      bar(lip,gold,[a,.246,b-.37],[u,.246,v-.37],.117,.022)
      if(i%2===0)lip.box(rail,x,.237,z-.122,.031,.024,.182)
    }
  }else{
    m.box(brown,(far+near)*.5,-.208,-7.323,far-near,.804,3.704)
  }

  const slab=(a:number,b:number,v0:number,v1:number,alt=false)=>{
    m.box(soil,(a+b)*.5,-.193,(v0+v1)*.5,b-a,.814,v1-v0)
    k.sheet(m,alt?'sand brick':'red brick',(a+b)*.5,.232,(v0+v1)*.5,b-a,v1-v0)
  }
  if(west){
    slab(near,16.967,-8,back)
    slab(8.76,16.967,-10.861,-8,true)
    slab(16.967,24.517,-10.861,-7.679)
    slab(24.517,far,-10.861,back)
  }else{
    slab(near,-28.67,-14.781,back)
    slab(-28.67,-21.12,-14.781,-12.21,true)
    slab(-21.12,-15.347,-14.781,back)
  }
  const joints=west?[-12.824,-4.86,3.685,9.221,14.71,20.375,27.21,32.42]:[-28.3,-23.2,-16.5,-9,2.1,8.12]
  for(const x of joints){
    const v=west?(x>17?-1.817:-.804):(x< -17?-4.199:-1.027)
    lip.box(grey,x,.251,v,.674,.041,.492)
    for(let j=-2;j<=2;j++)lip.box(charcoal,x+j*.118,.274,v,.052,.019,.338)
  }
  k.place(m,q,west?'outbound platform and stairwell':'urban-side brickwork','surface','keep')
  k.place(lip,q,west?'kerb and drains':'urban-side covers','surface','keep')
}

function tactile(k:BbiKit,west:boolean){
  const m=new Module(),q=west?bbiWest:bbiEast
  const paths:UV[][]=west?[
    [[-15.66,-3.521],[10.86,-3.521],[14.37,-3.976],[15.253,-6.111],[16.819,-6.111]],
    [[13.528,-3.82],[24.12,-3.74],[30.439,-3.832],[30.439,-5.267]],
  ]:[
    [[11.14,-3.572],[-12.63,-3.572],[-18.06,-6.88],[-18.893,-10.631],[-20.941,-10.631]],
    [[-18.06,-6.88],[-27.302,-7.778],[-34.446,-7.796],[-34.446,-9.583]],
  ]
  for(const path of paths){
    for(const [i,[u,v]] of path.entries()){
      if(i!==0){
        const [x,z]=path[i-1]
        const yaw=Math.atan2(z-v,u-x),c=Math.cos(yaw),s=Math.sin(yaw)
        for(const a of [-.102,0,.102])bar(m,yellow,[x+s*a,.255,z+c*a],[u+s*a,.255,v+c*a],.064,.031)
      }
      m.box('#b39353',u,.254,v,.512,.029,.512)
      for(let t=-2;t<=2;t++)for(let b=-2;b<=2;b++)m.box(sun,u+.091*b,.274,v+.091*t,.049,.018,.052)
    }
  }
  for(const x of [-4.35,0]){
    m.box('#ceb681',x,.249,-.981,1.173,.024,.482)
    for(let i=-4;i<=4;i++)for(const t of sides)m.box('#e3c477',x+i*.112,.274,-.981+.116*t,.068,.026,.114)
  }
  k.place(m,q,west?'tactile lift spur':'tactile stair spur','surface','keep',73)
}

const flutedPier=new T.CylinderGeometry(.5,.5,1,12)
function post(m:Module,x:number,v:number,h:number){
  m.add(flutedPier,concrete,x,.22+h*.5,v,.421,h,.421)
  for(let i=0;i<10;i++){
    const a=i*pi/5
    m.box(rail,x+Math.sin(a)*.211,.22+h*.5,v+Math.cos(a)*.211,.013,h,.012)
  }
  m.pipe(iron,x,.319,v,.464,.184)
  for(const y of [.712,1.317,2.021,2.625])m.pipe(silver,x,y,v,.433,.025)
  m.pipe(steel,x,h+.192,v,.522,.133)
  m.box(pearl,x,1.765,v+.211,.241,.258,.032)
  m.box(red,x,1.769,v+.234,.137,.041,.01,0,0,.698)
  m.box(iron,x,1.773,v+.231,.178,.028,.017)
}

type RoofSpan=[number,number,number,number,number,number]
function shelter(k:BbiKit,q:Pose,west:boolean){
  const runs:RoofSpan[]=west?[
    [-16.617,11.318,-.478,-5.922,-5.305,6],
    [11.318,28.614,-1.179,-4.362,-4.037,4],
    [28.614,37.952,-1.168,-4.589,-4.183,2],
  ]:[
    [-16.272,-11.28,-1.374,-5.814,-5.492,1],
    [2.48,12.546,-.983,-5.711,-5.131,2],
    [-34.927,-16.272,-3.873,-8.909,-8.495,4],
  ]
  const lamps=new Module()
  for(const [idx,[a,b,front,back,pillar,n]] of runs.entries()){
    const length=b-a,wide=front-back,mid=(a+b)*.5,z=(front+back)*.5
    const roof=new Module(),columns=new Module()
    roof.box(roofEdge,mid,3.337,z,length+.042,.224,wide)
    roof.box(ivory,mid,3.169,z,length,.179,wide-.063)
    roof.box(teal,mid,3.305,front,length,.284,.116)
    roof.box(silver,mid,3.428,back,length,.118,.117)
    bar(roof,aqua,[a,3.289,front+.071],[b,3.289,front+.071],.227,.227,true)
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*length/n
      roof.box(rail,x,3.462,z,.081,.144,wide-.039)
      roof.box(grey,x,3.071,-(wide*.5-front),.056,.027,wide-.214)
      roof.box(steel,x,3.029,z,1.793,.111,.269)
      roof.box(k.lamps,x,2.984,z,1.586,.087,.166)
      for(const d of sides)roof.box(ink,x+.831*d,2.986,z,.049,.084,.241)
    }
    for(let i=0;i<=n;i++){
      if(!west&&(idx===0&&i===n||idx===1&&i===0))continue
      if(west&&(idx>0&&i===0||idx===1&&i===1||idx===2&&i===1))continue
      // Leave both the street-level lift spur and the landings free.
      const x=a+length*i/n
      if(!west&&x< -33||west&&x>28&&x<33)continue
      post(columns,x,pillar,2.934)
      if(i%2===0&&!(west&&idx===0&&i===4)){
        lamps.box(steel,x,2.81,pillar+.337,.076,.136,.488)
        lamps.box('#f6d899',x,2.72,pillar+.531,.139,.135,.169)
        lamps.box(ink,x,2.655,pillar+.587,.123,.067,.086)
      }
    }
    k.place(roof,q,'jade fascia '+idx,'surface','roof',205)
    if(columns.batches.size)k.place(columns,q,'grey tiled posts '+idx)
  }
  k.place(lamps,q,'ceiling brackets')
}

function bench(m:Module,x:number,z:number){
  for(const s of sides){
    m.box('#cc782e',x+s*.869,.449,z,.168,.433,.376)
    m.box(rail,x+s*.879,.622,z,.194,.111,.488)
    m.box(steel,x+s*.883,.266,z,.253,.079,.465)
  }
  m.box(iron,x,.555,z,2.214,.114,.421)
  m.box('#e5e6d3',x,.687,z,2.319,.145,.451)
  bar(m,shell,[x-1.159,.7,z+.188],[x+1.159,.7,z+.188],.123,.123,true)
  for(const j of [-1,0,1])m.box('#bbc2c0',x+.659*j,.763,z,.029,.019,.397)
}
function bin(m:Module,x:number,v:number) {
  m.pipe(green,x,.747,v,.622,1.006)
  m.pipe('#316351',x,.286,v,.671,.096)
  m.pipe('#1a3c39',x,1.147,v,.651,.194)
  m.pipe('#278458',x,1.302,v,.656,.138)
  m.box(ink,x,1.204,v+.309,.356,.144,.074)
  m.box(white,x,.862,v+.31,.236,.184,.023)
}

function furniture(k:BbiKit,q:Pose,west:boolean){
  const m=new Module(),seats=new Module()
  if(west){
    for(const x of [-14.381,-9.638,-4.853,.086,4.477,8.69])bench(seats,x,-5.076)
    bin(m,6.94,-4.992)
    bin(m,-6.92,-5.136)
    bin(m,35.847,-1.521)
  }else{
    bench(seats,6.915,-4.957)
    bench(seats,-23.871,-8.261)
    bin(m,3.687,-4.984)
    bin(m,-13.735,-5.18)
    bin(m,-29.507,-8.201)
  }
  // Removable queue rails, with weighted feet, away from both bus doors.
  for(const [a,b] of (west?[[-14.761,-12.706],[7.36,9.06]]:[[4.363,6.842],[8.553,9.96]])){
    const v=west?(a<0?-.811:-.243):-.541
    for(const x of [a,b]){
      m.box('#87765a',x,.281,v,.362,.079,.434)
      m.box(yellow,x,.335,v,.287,.044,.301)
      m.box(gold,x,.758,v,.059,.848,.073)
    }
    for(const y of [.711,1.176])m.box(yellow,(a+b)*.5,y,v,b-a,.072,.071)
  }
  k.place(seats,q,'metal waiting seats')
  k.place(m,q,'bins and weighted barriers')
}

function windbreak(k:BbiKit,q:Pose,west:boolean){
  const m=new Module(),glass=new Module()
  const tint=new T.MeshPhongMaterial({color:'#7097ab',specular:'#aab7ca',transparent:true,opacity:.356,
    depthWrite:false,side:T.DoubleSide})
  tint.forceSinglePass=true
  const a=west?-16.434:-13.183,b=west?11.426:12.524,z=west?-6.16:-5.824
  const n=Math.floor((b-a)/1.817)
  for(let i=0;i<n;i++){
    const x=a+(i+.5)*(b-a)/n,w=(b-a)/n
    m.box(steel,x,1.682,z,.083,2.889,.084)
    m.box(ink,x,.386,z,w,.26,.128)
    m.box(iron,x,2.983,z,w,.136,.123)
    glass.box(tint,x,1.627,z,w-.017,2.811,.039)
    for(let j=0;j<3;j++){
      const u=x-w*.5,v=x+w*.5
      const h=(t:number)=>.719+j*.112+.296*Math.cos(t*.49)
      bar(m,[teal,coral,lime][j],[u,h(u),z+.057],[v,h(v),z+.057],.044,.085)
    }
  }
  k.place(glass,q,'glazed shelter backs','surface','solid',132)
  k.place(m,q,'glass rails and striped decals')
}

function flagPanel(major:string,buses:string,brand:string){
  return print(paint(170,234,c=>{
    c.fillStyle=brand;c.fillRect(0,0,170,234)
    c.fillStyle='#efe8c9';c.fillRect(5,6,160,48)
    c.fillStyle=brand;c.textAlign='center';c.textBaseline='middle'
    c.font='bold 31px sans-serif';c.fillText('青嶼幹線',85,32,152)
    c.fillStyle='#192d4c';c.fillRect(5,61,160,166)
    c.fillStyle='#f9d065';c.font='bold 54px sans-serif';c.fillText(major,85,108,153)
    c.fillStyle='#fcf6de';c.font='bold 34px sans-serif';c.fillText(buses,85,171,151)
    c.fillStyle='#c5893d';c.fillRect(14,203,142,6)
  }))
}

function timetablePaper(){
  return print(paint(130,256,c=>{
    c.fillStyle='#efe9df';c.fillRect(0,0,130,256)
    c.fillStyle='#18517b';c.fillRect(8,7,114,25)
    c.fillStyle='#fcc221';c.fillRect(16,17,81,4)
    for(let j=0;j<13;j++){
      c.fillStyle=j%3===0?'#b34340':'#abab9e'
      c.fillRect(14,39+12*j,32+(7*j)%27,5)
      c.fillRect(77,39+12*j,34,4)
      c.fillStyle='#394453';c.fillRect(11,39+12*j,3,6)
    }
    for(const [i,x] of [13,34,63,94].entries()){
      c.fillStyle=i%2?'#25607c':'#ad4e3f';c.fillRect(x,196,16,38)
    }
  }))
}

function pole(m:Module,u:number,v:number,tone:string,badge:T.Material,paper:T.Material){
  m.pipe(ink,u,1.738,v,.081,3.028)
  m.pipe(steel,u,.39,v,.139,.357)
  m.box(tone,u,1.454,v,.418,1.209,.237)
  m.box(shell,u,1.448,v,.394,1.139,.269)
  for(const s of sides){
    m.panel(paper,u,1.454,v+s*.137,.366,1.078,0,s<0?pi:0)
    m.box(tone,u+.197*s,1.452,v,.037,1.161,.293)
    m.box(iron,u,.947+s*.57,v,.098,.064,.103)
  }
  face(m,badge,u,2.734,v,.739,.958,0,tone,true)
}

function serviceFlags(k:BbiKit,q:Pose,west:boolean){
  const paper=timetablePaper()
  if(west){
    const m=new Module()
    // Green joint-operation marker inspired by the historic R8 stop. Omit
    // the former toll-plaza name, historic tariff and out-of-date stop ID.
    const flag8=print(paint(296,208,c=>{
      c.fillStyle='#83ad42';c.fillRect(0,0,296,208)
      c.fillStyle='#f5efd2'
      c.fillRect(9,9,278,62);c.fillRect(9,81,108,118);c.fillRect(126,81,161,118)
      c.fillStyle='#183349';c.textBaseline='middle';c.textAlign='center'
      c.font='bold 32px sans-serif';c.fillText('青嶼幹線轉車站',148,30,258)
      c.font='bold 19px sans-serif';c.fillText('Lantau Link BBI',148,59,226)
      c.font='bold 77px sans-serif';c.fillText('R8',64,142,97)
      c.font='bold 26px sans-serif';c.fillText('往迪士尼樂園',207,119,151)
      c.font='bold 22px sans-serif';c.fillText('Disneyland',207,157,141)
    }))
    pole(m,1.717,-.066,green,flagPanel('R8','樂園',green),paper)
    face(m,flag8,1.717,2.681,-.188,1.157,.814,pi,darkTeal)
    face(m,flag8,1.717,2.681,.031,1.157,.814,0,darkTeal)
    k.place(m,q,'R8 boarding marker')
    const station=new Module()
    station.box(teal,-.34,2.464,-4.882,7.395,.949,.163)
    face(station,plate('青嶼幹線巴士轉乘站','Lantau Link Bus-Bus Interchange',teal,cream,614),
      -1.226,2.465,-4.752,5.401,.817)
    face(station,plate('R8','迪士尼樂園',green,sun,276),2.319,2.466,-4.752,1.601,.817)
    for(const x of [-3.573,2.885])station.box(steel,x,2.929,-4.884,.096,.332,.079)
    for(const x of [-2.651,2.005])station.box(steel,x,2.451,-5.067,.103,.109,.443)
    k.place(station,q,'R8 island nameboard')
  }
  const flags=west?[
    [-11.984,-.216,'E42','N42',coral],[-7.364,-.064,'E32','E41',coral],
    [10.271,-.412,'E31','N31',coral],[12.683,-.573,'A31','A32',coral],
    [17.942,-.861,'A11','A21',maroon],
  ] as const:[
    [-14.276,-.821,'A38','E36P',coral],[-7.824,-.496,'A31','E31',coral],
    [6.534,-.496,'A43','E41',coral],[9.346,-.633,'A22','A29',maroon],
  ] as const
  for(const [u,v,line,others,brand] of flags){
    const m=new Module()
    pole(m,u,v,brand,flagPanel(line,others,brand),paper)
    k.place(m,q,'nearby route '+line,'surface','solid',102)
  }
  const marks=new Module()
  if(west){
    const active=plate('R8','',ink,'#e1cf87',149)
    for(let j=0;j<3;j++){
      const x=.917+j*1.31
      marks.panel(active,x,.259,-2.368,.739,.529,-half)
      marks.box(cream,x+.522,.261,-2.36,.34,.018,.091)
      for(const s of sides)marks.box(cream,x+.38,.268,-2.364+s*.079,.227,.013,.073,0,s*.714)
    }
    for(let j=0;j<5;j++)marks.box(gold,-.456+j*1.398,.25,-3.14,1.329,.022,.053)
  }
  for(const x of west?[-15.817,8.744,11.742]:[-12.823,7.717]){
    marks.box(sun,x,.249,-1.286,.056,.018,1.59)
    marks.box(sun,x+.427,.249,-2.048,.899,.018,.066)
  }
  k.place(marks,q,'painted boarding arrows','surface','keep',49)
}

function directions(k:BbiKit,q:Pose,west:boolean){
  const m=new Module(),d=west?1:-1
  const u=west?13.568:-18.533,v=west?-4.811:-7.863
  // A suspended panel must retain its supports when the roof is cut away.
  const supports:UV[]=west?[[11.318,-5.305],[18.086,-4.737]]:[[-20.936,-8.495],[-16.272,-8.495]]
  const [left,right]=supports
  m.box(steel,(left[0]+right[0])*.5,3.058,v,right[0]-left[0]+.09,.098,.113)
  for(const [x,z] of supports)bar(m,steel,[x,3.058,z],[x,3.058,v],.097,.107)
  for(const x of [u-1.376,u+1.376])m.box(steel,x,2.951,v,.066,.407,.092)
  const steps=west?'往市區    →':'←    往機場及樂園'
  const en=west?'Subway to Kowloon / Hong Kong':'Subway to Airport / Disneyland'
  face(m,plate(steps,en,navy,pearl,528),u,2.663,v,3.358,.736,0,iron,true)
  k.place(m,q,'platform direction sign')
  const arch=new Module()
  const start=west?16.967:-21.12,stairZ=west?-6.111:-10.631
  const x=start+1.119*d
  for(const s of sides){
    const v=stairZ+1.374*s
    arch.box(steel,x,2.108,v,.093,2.373,.095)
    arch.box(iron,x,2.257,v,.124,.132,.137)
  }
  const top=plate('行人隧道','Subway',navy,pearl,368)
  face(arch,top,x,3.037,stairZ,2.847,.634,-d*half,steel,true)
  k.place(arch,q,'subway direction signs')
  // Roof over the opening and edge guards ride on separate cutaway groups.
  const roof=new Module()
  roof.box(shell,start+3.624*d,3.437,stairZ,8.243,.234,3.919)
  for(const s of sides){
    roof.box(roofEdge,start+3.624*d,3.484,stairZ+1.976*s,8.334,.372,.158)
    roof.box(steel,start+7.289*d,2.092,stairZ+1.465*s,.117,2.461,.116)
  }
  roof.box(tube,start+3.871*d,3.279,stairZ,3.459,.083,.243)
  k.place(roof,q,'stair canopy','surface','roof')
  const end=new Module()
  end.box(kerb,start+7.524*d,.653,stairZ,.209,.88,3.001)
  end.box(teal,start+7.524*d,1.126,stairZ,.217,.117,3.104)
  k.place(end,q,'stair edge parapet')
}

export function platforms(k:BbiKit){
  for(const west of [false,true]){
    const q=west?bbiWest:bbiEast
    paving(k,west)
    tactile(k,west)
    shelter(k,q,west)
    windbreak(k,q,west)
    furniture(k,q,west)
    serviceFlags(k,q,west)
    directions(k,q,west)
  }
}
