import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { starVessel } from '../src/starVessel.ts'
import { starDeck, starBoard, starWalkable, starSeatPath, starSeats, starSeatHeight, starRows } from '../src/starVesselLayout.ts'

const sides=[-1,1], rise=new T.Vector3(0,1,0), fall=new T.Vector3(0,-1,0)
function rig(){
  const {root,update}=starVessel()
  const ray=new T.Raycaster(), meshes=[], boxes=new Map()
  function pose(frame={}){
    update(frame)
    root.updateMatrixWorld(true)
    meshes.length=0
    root.traverseVisible(obj=>{
      if(!obj.isMesh||obj.material.transparent)return
      meshes.push(obj)
      if(!boxes.has(obj))boxes.set(obj,new T.Box3())
      if(obj.isInstancedMesh)obj.computeBoundingBox()
      boxes.get(obj).setFromObject(obj)
    })
  }
  pose()
  function cast(x,y,z,dir,far){
    ray.set(new T.Vector3(x,y,z),dir)
    ray.far=far
    const end=ray.ray.at(far,new T.Vector3())
    const span=new T.Box3().setFromPoints([ray.ray.origin,end])
    return ray.intersectObjects(meshes.filter(m=>boxes.get(m).intersectsBox(span)),false)[0]
  }
  return {pose,cast,root,meshes}
}

test('Both decks board at the waist, with the opposite side secured and no drift on reload',()=>{
  const {pose,cast}=rig()
  for(const side of sides)for(const [deck,y] of Object.entries(starDeck)){
    const p=starBoard(side,deck)
    assert.deepEqual(p,{x:0,y,z:side*4.3})
    assert(!starWalkable(p.x,p.z))
    assert(!starWalkable(p.x,p.z,-side))
    assert(starWalkable(p.x,p.z,side))
    for(const open of [1,0,.24,2,-1,1]){
      pose({side,open,boardingDeck:deck})
      for(const s of sides)for(const x of [-1.18,1.18])for(const h of [.22,1.32,1.88]){
        const hit=cast(x,y+h,s*4.74,new T.Vector3(0,0,-s),3.04)
        if(open>=1&&side===s)assert(!hit,'gangway '+hit?.object.name)
        else assert.match(hit?.object.name??'',/^Gate/)
      }
    }
  }
})

test('Continuous floor and headroom from either gangway to every selectable seat, in both directions',()=>{
  const {pose,cast}=rig()
  for(const direction of sides)for(const [deck,y] of Object.entries(starDeck)){
    function walk(x,z,side=0){
      const pos=[x,y,z]
      assert(starWalkable(x,z,side),'unreachable '+pos)
      const hit=cast(x,y+.076,z,fall,.115)
      assert(hit&&Math.abs(hit.point.y-y)<.023,'no deck '+pos)
      const block=cast(x,y+.021,z,rise,1.92)
      assert(!block,'blocked '+pos+' by '+block?.object.name)
    }
    pose({direction})
    for(const z of [-.64,.64])for(let i=-23;i<=23;i++)walk(i/2,z)
    for(const s of sides){
      pose({direction,side:s,open:1,boardingDeck:deck})
      for(const x of [-1.14,1.14])for(let i=0;i<=17;i++)walk(x,s*i*.251,s)
    }
    for(const [i,seat] of starSeats.entries()){
      const [center,aisle,foot,end]=starSeatPath(i,direction,deck)
      assert.deepEqual(center,{x:0,y,z:0})
      assert.equal(foot.x,aisle.x)
      assert.deepEqual(end,{...seat,y:y+starSeatHeight})
      for(let j=0;j<=12;j++)for(const dx of [-.11,.11])walk(foot.x+dx,foot.z*j/12)
    }
    for(const x of starRows)for(const s of sides)for(const z of [1.36,2.22,3.1]){
      const hit=cast(x,y+.85,s*z,fall,.5)
      assert(hit&&Math.abs(hit.point.y-y-starSeatHeight)<.007,'seat '+[x,y,s*z])
    }
  }
  assert(!starWalkable(6,3.1))
  assert(!starWalkable(12,0))
})

test('Seat views and cutaways preserve the skyline and central aisle',()=>{
  const {pose,cast}=rig()
  for(const [deck,y] of Object.entries(starDeck)){
    pose({view:'inside'})
    for(const {x,z} of starSeats)for(const h of [1.30,1.47]){
      for(const angle of [-.44,0,.44]){
        const d=new T.Vector3(Math.sin(angle),-.058,Math.sign(z)*Math.cos(angle)).normalize()
        const block=cast(x,y+h,z,d,6)
        assert(!block,'view '+[x,z,deck,h,angle]+' '+block?.object.name)
      }
    }
    // Include the eye offset and combined progress / glance at both ends
    // of the route. At full Q/E rotation the view sweeps 1.15 radians.
    if(deck==='upper')for(const {x,z} of starSeats)for(const dir of sides){
      for(const a of [-1.15,-.88,-.66,0,.66,.88,1.15]){
        const d=new T.Vector3(Math.sin(a),-.045,Math.sign(z)*Math.cos(a)).normalize()
        const hit=cast(x+dir*.09,y+1.47,z+Math.sign(z)*.23,d,4)
        assert(!hit,'window '+[x,z,dir,a]+' '+hit?.object.name)
      }
    }
    for(const near of sides){
      pose({view:deck,near})
      for(const z of [-.5,.5])for(const tilt of [-.29,0,.29])for(let i=-22;i<=22;i++){
        const d=new T.Vector3(tilt,.505,near).normalize()
        const hit=cast(i*.5,y+1.56,z,d,23)
        assert(!hit,'cutaway '+[i*.5,z,deck,near,tilt]+' '+hit?.object.name)
      }
    }
  }
})

test('The ferry switches to a bounded distant model and restores a closed lower deck and reversed benches',()=>{
  const {pose,root,cast}=rig()
  const box=new T.Box3().setFromObject(root)
  assert(box.min.x>=-18.22&&box.max.x<=18.22)
  assert(box.min.z>=-4.46&&box.max.z<=4.46)
  assert(Math.abs(box.min.y+2.4)<.001&&box.max.y<10.68)
  for(const deck of ['Upper','Lower']){
    const part=root.getObjectByName(deck+' reversible backs')
    const original=part.instanceMatrix.array.slice()
    pose({direction:-1})
    assert.notDeepEqual(part.instanceMatrix.array,original)
    pose({view:'far',night:1})
    let calls=0,faces=0
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      calls++
      faces+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3
    })
    assert(calls<=2&&faces<5000)
    pose({side:1,open:1})
    assert.deepEqual(part.instanceMatrix.array,original)
    const inward=new T.Vector3(0,0,-1)
    assert.match(cast(0,starDeck.lower+1,5,inward,2)?.object.name??'',/^Gate/)
    assert(!cast(0,starDeck.upper+1,5,inward,2))
  }
})
