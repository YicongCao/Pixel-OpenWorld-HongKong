import {type Module} from './art'
import {local,type Pose} from './road'
import {type Blocks,canopy,directions,lane,beam} from './coachBlocks'

const metal='#606b6e',kerb='#c2bcad'
export function car(m:Module,p:Pose,y:number,i:number){
  const hue=['#ba4831','#d6d6cb','#455c70','#829081','#72443f'][i%5]
  m.box('#33363c',p.x,y+.278,p.z,4.184,.312,1.749,0,p.yaw)
  m.box(hue,p.x,y+.621,p.z,4.369,.518,1.81,0,p.yaw)
  m.box('#354954',p.x,y+1.038,p.z,2.841,.541,1.616,0,p.yaw)
  m.box(hue,p.x,y+1.317,p.z,2.721,.112,1.596,0,p.yaw)
  for(const side of directions){
    const q=local(p,0,side*.812)
    m.box(hue,q.x,y+1.091,q.z,.104,.482,.082,0,p.yaw)
    for(const s of directions){
      const a=local(p,1.373*s,side*.867)
      m.box('#24282e',a.x,y+.279,a.z,.597,.543,.164,0,p.yaw)
      const light=local(p,2.196*s,.621*side)
      m.box(s>0?'#ede9d6':'#901f22',light.x,y+.66,light.z,.055,.175,.382,0,p.yaw)
    }
  }
}
export function gardens(b:Blocks,name:string,rows:number[][]){
  for(const [x,z,yaw,len,w=3,y=.05] of rows){
    const m=b.at(name,x,z),p={x,z,yaw}
    m.box('#a9a496',x,y-.107,z,len,.514,w,0,yaw)
    m.box('#6b784b',x,y+.159,z,len-.39,.114,w-.249,0,yaw)
    const n=Math.max(2,Math.floor(len/3))
    for(let j=0;j<n;j++){
      const q=local(p,(j+.5-n*.5)*len/n,Math.sin(j)*w*.171)
      const tree=j%4===0
      canopy(m,{...q,y:y+.152},tree?5.28+Math.sin(x+z+j):2.01+j%3*.461,x+j,tree)
    }
    for(const u of [-.37,.37]){
      const q=local(p,len*u,0)
      m.box(metal,q.x,y+2.978,q.z,.121,5.987,.12,0,yaw)
      m.box('#57727a',q.x,y+6.012,q.z,.423,.211,1.164,0,yaw)
      m.box('!#e8dbae',q.x,y+5.904,q.z,.321,.048,.996,0,yaw)
    }
  }
}

export function streets(b:Blocks,name:string,rows:number[][]){
  for(const [x,z,yaw,len,w=7,y=.006,walk=1.64] of rows){
    const m=b.at(name,x,z)
    lane(b,m,{x,z,yaw},len,w,y,walk)
  }
}

export function lots(b:Blocks,name:string,rows:number[][]){
  for(const [x,z,yaw,n] of rows){
    const m=b.at(name,x,z),p={x,z,yaw},length=3.267*n
    m.box(b.asphalt,x,-.114,z,length+2,.235,12.85,0,yaw)
    for(const d of directions){
      const r=local(p,0,d*6.41)
      m.box(kerb,r.x,.095,r.z,length+2,.212,.22,0,yaw)
    }
    for(let i=0;i<=n;i++){
      const u=-length*.5+3.267*i,r=local(p,u,-3.31)
      m.box('#d9ceb6',r.x,.023,r.z,.089,.017,5.51,0,yaw)
      if(i===n)break
      const a=local(p,u+1.589,-5.57)
      m.box('#b5ae9d',a.x,.105,a.z,1.687,.206,.249,0,yaw)
      if((i+Math.floor(Math.abs(z)))%4!==1){
        const q=local(p,u+1.584,-3.315)
        car(m,{...q,yaw:yaw+Math.PI*.5},.027,i)
      }
    }
  }
}

// Grade-separated flyover seen from the street. Each span has its own
// girder, wearing surface, kerb, edge rails, inspection caps and bearings.
export function deck(b:Blocks,name:string,points:number[][],w:number){
  const path=points.map(([x,z,y,skip])=>({x,z,y,skip}))
  for(let i=1;i<path.length;i++){
    const a=path[i-1],q=path[i],p={...a,yaw:Math.atan2(a.z-q.z,q.x-a.x)}
    const m=b.at(name,a.x,a.z)
    beam(m,a,q,'#aaa998',w+.349,1.148,-.625)
    beam(m,a,q,'#5c646b',w,.181,-.064)
    beam(m,a,q,'#838575',w*.634,.552,-1.249)
    for(const s of directions){
      const u={...local(p,0,w*.488*s),y:a.y},v={...local({...q,yaw:p.yaw},0,w*.488*s),y:q.y}
      beam(m,u,v,kerb,.261,.597,.29)
      beam(m,u,v,metal,.097,.091,.968)
      beam(m,u,v,metal,.159,.123,.61)
      for(let j=0;j<4;j++)m.box(metal,u.x+j*(v.x-u.x)*.25,u.y+j*(v.y-u.y)*.25+.714,u.z+j*(v.z-u.z)*.25,.112,.587,.154,0,p.yaw)
    }
    if(a.skip)continue
    m.box('#a4a093',a.x,(a.y-2.4)*.5,a.z,1.668,a.y-1.27,2.178,0,p.yaw)
    m.box('#84847f',a.x,a.y-1.891,a.z,2.001,.844,w*.706,0,p.yaw)
    m.box('#bcc0b8',a.x,a.y-1.484,a.z,2.184,.253,w*.797,0,p.yaw)
  }
}
