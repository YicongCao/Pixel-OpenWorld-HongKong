import {local,type Pose} from './road'
import {southStops} from './southLayout'
import {slope} from './coachSlope'
import {southSites} from './coachSouthSites'
import {type Blocks,canopy,beam,directions,lane} from './coachBlocks'
import {gardens,streets} from './coachRoadside'

const tan='#c7c2a9',green='#406e58',dark='#425154',cream='#ede5c9'

// Aberdeen sports grounds and the playing areas on either side of the
// elevated line. The field axes are fitted to the existing interchange.
function sports(blocks:Blocks,pose:Pose,length:number,width:number){
  const m=blocks.at('South · sports',pose.x,pose.z)
  const box=(s:string,u:number,y:number,v:number,w:number,h:number,d:number)=>{
    const p=local(pose,u,v)
    m.box(s,p.x,y,p.z,w,h,d,0,pose.yaw)
  }
  box('#a55743',0,-.031,0,length+7.5,.201,width+6.24)
  box('#598361',0,.046,0,length,.069,width)
  box(cream,0,.082,0,.074,.015,width)
  for(const d of directions){
    box(cream,length*.5*d,.081,0,.077,.022,width)
    box(cream,0,.081,width*.5*d,length,.022,.077)
    for(const v of directions){
      box(cream,length*.5*d,1.034,1.92*v,.122,1.98,.129)
      const a=local(pose,length*.535*d,(width*.5+2.3)*v)
      m.pipe('#849189',a.x,5.845,a.z,.17,11.82)
      box(dark,length*.535*d,11.918,(width*.5+2.3)*v,1.86,1.17,.376)
      for(let j=-1;j<=1;j++)box('#e2dfcb',length*.535*d+j*.553,11.912,(width*.5+2.045)*v,.498,.861,.197)
    }
    box(cream,length*.5*d,2.021,0,.124,.11,3.972)
    box(green,0,.398,d*(width*.5+3.02),length+7,.743,.202)
    for(let j=-3;j<=3;j++)box(green,j*(length+7)/6,1.473,d*(width*.5+3.02),.161,3.24,.186)
    for(let j=0;j<6;j++)box('#8b9a8d',0,1+.403*j,d*(width*.5+3.02),length+7,.059,.062)
    for(let j=-5;j<=5;j++){
      const p=local(pose,j*length*.093,d*(width*.5+4.7))
      canopy(m,{...p,y:-.285},j%3?2.83:5.77,j,j%3===0)
    }
  }
}

function ocean(blocks:Blocks){
  const m=blocks.at('South · Ocean Park Road',2573,214),s=southStops[0]
  // Curve away from the fixed station over Ocean Park Road on a slim
  // two-track viaduct. No pillar on an arrival or departure trajectory.
  const points=[[2507.62,241],[2507.88,265],[2507.02,290],[2504.82,313],[2501.12,343],[2491,375]]
    .map(([x,z])=>({x,z,y:9.84}))
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    beam(m,a,b,'#777f80',8.92,1.314)
    for(const d of directions){
      const edge=d*4.371
      beam(m,{...a,x:a.x+edge},{...b,x:b.x+edge},tan,.292,1.178,1.06)
      for(const dx of [-.78,.78]){
        const off=d*2.202+dx
        beam(m,{...a,x:a.x+off},{...b,x:b.x+off},dark,.15,.091,.799)
      }
    }
    m.box('#a8a89f',a.x,4.53,a.z,1.697,9.442,2.316)
    m.box('#bebeb1',a.x,8.72,a.z,7.23,1.43,2.729)
  }
  sports(blocks,{x:2460,z:258,yaw:-.192},34.12,21.54)
  sports(blocks,{x:2568,z:235,yaw:s.yaw},48.3,21.27)
  for(const [x,z,w,n] of [[2556,273,22,5],[2575,265,13,4],[2591,289,30,5],[2615,249,17,6],
    [2632,279,16,4],[2647,238,15,7],[2667,257,19,6]]){
    blocks.building('South · Wong Chuk Hang',{x,z,yaw:3},w,12,n,x%6,.42)
  }
  const court={...local(s,7,16.423),yaw:s.yaw}
  lane(blocks,m,court,93.1,6.42,.013,2.182)
  for(let i=-5;i<=5;i++){
    const q=local(court,i*7.74,-4.553)
    canopy(m,{...q,y:.182},4.1+(i+5)%4,i)
    if(i%3===0)continue
    const r=local(court,i*7.74+1.51,-4.65)
    m.box('#426d56',r.x,.589,r.z,2.162,.84,.62,0,s.yaw)
    m.box('#b58050',r.x,1.029,r.z,2.228,.134,.714,0,s.yaw)
  }
  // Link-road terraces and the stepped roof over the garden-side buildings.
  for(const [x,z,a,w,d] of [[2637,139,-.28,18,22],[2658,149,-.45,22,21],[2682,124,-.94,19,17],
    [2708,92,-1.1,26,13],[2733,45,-1.6,18,16]]){
    const cell=blocks.at('South · park roofs',x,z)
    for(let j=0;j<4;j++){
      cell.box(j?'#4c8792':'#c8b390',x,2.55+2.64*j,z,w-3*j,5.27-j*.5,d-2*j,0,a)
      cell.box(j?'#9db6ae':cream,x,5.021+2.36*j,z,w+1.18-3*j,.348,d+1.44-2*j,0,a)
    }
    for(const v of directions)for(let j=-2;j<=2;j++){
      const p=local({x,z,yaw:a},j*w*.19,d*.514*v)
      cell.box('#e6cea4',p.x,2.42,p.z,.43,5.05,.421,0,a)
    }
  }
}

// End stops are public-street scenes. The institutional buildings beyond
// the walls are simplified exterior volumes. No restricted interior spaces.
function stanley(blocks:Blocks){
  const name='South · Stanley Village Road'
  gardens(blocks,name,[[4177,-1350,1.239,32],[4187,-1377,.52,26],
    [4223,-1394,-.05,42],[4294,-1394,.29,41],[4182,-1309,1.18,28]])
  streets(blocks,name,[[4164,-1369,.31,32,5.91],[4195,-1401,1.12,36,5.94]])
  blocks.building(name,{x:4160,z:-1392,yaw:.56},18,11,4,1,2.4)
  blocks.building(name,{x:4179,z:-1408,yaw:.83},16,12,4,0,2.3)
  const m=blocks.at('South · Tung Tau Wan',4486,-1578)
  const court={x:4473,z:-1576,yaw:-.014}
  lane(blocks,m,court,35,4.46,.018,1.102)
  const wall=[[4528,-1538],[4526,-1587],[4515,-1604],[4485,-1614],[4451,-1623],[4410,-1610],[4372,-1604]]
  for(let i=1;i<wall.length;i++){
    const [x,z]=wall[i-1],[xx,zz]=wall[i]
    const a={x,z,y:0},b={x:xx,z:zz,y:0}
    beam(m,a,b,'#988e80',.537,8.61,3.812)
    for(const h of [.784,4.693,8.086])beam(m,a,b,tan,.697,.245,h)
    const n=Math.ceil(Math.hypot(x-xx,z-zz)/5.8)
    for(let j=0;j<n;j++){
      const p={x:x+(xx-x)*j/n,y:-.2,z:z+(zz-z)*j/n}
      m.box('#b9aa95',p.x,3.82,p.z,.83,8.51,.822)
      canopy(m,{...p,z:p.z+1.6},6.2+(j*i)%5,i*3.6+j)
    }
  }
  for(const [x,z,w,n] of [[4429,-1594,13,3],[4462,-1636,21,4],[4519,-1632,32,9],[4546,-1580,15,6]])
    blocks.building('South · hillside residences',{x,z,yaw:-.12},w,11,n,0)
  for(const [x,z,yaw] of [[4168,-1338,1.12],[4202,-1297,1.43],[4281,-1402,.05],[4250,-1405,-.36]]){
    blocks.building('South · village',{x,z,yaw},19,12,5,3,.62)
  }
}

export function coachSouth(blocks:Blocks){
  const y=slope(blocks)
  for(const [x,z,yaw,w,d,n,way] of southSites){
    const b={x,z,yaw}
    const c=local(b,0,.46*d)
    blocks.building('South · hillside lots',b,w,d,n,way%6,Math.max(.08,y(c.x,c.z)))
  }
  ocean(blocks)
  stanley(blocks)
}
