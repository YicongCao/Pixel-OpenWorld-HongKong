import * as T from 'three'
import {Module,label,print,type Art} from './art'
import {actor} from './actor'
import {car} from './coachRoadside'
import {at,type Site} from './princeLayout'
import {districtPoint as loc,heading} from './sspLayout'
import type {Game} from './journey'
import {gap,clamp} from './road'

const ivory='#f5ecd5',steel='#55585b',iron='#282738',lemon='#ffd847'
const paint=['#3279ac','#b3392a','#196b66','#ea913d','#25416b','#ab433f']
const cable=new T.TorusGeometry(.122,.032,4,10)

// Hanging coils, drill grips and the twin speaker grilles read separately
// in the side view. Price tags and shifts are fictional.
function drill(m:Module,x:number,y:number,z:number,tone:string){
  m.box(tone,x,y,z,.417,.186,.199)
  m.box(iron,x-.226,y,z,.12,.144,.138)
  m.box(steel,x-.351,y,z,.184,.046,.051)
  m.box(tone,x+.103,y-.157,z,.137,.322,.15,0,0,-.15)
  m.box(iron,x+.085,y-.306,z,.248,.13,.19)
}
function goods(m:Module,i:number){
  const j=i%3
  for(let k=0;k<2;k++){
    const row=1.007+k*.739
    m.box('#c59b6a',0,row-.071,.337,3.537,.123,.789)
    if(j===0)for(let b=0;b<7;b++){
      const x=(b-3)*.472
      m.box('#cec1ac',x,row+.046,.407,.442,.087,.544)
      m.box(iron,x,row+.211,.465,.318,.281,.373)
      m.add(cable,b%3===1?ivory:iron,x,row+.426,.542,1.235,1.058,1)
      m.box('#ddb772',x,row+.37,.61,.066,.173,.108)
      for(const s of [-1,1])m.box(ivory,x+.053*s,row+.293,.683,.037,.091,.038)
    }
    if(j===1)for(let b=0;b<4;b++){
      const x=(b-1.5)*.815
      m.box(b%2?steel:iron,x,row+.24,.328,.772,.456,.484)
      for(const s of [-1,1])m.pipe('#999698',x+.215*s,row+.23,.589,.263,.056,Math.PI/2)
      m.box(lemon,x,row+.369,.598,.352,.049,.051)
      m.box(steel,x-.294,row+.548,.364,.022,.398,.03,0,0,.529)
    }
    if(j===2)for(let b=0;b<4;b++)drill(m,(b-1.5)*.801,row+.389,.46,(b+k)%2?'#e06932':lemon)
  }
  m.box('!#fff2b9',0,2.605,.073,2.898,.08,.103)
  m.panel(print(label(['$10','$28','$58'][j],'',iron,i%2?lemon:ivory,156)),.879,1.382,.755,.596,.399)
}

function stalls(scene:T.Group){
  // Leave the northbound aisles at Nam Cheong, Pei Ho and Kweilin open.
  const booths=[261,265,269,273,277,281,285,289,307,311,315,319,323,327,331,335,339]
  return [...booths,-266,-270,-274,-278,-282,-286,-309,-313,-317,-321,-325,-329,-333,-337].map((u,i)=>{
    const p=loc(Math.abs(u),u<0?25.317:18.63),angle=u<0?heading+Math.PI:heading
    const stand=new Module(),awning=new Module(),open=new Module(),closed=new Module()
    const color=paint[(i*5+Math.floor(i/4))%6],top=2.923+i%3*.107
    stand.box('#7a5643',0,.537,.174,3.598,.709,1.134)
    stand.box(steel,0,1.698,-.393,3.698,1.98,.083)
    for(const s of [-1,1]){
      stand.box(steel,1.814*s,1.449,.117,.084,2.471,1.174)
      stand.pipe('#999c99',1.808*s,top/2,.707,.08,top)
      stand.box('#b8b9bd',1.78*s,top-.184,.656,.056,.079,1.763,.174)
    }
    if(u<0){
      // The walking camera sees the backs of the opposite row. Tie the
      // roll-up covers to the frame and stow delivery boxes at the feet.
      stand.box(color,0,2.483,-.517,3.604,.24,.244)
      for(const x of [-1.74,-.897,0,.897,1.74]){
        stand.box('#8b8781',x,1.483,-.477,.061,2.57,.061)
        stand.box('#c9bca6',x,2.489,-.537,.084,.317,.309)
      }
      for(const y of [.427,.856,1.629,2.287])
        stand.box('#96918a',0,y,-.509,3.569,.062,.061)
      for(const side of [-1,1]){
        stand.box('#9e9b8c',side*.869,1.593,-.548,.061,2.188,.058,0,0,side*.869)
        for(let h=0;h<1+(i+(side>0?1:0))%3;h++){
          stand.box('#a6754c',side*1.034,.418+.406*h,-.894,1.11,.398,.613)
          stand.box('#d1b588',side*1.034,.428+.406*h,-.894,.194,.406,.637)
          stand.box(ivory,side*1.034+.29,.422+.406*h,-1.216,.227,.118,.041)
        }
      }
    }
    for(let k=0;k<12;k++)closed.box(k%2?'#52666e':'#798684',0,.95+.143*k,.71,3.534,.13,.088)
    closed.box(iron,0,.924,.782,3.568,.136,.14)
    awning.box(color,0,top-.032,.106,3.957,.085,2.547,.163)
    for(let j=0;j<10;j++){
      const x=(j-4.5)*.395,tone=i%3&&j%2?ivory:color
      awning.box(tone,x,top,.219,.395,.068,2.451,.162)
      awning.box(tone,x,top-.323,1.415,.395,.269,.07)
    }
    goods(open,i)
    const booth=stand.finish(scene,'SSP · hawker',p.x,p.z,angle)
    const tarp=awning.finish(booth,'SSP · tarp')
    const stock=open.finish(booth,'SSP · stock')
    const screen=closed.finish(booth,'SSP · shutter')
    return (g:Game)=>{
      const trading=g.hour>9.31+(i%7)*.164&&g.hour<19.11+(i%4)*.27
      tarp.scale.z=trading?1+.157*g.rainAmount:.635
      stock.visible=trading
      screen.visible=!trading
      return trading
    }
  })
}

// The vendor lifts the orange drill and the shopper approaches to try it.
function demo(people:T.Group,art:Art){
  const vendor=actor(people,art,3,1.647),buyer=actor(people,art,1,1.699)
  const m=new Module(),bench=loc(269,19.955)
  drill(m,0,0,0,'#d35e27')
  const tool=m.finish(people,'SSP · tool',bench.x,bench.z,heading)
  return (g:Game,yaw:number,open:boolean)=>{
    tool.visible=open&&gap(g.p,bench)<27&&gap(g.p,bench)>1.32
    if(!tool.visible){vendor.hide();buyer.hide();return 0}
    const t=g.clock%16,approach=clamp(t/4)-clamp((t-11)/4)
    const show=clamp(t-4)-clamp(t-9)
    const l=loc(269.61,19.916),r=loc(265.91+2.59*approach,19.88)
    const p=loc(269.297-.567*show,19.637)
    tool.position.set(p.x,1.219+.281*show,p.z)
    tool.rotation.z=-.288+.389*show
    vendor(l.x,l.z,'right',0,false,.22,yaw)
    if(gap(g.p,r)<.747){buyer.hide();return 1}
    buyer(r.x,r.z,t<11?'left':'right',t*.711,approach>0&&approach<1,.22,yaw)
    return 2
  }
}

export function sspLife(scene:T.Group,people:T.Group,art:Art){
  people.name='SSP · people'
  const trading=stalls(scene),sell=demo(people,art)
  const vehicles=[[-1303,-181.077,81,0],[-1303,-176.182,81,Math.PI]]
  for(const sign of [-1,1])for(let i=0;i<5;i++){
    const p=loc(172,sign<0?-4.42:-9.07)
    vehicles.push([p.x,p.z,307,sign>0?heading:heading+Math.PI])
  }
  const traffic=vehicles.map(([x,z,d,yaw],i)=>{
    const m=new Module()
    car(m,{x:0,z:0,yaw:0},.223,i)
    const body=m.finish(people,'SSP · passing',x,z,yaw)
    return (g:Game)=>{
      const speed=i<2?5.12+i*.193:i<7?6.613:5.524
      const a=(g.clock*speed+i*61.4)%d-d/2
      body.position.set(x+Math.cos(yaw)*a,0,z-Math.sin(yaw)*a)
      body.visible=gap(g.p,body.position)<41
    }
  })
  const paths:[Site,Site,number][]=[
    [at(-1233.62,-198),at(-1233.62,-189.31),1],
    [at(-1249,-169.38),at(-1291,-169.38),3],
    [at(-1299,-169.38),at(-1345,-169.38),3],
    [loc(20,2.647),loc(43,2.647),2],[loc(51,2.647),loc(99,2.647),3],
    [loc(106,2.647),loc(143,2.647),3],[loc(152,2.647),loc(188,2.647),3],
    [loc(196,2.647),loc(232,2.647),2],[loc(252.143,3.41),loc(252.143,20.55),1],
    [loc(254,22.929),loc(295,22.929),4],[loc(299,22.933),loc(350,22.933),5],
    [loc(275,19.95),loc(292,19.95),3],[loc(302,19.95),loc(342,19.95),5],
  ]
  const guests=paths.flatMap(([a,b,n],j)=>Array.from({length:n},(_,i)=>{
    const draw=actor(people,art,(i+j)%4,1.545+(j+i)%4*.069)
    const d=gap(a,b),speed=(j>=9?.714:1.169)+.166*((i+j)%3)
    return (g:Game,yaw:number)=>{
      const k=(g.clock*speed/d/2+(i+.17*j)/n)%1,dir=k<.5?1:-1
      const t=1-Math.abs(2*k-1),dx=b.x-a.x,dz=b.z-a.z
      const x=a.x+t*dx-dir*.212*dz/d,z=a.z+t*dz+dir*.212*dx/d
      const dist=Math.hypot(g.p.x-x,g.p.z-z)
      if(dist>28||dist<.725||(g.hour<7||g.hour>=21)&&(i>0||j>=11)){
        draw.hide();return 0
      }
      draw(x,z,(dx*Math.cos(yaw)-dz*Math.sin(yaw))*dir>0?'right':'left',g.clock*speed,true,.22,yaw)
      return 1
    }
  }))
  return (g:Game,yaw:number)=>{
    let open=false
    for(const [i,update] of trading.entries())if(update(g)&&i===2)open=true
    for(const roll of traffic)roll(g)
    let count=sell(g,yaw,open)
    for(const draw of guests)count+=draw(g,yaw)
    return count
  }
}
