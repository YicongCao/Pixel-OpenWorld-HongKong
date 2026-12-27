import assert from 'node:assert/strict'
import {advance,newGame} from '../src/journey.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  // Follow the regular itineraries, including the walk from Tsim Sha Tsui,
  // both station exits and the genuine return up the east bank staircase.
  function series(id,takes){
    const g=newGame()
    assert(beginRoute(g,id,routes[id].steps.length,2))
    let frame=0
    for(const [t,name,h,duration=0,rain=false,lens=0] of takes){
      if(!duration&&!review)continue
      while(frame<t*30){
        advance(g,1/30);frame++
        assert(!g.error,g.error)
      }
      const shot=structuredClone(g)
      Object.assign(shot,{day:1,timeMode:'fixed',rain,rainAmount:+rain,weatherSince:30})
      setHour(shot,h)
      games.push(shot)
      shots.push([id,t,name,h,lens,rain,g.seat])
      seconds.push(duration)
    }
  }
  series(73,[
    [270,'沙田站 A3',7],[276,'新城市廣場',7],[298,'沙田大會堂',7],[314,'沙田公園',7],
    [330,'晨跑',7,4],[332,'城門河畔',7],[336,'放學',16,4],[339,'河畔等候',16],
    [341,'雨中折返',16,3,true],[346,'公園橋頭',16],[348,'西岸樓梯',16,4],
    [352,'橋頭',16],[357,'瀝源橋',17.85,4],[362,'城門河',18,4,false,2],
    [367,'大涌橋路方向',18],[375,'下橋',18],[378,'東岸橋頭',18],[380,'東岸樓梯',18,3],
    [385,'大涌橋路河畔',18],[389,'傍晚散步',18,4],
  ])
  series(74,[
    [374,'大涌橋路河畔',18.2],[381,'回程',18.2,3],[388,'東岸斜道',18.4],
    [395,'雨中過橋',18.4,4,true],[398,'瀝源橋夜色',20,4],[405,'西岸斜道',20],
    [414,'返回沙田公園',20],[423,'河畔夜色',20],[494,'沙田站',20],
    [626,'紅磡站 D1',20],[673,'H1　往尖沙咀',20],[881,'文化中心',20],[902,'鐘樓',20],
  ])
  return {shots,games,seconds,dir:review?'river-review':'river-film'}
}
