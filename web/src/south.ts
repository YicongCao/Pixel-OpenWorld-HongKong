import * as T from 'three'
import { type Art, label, Module, print, repeated, seeded } from './art'
import { coastRoad, place, tree, boats } from './southCoast'
import { southStops, southVisible, southCrossings, southRamps, beachPaths, deepWalk, deepShore,
  stallWalk, promenade, plazaWalk, type Node } from './southLayout'
import { gap, type Point, type Pose } from './road'
import { stream } from './islandLife'
import { stanley } from './southStanley'
import { repulseBeach } from './repulseBeach'
import { repulsePaths, repulseRamps } from './southLayout'
import { repulseLife } from './repulseLife'
import { deepWater } from './deepWater'

const side=[-1,1],g=.22
const ink='#394148',cream='#ede4cb',blue='#297c9a',metal='#a4b0ac',amber='#eab350'
const bud=new T.IcosahedronGeometry(.5,1)
const [ocean,deep,repulse,plaza,village,prison,police,westRepulse,westDeep]=southStops
const axis=(a:Point,b:Point)=>({...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)})
const sign=(cn:string,en:string,back:string,ink=cream)=>print(label(cn,en,ink,back,512))
const tile=(art:Art,w:number,d:number,color='#c2b5a1')=>new T.MeshLambertMaterial({
  map:repeated(art.paving,w/3.8,d/3.8),color})

function shelter(m:Module,u:number) {
  for(const s of side){
    m.pipe(metal,u+s*2.427,1.72,-4.283,.127,3.081)
    m.box(ink,u+s*2.427,2.932,-3.632,.117,.119,1.533)
    m.box('#5a7b68',u+s*2.427,2.596,-3.766,.106,.102,1.223,.669)
  }
  m.box('#466f58',u,3.223,-3.434,5.392,.161,2.326,-.124)
  m.box('#bfd2b2',u,3.403,-2.272,5.417,.131,.079)
  m.box('!#ffe6bc',u,3.011,-3.458,2.743,.045,.114)
  m.box('#9fa9a1',u,.767,-4.491,4.713,.114,.432)
  for(const s of side)m.box(ink,u+1.936*s,.466,-4.487,.131,.512,.351)
}

function platforms(scene:T.Object3D,art:Art) {
  for(const s of southStops){
    const m=new Module()
    m.box(tile(art,78,5.29),0,.091,-2.659,78,.258,5.298)
    m.box('#d0c6b3',0,.123,-.087,78,.194,.174)
    for(const v of [-.214,-.31])m.box(amber,0,.224,v,78,.012,.051)
    for(let j=-37;j<=37;j+=5) {
      m.box('#545358',j,.231,-3.952,.84,.017,.46)
      for(let i=-3;i<=3;i++)m.box('#84877e',j+.113*i,.244,-3.952,.047,.012,.414)
    }
    shelter(m,s===westRepulse?-12:s===prison||s===plaza||s===westDeep?-24:-15)
    for(const u of [-31,6.6,26]){
      m.pipe(metal,u,3.011,-4.618,.144,5.536)
      m.box('#626869',u,5.686,-3.928,.233,.136,1.56)
      m.box('!#ffd7a4',u,5.577,-3.472,.213,.089,.627)
    }
    place(scene,m,'bay',s.name,s,s.yaw)
  }
  for(const [a,b] of southCrossings){
    const m=new Module(),l=gap(a,b)
    for(let i=0;i<12;i++)m.box('#edb853',l/2+(i-5.5)*.94,.036,0,.493,.016,3.416)
    for(const s of side){
      const setBack=a===southCrossings[0][0]?1.457:1.6
      const u=s>0?l-setBack:setBack
      m.pipe(ink,u,1.7,s*2.618,.118,2.973)
      m.box('#272d32',u,2.635,s*2.618,.261,1.04,.452)
      m.box(amber,u,1.364,s*2.618,.274,.391,.191)
    }
    place(scene,m,'road','pedestrian crossing',a,axis(a,b).yaw)
  }
  for(const s of [ocean,village,repulse,police,westDeep,plaza,prison]) {
    const m=new Module()
    for(const x of [-32,-20,-8,13,31]) {
      if(s===police&&x===13 || s===plaza&&x<29)continue
      tree(m,x,-.11,-7.947,x)
    }
    place(scene,m,'tree',s.name,s,s.yaw)
  }
}
function walkways(scene:T.Object3D,art:Art) {
  let i=0
  for(const path of beachPaths){
    if(path===deepShore||repulsePaths.includes(path))continue // each beach has its own deck
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],l=gap(a,b),m=new Module()
      const h=(a.y??g)-.001*(i++%6),wide=path===promenade?8.12:path===stallWalk?7.27:5.232
      const head=southRamps.some(r=>r.includes(a))||j===1?0:1.781
      const tail=southRamps.some(r=>r.includes(b))?0:1.78
      const w=l+head+tail
      m.box(tile(art,w,wide,path===promenade?'#d8b88d':'#cbc4b9'),
        l/2+(tail-head)/2,h-.192,0,w,.384,wide)
      for(const s of side) {
        m.box('#797b79',l/2,h+.004,s*(wide/2-.283),l-.51,.008,.162)
        if(h>1) {
          m.box(metal,l/2,h+1,s*2.34,l,.102,.079)
          for(let k=1;k<l;k+=1.25)m.pipe(ink,k,h+.511,s*2.34,.067,1.027)
        }
      }
      place(scene,m,'walk','footway',a,axis(a,b).yaw)
    }
  }
  for(const ramp of southRamps){
    if(repulseRamps.includes(ramp))continue
    const [a,b]=ramp
    const m=new Module(),l=gap(a,b),h=a.y??g,r=(b.y??g)-h,theta=Math.atan2(r,l)
    for(let j=0;j<29;j++){
      const t=(j+.5)/29
      m.box('#b4a590',l*t,h+t*r-.119,0,l/29+.012,.252,4.947)
      m.box(j%6?'#dbcfb2':amber,l*t,h+t*r+.011,0,.075,.014,4.94)
    }
    const run=Math.hypot(l,r)
    m.box('#766d61',l/2,h+r/2-.358,0,run,.436,4.91,0,0,theta)
    for(const s of side) {
      m.box(metal,l/2,h+r/2+1.011,2.378*s,run-2.31,.092,.076,0,0,theta)
      for(let j=1;j<10;j++)m.pipe(ink,l*j/10,h+r*j/10+.466,s*2.378,.08,1.026)
    }
    place(scene,m,'walk','terrace stairs',a,axis(a,b).yaw)
  }
}

function terminus(scene:T.Object3D,art:Art) {
  const m=new Module()
  m.box(tile(art,80,35),-2,.047,-20.583,80,.238,34.178)
  m.box('#b89b69',1,6.081,-23.876,68,12.17,13.341)
  m.box(cream,1,7.687,-17.113,68,8.886,.295)
  for(let k=-15;k<=15;k++){
    const x=k*2.183
    m.box('#316781',x,2.268,-17.052,2.071,3.954,.37)
    m.box(blue,x,9.844,-16.948,2.058,1.258,.201)
    m.box('#2e91c6',x,6.682+.709*Math.sin(k*.417),-16.924,2.187,1.329,.242)
    m.box(metal,x,2.231,-14.578,.278,4.36,.312)
  }
  for(const s of side) {
    m.box('#237fb7',s*17.139,12.109,-17.306,33.9,.417,1.379)
    m.box('#d8d2b7',s*22,10.215,-20,6.716,7.84,6.758)
    m.add(bud,blue,s*22,14.184,-20,6.711,2.513,6.725)
    m.panel(sign('海 洋 公 園','OCEAN PARK',blue),s*22,10.693,-16.57,6.61,1.939)
  }
  m.box('#b4b4a9',1,4.591,-15.876,68,.41,4.719)
  for(let i=-4;i<=4;i++){
    const u=i*7.67
    m.box('!#ffe7ae',u,4.312,-14.3,3.041,.067,.168)
    m.box('#819178',u,.593,-9.419,4,.792,1.273)
    for(let j=0;j<6;j++)m.add(bud,'#48814f',u-.391*j+1,1.133,-9.422,1.464,.901,1.513)
  }
  // The elevated railway continues behind the raised entrance on the west.
  for(let i=0;i<7;i++){
    m.pipe('#8d908c',-47.423,4.11,-18-i*11,.936,8.302)
    m.box('#acaaa4',-47.423,8.026,-18-i*11,10.514,1.433,11.024)
    m.box('#eeeada',-47.423,13.797,-18-i*11,10.638,.432,11.027)
    m.box('#456f7f',-42.169,11.218,-18-i*11,.089,3.675,10.827)
  }
  place(scene,m,'wall','Ocean Park approach',ocean,ocean.yaw)
}

function deepSand(scene:T.Object3D,s:Pose,width:number) {
  const m=new Module(),center=-61
  const rnd=seeded(95)
  m.box('#d4b47a',center,-.132,-20,width,.432,33.2)
  m.box('#c5a169',center,-.653,-38.914,width,.586,5.697,-.162)
  m.box('#6db6ae',center,-.869,-45.656,width,.188,10.71)
  for(let i=0;i<100;i++){
    const u=center+(rnd()-.5)*width
    m.box(i%3?'#a4ccba':'#e8e9ca',u,-.762,-40.41-rnd()*1.272,1.2+rnd()*3.71,.032,.049+rnd()*.179)
    m.box('#84c0b4',u,-.762,-43-rnd()*7,1.313+rnd()*2.194,.028,.124+rnd()*.308)
  }
  for(let i=0;i<260;i++)m.box(rnd()<.48?'#d0aa6e':'#e8c385',center+(rnd()-.5)*width,.089,
    -8-rnd()*28,.07+rnd()*.54,.018,.048+rnd()*.108)
  const canopy=new T.ConeGeometry(1,.5,10)
  const umbrella=new T.ConeGeometry(1,.511,1,1,true,0,Math.PI/5)
  for(let j=0;j<8;j++){
    const u=center+(j-3.5)*10.633,v=-32.97-(j%2)*1.62
    m.pipe(cream,u,1.231,v,.071,2.391)
    const hue=[blue,'#be5751',amber,'#49937f'][j%4]
    m.add(canopy,cream,u,2.45,v,1.56,1,1.56)
    for(let k=0;k<10;k++){
      const alpha=k*Math.PI/5
      m.add(umbrella,k%2?hue:cream,u,2.491,v,1.603,1,1.603,0,alpha)
      m.box(k%2?hue:cream,u+1.516*Math.sin(alpha+Math.PI/10),2.169,v+1.516*Math.cos(alpha+Math.PI/10),.978,.166,.09,0,alpha+Math.PI/10)
    }
    m.pipe(ink,u,2.763,v,.073,.205)
    for(const d of side) {
      m.box(j%2?cream:'#c4bc86',u+.805*d,.304,v,1,.117,2.144)
      m.box(hue,u+.805*d,.383,v-.241,.814,.052,1.397)
      m.box(j%2?cream:'#c4bc86',u+.805*d,.667,v+.76,1,.111,.94,-.882)
    }
  }
  const chair=center
  for(const a of side)for(const d of side)m.pipe(cream,chair+1.171*a,1.682,-24+d*1.211,.127,3.323)
  m.box(amber,chair,3.215,-24,3.106,.309,2.947)
  m.box('#c64845',chair,4.384,-25,2.874,2.178,.194)
  m.box(cream,chair,5.566,-24,3.41,.237,3.472)
  m.panel(sign('救 生 站','LIFEGUARD','#be4638'),chair,4.891,-24.861,2.776,.724)
  for(const d of side)m.pipe(metal,chair+1.3*d,4.534,-22.899,.071,2.084)
  for(let i=0;i<20;i++)m.add(bud,amber,center+(i-9.5)*4,-.684,-50-7*Math.cos((i-10)*.145),.396,.394,.395)
  for(let k=0;k<7;k++)m.box(cream,chair,1.084+k*.285,-22.873,2.66,.063,.112)
  m.pipe(ink,chair+.996,6.369,-24,.083,1.737)
  for(const d of side)m.box(d<0?'#dd4736':amber,chair+1.566,6.815+.191*d,-24,1.111,.391,.071)
  place(scene,m,'sand','beach',s,s.yaw)
}
function hillside(scene:T.Object3D,s:Pose,art:Art) {
  const n=new Module()
  const display=new T.MeshLambertMaterial({map:art.shop})
  const base=s===westRepulse?repulse:deep
  n.box('#6e7650',0,2.55,-27,121,5.973,32)
  for(let i=-3;i<=3;i++)tree(n,i*14.26,3.392,-17.3,i*.67)
  for(let i=-11;i<=11;i++){
    const u=i*5.02
    n.box('#907e64',u,2.606,-10.843,4.991,5.612,.447)
    n.box('#b2a586',u+2.392,2.858,-10.57,.233,5.974,.571)
    n.box('#c5b79b',u,5.543,-10.82,5.023,.292,.848)
    for(let j=0;j<4;j++)n.add(bud,j%2?'#315844':'#537344',u-1.46+j*.991,5.622,-10.538,2.674,1.872,1.36)
    for(let j=0;j<3;j++)n.add(bud,'#467449',u-1.46+j*1.382,.674,-9.621,2.144,1.351,1.916)
  }
  const tower=s===westRepulse
  if(!tower){
    for(let i=0;i<4;i++){
      const u=-42+i*22,d=-29-Math.abs(i-1.49)*5
      n.box('#d4cec1',u,14.914,d,14.96,28.11,13.47)
      for(let k=0;k<8;k++){
        const y=k*2.85+6.852
        n.box('#597788',u,y,d+6.732,14.339,1.906,.179)
        n.box(cream,u,y-1.062,d+7.037,15.06,.262,1.28)
        for(let j=-2;j<=2;j++)n.box(cream,u+j*2.41,y,d+6.887,.187,1.973,.159)
      }
    }
  }
  if(tower){
    for(let j=-5;j<=5;j++){
      const u=j*6.403,z=-23-.22*j*j
      for(let k=0;k<14;k++){
        if(Math.abs(j)<2&&k>=4&&k<=7)continue
        const y=6.5+k*2.927
        n.box('#cbd1cc',u,y,z-5,6.433,2.964,10)
        n.box('#45616c',u,y,z-.012,5.916,1.873,.479)
        n.box('#dfdfd3',u,y-1.059,z+.361,6.438,.244,1.373)
        for(const d of side)n.box(metal,u+1.043*d,y,z+.234,.087,1.924,.133)
      }
    }
    n.box('#b7a18a',0,2.868,-11.146,46,5.79,7.679)
    for(let i=-7;i<=7;i++) {
      n.panel(display,i*2.976,2.029,-7.202,2.871,3.664)
      n.box(cream,i*2.976+1.481,2.145,-7.208,.197,4.272,.325)
    }
    n.panel(sign('影 灣 園 商 場','THE REPULSE BAY ARCADE','#365653'),0,4.828,-7.057,10.829,1.462)
  }
  place(scene,n,'wall','hillside',base,base.yaw)
}

export function south(scene:T.Object3D,art:Art) {
  const root=new T.Group()
  root.name='South Coast'
  scene.add(root)
  const water=coastRoad(root,art),swell=boats(root)
  platforms(root,art)
  walkways(root,art)
  terminus(root,art)
  deepSand(root,westDeep,142)
  hillside(root,westDeep,art)
  hillside(root,westRepulse,art)
  const crossingLights=repulseBeach(root,art)
  const beachGuests=repulseLife(root,art)
  const islandRoad=deepWater(root,art)
  const fold=stanley(root,art)
  const flows=[
    ['Market browsers',stallWalk,9,1],['Bags for home',stallWalk,6,-1],
    ['Promenade walk',promenade,10,1],['From Blake Pier',promenade,6,-1],
    ['Plaza',plazaWalk,6,1],['Upper deck',[...southRamps[0],...southRamps[1]],6,-1],
    ['Deep Water Bay',deepWalk,5,1],
  ] as [string,Node[],number,number][]
  const visitors=flows.map(([name,path,count,side])=>({
    draw:stream(root,art,name,path,count,side),origin:path[Math.floor(path.length/2)],count,side}))
  const groups=root.children.map(obj=>({obj,parts:obj.name.split(' · ')}))
  return (time:number,hour:number,rain:boolean,yaw:number,dusk:number,day:number,
    p:Point & {y?:number},close=false,clock=time)=>{
    root.visible=p.x>2220
    if(!root.visible)return {crowd:0}
    water(time)
    crossingLights(clock)
    for(const {obj,parts} of groups){
      if(parts.length<4)continue
      const d=(Number(parts[2])-p.x)**2+(Number(parts[3])-p.z)**2
      obj.visible=d<219**2&&(close||southVisible(obj.name,p.x,p.z,yaw,p.y))
    }
    swell(time)
    let crowd=islandRoad(p,yaw,time,hour,rain,dusk,clock)+beachGuests(p,yaw,clock,hour,day,rain)
    const density=(day%7>=5?1:.74)*(hour>=9.5&&hour<=18.5?1:hour>21||hour<7?.1:.43)
    if(p.x>3990)fold(time,hour,dusk,yaw)
    for(const [i,{draw,side,count,origin}] of visitors.entries()){
      if(gap(origin,p)>145)continue
      const n=Math.floor(count*density*(rain?(i>=6?.14:i>=2?.46:.8):1))
      crowd+=draw(time,n,rain,yaw,side<0,i<2?4.2:1.3)
    }
    return {crowd}
  }
}
