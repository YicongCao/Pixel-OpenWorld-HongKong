import { Module,seeded } from './art'
import { type Kit,aim,bar,brass,chalk,iron,jade,leaf,side,stone } from './resortKit'
import { fantasyWalk } from './resortLayout'

const grey='#a4a299',wood='#95735e',glass='#305565',pine='#234e45'
const leaves=['#475f3a','#305443','#538044','#657944','#4a7239']
const flowers=['#da8942','#bf4e68','#e18e87','#eec76c','#eee4c5']

// Keep the silhouettes of the service entrances separate from the walking
// route. Their positions follow the two existing pavement crossings, their
// equipment and landscaping are dressing, not additional access points.
function gatehouse(k:Kit,m:Module,u:number,v:number,dir:number){
  m.box('#bdb094',u,.272,v,3.854,.486,6.334)
  m.box(wood,u,1.043,v,2.893,1.262,4.486)
  m.box(glass,u,2.159,v,2.713,1.377,4.34)
  for(const d of side){
    m.box(stone,u+d*1.433,1.49,v,.346,.089,4.662)
    m.box(iron,u+d*1.393,2.059,v,.171,1.374,.109)
    for(const t of side){
      m.box(jade,u+d*1.381,1.701,v+t*2.17,.141,2.895,.147)
      m.box('#e8d79d',u+d*1.377,.988,v+t*2.222,.157,.165,.151)
    }
    m.box('#649288',u+1.149*d,3.476,v,2.417,.204,5.826,0,0,-d*.329)
    m.box(pine,u+2.294*d,3.058,v,.116,.284,5.918)
    m.box(pine,u,2.122,v+2.216*d,.111,1.331,.087)
    m.box(k.lamps,u+d*1.675,2.939,v, .182,.117,1.337)
    for(const t of side){
      m.box(chalk,u+1.143*d,3.49,v+t*2.95,2.414,.171,.119,0,0,-d*.329)
      m.pipe(brass,u+1.661*d,.762,v+t*2.804,.173,1.267)
      m.pipe(iron,u+1.661*d,1.026,v+t*2.804,.181,.113)
    }
  }
  m.box(jade,u,3.916,v,.166,.158,5.993)
  // A retracted barrier arm and ticket machine leave a clear carriageway.
  const x=u-dir*2.89
  m.box('#e9c157',x,.693,v+.764,.637,1.317,.605)
  m.box(iron,x,1.198,v+1.09,.422,.268,.089)
  m.box('!#74db9d',x,1.226,v+1.14,.294,.082,.02)
  m.pipe(iron,x,.677,v,.144,1.306)
  for(let i=0;i<9;i++)m.box(i%2?chalk:'#af5044',x-dir*.087*i,1.484+.37*i,v,.153,.406,.171,0,0,-.232)
}

// These low borders and the close plantation hide neither the bays nor
// the fire station across the field. Gaps frame the parked coaches.
export function fantasyGarden(k:Kit){
  const p=fantasyWalk[1],yaw=aim(p,fantasyWalk[6])
  const m=new Module(),rand=seeded(574823)
  const shrub=(u:number,v:number,h:number)=>{
    const c=leaves[Math.floor(rand()*leaves.length)]
    m.add(leaf,c,u,h*.397,v,2.178,h,1.687,.162,rand()*4)
  }
  for(const [a,b] of [[2,99],[110,149],[166,191]]) {
    const n=Math.round((b-a)/2.46),d=(b-a)/n
    for(let i=0;i<=n;i++){
      const u=a+i*d,v=-7.89-.613*Math.sin(u*.19)
      m.box('#c9bb9c',u,.813,v,.239,1.639,.239)
      m.box('#e6d2ad',u,1.682,v,.334,.133,.332)
      if(i<n){
        const z=-7.89-.613*Math.sin((u+d)*.19)
        for(const h of [.671,1.31])bar(m,wood,[u,h,v],[u+d,h,z],.101,.148)
        m.box(grey,u+d*.5,.107,2.452,d-.014,.123,.233)
        if(i%4===1){
          m.box('#575b5a',u+.672,.178,2.443,.723,.017,.178)
          for(let j=0;j<7;j++)m.box(grey,u+.351+.106*j,.19,2.443,.036,.013,.192)
        }
      }
      shrub(u,v-1.084,1.022+rand()*.929)
      shrub(u+1.182,v-.952,.853+rand()*.792)
      const t=Math.max(0,Math.sin(u*.321))
      if(t>0){
        for(let q=0;q<5;q++){
          const x=u-.622+rand()*1.782,z=v+.65+rand()*.919
          m.add(leaf,leaves[(i+q)%5],x,.293,z,.81,.647,.934,0,q)
          m.add(leaf,flowers[Math.floor(u*.193)%5],x,.561+.148*rand(),z,.344,.234,.393,.12,i)
        }
      }
      if(i%4!==1||u<16||u>178)continue
      const x=u+2.6*rand(),z=v-8.197-3*rand()
      const h=3.83+rand()*2.42
      m.pipe('#796455',x,.41*h,z,.31,.827*h)
      for(let j=0;j<7;j++){
        const a=2.4*j,r=1.89-j*.183,b=x+r*Math.sin(a),c=z+r*Math.cos(a)
        if(j%2)bar(m,wood,[x,h*.382,z],[b,h*(.686+j*.047),c],.183)
        m.add(leaf,leaves[(i+j)%5],b,h*(.616+j*.07),c,3.98-j*.179,3.511,3.83,.173,a)
      }
    }
  }
  for(const [x,w,dir] of [[104.56,6.26,-1],[158.16,11.47,1]]){
    const v=-27.47
    m.box('#646267',x,.003,v,w,.029,48.93)
    for(const d of side){
      m.box('#b9ae99',x+d*w/2,.109,v,.182,.21,48.896)
      for(let j=0;j<12;j++)m.box(chalk,x+d*(w/2-.342),.028,-5.169-j*3.951,.132,.019,3.82)
    }
    for(let j=0;j<8;j++)m.box(chalk,x,.027,-5.492-j*5.857,.131,.018,2.116)
    gatehouse(k,m,x+dir*(w/2+2.092),-18.36,dir)
    const entry=x-dir*(w/2+1.041)
    m.pipe(iron,entry,2.98,-10.826,.146,5.978)
    m.pipe(stone,entry,.974,-10.826,.233,1.866)
    m.box(iron,entry,5.831,-10.227,.631,.194,1.456)
    m.box(k.lamps,entry,5.727,-10.227,.546,.075,1.258)
  }
  k.place(m,'Fantasy Road garden and gates',p,yaw)
}
