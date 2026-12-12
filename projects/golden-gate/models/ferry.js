import {colors as C,sides} from '../research/survey.js'
// A representative double-ended Bay ferry, after the dimensions and the
// underway photograph of Eureka held by San Francisco Maritime NHP.
export function passengerFerry({box,beam,pipe,line,ball,person,near,steam},motion,start,end,cos,sin){
 const pale=0xeee5ce,bright=0xf7ecd5,trim=0xc4bda7,coal=0x211f20,iron=0x2d2f2a,hull=0x201d1b,
       glass=0x24363c,black=0x131617,green=0x254235
 const W=11.89
 box(hull,0,.405,0,69,4.14,15.81)
 box(coal,0,2.58,0,70,.64,21.42)
 box(trim,0,2.94,0,70,.164,21.28)
 box(pale,0,6.42,0,69.76,.33,20.72)
 box(iron,0,6.66,0,71.16,.189,20.92)
 box(pale,0,6.61,0,70.82,.16,21.01)
 box(black,0,4.68,0,72.5,3.21,9.1)
 // Roof, clerestory and walkway over the passenger saloon.
 box(pale,0,8.09,0,58.27,2.94,18.99)
 box(bright,0,9.71,0,59.47,.36,19.53)
 box(0x8b775f,0,9.933,0,59.44,.129,19.45)
 box(green,0,10.41,0,56,.94,7.6)
 box(trim,0,10.98,0,56.52,.23,8.16)
 for(let k of sides){
   const e=34.57*k
   pipe(hull,e,.148,0,21.2,4.32,15.82,'bow')
   pipe(coal,e,2.58,0,22.14,.67,21.43,'ring')
   pipe(trim,e,2.96,0,21.79,.165,21.23,'ring')
   box(pale,0,3.473,k*10.51,71,.968,.213)
   box(coal,0,2.441,k*10.77,70.41,.42,.34)
   box(pale,0,5.856,k*10.17,66,.43,.21)
   for(let j of sides){
     box(pale,16.57*j,4.779,k*10.17,22.96,3.46,.2)
     box(iron,16.57*j,5.962,k*10.28,23,.07,.134)
     for(let n=0;n<23;n++){
       const color=n%9?glass:0x394446
       const x=(6.1+n*.973)*j
       box(color,x,4.669,k*10.306,.697,1.352,.11)
       box(color,x,8.069,k*9.55,.704,1.303,.144)
       box(trim,x,7.392,k*9.639,.848,.11,.095)
       box(pale,x,10.38,k*3.84,.153,1.11,.165)
     }
     for(let n=0;n<4;n++){
       const x=j*(28.83+2.05*n)
       box(bright,x,4.71,k*10.23,.203,3.35,.166)
       beam(pale,x,5.78,k*10.23,x-j*.53,6.38,k*10.23,.177)
       beam(pale,x,5.78,k*10.23,x+j*.59,6.38,k*10.23,.177)
     }
     box(iron,32.63*j,6.648,k*6.22,9.88,.183,9.04)
     box(pale,32.63*j,6.509,k*6.22,9.96,.193,9.24)
     for(let n=0;n<9;n++){
       const x=(28.86+n*1.057)*j
       box(trim,x,7.25,k*10.52,.073,.996,.075)
       if(n%2===0)box(pale,x,4.76,k*5.11,.258,3.38,.23)
     }
     for(let y of [7.03,7.69])box(pale,j*33.34,y,k*10.54,9.56,.085,.087)
     for(let y of [10.384,11.021])box(pale,j*15,y,k*9.62,29.89,.078,.081)
     for(let n=0;n<24;n++)box(pale,j*(.28+n*1.248),10.51,k*9.63,.075,1.15,.074)
     // Gated platforms leave the open automobile passage visible fore and aft.
     for(let n=0;n<6;n++){
       let a=n*.19,b=a+.19
       let pt=(a,h)=>[j*(34.57+Math.sin(a)*10.62),h,Math.cos(a)*10.52*k]
       beam(pale,...pt(a,3.55),...pt(b,3.55),.214,1)
       beam(coal,...pt(a,2.71),...pt(b,2.71),.4,.39)
       beam(coal,...pt(a,4.129),...pt(b,4.129),.107,.109)
     }
     box(pale,42.73*j,5.221,k*4.4,.283,4.83,.279)
     beam(iron,42.73*j,7.55,k*4.4,36.71*j,5.34,k*9.93,.114)
     box(0x3b3330,42.83*j,3.78,k*4.8,.56,1.52,.82)
     for(let i=0;i<7;i++)box(black,j*(9.65+i*3.86),3.19,k*10.66,.288,.41,.186)
     // Oars and small boats on the upper deck.
     ball(trim,20.61*j,10.47,k*6.47,6.039,1.564,2.341,'disc')
     ball(bright,20.61*j,10.89,k*6.47,6.456,.773,2.42,'disc')
     for(let n of sides){
       let x=20.61*j+n*2
       pipe(iron,x,11.257,k*7.66,.104,2.591)
       line(iron,x,12.57,k*7.66,x,11.18,k*6.38,.119)
     }
     for(let i=0;i<5;i++)person((29.24+i*1.42)*j,6.79,k*(9.31-.26*Math.sin(i*23)),3+i,k*1.47,true)
   }
   // Wheel boxes, radial trim, vents and the guard over the paddle blades.
   box(pale,0,6.28,k*10.184,10.866,6.84,3.39)
   box(bright,0,9.67,k*10.32,11.22,.288,3.56)
   box(coal,0,2.536,k*10.32,11.61,.54,3.49)
   for(let i=0;i<32;i++){
     const a=i*Math.PI/16,b=a+Math.PI/16
     const arc=(v,r)=>[Math.cos(v)*r,6.283+Math.sin(v)*r,k*(W+.04)]
     beam(green,...arc(a,2.57),...arc(b,2.57),.108)
     beam(green,...arc(a,2.334),...arc(b,2.334),.068)
     if(i%2===0)beam(iron,...arc(a,.417),...arc(b,2.24),.064)
   }
   line(green,0,6.283,k*11.87,0,6.283,k*12.01,.92)
   box(iron,k*6.1,4.57,0,.67,3.62,19.05)
   // Pilot houses with a shaded visor, columns, navigation lights and masts.
   box(pale,42.73*k,7.618,0,.263,.295,9.15)
   for(let j of sides)box(coal,42.74*k,3.88,2.12*j,.12,1.27,4.32)
   box(bright,31.457*k,8.295,0,6.7,3.181,7.88)
   box(trim,31.785*k,9.904,0,8.97,.221,9.416)
   box(pale,31.138*k,10.94,0,5.29,2.14,5.58)
   box(glass,31.84*k,11.871,0,5.23,1.27,5.8)
   box(trim,31.88*k,12.633,0,5.71,.218,6.11)
   box(coal,31.98*k,12.857,0,6.29,.217,6.638)
   box(pale,31.98*k,12.71,0,6.39,.174,6.742)
   for(let n=-3;n<=3;n++){
     box(bright,31.84*k+n*.854,11.856,0,.111,1.291,5.94)
     box(bright,31.84*k,11.856,n*.943,5.33,1.291,.135)
   }
   pipe(iron,31.419*k,13.476,0,.37,1.321)
   pipe(pale,31.419*k,14.05,0,.489,.482)
   const m=26*k
   pipe(iron,m,15.707,0,.143,11.963)
   line(iron,m,21.681,0,37.328*k,6.71,0,.051)
   line(iron,m,21.681,0,4.6*k,11.412,0,.041)
   box(pale,m,19.113,0,.116,.134,4.481)
   for(let j of sides){
     const x=6.5*k,z=3.15*j
     pipe(coal,x,12.23,z,.922,3.459)
     ball(iron,x,14,z,1.344,1.334,1.21,'disc')
     line(black,x,14,z,x+.829*k,14,z,1.066)
   }
   near(720,()=>{
     for(let i=0;i<11;i++)person(k*(32.96+Math.sin(i)*1.33),6.79,7.66-i*1.65,i,k*3,true)
   })
 }
 // Boiler casing, a single stack and a beam over the paddle shaft.
 box(0x4c4439,-1.6,11.785,0,19.288,1.287,6.337)
 pipe(black,5.72,15.56,0,3.082,7.78)
 pipe(iron,5.72,19.387,0,3.234,.45)
 for(let k of sides){
   for(let i of sides){
     beam(iron,-4.24+i*2.8,12.1,k*1.98,-4.24,15.561,k*.96,.22)
     beam(coal,-4.24+i*4.48,14.98+i*.45,k*.951,-4.24,15.876,k*.951,.219)
     beam(coal,-4.24+i*4.48,14.98+i*.45,k*.951,-4.24,14.22,k*.951,.263)
     line(iron,-4.24+i*4.48,14.98+i*.45,k*.951,-4.24+i*4.35,11.74,k*.951,.229)
   }
   line(iron,5.72,18.98,k*1.45,8,10.2,k*8.52,.056)
 }
 steam.push({motion,start,end,x:5.72*cos,z:-5.72*sin,y:19.45,s:1.23})
}
