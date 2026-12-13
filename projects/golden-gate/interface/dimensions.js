import * as T from '../../../engine/renderer/three.js'
import {overlayBounds} from '../../../engine/interface/ui.js'
import {road,ft,side,span,cable,top} from '../research/survey.js'
import {pressAt,shuttle} from '../construction/spinning.js'
import {gathering,clear} from '../construction/ceremony.js'
import {arm} from '../construction/span.js'
import {directedView,liftAt,pivot,length,boom} from '../lift/motion.js'
import {steelHeight} from '../construction/towers.js'
const format=h=>h.toLocaleString('en-US',{maximumFractionDigits:0})
const pt=new T.Vector3()
const midpoint=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
// Ticks terminate at projected endpoints. The numbers on unfinished steel
// describe the model at the playhead, rounded and explicitly approximate.
export function dimensions(parent,cam,t,mode,W,H,lift=null){
 const small=W<651||W/H<.8
 const short=H<=500
 const {top:upper,bottom:lower,textTop,textRight}=overlayBounds()
 const at=(...v)=>{
   pt.set(...v).project(cam)
   if(pt.z< -1||pt.z>1||!Number.isFinite(pt.x+pt.y))return [Infinity,Infinity]
   return [(pt.x+1)*W*.5,(1-pt.y)*H*.5]
 }
 const inside=([x,y],pad=18)=>x>pad&&x<W-pad&&y>upper&&y<lower&&(x>textRight||y<textTop)
 const ink='#fff0d8'
 let svg='',tags=[]
 const label=(x,y,s,free=false)=>{
   const width=Math.min(W-10,s.length*(small?7.13:7.76)+24)
   if(free&&textTop-upper<38)x=(W+textRight)/2
   else if(free)y=Math.min(y,textTop-18)
   x=Math.max(width*.5+5,Math.min(W-width*.5-5,x))
   y=Math.max(upper+17,Math.min(y,lower-17))
   if(!free&&x-width*.5<textRight&&y+16>textTop)return false
   if(tags.some(p=>Math.abs(p[0]-x)<(width+p[2])*.5+4&&Math.abs(p[1]-y)<34))return false
   const h=short?27:30
   tags.push([x,y,width])
   return '<g transform="translate('+x+' '+y+')"><rect x="'+(-width*.5)+'" y="'+-h*.5+'" width="'+width+'" height="'+h+'" rx="4" fill="#0b1b23eb" stroke="#fff2"/><text y="4.6" fill="'+ink+'" font-size="'+(small?13:14)+'" font-family="DM,Arial,sans-serif" text-anchor="middle">'+s+'</text></g>'
 }
 function measure(a,b,s,dx=0,dy=0){
   if(!inside(a)||!inside(b))return false
   let [x,y]=a,[X,Y]=b,len=Math.hypot(x-X,y-Y)
   if(len<42)return false
   const nx=-(Y-y)/len*6,ny=(X-x)/len*6
   const A=[x+dx,y+dy],B=[X+dx,Y+dy]
   if(!inside(A,10)||!inside(B,10))return false
   const [cx,cy]=midpoint(A,B)
   if(!inside([cx,cy]))return false
   const tag=label(cx,cy,s)
   if(!tag)return false
   if(dx||dy)svg+='<path stroke="'+ink+'" stroke-opacity=".78" stroke-width="1.15" stroke-dasharray="3 3" d="M'+a+' L'+A+' M'+b+' L'+B+'"/>'
   const cap=([u,v])=>'M'+[u-nx,v-ny]+' l'+[nx*2,ny*2]
   svg+='<path stroke="'+ink+'" stroke-width="1.45" fill="none" d="M'+A+' L'+B+' '+cap(A)+' '+cap(B)+'"/>'+tag
   return true
 }
 function callout(p,s){
   if(!inside(p))return false
   const dir=p[0]>W*.54?-1:1
   const x=p[0]+dir*Math.min(141,W*.177),y=p[1]+(p[1]<upper+99?70:-63)
   const tag=label(x,y,s)
   if(!tag)return false
   const [u,v]=tags.at(-1)
   svg+='<path stroke="'+ink+'" stroke-width="1.3" fill="none" d="M'+p+' L'+[(p[0]+u)*.5,v]+' L'+[u,v]+'"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.6" fill="'+ink+'"/>'+tag
   return true
 }
 const bridge=()=>measure(at(-span,152,0),at(0,152,0),'4,200 ft span')
 function tower(north){
   const x=north?-span:0,h=steelHeight(t,north)
   if(!h)return
   const a=at(x,0,0),b=at(x,h,0)
   const text=(h<top?'≈ ':'')+format(h/ft)+' ft'
   const offset=Math.max(44,Math.hypot(b[0]-a[0],b[1]-a[1])*(29.75/h)+12)
   if(!measure(a,b,text,offset)&&!measure(a,b,text,-offset)){
     if(h<top)callout(at(x,h,13.716),'Steel · '+text)
   }
 }
 if(lift!==null){
   const q=liftAt(lift),view=mode||directedView(lift)
   const a=at(q.x,q.clearance,q.z),b=at(q.x,q.clearance+length,q.z)
   if(view===2)measure(at(...pivot),at(q.reach,q.head,0),format(boom/ft)+' ft boom',0,-26)
   if(!svg)measure(a,b,format(length/ft)+' ft section',36,0)
   if(!svg&&view===4)callout(a,'Cell · 3½ ft wide')
   if(!svg)svg=label(W*.5,H*.27,'Tower section · 45 ft',true)
 }else if(mode===4||(!mode&&((t>=16.22&&t<17.87)||(t>=48.58&&t<50.27)))){
   measure(at(side,65,13.7),at(side+320*ft,65,13.7),t<42.37?'Arch site · 320 ft':'320 ft arch',0,34)
 }else if(mode===2)tower(true)
 else if(mode===5){if(t>=24.22)bridge()}
 else if(!mode&&((t>=14&&t<16.22)||(t>=26.6&&t<28.62))){
   let x=t<16.22?-span:0,h=steelHeight(t,x<0)
   callout(at(x,h-.81,13.716),'Steel · ≈ '+format(h/ft)+' ft')
 }else if(!mode&&t>=18.11&&t<24.22){
   measure(at(0,4.57,-150*ft),at(0,4.57,150*ft),'300 ft fender')
 }else if(!mode&&t>=35.62&&t<36.86){
   const x=t<36.44?shuttle(t):-121.92
   callout(at(x,cable(x),13.716),'452 wires per strand')
 }else if(!mode&&t>=41.264&&t<41.298){
   const x=pressAt(t,1)
   callout(at(x,cable(x),13.716),'61 strands per cable')
 }else if(!mode&&t>=gathering&&t<clear){
   svg=label(W*.5,H*.25,'Midspan · 2,100 ft to each tower',true)
 }else if(!mode&&t>=41.55&&t<43.97){
   const m=-Math.max(15.24,Math.floor(arm(t)/15.24)*15.24)
   if(!measure(at(m,road(m),13.14),at(m+15.24,road(m+15.24),13.14),'50 ft',0,-37))callout(at(m,road(m)-3.7,13.14),'Truss panel · 25 ft')
 }else if(!mode&&t>=45.65&&t<46.94){
   const m=-Math.floor(arm(t)/15.24)*15.24
   if(m> -span*.5+.02)measure(at(m,road(m),0),at(-span-m,road(m),0),'Gap ≈ '+format((span+2*m)/ft)+' ft',0,-47)
   else callout(at(-span/2,road(-span/2),0),'Midspan · 4,200 ft across')
 }else if((!mode&&((t>=50.27&&t<51.58)||(t>=52.84&&t<52.889)))||(mode===3&&t>=51.58)){
   const x=mode===3?-60:t<51.58?-195:32
   measure(at(x,road(x),-30*ft),at(x,road(x),30*ft),'60 ft roadway',0,-18)
 }else if(t<10.2){
   if(t>2.12)measure(at(342,8,-84),at(13,8,-20),'1,100 ft trestle',0,-28)
 }else{
   if(t>=24.22&&(!mode||mode===1||mode===6))bridge()
   tower(!mode&&t<19.23)
 }
 if(!svg){
   let text=t<10.2?'Access trestle · 1,100 ft':t<18.11?'Tower design · 746 ft':t<24.22?'South fender · 300 × 155 ft':t<31.04?'Tower design · 746 ft':t<33?'Main span · 4,200 ft':t<40.68?'452 wires per strand':t<41.55?'61 strands per cable':t<48.58?'Suspender spacing · 50 ft':'Roadway · 60 ft wide'
   if(mode===4)text='Fort Point arch · 320 ft'
   if(mode===2||mode===1||mode===6)text='Tower design · 746 ft'
   svg=label(W*.5,H*.29,text,true)
 }
 parent.innerHTML=svg
}
