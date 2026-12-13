import {tailor,likeness} from './tailoring.js'
import {ft} from '../research/survey.js'

const skin=0xdaa481,leather=0x533923,glove=0xb48755,brass=0xd2a667
const cloth=0xf7f2e9
const poses={stand:10,lean:11,brace:12,signal:13,tend:14}
const both=[-1,1]
const tones=[0x71604d,0x90684b,0x56697a,0x9d9278,0x9b613c,0xc9bfaa,0x3c5261,0xb7a283,0x665d52]

export function workers(box,random){
 return (x,y,z,i,angle=0,visitor=false,simple=false,reach=0,pose,slope=0)=>{
   // Two independent dimensions also seed the time offset for this person.
   const stature=.921+.111*random(),build=.934+.144*random()
   const task=pose||(reach?'tend':['lean','stand','brace','stand'][i%4])
   const close=slope&&z>0&&Math.abs(x+400*ft)<2
   const form=visitor?'passenger':simple?'stand':close?'station-'+task:task
   const fixed=task==='rivet'||task==='camera'||task==='level'||task==='spread'
   const s=fixed||task==='tend'?1:stature,w=fixed?1:build
   const {m}=box(tones[i%tones.length],x,y,z,w,s,w,angle,'visitor',form)
   // Preserve the grade in the two ground-plane basis vectors.
   if(slope){m[1]=slope*m[0];m[9]=slope*m[8]}
 }
}
export function crewClothes(){
 const forms=Object.fromEntries(Object.entries(poses).map(([key,role])=>[key,worker(role,role===13)]))
 for(const key of ['tend','lean','brace'])forms['station-'+key]=worker(poses[key],true,true)
 forms.level=worker(18,true)
 forms.spread=worker(19,true)
 forms.rivet=worker(16,true,true)
 return forms
}

function worker(role,detail,close=false){
 const suit=tailor(),{joint,cut,seam,oval}=suit
 const denim=role>=16?0x304051:[0x435365,0x394145,0x605141,0x34485b,0x414a50][role-10]
 const n=close?20:detail?12:7
 // Low boots with stitched uppers and trousers gathered over the ankle.
 joint(role)
 for(const s of both){
   const step=s*(role===14?.07:.123)
   const out=s*(role===13?.236:role===14?.189:.158)
   cut([[0,.142,.059,step+.047,out],[.027,.162,.073,step+.053,out],[.039,.159,.076,step+.054,out],[.083,.148,.072,step+.049,out],[.114,.108,.066,step+.017,out],[.159,.076,.062,step,out],[.219,.054,.049,step*.91+.014,out*.91]],0x442f22,0,n)
   cut([[0,.151,.071,step+.054,out],[.027,.164,.075,step+.054,out]],0x231d18,0,n)
   if(detail)for(let i=0;i<4;i++)seam([[step+.129-.012*i,.109+.013*i,out-.036],[step+.135-.012*i,.114+.013*i,out],[step+.129-.012*i,.109+.013*i,out+.036]],0x927854,.0025,4)
   const rows=detail?[[.141,.097,.094,.72],[.153,.101,.096],[.177,.092,.09],[.189,.086,.084,.72],[.212,.093,.095],[.26,.096,.084],[.345,.093,.084],[.394,.082,.077,.72],[.421,.094,.084],[.448,.104,.087],[.471,.086,.084,.78],[.494,.099,.091],[.534,.096,.088],[.571,.103,.091],[.727,.12,.106],[.843,.126,.101,.82],[.943,.108,.09]]:[[.145,.098,.088],[.212,.092,.091],[.42,.095,.084],[.467,.083,.079,.8],[.51,.102,.093],[.763,.121,.106],[.935,.114,.09]]
   const legs=rows.map(([h,w,d,c])=>{
     const u=(h-.141)/.802
     return [h,w,d,step*(1-u)+.061*Math.sin(u*Math.PI)-.027*u,out*(1-u)+.091*s*u,c]
   })
   cut(legs,denim,0,n,.92)
   if(detail)seam(legs.map(([h,w,d,x,z])=>[x,h,z+s*d]),0x7d786b,.0035,4)
   if(close)seam(legs.map(([h,w,d,x,z])=>[x-.011,h,z+s*d]),0x93897a,.0018,4)
 }
 cut([[.762,.094,.137,0,0,.6],[.804,.138,.187,-.017],[.899,.147,.191,-.017],[.998,.121,.176]],denim,0,n)
 cut([[.936,.146,.201,-.012],[.996,.141,.19,-.009]],leather,0,n)
 for(const s of both){
   oval(.121,.971,.087*s,.009,.01,.01,brass)
   if(detail){
     cut([[.773,.009,.037,-.114,s*.086],[.797,.019,.069,-.137,s*.086],[.902,.024,.069,-.136,s*.086]],denim,0,7)
     seam([[-.158,.897,.033*s],[-.16,.807,.046*s],[-.147,.792,.092*s],[-.135,.817,.138*s],[-.137,.891,.141*s]],0x94836b,.0027,4)
   }
 }
 // Riveter's pouch and worn steel tools.
 cut([[.741,.037,.025,-.046,.215],[.762,.078,.049,-.046,.208],[.862,.098,.066,-.046,.204],[.97,.091,.058,-.046,.203]],leather,0,n,.24)
 seam([[-.093,.8,.237],[-.112,.996,.237],[-.133,1.08,.258]],0x645a4f,.011)
 seam([[-.016,.823,.248],[.015,1.024,.235]],0x9e937e,.012)
 oval(.018,1.037,.237,.022,.033,.009,0x999285)
 joint(role,1)
 // Loose work shirt, woven suspenders crossed over the back and rolled sleeves.
 const shirt=[[.977,.115,.165,0,0,.76],[1.011,.141,.197],[1.049,.134,.199],[1.077,.112,.185,0,0,.76],[1.132,.121,.182],[1.234,.126,.19],[1.328,.134,.218],[1.392,.126,.223],[1.436,.104,.207],[1.464,.091,.166],[1.492,.071,.082,.023]]
 cut(shirt,cloth,1,n,.79)
 cut([[1.449,.097,.104,.029],[1.487,.101,.103,.026],[1.509,.085,.096,.023]],0xd1bfa7,.94,n)
 for(let s of both){
   const strap=[[.115,.98,s*.094],[.119,1.034,s*.104],[.091,1.117,s*.105],[.113,1.312,s*.13],[.096,1.406,s*.139],[.053,1.473,s*.136],[-.048,1.474,s*.141],[-.094,1.421,s*.121],[-.124,1.292,s*.043],[-.124,1.218,-s*.009],[-.115,1.071,-s*.093],[-.132,.969,-s*.105]]
   seam(strap,0x473727,.018)
   if(detail){
     seam(strap.map(([x,y,z])=>[x*1.067,y+.005,z]),0x99794c,.012)
     oval(.115,1.058,s*.109,.011,.016,.021,brass)
     oval(-.138,.995,s*.102,.011,.016,.016,brass)
   }
   if(close){
     seam([[-.116,1.385,.123*s],[-.126,1.368,.064*s],[-.137,1.359,0]],0xcdc7ae,.0032,5,.78)
     seam(strap.map(([x,y,z])=>[x*1.084,y+.004,z+s*.011]),0xb09162,.0027,5)
   }
   arm(suit,role,s,detail,close)
   joint(role,1)
 }
 if(detail){
   seam([[.133,1.017,0],[.122,1.134,0],[.137,1.332,0],[.107,1.438,0]],0xb9b4a4,.009,5,.93)
   for(let j=0;j<5;j++)oval(j===4?.124:.136,1.087+.083*j,0,.006,.007,.007,0xe0d5bc,0,5)
 }
 joint(role,2)
 likeness(suit,'hard',detail,close)
 return suit.finish()
}

function arm({joint,seam,oval},role,s,detail,close){
 const lifted=role===13&&s===1,working=role===14,hip=role===12||role===13&&!lifted
 const shoulder=[0,1.404,s*.197]
 const elbow=role===18?[.021,1.091,s*.303]:role===19?[.153,1.132,s*.307]:lifted?[.236,1.629,.274]:role===16?[.269,1.212,s*.247]:working?[.246,1.211,s*.271]:hip?[-.163,1.18,s*.344]:[-.034,1.108,s*.274]
 const wrist=role===18?[.411,1.155,s*.2]:role===19?[.486,.956,s*.2]:lifted?[.274,1.908,.29]:role===16?[.519,1.387,s*.167]:working?[.448,1.373,s*.189]:hip?[.038,1.029,s*.223]:[.119,.904,s*.253]
 const to=(a,b,f,w)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,w]
 const upper=(t,w)=>to(shoulder,elbow,t,w),lower=(t,w)=>to(elbow,wrist,t,w)
 joint(role,s*3)
 const sleeve=close?[[-.223,.004],[-.188,.032],[-.129,.057],[-.059,.079],[.091,.085],[.181,.083],[.195,.077],[.251,.081],[.31,.076],[.42,.08],[.45,.073],[.486,.077],[.606,.068],[.659,.076],[.741,.075],[.86,.072]]:
   [[-.168,.027],[-.059,.074],[.091,.087],[.23,.079],[.49,.076],[.63,.069],[.852,.072]]
 seam(sleeve.map(([t,w])=>upper(t,w)),cloth,null,close?16:detail?10:7,1)
 seam([upper(.702,.079),upper(.749,.08),upper(.81,.074),upper(.916,.072)],0xcec3b1,null,8,.89)
 if(close){
   seam([upper(.689,.072),upper(.714,.081),upper(.736,.081)],0xbfb59f,null,14,.85)
   seam([upper(.876,.074),upper(.907,.079),upper(.931,.068)],0xd4c1a5,null,14,.89)
 }
 oval(...elbow,.056,.06,.056,skin,-1)
 joint(role,s*4)
 seam([lower(-.084,.043),lower(.053,.055),lower(.19,.056),lower(.32,.051),lower(.55,.041),lower(.77,.037),lower(.978,.035)],skin,null,close?16:detail?10:7,-1)
 if(role===18||role===19){
   // Gloved hands curl around a transverse handle. Leave the bore open.
   const [x,y]=role===18?[.49,1.155]:[.565,.956]
   const z=s*.2
   seam([lower(.77,.048),lower(.96,.046),[x-.054,y+.015,z,.038]],glove,null,10)
   seam([lower(.782,.051),lower(.836,.051)],leather,null,10)
   for(let i=-2;i<=2;i++){
     const arc=[]
     for(let j=-2;j<=6;j++){
       const a=j*.53
       arc.push([x+.04*Math.cos(a),y+.04*Math.sin(a),z+i*.021,.012])
     }
     seam(arc,glove,null,8)
   }
   return
 }
 if(role===16){
   // Four separate fingers wrap each of the ceremonial driver's two grips.
   seam([lower(.768,.053),lower(.862,.049),lower(1.014,.039),[.548,1.404,s*.178,.036,.05],[.563,1.416,s*.183,.039,.05]],glove,null,12)
   seam([lower(.798,.053),lower(.849,.052)],leather,null,12)
   seam([lower(.863,.051),lower(.879,.051)],0xcfb77d,null,12)
   oval(.564,1.407,s*.188,.037,.054,.036,glove)
   for(let i=0;i<4;i++){
     const h=1.38+i*.024
     seam([[.559,h,.192*s],[.596,h,.196*s],[.628,h+.002,.18*s],[.632,h+.003,.151*s],[.617,h,.14*s]],glove,.012,8)
     seam([[.55,h,.215*s],[.584,h,.207*s]],0x8e6640,.002,5)
   }
   seam([[.536,1.434,s*.157],[.569,1.457,s*.133],[.601,1.45,s*.132],[.61,1.421,s*.131]],glove,.017,9)
   return
 }
 if(working){
   // Heel of the palm under the bundle, curled fingertips along its side.
   const z=s*.189
   seam([lower(.779,.049),lower(.896,.041),lower(.968,.044),[.478,1.403,z,.041,.046],[.508,1.441,z,.032,.053],[.519,1.468,z,.019,.047]],glove,null,close?16:8)
   seam([lower(.798,.049),lower(.858,.05)],leather,null,10)
   seam([lower(.761,.049),lower(.781,.049)],0xc8a071,null,10)
   oval(.486,1.447,z-s*.049,.024,.036,.019,glove)
   if(close){
     for(let i=0;i<4;i++){
       const offset=z+(i-1.5)*.023
       const tip=1.535-.011*(i-1)**2
       seam([[.513,1.455,offset,.014],[.513,1.484,offset,.013],[.504,tip-.011,offset,.012],[.499,tip,offset,.009]],glove,null,7)
       seam([[.447,1.401,offset],[.476,1.439,offset],[.499,1.467,offset]],0x886342,.002,4)
     }
     oval(.5,1.468,z-s*.052,.018,.02,.013,glove)
   }else oval(.508,1.489,z,.017,.034,.046,glove)
   return
 }
 seam([lower(.811,.052),lower(.918,.046),lower(1.027,.042),lower(1.176,.051),lower(1.33,.05),lower(1.437,.027)],glove,null,8)
 seam([lower(.816,.055),lower(.877,.054)],leather,null,8)
 const thumb=lower(1.226,.016)
 thumb[0]+=lifted?.032:.009;thumb[1]+=lifted?0:.037;thumb[2]-=s*.027
 oval(...thumb.slice(0,3),.027,.029,.027,glove)
 if(detail){
   for(let i=0;i<4;i++){
     const base=lower(1.281,.013),tip=lower((lifted?1.587:1.473)-.022*(i-1)**2,.0115)
     base[2]+=(i-1.5)*.022;tip[2]+=(i-1.5)*.021
     tip[0]-=lifted?.015:0;tip[1]-=lifted?0:.011
     seam([base,tip],glove,null,5)
   }
 }
}
