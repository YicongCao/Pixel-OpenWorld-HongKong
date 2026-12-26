import { Module, paint, print, seeded } from './art'
import type { Pose } from './road'
import { axis, beam, board, cream, face, glass, half, ink, iron, jade, light, navy,
  pi, red, sides, v3, white, zinc, type Frame, type MarketKit } from './wanMarketKit'
import { bag, car, carton, colors, crate, figures, flower, shirt } from './wanMarketGoods'
import { crossAxis, toyAxis } from './wanMarketLayout'
import type { StallKit } from './wanMarketStalls'

const stock=['#cfaa8d','#c8c0ae','#b9776e','#a1b1ac','#c8b193','#c8a49c','#a9bbb9',
  '#949998','#9db597','#b1a59d','#ddd1b5','#b7aca3']
const trims=['#614a4b','#5e5866','#593937','#477272','#866047','#695053','#3a5061']
const glints=['#465764','#274253','#41434d','#5c6e79','#738989','#49474b','#86a5a8']
export function conditioner(m:Module,x:number,y:number,z:number,i:number){
  const tint=i%2?'#d0caba':'#b5b9b4'
  m.box(iron,x,y-.228,z,.742,.069,.513)
  m.box(tint,x,y,z,.648,.405,.461)
  m.box('#777c80',x-.062,y,z+.229,.418,.316,.026)
  for(let j=-2;j<=2;j++)m.box('#c3c1b6',x-.062,y+j*.059,z+.251,.423,.021,.016)
  m.box(i%2?red:navy,x+.226,y+.106,z+.239,.113,.066,.015)
  for(const s of sides)m.box(iron,x+s*.275,y-.31,z-.035,.034,.326,.032,.64)
}
export function tenement(k:MarketKit,p:Pose,w:number,id:number,floors=5,base=4.04,painted=''){
  const rnd=seeded(id*28903+494)
  const shell=new Module(),units=new Module()
  const tint=painted||stock[id%stock.length],trim=trims[id%trims.length]
  const height=2.84+(id%4)*.081,top=base+height*floors
  const n=Math.max(1,Math.round(w/(1.95+.185*(id%4))))
  const depth=3.45+(id%5)*.31
  shell.box(tint,0,(base+top)*.5,-depth*.5,w,top-base,depth)
  shell.box(trim,0,base-.022,-.831,w+.047,.268,2.07)
  shell.box(cream,0,top,-depth*.5,w+.17,.214,depth+.31)
  shell.box(tint,0,top+.31,-.055,w,.635,.202)
  for(const s of sides){
    shell.box(trim,s*(w*.5-.089),(base+top)*.5,.074,.163,top-base,.209)
    if(id%3===1)shell.box(tint,s*(w*.5-.174),(base+top)*.5,.147,.193,top-base,.321)
  }
  for(let f=0;f<floors;f++){
    const bottom=base+height*f
    const ledge=(id+f)%4===1&&f<5&&w>4
    const tint2=id%3===0?'#d6d4c4':tint
    shell.box(tint2,0,bottom+.314,.057,w-.186,.558,.135)
    shell.box(trim,0,bottom+.662,.087,w-.052,.098,.202)
    if(ledge){
      shell.box(tint2,0,bottom+.159,.418,w,.155,.916)
      shell.box(iron,0,bottom+1.051,.846,w-.051,.048,.068)
      for(let x=.19-w/2;x<w/2;x+=.31)shell.box(iron,x,bottom+.637,.846,.027,.82,.027)
      for(let j=0;j<3;j++)units.box(colors[(j+id+f)%8],(j-1)*.592,
        bottom+.831,.882,.423,.52-.084*(j%2),.037)
    }
    for(let j=0;j<n;j++){
      const pitch=(w-.298)/n,x=(j-(n-1)/2)*pitch
      const width=pitch*((id%4===0)?.933:.834),h=1.56+(id%3)*.151,y=bottom+.754+h/2
      const metal=id%2?'#d4ccc1':'#acb6b3'
      const a=rnd()
      shell.box(ink,x,y,.082,width+.15,h+.134,.173)
      for(let i=0;i<3;i++){
        const x1=x+(i-1)*width/3,t=rnd()
        const color=t>.88&&a>.54?'!#ffd798':glints[Math.floor(rnd()*glints.length)]
        shell.box(color,x1,y,.168,width/3-.032,h-.022,.048)
        if(f<3&&t<.37)units.box('#899b93',x1,y+.115,.218,width/3-.1,1.01,.026,0,(j%2?.23:-.28))
        if(f<4&&t>.78)units.box('#edd0aa',x1,y+.14,.202,width/3-.094,h*.63,.013)
      }
      for(const s of sides){
        shell.box(metal,x+s*width*.5,y,.21,.048,h,.047)
        shell.box(metal,x,y+s*h*.5,.217,width+.088,.051,.052)
        shell.box(metal,x+s*width/6,y,.207,.052,h,.055)
      }
      shell.box(metal,x,y+h*.231,.221,width,.042,.049)
      shell.box(cream,x,bottom+.673,.183,width+.242,.117,.442)
      if(f<4&&a>.46)conditioner(units,x-width*.124,bottom+.39,.372,id+j)
      if(f<3&&a<.31){
        for(let d=-2;d<=2;d++)units.box(iron,x+d*width*.156,y,.298,.029,h,.036)
        for(const s of sides)units.box(iron,x,y+s*h*.324,.298,width,.038,.035)
      }
      if(f<3&&id%3===2)units.box(j%2?jade:'#5b7383',x,bottom+2.643,.362,width+.134,.094,.81,.216)
    }
  }
  const side=(id%2?1:-1)*(w/2-.194)
  units.pipe(id%3?zinc:'#805945',side,base+5.08,.321,.094,10.18)
  for(let f=0;f<4;f++)units.box(iron,side,base+.576+f*height,.321,.157,.046,.153)
  for(let i=0;i<2;i++)beam(units,v3(-w*.5,base+.572*i,.38),v3(w*.5,base+.224+.269*i,.38),ink,.023)
  k.place(shell,'residential windows '+id,p,'wall',49)
  k.place(units,'balcony fittings '+id,p,'wall',22).userData.trim=true
}

function shutter(m:Module,x:number,w:number,h:number,color:string) {
  m.box(color,x,3.412-h*.5,-.038,w,h,.089)
  for(let j=.051;j<h;j+=.121)m.box('#625d5f',x,3.412-j,.009,w,.015,.016)
  m.box(iron,x,3.412-h,.017,w,.064,.06)
}

export function streetUnit(k:MarketKit,p:Pose,w:number,id:number,title='',height=4.04) {
  const m=new Module(),rnd=seeded(id*414)
  const body=stock[id%stock.length],trim=trims[id%trims.length]
  const lift=id%4===1,goods=id%7
  const top=height-.25
  const halfW=w*.5
  m.box(iron,0,1.88,-1.66,w,3.42,.33)
  m.box('#8d8375',0,.153,-.625,w,.13,1.62)
  for(const s of sides){
    m.box(body,s*(halfW-.124),1.93,-.671,.246,3.83,1.674)
    m.box(trim,s*(halfW-.124),.488,.096,.283,.51,.165)
  }
  m.box(body,0,top-.158,-.67,w,.677,1.72)
  m.box(trim,0,3.184,-.114,w-.127,.184,.463)
  m.box(zinc,0,3.283,.047,w,.074,.442)
  if(title) board(m,face(title,'',trim,'#fee2a2',375),0,3.663,.207,Math.min(w-.271,3.62),.529)
  if(lift||goods===0){
    const grille=id%3===0
    const tint=grille?jade:navy
    m.box(tint,0,1.676,-.612,w-.386,2.87,.076)
    for(let j=1;j<w/.233;j++)m.box(iron,-halfW+.208+j*.19,1.67,-.556,.04,2.83,.081)
    for(let j=0;j<10;j++)m.box('#999590',0,.35+.28*j,-.511,w-.464,.038,.055)
    m.box('#6c7271',0,.306,-.168,w-.462,.184,.672)
    m.box(light,0,3.149,-.374,.884,.059,.211)
    if(w>3.2){
      m.box(zinc,-halfW+.413,1.778,-.09,.357,1.17,.22)
      for(let j=0;j<7;j++)m.box(iron,-halfW+.413,1.331+.145*j,.033,.253,.046,.016)
    }
  }else if(goods===1)shutter(m,0,w-.373,3.18,id%2?'#827c73':'#8c9695')
  else{
    for(let j=0;j<3;j++){
      const h=.741+.701*j
      m.box('#b2916f',0,h,-.943,w-.36,.063,.706)
      const n=Math.max(3,Math.floor((w-.39)/.456))
      for(let i=0;i<n;i++){
        const x=(i-(n-1)/2)*(w-.434)/n
        if(goods===2)bag(m,x,h+.039,-.76,i+j)
        else if(goods===3)shirt(m,x,h+.607,-.733,i+id+j)
        else if(goods===4)carton(m,x,h+.043,-.837,.366,.423,.451,['#915943','#bb9469','#c59a56'][j])
        else if(goods===5){
          m.pipe(colors[(i+j+id)%8],x,h+.224,-.771,.169,.393)
          m.pipe(cream,x,h+.436,-.771,.143,.049)
          m.pipe(white,x,h+.184,-.771,.174,.128)
        }else {
          const c=colors[Math.floor(rnd()*8)]
          m.box(c,x,h+.246,-.741,.381,.404,.326)
          m.box(cream,x,h+.246,-.571,.314,.231,.019)
          m.box(c,x,h+.259,-.554,.162,.124,.019)
        }
      }
    }
    m.box(light,0,2.813,-.61,w*.72,.063,.104)
    m.box(iron,0,.531,-.223,w-.424,.611,.42)
    m.box(glass,0,1.91,-.203,w-.431,2.32,.03)
    for(const s of sides)m.box(iron,s*w*.214,1.739,-.16,.063,2.733,.084)
    m.box(zinc,0,2.365,-.16,w-.401,.05,.086)
    if(w>3.2)flower(m,-halfW+.373,.231,.182,id)
    shutter(m,0,w-.328,.31+.071*(id%4),zinc)
  }
  if(id%3!==0&&!title){
    const tint=[jade,'#95503d','#cb8037','#2c6265','#96594a'][id%5]
    m.box(tint,0,3.176,.673,w-.068,.087,1.17,.308)
    m.box(tint,0,2.909,1.204,w-.06,.212,.058)
    for(const s of sides)m.box(iron,s*(halfW-.24),2.699,.65,.043,.045,1.19,-.401)
    m.box(cream,0,2.833,1.243,w-.063,.036,.021)
  }
  k.place(m,'shop recess '+id,p,'wall',36)
}

function toyWordmark(){
  return print(paint(512,186,c=>{
    c.fillStyle='#fff2d2';c.fillRect(0,0,512,186)
    c.fillStyle='#9e1825'
    c.textAlign='center';c.textBaseline='middle'
    c.font='900 105px "Kaiti TC","STKaiti","PingFang HK",serif'
    for(const [i,glyph] of [...'鴻興玩具'].entries())c.fillText(glyph,70+125*i,63,118)
    c.font='900 55px "Arial Rounded MT Bold",sans-serif'
    c.fillText('HUNG HING TOYS',256,148,482)
  }))
}

function hungHing(k:MarketKit,front:Pose){
  const wall=new Module(),faceplate=new Module(),trim='#b69885'
  const sign=toyWordmark()
  wall.box('#9f6650',0,.191,-1.64,5.49,.066,3.64)
  wall.box('#383133',0,1.9,-3.52,5.56,3.47,.19)
  wall.box(cream,0,3.52,-1.77,5.53,.182,3.72)
  wall.box(trim,0,3.962,-.368,5.54,.27,1.097)
  for(const s of sides){
    wall.box(trim,2.691*s,1.884,-1.785,.262,3.55,3.75)
    wall.box(zinc,2.542*s,1.652,.015,.1,2.906,.229)
    wall.box(zinc,.731*s,1.626,.017,.076,2.922,.164)
    wall.box('#3e3431',s*1.653,.514,-.257,1.74,.561,.699)
    wall.box(glass,s*1.646,1.766,.047,1.74,2.325,.019)
    wall.box(light,s*1.644,2.938,.122,1.732,.066,.111)
    wall.box(light,s*.785,3.342,-1.767,.116,.046,3.2)
    for(let shelf=0;shelf<5;shelf++){
      const y=.783+.414*shelf
      wall.box(zinc,s*1.644,y,-.372,1.742,.044,.814)
      wall.box(cream,s*1.644,y,.041,1.741,.019,.034)
      for(let j=0;j<4;j++){
        const x=s*(.988+j*.432),id=s>0?j+shelf:3+j+shelf
        const c=colors[id%8]
        if(shelf===0||shelf===3)car(wall,x,y+.037,-.147,id,1.065)
        else figures(wall,x,y+.027,-.148,id)
        wall.box(c,x,y+.176,-.516,.397,.284,.271)
        wall.box(cream,x,y+.224,-.376,.28,.09,.022)
        wall.box('#f5d067',x+.094,y+.047,-.008,.165,.066,.041)
      }
    }
    for(let shelf=0;shelf<6;shelf++){
      const y=.466+.439*shelf
      wall.box('#d29c68',s*2.174,y,-2.04,.596,.06,2.4)
      for(let i=0;i<6;i++)wall.box(colors[(i+shelf)%8],s*2.133,y+.195,-1.019-.388*i,.448,.34,.36)
    }
  }
  for(let j=0;j<6;j++){
    wall.box(zinc,0,.431+.427*j,-3.25,3.9,.051,.442)
    for(let l=0;l<9;l++)wall.box(colors[(j+l*3)%8],(l-4)*.419,.638+.427*j,-3.186,.389,.343,.316)
  }
  for(let x=-2;x<=2;x+=.49)wall.box('#825547',x,.231,-1.815,.013,.012,3.377)
  for(let j=0;j<3;j++)carton(wall,.999,.217+j*.339,.299,.469,.338,.434)
  wall.box('#a79881',0,3.129,.165,5.193,.124,.293)
  wall.box(light,0,3.056,.205,4.937,.053,.091)
  board(faceplate,sign,0,3.596,.118,3.441,.864,0,iron)
  for(const s of sides){
    faceplate.box('#eedbba',s*2.072,3.594,.113,.728,.879,.127)
    const h=5.874+s*.094
    beam(faceplate,v3(-2.108,h,.104),v3(-2.108,h-.263,3.354),ink,.066)
    faceplate.box(iron,-2.108,5.38,s*.963+2.044,.053,.758,.052)
    board(faceplate,sign,-2.108+s*.063,4.744,1.987,2.631,1.047,s*half,zinc)
  }
  faceplate.box('#715951',-2.108,4.737,.535,.262,1.12,.393)
  k.place(wall,'鴻興玩具 · display',front,'wall',30)
  k.place(faceplate,'鴻興玩具 · projecting lightbox',front,'wall',38)
}

function groceries(k:MarketKit,p:Pose){
  const m=new Module(),sign=new Module(),burgundy='#851b32'
  m.box('#84664b',0,.181,-1.116,7.85,.102,2.47)
  m.box('#eacaa1',0,1.889,-2.377,7.9,3.492,.184)
  for(let j=0;j<5;j++) {
    const base=.432+j*.431
    m.box('#ae8563',0,base,-2.11,2.97,.062,.395)
    for(let i=0;i<12;i++){
      const u=(i-5.5)*.238
      m.box(colors[(j*3+i)%8],u,base+.193,-2.076,.202,.283,.237)
      m.box('#ffe49c',u,base+.203,-1.949,.147,.124,.019)
    }
  }
  for(let j=0;j<3;j++)m.box(light,0,3.12,-2+j*.673,1.79,.066,.107)
  for(const s of sides)m.box(iron,s*.92,1.364,-1.089,.142,2.17,.331)
  for(const s of sides){
    m.box(burgundy,s*3.59,1.955,-.36,.709,3.498,.933)
    for(let j=0;j<4;j++){
      const y=.571+j*.56
      m.box('#c2a58a',s*2.099,y,-.892,2.177,.076,.677)
      for(let i=0;i<8;i++){
        const x=s*(1.19+i*.257)
        m.box(colors[(i+3*j)%8],x,y+.235,-.78,.202,.377,.335)
        m.box(cream,x,y+.225,-.602,.153,.125,.034)
        m.box('#fed862',x,y,-.548,.215,.078,.015)
      }
    }
    m.box(light,s*1.671,3.109,-.742,2.84,.07,.109)
    for(let j=0;j<4;j++)crate(m,s*2.646,.24+j*.168,.131,'#b52939',.582,.282)
    m.box(iron,s*2.646,.267,.131,.64,.087,.566)
  }
  const ds=print(paint(324,324,c=>{
    c.fillStyle=burgundy;c.fillRect(0,0,324,324)
    c.lineWidth=13;c.strokeStyle='#fa3144'
    c.beginPath();c.arc(162,135,121,0,2*pi);c.stroke()
    c.fillStyle='#fffce6';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 109px "Kaiti TC","STKaiti","PingFang HK",serif'
    c.fillText('大生',162,143,206)
    c.font='bold 32px Georgia,serif';c.fillText('DS GROCERIES',162,292,303)
  }))
  sign.box(burgundy,0,3.478,.052,7.729,1.092,.282)
  board(sign,ds,-2.819,3.478,.284,1.451,1.451,0,burgundy)
  board(sign,face('大生生活超市','DS GROCERIES',burgundy,white,578),.481,3.491,.189,4.22,.947,0,burgundy)
  k.place(m,'DS Groceries · shop floor',p,'wall',32)
  k.place(sign,'DS Groceries · fascia',p,'wall')
}

function ironPlate(k:MarketKit,p:Pose){
  const m=new Module(),wash='#caab90'
  m.box('#764739',0,2.924,.138,1.99,.452,.116)
  m.box('#764739',0,2.599,.138,.888,.24,.116)
  m.panel(face('CROSS STREET','',wash,'#472c2d',738),0,2.924,.202,1.898,.377)
  m.panel(face('街加交','',wash,'#472c2d',345),0,2.623,.202,.819,.289)
  for(const s of sides)m.box(ink,s*.893,2.93,.211,.034,.087,.019)
  k.place(m,'Cross Street · T-shaped plate',p,'low',24)
}

export function oldQuarter(k:MarketKit,shops:StallKit){
  const front=(u:number,s:number,d=5.16)=>axis(toyAxis,u,d*s,s===1?pi:0)
  const side=(u:number,s:number,d=4.85)=>axis(crossAxis,u,d*s,s===1?pi:0)
  const west=[5.06,9.81,12.07,14.29,16.53,19.01,23.95,29.53,35.94]
  const east=[5.02,15.64,18.33,20.79,23.13,30.44,35.88]
  for(const [s,widths] of [[1,west],[-1,east]] as const)for(let j=0;j<widths.length-1;j++){
    const w=widths[j+1]-widths[j],u=widths[j]+w*.5
    const i=s===1?j+1:j+11,p=front(u,s)
    tenement(k,p,w,i,w<3?4+j%2:8+j%4)
    if(s===1&&j===6)hungHing(k,p)
    else if(s===-1&&j===0){
      groceries(k,front(10.93,s))
      streetUnit(k,front(6.05,s),2.01,18)
    }else streetUnit(k,p,w,i,s===1?['瑞安閣','','','','','寰海軒','','富榮閣'][j]:['','','','','雅慧苑','兆威閣'][j])
  }
  const add=shops.stall
  const market=(u:number,s:number,w:number,kind:Parameters<typeof add>[2])=>add(front(u,s,3.255),w,kind)
  market(7.66,1,3.32,'umbrellas')
  market(11.31,1,3.37,'bags')
  market(15.48,1,3.31,'hats')
  market(20.946,1,3.68,'fashion')
  market(32.77,1,3.21,'toy')
  market(17.22,-1,3.04,'snacks')
  market(20.44,-1,3.04,'bags')
  market(24.11,-1,3.42,'toy')
  market(29.29,-1,3.11,'hats')
  market(33.31,-1,3.65,'flowers')

  // Each return terminates before the next street mouth. The T-shaped
  // street sign sits on a return, not over the centre of the pedestrian lane.
  for(const s of sides){
    for(const [u,w,id] of [[6.21,10.12,32],[26.66,8.78,34],[31.98,2.01,36],[43.79,6.72,38]]){
      if(s===1&&u>32)continue
      const p=side(u,s)
      tenement(k,p,w,id+s,6,4.04,s===-1&&u>30?'#b47d74':'')
      streetUnit(k,p,w,id+s)
    }
  }
  ironPlate(k,side(10.02,-1,4.58))
  for(const [u,s,w,kind] of [[4.3,-1,3.24,'fashion'],[8.47,1,3.61,'greens'],[23.86,1,3.01,'bags'],
    [27.44,1,3.11,'hats'],[30.97,1,3.31,'greens'],[25.27,-1,3.36,'fashion'],
    [29.62,-1,3.58,'fruit'],[40.87,-1,3.31,'snacks']] as const)add(side(u,s,3.13),w,kind)

  for(const s of sides){
    let u=45.69
    for(const [j,w] of [6.62,5.43,5.07,5.46,9.57,6.83,7.36].entries()){
      const i=j+48+s
      if(!(s>0&&j>=3)){
        const span=w
        const p=front(u+span*.5,s,s===1?4.87:5.63)
        tenement(k,p,span,i,j>3?9:5+j%2,4.04,j>=4?s>0?'#647586':'#9c998f':'')
        streetUnit(k,p,span,i)
      }
      u+=w
    }
  }
  for(const [u,s,w,kind] of [[48.02,-1,3.41,'fruit'],[48.21,1,3.44,'flowers'],[52.37,1,3.56,'bread'],
    [54.41,-1,3.94,'greens'],[58.78,1,3.34,'snacks'],[61.56,-1,3.41,'umbrellas']] as const)
    market(u,s,w,kind)

  const trolley=new Module()
  for(let j=0;j<4;j++)crate(trolley,0,.28+.29*j,0,j%2?jade:red,.629)
  trolley.box(iron,0,.264,0,.71,.09,.53)
  for(const s of sides)trolley.pipe(ink,s*.28,.232,.199,.142,.119,half)
  k.place(trolley,'delivery boxes',front(23.51,1,3.73),'low',22)

  // Independent shutter on the deep retail bay. No invented trading hours
  // are used as routing conditions.
  const door=new Module()
  for(let j=0;j<20;j++)door.box(j%3?'#999c91':'#838780',0,-.068-j*.141,.287,5.013,.132,.041)
  door.box(iron,0,-2.81,.287,5.039,.081,.067)
  const cover=k.place(door,'鴻興玩具 · shutter',front(26.74,1),'low',32)
  cover.userData.lift=3.039
  return (f:Frame)=>{
    const closed=1-Math.min(1,Math.max(0,Math.min((f.hour-9.7)*9,(20.21-f.hour)*9)))
    cover.visible&&=closed>.01
    cover.position.y=3.039
    cover.scale.y=Math.max(.006,closed)
  }
}
