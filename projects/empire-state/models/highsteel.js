// Two upward views from Hine's prints. Local metres, with the sets raised
// clear of the city. Nothing here sets an elevation or a floor in the survey.
import * as T from '../../../engine/renderer/three.js'
import {surface as M,tone} from './kit.js'
import {poseConnectors} from './portraits.js'
import {during} from '../research/survey.js'

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],sides=[-1,1],stage=1200
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i])
const sub=(a,b)=>add(a,b,-1)
const scale=(a,k)=>a.map(v=>v*k)
const unit=a=>scale(a,1/Math.hypot(...a))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const lerp=(a,b,k)=>add(a,sub(b,a),k)
const local=(p,x=X,y=Y,z=Z)=>(i,j,k)=>add(add(add(p,x,i),y,j),z,k)
const at=p=>add(p,Y,stage)
const blue=0x536070,edge=0x727473,iron=0x3f4140,wire=0x302d29
function part(b,name,p,w,h,d,color,x=X,y=Y,z=Z,mat=0){
  b.part(name).append(...at(p),...scale(x,w),...scale(y,h),...scale(z,d),color,mat)
}
function box(b,p,w,h,d,c,x,y,z){part(b,'box',p,w,h,d,c,x,y,z,M.steel)}
function sphere(b,p,r,c){part(b,'round',p,r,r,r,c)}
function cable(b,p,q,d=.021,c=wire){b.cable(at(p),at(q),d,c)}
function bar(b,p,q,w,d,c,n){
  const y=unit(sub(q,p)),x=unit(cross(y,n)),z=cross(x,y)
  box(b,lerp(p,q,.5),w,Math.hypot(...sub(q,p)),d,c,x,y,z)
}

// Camera fit uses a 1100-pixel-wide reduction of each print. The two
// directions of the floor beams constrain the pitch and azimuth in Iron.
const sight=unit([.48372*.7883,.6153,-.87523*.7883])
const pitch=.44,up=[0,Math.cos(pitch),Math.sin(pitch)],look=[0,Math.sin(pitch),-Math.cos(pitch)]
function station(x,y,depth){
  return local(scale(look,depth),X,up)(depth*(x-550)/1780,depth*(429-y)/1780,0)
}
export function steelCamera(key,u,aspect){
  const floor=key==='iron',h=floor?874.76:857.74,fl=floor?1490:1780
  const move=1-during(u,0,.65),out=during(u,.69,1)
  const target=floor?scale(sight,7.4):scale(look,28)
  const dx=(floor?.18:1.15)*(move-.46*out)
  const eye=add(floor?[0,-3.58,0]:[0,0,0],X,dx)
  const narrow=Math.max(0,1-aspect*h/1100)
  const zoom=(floor?.44:.37)*move+.1*out
  const vertical=Math.atan(h/(2*fl*(1+zoom)))*360/Math.PI
  const center=(floor?205:198)*Math.max(narrow*1.42,move)
  return {eye:at(eye),target:at(add(floor?[0,-3.58,0]:[0,0,0],target)),vertical,
    fx:.5+center*(1+zoom)/(h*aspect),fy:.5+(floor?-.125:.219)*move,
    close:true,range:floor?7:17,sun:floor?[-.95,.76,.12]:[-.42,.72,.61]}
}

export function highsteelShapes(){
  return {eyelet:new T.TorusGeometry(.5,.127,8,24)}
}
function eyelet(b,p,w,h,c,x=X,y=Y,z=Z){
  part(b,'eyelet',p,w,h,w,c,x,y,z,M.steel)
}
function sheave(b,p,size){
  const pt=(x,y,z)=>local(p)(x*size,y*size,z*size)
  for(let i=-2;i<=2;i++){
    const z=i*.18
    cable(b,pt(0,0,z-.085),pt(0,0,z+.085),.85*size,i%2?iron:wire)
  }
  for(const s of sides){
    box(b,pt(0,0,s*.48),size*.66,size*.93,size*.08,edge)
    for(const y of [-.34,0,.34])sphere(b,pt(0,y,s*.515),.14*size,iron)
  }
  eyelet(b,pt(0,-.64,0),.29*size,.48*size,iron)
}

// Four angle chords, lacing on each face and doubler plates at the splices.
function truss(b,head,foot,width,c=blue,main=false){
  const axis=unit(sub(foot,head)),length=Math.hypot(...sub(foot,head))
  const z=unit(cross(axis,Math.abs(axis[1])>.91?X:Y)),normal=cross(z,axis)
  const pt=local(head,axis,normal,z),half=width/2
  const plate=(x,y,v,l,h,d,color)=>box(b,pt(x,y,v),l,h,d,color,axis,normal,z)
  const n=Math.round(length/(width*.75)),step=length/n
  for(const s of sides){
    for(const r of sides){
      plate(length/2,s*half,r*(half-.042),length,.026,.114,c)
      plate(length/2,s*(half-.047),r*half,length,.12,.025,tone(c,.87))
    }
    for(let i=0;i<n;i++){
      const a=i*step,k=half-.058,r=i%2?1:-1
      const clad=main?(i>=7&&i<17)||(i%14<4&&i>18):i%15===9
      if(clad)plate(a+step/2,0,s*(half-.014),step+.001,width,.021,tone(c,1.07))
      else bar(b,pt(a,r*k,s*(half-.026)),pt(a+step,-r*k,s*(half-.026)),.068,.025,c,z)
      if(i%2===0)plate(a,0,s*(half-.05),.057,width,.036,tone(c,.76))
      bar(b,pt(a,s*(half-.028),r*k),pt(a+step,s*(half-.028),-r*k),.055,.023,c,normal)
      if(main){
        for(const e of sides){
          for(let j=0;j<(clad?4:2);j++)sphere(b,pt(a+j*.104,e*k,s*(half+.01)),.045,iron)
        }
      }
    }
  }
  return {pt,axis,normal,z,half}
}
function mast(b,p,w,c=blue,ties=true){
  truss(b,p,add(p,Y,-32),w,c)
  box(b,p,w*1.52,.23,w*1.45,c)
  for(const s of sides){
    if(ties)for(const side of sides)cable(b,add(p,X,.34*s),add(p,[15*s,-32,8*side]),.027)
    sphere(b,add(p,X,w*.72*s),.14,edge)
  }
}

function boom(b,u){
  const head=station(113,132,31),foot=station(1100,757,18.6)
  const top=station(919,28,35)
  mast(b,top,.56)
  mast(b,station(40,24,19),.46,blue,false)
  const rear=station(463,458,44)
  truss(b,rear,station(952,1210,31),.6,edge)
  sheave(b,rear,.54)
  for(let i=-2;i<=2;i++){
    cable(b,add(rear,X,i*.09),add(top,Y,i*.075),.017)
    cable(b,add(rear,X,i*.09),add(rear,[i*.068,-24,0]),.018)
  }
  const front=truss(b,head,lerp(head,foot,1.6),.65,0x8a7969,true)
  box(b,head,.98,.78,.82,edge)
  for(const x of [-.394,.394]){
    for(const y of [-.283,.283])sphere(b,add(head,[x,y,.408]),.144,iron)
  }
  // Three turns of rope snug to the doubler, above the climber.
  for(let i=0;i<4;i++){
    const p=(j,k)=>front.pt(3.703+i*.061+j*.065,j*.367,k*.371)
    for(const s of sides){
      cable(b,p(s,1),p(s,-1),.044)
      cable(b,p(1,s),p(-1,s),.044)
    }
  }
  for(let j=0;j<4;j++){
    cable(b,add(head,Z,j*.14-.21),add(head,[21,15,j*.32]),.022)
    cable(b,front.pt(0,-.4,j*.08),front.pt(21,-.6,j*.08),.023)
  }
  const purchase=add(head,[1.58,1.12,0])
  sheave(b,purchase,.72)
  for(let i=0;i<4;i++)eyelet(b,lerp(head,purchase,.23+i*.14),.31,.22,iron)
  const fixed=add(head,[-.51,-1.18,0]),hook=add(fixed,[.035*Math.sin(6*u),-4.2+u*.45,0])
  cable(b,head,fixed,.13)
  sheave(b,fixed,.61)
  sheave(b,hook,.55)
  for(let i=-2;i<=2;i++)cable(b,add(fixed,X,i*.114),add(hook,X,i*.098),.021)
  sphere(b,add(hook,Y,-.78),.74,iron)
  for(let i=0;i<8;i++)eyelet(b,add(hook,Y,-1.18-i*.28),.23,.39,wire)
  for(const [x,y,j] of [[803,0,220],[900,0,474],[922,0,807],[886,0,337]]){
    const a=station(x,y,14),d=station(j,858,13)
    cable(b,lerp(a,d,-.57),lerp(a,d,1.5),.021)
  }
  climber(b,u,front)
  // H3, the small figure at the left mast. The step and purchase are
  // inferred. A line through both hands continues to the masthead.
  const left=station(40,24,19),p=local(add(left,Y,-5.62))
  box(b,p(.58,-.06,0),1.42,.12,.65,edge)
  bar(b,p(.18,-1.03,0),p(1.14,-.12,0),.095,.095,iron,Z)
  const pull=.22*Math.sin(5*u)
  const high=p(1.15,1.49+pull,.1),low=p(1.15,1.13+pull,.1)
  cable(b,left,high,.042)
  cable(b,high,p(1.15,-.04,.1),.042)
  worker(b,{hip:p(.69,.8,0),shoulders:p(.65,1.32,0),front:X,
    feet:sides.map(s=>({p:p(.69+.19*s,0,s*.151)})),hands:[{p:high},{p:low}],
    cloth:0xa88764,pants:0x3e464d,cap:0x403728,tilt:.83,turn:.25})
}

function girder(b,x,z,len,h,w,along=false){
  const put=(y,a,d,c)=>box(b,[x,y,z],along?d:len,a,along?len:d,c)
  put(-h/2,h,.024,blue)
  for(const y of [-.013,.013-h]){
    put(y,.026,w,0x686668)
    put(y-.004,.006,w+.003,edge)
  }
}
function column(b,x,z,top,bottom,w){
  const h=top-bottom,y=(top+bottom)/2
  box(b,[x,y,z],w,h,.044,blue)
  for(const s of sides){
    const side=x+s*(w/2-.02)
    box(b,[side,y,z],.04,h,w,edge)
    for(const r of sides){
      box(b,[side-s*.044,y,z+r*.037],.061,h,.047,blue)
      if(w>.56){
        box(b,[side+s*.027,.174,z],.016,1.3,w-.008,blue)
        box(b,[side+s*.111,.164,z],.182,.029,.347,edge)
        for(let j=0;j<4;j++)sphere(b,[side+s*.174,.149,z+r*(.034+j*.038)],.041,iron)
      }
      for(let i=.075;i<h;i+=.116){
        const v=top-i
        for(const d of [.098,.179])sphere(b,[side+s*(w>.56&&v>-.47&&v<.82?.034:.018),v,z+r*d],.038,iron)
      }
    }
  }
}
function rig(b,u){
  const y=2.41+.69*(1-during(u,0,.61))+.42*during(u,.78,1)
  const p=[1.39+.075*Math.sin(7*(u-.65)),y,-5.92]
  const pt=local(p)
  part(b,'drum',p,.272,.29,.272,edge)
  part(b,'round',p,.61,.64,.61,iron)
  cable(b,p,pt(0,.811,0),.082,iron)
  for(const s of sides){
    const q=pt(.307*s,.108,0)
    cable(b,q,pt(0,.68,0),.036)
    cable(b,q,pt(-.17,-.68,0),.036)
  }
  let last=pt(-.109,.638,0)
  for(let i=1;i<=28;i++){
    const f=i/28,next=pt(-.109-1.83*f+.059*Math.sin(16*f),.638-4.2*f,-.2*f)
    cable(b,last,next,.022,0x504033)
    last=next
  }
  sheave(b,pt(0,.84,0),.49)
  for(let i=-2;i<=2;i++)cable(b,pt(i*.082,.74,0),pt(i*.082,13,0),.021)
  cable(b,pt(0,0,0),pt(-.17,-.68,0),.086)
  eyelet(b,pt(-.17,-.68,0),.138,.188,iron)
  const path=[[0,-.59],[-.098,-.61],[-.122,-.674],[-.082,-.733],[0,-.761],[.084,-.731],[.115,-.64]]
  for(let i=1;i<path.length;i++){
    const pin=local(pt(-.17,-.193,0)),a=pin(...path[i-1],0),q=pin(...path[i],0),d=.113-.013*i
    cable(b,a,q,d,iron)
    sphere(b,a,d,iron)
  }
}
function floor(b,u){
  girder(b,2.18,-5.02,5.15,.34,.285,true)
  girder(b,-.78,-3.53,5.66,.25,.16)
  girder(b,1.8,-7.52,9.66,.55,.24)
  for(const z of [-2.536,-3.565,-7.289]){
    box(b,[2.18,-.164,z],.213,.26,.019,edge)
    for(const s of sides)for(let i=0;i<3;i++)sphere(b,[2.18+s*.065,-.082-.082*i,z+.01],.039,blue)
  }
  girder(b,-.78,-2.125,5.66,.35,.24)
  column(b,2.28,-2.125,3.6,-6,.59)
  column(b,1.37,-7.46,1.12,-4,.54)
  for(const [x,z,h,w] of [[.79,-12.31,10,.39],[8.46,-14.01,6,.44],[9.09,-14.66,5,.36],[10.7,-16.79,6,.47]])mast(b,[x,h,z],w,edge,false)
  for(const x of [-6,-2,2,22,26,28])cable(b,[.79,10,-12.31],[x,-7,-13.4],.017)
  for(const x of [6,10])cable(b,[8.46,6,-14.01],[x,-7,-12],.016)
  truss(b,[4.24,11,-7.26],[6.38,-7,-7.16],.66,edge)
  rig(b,u)
  connectors(b,u)
}
export function highsteel(b,key,u){
  if(key==='iron')floor(b,u)
  else boom(b,u)
}

// All poses are rebuilt from contact points. Keep elbows and knees on the
// same side of each joint through the weight shift and the backward seek.
function joint(base,end,pole,a,b){
  const axis=unit(sub(end,base)),dist=Math.hypot(...sub(end,base))
  const k=(dist*dist+a*a-b*b)/(2*dist)
  return add(add(base,axis,k),unit(add(pole,axis,-dot(axis,pole))),Math.sqrt(Math.max(0,a*a-k*k)))
}
export function worker(b,{hip,shoulders,front,feet,hands,knees,cloth,pants,skin=0xcd895c,cap,tilt=0,turn=0,sculpt}){
  const f=unit(front),r=unit(cross(f,Y)),up=unit(sub(shoulders,hip))
  const side=unit(cross(unit(cross(up,r)),up)),chest=cross(up,side)
  const suit=local(hip,chest,up,side)
  const leather=0x512f22,shoe=0x382a24
  const limb=(name,p,q,w,c)=>b.part(name).between(...at(p),...at(q),w,w,c,c===skin?M.skin:0)
  const length=Math.hypot(...sub(hip,shoulders))
  part(b,'shirt',suit(0,length*.58,0),1,length*1.25,1,cloth,chest,up,side)
  part(b,'round',hip,.298,.28,.383,pants,chest,up,side)
  part(b,'rod',suit(0,.112,0),.316,.055,.369,leather,chest,up,side)
  part(b,'box',suit(.161,.111,0),.016,.054,.076,0xb89057,chest,up,side)
  for(const [i,s] of sides.entries()){
    const {p,dir=f,n=Y}=feet[i],across=cross(dir,n)
    const foot=local(p,dir,n,across),ankle=foot(0,.104,0)
    const thigh=add(hip,r,s*.099)
    const knee=joint(thigh,ankle,knees??add(f,r,s*.42),.432,.423)
    limb('trousers',thigh,knee,1.14,pants)
    sphere(b,knee,.202,pants)
    limb('trousers',knee,ankle,.907,pants)
    limb('trousers',lerp(knee,ankle,.78),lerp(knee,ankle,.93),1.007,tone(pants,.85))
    part(b,'boot',ankle,1,.17,1,shoe,dir,n,across)
    part(b,'round',foot(.04,.015,0),.326,.03,.133,0x201f1e,dir,n,across)
    part(b,'box',foot(-.057,.014,0),.101,.028,.098,0x211b18,dir,n,across)
    for(let j=0;j<4;j++)cable(b,foot(.086-j*.006,.113+j*.015,-.035),foot(.086-j*.006,.113+j*.015,.035),.007,0xa0825d)
    const base=add(shoulders,side,s*.177)
    const {p:hand,dir:grip=f,n:normal=Y,wrap}=hands[i],lateral=cross(grip,normal)
    const palm=local(hand,grip,normal,lateral),wrist=palm(-.048,.058,0)
    const elbow=joint(base,wrist,add(add(scale(Y,-1),r,.82*s),f,-.38),knees?.358:.332,knees?.332:.304)
    sphere(b,base,.191,cloth)
    limb('sleeve',base,elbow,1,cloth)
    sphere(b,elbow,.129,skin)
    limb('forearm',elbow,wrist,1,skin)
    limb('sleeve',lerp(base,elbow,.78),elbow,1.092,tone(cloth,1.18))
    const glove=0x986739
    part(b,'round',palm(-.011,.036,0),.137,.072,.105,glove,grip,normal,lateral)
    for(let j=0;j<4;j++){
      const v=(j-1.5)*.023
      limb('finger',palm(.029,.013,v),wrap?palm(.045,-.054,v):palm(.106-.009*Math.abs(j-1.5),.013,v),1,glove)
    }
    limb('finger',palm(-.035,.045,-s*.028),palm(.042,.019,-s*.066),1.22,glove)
    for(const sign of sides){
      const points=[[.14,.131,.094],[.135,.255,.106],[.148,length-.09,.126],[.104,length+.034,.12],[0,length+.078,.128]].map(([a,h,z])=>suit(sign*a,h,s*z))
      for(let j=1;j<points.length;j++)bar(b,points[j-1],points[j],.038,.017,leather,chest)
    }
  }
  const neck=add(add(shoulders,up,.115),f,knees?.106:.082)
  const face=unit(add(f,r,turn)),ear=cross(face,Y)
  const nose=unit(add(face,Y,tilt)),crown=cross(ear,nose)
  const center=add(add(neck,crown,.115),face,.04),head=local(center,nose,crown,ear)
  if(sculpt){
    cable(b,shoulders,head(-.043,-.116,0),.123,0x97644a)
    part(b,sculpt,center,1,1,1,0xffffff,scale(ear,-1),crown,nose)
    return
  }
  cable(b,shoulders,center,.142,skin)
  const detail=(name,x,y,z,w,h,d,c)=>part(b,name,head(x,y,z),w,h,d,c,nose,crown,ear,c===skin?M.skin:0)
  detail('face',0,0,0,1,.237,1,skin)
  detail('round',-.042,.041,0,.162,.187,.193,0x342621)
  detail('round',.101,-.021,0,.045,.068,.035,tone(skin,.93))
  detail('round',.103,-.063,0,.018,.011,.074,0x633934)
  for(const s of sides){
    detail('round',-.011,-.021,.084*s,.041,.066,.026,skin)
    detail('round',.094,.006,.041*s,.016,.012,.026,0x392726)
    detail('round',.093,.021,.042*s,.023,.013,.051,0x51312a)
  }
  if(cap){
    detail('cap',-.012,.102,0,.94,.105,1,cap)
    detail('round',.083,.065,0,.181,.016,.195,tone(cap,.62))
    detail('round',0,.154,0,.022,.016,.022,tone(cap,.76))
  }else detail('round',.012,.088,0,.222,.111,.204,0x372820)
}
function proceduralConnectors(b,u){
  const dip=during(u,.1,.48)-during(u,.67,1)
  worker(b,{hip:[2.155,.904,-6.837],shoulders:[2.024-.092*dip,1.39-.034*dip,-6.901],
    front:[-1,0,.09],feet:[{p:[2.14,0,-6.655],dir:[0,0,-1]},{p:[2.164,0,-7.03],dir:[0,0,-1]}],
    hands:[{p:[1.845,.833+.064*dip,-6.64],dir:[0,-1,0],n:[-1,0,0]},{p:[1.622,1.12,-7.27],dir:[0,0,-1]}],
    cloth:0xb59774,pants:0x3c4858,tilt:-.82+1.12*during(u,.59,1),turn:-1.113})
  const lift=.091*(1-dip)
  worker(b,{hip:[2.195,.396+lift,-4.913],shoulders:[2.037,.654+.17*lift,-5.373],
    front:[-1,0,-.54],knees:[.25,0,-1],feet:[{p:[2.12,0,-4.75],dir:[0,0,-1]},{p:[2.25,0,-5.046],dir:[0,0,-1]}],
    hands:[{p:[2.064,0,-5.394],dir:[0,0,-1]},{p:[2.178,0,-5.628],dir:[0,0,-1]}],
    cloth:0xa47351,pants:0x424145,tilt:.03+.2*Math.sin(7*u),turn:-.48})
}
function connectors(b,u){
  const loaded=poseConnectors(u)
  if(loaded)part(b,'iron',[2,.8,-6],1,1,1,0xffffff)
  else proceduralConnectors(b,u)
  worker(b,{hip:[2.847,-1.73,-5.13],shoulders:[2.803,-1.22,-5.15],front:[-1,0,-.52],
    feet:[{p:[2.67,-2.64,-5.02]},{p:[2.98,-2.64,-5.31]}],
    hands:[{p:[2.56,-1.78,-4.94]},{p:[2.61,-1.78,-5.45]}],
    cloth:0xcac1aa,pants:0x494445,cap:0x67533f,tilt:-.29+.19*Math.sin(5*u),turn:-.47,
    sculpt:loaded?'spliceHead':null})
  box(b,[2.82,-2.664,-5.13],.88,.048,2.4,blue)
}
function climber(b,u,{pt,normal,axis,half}){
  const dir=scale(axis,-1),front=unit([dir[0],0,dir[2]])
  // Keep three contacts. Each swing takes 24 percent of a cycle,
  // then bears weight before the other hand leaves the steel.
  const stride=.655,phase=(u-.65)*2.6+.101
  const place=(hand,s)=>{
    const cycle=phase+(s===1?.5:0)+(hand?.25:0)
    const v=cycle-Math.floor(cycle)
    const advance=Math.floor(cycle)+during(v,.72,.96)-cycle+phase+.32
    const raise=.14*Math.sin(Math.PI*during(v,.72,.96))
    const p=pt((hand?5.004:5.937)-advance*stride,half+.013+raise,-s*.278)
    return {p,dir,n:normal}
  }
  const x=5.683-phase*stride
  const arch=.052*Math.cos(phase*4*Math.PI)
  worker(b,{hip:pt(x,1.021+arch,0),shoulders:pt(x-.493,.875+arch,0),
    front,feet:sides.map(s=>place(false,s)),hands:sides.map(s=>place(true,s)),
    cloth:0x526574,pants:0x473b33,cap:0x63503c,tilt:-.16,turn:-.15})
}
