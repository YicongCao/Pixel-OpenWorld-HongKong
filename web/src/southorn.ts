import * as T from 'three'
import { Module,label,paint,print,repeated,shade,type Art } from './art'
import { courtPlayer } from './courtPlayers'
import { clips } from './courtAtlas'
import { actor } from './actor'
import { local,type Point } from './road'
import { basketPlay,footballPlay,pitch,pads,busy,onCourt } from './southornPlay'

const pi=Math.PI,sides=[-1,1],steel='#a8b1b2',blue='#405b68',chalk='#f3eadd',green='#236051'
const ring=new T.TorusGeometry(1,.021,4,32)
const ball=new T.IcosahedronGeometry(.5,1)
function mark(m:Module,x:number,z:number,w:number,d:number){
  m.box(chalk,x,.244,z,w,.01,d)
}
function rectangles(m:Module,w:number,d:number){
  for(const s of sides){
    mark(m,0,d*s,w*2,.092)
    mark(m,w*s,0,.092,d*2)
  }
  mark(m,0,0,.083,d*2)
}
function turf(m:Module){
  for(let i=-6;i<=6;i++)m.box(i%2?'#5ba17c':'#629d82',i*2.321,.201,0,2.321,.072,18.47)
  rectangles(m,14.545,8.841)
  m.add(ring,chalk,0,.252,0,3.241,3.241,1,pi/2)
  m.pipe(chalk,0,.249,0,.235,.011)
  for(const s of sides){
    mark(m,10.373*s,0,.11,10.241)
    mark(m,12.492*s,5.091,4.24,.092)
    mark(m,12.492*s,-5.091,4.24,.092)
    for(const d of sides){
      m.pipe('#e6ded1',s*14.441,1.383,d*2.397,.119,2.274)
      m.box(steel,14.867*s,1.388,2.38*d,.063,2.398,.074,0,0,s*.303)
    }
    m.pipe(chalk,14.441*s,2.528,0,.132,4.922,pi/2)
    for(let j=0;j<15;j++)m.box('#abaea5',14.859*s,1.373,-2.38+j*.34,.019,2.39,.019,0,0,s*.307)
    for(let j=0;j<7;j++)m.box('#a9b1ab',(15.161-j*.088)*s,.511+j*.279,0,.021,.019,4.739)
  }
}

function basketball(scene:T.Object3D){
  const m=new Module()
  m.box('#498d7d',0,.203,0,13.778,.066,6.674)
  rectangles(m,6.189,3.14)
  m.add(ring,chalk,0,.258,0,.893,.893,1,pi/2)
  for(const s of sides){
    m.box('#b77361',4.942*s,.238,0,2.369,.009,2.553)
    for(const t of sides)mark(m,4.978*s,t*1.314,2.363,.091)
    mark(m,3.766*s,0,.087,2.616)
    m.add(ring,chalk,3.766*s,.249,0,1.294,1.294,1,pi/2)
    m.pipe(green,6.344*s,1.823,0,.141,3.21)
    m.box(green,5.948*s,3.186,0,.893,.122,.119)
    m.box('#d9d9ca',5.618*s,3.188,0,.092,1.22,1.836)
    for(const t of sides){
      m.box('#b9523e',5.563*s,3.041,t*.42,.026,.587,.062)
      m.box('#b9523e',5.563*s,3.041+t*.27,0,.021,.049,.914)
    }
    m.add(new T.TorusGeometry(.271,.024,4,16),'#ca522f',5.259*s,3.016,0,1,1,1,pi/2)
    for(let k=0;k<8;k++){
      const theta=k*pi/4
      m.box(chalk,5.259*s+.198*Math.cos(theta),2.831,.198*Math.sin(theta),.021,.347,.022,.29,pi/2-theta)
    }
  }
  m.finish(scene,'Southorn · baskets')
}
function stands(ground:T.Object3D,scene:T.Object3D){
  const m=new Module(),roof=new Module(),marking=new Module()
  for(let i=0;i<7;i++){
    const y=.531+i*.376,z=43.61+i*.71
    m.box('#c2b7a8',1112.3,y-.271,z,21.3,.542,.737)
    for(const s of sides){
      m.box(i%2?'#d6baac':'#628992',1112.3+5.372*s,y+.022,z,9.372,.053,.432)
      for(let j=0;j<11;j++)m.box('#7b7775',1112.3+s*(1.327+j*.827),y+.049,z,.024,.011,.415)
    }
  }
  for(let i=0;i<5;i++){
    const x=1101.281+i*5.52
    roof.pipe(blue,x,4.437,48.12,.193,6.862)
    roof.box(blue,x,7.393,44.995,.143,.304,6.698,.116)
    roof.box('#6c8388',x,6.454,46.713,.147,.186,3.41,.673)
    roof.box('!#fceab5',x,7.39,43.519,.294,.128,2.188,.116)
    if(i<4)roof.box('#8a938d',x+2.768,7.617,44.94,5.561,.201,6.902,.116)
  }
  for(let j=0;j<22;j++)roof.box('#a9aa9f',1101.1+j*1.063,7.716,44.95,.08,.122,6.966,.116)
  marking.box('#b1a79e',0,1.531,-.827,6.401,2.654,.632)
  marking.box('#783f37',0,.642,-.381,6.52,.843,1.193)
  const plate=print(label('修 頓 遊 樂 場','SOUTHORN PLAYGROUND','#23282c','#b3a8a0',504))
  marking.panel(plate,0,1.866,-.49,5.811,1.249)
  for(let i=0;i<16;i++)marking.add(ball,i%3?'#45744c':'#72814b',-2.974+i*.399,1.151,-.161,.63,.503,.681)
  m.finish(ground,'Southorn · seating')
  roof.finish(scene,'Southorn · roof')
  marking.finish(scene,'Southorn · sign',1123.494,13.375,pi/2)
}

function sidelines(scene:T.Object3D){
  const mesh=print(paint(96,96,c=>{
    c.strokeStyle='#234a49';c.lineWidth=3
    for(let x=-96;x<=192;x+=24)for(const d of sides){
      c.beginPath();c.moveTo(x,0);c.lineTo(x+d*72,96);c.stroke()
    }
  }))
  mesh.map!.wrapS=mesh.map!.wrapT=T.RepeatWrapping
  mesh.map!.repeat.set(5,2)
  for(const s of sides){
    const m=new Module()
    for(let j=-3;j<=3;j++){
      const z=j*3.22
      m.pipe(green,0,3.041,z,.085,5.684)
      if(j<3){
        m.box(green,0,5.83,z+1.61,.098,.097,3.223)
        m.panel(mesh,0,3.026,z+1.61,3.231,5.582,0,pi/2)
      }
    }
    const p=local(pitch,s*15.433,0)
    m.finish(scene,'Southorn · goal net',p.x,p.z,pitch.yaw)
  }
  for(const [x,z] of [[1091.297,24.706],[1090.587,37.59],[1124.63,24.435],[1123.86,38.362]]){
    const m=new Module()
    m.pipe('#727979',0,6.49,0,.229,12.477)
    m.box('#4e6568',0,12.46,0,.211,.163,2.963)
    for(let k=-2;k<=2;k++){
      m.box('#b6b5b2',0,12.701,k*.618,.506,.592,.585,0,0,-.281)
      m.box('!#f5deb9',.23,12.631,k*.618,.091,.497,.487,0,0,-.281)
    }
    m.finish(scene,'Southorn · lamps',x,z,x<1100?0:pi)
  }
}

function games(scene:T.Group,art:Art) {
  const root=new T.Group()
  root.name='Southorn · people'
  scene.add(root)
  const seats=Array.from({length:17},(_,i)=>actor(root,art,i%4,1.56+(i%3)*.081))
  const players=Array.from({length:8},(_,i)=>courtPlayer(root,art,i%2,1.634+(i%3)*.056))
  const team=pads.map((_,j)=>[courtPlayer(root,art,2+j%2,1.694),courtPlayer(root,art,3-j%2,1.646)])
  function makeBall(soccer=false){
    const m=new Module()
    const shell=soccer?'#fbefd7':'#d8692c',r=soccer?.159:.149
    m.add(ball,shell,0,0,0,2*r,2*r,2*r)
    for(let i=0;i<3;i++)m.add(new T.TorusGeometry(r-.007,.009,4,12),'#40332e',0,0,0,1,1,1,0,i*pi/3)
    if(soccer)for(const s of sides)m.add(ball,'#232e36',s*r,0,0,.032,.113,.119)
    const obj=m.finish(root,'Southorn · ball')
    const shadow=new T.Mesh(new T.PlaneGeometry(.563,.321),shade(art.contact))
    shadow.rotation.x=-pi/2
    root.add(shadow)
    return (p:Point,y:number,t:number,show:boolean)=>{
      obj.visible=shadow.visible=show
      obj.position.set(p.x,.22+y,p.z)
      obj.rotation.set(t*.573,t,t*.215)
      shadow.position.set(p.x,.263,p.z)
      shadow.material.opacity=.777/(1+y*.416)
    }
  }
  const match=makeBall(true),balls=pads.map(()=>makeBall())
  return (time:number,hour:number,rain:boolean,day:number,yaw:number)=>{
    const play=onCourt(hour,rain),full=busy(hour,day)
    const n=play?(full?16:8):rain?3:0
    root.visible=play||n>0
    if(!root.visible)return 0
    for(const [j,a] of seats.entries()){
      if(j>=n){a.hide();continue}
      const side=j%2?-1:1, row=(Math.floor(j/2)*5+1)%6
      a.shift((Math.floor(j/2)+j)%4)
      a(1112.29+side*(1.47+Math.floor(j/2)*1.166),43.57+.71*row,'front',0,false,.556+.376*row,yaw,true)
    }
    const f=footballPlay(time)
    match(local(pitch,f.x,f.z),f.y,time*5,play)
    for(const [j,man] of players.entries()){
      if(!play){man.hide();continue}
      const q=f.team[j],v=local(pitch,q.x,q.z)
      const state=q.kicking?'kick':q.trapping?'trap':q.moving?clips[8+Math.floor((time*7.26+j)%8)]:'guard'
      man(v.x,v.z,yaw,pitch.yaw+q.heading,state)
    }
    let count=n+(play?8:0)
    for(const [j,court] of pads.entries()){
      const active=play&&(full||j%2===0),t=time+j*2.018,state=basketPlay(t)
      const pose={...court,yaw:-.052}
      const [a,b]=team[j]
      balls[j](local(pose,state.x,0),state.y,t*3,active)
      if(!active){a.hide();b.hide();continue}
      const u=local(pose,state.shooterX,0),v=local(pose,state.catcher,0)
      a(u.x,u.z,yaw,pose.yaw,state.action,state.jump)
      b(v.x,v.z,yaw,pose.yaw+pi,state.partner)
      count+=2
    }
    return count
  }
}

export function southorn(scene:T.Group,solid:T.Group,art:Art){
  const m=new Module(),field=new Module()
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,15,15),color:'#bda896'})
  m.box(paving,1106.884,.114,25.214,42.87,.193,47.75)
  m.box('#b97f68',1107.142,.183,23.724,37.521,.063,41.65)
  turf(field)
  field.finish(scene,'Southorn · pitch',pitch.x,pitch.z,pitch.yaw)
  for(const p of pads){
    const group=new T.Group();scene.add(group)
    group.position.set(p.x,0,p.z);group.rotation.y=-.052
    basketball(group)
  }
  m.finish(scene,'Southorn · paths')
  stands(scene,solid);sidelines(solid)
  const play=games(scene,art)
  return (p:Point,time:number,hour:number,rain:boolean,day:number,yaw:number)=>
    p.x>1054&&p.x<1169&&p.z> -35&&p.z<95?play(time,hour,rain,day,yaw):play(time,-1,false,day,yaw)
}
