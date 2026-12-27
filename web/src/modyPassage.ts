import {nightfall} from './solar'
import * as T from 'three'
import { Module,label,paint,print,repeated,type Art } from './art'
import { span } from './crossHarbour'
import { nightStops } from './eastLinksLayout'
import { modyAccess,modyGreen,modyStairs,modyShore,modyDeck } from './modyWalkLayout'
import { local,gap,type Point } from './road'

const cream='#dcd5bc', frame='#4b6669', sand='#bca38b', metal='#a9bcb9', ochre='#e9af49'
const stripLight='!#ffe7b1', sides=[-1,1]
const mody=nightStops[1]
function pavement(art:Art){
  return new T.MeshLambertMaterial({map:repeated(art.paving,4,1)})
}
function guide(m:Module,x:number,z:number,yaw:number,title:string,sub:string){
  const sign=print(label(title,sub,'#f8f6e3','#235570',416))
  m.box(frame,x,3.41,z,4.29,1.21,.116,0,yaw)
  for(const d of sides){
    const p=local({x,z,yaw},0,.066*d)
    m.panel(sign,p.x,3.41,p.z,4.19,1.16,0,yaw+(d<0?Math.PI:0))
  }
}
function crossing(scene:T.Object3D,art:Art) {
  const approach=new Module(),lamps=new Module(),pave=pavement(art)
  const signal=['#f94f39','#6bffa4'].map(color=>new T.MeshBasicMaterial({color}))
  const [red,green]=signal
  approach.box(pave,33,.1,-4.1,12.75,.205,7.04)
  approach.box('#4b4949',45,.039,-18.6,11.32,.122,34)
  approach.box(pave,45,.155,-6,2.23,.113,5.6)
  for(const d of sides){
    const x=45+d*3.35
    for(const v of [-7.37,-4.63])for(let j=-2;j<=2;j++){
      approach.box(ochre,x+j*.807,.106,v,.54,.016,.133)
    }
    for(const v of [-8.75,-3.1]){
      approach.box('#d2cdb9',x,.106,v,4.52,.013,.105)
      const from=45+d*(v< -6?1.99:5.06)
      approach.box('#d6d1bf',from,.104,v,.15,.022,1.32)
    }
    for(const u of [45+d*4.28,45+d*1.02]) {
      approach.box(cream,u,.139,-6,.14,.125,4.2)
      for(const v of [-7.97,-4.02]){
        approach.box('#cec9aa',u,.58,v,.177,1.05,.163)
        approach.box(ochre,u,.69,v,.186,.39,.175)
      }
    }
    const u=45+d*4.41,v=-6+d*1.96
    approach.pipe(frame,u,1.52,v,.15,2.71)
    approach.box('#203e42',u,2.35,v,.42,1.04,.55)
    approach.box('#273539',u-.14*d,2.87,v,.68,.067,.68)
    lamps.box(red,u-d*.221,2.58,v,.04,.315,.31)
    lamps.box(green,u-d*.221,2.12,v,.04,.315,.31)
    approach.box(ochre,u,1.11,v,.185,.295,.197)
    approach.box('#607878',u,1.03,v,.193,.079,.22)
  }
  for(let i=0;i<7;i++){
    approach.box('#deb455',45,.101,-10.5-3.65*i,.095,.01,1.64)
    for(const d of sides)approach.box(cream,45+5.17*d,.101,-10.5-3.65*i,.114,.01,3.64)
  }
  approach.finish(scene,'Mody · refuge',mody.x,mody.z,mody.yaw)
  lamps.finish(scene,'Mody · signal',mody.x,mody.z,mody.yaw)
  return (clock:number)=>{
    const on=modyGreen(clock)
    red.color.set(on?'#552b24':'#ff4526')
    green.color.set(on?'#64ffac':'#25483c')
  }
}

function arcade(scene:T.Object3D,art:Art){
  const m=new Module(),roof=new Module(),pave=pavement(art)
  for(const [i,start] of modyAccess[2].slice(0,-1).entries()){
    const end=modyAccess[2][i+1],length=gap(start,end),count=Math.ceil(length/5.35)
    const yaw=Math.atan2(start.z-end.z,end.x-start.x)
    const at=(u:number,v:number)=>local({...start,yaw},u,v)
    const box=(obj:Module,surface:string|T.Material,u:number,v:number,y:number,w:number,h:number,d:number)=>{
      const p=at(u,v);obj.box(surface,p.x,y,p.z,w,h,d,0,yaw)
    }
    const mid=length/2
    // The Mody Lane and Salisbury galleries share a copper fascia. The roof
    // is cut away independently from the columns and shopfronts on foot.
    box(m,pave,mid,.44,.127+i*.001,length+4.1,.155,6.48)
    box(m,sand,mid,-2.8,.104,length+.09,.218,.18)
    for(let j=0;j<count;j++){
      const w=length/count,u=(j+.5)*w
      box(m,cream,u,-1.46,.214+i*.001,w-.04,.016,.22)
      box(m,'#9e8573',u-.5*w,0,.212+i*.001,.046,.012,4.91)
      if(i>1)continue
      const pole=at(u,-2.15)
      m.box(frame,pole.x,2.57,pole.z,.32,4.8,.32,0,yaw)
      for(const h of [.44,4.56])box(m,sand,u,-2.15,h,.5,.47,.51)
      box(roof,metal,u,.45,4.69,.29,.26,5.51)
      box(roof,stripLight,u,.77,4.531,.161,.064,2.47)
      box(roof,'#8c9a8c',u,.73,4.99,w+.05,.3,6.38)
      for(const v of [-2.46,3.89]){
        box(roof,frame,u,v,5.06,w+.03,.43,.142)
        box(roof,'#cfb087',u,v,5.19,w+.03,.064,.16)
      }
    }
    if(i===1){
      guide(m,start.x, start.z,yaw+Math.PI/2,'海濱長廊','Promenade   →')
    }
  }
  m.finish(scene,'Mody · arcade')
  roof.finish(scene,'Mody · roof lane')
}

function stairs(scene:T.Object3D,index:number){
  const [base,top]=modyStairs[index]
  const m=new Module(),front=new Module(),roof=new Module(),n=40,h=top.y-base.y,w=gap(base,top)
  const at=(t:number,s=0)=>({x:base.x+s,y:base.y+t*h,z:base.z+t*w})
  span(m,base,top,'#907f74',4.51,.51,-.421)
  for(let k=0;k<n;k++){
    const a=at((k+.5)/n)
    m.box(k%2?'#aca692':'#bbb49e',a.x,a.y-.104,a.z,4.32,.205,w/n+.006)
    m.box(k%10===0?ochre:cream,a.x,a.y+.002,a.z-w/n*.38,4.31,.015,.068)
  }
  for(const d of sides){
    const edge=(t:number)=>at(t,2.058*d)
    const bars=d<0?front:m
    for(const y of [.1,.64,1.13])span(bars,edge(0),edge(1),y>.8?metal:frame,.093,y===.1?.22:.08,y)
    for(let k=0;k<=40;k++){
      const a=edge(k/40)
      bars.box(frame,a.x,a.y+.57,a.z,.055,1.12,.055)
    }
    for(let k=0;k<=4;k++){
      const a=edge(k/4)
      m.box('#586d67',a.x,a.y+1.98,a.z,.185,3.96,.18)
    }
    span(m,edge(0),edge(1),frame,.17,.25,3.95)
    span(roof,edge(0),edge(1),sand,.28,.34,4.17)
  }
  for(let k=0;k<5;k++){
    const a=at(k/4)
    m.box(metal,a.x,a.y+3.91,a.z,4.18,.244,.153)
    m.box(stripLight,a.x,a.y+3.751,a.z,1.83,.078,.102)
  }
  span(roof,base,top,'#87a8a0',4.47,.13,4.14,.45)
  guide(m,base.x,base.z,0,index?'麼地道':'星光大道',index?'Mody Road':'Avenue of Stars')
  m.finish(scene,'Mody · steps '+index)
  front.finish(scene,'Mody · roof rail '+index)
  roof.finish(scene,'Mody · roof '+index)
}

function deck(scene:T.Object3D,art:Art){
  const [a,b,c,d]=modyDeck
  const m=new Module(),truss=new Module(),roof=new Module()
  const silver='#dddccc',teal='#83a79c',glaze='#658d83'
  const spanLength=c.x-b.x, step=spanLength/12
  for(const [start,end] of [[a,b],[d,c]]){
    span(m,start,end,'#b9b2a2',4.45,.49,-.26)
    // Flat return above the last riser, stopping just before the first tread.
    m.box('#c9beaa',end.x,end.y-.128,end.z,4.46,.25,4.45)
    const x=end.x,dir=end===b?-1:1
    m.box('#a19988',x,2.98,end.z,1.38,5.96,1.54)
    for(const y of [.5,5.51])m.box('#938573',x,y,end.z,1.61,.51,1.69)
    m.box('#abaca1',x,5.66,end.z,3.82,.58,3.07)
    for(const y of [.12,.76,1.17]){
      m.box(y===.76?teal:cream,x+dir*2.11,end.y+y,end.z-1.07,.084,y===.76?.72:.125,5.68)
      m.box(y===.76?teal:cream,x-dir*.04,end.y+y,end.z+2.09,4.4,y===.76?.72:.125,.08)
    }
    for(const s of sides){
      m.box(silver,x+s*2.08,end.y+1.91,end.z+2.09,.146,3.84,.15)
      m.box(silver,x+dir*2.08,end.y+1.91,end.z+s*1.58,.17,3.84,.15)
    }
    roof.box(teal,x,end.y+4.09,end.z-1.19,4.59,.24,7.14)
    roof.box(silver,x,end.y+4.02,end.z+2.37,4.6,.39,.13)
    roof.box(stripLight,x,end.y+3.88,end.z-.18,2.61,.09,.24)
    guide(roof,x,end.z,Math.PI/2,dir<0?'麼地道':'星光大道',dir<0?'Mody Road':'Avenue of Stars')
  }
  // Pale metal triangles and green lower rails on a shallow box girder.
  span(m,b,c,'#bab9aa',4.34,.51,-.27)
  span(m,b,c,'#c9bcaa',4.03,.217,-.107)
  span(roof,b,c,teal,4.57,.257,4.053)
  for(const side of sides){
    const railZ=b.z+side*2.03
    const point=(x:number,y:number)=>({x,y:b.y+y,z:railZ})
    for(const height of [-.28,.16,.94,1.21]) {
      const trim=height<0?0:2.19
      m.box(height===1.21?metal:glaze,(b.x+c.x)/2,b.y+height,railZ,spanLength-2*trim,.11,.14)
    }
    for(let i=1;i<11;i++){
      const l=b.x+i*step,r=l+step
      m.box(teal,(l+r)/2,b.y+.55,railZ,step-.04,.655,.068)
      for(let k=0;k<4;k++)m.box(frame,l+k*step/4,b.y+.646,railZ,.037,1.11,.081)
      if(side===-1||i%2===1)m.box(stripLight,l+.34,b.y+.2,railZ,.31,.045,.17)
      span(truss,point(l,i%2?0:3.93),point(r,i%2?3.93:0),silver,.177,.222,0,.09)
      truss.box(silver,l,b.y+(i%2?.12:3.86),railZ,.46,.32,.226)
    }
    for(let i=0;i<12;i++){
      const x=b.x+step*i
      m.box(i%2?sand:cream,x,b.y+.005,b.z,.048,.016,3.94)
      roof.box(silver,x,b.y+3.85,b.z,.17,.15,4.44)
      if(i%2)roof.box(stripLight,x,b.y+3.75,b.z,.11,.077,2.07)
    }
    roof.box(cream,(b.x+c.x)*.5,b.y+4.04,b.z+side*2.27,spanLength,.453,.193)
  }
  m.finish(scene,'Mody · KF35')
  truss.finish(scene,'Mody · roof truss')
  roof.finish(scene,'Mody · roof bridge')
  const shore=new Module()
  const pave=pavement(art)
  for(let i=1;i<modyShore.length;i++){
    const x=modyShore[i-1],y=modyShore[i]
    span(shore,x,y,pave,3.76,.113,-.076+i*.001,3.43)
    for(const d of sides){
      const yaw=Math.atan2(x.z-y.z,y.x-x.x)
      span(shore,local({...x,yaw},0,d*1.63),local({...y,yaw},0,d*1.63),d>0?sand:cream,.176,.014,-.006)
    }
  }
  for(let i=0;i<4;i++){
    const z=-381+i*6.65
    shore.box('#684939',249.43,.45,z,1.21,.58,4.82)
    for(let row=-3;row<=3;row++){
      shore.box('#577853',249.44,.85+Math.sin(row+i)*.092,z+row*.619,1.053,.54,.68)
      if((row+i)%2===0)shore.box('#ee9b80',249.42,1.168,z+row*.618,.41,.24,.32)
    }
    if(i%2===0){
      shore.pipe(frame,249.48,2.66,z,.126,5.13)
      shore.box(frame,248.91,5.19,z,1.35,.192,.42)
      shore.box(stripLight,248.68,5.08,z,.82,.063,.36)
    }
  }
  shore.finish(scene,'Mody · sea walk')
}

// Recessed service bays on the back of the podium. These are scenery, not
// named or accessible tenants. The bright frontage ends before the stairs.
function streetEnd(scene:T.Object3D){
  const m=new Module(),garden=new Module()
  const pin=new T.IcosahedronGeometry(.5,1)
  for(let i=0;i<12;i++){
    const x=159.5+3.34*i
    m.box('#896d61',x,3,-375.14,3.35,6.12,2.41)
    m.box('#3e515a',x,2.41,-376.5,3.17,4.3,.23)
    m.box('#a18977',x+1.56,2.36,-376.68,.24,4.71,1.17)
    m.box('#a88971',x,4.67,-377.09,3.35,.45,2.61)
    m.box('#c3a477',x,4.65,-378.41,3.35,.143,.078)
    m.box(stripLight,x,4.41,-377.57,1.91,.064,.15)
    if(i%4===0){
      for(let j=0;j<16;j++)m.box('#718176',x,.36+j*.234,-376.77,2.78,.14,.21,.25)
      for(const t of sides)m.box('#83664d',x+t*.61,.54,-377.5,.95,.64,.79)
    }else{
      for(const t of sides){
        m.box(i%3?'!#e3a963':'!#c6dfce',x+t*.71,2.82,-376.67,1.29,2.03,.13)
        m.box('#40545b',x+t*.71,2.1,-376.77,.066,3.66,.09)
      }
      for(let j=0;j<5;j++)m.box('#54443b',x,2.57+j*.24,-376.79,2.88,.075,.15,-.3)
      m.box('#ac8261',x,1.02,-376.95,2.94,1.62,.61)
    }
    for(let j=0;j<3;j++)m.box(frame,x,5.21+j*.264,-376.46,3.09,.145,.16,.24)
  }
  m.finish(scene,'Mody · recess')
  for(let i=0;i<9;i++){
    const x=160+i*5.66,z=-389.5-i*.54
    garden.box('#947961',x,.57,z,4.38,.82,1.32)
    garden.box('#dbb794',x,.97,z,4.42,.123,1.46)
    for(let j=-3;j<=3;j++){
      garden.add(pin,j%2?'#769653':'#567946',x+.57*j,1.18+.066*Math.cos(j),z,1.01,.78,1.28)
      if((j+i)%3===0)garden.add(pin,i%3?'#e4967a':'#e0cf8e',x+.57*j,1.56,z+.124,.47,.29,.53)
    }
    if(i%2===0){
      garden.pipe('#775240',x,2.52,z,.28,4.11)
      for(let j=0;j<5;j++)garden.add(pin,j%2?'#557840':'#648e50',x+1.36*Math.cos(j*2.5),4.75+.63*j,z+Math.sin(j*2.5),3.11,3.05,2.89)
    }
    garden.pipe(frame,x+2.58,2.81,z,.141,5.4)
    garden.box(metal,x+2.58,5.47,z+.56,.52,.28,1.54)
    garden.box(stripLight,x+2.58,5.32,z+.77,.4,.082,.9)
    garden.box(stripLight,x,.669,z+.666,.86,.142,.037)
  }
  for(const x of [165,178,192,205]){
    const z=-381.53-(x-165)*.076
    for(let k=-2;k<=2;k++)garden.box('#956749',x,.64,z+.124*k,3.43,.096,.1)
    for(const t of sides)garden.box(frame,x+t*1.31,.4,z,.136,.46,.65)
  }
  garden.finish(scene,'Mody · tree pits')
}

function pools(scene:T.Object3D){
  const mat=new T.MeshBasicMaterial({
    map:paint(64,64,c=>{
      const d=c.createRadialGradient(32,32,0,32,32,32)
      d.addColorStop(0,'#fff5cb');d.addColorStop(.29,'#ffa04c80');d.addColorStop(1,'#f8b48700')
      c.fillStyle=d;c.fillRect(0,0,64,64)
    }),transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  })
  const lamps=new Module()
  for(let i=0;i<9;i++)lamps.panel(mat,162.58+5.66*i,.229,-386.66-i*.54,9.33,6.9,-Math.PI/2,.08)
  for(let i=0;i<6;i++)lamps.panel(mat,215.8+i*5.32,6.465,-368,7,4.2,-Math.PI/2)
  for(const [a,b] of modyStairs){
    for(let i=0;i<5;i++){
      const z=a.z+(b.z-a.z)*i/4
      for(const t of sides)lamps.box(stripLight,a.x+t*2.02,a.y+.61+(b.y-a.y)*i/4,z,.151,.263,.12)
    }
    lamps.panel(mat,a.x,.232,a.z-1.78,8.2,6.6,-Math.PI/2)
  }
  lamps.finish(scene,'Mody · lamp glow')
  return (hour:number,rain:number)=>{mat.opacity=nightfall(hour)*(.207+.105*rain)}
}

export function modyPassage(parent:T.Object3D,art:Art) {
  const group=new T.Group()
  parent.add(group)
  const signal=crossing(group,art)
  arcade(group,art)
  stairs(group,0)
  stairs(group,1)
  deck(group,art)
  streetEnd(group)
  const lights=pools(group)
  const cells=group.children.map(obj=>({obj,bounds:new T.Box3().setFromObject(obj)}))
  const eye=new T.Vector3()
  return (p:Point&{y:number},clock:number,close:boolean,hour:number,rain:number)=>{
    const {x,y,z}=p
    group.visible=x> -70&&x<410&&z< -190&&z> -600
    if(!group.visible)return
    signal(clock)
    lights(hour,rain)
    eye.set(x,y,z)
    for(const {obj,bounds} of cells){
      const range=bounds.distanceToPoint(eye)
      obj.visible=range<(close?148:80)&&(!obj.name.startsWith('Mody · roof')||close||range>14)
    }
  }
}
