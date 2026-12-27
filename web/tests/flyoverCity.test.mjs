import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Box3, Matrix4, Ray, Raycaster, Triangle, Vector3 } from 'three'
import { build } from './road-clearance.mjs'
import { flyoverAt } from '../src/flyoverLayout.ts'
import { streetSection } from '../src/flyoverSection.ts'
import { flightCalls,flightPavements,flightPose,flightStops } from '../src/flyoverService.ts'
import { nathanCentre,nathanSlope,nathanYaw,nathanVisible } from '../src/nathanLayout.ts'
import { local } from '../src/road.ts'
import { seats } from '../src/journey.ts'
import { argylePaths,argyleYaw } from '../src/argyleLayout.ts'
import { mongKokPaths,mongKokYaw } from '../src/mongKokLayout.ts'
import city from '../../data/blocks/tst-canton-demo/flyover-city.json' with {type:'json'}

let update
const scene=await build(async(scene,art)=>{
  const {flyoverCity}=await import('../src/flyoverCity.ts')
  update=flyoverCity(scene,art)
})

test('A21 scenery uses the same projection, waterfront and stop sides as the bus',()=>{
  const file=readFileSync(new URL('../../data/blocks/tst-canton-demo/airport-bus.json',import.meta.url))
  assert.equal(city.source.routeSha256,createHash('sha256').update(file).digest('hex'))
  assert.equal(city.source.osmSha256,JSON.parse(file).source.osmSha256)
  assert.ok(city.buildings.length>900&&city.peaks.length>=18&&city.land.length===3)
  for(const [id,s,side] of [[232252505,12915,-1],[102240442,12874,1],[1021169189,13105,-1],[30658239,14085,-1]]) {
    const [projection,points]=city.detailed[id],p=flyoverAt(projection)
    assert.ok(Math.abs(projection-s)<25)
    assert.ok(points.every(([x,z])=>side*((x-p.x)*Math.sin(p.yaw)+(z-p.z)*Math.cos(p.yaw))>1))
  }
})

// Index the actual transformed geometry, including rotated instances, only in
// cells visited by this route. Deck support and traffic belong to the road test.
function geometry(){
  const grid=new Map(),box=new Box3(),matrix=new Matrix4(),triangle=new Triangle()
  const visit=(b,fn)=>{
    for(let x=Math.floor(b.min.x/20);x<=Math.floor(b.max.x/20);x++)
      for(let z=Math.floor(b.min.z/20);z<=Math.floor(b.max.z/20);z++)fn(x*1000+z)
  }
  const include=({x,z})=>{
    box.min.set(x-38,0,z-38);box.max.set(x+38,0,z+38)
    visit(box,key=>grid.set(key,[]))
  }
  for(let s=10445;s<=flightCalls.at(-1);s+=6)include(flyoverAt(s))
  for(const path of [...argylePaths,...mongKokPaths])for(const node of path)include(node)
  scene.updateMatrixWorld(true)
  scene.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry
    g.computeBoundingBox()
    for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){
      matrix.identity()
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
      matrix.premultiply(mesh.matrixWorld)
      const name=mesh.parent.name||mesh.name
      assert.ok(matrix.elements.every(Number.isFinite)&&matrix.determinant()>0,name)
      box.copy(g.boundingBox).applyMatrix4(matrix)
      assert.ok([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),name)
      if(box.max.y<.232||box.min.y>34)continue
      let active=false
      visit(box,k=>{if(grid.has(k))active=true})
      if(!active)continue
      let root=mesh.parent
      while(root.parent&&root.parent.name!=='A21 · Kowloon')root=root.parent
      for(let j=0;j<(g.index?.count??g.attributes.position.count);j+=3){
        triangle.setFromAttributeAndIndices(g.attributes.position,...[j,j+1,j+2].map(k=>g.index?.getX(k)??k))
        const {a,b,c}=triangle
        a.applyMatrix4(matrix);b.applyMatrix4(matrix);c.applyMatrix4(matrix)
        const bounds=new Box3().setFromPoints([a,b,c])
        if(bounds.max.y<.232||bounds.min.y>34)continue
        const item={tri:triangle.clone(),bounds,root,name}
        visit(bounds,k=>grid.get(k)?.push(item))
      }
    }
  })
  return (b,fn)=>visit(b,k=>{for(const item of grid.get(k)??[])if(b.intersectsBox(item.bounds))fn(item)})
}

test('A21 all lanes, bus envelope and pavements clear through hand-off to Nathan Road',()=>{
  const query=geometry(),test=new Triangle(),box=new Box3(),world=new Matrix4(),bounds=new Box3()
  const hits=new Map()
  function check(s,{x,y,z,yaw},near,far,half=.45,height=6.5){
    world.makeRotationY(yaw).setPosition(x,y,z)
    box.min.set(-half,.235,near);box.max.set(half,height,far)
    bounds.copy(box).applyMatrix4(world);world.invert()
    query(bounds,item=>{
      const lab=item.name+' '+Math.floor(s/60)
      if(hits.has(lab))return
      test.copy(item.tri)
      for(const q of [test.a,test.b,test.c])q.applyMatrix4(world)
      if(box.intersectsTriangle(test))hits.set(lab,[item.name,s,item.bounds.min.toArray().map(Math.round)])
    })
  }
  for(let s=10445;s<=14302;s+=.75){
    const p=streetSection(s)
    if(s<14100)check(s,flyoverAt(s),s<12600?p.left:-7.6,s<12600?p.right:14.5)
    else check(s,p,p.left-p.paving,p.right+4.04)
    check(s,flightPose(s),-1.275,1.275,6,4.55)
  }
  for(let x=-1152;x<=-1000;x+=.75)
    check(x,{x,z:nathanCentre(x),yaw:-Math.atan(nathanSlope(x)),y:0},-10,10)
  assert.deepEqual([...hits.values()],[])
})

test('A21 external camera at the kerb and both ±20° bearings retains the upper deck',()=>{
  const query=geometry(),ray=new Ray(),hit=new Vector3(),end=new Vector3(),bounds=new Box3(),hits=new Map()
  for(let s=10445;s<=flightCalls.at(-1);s+=3){
    const p=flightPose(s)
    for(const turn of [-1,0,1])for(const seat of seats){
      const yaw=p.yaw+turn*Math.PI/9
      update({...local(p,seat.x,seat.z),y:p.y+2.91},yaw,10,11,0,true)
      ray.origin.set(p.x,p.y+2.45,p.z)
      ray.direction.set(Math.sin(yaw),Math.tan(25*Math.PI/180),Math.cos(yaw)).normalize()
      bounds.setFromPoints([ray.origin,ray.at(28,end)])
      query(bounds,item=>{
        const {a,b,c}=item.tri
        const lab=item.name+' '+Math.floor(s/100)
        if(item.root.visible&&!hits.has(lab)&&ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<28)
          hits.set(lab,[item.name,s,turn,hit.toArray().map(Math.round)])
      })
    }
  }
  assert.deepEqual([...hits.values()],[])
})

test('Nathan Road west returns do not swallow the A21 camera at Bank Centre',async()=>{
  const street=await build(async(scene,art)=>(await import('../src/nathan.ts')).nathan(scene,art))
  const camera=new Raycaster(),a=new Vector3(),dir=new Vector3()
  camera.far=28
  const walls=street.children.filter(obj=>+obj.name.split(' · ')[2]<-860)
  for(let s=14314;s<=flightCalls.at(-1);s+=1.5){
    const bus=flightPose(s)
    a.set(bus.x,bus.y+2.45,bus.z)
    for(const turn of [-1,0,1]){
      const yaw=bus.yaw+turn*Math.PI/9
      camera.set(a,dir.set(Math.sin(yaw),Math.tan(25*Math.PI/180),Math.cos(yaw)).normalize())
      const active=walls.filter(obj=>seats.some(({x,z})=>{
        const q=local(bus,x,z)
        return nathanVisible(obj.name,q.x,q.z,yaw)
      }))
      const hit=camera.intersectObjects(active,true)[0]
      assert.ok(!hit,hit?.object.parent.name+' at '+s)
    }
  }
})

test('A21 stop approaches, D3 and E2 retain a clear view of the hat',()=>{
  const query=geometry(),ray=new Ray(),hit=new Vector3(),end=new Vector3(),bounds=new Box3(),hits=new Map()
  const paths=[...flightPavements.slice(3,7),...argylePaths,...mongKokPaths]
  for(const [index,path] of paths.entries())for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.78)
    for(let j=0;j<=n;j++){
      const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,y:.22}
      const angle=index<4?flightStops[index+3].yaw:argyleYaw(p)??mongKokYaw(p)??nathanYaw(p.x,p.z)
      for(const turn of [-1,0,1]){
        const yaw=angle+turn*Math.PI/9
        update(p,yaw,10,11,0,true)
        for(const [distance,rise] of [[27,2.65],[20,1.62],[36,3]]){
          const d=distance*Math.cos(25*Math.PI/180),y=rise+distance*Math.sin(25*Math.PI/180)
          ray.origin.set(p.x,.22+1.56,p.z)
          ray.direction.set(Math.sin(yaw)*d,y-1.56,Math.cos(yaw)*d)
          const length=ray.direction.length()
          ray.direction.normalize()
          bounds.setFromPoints([ray.origin,ray.at(length,end)])
          query(bounds,item=>{
            const {a,b,c}=item.tri
            if(item.root.visible&&!hits.has(item.name)&&ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<length)
              hits.set(item.name,[item.name,index,turn,distance,hit.toArray().map(Math.round)])
          })
        }
      }
    }
  }
  assert.deepEqual([...hits.values()],[])
})

test('Quay hoists, crew, rain covers and games respond to location and time',()=>{
  const obj=name=>scene.getObjectByName('A21 · '+name)
  update(flightPose(11380),0,1,12,0)
  const crane=obj('suspended load'),boat=obj('tug')
  const load=crane.position.clone(),vessel=boat.position.clone()
  update(flightPose(11380),0,6,12,0)
  assert.ok(load.distanceTo(crane.position)>1&&vessel.distanceTo(boat.position)>1)
  assert.ok(boat.position.y< -3.7&&boat.position.y> -4.2)
  const truck=obj('receiving trolley')
  update(flightPose(12885),0,12,9,0)
  assert.ok(truck.visible)
  update(flightPose(12885),0,12,22,0)
  assert.ok(!truck.visible)
  for(const wet of [false,true]){
    update({x:-1368,z:175,y:.22},0,23,17,wet)
    assert.equal(obj('kickabout').visible,!wet)
    for(const turn of [-1,0,1]){
      const p=flightPavements[6][1]
      update({...p,y:.22},flightStops[6].yaw+turn*Math.PI/9,27,18,wet,true)
      assert.ok(obj('Nathan · Argyle Centre').visible)
      const crowd=obj('pedestrians · Argyle Centre')
      assert.ok(crowd.visible)
      assert.equal(crowd.children.some(o=>o.name==='umbrella'&&o.visible),wet)
    }
  }
})
