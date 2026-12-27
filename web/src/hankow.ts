import * as T from 'three'
import { Module,label,print,paint,seeded,repeated,type Art } from './art'
import { actor } from './actor'
import { stopPole } from './avenue'
import { earlyVia } from './kowloonDriveLayout'
import { gap, local } from './road'
import { stopPosts, streetStops } from './cityLayout'
import { ground } from './walk'

const pi=Math.PI
const steel='#43505c', cream='#f4e0bb', warm='!#ffd287', silver='#bac2bb'
type Parcel=[x:number,z:number,yaw:number,width:number,depth:number,floors:number,name:string,en:string,style:number]

// These are named buildings, not claims about the tenant of a particular bay.
const sites:Parcel[]=[
  [156.8,-72.9,pi/2,32.8,9.5,9,'漢口中心','HANKOW CENTRE',1],
  [156.8,-72.9,-pi/2,32.8,9.5,9,'漢口中心','HANKOW CENTRE',1],
  [124.2,-84.5,pi,19.2,11,9,'漢宜大廈','HANYEE BUILDING',2],
  [104.1,-84.5,pi,18.4,11,10,'漢光大廈','HON KWONG MANSION',0],
  [85.3,-84.5,pi,16.7,11,13,'麥仕維中心','MAXWELL CENTRE',3],
  [132.6,-111.6,0,14.1,12.3,14,'太子集團中心','PRINCE TOWER',3],
  [111,-112.5,0,26.5,14,18,'亞太中心','HONG KONG PACIFIC CENTRE',3],
  [87.7,-111.4,0,15.5,11.5,10,'漢興大廈','HAN HING MANSION',0],
  [129,-61.7,pi/2,17.9,12,13,'裕華國際大廈','YUE HWA INTERNATIONAL',2],
  [131,-81.3,pi/2,17.25,8,9,'新聲大廈','SANDS BUILDING',0],
  [108,-61.5,pi/2,17.8,20,12,'21','ASHLEY ROAD',3],
]
const walls=['#b69784','#d5bb93','#91a9a7','#385969']
const fascia=['#773f42','#533e33','#264d58','#223140']
function building(scene:T.Group,part:Parcel,id:number){
  const [x,z,yaw,w,d,levels,zh,en,style]=part
  const m=new Module(),r=seeded(6641+id*5)
  const span=style===3?2.4:3.08, count=Math.max(3,Math.round(w/span)), col=w/count
  const h=levels*2.72+4.8,wall=walls[style],front=d/2
  if(id!==1){
    m.box(wall,0,h/2,0,w,h,d)
    m.box('#e1cfbd',0,h+.23,0,w+.3,.46,d+.32)
    m.box('#777871',-w*.21,h+1.7,.4,w*.28,3,d*.51)
    for(let i=0;i<3;i++) {
      m.box('#858581',w*.19,h+1,.5-i*1.8,w*.24,1.75,1.44)
      m.pipe('#304755',w*.19,h+1.91,.5-i*1.8,1.08,.073)
    }
    // Recessed lift core, side windows and a pair of downpipes wrap each return.
    for(const side of [-1,1]){
      m.box('#8c8c81',side*(w/2+.07),h*.51,0,.19,h*.98,d*.35)
      for(let j=1;j<levels;j++) {
        for(const v of [-.33,.33])m.box(j%5?'#3b4d5a':'#98856a',side*(w/2+.02),3.5+2.72*j,d*v,.09,1.62,d*.24)
        m.box('#c6b395',side*(w/2+.09),2.51+2.72*j,0,.32,.13,d)
      }
    }
  }
  const name=print(label(zh,en,'#fff2c7',fascia[style]))
  const glazing=paint(64*count,48*levels,c=>{
    for(let i=0;i<count;i++) for(let j=0;j<levels;j++){
      const u=i*64,v=j*48
      c.fillStyle=style===3?'#1f384a':'#363640';c.fillRect(u,v,64,48)
      const strip=r()
      c.fillStyle=strip>.83?'#bc8659':strip>.5?'#475666':'#354857'
      c.fillRect(u+2,v+2,60,44)
      c.fillStyle='#cce8e614'
      c.beginPath();c.moveTo(u+5,v+44);c.lineTo(u+39,v+2);c.lineTo(u+58,v+2);c.lineTo(u+24,v+44);c.fill()
      for(let k=0;k<(strip*11|0);k++){c.fillStyle=style===3?'#aec7cf3d':'#efe9c956';c.fillRect(u+3,v+3+k*3,58,2)}
      c.fillStyle='#181d26'
      for(const a of [2,23,42,61])c.fillRect(u+a,v,2,48)
      c.fillRect(u,v+13,64,2)
    }
  })
  m.panel(new T.MeshLambertMaterial({map:glazing}),0,4.6+1.36*levels,front+.035,w-.1,2.72*levels)
  for(let i=0;i<=count;i++)m.box(style===3?'#7b939d':wall,(i-count/2)*col,h/2+2.1,front+.12,
    style===3?.093:.34,h-4.2,.31)
  for(let j=0;j<=levels;j++){
    const y=4.56+2.72*j
    m.box(style===3?steel:wall,0,y,front+.17,w,.41,.41)
    m.box(style===3?silver:cream,0,y+.26,front+.24,w+.1,.095,.55)
    if(style===3||!j)continue
    for(let i=0;i<count;i++) {
      const u=(i-count/2+.5)*col
      if(r()<.53){
        m.box('#82796c',u+.13,y-.1,front+.65,1.17,.089,.77)
        m.box('#aba79b',u+.13,y+.32,front+.66,1.09,.73,.57)
        m.box(steel,u+.04,y+.32,front+.953,.69,.51,.023)
        for(let k=-2;k<3;k++)m.box(silver,u+.04,y+.32+k*.091,front+.981,.66,.018,.026)
      }
      if(j<5 && i%3===1) {
        m.box(steel,u,y+.92,front+.54,col-.17,.068,.07)
        for(let k=0;k<6;k++)m.box(steel,u+(k-2.5)*col/6,y+.62,front+.54,.036,.63,.047)
      }
    }
  }
  // The lower bays are deep display cases with doors, brass pulls and downlights.
  for(let i=0;i<count;i++){
    const u=(i-count/2+.5)*col,door=i===Math.floor(count/2)
    m.box('#24313a',u,1.95,front+.08,col-.1,3.9,.12)
    m.box(door?'#506069':'#694c43',u,1.72,front+.16,col-.44,3.14,.044)
    for(let side=-1;side<=1;side++){
      m.box(warm,u+side*.76,3.32,front+.38,.28,.055,.34)
      m.box(silver,u+side*col*.443,1.75,front+.47,.079,3.5,.08)
    }
    if(door){
      for(const s of [-1,1])m.pipe(cream,u+s*.21,1.41,front+.6,.08,.97)
    }else for(let j=0;j<3;j++){
      m.box('#bc8d5d',u,.61+.85*j,front+.36,col-.37,.09,.38)
      for(let k=-2;k<=2;k++){
        const ht=.17+r()*.34
        m.box(['#d0bba4','#8c4851','#926551','#76abb1','#e9bac1'][Math.floor(r()*5)],
          u+k*(col-.5)/5,.68+.85*j+ht*.5,front+.31,(col-.6)/6,ht,.25)
      }
    }
  }
  for(const side of [-1,1]){
    m.pipe('#788274',side*(w/2-.31),h/2,front+.43,.15,h-.68)
    m.box('#948576',side*(w/2-.31),3.1,front+.59,.72,.53,.28)
  }
  m.box(fascia[style],0,4.06,front+.47,w+.04,.87,.96)
  m.box(silver,0,4.64,front+.45,w+.26,.14,1.61)
  m.panel(name,0,4.08,front+.961,Math.min(w-.53,6.7),.99)
  m.finish(scene,'Hankow · '+zh,x,z,yaw).position.y=ground
}

export function hankow(scene:T.Group,art:Art) {
  const m=new Module()
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,7,3)})
  const road=new T.MeshLambertMaterial({map:repeated(art.asphalt,3,1.6)})
  for (const [x,z,w,d] of [[202,-72.48,44.5,4.02],[161,-69,8.6,42],[110,-92,57,4.43],[109,-103,61,4.32],[137.6,-68,5,37]]) {
    m.panel(paving,x,ground,z,w,d,-pi/2)
  }
  const points=[earlyVia[0][0],...earlyVia[1].filter(p=>p.x>65)]
  // Match the path used by the front axle. Small overlaps close the mitres.
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],len=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
    const here={x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw}
    const half=here.x>179?1.54:3.37
    m.panel(road,here.x,.004,here.z,len+.8,2*half,-pi/2,yaw)
    if(here.x<78)continue
    for(const side of [-1,1]){
      const k=local(here,0,side*(half-.16))
      m.box('#e7bd66',k.x,.015,k.z,len+.14,.01,.082,0,yaw)
    }
  }
  for(const [x,z,yaw,road,en] of [
    [182,-71,pi,'漢口道','Hankow Road'],[176,-57,pi/2,'中間道','Middle Road'],
    [138,-66,pi/2,'北京道','Peking Road'],[103,-102,0,'漢口道','Hankow Road'],
  ] as const){
    m.pipe(steel,x,1.92,z,.104,3.84)
    m.box(cream,x,3.56,z,2.08,.7,.12,0,yaw)
    const p=local({x,z,yaw},0,.071)
    m.panel(print(label(road,en,'#1c242f','#e7e2d3')),p.x,3.56,p.z,2.05,.679,0,yaw)
  }
  for(let i=0;i<10;i++){
    const x=82+5.2*i
    for(const z of [-93.73,-101.32]){
      const y=ground+1.08
      m.pipe(steel,x,ground+.55,z,.092,1.1)
      if(i!==9)for(const t of [y,y-.61])m.box(silver,x+2.6,t,z,5.25,.062,.065)
    }
  }
  m.finish(scene,'Hankow · loop')
  hotelReturn(scene,art)
  westernStreet(scene,art)
  sites.forEach((s,i)=>building(scene,s,i))
  for(const [i,s] of streetStops.entries()) {
    const pole=new Module(),p=stopPosts[i]
    stopPole(pole,0,0,s.x,s,i===0?['漢口道','Hankow Road']:['彌敦道','Nathan Road'],i<4?'H2':'2')
    pole.finish(scene,'Kowloon pole · '+s.id,p.x,p.z,s.yaw)
  }
  const parts=scene.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  const pedestrians=Array.from({length:14},(_,i)=>actor(scene,art,i%4,1.61+(i%3)*.06))
  const v=new T.Vector3()
  return (x:number,z:number,time:number,yaw:number,close:boolean) => {
    v.set(x,ground,z)
    for(const {obj,box} of parts){
      obj.visible=box.distanceToPoint(v)<(close?117:51)
      if(!close && z>-16 && x<190 && !obj.name.includes('pole'))obj.visible=false
    }
    pedestrians.forEach((draw,i)=>{
      const t=(time*(.92+i%3*.12)+i*14.39)%86
      const right=t<43
      if(x<36||x>230||z< -154||z> -24){draw.hide();return}
      const u=right?t:86-t
      draw(84+u,i<7?-102.42-i%2*.72:-92.41+i%2*.72,
        right===(Math.cos(yaw)>0)?'right':'left',u,true,ground,yaw)
    })
  }
}

// The hotel return facing the boarding kerb. A line of recessed lights, entry
// alcoves and luggage trolleys gives the upper deck a second readable layer.
function hotelReturn(total:T.Group,art:Art){
  const m=new Module()
  const face=print(label('香港基督教青年會','THE SALISBURY · YMCA','#ffe2a6','#194955',640))
  const pavement=new T.MeshLambertMaterial({map:repeated(art.paving,12,2)})
  m.panel(pavement,201.1,.216,-69.54,32.6,3.95,-pi/2)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*3.78
    const entry=i===3||i===4
    m.box('#526676',x,2.05,0,3.76,4.1,.22)
    m.box('#192b38',x,1.8,.15,3.53,3.46,.15)
    for(let b=0;b<3;b++){
      const u=x+(b-1)*1.081
      m.box(entry?'#475968':b===1?'#576a73':'#52636b',u,1.66,.24,1.043,2.93,.069)
      m.box(cream,u-.515,1.87,.29,.062,3.58,.115)
      if(!entry)for(let j=0;j<6;j++)m.box('#8d8376',u,2.51+j*.104,.29,.97,.049,.066)
      if(entry)m.pipe('#b39149',u+.36,1.5,.374,.063,.96)
    }
    m.box('#cfb594',x+1.817,2.24,.23,.341,4.49,.74)
    m.box('#847566',x+1.817,.39,.33,.405,.78,.86)
    m.box('#bd9b71',x,3.23,.27,3.63,.087,.12)
    m.box('#284748',x,4.19,1.01,3.82,.27,2.38)
    m.box('#c3a16e',x,4.31,2.14,3.81,.24,.16)
    for(const v of [-1.1,0,1.1])m.box(warm,x+v,4.04,1.48,.236,.05,.22)
    m.box('#465661',x,5.86,.14,3.54,1.26,.15)
    for(let j=0;j<4;j++)m.box('#b6afa1',x,5.42+j*.268,.28,3.41,.078,.28)
    if(!entry){
      m.box('#535551',x,.43,1.15,2.48,.86,.85)
      m.box('#a5a291',x,.85,1.15,2.54,.11,.94)
      for(let q=0;q<6;q++)m.add(bush,q%2?'#4b6446':'#6c8349',x-1+q*.4,1.22,1.15,.74,.84,.83,0,q*.5)
    }
  }
  m.box('#163132',0,4.49,2.15,9.76,1.13,.16)
  m.panel(face,0,4.49,2.24,9.56,1.08)
  for(const x of [-3.2,2.7]){
    for(const side of [-1,1]){
      m.pipe('#a98049',x+side*.55,1.02,1.47,.052,1.72)
      m.pipe(steel,x+side*.53,.108,1.47,.216,.165,pi/2)
    }
    m.box('#b8914d',x,1.86,1.47,1.12,.066,.054)
    m.box('#714047',x,.22,1.47,1.21,.136,.68)
    const colour=x<0?'#987546':'#8c4f3c'
    m.box(colour,x,.63,1.47,.91,.75,.54)
    for(const side of [-1,1])m.box(steel,x+side*.32,.63,1.75,.059,.75,.04)
  }
  m.finish(total,'Hankow · YMCA street entrance',201.68,-67.31,pi).position.y=ground
}

const bush=new T.IcosahedronGeometry(.5,1)
function westernStreet(group:T.Group,art:Art){
  const m=new Module()
  const tree=new T.IcosahedronGeometry(.5,1)
  const road=new T.MeshLambertMaterial({map:repeated(art.asphalt,15,2)})
  m.panel(road,152,.003,-43,95,8.2,-pi/2)
  m.panel(road,144,.006,-71,78,6.94,-pi/2,pi/2)
  m.panel(road,169,.004,-51,38,6,-pi/2,pi/2)
  for(let i=0;i<8;i++){
    const x=113+i*10.7
    m.pipe('#5d5141',x,2.84,-36.7,.35,5.63)
    for(let j=0;j<7;j++)m.add(tree,['#576633','#637942','#3c5939'][j%3],x+Math.cos(j)*1.33,5.6+Math.sin(j*2)*.99,
      -36.7+Math.sin(j)*1.49,3,3.06,2.82,0,j*.9)
    m.box('#998d7e',x,.56,-36.7,3.57,.7,1.19)
    m.box('#5a6163',x,.97,-37.7,7.8,.092,.12)
    for(const s of [-3.9,-1.3,1.3,3.9])m.pipe('#525451',x+s,.56,-37.7,.088,.91)
  }
  for(let i=0;i<8;i++){
    const z=-49-i*9.72
    if(i>1&&i<5)continue
    m.pipe('#484344',172,1.3,z,.115,2.34)
    m.box('#272933',172,2.59,z,.44,.79,.44)
    m.box('!#f3dea9',172,2.56,z,.49,.43,.49)
  }
  for(let i=0;i<25;i++){
    m.box('#d7d2c4',104+i*3.4,.019,-42.32,1.52,.01,.1)
    if(i<20)m.box('#dabb63',146.77,.018,-47.65-3.3*i,.11,.009,3.23)
  }
  // High retaining wall, service doors, ceramic fins and shaded ramp returns.
  for(let i=0;i<16;i++){
    const x=101.3+i*4.84
    // The two bays facing Peking Road have a recessed service court. Keep the
    // back facing the road here. urbanCanton supplies the inner returns.
    if(i===8||i===9){
      m.box('#a49882',x,2.5,-31.99,4.86,5,.42)
      m.box('#dfd1b3',x,4.86,-32.2,4.94,.54,1.29)
      m.box('#827460',x,2.26,-32.23,4.41,3.56,.14)
      continue
    }
    m.box('#a49882',x,2.5,-28.7,4.86,5,7)
    m.box('#dfd1b3',x,4.86,-32.2,4.94,.54,1.29)
    m.box('#827460',x,2.26,-32.19,4.41,3.56,.14)
    for(let k=0;k<6;k++)m.box('#9d957f',x,1.14+k*.48,-32.27,4.44,.037,.084)
    if(i%4===0){
      m.box('#394850',x,1.76,-32.33,2.41,3.11,.1)
      m.box('#bead95',x,1.75,-32.4,.123,3.06,.056)
    }
    m.add(bush,'#637140',x,5.53,-31,5.64,1.83,2.87)
  }
  m.finish(group,'Hankow · park drive')
}
