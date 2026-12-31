import {harbourJunk} from './harbourJunk'
import * as T from 'three'
import {Module,seeded} from './art'
import {oceanPier,thirdPier,quays,gatewayRear,launchAt,harbourRuns} from './quayLayout'
import {local,type Point} from './road'
import type {Game} from './journey'

const steel='#617078',chalk='#d9d5bb',ivory='#e6dfd4',jade='#47817e',ink='#354854'
const both=[-1,1]
const crown=new T.IcosahedronGeometry(.5)
const shades=['#4d7052','#59784a','#6c8748','#356355']
type Paint=string|T.Material

// Timber fenders, a recessed strip of windows and a projecting gallery.
// Keep clear water between the three fingers even at the inner ends.
function fingers(root:T.Group,windows:Paint){
  for(const pier of quays){
    const {frame,width:w,span:l}=pier
    const m=new Module(),end=l/2,edge=w/2,large=pier===oceanPier,deck=large?1.82:.91
    m.box('#505860',0,deck-.68,0,l,1.31,w)
    m.box('#b4afa2',0,deck,0,l+.1,.19,w+.13)
    const n=Math.floor(l/5.1)
    for(const s of both){
      for(let j=0;j<n;j++){
        const u=(j+.5)*l/n-end
        m.box('#33454d',u,deck*.42,s*(edge-.18),.87,deck+2,.89)
        m.box(steel,u,deck+.56,s*(edge-.36),.114,1.08,.157)
        if(j%4===0){
          m.box(ink,u,deck+2.03,s*(edge-.75),.12,4.3,.12)
          m.box(windows,u,deck+4.24,s*(edge-.75),.73,.31,.44)
        }
      }
      m.box(chalk,0,deck+1.09,s*(edge-.36),l,.13,.1)
    }
    if(pier===thirdPier){
      for(let i=0;i<12;i++){
        const x=-32+i*5.76
        if(i%4===1)continue
        m.box(i%3?chalk:jade,x,1.45,1.74,4.2,.89,1.83)
        m.box(ink,x,2.05,1.74,2.56,.61,1.71)
        m.box(i%3?chalk:jade,x,2.38,1.74,2.39,.09,1.73)
      }
    }else{
      const floors=large?4:5,step=large?3.86:2.91,outer=edge-(large?3.03:1.06)
      const roof=deck+floors*step
      m.box(ink,-1,deck+floors*step/2,0,l-6,floors*step,outer*2)
      for(let level=0;level<floors;level++){
        const y=deck+level*step
        const over=large?1.57-level*.19:.49
        m.box(level%2?ivory:chalk,-.84,y+.43,0,l-5+over,.85,outer*2+over*2)
        for(const s of both){
          const z=s*(outer+.07)
          for(let j=0;j<n-2;j++){
            const u=(j+.5)*(l-6)/(n-2)-end+2
            m.box((3*j+level)%7===1?windows:level%2?'#47707a':'#507885',
              u,y+step*.58,z,(l-6)/(n-2)-.26,step-.97,.17)
            m.box(ivory,u-2.41,y+step*.55,z+s*.24,.25,step,.82)
          }
          if(large)m.box(jade,-1,y+step*.78,z+s*.38,l-6,.27,.32)
        }
        // Terrace overlooking the channel. Projecting cream slab, dark
        // reveal and small panes across the end, visible from the ferry.
        const count=large?10:4
        for(let j=0;j<count;j++){
          const z=2*outer*((j+.5)/count-.5)
          m.box((level+j)%5?jade:windows,end-3.9,y+step*.57,z,1.02,step-.96,2*outer/count-.27)
        }
        m.box(ivory,end-2.6,y+.52,0,3.2,.86,outer*2+over*2)
      }
      m.box(chalk,-.9,roof,0,l-4,.59,outer*2+1.62)
      for(let i=0;i<(large?4:2);i++){
        const x=i*19-end+11
        m.box('#bcbab2',x,roof+1.3,0,7.61,2.78,5.61)
        m.box(steel,x,roof+2.74,0,7.83,.32,5.8)
      }
      if(large){
        for(let i=0;i<16;i++){
          const x=end-8-i*4.27
          m.box(steel,x,roof+1.84,0,.28,3.58,.32)
          for(const s of both)m.box(i%4===0?ivory:'#719597',x,roof+3.8,s*4,4.23,.23,8.24,-s*.105)
        }
      }
    }
    m.finish(root,'Harbour City · '+pier.id,frame.x,frame.z,frame.yaw)
  }
}

function warehouses(root:T.Group,windows:Paint){
  const m=new Module()
  // The old Canton shop modules stop well short of the harbour. Complete
  // their seaward returns without a new ground entrance or a second facade.
  m.box('#686763',26,-.63,46,276,1.38,35)
  m.box('#484f50',26,-.51,63.57,276,1.59,.73)
  for(const [x,z,w,h]of [...gatewayRear.map(({x,z,width},i)=>[x,z,width,66+i*4]),
    [136,44,48,36],[179,41,31,39],[-70,53,76,16]]){
    m.box('#a89b89',x,6,z-6.5,w+6,12,29)
    m.box('#cfc5ad',x,12.08,z-5.1,w+7,.61,27)
    m.box('#74888e',x,h/2+5,z,w,h-10,12)
    m.box('#ded4be',x,h+.73,z,w+.64,1.7,12.67)
    m.box(steel,x,h+2.16,z-1,w*.49,2.8,7)
    for(let y=2;y<h;y+=2.82){
      m.box(chalk,x,y,z,w+.57,.36,12.61)
      for(let i=0;i<5;i++)m.box((i+Math.floor(y*2))%7?ink:windows,
        x+w*(i-2)*.2,y+1.24,z+(y<12?8.1:6.05),w*.185,1.68,.31)
    }
    for(let i=-3;i<=3;i++)m.box(steel,x+w*i*.162,h/2+6,z+6.41,.33,h-12,.72)
  }
  // Kowloon Point seawall. Leave the existing pier's covered ramp open.
  m.box('#595b56',228,-.57,83.51,136,1.57,.85)
  m.box('#b9afa0',228,.158,83.5,136,.15,1.03)
  for(let i=0;i<28;i++){
    const x=159+i*5
    if(x>238&&x<269)continue
    m.box(ink,x,-.16,84.07,.54,1.42,.43)
    m.box(chalk,x,.87,82.85,.127,1.31,.15)
    m.box(steel,x+2.5,1.53,82.85,5.05,.139,.13)
  }
  return m.finish(root,'Kowloon Point · seaward elevations')
}

function gardens(root:T.Group,windows:Paint){
  const m=new Module(),rand=seeded(29187)
  function grove(a:Point,b:Point,n:number){
    const yaw=Math.atan2(a.z-b.z,b.x-a.x),w=Math.hypot(b.x-a.x,b.z-a.z)
    const mid=local({...a,yaw},w*.5,0)
    m.box('#859568',mid.x,.207,mid.z,w,.39,4.5,0,yaw)
    for(let i=0;i<n;i++){
      const {x,z}=local({...a,yaw},(i+.5)*w/n,rand()*1.6-.8)
      const h=3.6+rand()*3.4
      m.box('#6d5441',x,h*.46,z,.39,h,.41)
      for(let j=0;j<3;j++){
        const r=2.64+rand()*2
        m.add(crown,shades[(i+j)%4],x+Math.cos(j*2.1)*1.28,h+j*.57,z+Math.sin(j*2.1),r,r*.91,r*1.14,0,i)
      }
      if(i%3===1){
        m.box(ink,x+2.12,2.54,z,.14,5.1,.14)
        m.box(windows,x+2.12,5.28,z,.47,.71,.47)
      }
    }
  }
  grove({x:200,z:78},{x:221,z:78},5)
  grove({x:201,z:55},{x:217,z:55},4)
  grove({x:10,z:60},{x:148,z:58},21)
  grove({x:461,z:568},{x:491,z:521},9)
  grove({x:503,z:507},{x:523,z:479},6)
  grove({x:557,z:403},{x:588,z:380},6)
  grove({x:612,z:359},{x:683,z:315},12)
  grove({x:704,z:292},{x:755,z:224},13)
  grove({x:768,z:219},{x:781,z:177},7)
  grove({x:786,z:176},{x:836,z:102},14)
  // Extra structure on the existing landing stages west of the clock.
  for(const [x,z] of [[485,508],[446,552]]){
    const base={x,z,yaw:.96}
    for(const s of both){
      for(let j=0;j<8;j++){
        const p=local(base,s*6,-4-j*4.4)
        m.box(j%4===2?windows:'#34616a',p.x,2.14,p.z,.39,2.36,4.27,0,.96)
        m.box(chalk,p.x,3.08,p.z,1.05,.23,4.4,0,.96)
      }
    }
    const p=local(base,0,-19)
    m.box('#659892',p.x,4.41,p.z,13.97,1.23,37.9,0,.96)
    m.box(ivory,p.x,5.05,p.z,14.74,.26,38.8,0,.96)
  }
  m.finish(root,'Victoria Harbour · quay gardens')
}

// A short foredeck, rubber fenders and stepped wheelhouse distinguish
// harbour craft from the passenger ferry even at the horizon.
function launches(root:T.Group,light:T.Material){
  function workboat(i:number){
    const m=new Module(),coat=['#b85639','#36818a','#dd8e32'][i],hull='#20323c'
    const bow=new T.CylinderGeometry(.5,.5,1,8,1,false,Math.PI/8)
    m.add(bow,hull,0,.55,0,21.4,1.85,6.77)
    m.add(bow,coat,0,.38,0,21.5,.41,6.85)
    m.add(bow,ink,0,1.47,0,21.7,.24,6.93)
    m.box(ivory,.4,2.57,0,9.44,2.06,4.61)
    m.box(ink,.3,3.39,0,9.68,1.09,4.69)
    m.box(ivory,.31,4.07,0,10.3,.32,5.06)
    if(i!==1){
      m.box(chalk,2.4,4.75,0,4.4,1.27,3.94)
      m.box(ink,2.4,5.49,0,4.57,.93,4.1)
      m.box(coat,2.4,6.13,0,5.01,.33,4.64)
    }
    m.box(steel,.2,7.15,0,.15,5.91,.15)
    m.box(steel,.2,8.23,0,.16,.13,2.44)
    m.box(light,.2,10.19,0,.42,.44,.43)
    for(const s of both){
      m.box(ink,-3.46,5.16,1.24*s,1.2,2.19,1.21,.0,0,.18)
      m.box(coat,-3.46,5.41,1.24*s,1.27,.63,1.27,.0,0,.18)
      m.box(light,4.91,4.29,s*2.34,.43,.33,.36)
      for(let j=-3;j<4;j++){
        m.box(ivory,1.44*j,3.38,s*2.37,.14,1.13,.22)
        if(j===1||j===-2)m.box(light,1.44*j+.62,3.27,s*2.36,1.04,.74,.16)
        m.box(hull,j*1.99,1.29,s*3.07,.86,1.11,.44)
      }
    }
    return m.finish(root,'Harbour · workboat '+i)
  }
  const junk=harbourJunk(root)
  const boats=harbourRuns.map((_,i)=>{
    const ship=i?workboat(i):junk.ship
    const foam=new Module()
    for(let j=0;j<21;j++)for(const s of both)
      foam.box(j%3?'#8dbabd':'#bed4cd',-6-j*1.22,0,s*(3+j*.3),1.72,.018,.85-j*.029,0,.21*s)
    return {ship,trail:foam.finish(root,'Harbour · launch wake '+i)}
  })
  return (clock:number,dusk:number)=>{
    junk.light(dusk)
    boats.forEach(({ship,trail},i)=>{
      const {x,z,yaw}=launchAt(i,clock),t=clock*1.8+i
      ship.position.set(x,-.69+.069*Math.cos(t),z)
      ship.rotation.set(.034*Math.cos(t),yaw,.014*Math.sin(t),'YXZ')
      trail.position.set(x,-.604,z)
      trail.rotation.y=yaw
      trail.scale.x=.96+.058*Math.sin(t)
    })
  }
}

export function quay(scene:T.Group){
  const light=new T.MeshBasicMaterial(),root=new T.Group()
  const day=new T.Color('#789a9e'),lit=new T.Color('#ffb65c')
  root.name='Victoria Harbour · waterfront'
  scene.add(root)
  let seaward:T.Group
  let traffic:ReturnType<typeof launches>|undefined
  return (g:Game,dusk:number)=>{
    const {x,z}=g.p
    root.visible=!g.rail&&(!!g.sail||x>170&&x<330&&z>4&&z<188||x>400&&x<735&&z>302&&z<574)
    if(!root.visible)return
    if(!traffic){
      traffic=launches(root,light)
      fingers(root,light)
      seaward=warehouses(root,light)
      gardens(root,light)
      root.traverse(obj=>obj.castShadow=false)
    }
    // Seaward returns are an offshore backdrop. From Canton Road the
    // walking camera is inside their roofs on the way back from the pier.
    seaward.visible=!!g.sail||z>45||x>220
    traffic(g.clock,dusk)
    light.color.copy(day).lerp(lit,dusk).multiplyScalar(.79+dusk)
  }
}
