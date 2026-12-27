import source from '../../data/blocks/tst-canton-demo/resort-verges.json' with {type:'json'}
import { Module } from './art'
import { type Kit,bar,chalk,iron,jade,nameplate,side,tree } from './resortKit'
import { type Point } from './road'

const roof='#78977a',eave='#536c61',stone='#d6c6af',blue='#466373',asphalt='#927f78'
const rows=source.publicBuildings
const entrance=rows.find(o=>o.id===164315263)!.xz
const origin={x:entrance[0][0],z:entrance[0][1]}
const angle=Math.atan2(entrance[1][0]-origin.x,entrance[1][1]-origin.z)
const point=(a:number[]):Point=>({x:a[0],z:a[1]})

function cap(m:Module,x:number,y:number,z:number,w:number,d:number){
  for(const sign of side){
    m.box(roof,x,y+d*.056,z+sign*d*.25,w+.561,.178,d*.55,sign*.218)
    m.box(eave,x,y-.016,z+sign*(d*.5+.151),w+.691,.22,.202)
  }
  m.box(eave,x,y+d*.113,z,w+.51,.186,.239)
}

// The government exhibition describes a central seven-appliance hall,
// a courtyard and an independent four-storey practice tower. Only the
// boundary and public neighbours are projected, interior siting is staged.
export function servicesDepot(k:Kit){
  const m=new Module()
  m.box(asphalt,26,.004,15.43,54.81,.082,31.32)
  m.box('#aa947e',27,.017,1.37,53.47,.089,6.213)
  for(let j=0;j<7;j++){
    const u=1.94+j*3.882
    m.box('#3e4544',u,2.02,12,3.91,4.04,13.44)
    m.box(stone,u+1.878,2.26,5.18,.286,4.51,.596)
    m.box('#ebdabb',u,4.292,5.02,3.89,.572,.692)
    for(let q=0;q<5;q++)m.box('#82abba',u,3.24+q*.146,5.212,3.54,.101,.101)
    if(j===0||j===4||j===5){
      for(let q=0;q<21;q++)m.box('#63827d',u,.119+q*.149,5.117,3.53,.141,.084)
    }else{
      const livery=j===6?chalk:'#bd342c'
      m.box(livery,u,1.226,8.713,2.42,2.198,6.771)
      m.box('#23424d',u,1.893,5.303,2.147,.913,.114)
      m.box('#dcbb5e',u,.874,5.276,2.32,.176,.119)
      m.box(iron,u,.449,5.219,2.489,.33,.074)
      for(const d of side){
        m.box(chalk,u+d*.923,.666,5.216,.344,.208,.171)
        m.box('#488db4',u+d*.84,2.44,5.758,.533,.212,.31)
      }
    }
    for(const d of side)m.box(chalk,u+d*1.76,.056,2.47,.083,.016,4.673)
  }
  m.box(stone,.024,2.25,5.18,.286,4.51,.596)
  cap(m,13.57,4.563,11.66,27.93,14.01)
  for(let row=0;row<4;row++)for(let j=0;j<15;j++){
    m.box('#395c71',1+j*1.752,4.954+row*.281,5.71+row*1.262,1.677,.072,1.208,-.218)
  }
  // Pale pre-cast piers and a recessed two-storey office court.
  for(const [x,z,w,d] of [[37.42,10.989,19.647,10.49],[30.25,18.677,5.298,12.89],[41.861,21.64,16.01,6.712]]){
    m.box(stone,x,2.715,z,w,5.43,d)
    cap(m,x,5.486,z,w,d)
    for(const sign of side){
      const v=z+sign*d/2
      for(let j=0;j<w/2.25-1;j++){
        const u=x-w/2+j*2.25+1.317
        for(const level of [1.423,4.046]){
          m.box(blue,u,level,v,1.777,1.583,.13)
          m.box(chalk,u,level-.794,v,1.906,.113,.374)
          m.box(chalk,u-.152,level,v,.08,1.543,.23)
        }
        m.box(chalk,u-.963,2.74,v,.281,5.483,.366)
      }
    }
  }
  const plaque=nameplate('竹篙灣消防局暨救護站',"Penny’s Bay Fire Station cum Ambulance Depot",jade)
  m.box(stone,33.62,.984,.188,10.762,1.968,.618)
  m.panel(plaque,33.62,1.172,-.127,10.432,1.652,0,Math.PI)
  m.box(stone,4.85,5.977,24.86,4.634,11.958,4.182)
  for(let j=0;j<4;j++){
    for(const s of side){
      m.box('#374745',4.85+s*1.13,j*2.94+1.54,22.768,1.265,1.757,.147)
      m.box('#344753',2.521,j*2.94+1.54,24.86+s*1.03,.151,1.73,1.539)
    }
    m.box(chalk,4.85,j*2.94+2.823,24.86,5.03,.199,4.691)
  }
  cap(m,4.85,12.117,24.86,5.54,5.679)
  for(let j=0;j<6;j++)tree(k,m,11.908+j*3.585,28.33,4.337+k.random()*1.58)
  for(let j=0;j<20;j++){
    const v=j*1.529
    m.box(stone,-.483,.43,v,.462,.859,1.531)
    m.box('#efdcbe',-.483,1.062,v,.226,2.126,.16)
    bar(m,iron,[-.483,1.861,v],[-.483,1.861,v+1.529],.084)
  }
  k.place(m,'Penny’s Bay fire station',origin,angle)
  // Individual neighbouring footprints remain distinct, including the
  // police post and the refuse collection point on Chak Yan Road.
  for(const row of rows){
    if(row.id===164315263||row.id===164315210||row.id===164315212)continue
    const [a,b,c]=row.xz.map(point)
    const y=Math.atan2(a.z-b.z,b.x-a.x),w=Math.hypot(b.x-a.x,b.z-a.z),d=Math.hypot(c.x-b.x,c.z-b.z)
    const h=row.id===164315193?3.8:4.274+(row.id%3)*1.619
    const house=new Module()
    house.box(stone,0,h/2,0,w,h,d)
    if(w>3)cap(house,0,h,0,w,d)
    for(const s of side)for(let i=0;i<Math.floor(w/2.582);i++){
      house.box(blue,1.562+i*2.461-w/2,h*.538,s*d/2,1.754,h*.421,.126)
    }
    k.place(house,'Penny’s Bay roadside '+row.id,{x:(a.x+c.x)/2,z:(a.z+c.z)/2},y)
  }
}
