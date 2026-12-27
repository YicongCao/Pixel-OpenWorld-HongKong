import * as T from 'three'
import {Module,print,label,type Art,repeated} from './art'
import {gap} from './road'
import {princeEscalators,princePaths as paths,princeSlope,princeStairs,type Site} from './princeLayout'

const iron='#434955',silver='#bac6c9',roof='#7b9b98',cream='#ddd4be',amber='#deb149'
const sides=[-1,1]
const glass=new T.MeshPhongMaterial({color:'#83b3c3',transparent:true,opacity:.42,depthWrite:false})
const orientation=(a:Site,b:Site)=>Math.atan2(a.z-b.z,b.x-a.x)
const nearEnd=(d:number,i:number,n:number)=>.17+(d-.34)*i/n

// Keep the floor separate from the near parapet and its columns. A cut
// through the roof must never make a landing disappear under a passenger.
export function princeBridge(scene:T.Group,art:Art){
  const tiles=new T.MeshLambertMaterial({map:repeated(art.paving,2.3,1.14),color:'#d1cabb'})
  const moving:((time:number)=>void)[]=[]
  function run(a:Site,b:Site,w:number,rails:boolean,cover:boolean,steps=false,escalator=false){
    const d=gap(a,b),dy=b.y-a.y,len=Math.hypot(d,dy),roll=Math.atan2(dy,d)
    const yaw=orientation(a,b),base=new Module(),mid=d/2,y=(a.y+b.y)/2
    const finish=(m:Module,name:string)=>m.finish(scene,'Prince · '+name,a.x,a.z,yaw)
    base.box(iron,mid,y-.382,0,len+.16,.363,w+.165,0,0,roll)
    base.box('#97897c',mid,y-.178,0,len+.11,.238,w+.13,0,0,roll)
    if(steps||escalator){
      const n=Math.ceil(Math.abs(dy)/.15),size=d/n
      for(const s of sides){
        base.box(silver,mid,y-.015,s*w*.5,len+.24,.43,.146,0,0,roll)
        if(escalator){
          base.box('#4b5863',mid,y+.21,s*w*.487,len+.02,.269,.204,0,0,roll)
          base.box('#99adad',mid,y+.347,s*w*.486,len+.02,.056,.23,0,0,roll)
          for(const u of [0,d]){
            const h=u?b.y:a.y
            base.box('#243644',u,h+.38,s*w*.48,.37,.58,.24)
            base.box(u?'!#fc5446':'!#82ffad',u+(u?.191:-.191),h+.51,s*w*.48,.027,.139,.17)
          }
        }
      }
      const treads=new Module()
      for(let i=0;i<n;i++){
        const x=(i+.5)*size,h=a.y+(i+.5)*dy/n
        treads.box(escalator?'#666b72':'#b7aaa0',x,h-.183,0,size+.006,.366,w-.115)
        treads.box(escalator?'#e8bd47':'#463f39',x-Math.sign(dy)*(size/2-.03),h+.006,0,.042,.014,w-.144)
        if(escalator)for(const s of sides)treads.box('#ddac50',x,h+.005,s*(w/2-.12),size,.014,.049)
      }
      const rack=finish(treads,escalator?'escalator tread chain':'stair nosings')
      if(escalator){
        // A complete step replaces its predecessor. The two comb plates
        // are longer than a tread to hide both ends of the moving chain.
        moving.push(clock=>{
          const t=clock*.64/size%1-.5
          rack.position.set(a.x+Math.cos(yaw)*size*t,dy/n*t,a.z-Math.sin(yaw)*size*t)
        })
      }
      for(const s of [0,1]){
        base.box(amber,d*s+(s?1:-1)*.069,a.y+dy*s+.003,0,Math.max(.26,size),.019,w-.15)
        base.box(iron,d*s,a.y+dy*s+.029,0,.059,.02,w-.15)
      }
    }else{
      base.box(tiles,mid,y-.041,0,len+.045,.079,w,0,0,roll)
      if(d>6){
        base.box(amber,mid,y+.005,0,len,.013,.319,0,0,roll)
        for(const s of [-1,0,1])base.box('#f5cd6d',mid,y+.015,s*.103,len,.01,.023,0,0,roll)
        for(let j=1;j<d;j+=1.44)base.box('#938875',j,a.y+dy*j/d+.005,0,.023,.013,w-.06)
      }
    }
    finish(base,'deck')
    if(!rails)return
    for(const s of sides){
      if((a===paths[12][0]&&s===1)||(a===princeSlope[0]&&s===-1)||(a===paths[12][1]&&s===1))continue
      const rail=new Module(),z=s*(w/2-.017)
      for(const h of [.12,.25,.94,1.08]){
        const t=h===1.08?.083:.054
        rail.box(h===1.08?(escalator?'#202839':'#abb5b6'):iron,mid,y+h,z,len+.044,t,t,0,0,roll)
      }
      if(escalator)rail.box(glass,mid,y+.56,z,len,.89,.061,0,0,roll)
      const count=Math.max(1,Math.ceil(len/(escalator?2.09:.36)))
      for(let j=0;j<=count;j++){
        const x=nearEnd(d,j,count),r=j%5?.029:.061
        rail.box(j%5?'#87999e':iron,x,a.y+x*dy/d+.57,z,r,1.01,r)
      }
      if(cover){
        const n=Math.ceil(d/5.7)
        for(let j=0;j<=n;j++){
          const x=nearEnd(d,j,n),h=a.y+dy*x/d
          rail.box(roof,x,h+1.984,z,.111,3.94,.135)
          rail.box(cream,x,h+.375,z,.214,.725,.22)
          rail.box(roof,x,h+3.54,z-s*.26,.1,1.08,.106,Math.PI*s/4)
        }
      }
      finish(rail,'handrail')
    }
    if(!cover)return
    const shade=new Module()
    shade.box('#587574',mid,y+4.05,0,len+.04,.139,w+.71,0,0,roll)
    shade.box('#bdc8b8',mid,y+3.945,0,len+.04,.097,w+.57,0,0,roll)
    for(const s of sides){
      shade.box(roof,mid,y+3.94,s*(w/2+.262),len+.067,.413,.175,0,0,roll)
      shade.box('!#fff3cb',mid,y+3.862,s*.627,len-.127,.048,.136,0,0,roll)
    }
    for(let i=.31;i<d;i+=2.6)shade.box(iron,i,a.y+4.16+dy*i/d,0,.063,.1,w+.62)
    finish(shade,'canopy')
  }
  for(const [a,b] of princeStairs)run(a,b,2.27,true,false,true)
  for(const [a,b] of princeEscalators)run(a,b,1.66,true,false,false,true)
  run(...princeSlope,3.69,true,true)
  for(const i of [5,6,7,8,9,10,11,12,15,16,17,18,19,20]){
    const row=paths[i]
    for(let j=1;j<row.length;j++){
      const a=row[j-1],b=row[j],d=gap(a,b)
      const wide=[7,12,15].includes(i)
      const w=i===15?3.24:wide?4.14:i===20?3.28:i<7?2.27:2.06
      run(a,b,w,d>=3.72&&i!==20&&i!==15,d>6&&wide)
    }
  }
  const support=new Module()
  for(const [x,z,h,w,d] of [
    [-991.65,-349.52,2.32,2.27,2.27],[-991.65,-355.54,4.52,2.27,2.27],
    [-997.8,-355.54,6.6,2.53,4.07],[-1016.42,-348.46,6.60,3.61,4.42],
    [-1034.86,-345,10.22,3.29,4.24],[-1099.34,-333.82,10.22,4.08,4.12],
    [-1099.34,-328.96,10.22,3.26,3.96],[-1088.4,-329.41,4.92,2.78,4.02],
    [-1088.54,-332.62,4.92,3.15,3.59],[-1096.75,-331.41,4.92,3.01,3.53],
    [-1104,-328.49,4.92,3.4,3.1],[-1119.7,-325.8,4.92,2.6,3.7],
  ]){
    support.box('#8d8c88',x,h-.294,z,w,.432,d)
    support.box('#b7b7a8',x,h-.044,z,w,.079,d)
  }
  for(const [x,z,h] of [[-991.65,-349.52,2.3],[-991.65,-355.54,4.52],[-997.83,-355.54,6.6],
    [-1016.38,-348.63,6.6],[-1035,-344.15,10.22],[-1049,-342.35,10.22],[-1062.44,-340.63,10.22],
    [-1076,-338.1,10.22],[-1099.38,-333.82,10.22],[-1088.6,-330.4,4.92],[-1105,-328.4,4.92],[-1119.34,-325.75,4.92]]){
    support.pipe('#888980',x,h*.5-.2,z,.909,h-.4)
    support.pipe(cream,x,.49,z,1.227,.984)
    support.box('#a3a397',x,h-.791,z,1.51,.696,2.72)
    support.box(iron,x,h-1.092,z,1.56,.105,2.73)
  }
  support.finish(scene,'Prince · lower structure')
  const concourse=new Module()
  concourse.box('#897d73',-1092,9.588,-343.44,25,1.09,17.01)
  concourse.box(new T.MeshLambertMaterial({map:repeated(art.paving,5,3),color:'#c7bdac'}),
    -1092,10.162,-343.44,25,.107,17.01)
  for(let i=0;i<5;i++){
    const x=-1082.24-i*5
    for(const z of [-343.46,-349.71]){
      concourse.pipe('#b6ae9d',x,4.71,z,.935,9.6)
      concourse.pipe(iron,x,.55,z,1.12,1.1)
    }
  }
  concourse.box('#52616a',-1092,10.218,-338.54,25,.014,2.8)
  for(let i=0;i<13;i++)concourse.box(amber,-1080.41-i*1.819,10.23,-338.59,.849,.009,.072)
  // Taxi bay markings, tactile turn and drainage in front of the B portal.
  for(const z of [-341.68,-346.78]){
    concourse.box('#494654',-1086.04,10.232,z,7.484,.03,.104)
    for(let j=0;j<26;j++)concourse.box('#7f8082',-1082.33-j*.287,10.248,z,.179,.022,.145)
  }
  concourse.box(amber,-1097.19,10.245,-346.93,.312,.028,4.295)
  concourse.box(amber,-1094.35,10.246,-343.28,6.326,.028,.321,0,.416)
  concourse.finish(scene,'Prince · MTR interchange slab')
  for(const x of [-1103.37,-1080.14]){
    const rail=new Module()
    for(const z of [-340.38,-335.35]){
      rail.pipe(iron,0,1.37,z,.116,2.782)
      rail.box('#3b5f72',0,2.351,z,.125,.671,1.27)
    }
    for(let i=0;i<13;i++){
      rail.pipe('#6e7673',0,.565,-340.74-.602*i,.059,1.09)
      rail.box(i%2?'#f7d66a':iron,0,.124,-340.74-.602*i,.273,.191,.614)
    }
    rail.box(silver,0,1.11,-344.24,.101,.09,7.43)
    rail.finish(scene,'Prince · handrail',x,0).position.y=10.22
  }
  for(const [x,y,z,w] of [[-991.7,2.32,-348.49,2.041],[-991.7,4.52,-356.57,2.29],
      [-1093.96,4.92,-333.42,9.08],[-1110,4.92,-328.85,10.11]]){
    const rail=new Module()
    for(let i=-w/2;i<w/2;i+=.343)rail.box('#75857d',i,.56,0,.045,1.12,.056)
    for(const h of [.179,1.09])rail.box(silver,0,h,0,w,.085,.075)
    rail.finish(scene,'Prince · handrail',x,z,y>4.9?.174:0).position.y=y
  }
  for(const [x,z,y,angle,title,en] of [
    [-1009.35,-354.55,6.6,.26,'旺角東站','Mong Kok East Station'],
    [-1058.5,-343.43,10.22,.12,'聯運街','Luen Wan Street'],
    [-1097.21,-336.29,10.22,.18,'太子道西','Prince Edward Road West'],
    [-1110.5,-329.57,4.92,.18,'弼街','Bute Street'],
  ] as const){
    const sign=new Module()
    sign.box(iron,0,y+1.975,0,4.53,1.06,.136)
    sign.panel(print(label(title,en,'#fffcee','#325467')),0,y+1.98,.075,4.43,.96)
    for(const s of sides)sign.pipe('#797e7c',s*1.804,y+1.04,0,.092,1.78)
    sign.finish(scene,'Prince · wayfinding',x,z,angle)
  }
  return (time:number)=>moving.forEach(t=>t(time))
}
