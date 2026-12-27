import {Module,label,print} from './art'
import {span} from './crossHarbour'
import {gap,local,type Pose} from './road'
import type {Node} from './network'

const steel='#49646c',pale='#e1ded0',sill='#928f83',green='#267366'
export const y=(a:Node)=>a.y??.22
const dirs=[-1,1]
export const frame=(a:Node,b:Node)=>({...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)})
export function place(a:Node,b:Node,t:number,v=0){
  return {...local(frame(a,b),t*gap(a,b),v),y:y(a)+(y(b)-y(a))*t}
}
export function rails(m:Module,a:Node,b:Node,v:number,cut=0){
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
export function balustrade(m:Module,path:Node[],side:number){
  const edge=path.map((p,i)=>{
    const a=frame(path[Math.max(0,i-1)],path[Math.max(1,i)]).yaw
    const b=i<path.length-1?frame(p,path[i+1]).yaw:a
    const pitch=Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b))
    return {...local({...p,yaw:pitch},0,side*2.44/Math.max(.73,Math.cos(pitch-a))),y:y(p)}
  })
  for(let j=1;j<edge.length;j++)rails(m,edge[j-1],edge[j],0)
}
export function gradient(m:Module,a:Node,b:Node,stair:boolean){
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
export function sign(m:Module,q:Pose,h:number,first:string,second:string){
  m.pipe(steel,q.x,h+1.53,q.z,.113,3.11)
  m.box(green,q.x,h+2.81,q.z,3.12,.84,.093,0,q.yaw)
  const texture=print(label(first,second,'#fff7db','#1b635d',512))
  for(const s of dirs){
    const p=local(q,0,s*.06)
    m.panel(texture,p.x,h+2.81,p.z,3.07,.79,0,q.yaw+(s<0?Math.PI:0))
  }
}
export function bench(m:Module,q:Pose){
  for(let i=-2;i<=2;i++){
    const p=local(q,0,i*.128)
    m.box('#ab6240',p.x,.682,p.z,3.51,.102,.113,0,q.yaw)
  }
  for(const s of dirs){
    const p=local(q,s*1.28,0)
    m.box(steel,p.x,.413,p.z,.149,.511,.61,0,q.yaw)
  }
}
