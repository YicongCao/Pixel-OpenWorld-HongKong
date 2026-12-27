import {carton,crate,produce} from './wanMarketGoods'
import {type Block,type Use,ivory,zinc,iron,dark,sides,teal} from './lockhartFacade'

const brass='#bf9458',red='#ae3435',shadow='#291f29'
const wood=['#683d2b','#bc8853','#784b37','#cda975','#945737','#c0ad85','#6a5042']
const glaze=['#dac7a3','#496976','#e1dada','#b4a49d','#97a392','#a2aaa8','#a56959','#4a3c3c']

// Each shop shares its true depth with the sidewalk and delivery animation.
// Place immovable goods behind the jambs, including the freestanding racks.
function joinery(b:Block,x:number,w:number,use:Use){
  const {kit:m,trim,f,p}=b
  if(use==='doors'){
    const n=Math.max(2,Math.floor(w/1.04))
    for(let k=0;k<n;k++){
      const a=x-w*.447+(k+.5)*w*.894/n,d=w*.89/n
      m.box(iron,a,1.548,-1.301,d,2.579,.117,0,-.29)
      m.box(wood[(p.id+k)%7],a,1.534,-1.22,d-.091,2.468,.074,0,-.29)
      for(let j=0;j<5;j++)m.box('#563a30',a,1.755+j*.184,-1.169,d-.138,.034,.017,0,-.29)
      m.box(brass,a+d*.311,1.389,-1.014,.053,.573,.107)
    }
    return
  }
  if(use==='warehouse'){
    trim.box(f.oak,x,1.661,-3.086,w-.182,2.759,.217)
    for(let j=0;j<4;j++){
      trim.box(iron,x,.305+j*.653,-2.662,w-.315,.066,.723)
      for(let i=0;i<6;i++){
        const d=w*(.72-.031*i)
        m.box(wood[(i+j)%7],x,.375+j*.653+i*.088,-2.591,d,.083,.493)
      }
    }
    for(const s of sides){
      m.box('#545153',x+s*(w*.5-.294),1.326,-1.468,.382,2.179,1.741)
      for(let j=0;j<8;j++){
        const z=-2.086+j*.198
        m.box(wood[(j+p.id)%7],x+s*(w*.5-.541),1.507,z,.243,2.332-.088*(j%3),.157,0,0,.073*s)
      }
    }
    return
  }
  const n=Math.floor(w/.42)
  for(let j=0;j<n;j++){
    const a=x+(j+.5-n/2)*.392,d=1.234+(j%3)*.245
    m.box(wood[(j+2*p.id)%7],a,d*.5+.283,-.698,.341,d,.16,-.173)
    m.box(ivory,a,.672,-.452,.167,.091,.095)
  }
  m.box(iron,x,.287,-.611,w-.285,.139,.82)
  for(const y of [.41,.738])m.box(zinc,x,y,-.326,w-.308,.051,.076)
  for(let j=0;j<6;j++)carton(m,x+(j%3-1)*.612,.222+Math.floor(j/3)*.386,-1.659,.588,.368,.46)
}

function gallery(b:Block,x:number,w:number,use:Use){
  const {kit:m,trim,p,f}=b
  if(use==='tiles'){
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const u=x+w*(i-2)*.173
      m.box(glaze[(j*3+i+p.id)%8],u,1.003+j*.59,-1.46,w*.17,.564,.051)
      m.box('#eadcc9',u+w*.052,.792+j*.59,-1.421,w*.043,.073,.022)
    }
    for(let j=0;j<5;j++){
      const a=x+w*.159*(j-2)
      m.box(iron,a,.548,-.66,w*.165,.741,.089,-.411)
      m.box(glaze[(j+p.id)%8],a,.583,-.61,w*.144,.613,.051,-.411)
    }
  }else if(use==='lamps'){
    const n=Math.round(w/.773)
    for(let j=0;j<n;j++){
      const a=x+(j+.5-n*.5)*w*.86/n,d=.451+.063*(j*3%7),z=-.925-.51*(j%2)
      m.pipe(iron,a,3.129-d/2,z,.034,d)
      m.pipe(j%2?brass:teal,a,3.107-d,z,.338,.176)
      for(let h=0;h<3;h++)m.pipe(f.workshop,a,2.946-d-.115*h,z,.434-.073*h,.129)
      m.box(wood[j%7],a,.646,z,.43,.872,.462)
      m.pipe(brass,a,1.324,z,.064,.511)
      m.pipe(f.workshop,a,1.583,z,.36,.229)
    }
  }else{
    const n=Math.max(2,Math.floor(w/1.361))
    for(let i=0;i<n;i++){
      const a=x+(i+.5-n*.5)*w*.87/n
      trim.box(glaze[(p.id+i+1)%8],a,1.661,-1.49,w*.853/n,2.85,.218)
      if(use==='baths'){
        trim.box('#c9beaa',a,2.107,-1.362,w*.677/n,1.218,.081)
        m.box('#67888e',a,2.115,-1.3,w*.636/n,1.121,.053)
        m.box(f.workshop,a,2.728,-1.319,w*.629/n,.054,.076)
        m.box('#7c5541',a,.646,-1.023,w*.774/n,.791,.68)
        m.box(ivory,a,1.035,-1.009,w*.812/n,.083,.71)
        m.pipe(ivory,a,1.152,-.897,.44,.168)
        m.pipe('#9aacae',a,1.234,-.903,.367,.016)
        m.pipe(zinc,a,1.225,-1.191,.074,.317)
        m.box(zinc,a,1.392,-1.096,.07,.053,.237)
      }else{
        for(let j=0;j<4;j++){
          const h=.672+j*.549
          m.box(iron,a,h,-1.158,w*.78/n,.066,.464)
          for(let k=-1;k<=1;k++){
            m.box(k===0?brass:zinc,a+k*.305,h+.129,-1.061,.131,.205,.111)
            m.box(ivory,a+k*.305,h+.222,-.962,.054,.05,.235)
          }
        }
      }
    }
  }
  m.panel(f.glass,x,1.696,-.236,w-.289,2.91)
  for(const s of sides)trim.box(iron,x+s*w*.271,1.64,-.213,.073,2.863,.067)
  trim.box('#d0bc8d',x,1.494,-.162,w-.311,.039,.027)
  trim.box(iron,x,.341,-.191,w-.241,.237,.177)
}

function kitchen(b:Block,x:number,w:number,takeaway:boolean){
  const {kit:m,trim,f}=b
  trim.box('#986348',x,1.503,-3.06,w-.183,2.624,.197)
  for(let i=0;i<7;i++){
    const u=x+(i-3)*w*.122
    for(let j=0;j<3;j++){
      const y=1.124+j*.51
      m.box(iron,u,y,-2.747,w*.123,.071,.49)
      m.pipe(j===2?zinc:i%2?'#dfb04a':red,u,y+.211,-2.644,.199,.357)
      m.pipe(ivory,u,y+.397,-2.644,.208,.046)
    }
  }
  const z=takeaway?-1.964:-1.097
  trim.box('#964233',x,.664,z,w-.366,.929,.698)
  m.box(ivory,x,1.161,z,w-.273,.082,.737)
  m.box(brass,x,.991,z+.36,w-.354,.048,.035)
  for(let i=0;i<5;i++){
    const u=x+w*.155*(i-2)
    m.box(i%2?ivory:'#ffe5ae',u,2.674,-.159,w*.151,.547,.116)
    // Hand-drawn shapes in relief: a dark rim, a bowl and garnish.
    m.pipe(ink,u,2.659,-.091,.42,.073,Math.PI/2)
    m.pipe(i%2?'#e7b154':'#c44824',u,2.659,-.047,.36,.044,Math.PI/2)
    for(let j=0;j<3;j++)m.box(j===0?'#6b8a39':'#fcde91',u+(j-1)*.09,2.678+j%2*.05,-.01,.081,.082,.04,0,0,.534*j)
  }
  for(const s of sides){
    const u=x+(w*.5-.628)*s
    m.pipe(ink,u,2.679,-1.082,.052,.984)
    m.pipe(red,u,2.157,-1.082,.479,.542)
    for(const y of [1.881,2.431])m.pipe(brass,u,y,-1.082,.39,.052)
    m.pipe(f.canteen,u,1.918,-1.082,.463,.046)
    for(let j=0;j<4;j++)m.pipe(ivory,u,1.257+j*.063,z+.086,.338,.085)
  }
  if(takeaway){
    // Upright menu holder bolts to the jamb. The runner and the paper
    // bags share the centre of the opening, in front of the counter.
    const a=x-w/2+.584
    m.box(ink,a,1.316,-.212,.781,1.822,.11)
    m.box(ivory,a,1.316,-.141,.716,1.731,.054)
    for(let row=0;row<4;row++)for(const s of sides){
      const u=a+.17*s,y=.739+row*.401
      m.box('#d7b78b',u,y,-.106,.311,.339,.023)
      m.pipe(s>0?red:brass,u,y+.039,-.079,.219,.045,Math.PI/2)
      m.box(ink,u,y-.112,-.084,.194,.03,.031)
    }
    for(const s of sides)m.box(iron,a+.272*s,.337,-.187,.037,.315,.071)
    return
  }
  for(const s of sides){
    m.pipe(iron,x+s*.729,.52,-.286,.094,.613)
    m.pipe(teal,x+s*.729,.817,-.286,.448,.095)
    m.pipe(iron,x+s*.729,.29,-.286,.321,.071)
  }
}

const ink='#34343d'
function dispensary({kit:m,f}:Block,x:number,w:number){
  for(const s of sides){
    const a=x+s*w*.308
    m.box('#a4886b',a,1.618,-.776,w*.327,2.824,.812)
    for(let j=0;j<6;j++){
      const y=.456+.424*j
      m.box(ivory,a,y,-.449,w*.326,.083,.581)
      m.box(f.lamps,a,y-.035,-.157,w*.314,.062,.047)
      for(let i=-2;i<=2;i++){
        const u=a+i*w*.053
        m.box([red,ivory,'#347378','#7f7492',brass][(j+4*i+10)%5],u,y+.218,-.336,w*.051,.318,.202)
        m.box(ivory,u,y+.243,-.226,w*.036,.121,.045)
      }
    }
  }
  m.box('#c19e76',x,1.578,-2.852,w-.221,2.762,.381)
  for(let j=0;j<6;j++)m.box(f.lamps,x,.46+j*.431,-2.601,w-.248,.079,.08)
}

function grocery(b:Block,x:number,w:number){
  const {trim,kit:m,f}=b
  const n=Math.floor((w-.431)/.689)
  for(let j=0;j<3;j++){
    const y=.691+j*.681
    trim.box('#646061',x,y,-1.593,w-.361,.098,.611)
    m.box(f.lamps,x,y-.074,-1.312,w-.433,.033,.057)
    for(let i=0;i<n;i++)carton(m,x+(i+.5-n/2)*.669,y+.046,-1.527,.584,.446,.413,
      [teal,brass,red,'#42516c'][i%4])
  }
  for(let i=0;i<Math.min(n,4);i++){
    const u=x+(i+.5-Math.min(n,4)*.5)*.679
    crate(m,u,.239,-.297,teal,.629,.35,.442)
    produce(m,u,.601,-.297,i,false)
  }
}

// Narrow lift entrances at Pak Ling Building and the raised residential
// stair and property display at 451–453. Only verified building names.
function entrance(b:Block,x:number,w:number,use:Use){
  const {p,trim,kit:m,f}=b
  const stairs=use==='lobby',plaque=p.name==='駱克大樓'?f.lock:p.name==='百玲大廈'?f.pak:null
  const finish=stairs?'#59403a':'#bda687'
  trim.box(finish,x,3.58,.011,w-.127,1.231,.188)
  if(plaque)m.panel(plaque,x,3.554,.116,Math.min(3.482,w-.396),.918)
  const gap=stairs?w*.227:0
  if(stairs){
    for(let j=0;j<8;j++)m.box('#bb9b75',x+gap,.262+j*.161,-.909-j*.293,w*.451,.178,.29)
    trim.box(iron,x-gap,1.557,-.196,w*.408,2.606,.247)
    for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      const a=x-gap+(i-1.5)*w*.09,y=.613+j*.445
      m.box(ivory,a,y,-.061,w*.082,.407,.069)
      m.box(glaze[(j*2+i)%8],a,y+.041,-.029,w*.068,.241,.024)
      m.box(j%2?red:iron,a,y-.123,-.016,w*.05,.041,.013)
    }
  }else{
    for(const s of sides){
      const u=x+w*.18*s
      trim.box('#617276',u,1.443,-2.699,w*.358,2.367,.214)
      m.box(zinc,u,2.447,-2.544,w*.352,.274,.093)
      m.box(ink,u,1.27,-2.546,w*.34,.074,.097)
      m.box(f.oak,x+s*(w/2-.19),1.542,-1.587,.112,2.771,2.855)
    }
    m.box(f.lamps,x,2.674,-2.543,.439,.084,.113)
    m.box(dark,x+w*.374,1.319,-.246,.243,.714,.101)
    for(let j=0;j<5;j++)m.box('#d4ceba',x+w*.374,1.113+j*.106,-.181,.158,.033,.051)
  }
  trim.box(f.lamps,x,2.948,-1.621,w*.357,.057,.343)
  if(use==='meeting'){
    trim.box('#864a39',x,.2,-1.167,w*.71,.018,2.268)
    m.box(f.lamps,x,.505,-2.455,w*.643,.048,.103)
  }
  m.box(f.lamps,x,2.939,.052,w*.832,.053,.068)
  if(!plaque){
    for(let i=-2;i<=2;i++){
      m.box(iron,x+i*w*.171,3.561,.12,w*.123,.574,.071)
      for(let j=-1;j<=1;j++)m.box('#beae8f',x+i*w*.171,3.57+.155*j,.171,w*.107,.069,.044)
    }
  }
  if(!stairs)for(const s of sides){
    m.box(f.lamps,x+s*(w/2-.292),1.59,-.163,.071,2.472,.088)
    trim.box(finish,x+s*(w/2-.303),1.59,-.254,.185,2.643,.142)
  }
}

function hood(b:Block,x:number,w:number,use:Use,i:number){
  const {p,kit:m,trim,f}=b
  const deep=use==='meeting'||use==='takeaway'||use==='warehouse'
  const shade=use==='warehouse'||use==='panels'||use==='tiles'?f.workshop:
    use==='takeaway'||use==='diner'?f.canteen:f.lamps
  const tone=['#465056','#bc4d37','#336456','#733c35','#a77c49','#526276'][(p.id+i)%6]
  const z=deep?1.997:1.08+(p.id+i)%3*.262
  const fabric=use==='diner'||use==='grocery'||use==='takeaway'
  const tilt=fabric?.202:.049,y=fabric?3.675:3.733
  if(fabric){
    const n=Math.ceil(w/.39)
    for(let k=0;k<n;k++)m.box(k%3===1?'#e8ccb1':tone,x+w*((k+.5)/n-.5),y-.102,.46*z,
      w/n+.005,.081,z+.256,tilt)
    m.box(tone,x,y-.112-z*.099,z-.031,w-.021,.222,.119)
    m.box(shade,x,y-.232-z*.099,z-.034,w-.174,.046,.086)
  }else{
    trim.box(tone,x,y,z*.465,w-.023,.183,z+.215,tilt)
    m.box(zinc,x,y+.047-z*.024,z-.011,w-.012,.06,.124)
    m.box(shade,x,y-.079-z*.024,z+.041,w-.237,.066,.044)
    for(let j=0;j<4;j++)m.box(iron,x,y-.098,z*j*.238,w-.042,.053,.047)
  }
  for(const s of sides){
    const a=x+s*(w/2-.195)
    m.box(iron,a,y+.239,z*.425,.063,.063,Math.hypot(z*.807,.546),.546/z)
    m.box(iron,a,3.254,.012,.083,.761,.064)
    m.box(iron,a,3.693,.063,.168,.168,.128)
  }
  trim.box(shade,x,y-.244,z*.443,w*.791,.056,.071)
  trim.box(shade,x,2.953,-1.822,w*.629,.062,.198)
}

export function shopRow(b:Block){
  const {mass,trim,kit:m,p}=b
  const count=p.units.length,w=p.width/count
  mass.box('#947d62',0,-.044,-1.624,p.width-.034,.494,3.283)
  mass.box(p.trim,0,3.796,-1.573,p.width-.013,.932,3.198)
  for(let j=0;j<=count;j++){
    const x=(j-.5*count)*(p.width-.248)/count
    mass.box(p.wall,x,1.847,-1.59,.238,3.389,3.257)
    trim.box(iron,x,.505,-1.52,.246,.562,3.273)
  }
  p.units.forEach((use,j)=>{
    const x=(j+.5-count/2)*w
    trim.box(use==='grille'?zinc:shadow,x,1.789,-3.219,w-.169,3.281,.184)
    if(use==='grille'){
      trim.box('#697b7d',x,1.694,-.235,w-.24,2.937,.167)
      for(let i=0;i<23;i++)m.box('#a1acac',x,.317+.122*i,-.141,w-.282,.025,.053)
      m.box(ink,x,.297,-.17,w-.225,.141,.144)
      return
    }
    const warm=use==='diner'||use==='meeting'||use==='takeaway'||use==='warehouse'
    m.panel(b.f.spill,x,.226,warm?1.036:.426,w*1.175,warm?5.276:4.112,-Math.PI/2)
    if(use!=='lobby'&&use!=='lift')hood(b,x,w-.147,use,j)
    if(use==='warehouse'||use==='panels'||use==='doors')joinery(b,x,w,use)
    else if(use==='takeaway'||use==='diner')kitchen(b,x,w,use==='takeaway')
    else if(use==='grocery')grocery(b,x,w)
    else if(use==='chemist')dispensary(b,x,w)
    else if(use==='lobby'||use==='lift'||use==='meeting')entrance(b,x,w,use)
    else gallery(b,x,w,use)
  })
}


// Small services between adjacent street numbers. The deep delivery
// passage gets its own gate and boxes, kept behind the pavement datum.
export function alley(b:Block,gap:number,side:number){
  const {mass,trim,kit:m,p,f}=b
  const x=side*(p.width+gap)/2,d=gap>1.8?4.16:2.371
  mass.box('#675952',x,-.019,-d*.5,gap+.122,.449,d+.037)
  mass.box('#343640',x,4.386,-d,gap+.213,8.812,.327)
  trim.box('#555754',x,1.574,-d+.214,gap+.059,2.765,.13)
  for(let j=0;j<10;j++)m.box('#343536',x,1.421+j*.138,-d+.311,gap+.029,.091,.17)
  trim.box('#665044',x,3.082,-d+.285,gap,.288,.782)
  trim.box(f.lamps,x,2.946,-d+.589,gap*.685,.074,.133)
  if(gap>1.18){
    const edge=x-side*(gap/2-.589)
    for(let j=0;j<3;j++)carton(m,edge,.21+j*.36,-.934,.659,.35,.524)
    for(let i=0;i<3;i++)m.box(iron,x,3.717,-1.803+i*.339,gap,.078,.086)
    if(gap<2)return
    const bin=x+side*(gap/2-.768)
    m.box(teal,bin,.827,-1.608,.94,1.085,1.048)
    m.box('#193d40',bin,1.416,-1.604,1.042,.121,1.162)
    m.box(ivory,bin,1.054,-1.061,.548,.233,.066)
    for(const s of sides)m.pipe(iron,bin+.387*s,.343,-1.483,.237,.084,0,Math.PI/2)
  }
}
