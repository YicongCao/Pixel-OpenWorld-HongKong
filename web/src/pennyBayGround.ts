import * as T from 'three'
import { Module, seeded } from './art'
import { gap, local } from './road'
import { beam, pi, sides } from './lantauLinkKit'
import { strip } from './flyoverRibbon'
import { resortPoint } from './resortDriveLayout'
import { pennyWays, plantingGrade, roadside, branchRail } from './pennyBayLayout'

const stone=new T.IcosahedronGeometry(.5), outcrop=new T.DodecahedronGeometry(.5)
const grass=['#57744c','#70894a','#77914d','#6a814a']
const rock=['#8a8477','#958475','#a49b85','#807a6e','#908c7c','#7c746d']
const lawn=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})

// Match the lower verge to the two bend radii, without extending the
// collision surface up to the lane. Leave the outboard strip to the hedge.
export function berms(m:Module){
  const stripMesh=strip(),r=seeded(31858217)
  const sample=(s:number)=>{
    const q=resortPoint(s)
    return {s,y:0,at:(v:number)=>local(q,0,v)}
  }
  for(const [a,b] of [[669,884],[8119,8379]]){
    let start=sample(a)
    for(let s=a+1;s<=b;s++){
      const end=sample(s),skin=stripMesh.section(start,end)
      for(const sign of sides){
        const outer=sign===-1,high=outer?9.74:5.01
        const h=s<8000?-.032:-.042
        skin('#b2a694',sign*4.021,sign*4.29,h)
        skin('#665d57',sign*4.29,sign*4.394,h)
        skin(grass[Math.floor(s/13)%4],sign*4.394,sign*high,h,sign*4.394,sign*high,outer?-.322:h)
        if(!outer)continue
        const q=start.at(sign*(4.65+r()*1.814))
        m.add(stone,r()<.58?'#9ca65d':'#567747',q.x,-.181,q.z,.737,.291,.644,0,r()*pi)
      }
      start=end
    }
  }
  stripMesh.mount(m.root,lawn)
  // At the split the reserve widens between the opposing carriageways.
  // A low hedge can continue through it, with a break for the overbridge.
  for(let s=806;s<939;s+=1.58){
    const p=resortPoint(s),q=local(p,0,10.01)
    if(roadside(q.x,q.z).d<9.74)continue
    const rise=.737+1.162*Math.sin((s-806)*pi/133)
    m.add(stone,grass[Math.floor(4*r())],q.x,.112,q.z,2.938,rise*1.417,2.28,.119,p.yaw)
    if(s>835&&s<911)continue
    const f=local(p,0,10.291)
    for(let j=0;j<3;j++){
      const u=local({...f,yaw:p.yaw},j*.47-.39,.417*r())
      m.add(stone,j?'#d68054':'#e1ba62',u.x,rise*.602,u.z,.732,.427,.576,.14,p.yaw)
    }
  }
}

// Exposed rock follows the mapped faces. Each bench starts below the
// local relief so the rock ends, steps and drains read as one cutting.
export function cutFaces(m:Module){
  const r=seeded(696362399)
  for(const [i,ring] of pennyWays('cliffs').entries()){
    const north=i>=2&&i<=5
    if(i<2)continue
    const y=[0,0,16.34,14.42,10.936,7.81,19.1,25.43,31.76,38.18,13.91,10.98,18.718][i]
    const nodes=ring.map(([x,z],j)=>{
      const taper=north?T.MathUtils.smoothstep(6070-z,0,25):1
      const h=Math.max(.324,y*taper+.582*Math.cos(j*1.204+i))
      return {x,z,y:h}
    })
    for(let j=1;j<nodes.length;j++){
      const a=nodes[j-1],b=nodes[j],w=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
      const n=Math.ceil(w/2.417),p={x:a.x,z:a.z,yaw}
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,h=a.y+(b.y-a.y)*t
        const q=local(p,t*w,0),rake=.237+r()*.127
        const bottom=Math.min(h-6.22,plantingGrade(q.x,q.z)-3.531)
        const height=h-bottom
        const centre=local({...q,yaw},0,height*rake*.5)
        const taper=T.MathUtils.smoothstep(Math.min(j-1+t,nodes.length-j-t),0,1)
        const color=rock[Math.floor(rock.length*r())]
        m.add(outcrop,color,centre.x,(bottom+h)*.5,centre.z,
          w/n+5.53,height*1.373,5.374,rake,yaw,.032+r()*.14)
        // Backfill the exposed breaks in the upper rock with softer
        // irregular green shoulders, including both ends of the line.
        const bank=local({...q,yaw},0,-5.76)
        m.add(stone,grass[Math.floor(4*r())],bank.x,(bottom+h)*.5-1.45,bank.z,
          9.916,height*1.422+2.662,14.984,r()*.178,yaw,r()*.094)
        if(taper<.991||north){
          m.add(stone,grass[Math.floor(4*r())],q.x,(bottom+h)*.5-1.204,q.z,9.111,
            height*1.39+3.386,8.113,r()*.318,yaw,r()*.296)
        }
        if(r()<.78){
          const q=local(p,t*w,-.73)
          m.add(stone,r()<.51?'#657748':'#517247',q.x,h-.084,q.z,2.521+r()*1.018,1.791,3.025,r()*.23,yaw)
        }
        if(k%3===0&&!north){
          const edge=local(p,t*w,1.675)
          const foot=local(p,t*w,1.698+rake*height)
          beam(m,'#bbb2a0',{...edge,y:h-.017},{...foot,y:bottom},.166)
        }
      }
      if(north)continue
      const lip=(start:number,h:number)=>({...local(p,start,1.521),y:h})
      beam(m,'#b4ab96',lip(0,a.y),lip(w,b.y),.408,.166)
      beam(m,'#665e56',lip(0,a.y-.214),lip(w,b.y-.214),.352,.166)
    }
  }
  // The mapped nested arcs fan out from the tunnel, leaving the
  // catenary and both sides of the mouth clear.
  const [[x,z],[a,b]]=branchRail,axis={x,z,yaw:Math.atan2(z-b,a-x)}
  for(const [i,ring] of pennyWays('cliffs').slice(0,2).entries()){
    for(const [a,b] of ring){
      const lateral=(a-x)*Math.sin(axis.yaw)+(b-z)*Math.cos(axis.yaw)
      const v=Math.sign(lateral)*Math.max(Math.abs(lateral),3.81)
      const u=(a-x)*Math.cos(axis.yaw)-(b-z)*Math.sin(axis.yaw)
      const h=i?12.366:5.022
      const q=local(axis,u,v)
      m.add(outcrop,'#746d63',q.x,h*.342,q.z,5.136,h*1.589,3.794,.233,axis.yaw)
      m.add(stone,'#63834d',q.x,h*.951,q.z,5.13,3.964,3.745,.227,r())
    }
  }
  for(let i=0;i<14;i++){
    const q=local(axis,-10.22-r()*4.7,(r()-.5)*21)
    m.add(stone,grass[i%4],q.x,5.642,q.z,10.649,13.212+r()*4.19,9.771,.227,r())
  }
}
