import * as T from 'three'
import {actor} from './actor'
import {Module,print,label,repeated,type Art} from './art'
import {car} from './coachRoadside'
import {Blocks,canopy} from './coachBlocks'
import {span} from './crossHarbour'
import {y,frame,place,gradient,balustrade,sign,bench} from './northFootway'
import {gap,local,type Pose} from './road'
import {chaterAxis,chaterPaths,chaterCrossings,chaterStairs,chaterLights,chaterGreen,chaterSunday} from './chaterLayout'
import type {Node} from './network'
import type {Game} from './journey'

const metal='#3b535a',rim='#ded7bd',warm='!#ffeab7'
const dirs=[-1,1]
const near=(p:Pose,u:number,v:number)=>({...local(p,u,v),yaw:p.yaw})

function viaduct(m:Module,roof:Module,path:Node[],art:Art){
  const skin=new T.MeshLambertMaterial({color:'#c8bba3',map:repeated(art.mosaic,4,1)})
  path.slice(1).forEach((b,i)=>{
    const a=path[i],len=gap(a,b),yaw=frame(a,b).yaw
    span(m,a,b,'#817f79',5.08,.507,-.309,.074)
    span(m,a,b,skin,5.12,.087,-.054,.083)
    const count=Math.ceil(len/3.18)
    for(const s of dirs){
      const u=place(a,b,0,2.54*s),v=place(a,b,1,2.54*s)
      span(m,u,v,'#c0ae90',.205,.438,-.173,.084)
      span(m,u,v,metal,.219,.088,-.395,.089)
      if(len<6)continue
      for(let j=0;j<count;j++){
        const q=place(a,b,(j+.5)/count,2.31*s)
        roof.box(metal,q.x,q.y+1.614,q.z,.118,3.215,.142,0,yaw)
        m.box('#688387',q.x,q.y+.391,q.z,.199,.786,.224,0,yaw)
        roof.box('#bdccb9',q.x,q.y+2.61,q.z,.21,.62,.25,0,yaw)
        const tip=place(a,b,(j+.5)/count,1.82*s)
        roof.box(metal,tip.x,tip.y+2.923,tip.z,.129,1.41,.147,s*.94,yaw)
      }
      const l=place(a,b,0,1.31*s),r=place(a,b,1,1.31*s)
      span(roof,l,r,'#7c9b9e',2.68,.142,3.311)
      span(roof,u,v,metal,.28,.215,3.23)
      span(roof,l,r,warm,.137,.053,3.144)
    }
    if(len>6){
      span(roof,a,b,'#47626d',.455,.23,3.363)
      for(let j=0;j<=count;j++){
        const q=place(a,b,j/count)
        roof.box(rim,q.x,q.y+3.221,q.z,.12,.16,5.49,0,yaw)
      }
    }
    if(i){
      m.pipe('#999080',a.x,y(a)-.272,a.z,5.1,.5)
      m.pipe('#b0a58b',a.x,y(a)*.5-.29,a.z,1.26,y(a)-.31)
      m.pipe(metal,a.x,y(a)-.818,a.z,2.201,.603)
    }
  })
  for(const s of dirs)balustrade(m,path,s)
  // Wall-wash lamps below the handrail remain visible after the roof cut.
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],len=gap(a,b)
    for(let u=1.5;u<len-1;u+=3.91)for(const sign of dirs){
      const t=place(a,b,u/len,2.119*sign)
      m.box(metal,t.x,t.y+.457,t.z,.394,.676,.147,0,frame(a,b).yaw)
      m.box(warm,t.x,t.y+.629,t.z,.304,.202,.178,0,frame(a,b).yaw)
    }
  }
}
function sidewalk(m:Module,path:Node[],tile:T.Material,id:number){
  path.slice(1).forEach((b,i)=>{
    const a=path[i],width=id===2||id===3||id===4?7.86:5.35
    const len=gap(a,b),yaw=frame(a,b).yaw
    span(m,a,b,'#9c978c',width,.193,-.126,.54)
    span(m,a,b,tile,width-.03,.073,-.045-i*.0006,.61)
    for(const s of dirs){
      const l=place(a,b,0,s*(width/2-.24)),r=place(a,b,1,s*(width/2-.24))
      span(m,l,r,'#daceb6',.214,.068,-.029,.49)
    }
    span(m,place(a,b,0,.92),place(a,b,1,.92),'#c49d57',.28,.014,-.002)
    for(let j=1;j<len;j+=1.6){
      const q=place(a,b,j/len)
      m.box('#817465',q.x,.211,q.z,.037,.01,width-.65,0,yaw)
    }
    if(id===0&&i===2){
      const q=place(a,b,.51)
      for(let k=-1;k<=1;k++){
        const t=local({...q,yaw},k*.32,0)
        m.box(k===0?'#ceac72':rim,t.x,.253,t.z,.216,.076,4.95,0,yaw)
      }
    }
  })
}
function signal(a:Node,b:Node,s:number,id:number){
  const t=id===3?(s>0?.88:.12):(s>0?1:0)
  return place(a,b,t,(id===1&&s<0?-1:1)*s*2.58)
}
function crosswalk(m:Module,i:number,asphalt:T.Material){
  const [a,b]=chaterCrossings[i],len=gap(a,b)
  const q={...place(a,b,.5),yaw:frame(a,b).yaw+Math.PI/2}
  const from=[15,18,18,0,4,15,12,12,12,12,10][i],to=[26,4,4,0,24,12,13,13,13,12,13][i]
  if(i===3)span(m,a,b,asphalt,4,.123,-.114)
  if(i!==3){
    const centre=local(q,(to-from)/2,0)
    m.box(asphalt,centre.x,.061,centre.z,from+to,.236,len-.08,0,q.yaw)
    for(const dir of dirs){
      const end=dir<0?from:to
      for(const side of dirs){
        for(const v of [.2,.398]){
          const p=local(q,(end+2.8)*dir/2,(len/2-v)*side)
          m.box('#e6b546',p.x,.192,p.z,end-2.8,.012,.083,0,q.yaw)
        }
      }
      if(end>9){
        const stop=local(q,dir*3,0)
        m.box(rim,stop.x,.192,stop.z,.17,.014,len-.52,0,q.yaw)
        if(i===6||i===7||i===0){
          const carSpot=near(q,dir*(end-4),0)
          car(m,{...carSpot,yaw:q.yaw+(dir>0?Math.PI:0)},.175,i)
        }
      }
    }
  }
  const zebra=i===6||i===7,light=chaterLights(i)
  const count=Math.round(len/(zebra?.88:1.071))
  for(let j=0;j<count;j++){
    const p=place(a,b,(j+.5)/count)
    if(light||zebra)m.box(zebra?rim:'#edc251',p.x,.198,p.z,3.52,.011,zebra?.454:.332,0,q.yaw)
    else for(const dir of dirs){
      const t=local({...p,yaw:q.yaw},dir*1.562,0)
      m.box(rim,t.x,.201,t.z,.115,.012,.441,0,q.yaw)
    }
  }
  for(const s of dirs){
    const p=place(a,b,s>0?1:0)
    m.box('#d2a357',p.x,.243,p.z,3.24,.042,.437,0,q.yaw)
    for(let j=-8;j<=8;j++){
      const t=local({...p,yaw:q.yaw},j*.18,0)
      m.box('#eec15f',t.x,.269,t.z,.086,.015,.318,0,q.yaw)
    }
    if(!light&&!zebra)continue
    const t=signal(a,b,s,i)
    m.pipe(metal,t.x,1.602,t.z,.12,2.91)
    if(zebra){
      m.pipe('!#f6c552',t.x,2.94,t.z,.35,.371)
      m.pipe(rim,t.x,1.505,t.z,.142,.536)
    }else{
      m.box(metal,t.x,2.718,t.z,.51,.901,.25,0,q.yaw)
      m.box('#d9a04d',t.x,1.23,t.z,.228,.367,.18,0,q.yaw)
    }
  }
}
function approach(m:Module){
  const start={x:730.5,z:611.3,yaw:1.077}
  for(const sign of dirs){
    const p=near(start,14,sign*7.65)
    m.box('#706e69',p.x,.09,p.z,34,.147,4.16,0,p.yaw)
    for(let i=0;i<7;i++){
      const bar=local(p,i*4.77-14,.11)
      m.box(rim,bar.x,.174,bar.z,1.77,.01,.096,0,p.yaw)
    }
  }
  const facade={x:751,z:614,yaw:1.119}
  for(let i=0;i<11;i++){
    const p=near(facade,i*3.369-17,0),t=local(p,0,-3.49)
    m.box('#73888b',p.x,16.11,p.z,3.39,32.22,5.48,0,p.yaw)
    m.box('#d6c7ad',t.x,3.08,t.z,.57,6.22,2.45,0,p.yaw)
    m.box('#8b7260',t.x,6.1,t.z,3.4,.524,3.01,0,p.yaw)
    m.box(warm,t.x,5.724,t.z,1.76,.138,.216,0,p.yaw)
    for(let j=0;j<8;j++){
      const a=local(p,0,-2.78),b=local(p,-1.45,-2.96)
      m.box(i%4===j%5?'#859ea0':'#3c586c',a.x,7.85+3.17*j,a.z,3.36,2.741,.134,0,p.yaw)
      m.box('#cbbea4',b.x,7.85+3.17*j,b.z,.23,3.184,.524,0,p.yaw)
    }
  }
  for(const [x,z] of [[727,611],[727,596],[738,584],[755,577],[764,584]]){
    m.pipe('#b4a690',x,.394,z,1.957,.42)
    canopy(m,{x,z,y:.56},4.56,z)
  }
}

function terminal(m:Module){
  for(const [x,z,yaw] of [[902,399,1.5],[927,382,1.37],[930,360,1.27]]){
    const q={x,z,yaw}
    m.box('#6e9a96',x,3.102,z,10.01,.159,2.914,0,yaw)
    m.box(metal,x,3.23,z,10.1,.112,3.16,0,yaw)
    for(const s of dirs){
      const p=near(q,s*3.66,0)
      m.pipe(metal,p.x,1.528,p.z,.142,3.15)
      const sign=local(p,0,-1.041)
      m.box('#a04438',sign.x,2.623,sign.z,1.223,.744,.15,0,yaw)
      m.panel(print(label('巴士站','Bus Stop','#fffde9','#903c32')),sign.x,2.621,sign.z,1.27,.718,0,yaw+Math.PI)
      const l=local(q,s*2.45,.081)
      m.box(warm,l.x,2.94,l.z,2.89,.058,.167,0,yaw)
    }
    bench(m,q)
  }
  for(const [x,z] of [[900,411],[900,424],[922,413],[935,369],[930,351],[927,371]]){
    const q={x,z,yaw:1.494}
    m.box('#b49984',x,.428,z,4.114,.613,1.622,0,q.yaw)
    for(let j=-3;j<=3;j++){
      const p=local(q,j*.547,.07)
      canopy(m,{...p,y:.713},1.36,j,false)
    }
    canopy(m,{x,z,y:.77},5.55,z)
  }
  // Retaining piers, tiled bus layover strips and road below Cotton Tree Drive.
  for(const [x,z,w,d,yaw] of [[875,454,76,11,-.42],[870,451,91,14,1.28],[915,418,45,8,.73]]){
    const q={x,z,yaw}
    m.box('#4d5252',x,.019,z,w,.212,d,0,yaw)
    for(const k of dirs){
      const p=local(q,0,k*(d/2-.4))
      m.box('#d8c69a',p.x,.157,p.z,w,.024,.173,0,yaw)
    }
    for(let j=1;j<w;j+=5){
      const p=local(q,j-w*.5,0)
      m.box('#ded7c9',p.x,.136,p.z,2.218,.019,.115,0,yaw)
    }
  }
  for(let i=0;i<5;i++)car(m,near({x:881,z:447,yaw:1.28},(i-2)*12.89,i%2?3.61:-3.61),.146,i)
}
// The bus layover has no boarding edge. Keep the waiting bays recessed
// so the loop and its service vehicles cannot clip the two zebra crossings.
function interchange(m:Module){
  const q={x:896,z:398,yaw:1.414}
  for(const side of dirs){
    const row=near(q,0,side*3.61)
    m.box('#5e5d5a',row.x,.154,row.z,26,.091,6.93,0,q.yaw)
    for(let j=0;j<8;j++){
      const t=local(row,j*3-11,2.72)
      m.box(rim,t.x,.212,t.z,1.87,.018,.105,0,q.yaw)
    }
    const coach=near(row,side*3.9,.116)
    const block=(u:number,v:number,h:number,w:number,b:number,d:number,color:string)=>{
      const p=local(coach,u,v)
      m.box(color,p.x,h,p.z,w,b,d,0,q.yaw)
    }
    block(0,0,2.593,11.51,3.824,2.45,side<0?'#c9a769':'#f1d791')
    for(const h of [1.96,3.661]){
      block(0,0,h,11.622,1.018,2.558,'#294256')
      for(let j=0;j<8;j++)block(j*1.464-5.1,0,h,.104,1.022,2.59,'#415868')
    }
    block(0,0,1.111,11.56,.31,2.557,side<0?'#a14134':'#387273')
    block(0,0,4.489,11.712,.194,2.546,'#ddd1b0')
    block(-2.97,0,4.648,4.852,.309,1.981,'#a7a398')
    for(const j of dirs){
      for(const u of [-4.11,-2.77,3.86]){
        const p=local(coach,u,j*1.223)
        m.box('#303433',p.x,.718,p.z,.924,.958,.215,0,q.yaw)
        block(u,j*1.321,.669,.481,.5,.098,'#bec0b7')
      }
      block(5.84,j*.92,1.108,.065,.24,.465,warm)
    }
  }
  for(const [x,z,yaw,w] of [[886,394,1.37,26],[891,419,1.54,22],[927,414,1.59,29],[940,367,1.57,25],[928,466,.72,30]]){
    const base={x,z,yaw}
    for(let j=-2;j<=2;j++){
      const t=near(base,j*w/5,0)
      m.box('#a59c8a',t.x,.534,t.z,w/5,.754,2.172,0,yaw)
      for(let k=-1;k<=1;k++){
        const p=local(t,k*1.31,0)
        canopy(m,{...p,y:.836},2.877,j+k,false)
      }
      if(j%2===0)canopy(m,{...t,y:.861},5.617,j)
    }
  }
}
function towers(parent:T.Group,art:Art){
  const group=new T.Group(),b=new Blocks(art)
  parent.add(group)
  for(const [x,z,yaw,w,d,n] of [
    [907,481,-.34,26,16,19],[906,503,.67,22,17,24],[937,447,1.28,31,15,13],
    [952,410,1.55,19,14,16],[952,381,1.49,24,14,23],[874,415,1.16,29,19,18],
    [862,382,1.44,33,16,12],[843,414,.38,22,15,24],[846,435,-.46,18,14,10],
    [882,507,-.39,18,17,21],[908,539,-.49,29,22,14],[773,634,.38,26,12,17],
  ])b.building('Central · office '+x,{x,z,yaw},w,d,n,n%6)
  b.finish(group)
  const lots=group.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  const pos=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3()
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,y,z}=g.p
    pos.set(x,y+1.35,z)
    ray.origin.copy(pos)
    ray.direction.set(Math.sin(yaw),.57,Math.cos(yaw)).normalize()
    const len=eye?eye.distanceTo(pos):44
    if(eye)ray.direction.subVectors(eye,pos).normalize()
    for(const {obj,box} of lots){
      obj.visible=box.distanceToPoint(eye??pos)<108&&
        !(ray.intersectBox(box,hit)&&hit.distanceTo(pos)<len+1)
    }
  }
}

function activity(parent:T.Group,art:Art){
  const sunday=new T.Group(),m=new Module()
  parent.add(sunday)
  const friends:{p:Pose,draw:ReturnType<typeof actor>}[]=[]
  for(const [i,u] of [39,51,63,78].entries()){
    const q={...chaterAxis(u,[6.38,8.82,6.6,8.526][i]),yaw:1.322-.13*(i%3)}
    const colour=['#874349','#417e82','#bf8049','#674d68'][i]
    m.box(colour,q.x,.209,q.z,4.68,.047,3.59,0,q.yaw)
    for(let j=-4;j<=4;j++){
      const p=local(q,j*.485,0)
      m.box(j%2?'#ecbb73':'#9baf8a',p.x,.237,p.z,.078,.01,3.57,0,q.yaw)
    }
    for(let j=-1;j<=1;j++){
      const p=near(q,j*1.34,j===0?.947:-.59)
      friends.push({p,draw:actor(sunday,art,(i+j+5)%4,1.667+.052*j)})
      const t=local(q,j*.481,0)
      m.pipe(j===0?'#f0bd74':rim,t.x,.326,t.z,.387,.128)
      m.pipe(j===0?'#8d503b':'#e88554',t.x,.395,t.z,.292,.035)
    }
    const bag=near(q,1.87,.97)
    m.box('#9c7548',bag.x,.495,bag.z,.37,.59,.48,0,q.yaw)
    m.box('#edd5a7',bag.x,.83,bag.z,.084,.23,.23,0,q.yaw)
  }
  m.finish(sunday,'Chater · shared lunch')
  const staff=Array.from({length:9},(_,i)=>actor(parent,art,i%4,1.648+i%4*.048))
  return (g:Game,yaw:number)=>{
    sunday.visible=chaterSunday(g.day,g.hour)&&!g.rain&&g.hour<20.5&&gap(g.p,chaterAxis(59))<93
    let count=0
    if(sunday.visible)for(const {p,draw} of friends){
      draw(p.x,p.z,'left',0,false,.232,yaw,true)
      count++
    }
    staff.forEach((draw,i)=>{
      const id=i<4?3:i<6?4:i===6?9:12
      const path=chaterPaths[id],a=path[0],b=path[1]
      const dt=i<4?29:11,time=(g.clock*(g.rain?1.33:1)+i*13.5)%(dt*2+6)
      const t=Math.min(1,time/dt,(dt*2+6-time)/dt)
      const q=place(a,b,.07+.86*t,i%2?1.931:-1.912)
      if(g.hour<6.3||g.hour>22||gap(q,g.p)>36){draw.hide();return}
      draw(q.x,q.z,time<dt?'right':'left',t*gap(a,b),t<1,.22,yaw)
      count++
    })
    return count
  }
}
export function chaterStreet(parent:T.Group,art:Art){
  const street=new T.Group()
  parent.add(street)
  const tile=new T.MeshLambertMaterial({color:'#cabfa8',map:repeated(art.paving,4,1)})
  const road=new T.MeshLambertMaterial({color:'#676567',map:repeated(art.asphalt,5,2)})
  const units=[new Module(),new Module(),new Module(),new Module()]
  const shell=new Module()
  const district=(p:Node)=>p.z>559?0:p.z>467?1:p.z>400?2:3
  for(const [i,way] of chaterPaths.entries()){
    const m=units[district(way[0])]
    if(y(way[0])>1)viaduct(m,shell,way,art)
    else sidewalk(m,way,tile,i)
  }
  for(const [a,b] of chaterStairs)gradient(units[district(a)],a,b,true)
  const bulbs:{g:T.Group,id:number,green:boolean}[]=[]
  for(const [i,[a,b]] of chaterCrossings.entries()){
    crosswalk(units[district(a)],i,road)
    if(!chaterLights(i))continue
    for(const green of [false,true]){
      const m=new Module()
      for(const s of dirs){
        const q=signal(a,b,s,i)
        m.box(green?'!#66fdb0':'!#ff5232',q.x,green?2.51:2.91,q.z,.343,.24,.292,0,frame(a,b).yaw)
      }
      bulbs.push({g:m.finish(street,'Chater · crossing'),id:i,green})
    }
  }
  for(const [x,z,h,yaw,cn,en] of [
    [729.2,612,.22,1,'畢打街','Pedder Street'],[760,584.2,.22,-.456,'雪廠街','Ice House Street'],
    [799,521,.22,1.17,'遮打道','Chater Road'],[837,470,.22,1.11,'遮打花園','Chater Garden'],
    [882,464.6,6.6,1.12,'金鐘道','Queensway'],[911.36,404,.22,-1.41,'德立街','Drake Street'],
    [921,342,.22,-.85,'夏慤道','Harcourt Road'],
  ] as const)sign(units[district({x,z})],{x,z,yaw},h,cn,en)
  approach(units[0])
  terminal(units[3])
  interchange(units[3])
  const offices=towers(street,art)
  const regions=units.map((m,i)=>{
    const g=m.finish(street,'Chater · zone '+i)
    return {g,box:new T.Box3().setFromObject(g)}
  })
  const roof=shell.finish(street,'Chater · bridge roof')
  const life=activity(street,art),pt=new T.Vector3()
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,z,y}=g.p
    street.visible=!g.rail&&x>591&&x<1046&&z>190&&z<747
    if(!street.visible)return 0
    pt.set(x,y,z)
    offices(g,yaw,eye)
    for(const r of regions)r.g.visible=r.box.distanceToPoint(eye??pt)<107
    roof.visible=g.phase==='seated'||x<829||z<302
    for(const b of bulbs)b.g.visible=chaterGreen(b.id,g.clock)===b.green&&gap(g.p,chaterCrossings[b.id][0])<76
    return life(g,yaw)
  }
}
