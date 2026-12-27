import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const start='波斯富街',end='菲林明道'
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
  series(65,[[433,'H2　銅鑼灣',8,5],[436,'伊利莎伯大廈',8],[436,'上層前座',8,0,false,1],[445,'落車',8],[459,'往波斯富街',8]])
  series(start,[
    [2,'謝斐道',8],[6,'波斯富街',8.1,3],[11,'街角',8],[14,'駱克道',8.2,3],
    [18,'雨篷',8.3],[20,'堅拿道東',8.3,4],[24,'橋側',8.3],[26,'堅拿道天橋底',8.3,4],
    [28,'橋下',8.3],[31,'堅拿道西',8.3],[34,'往馬師道',8.5],[38,'街鋪',8.5],
    [42,'午市',12.4,5,false,0,5.7],[45,'取餐',12.4],[48,'路口',12.4],[53,'馬師道',12.4],
    [61,'過路',12.4,4],[65,'馬師道西',12.4],[70,'建材街',8.1],
    [74,'收貨',8.1,5,false,0,16.5],[78,'卸貨位',8.1],[83,'燈飾',16],
    [86,'杜老誌道',16,3],[92,'店面',16],[95,'下班',18.2,5,true,0,11.9],
    [99,'走廊',18.2],[104,'史釗域道',18.2],[114,'過街',18.2],[117,'轉角',18.2],
    [120,'往軒尼詩道',18.2],[125,'軒尼詩道',18.2],[129,'安全島',18.2,5],
    [134,'莊士敦道',18.2],[137,'分支',18.2],[141,'北側',18.2],[147,'譚臣道',18.2],
    [151,'電車月台',18.2,4],[155,'菲林明道',18.2],
  ])
  series(66,[[238,'上層電車',17],[260,'東行電車　往菲林明道',17,4,false,2],[269,'樓梯',17],[273,'45E　菲林明道',17,5],[291,'回到北側',17]])
  series(end,[[4,'譚臣道',20],[13,'莊士敦道',20],[27,'軒尼詩道',20],[51,'街燈',20],[72,'雨篷',20,4,true],[116,'夜市',20],[135,'迴程',20]])
  return {shots,games,seconds,dir:review?'lockhart-review':'lockhart-film'}
}
