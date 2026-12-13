import {span,road,colors,progress,ease,mix} from '../research/survey.js'
import {onScreen} from './timeline.js'

// The district places the ceremony at midspan. The precise hole, the side of
// the road and the staging of this cut-in are interpretations, not a survey.
const x=-span*.5, y=road(x)+1.569, z=12.715
export const joint=[x,y,z]
export const gathering=51.84, approach=52.07, fracture=52.44, replaced=52.68, clear=52.84
export function riveter(t){
 const arrive=ease(progress(t,approach+.007,52.218))
 const release=ease(progress(t,fracture,52.57))
 const load=arrive*(1-release)
 const dt=onScreen(t)-onScreen(approach)
 return -.073*(1-arrive)-.184*release-.0026*load*(1-Math.cos(dt*57))
}
export function scatter(t,i){
 // Ballistic arcs in seconds from the impact. No random per-frame state.
 const s=.55*Math.max(0,onScreen(t)-onScreen(fracture))
 const spin=i*2.399963
 const spread=.11+.601*(i*31%17)/17
 return [s*Math.cos(spin)*spread,s*(.44+Math.sin(spin)*.55)-4.905*s*s,
   -s*(.18+.026*(i%15)),1,s*(3+i%12)*2]
}
export function lastRivet(kit){
 const {red,iron,lip,coal,steel,tar,primer,rope}=colors
 const {phase,near,place,box,beam,line,ball,person}=kit
 const up=road(x)+.368
 phase(gathering,clear)
 person(x,up,z-1.139,5,-Math.PI*.5,false,false,1,'rivet')
 person(x-1.27,up,z-.65,1,-.48,false,false,0,'lean')
 person(x+1.42,up,z-.89,2,Math.PI+.44,false,false,0,'brace')
 person(x-.61,up,z-1.38,6,-1.47,false,false,0,'stand')
 // Press photographers stand behind the crew.
 for(const s of [-1,1]){
   const a=x+s*2.8,k=z-2.34
   person(a+s*.401,up,k-.358,2+s,-Math.PI/2-s*.84,false,false,0,'camera')
   for(const j of [-1,1])beam(0x72513e,a,up+1.435,k,a+j*.41,up,k+.27,.036)
   beam(0x72513e,a,up+1.435,k,a-s*.15,up,k-.55,.036)
   place(a,up,k,-Math.PI/2-s*.84,()=>{
     box(coal,0,1.42,0,.257,.211,.19)
     box(tar,.03,1.547,0,.127,.047,.119)
     for(let j=0;j<6;j++)box(0x211b1b,.128+j*.017,1.42,0,.012,.159-j*.008,.162-j*.008)
     line(steel,.216,1.42,0,.249,1.42,0,.101)
     line(tar,.233,1.42,0,.256,1.42,0,.079)
   })
 }
 near(87,()=>{
   // A stepped splice, its back strap and the finished heads either side.
   phase(51.58)
   box(iron,x,y-.107,z+.062,.272,.401,.052)
   box(primer,x,y-.112,z+.023,.242,.382,.031)
   box(red,x,y-.112,z+.005,.232,.371,.012,0,'railPaint')
   for(const s of [-1,1]){
     box(lip,x+s*.115,y-.11,z-.004,.004,.377,.006)
     box(iron,x+s*.12,y-.102,z+.022,.008,.39,.043)
   }
   const head=(u,v,c=red)=>{
     // A low rolled edge at the seat, with one continuous convex cap.
     const d=.039+.0006*Math.sin(167*u+39*v)
     ball(0x39251e,x+u,y+v,z-.001,d+.004,d+.004,.007,'button','railPaint')
     ball(c,x+u,y+v,z-.004,d,d,.035,'button',u||v?'railPaint':'machined')
   }
   for(const s of [-1,0,1])for(let i=0;i<4;i++)if(s||i)head(s*.079,-i*.081,i===3?primer:red)
   phase(gathering,replaced)
   beam(0x47261b,x,y,z+.009,x,y,z+.003,.026,.026,'steel','ring')
   phase(gathering,fracture)
   const gold=0xd49327
   beam(gold,x,y,z+.001,x,y,z-.033,.024,.024,'gilt','ring')
   ball(gold,x,y,z-.032,.026,.026,.009,'button','gilt')
   phase(fracture,replaced)
   // A short remnant in the hole while the tool draws back.
   beam(0xd69b35,x,y,z+.006,x,y,z-.002,.027,.027,'gilt','torn')
   phase(replaced)
   head(0,0,0x746452)
   // A battered air hammer, retaining sleeve and concave die.
   phase(gathering,52.643,t=>[0,0,riveter(t)])
   function cylinder(c,a,b,d,kind='machined'){
     beam(c,x,y,z-a,x,y,z-b,d,d,kind,'ring')
   }
   cylinder(steel,.04,.153,.031)
   cylinder(0x565250,.04,.069,.046)
   cylinder(0x887c65,.072,.083,.036)
   cylinder(tar,.123,.171,.068)
   cylinder(0x585452,.172,.394,.087)
   for(let i=0;i<11;i++){
     let a=.129+i*.0062
     cylinder(i%2?0x675f53:0x736d62,a,a+.002,.093)
   }
   for(let i=0;i<8;i++){
     let a=i*Math.PI/4,q=.039*Math.cos(a),v=.039*Math.sin(a)
     line(0x393632,x+q,y+v,z-.199,x+q,y+v,z-.385,.013,'machined')
   }
   cylinder(0x373534,.38,.46,.112)
   cylinder(0x8b6b34,.414,.428,.117)
   cylinder(0x565250,.454,.539,.084)
   for(let s of [-1,1]){
     line(steel,x,y,z-.5,x+s*.16,y+.144,z-.532,.037)
     line(coal,x+s*.16,y+.13,z-.532,x+s*.16,y+.289,z-.549,.045)
   }
   line(rope,x,y,z-.469,x,y-.346,z-.541,.032)
   phase(gathering,replaced)
   line(tar,x,y-.264,z-.568,x+.14,up+.016,z-.799,.035)
   for(let i=0;i<19;i++){
     const hose=u=>[x+.14+u*1.87,up+.016,z-.799-u*2+.42*Math.sin(u*5.46)]
     line(tar,...hose(i/19),...hose((i+1)/19),.031)
   }
   for(let i=0;i<42;i++){
     // transform() rotates about the local origin, so translate each
     // fragment to the head only after rotating the loose metal.
     phase(fracture,fracture+.093,t=>{
       const v=scatter(t,i)
       v[0]+=x+.01*Math.cos(i*4.64);v[1]+=y+.011*Math.sin(i*4.64);v[2]+=z-.009-.009*(i%3)
       return v
     })
     const s=.0024+.00051*(i%13)
     ball(i%2?gold:0xf3b346,0,0,0,s,s*.76,s*.651,'stone','gilt')
   }
 })
}
