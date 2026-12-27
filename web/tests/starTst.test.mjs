import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three'
import { gap,local } from '../src/road.ts'
import { planWalk } from '../src/network.ts'
import { clockTower, pier, streetYaw } from '../src/harbourLayout.ts'
import { sailing, sailingPeriod } from '../src/starSailing.ts'
import { starBoard } from '../src/starVesselLayout.ts'
import { tstPaths,tstRamps,tstWait,tstGate,tstWalkable,tstUpper,tstDoor,tstHinge,tstBerth,
  tstSide,tstBoard,tstExit,tstEntrance,tstLobby,tstYaw } from '../src/starTstLayout.ts'
import { build,roadClearance } from './road-clearance.mjs'
import { cameraClearance } from './camera-clearance.mjs'

const paths=[...tstPaths,...tstRamps,tstBoard,tstExit]
const sample=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t})
const body=(u,v,base,height)=>new Box3(new Vector3(-u,base,-v),new Vector3(u,height,v))
const yaw=p=>tstYaw(p)??streetYaw(p,false)

test('Kowloon Point · the public stair joins the promenade to the upper hall only',()=>{
  assert.equal(gap(pier,tstEntrance),0)
  for(const [a,b] of [[clockTower,tstWait],[tstWait,pier],[tstLobby,clockTower]]){
    const path=planWalk(a,b)
    assert.deepEqual(path.filter(q=>q.link).map(q=>q.link),['ramp'])
    assert.equal(gap(path.at(-1),b),0)
  }
  for(const path of tstPaths)for(const [i,p] of path.slice(1).entries()){
    const a=path[i],steps=Math.ceil(gap(a,p)/.08)
    for(let j=0;j<=steps;j++){
      const {x,z,y}=sample(a,p,j/steps)
      assert.ok(tstWalkable(x,z,y))
      assert.ok(!tstWalkable(x,z,y===tstUpper?.22:tstUpper))
    }
  }
  const boarding=starBoard(tstSide)
  assert.ok(gap(local(tstBerth,boarding.x,boarding.z),tstDoor)<.001)
  assert.equal(tstDoor.y,boarding.y-.65)
  for(const p of [tstDoor,tstGate,tstHinge])assert.equal(tstWalkable(p.x,p.z,p.y),false)
  assert.equal(tstBoard.at(-1),tstExit[0])
  assert.equal(tstExit.at(-1),tstLobby)
})

function skip(mesh){
  for(let a=mesh;a;a=a.parent)if(a.name==='Star TST · passengers')return true
  return false
}
function terminal(open){
  return async(scene,art)=>{
    const {starTst}=await import('../src/starTst.ts')
    const update=starTst(scene,art)
    const ground=new Mesh(new PlaneGeometry(58,40),new MeshBasicMaterial())
    ground.rotation.x=-Math.PI/2
    ground.position.set(267,.22,63)
    scene.add(ground)
    update(tstWait,0,2,15,false,open)
    return (p,yaw)=>update(p,yaw,2,15,false,open)
  }
}

test('Kowloon Point · door, lifting brow, red inclines, turnstiles and stair are supported',async()=>{
  const clear=await roadClearance(terminal(1),skip)
  const checks=[...paths,[{x:243,z:46,y:.22},{x:290.5,z:46,y:.22}],[{x:243,z:46,y:.22},{x:243,z:69,y:.22}]]
  for(const path of checks)for(const [i,b] of path.slice(1).entries()){
    const a=path[i],n=Math.ceil(gap(a,b)/.081)
    const box=body(.21,.21,tstRamps.includes(path)?.383:.152,1.94)
    for(let j=0;j<=n;j++)clear(sample(a,b,j/n),box)
  }
})

test('Kowloon Point · no ferry corner hits land or the stowed gangway on either approach',async()=>{
  const clear=await roadClearance(async(scene,art)=>{
    await terminal(0)(scene,art)
    const sea=new Mesh(new PlaneGeometry(360,480),new MeshBasicMaterial())
    sea.rotation.x=-Math.PI/2
    sea.position.set(302,-.65,193)
    scene.add(sea)
  },skip)
  const hull=body(18.24,4.48,.104,11.73)
  for(let k=0;k<=sailingPeriod*10;k++){
    const s=sailing(k/10)
    if(gap(s,tstBerth)>90)continue
    for(const x of [-18.24,18.24])for(const z of [-4.48,4.48])assert.ok(local(s,x,z).z>84)
    clear(s,hull)
  }
})

test('Kowloon Point · deck transfer interlock and harbour visibility',async()=>{
  let update
  const scene=await build(async(scene,art)=>{
    const {starTst}=await import('../src/starTst.ts')
    update=starTst(scene,art)
  })
  const root=scene.getObjectByName('Star TST · Kowloon Point')
  const leaf=root.getObjectByName('Star TST · lifting gangway')
  const gates=root.getObjectsByProperty('name','Star TST · sliding gate')
  assert.equal(gates.length,4)
  for(const t of [0,.35,.8,1,.6,0]){
    assert.ok(update(tstWait,0,0,20,true,t)>0)
    const edge=leaf.localToWorld(new Vector3(0,0,-gap(tstHinge,tstDoor)))
    if(t<.82){
      assert.ok(edge.y>tstDoor.y)
      assert.ok(Math.abs(gates[0].position.z-9.18)<.62)
    }else if(t===1){
      assert.ok(gap(edge,tstDoor)<.001&&Math.abs(edge.y-tstDoor.y)<.001)
      assert.ok(Math.abs(gates[0].position.z-9.18)>1.79)
    }
  }
  update({x:tstBerth.x+665,z:tstBerth.z},0,0,12,false,0)
  assert.ok(root.visible)
  for(const [a,b] of [[tstBoard[2],tstBoard[3]],[tstExit[3],tstExit[4]]]){
    for(let j=0;j<=10;j++){
      update(sample(a,b,j/10),tstBerth.yaw+Math.PI,30+j,13,false,1)
      for(const name of ['concourse','fenders and piles','inclined boarding walks','waiting seats'])
        assert.ok(root.getObjectByName('Star TST · '+name).visible,name)
    }
  }
})

test('Kowloon Point · unobstructed white hat from plaza to ship in both directions',async()=>{
  const check=await cameraClearance(terminal(1),{skip})
  for(const orbit of [0,-Math.PI/9,Math.PI/9]){
    const hits=check([...tstPaths,...tstRamps],yaw,{stride:.45,height:1.56,orbit})
    assert.deepEqual(hits.slice(0,1),[],JSON.stringify([...new Set(hits.map(h=>h.name))]))
  }
  for(const orbit of [0,-.42,.42]){
    const hits=check([tstBoard,tstExit],()=>tstBerth.yaw+Math.PI,
      {stride:.32,height:1.56,orbit,distance:18,pitch:.473,rise:.996})
    assert.deepEqual(hits.slice(0,1),[],JSON.stringify([...new Set(hits.map(h=>h.name))]))
  }
})
