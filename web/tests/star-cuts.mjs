import assert from 'node:assert/strict'
import {newGame,advance} from '../src/journey.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {setHour} from '../src/day.ts'
import {sailDue} from '../src/starTrip.ts'

export function cuts(args){
 const review=args.includes('--review'),shots=[],games=[],seconds=[]
 function ride(id,takes){
   const g=newGame()
   g.day=5
   assert(beginRoute(g,id,routes[id].steps.length,2))
   while(!g.sail){advance(g,1/30);assert(!g.error&&g.time<800,g.error)}
   const start=sailDue(g.sail)-26
   for(const [when,title,lens=0,duration=3] of takes){
     while(g.clock<start+when){advance(g,1/30);assert(!g.error,g.error)}
     if(!title&&!review)continue
     for(const [hour,rain] of review?[[14,false],[20,true]]:[[id===61?16.85:20,id!==61]]){
       const s=structuredClone(g)
       s.timeMode='fixed';setHour(s,hour)
       s.rain=rain;s.rainAmount=+rain;s.weatherSince=30
       games.push(s)
       shots.push([id,when,title||String(when),hour,lens,rain])
       seconds.push(duration)
     }
   }
 }
 ride(61,[[-317,'上層候船室'],[-291,'等下一班船',0,6],[-21,''],[-11,'尖沙咀　中環線'],[-1,'靠泊'],[4,'放下跳板'],
   [25,'上層登船',0,6],[28.9,''],[31,'跳板',0,5],[34.2,''],[36,'沿走廊入座',0,5],[39.4,''],[44,''],[58,'離開尖沙咀',0,5],
   [70,'離開九龍半島',2,6],[76,''],[89,'回望鐘樓',0,7],[97,''],[105,'上層　窗邊',1,6],[115,''],[119,''],[125,'維多利亞港',2,6],
   [142,''],[148,'中環7號碼頭',0,6],[161,''],[171,'靠岸',2,6],[182,''],[183.8,'落船',0,6],[188,''],[190,'中環　上層',0,6],
   [193,''],[196,''],[200,'往行人天橋'],[211,''],[227,'中環行人天橋'],[267,''],[312,'港鐵回程']])
 ride(62,[[-26,'中環　雨夜'],[-10,''],[24.9,'上層登船',0,6],[28,''],[32,''],[36,''],[59,'開船',2,5],[86,'維港夜航',0,6],
   [105,''],[111,''],[126,''],[150,'尖沙咀方向',2,5],[168,''],[178,''],[184,''],[190,''],[194,''],[198,''],[204,'尖沙咀碼頭']])
 return {shots,games,seconds,dir:review?'star-review':'star-film'}
}
