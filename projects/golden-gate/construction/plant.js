import {colors as C,sides,ft} from '../research/survey.js'
const {black,steel,coal,tar,wood,timber,glass,rope}=C

// Detail on the operating side of the existing whirley. Kept in the
// cab's frame so the base, windows and rigging turn with the same boom.
export function cab(kit,x,y,z,angle,scale,incline){
 const {near,place,box,line,pipe}=kit
 const s=scale
 place(x,y,z,angle,()=>near(207,()=>{
   const B=(c,x,y,z,w,h,d)=>box(c,x*s,y*s,z*s,w*s,h*s,d*s)
   const L=(c,x,y,z,X,Y,Z,w)=>line(c,x*s,y*s,z*s,X*s,Y*s,Z*s,w*s)
   B(coal,-4.39,2.318,0,.106,1.73,3.64)
   B(wood,-4.48,2.33,0,.126,1.58,3.35)
   for(let n=-3;n<=3;n++)B(tar,-4.556,2.34,n*.413,.069,1.28,.182)
   B(glass,-.41,3.14,0,.118,.985,3.45)
   for(let n=-1;n<=1;n++)B(timber,-.332,3.13,n*.884,.078,1.093,.123)
   for(let k of sides){
     const z=1.951*k
     B(coal,-2.491,1.492,z,4.163,.113,.216)
     B(wood,-2.415,3.91,z,4.04,.173,.126)
     B(timber,-1.306,2.675,z,1.47,.117,.148)
     B(wood,-1.34,3.166,z,.081,1.01,.109)
     B(timber,-3.13,2.675,z,.967,2.277,.098)
     B(glass,-3.13,3.159,z+.061*k,.674,.75,.048)
     B(steel,-2.801,2.503,z+.098*k,.205,.079,.071)
     B(coal,-2.465,1.407,2.229*k,5.131,.193,.665)
     for(let a of [-4.779,-3.726,-2.344,-1.231,-.248])B(steel,a,2.007,2.514*k,.089,1.25,.088)
     B(steel,-2.494,2.612,2.513*k,4.715,.079,.089)
     // Mast head sheave and the pinned heel.
     L(steel,1.013,1.193,.774*k,1.013,1.193,1.274*k,.45)
     B(coal,1.018,1.248,.924*k,.613,.586,.179)
     const x=1+27.43*Math.cos(incline),h=1.14+27.43*Math.sin(incline)
     L(steel,x,h,.491*k,x,h,.783*k,.492)
     L(tar,x,h,.77*k,x,h,.86*k,.171)
     L(rope,-4.791,1.693,1.992*k,.31,12,.277*k,.073)
   }
   pipe(coal,-3.6*s,5.012*s,-s,.457*s,.875*s)
   pipe(black,-3.6*s,5.38*s,-s,.54*s,.121*s)
   for(let j of sides){
     L(tar,-4.728,1.56,j*1.572,-4.728,4.209,j*1.572,.092)
     B(steel,-4.607,4.17,j*1.571,.331,.092,.081)
   }
 }))
}

// In the rail frame +X points back toward Fort Point. The crane sits on
// trucks spanning both tracks. Four flanged wheels straddle each truck.
export function railCrane(kit){
 const {near,box,line,derrick,person}=kit
 const x=6.73,h=9.09,s=.71,angle=Math.PI,incline=1.01
 for(const k of sides){
   box(coal,x,8.713,k*2.09,5.49,.623,1.753)
   box(steel,x+2.09*k,8.918,0,.536,.325,6.491)
   for(let j of sides){
     const z=2.09*k+j*.72
     for(let v of [-2.131,-1.26,1.26,2.131]){
       line(tar,x+v,8.481,z-.161,x+v,8.481,z+.161,.684)
       line(steel,x+v,8.481,z-.199,x+v,8.481,z+.199,.182)
     }
   }
 }
 box(timber,x,9.057,0,5.901,.209,6.43)
 derrick(x,h,0,angle,s,incline,coal,-5.62)
 cab(kit,x,h,0,angle,s,incline)
 // Project the side steps from the moving truck under the signal crew.
 for(const k of sides){
   box(timber,6.52,8.46,k*3.49,11.487,.165,.87)
   for(const u of [1.04,11.91])line(coal,u,8.346,k*3.49,x,8.875,k*2.64,.194)
 }
 for(let i=0;i<8;i++){
   const k=i%2?1:-1,slot=Math.floor(i/2)
   const xx=slot<2?1.25+slot*1.39:10.25+(slot-2)*1.28
   person(xx,8.5425,k*3.519,i,Math.PI+.52*k,false,false,0,slot===0&&k===1?'signal':slot===1?'lean':'stand')
 }
 near(163,()=>{
   for(let k of sides){
     box(coal,x,9.176,3.117*k,5.91,.096,.113)
     for(let d=-2;d<=2;d++)box(steel,x+d*1.369,9.667,3.117*k,.07,1.101,.084)
     box(steel,x,10.193,3.117*k,5.56,.075,.087)
   }
   // Spares stacked abaft the crane stay clear of the footway.
   for(let d=-1;d<=1;d++)box(d===0?wood:timber,12.29,8.057,.38*d,5.082,.216,.316)
   for(let v of [-1,1])box(tar,12.29+v*1.842,8.081,0,.112,.258,1.159)
 })
}

// The submerged part of the steel guide was lengthened after October's
// failure, retaining a top 25 ft above water. Above it, timber sheer legs
// took the tackle. WCN, January 1935 pp.4–5, 8. Rig angles are inferred.
export function guideTower({phase,near,box,beam,line}){
 const x=7.2,z=-18.5,w=4*ft,d=15*ft,h=25*ft
 for(const [setup,lower,clear] of [[9.51,9.72,9.96],[14.2,14.36,16.23]]){
   phase(lower,clear)
   for(const s of sides){
     const a=x+w*s,b=z+d*s
     for(const k of sides){
       box(steel,a,h/2-.82,z+k*d,.277,h+1.64,.287)
       box(coal,a,7.52,z+k*d,.477,.397,.452)
       beam(steel,a,7.416,z+k*d,12.43,7.675,z+k*d,.274)
     }
     for(let i=0;i<3;i++){
       const y=h-i*3.06
       box(steel,a,y,z,.239,.242,d*2)
       box(steel,x,y,b,w*2,.248,.215)
       for(const k of sides){
         beam(steel,a,y,z+k*d,a,y-3.06,z-k*d,.206)
         beam(steel,x+w*k,y,b,x-w*k,y-3.06,b,.176)
       }
     }
     // Six stays to anchors below water.
     for(let k=-1;k<=1;k++)line(coal,x-w*k,7.18,b,x-13*k,-1,b+s*12,.074)
     line(steel,4.41,11.08,z+s*.7,x-w,h,b,.098)
   }
   phase(setup,clear)
   box(timber,8.56,8.027,z,2.72,.55,12.38)
   for(const s of sides){
     const b=z+s*5.42,t=z+s*.7
     box(coal,10.614,7.521,b,6.816,.472,.492)
     box(coal,8.43,8.42,b,.881,.284,.861)
     beam(wood,8.43,8.48,b,4.41,22.084,t,.546)
     line(tar,4.41,21.76,t,19.91,8.311,z+s*6.62,.091)
     line(coal,4.41,22.009,t,4.41,11.11,t,.091)
     box(coal,4.41,22.029,t,.726,.851,.539)
     near(193,()=>{
       for(let i=1;i<7;i++){
         const u=i/8
         box(tar,8.43-4.02*u,8.48+13.604*u,b-s*4.72*u,.64,.125,.649)
       }
       for(let i=0;i<=5;i++)box(timber,9.43+2.06*i,8.865,z+s*6.431,.107,1.131,.117)
       box(wood,14.58,9.38,z+s*6.431,10.429,.116,.112)
       box(steel,14.58,8.88,z+s*6.431,10.421,.074,.071)
     })
   }
   box(wood,4.41,22.205,z,.643,.484,2.93)
   line(steel,4.41,22.029,z-1.532,4.41,22.029,z+1.532,.274)
   line(coal,4.41,11.08,z-1.147,4.41,11.08,z+1.147,.445)
 }
}
