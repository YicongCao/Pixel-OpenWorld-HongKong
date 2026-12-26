import * as T from 'three'
import { type Art, Module, label, paint, print, seeded } from './art'
import { finish, frontGlass, gradient } from './facade'
import { roundel } from './railModels'
import { mokE2 } from './mongKokLayout'

const pi=Math.PI,half=pi/2,iron='#393943', silver='#b7b8ab',ivory='#e1d7be', glow='!#fff0c3'
const sides=[-1,1]
const trainers=['#e76b57','#549cc1','#f5cf67','#a885ae','#68a3a2','#d2d8c9']

// Heel counter, contrasting outsole and laced instep, all in local shop space.
export function trainer(m:Module,x:number,y:number,z:number,i:number,k=1) {
  m.box('#f3eee1',x,y+.024*k,z,.377*k,.047*k,.141*k,0,0,-.016)
  m.box(trainers[i%6],x,y+.086*k,z,.351*k,.091*k,.136*k,0,0,.09)
  m.box(iron,x+.114*k,y+.15*k,z,.107*k,.046*k,.104*k)
  m.box(ivory,x-.005*k,y+.146*k,z,.09*k,.029*k,.14*k,0,0,.31)
}

function signage() {
  const nb=print(paint(512,112,c=>{
    c.fillStyle='#fcfdf4'; c.transform(1,0,-.53,1,59,0)
    c.font='italic 900 120px Arial Black, sans-serif'
    c.fillText('NB',3,100,179)
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<6;i++)c.fillRect(-8,15+i*15,112-i*11,5)
    c.resetTransform(); c.globalCompositeOperation='source-over'
    c.font='900 86px Arial, sans-serif'; c.fillText('1906',235,99,242)
  }))
  const lung=print(paint(512,128,c=>{
    c.fillStyle='#5a4694'; c.fillRect(0,0,512,128)
    c.strokeStyle='#d8dbff'; c.lineWidth=2
    for(let i=0;i<20;i++) for(const y of [9,107]){
      c.strokeRect(11+25*i,y,8,11)
      c.fillStyle='#dbc9be'; c.fillRect(13+25*i,y-3,4,3)
    }
    c.save();c.transform(1,0,-.36,1,93,0)
    c.fillStyle='#f7e9d8';c.fillRect(0,35,81,61)
    c.fillStyle='#ce283c';c.fillRect(3,38,75,55)
    c.fillStyle='#194484';c.fillRect(20,38,13,42);c.fillRect(23,69,33,11)
    c.fillRect(43,34,15,58);c.fillRect(52,34,36,13);c.fillRect(52,53,28,9)
    c.restore()
    c.fillStyle='#fff0d0';c.font='bold 50px "PingFang HK", sans-serif'
    c.fillText('龍豐',169,77)
    c.font='bold 57px Arial';c.fillText('Mall',280,84)
    c.font='bold 15px Arial';c.fillText('L U N G   F U N G',173,97,102)
  }))
  const cmb=print(paint(384,160,c=>{
    c.fillStyle='#bc2131'; c.beginPath();c.arc(192,51,45,0,pi*2);c.fill()
    c.strokeStyle='#f9ecd9'; c.lineWidth=8;c.beginPath();c.moveTo(158,66);c.lineTo(174,30)
    c.lineTo(192,67);c.lineTo(210,30);c.lineTo(226,66);c.closePath();c.stroke()
    c.fillStyle='#322a28'; c.textAlign='center';c.font='bold 29px "PingFang HK", sans-serif'
    c.fillText('招商永隆銀行中心',192,129)
    c.font='bold 15px Arial'; c.fillText('CMB WING LUNG BANK CENTRE',192,150)
  }))
  const pc=print(label('旺 角 電 腦 中 心','MONGKOK COMPUTER CENTRE','#e9ecfc','#242431',520))
  const ck=print(paint(402,112,c=>{
    c.fillStyle='#db212b';c.fillRect(0,0,402,112)
    c.fillStyle='#ff891a';c.fillRect(0,101,402,11)
    c.fillStyle='#fffdfa';c.font='900 70px Arial';c.fillText('CIRCLE',13,79,263)
    c.beginPath(); c.arc(337,52,44,0,pi*2);c.fill()
    c.fillStyle='#db212b'; c.font='900 82px Arial';c.fillText('K',309,82)
  }))
  const ad=print(paint(384,126,c=>{
    c.fillStyle='#22242a';c.fillRect(0,0,384,126)
    c.fillStyle='#f9f9ee';c.save();c.translate(76,94)
    for(let i=0;i<3;i++){c.save();c.translate(44*i-13,35);c.rotate(-.576)
      c.fillRect(0,-64-i*33,26,102+i*27);c.restore()}
    c.restore(); c.fillStyle='#22242a';c.fillRect(0,86,384,40)
    c.fillStyle='#fff8ef';c.font='bold 59px Arial';c.fillText('adidas',182,86)
  }))
  const broad=print(paint(568,94,c=>{
    c.fillStyle='#1c1d24';c.fillRect(0,0,568,94)
    c.fillStyle='#32d8ec';c.font='bold 54px "PingFang HK",sans-serif';c.fillText('百老滙',10,64)
    c.fillRect(177,19,46,51);c.fillStyle='#1c1d24';c.font='bold 43px Arial';c.fillText('B',185,60)
    c.fillStyle='#32d8ec';c.font='bold 54px Arial';c.fillText('BROADWAY',238,67,321)
  }))
  const fortress=print(paint(464,103,c=>{
    c.fillStyle='#fff8ef';c.fillRect(0,0,464,103)
    c.fillStyle='#f46226';c.font='bold 61px "PingFang HK",sans-serif';c.fillText('豐澤',6,71)
    c.fillStyle='#133ba4';c.fillRect(135,3,326,97)
    c.fillStyle='#fcfbea';c.font='italic 900 59px Arial';c.fillText('FORTRESS',143,72,312)
  }))
  const asics=print(paint(342,119,c=>{
    c.fillStyle='#202941';c.fillRect(0,0,342,119)
    c.fillStyle='#f9f9eb';c.font='italic 900 101px Arial';c.fillText('asics',43,94)
    c.strokeStyle='#f9f9eb';c.lineWidth=9;c.beginPath();c.moveTo(24,16);c.bezierCurveTo(122,-5,150,71,51,93);c.stroke()
  }))
  const watsons=print(paint(482,116,c=>{
    c.fillStyle='#2aa6aa';c.fillRect(0,0,482,116)
    c.fillStyle='#f49359';c.fillRect(0,105,482,11)
    c.fillStyle='#fffbf5';c.font='italic bold 64px Arial';c.fillText('Watsons',9,77,237)
    c.font='bold 54px "PingFang HK",sans-serif';c.fillText('屈臣氏',268,74)
  }))
  return {nb,lung,cmb,pc,ck,ad,broad,fortress,asics,watsons,bank:print(label('銀行中心廣場','Bank Centre Mall','#fff5da','#443c34'))}
}
type Brand=keyof ReturnType<typeof signage>
const foil=['#76c4ad','#db793e','#be4261','#3481a7','#e8cf68','#eeefe4','#b34136','#799595']

// A deep illuminated back wall is cheap even across dozens of independent bays.
// The edge, counter, window head, door and goods facing the player retain depth.
function goods(seed:number,tech:boolean) {
  return print(paint(192,128,c=>{
    const rand=seeded(seed)
    c.fillStyle=tech?'#242732':'#c3b6a3';c.fillRect(0,0,192,128)
    for(let i=0;i<5;i++){
      const y=i*25
      for(let x=0;x<190;){
        const w=tech?32:4+Math.floor(rand()*11),h=tech?18:11+Math.floor(rand()*11)
        c.fillStyle=foil[Math.floor(rand()*8)];c.fillRect(x,y+23-h,w-1,h)
        c.fillStyle=tech?'#446a94':'#ffead5';c.fillRect(x+1,y+24-h,w-3,tech?14:3)
        c.fillStyle=tech?'#293d78':'#fff7e6';c.fillRect(x+1,y+19,w-3,2)
        c.fillStyle='#30293a85';c.fillRect(x,y+22,w,2)
        x+=w
      }
      c.fillStyle='#f7e8c2';c.fillRect(0,y+24,192,2)
    }
  }))
}

function monitor(){
  return print(paint(245,142,c=>{
    c.fillStyle='#363a75';c.fillRect(0,0,245,142)
    for(let i=0;i<9;i++){
      c.fillStyle=['#39a5c6','#30518f','#51cbc0','#c8b4db','#bf618f'][i%5]
      c.beginPath();c.moveTo(i*42-95,142);c.lineTo(i*37+44,12);c.lineTo(i*54+92,139);c.closePath();c.fill()
    }
    c.fillStyle='#f1dacd';c.beginPath();c.arc(57,36,18,0,pi*2);c.fill()
    c.fillStyle='#111f42';c.fillRect(0,127,245,15)
    for(let i=0;i<7;i++){c.fillStyle=i%2?'#57e4d2':'#d0caee';c.fillRect(5+15*i,130,9,9)}
  }))
}

function poster(seed:number) {
  const rand=seeded(seed)
  return print(paint(144,224,c=>{
    c.fillStyle=['#cf8568','#5e91a6','#b98d8a','#565486'][seed%4];c.fillRect(0,0,144,224)
    for(let i=0;i<23;i++) {
      c.fillStyle=i%2?'#fae7b42d':'#20134222'
      c.fillRect(rand()*144,rand()*224,4+rand()*78,rand()*6)
    }
    c.save();c.translate(66,115);c.rotate(-.55)
    c.fillStyle='#28293b';c.fillRect(-37,-23,92,39)
    c.fillStyle=foil[seed%7];c.fillRect(-54,-11,111,34)
    c.fillStyle='#ffefce';c.fillRect(-62,17,124,10)
    for(let j=0;j<5;j++)c.fillRect(5-8*j,-18,4,17)
    c.restore()
    c.fillStyle='#ffeac9';c.font='bold 18px Arial';c.fillText('35   36   37   38',9,207)
  }))
}

function entrance(scene:T.Object3D) {
  const m=new Module(),steel='#596271'
  const exit=print(label('E₂','','#f3f6ed','#203347',128))
  const arrow=print(label('旺角站','Mong Kok Station','#fff3ce','#243149'))
  const logo=roundel()
  m.box('#972d2c',0,3.589,-.741,4.966,.643,2.433)
  m.box('#3c3f4e',0,3.993,-1.021,5.104,.122,3.126)
  for(let i=0;i<8;i++)m.box('#686976',0,4.093,-2.367+i*.391,4.952,.084,.038)
  for(const s of sides){
    m.box('#868387',2.472*s,.878,-.765,.073,1.739,2.523)
    m.box('#ad3131',2.481*s,2.75,-.809,.065,2.015,2.476)
    for(let i=0;i<6;i++)m.box('#c25b4c',s*2.515,2.318,-1.918+i*.416,.026,1.216,.044)
    m.box('#314052',2.519*s,3.446,-.809,.081,.788,2.574)
    m.panel(logo,s*2.566,3.453,-.803+.914*s,.417,.417,0,s*half)
    m.panel(arrow,s*2.563,3.451,-.803-.115*s,1.515,.533,0,s*half)
    m.panel(exit,s*2.562,3.441,-.803-1.026*s,.318,.368,0,s*half)
    m.box('#f5ce96',2.488*s,2.955,-.811,.107,.068,2.506)
  }
  m.box('#241d27',0,1.63,-1.82,4.79,3.16,.28)
  m.box(steel,0,3.96,-.73,5.08,.19,2.62)
  m.box('#223047',0,3.47,.46,5,.86,.19)
  m.panel(logo,-1.87,3.49,.563,.505,.505)
  m.panel(print(label('旺角站 Mong Kok Station','','#f8f5e6','',642)),-.10,3.49,.565,2.95,.47)
  m.panel(exit,2.08,3.49,.566,.49,.54)
  m.box('!#ff9563',0,3.013,.438,4.81,.037,.102)
  for(let i=0;i<6;i++){
    m.box('#686473',0,.074+i*.121,-.22-i*.244,4.51,.13,.273)
    m.box('#eee4bf',0,.133+i*.121,-.098-i*.244,4.51,.035,.036)
    m.box('#30313a',0,3.073,-.09-i*.271,4.65,.072,.243)
  }
  for(const s of sides) {
    m.box('#963b32',s*2.37,1.62,-.84,.19,3.22,2.38)
    m.box(silver,s*2.36,1.04,.31,.224,2.05,.126)
    m.box(glow,s*1.06,2.995,-.03,1.55,.056,.09)
    m.box('#7c6557',s*2.156,1.31,-.65,.063,.081,1.87,.425)
    m.box('#222d42',s*2.37,1.53,.39,.21,.43,.049)
    m.box('#e6ac35',s*1.15,.022,.561,2.14,.039,.41)
    for(let k=0;k<11;k++)m.box('#ffd570',s*(.21+k*.184),.044,.566,.09,.018,.206)
  }
  m.box(silver,0,.995,-.46,.093,.084,2.04,.412)
  for(let i=0;i<3;i++)m.pipe(iron,0,.403+i*.255,.39-i*.733,.062,.801)
  m.finish(scene,'MOK · E2',mokE2.x,mokE2.z+1.127,pi).position.y=.22
}

export function shops(scene:T.Object3D,art:Art) {
  const rand=seeded(8827), signs=signage(), glass=frontGlass(), silk=gradient('#171c25','#36495c','#382b36')
  const tiles=['#c4bba4','#a6aa93','#ceb299','#bbbbaf','#a4bcd0','#957262'].map((c,i)=>finish(c,'#fff0cd27',86+i,8))
  const displays=[goods(4,false),goods(17,true),goods(66,false)],ads=[4,5,6,7].map(poster)
  const lamps=[0,1,2].map(()=>new T.MeshBasicMaterial())
  const desktop=monitor(),price=print(label('$ 59','','#a23125','#f8db6a',220))
  const sim=print(label('星 際 城 市','SIM CITY','#eedcb3','#302c2b',376))
  const city=print(label('旺 角 城 市 中 心','MONG KOK CITY CENTRE','#e8ddcb','#201f29',497))
  const notice=print(label('入口','ENTRANCE','#f3eee0','#205047',204))
  const oak=new T.MeshLambertMaterial({map:art.oak})
  const panes=new T.MeshLambertMaterial({map:art.window})
  const grille=print(paint(72,52,c=>{
    c.fillStyle='#ddd7bd'; c.fillRect(0,0,72,52)
    c.fillStyle='#555658';c.beginPath();c.arc(24,25,21,0,pi*2);c.fill()
    c.fillStyle='#b9b8ae'
    for(let j=4;j<47;j+=4){c.fillRect(3,j,42,1);c.fillRect(j,3,1,43);c.fillRect(52,j,16,2)}
  }))
  // Local +Z is the outward normal for every face. Separate short streetside
  // layers permit cutaways without dropping the opposite side of the avenue.
  function row(x:number,z:number,yaw:number,w:number,style:number,brand?:Brand,quiet=false) {
    const m=new Module(), tile=tiles[style%6], n=Math.max(1,Math.ceil(w/5.5))
    const black=brand==='nb'||brand==='pc'||brand==='ad'||brand==='broad'
    const tech=brand==='pc'||brand==='broad'||brand==='fortress'||style===4
    const sneakers=brand==='ad'||brand==='nb'||brand==='asics'||(style===8||style===9)&&!tech
    const night=brand==='bank'||brand==='cmb'
    const retail=brand==='lung'||brand==='watsons'||brand==='ck'
    const ink=black?'#28252e':brand==='asics'?'#1b305b':brand==='fortress'?'#173498':brand==='watsons'?'#2c969b':brand==='ck'?'#b32732':brand==='lung'?'#57417f':'#71604f'
    const floors=quiet?7:style===10?13:4+Math.floor(rand()*4)
    const stone=style===10?'#93867f':style%2?'#b1a790':'#b2bbc1'
    const tall=3.15*floors, bay=w/n
    m.box(tile,0,4+tall/2,-1.44,w,tall,2.87)
    m.box('#7e736f',0,4.09+tall,-1.29,w+.13,.19,3.31)
    m.box('#838880',w*.19,4.8+tall,-1.7,bay*.78,1.56,1.75)
    for(let f=0;f<floors;f++) {
      const y=5.65+f*3.15
      m.box(stone,0,y+.984,.105,w+.04,.154,.297)
      for(let i=0;i<n;i++) {
        const u=(i+.5)*bay-w/2,ac=rand()
        m.panel(f>1||quiet?panes:silk,u,y,.025,bay-.48,1.958)
        if(f>1||quiet)continue
        const light=(style*5+i*3+f+Math.round(x))%7
        if(light< -3&&brand!=='broad'&&brand!=='pc'&&brand!=='nb'){
          m.box(lamps[-light%3],u-.174*bay,y+.742,.038,bay*.267,.079,.041)
          for(let j=0;j<3;j++)m.box(lamps[-light%3],u-.174*bay,y-.306+j*.158,.04,bay*.186,.067,.052)
        }
        for(let k=-2;k<=2;k++)m.box(silver,u+(bay-.45)*k/4,y,.085,.064,1.94,.122)
        m.box(silver,u,y+.45,.09,bay-.39,.057,.134)
        m.box(ivory,u,y-1,.156,bay-.25,.139,.39)
        if(!brand&&ac<.63||f>0&&ac<.59){
          const ax=u+bay*(ac<.3?-.28:.28)
          m.box('#a9a9a0',ax,y-1.18,.345,.837,.541,.629)
          m.panel(grille,ax,y-1.18,.668,.8,.524)
          for(const d of sides)m.box(iron,ax+d*.344,y-1.494,.29,.057,.075,.566)
        } else {
          for(let k=0;k<5;k++)m.box('#aa9583',u-.77,y-.68+.127*k,.115,1.222,.075,.086,.22)
        }
      }
    }
    if(sneakers&&!quiet&&z< -270){
      const visor=style%2?'#882939':'#233451'
      for(let i=0;i<4;i++){
        const t=-w*.381+i*w*.243
        m.box(visor,t,5.806,.391,w*.237,1.723,.329)
        m.box(glow,t,6.658,.638,w*.219,.032,.061)
        trainer(m,t,5.507,.519,i+style,3.5)
        m.box('#ddd7bc',t,5.378,.556,1.342,.042,.165)
      }
    }
    if(quiet){
      m.box('#57535d',0,2,-1.39,w,4,2.75)
      m.panel(panes,0,1.75,.02,w,2.8)
      m.box(iron,0,3.45,.125,w,.942,.37)
    }else{
      const colour=brand?ink:['#8b4341','#436765','#444550','#9c693c','#385472','#74665d'][style%6]
      m.box('#4d4142',0,1.63,-2.457,w,3.26,.29)
      // The corner returns use their own mullions and an entry recess.
      for(const d of sides){
        const ax=d*(w*.5-.18)
        m.box(black?iron:silver,ax,1.521,.087,.138,3.047,.133)
        m.box(black?iron:oak,ax,1.422,-1.122,.084,2.831,2.334)
        m.box(glow,ax-.127*d,2.791,-1.232,.097,.059,1.891)
        for(let i=0;i<6;i++)m.box(black?'#5c5055':'#c4b59d',ax,1.321+i*.291,.158,.107,.033,.031)
      }
      m.box(black?'#5d5453':'#b89e80',0,.039,-1.134,w,.077,2.48)
      m.box(brand==='lung'?oak:colour,0,3.069,-.82,w,.24,2.995)
      m.box(colour,0,3.534,.208,w,1.005,.47)
      m.box(iron,0,4.077,.308,w+.037,.08,.461)
      m.box(glow,0,2.97,.317,w*.855,.029,.052)
      for(let i=0;i<=n;i++)m.box(black?iron:stone,i*bay-w/2,1.519,-1.109,.237,3.03,2.567)
      for(let i=0;i<n;i++) {
        const u=bay*(i+.5)-w/2
        m.panel(sneakers||night?silk:displays[tech?1:style%2*2],u,1.56,-2.304,bay-.23,2.653)
        if(sneakers) {
          for(let j=0;j<5;j++){
            m.box('#c8bcb2',u,.55+j*.444,-1.972,bay-.46,.061,.427)
            for(let k=0;k<6;k++)trainer(m,u+(k-2.5)*(bay-.6)/6,.589+j*.444,-1.881,j+k+i,1.07)
          }
        }
        for(let j=-1;j<2;j++)m.box(glow,u+j*.235*bay,2.908,-.97,.26,.041,.284)
        const open=brand?i===n-1:(i+style)%3===0
        if(night){
          for(const side of sides){
            const v=u+side*bay*.262
            m.box('#38363d',v,1.05,-1.946,bay*.31,2.122,.579)
            m.box('#c93236',v,1.823,-1.623,bay*.314,.434,.094)
            m.box('#a7bcb5',v,.938,-1.588,bay*.241,1.153,.145)
            m.panel(desktop,v,1.128,-1.504,.647,.382)
            m.box('#393744',v,.732,-1.52,.711,.115,.277)
            m.box('#c6d3bf',v,.79,-1.474,.427,.064,.111)
            m.box(glow,v,2.282,-1.62,.743,.083,.111)
          }
          m.panel(glass,u,1.363,-1.053,bay-.137,2.69)
          for(const side of sides)m.box(silver,u+side*.37,1.363,-.938,.058,2.625,.052)
          m.box('#34363c',u,.046,-.207,bay-.173,.046,1.281)
          m.box('#904441',u,.083,-.218,bay-.683,.041,.69)
          if(i===0)m.panel(notice,u,2.435,.135,1.046,.437)
          continue
        }
        if(tech){
          const k=brand==='pc'?1:2
          for(let j=0;j<k;j++){
            const a=u+(j-(k-1)/2)*bay*.431
            m.box('#242331',a,2.019,-1.688,bay*.385,.989,.079)
            m.panel(desktop,a,2.018,-1.638,bay*.367,.943)
          }
          for(const s of sides){
            const q=u+s*(bay*.5-.568)
            m.box('#93949c',q,.541,-.669,.733,.911,1.322)
            m.box('#ede9db',q,.973,-.669,.89,.087,1.561)
            m.box('#555c6c',q,1.326,-.411,.631,.437,.051,-.142)
            m.panel(desktop,q,1.323,-.369,.598,.385,-.142)
            m.box('#4f5864',q,1.036,-.208,.632,.044,.465)
            m.box('#f8eee1',q,1.057,-.155,.52,.018,.279)
          }
        }
        if(retail){
          for(const s of sides){
            const v=u+s*(bay/2-.441)
            m.box(iron,v,.791,-1.285,.453,1.369,1.89)
            for(let j=0;j<4;j++){
              m.box('#e2dbc8',v,.423+j*.352,-1.286,.469,.043,1.864)
              m.box(glow,v,.465+j*.349,-.328,.452,.044,.057)
              for(let k=0;k<3;k++){
                const q=v+(k-1)*.133
                m.box(foil[(k+j+i)%8],q,.653+j*.353,-.294,.122,.285,.128)
                m.box('#fff3d7',q,.717+j*.353,-.227,.087,.069,.018)
              }
            }
          }
          for(let k=-1;k<=1;k++){
            m.pipe(glow,u+.804*k,2.933,-.186,.209,.064)
            m.box('#fff2ce',u+.804*k,2.654,-.229,.081,.464,.064)
            m.panel(price,u+.804*k,2.446,-.217,.603,.286)
          }
        }
        if(sneakers){
          for(let j=0;j<3;j++){
            const a=u-(bay*.32)+.542*j
            m.box(iron,a,.263+.112*j,-.792,.493,.367+.224*j,.546)
            m.box('#b39473',a,.486+.224*j,-.786,.492,.061,.54)
            trainer(m,a,.535+.224*j,-.786,i*3+j,1.25)
          }
          m.box(iron,u,2.684,-.434,bay-.373,.071,.08)
          for(let j=0;j<4;j++)m.pipe(glow,u+(j-1.5)*bay*.2,2.576,-.422,.147,.126)
        }
        if(!open&&!tech){
          m.box(iron,u,.31,-.475,bay-.28,.56,1.053)
          m.box(black?silver:oak,u,.603,-.465,bay-.16,.091,1.065)
          if(!sneakers)m.panel(displays[tech?1:i%2*2],u,1.057,-.78,bay-.34,.853)
          for(let j=0;j<6;j++){
            const a=u+(j-2.5)*(bay-.48)/6
            if(sneakers)trainer(m,a,.66,-.172,j,1.14)
            else {
              m.box(tech?'#232734':foil[(style+j+i)%8],a,.834,-.154,.397,.369,.237)
              m.box(tech?'!#71b1d8':'#f5e3c1',a,.833,-.025,.31,tech?.274:.116,.029)
            }
            if(brand==='lung') {
              m.panel(price,a,.59,.102,.359,.174)
              for(let l=0;l<3;l++){
                const v=a+(l-1)*.143
                m.box(foil[(j+l)%8],v,1.228,-.212,.133,.397,.121)
                m.box('#f3d6b4',v,1.283,-.141,.119,.136,.024)
                m.box('#e7eae8',v,1.458,-.222,.09,.079,.089)
              }
            }
          }
          if(brand!=='lung')m.panel(glass,u,1.55,.099,bay-.25,2.722)
          m.box(black?iron:silver,u,1.56,.122,.061,2.83,.069)
        } else {
          m.box(brand==='nb'?iron:'#c9b699',u,.063,-.611,bay-.236,.088,1.72)
          if(sneakers){
            m.box('#9f785a',u+.582,.269,-1.197,.572,.331,1.147)
            m.box('#83694d',u+.583,.455,-1.211,.672,.113,1.224)
            for(const k of [-1,0,1])m.box(foil[(k+3+i)%8],u+.6,.53,-1.228+k*.344,.431,.163,.267)
          }
          for(const d of sides){
            m.box(silver,u+d*(bay/2-.251),1.381,.02,.054,2.637,.08)
            m.box(silver,u+d*(bay/2-.296),1.33,.105,.045,.56,.069)
          }
        }
        if(!brand){
          const q=u-.126*bay
          if(style%2)m.panel(ads[(i+style)%4],q,1.69,.158,.913*1.13,1.84)
          if(i%2===0)for(let j=0;j<7;j++)m.box(iron,u,3.102+j*.136,.474,bay-.27,.049,.07)
          else m.box(oak,u,3.53,.444,bay-.288,.862,.051)
          for(const s of sides)m.box(glow,u+s*bay*.358,3.468,.506,.102,.536,.068)
        }
      }
      if(brand){
        const wide=Math.min(w-.3,brand==='nb'?4.31:brand==='ck'?3.23:brand==='asics'?3.829:5.17)
        if(brand==='cmb'){
          m.box('#bba790',0,6.21,.46,w,4.72,.31)
          m.panel(signs.cmb,0,6.08,.63,Math.min(w-.25,7.52),3.341)
        }else m.panel(signs[brand],0,3.528,.466,wide,.94)
        if(brand==='nb'||brand==='pc'){
          m.box('#23202a',0,4.985,.409,w,1.98,.317)
          for(let j=0;j<13;j++)m.box('#393740',0,4.106+.133*j,.603,w,.044,.091)
          if(brand==='pc')m.panel(desktop,0,5.015,.663,3.14,1.803)
          else m.panel(ads[2],-w*.245,1.57,.165,Math.min(2.27,bay-.5),2.637)
        }
        if(brand==='broad'){
          m.box('#2d2933',0,5.632,.324,w,3.067,.442)
          for(let j=0;j<3;j++){
            const u=(j-1)*w*.318
            m.panel(displays[1],u,5.386,.564,w*.283,1.594)
            m.panel(glass,u,5.386,.579,w*.283,1.593)
            m.box(glow,u,6.164,.57,w*.258,.035,.035)
          }
          m.panel(signs.broad,2.4,6.858,.583,5.859,.802)
          m.panel(city,0,4.228,.795,2.63,.449)
          m.panel(desktop,-w*.319,6.197,.631,4.521,2.651)
        }else if(brand==='fortress'){
          m.box(iron,0,5.22,.445,w,.996,.438)
          m.panel(sim,0,5.22,.688,3.683,.897)
          m.box('#2c3644',w*.42,5.574,.857,.293,2.812,1.301)
          for(const s of sides)m.panel(signs.fortress,w*.42+s*.16,5.579,.861,1.29,.632,0,s*half)
        }else if(brand==='lung'){
          for(let j=0;j<8;j++)m.pipe(glow,-w*.422+j*w*.121,2.961,.609,.117,.058)
        }
        for(let j=0;j<n*2;j++){
          const u=(j+.5)*(bay/2)-w/2
          m.box(iron,u,4.187,.59,.071,.075,.68)
          m.box(iron,u,4.13,.899,.462,.175,.231,.22)
          m.box(glow,u,4.054,.88,.398,.054,.199,.22)
        }
      }
      if(style%2===0&&w>8&&!brand){
        const u=w*.314
        m.box(iron,u,5.351,.793,.2,2.73,1.375)
        for(const s of sides)m.panel(ads[style%4],u+.114*s,5.351,.812,1.28,2.47,0,s*half)
        for(const yy of [4.31,6.24])m.box(iron,u,yy,.25,.091,.094,.58)
      }
      if(sneakers&&x> -946&&z< -270){
        for(let k=0;k<5;k++){
          const u=w*.308
          m.box(foil[(k+style)%8],u,.236+.171*k,.36,.829,.157,.424)
          m.box('#f5ddae',u+.216,.239+.171*k,.575,.218,.141,.017)
          m.box('#342835',u,.293+.171*k,.367,.855,.063,.451)
        }
        trainer(m,w*.308,.991,.39,style+1,1.35)
        m.box('#48404a',-w*.224,.241,.434,1.214,.465,.597)
        m.box('#a57057',-w*.224,.507,.434,1.294,.094,.625)
      }
      for(const d of [0,.142])m.pipe('#8c8273',-w*.5+.201+d,7.58,.187,.09,6.83)
    }
    // Wrap exposed corners instead of leaving slab ends in the cutaway.
    if(!quiet)for(const d of sides) {
      const flank=d*(w/2+.124),t=.171*d
      m.box(iron,flank,1.488,-1.279,.087,2.886,2.656)
      m.panel(brand==='bank'?silk:tech?desktop:panes,flank+t*.27,1.61,-1.211,2.38,2.399,0,d*half)
      for(let j=0;j<3;j++)m.box(silver,flank+t*.398,1.588,-.124-j*1.116,.059,2.537,.061)
      m.box(iron,flank,.314,-1.219,.238,.542,2.55)
      m.box(iron,flank,3.41,-1.187,.178,1.047,2.752)
      m.box(glow,flank+t*.7,2.87,-1.229,.113,.074,2.406)
      for(let j=0;j<3;j++) {
        m.panel(panes,flank+t*.059,5.499+j*3.15,-1.442,2.396,1.933,0,d*half)
        m.box(silver,flank,4.449+j*3.15,-1.412,.197,.122,2.796)
      }
      if(brand)m.panel(signs[brand],flank+t*.583,3.459,-1.152,2.413,.598,0,d*half)
    }
    m.finish(scene,'Shop · '+(brand??'bay')+' · '+x+' · '+z,x,z,yaw).position.y=.22
  }
  entrance(scene)
  // Bank Centre backs on to Nathan. Preserve the other Nathan portals, bus
  // poles and their front door clearances; no replacement of the opposite bank.
  row(-940.1,-199.922,0,13.1,10,'bank')
  row(-924.87,-200.32,0,17.18,4)
  row(-947.04,-205.524,-half,11.11,10,'bank')
  row(-921.13,-211.77,pi,9.25,1,'watsons')
  row(-930.81,-211.77,pi,10,2)
  row(-941.466,-211.77,pi,11.15,10,'cmb')
  row(-916.67,-205.796,half,11.75,2,'fortress')
  // The tenements on both sides of Tung Choi, and the shops lining Sneaker Street.
  for(const [z,yaw,style] of [[-223.68,0,4],[-237.21,pi,3],[-250.1,0,1],[-263.86,pi,8],[-275.82,0,8]]) {
    if(z===-223.68){
      row(-922.434,z,yaw,8.86,4)
      row(-930.102,z,yaw,6.363,3)
      row(-938.109,z,yaw,9.609,8,'ad')
      row(-967.391,z,yaw,3.76,6,'ck')
      row(-976.997,z,yaw,15.402,4,'broad')
      row(-963.023,z,yaw,4.844,5)
    }else{
      for(let i=0;i<3;i++)row(-923.24-8.209*i,z,yaw,8.2,style===8?(i===1?9:8):style+i,
        z===-275.82&&i===0?'asics':undefined)
      for(const x of z===-275.82?[-993.16]:[-965.77,-976.32,-989.13])row(x,z,yaw,x===-965.77?8.14:12.72,style,undefined,true)
    }
    row(-888.47,z,yaw,30.17,style,undefined,true)
  }
  for(const x of [-916.752,-947.05,-958.49,-903.17]) {
    const yaw=x===-916.752||x===-958.49?half:-half
    row(x,-230.464,yaw,13.47,x===-916.752?7:1,undefined,x===-903.17)
    row(x,-253.492,yaw,6.934,2,x===-947.05?'lung':x===-958.49?'nb':undefined)
    row(x,-260.41,yaw,6.823,8,x===-947.05?'pc':undefined,x===-903.17)
    if(x!==-958.49)row(x,-284.21,yaw,16.67,7,undefined,true)
  }
  return (hour:number)=>{
    for(let i=0;i<3;i++){
      const lit=hour>=17.1+.44*i&&hour<23.78-i*.39||hour>=6.12+i*.45&&hour<7.79
      lamps[i].color.set(lit?['#fbc58c','#e9ab6d','#fbedbf'][i]:'#5f6e75')
    }
  }
}
