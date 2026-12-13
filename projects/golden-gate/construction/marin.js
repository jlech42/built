import {ft,colors as C,side,road,ends,sides,mix} from '../research/survey.js'
import {street} from './span.js'
import {cab} from './plant.js'
const {shade,concrete,stone,cap,iron,red,primer,dark,steel,coal,planks,wood,timber,rope}=C

// Chief engineer's north elevation (1937, plate in the District HRE p.156)
// and the original configuration described on pp. 53, 76 and 128. N1–N2
// uses the anchorage roof itself. Five clear truss spans and four braced
// towers carry the road from N2 to the abutment on the rising curve.
// Construction order within the March 1936 start, equipment, bracing
// details, the bearing allowance at the north end and work lifts are inferred.
export const housing=350*ft,bay=175*ft,frame=50*ft,northLength=1432.43*ft
const half=frame*.5,atN2=216.97*ft,bend=237,radius=263
export const marinGrade=d=>d<housing?mix(road(side),atN2,d/housing):atN2+.02*(d-housing)
export const stations=Array.from({length:4},(_,i)=>housing+bay+half+i*(bay+frame))
export function marinPoint(d){
 const theta=Math.max(0,d-bend)/radius
 return [ends[0]-Math.min(d,bend)-radius*Math.sin(theta),-radius*(1-Math.cos(theta)),-theta]
}
const girder=7.04

// January 5, 1934. NARA 23935579 shows piled wharves on three faces,
// a stiff-leg crane and a shed raised to the pier cap against the cliff.
// Estimate the footprint by projecting the photographed edges onto a
// common deck plane. Stop the seaward line short of the supply lighter.
export function northLanding(kit,origin){
 const {phase,box,pipe,beam,near,place,hut,stock,derrick}=kit
 const h=4.47
 place(origin,0,0,0,()=>{
   function quay(x,z,X,Z,width){
     const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/3.72)
     place(x,0,z,Math.atan2(z-Z,X-x),()=>{
       box(planks,len/2,h-.213,0,len,.426,width)
       for(const k of sides){
         const v=k*(width/2-.31)
         box(timber,len/2,h-.635,v,len,.446,.547)
         box(wood,len/2,h+.12,v,len,.244,.269)
         for(let i=0;i<=n;i++){
           const p=i*len/n
           pipe(coal,p,1.714,v,.566,6.91)
           if(i<n)near(1130,()=>beam(timber,p,.34,v,p+len/n,h-.578,v,.292))
         }
       }
     })
   }
   phase(.34,23.84)
   quay(17.85,-36,17.85,37,11.5)
   quay(-42.5,31.17,12.1,31.17,11.66)
   quay(-14.21,-31.0,12.1,-31.0,10)
   quay(-22.83,11.25,-22.83,25.34,12.67)
   quay(-44.7,41.95,-28.3,37.25,6.58)
   // Short ramp to the graded road at Lime Point.
   beam(timber,-12.2,h-.21,-30.9,-30,4.029,-22.1,5.43,.456)
   beam(wood,-22.86,h-.189,11.27,-32.31,2.538,-3.12,5.3,.463)
   phase(5.9,22.6)
   derrick(17.33,h,30.11,.739,.867,.929,coal,1.31)
   cab(kit,17.33,h,30.11,.739,.867,.929)
   hut(7.4,h,32.21,7.781,3.247,4.16,concrete)
   hut(-33.63,h,32.16,7.6,3.732,5.97,wood)
   stock(-5.72,h,28.25,11,12.8)
   stock(-5.72,h,34.09,6,11.359)
   stock(17.83,h,-18.417,8,8.129)
   // Access stair climbing the inboard edge of the wharf.
   const run=13.21,rise=13.397-h
   for(const k of sides){
     const x=15.231+k*.921
     beam(timber,x,h,-10.17,x,h+rise,run-10.17,.193,.391)
     beam(steel,x,h+1.14,-10.17,x,h+rise+1.14,run-10.17,.073)
     for(let i=0;i<=5;i++)box(coal,x,h+.545+rise*i/5,-10.17+run*i/5,.116,1.231,.116)
   }
   for(let i=0;i<34;i++)box(wood,15.231,h+rise*(i+.5)/34,-10.17+run*(i+.5)/34,1.936,.126,.406)
   box(timber,14.88,13.236,3.841,2.312,.324,1.631)
   for(let k of sides){
     box(coal,15.982,8.715,3.841+k*.781,.251,8.873,.254)
     beam(steel,13.41,12.907,3.841+k*.781,15.982,8.411,3.841+k*.781,.145)
   }
   // Elevated workshop, connection to the cap, and a working ledge
   // under the receiving platforms on the two outer faces.
   const capY=14.21
   box(timber,-21.21,capY-.264,22.31,17.45,.528,11.646)
   hut(-22.66,capY,22.39,10.08,4.716,6.781,concrete)
   beam(planks,-14.6,capY-.203,22.8,-9.51,13.429,19.28,3.52,.398)
   for(let s of sides){
     const f=-22.68+s*5.14
     for(let k of sides){
       const z=22.28+k*4.807
       box(coal,f,(h+capY)/2,z,.542,capY-h,.565)
       beam(timber,f,h,z,f,capY-.42,22.28-k*4.807,.364)
       beam(coal,f,h,z,-22.68-s*5.14,capY-.42,z,.342)
     }
     box(wood,s*12.03,13.109,0,3.43,.574,46.44)
     box(timber,0,13.109,s*21.988,20.683,.574,2.45)
     for(let j=-4;j<=4;j++){
       const z=j*5.06
       box(timber,s*13.239,8.444,z,.397,9.363,.378)
       beam(coal,s*13.464,12.86,z,10.43*s,8.513,z,.342)
       box(coal,s*13.68,13.741,z,.126,1.52,.128)
     }
     if(s===1){
       box(steel,13.68,14.444,-9.073,.144,.115,24.192)
       box(steel,13.68,14.444,12.957,.144,.115,16.421)
     }else box(steel,-13.68,14.444,0,.144,.115,42.338)
     box(coal,0,12.73,22.021*s,26.93,.449,.362)
     for(let j of [-8.41,-4.28,4.28,8.41]){
       box(coal,j,8.185,22.118*s,.396,9.39,.41)
       beam(timber,j,12.56,22.118*s,j,6.18,19.7*s,.366)
     }
   }
 })
}

// Terraced bearing blocks fitted to the four terrain samples in ridges.bin
// at each frame (north-east, south-east, north-west, south-west).
const grades=[
 [18.9,23.2,23.6,26.3],[15.9,17,18.2,18.6],
 [19.2,18.8,19.7,19.9],[42.1,35.7,45.4,36.7]
]
function northTower(kit,index,d){
 const {phase,place,box,line,beam,near,person,derrick}=kit
 const [x,z,angle]=marinPoint(d),beds=grades[index]
 const a=38.58+index*1.251,h=marinGrade(d)-girder
 const foot=Math.max(...beds)+2.63,steps=index===3?3:4
 const level=i=>mix(foot,h,i/steps)
 const when=i=>a+.104+i*.431/steps
 place(x,0,z,angle,()=>{
   for(let k of sides)for(let j of sides){
     const u=j*half,v=k*half
     const ground=beds[(k===1?2:0)+(j===1?1:0)],b=ground+1.99
     phase(a)
     box(shade,u,ground-1.29,v,5.471,4.62,5.469)
     box(stone,u,ground+.976,v,4.128,1.772,4.25)
     box(cap,u,b-.093,v,4.481,.296,4.482)
     phase(when(0))
     box(iron,u,b+.184,v,1.889,.384,1.908)
     box(primer,u,b+.431,v,1.421,.108,1.494)
     box(red,u,(b+foot)*.5,v,.891,foot-b,.901)
     near(219,()=>{
       for(let r of sides)for(let s of sides)
         box(coal,u+.734*r,b+.296,v+.736*s,.095,.589,.094)
     })
   }
   phase(when(0))
   for(let s of sides){
     box(iron,s*half,foot,0,.769,.692,frame+.922)
     box(iron,0,foot,s*half,frame+.901,.692,.769)
   }
   for(let i=1;i<=steps;i++){
     const lo=level(i-1),hi=level(i)
     phase(when(i))
     for(let k of sides){
       box(primer,k*half,hi,0,.645,.579,frame+.931)
       box(primer,0,hi,k*half,frame+.931,.579,.645)
       for(let j of sides){
         const u=j*half,v=k*half
         box(primer,u,(lo+hi)*.5,v,.859,hi-lo,.873)
         box(red,u+.386*j,(lo+hi)*.5,v,.142,hi-lo,1.017)
         box(red,u,(lo+hi)*.5,v+.383*k,1.022,hi-lo,.149)
         box(iron,u,hi,v,1.117,.926,1.119)
         beam(iron,u,lo,v,u,hi,-v,.402,.43)
         beam(primer,u,lo,v,-u,hi,v,.399,.444)
         near(247,()=>{
           box(iron,u,hi-.589,v,.969,.151,.981)
           if(j===1)box(iron,0,(lo+hi)*.5,v,.692,.762,.512)
           if(k===1)box(iron,u,(lo+hi)*.5,0,.514,.746,.701)
         })
       }
     }
   }
   phase(when(steps))
   for(let s of sides){
     const u=half*s
     box(iron,u,h-.38,0,1.08,.956,19.71)
     box(primer,u,h+.054,0,1.181,.174,20.046)
     for(let k of sides)box(dark,u,h+.141,k*half,1.416,.324,1.171)
   }
   // An erection floor climbs from completed tier to completed tier.
   // Legs and runway share their level so the derrick always bears on steel.
   phase(when(0),a+.598,t=>{
     let n=0
     while(n<steps&&t>=when(n+1))n++
     return [0,level(n)+.723,0]
   })
   for(let k of sides){
     box(coal,k*half,-.391,0,.931,.547,18.83)
     box(coal,0,-.391,k*half,18.838,.547,.991)
     box(timber,0,-.121,k*half,18.59,.259,2.989)
     box(wood,k*half,-.121,0,2.931,.254,12.232)
     near(227,()=>{
       for(let n=-3;n<=3;n++){
         box(steel,n*2.932,.492,k*8.996,.091,1.073,.101)
         box(steel,k*8.996,.492,n*2.932,.093,1.073,.103)
       }
       box(rope,0,1.039,k*8.996,18.12,.076,.076)
       box(rope,k*8.996,1.039,0,.076,.076,18.12)
     })
   }
   box(planks,3.94,-.098,0,8.216,.267,12.361)
   for(let v of [-4.91,0,4.91])box(coal,3.92,-.481,v,8.293,.557,.418)
   derrick(4.58,.083,0,.19,.839,.877,coal,-3.883)
   if(index===0)cab(kit,4.58,.083,0,.19,.839,.877)
   for(let n=0;n<6;n++)person(n*2.75-6.422,.019,-7.85,n,n<4?-1.47:.214,false,false,0,n===5?'signal':n%2?'brace':'stand')
 })
}

// Projecting cornice and the tall recessed bays of the north anchorage.
function northHousing({phase,near,box,beam,line,place,derrick,hut,stock,person}){
 const x=ends[0],X=x-housing
 phase(29.51)
 for(let k of sides){
   const z=k*19.894
   beam(concrete,x,marinGrade(0)-1.012,z,X,atN2-1.012,z,.782,.821)
   beam(cap,x,marinGrade(0)-.539,z,X,atN2-.539,z,1.003,.218)
   beam(shade,x,marinGrade(0)-1.659,z,X,atN2-1.659,z,.384,.463)
   for(let n=1;n<9;n++){
     const u=n/9,f=x-u*housing,y=marinGrade(u*housing)
     box(stone,f,y-8.081,z,.729,12.671,.473)
     box(concrete,f,y-2.381,z,1.282,2.014,.757)
     box(cap,f,y-3.342,z,1.433,.314,.768)
     box(shade,f,y-14.14,z,.911,.534,.577)
   }
   for(let n=0;n<4;n++){
     const p=x-(n*3+1.5)*housing/14,y=marinGrade(x-p)
     near(286,()=>{
       box(steel,p,y-4.424,z,1.641,.148,.728)
       for(let i=0;i<5;i++)box(coal,p,y-2.438-i*.409,z,1.008,.118,.339)
     })
   }
 }
 // A materials runway on the concrete roof serves the first 175 ft bay.
 phase(38.58,39.128)
 const y=atN2-.287
 box(timber,X+20.61,y,0,42.456,.397,13.68)
 for(let k of sides)box(coal,X+20.6,y+.252,k*4.42,42.443,.194,.288)
 derrick(X+3.79,y+.325,-.97,Math.PI-.042,.866,.716,coal,-7.63)
 phase(38.58,40.63)
 hut(X+52.6,y+.092,-8.43,12.98,3.633,7.13,wood)
 stock(X+22,y+.267,-2.72,7,15.42)
 stock(X+25,y+.267,2.96,5,16.123)
 for(let i=0;i<8;i++)person(X+7+i*2.48,y+.216,-5.782,i,-2.074,false,false,0,i%2?'brace':'stand')
}

export function marin(kit){
 const {phase,place,box,beam,near}=kit
 northHousing(kit)
 stations.forEach((d,i)=>northTower(kit,i,d))
 // Each chord is laid out between actual bearing stations on the curve.
 // Timber staging occupies the gap only before the permanent floor goes in.
 const chord=(a,b,add,i)=>{
   const y=marinGrade(a),Y=marinGrade(b)
   const [x,z]=marinPoint(a),[X,Z]=marinPoint(b)
   const length=-Math.hypot(X-x,Z-z)
   place(x,0,z,Math.atan2(Z-z,x-X),()=>{
     if(a>=housing){
       phase(add)
       for(let k of sides){
         const v=k*half
         beam(red,0,y-.638,v,length,Y-.638,v,.893,.694)
         beam(iron,0,y-girder,v,length,Y-girder,v,.818,.683)
         box(iron,0,y-3.747,v,.481,6.629,.629)
         beam(primer,0,y-girder,v,length*.5,(y+Y)*.5-.618,v,.476,.521)
         beam(red,length*.5,(y+Y)*.5-.618,v,length,Y-girder,v,.468,.511)
         near(267,()=>{
           box(iron,length*.5,(y+Y)*.5-.81,v,1.274,1.036,.808)
           box(dark,0,y-girder+.281,v,1.066,.891,.867)
         })
       }
       box(iron,0,y-1.218,-.883,.749,1.757,21.846)
       for(let k=-5;k<=4;k++)beam(primer,0,y-.837,k*2.052,length,Y-.837,k*2.052,.411,.713)
     }
     // There was no west sidewalk past N2 until the 1980s.
     const width=v=>a>=housing?9.611+6*ft:9.611+mix(10,33,Math.min(1,v/24))*ft
     street(kit,.29,length-.29,y,Y,48.74+i*.044,i,false,{east:[width(a),width(b)],west:a>=housing?[9.611,9.611]:[width(a),width(b)]})
   })
 }
 const n=7
 for(let i=0;i<n;i++)chord(i*housing/n,(i+1)*housing/n,0,i)
 for(let i=0;i<=stations.length;i++){
   const origin=housing+i*(bay+frame),a=39.128+i*1.251
   for(let j=0;j<4;j++)chord(origin+j*bay/4,origin+(j+1)*bay/4,a+[0,.164,.199,.058][j],n+i*5+j)
   if(i<stations.length)chord(origin+bay,origin+bay+frame,a+.248,n+i*5+4)
 }
 const [x,z,angle]=marinPoint(northLength),y=marinGrade(northLength)
 phase(43.16)
 place(x,0,z,angle,()=>{
   box(stone,0,y-9.1,0,11.6,17.86,30.18)
   for(let j of sides)box(concrete,-7.55,y-6.34,14.66*j,18,12.66,1.18)
   phase(49.86)
   beam(0x948874,5.6,y-.48,0,-98,y-7.11,0,26.41,.903,'concrete')
 })
}
