import { westForeground } from './westReel'
import {argyle} from './argyle'
import {mongKok} from './mongKok'
import {mongKokCrossings} from './mongKokLayout'
import {activeArm} from './sideStreets'
import {hideICCPost,hidesTower} from './cityTerminalsLayout'
import { neighbourhoodDays } from './weekend'
import {nathan} from './nathan'
import {nathanVisible} from './nathanLayout'
import {kowloonDrive} from './kowloonDrive'
import { hankow } from './hankow'
import * as T from 'three'
import { type Art } from './art'
import { jordan } from './jordan'
import { jordanVisible } from './jordanLayout'
import { westKowloon } from './westKowloon'
import { westLife } from './westLife'
import { westStop } from './westLayout'
import { tour } from './transit'
import { type Game } from './journey'

export function districts(top:T.Group,art:Art) {
  const avenue=new T.Group(),drive=new T.Group()
  top.add(avenue,drive)
  const daily=nathan(avenue,art)
  const market=mongKok(top,art),shops=argyle(top,art)
  const traffic=kowloonDrive(drive,art)
  const driveCells=drive.children.map(obj=>({obj,bounds:new T.Box3().setFromObject(obj)}))
  const west=new T.Group(), north=new T.Group()
  const tsim=new T.Group()
  top.add(west,north,tsim)
  const hotel=hankow(tsim,art)
  const diners=jordan(north,art)
  westKowloon(west,art)
  const cells=west.children.map(obj=>({obj,bounds:new T.Box3().setFromObject(obj)}))
  const activity=neighbourhoodDays(top,art)
  const event=westLife(west,art)
  const index=tour.stops.findIndex(s=>s.id===westStop.id)
  const v=new T.Vector3()
  return (g:Game,yaw:number,dusk:number,radius:number,close:boolean)=>{
    const {x,y,z}=g.p
    v.set(x,y,z)
    hotel(x,z,g.time,yaw,close)
    const arm=g.phase==='crossing'?activeArm(g.p,g.waypoints[0],mongKokCrossings):undefined
    const marketCrowd=market(g.p,yaw,g.clock,g.hour,g.rain,g.day,arm,g.rainAmount,g.market.day===g.day?g.market.seconds:0,g.weatherSince)+shops(g.p,yaw,g.clock,g.hour,g.rain,g.day)
    const life=daily(g.time,g.hour,g.rain,yaw,dusk,g.phase==='crossing'&&arm===undefined?g.crossing:undefined)
    avenue.visible=x>-1130 && x<323 && z<-29 && z>-365
    for(const obj of avenue.children){
      const center=Number(obj.name.split(' · ')[2])
      obj.visible=close ? Math.abs(x-center)<142 : nathanVisible(obj.name,x,z,yaw)
    }
    drive.visible=x<-126&& (z>-100||x<-851)
    if(drive.visible) traffic(g.time)
    for(const {obj,bounds} of driveCells) {
      // The pedestrian bridge remains visible from the bus and plaza.
      // Remove only its roof when the camera is looking down through it.
      const underArch = !close && x>-275 && x<-212 && z>352 && z<383
      const towerCut=obj.name.startsWith('kowloon · The Cullinan')&&hidesTower(g.p,yaw,obj.position)
      const post=!close&&obj.name==='kowloon · ICC post'&&hideICCPost(g.p,yaw)
      obj.visible=!towerCut && !post && bounds.distanceToPoint(v)<radius+28 &&
        !(underArch && obj.name==='kowloon · canopy')
    }
    west.visible=x<-67 && z>-150
    north.visible=x<-140 && z<-110
    for(const {obj,bounds} of cells) {
      const approach = !close && z>331 && z<409 && x<-124
      const cut = approach && (
        (x<-257 && obj.name==='west · bridge · Nga Cheung Road') ||
        (x>-211 && x<-130 && obj.name==='west · M+ podium and tower') ||
        (x>-252 && x<-182 && (obj.name==='west · WKCDA Tower' ||
          obj.name==='west · Conservation and Storage Facility')))
      const foreground=!close && g.phase==='seated' && g.line==='h2' && westForeground(obj.name,obj.position,g.p,yaw)
      obj.visible=!cut && !foreground && bounds.distanceToPoint(v)<radius && (close || !obj.name.includes('· tunnel'))
    }
    const dt=g.clock-tour.arrivals[index], period=tour.duration
    const visitors=event(g.time,yaw,dt-Math.round(dt/period)*period,dusk,g.rainAmount,g.p)
    const staff=diners(g.time,yaw,dusk)
    for(const obj of north.children) obj.visible=(close && Math.abs(x+267)<145 && z<-94) || jordanVisible(obj.name,x,z,yaw)
    return {marketCrowd,...activity(g,yaw),...visitors,...staff,...life}
  }
}
