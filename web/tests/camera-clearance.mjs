import { Raycaster, Vector3 } from 'three'
import { gap } from '../src/road.ts'
import { build } from './road-clearance.mjs'

// Build once with the same texture shims as the geometry survey. The creator
// returns the frame update (position, yaw) so dynamic cutaways are applied
// before the ray is cast. A skipped node excludes its entire subtree.
export async function cameraClearance(create, {skip=()=>false}={}) {
  let update
  const scene=await build(async (group,art)=>{ update=await create(group,art) })
  const camera=new Vector3(), hero=new Vector3(), dir=new Vector3()
  const ray=new Raycaster(), hits=[], meshes=[]
  function visit(obj) {
    if (!obj.visible || skip(obj)) return
    if (obj.isMesh && !obj.material.transparent && obj.material.visible) meshes.push(obj)
    for (const child of obj.children) visit(child)
  }

  // Mirror the settled street camera in view.ts. Input paths are polylines
  // with optional heights. Orbit and pitch are radians, distances game units.
  return (paths,yawFn,{stride=.8,distance=30,rise=2.65,orbit=0,height=1.05,pitch=25*Math.PI/180}={})=>{
    if(!(stride>0&&Number.isFinite(stride)))throw new RangeError('camera stride')
    const reach=distance*Math.cos(pitch),up=rise+distance*Math.sin(pitch)
    const blocked=[]
    for(const [path,nodes] of paths.entries()) {
      for(const [edge,a] of nodes.entries()){
        const b=nodes[edge+1]
        const from=a.y??.22,to=b?.y??.22
        const steps=b?Math.max(1,Math.ceil(Math.hypot(gap(a,b),to-from)/stride)):1
        for(let j=0;j<steps;j++) {
          const t=j/steps
          const p=b?{x:a.x+t*(b.x-a.x),y:from+t*(to-from),z:a.z+t*(b.z-a.z)}:{x:a.x,y:from,z:a.z}
          const angle=yawFn(p)+orbit
          if(!Number.isFinite(angle+p.x+p.y+p.z))throw new RangeError('camera pose at '+JSON.stringify(p))
          update?.(p,angle)
          scene.updateMatrixWorld(true)
          camera.set(p.x+Math.sin(angle)*reach,p.y+up,p.z+Math.cos(angle)*reach)
          hero.set(p.x,p.y+height,p.z)
          ray.set(camera,dir.subVectors(hero,camera).normalize())
          ray.far=hero.distanceTo(camera)-.25
          hits.length=meshes.length=0
          visit(scene)
          ray.intersectObjects(meshes,false,hits)
          if(!hits.length)continue
          const {object,point}=hits[0]
          let node=object
          while(node.parent&&!node.name)node=node.parent
          blocked.push({name:node.name||object.type,p,hit:{x:point.x,y:point.y,z:point.z},angle,path,edge})
        }
      }
    }
    return blocked
  }
}
