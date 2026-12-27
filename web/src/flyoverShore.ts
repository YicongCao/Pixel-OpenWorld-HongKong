import {flyoverRail} from './flyoverRail'
import * as T from 'three'
import {Module,type Art} from './art'
import {type LinkKit,linkKit} from './lantauLinkKit'
import {shoreline,shrubMap} from './lantauLinkTerrain'
import {airportIsland} from './flyoverIsland'
import shore from '../../data/blocks/tst-canton-demo/lantau-shore.json' with {type:'json'}

function yards(k:LinkKit){
  for(const [id,x,z,w,d,yaw] of shore.buildings){
    if(z>9250)continue
    const m=new Module(),height=Math.min(w,d)*.52+2.71
    m.box('#958878',0,height/2-1,0,w,height+2,d)
    for(const side of [-1,1]){
      for(let i=-w/2+2;i<w/2-1;i+=3.04){
        m.box('#38616f',i,height*.666,side*(d/2+.05),2.72,1.71,.21)
        m.box('#e4ded0',i-1.431,height*.5,side*(d/2+.136),.243,height,.369)
      }
      m.box('#acc6bf',0,height+.16,d*side/4,w+.43,.39,d/2+.67,.12*side)
      m.box('#49757c',0,height-.19,d*side/2,w+.31,.621,.361)
    }
    k.place(m,'Siu Ho Wan · '+id,524,{x,z,y:0,yaw})
  }
}
export function flyoverShore(parent:T.Object3D,art:Art){
  const k=linkKit(parent,art,p=>p.z>5050&&p.z<11120)
  k.root.name='A21 · North Lantau'
  const map=shrubMap()
  const peaks=shore.peaks.map(([,x,z,e])=>[x,z,e*.44,Math.max(83,e*1.208),Math.max(122,e*1.43)])
  const ground=shore.land.map((ring,i)=>({ring,i,done:false,centre:6065+510*i+255}))
  let coast=false,rail=false
  return (...args:Parameters<typeof k.update>)=>{
    const z=args[0].z
    if(!coast&&z>8500){
      airportIsland(k)
      coast=true
    }
    if(!rail&&z<9470){
      yards(k)
      flyoverRail(k)
      rail=true
    }
    for(const cell of ground){
      if(cell.done||Math.abs(z-cell.centre)>1120)continue
      shoreline(k,'North Lantau · '+cell.i,cell.ring,peaks,map)
      cell.done=true
    }
    k.update(...args)
  }
}
