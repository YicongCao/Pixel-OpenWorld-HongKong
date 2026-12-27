import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const start='會展港灣道入口',end='金鐘海濱'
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
  series(5,[[535,'H2　港灣道',8,4,false,1],[541,'會展西翼',8,0,false,1],[555,'演藝學院',8,0,false,2],
    [566,'龍合街',8],[582,'添馬公園',8,3,false,1]])
  series(start,[
    [1,'會展入口',8],[18,'巴士站',8],[25,'港灣道',8],[30,'安全島',8],
    [38,'沿街',12],[40,'避雨',16,4,true],[45,'台階',12],[49,'會展平台',12,5],
    [55,'花園',12],[59,'港灣道天橋',12,4],[64,'橋面',12],[69,'轉角',12],[73,'落街',12],
    [83,'分域碼頭街',12,4],[89,'龍景街',12],[95,'行人路',12],[100,'龍匯道',12],
    [107,'龍合街',12],[112,'安全島',12,5],[121,'過街',12],[130,'往立法會道',12],
    [139,'立法會道',12],[146,'公園入口',12],[152,'引橋',12,4],[157,'添馬公園平台',12],
    [162,'步道',12,4],[168,'望海',12],[175,'海濱',12,5],[180,'午休',12],
  ])
  series(68,[[173,'回程',18],[182,'公園',18,4],[206,'海濱長廊',18],[267,'路口',18],[325,'落雨',19,0,true],[349,'會展',19,4,true]])
  return {shots,games,seconds,dir:review?'north-review':'north-film'}
}
