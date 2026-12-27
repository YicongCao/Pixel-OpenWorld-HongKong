import * as T from 'three'
import {label, Module,print} from './art'
import {stopPole} from './avenue'
import {flightStops} from './flyoverService'
import {type Point} from './road'

const iron='#465361',gold='#f5b340',teal='#345863',cream='#fff0d5',shell='#c4c5bb'
const shields=[['機場','Airport'],['香港口岸','Hong Kong Port'],['青嶼幹線','Lantau Link'],
  ['深旺道','Sham Mong Road'],['深旺道','Sham Mong Road'],['荔枝角道','Lai Chi Kok Road'],
  ['彌敦道','Nathan Road'],['彌敦道','Nathan Road']]
export function flyoverStops(root:T.Group) {
  const stops=flightStops.slice(1).map((q,index)=>{
    const i=index+1,m=new Module(),roof=new Module()
    stopPole(m,1.67,-.57,q.x,q,shields[i],i===2?'A21  R8':'A21')
    const long=i<=2
    if(i<6) {
      // Leave a continuous passage between the front pole, the middle
      // exit and the seats at the back of the covered platform.
      const n=long?5:3
      const sign=print(label(q.name,q.en,cream,teal,576))
      const route=print(label('A21','紅磡站',gold,'#172851',224))
      for(let k=0;k<=n;k++){
        const x=2.48-k*2.752
        m.box(iron,x,1.773,-4.977,.156,3.116,.17)
        m.box(shell,x,.42,-4.977,.191,.39,.19)
        for(const y of [.76,1.88])m.box(gold,x,y,-4.977,.18,.183,.19)
        roof.box(iron,x,3.164,-3.062,.097,.096,4.693)
        roof.box(iron,x,2.974,-4.416,.085,.09,1.39,-.376)
        if(!k)continue
        const u=x+1.376
        roof.box(k%2?'#85afae':'#92b6b4',u,3.255,-3.059,2.751,.039,4.68)
        roof.box('!#fcf5c6',u,3.141,-2.47,1.857,.068,.165)
        roof.box(teal,u,3.276,-.641,2.761,.324,.188)
        roof.box(gold,u,3.145,-.531,2.761,.038,.052)
        m.box(teal,u,1.102,-5.027,2.629,.637,.149)
        m.box(iron,u,.625,-4.748,2.408,.081,.433)
        for(let j=0;j<4;j++){
          m.box(j%2?'#c17d4f':'#d99262',u,.677,-4.94+j*.124,2.43,.066,.113)
        }
        for(const d of [-1,1]){
          m.box(iron,u+d*.746,.428,-4.75,.091,.423,.335)
          m.box(shell,u+d*.746,.798,-4.75,.053,.319,.094)
        }
      }
      m.box(teal,-.677,2.497,-4.964,6.354,.973,.201)
      m.panel(sign,-1.382,2.495,-4.85,4.756,.853)
      m.panel(route,1.671,2.495,-4.85,1.285,.863)
      if(i===2) {
        for(let j=0;j<13;j++){
          const x=-12.2+j*1.13
          m.box('#f6dcb1',x,.226,-.398,.094,.018,.406)
        }
      }
    }
    const obj=m.finish(root,'A21 · '+q.name,q.x,q.z,q.yaw)
    const shade=roof.finish(obj,'A21 · shelter')
    return {q,obj,shade}
  })
  return (p:Point,street:boolean)=>{
    for(const {q,obj,shade} of stops) {
      obj.visible=Math.hypot(q.x-p.x,q.z-p.z)<156
      shade.visible=!street||Math.hypot(q.x-p.x,q.z-p.z)>19
    }
  }
}
