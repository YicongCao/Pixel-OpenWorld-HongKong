import * as T from 'three'
import { type Art, label, print, Module, repeated } from './art'
import { type Point, gap, local } from './road'
import { promenade, southStops, southRamps, stallWalk } from './southLayout'
import { place, tree } from './southCoast'
import { actor } from './actor'

const pi=Math.PI,side=[-1,1]
const chalk='#efe7cd',iron='#364449',tin='#97a6a5',jade='#3f6d5e',glass='#42515a'
const red='#ab4b35',gold='#eda244',sand='#c7a774'
const paint=['#ba4840',jade,gold,'#44758e','#8c5167',chalk,'#d2663f']
const sign=(cn:string,en:string,back:string)=>print(label(cn,en,'#fff5da',back,512))
function axis(a:Point,b:Point) {
  return {...a,yaw:Math.atan2(a.z-b.z,b.x-a.x)}
}

// A colonnade, shutters, and a tiled roof set apart from the market frontage.
function murray(scene:T.Object3D) {
  const m=new Module(),h=3.641
  m.box('#ae9f84',0,-.019,0,30,.403,11.61)
  m.box('#d2bc95',0,5.61,0,28.77,11.16,6.827)
  for(const s of side){
    m.box('#454146',0,11.923,s*3,30.6,.247,6.35,.298*s)
    m.box(iron,0,11.073,s*5.81,30.497,.305,.22)
    for(const v of side){
      m.box(chalk,v*9.984,12.421,1.788*s,.994,3.679,1.167)
      m.box('#70624f',v*9.984,14.279,1.788*s,1.214,.31,1.398)
    }
    for(let k=0;k<3;k++){
      const y=.181+h*k
      m.box('#9b8469',0,y+.055,s*4.62,29.852,.352,2.51)
      m.box(chalk,0,y+.188,s*4.62,29.973,.137,2.662)
      for(let j=-6;j<=6;j++){
        const x=j*2.409
        m.pipe('#e9d7b0',x,y+1.88,s*5.342,k?.291:.394,h)
        for(const v of side)m.box(chalk,x,y+1.88+v*1.471,s*5.342,.519,.302,.519)
        if(j===6)continue
        m.box(glass,x+1.194,y+1.46,s*3.427,1.078,2.418,.081)
        for(const v of side)m.box(jade,x+1.19+.792*v,y+1.6,s*3.475,.437,2.103,.127)
        if(k){
          m.box(iron,x+1.201,y+1.235,s*5.367,2.327,.082,.086)
          for(let i=0;i<8;i++)m.box('#60574b',x+.243+i*.271,y+.708,s*5.367,.064,.971,.064)
        }else m.pipe('!#ffe4ad',x+1.196,y+3.017,4.371*s,.287,.486)
      }
    }
  }
  m.panel(sign('美 利 樓','MURRAY HOUSE','#664e3a'),0,3.916,-5.974,4.632,.876,0,pi)
  place(scene,m,'wall','Murray House',{x:4280.5,z:-1223.09},-.229)
}

// Riveted open trusses. The roof is independently culled for a walk beneath it.
function pier(scene:T.Object3D) {
  const [a,b]=promenade.slice(-2),yaw=axis(a,b).yaw
  const m=new Module(),roof=new Module(),r=gap(a,b)/2
  m.box('#836847',r,-.133,0,2*r+1.194,.534,7.84)
  for(const s of side) {
    roof.box('#645143',r,4.859,2.136*s,2*r+.706,.227,4.516,.308*s)
    roof.box(sand,r,4.694,2.136*s,2*r+.693,.128,4.516,.308*s)
    roof.box(iron,r,4.162,4.231*s,2*r+.872,.264,.18)
    m.box(iron,r,1.342,3.771*s,2*r+.689,.101,.095)
    m.box(tin,r,.586,3.771*s,2*r+.689,.069,.069)
    for(let i=0;i<55;i++)m.pipe(iron,i*r/27,.722,3.771*s,.055,1.213)
    for(let i=0;i<8;i++){
      const x=r*i/3.5
      m.pipe('#645949',x,-.916,3.379*s,.433,1.959)
      m.pipe(iron,x,2.196,3.286*s,.164,4.139)
      m.pipe('#536457',x,.562,3.286*s,.316,.782)
      if(i<7) {
        for(const d of side)m.pipe(iron,x+2.122+d*1.586,3.667,3.286*s,.073,1.58,0,-.706*d)
        m.box('#6e5336',x+2.108,.663,s*2.912,2.529,.109,.617)
        for(let j=0;j<3;j++)m.box('#795b3a',x+2.108,.868+j*.129,s*3.147,2.519,.089,.069)
        for(const v of side)m.box(iron,x+2.108+v,.406,s*2.912,.107,.452,.497)
      }
      roof.box(iron,x,4.219,0,.127,.148,7.99)
      roof.box(iron,x,4.776,s*1.911,.107,.127,4.073,.31*s)
      for(let j=1;j<=3;j++)roof.box(iron,x,4.496,j*s-.226*s,.079,.099,1.283,.943*(j%2?-1:1))
      if(s>0)roof.pipe('!#ffe1a3',x,3.884,0,.372,.451)
    }
  }
  place(scene,m,'pier','Blake Pier',a,yaw)
  place(scene,roof,'roof','Blake Pier',a,yaw)
}

function plaza(scene:T.Object3D,art:Art) {
  const a=southRamps[0][1],b=southRamps[1][0]
  const p=axis(a,b)
  const m=new Module(),shop=new T.MeshLambertMaterial({map:art.shop})
  m.box('#986048',15.26,7.752,-6.651,24.73,16.38,4.461)
  for(let k=0;k<3;k++){
    m.box(chalk,26.172,4.772+4.73*k,-6.377,3.27,.431,5.675)
    m.panel(shop,26.22,2.217+4.73*k,-4.396,2.447,3.577)
    m.panel(shop,27.667,2.217+4.73*k,-6.742,3.397,3.677,0,pi/2)
    m.box(chalk,27.72,2.38+4.73*k,-4.326,.468,4.68,.597)
  }
  for(let i=0;i<7;i++){
    const u=i*3.431+4.73
    m.panel(shop,u,6.713,-8.893,3.189,2.909,0,pi)
    m.panel(shop,u,2.269,-8.894,3.173,3.866,0,pi)
    m.box(chalk,u+1.647,7.86,-8.89,.172,15.739,.048)
    for(let j=0;j<10;j++)m.box(j%2?red:'#be6448',u,9.636+j*.598,-8.969,3.457,.359,.271)
  }
  m.panel(sign('赤 柱 廣 場','STANLEY PLAZA','#a5442c'),14.558,9.134,-9.218,10.338,1.96,0,pi)
  for(let i=1;i<=7;i++){
    const u=3.373*i,d=-3.826-(i-3)**2*.076
    for(let k=0;k<3;k++){
      const y=.15+k*4.82
      m.box(glass,u,y+2.47,d,3.366,4.682,.239)
      m.box('#ceb085',u,y+2.406,d+.51,.223,4.75,.495)
      m.panel(shop,u,y+2.062,d+.192,3.257,3.556)
      m.box(chalk,u,y+4.623,d+.923,3.389,.381,2.407)
      m.box('!#ffd591',u,y+4.319,d+.903,2.113,.044,.123)
    }
    m.pipe(chalk,u,7.819,d+1.13,.305,15.828)
    m.box(chalk,u,15.866,d+1.046,3.429,.381,3.312)
    for(let j=0;j<5;j++)m.box(j%2?red:'#c56943',u,13.231+j*.459,d+1.436,3.39,.278,.406,-.17)
  }
  m.panel(sign('赤 柱 廣 場','STANLEY PLAZA','#a5442c'),18.6,8.952,-1.982,8.28,1.804)
  for(let j=0;j<3;j++){
    const x=24.013-j*6.64
    m.box(iron,x,5.343,-1.891,2.348,.644,.857)
    for(let t=0;t<6;t++)m.box(jade,x-.977+t*.388,5.709,-1.891,.421,.329+.12*Math.sin(t),.717)
  }
  m.box('#c3ae8f',12.006,4.799,-2.658,24.19,.402,6.325)
  m.box('#ccbe9f',12.251,.027,1.79,28.811,.31,15.08)
  for(let i=0;i<7;i++)m.pipe('#e9dac0',2.01+3.31*i,2.59,-.85,.317,4.941)
  place(scene,m,'wall','Stanley Plaza',a,p.yaw)
  const door=new Module(),s=southStops[3]
  door.box('#cdb491',13,.022,-11.641,44,.356,14.32)
  door.box('#bc7253',12.16,4.71,-14.859,36.9,9.651,11.362)
  door.box(chalk,12.161,9.551,-13.711,38,.444,15.27)
  for(let j=0;j<9;j++){
    const x=j*4.067-4.166
    door.panel(shop,x,2.11,-9.142,3.902,3.773)
    door.box(glass,x,6.852,-9.127,3.893,3.391,.267)
    door.box(tin,x,6.774,-8.981,.107,3.619,.092)
    door.box('#af5137',x,4.479,-8.159,4.071,.761,3.583)
    door.box('!#ffe6ae',x,3.977,-7.47,2.458,.079,.139)
    const left=x-1.971
    door.pipe(chalk,left,4.824,-7.146,.284,9.776)
    for(let j=0;j<3;j++)door.box(j%2?'#8e3d2e':'#bf5334',x,8.04+j*.433,-6.861,4.099,.254,.347)
  }
  for(const d of side){
    const u=12.16+d*18.514
    for(let j=0;j<3;j++){
      const v=-11.164-j*3.648
      door.panel(shop,u,2.191,v,3.33,3.791,0,d*pi/2)
      door.box(chalk,u+d*.177,4.573,v,.581,.312,3.654)
      door.box(iron,u,6.723,v,.142,3.544,3.333)
      door.box(tin,u+d*.116,6.727,v,.127,3.541,.178)
      door.box(chalk,u+d*.12,4.87,v-1.743,.167,9.546,.222)
    }
    door.panel(sign('赤 柱 廣 場','STANLEY PLAZA',red),u+d*.251,6.663,-14.868,7.821,1.628,0,d*pi/2)
  }
  door.panel(sign('赤 柱 廣 場','STANLEY PLAZA',red),10.54,6.389,-6.861,10.38,2.003)
  for(let i=0;i<6;i++){
    const x=-1.951+5.371*i
    door.box('#926947',x,.487,-6.375,3.531,.717,.964)
    for(let j=0;j<10;j++)door.box(j%3?jade:'#558044',x-1.473+.334*j,.944,-6.371,.372,.536+.17*Math.cos(j),.737)
  }
  place(scene,door,'wall','Plaza concourse',s,s.yaw)
}

function stalls(scene:T.Object3D,art:Art) {
  const home=new T.MeshLambertMaterial({map:art.window}),shops=new T.MeshLambertMaterial({map:art.shop})
  const brick=new T.MeshLambertMaterial({map:repeated(art.paving,5,2),color:'#b69f87'})
  const lamps=new T.MeshBasicMaterial({color:'#ffdf9e'})
  const plots=[]
  for(const path of [stallWalk,promenade])for(let j=path===stallWalk?2:1;j<=(path===stallWalk?4:2);j++){
    const b=path[j-1],a=path[j],p=axis(a,b),len=gap(a,b)-(path===promenade&&j===1?10.1:0),count=Math.floor(len/4.26)
    const fair=path===stallWalk
    const m=new Module()
    const floor=new Module()
    floor.box(brick,len/2,.011,0,len+3.62,.359,12.13)
    place(scene,floor,'walk','frontage',p,p.yaw)
    for(let i=0;i<count;i++){
      if(fair&&j===4&&!i)continue
      const u=(i+.5)*len/count,w=len/count,h=2+(j+i)%3
      const c=paint[(i+j)%paint.length]
      const d=fair?-4.921:-4.269
      m.box([sand,'#ddc79f','#c2b5a3'][i%3],u,h*1.637+1.756,d-3.57,w-.016,h*3.273+3.757,7.143)
      m.panel(shops,u,1.891,d+.04,w-.21,3.252)
      for(let k=0;k<h;k++){
        const y=5.244+k*3.186
        m.panel(home,u,y,d+.04,w-.703,2.113)
        m.panel(home,u,y,d-7.226,w-.754,1.913,0,pi)
        m.box(tin,u,y-1.066,d-7.328,w,.193,.497)
        if(i===0||i===count-1||fair&&j===4&&i===1){
          const end=i===count-1?1:-1,ex=u+end*w/2
          for(const v of side){
            m.panel(home,ex+end*.034,y,d-3.637+1.626*v,2.469,2.063,0,end*pi/2)
            m.box(chalk,ex+end*.149,y-1.14,d-3.637+1.626*v,.408,.1,2.961)
          }
          m.pipe(tin,ex+end*.142,y+.214,d-.495,.124,3.23)
          if(!k){
            m.panel(shops,ex+end*.027,1.882,d-3.633,5.837,3.275,0,end*pi/2)
            m.box(c,ex+end*.356,3.556,d-3.577,.846,.239,6.249)
          }
        }
        m.box(chalk,u,y+1.135,d+.235,w,.171,.546)
        m.box(tin,u+1.386,y-.894,d+.277,.834,.54,.578)
        for(let t=0;t<5;t++)m.box(iron,u+1.386,y-.719-t*.081,d+.577,.642,.024,.035)
        m.box(iron,u,y+.04,d+.126,.083,2.078,.131)
      }
      m.box('#796547',u,3.332,d+.297,w,.469,.624)
      if(fair) {
        m.box(c,u,3.21,-3.31,w-.046,.135,3.521,.143)
        for(const d of side) {
          m.pipe(iron,u+d*1.116,2.352,-2.397,.054,1.153)
          for(let k=0;k<3;k++){
            const hz=paint[(i+j+k)%7]
            m.box(hz,u+d*1.125,2.579-k*.366,-2.257,.365,.331,.187)
            m.box(chalk,u+d*1.125,2.614-k*.366,-2.131,.238,.077,.063)
          }
        }
        for(let t=0;t<10;t++)m.box(t%3?c:chalk,u+w*(t-4.5)/10,2.846,-1.548,w/10,.301,.111)
        for(const s of side)m.pipe(tin,u+s*(w/2-.126),1.479,-1.89,.08,2.572)
        m.box(lamps,u,2.758,-3.418,w*.72,.091,.109)
        m.box('#78523a',u,.571,-2.441,w*.783,.867,.696)
        m.box('#d7bc84',u,1.079,-2.421,w*.825,.165,.868)
        for(let t=0;t<7;t++){
          const x=u+w*(t-3)*.11
          const hue=paint[(i*7+j+t)%7]
          if(i%2){
            m.box(hue,x,1.996,-3.112,.379,.822,.088)
            for(const s of side)m.box(hue,x+s*.217,2.232,-3.115,.142,.346,.093,0,0,s*.445)
            m.box(chalk,x,2.23,-3.046,.22,.047,.031)
          }else{
            m.box(hue,x,1.896,-3.975,.393,.538,.273)
            m.box(iron,x,1.829,-3.82,.318,.244,.083)
            m.box(chalk,x,1.936,-3.769,.271,.031,.029)
          }
          for(let k=0;k<3;k++)m.box(paint[(k+i+t)%7],x,1.198+.063*k,-2.344,.379,.057,.512)
        }
      }else {
        for(let k=0;k<9;k++)m.box(k%2?chalk:c,u+(k-4)*w/9,3.153,-3.291,w/9,.12,2.131,.219)
        m.box(iron,u,.741,-3.113,1.264,.112,.711)
        m.pipe('#746343',u,.417,-3.113,.121,.717)
        for(const s of side)m.box('#956240',u+.904*s,.491,-3.109,.463,.129,.407)
      }
    }
    if(j===2&&fair)m.panel(sign('赤 柱 市 場','STANLEY MARKET','#296354'),6.8,3.954,-1.807,6.56,1.41)
    place(scene,m,'wall',fair?'Stanley Market':'Stanley Main Street',p,p.yaw)
    if(fair&&count>2)plots.push({...local(p,len*.5,-3.532),yaw:p.yaw})
  }
  // Lower shop banners, a metal pergola, planters and kerbside lighting
  // mark the turn from the canvas-covered market onto the waterfront.
  const corner=new Module(),p=promenade[0],q=axis(p,promenade[1])
  corner.box(brick,1,-.052,-.42,15,.415,16.62)
  for(const d of side) {
    corner.pipe(iron,2.132,2.227,d*3.636,.161,4.157)
    corner.box('#a68559',1.498,4.189,d*3.636,2.046,.271,.228)
    corner.box(gold,1.879,3.831,d*3.636,.12,.384,.384)
  }
  for(let j=0;j<8;j++)corner.box('#724d34',1.029+j*.179,4.334,0,.078,.151,8.364)
  corner.panel(sign('赤 柱 大 街','STANLEY MAIN STREET',jade),2.241,3.748,0,5.031,1.051,0,pi/2)
  for(const x of [-3.34,4.3,11.3]){
    corner.box(tin,x,.507,-4.687,2.744,.738,1.771)
    corner.box(jade,x,.974,-4.687,2.479,.307,1.548)
    tree(corner,x,.398,-4.687,x)
  }
  place(scene,corner,'wall','pergola',p,q.yaw)
  const bend=new Module()
  bend.box(brick,0,-.012,0,14.49,.41,12.38)
  bend.box('#716551',-4.463,.51,0,2.081,.823,3.433)
  tree(bend,-4.516,.514,.319,2.01)
  bend.box(jade,-4.436,1.028,0,1.782,.375,3.111)
  for(let i=0;i<3;i++){
    bend.pipe(iron,-3.136,1.5,-.597+i*.429,.043,2.473)
    bend.box(paint[i],-3.142,1.923,-.592+i*.429,.086,1.288,.343)
  }
  place(scene,bend,'walk','market bend',stallWalk[2])
  const vendors=plots.map((p,i)=>{
    const group=place(scene,new Module(),'people','folding garments',p)
    const cloth=new Module()
    for(let i=0;i<3;i++)cloth.box(paint[i],0,.022+i*.043,0,.393,.045,.46)
    return {clerk:actor(group,art,i%4,1.61),stack:cloth.finish(group,'cotton'),p}
  })
  return (time:number,hour:number,dusk:number,yaw:number)=>{
    lamps.color.set(dusk>.26?'#ffe490':'#d8b874')
    for(const [i,{clerk,stack,p}] of vendors.entries()){
      const open=hour>8.9+i*.05&&hour<19.71-i*.081
      stack.visible=open
      if(!open){clerk.hide();continue}
      const t=Math.sin(time*.831+i),d=Math.cos(time*.831+i)
      clerk(t*.678,0,d>0?'right':'left',time*.681,Math.abs(d)>.47,.22,yaw-p.yaw)
      stack.position.set(.68*t,1.35+d*.078,.451+.426*(d*.5+.5))
    }
  }
}

function roadside(scene:T.Object3D) {
  const s=southStops[6],m=new Module()
  m.box('#e4c798',0,3.72,-11,16,7.932,6.507)
  for(let j=0;j<2;j++){
    const y=.142+3.83*j
    m.box(chalk,0,y+.096,-6.92,16.723,.232,2.462)
    for(let i=-3;i<=3;i++){
      const u=i*2.548
      m.box(chalk,u,y+1.987,-6.234,.342,3.863,.345)
      if(i===3)continue
      m.box(glass,u+1.274,y+1.578,-7.663,1.027,2.405,.213)
      for(const d of side)m.box(jade,u+1.274+.749*d,y+1.578,-7.591,.429,2.353,.161)
      if(j)m.box(chalk,u+1.274,y+.587,-6.22,2.197,1.063,.213)
    }
  }
  m.box(chalk,0,7.973,-9.706,17.011,.324,8.537)
  place(scene,m,'wall','Old Stanley Police Station',s,s.yaw)
  const n=new Module()
  n.box('#b3a493',0,1.121,-9.149,76,2.933,.393)
  n.box('#e7d7b7',0,2.673,-9.149,76,.197,.534)
  for(let k=-5;k<=5;k++)tree(n,k*6.18,-.12,-12.9,k)
  place(scene,n,'wall','Tung Tau Wan Road',southStops[5],southStops[5].yaw)
}

export function stanley(scene:T.Object3D,art:Art) {
  murray(scene)
  pier(scene)
  plaza(scene,art)
  roadside(scene)
  return stalls(scene,art)
}
