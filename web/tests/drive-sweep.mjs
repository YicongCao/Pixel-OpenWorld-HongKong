import {Box3,Euler,Matrix4,Ray,Triangle,Vector3} from 'three'

// Index just the vehicle's sampled poses. A 12 km background sea plane
// or mountain range must not allocate millions of empty triangle buckets.
export function driveSweep(samples,body) {
  const bins=new Map(),hits=new Map(),supported=new Set()
  const world=new Box3(),matrix=new Matrix4(),tri=new Triangle(),check=new Triangle()
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
  function cells(bounds,visit){
    for(let i=Math.floor(bounds.min.x/15);i<=Math.floor(bounds.max.x/15);i++)
      for(let j=Math.floor(bounds.min.z/15);j<=Math.floor(bounds.max.z/15);j++)visit(i*2000+j)
  }
  const points=samples.map(({x,y,z,pitch=0,yaw,s})=>{
    const place=new Matrix4().makeRotationFromEuler(new Euler(0,yaw,pitch,'YXZ')).setPosition(x,y,z)
    const bounds=body.clone().applyMatrix4(place)
    bounds.min.y-=.65
    const test={x,y,z,s,bounds,local:place.invert(),checked:-1}
    cells(bounds,k=>{
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(test)
    })
    return test
  })
  let counter=0
  function overlaps(b){
    if(b.max.x-b.min.x>45||b.max.z-b.min.z>45)return true
    let yes=false
    cells(b,k=>{if(!yes&&bins.get(k)?.some(t=>t.bounds.intersectsBox(b)))yes=true})
    return yes
  }
  function test(mesh){
    if(!mesh.isMesh||!mesh.material.depthWrite)return
    const g=mesh.geometry,positions=g.attributes.position,index=g.index
    g.computeBoundingBox()
    const each=mesh.isInstancedMesh?mesh.count:1
    for(let i=0;i<each;i++){
      matrix.identity()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      world.copy(g.boundingBox).applyMatrix4(matrix)
      if(!overlaps(world))continue
      const group=mesh.parent.name||mesh.parent.parent?.name||mesh.name
      const t=[tri.a,tri.b,tri.c]
      for(let j=0;j<(index?.count??positions.count);j+=3){
        for(let k=0;k<3;k++)t[k].fromBufferAttribute(positions,index?index.getX(j+k):j+k).applyMatrix4(matrix)
        world.setFromPoints(t)
        counter++
        cells(world,key=>{
          const row=bins.get(key)
          if(!row)return
          for(const p of row){
            if(p.checked===counter||!world.intersectsBox(p.bounds))continue
            p.checked=counter
            if(!supported.has(p.s)){
              ray.origin.set(p.x,p.y+.15,p.z)
              if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,hit)&&Math.abs(p.y-hit.y)<.122)supported.add(p.s)
            }
            if(hits.has(group)&&hits.get(group).has(p.s))continue
            check.copy(tri)
            check.a.applyMatrix4(p.local);check.b.applyMatrix4(p.local);check.c.applyMatrix4(p.local)
            if(!body.intersectsTriangle(check))continue
            if(!hits.has(group))hits.set(group,new Map())
            hits.get(group).set(p.s,world.min.toArray().map(x=>Math.round(x*100)/100))
          }
        })
      }
    }
  }
  function violations(){
    const results=[]
    for(const [name,locations] of hits) {
      const stops=[...locations.keys()].sort((a,b)=>a-b)
      results.push([name,stops.length,stops[0],stops.at(-1),locations.get(stops[0])])
    }
    const air=points.map(p=>p.s).filter(s=>!supported.has(s))
    if(air.length)results.push(['no support',air.length,air.slice(0,5),air.at(-1)])
    return results
  }
  return {test,violations}
}
