import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const start='淺水灣海灘 · 往赤柱站',end='麗海堤岸路'
  function add(g,when,name,h,duration=0,rain=false,lens=0,t=g.time){
    if(!duration&&!review)return
    const shot=structuredClone(g)
    shot.timeMode='fixed'
    setHour(shot,h)
    Object.assign(shot,{time:t,rain,rainAmount:+rain,weatherSince:30})
    games.push(shot)
    shots.push([g.lastPlan,when,name,h,lens,rain,g.seat])
    seconds.push(duration)
  }
  function series(from,takes){
    const g=newGame()
    if(typeof from==='number'){
      assert(beginRoute(g,from,routes[from].steps.length,2))
    }else{
      const p=ports.get(from),to=from===start?end:start
      Object.assign(g.p,p,{y:p.y??.22})
      go(g,ports.get(to),false,to)
    }
    let frame=0
    for(const [t,...info] of takes){
      while(frame<t*30){
        advance(g,1/30);frame++
        assert(!g.error,g.error)
      }
      add(g,t,...info)
    }
  }
  series(76,[
    [391,'H3　南區',14,4,false,1],[412,'淺水灣道',14,0,false,1],[436,'到站',14,0,false,1],
    [465,'落車',14],[471,'淺水灣',14,3],[490,'等燈',14],[495,'過路',14,4],
  ])
  series(start,[
    [1,'往泳灘',16],[8,'等燈',16],[14,'樓梯入口',16],[17,'上段樓梯',16,3],
    [21,'海風',16],[25,'斜道',16,3],[29,'轉角',16],[31,'下段樓梯',16,3],
    [35,'海灘道',16],[39,'海旁斜道',16],[42,'泳灘入口',16,3],[45,'海旁',16],[48,'泳灘',16,3],
    [50,'往麗海',16],[55,'沿岸',16],[61,'麗海堤岸路',16,3],[64,'折返',16],
  ])
  series(end,[[2,'回程',17.8],[14,'晚霞',17.8,4],[23,'海旁',17.8],[29,'收傘',17.8,3,true],
    [32,'離場',17.8],[36,'上樓梯',17.8],[45,'斜道',17.8],[51,'往車站',17.8,3]])
  series(76,[[594,'往海洋公園',18],[606,'候車',18],[616,'H4',18],[657,'H4　回程',18,4,false,1]])
  return {shots,games,seconds,dir:review?'beach-review':'beach-film'}
}
