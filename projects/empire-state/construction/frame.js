import {plate,level,clamp,halfDepth,rng} from '../research/survey.js'
import {surface as M, tone, Batch} from '../models/kit.js'

export const colors={steel:0x535052, web:0x474247, edge:0x6a5e52, angle:0x4a4440,
  trim:0xc2c0b6, stone:0xe3d5ba, deck:0xaa9980, concrete:0xb4a898, black:0x201f22}
const C=colors, signs=[-1,1]
const centerGrid=[-27.9,-22.2,-14.5,-8.6,-2.86,2.86,8.6,14.5,22.2,27.9]
// Preserve through columns across changes in plate. Uppermost and base
// grids are simplified. X runs along the street façades.
export function axes(n){
  const p=plate(n), xs=centerGrid.filter(x=>Math.abs(x)<p.w-.82)
  if(n<21) xs.push(-35.7,35.7,-41.5,41.5)
  if(n<6) xs.push(-47.3,47.3,-53.1,53.1,-58.9,58.9)
  xs.push(-p.w+.41,p.w-.41)
  return xs.sort((a,b)=>a-b)
}
export function lineZ(p,x){
  const h=halfDepth(p,x)-.41
  const z=[-25,-20,-14.3,-8.6,-2.85,2.85,8.6,14.3,20,25].filter(v=>Math.abs(v)<h-1)
  return [-h,...z,h]
}
export const flange={center:.44,thickness:.13}
export const stub=.46
export const pick = {width:.45,x:plate(43).w-.41,z:-plate(43).h+.41,y:level(43)+stub,height:level(45)-level(43)-stub}
export function column(b,x,z,low,high,width,detail=false,mat=C.steel){
  if(high<=low)return
  const y=(low+high)/2,h=high-low
  if(!detail){b.box(x,y,z,width,h,width,mat,M.steel);return}
  b.box(x,y,z,width*.2,h,width*.92,mat,M.steel)
  for(const side of signs)b.box(x,y,z+side*width*flange.center,width,h,width*flange.thickness,C.edge,M.steel)
  b.box(x,low+.14,z,width+.04,.27,width+.035,C.web,M.steel)
}

// Frame, formwork, slab and curtain wall share a calendar but advance
// independently. Emit one batch per layer, ordered by floor.
function skeleton(b,n){
  const low=level(n-1),high=level(n), p=plate(n-1)
  const grid=axes(n-1), wide=n<21?.57:n>71?.33:.44
  // Columns extend to the next joint. The leading two-story lift has its
  // own time function in the plant, so omit the fixed duplicate.
  for(let i=0;i<grid.length;i++){
    const x=grid[i], zs=lineZ(p,x)
    for(const z of zs){
      if((n===44||n===45)&&Math.abs(x-pick.x)<.001&&Math.abs(z-pick.z)<.001)continue
      // The two basement levels share the columns set on the grillages.
      if(n>1)column(b,x,z,low,high,wide,false)
    }
    b.box(x,high-.32,0,.26,.54,zs.at(-1)*2,C.steel,M.steel)
    if(i===0)continue
    const l=grid[i-1],w=x-l,depth=Math.min(zs.at(-1),lineZ(p,l).at(-1))
    for(const z of lineZ(p,(x+l)/2)){
      if(Math.abs(z)>depth+.1)continue
      b.box(x-w/2,high-.32,z,w,.5,.24,C.web,M.steel)
      if(Math.abs(z)>depth-.12)for(const dy of [-.25,.25])
        b.box(x-w/2,high-.32+dy,z,w,.055,.38,C.edge,M.steel)
    }
    if(w>3)for(const f of [.333,.667])b.box(l+w*f,high-.21,0,.14,.31,2*depth,C.angle,M.steel)
  }
  // Perimeter girders trace the H, including the four reentrant corners.
  for(const [a,d,h] of p.parts)for(const s of signs){
    b.box((a+d)/2,high-.32,s*(h-.32),d-a-.36,.53,.29,C.web,M.steel)
    if(h>p.center+.1){
      for(const x of [a+.4,d-.4]){
        b.box(x,high-.31,s*(h+p.center)/2,.25,.5,h-p.center,C.edge,M.steel)
        if(Math.abs(x-pick.x)<.02&&s<0&&(n===44||n===45))continue
        column(b,x,s*(h-.42),low,high,wide)
      }
    }
  }
}
function slab(b,n){
  const p=plate(Math.max(n-1,1)), y=level(n)-.08
  for(const [a,d,h] of p.parts)b.box((a+d)/2,y,0,d-a-.04,.16,h*2-.05,C.concrete,M.concrete,p.w,n)
}
function walls(b,n,pass,lag=false){
  const p=plate(n), y=level(n), tall=level(n+1)-y, base=n<6
  const random=rng(n*13+755)
  const wall=(x,z,angle,w,count,pattern='pair')=>{
    const ca=Math.cos(angle), sa=Math.sin(angle)
    // local +z faces outward
    const box=(a,h,offset,width,height,depth,c,m,u,v)=>{
      b.box(x+ca*a+sa*offset,y+h,z-sa*a+ca*offset,width,height,depth,c,m,u,v,angle)
    }
    const bay=w/count
    // One end of a run can still be open when the leading bay reaches
    // the next level. Split only the active office floors into two streams.
    const early=n===6||n===7,stagger=early||n>12&&n<72
    if(pass==='stone'&&!stagger)box(0,tall/2,-.63,w,tall,.32,0x423938,M.brick)
    for(let i=0;i<count;i++){
      if(early&&pass!=='glass'&&lag!==(i%4!==1))continue
      let num=2
      const edge=Math.min(i,count-1-i)
      if(pattern==='narrow'&&i!==2)num=1
      if(pattern==='high'&&i===1)num=3
      if(pattern==='ends'&&((n<25&&edge===0)||(n>=72&&edge===0)))num=1
      if(pattern==='single')num=1
      const t=-w/2+(i+.5)*bay
      const width=Math.min(bay*(base?.75:num===1?.4:.67),num*(base?2.1:1.58))
      const sill=tall*(base&&n===1?.08:.22), pane=tall-sill-.22
      if(pass==='trim'){
        box(t,sill*.34,-.15,width,sill*1.27,.28,0xa6a8a6,M.spandrel,num)
        for(const side of signs)box(t+side*(width-.075)/2,sill+pane/2,-.047,.075,pane+.17,.24,C.trim,M.metal,1)
        box(t,sill+pane+.044,-.047,width,.088,.24,C.trim,M.metal,1)
      } else if(pass==='stone'){
        const stone=tone(C.stone,.95+.085*random()),side=(bay-width)/2
        if(stagger){
          const trailing=i<count*(.42+.14*Math.sin(n*.72+x+z))
          if(!early&&trailing!==lag)continue
          box(t,tall/2,-.63,bay,tall,.32,0x423938,M.brick)
        }
        box(t,sill+pane/2,-.049,width-.145,pane,.04,0x242529,M.plain)
        for(const k of signs){
          const off=t+k*(width+side)/2
          box(off,tall/2,-.165,side-.009,tall-.012,.65,stone,M.limestone,n,base?1:0)
          box(t+k*(width/2+.09),tall/2,.184,.17,tall,.15,0xd5c7af,M.limestone,n)
          if(n===5||plate(n+1)!==p)
            box(off,tall-.12,.13,side,.28,.45,C.trim,M.metal)
        }
      } else {
        // The glass shader adds individual sash bars and varied blinds.
        box(t,sill+pane/2,-.006,width-.16,pane-.02,.06,0x40484a,M.window,num,random())
      }
    }
  }
  for(const s of signs){
    const a=s===1?0:Math.PI
    for(const [l,r,h,count] of p.parts){
      const pattern=n<25&&h>p.center?'narrow':n>=25&&h>p.center?'high':'pair'
      wall((l+r)/2,s*h,a,r-l,count,pattern)
    }
    for(let i=1;i<p.parts.length;i++){
      const [l,,h]=p.parts[i],prev=p.parts[i-1][2]
      if(Math.abs(prev-h)<.01)continue
      wall(l,s*(h+prev)/2,prev>h?Math.PI/2:-Math.PI/2,Math.abs(prev-h),1,'single')
    }
    const h=p.parts[0][2]
    wall(s*p.w,0,s*Math.PI/2,h*2,p.ends,'ends')
  }
}
export function tower(){
  // Layer streams are sorted by activation date. Capping the instance count
  // makes rewinds O(log n) without reallocating geometry.
  function layer(lo,hi,emit,key,cutaway=false){
    const b=new Batch(),counts=[0]
    for(let i=lo;i<=hi;i++){emit(b,i);counts.push(b.boxes.count)}
    return {b,key,cutaway,count:s=>counts[clamp(Math.floor(s[key]+.00001)-lo+1,0,counts.length-1)]}
  }
  return [
    layer(1,86,(b,n)=>{if(n===1)skeleton(b,0);skeleton(b,n)},'steel'),
    layer(1,86,slab,'concrete',true),
    layer(6,85,(b,n)=>{walls(b,n,'trim');if(n===8)for(const j of [6,7])walls(b,j,'trim',true)},'trim',true),
    layer(6,85,(b,n)=>{walls(b,n,'stone');if(n===7||n===8)walls(b,n-1,'stone',true)},'stone',true),
    layer(14,72,(b,n)=>walls(b,n-1,'stone',true),'stone',true),
    layer(6,85,(b,n)=>walls(b,n,'glass'),'windows',true),
    layer(1,5,(b,n)=>{walls(b,n,'trim');walls(b,n,'stone');walls(b,n,'glass')},'base',true)
  ]
}
