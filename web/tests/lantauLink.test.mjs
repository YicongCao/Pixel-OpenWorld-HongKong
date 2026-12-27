import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Euler, Matrix4, Raycaster, Triangle, Vector3 } from 'three'
import { build } from './road-clearance.mjs'
import { flyoverAt } from '../src/flyoverLayout.ts'
import { local, gap } from '../src/road.ts'
import { north, yi, ma, lantau, tang } from '../src/lantauLinkCoast.ts'

async function link() {
  let update
  const scene=await build(async(scene,art)=>{
    const { lantauLink }=await import('../src/lantauLink.ts')
    update=lantauLink(scene,art)
  })
  return {scene,update}
}

// The elevated corridor is above the normal street-test height range. Index
// the two carriageways instead of indexing kilometres of land and water.
function corridor(first=7020,last=9650,width=11.545,height=5.414,tracks=[0]){
  const probes=new Map()
  const body=new Box3(new Vector3(-.571,.043,-width),new Vector3(.571,height,width))
  function cells(b,visit){
    for(let x=Math.floor(b.min.x/18);x<=Math.floor(b.max.x/18);x++)
      for(let z=Math.floor(b.min.z/18);z<=Math.floor(b.max.z/18);z++)visit(x*1000+z)
  }
  for(const offset of tracks)for(let s=first;s<=last;s++){
    const a=flyoverAt(s-.55),b=flyoverAt(s+.55),p=flyoverAt(s),q=local(p,0,5.49+offset)
    const pitch=Math.atan2(b.y-a.y,gap(a,b))
    const pose=new Matrix4().makeRotationFromEuler(new Euler(0,p.yaw,pitch,'YXZ')).setPosition(q.x,p.y,q.z)
    const bounds=body.clone().applyMatrix4(pose)
    const probe={bounds,local:pose.invert(),s}
    cells(bounds,k=>{
      if(!probes.has(k))probes.set(k,[])
      probes.get(k).push(probe)
    })
  }
  const matrix=new Matrix4(),world=new Box3(),t=new Triangle(),tri=new Triangle(),aabb=new Box3()
  return mesh=>{
    if(!mesh.isMesh||!mesh.material.depthWrite)return
    const g=mesh.geometry,attr=g.attributes.position,ids=g.index
    g.computeBoundingBox()
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      matrix.identity()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      assert.ok(matrix.elements.every(Number.isFinite)&&matrix.determinant()>0,mesh.parent.name)
      world.copy(g.boundingBox).applyMatrix4(matrix)
      let near=false
      cells(world,k=>{if(!near)near=probes.get(k)?.some(p=>p.bounds.intersectsBox(world))})
      if(!near)continue
      for(let j=0;j<(ids?.count??attr.count);j+=3){
        t.setFromAttributeAndIndices(attr,...[j,j+1,j+2].map(h=>ids?.getX(h)??h))
        for(const v of [t.a,t.b,t.c])v.applyMatrix4(matrix)
        aabb.setFromPoints([t.a,t.b,t.c])
        cells(aabb,k=>{
          for(const p of probes.get(k)??[]){
            if(!p.bounds.intersectsBox(aabb))continue
            tri.copy(t)
            for(const v of [tri.a,tri.b,tri.c])v.applyMatrix4(p.local)
            if(body.intersectsTriangle(tri))assert.fail(mesh.parent.name+' enters carriageway at s='+p.s)
          }
        })
      }
    }
  }
}

test('Lantau Link · six lanes, grade and 41.5 cm side clearance over both bridges',async()=>{
  const {scene}=await link()
  for(const s of [7414.6,7599.3,8130.9,8751.7]){
    const tower=scene.getObjectByName('Link · '+(s<7700?'Kap Shui Mun':'Tsing Ma')+' tower '+s)
    assert.ok(gap(tower.position,local(flyoverAt(s),0,5.49))<.01)
    assert.equal(tower.position.y,31)
  }
  scene.traverse(corridor())
})

test('Lantau Link · vessels stay off the mapped shores without jumping at loop seams',async()=>{
  const {scene,update}=await link()
  const edges=[north,yi,ma,lantau,tang].flatMap(ring=>ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length]
    return {x,z,dx:a-x,dz:b-z}
  }))
  for(const [name,s,radius] of [['coaster',8345,32],['ferry',7500,16],['tug',8570,11]]){
    const ship=scene.getObjectByName('Link · '+name),p=flyoverAt(s)
    const prev=ship.position.clone()
    for(let t=0;t<750;t+=.5){
      update(p,p.yaw,t,t<350?13:19,t>510)
      assert.ok(ship.visible&&Math.abs(ship.position.y+4)<.3)
      if(t)assert.ok(ship.position.distanceTo(prev)<3.2,name+' jumps at '+t)
      prev.copy(ship.position)
      for(const {x,z,dx,dz} of edges){
        const u=prev.x-x,v=prev.z-z
        const f=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz)))
        if(Math.hypot(u-f*dx,v-f*dz)<radius)assert.fail(name+' too close to shore at '+t)
      }
    }
  }
  update({x:0,z:0},0,0,14,false)
  assert.equal(scene.getObjectByName('Lantau Link · 青嶼幹線').visible,false)
})

test('Cheung Tsing · 5.5 m clear in both tubes, including portal signals and the cut through Tsing Yi',async()=>{
  let update
  const scene=await build(async(scene,art)=>{
    const { lantauLink }=await import('../src/lantauLink.ts')
    const { cheungTsing }=await import('../src/cheungTsing.ts')
    const link=lantauLink(scene,art),tube=cheungTsing(scene,art)
    update=(p,yaw,follow)=>{
      link(p,yaw,121,14,false)
      tube(p,yaw,121,14,false,follow)
    }
  })
  scene.traverse(corridor(9645,10510,5.16,5.5,[-5.49,5.49]))
  const ray=new Raycaster(),point=new Vector3(),dir=new Vector3()
  for(const s of [9713,9732,9880,10021,10145,10348,10443]){
    const p=flyoverAt(s)
    for(const orbit of [0,-.61,.61,Math.PI]){
      const yaw=p.yaw+orbit
      update(p,yaw,true)
      // Tracking camera must see the coach through the section cut.
      dir.set(Math.sin(yaw),.4663,Math.cos(yaw)).normalize()
      point.set(p.x,p.y+3,p.z)
      ray.set(point,dir)
      ray.far=25
      scene.traverseVisible(o=>{
        if(o.isMesh)assert(!ray.intersectObject(o,false).length,o.parent.name+' blocks bus at '+s)
      })
    }
  }
  const p=flyoverAt(10021)
  update(p,p.yaw-Math.PI/2,false)
  ray.set(point.set(p.x,p.y+3,p.z),dir.set(0,1,0))
  const cover=[]
  scene.traverseVisible(o=>{if(o.isMesh)ray.intersectObject(o,false,cover)})
  assert(cover.some(hit=>hit.object.parent.name.includes('roof')&&hit.distance>2.5&&hit.distance<5))
})

test('all four towers keep the coach visible in follow mode and both shafts in the window view',async()=>{
  const {scene,update}=await link()
  const {flightPose}=await import('../src/flyoverService.ts')
  const ray=new Raycaster(),point=new Vector3(),dir=new Vector3()
  for(const s of [7414.6,7599.3,8130.9,8751.7]){
    const label='Link · '+(s<7700?'Kap Shui Mun':'Tsing Ma')+' tower '+s
    const near=scene.getObjectByName(label+' leg 1'),far=scene.getObjectByName(label+' leg -1')
    const beam=scene.getObjectByName(label)
    for(let offset=-22;offset<=22;offset+=.33){
      const bus=flightPose(s+offset)
      for(const orbit of [-Math.PI/9,0,Math.PI/9])for(const seat of [-4,4]){
        const yaw=bus.yaw+orbit
        const p=local(bus,seat,.85)
        update(p,yaw,100,15,false,true)
        assert(far.visible&&beam.visible)
        dir.set(Math.sin(yaw),.4663,Math.cos(yaw)).normalize()
        for(const x of [-4.83,0,4.83]){
          const side=local(bus,x,0)
          ray.set(point.set(side.x,bus.y+2.85,side.z),dir)
          ray.far=34
          for(const group of [near,far,beam])group.traverseVisible(o=>{
            if(o.isMesh)assert(!ray.intersectObject(o,false).length,group.name+' at '+offset+', '+orbit+', '+seat+', '+x)
          })
        }
      }
      update(bus,bus.yaw-Math.PI/2,100,15,false,false)
      assert(near.visible&&far.visible&&beam.visible)
    }
  }
})
