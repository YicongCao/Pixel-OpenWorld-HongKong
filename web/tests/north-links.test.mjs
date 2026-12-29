import test from 'node:test'
import assert from 'node:assert/strict'
import {planDay} from '../src/dayRoute.ts'
import {launchGame,playStep,startCruise} from '../src/autoPlay.ts'
import {ports} from '../src/harbourLayout.ts'
import {distance} from '../src/network.ts'
import {encode,decode} from '../src/save.ts'

test('Sham Shui Po and Tai Wai use the correct Mong Kok East landing in both directions',()=>{
  const a='深水埗站 C2 外',b='大圍站 A 外'
  for(const [from,to,entrance,exit] of [[a,b,'MKK-B','SHT-A3'],[b,a,'SHT-A3','MKK-B']]){
    let g=launchGame(false)
    Object.assign(g.p,ports.get(from))
    g.itinerary=planDay(g.p,[to],'few').flat()
    assert(g.itinerary.includes('@'+entrance)&&g.itinerary.includes('^'+exit))
    let saved=false
    for(let n=0;n<36000;n++){
      playStep(g,.05)
      assert(!g.error,g.error)
      if(!saved&&g.rail?.id==='MKK'&&g.rail.p.y<-.3){
        g=decode(encode(g))
        saved=true
      }
      if(!g.itinerary.length&&g.phase==='foot')break
    }
    assert(saved&&g.rides===1&&g.phase==='foot'&&distance(g.p,ports.get(to))<.01)
    const p={...g.p}
    startCruise(g)
    assert.deepEqual(g.p,p)
    for(let n=0;n<44000&&g.phase!=='seated';n++)playStep(g,.05)
    assert(g.autoPlay&&g.phase==='seated'&&g.line==='h2'&&!g.error)
  }
})
