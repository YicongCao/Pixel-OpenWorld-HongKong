import {MathUtils} from 'three'
import type {Game} from './journey'

const {smoothstep}=MathUtils
// Coordinates, not playback seconds. Approach the aisle, turn the corner
// under the sign, then face the water continuously out to the clock tower.
export function pierWalk(g:Game,zoom:number){
  const {x,z}=g.p
  if(!g.autoPlay||zoom!==0||g.sail||g.rail||g.tram||x<241||x>297||z<2||z>105||
      (g.phase!=='approach'&&g.phase!=='ramp'))return
  const gallery=(1-smoothstep(x,248,258))*smoothstep(z,48,62)*(1-smoothstep(z,89,105))
  const plaza=smoothstep(x,252,263)*smoothstep(z,39,46)*(1-smoothstep(z,48,54))
  const sea=smoothstep(x,278,291)*(1-smoothstep(z,34,57))
  // Looking seaward avoids the half-turn at the edge of the promenade.
  const turn=x>263&&z>3&&z<=48?-Math.PI/2-plaza*1.39:undefined
  return {gallery,plaza,sea,turn}
}
