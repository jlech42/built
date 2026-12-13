import {kit} from './site.js'

// Pull the rounded ends on the miniature into points. Preserve the roots,
// which blend into the sculpted hair, and leave the adjacent forearm alone.
const rays=[[-3.83,32.91,-1.46],[-3.42,34.04,.27],[-1.24,35.07,.99],
 [.81,35.43,1.31],[3.01,34.93,.36],[4.56,34.04,-.83],[4.96,32.9,-2.3]]
export function refine(x,y,z){
 // The low left ray extends beyond the old forearm exclusion. Taper
 // by distance along its axis so the tip cannot fold back on itself.
 if(x< -2.48&&y>32.2&&y<33.42&&z<-.73){
   const u=Math.min(1,(-x-2.48)/2.04)
   return [x-.44*u, y+(33.08-y)*u, z+(-1.26-z)*u]
 }
 if(y>32.2&&y<36&&x> -4.16){
   for(const [tx,ty,tz] of rays){
     const d=Math.hypot(x-tx,y-ty,z-tz)
     if(d>1.48)continue
     const a=1-d/1.48
     return [x+(tx-x)*a+(tx-.46)*a*.26,y+(ty-y)*a+(ty-32)*a*.26,z+(tz-z)*a+(tz+1.6)*a*.26]
   }
 }
 if(y>29&&y<31.85&&z>-.15&&x>-.84&&x<1.71){
   // Undercut the brow, lip and cheek planes lost in the reduction.
   const u=x-.4+.1*z
   const relief=(cx,cy,w,h)=>Math.exp(-(((u-cx)/w)**2+((y-cy)/h)**2))
   z+=.075*relief(0,29.56,.43,.086)-.069*relief(0,29.49,.38,.045)+.058*relief(0,29.41,.32,.08)
   for(const side of [-1,1]){
     z+=.122*relief(side*.55,31.23,.44,.115)-.061*relief(side*.55,31,.31,.079)
     z+=.078*relief(side*.55,30.9,.28,.071)+.082*relief(side*.77,30.55,.34,.26)
   }
 }
 return [x,y,z]
}

export function gallery(torch=false){
 const {box,bar,finish}=kit()
 const bronze=0xbb7044,shadow=0x402c23,gilt=0xda9158
 const [cx,cy,cz,r]=torch?[-6.02,42,4.68,1.69]:[.35,33.1,-1.64,2.215]
 const span=torch?2*Math.PI:Math.PI*1.11,count=torch?36:25
 function point(a,y,radius=r){
   return [cx+radius*Math.sin(a),cy+y-(torch?0:.34*(1-Math.cos(a))),cz+radius*Math.cos(a)]
 }
 for(let j=0;j<count;j++){
   const a=span*(j/count-.5),b=a+span/count
   for(const y of (torch?[-.32,-.24,.21,.48]:[-.31,-.24,.19,.29])){
     bar(point(a,y),point(b,y),y<0?.081:.058,gilt)
   }
   bar(point(a,-.28),point(a,torch?.48:.22),torch?.042:.087,bronze)
   if(torch){
     bar(point(a,-.28),point(b,.21),.027,bronze)
     bar(point(b,-.28),point(a,.21),.027,bronze)
     bar(point(a,-.32),point(a,-.89,.89),.073,bronze)
   }else{
     const mid=(a+b)/2
     box(...point(mid,-.047,r-.05),.255,.426,.088,shadow,mid)
     box(...point(mid,-.047,r),.024,.395,.03,bronze,mid)
     box(...point(a,-.078,r+.037),.063,.068,.044,gilt,a)
   }
 }
 const out=finish()
 out.material.metalness=.42;out.material.roughness=.46
 out.castShadow=out.receiveShadow=true
 return out
}
