import {colors as C,sides,mix} from '../research/survey.js'
export function equipment({place,box,pipe,ball,beam,line,near,random}){
 const {tar,coal,iron,steel,black,timber,planks,wood,concrete,cream,rope}=C
 function hut(x,y,z,w,h,d,body=planks,angle=0){
   place(x,y,z,angle,()=>{
     box(body,0,h*.49,0,w,h,d)
     box(tar,0,h+.07,0,w+.45,.25,d+.55)
     for(let k of sides){
       box(timber,0,h-.21,k*d*.5,w+.15,.26,.12)
       box(coal,-.31*w,h*.426,k*d*.502,w*.175,h*.82,.05)
       for(let i=0;i<3;i++){
         const px=w*(i*.177-.035)
         box(C.glass,px,h*.60,k*.504*d,w*.13,h*.27,.05)
         box(cream,px,h*.6,k*(.506*d+.02),.06,h*.27,.07)
       }
     }
     pipe(steel,.25*w,h+.64,-d*.21,.39,1.4)
     pipe(tar,.25*w,h+1.34,-d*.21,.52,.14)
   })
 }
 function mast(x,y,z,h,w=2,c=steel){
   let count=Math.max(2,Math.round(h/(w*1.27)))
   for(let i of sides)for(let j of sides)box(c,x+i*w*.5,y+h*.5,z+j*w*.5,w*.065,h,w*.065)
   for(let i=0;i<count;i++){
     let ay=y+i*h/count,by=ay+h/count
     for(let k of sides){
       let w2=w*.5, v=.033*w
       beam(c,x+k*w2,ay,z-w2,x+k*w2,by,z+w2,v)
       beam(c,x+k*w2,ay,z+w2,x+k*w2,by,z-w2,v)
       beam(c,x-w2,ay,z+k*w2,x+w2,by,z+k*w2,v)
       beam(c,x+w2,ay,z+k*w2,x-w2,by,z+k*w2,v)
       box(c,x,by,z+k*w2,w,v*2,v*2);box(c,x+k*w2,by,z,v*2,v*2,w)
     }
   }
 }
 // A pin-connected lattice boom, two stiff legs and a reeved hoist line.
 function derrick(x,y,z,angle=0,s=1,incline=.87,c=coal,drop=null,cabin=true){
   place(x,y,z,angle,()=>{
     const B=(a,x,y,z,w,h,d)=>box(a,x*s,y*s,z*s,w*s,h*s,d*s)
     const L=(a,x,y,z,X,Y,Z,w)=>beam(a,x*s,y*s,z*s,X*s,Y*s,Z*s,w*s)
     const d=27.43,dx=Math.cos(incline)*d,dy=Math.sin(incline)*d
     const wx=-Math.sin(incline),wy=Math.cos(incline)
     function point(t,j,k){
       const r=.32+.47*Math.sin(Math.PI*t)+.16*(1-t)
       return [1+dx*t+wx*j*r,1.14+dy*t+wy*j*r,k*r]
     }
     pipe(tar,0,s*.38,0,4.25*s,.76*s)
     B(c,-1.66,1,0,6.88,.63,4.42)
     B(steel,-3.68,1.62,0,1.87,.85,4.7)
     if(cabin){
       B(timber,-2.42,2.69,0,4,2.86,3.79)
       B(tar,-2.42,4.16,0,4.42,.24,4.27)
       for(let k of sides)B(C.glass,-1.28,3.18,1.9*k,1.3,.84,.085)
       B(steel,-3.6,4.68,-1,.32,1.66,.32)
     }
     for(let k of sides){
       L(c,-4.93,1.3,k*2.17,.3,12,0,.28)
       L(c,1.73,1,k*1.98,.3,12,0,.235)
       L(rope,.3,12,k*.1,1+dx,1.14+dy,k*.37,.094)
       L(tar,-4.93,1.2,k*2.17,1.5,1,k*2.15,.27)
       for(let j of sides){
         L(c,...point(0,j,k),...point(.47,j,k),.16)
         L(c,...point(.47,j,k),...point(1,j,k),.145)
       }
       for(let i=0;i<17;i++){
         let a=i/17,b=(i+1)/17,j=i%2?1:-1
         L(c,...point(a,j,k),...point(b,-j,k),.083)
         L(c,...point(a,k,j),...point(b,k,-j),.085)
         if(i%2===0)L(c,...point(a,k,-1),...point(a,k,1),.12)
       }
     }
     const hx=1+dx,hy=1.14+dy,end=drop===null?hy*.31:drop/s
     B(c,hx,hy,0,.7,.67,1.34)
     B(steel,.3,12,0,1.12,.7,.84)
     for(let j of sides)L(tar,hx,hy,.19*j,hx,end,.16*j,.057)
     B(tar,hx,end,0,.55,.86,.59)
     B(iron,hx,end-.5,0,.6,.24,.64)
     L(steel,hx,end-.6,0,hx+.21,end-1.38,0,.164)
     L(steel,hx+.21,end-1.38,0,hx+.47,end-1.07,0,.15)
   })
 }
 function platform(x,y,z,w,d,stages=1,thick=1.3){
   for(let n=0;n<stages;n++){
     const h=y-n*2.03
     for(let k of sides){
       box(timber,x,h,z+k*d*.5,w+thick,.24,thick)
       box(timber,x+k*w*.5,h,z,thick,.24,d)
       box(coal,x,h-.22,z+k*(d+thick)*.5,w+thick,.21,.19)
       box(coal,x+k*(w+thick)*.5,h-.22,z,.21,.19,d+thick)
       for(let a of [.47,1.04]){
         box(rope,x,h+a,z+k*(d+thick)*.5,w+thick,.078,.07)
         box(rope,x+k*(w+thick)*.5,h+a,z,.078,.07,d+thick)
       }
       for(let i=0;i<=6;i++){
         const bx=x+(i/6-.5)*(w+thick),bz=z+(i/6-.5)*(d+thick)
         box(coal,bx,h+.11,z+k*(d+thick)*.5,.113,2.12,.117)
         box(coal,x+k*(w+thick)*.5,h+.11,bz,.117,2.12,.117)
         if(i%2===0){
           beam(steel,bx,h-.16,z+k*(d+thick)*.5,bx,h-1.07,z+k*(d-thick)*.5,.124)
           beam(steel,x+k*(w+thick)*.5,h-.16,bz,x+k*(w-thick)*.5,h-1.07,bz,.124)
         }
       }
     }
   }
 }
 const coats=[0x675542,0x463b34,0x334651,0x786b57,0xa1754e,0xbeb59f,0x263239,0xa49373,0x544d44]
 function person(x,y,z,i,angle=0,visitor=false,simple=false,reach=0){
   const coat=coats[i%coats.length],skin=[0xc98a64,0xd09b7d,0x80513a,0xb17a5b][i%4],
     hat=[0xa88b69,0x4d3c29,0x292829,0x7d6248,0xdcc79d][i%5],pants=[coal,tar,0x2d3944,0x3d4851][i%4]
   const s=.91+.126*random(),forward=visitor?0:i%4===0?.24:0,lean=forward*s
   place(x,y,z,angle,()=>{
     if(simple){
       ball(coat,0,1.07*s,0,.44,.84*s,.54,'disc')
       box(pants,-.01,.47*s,0,.32,.91*s,.37)
       ball(hat,0,1.59*s,0,.32,.39*s,.33,'disc')
       return
     }
     const h=1.39*s-lean*.56
     const stride=(visitor?.25:.16)*random()
     for(let k of sides){
       const step=stride*k
       line(pants,0,.86*s,.1*k,step*.57+.09,.48*s,.116*k,.18)
       line(pants,step*.57+.09,.48*s,.116*k,step,.12,.134*k,.143)
       ball(black,step+.047,.068,k*.136,.313,.156,.145,'disc')
       const working=reach*(k<0?1:.91)
       const cx=lean+.016-step*.27+.293*working,cy=h-.278+.318*working
       const fx=mix(.079+lean*1.9-step*.64,lean+.603,working),fy=h-.525+lean+working*.726
       line(coat,lean,h,.183*k,cx,cy,.257*k,.136)
       line(coat,cx,cy,.257*k,fx,fy,.212*k,.112)
       ball(working?0x8b6945:skin,fx,fy,.212*k,.119,.14,.114,'disc')
     }
     ball(coat,lean*.48,(.832*s+h)*.5,0,.365,h-.68*s,.479,'disc')
     if(reach>0){
       pipe(tar,lean*.41,.979*s,0,.401,.065,.51)
       box(timber,lean*.38,.872*s,.224,.24,.19,.095)
       for(let k of sides)line(pants,lean+.071,h+.04,k*.11,lean+.159,h-.346,k*.117,.048)
       line(steel,lean+.574,h+.201,-.216,lean+.841,h+.267,-.216,.041)
     }
     ball(skin,lean*1.16,h+.197,0,.22,.287,.211,'disc')
     if(!visitor||i%3!==2){
       pipe(hat,lean*1.16+.014,h+.302,0,visitor?.394:.322,.038,visitor?.38:.302)
       ball(hat,lean*1.16,h+.333,0,.266,.165,.244,'disc')
     }else ball(pants,lean,h+.287,0,.237,.16,.226,'disc')
   })
 }
 function stock(x,y,z,n,length=10.1){
   for(let i=0;i<n;i++){
     const yy=y+.26+(i%4)*.55,zz=z+Math.floor(i/4)*1.16
     for(let k of sides)box(i%3===0?iron:coal,x,yy+.228*k,zz,length,.08,.93)
     box(steel,x,yy,zz,length,.48,.09)
   }
 }
 return {hut,mast,derrick,platform,person,stock}
}
