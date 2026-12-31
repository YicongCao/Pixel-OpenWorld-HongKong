// A tour is made of normal trip tickets. Only a new game sets a starting
// pavement and timetable. Restarting from the street never moves the player.
import { setHour } from './day.ts'
import { planDay } from './dayRoute.ts'
import { advance, cancel, newGame, requestStop, type Game } from './journey.ts'
import { planWalk } from './network.ts'
import { busLeg } from './packages.ts'
import { gap, local, waitPoint } from './road.ts'
import { sailLeg, sailNames } from './starTrip.ts'
import { tour, xiqu } from './transit.ts'

const central=tour.stops.at(-1)!
function circuit(from:typeof xiqu){
  return [busLeg('h2',from,central),sailNames[1],sailLeg(1),'天星碼頭','鐘樓']
}

export function launchGame(automatic=true,scene:string|null=null){
  const g=newGame()
  if(automatic){
    // Time the first approach so both passenger and bus can be seen arriving.
    Object.assign(g.p,local(xiqu,17,-1.8),{facing:'left'})
    g.clock=tour.arrivals[tour.stops.indexOf(xiqu)]-8.15
    // Begin in late afternoon so the regular clock carries the first sailing into dusk.
    setHour(g,17.25)
    g.autoPlay=true
    g.seat=1
    g.itinerary=circuit(xiqu)
    // An optional link opens on the same sailing, light and passenger
    // movements as the replay. Only simulate known cues, never URL durations.
    const seconds=scene==='harbour'?781:scene==='pier'?893:scene==='west'?1442:0
    for(let frame=0;frame<seconds*30;frame++)playStep(g,1/30)
  }
  return g
}

export function startCruise(g:Game){
  if(g.phase!=='foot'||g.itinerary.length||g.autoPlay)return
  const nearby=tour.stops.slice(0,-1).sort((a,b)=>gap(a,g.p)-gap(b,g.p))
    .find(s=>planWalk(g.p,waitPoint(s)).length)
  // Return from the outlying districts through their own passenger network.
  const connection=nearby?[]:planDay(g.p,['文利大廈'],'few')?.flat()
  if(!connection){g.error='請先回到步行通道';return}
  g.error=''
  g.autoPlay=true
  g.seat=1
  g.lastPlan=-1
  g.suspended=[]
  g.itinerary=[...connection,...circuit(nearby??xiqu)]
}

export function stopCruise(g:Game){
  if(!g.autoPlay)return
  g.autoPlay=false
  g.itinerary=[]
  g.speed=1
  g.express=false
  if(g.phase==='boarding')g.stopOnBoard=true
  else if(g.phase==='seated'){
    if(!g.bell)requestStop(g)
  }else if(g.phase==='crossing'||g.phase==='ramp'||g.phase==='lift'){
    // Finish the current crossing or flight, never release control on a lane.
    g.board=false
    g.waypoints.length=1
  }else cancel(g)
}

export function playStep(g:Game,dt:number,dx=0,dz=0,fast=false){
  if(g.autoPlay&&(dx||dz)&&['foot','approach','signal','queue','crossing','lift','ramp'].includes(g.phase))stopCruise(g)
  if(g.autoPlay&&g.phase==='foot'&&!g.itinerary.length){
    // The ferry has landed at Tsim Sha Tsui. The next lap starts at
    // the Peninsula, so it includes Nathan Road, Mong Kok and West Kowloon.
    g.itinerary=circuit(tour.stops[0])
  }
  advance(g,dt,dx,dz,fast)
  if(g.stopOnBoard&&g.phase==='seated'){
    g.stopOnBoard=false
    requestStop(g)
  }
  if(g.autoPlay&&g.error)stopCruise(g)
}
