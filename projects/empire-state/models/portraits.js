import * as T from '../../../engine/renderer/three.js'
import {moments} from '../cinematography/moments.js'
import {during,level} from '../research/survey.js'
import {surface as M,tone} from './kit.js'

const V=(...v)=>new T.Vector3(...v)
const up=V(0,1,0)
const offset=(a,b,d)=>a.clone().addScaledVector(b,d)
const delta=(a,b)=>b.clone().sub(a)
const mid=(a,b,t=.5)=>a.clone().lerp(b,t)
const cross=(a,b)=>V().crossVectors(a,b).normalize()
// Estimated stations for 960-unit prints including borders.
// At the match, lens shift sets the horizon with a level camera.
const stations={
  icarus:{at:V(35,level(65)+.7,31),angle:2.29,height:768,horizon:425,focal:1540,scale:165},
  rest:{at:V(34,level(65)+1.29,-24),angle:.49,height:960*1336/1680,horizon:218,focal:1716,scale:260}
}

function frame(key){
  const {at,angle,height,horizon,focal,scale}=stations[key]
  const back=V(-Math.sin(angle),0,Math.cos(angle)),right=cross(up,back)
  const distance=focal/scale
  // x and y are surveyed from the print. Depth (metres towards lens)
  // is inferred from limb lengths, beam flanges and occlusion order.
  function p(x,y,z=0){
    const unit=(distance-z)/focal
    return at.clone().addScaledVector(back,z).addScaledVector(right,(x-480)*unit).addScaledVector(up,(horizon-y)*unit)
  }
  return {at,right,back,p,distance,height,horizon,focal}
}
export function portraitCamera(key,u,aspect){
  const {at,right,back,distance,height,horizon,focal}=frame(key)
  const hold=1-during(u,0,.65),depart=during(u,.7,1)
  const seat=key==='rest',slide=(seat?-.71:1.21)*hold+(seat?.35:-.46)*depart
  const narrow=1-during(aspect,.55,1.2)
  const size=(1+(seat?.19:.28)*hold-.065*depart)*(1+.05*narrow)
  const eye=offset(at,back,distance*size).addScaledVector(right,slide).addScaledVector(up,.18*hold-.09*depart)
  const target=offset(at,up,(horizon-height*.5)/stations[key].scale*(1-size))
  const fx=.5+(seat?.19:.035)*narrow+.115*during(aspect,1.27,1.69)
  return {eye:eye.toArray(),target:target.toArray(),vertical:360/Math.PI*Math.atan(.5*height/focal),
    fx,fy:horizon/height,close:true,sun:seat?[.22,.69,.96]:[.11,.51,-1]}
}

// Ring sections in metres. The body faces +Z, with the profile's long
// axis running from -.5 to +.5. Offset the jaw, spine and fabric folds.
function profile(rows,fold=0){
  const vertices=[],indices=[],n=24
  for(const [j,[y,w,d,z=0]] of rows.entries()){
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,r=1+fold*(Math.sin(7*a+4*y)+.56*Math.cos(4*a-16*y))
      vertices.push(Math.sin(a)*w*r,y+fold*.18*Math.sin(5*a+23*y),Math.cos(a)*d*r+z)
      if(j){
        const k=j*n+i,l=j*n+(i+1)%n
        indices.push(k-n,l-n,l,k-n,l,k)
      }
    }
  }
  const end=(rows.length-1)*n
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,end,end+i,end+i+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}
function sweptHair(){
  // Crown swept back from a side part. The lower rings trace the slope
  // from the widow's peak to the nape, leaving the ears exposed.
  const crown=profile([[-.5,.079,.1,-.009],[-.4,.086,.109,-.006],[-.27,.09,.113,-.008],
    [-.11,.089,.112,-.009],[.06,.087,.107,-.008],[.24,.08,.096,-.006],[.375,.067,.075,-.005],
    [.47,.042,.049],[.5,.012,.015]])
  const points=crown.getAttribute('position')
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
    const wave=.002*Math.sin(395*x+z*17)+.0016*Math.cos(145*x)
    const ridge=1+wave*6
    points.setXYZ(i,x*ridge-.005*(y+.5),y*.125+(.5-y)*(.49*z-.011)-.092*x+wave,z*ridge)
  }
  crown.computeVertexNormals()
  return crown
}
export function portraitShapes(){
  return {
    iron:figures.iron.shape,spliceHead:figures.iron.head,
    icarus:figures.icarus.shape,rest:figures.rest.shape,sweptHair:sweptHair(),
    skull:profile([[-.5,.018,.021,.073],[-.469,.035,.035,.065],[-.421,.051,.045,.048],[-.379,.062,.059,.036],
      [-.29,.066,.077,.019],[-.21,.069,.086,.009],[-.12,.076,.096,.003],[-.09,.079,.097,-.001],
      [.005,.078,.094,-.004],[.062,.08,.104,-.003],[.13,.081,.103,-.004],
      [.24,.083,.102,-.008],[.36,.08,.092,-.009],[.45,.061,.071,-.011],[.5,.029,.038,-.012]]),
    trunk:profile([[-.5,.138,.105],[-.32,.135,.113,-.017],[-.24,.132,.112,-.021],[-.11,.144,.122,-.026],
      [.021,.158,.125,-.032],[.113,.177,.132,-.033],[.19,.185,.148,-.031],[.274,.19,.144,-.032],
      [.32,.191,.136,-.031],[.38,.179,.12,-.031],[.44,.137,.094,-.018],[.5,.074,.075]]),
    bib:profile([[-.5,.148,.12],[-.41,.156,.123],[-.32,.144,.12],[-.25,.143,.114],[-.15,.152,.13],
      [.09,.168,.132],[.27,.183,.147],[.33,.174,.14],[.4,.15,.121],[.5,.085,.094]],.037),
    bicep:profile([[-.5,.017,.012],[-.476,.049,.046],[-.427,.071,.073],[-.36,.082,.085],
      [-.278,.082,.082],[-.19,.07,.074],[-.13,.068,.071],[-.079,.062,.069],[-.02,.06,.068,.004],
      [.09,.056,.067,.009],[.21,.055,.067,.012],[.32,.051,.056,.006],[.419,.05,.05], [.5,.041,.046]]),
    arm:profile([[-.5,.047,.044],[-.392,.057,.055],[-.32,.059,.055],[-.23,.058,.053],[.12,.045,.043],[.37,.035,.031],[.5,.034,.028]]),
    knuckles:profile([[-.5,.028,.033],[-.39,.029,.036],[-.27,.028,.041],[-.03,.027,.044],
      [.12,.026,.045],[.36,.021,.044],[.5,.013,.038]]),
    leg:profile([[-.5,.105,.112],[-.41,.116,.121],[-.25,.104,.105],[-.1,.097,.096],[.04,.099,.097],
      [.19,.087,.092],[.29,.094,.092],[.38,.081,.083],[.46,.091,.088],[.5,.084,.082]],.057),
    pant:profile([[-.5,.086,.082],[-.38,.088,.082],[-.29,.082,.081],[-.15,.091,.091],[-.07,.085,.083],
      [.03,.086,.085],[.15,.077,.081],[.26,.084,.079],[.32,.075,.074],[.39,.081,.082],[.5,.074,.076]],.065),
    shoe:profile([[-.5,.056,.135,.041],[-.39,.059,.141,.045],[-.25,.059,.139,.044],
      [-.16,.057,.128,.04],[.02,.059,.088,.006],[.24,.053,.068,-.006],[.5,.057,.067,-.009]]),
  }
}
const iron=0x514a42,edge=0x867663,wire=0x413a30,hair=0x38261c,skin=0xbd825f,
  shade=0xaa6d51,denim=0x535352,leather=0x523824,sole=0x2e231c,brass=0xc89b5d
const sides=[-1,1]

function painter(b,key){
  const view=frame(key)
  function place(name,o,y,front,w,h,d,color,material=0){
    const x=cross(y,front),z=cross(x,y)
    b.part(name).append(...o,...x.multiplyScalar(w),...y.clone().multiplyScalar(h),...z.multiplyScalar(d),color,color===skin?M.skin:material)
  }
  function limb(name,a,c,front,color,w=1,d=w){
    place(name,mid(a,c),delta(a,c).normalize(),front,w,a.distanceTo(c),d,color)
  }
  const ball=(o,w,h,d,c,y=up,front=view.back)=>place('round',o,y,front,w,h,d,c)
  const box=(o,w,h,d,c,front=view.back,mat=M.steel)=>place('box',o,up,front,w,h,d,c,mat)
  const line=(a,c,r,color,material=0)=>b.cable(a.toArray(),c.toArray(),r,color,material)
  function arc(points,r,color,steps,mat=0){
    const path=new T.CatmullRomCurve3(points).getPoints(steps)
    for(let i=1;i<path.length;i++)line(path[i-1],path[i],r,color,mat)
  }
  return {...view,place,limb,ball,box,line,arc}
}

function head(g,base,center,look,axis,bare){
  const {ball,line,place,arc}=g
  const x=cross(axis,look),z=cross(x,axis)
  const h=(i,j,k)=>center.clone().addScaledVector(x,i).addScaledVector(axis,j).addScaledVector(z,k)
  line(base,h(0,-.064,-.009),.128,skin)
  ball(mid(base,center,.035),.133,.125,.136,skin,axis,z)
  place('skull',center,axis,z,1,.255,1,skin)
  const detail=(i,j,k,w,d,l,c)=>ball(h(i,j,k),w,d,l,c,axis,z)
  for(const s of sides){
    detail(s*.077,-.019,-.012,.033,.06,.038,skin)
    detail(s*.09,-.016,-.008,.009,.032,.021,shade)
    detail(s*.031,-.002,.084,.035,.009,.012,0x684333)
    detail(s*.03,-.004,.09,.01,.009,.007,0x32271e)
    arc([h(.012*s,.011,.098),h(.032*s,.017,.09),h(.056*s,.013,.073)],.007,hair,4)
    detail(s*.012,-.044,.104,.017,.013,.019,shade)
  }
  line(h(0,.011,.089),h(0,-.04,.112),.023,skin)
  detail(0,-.04,.111,.031,.026,.032,skin)
  detail(0,-.077,.093,.058,.01,.011,0x7e412f)
  detail(0,-.084,.094,.045,.011,.009,0xac624a)
  const tint=bare?0x795a40:hair
  detail(0,.062,-.025,.177,.124,.198,tint)
  place('sweptHair',h(0,.073,.003),axis,z,1.048,bare?.974:1.08,1.046,tint)
  // A few loose locks catch light above the temples.
  for(let i=-6;i<=6;i++){
    const a=i*.011,e=Math.sqrt(1-(a/.088)**2)
    arc([h(a,.051,.103*e),h(a+.009,.066+.041*e,.089*e),h(a+.003,.065+.074*e,.006),h(a-.008,.062+.041*e,-.07*e)],.014,tone(tint,.949+.102*Math.cos(i*4)),10)
  }
  for(const s of sides)detail(.075*s,.021,.018,.019,.054,.018,tone(tint,.85))
}

function arm(g,shoulder,elbow,wrist,front){
  const {ball,limb}=g
  limb('bicep',offset(shoulder,delta(elbow,shoulder).normalize(),.078),elbow,front,skin)
  ball(elbow,.102,.103,.099,skin)
  limb('arm',elbow,wrist,front,skin)
}
function leg(g,hip,knee,ankle,front){
  const {limb,ball}=g
  limb('leg',hip,knee,front,denim)
  ball(hip,.219,.204,.222,denim)
  ball(knee,.176,.175,.188,denim)
  limb('pant',knee,ankle,front,denim)
  limb('pant',mid(knee,ankle,.852),mid(knee,ankle,1.02),front,tone(denim,1.34),1.08)
}
function boot(g,ankle,front,axis=up){
  const {place,line}=g
  const side=cross(axis,front)
  front=cross(side,axis)
  const at=(x,y,z)=>ankle.clone().addScaledVector(front,z).addScaledVector(side,x).addScaledVector(axis,y)
  place('shoe',ankle,axis,front,1,.19,1,leather)
  place('shoe',at(0,-.097,0),axis,front,1.02,.023,1.01,sole)
  for(let i=0;i<4;i++)line(at(-.03,-.028+i*.012,.085-i*.008),at(.03,-.028+i*.012,.085-i*.008),.006,0xaa8b62)
}

// The main line changes slope at the splice and under the boots. Grip
// geometry is laid out from the cylindrical surface, including curled fingers.
function icarus(g,u){
  const {p,right,back,ball,line,place,limb,arc,box}=g
  const sway=Math.sin((u-.65)*7)
  const top=p(180,-230),a=p(350,175),b=p(410,316),c=p(491,501),d=p(790,970)
  for(const [from,to,r] of [[top,a,.026],[a,b,.034],[b,c,.038],[c,d,.034]]){
    line(from,to,r,wire,M.steel)
    const n=cross(delta(from,to),back)
    for(const s of sides)line(offset(from,n,s*r*.39),offset(to,n,s*r*.39),.006,edge,M.steel)
  }
  const axis=delta(b,a).normalize(),side=cross(axis,back)
  const rig=(o,i,j,k)=>o.clone().addScaledVector(side,i).addScaledVector(axis,j).addScaledVector(back,k)
  // Return strand, wire clips, cotters and the shackle below the coil.
  // Pass behind the lower grip, then to its left to clear the trousers.
  arc([rig(a,.012,0,0),rig(a,.041,-.086,-.048),rig(b,.033,.28,-.069),rig(b,.03,-.04,-.068),
    rig(b,-.025,-.22,-.041),rig(c,.025,.09,-.039),rig(c,.124,-.183,-.002)],.025,wire,26,M.steel)
  for(const q of [mid(a,b,.17),mid(a,b,.53),mid(a,b,.9),mid(b,c,.22),mid(c,d,.45)]){
    place('box',q,axis,back,.129,.024,.058,edge,M.steel)
    for(const s of sides){
      line(rig(q,.051*s,-.033,.017),rig(q,.051*s,.06,.017),.016,iron)
      place('box',rig(q,.051*s,.028,.018),axis,back,.031,.024,.033,iron,M.metal)
    }
  }
  const coil=p(488+7*sway,596,-.05)
  const loop=(theta,i=0)=>coil.clone().addScaledVector(up,.477*Math.cos(theta)+i*.005)
    .addScaledVector(right,(.323+i*.009)*Math.sin(theta)-.029*Math.cos(theta)+.01*Math.sin(3*theta+i))
    .addScaledVector(back,.128*Math.sin(theta)+.013*i)
  arc([a,p(330,179),p(302,251),p(330+5*sway,341),p(365+7*sway,403),p(384+3*sway,494),loop(-1.76),loop(-2.54),loop(-3.06)],.027,wire,48,M.steel)
  for(let i=-1;i<=2;i++){
    const points=Array.from({length:13},(_,k)=>loop(Math.PI*k/6,i))
    arc(points,.015,i%2?edge:wire,44,M.steel)
  }
  line(c,loop(0),.036,iron)
  for(const t of [0,-1.84,2.51]){
    const q=loop(t),n=delta(loop(t-.08),loop(t+.08)).normalize()
    for(let i=-1;i<=1;i++)place('rod',offset(q,n,i*.015),n,back,.087,.012,.087,edge,M.steel)
  }
  arc([loop(2.51),p(535,665),p(541+3*sway,688)],.008,wire,8)

  const f=back.clone().multiplyScalar(.81).addScaledVector(right,-.59)
  const hip=p(449,364,-.121),neck=p(446+2*sway,276,-.13)
  // A small foot iron is inferred under the soles. Its top is 18 mm
  // above the connection. Both boots have their sole 108.5 mm below
  // the ankle datum and stay on the same iron throughout the shot.
  const rise=delta(c,b).normalize(),lateral=cross(rise,back)
  const heel=(x,z)=>offset(c,rise,.1265).addScaledVector(lateral,x).addScaledVector(back,z)
  place('box',c,rise,back,.151,.036,.385,iron,M.steel)
  line(offset(c,back,-.193),offset(c,back,.193),.035,edge,M.metal)
  if(figures.icarus.pose){
    figures.icarus.pose(sway)
    place('icarus',p(480,402),up,back,1,1,1,0xffffff)
  }else{
    const farFoot=heel(-.058,-.132),nearFoot=heel(.057,.113)
    leg(g,p(434,373,-.213),p(449,441,-.195),farFoot,f)
    leg(g,p(468,374,.007),p(464,437,.15),nearFoot,f)
    boot(g,farFoot,back.clone().addScaledVector(right,-1.75),rise)
    boot(g,nearFoot,f,rise)
    ball(hip,.378,.316,.301,denim,up,f)
    limb('bib',hip,neck,f,0x847153)
    limb('bib',offset(hip,up,-.06),mid(hip,neck,.75),f,denim,1.051,1.085)
    const far=p(414+2*sway,286,-.226),near=p(469+2*sway,295,-.04)
    for(const [s,shoulder] of [[-1,far],[1,near]]){
      const q=mid(neck,shoulder,.59)
      const end=p(s>0?453:423,301,s>0?.048:-.043)
      const start=offset(q,up,.028)
      const bend=p(s>0?462:420,s>0?282:276,s>0?.019:-.088)
      limb('box',offset(start,f,-.08),bend,up,denim,.049,.022)
      limb('box',bend,end,f,denim,.044,.022)
      ball(offset(end,f,.012),.028,.028,.012,brass,up,f)
    }
    head(g,neck,p(448+2*sway,249,-.086),back.clone().addScaledVector(right,-.98),
      up.clone().addScaledVector(right,.394+.075*sway).normalize(),false)

    function grip(q,shoulder,elbow,s){
      const cableAxis=s<0?axis:rise
      const radius=s<0?.017:.019
      const radial=cross(cableAxis,back)
      const hand=(x,y,z)=>offset(q,radial,x*s).addScaledVector(cableAxis,y).addScaledVector(back,z)
      const center=hand(radius+.025,0,.004)
      const wrist=offset(center,delta(center,elbow).normalize(),.066)
      arm(g,shoulder,elbow,wrist,f)
      ball(center,.05,.101,.071,shade,cableAxis,back)
      line(center,wrist,.049,skin)
      for(let i=-1.5;i<=1.5;i++){
        const at=(x,z)=>hand(x,i*.022,z)
        arc([at(.041,.026),at(.011,.031),at(-.021,.024),at(-radius-.00995,.002)],.019,skin,7)
      }
      arc([hand(.045,-s*.031,.021),hand(.022,-s*.05,.033),hand(-.009,-s*.043,.031)],.022,skin,5)
    }
    grip(mid(a,b,.28),far,p(370,251,-.168),-1)
    grip(mid(b,c,.045),near,p(457,328,.097),1)
  }
  // The temporary deck extends back to the left. Set stock on the
  // boards in metres so its underside stays flush through the camera arc.
  const edgePost=p(140,688)
  const deck=(x,y,z=0)=>edgePost.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(back,z)
  for(let j=0;j<15;j++){
    box(deck(-2.42+.05*Math.sin(j),.026+j*.052),4,.052,.421,tone(0x927551,.8+.15*Math.sin(j)),back,M.timber)
  }
  for(let j=-3;j<=12;j++){
    box(deck(-4+.034*Math.cos(j),-.034,j*.19),8,.068,.188,tone(0x997250,.88+.12*Math.sin(j)),back,M.timber)
  }
  box(deck(-3.5,-.228),9.3,.29,.04,iron)
  for(const y of [-.082,-.383])box(deck(-3.5,y),9.3,.028,.26,edge)
  for(const x of [-2.22,1.08]){
    box(deck(x,-2.1),.216,4.64,.025,iron)
    for(const s of sides){
      box(deck(x,-2.1,.119*s),.259,4.64,.026,iron)
      for(let j=0;j<6;j++)ball(deck(x+.073*s,.17-.062*j,.136),.037,.036,.026,edge)
    }
  }
  // Timber brace and its upright.
  box(deck(-1.794,1.007),.115,2.014,.119,0x806548,back,M.timber)
  limb('box',deck(-1.794,.94,.12),deck(-.51,1.674,.12),back,0x826a51,.088,.119)
  line(deck(-.64,1.599,.12),deck(-1.57,.79,.12),.021,wire)
}

function rest(g,u,b){
  const {p,right,back,box,ball,line,limb,arc,place}=g
  const breathe=Math.sin((u-.65)*9),gesture=1-during(u,0,.62)+.32*during(u,.7,1)
  const across=right.clone().addScaledVector(back,-.43).normalize(),front=cross(across,up)
  const origin=p(321,564,-.106)
  const at=(x,y,z)=>origin.clone().addScaledVector(across,x).addScaledVector(up,y).addScaledVector(front,z)
  const block=(x,y,z,w,h,d,color=iron)=>box(at(x,y,z),w,h,d,color,front)
  // Top and bottom flanges, web, splice angles and individual rivet heads.
  block(2,-.21,0,5,.379,.028,0x353337)
  for(const y of [-.021,-.41])block(2,y,0,5,.042,.39)
  block(-.615,-.80,0,.024,4.20,.458)
  for(const s of sides){
    block(-.615,-.80,.21*s,.54,4.20,.041)
    for(const i of sides)for(let j=0;j<15;j++){
      const o=at(-.615+i*.178,1.17-.089*j,s*.234)
      ball(o,.054,.054,.035,j>=4||i<0?edge:0x232327,up,front)
    }
  }
  block(-.584,-.154,.258,.455,.31,.027)
  block(-.584,-.037,2.29,.224,.042,4.1)
  block(-.584,-.208,2.29,.028,.356,4.1,0x353337)
  block(0,-.023,2.84,12,.042,.252)
  block(0,-.226,2.84,12,.371,.032)
  block(-3,-.021,0,5,.042,.39)
  block(-3,-.213,0,5,.379,.028)
  for(let i=0;i<20;i++)box(at(-.936-i*.209,.027,2.29),.205,.054,4.94,tone(0x8b7054,.85+.1*Math.sin(i)),front,M.scaffold)
  for(const x of [-.735,-.65,-.519,-.434])for(const y of [-.107,-.036])ball(at(x,y,.28),.047,.047,.031,edge,up,front)
  for(const x of [.03,.137]){
    block(x,-.214,.035,.049,.349,.05)
    for(let j=0;j<4;j++)ball(at(x,-.092-j*.082,.054),.047,.047,.036,edge,up,front)
  }
  line(p(816,1050,.88),p(1130,-50,.88),.035,wire)

  // H2: register the unnamed roof behind the sitter in print space.
  // Depth and window spacing are illustrative, local to this study.
  // Subdue the contrast between piers and glass behind the fingers.
  const roof=p(381,237,-566)
  for(const [width,dy,h] of [[31,-121,231],[32,-5,1],[27,-3,3],[19,-.75,1.5]]){
    b.box(roof.x,roof.y+dy,roof.z,width,h,width*.61,0x7b7770,M.office,3.1,3.5)
  }
  if(figures.rest.pose){
    figures.rest.pose(breathe,gesture)
    place('rest',origin,up,back,1,1,1,0xffffff)
    return
  }
  const f=right.clone().addScaledVector(back,.4).normalize()
  const hip=p(313,535,.012),neck=p(336+breathe*2,396,.049)
  for(const near of [false,true]){
    const knee=near?p(426,552,.232):p(427,542,.041)
    const ankle=near?p(399,641,.21):p(421,641,.048)
    leg(g,near?p(323,534,.103):p(324,534,-.075),knee,ankle,f)
    boot(g,ankle,f)
  }
  ball(hip,.348,.270,.318,denim,up,f)
  limb('trunk',hip,neck,f,skin)
  const belt=p(313,510,.015)
  place('rod',belt,up,f,.315,.052,.253,leather)
  const headPos=p(365+2*breathe,365-4*gesture,.076)
  head(g,neck,headPos,right.clone().multiplyScalar(.35+.67*gesture).addScaledVector(back,1),
    up.clone().addScaledVector(right,.065+.18*gesture).normalize(),true)
  const hand=p(409-5*gesture,493-17*gesture,.249)
  const wrist=p(384,496-15*gesture,.24)
  arm(g,p(315+2*breathe,423,.204),p(327,495,.24),wrist,f)
  limb('knuckles',mid(wrist,hand,-.09),mid(wrist,hand,1.13),up,skin)
  line(offset(wrist,up,.017),offset(hand,up,.032),.024,skin)
  for(let i=0;i<4;i++){
    const q=offset(hand,up,.027-.019*i)
    arc([q,offset(q,right,.035),offset(offset(q,right,.062-i*.006),up,-.012),offset(offset(q,right,.066-i*.006),up,-.019)],.019,skin,6)
  }
  const smoke=offset(hand,up,.009)
  const end=offset(smoke,right,.123)
  line(offset(smoke,right,.043),end,.01,0xfff3da)
  ball(end,.012,.012,.012,0xe66d2b)
  arm(g,p(323,423,-.109),p(350,487,-.068),p(401,517,-.027),f)
  ball(p(415,521,-.036),.13,.054,.079,shade)
  // Belt loop with spud wrench and hammer.
  const ring=p(310,549,.211)
  ball(ring,.108,.066,.047,leather)
  line(ring,offset(ring,up,-.375),.024,edge,M.metal)
  const handle=p(276,535,.178)
  line(handle,p(353,573,.248),.023,edge,M.metal)
  const cheek=offset(handle,right,.022)
  line(offset(cheek,up,.048),offset(cheek,up,-.022),.043,iron,M.metal)
  for(const s of sides){
    const loop=offset(ring,right,.026*s)
    line(loop,offset(loop,up,.139),.014,leather)
    line(offset(loop,up,.139),offset(belt,right,.027*s),.014,leather)
    ball(offset(loop,back,.012),.013,.013,.013,brass)
  }
}

export function portraits(b,key,u){
  const g=painter(b,key)
  if(key==='rest')rest(g,u,b)
  else icarus(g,u)
}

// Register empty shapes with the renderer up front. It binds attributes only
// when the corresponding instance first appears in the moving batch.
const figures={
  iron:{shape:new T.BufferGeometry(),head:new T.BufferGeometry()},
  icarus:{shape:new T.BufferGeometry()},
  rest:{shape:new T.BufferGeometry()}
}
export function poseConnectors(u){
  if(!figures.iron.pose)return false
  figures.iron.pose(u)
  return true
}
const studies=moments.filter(({key})=>figures[key])
const enabled=new URLSearchParams(globalThis.location?.search).get('figure')!=='0'
portraits.prepare=function(seconds,active,repaint){
  if(!enabled)return
  let pending
  for(const {key,start,stop} of studies){
    const figure=figures[key]
    if(figure.pose||figure.failed)continue
    // Replace the callback on every seek, including leaving the study.
    // A late response must never restore an old frame.
    figure.repaint=active===key?repaint:null
    if(seconds<start-3||seconds>=stop+1)continue
    figure.request??=import('./figure.js')
      .then(module=>module.loadFigure(key,figure.shape,figure.head))
      .then(pose=>{
        figure.pose=pose
        const refresh=figure.repaint
        figure.repaint=null
        refresh?.()
      },error=>{
        figure.repaint=null
        figure.failed=true
        console.warn('Using procedural '+key,error)
      })
    pending=figure.request
  }
  return pending
}
