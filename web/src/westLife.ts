import { westEvening } from './westReel'
import * as T from 'three'
import { parasol } from './weather'
import { actor } from './actor'
import { type Art, Module } from './art'
import { clamp, dwell, gap, local, type Point } from './road'
import { ground } from './walk'
import { westPalacePath, westPath, westStop } from './westLayout'

const { lerp, smoothstep } = T.MathUtils
const platform = (along: number, depth: number) => local(westStop, along, -depth)
const arrivals = [-25, -22.5, -20, -17.5, -8, -5.6, -3.1, -.6]

// A continuous chain at constant walking speed. Time zero on this track is
// independent of the renderer frame rate and of time spent outside WestK.
function track(points: Point[], speed: number) {
  const lengths = [0]
  for (let i=1;i<points.length;i++) lengths.push(lengths[i-1]+gap(points[i-1],points[i]))
  const distance = lengths.at(-1)!
  const duration = distance / speed
  function sample(seconds: number) {
    const s = clamp(seconds / duration) * distance
    let i = 1
    while (i < points.length-1 && s>lengths[i]) i++
    const a=points[i-1], b=points[i], t=(s-lengths[i-1])/(lengths[i]-lengths[i-1])
    return { x:lerp(a.x,b.x,t), z:lerp(a.z,b.z,t), dx:b.x-a.x, dz:b.z-a.z, s }
  }
  return { distance, duration, sample }
}

function route(i: number) {
  const lane = (i%2 ? 1 : -1)*.37
  const along = 3.53+i*1.21
  const queue = platform(along,1.6)
  const plaza = westPalacePath.slice().reverse()
  const turn = westPath[3]
  const inward = track([
    {x:-207.1+lane,z:579.93}, ...plaza.map(p=>({x:p.x+lane,z:p.z})),
    {x:turn.x+lane,z:turn.z}, platform(25,2.91+lane),
    platform(18,1.6), queue,
  ],1.47)
  const divert = i<4
  // Keep the centre of the platform free. The regular passenger queue and
  // middle-door exits are at 1.1–3.1 m from the kerb on the negative arm.
  const outward = track(divert ? [
    queue, platform(along,4.48), platform(-4,4.48), platform(-13,4.48), platform(-33.42,4.48),
  ] : [
    queue, platform(15,1.6), platform(25,2.91+lane), {x:turn.x+lane,z:turn.z},
    // Round the junction on the inside so the returning pair never crosses
    // the next pair at the acute angle where the gallery path branches off.
    {x:-174.95+lane,z:532.38}, {x:-173.26+lane,z:534.2}, {x:-171.8+lane,z:533.05},
    ...westPath.slice(5).map(p=>({x:p.x+lane,z:p.z})),
  ],1.51)
  // The front four leave first towards Museum Drive. The rest peel away
  // from the tail in reverse order, heading back through the park to M+.
  const release = dwell + (divert ? 1.01+i*1.64 : 3.25+(7-i)*1.33)
  const enter = arrivals[i]-inward.duration
  return { inward, outward, enter, queueAt:arrivals[i], release, end:release+outward.duration, divert }
}

function programme(holder:T.Object3D, i:number) {
  const m=new Module()
  const tint=['#b24430','#1b706b','#e8b758','#436797'][i%4]
  m.box('#f5e6ca',0,0,0,.232,.159,.028)
  m.box(tint,-.027,.023,.017,.171,.082,.01)
  m.box('#5d4a41',-.036,-.047,.019,.146,.015,.01)
  return m.finish(holder,'west · exhibition programme',0,.037)
}

export function westLife(scene:T.Object3D, art:Art) {
  const evening=westEvening(scene,art)
  const group=new T.Group()
  group.name='west · museum visitors'
  scene.add(group)
  const people=arrivals.map((_,i)=>{
    const draw=actor(group,art,[1,3,0,2,3,2,1,0][i],1.59+(5*i%17)/88)
    draw.mesh.name='west · museum visitor '+i
    draw.mesh.material.alphaHash=true
    draw.mesh.material.alphaTest=.025
    const prop=i%3===0 ? programme(draw.mesh,i) : null
    const umbrella=parasol(i)
    group.add(umbrella)
    return { draw, prop, umbrella, ...route(i) }
  })
  return (time:number,yaw:number,since:number,dusk:number,wet=0,viewer?:Point) => {
    evening(time,yaw,dusk,viewer)
    let audience=0, crowd=0, diverted=0
    for(const [i,p] of people.entries()) {
      p.umbrella.visible=false
      if (since<p.enter || since>p.end+wet*(p.divert?5:10)) { p.draw.hide();continue }
      // Visitors near the back of the line wait together through a shower.
      const delay=wet*(p.divert?5:10)
      const localTime=since-delay
      const after=localTime>=p.release, hold=!after && since>=p.queueAt
      const q=after ? p.outward.sample(localTime-p.release) : p.inward.sample(since-p.enter)
      const face=hold ? Math.sin(westStop.yaw-yaw) : q.dx*Math.cos(yaw)-q.dz*Math.sin(yaw)
      const opacity=smoothstep(since,p.enter,p.enter+1.1)*(1-smoothstep(localTime,p.end-2.1,p.end))
      const dist=q.s+(after?p.inward.distance:0)
      p.draw.mesh.material.opacity=opacity
      p.draw.mesh.material.emissiveIntensity=.18+.09*dusk
      p.draw(q.x,q.z,face<0?'left':'right',dist,!hold,ground,yaw,false,opacity>.69)
      if(wet>.24 && opacity>.5 && i%2===0) {
        p.umbrella.visible=true
        p.umbrella.scale.setScalar(clamp((wet-.24)*2.1)*.84)
        p.umbrella.position.set(q.x+.11,ground+1.94,q.z+.06)
      }
      if(p.prop) {
        p.prop.visible=opacity>.64
        p.prop.position.x=(face<0?-1:1) * (hold ? .092 : .17)
        p.prop.position.y=hold ? .056+.005*Math.sin(1.4*time+i) : -.051
        p.prop.rotation.z=hold ? .08 : Math.sin(4.34*dist)*.183
      }
      audience++
      if(hold) crowd++
      if(after && p.divert) diverted++
    }
    return { audience,crowd,diverted }
  }
}
