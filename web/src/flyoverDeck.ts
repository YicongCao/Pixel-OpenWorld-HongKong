import * as T from 'three'
import { Module } from './art'
import { roadEnd,roadStart,streetSection } from './flyoverSection'
import { strip,tarmac } from './flyoverRibbon'
import { beam } from './lantauLinkKit'
import { local } from './road'

type Cross=ReturnType<typeof streetSection>
const white='#fcf4dc', stone='#b9b8ac', grey='#818789', blue='#485467', gold='#edac42'
const bridge=(s:number)=>s>=7020&&s<9650
const bore=(s:number)=>s>=9714&&s<10445
export function flyoverDeck(scene:T.Group,material=tarmac()) {
  const top=new T.Group()
  scene.add(top)
  function construct(start:number){
    const end=Math.min(start+192,roadEnd)
    const m=new Module(),fine=new Module(),deck=strip()
    const ends=[start,end,1200,1280,1760,6765,6854,7020,9650,9714,10445,12600,14165,14211]
    for(let q=Math.ceil(start);q<end;q++){
      if(q%3===0||q<520||q>=840&&q<1610||q>12600)ends.push(q)
    }
    const path=[...new Set(ends.filter(v=>v>=start&&v<=end))].sort((a,b)=>a-b).map(streetSection)
    for(const [i,b] of path.slice(1).entries()){
      const a=path[i],s=(a.s+b.s)*.5,skin=deck.section(a,b)
      const lip=(c:string,x:number,y:number,bottom:number,height:number)=>skin(c,x,x,bottom,y,y,height)
      function line(c:string,x:number,y=x,w=.126,h=.012){
        skin(c,x-w/2,x+w/2,h,y-w/2,y+w/2)
      }
      const side=(v:number,q:Cross,h:number)=>({...q.at(v),y:q.y+h})
      const rail=(mat:string,x:number,y:number,h:number,w:number,d:number)=>
        beam(fine,mat,side(x,a,h),side(y,b,h),w,d)
      const dual=s>=1760&&s<12600
      const inside=bore(s)
      const road=inside?'#605d62':dual?'#555560':'#585761'
      skin(road,a.left,a.right,0,b.left,b.right)
      skin('#6d7479',a.left,a.right,-.67,b.left,b.right)
      for(const sign of [-1,1]){
        const l=sign<0
        const x=l?a.left:a.right,y=l?b.left:b.right
        const sidewalk=s>=12600||l&&(s>=1200&&s<1280||s>=6765&&s<6854)
        const span=(p:Cross)=>s<12600?5.76:l?p.paving:4.04
        const u=sign*span(a),v=sign*span(b)
        lip('#727379',x+u*Number(sidewalk),y+v*Number(sidewalk),-.67,0)
        if(sidewalk){
          skin(s<12600?'#d0c6b0':'#b49784',x,x+u,.216,y,y+v)
          skin('#858580',x,x+u,-.66,y,y+v)
          lip('#919894',x,y,0,.22)
          lip('#939692',x+u,y+v,0,.22)
          skin('#c6c6bd',x,x+sign*.3,.222,y,y+sign*.3)
          line('#f1be66',x+.63*sign,y+.63*sign,.21,.225)
          if(Math.floor(a.s)!==Math.floor(b.s)){
            const p=a.at(x+u/2)
            fine.box('#887469',p.x,a.y+.221,p.z,.018,.008,Math.abs(u),0,a.yaw)
          }
        }else if(l&&s>6328&&s<6480||!l&&(s>6277&&s<6423||s>6714&&s<6788)){
          // Painted merge nose. Keep the links driveable through both
          // junctions and the westbound interchange exit.
          if(s%9<3)line(white,x-sign*.33,y-sign*.33,.153)
          continue
        }else if(!bridge(s)&&!inside&&s>316&&!(s>1079&&s<1514)){
          const w=.27*sign
          skin(stone,x,x+w,.421,y,y+w)
          lip(stone,x,y,0,.421)
          lip(grey,x+w,y+w,-.69,.421)
          rail(grey,x+w/2,y+w/2,.63,.09,.104)
          rail('#b5bec2',x+w/2,y+w/2,1.031,.114,.119)
          if(i%2===0){
            const p=a.at(x+w/2)
            fine.box(blue,p.x,a.y+.71,p.z,.128,.69,.092,0,a.yaw)
            fine.box(l?gold:white,p.x,a.y+.87,p.z,.055,.114,.148,0,a.yaw)
          }
        }
        line(sidewalk?gold:white,x-sign*.33,y-sign*.33,.153)
        if(sidewalk||s<1500)line(gold,x-sign*.56,y-sign*.56,.103)
        if(dual) {
          const u=a.centre,v=b.centre
          line(white,u+sign*.61,v+sign*.61)
          if(inside||s%9<3)for(const lane of [3.72,7.26]){
            line(white,u+sign*lane,v+sign*lane,.141)
            if(inside)line(white,u+sign*(lane+.244),v+sign*(lane+.244),.132)
          }
          lip('#92938c',u+sign*.27,v+sign*.27,.01,.76)
        }
      }
      if(dual){
        skin('#d4ccbb',a.centre-.27,a.centre+.27,.76,b.centre-.27,b.centre+.27)
        if(!inside&&Math.floor(a.s/42)!==Math.floor(b.s/42))lamp(fine,a,a.centre)
      }else if(s>12600){
        for(const d of [-1,1]){
          line(white,a.centre+d*.13,b.centre+d*.13)
          if(s%6<2)line(white,a.centre+d*3.17,b.centre+d*3.17)
        }
      }else if(s>280&&s<1034&&s%6<2)line(white,1.93)
      if(!bridge(s)&&!inside&&!(s>1553&&s<1587||s>1630&&s<1708)&&a.y>1.79&&Math.floor(a.s/29)!==Math.floor(b.s/29))pier(m,a)
    }
    const obj=m.finish(top,'A21 · deck '+start)
    deck.mount(obj,material)
    obj.traverse(o=>o.castShadow=false)
    const near=fine.finish(obj,'A21 · joints '+start)
    return {obj,box:new T.Box3().setFromObject(obj),near}
  }
  // Allocate only near a visible turn. A mid-point plus a conservative
  // radius includes both endpoints, the pavement and the outer guardrail.
  const cells=Array.from({length:Math.ceil((roadEnd-roadStart)/192)},(_,i)=>{
    const s=roadStart+192*i
    return {s,p:streetSection(Math.min(roadEnd,s+96)),built:undefined as undefined|ReturnType<typeof construct>}
  })
  const point=new T.Vector3()
  return (p:{x:number,y?:number,z:number},range:number,approach=0)=>{
    let budget=approach>range?1:0
    point.set(p.x,p.y??0,p.z)
    for(const cell of cells){
      if(!cell.built){
        const radius=Math.hypot(p.x-cell.p.x,p.z-cell.p.z)
        if(radius>range+142){
          // Build at most one distant road cell per frame while boarding.
          // This never delays a cell needed by the current camera.
          if(!budget||radius>approach+142)continue
          budget--
        }
      }
      const {obj,box,near}=cell.built??=construct(cell.s)
      const dist=box.distanceToPoint(point)
      obj.visible=dist<range
      near.visible=dist<Math.min(range,280)
    }
  }
}

function lamp(m:Module,p:Cross,v:number) {
  const c=p.at(v)
  m.pipe(blue,c.x,p.y+1.38,c.z,.312,1.30)
  m.pipe('#a5aba7',c.x,p.y+5.65,c.z,.155,10.73)
  for(const d of [-1,1]){
    beam(m,grey,{...c,y:p.y+9.8},{...p.at(v+d*2.64),y:p.y+11},.107)
    const a=p.at(v+d*1.83)
    m.box(stone,a.x,p.y+11,a.z,.115,.105,3.65,0,p.yaw)
    const b=p.at(v+d*3.61)
    m.box(blue,b.x,p.y+10.994,b.z,.449,.173,1.23,0,p.yaw)
    m.box('!#ffe6b6',b.x,p.y+10.871,b.z,.34,.11,1.05,0,p.yaw)
  }
}

function pier(m:Module,p:Cross){
  const z=p.centre,w=p.right-p.left,a=p.at(z)
  const low=p.s<2700?-4.8:-1.18,y=p.y-.72
  const width=w*.78
  m.box(grey,a.x,y-.49,a.z,2.85,1.03,width,0,p.yaw)
  m.box(stone,a.x,y-.13,a.z,3.14,.42,width+.34,0,p.yaw)
  for(const d of [-1,1]){
    const f=p.at(z+d*width*.268)
    m.box('#a7aca5',f.x,(low+y)/2,f.z,1.82,y-low,1.79,0,p.yaw)
    m.box('#858989',f.x,low+.49,f.z,2.78,1.38,3.19,0,p.yaw)
    for(const sign of [-1,1]){
      const r=local(p,.932*sign,z+d*width*.268)
      m.box('#919792',r.x,(low+y)/2,r.z,.063,y-low,.37,0,p.yaw)
    }
  }
}
