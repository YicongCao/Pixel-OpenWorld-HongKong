import * as T from 'three'
import {local,type Point} from './road'
import {shore} from './southCoast'
import {southHeight,carriageways,turnLanes,southPaths,southRamps} from './southLayout'
import {beam,canopy,directions,type Blocks} from './coachBlocks'

// The nautical outline and carriageways are shared with southCoast. These
// contours are a cut-and-fill design, not surveyed terrain elevations.
// Raster distance includes pedestrian routes and both terminal turn tracks.
const x0=2240,z0=-1792,step=4,nx=625,nz=577
const size=nx*nz
function distances(paths:Point[][]){
  const f=new Float32Array(size).fill(9999)
  for(const path of paths)for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/2)
    for(let k=0;k<=n;k++){
      const i=Math.round((a.x+(b.x-a.x)*k/n-x0)/step),l=Math.round((a.z+(b.z-a.z)*k/n-z0)/step)
      if(i>0&&i<nx-1&&l>0&&l<nz-1)f[i+nx*l]=0
    }
  }
  const d=step*Math.SQRT2
  for(let i=nx+1;i<size;i++)f[i]=Math.min(f[i],f[i-1]+step,f[i-nx]+step,f[i-nx-1]+d,f[i-nx+1]+d)
  for(let i=size-nx-2;i>=0;i--)f[i]=Math.min(f[i],f[i+1]+step,f[i+nx]+step,f[i+nx+1]+d,f[i+nx-1]+d)
  return f
}

function relief(){
  const streets=distances([...carriageways,...turnLanes,...southPaths,...southRamps])
  const ring=shore.map(([x,z])=>({x,z}))
  const tide=distances([[...ring,ring[0]]])
  const y=new Float32Array(size).fill(-1.3)
  for(let j=0;j<nz;j++){
    const z=z0+j*step
    const shoreX:number[]=[]
    for(let i=0;i<shore.length;i++){
      const a=shore[i],b=shore[(i+1)%shore.length]
      if((z>a[1])!==(z>b[1]))shoreX.push(a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]))
    }
    shoreX.sort((a,b)=>a-b)
    for(let l=0;l<shoreX.length;l+=2){
      for(let i=Math.max(0,Math.ceil((shoreX[l]-x0)/step));i<nx&&x0+step*i<=shoreX[l+1];i++){
        const t=i+j*nx,x=x0+step*i,r=streets[t]
        if(r>151)continue
        const grade=southHeight(x,z,0)
        // Preserve the flat yards under the original stations, market and sand.
        const reserve=x<2665&&z>50||x>4140&&z> -1388&&z< -1173||
          x>2748&&x<2894&&z< -321&&z> -492||x>3096&&x<3242&&z< -630&&z> -783
        const scale=reserve?.022:.456+.078*Math.sin(x*.117+z*.016)+.129*Math.sin(x*.052-z*.073)
        const shoreLimit=tide[t]===0?0:Math.min(1,tide[t]/24)
        const rise=scale*Math.max(0,Math.min(83,r-14))*shoreLimit
        y[t]=tide[t]===0?-.431:grade-.292+rise
      }
    }
  }
  const sample=(x:number,z:number)=>{
    const u=(x-x0)/step,v=(z-z0)/step,i=Math.floor(u),j=Math.floor(v),t=i+j*nx
    const a=u-i,b=v-j
    return (y[t]*(1-a)+y[t+1]*a)*(1-b)+(y[t+nx]*(1-a)+y[t+nx+1]*a)*b
  }
  return {streets,tide,y,sample}
}

export function slope(blocks:Blocks){
  const {streets,tide,y,sample}=relief()
  const stone=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
  const tones=['#78874d','#546c3c','#405d3a','#7c8362','#797362'].map(c=>new T.Color(c))
  const w=24
  for(let l=0;l<nz-1;l+=w)for(let k=0;k<nx-1;k+=w){
    const b=k+l*nx
    if(streets[b+(1+nx)*w/2]>222)continue
    const vertices:number[]=[],colour:number[]=[],tri:number[]=[]
    for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
      const t=b+j*nx+i,x=x0+(k+i)*step,z=z0+(l+j)*step
      const h=y[t],e=streets[t],v=j*(w+1)+i
      vertices.push(x,h,z)
      const cliff=i&&Math.abs(h-y[t-1])>3.27||j&&Math.abs(h-y[t-nx])>3.27
      const shade=Math.sin(x*.061+z*.13)*.079+Math.cos(z*.343-x*.214)*.042+1
      const color=tones[cliff?4:tide[t]<10?3:e<25?0:e<48?1:2]
      colour.push(color.r*shade,color.g*shade,color.b*shade)
      if(i&&j&&Math.max(h,y[t-1],y[t-nx],y[t-nx-1])>-.17){
        tri.push(v-w-2,v-1,v,v,v-w-1,v-w-2)
      }
      if(i===w||j===w||h<1.24||e<17||e>105||tide[t]<8)continue
      const rng=(Math.imul(t^813273,15485863)>>>0)%673
      if(rng>136)continue
      const p={x,z,y:h-.877}
      canopy(blocks.at('South · vegetation',x,z,96),p,3.51+rng%21*.181,rng,rng%3===0)
    }
    if(!tri.length)continue
    const mesh=new T.BufferGeometry()
    mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(colour,3))
    mesh.setIndex(tri)
    mesh.computeVertexNormals()
    const hillside=new T.Mesh(mesh,stone)
    hillside.receiveShadow=true
    blocks.at('South · contours',x0+k*step,z0+l*step,96).root.add(hillside)
  }
  // Stone bench, verge drain and anchor bands on the landward cut face.
  for(const [idx,path] of carriageways.entries()) {
    if(![1,2,3,5,7,10,12].includes(idx))continue
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],m=blocks.at('South · cuts',a.x,a.z)
      for(const d of directions){
        const side=(u:number)=>{
          const p=local(a,0,u*d),q=local(b,0,u*d)
          return [{...p,y:southHeight(p.x,p.z,0)},{...q,y:southHeight(q.x,q.z,0)}] as const
        }
        const [p,q]=side(6.145)
        // Skip the noses of splits. Keep an unobstructed shoulder where
        // another carriageway, loading platform or public path approaches.
        if(j<7||j>path.length-8||!clear(p,idx,5.94)||!clear(q,idx,5.94))continue
        beam(m,p,q,'#abac9d',.244,.217,.059)
        if(j%4===0)beam(m,p,q,'#444e46',.138,.018,.176)
        if(idx>=3&&idx<=7&&d>0)continue
        const [r,s]=side(8.29)
        if(!clear(r,idx,9.61)||!clear(s,idx,9.61))continue
        const hh=1.94+.287*Math.sin(idx+j*.19)
        beam(m,r,s,'#717265',.524,hh,hh*.5-.24)
        beam(m,r,s,'#a79f8e',.613,.184,hh-.167)
        if(j%2===0){
          m.box('#5c6055',r.x,r.y+.9,r.z,.556,2.24,.554,0,a.yaw)
          const v=local(a,0,d*7.969)
          m.box('#383f3d',v.x,r.y+.498,v.z,.197,.176,.065,0,a.yaw)
        }
      }
    }
  }
  return sample
}

const tracks=[...carriageways,...turnLanes,...southPaths,...southRamps]
function clear(p:Point,own:number,r:number){
  for(let k=0;k<tracks.length;k++){
    if(k===own)continue
    const line=tracks[k]
    for(let j=1;j<line.length;j++){
      const a=line[j-1],b=line[j]
      if(p.x<Math.min(a.x,b.x)-r||p.x>Math.max(a.x,b.x)+r||p.z<Math.min(a.z,b.z)-r||p.z>Math.max(a.z,b.z)+r)continue
      const u=b.x-a.x,v=b.z-a.z,x=p.x-a.x,z=p.z-a.z
      const t=Math.max(0,Math.min(1,(x*u+z*v)/(u*u+v*v)))
      if((x-t*u)**2+(z-t*v)**2<r*r)return false
    }
  }
  return true
}
