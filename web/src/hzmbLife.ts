import * as T from 'three'
import { Module, type Art } from './art'
import { actor } from './actor'
import { bar, edge, ink, ivory, night, pearl, sides, steel, type Frame, type PortKit } from './hzmbKit'
import { path2, trafficTime, upper, type UV } from './hzmbLayout'
import { clamp } from './road'

const luggage=['#a44c3c','#df9f3a','#5e91a3','#297973','#70536b','#ad7857']
const wheel='#22242a',carbon='#4a4c52'
function suitcase(m:Module,x:number,y:number,z:number,tone:string,onCart:boolean){
  const top=y+.363
  m.box(tone,x,top,z,.284,.576,.442)
  m.box('#524c43',x+.069,top,z,.031,.571,.461)
  for(let j=-1;j<=1;j++)m.box(tone,x-.139,top,z+.123*j,.052,.439,.039)
  m.box(carbon,x,y+.656,z,.106,.058,.181)
  m.box(ivory,x+.108,y+.553,z+.232,.092,.158,.021)
  for(const i of sides){
    m.box(wheel,x,y+.056,z+.183*i,.127,.104,.059)
    if(!onCart)m.box(edge,x+.092,y+.798,z+.089*i,.026,.312,.028)
  }
  if(!onCart)m.box(ink,x+.094,y+.949,z,.055,.063,.221)
}

function trolley(m:Module,x:number,y:number,z:number,loaded:number){
  m.box(steel,x,y+.179,z,.875,.091,.589)
  m.box('#667580',x,y+.221,z,.847,.043,.531)
  for(const s of sides){
    const v=z+.269*s
    bar(m,edge,[x-.263,y+.196,v],[x-.459,y+.989,v],.054)
    m.box(steel,x-.456,y+.969,v,.31,.036,.056)
    m.box(wheel,x+.342,y+.071,v,.148,.157,.066)
    m.box(wheel,x-.328,y+.085,v,.175,.17,.089)
  }
  m.box('#22457a',x-.454,y+1.023,z,.126,.076,.642)
  m.box(steel,x-.298,y+.914,z,.307,.094,.526)
  m.box(pearl,x-.165,y+.977,z,.044,.106,.511)
  m.box('#194467',x-.364,y+.65,z,.048,.372,.495,0,0,.226)
  m.box(ivory,x-.399,y+.674,z,.038,.054,.36,0,0,.226)
  if(loaded>=0){
    suitcase(m,x+.216,y+.242,z,luggage[loaded%luggage.length],true)
    m.box(night,x-.102,y+.444,z,.304,.397,.482)
    m.box('#bc7349',x-.112,y+.704,z,.266,.154,.404)
    m.box('#dccaba',x-.12,y+.771,z,.095,.06,.426)
  }
}

function racks(k:PortKit){
  const m=new Module(),bases=new Module()
  for(const [u,z] of [[48.33,-26.2],[48.46,-12.138],[48.156,9.737],[48.203,33.023]]){
    for(let j=0;j<4;j++)trolley(m,u+.397*j,.217,z,-1)
    bases.box('#66777a',u+.43,.233,z,2.383,.042,.833)
    for(const s of sides)bases.box('#e0bc4c',u+.43,.266,z+s*.364,2.331,.049,.063)
  }
  // Bridge the small break between the low covers and the long platforms.
  for(const [x,z,w] of [[25.164,-10.483,5.147],[25.508,-23.041,2.775],[23.921,25.127,1.184]]){
    bases.box('#bdb8a4',x,.079,z,w,.251,2.914)
    for(const s of sides)bases.box('#cdab66',x,.211,z+s*1.297,w,.014,.083)
  }
  k.place(m,'nested luggage trolleys',84)
  k.place(bases,'trolley stands and platform seams',152,'never')
}

const aisle=(z:number,join:number,v:number,end:number,x:number):UV[]=>[
  [50.43,z],[46.53,z],[x,z],[x,join],[39.169,join],[28.447,join],[22.684,v],[end,v],
]
const itineraries=[
  aisle(.714,-10.121,-9.717,-28.532,43.651),
  aisle(-17.552,-23.346,-23.885,-30.342,44.212),
  aisle(21.298,25.693,25.909,-26.451,43.747),
  [[45.737,-37.789],[46.19,-23.778],[46.193,-17.362],[50.58,-17.362]],
] as UV[][]
const walks=itineraries.map(path2)

export function portLife(k:PortKit,art:Art){
  racks(k)
  const people=new T.Group()
  people.name='HZMB · travellers'
  k.world.add(people)
  const personas=[
    // Walking from an arrivals gate, destination, separation in seconds,
    // atlas pose and party type: 0 hands free, 1 case, 2 loaded trolley.
    [0,0,3,2],[0,1.62,2,0],[0,14,0,1],[0,29,1,0],[0,38,3,1],
    [1,4,1,1],[1,19,2,0],[1,34,0,2],[2,7,3,2],[2,21,1,1],[2,23,2,0],
    [3,1,1,1],[3,8,3,0],
  ]
  const walkers=personas.map(([lane,offset,row,load],i)=>{
    const m=new Module()
    if(load===2)trolley(m,.851,0,0,i)
    if(load===1)suitcase(m,-.558,0,.188,luggage[i%luggage.length],false)
    const item=load?m.finish(people,load===2?'luggage cart':'roller case',50,-17.28):null
    const person=actor(people,art,row,1.648+(i%4)*.056)
    person(50,-17.28,'right',0,false)
    person.hide()
    return {lane,offset,item,person,path:walks[lane],i}
  })
  const waiting=[
    [-23.121,-10.853,1],[-17.368,-10.665,0],[2.183,-10.854,2],[10.749,-10.807,3],
    [11.997,-10.838,0],[-3.804,-23.174,2],[5.22,-23.112,1],[6.861,-23.086,0],
    [13.514,24.619,3],[11.964,24.756,1],[48.039,-5.397,1],[48.009,15.65,2],
  ].map(([x,z,row],i)=>{
    const person=actor(people,art,row,1.684+.041*(i%4))
    person(x,z,'left',0,false)
    person.hide()
    return {x,z,i,person}
  })
  const cases=new Module()
  for(const i of [0,1,3,5,7,8,10,11]){
    const {x,z}=waiting[i]
    suitcase(cases,x-.493,.218,z-.125,luggage[i%luggage.length],false)
  }
  const bags=cases.finish(people,'platform cases')

  return (f:Frame)=>{
    const far=f.x< -131||f.x>157||Math.abs(f.z)>143
    people.visible=!far
    if(far)return 0
    let total=0
    const ca=Math.cos(f.angle),sa=Math.sin(f.angle)
    function inView(x:number,z:number){
      const u=x-f.x,v=z-f.z
      const side=u*ca-v*sa,depth=u*sa+v*ca
      if(u*u+v*v>87*87)return false
      if(f.follow)return depth<17&&depth> -39&&Math.abs(side)<21-.57*depth
      return depth<3&&Math.abs(side)<13-1.495*depth
    }
    for(const {lane,path,offset,item,person,i} of walkers){
      const speed=lane===3?1.093:1.206
      const cycle=path.total/speed+7.343
      const t=trafficTime(f.time-offset,cycle)
      const s=clamp(speed*t/path.total)*path.total
      const p=path.at(s)
      const y=lane===3?upper+.085:.219
      const active=t<cycle-7.343&&inView(p.x,p.z)&&(i%3!==1||f.hour>=6&&f.hour<=22)
      if(!active){
        person.hide()
        if(item)item.visible=false
        continue
      }
      const right=Math.cos(p.yaw-f.angle)>=0
      person(p.x,p.z,right?'right':'left',s,true,y,f.angle)
      if(item){
        item.visible=true
        item.position.set(p.x,y,p.z)
        item.rotation.y=p.yaw
      }
      total++
    }
    bags.visible=false
    for(const {x,z,i,person} of waiting){
      if(!inView(x,z)||((i===2||i===4||i===6)&&f.dark>.91)){
        person.hide();continue
      }
      const sit=i>=10
      const side=Math.cos(f.angle)*(i%3===1?1:-1)
      person(x,z,side>0?'right':'left',0,false,sit?.742:.224,f.angle,sit)
      bags.visible=true
      total++
    }
    return total
  }
}
