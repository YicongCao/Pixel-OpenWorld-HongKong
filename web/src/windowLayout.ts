import source from '../../data/blocks/tst-canton-demo/window-edges.json' with {type:'json'}
import city from '../../data/blocks/tst-canton-demo/flyover-city.json' with {type:'json'}
import {streetSection} from './flyoverSection.ts'
import {resortPoint} from './resortDriveLayout.ts'
import {gap,local,type Point} from './road.ts'

export const airBlocks=source.blocks.map(([id,x,z,w,d,yaw,levels])=>{
  // The three office crowns stand on the retail base, not inside it.
  const roof=[637116493,637116494,555092088].includes(id)
  const apron=id===28069491||id===591620470
  const upper=id>=971354887&&id<=971354889
  const podium=id===1067919724||id===1068379832
  const floors=levels>0?levels:podium?4:id===1527214579?9:id===1194188488?5:2
  return {id,x,z,w:w*.95,d:d*.95,yaw,floors,apron,roof,base:upper?13.6:-.23,podium}
})
export const serviceRoads=source.streets as [number,number[][]][]

// Reserve complete turning envelopes. A projected service road may cross a
// bridge, but a planter must never grow through the carriageway above it.
type Plot={x:number,z:number,yaw:number,style:'city'|'garden'|'yard',index:number}
export function edgePlots() {
  const plots:Plot[]=[]
  const cityBlocks=city.buildings.filter(([,x,z])=>z>140&&z<1000&&x< -1420&&x> -2140)
  const blocked=(p:Point)=>cityBlocks.some(([,x,z,w,d,a])=>{
    const dx=p.x-x,dz=p.z-z
    return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2+2.5&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d/2+2.5
  })
  const sections=Array.from({length:431},(_,i)=>streetSection(12540+i*2.5))
  const links=[...Array.from({length:545},(_,i)=>resortPoint(i*2)),
    ...Array.from({length:580},(_,i)=>resortPoint(8000+i*2))]
  for(const [i,p] of sections.entries()){
    if(i%4!==0||p.s<12750||p.s>13500||p.bay>0||p.y>1.3)continue
    for(const side of [-1,1]){
      const q=p.at(side<0?p.left-7.85:p.right+7.85)
      if(blocked(q)||sections.some(b=>gap(b.at(b.centre),q)<(b.right-b.left)/2+6.7))continue
      if(plots.some(b=>gap(q,b)<8.5))continue
      plots.push({...q,yaw:p.yaw,style:'city',index:i})
    }
  }
  // Inspiration Lake approach between the outer bank and the two R8 arms.
  // Keep the bus stop, lake footway and signalised crossing clear.
  for(let s=686;s<841;s+=7){
    const p=resortPoint(s),q=local(p,0,-10.6)
    if(links.some(b=>gap(q,b)<9))continue
    plots.push({...q,yaw:p.yaw,style:'garden',index:s})
  }
  for(let i=0;i<13;i++){
    const q={x:-1858.2+i*3.09,z:5432.3+i*.494}
    if(links.some(b=>gap(q,b)<10))continue
    plots.push({...q,yaw:-.159,style:'yard',index:i})
  }
  return plots
}
