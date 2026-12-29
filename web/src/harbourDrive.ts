import {taiWai} from './taiWai'
import {chaterFront} from './chaterFront'
import {chaterStreet} from './chaterStreet'
import {expoFront} from './expoFront'
import {expoStreet} from './expoStreet'
import {lockhartFront} from './lockhartFront'
import {lockhartStreet} from './lockhartStreet'
import {lockhartLife} from './lockhartLife'
import {sspStreet} from './sspStreet'
import {princeStreet} from './princeStreet'
import {hungHom} from './hungHom'
import {starScene} from './starScene'
import { modyLife } from './modyLife'
import { flyover } from './flyover'
import {wanChai} from './wanChai'
import { resort } from './resort'
import { cityTerminals } from './cityTerminals'
import { airport } from './airport'
import { south } from './south'
import { oceanStation } from './oceanStation'
import { modyStreet } from './modyStreet'
import { modyPassage } from './modyPassage'
import { eastLinks } from './eastLinks'
import { shaTin } from './shaTin'
import { foreshore } from "./foreshore"
import * as T from 'three'
import { type Art, Module } from './art'
import { stopPole } from './avenue'
import { local } from './road'
import { crossStops } from './crossHarbourLayout'
import { crossHarbour } from './crossHarbour'
import { island } from './island'
import { islandVisible } from './islandLayout'
import { admiralty } from './admiralty'
import { islandEntrances } from './islandRail'
import type { Game } from './journey'

function piers(group:T.Group){
  const streets=[['告士打道','Gloucester Road'],['港灣道','Harbour Road'],['只供落客','Alighting only']]
  for(const [i,s] of crossStops.slice(1).entries()){
    const m=new Module(),p=local(s,1.6,-.56)
    stopPole(m,0,0,s.x,s,streets[i],i===0?'H2  H2K':'H2')
    m.finish(group,'H2 · '+s.id,p.x,p.z,s.yaw)
  }
}

function cells(group:T.Group) {
  return group.children.map(obj=>({obj,box:new T.Box3().setFromObject(obj)}))
}

// All four scenes are ready before boarding. Only camera-near groups take
// part in the render pass. Transfer clocks are still sampled while out of view.
export function harbourDrive(top:T.Group,art:Art){
  const road=new T.Group(),blocks=new T.Group(),offices=new T.Group(),access=new T.Group()
  top.add(road,blocks,offices,access)
  const ferry=starScene(top,art)
  const halls=cityTerminals(top,art)
  const park=resort(top,art)
  const flights=airport(top,art)
  const airportBus=flyover(top,art)
  const coast=south(top,art)
  const station=oceanStation(top,art)
  const east=eastLinks(top,art),mody=modyLife(top,art)
  const transfer=hungHom(top,art)
  const cotton=chaterStreet(top,art),chater=chaterFront(top,art)
  const shoreWalk=expoStreet(top,art),exhibition=expoFront(top,art)
  const lockhart=lockhartStreet(top,art),workers=lockhartLife(top,art),fronts=lockhartFront(top,art)
  const street=modyStreet(top,art),passage=modyPassage(top,art)
  const centre=top.getObjectByName('Mody · Tsim Sha Tsui Centre')!
  const ssp=sspStreet(top,art)
  const prince=princeStreet(top,art)
  const upstream=taiWai(top,art)
  const riverside=shaTin(top,art)
  const cars=crossHarbour(road,art)
  const traffic=cells(road)
  const waterfront=foreshore(top,art)
  const daily=island(blocks,art),johnston=wanChai(top,art)
  const business=admiralty(offices,art)
  islandEntrances(access,art)
  piers(access)
  const doors=cells(access)
  const point=new T.Vector3()
  return(g:Game,yaw:number,dusk:number,range:number,close:boolean,eye?:T.Vector3,windowSeat=false)=>{
    const {x,y,z}=g.p
    const afloat=g.sail?.step==='seat'
    const ferryCrowd=ferry(g,yaw,dusk,!!g.sail&&windowSeat)
    const wanCrowd=johnston(g.p,yaw,g.clock,g.hour,g.rain,g.day,g.phase==='crossing'?g.waypoints[0]:undefined,g.tram,windowSeat)
    const resortCrowd=park(g.p,yaw,g.time,g.hour,g.rain,g.day,g.clock,!close&&g.phase==='seated'&&g.line.startsWith('r8'))
    const terminalCrowd=halls(g.p,yaw,g.time,g.hour,close)
    const airportCrowd=flights(g.p,yaw,g.time,g.hour,g.rain,g.day,g.clock)+airportBus(g,yaw,close)
    chater(g,yaw,eye)
    exhibition(g,yaw,eye)
    lockhart(g,eye)
    fronts(g,yaw,eye)
    const localCrowd=ssp(g,yaw,eye)+prince(g,yaw,eye)+workers(g,yaw)+shoreWalk(g,yaw,eye)+cotton(g,yaw,eye)
    transfer(g,yaw,close,eye)
    east(g.p,yaw,g.time,close,eye,g.phase==='seated')
    street(g.p,yaw,g.time,g.hour,g.rainAmount,close)
    centre.visible=Math.hypot(x-125,z+400)<(close?170:94)
    passage(g.p,g.clock,close,g.hour,g.rainAmount)
    const shaTinCrowd=upstream(g.p,yaw,g.time,g.hour,g.rain,g.day,g.rainAmount)+riverside(g.p,yaw,g.time,g.hour,g.rain,g.day,g.rainAmount)
    point.set(x,y,z)
    station(point)
    const southCrowd=coast(g.time,g.hour,g.rain,yaw,dusk,g.day,g.p,close,g.clock).crowd
    waterfront(g.p,g.time,yaw,close,afloat,dusk,g.clock)
    road.visible=z<-240||x>370
    if(road.visible){
      cars(g.time)
      for(const {obj,box} of traffic){
        const occluder=obj.name.startsWith('cross · roof')||obj.name.startsWith('cross · bridge')
        obj.visible=(close||!occluder)&&box.distanceToPoint(point)<range+34
      }
    }
    offices.visible=x>665&&x<1130&&z>110&&z<528
    const admiraltyCrowd=offices.visible?business(g.p,yaw,g.time,g.hour,g.rain):0
    blocks.visible=access.visible=x>365||afloat
    const outcome=daily(g.time,g.hour,g.rain,yaw,dusk,g.day)
    if(blocks.visible){
      for(const obj of blocks.children) {
        if(!obj.name.startsWith('Island · '))continue
        const [,,sx,sz]=obj.name.split(' · ')
        obj.visible=afloat&&Number(sx)<840?true:close?Math.hypot(Number(sx)-x,Number(sz)-z)<156 :
          islandVisible(obj.name,x,z,yaw,y)
      }
      for(const {obj,box} of doors){
        const behind=obj.name==='MTR · WAC-A5'&&x>1082&&y<6&&z> -68&&z<8
        obj.visible=!behind&&box.distanceToPoint(point)<range+8
      }
    }
    return {...mody(g,yaw),ferryCrowd,wanCrowd,resortCrowd,terminalCrowd,airportCrowd,southCrowd,shaTinCrowd,exhibition:outcome.event,islandCrowd:localCrowd+outcome.crowd+admiraltyCrowd}
  }
}
