import * as T from 'three'
import { Module, paint, label, print, repeated, seeded, type Art } from './art'
import { districtLife } from './flyoverCityLife'
import { northernNathan } from './flyoverCityNathan'
import { local } from './road'
import { flyoverAt } from './flyoverLayout'
import city from '../../data/blocks/tst-canton-demo/flyover-city.json' with {type:'json'}

const pi=Math.PI,iron='#353d48',silver='#a0aaaf',white='#deddd2'
const teal='#345961',gold='#c6a66d',light='!#ffe7b5',sides=[-1,1]
const details:Record<number,(number|number[][])[]>=city.detailed
const anchor=(id:number)=>Number(details[id][0])

// Every facade looks down its own +Z towards the street. Separate modules
// allow a single corner to cut away without removing the opposite shopfront.
function at(scene:T.Object3D,m:Module,name:string,s:number,v:number){
  const p=flyoverAt(s),q=local(p,0,v)
  const group=m.finish(scene,'A21 · '+name,q.x,q.z,p.yaw+(v>0?pi:0))
  group.userData.far=name==='street bays'?217:427
  return group
}

function glass(m:Module,x:number,y:number,z:number,w:number,h:number,n:number,tone:string){
  m.box(tone,x,y,z,w,h,.183)
  for(let j=0;j<=n;j++) {
    const u=x-w/2+j*w/n
    m.box(silver,u,y,z+.114,.067,h,.117)
    if(j<n){
      m.box(j%3===0?'#536d79':'#607a81',u+w/(2*n),y+h*.284,z+.094,w/n-.125,h*.313,.042)
      if(j%3===0)m.box('#869697',u+.14,y-.279,z+.099,.098,h*.6,.048)
    }
  }
  for(const s of sides)m.box(iron,x,y+s*h*.489,z+.135,w+.064,.099,.127)
  m.box(silver,x,y+.26*h,z+.137,w,.073,.086)
}

function sign(m:Module,top:string,bottom:string,x:number,y:number,z:number,w:number,h:number,
  color=white,back='#27364a',yaw=0){
  const data=label(top,bottom,color,back,Math.round(Math.max(192,108*w/h)))
  m.panel(print(data),x,y,z,w,h,0,yaw)
}

// Textures are drawn in window cells. Vertical fins, projecting service
// shafts and parapets remain three-dimensional from the moving seat.
function windows(accent:string,pane:string,fins:string){
  const rand=seeded(118),map=paint(96,192,c=>{
    c.fillStyle=fins;c.fillRect(0,0,96,192)
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      const x=i*24,y=24*j
      c.fillStyle=accent;c.fillRect(x+2,y,21,24)
      c.fillStyle='#303940';c.fillRect(x+4,y+2,19,17)
      c.fillStyle=rand()<.2?'#82959c':pane;c.fillRect(x+5,y+4,16,14)
      c.fillStyle='#a5b1ab';c.fillRect(x+5,y+7,16,1);c.fillRect(x+14,y+4,1,13)
      if(rand()<.52){c.fillStyle='#d2d0bb';c.fillRect(x+5,y+13,8,6);c.fillStyle='#8b9698';c.fillRect(x+6,y+14,5,4)}
      if(rand()<.13){c.fillStyle='#f8daa3';c.fillRect(x+15,y+8,5,9)}
      if(j%4===0){c.fillStyle='#cabbad';c.fillRect(x+3,y+20,20,2)}
    }
  })
  return new T.MeshLambertMaterial({map:repeated(map,1.5,5)})
}

function residential(m:Module,x:number,y:number,z:number,h:number,w:number,d:number,
  skin:T.Material,fins:string,accent:string){
  m.box(fins,x,y+h*.5,z,w*.74,h,d*.88)
  for(const s of sides) {
    m.box(skin,x,y+h*.5,z+s*d*.31,w*.978,h,d*.284)
    m.box(skin,x+s*w*.333,y+h*.5,z,w*.251,h,d*.994)
    m.box(fins,x+s*w*.214,y+h*.501,z,w*.047,h*1.005,d*1.004)
    m.box(accent,x+s*w*.364,y+h*.486,z,w*.242,h*.978,d*.32)
    m.box(fins,x+s*w*.469,y+h*.5,z,w*.06,h,d*.284)
    for(const t of sides){
      m.box(accent,x+s*w*.127,y+h*.493,z+t*d*.454,w*.056,h*.993,.462)
      m.box(fins,x+s*w*.465,y+h*.491,z+t*d*.447,.358,h*.991,.484)
    }
    m.box(fins,x+s*w*.231,y+h+.22,z,w*.39,.605,d*.975)
    m.box(iron,x+s*w*.231,y+h+.75,z,w*.33,.424,d*.881)
    m.box(fins,x+s*w*.231,y+h+1.52,z,w*.32,1.217,d*.692)
  }
  m.box('#66747c',x,y+h+1.487,z,w*.36,3.62,d*.47)
  m.box(fins,x,y+h+3.318,z,w*.39,.33,d*.51)
}

function aeon(){
  return print(paint(384,160,c=>{
    c.fillStyle='#a70448';c.fillRect(0,0,384,160)
    c.fillStyle='#ffffff';c.font='500 114px Arial';c.textAlign='center';c.fillText('ÆON',200,122,327)
    c.strokeStyle='#f7c8d8';c.lineWidth=6;c.beginPath();c.moveTo(23,132)
    c.bezierCurveTo(26,76,135,17,190,22);c.stroke()
  }))
}

function aqua(scene:T.Object3D,art:Art){
  const m=new Module(),wall='#beb6ac',brand=aeon(),s=anchor(232252505)
  const skin=windows('#ac7052','#25535a','#c5bbae')
  const goods=[art.shop,art.oak,art.shop,art.screen].map(map=>new T.MeshLambertMaterial({map,emissive:'#392917'}))
  m.box('#8d897f',-7,.031,-8.127,75,.368,18.557)
  m.box('#383e40',-8,4.88,-7.761,64,9.55,12.4)
  for(let i=0;i<4;i++){
    m.box(wall,-40.157,5.3,-2.33-3.264*i,.466,10.09,.389)
    for(const y of [2.187,6.853])m.box('#33535a',-40.078,y,-3.983-3.264*i,.174,3.537,2.984)
  }
  for(const y of [4.275,8.921,9.621])m.box(wall,-40.099,y,-8.09,.87,.372,14.612)
  m.panel(brand,-40.556,4.777,-5.11,5.91,2.527,0,-pi/2)
  m.box('#897b6f',10.7,4.89,-27.562,14.72,9.621,45.8)
  m.box('#897b6f',14,4.89,-47.82,11.182,9.621,18.747)
  for(let j=0;j<6;j++){
    const x=-35+j*10
    m.box(wall,x,6.993,-1.426,9.995,5.217,1.51)
    glass(m,x,6.786,-.628,9.47,3.84,7,'#224d4f')
    for(let i=0;i<3;i++){
      const u=x-3.16+i*3.16
      const mat=goods[(i+j*3)%goods.length]
      m.panel(mat,u,1.969,-1.501,3.118,3.231)
      if((i+j*3)%4===1){
        for(let l=0;l<4;l++)for(let k=0;k<9;k++){
          const tint=['#c64b3c','#e9c570','#b89361','#668177'][(j+k+l)%4]
          m.box(tint,u-1.187+k*.299,.957+l*.449,-.89,.258,.361,.429)
        }
      }
      m.box(iron,u,2.113,-.997,3.18,.173,1.015)
      m.box('#989187',u,.568,-.977,3.139,.713,.877)
      m.box(gold,u,2.193,-.479,3.147,.065,.101)
      m.box(light,u,3.89,-.454,2.19,.088,.119)
      m.box(silver,u+1.57,2.137,-.487,.077,3.773,.099)
    }
    m.box(wall,x-4.894,4.897,-.552,.637,9.714,1.364)
    m.box('#948c85',x-4.894,5.603,.211,.412,8.219,.357)
    if(j===1||j===4)m.panel(brand,x,3.442,-.262,4.684,1.688)
    if(j===2||j===3){
      for(let i=0;i<6;i++){
        const u=x+i*1.516-3.868
        m.box('#705243',u,.858,-.201,1.286,1.036,.822)
        m.box('#d6b87d',u,1.405,-.195,1.296,.081,.897)
        for(let k=0;k<5;k++){
          const c=['#c68834','#9fbc63','#d45037','#e5b45c','#e18346','#9f5041'][(i+j)%6]
          m.box(c,u-.453+k*.228,1.564,.017,.202,.266+.096*(k%2),.401)
          m.box(c,u-.453+k*.228,1.723,-.283,.214,.271,.25)
        }
        m.box(white,u+.386,1.595,.232,.298,.144,.054)
        m.box('#b74439',u+.386,1.598,.268,.18,.063,.028)
      }
    }
  }
  for(const y of [4.354,8.985,9.63])m.box(wall,-10,y,-.443,60.39,.416,1.361)
  const cx=18.407,cz=-6.263
  m.pipe('#456266',cx,4.946,cz,12.32,9.576)
  for(let i=0;i<=8;i++){
    const yaw=(i-.647)*pi/15
    const part=(material:string,y:number,r:number,w:number,h:number,d:number)=>{
      m.box(material,cx+r*Math.sin(yaw),y,cz+r*Math.cos(yaw),w,h,d,0,yaw)
    }
    part('#235058',2.375,6.18,1.332,4.357,.314)
    part('#bbb1a2',4.676,6.47,1.428,.627,.492)
    part('#918d86',6.132,6.49,1.407,2.407,.347)
    part('#524f4e',8.48,6.173,1.363,2.286,.215)
    for(let k=0;k<8;k++)part('#a89f93',7.49+k*.278,6.32,1.364,.074,.136)
    part('#ddd4c4',9.76,6.43,1.463,.276,.365)
    if(i%3===0)part('#c9bdab',2.43,6.44,.419,4.38,.414)
    if(i===4){
      part('#524b49',3.11,6.737,4.6,2.52,.249)
      m.panel(brand,cx+6.921*Math.sin(yaw),3.13,cz+6.921*Math.cos(yaw),4.43,2.26,0,yaw)
    }
  }
  m.box('#205359',13.36,5.622,-.592,4.11,10.748,1.865)
  for(let i=0;i<6;i++)m.box('#546f73',13.36,1.71+i*1.648,.359,4.171,.095,.141)
  sign(m,'碧海藍天','AQUAMARINE',-5.092,5.766,.665,8.367,1.876,'#eeddb7','#214b50')
  at(scene,m,'AquaMarine · podium',s,-10.86)
  for(const [id,v] of [[232252512,-17.86],[232252511,-17.9],[232252509,-18.04],[232252510,-38],[232252508,-57.283]]){
    const q=new Module()
    residential(q,0,9.451,0,62.68,14.639,11.682,skin,'#ccc0b0','#a7664d')
    at(scene,q,'AquaMarine · '+id,anchor(id),v)
  }
}

function hoiLai(scene:T.Object3D){
  const s=anchor(102240442)
  for(const j of [-1,0,1]){
    const m=new Module(),x=j*32
    m.box('#a09083',0,.031,-5.442,32,.365,15.635)
    m.box(j===0?'#b77557':'#c0b6a7',0,4.98,-6.984,31.996,9.857,12.393)
    for(let i=-2;i<=2;i++){
      const u=i*5.74
      m.box(white,u,4.572,-.528,5.742,8.959,.94)
      glass(m,u,2.311,.033,5.083,3.866,3,'#214942')
      glass(m,u,6.106,.033,5.083,3.433,3,j===1?'#493e41':'#2a5049')
      if(j===0){
        m.box(silver,u,9.346,.384,.141,.213,.983)
        m.box(light,u,9.132,.818,.68,.123,.169)
      }else for(let k=0;k<6;k++)m.box('#8d837a',u,4.967+k*.482,.27,5.23,.14,.174)
    }
    if(j===0){
      sign(m,'HOI LAI   SHOPPING CENTRE      海 麗 商 場','',0,8.549,.129,24.23,1.254,'#344849','#dfd9cf')
      m.box(iron,0,4.322,.646,7.758,.227,2.162)
      for(let i=-2;i<=2;i++)m.box(light,i*1.471,4.189,.698,.736,.088,.143)
    }
    m.box('#c36f4f',0,9.865,-6.562,32.082,.347,12.72)
    at(scene,m,'Hoi Lai Shopping Centre',s+x,19.8)
  }
}

function hoiTak(scene:T.Object3D){
  const m=new Module(),a=anchor(1021169189),skin=windows('#363e46','#495563','#aba586')
  m.box('#afaea4',0,.034,-9.15,27.71,.368,19.478)
  m.box('#4a5057',0,2.03,-10.18,23.418,3.9,15.132)
  m.box('#b1a79b',0,4.02,-9.061,25.278,.577,16.75)
  glass(m,0,1.925,-2.447,12.898,3.107,8,teal)
  for(let i=-2;i<=2;i++){
    m.box('#d2c9ae',i*4.917,2.131,-1.703,.439,4.217,1.292)
    m.box(light,i*4.917,3.453,-1.015,.367,.298,.17)
  }
  sign(m,'凱 德 苑','HOI TAK COURT',0,3.796,-.556,6.474,1.307,'#f9e9b7','#333e44')
  residential(m,0,4.19,-10.897,64.19,19.79,16.434,skin,'#d3d0be','#56595a')
  for(let i=-3;i<=3;i++){
    const x=i*2.698,z=Math.abs(i)===2?-2.478:-3.124
    for(let j=1;j<42;j+=4)m.box('#dfbe65',x,3.468+1.51*j,z,2.61,.283,.218)
    m.box(white,x-1.154,36.295,z-.018,.265,64.286,.337)
  }
  m.box('#565e6a',-9.41,36.19,-11.2,1.326,64.549,6.185)
  m.box('#dcbe68',-10.014,57.837,-11.217,.284,21.991,4.167)
  at(scene,m,'Hoi Tak Court',a,-11.27)

  const tat=windows('#dadcd3','#566774','#92c6bb')
  for(const id of [1021169191,1021169192,1021169193,1021169190]){
    const q=new Module(),w=id===1021169190?31:27
    q.box('#9a9685',0,.033,-10.75,w,.371,25.712)
    q.box('#4b6269',0,2.125,-12.223,w,4.208,19.61)
    q.box(white,0,4.452,-10.136,w,.771,20.314)
    for(let i=-2;i<=2;i++){
      const u=i*w/5
      glass(q,u,2.18,-2.239,w/5-.37,3.817,3,i%2?'#8f7358':teal)
      q.box('#b3b5ab',u,3.65,-1.064,4.783,.498,.945)
      q.pipe('#aeaea8',u-2.078,2.264,-.673,.446,4.14)
      q.box(light,u,3.652,-.561,3.108,.106,.118)
    }
    for(let i=0;i<5;i++)q.box('#637574',0,4.173+i*.145,.043,w,.064,.307)
    if(id===1021169193)sign(q,'海達邨','HOI TAT ESTATE',0,4.345,.216,5.685,1.099,white,'#425958')
    residential(q,0,4.512,-17.499,62.6,14.173,18.071,tat,'#ece7dc','#81b1a2')
    at(scene,q,'Hoi Tat Estate · '+id,anchor(id),19.881)
  }
}

// North edge of the school compound. The school occupies a setback behind
// Hoi Tak, so the bus sees the fence, trees and the long NW end wall first.
function school(scene:T.Object3D){
  const m=new Module(),pink='#a25e6c',slab='#e8e6db'
  m.box('#c6b59b',1,.006,-9.638,42,.421,23.304)
  for(const s of sides){
    const x=s*11.14
    m.box(slab,x,9.847,-13.074,18.566,20.132,11.221)
    for(let j=0;j<6;j++){
      const y=2.139+j*2.967
      m.box('#3d5666',x,y,-13.58,18.768,1.752,9.707)
      for(let k=-2;k<=2;k++){
        const u=x+3.264*k
        glass(m,u,y,-7.428,2.918,1.765,3,'#547383')
        m.box(slab,u,y-1.025,-7.167,3.309,.235,.823)
      }
    }
    m.box(pink,x+s*.74,9.828,-7.135,3.273,19.773,.85)
    m.box(slab,x,20.07,-13.074,18.775,.452,11.566)
    for(const k of sides)m.box(slab,x+k*4.519,20.891,-10.091,9.283,.327,5.959,0,0,-k*.172)
  }
  m.box('#69828e',0,11.069,-12.14,5.486,3.288,6.217)
  m.box('#3b4e5c',1,1.413,-.372,39.286,2.387,.338)
  for(let i=-9;i<=10;i++){
    m.box('#b7b0a5',i*2.023,1.912,-.432,.177,3.739,.192)
    for(let j=0;j<4;j++)m.box('#869f9d',i*2.023+j*.487,3.042,-.424,.057,1.584,.083)
  }
  m.box(silver,.749,3.739,-.436,39.288,.109,.117)
  m.box(slab,-6.783,2.013,.064,15.991,2.73,.723)
  sign(m,'聖瑪加利男女英文中小學','ST. MARGARET’S CO-EDUCATIONAL ENGLISH SECONDARY AND PRIMARY SCHOOL',
    -6.774,2.063,.452,14.483,1.758,'#352d35','#e8e5da')
  for(const s of sides)m.box(pink,-6.78+s*7.816,2.096,.248,.416,2.943,.549)
  for(let i=0;i<12;i++){
    const x=-17.924+i*3.248
    m.box('#7c5942',x,.608,.469,2.864,.735,1.386)
    m.box(i%3?'#50714b':'#71834b',x,1.091,.511,2.783,.568,1.295)
  }
  at(scene,m,'St Margaret’s School',13118.1,-16.819)
}

function civic(scene:T.Object3D){
  const m=new Module()
  m.box('#af9886',0,.034,-7.25,26.21,.367,17.634)
  m.box('#e4ddd1',0,7.764,-7.218,22.152,15.914,13.536)
  for(let i=0;i<6;i++){
    const y=1.583+i*2.421
    glass(m,0,y,-.416,21.22,1.589,11,'#42596b')
    m.box('#dce4df',0,y+.852,-.129,22.386,.21,.768)
  }
  for(const side of sides)for(let k=0;k<6;k++){
    m.box('#466273',side*11.161,1.576+k*2.422,-7.264,.182,1.658,11.996)
    for(let j=0;j<4;j++)m.box(white,side*11.314,1.571+k*2.422,-2.879-j*2.964,.145,1.748,.135)
  }
  m.box('#3c545f',-7.36,8.68,-.574,3.536,17.29,1.272)
  m.box('#334654',0,3.292,.271,10.04,1.692,.471)
  sign(m,'英 華 書 院','YING WA COLLEGE',0,3.308,.54,8.737,1.372)
  at(scene,m,'Ying Wa College',anchor(174037675)-6.7,-12.899)

  for(const [id,v,w,d] of [[858895719,-36.2,21.318,24.11],[858895720,-11.775,17.857,12.241]]){
    const q=new Module(),wall='#b1a49a'
    q.box(wall,0,19.6,-d*.5,w,39.684,d)
    q.box('#223348',0,19.759,-d*.5,w-2.514,38.627,d+.372)
    q.box('#334954',0,19.71,-d*.5,w+.337,38.492,d-3.297)
    for(let i=0;i<13;i++){
      const y=1.82+2.887*i
      q.box('#3c5966',0,y,-d*.5,w-2.331,2.007,d+.442)
      q.box('#67868b',0,y+.806,-d*.5,w-2.323,.107,d+.489)
      q.box('#2c4552',0,y+.052,-d*.5,w+.449,1.926,d-3.229)
    }
    for(let i=-6;i<=6;i++){
      q.box('#394454',i*(w-2.62)/12,20.08,-d*.5,.123,40.187,d+.758)
      q.box('#43515e',0,20.08,i*(d-3.251)/12-d*.5,w+.823,40.248,.129)
    }
    q.box(wall,0,40.269,-d*.5,w+.578,.347,d+.785)
    if(id===858895720){
      q.box('#c3b7a7',0,3.167,.188,w,6.007,1.648)
      sign(q,'西九龍法院大樓','WEST KOWLOON LAW COURTS BUILDING',0,4.997,1.036,8.212,1.575,'#372f2e','#c6bbad')
      glass(q,0,2.254,1.065,11.276,3.555,8,teal)
      q.box('#476270',0,31.79,-18.017,3.614,2.726,12.386)
      q.box(silver,0,33.186,-18.017,3.784,.348,12.558)
    }
    at(scene,q,'West Kowloon Law Courts',anchor(id),v)
  }
}


// Prince Edward Road West. The truck bays, corner office and flagmast read
// from the turn; station names on traffic signs are not shop advertisements.
function firehouse(scene:T.Object3D){
  const m=new Module(),face='#ddd4ac'
  m.box(face,0,6.92,-8.513,21.055,14.5,15.064)
  m.box(face,0,6.05,-.85,21.55,12.2,.627)
  for(const s of sides)m.box(white,s*10.528,6.976,-7.93,.466,14.322,14.677)
  for(let i=0;i<5;i++){
    const x=(i-2)*3.841
    m.box('#772521',x,2.334,-.292,3.61,4.372,.576)
    for(let j=0;j<8;j++)m.box('#a33734',x-1.536+j*.443,2.376,.017,.362,4.146,.099)
    for(const s of sides)m.box('#573c3e',x+.606*s,2.546,.086,1.1,.654,.157)
    m.box('#b89c7b',x,4.546,.097,3.711,.134,.434)
    for(let j=0;j<2;j++){
      const y=6.433+j*3.289
      glass(m,x,y,-.403,3.058,2.041,3,'#484649')
      m.box(white,x,y-1.044,-.139,3.397,.146,.418)
      if((i+j)%3===1)m.box(silver,x+.85,y-.794,.104,.683,.539,.476)
    }
  }
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const y=2.449+j*3.265,z=-1.963-i*2.421
    m.box('#525455',-10.825,y,z,.163,1.88,1.513)
    for(const k of [-1,0,1])m.box('#a8a99a',-10.922,y+.48*k,z,.084,.084,1.487)
    m.box(white,-10.953,y-.944,z,.317,.115,1.728)
  }
  m.box('#b8ae97',0,14.25,-8.403,21.826,.242,15.565)
  m.pipe(silver,-8.444,16.203,-3.89,.106,6.329)
  m.box('#b62333',-7.469,18.471,-3.92,1.97,1.215,.066)
  at(scene,m,'Mong Kok Fire Station',anchor(746325649)+4.1,-12.151)
}

function hotel(scene:T.Object3D,art:Art){
  const m=new Module(),facade='#eee9df',tile='#b59e91',line='#44414a'
  const lobby=new T.MeshLambertMaterial({map:art.shop,emissive:'#473125'})
  const rooms=paint(160,224,c=>{
    const rand=seeded(1851)
    c.fillStyle='#283443';c.fillRect(0,0,160,224)
    for(let j=0;j<14;j++){
      const y=j*16
      c.fillStyle='#4b5260';c.fillRect(0,y+1,160,4)
      for(let i=0;i<10;i++){
        c.fillStyle=rand()<.11?'#938779':rand()<.29?'#4a5f6e':'#2d4258'
        c.fillRect(i*16+1,y+6,14,9)
        c.fillStyle='#7b8a96';c.fillRect(i*16+2,y+6,13,1)
        if(rand()<.62){c.fillStyle='#6e7479';c.fillRect(i*16+2,y+7,3,8)}
      }
    }
  })
  const glassWall=new T.MeshLambertMaterial({map:repeated(rooms,3.5,1)})
  m.box('#998e85',0,.035,-4.21,43.035,.364,13.16)
  m.box('#64616a',0,3.502,-6.414,40.9,7.78,10.32)
  m.box(facade,0,18.921,-6.668,39.078,23.899,8.938)
  m.box(white,0,31.115,-6.619,39.487,.465,9.419)
  m.box(glassWall,-.862,19.352,-2.11,36.494,22.286,.223)
  for(const s of sides){
    m.box(facade,s*19.308,19.175,-5.878,1.108,23.78,10.305)
    m.box(glassWall,s*19.879,19.369,-6.517,.172,22.48,6.975)
    for(let j=0;j<14;j++) {
      const y=9.097+j*1.568
      m.box('#535866',s*19.412,y,-.742,.63,.979,.104)
      m.box('#d7d6ca',s*19.428,y-.584,-.679,.862,.152,.207)
    }
    m.box('#b4b5ae',s*17.876,32.031,-6.441,3.414,2.012,8.896)
  }
  for(let i=-8;i<=8;i++){
    const x=i*2.25-.561
    m.box(facade,x,19.249,-1.715,.343,23.313,.838)
    m.box('#cac4b7',x,19.17,-1.293,.423,23.35,.134)
  }
  m.box(iron,0,7.94,-1.639,39.235,.331,1.246)
  m.box(white,0,8.116,-1.5,39.151,.24,1.426)
  m.box('#4d3c39',0,4.341,-1.057,40.818,.533,1.641)
  for(let i=-5;i<=5;i++){
    const x=i*3.631
    glass(m,x,6.024,-1.133,3.566,3.284,3,'#363945')
    m.box('#703c39',x+1.734,4.045,-.675,.239,7.356,.473)
    m.panel(lobby,x,2.049,-1.224,3.638,3.652)
    m.box('#a37956',x,1.383,-.857,3.474,.165,.522)
    m.box('#d29a6f',x,.733,-.864,3.497,.649,.499)
    for(const s of sides){
      m.box('#705144',x+s*1.592,2.078,-.623,.099,3.767,.113)
      m.box(light,x+s*1.39,3.737,-.476,.232,.19,.127)
    }
    if(i%3===0){
      m.box('#e1d9ce',x,2.365,-.692,1.884,1.514,.101)
      m.box('#9e3634',x,2.721,-.629,1.673,.681,.092)
    }
  }
  for(const x of [-12.49,-8.981]){
    m.box(gold,x,2.078,-.321,3.482,3.836,.406)
    glass(m,x,2.068,-.071,3.189,3.54,3,'#534b46')
    for(const s of sides)m.box(gold,x+.289*s,1.775,.164,.061,.923,.077)
  }
  // Two rounded canopy sections over the restaurant and hotel entrance.
  for(const [x,w,y] of [[6.668,26.621,4.514],[-11.435,9.911,4.142]]){
    const tint=x>0?facade:iron
    m.box(tint,x,y,-.669,w,1.143,2.741)
    for(const t of sides){
      m.pipe(tint,x+t*w*.5,y,-.674,2.727,1.154)
      if(x<0)m.pipe('#715948',x+t*(w/2-.492),2.126,.118,.217,3.832)
    }
    for(let k=-1;k<=1;k++)m.box(x<0?gold:'#d3c9bd',x,y+k*.204,.705,w,.059,.119)
    for(let i=1;i<w;i+=1.476)m.box(light,x-w/2+i,y-.608,.155,.613,.069,.191)
  }
  sign(m,'旺 角 維 景 酒 店','METROPARK HOTEL MONGKOK',-11.466,4.294,.801,9.573,1.294,'#ffdf96','#433a3d')
  // Two entrance menus and a brass handrail anchor the visible restaurant
  // frontage to the station. The restaurant itself is on the C floor.
  const menu=print(paint(192,144,c=>{
    c.fillStyle='#eee4c9';c.fillRect(0,0,192,144)
    c.fillStyle='#984435';c.fillRect(0,0,192,37)
    c.font='bold 24px sans-serif';c.fillStyle='#f6d9b0';c.fillText('雅 敍 閣',39,28)
    for(let i=0;i<3;i++){
      c.fillStyle=['#b57336','#bf9761','#955939'][i];c.beginPath();c.arc(36+61*i,78,24,0,2*pi);c.fill()
      c.fillStyle='#805144';c.fillRect(13+i*60,113,42,4);c.fillRect(13+i*60,123,31,3)
    }
  }))
  for(const j of [0,3])m.panel(menu,j*3.631,2.365,-.53,1.83,1.471)
  for(const x of [-1.64,7.91,14.715,19.488])m.pipe(gold,x,.933,.692,.048,1.423)
  m.box(gold,8.941,1.637,.692,21.18,.053,.067)
  m.box(tile,-17.325,3.619,-.42,1.386,6.832,1.27)
  m.box('#4d3d37',-17.287,3.474,.162,.99,5.783,.323)
  m.panel(print(label('M','','#dfc287','#4d3d37',156)),-17.29,5.357,.344,.836,.81)
  for(const [i,t] of [...'維景酒店'].entries())sign(m,t,'',-17.302,4.275-i*.818,.347,.698,.731,'#f8d993','#4d3d37')
  for(const side of sides){
    for(let i=0;i<3;i++){
      const z=-2.797-i*3.298
      m.box(line,20.51*side,3.898,z,.172,7.381,3.22)
      m.box('#364453',20.621*side,2.003,z,.121,3.122,2.891)
      m.box('#4f5964',20.621*side,5.82,z,.121,2.544,2.891)
      m.box(gold,20.711*side,3.945,z,.141,.267,3.297)
    }
    const signBoard=print(label('旺角維景酒店','METROPARK HOTEL MONGKOK','#eed495','#4b3535',691))
    m.panel(signBoard,20.783*side,4.47,-6.589,8.715,1.774,0,side*pi*.5)
  }
  sign(m,'雅 敍 閣','旺角維景酒店',15.29,4.592,.813,5.627,1.051,'#f6d796','#6e3b32')
  for(const u of [4.2,12.3,18.64]){
    m.box('#87604a',u,.572,.291,1.191,.758,.715)
    for(let i=0;i<5;i++){
      m.pipe(i%2?'#547246':'#739149',u-.438+i*.217,1.013,.281,.296,.415+i%3*.174)
      m.box(i%2?'#c86553':'#e7976b',u-.438+i*.217,1.247+i%3*.081,.367,.108,.117,.104)
    }
  }
  at(scene,m,'Metropark Hotel Mongkok',anchor(30658239)+1.309,-11.271)
}

function pioneer(scene:T.Object3D){
  const m=new Module(),facade=paint(224,288,c=>{
    c.fillStyle='#796070';c.fillRect(0,0,224,288)
    for(let i=0;i<14;i++)for(let j=0;j<18;j++){
      c.fillStyle=j<9?'#8d6068':'#664656';c.fillRect(i*16,j*16,15,6)
      c.fillStyle=j<9?'#50647e':'#413749';c.fillRect(i*16,j*16+7,15,9)
      if(j>6+2*Math.sin(i*.56)){
        c.fillStyle='rgba(54,49,64,.54)';c.fillRect(i*16,j*16,14,15)
        c.fillStyle='rgba(202,142,121,.43)';c.fillRect(i*16+3,j*16+6,9,5)
      }
      if(i===4||i===5){
        c.fillStyle=j<8?'#eac4a5':'#ba806f';c.fillRect(i*16,j*16,15,1)
      }
    }
  })
  const skin=new T.MeshLambertMaterial({map:facade})
  m.box(skin,0,26.634,0,38.562,54.24,13.605)
  m.box(skin,-7.22,27.562,2.739,17.439,56.043,12.044)
  m.box('#665860',0,54.227,1.168,35.699,.812,11.97)
  m.box('#943d41',.036,6.33,7.16,38.181,3.827,.582)
  m.finish(scene,'A21 · Pioneer Centre',-1161,-217.148,.026)
}

function tenements(scene:T.Object3D,art:Art){
  const rand=seeded(541)
  const awnings=['#bf5047','#c99659','#3a7772','#91514f','#365b73']
  const colors=['#c29e96','#d7c4aa','#9caca3','#cfbaa7','#b7b3ac','#a2a9b4']
  const products=[art.shop,art.mosaic,art.accessories].map(map=>new T.MeshLambertMaterial({map,emissive:'#473b2e'}))
  const skins=[windows('#b4afac','#55687c','#cab8a7'),windows('#a79d8b','#36545c','#d2bd9d')]
  // Gaps are retained at the ends and where streets return into the block.
  for(const [from,to,v] of [[12752,12794,-12.45],[12811,12861,-13.6],
    [13451,13486,-12],[13498,13536,-12.6],[13547,13635,-11.773],[13646,13721,-12.348],
    [13737,13781,-11.74],[13798,13888,-12.198],[13802,13868,18.427],[13936,13982,18.92],
    [13950,13971,-11.813],[13982,14019,-11.68],[14039,14067,19.26],
    [14090,14105,-12.21],[14110,14126,-13.67],[14098,14118,18.97]]){
    for(let s=from;s<to-6;){
      const w=Math.min(to-s,6.652+rand()*7.748),h=13+Math.floor(rand()*5)*2.389
      const m=new Module(),shade=colors[Math.floor(rand()*colors.length)]
      const broad=rand()>.68
      m.box(shade,0,h/2,-3.938,w-.146,h,6.083)
      m.box(skins[Number(broad)],0,2.42+h/2,-4.124,w-.431,h-4.386,6.937)
      for(const k of sides)m.box(shade,k*(w*.5-.243),h*.5+.88,-.566,.391,h-1.24,.923)
      for(let y=4.596;y<h+.32;y+=2.63){
        m.box(shade,0,y,-.516,w,.241,.698)
        if(rand()>.378){
          const u=(rand()-.5)*(w-3)
          m.box('#b2aea4',u,y+.635,-.285,1.015,.657,.762)
          m.box('#676766',u,y+.662,.104,.799,.417,.09)
          for(let j=-1;j<=1;j++)m.box(silver,u,y+.661+j*.139,.166,.758,.041,.064)
        }
      }
      m.box('#848785',0,h+.166,-3.975,w+.059,.304,7.81)
      m.box('#979087',w*.1,h+.867,-3.55,w*.539,1.297,3.96)
      for(const k of sides){
        const u=k*w*.244
        const awning=awnings[Math.floor(rand()*awnings.length)]
        m.panel(products[Math.floor(rand()*products.length)],u,2.062,-.784,w*.459,3.646)
        m.box(awning,u,3.335,-.04,w*.469,.142,1.739,.338)
        m.box(awning,u,3.043,.761,w*.477,.352,.112)
        m.box(light,u,3.053,.413,w*.382,.083,.215)
        m.box(iron,u,.519,-.57,w*.464,.532,.524)
        for(let j=0;j<5;j++)m.box(j%2===0?gold:shade,u+(j-2)*w*.084,.997,-.554,w*.071,.542,.41)
        for(let j=-1;j<=1;j++)m.box(silver,u+j*w*.219,1.829,-.259,.047,3.136,.096)
      }
      if(broad){
        m.box('#634942',w*.362,5.769,.397,.762,3.811,2.164)
        for(const k of sides){
          m.box('#d8c098',w*.362+k*.414,5.758,.497,.143,3.471,1.811)
          for(let j=0;j<3;j++)m.box('#a34a45',w*.362+k*.497,4.833+j*.981,.544,.088,.72,.778,0,0,.031*j)
        }
      }
      at(scene,m,'street bays',s+w/2,v)
      s+=w
    }
  }
}
export function streetFronts(scene:T.Object3D,art:Art){
  aqua(scene,art);hoiLai(scene);hoiTak(scene);school(scene);civic(scene);hotel(scene,art);firehouse(scene);pioneer(scene);tenements(scene,art)
  northernNathan(scene,art)
  return districtLife(scene,art)
}
