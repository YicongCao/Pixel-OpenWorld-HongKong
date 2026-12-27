import * as T from 'three'
import { actor } from './actor'
import { Module, type Art } from './art'
import { airFloor } from './airportLayout'
import { aqua, bar, dark, p, shell, sides, steel, type Frame } from './airportKit'
import { airportMotion } from './airportTraffic'
import { clamp } from './road'
import { meetArrival } from './airLakeFlow'

const {rail,arrival,check,curb,bus}=airFloor
const tones=['#cb6b2f','#17747b','#b83d43','#4865a4','#c7932d']
const tire=new T.CylinderGeometry(.5,.5,1,10).rotateZ(Math.PI/2)
function caseModel(m:Module,x:number,y:number,z:number,i:number,extend=true) {
  const colour=tones[i%tones.length]
  m.box(dark,x,y+.107,z,.442,.114,.29)
  m.box(colour,x,y+.399,z,.474,.611,.316)
  m.box('#594d4a',x,y+.398,z,.481,.618,.049)
  for(const s of sides) {
    const u=x+s*.156
    m.box(dark,u,y+.056,z,.066,.102,.207)
    m.box(s===1?'#c7c9af':dark,x,y+.738,z+s*.048,.216,.062,.065)
    for(let j=-1;j<=1;j++)m.box(colour,x+j*.112,y+.419,z+s*.166,.065,.48,.033)
    if(extend)m.box(steel,x+s*.093,y+.84,z,.029,.334,.041)
  }
  if(extend)m.box(dark,x,y+1.019,z,.227,.051,.063)
  m.box(shell,x-.087,y+.637,z-.172,.089,.167,.038)
}
function trolley(m:Module,x:number,y:number,z:number,loaded:boolean){
  m.box(steel,x,y+.174,z,.69,.081,.949)
  for(const s of sides){
    const u=x+.291*s
    bar(m,p(u,y+.176,z-.161),p(u,y+1.009,z-.562),steel,.049)
    bar(m,p(u,y+.181,z+.281),p(u,y+.837,z-.46),steel,.054)
    for(const v of sides)m.add(tire,dark,u,y+.071,z+.383*v,.061,.151,.151)
  }
  m.box(aqua,x,y+1.017,z-.565,.761,.078,.084)
  m.box(dark,x,y+.819,z-.421,.652,.192,.14)
  m.box(steel,x,y+.273,z+.431,.712,.178,.065)
  if(loaded){
    m.box('#b18345',x,y+.414,z-.171,.682,.41,.351)
    m.box('#d4b79a',x,y+.419,z-.181,.131,.442,.35)
    caseModel(m,x,y+.21,z+.162,2,false)
  }
}

// Each knot has a local time and a real floor. Equal coordinates specify
// dwell rather than elapsed walking distance. Restart only behind a doorway.
type Knot=[t:number,x:number,z:number,y?:number]
function trace(knots:Knot[],time:number,floor:number) {
  if(time<knots[0][0]||time>knots[knots.length-1][0])return
  let dist=0
  for(let i=1;i<knots.length;i++){
    const [ta,x,z,y=floor]=knots[i-1],[tb,a,b,c=floor]=knots[i]
    const dx=a-x,dz=b-z,len=Math.hypot(dx,dz)
    if(time<=tb){
      const k=(time-ta)/(tb-ta)
      return {x:x+dx*k,z:z+dz*k,y:y+(c-y)*k,dx,dz,dist:dist+k*len}
    }
    dist+=len
  }
}

// These are staged shifts, separate from the player, rail timetable and
// road network. A different group of passengers uses each side of the stack.
export function travellers(parent:T.Group,art:Art){
  const group=new T.Group()
  group.name='AIR · travellers'
  parent.add(group)
  const people=Array.from({length:16},(_,i)=>actor(group,art,i%4,[1.68,1.79,1.74,1.73][i%4]))
  const bags=Array.from({length:10},(_,i)=>{
    const m=new Module()
    caseModel(m,0,0,0,i)
    return m.finish(group,'AIR · cabin bag')
  })
  const loaded=new Module()
  trolley(loaded,0,0,0,true)
  const cart=loaded.finish(group,'AIR · luggage trolley')
  const empty=new Module()
  for(let i=0;i<6;i++)trolley(empty,-8.09,arrival,29.71+i*.49,false)
  const park=empty.finish(group,'AIR · trolley bay')
  const ticket=new Module()
  ticket.box('#ebdebc',1.84,arrival+1.08,39.76,.79,.41,.048)
  ticket.box('#c8424e',1.66,arrival+1.11,39.73,.198,.249,.031)
  for(const i of [0,1,2])ticket.box('#365464',1.94,arrival+1.14-i*.078,39.73,.26,.035,.027)
  const placard=ticket.finish(group,'AIR · meet and greet')
  const incoming=actor(group,art,1,1.746),carry=new Module()
  incoming.mesh.name='AIR · arrival to bus link'
  incoming.mesh.material.alphaHash=true
  incoming.mesh.material.alphaTest=.024
  caseModel(carry,0,0,0,4)
  const bag=carry.finish(group,'AIR · rollaboard')
  return (f:Frame,time:number,hour:number,feeder:number)=>{
    const dx=Math.cos(f.angle),dz=Math.sin(f.angle)
    const daytime=hour>=5.6||hour<=1
    const near=(x:number,z:number,y:number)=>Math.abs(y-f.y)<3.25&&Math.hypot(x-f.x,z-f.z)<24
    let count=0,used=0
    function pose(row:number,x:number,z:number,y:number,u=0,v=0,dist=0,sit=false) {
      if(count===people.length||!near(x,z,y))return false
      const draw=people[count++]
      const horizontal=u*dx-v*dz
      draw.shift(row%4)
      draw(x,z,horizontal<0?'left':'right',dist,!!(u||v),y+(sit?.496:0),f.angle,sit)
      return true
    }
    function suitcase(x:number,z:number,y:number) {
      if(!near(x,z,y)||used===bags.length)return
      const obj=bags[used++]
      obj.visible=true
      obj.position.set(x,y,z)
    }
    function stroll(row:number,t:number,floor:number,knots:Knot[],side=0) {
      const r=trace(knots,t,floor)
      if(!r||!pose(row,r.x,r.z,r.y,r.dx,r.dz,r.dist))return
      if(side)suitcase(r.x+side*.529,r.z-.044,r.y)
      return r
    }
    cart.visible=false
    incoming.hide()
    bag.visible=false
    const entry=meetArrival(time)
    if(entry&&near(entry.x,entry.z,entry.y)){
      const {x,y,z,bagX,bagZ,dist}=entry
      const face=entry.dx*dx-entry.dz*dz<0?'left':'right'
      const alpha=entry.alpha*clamp((Math.hypot(f.x-x,f.z-z)-.549)/.624)
      incoming.mesh.material.opacity=alpha
      incoming(x,z,face,dist,!!(entry.dx||entry.dz),y,f.angle,false,alpha>.53)
      bag.position.set(bagX,y+.013,bagZ)
      bag.visible=alpha>.326
    }
    park.visible=near(-8.09,30.71,arrival)
    placard.visible=near(1.84,39.76,arrival)
    if(f.y>check-3.25&&f.z>7){
      // One vehicle unloads per cycle. The passenger passes between the
      // bollards and rolls a bag down the long slope to the self check-in.
      stroll(1,(time+52)%58,curb,[
        [0,-13.73,10.22],[2,-13.73,12.89],[4,-13.88,15.4],[5.4,-13.88,17.25],
        [26,-14.01,43.44,check],[29,-14.31,47.74,check],[35,-22.88,48.89,check],
        [37.1,-22.88,51.79,check],[45,-22.88,51.79,check],[47,-22.91,49.07,check],
        [54,-32.84,49.21,check],[58,-38.05,49.21,check],
      ],1)
      if(f.z>24&&f.y<check+2.6){
        // The case leaves its owner, is lifted on to the belt and disappears
        // through the rear of the counter. No departure board numbers are live.
        for(const [i,u] of [-6.7,-18.105,-31.105].entries()){
          const t=(time+8.83*i+3)%34
          const a=stroll(i+2,t,check,[[0,u-6,45.41],[5,u,49.15],[8,u,52.99],
            [15,u,52.99],[18,u,49.69],[23,u-6.61,49.53],[31,u-17.01,49.53]])
          if(a&&t<14.8)suitcase(u+.58+Math.min(0,a.x-u),t<9?a.z:52.99+clamp((t-9)/1.7)+4.29*clamp((t-10.7)/4.1),
            check+.68*clamp((t-9)/.86))
          pose(i+1,u-.436,55.68,check+.34)
        }
        pose(1,7.22,47.93,check)
        pose(3,10.26,47.91,check)
        suitcase(9.65,47.91,check)
        pose(3,16.48,61.06,check,0,0,0,true)
        pose(0,15.29,61.06,check,0,0,0,true)
        pose(2,4.75,63.55,check)
        suitcase(4.14,63.21,check)
      }
    }
    if(daytime&&f.x<22&&f.y>=rail-2.2&&f.y<check+1.8){
      // Leave the train only after its doors open and cross the glazed link.
      for(const i of [0,1,2]){
        const u=1.35-i*1.14
        stroll(i,(time+58-2.3*i)%70,rail,[
          [0,-5.43,-14.21],[5,-5.43,-7.51],[10,u,-4.28],[16,u,3.43],[33,u+.23,26.8],
          [46,u+.56,43.42,check],[49,u+.67,47.99,check],[54,8.63,47.44,check],
          [64,22.25,46.21,check],[69,28.65,46.2,check],
        ],i===1?0:i===0?1:-1)
      }
    }
    if(f.y<=arrival+2.68&&f.x<33){
      pose(1,1.84,39.47,arrival)
      pose(3,.64,39.38,arrival)
      pose(0,8.14,39.53,arrival)
      // Leave the receiving line, point out the bus signs, then step back.
      stroll(3,time%201,arrival,[[0,11.481,39.22],[10,11.481,39.22],[13,11.481,36.41],
        [17.64,11.481,36.41],[20.64,11.481,39.22],[201,11.481,39.22]])
      pose(1,-10.12,30.19,arrival,0,0,0,true)
      suitcase(-10.75,29.83,arrival)
      pose(2,-15.83,33.31,arrival)
      pose(0,-16.67,35.32,arrival)
      // A family clears the barrier before turning towards the rail link.
      const t=(time+38)%67
      for(const i of [0,1]){
        const u=i*1.08
        const guest=stroll(i+2,t,arrival,[
          [0,5.14+u,44.49],[5.23,5.14+u,37.51],[7.48,2.25+u,36.81],[14,2.25+u,36.81],
          [22,2.25+u,25.14],[26,-3.88+u,23.09],[43,-3.88+u,-1.79],[46,-8.43+u,-2.31],
          [50,-11.52+u,-5.69],[55,-11.52+u,-12.51],[56,-11.52+u,-14.33],
        ],i===1?1:0)
        if(guest&&i===0){
          cart.visible=true
          cart.rotation.y=Math.PI
          cart.position.set(guest.x,guest.y,guest.z-.953)
        }
      }
      stroll(0,(time+7)%39,arrival,[[0,-27.46,37.94],[11,-19.63,25.47],
        [22,-3.94,25.57],[34,12.54,25.73],[39,19.29,25.53]],1)
    }
    if(f.x> -16&&f.y<arrival+1.69&&f.z<13){
      // The two sloped approaches have different grades and their own landing.
      for(const i of [0,1]){
        const t=(time+12+i*46)%92
        const v=i?-.98:1
        stroll(2+i,t,arrival,[[0,-.86,9.47],[9,-.86,-2.47],[14,-7.54,-2.7],[17,-7.54,-6.79+v],
          [19,-5.11,-6.79+v],[31,9.5,-6.81+v,3.56],[34,13.48,-6.78+v,3.56],
          [56,42.78,-7.26+v,bus],[58,44.72,-7.26+v,bus],[66,44.72,-18.85,bus],
          [92,78.09,-19.11,bus]],i?-1:0)
      }
    }
    if(f.x>54&&f.y<2.1){
      const {busTime}=airportMotion(feeder)
      // A11 follows A21 in the shared bay. Move the line forward only after
      // both leaves have opened. The nearest door is 4.91 along the body.
      const slot=busTime
      for(let i=0;i<5;i++){
        const u=98.31-i*1.49,t=slot<10?slot:slot-72
        const door=-8.91+i*2.82
        const wait=u-1.54*Math.max(0,-12-t)
        const x=wait+(98.31-u)*clamp((t+9)/(door+9))
        const z=-16.52+1.76*clamp((t-door)/1.48)
        if(t>door+1.5)continue
        const moving=t< -12||t> -9
        const y=bus+.268*clamp((z+15.42)/.56)
        if(pose(i,x,z,y,moving?1:0,0,Math.max(0,x-48)+Math.abs(z+16.52))&&i%2===1)suitcase(x-.53,z,y)
      }
      stroll(2,(time+9)%54,bus,[[0,129,-19.74],[54,54.21,-19.71]],1)
    }
    for(let i=count;i<people.length;i++)people[i].hide()
    for(let i=used;i<bags.length;i++)bags[i].visible=false
    return count+Number(bag.visible)
  }
}
