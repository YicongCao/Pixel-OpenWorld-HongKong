import * as T from 'three'
import { Module } from './art'
import { clamp, type Pose } from './road'
import { beam, board, cream, face, glass, half, ink, iron, jade, light,
  sides, v3, white, zinc, type Frame, type MarketKit } from './wanMarketKit'
import { bag, bun, carton, colors, crate, figures, fish, flower, hat, produce, scale, shirt, umbrella } from './wanMarketGoods'

export type Goods='toy'|'hats'|'umbrellas'|'bags'|'fashion'|'fruit'|'greens'|'fish'|'flowers'|'bread'|'meat'|'snacks'
type Set='street'|'market'
export type Booth={pose:Pose,id:number,w:number,y:number,goods:Goods,room:Set,
  open:number,closing:boolean,active:boolean,order:number,shown:boolean}
const fresh=(kind:Goods)=>['fruit','greens','flowers','bread','fish','meat'].includes(kind)
const easing=(k:number)=>{const t=clamp(k);return t*t*(3-2*t)}

// The scene clock advances 900 seconds per game hour. Half-open canopies,
// stocked shelves and folded trolleys are re-derived after a slot reload.
export function stallDay(kind:Goods,id:number,hour:number,day:number,indoors=false){
  const earlier=fresh(kind),offset=((id*5+day*3)%9-4)*.018
  const opening=indoors?6:(earlier?6.3:kind==='toy'?8.44:6.95)+offset
  const shutting=indoors?20:(earlier?18.13:kind==='toy'?19.76:18.08)+offset
  const start=(hour-opening)*900,finish=(shutting-hour)*900
  const open=clamp(Math.min(start,finish)/93)
  return {open,active:start>=-18&&finish>=-13,closing:finish<start}
}

const prices:Record<Goods,[string,string]>={
  toy:['小火車','28'],hats:['草帽','39'],umbrellas:['縮骨遮','38'],bags:['布袋','29'],
  fashion:['兩件','50'],fruit:['甜橙','10/3'],greens:['菜心','12'],fish:['紅衫','45'],
  flowers:['一束','35'],bread:['蛋撻','8'],meat:['排骨','42'],snacks:['花生','15'],
}
const stripe=['#e7ded1','#e8d597','#efdec5','#406c72','#efeed8','#fbcb74']
export function marketStalls(k:MarketKit){
  const stalls:Booth[]=[]
  const run:((f:Frame)=>void)[]=[]
  const tags=new Map<string,T.Material>()
  function price(kind:Goods){
    const [what,cost]=prices[kind]
    if(!tags.has(kind))tags.set(kind,face(what,'$'+cost,'#fff0b5','#962827',192))
    return tags.get(kind)!
  }

  function stall(pose:Pose,w:number,goods:Goods,y=.22,room:Set='street'){
    const id=stalls.length,inside=room==='market'
    const b:Booth={pose,id,w,y,goods,room,open:1,closing:false,active:true,order:0,shown:false}
    stalls.push(b)
    const side=w*.5-.08
    const tint=[jade,'#235584','#91403c','#26705e','#8d515c','#385791'][id%6]
    const ht=inside?2.79:2.57+.078*(id%4)
    const base=new Module(),m=new Module(),roof=new Module(),rack=new Module(),stock=new Module()
    const seafood=goods==='fish',dress=goods==='fashion',long=dress||goods==='bags'||goods==='umbrellas'
    const table=long?.68:seafood?.91:.82
    // The wheeled lower cabinet and the upright frame stay on the street
    // after closing. All upper parts can fold independently.
    for(const s of sides){
      for(const v of [-.235,.253]){
        base.pipe(ink,side*.81*s,y+.081,v,.153,.104,half)
        base.box(zinc,side*.81*s,y+.17,v,.055,.164,.065)
      }
      base.box(iron,side*s,y+.46,-.25,.063,.71,.083)
      base.box(zinc,side*s,y+.46,.31,.047,.77,.076)
      if(!inside)for(const z of [-.31,.38])rack.box(iron,side*s,ht*.5,z,.041,ht,.044)
      else rack.box('#b4babb',side*s,ht*.48,-.96,.081,ht,.082)
    }
    base.box(inside?'#ccc8b8':tint,0,y+table*.56,0,w-.1,table*.72,.664)
    base.box(inside?zinc:iron,0,y+table,.018,w,.089,.895)
    base.box('#c7c8b9',0,y+table+.029,.022,w-.013,.038,.883)
    for(let j=0;j<3;j++){
      const u=(j-1)*(w-.2)/3
      base.box(iron,u,y+table*.574,.344,(w-.29)/3,table*.526,.027)
      base.box(inside?'#dedfd6':tint,u,y+table*.574,.367,(w-.45)/3,table*.44,.028)
      base.box(zinc,u+.074,y+table*.71,.391,.121,.043,.041)
    }
    if(inside){
      rack.box('#c9d6d0',0,1.42,-1.17,w,2.73,.13)
      for(let j=0;j<7;j++)rack.box('#a6b8b0',0,.4+j*.348,-1.092,w,.013,.021)
      rack.box(jade,0,2.53,-1.072,w,.22,.06)
      rack.box(white,0,2.61,-.45,w,.117,1.52)
      rack.box('#8a9088',0,2.395,-.57,w*.86,.055,.097)
      board(rack,face(String(1+stalls.filter(s=>s.room==='market').length).padStart(2,'0'),'',jade,white,162),-side+.148,2.61,.244,.387,.34)
    }else{
      for(const h of [1.67,ht-.08]){
        rack.box('#93a6a3',0,h,-.318,w,.043,.059)
        for(const s of sides)rack.box('#849396',side*s,h,.006,.067,.061,.78)
      }
      rack.box('#acb6aa',0,ht-.09,.387,w,.053,.062)
      for(const s of sides){
        const u=s*side
        beam(roof,v3(u,-.544,.118),v3(u,-.113,1.25),zinc,.036)
        beam(roof,v3(u,-.186,-1.084),v3(u,.041,.128),iron,.037)
        beam(roof,v3(u,.041,.128),v3(u,-.13,1.28),zinc,.037)
      }
      const bands=id%3===1?8:1
      for(let j=0;j<bands;j++){
        const d=(w+.078)/bands,x=d*(j+.5)-(w+.078)*.5
        const color=j%2?stripe[id%6]:[jade,'#ba4a39','#3d5a8a','#a55745','#35776b','#4a525d'][id%6]
        roof.box(color,x,-.047,-.469,d,.047,1.216,-.18)
        roof.box(color,x,-.026,.683,d,.044,1.19,.143)
        roof.box(color,x,-.188,1.269,d,.176,.042)
        roof.box(cream,x,-.276,1.27,d,.022,.05)
      }
      roof.box(iron,0,-.078,.17,w+.04,.056,.057)
    }
    const lamp=inside?2.42:ht-.29
    m.box('#697576',0,lamp,.51,w*.68,.062,.108)
    m.box(light,0,lamp-.044,.511,w*.66,.056,.097)
    if(id%2===0)for(const s of sides){
      m.pipe(iron,s*side*.89,lamp-.089,.58,.019,.328)
      m.pipe(cream,s*side*.89,lamp-.285,.58,.157,.082)
      m.pipe(light,s*side*.89,lamp-.346,.58,.101,.084)
    }
    const h=table+.058,n=Math.max(2,Math.floor(w/.609))
    const slots=(width:number)=>Math.max(1,Math.floor((w-.178)/width))
    const col=(i:number,num:number)=>(i-(num-1)*.5)*(w-.163)/num
    if(goods==='fruit'||goods==='greens'){
      for(let j=0;j<n-1;j++)produce(stock,col(j,n),h,.09,j+id,goods==='greens')
      scale(stock,col(n-1,n),h,.02)
      crate(m,col(n-1,n),.02,.713,'#316045',.58,.29,.421)
      if(n>3)produce(m,col(n-2,n),.04,.715,id,true)
    }else if(seafood){
      for(let j=0;j<n;j++){
        const x=col(j,n),d=(w-.162)/n
        stock.box('#3a89b8',x,h+.055,0,d-.03,.101,.802)
        stock.box('#415865',x-d*.5,h+.136,0,.022,.281,.83)
        stock.box(glass,x,h+.14,.39,d,.235,.035)
        stock.box(zinc,x,h+.265,.396,d,.029,.038)
        for(let i=0;i<3;i++)fish(stock,x-.006,h+.115,-.25+.239*i,i+j)
        for(let i=0;i<5;i++)stock.box('!#9adcde',x+.152,.124+h+i*.043,-.188,.015,.017,.019)
        stock.box('#5b7d7e',x,1.44,-.376,.014,.66,.023)
      }
    }else if(goods==='meat'){
      for(let j=0;j<slots(.248);j++){
        const x=col(j,slots(.248))
        m.pipe(zinc,x,1.99,0,.022,.59)
        m.box(j%2?'#ae4b4e':'#cb6c61',x,1.58,.01,.17,.41+.088*(j%2),.124,0,0,j%2?.136:-.12)
        m.box('#f3cab7',x,1.49,.085,.163,.08,.022)
      }
      stock.pipe('#75553d',-.34,h+.068,0,.626,.115)
      stock.box('#e1ccbd',.54,h+.026,.026,.654,.04,.525)
      for(let j=0;j<5;j++)stock.box('#c56966',.31+j*.108,h+.104,0,.09,.094,.38)
    }else if(goods==='flowers'){
      for(let j=0;j<slots(.381);j++)flower(stock,col(j,slots(.381)),h,.015,id+j)
      for(let j=0;j<slots(.457)-1;j++)flower(m,col(j,slots(.457)),.083,.714,id+j+2)
    }else if(goods==='fashion'){
      for(const a of [0,1]){
        const top=1.331+a*.81
        m.box('#818b88',0,top+.148,-.076,w-.108,.045,.04)
        for(let i=0;i<slots(.469);i++)shirt(m,col(i,slots(.469)),top,-.019,id+i+a*3)
      }
      for(let i=0;i<slots(.41);i++)for(let j=0;j<3;j++)
        stock.box(colors[(j+i)%8],col(i,slots(.41)),h+.044+j*.067,.242,.356,.063,.282)
    }else if(goods==='umbrellas'){
      for(const top of [.62,1.484]){
        m.box(jade,0,top+.736,-.08,w-.086,.053,.068)
        for(let i=0;i<slots(.17);i++)umbrella(m,col(i,slots(.17)),top,-.041,i+id+(top>1?6:0))
      }
      for(let j=0;j<slots(.238);j++)stock.box(colors[(id+j)%8],col(j,slots(.238)),h+.045,.169,.106,.14,.44,0,.13)
    }else if(goods==='bags'){
      for(const h0 of [h,1.294,1.829]){
        m.box(zinc,0,h0-.027,0,w-.125,.045,.472)
        for(let j=0;j<slots(.364);j++)bag(m,col(j,slots(.364)),h0,.12,id+j+(h0>1.3?2:0))
      }
    }else if(goods==='hats'){
      for(const h0 of [h,1.394,1.876]){
        m.box('#966c53',0,h0-.035,-.118,w-.125,.05,.467)
        for(let j=0;j<slots(.476);j++)hat(m,col(j,slots(.476)),h0,-.09,j+id+Math.floor(h0*4))
      }
      for(let j=0;j<slots(.476);j++)hat(stock,col(j,slots(.476)),h,.272,j)
    }else{
      for(let l=0;l<3;l++){
        const yc=h+l*.426
        if(l>0)m.box(cream,0,yc-.023,-.142,w-.134,.033,.393)
        const width=goods==='bread'?.21:goods==='toy'?.42:.265
        for(let j=0;j<slots(width);j++){
          const x=col(j,slots(width))
          if(goods==='bread')bun(m,x,yc,-.119,j+l)
          else if(goods==='toy')figures(m,x,yc,-.147,id+l+j)
          else {
            m.box(colors[(j+l)%8],x,yc+.132,-.09,.23,.294,.214)
            m.box(cream,x,yc+.132,.025,.156,.12,.018)
          }
        }
      }
      if(goods==='toy')for(let j=0;j<slots(.42);j++)figures(stock,col(j,slots(.42)),h,.276,id+j+2)
      else for(let j=0;j<slots(.32);j++)carton(stock,col(j,slots(.32)),h,.226,.267,.225,.191)
    }
    board(inside?rack:m,price(goods),-.51*side,inside?1.89:table+.04,.536,.422,.308)
    if(inside) {
      rack.box(zinc,-.51*side,2.216,.519,.021,.504,.021)
      m.box('#425156',.31*side,1.68,-1.063,.775,.5,.089)
      for(const j of [-1,0,1])m.box('#e1caa3',.31*side,1.68+j*.102,-1.012,.54,.029,.021)
    }
    const name='stall '+id+' '+goods
    const legs=k.place(base,name+' cabinet',pose,'low',22)
    const uprights=k.place(rack,name+' frame',pose,inside?'wall':'low',22,inside?f=>f.indoors:undefined)
    const canopy=inside?undefined:k.place(roof,name+' canopy',pose,'low',22)
    const wares=k.place(m,name+' rails',pose,'low',18)
    const tableStock=stock.batches.size?k.place(stock,name+' table',pose,'low',17):null
    const rolled=new Module()
    rolled.box(tint,0,.04,-.036,w+.043,.186,.85)
    for(const f of [-.376,.376])rolled.box('#c69b68',f*w,.043,-.036,.046,.206,.866)
    rolled.pipe(inside?zinc:iron,0,.13,-.21,.216,w-.088,0,half)
    const away=k.place(rolled,name+' packed',pose,'low',27)
    for(const part of [uprights,wares,tableStock])if(part)part.userData.lift=y
    for(const part of [uprights,wares,tableStock])if(part)part.userData.trim=true
    if(canopy)canopy.userData.lift=y+ht
    away.userData.lift=y+table+.086
    run.push(f=>{
      const period=stallDay(goods,id,f.hour,f.day,inside)
      Object.assign(b,period)
      const show=period.open
      b.order=((f.time+id*17)%64)/64
      uprights.position.y=y
      uprights.scale.y=inside?1:.31+.69*easing(show*3.3)
      if(canopy){
        canopy.position.y=y+.9+(ht-.9)*easing(show*3.3)
        canopy.scale.z=.19+.81*easing(show*2.48)
        canopy.visible&&=uprights.visible&&show>.016
      }
      wares.position.y=y
      wares.visible&&=legs.visible&&show>.38&&(!inside||uprights.visible)
      if(tableStock){
        tableStock.visible&&=show>.51
        tableStock.position.y=y+table*(1-easing((show-.51)*3.1))
        tableStock.scale.y=.012+.988*easing((show-.51)*3.1)
      }
      away.position.y=y+table+.086
      away.visible&&=legs.visible&&show<.42
      b.shown=legs.visible
    })
    return b
  }
  return {stalls,stall,update:(f:Frame)=>{for(const step of run)step(f)}}
}
export type StallKit=ReturnType<typeof marketStalls>
