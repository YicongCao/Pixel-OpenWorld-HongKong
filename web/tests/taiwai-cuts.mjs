import {taiPaths} from '../src/taiWaiLayout.ts'
import {newGame} from '../src/journey.ts'
import {setHour} from '../src/day.ts'

// Public landings only. Moving through the subway and saving inside it
// are covered separately by the full city-walk run.
export function cuts(){
  const games=[],shots=[],seconds=[]
  for(const [path,node,name,hour,time,rain=false] of [
    [0,1,'瀝源橋　上游樓梯',15,8],[1,3,'晨跑',7.2,19],
    [1,8,'大涌橋',17.96,11],[2,1,'行人隧道',13,13],
    [5,2,'香港文化博物館',14,16],[7,0,'大圍遊樂場',17,14],
    [5,11,'城河道天橋',18,14],[7,3,'大圍站 A',18,2],
    [7,3,'雨夜歸家',19,3,true],
  ]){
    const g=newGame()
    Object.assign(g,{clock:91,time,day:2,timeMode:'fixed',rain,rainAmount:+rain})
    setHour(g,hour)
    Object.assign(g.p,taiPaths[path][node])
    games.push(g)
    shots.push([-1,time,name,hour,0,rain])
    seconds.push(3)
  }
  return {games,shots,seconds,dir:'taiwai-review'}
}
