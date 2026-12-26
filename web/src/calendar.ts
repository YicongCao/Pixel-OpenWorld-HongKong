import { clamp } from './road.ts'
import type { Game } from './journey.ts'

type Clock=Pick<Game,'time'|'hour'|'day'|'rain'|'recovering'|'weatherSince'>

// The fair and small pitch are temporary game events on the Art Park lawn.
// No dates, opening times or inhabitants here represent a real programme.
export function calendar(g:Clock) {
  const {hour:h,rain,day,weatherSince}=g
  const weekend=day%7>=5
  const fair=weekend&&h>=9.5&&h<18.7
  const clearing=!rain&&g.recovering
  const dry=rain?0:clearing?weatherSince:60
  const tables=fair?clamp((dry-9)/9):0
  const wiping=fair&&dry>=2&&dry<11
  const marketVisitors=fair?Math.floor(clamp((dry-13)/18)*(h>=11&&h<16?17:8)):0
  const gameTime=weekend?h>=10&&h<18.5:h>=16.5&&h<18.5
  const playing=gameTime&&dry>=19
  const fans=playing?Math.floor(clamp((dry-19)/14)*(weekend?12:4)):0
  const errands=!fair?'closed':wiping?'clean':dry<2?'cover':tables<1?'restock':'stall'
  return {fair,wiping,tables,playing,fans,marketVisitors,errands,weekend,dry}
}

// One identity, one location. Recompute after time jumps and reloads, so a
// worker cannot be at the shop and the evening meeting place simultaneously.
export const regulars=[
  {id:'clerk',label:'文利店員',start:9,end:19.5,flat:-74,shop:4.36,after:21.31,row:3},
  {id:'porter',label:'送貨員',start:6.5,end:16.5,flat:51,shop:2.3,after:-13.1,row:1},
  {id:'commuter',label:'通勤客',start:8.5,end:18,flat:94,shop:-20,after:6.8,row:2},
]
export function schedule(g:Clock) {
  const h=g.hour
  return regulars.map(person=>{
    const {start,end,flat,shop,after}=person
    const progress=(t:number)=>clamp((h-t)*7.5)
    const off=h<start-.13333334||h>=end+1.93333334
    const atWork=h>=start&&h<end
    const stop=person.id==='commuter'&&g.day%7>=5?12.8:shop
    const atBreak=h>=end+.13333334&&h<end+1.8
    const u=h<start?progress(start-1/7.5):h<end?1:h<end+1.8?progress(end):progress(end+1.8)
    const from=h<start?flat:h<end+1.8?stop:after
    const to=h<end?stop:h<end+1.8?after:flat
    const x=off?flat:u===1?to:from+(to-from)*u
    const phase=off?'home':atWork?'work':atBreak?'supper':'walk'
    return {...person,phase,x,left:to<from,meters:Math.abs(to-from)*u}
  })
}
