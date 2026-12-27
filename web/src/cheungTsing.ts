import * as T from 'three'
import { Module, label, paint, print, seeded, type Art } from './art'
import { flyoverAt } from './flyoverLayout'
import { type Point } from './road'
import { beam, centre, mark, pi, sides, type Ink } from './lantauLinkKit'
import { cheungHills } from './cheungTsingHills'

const west=9714, east=10445
const white='#dddcd0', steel='#8f9c9d', grey='#696e72', dark='#29343e'
const charcoal='!#222429', lamp='!#fbefca'

// Cross sections follow the same centre line and curve samples on every span.
// V is measured from the median. The outer verge is on the far side of the
// driving envelope, the inner lining sits on the shared 54 cm barrier.
function sweep(m:Module,mat:T.Material,path:number[],v0:number,y0:number,v1:number,y1:number){
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[]
  for(const s of path){
    const a=mark(s,v0,y0),b=mark(s,v1,y1),i=xyz.length/3
    xyz.push(a.x,a.y,a.z,b.x,b.y,b.z)
    uv.push((s-west)/6.4,0,(s-west)/6.4,1)
    if(i)faces.push(i-2,i-1,i,i,i-1,i+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  m.root.add(new T.Mesh(g,mat))
}

function surfaces(){
  // Plate joints, base drains, upper shadow line and gradients of reflected
  // light are baked in the strip, independent of the exterior sun direction.
  const tile=paint(256,192,c=>{
    const random=seeded(4921)
    for(let i=0;i<16;i++){
      const shade=Math.floor(171+random()*11)
      for(let j=0;j<192;j++){
        let n=shade+Math.round(Math.sin(j/192*pi)*24-24*Math.exp(-j/15)-22*Math.exp((j-178)/10))
        if(j>96)n+=9
        c.fillStyle='rgb('+[n+6,n+3,n-4]+')'
        c.fillRect(i*16,j,16,1)
      }
      c.fillStyle='#6c6f761f';c.fillRect(i*16,0,1,192)
      c.fillStyle='#fdf7dc31';c.fillRect(i*16+1,36,1,156)
      c.fillStyle='#6c655d1e';c.fillRect(i*16,111+Math.floor(random()*65),15,1)
    }
    c.fillStyle='#7c7a72';c.fillRect(0,96,256,1);c.fillRect(0,186,256,6)
    c.fillStyle='#393a40';c.fillRect(0,189,256,3)
  })
  tile.wrapS=T.RepeatWrapping
  tile.anisotropy=4
  const speed=print(paint(96,96,c=>{
    c.fillStyle='#182127';c.fillRect(0,0,96,96)
    c.strokeStyle='#f65236';c.lineWidth=8;c.beginPath();c.arc(48,48,40,0,pi*2);c.stroke()
    c.font='bold 49px sans-serif';c.fillStyle='#ffc35e';c.textAlign='center';c.fillText('80',48,66)
  }))
  return {
    tile:new T.MeshBasicMaterial({map:tile,side:T.DoubleSide}),
    name:print(label('長   青   隧   道','CHEUNG TSING TUNNEL','#23272b','',465)),
    keep:print(label('KEEP IN LANE','不 准 換 綫','#fff8e8','#295792',336)),
    speed,
  }
}
type Kit=ReturnType<typeof surfaces>

// One small module in local road coordinates. West faces the inbound coach.
function attach(m:Module,parent:T.Group,name:string,s:number){
  const p=mark(s),g=m.finish(parent,name,p.x,p.z,flyoverAt(s).yaw)
  g.position.y=p.y
  return g
}

function arrow(m:Module,x:number,y:number,v:number){
  m.box(charcoal,x,y,v,.185,.641,.934)
  m.box('!#77ecba',x-.104,y+.041,v,.041,.35,.074)
  for(const d of sides)m.box('!#77ecba',x-.104,y-.075,v+d*.103,.041,.076,.366,-d*.775)
}

function laneSignals(m:Module,s:number,speed?:T.Material){
  const p=flyoverAt(s)
  function box(c:string,dx:number,y:number,v:number,w:number,h:number,d:number,pitch=0){
    const q=mark(s+dx,v,y)
    m.box(c,q.x,q.y,q.z,w,h,d,pitch,p.yaw)
  }
  box(charcoal,0,6.645,-centre,.191,.236,10.49)
  for(const lane of [-3.54,0,3.54]){
    const v=lane-centre
    for(const d of sides)box('!#55504d',0,6.574,v+d*.403,.086,.581,.058)
    box('!#12181c',0,6.242,v,.163,.732,1.137)
    box('!#77efb1',-.099,6.272,v,.034,.413,.082)
    for(const d of sides)box('!#77efb1',-.099,6.131,v+d*.126,.04,.087,.423,-d*.758)
  }
  if(speed)for(const d of sides){
    const v=d*1.77-centre,q=mark(s-.119,v,6.23)
    box('!#16191f',0,6.23,v,.211,.988,.988)
    m.panel(speed,q.x,q.y,q.z,.945,.945,0,p.yaw-pi/2)
  }
}

function bore(parent:T.Group,k:Kit,start:number,end:number){
  const roof=new Module(),left=new Module(),central=new Module(),right=new Module()
  const count=Math.ceil((end-start)/4.6)
  const path=Array.from({length:count+1},(_,i)=>start+(end-start)*i/count)
  const nearGate=(s:number)=>Math.min(s-west,east-s)<74
  for(const side of sides){
    const edge=side<0?left:right
    sweep(edge,k.tile,path,side*11.85,.35,side*11.85,4.88)
    sweep(central,k.tile,path,side*.209,.61,side*.209,4.88)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      const rail=(m:Module,c:Ink,v:number,y:number,w:number,h:number)=>
        beam(m,c,mark(a,v*side,y),mark(b,v*side,y),w,h)
      rail(edge,'!#655f59',11.55,.161,.809,.366)
      rail(edge,'!#ada69a',11.535,.367,.797,.064)
      rail(edge,'!#403f3d',11.197,.192,.134,.081)
      rail(edge,'!#443f3e',11.939,5.919,.529,2.22)
      rail(edge,'!#1b2127',11.675,4.886,.095,.113)
      rail(edge,'!#706863',11.657,5.126,.089,.11)
      rail(central,'!#373639',.107,5.919,.217,2.223)
      rail(central,'!#212326',.229,4.894,.071,.078)
      if(side>0)rail(central,'!#737370',0,.45,.405,.857)
      rail(roof,'!#191d24',5.969,7.087,11.963,.28)
      for(const d of sides){
        const v=centre+d*1.77
        rail(roof,'!#343237',v,6.887,.537,.19)
        rail(roof,'!#929292',v,6.761,.26,.102)
        rail(roof,'!#f9f9ed',v,6.69,.183,.072)
        if(nearGate(a))rail(roof,lamp,v+d*.263,6.687,.155,.123)
        rail(roof,'!#403e3e',centre+d*4.288,6.883,.152,.237)
      }
      if(i%3===0)rail(roof,'!#282730',centre,6.961,1.024,.057)
    }
    for(let s=start+3;s<end-1.2;s+=9.4){
      const pos=mark(s,11.743*side,1.795),yaw=flyoverAt(s).yaw
      edge.box('!#938e83',pos.x,pos.y,pos.z,1.148,.771,.047,0,yaw)
      const q=mark(s,11.71*side,1.795)
      edge.box('!#cbc9bb',q.x,q.y,q.z,1.056,.697,.049,0,yaw)
      const lip=mark(s+.389,11.677*side,1.775)
      edge.box('!#716a62',lip.x,lip.y,lip.z,.069,.157,.036,0,yaw)
      const stud=mark(s,11.13*side,.22)
      edge.box('!#f3d681',stud.x,stud.y,stud.z,.221,.058,.028,0,yaw)
      const bracket=mark(s,11.632*side,5.057)
      edge.box('!#454446',bracket.x,bracket.y,bracket.z,.156,.458,.193,0,yaw)
      if(s-start<4){
        for(const [v,y,w,h,d,c] of [
          [11.656,2.08,1.866,3.348,.135,'!#5c5c58'],
          [11.563,2.08,1.684,3.149,.11,'!#3e8e7b'],
          [11.436,2.51,.918,.695,.172,'!#224047'],
          [11.423,1.82,.993,.057,.122,'!#e0e4de'],
          [11.471,4.104,1.149,.376,.159,'!#7bebc4'],
          [11.178,4.445,.583,.134,.539,'!#ff9257'],
        ] as const){
          const r=mark(s+2.306,side*v,y)
          edge.box(c,r.x,r.y,r.z,w,h,d,0,yaw)
        }
        const r=mark(s+4.092,side*11.546,1.501)
        edge.box('!#ae3e35',r.x,r.y,r.z,.957,1.342,.287,0,yaw)
        for(const dv of [-.313,0,.313]){
          const b=mark(s+4.092+dv,side*11.387,1.566)
          edge.box('!#693837',b.x,b.y,b.z,.104,1.015,.064,0,yaw)
        }
      }
    }
  }
  laneSignals(roof,start+4.213,nearGate(start)?k.speed:undefined)
  if(end===east)laneSignals(roof,east-9.42,k.speed)
  const finish=(m:Module,title:string)=>{
    const g=m.finish(parent,'Cheung Tsing · '+title+' '+start.toFixed(1))
    g.traverse(o=>o.castShadow=false)
    return g
  }
  const cover=finish(roof,'roof'),divider=finish(central,'divide')
  const flanks=[finish(left,'north'),finish(right,'south')]
  const zNear=flyoverAt((start+end)/2).z
  return (p:Point,follow:boolean,rightSide:boolean)=>{
    const dist=Math.abs(zNear-p.z)
    const visible=dist<352,cut=follow&&dist<101
    cover.visible=visible&&!cut
    divider.visible=visible&&!(cut&&rightSide)
    for(let j=0;j<2;j++)flanks[j].visible=visible&&!(cut&&rightSide===(j===1))
  }
}

// The highway-facing portal has round concrete eyebrows. The industrial
// estate side faces the viaduct with two short, chamfered openings.
function portal(parent:T.Group,k:Kit,entry:boolean){
  const m=new Module(),side=entry?-1:1,s=entry?west:east
  const stone=entry?'#afad9e':'#bdb8af'
  const arch=(v:number)=>entry?5.681+2.517*Math.sqrt(Math.max(0,1-v*v)):7.57-Math.max(0,Math.abs(v)-.883)*14.7
  for(const d of sides){
    const c=d*5.96
    m.box(grey,-side*2.31,6.964,c,4.2,.179,11.44)
    m.box(stone,-side*1.749,9.777,c,4.089,2.361,12.245)
    m.box(dark,-side*1.749,7.783,c,2.003,1.661,12.245)
    const slices=entry?28:16
    for(let i=0;i<slices;i++){
      const v0=-1+i*2/slices,v1=-1+(i+1)*2/slices
      const y0=arch(v0),y1=arch(v1),v=c+5.683*(v0+v1)/2
      const angle=-Math.atan2(y1-y0,5.683*(v1-v0))
      m.box(white,side*.72,(y0+y1)/2+.26,v,1.616,.538,Math.hypot(5.683*(v1-v0),y1-y0)+.066,angle)
      m.box(stone,side*.243,(Math.min(y0,y1)+8.655)/2+.14,v,1.118,8.655-Math.min(y0,y1),11.397/slices)
    }
    m.box(grey,-side*.98,2.808,d*12.54,4.19,5.821,1.677)
    m.box(white,side*.668,2.913,d*11.995,1.693,5.875,.683)
    for(let i=0;i<12;i++)m.box(steel,side*1.521,.42+i*.45,d*11.986,.038,.032,.66)
    for(let j=0;j<12;j++)m.box(steel,side*.326,9.488,d*(.622+j*.996),.094,2.759,.019)
    for(let j=0;j<17;j++)for(const h of [8.814,10.747])
      m.box(grey,side*.411,h,d*(.39+j*.69),.111,.069,.069)
    m.box(dark,side*.388,9.637,d*8.427,.12,.836,3.521)
    for(let i=0;i<4;i++)m.box(steel,side*.469,9.354+i*.175,d*8.427,.061,.052,3.61)
    m.box(grey,side*.412,10.023,d*8.396,.199,2.411,.361)
    m.box(white,-side*1.123,11.053,d*6.01,3.942,.193,12.163)
    for(const j of [1.416,3.49,8.21,11.034]){
      m.pipe(steel,-side*1.012,11.534,d*j,.131,1.403)
      m.pipe(grey,-side*1.012,12.185,d*j,.212,.143)
    }
  }
  m.box(grey,side*.707,3.164,0,1.672,6.331,.472)
  for(let j=0;j<8;j++)m.box(j%2?dark:'#f3b747',side*1.556,.78+j*.314,0,.045,.316,.454)
  m.panel(k.name,side*.794,9.947,0,11.831,1.836,0,side*pi/2)
  m.box(white,-side*4.904,10.974,0,5.61,1.037,18.115)
  for(const d of sides)for(let j=0;j<3;j++){
    m.box(steel,-side*4.21,11.626,d*(1.391+j*2.572),3.65,1.326,2.255)
    m.box(dark,-side*4.21,12.345,d*(1.391+j*2.572),3.178,.148,1.837)
  }
  const gate=attach(m,parent,'Cheung Tsing · '+(entry?'west portal':'east portal'),s)
  const rack=new Module()
  for(const d of sides){
    rack.box(steel,0,3.475,d*12.037,.377,7.043,.384)
    rack.box(white,0,1.723,d*12.037,.639,3.375,.685)
    for(let i=0;i<12;i++)rack.box(grey,0,7.662,d*(.56+i*1.029),.062,.8,.067)
  }
  for(const y of [7.344,7.725,8.076])rack.box(grey,0,y,0,.072,.062,24.117)
  rack.box(steel,0,6.917,0,1.08,.926,24.624)
  rack.box(dark,0,6.531,0,1.115,.076,24.59)
  for(const v of [-3.54,0,3.54])arrow(rack,-.653,6.951,v-centre)
  rack.box(grey,-.526,7.988,-centre,.129,1.261,4.283)
  rack.panel(k.keep,-.61,7.988,-centre,4.179,1.16,0,-pi/2)
  const gantry=attach(rack,parent,'Cheung Tsing · approach '+s,s+side*18.2)
  const z=flyoverAt(s).z
  return (p:Point,follow:boolean)=>{
    const dist=Math.abs(z-p.z)
    gate.visible=gantry.visible=dist<460&&!(follow&&dist<37)
  }
}

export function cheungTsing(scene:T.Object3D,art:Art){
  const parent=new T.Group(),k=surfaces()
  parent.name='Cheung Tsing · 長青隧道'
  scene.add(parent)
  const gates=[portal(parent,k,true),portal(parent,k,false)]
  const step=(east-west)/8
  const bays=Array.from({length:8},(_,i)=>bore(parent,k,west+i*step,west+(i+1)*step))
  const exterior=new T.Group()
  parent.add(exterior)
  const hills=cheungHills(exterior,art)
  return (p:Point,yaw:number,_time:number,hour:number,rain:boolean,follow:boolean)=>{
    parent.visible=p.z>1690&&p.z<3500&&p.x< -2020&&p.x> -3670
    if(!parent.visible)return
    const rightSide=Math.cos(yaw-1.67)>0
    for(const gate of gates)gate(p,follow)
    for(const bay of bays)bay(p,follow,rightSide)
    exterior.visible=follow||p.z<2334||p.z>2908
    if(exterior.visible)hills(p,hour,rain,follow,rightSide)
  }
}
