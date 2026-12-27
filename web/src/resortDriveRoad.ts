import * as T from 'three'
import {Module} from './art'
import {tarmac,strip} from './flyoverRibbon'
import {beam} from './lantauLinkKit'
import {local,type Point,clamp} from './road'
import {resortPoint} from './resortDriveLayout'

const pale='#f4e8cc',wall='#b5afa8',shadow='#787575',iron='#525767',light='#b6bdc4'
const smooth=(n:number)=>{const u=clamp(n);return u*u*(3-2*u)}
export function section(s:number){
  const p=resortPoint(s)
  const curb=smooth((s-499)/11)*smooth((532-s)/8)
  const bay=smooth((s-6915)/14)*smooth((6984-s)/21)
  const half=s<620||s>8393?3.26:4.04
  const left=-half+(half-1.50)*Math.max(curb,bay)
  const junction=smooth((s-449)/13)*smooth((621-s)/14)
  const right=s>6900&&s<6984?4.48:half-.8*junction
  return {...p,s,left,right,at:(v:number)=>local(p,0,v)}
}
type Sample=ReturnType<typeof section>
function lightPole(m:Module,p:Sample,dir:number){
  const x=dir>0?p.right+.45:p.left-.45
  const foot=p.at(x),arm=p.at(x-2.3*dir),h=p.y+7.713
  m.pipe(iron,foot.x,p.y+.46,foot.z,.239,.91)
  m.pipe('#a9b5b7',foot.x,p.y+3.923,foot.z,.134,7.48)
  beam(m,light,{...foot,y:h-.16},{...arm,y:h+.59},.077,.091)
  m.box(iron,arm.x,h+.61,arm.z,.42,.159,1.188,0,p.yaw)
  m.box('!#ffebba',arm.x,h+.51,arm.z,.341,.067,1.07,0,p.yaw)
}
function pier(m:Module,p:Sample){
  const base=-.59,h=p.y-base-.687
  m.box(shadow,p.x,p.y-.91,p.z,1.63,.452,7.36,0,p.yaw)
  m.box(wall,p.x,p.y-1.294,p.z,1.6,.412,5.373,0,p.yaw)
  m.box(wall,p.x,base+h/2,p.z,1.41,h,2.19,0,p.yaw)
  for(const dir of [-1,1]){
    const a=p.at(dir*1.02)
    m.pipe('#9f9c96',a.x,base+h/2,a.z,1.421,h)
    m.box(iron,a.x,p.y-.665,a.z,.802,.301,.82,0,p.yaw)
  }
}

// Only the independent branches need a deck. The two buses share the
// existing textures and height on the common sections of both carriageways.
const ranges=[[62,160],[350,1710],[6918,7005],[7411,8445],[8685,8776],[8950,9104]]
export function resortDriveRoad(scene:T.Group,road=tarmac()){
  function build(u:number,end:number){
    const group=new T.Group(),m=new Module(),deck=strip()
    group.name='R8 · link '+u
    let a=section(u)
    for(let s=u+1;s<=end;s++){
      const b=section(s),skin=deck.section(a,b)
      const motorway=s>=867&&s<1711||s>7411&&s<8135
      const near=s<670||s>=8374
      const under=s<133||s>=9011
      const y=under?.036:near?.014:.005
      const paint=y+.009
      const colour=near?'#615c60':'#55545a'
      skin(colour,a.left,a.right,y,b.left,b.right)
      skin('#646370',a.left,a.right,-.67,b.left,b.right)
      if(motorway&&s%36===0&&a.y>3.42&&!(s>1083&&s<1112||s>1460&&s<1568||s>7879&&s<7903)&&s<1620&&s>950) pier(m,a)
      if(motorway&&s>7519&&s%36===0&&a.y>3.42&&!(s>7879&&s<7903))pier(m,a)
      if(s%42===0&&(s>=687&&s<1630||s>7488&&s<8360))lightPole(m,a,-1)
      if(!near&&s%9<3&&(s<1640||s>7510)){
        const v=s>6900&&s<7005?2.33:1.79
        skin(pale,v,v+.171,paint)
      }
      for(const dir of [-1,1]){
        const v=dir<0?a.left:a.right,w=dir<0?b.left:b.right
        const edge=(ink:string,e:number,h:number,t:number)=>skin(ink,v+dir*e,v+dir*e,h,w+dir*e,w+dir*e,t)
        edge(shadow,0,-.67,y)
        if(!under&&!(s>365&&s<448||s>601&&s<672||s>8390&&s<8447||s>=8685&&s<8757||s>457&&s<487||s>565&&s<593)){
          const stripe=-.227*dir
          skin(pale,v+stripe,v+stripe*.46,paint,w+stripe,w+stripe*.46)
        }
        if(motorway&&!(s>1612&&s<1712&&dir>0||s<7510&&s>7400&&dir>0)){
          edge(wall,0,0,.49)
          edge(shadow,.22,-.67,.49)
          skin(wall,v,v+dir*.22,.49,w,w+dir*.22)
          for(const h of [.677,1.036])beam(m,light,{...a.at(v),y:a.y+h},{...b.at(w),y:b.y+h},.082,.103)
          if(s%4===0){
            const pos=a.at(v)
            m.box(iron,pos.x,a.y+.77,pos.z,.111,.682,.116,0,a.yaw)
            if(s%12===0)m.box('#f4b148',pos.x,a.y+.927,pos.z,.174,.113,.149,0,a.yaw)
          }
        }
      }
      a=b
    }
    deck.mount(group,road)
    m.finish(group,'R8 · fittings '+u)
    scene.add(group)
    return {group,bounds:new T.Box3().setFromObject(group)}
  }
  const cells=ranges.flatMap(([a,b])=>Array.from({length:Math.ceil((b-a)/156)},(_,i)=>{
    const u=a+i*156,end=Math.min(b,u+156)
    return {u,end,p:resortPoint((u+end)*.5),built:undefined as ReturnType<typeof build>|undefined}
  }))
  const here=new T.Vector3()
  return(p:Point & {y:number},range:number)=>{
    here.set(p.x,p.y,p.z)
    for(const cell of cells){
      if(!cell.built&&Math.hypot(p.x-cell.p.x,p.z-cell.p.z)>range+116)continue
      const {group,bounds}=cell.built??=build(cell.u,cell.end)
      group.visible=bounds.distanceToPoint(here)<range
    }
  }
}
