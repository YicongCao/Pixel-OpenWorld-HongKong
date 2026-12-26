import { cenWalk } from './islandLayout.ts'
import { atICC, kowloonPaths, sky } from './kowloonDriveLayout.ts'
import { clamp, gap, type Point } from './road.ts'

// A and D1 sit at their projected OSM positions. The mall corridors between
// those doors and the verified public paths are authored in game metres.
// Keep the ICC stair and the road below this floor separate from the atrium.
const above=(x:number,z:number,y=sky)=>({x,z,y})
export const hokA=above(653.56,572.98,6.6)
export const kowD1=above(-361.44,304.24)
export const plaza=above(-330.25,342.51)
const right=above(-290.21,371.8)
const foyer={...kowloonPaths[3][0],y:sky}
export const elementsLink=[
  foyer,right,above(-311.45,368.05),above(-321.84,360.13),plaza,
  above(-330.11,321.88),above(-339.31,313.55),above(-353.8,305.78),kowD1,
]
export const exchangeLink=[above(cenWalk[6].x,cenWalk[6].z,6.6),hokA]
export const terminalPaths=[elementsLink,exchangeLink]
export function terminalWalkable(x:number,z:number,y:number){
  if(!(x<-288&&x>-365&&z>301&&z<373||x>648&&x<656&&z>570&&z<576))return false
  for(const line of terminalPaths) {
    if(Math.abs(line[0].y-y)>.015)continue
    for(let i=1;i<line.length;i++) {
      const a=line[i-1],b=line[i], dx=b.x-a.x,dz=b.z-a.z
      const u=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz))
      const radius=line===exchangeLink||i===1?1.17:i===2?1.58:1.91
      if((x-a.x-u*dx)**2+(z-a.z-u*dz)**2<radius**2)return true
    }
  }
  return false
}

export function terminalYaw(p:Point & {y:number},island:number) {
  if(p.x>637&&p.x<678&&p.z>554&&p.z<590&&p.y>=6.58&&p.y<=6.62)
    return island+(-.78-island)*clamp((14-gap(p,hokA))/11)
  if(p.x<-291&&p.x>-368&&p.z>295&&p.z<375&&Math.abs(p.y-sky)<.03)
    return -.55-.38*clamp((366-p.z)/27)+1.03*clamp((332-p.z)/22)
}

// The tower occupies the foreground only from the upper shopping deck.
// On the road the same facade is part of the skyline and stays visible.
export function hidesTower(p:Point & {y:number},yaw:number,centre:Point){
  return p.y>10 && p.z>290 && p.z<363 && p.x<-303 &&
    (centre.x-p.x)*Math.sin(yaw)+(centre.z-p.z)*Math.cos(yaw)>-5
}

const iccPost=atICC(1.65,-.44)
export function hideICCPost(p:Point & {y:number},yaw:number){
  const dx=iccPost.x-p.x,dz=iccPost.z-p.z
  const front=dx*Math.sin(yaw)+dz*Math.cos(yaw)
  const side=dx*Math.cos(yaw)-dz*Math.sin(yaw)
  return p.y<1.1&&front>0&&front<5.8&&Math.abs(side)<.66
}
