import assert from 'node:assert/strict'
import {newGame,book,advance,go} from '../src/journey.ts'
import {onMody} from '../src/modyWalkLayout.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'

export function cuts(args){
 const review=args.includes('--review')
 const g=newGame(),games=[],shots=[]
 g.timeMode='fixed'
 book(g,'h2k',0,1,0,'start')
 let frame=0
 function roll(to){
  while(frame<Math.round(to*30)){
   if(g.phase==='foot'&&g.trips===1&&g.p.z< -445)go(g,ports.get('星光大道站'),false,'星光大道站')
   advance(g,1/30)
   assert(!g.error,g.error)
   frame++
  }
 }
 function take(t,text,lens=0,wet=false,point){
   roll(t)
   for(const [hour,rain] of review?[[14,false],[20,false],[20,true]]:[[20,wet]]){
    const snap=structuredClone(g)
    if(point){
      snap.phase='foot'
      snap.waypoints=[]
      snap.itinerary=[]
      Object.assign(snap.p,point,{moving:false})
    }
    setHour(snap,hour)
    snap.rain=rain;snap.rainAmount=+rain;snap.weatherSince=15
    games.push(snap)
    shots.push([null,t,text,hour,lens,rain])
   }
 }
 take(75.6,'H2K　尖沙咀東',1)
 take(79.2,'H2K　麼地道')
 take(87.6,'尖沙咀東　落車')
 take(91.4,'麼地道　巴士總站')
 take(91.41,'酒店門廊',0,true,onMody(-24,-5.25))
 take(97.4,'帝國中心',0,true)
 take(110.8,'麼地里　安全島',0,true)
 take(116.7,'麼地里',0,true)
 take(127.8,'尖沙咀中心')
 take(140,'梳士巴利道')
 take(152.7,'行人天橋')
 take(156,'梳士巴利道　上樓')
 take(163,'天橋　往星光大道')
 take(167,'梳士巴利道　橋面',0,true)
 take(173,'天橋　落樓')
 take(181,'海濱長廊')
 take(196,'星光大道站')
 // Stop on the deck and watch a scheduled H2 pass underneath.
 const look=structuredClone(games[review?36:12])
 look.phase='foot'
 look.waypoints=[]
 look.itinerary=[]
 Object.assign(look.p,{x:226.6,z:-368,moving:false})
 for(let i=0;i<30*238.58;i++)advance(look,1/30)
 games.splice(review?39:13,0,look)
 shots.splice(review?39:13,0,[null,401.58,'橋下　H2',look.hour])
 roll(201)
 book(g,'h1',1,3,0,'start')
 take(206,'星光大道站　上車')
 take(220,'H1　遊戲夜班',1)
 take(276.7,'文化中心　落車')
 roll(283.5)
 go(g,ports.get('文化中心'),false,'文化中心')
 take(291,'香港文化中心')
 return {shots,games,duration:3,dir:review?'mody-review':'mody-film'}
}
