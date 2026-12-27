// Gameplay cuts for the west quay, bus windows and time-dependent street life.
// Only use real passenger legs, navigable pavement and the normal ferry gates.
import assert from 'node:assert/strict'
import {advance,newGame} from '../src/journey.ts'
import {lines,vehicleAt} from '../src/transit.ts'
import {setHour} from '../src/day.ts'
import {nathanCentre} from '../src/nathanLayout.ts'
import {walkable} from '../src/walk.ts'
import {startSail,piers} from '../src/starTrip.ts'
import {legSeconds} from '../src/starSailing.ts'

export function cuts(args){
  const review=args.includes('--review'),games=[],shots=[],seconds=[]
  const add=(g,title,h,lens,duration,glance='',rain=false)=>{
    if(duration===0&&!review)return
    g.timeMode='fixed'
    setHour(g,h)
    g.rain=rain;g.rainAmount=+rain;g.weatherSince=30
    games.push(g)
    shots.push([g.line,g.clock,title,h,lens,rain,g.seat,glance])
    seconds.push(duration)
  }
  function street(x,z,time,h,title,duration,rain=false){
    const g=newGame()
    assert(walkable(x,z,g.p.y))
    Object.assign(g.p,{x,z})
    g.day=5
    for(let n=0;n<time*30;n++)advance(g,1/30)
    add(g,title,h,0,duration,'',rain)
  }
  function bus(line,t,title,h,duration,lens=1,glance='',seat=2){
    const s=lines[line],clock=t-s.offset+2*s.duration,to=s.stops.length-1
    const pose=vehicleAt(line,clock)
    assert(pose.index>0&&pose.index<=to)
    const g=Object.assign(newGame(),{day:5,time:clock,clock,line,pass:pose.cycle,to,preferred:to,seat,phase:'seated'})
    advance(g,.001)
    assert.equal(g.phase,'seated')
    add(g,title,h,lens,duration,glance)
  }
  function harbour(from,t,title,h,duration,lens=0){
    const g=newGame()
    g.day=5
    g.clock=legSeconds*from
    Object.assign(g.p,piers[from])
    assert(startSail(g,from,2))
    for(let n=0;n<t*30;n++)advance(g,1/30)
    assert.equal(g.sail.step,'seat')
    add(g,title,h,lens,duration)
  }
  street(141,-18,9,10.5,'北京道',5)
  street(26.0655,-15,15,13,'海防道',4)
  street(124,-3,9,14,'廣東道',0)
  street(-543,nathanCentre(-543)+7.8,15,14,'油麻地',4)
  bus('h1',78,'H1　紅磡',14,4)
  bus('h3',36,'H3　海洋公園',14,4)
  bus('h3',274,'H3　淺水灣',14,0,1,'KeyE')
  bus('h3',645,'H3　赤柱',14,5)
  bus('h3',730,'H3　赤柱',14,0,1,'KeyQ')
  bus('a21',89,'A21　赤鱲角',15,4,1,'KeyQ')
  bus('a21',266,'A21　香港口岸',15,4,1,'KeyQ')
  bus('a21',1024,'A21　九龍',15,4)
  bus('r8a',136,'R8　迪欣湖',16,4,1,'KeyQ')
  harbour(0,70,'尖沙咀碼頭',16,5,2)
  harbour(0,89,'尖沙咀海旁',16,5)
  harbour(0,124,'維多利亞港',16,0,2)
  harbour(0,143,'中環碼頭',17.7,5)
  harbour(1,93,'中環海旁',18.1,5)
  street(141,-18,15,15,'北京道',0)
  street(141,-18,24,18,'北京道',4)
  street(26.0655,-15,15,18,'海防道',0)
  street(-543,nathanCentre(-543)+7.8,15,18,'油麻地',0)
  street(26.0655,-15,15,20,'海防道',4,true)
  street(124,-3,9,21,'廣東道',0,true)
  street(141,-18,9,21,'北京道',4,true)
  harbour(0,89,'尖沙咀海旁',21,0)
  harbour(0,143,'中環碼頭',21,0)
  harbour(1,93,'維多利亞港',21,5)
  return {shots,games,seconds,dir:review?'window-review':'window-film'}
}
