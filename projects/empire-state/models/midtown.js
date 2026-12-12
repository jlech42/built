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
    for(const i of sides)for(const j of sides)b.box(x+i*r*.56,y+1*s,z+j*r*.56,.16,2*s,.16,B)
    b.rod(x,h+1.83*s,z,r,3.7*s,0x75543e,M.tank)
    b.part('cone').block(x,h+4.2*s,z,r*2.35,1.11*s,r*2.35,B)
    b.rod(x,h,z,r*1.12,.17,B)
  }
  const decor=rng(37)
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
        if(decor()<.17)puffs.push([q,y+h+.6,r])
      }else if(i===1){
        const wide=2.1+decor()*2.3
        b.box(q,y+.48,r,wide,.96,2.1,0x5c5550,M.roof)
        for(let k=0;k<4;k++)
          b.box(q-wide*.5+(k+.5)*wide/4,y+1.02,r,wide*.25-.08,.16,1.91,0x695f53,M.glass)
      }else b.box(q,y+.63,r,1,.9,5,0x574d43,M.roof)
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
          b.box(x,2.9,z,w+.22,5.8,d+.22,tone(shade,.78),M.office,3.97,5.8)
          b.box(x,5.76,z,w+.45,.41,d+.45,shade)
          if(shape<4){
            const count=Math.floor(w/5.5), awning=[0x77392a,0x355249,0x4b4e55,0x857055][shape]
            for(const s of sides)for(let k=0;k<count;k++){
              const t=x+((k+.5)/count-.5)*w
              b.box(t,3.93,z+s*(d/2+.62),w/count-.48,.46,1.41,awning,M.timber)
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
    if(type===2||type===5){
      const h=(.17+decor()*.16)*Math.min(110,height)
      const metal=type===2?0x5c6d60:0x68523e
      for(let i=0;i<6;i++){
        const size=1-i*.132
        b.box(ox,height+h*(i+.5)/6,oz,a*size,h/6+.04,e*size,metal,M.metal)
      }
      b.rod(ox,height+h+3,oz,.35,6,B)
    }else if(b===city)roof(b,ox,height,oz,a,e,close)
  }
  // Street plane has a real hole between 33rd and 34th. The block to its
  // west stays intact throughout excavation and the two basement levels.
  const [w,d]=lot
  for(const s of sides){
    street.box(s*(w*.5+1200),-.34,0,2400,.55,5500,0x605950,M.asphalt)
    street.box(0,-.34,s*(d*.5+1375),w,.55,2750,0x605950,M.asphalt)
    street.box(0,.03,s*(d*.5+1.8),w,.22,3.6,0xa8a096,M.concrete)
  }
  street.box(w/2+2,.03,0,4,.23,d+7.2,0xa8a096,M.concrete)
  for(let j=-28;j<=28;j++){
    const z=j*79.25+(j<0?-12.2:0)
    for(let i=0;i<avenues.length-1;i++){
      const left=avenues[i]+15.24,right=avenues[i+1]-15.24
      if(Math.abs(z)>2000&&i<3)continue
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
          const stepped=random()<(j<-1&&j>-22?.099:.043)&&width>=19
          let h=Math.floor(3+random()**1.45*9+random()**2*5)*3.28
          if(stepped) h=53+random()**2*86
          if(near)h=Math.min(h,Math.hypot(a,c)<146?36:56)
          if((j===-1||j===1)&&Math.abs(a)<75)h=Math.max(17,Math.min(h,30))
          if(Math.abs(z)<170&&a>82&&a<240)h=Math.min(h,29)
          if(j===1&&a>92&&a<129)h=44
          if(Math.abs(a)>920)h*=.63
          const landmark=(j===-8&&(Math.abs(a-455)<33||Math.abs(a-551)<39)) ||
            (j===-9&&Math.abs(a-551)<37)||(j===-6&&a>90&&a<162)||
            (j===-11&&Math.abs(a-367)<48)||(j===-10&&Math.abs(a-411)<21)
          if(!landmark)building(batch,a,c,width-gap,depth,h,near,stepped,choose(stepped?tower:color))
          x+=width
        }
      }
    }
  }
  // Eastern Midtown. Distinctive period landmarks behind the high steel.
  building(city,133,-486,57,54,164,false,true,0x9c836c)
  building(city,455,-634,64,52,198,false,true,0xb19372)
  building(city,367,-870,96,57,172,false,true,0xb9a488)
  building(city,411,-805,46,41,130,false,true,0xb6a483)
  building(city,145,435,60,56,166,false,true,0xbaaf9c)
  building(city,-425,-720,61,51,133,false,true,0xa18971)
  city.box(-118,1,-684,163,2,136,0x555b36,M.trees)
  city.box(14,12,-684,92,24,136,0xd4c8a8,M.office,4,8)
  chrysler(city,551,-690)
  // The layered skyline continues across the water in long low bands.
  for(const s of sides){
    for(let i=0;i<178;i++){
      const w=30+decor()*97,h=6+decor()**3*64
      const x=s*((s>0?2460:3790)+decor()*450),z=decor()*6000-3000
      far.box(x,h/2,z,w,h,90,choose(color),M.office,3.3,3.91)
    }
  }
  // A thin edge of piers, the Hudson and a band of the Jersey shore.
  for(const s of sides){
    const shore=s>0?1660:2250
    far.box(s*(shore+930),-.18,0,1860,.24,7000,0x5d757c,M.water)
    for(let i=-22;i<23;i++){
      const x=s*(shore+55),z=i*104
      far.box(x,1,z,186,2,44,0x95826c)
      far.box(x,6,z,157,11,30,0x675d53,M.masonry,4,3.2)
    }
  }
  far.box(0,-16.8,0,25000,1.6,25000,0x868580,M.roof)
  // Fixturing and corner lamps along the three public sides.
  for(const s of sides)for(let i=-3;i<=3;i++){
    const x=i*20,z=s*33.2
    street.rod(x,3.4,z,.094,6.8,0x303838)
    street.cable([x,6.77,z],[x,7.1,z+s*1.45],.084)
    street.rod(x,6.94,z+s*1.45,.24,.33,0xe1b675,M.luminous,.34)
    street.rod(x,.68,z,.19,1.34,0x303838)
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

function chrysler(b,x,z){
  // Stylized 1930 profile. Stacked arches narrow toward the needle.
  for(const [h,w] of [[75,64],[129,46],[184,34],[215,29],[239,23]]){
    b.box(x,h/2,z,w,h,w,0xcac0ae,M.office,2.8,3.4)
  }
  for(let i=0;i<7;i++){
    const rad=16-i*1.64,y=230+i*7
    b.rod(x,y,z,rad,13,0xb7b6ae,M.metal)
    for(let k=0;k<4;k++)for(let j=-6;j<=6;j++){
      const a=k*Math.PI/2,t=j/6
      const h=Math.sqrt(1-.94*t*t)*rad
      b.box(x+Math.cos(a)*rad*t+Math.sin(a)*rad*.85,y+h*.5,z-Math.sin(a)*rad*t+Math.cos(a)*rad*.85,rad*.18,h+4,.95,0xd1cec7,M.metal,0,0,a)
    }
  }
  b.part('cone').block(x,296,z,5.7,46,5.7,0xa5a8a2,M.metal)
}
