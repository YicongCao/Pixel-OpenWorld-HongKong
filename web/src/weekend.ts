import {sideline,toWestStop} from './parkExit'
import * as T from 'three'
import { Module, type Art } from './art'
import { actor } from './actor'
import { parasol } from './weather'
import { calendar,schedule } from './calendar'
import type { Game } from './journey'
import { clamp } from './road'

const white='#f0e9ce',steel='#697e83',light='!#ffdb8c',turf='#618b51'
const sides=[-1,1]
const hues=['#d45a42','#388978','#dd9729','#457895']
function booths(root:T.Group,art:Art){
  return hues.map((tone,i)=>{
    const base=new Module(),goods=new Module()
    for(const s of sides) {
      for(const k of sides)base.pipe(steel,s*1.18,1.42,k*1.34,.056,2.82)
      base.box(tone,s*.66,2.99,0,1.537,.115,3.13,0,0,-s*.421)
      base.box(tone,s*1.353,2.56,0,.09,.32,3.105)
      for(let j=0;j<8;j++)base.box(j%2?white:tone,s*1.397,2.493,-1.346+.387*j,.061,.303,.373)
      base.box(steel,-.059,.59,s*.85,.73,1.06,.085)
    }
    base.box(white,.11,1.103,0,1.32,.097,2.58)
    base.box(tone,.514,.707,0,.147,.734,2.497)
    base.box(white,-1.08,.695,0,.15,1.411,2.61)
    base.box(steel,0,2.595,0,.045,.04,2.79)
    for(let j=0;j<7;j++)base.pipe(light,.98,2.32,j*.39-1.17,.087,.16)
    for(let j=0;j<5;j++){
      const z=-.938+j*.47
      goods.box('#925332',.268,.105,z,.828,.19,.431)
      for(let k=0;k<3;k++) {
        const x=.046+k*.211, c=['#ebd690','#a7beb6','#d47b48','#83534d','#f5af40'][(i+j+k)%5]
        if(i===0||i===3){
          goods.pipe(c,x,.268,z,.19,.207+k*.026)
          goods.pipe('#714a39',x,.376+k*.013,z,.146,.029)
        }else if(i===1){
          goods.box('#76593d',x,.213,z,.182,.071,.32)
          goods.box(c,x,.296,z,.149,.15,.263)
        }else{
          goods.pipe(c,x,.24,z,.192,.227)
          goods.pipe('#36714b',x,.476,z,.071,.51)
          goods.box(j%2?'#f1b278':'#f88d80',x,.728,z,.151,.186,.192)
        }
      }
    }
    const zone=base.finish(root,'WestK · stalls '+i,-171.33,501.69+i*3.51)
    const stock=goods.finish(zone,'WestK · crafts')
    const rag=new Module()
    rag.box('#6d9597',0,0,0,.376,.051,.258)
    const cloth=rag.finish(zone,'WestK · wiping')
    const clerk=actor(zone,art,i,1.72,0)
    return (g:Game,state:ReturnType<typeof calendar>,yaw:number)=>{
      zone.visible=state.fair
      if(!state.fair)return
      const age=state.dry-i*.54
      const r=state.tables
      stock.visible=r>0
      stock.position.set((1-r)*-.68,.37+r*.782,0)
      cloth.visible=age>1&&age<9
      const z=Math.sin(age*2.15)*.978
      const wipe=cloth.visible
      cloth.position.set(.127+Math.cos(age*4.3)*.293,1.19,z)
      const serve=r>0&&r<1
      clerk(-.693,wipe?z:serve?.138:0,'right',g.time,wipe,wipe?-.108:.013,yaw,false,false)
    }
  })
}

function pitch(root:T.Group,art:Art) {
  const m=new Module()
  m.box(turf,0,.04,0,12.45,.127,15.76)
  for(let i=0;i<10;i++)m.box(i%2?'#7a9e58':'#69944c',0,.112,-6.84+i*1.52,11.88,.024,1.52)
  const line=(x:number,z:number,w:number,d:number)=>m.box(white,x,.132,z,w,.012,d)
  line(0,0,11.63,.076)
  m.add(new T.TorusGeometry(1.47,.043,5,32),white,0,.13,0,1,.65,1,Math.PI/2)
  for(const sign of sides){
    line(0,sign*7.31,11.63,.072);line(5.8*sign,0,.074,14.62)
    line(0,sign*5.08,6.18,.078)
    for(const side of sides){
      line(3.072*side,6.18*sign,.066,2.22)
      m.pipe(white,side*1.56,.962,7.324*sign,.09,1.727)
      m.pipe(white,side*1.56,.96,7.957*sign,.062,1.715)
    }
    for(let i=0;i<14;i++)m.box('#b9c9b5',-1.506+i*.233,.97,7.97*sign,.016,1.69,.022)
    for(let i=0;i<8;i++)m.box('#b9c9b5',0,.21+i*.21,7.974*sign,3.12,.022,.018)
    m.box(white,0,1.847,7.324*sign,3.21,.102,.099)
    for(let i=0;i<4;i++)m.add(new T.ConeGeometry(.161,.45,8),'#db7e2f',sign*5.9,.37,-6+i*4,1,1,1)
  }
  const zone=m.finish(root,'WestK · temporary pitch',-164.43,488.97)
  const ball=new T.Mesh(new T.IcosahedronGeometry(.153,1),new T.MeshLambertMaterial({color:'#ffe1ac'}))
  zone.add(ball)
  const players=Array.from({length:6},(_,i)=>actor(zone,art,[1,2,1,0,3,0][i],1.55+i%3*.073))
  const moves=[[-3.35,-4.9],[3,-2.75],[2.16,3.39],[-1.31,6.74],[-2.7,3],[2.26,1.17],[.91,-2.4],[-.68,-6.56]]
  return (g:Game,state:ReturnType<typeof calendar>,yaw:number)=>{
    zone.visible=state.playing
    if(!state.playing)return
    const t=g.time/1.85,pass=Math.floor(t)%8,k=t%1
    const [a,b]=moves[pass],[c,d]=moves[(pass+1)%8]
    // Passes decelerate on the turf. A lofted kick is under gravity until
    // the first bounce. Later bounces lose height.
    const u=1.23*k-.23*k*k
    const air=k*1.85
    let lift=0
    if(pass===2||pass===6) {
      const dt=air<1?air:air<1.53?air-1:air-1.53
      const duration=air<1?1:air<1.53?.53:.32
      lift=4.905*dt*(duration-dt)
    }
    ball.position.set(a+(c-a)*u,.286+lift,b+(d-b)*u)
    ball.rotation.x=(b+(d-b)*u)/.153
    for(const [i,player] of players.entries()){
      const home=(i%3-1)*3.25,z0=i<3?-2.8:2.8
      const chase=i===pass%6||i===(pass+1)%8%6
      const move=(j:number)=>{
        const [x,z]=moves[j],owns=i===j%6
        return owns?[x+(x>0?.52:-.52),z]:[home+x*.22,z0+z*.21]
      }
      const [x0,zz]=move(pass),[x1,z1]=move((pass+1)%8)
      player(x0+(x1-x0)*k,zz+(z1-zz)*k,chase?'left':'right',g.time*(chase?3.5:1.2),true,.146,yaw)
    }
  }
}

export function neighbourhoodDays(parent:T.Group,art:Art){
  const park=new T.Group(),friends=new T.Group()
  parent.add(park,friends)
  const tables=booths(park,art),match=pitch(park,art)
  const visits=Array.from({length:29},(_,i)=>actor(park,art,i%4,1.57+.06*(i%5)))
  const people=schedule({day:0,time:0,hour:0,rain:false,weatherSince:0,recovering:false}).map(({row})=>{
    const draw=actor(friends,art,row)
    const cover=parasol(row)
    friends.add(cover)
    const bag=new Module()
    bag.box(['#d0a854','#b47348','#316b70','#9d5166'][row],0,0,0,.422,.347,.186)
    bag.box('#ebc492',0,.071,.097,.388,.028,.016)
    for(const s of sides)bag.pipe('#714437',s*.114,.27,0,.021,.24)
    return {draw,cover,bag:bag.finish(friends,'Canton · bag')}
  })
  return (g:Game,yaw:number)=>{
    const state=calendar(g),locals=schedule(g)
    const {x,z}=g.p
    park.visible=Math.abs(x+162)<99 && Math.abs(z-502)<105
    friends.visible=Math.abs(x)<177 && Math.abs(z)<80
    if(friends.visible)for(const [i,{draw,cover,bag}] of people.entries()){
      const p=locals[i]
      const street=p.phase!=='home'&&(p.phase!=='work'||i===2)
      const z=p.phase==='walk'?-2.11-i*.51:-4.38
      const umbrella=clamp(g.rain?g.weatherSince*1.5:g.recovering?1-g.weatherSince/(1.5+i):0)
      cover.visible=street&&umbrella>.06
      cover.position.set(p.x,.659+umbrella*1.53,z-.17)
      cover.scale.setScalar(umbrella)
      bag.visible=street
      bag.position.set(p.x+.235,.987,z+.07)
      bag.rotation.y=yaw
      if(!street)draw.hide()
      else draw(p.x,z,p.left?'left':'right',p.meters,p.phase==='walk',.22,yaw)
    }
    if(park.visible){
      for(const table of tables)table(g,state,yaw)
      match(g,state,yaw)
      for(const [i,person] of visits.entries()){
        const atCourt=i<12
        if(atCourt&&state.weekend&&g.hour>=18.5&&g.hour<18.7&&state.dry>=33){
          const q=toWestStop(i,g.hour)
          person(q.x,q.z,q.dx*Math.cos(yaw)>q.dz*Math.sin(yaw)?'right':'left',g.time*1.51,q.walking,.19,yaw)
          continue
        }
        if(atCourt?i>=state.fans:i-12>=state.marketVisitors){person.hide();continue}
        const t=g.time*(i%3+1)*.33+i*5.15
        if(atCourt)person(sideline(i).x,sideline(i).z,'left',0,false,.07,yaw)
        else {
          const z=502.06+(i-12)%4*3.42+.633*Math.sin(t*.53)
          person(-169.77+Math.floor((i-12)/4)*.824,z,'left',t,Math.cos(t*.53)>.64,.2,yaw)
        }
      }
    }
    return {events:state,regulars:locals.map(p=>[p.id,p.phase,p.x])}
  }
}
