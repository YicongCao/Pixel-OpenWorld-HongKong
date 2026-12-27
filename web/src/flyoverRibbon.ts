import * as T from 'three'
import { paint,repeated,seeded } from './art'
import type {Point} from './road'

type Sample={s:number,y:number,at:(v:number)=>Point}
const palette=new Map<string,T.Color>()
export function tarmac(){
  const rand=seeded(803),map=paint(256,256,c=>{
    const pixels=c.createImageData(256,256)
    for(let i=0;i<pixels.data.length;i+=4){
      const v=Math.round(213+rand()*42)
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v
      pixels.data[i+3]=255
    }
    c.putImageData(pixels,0,0)
    for(let i=0;i<420;i++){
      c.fillStyle=i%2?'#31324120':'#dee4e41b'
      c.fillRect(rand()*256,rand()*256,2+rand()*7,1+rand())
    }
  })
  return new T.MeshLambertMaterial({map:repeated(map,.1875,.1875),vertexColors:true,side:T.DoubleSide})
}

// One indexed surface per terrain cell. Adjacent segments share the exact
// cross-section at each joint, including the outside of a hairpin bend.
export function strip(){
  const xyz:number[]=[],uv:number[]=[],rgb:number[]=[],face:number[]=[]
  function point(a:Sample,x:number,h:number,c:T.Color){
    const p=a.at(x)
    xyz.push(p.x,a.y+h,p.z)
    uv.push(a.s,x)
    rgb.push(c.r,c.g,c.b)
  }
  function section(a:Sample,b:Sample){
    return (c:string,l:number,r:number,h=0,bl=l,br=r,k=h)=>{
      if(!palette.has(c))palette.set(c,new T.Color(c))
      const col=palette.get(c)!
      const index=xyz.length/3
      point(a,l,h,col);point(a,r,k,col)
      point(b,bl,h,col);point(b,br,k,col)
      face.push(index,index+1,index+2,index+2,index+1,index+3)
    }
  }
  function mount(scene:T.Group,material:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(face)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,material)
    mesh.receiveShadow=true
    scene.add(mesh)
  }
  return {section,mount}
}
