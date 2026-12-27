import assert from 'node:assert/strict'
import {advance,newGame} from '../src/journey.ts'
import {beginRoute} from '../src/leisure.ts'
import {routes} from '../src/packages.ts'
import {setHour} from '../src/day.ts'

export function cuts(args){
 const review=args.includes('--review'),shots=[],games=[]
 const g=newGame()
 g.day=5
 assert(beginRoute(g,57,routes[57].steps.length,0))
 let frame=0
 function take(t,title,lens=0,hour=14,wet=false){
   while(frame<Math.round(t*30)){advance(g,1/30);assert(!g.error,g.error);frame++}
   if(!title&&!review)return
   for(const [h,rain] of review?[[14,false],[20,true]]:[[hour,wet]]){
     const s=structuredClone(g)
     s.timeMode='fixed';setHour(s,h)
     s.rain=rain;s.rainAmount=+rain;s.weatherSince=18
     games.push(s)
     shots.push([57,t,title||String(t),h,lens,rain])
   }
 }
 take(52,'戲曲中心',0,8)
 take(59,'柯士甸道西',0,8)
 take(68.5,'柯士甸站　F')
 take(71.4,'升降機　往大堂')
 take(73.1,'')
 take(78,'')
 take(86.4,'柯士甸站　大堂')
 take(96,'出口 C')
 take(104.5,'往西九龍站')
 take(108,'')
 take(113,'香港西九龍站　B1')
 take(119,'西九龍站　公共大堂')
 take(129,'')
 take(137,'升降機　往 1 樓')
 take(144,'')
 take(148,'出口 M')
 take(154,'行人天橋　往圓方')
 take(158,'')
 take(168,'圓方　1 樓')
 take(178,'')
 take(192,'')
 take(201,'升降機　往 2 樓')
 take(207,'')
 take(217,'圓方　2 樓')
 take(229,'金區')
 take(233,'')
 take(237,'藝術廣場天橋',0,16)
 take(249,'西九文化區',0,16)
 take(281,'藝術廣場',0,16)
 take(297,'M+ 前地',0,16)
 take(324,'藝術公園',0,17)
 take(329,'草地球場',0,17)
 take(347,'散場　往巴士站',0,18.555)
 take(363,'西九文化區站',0,18.59)
 take(384,'H2　露天後排',0,18.63)
 take(439,'H2　西九龍',1,18.68)
 take(496,'H2　戲曲中心',1,18.73)
 take(540,'H2　廣東道',0,18.7)
 take(568,'北京道站',0,19.2)
 return {shots,games,duration:3,dir:review?'west-review':'west-film'}
}
