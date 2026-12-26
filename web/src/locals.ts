import facts from '../../data/blocks/tst-canton-demo/nathan-bus.json' with {type:'json'}
import { nathanCentre, nathanSlope, nathanSpine } from './nathanLayout.ts'
import { gap, pull, type Point, type Station } from './road.ts'

function stops(dir:'outbound'|'inbound',anchors:number[]):Station[] {
  const north=dir==='outbound'
  return facts.reference[dir].map(({td:id,name,en},i)=>{
    const x=anchors[i]
    return {x,z:nathanCentre(x)+(north?5.9:-5.9),yaw:(north?Math.PI:0)-Math.atan(nathanSlope(x)),
      id,name:name.replace('尖沙咀轉車站 - ','').split(',')[0],en:en.split(',')[0]}
  })
}

// Snap the projected poles to a straight stretch of the same pavement. Leave
// both boarding doors clear of the islands, the zebra paint and neighbouring stops.
export const north2=stops('outbound',[170,34,-258,-344,-593,-737,-895])
export const south2=stops('inbound',[-958,-827,-706,-593,-352,-243,23,179])
export const ordinaryPoles=[...north2,...south2]
export function viaNathan(stops:Station[]) {
  const north=stops===north2
  const lane=(x:number)=>({x,z:nathanCentre(x)+(north?2.9:-2.9)})
  const pts:Point[][]=[[lane(north?222:-1045),...pull(stops[0],-1)]]
  for(let i=1;i<stops.length;i++) {
    const a=pull(stops[i-1],1),b=pull(stops[i],-1)
    const middle=nathanSpine.map(([x])=>lane(x)).filter(q=>
      gap(q,a.at(-1)!)>1 && gap(q,b[0])>1 && (q.x-a.at(-1)!.x)*(q.x-b[0].x)<0)
    pts.push([...a,...(north?middle.reverse():middle),...b])
  }
  pts.push([...pull(stops.at(-1)!,1),lane(north?-1045:225)])
  return pts
}
