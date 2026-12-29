import assert from 'node:assert/strict'
import { newGame, advance } from '../src/journey.ts'
import { portals } from '../src/transfer.ts'
import { setHour } from '../src/day.ts'

// Sample the moving character, not a fixed elapsed time in a longer bus tour.
// Pre-roll in city-film.mjs advances about 0.87 s after each saved state.
export function cuts() {
  const shots=[], games=[], seconds=[]
  function trip(from,to,exit,series) {
    const g=newGame(), entrance=portals[from]
    Object.assign(g.p,{...entrance.point,y:entrance.point.y??.22})
    setHour(g,13)
    g.timeMode='fixed'
    g.itinerary=['@'+from,'>'+to,'^'+exit]
    for(const [phase,elapsed,label] of series) {
      for(let i=0;i<6000 && !(g.rail?.phase===phase&&g.rail.elapsed>=elapsed);i++){
        advance(g,1/30)
        assert(!g.error,g.error)
      }
      assert.equal(g.rail?.phase,phase)
      assert.equal(g.rail.id,'MKK')
      shots.push([null,g.time,label,13])
      games.push(structuredClone(g))
      seconds.push(2)
    }
  }
  trip('MKK-B','SHT','SHT-A3',[
    ['hall',0,'旺角東站　B 出入口'],['gateIn',1,'旺角東站　入閘'],
    ['down',1.03,'旺角東站　北行'],['waiting',5.88,'旺角東站　1 號月台'],
    ['boarding',1.22,'東鐵綫　往沙田'],
  ])
  trip('MKK-B','HUH','HUH-D1',[
    ['down',1.03,'旺角東站　南行'],['waiting',5.88,'旺角東站　3 號月台'],
  ])
  trip('SHT-A3','MKK','MKK-B',[
    ['up',0,'旺角東站　上層大堂'],['gateOut',3.45,'旺角東站　出閘'],
  ])
  return {shots,games,seconds,dir:'mkk-review'}
}
