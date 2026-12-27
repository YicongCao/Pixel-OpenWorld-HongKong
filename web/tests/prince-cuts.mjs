import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {routes} from '../src/packages.ts'
import {beginRoute} from '../src/leisure.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const start='旺角站 E2',end='太子站 B2 外'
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
  series(71,[
    [157,'九巴 2',7,4,false,1],[301,'彌敦道',7,0,false,2],[388,'旺角站',7],[411,'花園街',7],
    [429,'黑布街',7],[439,'染布房街',7],[442,'折返梯',7],[448,'亞皆老街',7,3],
    [456,'上行扶梯',7,4],[467,'聯運街',7],[475,'天橋',7],[481,'站前',7],[483,'旺角東站',7,3],
    [495,'下行扶梯',7,3],[502,'橋底',7],[511,'斜道',7],[522,'弼街',7,3],
    [532,'花園街',7],[540,'排檔',7],[547,'洗衣街',7],[556,'安全島',7],
    [565,'太子道西',7],[568,'入市',7],[571,'卸貨',7,4],[580,'出市',7],[588,'通菜街',7],
    [597,'西洋菜南街',7],[602,'太子站',7,3],
  ])
  series(72,[[548,'太子站',18.7],[565,'傍晚',18.7],[573,'收檔',18.7,4],
    [588,'太子道西',18.7,3,true],[618,'弼街',18.7],[639,'上橋',18.7],
    [652,'上行扶梯',18.7],[666,'旺角東站',19],[686,'天橋夜色',19,3],[703,'落橋',19],
    [740,'回旺角',19],[843,'九巴 2',19,4,false,2]])
  return {shots,games,seconds,dir:review?'prince-review':'prince-film'}
}
