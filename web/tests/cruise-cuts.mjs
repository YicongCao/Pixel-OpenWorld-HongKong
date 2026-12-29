import assert from 'node:assert/strict'
import {launchGame,playStep} from '../src/autoPlay.ts'

// Keep the opening uncut. Later excerpts come from the same continuous
// itinerary, including the ferry ride and the second H2 departure.
export function cuts(args){
  return itinerary(args,'cruise',[
    [0,'廣東道　戲曲中心',29],[6,'候車'],[12,'上車'],[14.5,'樓梯'],[18.4,'露天上層'],
    [24,'離站'],[38,'廣東道',4],[87,'梳士巴利道',3],[99,'往尖東',3],
    [187,'紅磡'],[365,'海底隧道',3],[395,'港島出口'],[484,'灣仔',3],[650,'中環碼頭'],
    [663,'落車'],[760,'天星小輪',4],[925,'尖沙咀'],[1043,'半島酒店'],[1120,'彌敦道'],
    [1238,'旺角',4],[1440,'西九文化區'],
  ])
}

export function itinerary(args,name,cues){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const g=launchGame()
  let frame=0
  for(const [when,title,duration=0] of cues){
    if(!duration&&!review)continue
    while(frame<Math.round(when*30)){
      playStep(g,1/30)
      frame++
      assert(g.autoPlay&&!g.error,g.error)
    }
    games.push(structuredClone(g))
    shots.push([-1,when,title,g.hour,0,g.rain,g.seat])
    seconds.push(duration)
  }
  return {games,shots,seconds,dir:name+(review?'-review':'-film')}
}
