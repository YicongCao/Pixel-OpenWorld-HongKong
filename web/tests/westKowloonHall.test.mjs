import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Raycaster,Vector3} from 'three'
import {build,roadClearance} from './road-clearance.mjs'
import {newGame} from '../src/journey.ts'
import {gap} from '../src/road.ts'
import {wekHall,wekBridge,wekLift,westIndoorWalk} from '../src/westWalkLayout.ts'

const yaw=-Math.PI/2
const passenger=new Box3(new Vector3(-.222,.085,-.222),new Vector3(.222,2,.222))

function inactive(mesh){
  if(mesh.parent.name==='WEK · luggage'||mesh.name==='WEK · traveller')return true
  for(let q=mesh;q;q=q.parent)if(!q.visible)return true
  return false
}

for(const [index,path] of [wekHall,wekBridge].entries()) {
  test('West Kowloon · '+(index?'M to Elements':'A to B1 lift')+' including manual walk margins',async()=>{
    const clear=await roadClearance(async(scene,art)=>{
      const {westKowloonHall}=await import('../src/westKowloonHall.ts')
      const show=westKowloonHall(scene,art)
      const g=newGame()
      Object.assign(g.p,wekLift[index])
      show(g,yaw)
    },inactive)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],len=gap(a,b),steps=Math.ceil(len*5)
      for(let j=0;j<=steps;j++)for(const side of [-1.433,0,1.433]){
        const x=a.x+(b.x-a.x)*j/steps+side*(b.z-a.z)/len
        const z=a.z+(b.z-a.z)*j/steps-side*(b.x-a.x)/len
        assert(westIndoorWalk(x,z,a.y))
        clear({x,z,y:a.y},passenger)
      }
    }
  })
}

test('West Kowloon · both directions share one moving cabin, including a resumed mid-lift frame',async()=>{
  let show
  const scene=await build(async(scene,art)=>{
    show=(await import('../src/westKowloonHall.ts')).westKowloonHall(scene,art)
  })
  const [a,b]=wekLift,car=scene.getObjectByName('WEK · car')
  const g=newGame()
  g.phase='lift'
  for(const target of [b,a]){
    g.waypoints=[{...target,link:'lift'}]
    for(const t of [.617,0,.1,.4,.5,.6,.9,1]){
      const y=target===b?a.y+(b.y-a.y)*t:b.y+(a.y-b.y)*t
      Object.assign(g.p,{...a,y})
      show(g,yaw)
      assert(Math.abs(car.position.y-y)<1e-6)
      const upper=y>(a.y+b.y)/2
      assert.equal(scene.getObjectByName('WEK · B1').visible,!upper)
      assert.equal(scene.getObjectByName('WEK · L1').visible,upper)
      assert.equal(car.getObjectByName('WEK · car door 1').visible,t>0&&t<1)
    }
  }
})

test('West Kowloon · lift shaft, L1 return and M portal keep the hat in view',async()=>{
  let show
  const scene=await build(async(scene,art)=>{
    show=(await import('../src/westKowloonHall.ts')).westKowloonHall(scene,art)
  })
  const [a,b]=wekLift,g=newGame(),theta=25*Math.PI/180,ray=new Raycaster()
  function visible(p){
    Object.assign(g.p,p)
    show(g,yaw)
    scene.updateMatrixWorld(true)
    const opaque=[]
    scene.traverseVisible(m=>{if(m.isMesh&&m.material.depthWrite&&!inactive(m))opaque.push(m)})
    for(const d of [20,28,38]){
      const from=new Vector3(p.x-d*Math.cos(theta),p.y+.98+d*Math.sin(theta),p.z)
      const dir=new Vector3(p.x,p.y+1.38,p.z).sub(from)
      ray.far=dir.length()-.03
      ray.set(from,dir.normalize())
      const hit=ray.intersectObjects(opaque,false)[0]
      assert(!hit,'sightline blocked by '+hit?.object?.parent?.name+' at '+[p.x,p.y,p.z,d])
    }
  }
  for(let i=0;i<=12;i++)visible({...a,y:a.y+(b.y-a.y)*i/12})
  for(let i=1;i<5;i++){
    const p=wekBridge[i-1],q=wekBridge[i],n=Math.ceil(gap(p,q)*2)
    for(let j=1;j<=n;j++)visible({x:p.x+(q.x-p.x)*j/n,z:p.z+(q.z-p.z)*j/n,y:p.y})
  }
})
