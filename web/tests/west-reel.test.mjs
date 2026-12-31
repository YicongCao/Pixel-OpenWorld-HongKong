import assert from 'node:assert/strict'
import test from 'node:test'
import { build } from './road-clearance.mjs'
import { launchGame, playStep } from '../src/autoPlay.ts'
import { timetable } from '../src/transit.ts'

let westForeground, westVisit
const scene=await build(async(scene,art)=>{
  const reel=await import('../src/westReel.ts')
  westForeground=reel.westForeground
  westVisit=reel.westVisit
  const {westKowloon}=await import('../src/westKowloon.ts')
  westKowloon(scene,art)
})

test('Museum Drive clips the near museum as a whole but retains it on approach',()=>{
  const game=launchGame()
  let frame=0
  for(const [second,name,cut] of [
    [1442,'Western crossing offices',true],
    [1446,'Museum Drive drop-off',false],
    [1481,'Hong Kong Palace Museum',false],
    [1500,'Hong Kong Palace Museum',true],
    [1501,'Hong Kong Palace Museum',true],
    [1520,'Conservation and Storage Facility',true],
    [1522,'WKCDA Tower',true],
    [1527,'bridge · Nga Cheung Road',true],
  ]){
    while(frame<30*second){playStep(game,1/30); frame++}
    const bus=timetable(game.clock)[game.line]
    const obj=scene.getObjectByName('west · '+name)
    assert.equal(westForeground(obj.name,obj.position,game.p,bus.yaw),cut,name+' at '+second)
  }
  assert.equal(scene.children.filter(o=>o.name.startsWith('west · Austin retaining wall')).length,2)
})

test('each visitor pair stops to look, then reverses without jumping at the loop boundary',()=>{
  for(let i=0;i<3;i++){
    let last=westVisit(0,i), idle=0
    for(let j=1;j<=1600;j++){
      const p=westVisit(j/20,i)
      assert.ok(Math.abs(p.u-last.u)<.064)
      if(!p.moving)idle++
      assert.ok(p.distance>=last.distance-1e-8)
      last=p
    }
    assert.ok(idle>=235 && idle<=245)
  }
})
