import {openings} from './nathan'
import {nathanCentre} from './nathanLayout'
import {local} from './road'
import {type Blocks,directions,lane,canopy} from './coachBlocks'
import {car} from './coachRoadside'

// Start on the seam of the older, sheared street returns. Each run ends in
// a cross street, an existing route, or a planted service yard. Leave the
// foreground façades and the player-facing market corners to their owners.
export function coachNathan(b:Blocks){
  const name='Kowloon · Nathan side streets'
  for(const [i,[x,w,,,edge]] of openings.entries())for(const s of directions){
    if(edge&&s!==edge||x===66||x===-223||x===-298.53||x<=-327&&!(s===1&&(x===-907||x===-952)))continue
    const short=s===1&&x>100
    const start=32.38,end=short?47:x===-192&&s===1?89:72+i%4*4
    const len=end-start,yaw=-s*Math.PI*.5
    const p={x,z:nathanCentre(x)+s*(start+end)*.5,yaw},m=b.at(name,x,p.z)
    m.box('#8c897f',x,-.142,p.z,w+17,.546,len+.127)
    lane(b,m,p,len,w,.21,1.548)
    if(short)continue
    const wide=x===-192&&s===1
    const cnt=3
    for(const d of directions){
      const side=w*.5+1.513
      if(wide&&d===-1){
        for(let k=0;k<7;k++){
          const q=local(p,(k-3)*7.31,d*(side+1.823))
          canopy(m,{...q,y:.109},6.74+k%4,k)
        }
        continue
      }
      for(let k=0;k<cnt;k++){
        const code=i*9+(d+1)*3+k
        const depth=6.17+.38*(code%5)
        const q=local(p,(k+.5-cnt*.5)*len/cnt,d*(side+depth*.5+.482))
        b.building(name,{...q,yaw:yaw+(d>0?Math.PI:0)},len/cnt-.17,depth,5+code%8,code%6,.19)
      }
      const t=local(p,d*1.923,d*(w*.5+.684))
      m.box('#606e73',t.x,3.39,t.z,.128,6.16,.128)
      m.box('#b4beb8',t.x,6.433,t.z,1.232,.273,.558)
    }
    const q=local(p,len*.5+3.926,0)
    lane(b,m,{...q,yaw:0},33,7.809,.204,0)
    const v=local(p,-len*.228,s*(w*.5-1.71))
    car(m,{...v,yaw},.233,i)
    if(wide||x===-192)continue
    const far=local(p,len*.5+15.47,s*3.929)
    b.building(name,{...far,yaw:s>0?Math.PI:0},21.24,11.37,8+i%5,(i+3)%6)
  }
}
