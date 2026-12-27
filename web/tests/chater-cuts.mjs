import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const start='中環站 A',end='金鐘站 A'
  function add(g,when,name,h,duration=0,rain=false,lens=0,t=g.time){
    if(!duration&&!review)return
    const shot=structuredClone(g)
    if(when<90)shot.day=6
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
  series(start,[
    [1,'中環站 A',8],[6,'畢打街',8,3],[11,'干諾道中',8],[18,'雪廠街',9],[24,'轉角',9],
    [31,'遮打道',12],[36,'行人專用區',12,4],[40,'午餐',12],[43,'星期日',12,4],
    [48,'街口',12],[52,'往昃臣道',12],[58,'過街',12],[68,'路口',12],[74,'遮打花園',12,3],
    [80,'花園',12],[87,'紅棉路',12],[93,'天橋',12,4],[100,'橋上',12],[105,'天橋轉角',12],
    [112,'上層',12,4],[116,'金鐘道',12],[121,'下層',12],[128,'落樓梯',12],
    [141,'德立街',16,3,true],[147,'巴士總站',16],[156,'金鐘站外',17],
    [165,'添馬街',17],[171,'夏慤道',17.8,3],[178,'折返梯',17.8],[182,'金鐘天橋',17.8,3],[190,'金鐘站 A',17.8],
  ])
  series(70,[[149,'反向',19],[188,'金鐘道',19],[212,'紅棉路',19,3],[232,'花園',19],[272,'遮打道',19,4,true],
    [301,'回到中環',19],[366,'行人天橋',19],[398,'往七號碼頭',19],[761,'天星小輪',19,4]])
  return {shots,games,seconds,dir:review?'chater-review':'chater-film'}
}
