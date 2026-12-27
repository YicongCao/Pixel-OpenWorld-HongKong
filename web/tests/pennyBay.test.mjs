import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Box3, Euler, Matrix4, Ray, Triangle, Vector3 } from 'three'
import { build } from './road-clearance.mjs'
import { local, gap } from '../src/road.ts'
import { seats } from '../src/journey.ts'
import { bbiWest, bbiEast } from '../src/lantauBBILayout.ts'
import { resortPoint } from '../src/resortDriveLayout.ts'
import { shuttleFootways } from '../src/resortDriveWalk.ts'
import { resortPaths, resortRamps, resortYaw } from '../src/resortLayout.ts'
import { inspirationIslet, shorelineGap, pennyWays, branchRail } from '../src/pennyBayLayout.ts'
import data from '../../data/blocks/tst-canton-demo/penny-bay.json' with {type:'json'}

const ranges=[[610,1650],[7372,8445]]
const poses=ranges.flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>({s:a+i,...resortPoint(a+i)})))
const paths=[...resortPaths,...resortRamps,...shuttleFootways].flatMap(path=>path.slice(1).flatMap((q,i)=>{
  const p=path[i],n=Math.ceil(gap(p,q))
  return Array.from({length:n+1},(_,j)=>({
    x:p.x+(q.x-p.x)*j/n,z:p.z+(q.z-p.z)*j/n,y:p.y+(q.y-p.y)*j/n
  }))
}))
let update
const scene=await build(async(scene,art)=>{
  const {pennyBay}=await import('../src/pennyBay.ts')
  const {lantauLink}=await import('../src/lantauLink.ts')
  const {flyoverShore}=await import('../src/flyoverShore.ts')
  const land=lantauLink(scene,art),shore=flyoverShore(scene,art)
  update=pennyBay(scene,art)
  for(const s of [680,1130,1440]){
    const p=resortPoint(s)
    for(const draw of [land,shore,update])draw(p,p.yaw,0,10,false)
  }
})

test('R8 · the lake, islet, branch line and three stacks follow the route survey',()=>{
  const file=readFileSync(new URL('../../data/blocks/tst-canton-demo/resort-bus.json',import.meta.url))
  assert.equal(data.source.routeSha256,createHash('sha256').update(file).digest('hex'))
  assert.equal(data.source.osmSha256,JSON.parse(file).source.osmSha256)
  for(const [x,z] of inspirationIslet)assert(shorelineGap(x,z)<0)
  assert.equal(pennyWays('stacks').length,3)
  assert.ok(branchRail.length>10)
})

// Index the actual transformed geometry, including rotated instances, only in
// cells visited by this route. Deck support and traffic belong to the road test.
function geometry(source=scene){
  const grid=new Map(),box=new Box3(),matrix=new Matrix4(),triangle=new Triangle()
  const visit=(b,fn)=>{
    for(let x=Math.floor(b.min.x/20);x<=Math.floor(b.max.x/20);x++)
      for(let z=Math.floor(b.min.z/20);z<=Math.floor(b.max.z/20);z++)fn(x*1000+z)
  }
  const include=({x,z})=>{
    box.min.set(x-38,0,z-38);box.max.set(x+38,0,z+38)
    visit(box,key=>grid.set(key,[]))
  }
  for(let j=0;j<poses.length;j+=8)include(poses[j])
  for(const p of [bbiEast,bbiWest,...paths])include(p)
  for(const [i,[x,z]] of branchRail.slice(1).entries()){
    const [u,v]=branchRail[i]
    for(let j=0;j<=5;j++)include({x:u+(x-u)*j/5,z:v+(z-v)*j/5})
  }
  source.updateMatrixWorld(true)
  source.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.material.depthWrite)return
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
      if(box.max.y< -3.3||box.min.y>34)continue
      let active=false
      visit(box,k=>{if(grid.has(k))active=true})
      if(!active)continue
      let root=mesh.parent
      while(root.parent&&root.parent!==source&&root.parent.name!=='R8 · Penny’s Bay')root=root.parent
      for(let j=0;j<(g.index?.count??g.attributes.position.count);j+=3){
        triangle.setFromAttributeAndIndices(g.attributes.position,...[j,j+1,j+2].map(k=>g.index?.getX(k)??k))
        const {a,b,c}=triangle
        a.applyMatrix4(matrix);b.applyMatrix4(matrix);c.applyMatrix4(matrix)
        const bounds=new Box3().setFromPoints([a,b,c])
        if(bounds.max.y< -3.3||bounds.min.y>34)continue
        const item={tri:triangle.clone(),bounds,root,name}
        visit(bounds,k=>grid.get(k)?.push(item))
      }
    }
  })
  return (b,fn)=>visit(b,k=>{for(const item of grid.get(k)??[])if(b.intersectsBox(item.bounds))fn(item)})
}

const query=geometry()

test('R8 · both grades and interchange terraces clear the shared terrain',()=>{
  const check=new Triangle(),box=new Box3(),world=new Matrix4(),bounds=new Box3()
  const hits=new Map()
  function sample({x,y,z,yaw,pitch=0,s='stop'}){
    world.makeRotationFromEuler(new Euler(0,yaw,pitch,'YXZ')).setPosition(x,y,z)
    bounds.copy(box).applyMatrix4(world);world.invert()
    query(bounds,item=>{
      const lab=item.name+' '+Math.floor(s/100)
      if(hits.has(lab))return
      check.copy(item.tri)
      for(const q of [check.a,check.b,check.c])q.applyMatrix4(world)
      if(box.intersectsTriangle(check))hits.set(lab,[item.name,s,item.bounds.min.toArray().map(n=>n.toFixed(2))])
    })
  }
  box.min.set(-.585,.04,-8);box.max.set(.585,5.31,8)
  for(const p of poses)sample(p)
  for(const [stop,a,b,v,w] of [[bbiWest,-22,43,-16.2,14],[bbiEast,-41,16,-17,0]]){
    box.min.set(a,-.15,v);box.max.set(b,5.44,w)
    sample({...stop,y:0})
  }
  box.min.set(-.57,.034,-.57);box.max.set(.57,2.34,.57)
  for(const p of paths)sample({...p,yaw:0,s:'footway'})
  assert.deepEqual([...hits.values()],[])
})

test('R8 · matched north and south relief at the lake skyline',()=>{
  for(const name of ['Lantau','North Lantau · 0']){
    const group=scene.getObjectByName('Link · '+name+' relief')
    const positions=group.children[0].geometry.attributes.position
    const border=[]
    for(let i=0;i<positions.count;i++)if(positions.getZ(i)===6065&&positions.getX(i)< -1880){
      const height=positions.getY(i)
      assert.ok(Math.abs(height+.39)<.001||height===-5,name+' seam at '+positions.getX(i))
      border.push(positions.getX(i))
    }
    assert.ok(border.length>30&&Math.max(...border)>-1950&&Math.min(...border)<-2839)
  }
})

test('R8 · all seats at ±20° and the lakeside walk keep the camera clear',()=>{
  const ray=new Ray(),hit=new Vector3(),end=new Vector3(),bounds=new Box3(),hits=new Map()
  const probe=(p,yaw,lift,distance,seat)=>{
    update(seat?{...local(p,seat.x,seat.z),y:p.y+2.91}:p,yaw,16,10,false,!!seat)
    ray.origin.set(p.x,p.y+lift,p.z)
    ray.direction.set(Math.sin(yaw),Math.tan(25*Math.PI/180),Math.cos(yaw)).normalize()
    bounds.setFromPoints([ray.origin,ray.at(distance,end)])
    query(bounds,item=>{
      const {a,b,c}=item.tri
      const lab=item.name+' '+Math.floor(p.s/100)
      if(item.root.visible&&!hits.has(lab)&&ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceTo(ray.origin)<distance)
        hits.set(lab,[item.name,p.s,yaw,hit.toArray().map(Math.round)])
    })
  }
  for(let j=0;j<poses.length;j+=3){
    const p=poses[j]
    for(const turn of [-1,0,1])for(const seat of seats)probe(p,p.yaw+turn*Math.PI/9,2.45,28,seat)
  }
  for(const p of paths)for(const turn of [-1,0,1])probe({...p,yaw:0,s:'on foot'},resortYaw(p)+turn*Math.PI/9,1.56,38)
  assert.deepEqual([...hits.values()],[])
})

test('R8 · four-car trains follow both directions of the open track under both decks',async()=>{
  const deck=geometry(await build(async root=>{
    const {resortDriveRoad}=await import('../src/resortDriveRoad.ts')
    resortDriveRoad(root)(resortPoint(1096),65)
  }))
  const group=scene.getObjectByName('Penny’s Bay · shuttle')
  assert.equal(group.children.length,4)
  const p=resortPoint(1096),box=new Box3(new Vector3(-5.1,.276,-.84),new Vector3(5.1,2.43,.84))
  const tri=new Triangle(),matrix=new Matrix4(),bounds=new Box3()
  const hits=new Map(),passes=new Set()
  for(let t=0;t<80;t+=.35){
    update(p,p.yaw,t,14,false)
    assert.ok(group.visible)
    for(const car of group.children){
      if(!car.visible)continue
      const {x,z}=car.position
      if(gap({x,z},p)<4)passes.add(Math.sign(Math.cos(car.rotation.y)))
      matrix.makeRotationY(car.rotation.y).setPosition(car.position)
      bounds.copy(box).applyMatrix4(matrix)
      matrix.invert()
      for(const scan of [query,deck])scan(bounds,item=>{
        if(item.name.startsWith('Penny’s Bay · car ')||hits.has(item.name))return
        tri.copy(item.tri)
        for(const v of [tri.a,tri.b,tri.c])v.applyMatrix4(matrix)
        if(box.intersectsTriangle(tri))hits.set(item.name,[item.name,t,x,z,item.bounds.min.toArray()])
      })
    }
  }
  assert.deepEqual([...hits.values()],[])
  assert.equal(passes.size,2)
  update(p,p.yaw,0,3,false)
  assert.equal(group.visible,false)
})
