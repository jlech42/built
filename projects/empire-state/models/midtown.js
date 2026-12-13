import {landmarks} from './cityLandmarks.js'
import {Batch, surface as M, tone} from './kit.js'
import {rng,lot} from '../research/survey.js'
// Manhattan street grid. This is a period setting, not a parcel survey.
// Fifth, Madison, Park, Lexington, Third, etc. are measured along +X.
const avenues=[-2230,-1910,-1630,-1350,-1070,-790,-510,-215,80,220,362,505,646,895,1130,1385,1630]
const sides=[-1,1]
const color=[0x876551,0xa98669,0x87695b,0x9d8875,0x75564a,0xb49b81,0x886f60,0xc1b098,0x998879,0x795c4d,0x9d7055]
const tower=[0xd1bc9c,0xd0c8b9,0xaf9277,0xb2a08d,0xc2b7a5]
const B=0x403d3a
export function midtown(){
  const random=rng(1929), choose=arr=>arr[Math.floor(random()*arr.length)]
  const city=new Batch(),far=new Batch(), street=new Batch(),puffs=[]
  function waterTower(b,x,y,z,s){
    const h=y+1.67*s, r=1.7*s
    if(Math.hypot(x,z)>400)b.box(x,y+.84*s,z,r,1.68*s,r,B)
    else for(const i of sides)for(const j of sides)b.box(x+i*r*.56,y+s,z+j*r*.56,.16,2*s,.16,B)
    b.rod(x,h+1.83*s,z,r,3.7*s,0x75543e,M.tank)
    b.part('cone').block(x,h+4.2*s,z,r*2.35,1.11*s,r*2.35,B)
    b.rod(x,h,z,r*1.12,.17,B)
    if(Math.hypot(x,z)<318)for(const k of sides){
      b.beam(x-r*.55,y,z+k*r*.56,x+r*.55,h,z+k*r*.56,.12,.11,B)
      b.beam(x+r*.55,y,z+k*r*.56,x-r*.55,h,z+k*r*.56,.12,.11,B)
      b.rod(x,h+s*(1.9+k*1.13),z,r+.043,.098,B,M.steel)
    }
  }
  const decor=rng(37), detail=rng(42), distant=rng(161)
  function roof(b,x,y,z,w,d,close){
    const size=Math.min(7,w*.26,d*.27)
    const side=decor()<.5?-1:1
    const off=x+side*w*.17
    if(decor()<.69){
      const h=1.9+decor()*3.1
      b.box(off,y+h/2,z-.1*d,size,h,size*1.27,choose(color),M.brick)
      b.box(off,y+h,z-.1*d,size+.42,.18,size*1.27+.42,0x493f35,M.roof)
    }
    if(decor()<.57 && w>10)waterTower(b,x-side*w*.245,y,z+d*.21,.66+decor()*.64)
    const vents=close?3:1
    for(let i=0;i<vents;i++){
      const q=x+(decor()-.5)*w*.75, r=z+(decor()-.5)*d*.72
      if(i===0){
        const h=2.74+decor()*3.26
        b.box(q,y+h*.5,r,1.26,h,.92,0x684835,M.brick)
        if(close){
          b.box(q,y+h,r,1.55,.21,1.1,0x3f342e)
          for(let k=-1;k<2;k++)b.rod(q+k*.4,y+h+.36,r,.143,.54,0x6d5346)
        }
        if(decor()<(close?.36:.22))puffs.push([q,y+h+.6,r])
      }else if(i===1){
        const wide=2.1+decor()*2.3
        b.box(q,y+.48,r,wide,.96,2.1,0x5c5550,M.roof)
        for(let k=0;k<4;k++)
          b.box(q-wide*.5+(k+.5)*wide/4,y+1.02,r,wide*.25-.08,.16,1.91,0x695f53,M.glass)
      }else b.box(q,y+.63,r,1,.9,5,0x574d43,M.roof)
    }
    // Stagger the banks of skylights on deep loft roofs. Cap the vents
    // separately so that even distant roofs pick up the raking light.
    if(close&&w>13&&d>15&&detail()<.63){
      const q=x+side*w*.18
      for(let i=-1;i<=1;i++){
        const z1=z+d*.31
        b.box(q+2.03*i,y+.33,z1,1.92,.66,2.68,B,M.roof)
        for(const k of sides)b.beam(q+2.03*i,y+1.21,z1,q+2.03*i+.91*k,y+.67,z1,2.62,.115,0x516572,M.glass)
      }
    }
    if(close){
      for(const k of sides){
        b.box(x,y+.46,z+k*(d/2-.17),w,.92,.34,0x74675a)
        b.box(x+k*(w/2-.17),y+.46,z,.34,.92,d,0x74675a)
      }
    }
  }
  // Commercial street walls give way to shorter lofts, varied set-back
  // towers and occasional metal roofs. Details are seeded, even on rewind.
  function building(b,x,z,w,d,height,close,stepped,shade){
    const shape=Math.floor(decor()*6)
    const type=stepped&&height>40?shape:6
    const sections=[
      [[.41,1],[.58,.88],[.86,.68],[.97,.56],[1,.35]],
      [[.48,1],[.61,.72],[.95,.52],[1,.44]],
      [[.81,1],[.9,.83],[1,.74]],
      [[.39,1],[.48,.84],[.53,.8],[.88,.71],[1,.66]],
      [[.67,1],[.72,.89],[1,.56]],
      [[.58,1],[1,.71]],
      [[1,1]]
    ][type]
    let base=0
    const pane=1.95+decor()*1.39,kind=decor()<.48?M.office:M.masonry
    const story=3.16+decor()*.74
    const facing=decor()<.5?1:-1, shift=decor()-.5
    let ox=x,oz=z,a=w,e=d
    for(const [fraction,size] of sections){
      const y=height*fraction
      a=w*size
      e=d*(size+(1-size)*.2)
      ox=x+shift*(w-a)*.62
      oz=z+facing*(d-e)*.31
      b.box(ox,(base+y)*.5,oz,a,y-base,e,shade,kind,pane,(y-base)/Math.max(1,Math.round((y-base)/story)))
      if(close||stepped&&b===city){
        b.box(ox,y-.177,oz,a+.75,.35,e+.75,tone(shade,1.08))
        b.box(ox,y-.71,oz,a+.38,.22,e+.38,tone(shade,.68))
        if(close&&base===0){
          if(shape===2||shape===4)for(let j=1;j<w/4;j++){
            const q=x-w/2+j*4
            for(const s of sides)b.box(q,y*.5,z+s*d/2,.42,y,.37,tone(shade,1.085))
          }
          b.box(x,2.9,z,w+.22,5.8,d+.22,tone(shade,.78),M.office,3.97,5.8)
          b.box(x,5.76,z,w+.45,.41,d+.45,shade)
          if(shape<4){
            const count=Math.floor(w/5.5), awning=[0x77392a,0x355249,0x4b4e55,0x857055][shape]
            for(const s of sides)for(let k=0;k<count;k++){
              const t=x+((k+.5)/count-.5)*w
              b.box(t,3.93,z+s*(d/2+.62),w/count-.48,.46,1.41,awning,M.timber,1)
              b.box(t,3.61,z+s*(d/2+1.22),w/count-.48,.32,.23,awning)
            }
          }
          if(shape%3===0)for(const k of sides)for(let h=7;h<y-1;h+=story){
            b.box(x+w*.19,h,z+k*(d/2+.56),3.2,.18,1.36,B)
            b.box(x+w*.19,h+1,z+k*(d/2+1.23),3.2,.09,.077,B)
            for(let i=-1;i<=1;i++)b.box(x+w*.19+i*1.51,h+.51,z+k*(d/2+1.23),.082,1,.076,B)
            b.beam(x+w*.19-1.2,h,z+k*(d/2+.79),x+w*.19+1.2,h+story,z+k*(d/2+.79),.15,.43,B)
          }
        }
      }
      base=y
    }
    // Street-facing roof parapets and open sign backs. Independent of
    // the seeded parcel sequence and without invented advertising.
    if(b===city&&type===6&&w>13){
      const side=z<0?1:-1,r=z+side*(d/2-.24)
      b.box(x,height+.49,r,w,.98,.39,tone(shade,.73))
      b.box(x,height+1,r,w+.2,.17,.61,shade)
      if(close&&shape===1){
        for(const k of [-4,0,4]){
          b.box(x+k,height+2,r,.16,4,.19,B)
          b.beam(x+k,height,r-3*side,x+k,height+3.8,r,.15,.14,B)
        }
        for(let i=-4;i<=4;i++)b.box(x+i,height+2.77,r+.09*side,.82,1.67,.12,0x834a36)
        for(const h of [2,3.51])b.box(x,height+h,r,9,.12,.1,B)
      }
    }
    if(type===2&&height<125){
      const h=(.17+decor()*.16)*Math.min(110,height)
      const metal=0x5c6d60
      b.box(ox,height+h*.5,oz,a,h,e,metal,M.metal,-1,.23)
      b.rod(ox,height+h+3,oz,.35,6,B)
    }else if(b===far){
      if(Math.hypot(ox,oz)<1380&&distant()<.68){
        const h=2.2+distant()*4
        b.box(ox+a*.19,height+h/2,oz-e*.16,Math.min(7,a*.28),h,Math.min(6,e*.29),B,M.roof)
      }
    }else{
      roof(b,ox,height,oz,a,e,close)
      if(height>65){
        for(let i=0;i<=6;i++)for(const k of sides){
          b.box(ox+a*(i/6-.5),height*.87,oz+k*e/2,.57,height*.27,.76,tone(shade,1.12))
          b.box(ox+k*a/2,height*.87,oz+e*(i/6-.5),.76,height*.27,.57,tone(shade,1.12))
        }
      }
    }
  }
  // Street plane has a real hole between 33rd and 34th. The block to its
  // west stays intact throughout excavation and the two basement levels.
  const [w,d]=lot
  for(const s of sides){
    const span=(s>0?1660:2250)-w*.5
    street.box(s*(w+span)/2,-.34,0,span,.55,5500,0x605950,M.asphalt)
    street.box(0,-.34,s*(d*.5+1375),w,.55,2750,0x605950,M.asphalt)
    street.box(0,.03,s*(d*.5+1.8),w,.22,3.6,0xa8a096,M.concrete)
  }
  street.box(w/2+2,.03,0,4,.23,d+7.2,0xa8a096,M.concrete)
  for(let j=-28;j<=28;j++){
    const z=j*79.25+(j<0?-12.2:0)
    for(let i=0;i<avenues.length-1;i++){
      const left=avenues[i]+15.24,right=avenues[i+1]-15.24
      if(Math.abs(z)>2000&&i<3)continue
      if(i===8&&j>=8&&j<=10||i===9&&j===7)continue // Madison Square and New York Life
      if(i===7&&(j===-8||j===-9))continue // Bryant Park and the library
      const near=Math.abs(z)<280&&left<325&&right>-300
      const batch=Math.abs(z)<545&&left<600&&right>-630?city:far
      if(near && (j||i!==7))street.box((left+right)/2,.045,z,right-left+7,.21,67.7,0xa3927d,M.concrete)
      const stop=j===0&&i===7 ? -w/2:right
      if(j===0&&i===7) street.box((left+stop)/2,.03,0,stop-left,.22,d+7,0xa3927d,M.concrete)
      for(const side of sides){
        let x=left
        while(x<stop-1){
          const outside=batch===far
          let width=Math.min(stop-x,(outside?18:9)+random()*(outside?41:25))
          if(stop-x-width<12)width=stop-x
          const depth=outside?30:15+random()*15
          const a=x+width/2, c=z+side*(d/2-depth/2)
          const gap=random()<.15?1.7:.22
          // Concentrate the high skyline around the office and garment
          // districts. The waterfront falls away to a lower industrial belt.
          const core=j<-4&&j>-19&&a>-680&&a<640
          const stepped=random()<(core?.073:.025)&&width>=19
          let h=Math.floor(3+random()**1.45*9+random()**2*5)*3.28
          if(stepped) h=53+random()**2*86
          if(near)h=Math.min(h,Math.hypot(a,c)<146?36:56)
          if((j===-1||j===1)&&Math.abs(a)<75)h=Math.max(17,Math.min(h,30))
          if(Math.abs(z)<170&&a>82&&a<240)h=Math.min(h,29)
          if(j===1&&a>92&&a<129)h=44
          if(Math.abs(a)>920)h*=.51
          if(!core&&stepped&&Math.abs(a)>650)h*=.72
          const landmark=(j===-8&&i===10&&x+width>417) ||
            (j===-9&&i===11&&x<589)||(j===-6&&a>90&&a<162)||
            (j===0&&i===4&&x+width>-889)||
            (j===10&&i===9)||(j===9&&i===9&&x<263&&side===1)||
            (j===-11&&Math.abs(a-367)<48)||(j===-10&&Math.abs(a-411)<21)
          if(!landmark)building(batch,a,c,width-gap,depth,h,near,stepped,choose(stepped?tower:color))
          x+=width
        }
      }
    }
  }
  // Eastern Midtown. Distinctive period landmarks behind the high steel.
  building(city,133,-486,57,54,164,false,true,0x9c836c)
  building(city,367,-870,96,57,172,false,true,0xb9a488)
  building(city,411,-805,46,41,130,false,true,0xb6a483)
  building(city,-425,-720,61,51,133,false,true,0xa18971)
  landmarks(city)
  // The layered skyline continues across the water in long low bands.
  for(const s of sides){
    for(let i=0;i<178;i++){
      const w=30+decor()*97,h=6+decor()**3*64
      const x=s*((s>0?2460:3790)+decor()*450),z=decor()*6000-3000
      far.box(x,h/2,z,w,h,90,choose(color),M.office,3.3,3.91)
    }
  }
  // Continue the low industrial shore beyond the East River so water
  // reads between two banks when looking southeast from the high steel.
  far.box(3330,-.47,0,2070,1.36,8000,0x696052,M.asphalt)
  for(let j=-44;j<45;j++){
    for(let i=0;i<8;i++){
      const x=2345+i*88+distant()*28,z=81*j+distant()*16
      const h=6+distant()**1.64*26
      far.box(x,h/2,z,34+distant()*52,h,35+distant()*37,choose(color),M.masonry,3.2,3.74)
      if(distant()<.16)far.box(x,h+11,z,3.3,22,3.3,0x563931,M.brick)
    }
  }
  // A thin edge of piers, the Hudson and a band of the Jersey shore.
  for(const s of sides){
    const shore=s>0?1660:2250
    far.box(s*(shore+930),-.18,0,1860,.24,7000,0x5d757c,M.water)
    for(let i=-22;i<23;i++){
      const span=85+distant()*113
      const x=s*(shore-39+span*.5),z=i*104
      far.box(x,1,z,span,2,44,0x95826c)
      if(distant()<.81)far.box(x,6,z,span-21,11,30,0x675d53,M.masonry,4,3.2)
      if(distant()<.34){
        const ship=x+s*(157+distant()*220)
        far.box(ship,3,z,21,7,97,0x353632)
        far.box(ship,8,z-7,18,7,63,0xaaa49a,M.office,3,3)
        far.rod(ship,18,z,3.3,14,0x723f34)
        for(const k of sides)far.rod(ship,14,z+37*k,.37,19,B)
      }
    }
  }
  far.box(0,-16.8,0,25000,1.6,25000,0x868580,M.roof)
  // Fixturing and corner lamps along the three public sides.
  for(const s of sides)for(let i=-3;i<=3;i++){
    const x=i*20,z=s*33.94
    street.rod(x,3.4,z,.094,6.8,0x303838)
    street.cable([x,6.77,z],[x,7.1,z+s*1.45],.084)
    street.rod(x,6.94,z+s*1.45,.24,.33,0xe1b675,M.luminous,.34,1)
    street.rod(x,.68,z,.19,1.34,0x303838)
  }
  for(const x of [68.44,91.96])for(const z of [-62,-33.5,33.5,50]){
    street.rod(x,3.62,z,.123,7.24,0x263630,M.metal)
    street.rod(x,1.09,z,.222,2.18,0x263630,M.metal)
    for(const k of sides){
      street.cable([x,7.11,z],[x,7.65,z+1.34*k],.092)
      street.part('round').block(x,7.92,z+1.34*k,.51,.66,.51,0xf8ecd4,M.luminous,.74,1)
    }
  }
  // The elevated line west of the site, with an open steel deck.
  city.box(-215,8.4,0,9.55,.81,2600,0x473d35,M.timber)
  for(const k of sides){
    city.box(-215+k*4.61,8.54,0,.34,1.75,2600,B,M.steel)
    for(const i of sides)city.box(-215+k*2.21+i*.77,9,0,.12,.35,2600,B,M.steel)
    for(let z=-1280;z<1280;z+=17){
      city.box(-215+k*3.87,4,z,.68,8,.75,B,M.steel)
      city.beam(-215+k*3.87,5,z,-215+k*3.87,8,z+3*k,.56,.61,B)
    }
  }
  return {city,far,street,puffs}
}
