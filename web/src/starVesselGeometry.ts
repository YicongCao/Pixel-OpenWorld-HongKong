import * as T from 'three'

// Small static parts are batched in the frame of the part that moves or
// disappears together. Use indexed geometry, rather than one mesh per rivet.
const unit = new T.BoxGeometry()
const cylinder = new T.CylinderGeometry(.5,.5,1,10)
const ring = new T.TorusGeometry(.405,.095,6,20)
const axis = new T.Vector3(0,1,0)
const delta = new T.Vector3(), point = new T.Vector3(), normal = new T.Vector3()
const rotation = new T.Quaternion(), euler = new T.Euler(), tint = new T.Color()

export class Pieces {
  private points:number[]=[]
  private normals:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]

  add(c:number,shape:T.BufferGeometry,x:number,y:number,z:number,w=1,h=1,d=1,
    pitch=0,yaw=0,roll=0,q=rotation.setFromEuler(euler.set(pitch,yaw,roll,'YXZ'))){
    const {position:p,normal:n}=shape.attributes,base=this.points.length/3
    tint.setHex(c)
    for(let i=0;i<p.count;i++){
      point.set(p.getX(i)*w,p.getY(i)*h,p.getZ(i)*d).applyQuaternion(q)
      normal.set(n.getX(i)/w,n.getY(i)/h,n.getZ(i)/d).normalize().applyQuaternion(q)
      this.points.push(x+point.x,y+point.y,z+point.z)
      this.normals.push(normal.x,normal.y,normal.z)
      this.colors.push(tint.r,tint.g,tint.b)
    }
    const ix=shape.index
    if(ix)for(const i of ix.array)this.indices.push(base+i)
    else for(let i=0;i<p.count;i++)this.indices.push(base+i)
  }
  box(c:number,x:number,y:number,z:number,w:number,h:number,d:number,yaw=0,pitch=0,roll=0){
    this.add(c,unit,x,y,z,w,h,d,pitch,yaw,roll)
  }
  rod(c:number,diameter:number,x:number,y:number,z:number,ex:number,ey:number,ez:number){
    delta.set(ex-x,ey-y,ez-z)
    const span=delta.length()
    if(span<1e-6)return
    this.add(c,cylinder,(x+ex)/2,(y+ey)/2,(z+ez)/2,diameter,span,diameter,0,0,0,
      rotation.setFromUnitVectors(axis,delta.normalize()))
  }
  ring(c:number,x:number,y:number,z:number,size:number,yaw=0,pitch=0){
    this.add(c,ring,x,y,z,size,size,size,pitch,yaw)
  }
  // Four corners in anticlockwise order seen from outside the hull.
  quad(c:number,a:number[],b:number[],d:number[],e:number[]){
    const i=this.points.length/3
    normal.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    delta.set(e[0]-a[0],e[1]-a[1],e[2]-a[2])
    normal.cross(delta).normalize()
    tint.setHex(c)
    for(const p of [a,b,d,e]){
      this.points.push(...p)
      this.normals.push(normal.x,normal.y,normal.z)
      this.colors.push(tint.r,tint.g,tint.b)
    }
    this.indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  geometry(){
    const g=new T.BufferGeometry()
    for(const [id,values] of [['position',this.points],['normal',this.normals],['color',this.colors]] as const)
      g.setAttribute(id,new T.Float32BufferAttribute(values,3))
    g.setIndex(this.indices)
    return g
  }
  finish(group:T.Object3D,name:string,material:T.Material){
    const m=new T.Mesh(this.geometry(),material)
    m.name=name
    m.castShadow=!material.transparent && material.type!=='MeshBasicMaterial'
    m.receiveShadow=true
    group.add(m)
    return m
  }
}

export function batch(g:T.BufferGeometry,m:T.Material,group:T.Object3D,name:string,places:T.Matrix4[]){
  const mesh = new T.InstancedMesh(g,m,places.length)
  places.forEach((p,i)=>mesh.setMatrixAt(i,p))
  mesh.name=name
  mesh.receiveShadow=true
  group.add(mesh)
  return mesh
}
