import * as T from 'three'
import {Module,label,paint,repeated,seeded,type Art} from './art'
import {frontGlass} from './facade'
import {nightfall} from './solar'

export type Use='panels'|'doors'|'fittings'|'lamps'|'takeaway'|'diner'|'grocery'|'tiles'|'baths'|'lobby'|'lift'|'chemist'|'grille'|'warehouse'|'meeting'
export type Parcel={
  id:number,width:number,depth:number,floors:number,wall:string,trim:string,
  form:'flats'|'gallery'|'court'|'offices'|'pink',units:Use[],
  name?:string,edge?:number,
}
export const ivory='#e6ddc7',zinc='#b3b5ad',iron='#504c4a',dark='#293340',teal='#175054'
export const sides=[-1,1]

export function streetFinishes(art:Art){
  const night=new T.MeshLambertMaterial({color:'#98a29c',emissive:'#ffbd6d'})
  const late=new T.MeshLambertMaterial({color:'#749091',emissive:'#ffd99a'})
  const lamps=new T.MeshBasicMaterial(),canteen=lamps.clone(),workshop=lamps.clone()
  const vent=paint(64,42,c=>{
    c.fillStyle='#ddd8bf';c.fillRect(0,0,64,42)
    c.fillStyle='#393b3f';c.beginPath();c.arc(23,21,19,0,Math.PI*2);c.fill()
    for(let i=0;i<10;i++){
      c.fillStyle='#88877a';c.fillRect(2,2+i*4,42,1);c.fillRect(4+i*4,2,1,38)
      c.fillStyle='#66635d';c.fillRect(46,3+i*4,15,2)
    }
    c.fillStyle='#bdb7a6';c.fillRect(17,15,12,12)
    c.fillStyle='#35515f';c.fillRect(47,3,14,6)
  })
  const random=seeded(458)
  const plaster=paint(128,128,c=>{
    c.fillStyle='#fffbf4';c.fillRect(0,0,128,128)
    for(let j=0;j<128;j+=6){
      c.fillStyle='#5f534725';c.fillRect(0,j,128,1)
      for(let i=0;i<128;i+=12)c.fillRect(i,j,1,6)
    }
    for(let j=0;j<800;j++){
      c.fillStyle=j%2?'#8239190a':'#1b252718'
      c.fillRect(Math.floor(random()*127),Math.floor(random()*127),2,Math.floor(1+random()*4))
    }
  })
  const mask=paint(96,96,c=>{
    const radial=c.createRadialGradient(48,48,2,48,48,48)
    radial.addColorStop(0,'#fffaff')
    radial.addColorStop(.456,'#fff5df88')
    radial.addColorStop(1,'#fff1db00')
    c.fillStyle=radial
    c.fillRect(0,0,96,96)
  })
  const spill=new T.MeshBasicMaterial({map:mask,color:'#ffb554',transparent:true,
    depthWrite:false,blending:T.AdditiveBlending})
  const surface=(map:T.Texture)=>new T.MeshLambertMaterial({map})
  const glass=frontGlass('#8ca6ae')
  const plate=(zh:string,en:string,colour:string)=>surface(label(zh,en,colour,'',512))
  const lock=plate('駱克大樓','駱克道 451–453 號','#ffe3ba')
  const pak=plate('百玲大廈','PAK LING BUILDING','#ede2b9')
  const day=new T.Color('#c5d9da'),bulb=new T.Color('#ffdc9b')
  const update=(hour:number,rain:number)=>{
    const shade=nightfall(hour),wet=rain*.16
    const open=(a:number,b:number)=>T.MathUtils.smoothstep(hour,a-.35,a)*(1-T.MathUtils.smoothstep(hour,b,b+.36))
    spill.opacity=.161*shade+wet*.234
    night.emissiveIntensity=(shade*.87+wet)*open(15.7,23.2)
    late.emissiveIntensity=shade*(hour>1&&hour<5?.25:.85)
    lamps.color.copy(day).lerp(bulb,shade).multiplyScalar(.78+shade*.48+wet)
    workshop.color.copy(lamps.color).multiplyScalar(.11+.89*open(6.25,19.5))
    canteen.color.copy(lamps.color).multiplyScalar(.13+.87*open(9.6,21.5))
  }
  for(const p of [lock,pak]){
    p.alphaTest=.38
    p.emissive.set('#765736')
  }
  return {night,late,spill,lamps,workshop,canteen,lock,pak,glass,update,vent:surface(vent),
    oak:surface(repeated(art.oak,2,1)),tile:surface(repeated(plaster,3,4))}
}
export type Finishes=ReturnType<typeof streetFinishes>

// Main profile is retained at distance. Groups of props, window fixtures,
// shop shelves and lettering share the same parent for camera cutaways.
export function parcelKit(p:Parcel,f:Finishes){
  const mass=new Module(),trim=new Module(),kit=new Module()
  const random=seeded(p.id*1729+271)
  return {mass,trim,kit,p,f,random}
}
export type Block=ReturnType<typeof parcelKit>

function aircon({kit:m,f}:Block,x:number,y:number,z:number){
  m.box('#c8cabd',x,y,z,.757,.473,.512)
  m.panel(f.vent,x,y,z+.264,.74,.445)
  for(const side of sides){
    m.box(iron,x+.284*side,y-.255,z,.051,.052,.71)
    m.box('#73716b',x+.284*side,y-.387,z-.099,.052,.057,.458,-.657)
  }
  m.box('#655543',x+.42,y+.031,z-.194,.056,.619,.054)
}

const laundry=['#dbb684','#679ba3','#886777','#d9d7c9','#9f4944']
function pane(block:Block,x:number,y:number,z:number,w:number,j:number,i:number){
  const {p,trim:m,kit,f,random}=block
  const tint=['#3c4b55','#4e636f','#407073','#688285','#3d444e','#57777b']
  const h=p.form==='court'?1.9:1.667,a=random(),k=random(),knob=w*.306
  m.box(dark,x,y,z,w+.09,h+.108,.159)
  m.box(a<.17?f.night:a>.878?f.late:tint[(i+3*j+p.id)%6],x,y,z+.089,w,h,.05)
  m.box(k<.36?ivory:zinc,x,y+.393,z+.149,w,.058,.066)
  for(let u=-1;u<=1;u++)m.box(zinc,x+u*w*.5,y,z+.14,.061,h+.065,.079)
  m.box(ivory,x,y-h*.5-.056,z+.136,w+.163,.12,.358)
  if(i>=4)return
  if(k>.13&&k<.7)kit.panel(f.glass,x,y,z+.124,w-.042,h-.016)
  if(k>.672){
    for(let q=0;q<4;q++)kit.box(q%2?'#8799a1':'#c6c3a2',x-w*.4+q*.074,y-.187,z+.124,.078,h-.442,.015)
  }
  if(k>.6){
    const h2=.411+k*.387
    kit.box(k>.86?'#92a5a6':'#ccc09b',x+knob,y+.352-h2*.5,z+.124,w*.337,h2,.013)
    for(let a=0;a<4;a++)kit.box('#8b8375',x+knob,y+.278-a*.169,z+.133,w*.336,.019,.021)
  }else if(k<.294){
    kit.box(rail,x-w*.228,y+.621,z+.244,w*.396,.426,.052,-.55)
    kit.box('#335365',x-w*.228,y+.621,z+.279,w*.338,.332,.032,-.55)
  }
  if(a<.39||p.form==='gallery'&&k>.35)aircon(block,x-knob*.45,y-h*.5-.384,z+.25)
  if(k>.8&&i<2){
    for(let u=-2;u<=2;u++)kit.box(iron,x+.198*w*u,y-.236,z+.198,.031,1.164,.041)
    for(const s of sides)kit.box(iron,x,y-.236+s*.428,z+.195,w,.041,.045)
  }
}

const rail='#c2c7c1'
function balcony(b:Block,x:number,base:number,w:number,colour:string,j:number){
  const {trim:m,kit}=b
  m.box(colour,x,base+.106,.431,w,.235,1.293)
  m.box(iron,x,base+1.157,1.023,w,.062,.055)
  m.box('#959d92',x,base+.598,1.023,w,.057,.053)
  const n=Math.ceil(w/.278)
  for(let i=0;i<=n;i++)m.box(iron,x+w*(i/n-.5),base+.695,1.018,.038,.913,.044)
  if(j%2===0){
    kit.box(iron,x,base+2.285,.975,w,.044,.047)
    for(const s of sides)kit.box(iron,x+s*(w*.5-.025),base+2.285,.471,.041,.044,1.16)
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*w*.219
      kit.box(laundry[(j+i)%5],xx,base+1.954,.974,.425,.676+.125*(i%2),.049,.079)
      kit.box(rail,xx,base+2.308,.97,.059,.088,.06)
    }
  }else{
    for(const s of sides){
      kit.box('#955e49',x+s*.617,base+.414,.696,.493,.38,.445)
      for(let i=0;i<6;i++)kit.box(i%2?'#4c774c':'#7a964f',x+s*.617+.212*Math.sin(2.1*i),
        base+.663+.081*(i%3),.727+.156*Math.cos(2.1*i),.147,.365,.184,.03*i,i,.47*Math.cos(i))
    }
  }
}

function endWall(b:Block,side:number,top:number){
  const {mass:m,trim,kit,p:{width:w,depth:d,wall,trim:stripe,edge,id},f}=b
  const x=(w*.5-.069)*side,face=(w*.5+.023)*side
  const returnWall=side===edge
  m.box(wall,x,2.175,-d*.5,.129,4.297,d-.034)
  trim.box(stripe,face,(top+1)/2,-d*.78,.076,top-1,d*.14)
  trim.box('#9b9c90',x,top*.5,-d*.712,.153,top,.209)
  const arc=returnWall&&b.p.form==='pink'?2.37:0
  const r=returnWall?4.3+arc:1.01
  for(let j=0;j<3;j++){
    const z=-r-j*.36
    kit.pipe(j===1?iron:'#87827b',face+side*.05,top*.5,z,j===1?.15:.104,top)
    for(let k=1;k<4;k++)kit.box('#625e59',face+side*.034,k*2.716,z,.23,.107,.145)
  }
  if(arc){
    // The deep return faces Stewart Road. Recesses in this face are
    // architectural details only. No extra playable shop or passage.
    for(let k=0;k<3;k++){
      const z=-2.09-k*4.211
      trim.box(k===1?'#82644a':'#454343',face+.621,3.516,z,1.566,.196,4.184)
      trim.box(f.lamps,face+1.334,3.401,z,.109,.092,3.929)
      trim.box(k===1?'#7b4b3b':'#3d5360',face+.109,1.662,z,.181,2.889,3.962)
      for(let i=0;i<4;i++){
        const centre=z+(i-1.5)*.936
        trim.box(rail,face+.218,1.714,centre+.441,.176,2.931,.086)
        trim.box(rail,face+.224,2.286,centre,.118,.085,.903)
        for(let j=0;j<4;j++)kit.box(k===1?'#d4b07a':'#759095',face+.221,.679+j*.424,
          centre,.084,.369,.73)
      }
      kit.box(rail,face+.228,1.689,z+1.959,.146,3.032,.118)
      kit.box(iron,face+.21,.431,z,.194,.421,3.981)
    }
  }else if(returnWall){
    trim.box(iron,face,3.48,-3.856,.172,.212,7.46)
    for(let j=0;j<3;j++){
      const z=-.84-j*.989
      trim.box('#325163',face,1.766,z,.038,2.545,.937)
      kit.box(rail,face+.036*side,1.984,z,.043,.068,.912)
      kit.box(rail,face+.035*side,1.766,z-.476,.068,2.712,.061)
    }
    for(let j=0;j<16;j++)kit.box('#697073',face,1.74+.098*j,-6.483,.123,.072,1.58)
  }
  for(let i=0;i<b.p.floors;i++){
    const y=5.851+i*3
    if(returnWall)trim.box(ivory,face,y-1.086,-d*.39-arc*.5,.162,.174,d*.743-arc)
    const n=returnWall?3:1
    for(let j=0;j<n;j++){
      const z=returnWall?-1.36-j*2.269-arc:-d*.43
      trim.box(i%6===1?f.night:'#4b6266',face,y,z,.073,1.494,returnWall?1.82:1.042)
      trim.box(zinc,face+side*.03,y+.331,z,.127,.073,returnWall?1.884:1.091)
      if(i<4&&(j+i+id)%4===0){
        kit.box('#adae9d',face+.236*side,y-.98,z,.521,.469,.78)
        kit.panel(f.vent,face+.506*side,y-.98,z,.739,.415,0,Math.PI/2*side)
      }
    }
  }
}

// Rounded right-hand frontage of Tung Shing Building at Stewart Road.
// Each floor has a continuous curved sill, a ribbon of bay windows and
// a deep setback below. Straight portions stop at the tangency points.
function corner(b:Block,base:number,index:number){
  const {mass:m,trim,p,f}=b
  const r=2.37,xc=p.width/2-r
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/16,s=Math.sin(a),c=Math.cos(a)
    const segment=(surface:string|T.Material,y:number,h:number,d:number,rr:number)=>{
      m.box(surface,xc+rr*s,base+y,-r+rr*c,.199*rr+.026,h,d,0,a)
    }
    const wall=index<3?'#d68daa':'#e4c3bc'
    segment(wall,.521,1.063,.246,r+.093)
    segment(index===1?f.night:index===2?'#9cbaad':'#56737e',1.86,1.68,.126,r+.028)
    segment(wall,2.846,.321,.236,r+.092)
    trim.box(zinc,xc+(r+.116)*s,base+1.858,-r+(r+.116)*c,.063,1.682,.076,0,a)
  }
}

export function buildShell(b:Block){
  const {mass:m,kit,trim,p,f}=b
  const {width:w,depth:d,wall,trim:t,floors:n,form,id}=p
  const height=n*3,top=4.268+height,round=form==='pink',cut=round?2.37:0
  const setback=form==='offices'?1.62:0
  const width=w-cut
  m.box(wall,0,2.144,-(d+3.247)*.5,w-.012,4.277,d-3.247)
  m.box(id%4===1?f.tile:wall,-cut*.5,4.254+height*.5,-(d+setback)/2,width-.019,height,d-setback)
  if(round)m.box(wall,(w-cut)/2,4.254+height*.5,-(d+cut)*.5,cut,height,d-cut)
  if(setback)m.box(t,0,4.287+height*.5,-1,.1,height,1.588)
  m.box(t,0,4.323,-d*.5,w,.273,d+.014)
  m.box(ivory,-cut/2,top+.116,-d*.5,width-.05,.282,d+.023)
  m.box(wall,-cut/2,top+.573,-.182,width-.065,.747,.328)
  if(round){
    m.pipe(ivory,w/2-cut,top+.116,-cut,cut*2,.282)
    m.box(ivory,width/2,top+.116,-(d+cut)/2,cut,.282,d-cut+.023)
  }
  m.box('#7c807b',-cut/2,top+.288,-d*.5,width-.508,.1,d-.749)
  m.box(t,-w*.182,top+1.317,-d*.558,w*.442,2.274,3.55)
  m.box(ivory,-w*.182,top+2.51,-d*.558,w*.459,.179,3.717)
  for(let j=0;j<3;j++)m.box('#414951',-w*.182,top+1+j*.413,-d*.558+1.777,w*.406,.193,.075)
  if(id%2===0){
    m.pipe('#979989',w*.3,top+1.381,-d*.63,2.146,2.463)
    m.pipe('#724e49',w*.3,top+2.636,-d*.63,2.218,.145)
  }
  // Fire-separation walls, rear landings and service pipes stay solid on
  // each independent parcel, including the returns visible down the alleys.
  for(const s of sides)endWall(b,s,top)
  const bays=Math.max(2,Math.round(width/(form==='offices'?2:3.16)))
  const pitch=(width-.56)/bays
  for(let i=0;i<n;i++){
    const y=4.255+3*i
    const hue=round&&i>=3?'#e8c7bc':wall
    if(round)corner(b,y,i)
    const glass=form==='offices'
    m.box(glass?'#496477':hue,-cut/2,y+.49,-setback+.076,width-.053,glass?.727:.964,.211)
    m.box(glass||id%2===0?t:ivory,-cut/2,y+.894,-setback+.187,width-.053,.113,.327)
    m.box('#465963',0,y+1.542,-d-.017,w*.866,1.521,.098)
    m.box(zinc,0,y+1.81,-d-.091,w*.857,.089,.102)
    for(let j=0;j<bays;j++){
      const x=-cut/2+(j+.5-bays*.5)*pitch
      pane(b,x,y+1.864,-setback+.132,pitch*(glass?.934:.815),j,i)
      if(i<4&&form==='gallery'&&(j+i+id)%3===1)balcony(b,x,y,pitch*.965,hue,id+j+i)
      if(i<3&&form==='court'&&(j+i+id)%2===0){
        kit.box(t,x,y+2.778,.387,pitch*.913,.082,.796,.21)
        kit.box(t,x,y+2.676,.774,pitch*.925,.161,.071)
      }
    }
  }
  for(let j=0;j<=bays;j++){
    const x=-width*.5-cut/2+.28+j*pitch
    if(form==='offices'||(form==='court'&&j%2===0))
      m.box(t,x,4.33+height*.5,-setback+.234,.197,height,.541)
    trim.box('#aeaca4',x,4.47+height*.5,-d-.082,.088,height-.207,.127)
  }
  for(const s of sides){
    const x=-cut/2+s*(width*.5-.178)
    m.box(form==='court'||round?t:wall,x,4.287+height*.5,.074,.268,height,.299)
    if(round&&s>0)continue
    kit.pipe('#a29984',x-.084*s,9.056,.332,.102,9.557)
    for(let i=0;i<4;i++)kit.box('#72554f',x-.084*s,4.668+2.9*i,.309,.184,.052,.226)
  }
  // Narrow seams between lots are recessed service passages, not exits.
  kit.box('#3d4549',-w*.5+.181,1.618,-1.881,.312,2.797,2.676)
  for(let j=0;j<2;j++){
    kit.box(iron,w*.5-.218,1.017+j*.38,-.139,.153,.28,.272)
    kit.box('#bab6a7',w*.5-.217,1.019+j*.38,.015,.103,.118,.053)
  }
}
