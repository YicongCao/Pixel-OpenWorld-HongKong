import assert from 'node:assert/strict'
import {advance,newGame,go} from '../src/journey.ts'
import {ports} from '../src/harbourLayout.ts'
import {setHour} from '../src/day.ts'
import {lines} from '../src/transit.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  function add(g,name,lens,duration){
    if(!duration&&!review)return
    games.push(structuredClone(g))
    shots.push([g.line,g.clock,name,g.hour,lens,g.rain,g.seat])
    seconds.push(duration)
  }
  function walk(start,end,h,scenes){
    const g=newGame()
    g.timeMode='fixed'
    setHour(g,h)
    const p=ports.get(start)
    Object.assign(g.p,p,{y:p.y??.22})
    go(g,ports.get(end),false,end)
    let f=0
    for(const [time,name,seconds=0,lens=0] of scenes){
      while(f<time*30){
        advance(g,1/30)
        assert(!g.error,g.error)
        f++
      }
      add(g,name,lens,seconds)
    }
  }
  const stop='尖沙咀東 · 麼地道',station='紅磡站 D1 外'
  walk(stop,station,8.4,[
    [9,'麼地道'],[14,'科學館道南'],[18,'科學館道',5],[21,'安全島'],[26,'康莊道'],
    [29,'尖東消防局',4,1],[34,'康莊道',4],[40,'科學館徑'],[43,'科學館徑',5],
    [47,'天橋樓梯'],[50,'天橋轉角'],[54,'暢運道天橋',4],[59,'往巴士站'],
    [61,'天橋岔口'],[64,'暢運道',4],[69,'往紅磡站'],[73,'紅磡站　D1',4],[77,'紅磡站'],
  ])
  walk(station,'海隧轉乘站 · 往尖沙咀',18.4,[
    [15,'往海底隧道巴士轉乘站',5],[19,'北行月台'],[23,'康莊道'],[26,'海底隧道巴士轉乘站',4],
  ])
  const service=lines.h1
  for(const t of [3,8,15]){
    const g=newGame(),clock=2*service.duration+service.legs[1].start+t-service.offset
    Object.assign(g,{line:'h1',clock,time:clock,pass:2,to:1,preferred:1,phase:'seated',seat:0})
    setHour(g,18.4)
    advance(g,.01)
    assert.equal(g.phase,'seated')
    add(g,'H1　露天上層',0,t===3?4:0)
  }
  walk('深水灣 · 往赤柱站','深水灣泳灘',15.5,[
    [4,'深水灣',4],[9,'香島道',5],[14,'泳灘入口'],[17,'深水灣泳灘入口',4],
    [24,'海灘步道'],[30,'深水灣泳灘',5],[36,'深水灣'],
  ])
  walk(station,stop,19.7,[[24,'橋上夜景'],[30,'科學館徑'],[40,'康莊道'],[46,'酒店門廊'],[52,'科學館道北']])
  return {shots,games,seconds,dir:review?'coverage-review':'coverage-film'}
}
