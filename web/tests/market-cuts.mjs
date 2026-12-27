import assert from 'node:assert/strict'
import {newGame,advance} from '../src/journey.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {setHour} from '../src/day.ts'

export function cuts(args){
 const review=args.includes('--review'),shots=[],games=[],g=newGame()
 g.day=5
 assert(beginRoute(g,58,routes[58].steps.length,2))
 let frame=0
 const take=(t,title,lens=0,h=14)=>{
   while(frame<Math.round(t*30)){advance(g,1/30);frame++;assert(!g.error,g.error)}
   if(!review&&(!title||(t>=193&&t<246)))return
   for(const [hour,rain] of review?[[14,false],[14,true],[21,false],[21,true]]:[[h,g.rain]]){
     const s=structuredClone(g)
     s.timeMode='fixed';setHour(s,hour)
     s.rain=rain;s.rainAmount=+rain;s.weatherSince=20
     games.push(s)
     shots.push([58,t,title||String(t),hour,lens,rain])
   }
 }
 take(163.6,'旺角站　E2')
 take(176,'山東街')
 take(187.7,'通菜街')
 take(193,'女人街　送貨')
 take(198,'卸貨',1)
 take(200.35,'第一件',1)
 take(206.85,'第二件',1)
 take(211.6,'過雲雨',1)
 take(214.45,'落篷',1)
 take(220.6,'掛貨',1)
 take(227.7,'收箱',1)
 take(232.7,'通菜街')
 take(248.6,'奶路臣街')
 take(250.68,'龍豐 Mall',1,18.3)
 take(252.86,'旺角電腦中心',0,18.3)
 take(262,'波鞋街',0,18.5)
 take(270.9,'THE FOREST',0,18.5)
 take(274.4,'',1,18.5)
 take(277.4,'扶手電梯',0,18.5)
 take(282.37,'空中花園',0,18.7)
 take(295.3,'往花園街',0,19)
 take(313.83,'通菜街　回程',1,20)
 take(334.7,'旺角站　D3',0,20)
 return {shots,games,seconds:shots.map(s=>s[1]===187.7?57:3),duration:3,dir:review?'market-review':'market-film'}
}
