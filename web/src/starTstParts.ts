import * as T from 'three'
import { Module,label,paint,print } from './art'

export const cream='#efe9d7',putty='#cecbbf',ink='#243239',pine='#165544',
  green='#28705a',iron='#3b474b',brass='#b99052',steel='#a2aba9',
  yellow='#f0b541',brick='#9c3834',wood='#814939',blue='#1d5085'
export const sides=[-1,1],half=Math.PI/2
export type Surface=string|T.Material
export type AddPart=(m:Module,name:string,detail?:boolean,keep?:boolean)=>T.Group

export function bar(m:Module,paint:Surface,a:number[],b:number[],w:number,h=w){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  m.box(paint,a[0]+dx/2,a[1]+dy/2,a[2]+dz/2,Math.hypot(dx,dy,dz)+.002,h,w,
    0,Math.atan2(-dz,dx),Math.atan2(dy,Math.hypot(dx,dz)))
}
export function sign(m:Module,cn:string,en:string,x:number,y:number,z:number,
  width:number,height:number,yaw:number,base=blue,text=cream){
  const c=Math.sin(yaw),s=Math.cos(yaw)
  m.box(iron,x,y,z,width+.048,height+.047,.081,0,yaw)
  m.panel(print(label(cn,en,text,base,Math.round(128*width/height))),x+c*.044,y,z+s*.044,width,height,0,yaw)
}

// The station enamel on the pedestrian approach has a round red/blue field
// behind a white star. Kept separate from the painted letters and direction.
export function emblem(){
  return print(paint(128,128,c=>{
    c.fillStyle='#faf9e8';c.beginPath();c.arc(64,64,62,0,Math.PI*2);c.fill()
    c.fillStyle='#b53e38';c.beginPath();c.arc(64,64,59,Math.PI,Math.PI*2);c.fill()
    c.fillStyle='#285898';c.beginPath();c.arc(64,64,59,0,Math.PI);c.fill()
    c.fillStyle='#fffef2';c.fillRect(6,61,116,4);c.beginPath()
    for(let i=0;i<10;i++){
      const a=i*.2*Math.PI,r=i%2?19:54
      c.lineTo(64+Math.sin(a)*r,65-Math.cos(a)*r)
    }
    c.fill()
  }))
}

export function grille(m:Module,x:number,y:number,z:number,w:number,h:number,n:number,axis=false){
  const post=(offset:number,height:number,b:number,d:number,tone:string,depth=.105)=>{
    if(axis)m.box(tone,x,height,z+offset,depth,d,b)
    else m.box(tone,x+offset,height,z,b,d,depth)
  }
  post(0,y,w,h,'#416067',.042)
  for(let j=0;j<n;j++){
    const u=-w/2+(j+.5)*w/n
    post(u,y+.31,w/n-.076,h-.74,j%5?'#668784':'#718e86',.049)
    post(u,y-.49,w/n-.057,.48,'#354e54',.051)
  }
  for(let j=0;j<=n;j++)post(-w/2+j*w/n,y,.062,h,pine)
  for(const edge of [-h/2,-.31,h/2-.38,h/2])post(0,y+edge,w,.067,pine)
}

export function seat(m:Module,u:number,v:number,side:number){
  const y=5.22
  for(const d of sides){
    m.box(iron,u+d*.29,y+.203,v,.037,.382,.068)
    m.box(iron,u+d*.29,y+.05,v,.087,.055,.56)
    m.box(steel,u+d*.331,y+.675,v,.031,.037,.47)
    m.box(steel,u+d*.331,y+.549,v-side*.216,.032,.259,.036)
  }
  m.box('#5e8037',u,y+.42,v,.642,.083,.51)
  m.box('#547644',u,y+.695,v+side*.24,.642,.54,.064,-.11*side)
  for(let k=0;k<4;k++)m.box('#33543b',u-.183+.122*k,y+.81,v+side*.192,.032,.113,.017)
}

const ring=new T.TorusGeometry(.35,.074,8,22)
export function lifering(m:Module,x:number,y:number,z:number){
  m.add(ring,'#ca4e2d',x,y,z,1,1,1)
  for(let j=0;j<4;j++){
    const a=j*Math.PI*.5+.43
    m.box(cream,x+.35*Math.cos(a),y+.35*Math.sin(a),z,.158,.099,.157,0,0,a)
  }
}
export function fan(m:Module,x:number,y:number,z:number){
  m.pipe(iron,x,y,z,.175,.28,half)
  for(let i=0;i<4;i++) {
    const a=i*half+.41
    m.box('#485a5a',x+.179*Math.cos(a),y+.179*Math.sin(a),z+.081,.279,.126,.032,0,0,a)
    m.box(steel,x,y,z+.118,.69,.011,.012,0,0,i*half*.5)
  }
  m.add(ring,steel,x,y,z+.092,1,1,.37)
}
