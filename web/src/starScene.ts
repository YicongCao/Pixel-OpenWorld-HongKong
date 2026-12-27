import {quay} from './quay'
import * as T from 'three'
import type {Art} from './art'
import {actor} from './actor'
import {starVessel} from './starVessel'
import {starTst} from './starTst'
import {starCentral} from './starCentral'
import {sailing,onFairway,type Sailing} from './starSailing'
import {gap,local,clamp} from './road'
import type {Game} from './journey'

function foam(scene:T.Group){
  const m=new T.MeshBasicMaterial({color:0xc1e2d3,transparent:true,opacity:.67,depthWrite:false})
  const wake=new T.InstancedMesh(new T.BoxGeometry(1,.016,1),m,276)
  wake.frustumCulled=false
  const piece=new T.Object3D()
  scene.add(wake)
  return (boat:Sailing,clock:number,night:number)=>{
    wake.visible=boat.speed>.035
    if(!wake.visible)return
    const k=clamp(boat.speed/4.3)
    m.opacity=(.65-.32*night)*Math.sqrt(k)
    let count=0
    // Each cross-section trails an earlier position along the curved track.
    for(let i=0;i<46;i++){
      const a=((i+clock*2.61)%46)/46,d=(8+55*k)*a
      const center=onFairway(boat.chain-d*boat.direction)
      for(const side of [-1,1])for(let j=0;j<3;j++){
        const phase=i*23.31+j*78+side
        const offset=j===2?1.72+.93*Math.sin(phase):4.09+d*(.094+j*.088)+Math.sin(phase)*.52
        const p=local(center,(-12.4-j*3+Math.cos(phase*8))*boat.direction,offset*side)
        piece.position.set(p.x,-.586+.013*Math.sin(phase+clock*4),p.z)
        piece.rotation.y=center.yaw+side*boat.direction*.16
        piece.scale.set((2.85+1.51*Math.cos(phase))*(1-a),1,(.09+.52*(1-a)**2)*k)
        piece.updateMatrix()
        wake.setMatrixAt(count++,piece.matrix)
      }
    }
    wake.instanceMatrix.needsUpdate=true
  }
}

export function starScene(scene:T.Group,art:Art){
  const waterfront=quay(scene)
  const tst=starTst(scene,art),central=starCentral(scene,art),ship=starVessel()
  const boat=new T.Group()
  boat.name='Star Ferry · Tsim Sha Tsui – Central'
  scene.add(boat)
  boat.add(ship.root)
  const trail=foam(boat)
  const travellers=[-10.4,-7.5,-3,3,4.5,9.2,11.6].flatMap((x,i)=>
    [i%2?2.22:-3.1,i%2?-1.36:1.36].map((z,j)=>({x,z,show:actor(boat,art,(3*i+j)%4,1.57+i%3*.08)})))
  return (g:Game,yaw:number,night:number,inside:boolean)=>{
    waterfront(g,night)
    const s=sailing(g.clock),r=g.sail
    const waiting=tst(g.p,yaw,g.clock,g.hour,g.rain,s.origin?0:s.open)
      +central(g.p,yaw,g.clock,g.hour,g.rain,s.origin?s.open:0)
    const distance=gap(g.p,s)
    boat.visible=distance<(r?665:186)
    if(!boat.visible)return waiting
    const cut=!!r&&(r.step==='board'||r.step==='land')
    const view=distance>114?'far':inside?'inside':cut?'upper':'outside'
    const dir=s.docked&&s.age<25?-s.direction:s.direction
    ship.root.position.set(s.x,s.y,s.z)
    ship.root.rotation.y=s.yaw
    ship.update({view,side:s.side,open:s.open,night,direction:dir>0?1:-1,near:Math.cos(yaw-s.yaw)>0?1:-1})
    trail(s,g.clock,night)
    let aboard=0
    travellers.forEach(({x,z,show},i)=>{
      if(view==='far'||distance>70||i>6&&(g.hour<7||g.hour>21)){show.hide();return}
      const p=local(s,x,z)
      show(p.x,p.z,Math.cos(yaw-s.yaw)*dir>0?'right':'left',0,false,s.y+4.06,yaw,true,false)
      aboard++
    })
    return waiting+aboard
  }
}
