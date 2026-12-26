import * as T from 'three'
import { type Art, label, Module, paint, print, repeated, seeded } from './art'
import { ausF, austinCross } from './austinLayout'
import { roundel } from './railModels'
import { ground } from './walk'

const pi=Math.PI, sides=[-1,1]
const steel='#9ca7ae', ink='#223546', bronze='#92714b', light='!#fff3c5'
const [low,high]=austinCross
const rise=ground-ausF.y, run=high.x-low.x, slope=Math.atan2(rise,run)
const panel=(cn:string,en:string,base='#19283e')=>print(label(cn,en,'#fff6e5',base,512))
const square=(text:string,base:string)=>print(label(text,'','#fff6e5',base,128))

function ceramic(blue:boolean) {
  const tile=paint(192,96,c=>{
    const random=seeded(2009)
    c.fillStyle='#9ea49f';c.fillRect(0,0,192,96)
    for(let i=0;i<12;i++) for(let j=0;j<6;j++) {
      const palette=blue && i%6<3?['#456086','#465b7d','#536f8c']:['#dddeda','#eeece3','#e1e2d9']
      c.fillStyle=palette[Math.floor(random()*3)]
      c.fillRect(i*16,j*16,15,15)
    }
  })
  return new T.MeshLambertMaterial({map:tile,emissive:'#282323'})
}

function entrance(m:Module) {
  const x=ausF.x
  const cladding=ceramic(true)
  m.box('#b3b5ae',x,-0.094,16.1,6.25,0.187,5.63)
  m.box('#384854',x,1.98,18.76,6.26,4.23,0.22)
  // A short sightline through the F portal to the lift and escalator head.
  for(const s of sides) {
    m.box(cladding,x+3.03*s,1.61,16.09,0.27,3.22,5.81)
    m.box(steel,x+2.796*s,0.835,15.93,0.062,0.061,5.49)
    for(let i=0;i<5;i++) {
      m.box(steel,x+2.85*s,0.76,13.44+i*1.21,0.128,0.15,0.035)
      m.box('#b7bdb9',x+1.48*s,3.17,13.77+i*1.112,2.844,0.132,1.068)
      m.box(light,x+1.48*s,3.091,13.51+i*1.112,1.978,0.058,0.103)
    }
    m.box('#82949c',x-1.33+s*0.54,1.12,18.53,1.061,2.24,0.21)
    m.box('#55646b',x-1.33+s*0.54,1.53,18.39,0.778,0.549,0.087)
    m.box('#a8b9bf',x-1.33+s*0.54,0.781,18.41,1.052,0.077,0.073)
    m.box(steel,x+1.195+s*0.726,0.42,17.47,0.158,0.84,2.03)
    m.box(ink,x+1.195+s*0.726,0.871,17.47,0.116,0.119,2.07)
  }
  m.panel(panel('升降機','Lift'),x-1.33,2.48,18.36,1.673,0.44,0,pi)
  m.box('!#77e5af',x+1.185,2.51,18.4,0.252,0.151,0.071)
  for(let i=0;i<8;i++) m.box('#526066',x+1.19,0.032,16.73+i*0.217,1.338,0.062,0.188)
  // Navy bilingual fascia and the square letter on its right, seen from S.
  m.box('#c5c5b9',x,3.697,15.09,6.295,0.961,4.06)
  m.box(ink,x,3.591,13.008,5.58,0.764,0.134)
  m.panel(roundel(),x+1.57,3.6,12.924,0.639,0.639,0,pi)
  m.panel(panel('柯士甸站','Austin Station'),x-0.079,3.593,12.924,2.617,0.712,0,pi)
  m.panel(square('F','#43536b'),x-2.28,3.59,12.924,0.532,0.58,0,pi)
  m.box('#d1a639',x,0.012,12.963,5.69,0.023,0.41)
  for(let i=-19;i<=19;i++) for(const z of [12.88,13.04])
    m.pipe('#ffe084',x+i*0.141,0.029,z,0.057,0.021)
}

function ramp(m:Module) {
  const x=low.x+run/2,z=low.z
  const length=Math.hypot(rise,run)
  m.box('#b5afa2',x,rise/2-0.108,z,length+.08,0.201,3.51,0,0,slope)
  m.box('#beaf97',high.x+3.24,rise-.136,z+1.195,6.49,.271,7.753)
  m.box('#a59479',high.x+3.24,rise+.55,z+4.9,6.49,1.104,.442)
  m.box('#5a804e',high.x+3.24,rise+1.24,z+4.9,6.49,.446,.428)
  m.box('#625547',x,rise/2-.406,z+1.821,length,.573,7.438,0,0,slope)
  for(let i=0;i<=36;i++){
    const f=i/36
    m.box('#938d81',low.x+run*f,f*rise-0.007,z,0.027,0.021,3.499,0,0,slope)
    m.box('#bfb39b',low.x+run*f,f*rise-0.04,z+3.56,run/36+0.01,0.211,3.21)
    m.box('#8d9083',low.x+run*f-0.177,f*rise+0.058,z+3.56,0.042,0.027,3.204)
  }
  for(const s of [-1,1,3]) {
    const v=z+1.74*s
    m.box(steel,x,rise/2+0.81,v,length,0.073,0.074,0,0,slope)
    for(let i=0;i<=13;i++) m.pipe(steel,low.x+run*i/13,rise*i/13+0.401,v,0.063,0.802)
  }
  m.box('#afa994',x,rise/2+1.492,z+5.412,length+0.3,3.71,0.294,0,0,slope)
  m.box(light,x,rise/2+2.91,z+5.217,length-.53,0.069,0.237,0,0,slope)
  for(let i=0;i<7;i++) {
    const u=low.x+1+i*2
    m.box(i%2?'#c7b6a1':'#d6c6b5',u,(u-low.x)/run*rise+1.508,z+5.225,2.041,2.273,.089,0,0,slope)
  }
  m.box('#574e43',low.x,1.638,z+1.823,0.36,3.276,0.501)
  m.panel(panel('戲曲中心','Xiqu Centre','#997a4a'),low.x,2.41,z+1.556,1.346,0.515,0,pi)
}

// The floor and walls of the angled passage share a section at each bend.
// World +X runs south to the theatre. The camera stands east, looking +Z.
export function austinBelow(scene:T.Object3D, art:Art) {
  const m=new Module(), tile=ceramic(false)
  entrance(m)
  const floor=new T.MeshLambertMaterial({map:repeated(art.paving,10,2),color:'#e1ddc7'})
  const xyz:number[]=[],uv:number[]=[],idx:number[]=[]
  for(const [x,z] of [[-224,10.4],[-206,10.4],[low.x,low.z]]) {
    const i=xyz.length/3
    for(const side of sides) {
      xyz.push(x,0,z+side*2.913)
      uv.push((x+224)/34,side===1?1:0)
    }
    if(i) idx.push(i-2,i-1,i, i,i-1,i+1)
  }
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex(idx)
  mesh.computeVertexNormals()
  m.root.add(new T.Mesh(mesh,floor))
  for(const [a,b] of [[-224,ausF.x-3.155],[ausF.x+3.155,-206],[-206,low.x]]){
    const dx=b-a, dz=a===-206?4.2:0, span=Math.hypot(dx,dz), angle=-Math.atan2(dz,dx)
    const x=(a+b)/2, z=13.31+dz/2
    const bands=Math.max(1,Math.round(span/2.48))
    m.box('#393e42',x,1.74,z+0.184,span+0.056,3.68,0.347,0,angle)
    m.box(steel,x,0.131,z-0.039,span,0.259,0.164,0,angle)
    m.box(bronze,x,0.918,z-0.185,span,0.083,0.076,0,angle)
    m.box('#594c40',x,3.513,z-0.294,span+0.055,0.34,1.14,0,angle)
    m.box(light,x,3.218,z-0.417,span,0.089,0.543,0,angle)
    for(let k=0;k<bands;k++){
      const t=(k+0.5)/bands, u=a+dx*t,v=13.31+dz*t
      m.box(tile,u,1.699,v-0.038,span/bands-0.025,3.252,0.132,0,angle)
      m.box(steel,u,0.83,v-0.16,0.069,0.147,0.149)
      m.box('#c9bb9a',u,3.438,v-0.969,span/bands-0.021,0.164,0.48,0,angle)
      if(a===-206) for(let j=1;j<4;j++)
        m.box('#aca494',u,0.799*j,v-0.114,span/bands-0.026,0.021,0.015,0,angle)
    }
  }
  m.panel(panel('← 戲曲中心','Xiqu Centre','#a6322c'),-208.04,2.453,13.046,3.77,0.881,0,pi)
  m.panel(panel('←  柯士甸站 F','Austin Station','#213e65'),-219.89,2.061,13.046,3.92,0.951,0,pi)
  ramp(m)
  m.finish(scene,'Austin F · public subway and ramp').position.y=ausF.y
}

// The round shop sign is a local interpretation of the flowers and right-to-left
// lettering on the restaurant's site. It can be swapped independently.
function peonySign() {
  return print(paint(256,256,c=>{
    const dot=(x:number,y:number,r:number,fill:string)=>{
      c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
    }
    dot(128,128,127,'#f9eee1');dot(128,128,119,'#592f26');dot(128,128,113,'#fbf1e5')
    for(const [x,y,r,color] of [[61,49,28,'#b02848'],[199,194,33,'#d75470'],
      [128,54,20,'#599580'],[123,194,21,'#488572']] as const) {
      for(let i=0;i<8;i++){
        const a=i*pi/4
        dot(x+r*.69*Math.sin(a),y+r*.48*Math.cos(a),r*.46,color)
      }
      dot(x,y,r*.62,'#f0cca4'); dot(x,y,r*.35,color)
    }
    c.fillStyle='#29242b';c.textAlign='center'
    c.font='bold 78px "BiauKai", "Songti TC", serif';c.fillText('園遊',128,148)
    c.font='bold 15px serif';c.fillStyle='#823733';c.fillText('P E O N Y   G A R D E N',128,171)
  }))
}

function pavilion(m:Module,art:Art) {
  const lacquer='#532f2b', teak='#75442f', jade='#44645e'
  const timber=new T.MeshLambertMaterial({map:repeated(art.oak,5,1),color:'#986947'})
  m.box('#bea58d',0,0.02,3.67,12.26,.16,9.92)
  m.box('#36292a',0,3.116,8.37,12.22,6.13,.31)
  m.box(timber,0,1.69,6.496,12,3.36,.26)
  m.box(lacquer,0,3.581,3.046,12.02,.65,7.37)
  m.box('#ddbc83',0,3.76,-.658,12.09,.068,.121)
  m.box(light,0,3.286,-.608,11.89,.061,.12)
  m.box('#413538',0,5.74,4.91,12.05,3.99,7.52)
  for(let i=0;i<26;i++) {
    const u=-5.773+i*.462
    m.box('#abb5b2',u,5.78,1.131,.352,3.89,.13,0,-.39)
    m.box('#e7d7ba',u+.229,5.78,1.13,.179,3.89,.13,0,.62)
    m.box('#6d4640',u,3.99,.208,.31,.152,2.11)
    m.box('#373838',u,4.077,.143,.456,.151,2.56)
  }
  m.box('#c7c3ae',0,7.729,4.494,12.26,.282,8.47)
  const drum=new T.CylinderGeometry(.5,.5,1,36).rotateX(pi/2)
  m.add(drum,bronze,0,3.725,-1.252,1.867,1.867,.301)
  m.panel(peonySign(),0,3.725,-1.418,1.819,1.819,0,pi)
  for(const side of sides) {
    m.box(lacquer,side*6.013,1.664,3.143,.151,3.319,6.51)
    for(const u of [1.57,5.83]) {
      const x=u*side
      m.pipe(lacquer,x,1.66,-.054,.229,3.311)
      m.pipe(bronze,x,.284,-.054,.282,.148)
      m.box(teak,x,2.968,-.049,.651,.297,.418)
      m.box(lacquer,x,3.154,-.049,1.21,.177,.463)
      for(const j of sides) m.box(teak,x+j*.393,2.71,-.045,.99,.107,.128,0,0,j*.68)
    }
    // Carved screen and open dining bays with porcelain, steamers and cups.
    const u=side*3.69
    m.box(jade,u,.369,.229,4.122,.56,.198)
    m.box('#a07444',u,.678,.228,4.163,.087,.263)
    m.box('#f0a95e',u,1.831,6.306,3.931,2.424,.081)
    for(let i=-8;i<=8;i++){
      m.box(lacquer,u+i*.235,1.831,6.217,.045,2.44,.108)
      m.box('#94614c',u+i*.235,.373,.117,.051,.539,.073)
    }
    for(const y of [1.02,1.237,2.46,2.714]) m.box(lacquer,u,y,6.183,4.05,.07,.107)
    for(const dx of [-1.03,1.03]){
      const x=u+dx, z=1.185+(side*dx>0?.493:0)
      m.pipe(teak,x,.473,z,.215,.79)
      m.pipe('#f5dbab',x,.862,z,1.227,.073)
      m.pipe('#c78d4e',x,.962,z,.399,.137)
      m.pipe('#ecb774',x,1.029,z,.427,.028)
      for(const j of sides){
        m.pipe('#fff4e4',x+.079*j,1.064,z,.124,.074)
        m.pipe('#fff4e4',x+.401*j,.961,z-.13,.118,.121)
        m.pipe('#ae6c39',x+.401*j,1.022,z-.13,.098,.01)
        m.pipe(lacquer,x+.659*j,.512,z+.455,.358,.113)
        m.pipe(teak,x+.659*j,.32,z+.455,.209,.348)
      }
      const y=2.44+dx*side*.149
      m.pipe(bronze,x,(3.28+y)/2,.401,.043,3.28-y)
      m.pipe('!#fcb35a',x,y,.401,.388,.53)
      for(const j of sides) m.pipe(lacquer,x,y+j*.261,.401,.317,.092)
      m.pipe('#b24733',x,y-.38,.401,.059,.179)
    }
    for(let i=0;i<7;i++) m.box(lacquer,side*(1.78+i*.671),2.975,-.238,.052,.605,.074)
    for(const y of [2.674,3.096]) m.box(lacquer,u,y,-.245,4.135,.063,.09)
  }
  m.box('#814c34',0,.658,4.829,2.721,1.13,.748)
  m.box('#f3c281',0,1.247,4.78,2.94,.085,.99)
  for(let i=-3;i<=3;i++) m.pipe('#c78a48',i*.36,1.391,4.754,.302,.189)
}

// Local origin (-184, 20) abuts the existing Xiqu Centre on Canton Road.
// The rise is played in the underground cutaway. The top shows the rail and
// canopy, with a recessed gradient over the existing continuous street mesh.
export function austin(scene:T.Object3D,art:Art) {
  const m=new Module(), random=seeded(88)
  pavilion(m,art)
  const shade=print(paint(128,8,c=>{
    const g=c.createLinearGradient(0,0,128,0)
    g.addColorStop(0,'#2b323b');g.addColorStop(.61,'#50545a');g.addColorStop(1,'#aeaa9b')
    c.fillStyle=g;c.fillRect(0,0,128,8)
  }))
  m.panel(shade,1,.016,-5.4,13.961,3.44,-pi/2)
  const glass=new T.MeshPhongMaterial({color:'#a0beb6',opacity:.27,transparent:true,depthWrite:false})
  for(const side of sides){
    const z=-5.4+side*1.773
    m.box('#b2ada0',1,.246,z,14.14,.475,.237)
    m.box(steel,1,.918,z,14.074,.076,.083)
    for(let i=0;i<10;i++) m.pipe(steel,-5.93+i*1.54,.679,z,.06,.46)
    for(const x of [-5.88,-1.99,1.9,5.79]){
      m.pipe('#576364',x,1.92,z,.132,3.32)
      m.box('#9ca29e',x,3.53,z-side*.782,.108,.16,2.27,side*.125)
    }
    m.box(glass,-.1,3.567,-5.4+side,12.33,.095,2.092,side*.125)
    m.box('#c4cbc9',-.1,3.454,-5.4+side*2.052,12.33,.109,.124)
    m.box(light,-.1,3.366,-5.4+side*1.824,12.28,.046,.08)
  }
  m.box('#243448',6.675,1.57,-3.602,2.581,3.141,.281)
  m.panel(roundel(),6.675,2.566,-3.753,.848,.848,0,pi)
  m.panel(panel('柯士甸站 F','Austin Station'),6.675,1.602,-3.753,2.324,.687,0,pi)
  m.panel(square('↘','#27496d'),6.675,.74,-3.753,.714,.708,0,pi)
  const leaf=new T.IcosahedronGeometry(.5,0)
  for(const x of [-4.49,2.62]){
    m.box('#897b69',x,.304,-2.021,2.6,.61,1.04)
    m.box('#ccbca6',x,.594,-2.021,2.674,.12,1.12)
    for(let i=0;i<36;i++) {
      const u=x+(random()-.5)*2.298, v=-2.013+(random()-.5)*.781
      m.add(leaf,['#405c42','#678648','#86a345'][i%3],u,.839+random()*.19,v,.41,.58,.378,0,random()*2)
      if(i%3===0)m.add(leaf,'#e28a74',u,1.157,v,.15,.159,.164)
    }
  }
  m.finish(scene,'Austin · W · Xiqu Centre · Peony Garden',-184,20).position.y=ground
}
