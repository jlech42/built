import {station} from './trades.js'
import * as T from '../../../engine/renderer/three.js'
import {rng,during,mix,level,plate} from '../research/survey.js'
import {surface as M,tone} from './kit.js'
import {day,clock,cartX} from '../construction/timeline.js'
import {pick,flange,stub} from '../construction/frame.js'
import {carvedStone} from '../construction/avenue.js'
import {lift,bearing,firstBolt,boltMesh} from '../construction/rigging.js'

const both=[-1,1]
function loft(stations,wrinkle=0){
  // Tapered cross-sections for cloth over the body. Y is the long axis.
  const points=[],indices=[],n=22
  for(const [j,[y,a,d,x=0]] of stations.entries()){
    const row=j*n
    for(let i=0;i<n;i++){
      const ang=Math.PI*2*i/n
      const fold=1+wrinkle*(Math.sin(ang*6+y*29)+.46*Math.sin(ang*14-y*7))
      points.push(Math.sin(ang)*a*fold+x,y+.18*wrinkle*Math.sin(ang*4.5+y*21),Math.cos(ang)*d*fold)
      const next=row+(i+1)%n
      if(j>0)indices.push(row+i-n,next-n,next,row+i-n,next,row+i)
    }
  }
  const end=(stations.length-1)*n
  for(let k=1;k<n-1;k++)indices.push(0,k+1,k,end,end+k,end+k+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
}
export function workwear(){
  return {
    shirt:loft([[-.5,.145,.164],[-.43,.163,.174],[-.36,.15,.166],[-.21,.158,.176],[-.12,.144,.172],[.05,.152,.199],[.2,.169,.219],[.32,.143,.232],[.407,.114,.194],[.5,.077,.092]],.047),
    trousers:loft([[-.5,.085,.081],[-.45,.111,.102],[-.3,.102,.096],[-.08,.097,.093],[.1,.1,.095],[.28,.09,.09],[.41,.105,.094],[.5,.09,.091]],.063),
    sleeve:loft([[-.5,.091,.094],[-.4,.091,.096],[-.24,.086,.083],[0,.078,.078],[.12,.082,.082],[.21,.079,.079],[.31,.067,.069],[.38,.079,.079],[.5,.077,.079]],.062),
    forearm:loft([[-.5,.058,.059],[-.31,.065,.062],[-.18,.062,.063],[.17,.052,.052],[.5,.035,.038]],.009),
    // Wrist at the origin, fingers up. The contact plane is 48 mm forward.
    glove:loft([[-.025,.032,.04,-.004],[-.008,.035,.04,.004],[.027,.03,.046,.018],[.063,.025,.054,.023],[.086,.022,.052,.026],[.1,.016,.041,.025]]),
    finger:loft([[-.5,.009,.009],[-.39,.013,.013],[-.1,.012,.012],[.06,.013,.013],[.34,.011,.011],[.46,.008,.008],[.5,.002,.002]]),
    palm:loft([[-.5,.036,.033],[-.32,.054,.036],[.2,.055,.038],[.44,.046,.03],[.5,.033,.02]]),
    cap:loft([[-.5,.099,.108],[-.42,.116,.116],[-.21,.152,.12,.013],[.17,.15,.114,.016],[.4,.112,.101],[.5,.069,.069]],.031),
    face:loft([[-.5,.071,.053,.025],[-.38,.085,.066,.022],[-.28,.088,.078,.017],[-.06,.103,.088],[.19,.107,.087,-.002],[.33,.094,.078,-.008],[.47,.079,.066,-.012],[.50,.046,.041,-.012]]),
    sole:loft([[-.5,.148,.058],[-.14,.161,.064],[.5,.16,.064]]),
    boot:loft([[-.5,.153,.063,.04],[-.43,.16,.065,.04],[-.11,.159,.065,.04],[.11,.103,.068],[.5,.079,.069,-.013]]),
  }
}
// In each worker's local frame +X faces the load and +Z points right.
// The first man braces the two narrow edges. The second presses the outer
// face, keeping his palms outside the rows of rivets. Both slide as it lands.
const palmDepth=.048
function guideWrist({edges,stance,delta,across,land,contact,bolt},s,reach){
  const radius=edges?pick.width/2:pick.width*(flange.center+flange.thickness/2)
  const target=edges?pick.width*flange.center:.151
  const height=edges?1.34+.072*s:1.29+.045*s
  const standOff=.08
  const hand=[
    mix(.29,stance-radius-palmDepth-standOff,reach)+(standOff+delta)*contact,
    mix(1.045+.045*s,height-land*.24,reach),
    s*mix(.245,target,reach)+across*contact
  ]
  if(!edges&&s<0&&bolt.fetch){
    const target=[stance-bolt.z-.081-.18*bolt.away,stub+bolt.y-.02+.31*bolt.away,bolt.x-.08*bolt.away]
    return hand.map((v,i)=>mix(v,target[i],bolt.fetch))
  }
  return hand
}

// Solve two fixed-length arm segments around the line from shoulder to
// wrist. The pole points down and outward so the elbows stay on their own side.
function guideElbow(base,wrist,s,turn){
  const shoulder=new T.Vector3(...base)
  const axis=new T.Vector3(...wrist).sub(shoulder)
  const d=axis.length(),upper=.32,lower=.29
  axis.normalize()
  const along=(upper*upper-lower*lower+d*d)/(2*d)
  const out=new T.Vector3(-turn,turn*.93-1,s*.64)
  out.addScaledVector(axis,-out.dot(axis)).normalize()
  return shoulder.addScaledVector(axis,along)
    .addScaledVector(out,Math.sqrt(Math.max(0,upper*upper-along*along))).toArray()
}

function guideGlove(b,at,yaw,hand,elbow,s,reach,turn,bolt){
  // Extend the wrist before contact. Rest the heel and fingertips against
  // the same plane, leaving the thumb turned in and clear of the fasteners.
  const tilt=.82*(1-reach),a=Math.cos(tilt),h=Math.sin(tilt)
  const co=Math.cos(yaw),si=Math.sin(yaw)
  const normal=new T.Vector3(a*co,-h,-a*si)
  const up=new T.Vector3(h*co,a,-h*si).applyAxisAngle(normal,mix(.10*s+.034,Math.PI,turn))
  const side=new T.Vector3().crossVectors(normal,up)
  const wrist=new T.Vector3(...at(...hand))
  const local=(x,y,z)=>wrist.clone().addScaledVector(normal,x)
    .addScaledVector(up,y).addScaledVector(side,s*z).toArray()
  const leather=0xb58a5b,shade=0x795233
  b.part('glove').append(...wrist,...normal,...up,...side,leather)
  if(bolt?.fetch===1&&bolt.push<1){
    // Aiming hand faces -Z, fingers down. The bolt head bears on the
    // palm 80 mm from the wrist, with the shaft pointing out of it.
    boltMesh(b,...local(.081,.08,0))
  }
  const cuff=hand.map((v,i)=>mix(v,elbow[i],.19))
  b.part('rod').between(...at(...cuff),...at(...hand),.09,.09,shade)
  for(const [i,length] of [.092,.101,.093,.076].entries()){
    const z=(i-1.5)*.025
    b.part('finger').between(...local(.035,.081,z),...local(.035+.012*turn,.081+length*(1-.29*turn),z*(1.05+.14*reach)),1,1,leather)
  }
  b.part('finger').between(...local(.013,.023,-.03),...local(.014,.108,-.071),1.32,1.32,0xa57a4f)
}

const tar=0x2c2825
function ironworker(b,x,y,z,yaw,shirt,pants,phase,toneId,reach,guide,walking=false,splice=null){
  const co=Math.cos(yaw),si=Math.sin(yaw)
  const at=(dx,dy,dz)=>[x+dx*co+dz*si,y+dy,z+dz*co-dx*si]
  const skin=[0xbd7953,0x9d6240,0xc29372][toneId]
  const oval=(a,w,h,d,c)=>b.part('round').block(...at(...a),w,h,d,c,c===skin?M.skin:0,0,0,yaw)
  const part=(name,a,w,h,d,c)=>b.part(name).block(...at(...a),w,h,d,c,c===skin?M.skin:0,0,0,yaw)
  const limb=(name,a,d,w,c)=>b.part(name).between(...at(...a),...at(...d),w,w,c,c===skin?M.skin:0)
  const duck=splice&&!splice.edges?splice.bolt.fetch*(1-splice.bolt.away):0
  const lean=.1+.09*duck+reach*.136+.025*Math.cos(phase*.87)
  const bend=reach*(splice ? .16+.069*splice.land : .2)+.125*duck+.024*Math.sin(phase*.74)
  const hip=[-.049,.89-bend,0]
  const neck=[lean,1.485-bend*1.09,.021*Math.sin(phase*.54)]
  const shoulder=[lean*.8,neck[1]-.082,neck[2]]
  oval(hip,.301,.33,.393,pants)
  for(const s of both){
    const step=walking?.314*s*Math.sin(phase*7.1):s*(splice&&!splice.edges?-.19:.19)
    const rise=walking?Math.max(.0,.164*s*Math.cos(phase*7.1)):0
    const lateral=s*(splice?.216:.151)
    const foot=[step,(splice?.119:.096)+rise,lateral]
    const knee=[step*.52+bend*.82+rise-.17*duck,.494-bend*(splice?.42:.6)+rise*.4,lateral-s*.066*duck]
    const thigh=[hip[0],hip[1],s*.09]
    limb('trousers',thigh,knee,1.08,pants)
    oval(knee,.206,.205,.205,pants)
    limb('trousers',knee,foot,.91,pants)
    part('boot',foot,1,.187,1,0x422c1c)
    if(splice){
      // Flat outsole with a separate cuff and welt. Keep the cuff off the toe.
      part('sole',[step+.039,.013,lateral],1,.026,1,0x38291f)
      oval([step+.04,.034,lateral],.334,.031,.143,0x654635)
      oval([step-.014,.19,lateral],.168,.122,.143,tone(pants,.8))
    }else if(!walking)oval([step+.04,.018,s*.151],.341,.047,.149,tar)
    const base=[shoulder[0],shoulder[1],shoulder[2]+s*.185]
    const hand=splice?guideWrist(splice,s,reach):[mix(.28,.66,reach),mix(hip[1]+.15,neck[1]+guide+.07*s,reach),s*(.227-.115*reach)]
    const bolt=s<0&&splice&&!splice.edges?splice.bolt:null
    const turn=bolt?bolt.fetch*(1-bolt.away):0
    const elbow=splice?guideElbow(base,hand,s,turn):[mix(.055,.341,reach),shoulder[1]-.285+.176*reach+guide*.27,s*(.269+.034*Math.cos(phase))]
    oval(base,.199,.196,.199,shirt)
    limb('sleeve',base,elbow,1.02,shirt)
    oval(elbow,.135,.135,.135,skin)
    limb('forearm',elbow,hand,1,skin)
    const cuff=base.map((v,i)=>mix(v,elbow[i],.8))
    limb('sleeve',cuff,elbow,1.13,tone(shirt,1.13))
    if(splice){
      guideGlove(b,at,yaw,hand,elbow,s,Math.max(reach,turn),turn,bolt)
    }else{
      limb('palm',hand,[hand[0]+.042+.05*reach,hand[1]-.142*(1-reach),hand[2]],1.14,0x966e47)
      oval([hand[0]+.041,hand[1]-.039,hand[2]-.032*s],.057,.089,.062,0x815337)
    }
    for(const front of [-1,1]){
      const a=at(hip[0]+front*.131,hip[1]+.093,s*.096)
      const mid=at(lean*.47+front*.122,shoulder[1]-.123,s*.122)
      b.beam(...a,...mid,.041,.024,tar)
      b.beam(...mid,...at(shoulder[0],shoulder[1]+.095,s*.12),.042,.022,tar)
    }
  }
  limb('shirt',[hip[0],hip[1]+.1,0],neck,1,shirt)
  oval([hip[0]+.013,hip[1]+.102,0],.326,.114,.389,0x4a3527)
  const head=[neck[0]+.037,neck[1]+.131,neck[2]]
  oval(neck,.145,.211,.156,skin)
  part('face',head,1,.233,1,skin)
  oval([head[0]-.049,head[1]+.037,head[2]],.182,.209,.185,tar)
  oval([head[0]+.101,head[1]-.006,head[2]],.061,.062,.035,skin)
  for(const k of both){
    oval([head[0]-.013,head[1],head[2]+.083*k],.033,.062,.036,skin)
    oval([head[0]+.091,head[1]+.019,head[2]+.042*k],.021,.014,.028,tar)
  }
  part('cap',[head[0]-.003,head[1]+.113,head[2]],.96,.118,.93,tone(pants,.84))
  oval([head[0]+.096,head[1]+.069,head[2]],.179,.025,.18,tar)
  // A pouch, a loose spud wrench and a short leather belt.
  b.box(...at(hip[0]-.14,hip[1]-.01,.102),.121,.219,.193,0x65422b,0,0,0,yaw)
  b.cable(at(hip[0]-.13,hip[1]+.12,.22),at(hip[0]-.24,hip[1]-.25,.21),.037,0x79685a)
}

export function crew(b,s){
  const {t}=s,time=clock.onScreen(t),n=Math.floor(s.steel)
  const rand=rng(197)
  const uniforms=[0x495567,0x907b60,0x53504b,0xbdad92,0x673e2f]
  if(t>=day(331)&&t<day(408)){
    const {x,z,bed,col}=bearing
    const reach=during(t,bed-1.26,bed-.5)-during(t,bed+.08,bed+.63)+
      .81*(during(t,col-1.29,col-.32)-during(t,col,col+.68))
    const guide=.21-.49*during(t,bed-.68,bed)+.51*during(t,col-2,col-.94)
    ironworker(b,x-1.64,-9.03,z,0,0xb9aa92,0x473b30,time*.85,1,reach,guide)
    ironworker(b,x,-9.03,z+1.64,Math.PI/2,0x889ba0,0x3c4045,time,0,reach,guide-.09)
  }
  const active=t>=day(724)&&t<day(728)
  if(active){
    const y=pick.y-stub+.1,x=pick.x,z=pick.z
    for(let i=0;i<5;i++){
      const end=i>=3?.421:.269
      b.box(x-(3.52+end)/2,y-.06,z+i*.284-.568,3.52-end,.12,.275,tone(0xb48b61,.82+.27*rand()),M.timber)
      if(i<4)b.box(x-i*.277+.554,y-.05,z+1.93,.27,.1,3.29,0x91714d,M.timber)
    }
    b.box(x-1.59,pick.y-stub-.182,z,3.1,.27,.34,0x665849,M.steel)
    const {x:cx,z:cz,approach,land}=lift(t)
    const hold=1-during(t-day(726),.85,1.11)
    const reach=during(approach,.06,.93)*hold
    const contact=during(approach,.946,.997)*hold
    const left={edges:true,stance:.863,delta:cx-x,across:cz-z,land,contact}
    const right={bolt:firstBolt(t),edges:false,stance:.945,delta:z-cz,across:cx-x,land,contact}
    ironworker(b,x-left.stance,y,z,0,0x94a0a0,0x3b4042,time,0,reach,0,false,left)
    ironworker(b,x,y,z+right.stance,Math.PI/2,0xb8aa8d,0x59483d,time*.72,1,Math.max(reach,.9*right.bolt.fetch*(1-right.bolt.away)),0,false,right)
  }
  if(t>=day(1027)&&t<day(1029)){
    const {reach}=carvedStone(t)
    for(const k of both)ironworker(b,66.39,18.14,4.08+k*1.54,k*Math.PI/2,
      k<0?0x9d9279:0x858c91,0x484041,time,k<0?1:0,reach,-.07)
  }
  if(t>day(118))return
  for(let i=0;i<46;i++){
    const top=n>=2&&t<day(928)
    const f=top? n-1 : n<2?-1:Math.max(6,Math.floor(s.stone)-1)
    const p=plate(f)
    const sign=rand()>.5?1:-1
    const x=(rand()-.5)*(p.w*2-5),h=f<0? -10.78:level(f)
    const near=Math.abs(x)<p.w-.8&&i<12&&top&&n<81
    const z=near?sign*(p.h-.42):(rand()-.5)*(p.center*2-3)
    // In the pit keep pedestrians in the aisles between concrete bases.
    const aisle=f<0?Math.round(z/5.7)*5.7:z
    if(n>80&&!top&&i>17)continue
    const scale=.89+.18*rand(),color=uniforms[i%uniforms.length]
    const move=.87*Math.sin(.49*time+i)
    if(f<0&&Math.abs(x)<35&&Math.abs(aisle)!==11.4)continue
    if(f<0&&Math.hypot(x-bearing.x,aisle-bearing.z)<8)continue
    b.part('suit').block(x+move,h+.09,aisle,scale,scale,scale,color,0,0,0,Math.cos(time*.49+i)>0?0:Math.PI)
  }
}

export function rail(b,s){
  const time=clock.onScreen(s.t)
  const f=s.t<day(623)?6:s.t<day(721)?12:s.t<day(816)?25:s.t<day(913)?37:s.t<day(1004)?72:85
  if(s.t<day(606)||s.t>day(1031))return
  const x=cartX(time),y=level(f),z= f===6?27.68: -11.5
  for(const k of both)b.box(0,y+.095,z+k*.43,37,.14,.067,0x6b645c,M.steel)
  for(let j=-18;j<19;j++)b.box(j,y+.031,z,.143,.065,1.26,0x745a3e,M.timber)
  for(let i=0;i<4;i++){
    const k=(i%2)*2-1,l=(i<2?1:-1)
    b.cable([x+k*.58,y+.32,z+l*.376],[x+k*.58,y+.32,z+l*.5],.31,0x322e29)
    b.cable([x+k*.58,y+.32,z+l*.371],[x+k*.58,y+.32,z+l*.398],.387,0x65584b,M.metal)
    b.cable([x+k*.58,y+.32,z+l*.53],[x+k*.58,y+.32,z+l*.48],.095,0xab8b5c)
  }
  b.box(x,y+.51,z,1.68,.18,1.12,0x65412c,M.timber)
  for(const k of both)b.box(x+k*.397,y+.9825,z,.787,.765,.86,k<0?0xceb995:0xdacbb1,M.limestone)
  if(time>=53&&time<62){station(b,x,y,z);return}
  const yaw=cartX(time+.01)>x?0:Math.PI
  ironworker(b,x-Math.cos(yaw)*1.57,y+.065,z+.084,yaw,0x93795c,0x3d3c38,time,0,.93,-.22,true)
}
