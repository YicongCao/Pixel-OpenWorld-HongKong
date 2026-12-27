import assert from 'node:assert/strict'
import {advance,newGame} from '../src/journey.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const id=75
  function series(period,takes){
    const g=newGame()
    assert(beginRoute(g,id,routes[id].steps.length,period))
    let frame=0
    for(const [t,name,h,duration=0,rain=false,lens=0] of takes){
      if(!duration&&!review)continue
      while(frame<t*30){
        advance(g,1/30);frame++
        assert(!g.error,g.error)
      }
      const shot=structuredClone(g)
      Object.assign(shot,{timeMode:'fixed',rain,rainAmount:+rain,weatherSince:30})
      setHour(shot,h)
      games.push(shot)
      shots.push([id,t,name,h,lens,rain,g.seat])
      seconds.push(duration)
    }
  }
  series(2,[
    [1,'廣東道',10],[276,'九龍站 D1',10],[308,'機場快綫',10,2],[336,'往機場',10,3],
    [374,'機場站 A',10,2],[388,'離港大堂',10],[407,'往抵港層',11],[419,'抵港層',11],
    [429,'T1 抵港大堂',11,3],[433,'接機大堂',11],[436,'T1 接機大堂 B',11,4],[440,'接機大堂',11],
    [445,'往巴士總站',11],[451,'地面運輸中心',11],[458,'巴士斜道',11],[468,'雨中轉車',11,3,true],
    [482,'巴士站',11],[491,'機場巴士總站',11,3],[504,'A21 上車',12],[511,'A21',12],[575,'A21　車窗',12],
    [1004,'青嶼幹線',14,3,false,3],[1026,'青嶼幹線巴士轉乘站',14],[1044,'行人隧道',14,2],
    [1055,'往迪欣湖',14,3],[1076,'R8',14],[1179,'竹篙灣',14,3,false,3],[1223,'迪欣湖站',14],
    [1227,'迪欣湖巴士站',15,3],[1236,'巴士站外',15],[1246,'迪欣路',15],[1254,'活動中心入口',15],
    [1258,'迪欣路林蔭徑',15,5],[1263,'林蔭徑休憩處',15],[1266,'樹下',16],[1271,'往迪欣湖',16,3],
    [1276,'迪欣湖',17.89,4],
  ])
  // Run again from dusk. Approach the gate after closing and remain
  // outside, rather than changing the time on an already admitted player.
  series(3,[[1260,'雨中林蔭徑',19.6,3,true],[1274,'閉園後的入口',19.65,3]])
  return {shots,games,seconds,dir:review?'airlake-review':'airlake-film'}
}
