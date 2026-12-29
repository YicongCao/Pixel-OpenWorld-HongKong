import * as T from 'three'
import { Module, label, print, repeated, seeded, type Art } from './art'
import { shaTinAxis } from './shaTinLayout'
import { riverUV } from './shaRiverLayout'
import { current } from './shaRiver'
import { taiProfile, type Anchor } from './taiWaiLayout'
import { taiWaiLife } from './taiWaiLife'
import { taiWaiFront } from './taiWaiFront'
import { nightfall } from './solar'
import type { Point } from './road'

const pi=Math.PI,cream='#e2d6bd',iron='#41494d',stone='#939a94',gold='#e6b26a'
const leaf=new T.IcosahedronGeometry(.5),globe=new T.SphereGeometry(.5,8,5)
type Paint=string|T.Material

// Each section has x along the path and z across it. One continuous
// centreline drives the paving, guardrails, stairs and crossing widths.
function section(root:T.Group,a:Anchor,b:Anchor,name:string){
  const [u,v,y=.22]=a,[x,z,h=.22]=b
  const m=new Module(),yaw=Math.atan2(v-z,x-u),d=Math.hypot(x-u,z-v)
  const angle=Math.atan2(h-y,d),len=Math.hypot(d,h-y),mid=(y+h)/2
  function bar(col:Paint,level:number,side:number,height:number,w:number,add=0){
    m.box(col,d/2,mid+level,side,len+add,height,w,0,0,angle)
  }
  function rail(side:number,colour=iron,first=0,last=0){
    const length=d-first-last,centre=first+length/2,n=Math.ceil(length/2.21)
    for(const height of [.36,.71,1])m.box(colour,centre,y+(h-y)*centre/d+height,side,length/Math.cos(angle),.069,.08,0,0,angle)
    for(let j=0;j<=n;j++){
      m.box(colour,first+j*length/n,y+(h-y)*(first+j*length/n)/d+.53,side,.088,1.06,.089)
      m.box(cream,first+j*length/n,y+(h-y)*(first+j*length/n)/d+1.05,side,.115,.06,.115)
    }
  }
  return {m,d,bar,rail,finish:()=>m.finish(root,'Tai Wai · '+name,u,v,yaw)}
}

// River edges are independent of road centre lines. Continue the same
// animated water and UV phase from the previous reach at v=105.
function channel(root:T.Group){
  const banks=[
    [105,185.32,244.41],[115,182,237.6],[139,172,223.6],[174,158.2,206.8],
    [192,149.2,198.8],[220,141.7,185],[272,122,162],[310,103,146],
    [347,85,131],[372,74,122],[423,53,100],[485,31,83],[514,20,73],[575,6,48],
  ]
  const pos:number[]=[],uv:number[]=[],indices:number[]=[]
  for(const [v,a,b] of banks){
    const i=pos.length/3
    pos.push(a-217.87,-v,0,b-217.87,-v,0)
    uv.push(0,.5-v/210,1,.5-v/210)
    if(i)indices.push(i-2,i,i-1,i-1,i,i+1)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(indices)
  const shore=new Module(),rand=seeded(319)
  for(let i=1;i<banks.length;i++){
    const [v,a,b]=banks[i-1],[w,x,z]=banks[i]
    for(const [u,r,s] of [[a,x,-1],[b,z,1]]){
      const angle=Math.atan2(v-w,r-u),d=Math.hypot(w-v,r-u)
      const bank=(c:string,offset:number,y:number,h:number,width:number)=>{
        shore.box(c,(u+r)/2+Math.sin(angle)*offset,y,(w+v)/2+Math.cos(angle)*offset,d+1,h,width,0,angle)
      }
      bank('#797c73',-.38*s,-.93,1.93,.78)
      bank('#524e46',-.29*s,-.63,.47,.73)
      bank('#acaa91',-.32*s,.069,.175,.77)
      if(s>0||w<=192||v>=272){
        if(s>0||w<=485||v>=514)bank('#778357',-10.5*s,-.62,1.37,20.3)
        if(s>0||w<=485||v>=514)bank('#8c9374',-36*s,-.85,1.5,34)
      }
      if(s>0&&v>192||s<0&&v<139){
        for(let j=1;j<d;j+=3.87){
          const t=j/d,f=s*(4.7+rand()*3)
          tree(shore,u+(r-u)*t+f,v+j/d*(w-v),rand)
        }
      }
    }
  }
  // The nullah runs west, under the second footbridge.
  const branch=section(root,[-79,484.1],[27,511],'nullah')
  branch.bar('#557572',-1.205,0,.15,16.8)
  for(const side of [-1,1]){
    branch.bar('#6e726c',-1.17,side*7.85,2.24,.73)
    branch.bar('#a09b80',-.21,side*7.73,.2,.98)
  }
  for(const s of [-1,1]){
    branch.bar('#838c72',-.68,s*15.82,1.088,15.42)
    branch.bar('#827b69',-.147,s*7.92,.252,.69)
  }
  branch.finish()
  shore.box('#797f69',-10,-2.514,510,150,1.217,192)
  shore.box('#84876b',-6,-.621,462,51,1.304,55)
  shore.box('#82886f',32,-.523,481,24,1.173,20)
  shore.box('#768461',266,-1.014,108,40,1.922,19)
  shore.finish(root,'Tai Wai · banks')
  return current(root,shape)
}

function tree(m:Module,x:number,z:number,rand:()=>number){
  const height=3.3+rand()*1.6
  m.pipe('#684937',x,height/2,z,.29,height)
  for(let j=0;j<7;j++){
    const a=j*2.4,r=1.9*rand()
    const y=height+rand()*1.9
    m.add(leaf,['#436248','#74964f','#638647','#96a558'][j%4],x+r*Math.cos(a),y,z+r*Math.sin(a),
      2.8+rand(),2.26+rand(),2.81+rand(),.11,a)
  }
}

function promenades(root:T.Group,art:Art,lit:T.Material){
  const rand=seeded(607)
  const paving=new T.MeshLambertMaterial({map:repeated(art.paving,6,2),color:'#cca285'})
  const road=new T.MeshLambertMaterial({map:repeated(art.asphalt,5,1),color:'#beb8bc'})
  for(const row of [1,5,7]){
    const path=taiProfile[row]
    for(let j=1;j<path.length;j++){
      if(row===1&&j<=3)continue
      const bridge=row===1&&(j===8||j===9)||row===5&&(j===11||j===12)
      const west=row===1&&j===10||row===5&&j<=7
      const street=row===7||row===5&&j>=8&&!bridge
      const east=!street&&!west&&!bridge
      const {m,d,bar,rail,finish}=section(root,path[j-1],path[j],bridge?'bridge':'promenade')
      const side=east?1:-1
      const overlap=bridge?.07:row===1&&j===10?.02:2.53
      bar(bridge?'#718685':'#99947c',-.313,0,.588,5.65,overlap)
      bar(paving,-.053-row*.0007,0,.102,5.54,overlap)
      bar('#ddbd80',.006,.32,.018,.345,overlap)
      for(const s of [-1,1])bar(cream,-.08,s*2.7,.166,.23,overlap)
      if(bridge){
        const edge=row===1?'#25595f':'#a65e4b'
        const first=j===8?2.88:0,last=j===9?6.64:j===12?3.12:0
        for(const s of [-1,1]){
          m.box(edge,(d+first-last)/2,.29,s*2.69,d-first-last,.23,.25)
          rail(s*2.62,edge,first,last)
          for(let k=first+.29;k<d-last;k+=.47)m.box(edge,k,.872,s*2.62,.061,.61,.057)
          m.box(stone,d-.2,-.98,s*1.71,.77,1.91,.91)
        }
      }else if(!street){
        // Retain a separate cycle strip. Terminate handrails ahead of
        // openings at each bridge and each end of the subway approach.
        if(!(row===5&&j===1)){
          if(west){
            bar('#b56857',-.071,-4.29,.121,2.97)
            bar(cream,-.006,-5.73,.071,.162)
            for(let k=0;k<d-1;k+=3.23)m.box(cream,k+.53,.216,-4.23,1.23,.018,.074)
          }
          const offset=east?2.39:-6.12
          bar(stone,-.35,offset,.833,.286)
          rail(offset,'#475558',row===1&&j===10?3:0,row===1&&j===7?3:0)
        }
      }
      if(d>16&&!bridge){
        const roadside=street?1:-side
        bar(stone,-.126,roadside*3.36,.232,1.69)
        bar(road,-.178,roadside*8.35,.205,8.12,2.77)
        bar('#919771',-.27,roadside*19.4,.261,14.56,4.26)
        for(const s of [4.41,12.18])bar('#d6c795',-.06,roadside*s,.049,.092)
        for(let i=.61;i<d-1.5;i+=3.66)m.box(cream,i,.158,roadside*8.37,1.88,.035,.096)
        for(let i=4;i<d-3;i+=7.67){
          const k=Math.floor(i/7.67)
          if(k%2===0&&!east){
            m.pipe(iron,i,2.048,roadside*3.12,.13,3.976)
            m.box(iron,i,3.973,roadside*2.88,.11,.162,.771)
            m.add(globe,lit,i,4.064,roadside*2.51,.56,.63,.579)
          }else{
            m.box('#8e7865',i,.415,roadside*3.611,3.01,.63,1.19)
            for(let n=0;n<6;n++){
              m.add(leaf,n%2?'#758f49':'#48673c',i-1.17+n*.47,.887,roadside*3.59,.941,.719,1.093,0,n)
              m.add(leaf,n%3?'#eb9177':'#ecc760',i-1.17+n*.47,1.192,roadside*3.43,.28,.16,.374,0,n)
            }
          }
          tree(m,i,roadside*13.82,rand)
        }
      }
      finish()
    }
  }
}

function subway(root:T.Group,art:Art,light:T.Material){
  const mosaic=new T.MeshLambertMaterial({map:repeated(art.mosaic,8,2),color:'#82c2b2'})
  const walls=new T.MeshLambertMaterial({map:repeated(art.paving,5,2),color:'#b3c8c2'})
  const approach=taiProfile[1].at(-1)!,[a,b,c]=taiProfile[2],up=taiProfile[3][0]
  const entries=[approach,a,b,c,up]
  const screen=new T.Group()
  root.add(screen)
  for(let j=0;j<4;j++){
    const {bar,m,d,rail,finish}=section(root,entries[j],entries[j+1],'underpass')
    bar('#8c8d83',-.231,0,.361,6.1,1.11)
    bar('#7c8270',-1.824,0,3.172,6.08,1.29)
    bar('#586d57',-.427,8,.806,9.6,4.26)
    bar('#bbaa91',3.12,3.003,.255,.645,3.49)
    bar(walls,-.051,0,.103,5.82,j===1||j===2?3.66:.203)
    bar(gold,.013,.47,.029,.208)
    bar('#bb7657',-.033,1.97,.07,1.87)
    bar('#f0e9d1',.014,1.04,.03,.097)
    rail(2.89)
    bar(mosaic,1.47,3.041,3.37,.31,3.55)
    for(const y of [.42,1.92,2.75])bar(y===1.92?'#28636b':cream,y,2.87,.127,.104)
    const near=section(screen,entries[j],entries[j+1],'cutaway')
    near.bar(mosaic,1.38,-3.041,3.14,.31)
    if(j===1){
      near.bar('#868c89',3.465,0,.47,6.72)
      near.bar('#515557',3.811,0,.229,6.995)
      for(let i=.8;i<d;i+=3.44){
        m.box('#53605a',i,.842,2.782,2.03,.311,.332)
        m.box(light,i,.749,2.733,1.76,.172,.533)
      }
      m.panel(print(label('沙田公園  →','Sha Tin Park','#f9eac4','#22546b')),d/2,-.61,2.785,3.25,1.05,0,pi)
    }
    near.finish()
    finish()
  }
  // Small landing between the uphill ramp and the separate short steps.
  const landing=section(root,...(taiProfile[3] as [Anchor,Anchor]),'landing')
  landing.bar(stone,-.643,0,1.267,4.61,.16)
  landing.finish()
  const apron=new Module()
  apron.box('#727a60',107,-3.166,223,126,1.08,137)
  apron.box('#848d66',73,-.897,220,52,2.02,112)
  apron.box('#858c7a',100,-.883,204,63,1.87,27)
  apron.box('#78885a',88,-.858,236,37,1.84,18)
  apron.box('#8a926e',105,-.847,219,29,1.84,14)
  const rand=seeded(447)
  for(let j=0;j<19;j++)tree(apron,88+rand()*15,205+2.4*j,rand)
  for(let j=0;j<8;j++)tree(apron,102+5.1*j,210+rand()*6,rand)
  for(let j=0;j<9;j++){
    apron.box('#afa48d',112+j*1.1,-1.191,221-j*.57,.761,4.411,.731)
    apron.add(leaf,'#729957',112+j*1.1,1.174,221-j*.57,2.825,1.659,2.28,0,j)
  }
  apron.box('#79866f',106,-.471,277,58,1.343,49)
  apron.box('#848b73',139,-.937,206,30,2.033,28)
  apron.box('#798371',151,-.511,244,18,1.16,27)
  apron.finish(root,'Tai Wai · subway gardens')
  return screen
}

function connections(root:T.Group){
  const head=new Module()
  head.box(cream,256.25,2.677,16.9,4.19,.565,2.24)
  for(const s of [-1,1]){
    head.box(iron,256.25+1.96*s,3.94,16.9,.08,.08,2.25)
    head.pipe(iron,256.25+1.96*s,3.451,16.9,.083,.97)
  }
  head.finish(root,'Tai Wai · landing')
  for(const j of [0,3]){
    const a=taiProfile[j].at(-1)!,b=taiProfile[j+1][0],n=j?6:22
    const {m,d,bar,rail,finish}=section(root,a,b,'steps')
    for(let k=0;k<n;k++){
      const y=.22+(a[2]!-.22)*(1-(k+.5)/n),x=(k+.5)*d/n
      m.box(stone,x,y/2,0,d/n+.012,y,4.17)
      m.box(cream,x+d/n*.28,y,0,.066,.018,4.04)
    }
    for(const s of [-1,1]){
      bar(cream,-.058,s*2.07,.333,.187)
      rail(1.96*s)
    }
    finish()
  }
  for(const j of [4,5,6]){
    const path=taiProfile[j],next=taiProfile[j+1]
    const {d,bar,m,finish}=section(root,path.at(-1)!,next[0],'crossing')
    bar('#50535a',-.219,0,.383,13)
    for(let k=.8;k<d-.42;k+=.71)m.box('#efce6c',k,.216,0,.331,.03,3.98)
    for(const x of [0,d]){
      m.box('#d29851',x,.142,0,.427,.156,4.31)
      for(let n=-7;n<=7;n++)m.box('#f3c473',x,.228,n*.24,.29,.016,.123)
      for(const s of [-1,1])m.pipe('#ddaf4f',x,.742,s*2.07,.134,1.038)
    }
    finish()
    if(j!==5){
      const pavement=section(root,path[0],path[1],'footpath')
      pavement.bar('#cc9e81',-.251,0,.502,4.45,.69)
      pavement.finish()
    }
  }
}

export function taiWai(scene:T.Group,art:Art){
  const root=new T.Group(),light=new T.MeshBasicMaterial()
  root.position.set(shaTinAxis.x,0,shaTinAxis.z)
  root.rotation.y=shaTinAxis.yaw
  root.visible=false
  scene.add(root)
  connections(root)
  const water=channel(root)
  promenades(root,art,light)
  const screen=subway(root,art,light)
  const frontage=taiWaiFront(root,art,light)
  const life=taiWaiLife(root,art)
  return (p:Point,yaw:number,t:number,hour:number,rain:boolean,day:number,wet:number)=>{
    const {u,v}=riverUV(p),angle=yaw-shaTinAxis.yaw
    root.visible=u> -112&&u<336&&v> -34&&v<695
    if(!root.visible)return 0
    const dark=nightfall(hour)
    screen.visible=v<184||v>277
    light.color.set('#ede4be').lerp(new T.Color('#ffbe70'),dark).multiplyScalar(.82+dark*1.6)
    water(t,hour,dark,wet)
    frontage(dark)
    return life(u,v,angle,t,hour,day,rain)
  }
}
