import assert from 'node:assert/strict'
import {newGame,advance} from '../src/journey.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'
import {setHour} from '../src/day.ts'
import {tramDue} from '../src/tramRide.ts'

export function cuts(args){
 const review=args.includes('--review'),shots=[],games=[],seconds=[]
 function ride(id,takes){
   const g=newGame()
   g.day=5
   assert(beginRoute(g,id,routes[id].steps.length,2))
   while(!g.tram){advance(g,1/30);assert(!g.error&&g.time<800,g.error)}
   const start=tramDue(g.tram)
   for(const [when,title,lens=0,duration=3] of takes){
     while(g.clock<start+when){advance(g,1/30);assert(!g.error,g.error)}
     if(!title&&!review)continue
     for(const [hour,rain] of review?[[14,false],[20,true]]:[[id===59?16:20,id!==59]]){
       const s=structuredClone(g)
       s.timeMode='fixed';setHour(s,hour)
       s.rain=rain;s.rainAmount=+rain;s.weatherSince=30
       games.push(s)
       shots.push([id,when,title||String(when),hour,lens,rain])
       seconds.push(duration)
     }
   }
 }
 ride(59,[[-7,'盧押道　41E'],[-3,''],[0,'東行'],[4.06,'後門上車',0,4],[6,''],[7.87,'上樓',0,6],
  [9.27,''],[11.9,''],[14,'上層　回望和昌大押',0,5],[16.3,''],[19,'莊士敦道',0,5],[22.5,''],[24,'柯布連道　43E',2],
  [28,''],[31,''],[34,'上層　靠窗',0,6],[37,''],[41,'前往菲林明道',2,5],[45,''],[48.25,'前往前門',0,4],[51.3,''],
  [52.25,'落樓',0,4],[54.3,''],[56.25,'拍卡落車',0,5],[59.11,''],[61.9,'菲林明道　45E'],[110,'太原街'],[131,'灣仔街市'],[152,'藍屋']])
 ride(60,[[-9,'柯布連道　56W'],[-3,''],[2,'西行'],[5,'後門上車',0,6],[8.3,''],[11,'上層',0,4],[14.7,'上層　雨夜',0,5],[18,''],[20,'汕頭街',2],
  [22.5,'前往前門',0,5],[25,''],[27.5,'汕頭街　58W',0,7],[32,''],[36.4,'落車'],[43,'和昌大押']])
 return {shots,games,seconds,dir:review?'tram-review':'tram-film'}
}
