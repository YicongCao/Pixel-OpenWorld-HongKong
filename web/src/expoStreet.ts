import * as T from 'three'
import {Module,label,print,repeated,type Art} from './art'
import {span} from './crossHarbour'
import {car} from './coachRoadside'
import {canopy} from './coachBlocks'
import {actor} from './actor'
import {gap,local,clamp,type Pose} from './road'
import {expoCrossings,expoLights,expoPaths,expoSlopes,expoStairs,harbourRefuge} from './expoLayout'
import {expoGreen} from './expoTraffic'
import type {Node} from './network'
import type {Game} from './journey'

const steel='#49646c',pale='#e1ded0',sill='#928f83',green='#267366',light='!#ffe8aa'
const y=(a:Node)=>a.y??.22
const dirs=[-1,1]
const frame=(a:Node,b:Node)=>({...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)})
function place(a:Node,b:Node,t:number,v=0){
  return {...local(frame(a,b),t*gap(a,b),v),y:y(a)+(y(b)-y(a))*t}
}
function rails(m:Module,a:Node,b:Node,v:number,cut=0){
  const n=Math.ceil(gap(a,b)/1.86)
  const start=place(a,b,cut,v),end=place(a,b,1-cut,v)
  for(const h of [.17,.68,1.12])span(m,start,end,h<.2?sill:h<1?steel:pale,h<.2?.18:.076,h<.2?.25:.074,h)
  for(let j=0;j<=n*4;j++){
    const q=place(start,end,j/(4*n)),w=j%4?.031:.086
    m.box(steel,q.x,q.y+.61,q.z,w,1.03,w)
  }
}
// Offset the two adjoining segments to a common mitre. At the T
// junction only close the outer edge, leaving the garden branch open.
function balustrade(m:Module,path:Node[],side:number){
  const edge=path.map((p,i)=>{
    const a=frame(path[Math.max(0,i-1)],path[Math.max(1,i)]).yaw
    const b=i<path.length-1?frame(p,path[i+1]).yaw:a
    const pitch=Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b))
    return {...local({...p,yaw:pitch},0,side*2.44/Math.max(.73,Math.cos(pitch-a))),y:y(p)}
  })
  for(let j=1;j<edge.length;j++)rails(m,edge[j-1],edge[j],0)
}
function gradient(m:Module,a:Node,b:Node,stair:boolean){
  const n=Math.ceil(Math.abs(y(a)-y(b))/.154)
  const len=gap(a,b),w=stair?4.72:6.42
  span(m,a,b,sill,w,.41,-.285)
  if(stair){
    for(let j=0;j<n;j++){
      const p=place(a,b,(j+.5)/n),yaw=frame(a,b).yaw
      m.box('#b6b4a8',p.x,p.y-.128,p.z,len/n+.016,.25,w,0,yaw)
      const lip=place(a,b,(j+(y(a)>y(b)?.95:.05))/n)
      m.box(j%6===0?'#deac5a':pale,lip.x,p.y,p.z,.062,.014,w-.26,0,yaw)
    }
  }else{
    span(m,a,b,'#bcae99',w,.153,-.086)
    for(let i=1;i<len;i+=1.65){
      const q=place(a,b,i/len)
      m.box('#9a8875',q.x,q.y-.01,q.z,.065,.01,w-.24,0,frame(a,b).yaw)
    }
  }
  for(const sign of dirs){
    rails(m,a,b,sign*(w/2-.15))
    span(m,place(a,b,0,sign*(w/2-.19)),place(a,b,1,sign*(w/2-.19)),stair?green:'#d8cdb8',.21,.5,-.17)
    if(!stair){
      const u=place(a,b,.045,sign*2.51),v=place(a,b,.955,sign*2.51)
      span(m,u,v,'#a4977b',1.03,.48,.21)
      span(m,u,v,'#597342',.9,.22,.52)
      for(let i=0;i<22;i++){
        const q=place(u,v,i/22)
        m.box(i%4?'#87a450':'#cf8153',q.x,q.y+.68,q.z,.58,.18,.57,0,i)
      }
    }
  }
}
function spur(m:Module,a:Node,b:Node,arm:number){
  // Carry the side street past the white stop lines. The west end of the
  // service loop and the Legislative Council Road turn are scenery only.
  const width=gap(a,b),p=place(a,b,.5),d=frame(a,b).yaw+Math.PI*.5
  const q={...p,yaw:d}
  const out=[4.2,7,11,13,0,21,26,6][arm]
  const distance=arm===2?9:arm===7?2.53:arm===3?11:16
  const centre=local(q,(out-distance)/2,0)
  m.box('#5d6261',centre.x,.076,centre.z,distance+out,.237,width-.12,0,d)
  for(const side of dirs){
    const l=side<0?distance:out
    if(l<7)continue
    const stop=local(q,side*3.07,0)
    m.box('#ebdfc0',stop.x,.2,stop.z,.18,.011,width-.36,0,d)
    for(let u=4.5;u<l-1;u+=3){
      const t=local(q,side*u,0)
      m.box(pale,t.x,.2,t.z,1.41,.01,.081,0,d)
    }
    for(const k of dirs){
      const t=local(q,side*(l+3.25)/2,k*(width/2+.23))
      m.box('#c4ac8e',t.x,.155,t.z,l-3.25,.231,.54,0,d)
      for(const r of [.21,.42]){
        const v=local(q,side*(l+3.25)/2,k*(width/2-r))
        m.box('#edb54c',v.x,.208,v.z,l-3.25,.01,.079,0,d)
      }
    }
  }
}

function serviceCourt(m:Module){
  // Distant service elevation, recessed arcade, return wall and the
  // entrance court facing the Legislative Council Road pavement.
  const angle=-.067,base={x:858,z:248,yaw:angle}
  const beam=(u:number,h:number,v:number,w:number,b:number,d:number,tone:string)=>{
    const p=local(base,u,v)
    m.box(tone,p.x,h,p.z,w,b,d,0,angle)
  }
  beam(0,13.14,0,33,26.2,16,'#a49983')
  for(let i=0;i<9;i++){
    const x=-14.4+i*3.6
    beam(x,3,-8.11,3.36,5.18,.3,'#385567')
    beam(x-1.77,3.14,-9.14,.476,6.19,2.83,'#c5bbab')
    beam(x,5.69,-10.43,2.23,.15,.19,light)
    for(let j=0;j<6;j++){
      beam(x,8.16+3.1*j,-8.15,3.38,2.74,.31,(i+j)%4?'#456475':'#718d94')
      beam(x-1.78,8.16+3.1*j,-8.52,.26,3.17,1.17,'#e1d7c2')
      beam(x,7.86+3.1*j,-8.39,3.61,.103,.37,steel)
    }
  }
  for(let j=0;j<6;j++)beam(0,9.66+3.1*j,-8.72,33.91,.5,1.47,'#d9c8ab')
  beam(0,6.04,-10.22,34.21,.45,4.65,'#bcb39f')
  beam(0,6.22,-12.53,34.54,.695,.213,steel)
  for(let k=-6;k<=6;k++)beam(k*2.43,3.05,-11.95,.118,5.93,.146,pale)
  for(const [x,z,d] of [[871,218,-1.41],[883,195,-2],[844,218,-.13],[870,208,-1.49],[839,243,-.31]]){
    const q={x,z,yaw:d}
    for(let j=-2;j<=2;j++){
      const p=local(q,j*2.03,0)
      m.box('#ab9179',p.x,.38,p.z,2.06,.52,1.18,0,d)
      canopy(m,{...p,y:.594},2.69,j,false)
      if(j%2===0)canopy(m,{...p,y:.627},3.7+j*.24,j)
    }
  }
  for(let i=0;i<5;i++){
    const z=185+i*7.24
    car(m,{x:867+i*.33,z,yaw:-1.524},.17,i)
  }
  for(let j=0;j<4;j++){
    canopy(m,{x:822+j*3.66,y:.12,z:246+j*.689},3.7,j)
    canopy(m,{x:764+4.55*j,y:.23,z:283-j*.6},5.44,j)
  }
}

function crossing(m:Module,arm:number){
  const [a,b]=expoCrossings[arm],len=gap(a,b),yaw=frame(a,b).yaw
  const main=arm===4||arm===8||arm===9
  if(!main){
    spur(m,a,b,arm)
    for(const v of [-1.81,1.81])span(m,place(a,b,0,v),place(a,b,1,v),pale,.086,.01,-.011)
  }
  const count=Math.floor(len/.89)
  for(let j=0;j<count;j++){
    const k=(j+.5)/count,p=place(a,b,k)
    const h=main?.031:.216
    if(expoLights(arm)||arm===0||arm===7)m.box('#edc14b',p.x,h,p.z,.372,.01,3.23,0,yaw)
    else for(const v of [-1.49,1.49]){
      const q=place(a,b,k,v)
      m.box(pale,q.x,h,q.z,.314,.012,.159,0,yaw)
    }
  }
  for(const end of [0,1]){
    const p=place(a,b,end)
    if(main&&arm!==4&&Math.abs(p.x-harbourRefuge.x)<2)continue
    m.box('#d4a859',p.x,.232,p.z,.55,.028,3.58,0,yaw)
    for(let j=-8;j<=8;j++){
      const q=place(a,b,end,j*.183)
      m.box('#f9ce6b',q.x,.255,q.z,.345,.013,.087,0,yaw)
    }
    if(arm===9)continue
    const q=place(a,b,end,(arm===6||arm===9?-1:1)*(end?2.11:-2.11))
    m.pipe(steel,q.x,1.48,q.z,.1,2.61)
    if(expoLights(arm))m.box('#283d44',q.x,2.57,q.z,.26,.92,.472,0,yaw)
    else{
      m.pipe('#daab3e',q.x,1.24,q.z,.146,.476)
      m.box('#e0c395',q.x,2.4,q.z,.128,.436,.481,0,yaw)
      m.box('#ad4d36',q.x,2.42,q.z,.145,.092,.46,0,yaw)
    }
  }
}
function sign(m:Module,q:Pose,h:number,first:string,second:string){
  m.pipe(steel,q.x,h+1.53,q.z,.113,3.11)
  m.box(green,q.x,h+2.81,q.z,3.12,.84,.093,0,q.yaw)
  const texture=print(label(first,second,'#fff7db','#1b635d',512))
  for(const s of dirs){
    const p=local(q,0,s*.06)
    m.panel(texture,p.x,h+2.81,p.z,3.07,.79,0,q.yaw+(s<0?Math.PI:0))
  }
}
function bench(m:Module,q:Pose){
  for(let i=-2;i<=2;i++){
    const p=local(q,0,i*.128)
    m.box('#ab6240',p.x,.682,p.z,3.51,.102,.113,0,q.yaw)
  }
  for(const s of dirs){
    const p=local(q,s*1.28,0)
    m.box(steel,p.x,.413,p.z,.149,.511,.61,0,q.yaw)
  }
}
function garden(m:Module){
  // A lunch terrace overlooking the harbour. Leave the last ocean-facing
  // section of guardrail low enough for a seated view from the bench.
  const q={x:750.63,z:265.22,yaw:-2.08}
  m.box('#b9ac98',q.x,.064,q.z,17,.27,7.22,0,q.yaw)
  const left=local(q,-7.7,3.21),right=local(q,7.7,3.21)
  rails(m,left,right,0)
  for(const u of [-4.9,4.9]){
    bench(m,{...local(q,u,1.64),yaw:q.yaw})
    const t=local(q,u,-2.43)
    canopy(m,{...t,y:.196},5.2,u>0?3:1)
    m.pipe('#ae9781',t.x,.404,t.z,2.03,.42)
    m.pipe('#5c8749',t.x,.685,t.z,1.72,.205)
  }
  for(let j=0;j<7;j++){
    const x=761+4.97*j,z=251-2.76*j
    canopy(m,{x,y:.11,z},4.2+j%3,j)
  }
  for(const z of [87,112,123,129]){
    const x=z>90?884:886
    const q={x,z,yaw:-1.38}
    m.box('#b8a78b',x,.419,z,3.3,.46,1.243,0,q.yaw)
    m.box('#68893f',x,.74,z,3.08,.287,1.18,0,q.yaw)
    canopy(m,{x,z,y:.68},3.8,z%4)
    for(let j=-5;j<=5;j++){
      const p=local(q,j*.269,.391)
      m.box(j%3?'#ef9a70':'#e47258',p.x,.95,p.z,.142,.19,.162)
    }
  }
  for(const z of [216,226,236]){
    bench(m,{x:866,z,yaw:-1.48})
    canopy(m,{x:869,y:.1,z},5.2,z%4)
  }
}
function streetLife(parent:T.Group,art:Art){
  const street=new T.Group()
  parent.add(street)
  const workers=[0,1,2,3,4,5].map(i=>actor(street,art,[0,2,1,3,1,0][i],1.61+.063*(i%4)))
  const lunch=new T.Group(),shelter=new T.Group()
  parent.add(lunch,shelter)
  const q={x:750.63,z:265.22,yaw:-2.08}
  const seats=[-5.74,-4.43,4.65].map((u,i)=>({p:local(q,u,1.64),draw:actor(lunch,art,i,1.72)}))
  const picnic=new Module()
  for(const u of [-4.91,5.53]){
    const p=local(q,u,1.61)
    picnic.box('#efe5cf',p.x,.808,p.z,.47,.158,.351,0,q.yaw)
    picnic.box('#b35432',p.x,.89,p.z,.109,.012,.359,0,q.yaw)
    const t=local(q,u+.43,1.62)
    picnic.pipe('#daa055',t.x,.891,t.z,.151,.325)
    picnic.pipe(pale,t.x,1.053,t.z,.172,.031)
  }
  picnic.finish(lunch,'Tamar · lunch')
  const guests=[0,1,2,3].map(i=>actor(shelter,art,i,1.68+i*.044))
  const umbrellas=guests.map((_,i)=>{
    const m=new Module()
    m.pipe(steel,0,1.275,0,.029,1.22)
    m.add(new T.ConeGeometry(.679,.263,8),['#a54d35','#277c78','#9f6b90','#be9147'][i],0,1.974,0,1,1,1)
    return m.finish(shelter,'Harbour Road · rain')
  })
  return (g:Game,yaw:number)=>{
    let n=0
    street.visible=g.hour>6.5&&g.hour<22.5&&gap(g.p,{x:882,z:112})<92
    if(street.visible)workers.forEach((draw,i)=>{
      // A gate attendant waits at the works entrance. The other workers
      // make short trips on the same block without crossing on red.
      const [a,b]=i<2?expoPaths[8].slice(1):i<5?expoPaths[9]:expoPaths[10]
      const t=(g.clock*(g.rain?1.24:1)+i*6.81)%33
      const u=clamp(Math.min(t,33-t)/12)
      const k=i===5?.13:.11+u*.74
      const p=place(a,b,k,i%2?1.86:-1.67)
      draw(p.x,p.z,t<16?'right':'left',k*gap(a,b),i!==5&&u<1,.22,yaw)
      n++
    })
    lunch.visible=gap(g.p,q)<42&&g.hour>=11.5&&g.hour<14.5&&!g.rain
    if(lunch.visible)for(const {p,draw} of seats){
      draw(p.x,p.z,'right',0,false,.62,yaw,true)
      n++
    }
    shelter.visible=gap(g.p,{x:922,z:1})<51&&g.hour>6&&g.hour<23
    if(shelter.visible)guests.forEach((draw,i)=>{
      // Rain sends visitors back under the canopy. The outer lane stays
      // free for the player, including the full span of an open umbrella.
      const period=g.rain?26:48
      const t=(g.clock+i*6.11)%period,k=Math.min(1,t/10,(period-t)/10)
      const x=920.59-.51*k-i*.077,z=5.7-i*1.94-k*(g.rain?10:18)
      draw(x,z,t>period/2?'right':'left',k*16,k<1,.22,yaw)
      const m=umbrellas[i]
      m.visible=g.rain
      m.position.set(x+.16,.24,z)
      m.scale.setScalar(.36+.64*clamp(k*3))
      n++
    })
    return n
  }
}

export function expoStreet(parent:T.Group,art:Art){
  const street=new T.Group()
  parent.add(street)
  const area=new Map<number,Module>()
  function lot(n:number){
    if(!area.has(n))area.set(n,new Module())
    return area.get(n)!
  }
  const stone=new T.MeshLambertMaterial({map:repeated(art.paving,3,1),color:'#c6b7a6'})
  const zone=(p:Node)=>Math.floor((p.z+40)/66)
  for(const [index,path] of expoPaths.entries()){
    path.slice(1).forEach((b,j)=>{
      const a=path[j],m=lot(zone(a)),axis=frame(a,b)
      const high=y(a)>1,w=index===2?1.84:high?5.3:5.04
      const len=gap(a,b),lip=high?.035:1.1
      if(index===2){
        m.box(sill,harbourRefuge.x,.095,harbourRefuge.z,5.1,.23,1.93,0,harbourRefuge.yaw)
        for(const s of dirs){
          const t=local(harbourRefuge,s*2.24,0)
          m.pipe('#d49e4f',t.x,.664,t.z,.246,1.057)
          m.pipe(pale,t.x,.881,t.z,.254,.175)
        }
        return
      }
      span(m,a,b,high?'#a69887':sill,w,high?.49:.225,high?-.295:-.146,lip)
      span(m,a,b,stone,w-.034,.054,-.036-.002*(j%3),lip)
      for(const s of dirs){
        const left=place(a,b,0,s*(w/2-.2)),right=place(a,b,1,s*(w/2-.2))
        span(m,left,right,pale,.143,.047,-.02,lip)
        if(high)span(m,left,right,green,.173,.119,-.249,lip)
      }
      if(len>6){
        const l=place(a,b,0,-1),r=place(a,b,1,-1)
        span(m,l,r,'#d4b270',.272,.017,-.002)
        for(let i=1;i<len;i+=1.41){
          const q=place(a,b,i/len)
          m.box('#afa18b',q.x,q.y-.014,q.z,.039,.014,w-.57,0,axis.yaw)
        }
      }
    })
  }
  for(const side of dirs){
    balustrade(lot(1),expoPaths[7],side)
    balustrade(lot(1),expoPaths[20],side)
    balustrade(lot(4),expoPaths[16].slice(side<0?1:0),side)
    balustrade(lot(4),expoPaths[18].slice(1),side)
  }
  balustrade(lot(0),expoPaths[6],-1)
  balustrade(lot(4),expoPaths[15],1)
  for(const [a,b] of expoStairs)gradient(lot(zone(a)),a,b,true)
  for(const [a,b] of expoSlopes)gradient(lot(zone(a)),a,b,false)
  const signals:T.Group[]=[]
  for(const [i,[a,b]] of expoCrossings.entries()){
    crossing(lot(zone(a)),i)
    if(!expoLights(i))continue
    for(const stop of [0,1]){
      const q=place(a,b,stop,stop?2.11:-2.11)
      for(const red of [true,false]){
        const m=new Module()
        m.box(red?'!#ff5844':'!#65f7b3',q.x,red?2.736:2.344,q.z,.34,.248,.26,0,frame(a,b).yaw)
        signals.push(m.finish(street,'Lung Hop · walk'))
      }
    }
  }
  for(const [x,z,h] of [[896,50,6.6],[881,56,6.6],[907,31,3.26],[814,259,6.6],[782,272,6.6],[808,259,6.6]]){
    const m=lot(zone({x,z}))
    m.pipe('#86867c',x,h*.5-.26,z,1.08,h-.31)
    m.pipe(sill,x,h-.86,z,2.11,.71)
    m.pipe(steel,x,.38,z,1.23,.72)
  }
  // Sheltered waiting area, opening toward the stair and the driveway.
  const roof=new Module()
  roof.box('#95b1b0',921.8,3.74,1,5.96,.147,11.9)
  for(const z of [-4,.96,6]){
    roof.box(steel,921.8,3.53,z,6.19,.23,.152)
    roof.box(light,921.8,3.37,z,3.81,.091,.124)
    roof.pipe(steel,919.68,1.88,z,.152,3.34)
  }
  const cover=roof.finish(street,'Harbour Road · shelter')
  for(const [x,z,h,yaw,title,en] of [
    [925.13,-12,.22,-1.52,'港灣道','Harbour Road'],[899.96,45.14,6.6,-1.06,'分域碼頭街','Fenwick Pier Street'],
    [879.88,94,.22,1.46,'龍景街','Lung King Street'],[878,119,.22,1.52,'分域碼頭街','Fenwick Pier Street'],
    [870.66,149,.22,-1.18,'龍合街','Lung Hop Street'],[841,222,.22,-.06,'立法會道','Legislative Council Road'],
    [805,256.42,6.6,0,'添馬公園','Tamar Park'],[752,261.4,.22,-2.1,'金鐘海濱','Admiralty Waterfront'],
  ] as const)sign(lot(zone({x,z})),{x,z,yaw},h,title,en)
  garden(lot(4))
  serviceCourt(lot(3))
  const groups=[...area].map(([id,m])=>m.finish(street,'North shore · '+id))
  const volumes=groups.map(obj=>new T.Box3().setFromObject(obj))
  const life=streetLife(street,art)
  const pt=new T.Vector3()
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,z,y}=g.p
    street.visible=x>581&&x<1100&&z> -187&&z<425
    if(!street.visible)return 0
    cover.visible=g.phase==='seated'||x<917||x>926||z< -9||z>9
    pt.set(x,y,z)
    groups.forEach((obj,i)=>obj.visible=volumes[i].distanceToPoint(eye??pt)<122)
    const green=expoGreen(4,g.clock)
    signals.forEach((obj,i)=>obj.visible=(i%2===1)===green&&z>60&&z<280)
    return life(g,yaw)
  }
}
