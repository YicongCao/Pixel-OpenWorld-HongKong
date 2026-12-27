import * as T from 'three'
import { scienceFront } from './scienceFront'
import { canopy as foliage } from './coachBlocks'
import { car } from './coachRoadside'
import { actor } from './actor'
import { Module,label,print,repeated,type Art } from './art'
import { span } from './crossHarbour'
import { hungPaths,hungStairs,museumArms } from './hungHomLayout'
import { gap,local,clamp } from './road'
import type { Game } from './journey'

type P=typeof hungPaths[number][number]
const concrete='#bcb5a5',jade='#277775',iron='#3b565f',pale='#d9decb'
const yellow='#eeb749',glow='!#ffdb96',both=[-1,1]
const turn=(a:P,b:P)=>Math.atan2(a.z-b.z,b.x-a.x)
function along(a:P,b:P){
  const yaw=turn(a,b),len=gap(a,b)
  return (u:number,v=0)=>({...local({...a,yaw},u,v),y:a.y+u/len*(b.y-a.y)})
}

// Cautionary crossing, two separate approaches and a refuge. The second
// arm crosses the actual H2K carriageway. There is no signal or zebra here.
function scienceRoad(m:Module,art:Art){
  const [[a,r],[,b]]=museumArms
  m.box('#504f52',37,.012,a.z,16.43,.11,5.65)
  // The staged service lane folds back towards the terminus. Run both
  // painted edges to the junction so no road simply ends on grass.
  m.box('#4a4b4f',41.94,-.046,-510.2,5.94,.142,30.5)
  m.box('#4a4b4f',37.6,-.044,-497,11.63,.141,6.21)
  m.box('#4a4b4f',38,-.039,-523,11.67,.142,5.018)
  m.box('#5b6261',41,.134,-501.66,6.19,.22,.218)
  m.box('#dad3bc',42,.255,-501.64,3.52,.049,.254)
  car(m,{x:41.81,z:-505.15,yaw:1.57},.035,1)
  m.box('#999d90',49.4,-.093,-492.5,31,.128,38,0,-.55)
  const garden={x:64,z:-499,yaw:-1.02}
  m.box('#b5ad96',garden.x,.091,garden.z,16.72,.19,8.18,0,garden.yaw)
  for(const d of both){
    const q=local(garden,0,d*2)
    m.box('#b1a58a',q.x,.381,q.z,13.3,.54,1.91,0,garden.yaw)
    m.box('#45534a',q.x,.684,q.z,13.06,.07,1.74,0,garden.yaw)
    for(let j=-4;j<=4;j++){
      const xy=local(garden,j*1.47,d*2)
      foliage(m,{...xy,y:.65},1.81,j+4,false)
      if(j===-3||j===2)foliage(m,{...xy,y:.7},4.82,j+5)
    }
  }
  const sign=print(label('科學館道','Science Museum Road','#294459','#e7e3cc',512))
  for(const side of both){
    m.box(iron,36.2+side*1.62,1.59,-502.68,.096,3.12,.096)
    m.panel(sign,36.2,2.879,-502.68+.013*side,4.2,.94,0,side>0?0:Math.PI)
  }
  for(let i=0;i<7;i++){
    const q={x:35.62+.41*i,z:-502.61-1.08*i,y:.06}
    foliage(m,q,1.47,i,false)
  }
  m.box('#a89f8b',53,-.075,-512,15,.29,15)
  m.box('#5c5c55',52.5,.235,-516.02,10.36,.35,2.87)
  for(let j=0;j<6;j++){
    const x=48.4+j*1.59,z=-516
    foliage(m,{x,z,y:.41},2.44,j,false)
    if(j%3===1)foliage(m,{x,z,y:.35},5.1,j)
  }
  for(const s of both){
    m.box('#bfc8c2',41.96+2.53*s,.038,-505.99,.115,.017,9.64)
    m.box('#dfbd5e',41.96+2.26*s,.044,-505.99,.107,.021,9.64)
  }
  m.box(concrete,r.x,.092,r.z,2.39,.24,5.57)
  for(const {x,z} of [a,r,b]){
    m.box(yellow,x,.226,z,.51,.024,3.1)
    for(const s of both){
      if(x===a.x&&s>0)continue
      const end=z+s*2.07
      m.pipe(iron,x,.675,end,.174,1.16)
      m.pipe(yellow,x,.886,end,.19,.473)
      m.pipe('!#f9d290',x,1.205,end,.192,.08)
    }
  }
  for(const [a,b] of museumArms){
    for(const s of both){
      const d=gap(a,b)-2.76
      m.box('#b3afa2',(a.x+b.x)/2,.107,a.z+s*1.66,d,.015,.094)
      for(let i=0;i<5;i++)m.box('#433f42',(a.x+b.x)/2+i*.089-.18,.109,a.z+s*1.934,.047,.013,.32)
    }
    span(m,a,b,'#56545a',3.43,.093,-.153)
  }
  // Service apron and inset gratings on the inland edge.
  m.box(new T.MeshLambertMaterial({map:repeated(art.paving,15,3)}),-3,.04,-505.9,58,.198,18)
  // Fill the gap between the curving footway and the straight vehicle bays.
  for(const [i,a] of hungPaths[1].entries()){
    if(!i)continue
    const b=hungPaths[1][i-1]
    span(m,{...a,z:a.z+3.1},{...b,z:b.z+3.1},'#afa998',6.23,.15,-.143,1.98)
  }
  for(const [x,z] of [[-32,-502],[-19,-506],[1,-507],[23,-505],[25,-497]]){
    m.box(concrete,x,.374,z,2.91,.439,1.72)
    m.box('#766d5c',x,.625,z,2.667,.087,1.59)
    foliage(m,{x,z,y:.6},4.85,x)
    for(const d of both)foliage(m,{x:x+d*.67,z,y:.67},1.42,x+d,false)
  }
  for(let x=-29;x<24;x+=3.4){
    m.box('#786e61',x,.164,-504.25,.29,.07,.63)
    m.box('#cbc2ae',x+.17,.19,-504.25,.05,.043,.63)
  }
}
function walkway(m:Module,path:P[],tile:T.Material){
  for(const [i,b] of path.entries()){
    if(!i)continue
    const a=path[i-1],p=along(a,b),len=gap(a,b),yaw=turn(a,b)
    span(m,a,b,tile,path===hungPaths[0]?3.64:4.8,.356,-.194,.58)
    span(m,p(0,.43),p(len,.43),yellow,.246,.022,-.006,.12)
    for(let u=.8;u<len;u+=2.38){
      const q=p(u)
      m.box('#a69782',q.x,.209,q.z,.036,.011,path===hungPaths[0]?3.56:4.73,0,yaw)
    }
    if(path===hungPaths[4])continue
    const end=path===hungPaths[0]&&i===path.length-1?len-2.8:len
    const side=path===hungPaths[0]?1:-1
    const off=-side*(path===hungPaths[0]?1.68:2.09)
    span(m,p(0,off),p(len,off),concrete,.27,.284,-.086)
    for(const h of [.49,1.016])span(m,p(.26,off),p(end-.23,off),h<1?iron:pale,.067,.074,h)
    for(let u=.32;u<end-.16;u+=1.39){
      const q=p(u,off)
      m.box(iron,q.x,.734,q.z,.073,1.05,.076,0,yaw)
    }
    if(i===1&&path===hungPaths[0])continue
    for(let u=4;u<end-2;u+=13){
      const q=p(u,off),lamp=p(u,.47*off)
      m.pipe(iron,q.x,2.52,q.z,.13,4.74)
      m.pipe('#829594',q.x,1.06,q.z,.191,1.69)
      const arm=p(u,.72*off)
      m.box(iron,arm.x,4.875,arm.z,.14,.12,1.48,0,yaw)
      m.box(glow,lamp.x,4.788,lamp.z,.34,.111,.83,0,yaw)
    }
  }
}

// Each structural bay shares its end levels with navigation. Keep openings
// at the three-way landing. The roof is cut away separately from the deck.
function bay(m:Module,canopy:Module,a:P,b:P,stair:boolean,ends:[number,number]){
  const length=gap(a,b),yaw=turn(a,b),p=along(a,b)
  if(stair){
    const step=length/40
    for(let i=0;i<40;i++){
      const t=p((i+.5)*step),n=p((i+.06)*step)
      m.box(i%2?'#c5bdad':'#d8d0bd',t.x,t.y-.132,t.z,step+.008,.211,3.84,0,yaw)
      m.box(i%5?pale:yellow,n.x,t.y-.017,n.z,.055,.024,3.86,0,yaw)
    }
    span(m,a,b,concrete,3.94,.38,-.422)
  }else {
    span(m,a,b,'#b9b19d',4.05,.46,-.254,a===hungStairs[0][1]?.04:1.7)
    span(m,a,b,'#756f65',3.57,.29,-.588,a===hungStairs[0][1]?.04:1.7)
    span(m,a,b,'#deb565',.174,.016,-.012,.063)
    for(let u=.32;u<length;u+=2.76){
      const q=p(u)
      m.box('#948275',q.x,q.y-.019,q.z,.046,.014,3.85,0,yaw)
    }
  }
  const l=ends[0],r=length-ends[1],bays=Math.ceil((r-l)/4.4)
  for(const s of both){
    const v=s*1.827
    for(const [w,h,colour] of [[.18,.09,concrete],[.058,.46,iron],[.045,.8,iron],[.097,1.106,jade]] as const)
      span(m,p(l,v),p(r,v),colour,w,w,h)
    for(let j=0;j<=bays*4;j++){
      const q=p(l+(r-l)*j/(bays*4),v),post=j%4===0
      const h=post?3.04:1.12,w=post?.129:.053
      m.box(post?jade:iron,q.x,q.y+h/2,q.z,w,h,w,0,yaw)
      if(post)m.box(pale,q.x,q.y+.988,q.z,.144,.217,.144,0,yaw)
    }
    span(m,p(0,s*1.88),p(length,s*1.88),jade,.135,.178,3.01,.53)
    span(canopy,p(0,s*1.06),p(length,s*1.06),s<0?'#719a96':'#87b4a6',2.122,.159,3.24,.5)
    span(canopy,p(0,s*.265),p(length,s*.265),pale,.121,.097,3.376,.46)
  }
  for(let j=0;j<=bays;j++){
    const q=p(l+(r-l)*j/bays)
    m.box(iron,q.x,q.y+3.046,q.z,.144,.217,4.16,0,yaw)
    m.box(glow,q.x,q.y+2.908,q.z,.14,.082,1.45,0,yaw)
    for(const s of both){
      const brace=p(l+(r-l)*j/bays,s*1.504)
      m.box(jade,brace.x,q.y+2.64,brace.z,.131,.114,1.009,s*.769,yaw)
    }
  }
}
function guide(m:Module,q:P,yaw:number,cn:string,en:string,back:string,sub:string){
  const y=q.y+2.639
  m.box(iron,q.x,y,q.z,4.153,.988,.127,0,yaw)
  for(const s of both){
    const t=local({...q,yaw},0,s*.073)
    m.panel(print(label(s>0?cn:back,s>0?en:sub,'#fff9de','#225378',512)),
      t.x,y,t.z,4.08,.933,0,yaw+(s<0?Math.PI:0))
    const r=local({...q,yaw},s*1.85,0)
    m.box(iron,r.x,q.y+1.282,r.z,.115,2.57,.145,0,yaw)
  }
}
function bridge(root:T.Group,m:Module) {
  const roof=new Module()
  for(const [a,b] of hungStairs)bay(m,roof,a,b,true,[.54,.75])
  for(const path of [hungPaths[2],hungPaths[3]])
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],fork=hungPaths[3][0]
      bay(m,roof,a,b,false,[a===fork?2.42:a===hungPaths[2][1]?1.61:.35,b===hungPaths[2][1]?1.61:b===fork||b===hungPaths[3].at(-1)?2.46:.35])
    }
  const fork=hungPaths[3][0]
  const top=hungStairs[1][1]
  span(m,top,fork,concrete,4,.48,-.261)
  span(roof,top,fork,jade,4.12,.19,3.191)
  // Cap the steel ribs over the landing even in the cutaway view.
  for(const p of [fork,hungPaths[2][1]]){
    for(const s of both){
      const a={...p,x:p.x-1.92,z:p.z+1.92*s}
      const b={...p,x:p.x+1.92,z:p.z+1.92*s}
      span(m,a,b,jade,.136,.19,3.018)
      span(m,a,{...a,z:a.z-3.84*s},jade,.136,.19,3.018)
    }
  }
  // Outside return at the open fork, clear of the three walking lines.
  const rear={...fork,x:fork.x-1.79,z:fork.z+1.77}
  for(const offset of [.3,.77,1.09])
    span(m,rear,{...rear,x:rear.x+1.47},jade,.081,.08,offset)
  for(let i=0;i<3;i++)m.box(iron,rear.x+.73*i,7.376,rear.z,.079,1.11,.085)
  m.box(concrete,fork.x,6.536,fork.z,4.41,.516,4.23)
  roof.box('#658f8a',fork.x,10.043,fork.z,4.46,.206,4.46)
  for(const p of [hungStairs[0][1],hungPaths[2][2],hungPaths[3][2]]){
    m.box('#96958a',p.x,3,p.z,1.12,6.65,1.11)
    m.box(concrete,p.x,5.84,p.z,2.38,.68,1.23)
  }
  roof.finish(root,'Hung Hom · canopy')
  guide(m,hungStairs[0][0],1.815,'紅磡站 ↑','Hung Hom Station','麼地道 ↑','Mody Road')
  guide(m,along(fork,hungPaths[3][1])(3.12),-.208,'紅磡站　D1 ↑','Hung Hom Station','尖沙咀東 ↑','East Tsim Sha Tsui')
  guide(m,hungStairs[1][0],1.331,'科學館徑 ↑','Science Museum Path','轉乘站 ↑','Bus Interchange')
}

// Opposing commuter streams share the stair gradients. Arrivals spread
// towards the interchange in the morning, back to the station after work.
function walkers(root:T.Group,art:Art){
  const people=new T.Group()
  root.add(people)
  const via=[...hungPaths[1],...hungPaths[2],...hungPaths[3].slice(1)]
  const toStop=[...hungPaths[3].slice().reverse(),...hungPaths[5].slice(0,1),...hungPaths[4]]
  const travellers=Array.from({length:12},(_,i)=>{
    const draw=actor(people,art,i%4,1.57+(i%3)*.071)
    const line=i%3===2?toStop:via
    const path=i%2?line.slice().reverse():line
    let duration=0
    const legs=path.slice(1).map((b,j)=>{
      const a=path[j],len=gap(a,b),start=duration
      duration+=len/(a.y===b.y?1.361:1.067)
      return {a,b,len,start,end:duration,pos:along(a,b)}
    })
    draw.mesh.material.alphaHash=true
    draw.mesh.material.alphaTest=.025
    return {legs,draw,duration,i}
  })
  return (g:Game,yaw:number)=>{
    const peak=g.hour>=7&&g.hour<10||g.hour>=17&&g.hour<20
    const n=g.hour<6||g.hour>23?2:peak?12:7
    for(const {legs,draw,duration,i} of travellers){
      const commuter=i%2?g.hour>=17&&g.hour<20:g.hour>=7&&g.hour<10
      const t=(g.clock+i*23.7)%(duration+(commuter?4:24))
      const leg=legs.find(q=>t<q.end)
      if(i>=n||!leg){draw.hide();continue}
      const {a,b,len,start,end,pos}=leg
      const u=len*(t-start)/(end-start)
      const q=pos(u,.78*clamp(Math.min(u,len-u)/2.4))
      if(gap(q,g.p)>53){draw.hide();continue}
      const clearance=Math.hypot(gap(q,g.p),g.p.y-q.y)
      draw.mesh.material.opacity=clamp(Math.min(t,duration-t,(clearance-.41)*1.13))
      const dir=(b.x-a.x)*Math.cos(yaw)-(b.z-a.z)*Math.sin(yaw)
      draw(q.x,q.z,dir>0?'right':'left',t*1.36,true,q.y,yaw,false,draw.mesh.material.opacity>.75)
    }
  }
}
export function hungHom(scene:T.Object3D,art:Art){
  const root=new T.Group(),road=new Module(),deck=new Module()
  const fronts=new T.Group()
  scienceFront(fronts,art)
  root.add(fronts)
  const blocks=fronts.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
  const ray=new T.Ray(),hit=new T.Vector3()
  scene.add(root)
  scienceRoad(road,art)
  const surface=new T.MeshLambertMaterial({map:repeated(art.paving,3,1)})
  for(const i of [0,1,4])walkway(road,hungPaths[i],surface)
  road.finish(root,'Hung Hom · science museum approach')
  bridge(root,deck)
  deck.finish(root,'Hung Hom · covered walk')
  const roof=root.getObjectByName('Hung Hom · canopy')!
  const commute=walkers(root,art)
  return (g:Game,yaw:number,close:boolean,eye?:T.Vector3)=>{
    const p=g.p
    root.visible=!g.rail&&p.x> -235&&p.x<212&&p.z> -690&&p.z< -336
    if(!root.visible)return
    roof.visible=close||p.x> -20||p.z> -465
    if(eye&&!close){
      ray.origin.set(p.x,p.y+1,p.z)
      ray.direction.subVectors(eye,ray.origin).normalize()
    }
    for(const {obj,box} of blocks)obj.visible=close||!eye||!ray.intersectBox(box,hit)||
      hit.distanceTo(ray.origin)>eye.distanceTo(ray.origin)
    commute(g,yaw)
  }
}
