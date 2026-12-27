import {local,type Pose} from './road.ts'
import type {Node} from './southLayout.ts'
import survey from '../../data/blocks/tst-canton-demo/repulse-walk.json' with {type:'json'}

// Match the 29 surveyed vertices, using the stop as a horizontal datum.
// Widened kerbs, landings and the Beach Road verge account for most of the
// stretch in v. Preserve both stair runs and enter the waterfront on foot.
export function repulseBay(base:Pose,[start,landing]:[Node,Node]){
  const at=(u:number,v:number,y:number)=>({...local(base,u,v),y})
  const walk:Node[]=survey.routes.beach.uv.map(([u,v],i)=>
    at(u,v+(i<5?6.8:i<=10?8.85:i<=14?9.7:i<19?14.3:15),
      i<5?.22:i<8?-1.50:i<11?-3.03:i<19?-5.45:-5.82))
  walk[0]=start
  walk[1]=landing
  walk[2]=at(9.1,15.02,.22)
  walk[3]=at(11.54,15.02,.22)
  walk[4]=at(11.54,18.05,.22)
  walk[5]=at(11.54,23.89,-1.5)
  walk[6]=at(11.54,24.8,-1.5)
  walk[7]=at(13,24.8,-1.5)
  walk[11]=at(35.89,39.12,-5.45)
  walk[13]=at(34.33,40.23,-5.45)
  walk[14]=at(34.21,40.65,-5.45)
  walk[15]=at(33.67,46.76,-5.45)
  walk[18]=at(34.82,48.64,-5.45)
  walk[23]=at(10.35,51.22,-5.82)
  walk[24]=at(-15.16,50.71,-5.82)
  const parallel=[walk[22],walk[25]]
  const shore=[...walk.slice(19,23),...walk.slice(25)]
  const end=[walk[28],...survey.routes.seaview.uv.slice(1).map(([u,v])=>at(u,v+15,-4.88))]
  const ramps:[Node,Node][]=[[walk[4],walk[5]],[walk[7],walk[8]],[walk[10],walk[11]],
    [walk[18],walk[19]],[end[0],end[1]]]
  const paths=[walk.slice(1,5),walk.slice(5,8),walk.slice(8,11),walk.slice(11,19),
    walk.slice(19),parallel,end.slice(1)]
  return {walk,parallel,shore,end,ramps,paths}
}
