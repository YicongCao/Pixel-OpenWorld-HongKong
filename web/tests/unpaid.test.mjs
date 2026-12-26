import assert from 'node:assert/strict'
import test from 'node:test'
import { jLower } from '../src/harbourLayout.ts'
import { distance, planWalk } from '../src/network.ts'
import { corridorPose, inUnpaid, unpaidLength, unpaidPath, unpaidWalkable, unpaidYaw } from '../src/unpaidLayout.ts'

test('the Middle Road walking route stays on the unpaid level in both directions', () => {
  const south = unpaidPath.at(-1)
  assert.deepEqual(unpaidPath[0], jLower)
  assert.deepEqual(south, {x:123.73, z:-143.35, y:-4.1})
  for(const [from, to] of [[jLower, south], [south, jLower]]) {
    let p = from, total = 0
    for(const q of planWalk(from, to)) {
      assert(!q.link)
      assert.equal(q.y, jLower.y)
      const length = distance(p,q)
      for(let d=0; d<length; d+=0.08) {
        assert(unpaidWalkable(p.x+(q.x-p.x)*d/length,p.z+(q.z-p.z)*d/length))
      }
      total += length
      p = q
    }
    assert.equal(distance(p,to), 0)
    assert(Math.abs(total-unpaidLength) < 0.001)
  }
})

test('one J cutaway at a time, no projected street links and no camera jumps across turns', () => {
  assert(!inUnpaid(jLower))
  assert(!inUnpaid(corridorPose(1.19)))
  assert(inUnpaid(corridorPose(1.21)))
  assert(!inUnpaid({...unpaidPath[4],y:0.22}))
  for(const side of [-1.43, 0, 1.43]) {
    let previous
    for(let s=1.8; s<unpaidLength; s+=0.08) {
      const p=corridorPose(s,side), yaw=unpaidYaw(p.x,p.z)
      assert(inUnpaid(p))
      if(previous!==undefined) assert(Math.abs(yaw-previous)<0.025)
      previous=yaw
    }
  }
})
