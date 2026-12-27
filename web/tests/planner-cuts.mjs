import {newGame,advance} from '../src/journey.ts'
import {clockFace,setHour} from '../src/day.ts'
import {startDay,recommended} from '../src/dayPlanner.ts'
import assert from 'node:assert/strict'

// Elapsed play time in a single tour at 30 fps. The service clock also
// includes the bus's skipped wait. Never reset weather or sun between shots.
const reel=[
  [0,'廣東道',0,4],[58,'柯士甸站'],[121,'香港西九龍站'],[179,'往圓方'],[220,'圓方　金區'],
  [294,'M+ 前地'],[324,'藝術公園',0,5],[361,'西九文化區　H2',0,5],
  [376,'露天上層',3,5],[405,'西九龍',1,4],[451,'往廣東道',0,4],[536,'廣東道',1,6],
  [575,'廣東道南段',0,5],[596,'梳士巴利道',1,4],[620,'尖東站',3,4],
  [660,'星光大道',0,4],[734,'鐘樓',0,4],[778,'天星碼頭',0,4],[850,'登船',0,6],
  [860,'上層',0,4],[881,'離岸',0,5],[912,'回望尖沙咀',0,5],[938,'窗邊',1,4],
  [970,'中環',0,6],[995,'七號碼頭',2,4],[1014,'落船',0,5],[1037,'行人天橋',0,4],
  [1159,'中環站',0,4],[1191,'往灣仔'],[1242,'修頓遊樂場'],[1294,'盧押道　41E',0,5],
  [1303,'莊士敦道',0,6],[1323,'東行電車',2,4],[1344,'菲林明道　45E',0,4],
  [1394,'太原街'],[1418,'灣仔街市'],[1442,'藍屋',0,5],[1500,'利東街'],
  [1588,'金鐘站　轉車'],[1638,'尖沙咀站　A1'],[1686,'文利大廈',0,6],
]
export function cuts(args){
  const g=newGame(),shots=[],games=[],seconds=[]
  g.day=5
  setHour(g,16.55)
  assert(startDay(g,recommended,'deck'))
  const sample=args.includes('--sample')
  let frame=0
  for(const [i,[t,label,lens=0,n=3]] of reel.entries()){
    if(sample&&![0,11,20,30].includes(i))continue
    while(frame<t*30){advance(g,1/30);assert(!g.error,g.error);frame++}
    games.push(structuredClone(g))
    shots.push([null,t,label+'　'+clockFace(g.hour),g.hour,lens,g.rain])
    seconds.push(sample?2:n)
  }
  return {shots,games,seconds,dir:sample?'planner-sample':args.includes('--film')?'planner-film':'planner-review'}
}
