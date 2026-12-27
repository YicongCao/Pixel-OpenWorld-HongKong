import {windowRoadside} from './windowRoadside'
import { tarmac } from './flyoverRibbon'
import {sharedHighway} from './resortDriveLayout'
import {flyoverSigns} from './flyoverSigns'
import {flyoverTraffic} from './flyoverTraffic'
import {lines,vehicleAt} from "./transit"
import { flyoverShore } from './flyoverShore'
import { hzmbPort,portStages } from './hzmbPort'
import * as T from 'three'
import { paint,repeated,seeded,type Art } from './art'
import type { Game } from './journey'
import { flyoverDeck } from './flyoverDeck'
import { lantauBBI } from './lantauBBI'
import { pennyBay } from './pennyBay'
import { resortDriveRoad } from './resortDriveRoad'
import { bbiBelow } from './lantauBBILayout'
import { flyoverStops } from './flyoverStops'
import { flyoverCity } from './flyoverCity'
import { lantauLink } from './lantauLink'
import { cheungTsing } from './cheungTsing'
import { atFlightStop,flightCalls } from './flyoverService'

function channel(scene:T.Group){
  const random=seeded(1840)
  const surface=paint(256,256,c=>{
    c.fillStyle='#357686'
    c.fillRect(0,0,256,256)
    for(let i=0;i<1872;i++) {
      c.fillStyle=['#43869083','#bde6dc41','#458b9c6a','#1d60688d'][i%4]
      c.fillRect(random()*256,random()*256,1+random()*13,1+random()*2)
    }
  })
  const map=repeated(surface,126,396)
  const tile=new T.Mesh(new T.PlaneGeometry(4400,12800),new T.MeshLambertMaterial({map}))
  tile.position.set(-2596,-4.25,5890)
  tile.rotation.x=-Math.PI/2
  scene.add(tile)
  return (t:number)=>map.offset.set(t*.0065,t*.0036)
}

export function flyover(parent:T.Group,art:Art){
  const group=new T.Group()
  group.name='A21 · Cityflyer'
  group.visible=false
  parent.add(group)
  const asphalt=tarmac()
  const edges=windowRoadside(group)
  const shuttle=resortDriveRoad(group,asphalt)
  const stages=portStages(group,art)
  const signs=flyoverSigns(group)
  const stops=flyoverStops(group)
  const water=channel(group)
  const traffic=flyoverTraffic(group,art)
  let shore:ReturnType<typeof flyoverShore>|undefined
  let border:ReturnType<typeof hzmbPort>|undefined
  let interchange:ReturnType<typeof lantauBBI>|undefined
  let bay:ReturnType<typeof pennyBay>|undefined
  let road:ReturnType<typeof flyoverDeck>|undefined
  let link:ReturnType<typeof lantauLink>|undefined
  let port:ReturnType<typeof flyoverCity>|undefined
  let tube:ReturnType<typeof cheungTsing>|undefined
  return(g:Game,yaw:number,close:boolean)=>{
    const {p,clock,hour,rain}=g
    const linkZone=p.x< -1580&&p.x> -3060&&p.z>5200&&p.z<6060
    group.visible=!bbiBelow(p)&&p.x< -809&&p.x> -4030&&p.z> -398&&(p.z<10680&&
      (linkZone||g.line==='a21'||atFlightStop(p)>=0||p.x< -902&&p.z< -120))
    if(linkZone&&p.x< -2570)interchange??=lantauBBI(parent,art)
    const localCrowd=interchange?.(p,yaw,clock,hour,rain,!close)??0
    if(!group.visible){
      // Only prepare the highway on the terminal-to-bus ramp. Visitors
      // who stay in the concourse never pay for the port. No timers or
      // state changes to the vehicles, and no partial models on screen.
      if(!g.rail&&p.z>10430&&p.z<10502&&p.x> -2531&&p.x< -2450&&p.y<4){
        if(!road)road=flyoverDeck(group,asphalt)
        else if(!shore){
          road(p,146)
          shore=flyoverShore(group,art)
          shore(p,yaw,clock%lines.a21.duration,hour,rain)
        }else if(!border){
          const step=stages.next()
          if(step.done)border=step.value
        }
      }
      return localCrowd
    }
    water(clock)
    stops(p,!close)
    edges(p,hour)
    signs(p,!close)
    const here=atFlightStop(p)
    const s=sharedHighway(p,g.line,g.phase==='seated'?vehicleAt(g.line,clock).s:undefined)??
      (here>=0?flightCalls[here]:p.z<0?14220:0)
    shuttle(p,close?655:136)
    if(linkZone)bay??=pennyBay(group,art)
    bay?.(p,yaw,clock,hour,rain,!close)
    traffic(p,s,clock%lines.a21.duration,hour,g.rainAmount)
    road??=flyoverDeck(group,asphalt)
    const boarding=g.line==='a21'&&(g.phase==='queue'||g.phase==='boarding')
    road(p,close?700:146,boarding?712:0)
    if(p.z>4980)shore??=flyoverShore(group,art)
    if(p.z>8580)border??=hzmbPort(group,art,stages)
    shore?.(p,yaw,clock%lines.a21.duration,hour,rain)
    if(p.z<6240&&p.z>2180)link??=lantauLink(group,art)
    if(p.z<3640&&p.z>1600)tube??=cheungTsing(group,art)
    if(p.z<2550)port??=flyoverCity(group,art)
    link?.(p,yaw,clock,hour,rain,!close&&g.phase==='seated')
    tube?.(p,yaw,clock,hour,rain,!close)
    port?.(p,yaw,clock,hour,rain,!close)
    return localCrowd+(border?.(p,yaw,clock,hour,rain,!close)??0)
  }
}
