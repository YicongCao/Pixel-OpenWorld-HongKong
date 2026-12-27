import * as T from 'three'
import {Module,label,print,repeated,seeded,type Art} from './art'
import {gap} from './road'
import {princePaths,princeCrossings,princeGreen,princeLights} from './princeLayout'
import {princeBridge} from './princeBridge'
import {princeFront} from './princeFront'
import {princeLife} from './princeLife'
import type {Game} from './journey'

const pi=Math.PI,iron='#434751',amber='#dba83b',kerb='#b6b5a7',sides=[-1,1]
function grades(scene:T.Group,art:Art){
  const asphalt=new T.MeshLambertMaterial({map:repeated(art.asphalt,14,1.42)})
  const paver=new T.MeshLambertMaterial({map:repeated(art.paving,14.8,9),color:'#ccb8aa'})
  const red=new T.MeshLambertMaterial({map:repeated(art.paving,6.4,3.67),color:'#c58f7d'})
  const m=new Module()
  for(const [i,[x,z,w,d]] of [
    [-1005,-335,117,112],[-1116,-335,119,86],[-1196,-294,123,141],
    [-1246,-218,122,104],[-978,-272,46,35],[-994,-355,44,44],
  ].entries())m.box(paver,x,.08-i*.0027,z,w,.25,d)
  for(const [i,[x,z,w,d]] of [
    [-997.6,-312,5.27,83],[-1015,-347.2,28,36],[-1177,-294.21,109,3.49],
    [-1144.9,-305.3,3.286,32],[-1234.6,-244.97,4.51,86.31],[-1216,-265.71,41.5,8.21],
    [-1223.18,-205.43,22.98,4.49],[-1230.1,-293.66,9.346,4.23],
    [-1139.54,-317.64,2.76,13.57],[-984,-273.1,33,2.37],
    [-1232.65,-223.18,3.65,35.64],
  ].entries())m.box(i<4?paver:red,x,.174+.0011*i,z,w,.081,d)
  // Roads joining the walk. Crossings use the same low kerb as Nelson Street.
  const streets=[
    [-1004.1,-323.1,138,8.43,pi/2],[-973,-293.9,58,3.62,0],[-973,-322.01,57,3.56,0],
    [-969.08,-340.46,66.59,3.09,0],[-969,-345.74,66.52,2.51,0],
    [-1043.02,-336.62,80.89,5.52,.067],[-1142.12,-306.52,63,3.22,pi/2],
    [-1189,-290.98,96,2.62,.017],[-1189,-286.24,96,2.68,.017],
    [-1240.75,-253.59,143.42,7.59,pi/2-.029],[-1219,-234.36,38.38,3.203,.027],
    [-1215,-210.35,46,3.114,.027],
  ]
  streets.forEach(([x,z,w,d,yaw],i)=>{
    const r=new Module(),y=i<1||i===9?.229:.222+i*.0003
    r.box(asphalt,0,y-.036,0,w,.072,d)
    for(const s of sides){
      r.box(kerb,0,y+.017,s*(d/2+.036),w,.046,.147)
      for(const v of [.1,.247])r.box(amber,0,y+.021,s*(d/2-v),w,.013,.068)
    }
    if(d>4.2)for(let j=1;j<w-1;j+=4.522)r.box('#dddcd1',j-w/2,y+.021,0,1.618,.011,.066)
    r.finish(scene,'Prince · asphalt',x,z,yaw)
  })
  // Paths are independently selectable. Keep paving continuous at the
  // public path behind the wing wall and the two narrow pedestrian islands.
  for(const [k,points] of princePaths.entries()){
    if(points[0].y>.25)continue
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],len=gap(a,b),yaw=Math.atan2(a.z-b.z,b.x-a.x)
      const x=(a.x+b.x)/2,z=(a.z+b.z)/2
      if(k===3||k===24){
        m.box('#c6b9a6',x,.197,z,len+.04,.071,3.69,0,yaw)
        m.box(amber,x,.243,z,len-.16,.016,.82,0,yaw)
      }else if(len>6&&k!==28&&k!==0){
        m.box('#b99245',x,.232,z,len-.03,.015,.237,0,yaw)
        for(let j=0;j<len-1;j+=1.52){
          const u=j+.5-len/2
          m.box('#805841',x+Math.cos(yaw)*u,.243,z-Math.sin(yaw)*u,.027,.009,.251,0,yaw)
        }
      }
    }
  }
  m.finish(scene,'Prince · pavements')
  const controls=princeCrossings.map(([a,b],i)=>{
    const marks=new Module(),d=gap(a,b),y=a.y+.046
    const yaw=Math.atan2(a.z-b.z,b.x-a.x),n=Math.ceil(d/.478)
    const light=princeLights(i),l=new T.MeshBasicMaterial()
    if(light||i===4)for(let j=0;j<n;j++)
      marks.box(amber,(j+.5)*d/n,y,0,.184,.011,2.709)
    for(const s of sides){
      const x=s<0?0:d
      marks.box(amber,x,y+.007,0,.3,.027,1.712)
      if(light){
        const sgn=i===7||i===8?-s:s
        marks.pipe(iron,x,1.68,sgn*1.659,.093,2.987)
        marks.box('#29363b',x,2.566,sgn*1.659,.298,.713,.401)
        marks.box(l,x-s*.162,2.583,sgn*1.659,.07,.377,.234)
        marks.box('#dbc65c',x,1.109,sgn*1.659,.203,.284,.25)
        marks.box('#374043',x-s*.104,1.124,sgn*1.659,.035,.138,.135)
      }
    }
    marks.finish(scene,'Prince · crossing '+i,a.x,a.z,yaw)
    return (clock:number)=>l.color.set(princeGreen(i,clock)?'#59edb3':'#ff4639')
  })
  return (clock:number,wet:number)=>{
    for(const f of controls)f(clock)
    asphalt.color.setRGB(.91-.42*wet,.92-.31*wet,.98-.17*wet)
  }
}

function streetscape(scene:T.Group){
  const rand=seeded(1751)
  for(const [x,z,yaw,zh,en] of [
    [-998.86,-282.43,-pi/2,'亞皆老街','Argyle Street'],
    [-999.06,-298.51,-pi/2,'洗衣街','Sai Yee Street'],
    [-999.04,-325.76,-pi/2,'黑布街','Hak Po Street'],
    [-995.51,-337.49,-pi/2,'染布房街','Yim Po Fong Street'],
    [-1145.79,-307.95,-pi/2,'弼街','Bute Street'],
    [-1155.43,-293.27,0,'洗衣街','Sai Yee Street'],
    [-1236.71,-272.24,-pi/2,'太子道西','Prince Edward Road West'],
    [-1232.64,-266.78,0,'花園街','Fa Yuen Street'],
    [-1235.46,-238.09,-pi/2,'通菜街','Tung Choi Street'],
    [-1231.06,-207.47,pi/2,'西洋菜南街','Sai Yeung Choi St South'],
  ] as const){
    const m=new Module(),face=print(label(zh,en,'#1a2633','#e8e3cf'))
    m.pipe('#848584',0,1.75,0,.082,3.273)
    m.pipe(iron,0,.354,0,.168,.395)
    m.box(iron,0,3.126,0,2.825,.804,.164)
    for(const s of sides)m.panel(face,0,3.126,.087*s,2.748,.731,0,s===1?0:pi)
    m.finish(scene,'Prince · street blade',x,z,yaw)
  }
  const crown=new T.DodecahedronGeometry(1)
  for(const [i,[x,z]] of [[-999,-288],[-999.13,-313.8],[-999.33,-333],[-1009,-306],[-1013,-343],
    [-1068,-332],[-1080,-331],[-1118,-321.8],[-1145.79,-298],[-1159.18,-297.67],
    [-1169.2,-297.6],[-1180.7,-297.8],[-1194.3,-297.82],[-1205.21,-297.82],[-1216,-297.84],
    [-1229,-297.46],[-1236.46,-278.06],[-1236.56,-253.79],[-1236.19,-222.26]].entries()){
    const m=new Module(),h=3.61+rand()*1.861
    m.box('#88796b',0,.327,0,1.38,.273,1.52)
    m.box('#605847',0,.48,0,1.221,.077,1.347)
    m.pipe('#665044',0,h/2,0,.269,h)
    for(let j=0;j<10;j++)m.add(crown,['#446544','#50794b','#628943','#88a956'][j%4],
      (rand()-.5)*2.63,h+rand()*1.43,(rand()-.5)*2.21,1+rand()*.633,1+rand()*.647,1.417,rand(),rand())
    if(i%3===0){
      m.pipe(iron,.523,3.142,.48,.118,5.861)
      m.box('#989594',.523,6.049,.424,.333,.225,1.32)
      m.box('!#fff2be',.523,5.907,.412,.32,.063,1.227)
    }
    m.finish(scene,'Prince · trees',x,z)
  }
}

// Only cut foreground details. Floor, escalator steps and structural supports
// remain, including the surface underneath anyone approaching from either side.
export function princeStreet(parent:T.Group,art:Art){
  const scene=new T.Group(),people=new T.Group()
  scene.name='Prince Edward'
  parent.add(scene)
  const traffic=grades(scene,art),treads=princeBridge(scene,art)
  princeFront(scene,art)
  streetscape(scene)
  const life=princeLife(scene,people,art)
  const cells=scene.children.map(obj=>{
    const box=new T.Box3().setFromObject(obj),center=box.getCenter(new T.Vector3())
    const staticFloor=/deck|asphalt|pavements|slab|tread chain|nosings/.test(obj.name)
    const large=/facade|canopy|MKK entrance|PRE steps|building plate/.test(obj.name)
    const canopy=obj.name.endsWith('canopy')
    const pad=large?new T.Vector3(2.97,.73,2.97):new T.Vector3(.38,.27,.38)
    const mask=box.clone().expandByVector(pad)
    return {obj,box,mask,center,large,canopy,staticFloor}
  })
  scene.add(people)
  const point=new T.Vector3(),dir=new T.Vector3(),ray=new T.Ray(),hit=new T.Vector3()
  return (g:Game,yaw:number,eye?:T.Vector3)=>{
    const {x,y,z}=g.p
    scene.visible=!g.rail&&x< -912&&x> -1306&&z> -430&&z< -148
    if(!scene.visible)return 0
    point.set(x,y+1.18,z)
    if(eye)dir.subVectors(eye,point).normalize()
    else dir.set(Math.sin(yaw),.523,Math.cos(yaw)).normalize()
    ray.set(point,dir)
    for(const {obj,box,mask,center,large,canopy,staticFloor} of cells){
      const distance=box.distanceToPoint(point)
      obj.visible=distance<(large?71:60)
      if(!obj.visible||distance>42)continue
      // Looking out from Luen Wan Street from under the upper escalator.
      if(y<4.94&&(z< -330.57||z< -329.38&&x< -1093)&&x< -1088&&x> -1108&&box.max.y>7.5&&
        box.min.z> -336.4&&box.max.z< -325.8&&box.min.x< -1091){
        obj.visible=false;continue
      }
      if(staticFloor)continue
      if(canopy&&distance<7.2){obj.visible=false;continue}
      const toward=(center.x-x)*dir.x+(center.z-z)*dir.z
      if(large&&toward<.1)continue
      if(!large&&box.max.y<y+1.28)continue
      if(ray.intersectBox(mask,hit)&&hit.distanceToSquared(point)<38*38)obj.visible=false
    }
    treads(g.clock)
    traffic(g.clock,g.rainAmount)
    return life(g,yaw)
  }
}
