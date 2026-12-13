import * as T from '../../../engine/renderer/three.js'
import {group, both, line, v} from './fabrication.js'
import {step,jump,perch} from './motion.js'

const pi=Math.PI, sphere=new T.SphereGeometry(1,18,12)
function oval(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const o=new T.Mesh(sphere,m)
  o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.set(rx,ry,rz)
  o.castShadow=o.receiveShadow=true
  g.add(o)
  return o
}
// Cross sections of a tailored form, offset around elbows, knees and waist.
function cut(g,m,rows,fold=0,phase=0,segments=32){
  const pos=[],idx=[],col=[]
  for(let i=0;i<rows.length;i++){
    const [y,w,d,x=0,z=0,shade=1]=rows[i]
    for(let j=0;j<segments;j++){
      const a=j*pi*2/segments,b=i*segments+j,c=i*segments+(j+1)%segments
      const wr=Math.sin(phase+a*6+1.35*Math.sin(y*9))*Math.cos(a*4+y*12)
      const hem=Math.cos(phase+y*53+a*3)*.009+Math.sin(3*y+a*2)*.0135
      const r=1+fold*(wr*.078+.035*Math.sin(a*11+phase+Math.cos(y*27)))
      pos.push(x+w*r*Math.sin(a),y+hem*fold,z+d*r*Math.cos(a))
      const q=shade*(1+.209*wr*fold)
      col.push(q,q,q)
      if(i>0)idx.push(b-segments,c-segments,b,b,c-segments,c)
    }
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geom.setIndex(idx);geom.computeVertexNormals()
  const o=new T.Mesh(geom,m)
  o.castShadow=o.receiveShadow=true;g.add(o)
  return o
}
function head(parent,m){
  const g=group(parent,0,.51,-.038)
  cut(g,m.skin,[[-.075,.081,.081],[.054,.061,.066],[.078,.054,.067],[.091,.048,.081,0,-.033],[.133,.069,.097,0,-.012],[.196,.079,.102],[.233,.074,.087],[.273,.045,.062],[.288,.002,.003]])
  cut(g,m.hair,[[.082,.057,.04,0,.038],[.099,.066,.055,0,.038],[.144,.077,.081,0,.028],[.2,.084,.089,0,.019],[.237,.076,.091],[.29,.001,.001]],.4)
  for(const s of both){
    oval(g,m.skin,s*.077,.147,.013,.018,.031,.019,-.13)
    oval(g,m.shadow,s*.09,.145,.011,.005,.016,.009)
    oval(g,m.hair,s*.075,.159,-.016,.008,.022,.009)
    oval(g,m.shadow,s*.036,.176,-.09,.02,.004,.004)
    oval(g,m.hair,s*.039,.191,-.09,.025,.004,.006)
  }
  oval(g,m.skin,0,.157,-.104,.015,.03,.017,.29)
  oval(g,m.shadow,0,.118,-.113,.019,.002,.003)
  const hat=group(g,0,.204,0)
  hat.rotation.x=-.09
  cut(hat,m.hat,[[-.012,.005,.006],[-.006,.125,.147,0,-.009],[.001,.126,.147,0,-.009],[.011,.103,.113],[.019,.096,.113],[.064,.092,.103],[.099,.069,.082],[.11,.045,.055],[.115,.002,.003]])
  cut(hat,m.belt,[[.016,.101,.116],[.032,.099,.114]])
  for(let x of [-.043,0,.043]){
    const y=x===0?.005:-.009
    line(hat,m.hat,[[x,.032,.105],[x,.073+y,.096],[x,.107+y,.06],[x,.116+y,0],[x,.107+y,-.06],[x,.072+y,-.096],[x,.032,-.105]],.0037)
  }
  for(let j=0;j<8;j++)oval(hat,m.brass,.1*Math.sin(j*pi/4),.025,.116*Math.cos(j*pi/4),.0036,.0036,.0036)
  return g
}
function boots(g,m,s){
  const b=group(g,s*(s===1?.317:.284),0,s===1?-.118:.107)
  b.name=s===1?'right boot':'left boot'
  b.rotation.y=-s*.31
  cut(b,m.boot,[[0,.059,.064,0,.018],[.022,.066,.074,0,.018],[.03,.068,.154,0,-.052],[.048,.071,.16,0,-.052],[.053,.076,.157,0,-.052],[.09,.07,.144,0,-.042],[.103,.07,.116,0,-.018],[.139,.062,.087],[.194,.06,.065],[.227,.058,.067]])
  cut(b,m.sole,[[.009,.065,.09,0,-.114],[.029,.071,.116,0,-.093],[.041,.075,.161,0,-.054],[.046,.073,.164,0,-.052]])
  line(b,m.belt,[[0,.048,.106],[0,.1,.099],[0,.17,.073],[0,.216,.069]],.007)
  for(let i=0;i<6;i++)line(b,m.lace,[[-.032,.107+i*.014,-.117+i*.012],[0,.11+i*.014,-.124+i*.011],[.032,.102+i*.014,-.117+i*.012]],.002,8)
  return b
}
function legs(g,m){
  for(const s of both){
    const b=boots(g,m,s)
    const X=y=>s*(.106+(.916-y)*.245)
    const Z=y=>b.position.z*(1-y)-.102*Math.sin(pi*y)
    let rows=[[.117,.078,.093,.81],[.137,.098,.097],[.162,.097,.094],[.174,.085,.088,.82],[.192,.096,.105],[.218,.091,.101],[.242,.088,.096,.92],[.29,.092,.101],[.37,.084,.088],[.404,.082,.079,.71],[.421,.092,.097],[.443,.097,.09],[.468,.082,.082,.74],[.483,.096,.091],[.5,.093,.102],[.524,.088,.092,.85],[.548,.093,.093],[.59,.095,.107],[.702,.106,.119],[.793,.11,.126],[.865,.099,.12],[.914,.09,.113]]
    cut(g,m.pants,rows.map(([y,w,d,c])=>[y,w,d,X(y),Z(y),c]),1,s)
    const seam=rows.map(([y,w])=>[X(y)+s*w,y,Z(y)+.01])
    line(g,m.seam,seam,.0031)
    line(g,m.seam,seam.map(([x,y,z])=>[x,y,z+.012]),.0013)
    cut(g,m.pants,[[.133,.096,.101,X(.133),Z(.133)],[.17,.098,.103,X(.17),Z(.17)]],.96,s)
  }
  cut(g,m.pants,[[.752,.135,.099,0,-.021],[.804,.181,.131,0,-.012],[.855,.197,.139],[.963,.177,.124],[1.019,.159,.112]],.34)
  for(let s of both){
    const pocket=group(g,s*.101,.838,.111)
    pocket.rotation.y=s*.43
    cut(pocket,m.pants,[[-.069,.032,.008],[-.047,.067,.012],[.076,.07,.015],[.082,.073,.016]])
    line(pocket,m.seam,[[-.063,.07,.012],[-.06,-.046,.012],[0,-.063,.012],[.063,-.046,.012],[.064,.07,.012]],.0021)
    oval(pocket,m.brass,0,.046,.014,.006,.006,.003)
  }
  cut(g,m.belt,[[.922,.19,.139],[.938,.193,.138],[.997,.186,.136],[1.004,.176,.13]])
  for(let i=0;i<12;i++){
    let a=i*pi/6
    oval(g,m.brass,.19*Math.sin(a),.966,.141*Math.cos(a),.006,.006,.006)
  }
  const bag=group(g,.191,.913,.05)
  bag.rotation.y=1.27
  cut(bag,m.belt,[[-.201,.007,.009],[-.177,.077,.049],[-.088,.093,.064],[.03,.092,.051],[.06,.085,.046]],.38)
  line(bag,m.boot,[[-.081,.014,.025],[0,.01,.054],[.081,.014,.025]],.009)
  line(bag,m.tool,[[.039,-.04,0],[.049,.102,.028],[.055,.183,.059]],.011)
  line(bag,m.tool,[[-.065,-.211,.049],[-.05,-.01,.048],[-.026,.092,.066]],.012)
  oval(bag,m.tool,-.026,.099,.066,.025,.037,.016)
}
function arm(parent,m,s,brace=false){
  const g=group(parent,s*.195,.413,-.016)
  cut(g,m.shirt,[[-.293,.067,.067,0,0,.7],[-.266,.076,.077],[-.231,.067,.071],[-.194,.075,.081],[-.167,.069,.083],[-.148,.074,.076],[-.119,.076,.07],[-.089,.079,.089],[-.051,.078,.094],[0,.081,.093],[.039,.061,.077],[.065,.031,.037],[.07,.001,.001]],.76,s)
  cut(g,m.cuff,[[-.291,.069,.073],[-.275,.078,.083],[-.253,.074,.076],[-.246,.081,.08],[-.213,.079,.079],[-.21,.072,.074]],.41,s)
  oval(g,m.skin,0,-.292,0,.052,.063,.055)
  const fore=group(g,0,-.3,0)
  cut(fore,m.skin,[[-.268,.032,.034],[-.212,.032,.036],[-.179,.034,.04],[-.135,.041,.046],[-.112,.048,.052],[-.076,.053,.055],[-.036,.056,.056],[-.015,.053,.054],[.014,.047,.048],[.042,.036,.037]],.16)
  const hand=group(fore,0,-.242,0)
  if(!brace){
    cut(hand,m.glove,[[-.135,.024,.038],[-.107,.032,.053],[-.081,.036,.052],[-.021,.031,.041],[-.005,.037,.038],[.009,.042,.047],[.029,.041,.043],[.056,.047,.049]],.27)
    cut(hand,m.belt,[[.006,.042,.047],[.014,.044,.047]],.24)
    cut(hand,m.seam,[[.048,.047,.049],[.056,.048,.05]],.25)
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.024,len=[.062,.073,.063,.051][i],bend=.25*i
      const knuckle=group(hand,0,-.116,z)
      knuckle.rotation.x=(1.5-i)*.135
      knuckle.rotation.z=.063+bend*.21
      oval(knuckle,m.glove,.005,-len*.28,0,.014,len*.45,.013)
      oval(knuckle,m.glove,.012+.006*bend,-len*.79,0,.0125,len*.324,.012,.022,0,.31+bend*.44)
      line(hand,m.seam,[[-.016,-.124,z],[-.029,-.091,z*.96],[-.029,-.072,z*.71]],.0016,6)
    }
    oval(hand,m.glove,.021,-.063,-.047,.021,.041,.017,.55,0,.24)
    oval(hand,m.glove,.027,-.097,-.067,.016,.027,.015,.22,0,.03)
  }else{
    // The left glove lies over the timber rail. The fingertips turn down on
    // its far side. The wrist stays planted as the torso leans and rotates.
    hand.name='rail grip'
    const glove=group(hand)
    glove.rotation.x=pi*.5
    cut(glove,m.glove,[[-.175,.041,.019,0,-.017],[-.147,.049,.024,0,-.017],[-.103,.051,.026,0,-.019],[-.056,.043,.029,0,-.015],[-.011,.036,.036],[.041,.047,.044]],.18)
    cut(glove,m.belt,[[.018,.043,.041],[.026,.047,.042]],.21)
    for(let j=-1.5;j<2;j++){
      const x=j*.023
      line(hand,m.glove,[[x,.024,-.141],[x,.018,-.182],[x,.004,-.201],[x,-.029,-.214],[x,-.042,-.209]],.0124,16)
    }
    oval(hand,m.glove,.041,-.007,-.083,.016,.029,.039,.46,-.37,-.32)
  }
  return {g,fore,hand}
}

// Solve the two rigid links from shoulder to wrist. Moving an unrestrained
// arm about the shoulder would send the glove through the handrail.
function grip(arm,target=v(-1.22,1.422,3.644),orientation=new T.Quaternion(),outward=v(-.5,-1,.24)){
  const {g,fore,hand}=arm
  const down=v(0,-1,0),shoulder=v(),elbow=v()
  const axis=v(),bend=v(),direction=v(),inverse=new T.Quaternion()
  function point(joint,start,end){
    joint.parent.getWorldQuaternion(inverse).invert()
    direction.subVectors(end,start).applyQuaternion(inverse).normalize()
    joint.quaternion.setFromUnitVectors(down,direction)
  }
  return ()=>{
    g.getWorldPosition(shoulder)
    const d=axis.subVectors(target,shoulder).length()
    axis.normalize()
    const projection=(d*d+.3**2-.242**2)/(2*d)
    bend.copy(outward)
    bend.addScaledVector(axis,-axis.dot(bend)).normalize()
    elbow.copy(shoulder).addScaledVector(axis,projection).addScaledVector(bend,Math.sqrt(Math.max(0,.3**2-projection**2)))
    point(g,shoulder,elbow)
    point(fore,elbow,target)
    fore.getWorldQuaternion(hand.quaternion).invert().multiply(orientation)
  }
}
function ironworker(parent,m,x,y,z,rotation=-.7){
  const root=group(parent,x,y,z)
  root.rotation.y=rotation
  legs(root,m)
  const body=group(root,0,.977,0)
  cut(body,m.shirt,[[.002,.161,.114],[.021,.185,.125,0,0,.64],[.045,.201,.146],[.074,.197,.132],[.091,.18,.117,0,.001,.77],[.113,.193,.13],[.171,.178,.116],[.212,.186,.113],[.274,.201,.126],[.351,.222,.12],[.389,.226,.12],[.437,.22,.102],[.478,.201,.082],[.491,.127,.08,0,-.022],[.501,.071,.072,0,-.033]],.79)
  cut(body,m.cuff,[[.458,.098,.087,0,-.031],[.479,.107,.093,0,-.031],[.521,.091,.083,0,-.031]],.21)
  line(body,m.stitch,[[-.186,.382,.072],[0,.368,.121],[.186,.382,.072]],.004)
  for(let s of both){
    const path=new T.CatmullRomCurve3([[s*.117,-.012,.113],[s*.058,.08,.136],[0,.18,.123],[-s*.097,.35,.115],[-s*.146,.467,.074],[-s*.151,.49,-.017],[-s*.123,.411,-.112],[-s*.116,.14,-.12],[-s*.125,.001,-.103]].map(p=>v(...p)))
    for(let i=-2;i<=2;i++)line(body,Math.abs(i)===2?m.belt:m.strap,path.getPoints(42).map(p=>[p.x+i*.009,p.y,p.z]),.006,48)
    oval(body,m.brass,s*.11,.005,.119,.014,.021,.006)
  }
  const skull=head(body,m),left=arm(body,m,-1,true),right=arm(body,m,1)
  const hold=grip(left)
  return t=>{
    const stop=step(t,9,11)*(1-step(t,12,14)) + step(t,34,35.7)
    const inward=step(t,11.6,14)*(1-step(t,23,26))
    const lower=step(t,23,26)*(1-step(t,33,35.8))
    const beat=Math.sin(2.03*t)
    body.rotation.set(-.138-.066*lower+.024*Math.cos(.87*t),-.095*inward,.045*beat-.12*lower+.038*inward)
    hold()
    skull.rotation.set(-.083+.42*lower+.076*Math.sin(t*.8),-.155+.118*beat,-.035)
    right.g.rotation.set(.49,.34,1.29+.49*inward+.37*stop-.94*lower+.094*beat)
    right.fore.rotation.set(.51+inward*(.01+.26*beat),.1,.68+.42*stop+.25*beat-.72*lower-.57*inward)
    right.hand.rotation.set(.26*Math.cos(t*.76),.09+.68*inward-.7*lower,.18*beat-.34*stop-.19*lower)
  }
}
// A signalman at each mast could see the pick and signal the hoist
// operator below. The near ironworker receives the steel on the staging.
function lookout(scene,m,s){
  const root=group(scene,...perch(s))
  root.name='mast signalman'
  root.rotation.y=-s*pi/2
  legs(root,m)
  const body=group(root,0,.96,0)
  cut(body,m.shirt,[[.0,.162,.118],[.055,.181,.132],[.1,.18,.114],[.139,.19,.129],[.25,.204,.117],[.38,.231,.131],[.43,.22,.136],[.46,.165,.099],[.51,.074,.071]],.83)
  cut(body,m.cuff,[[.45,.09,.09],[.49,.1,.094],[.52,.095,.092]])
  const skull=head(body,m),hands=[]
  for(const side of both){
    line(body,m.strap,[[side*.13,0,.115],[side*.105,.21,.114],[side*.138,.41,.109],[side*.134,.48,.045],[side*.132,.47,-.061],[side*.112,.27,-.116],[side*.124,.01,-.122]],.015,24)
    const armature=arm(body,m,side)
    const wrist=root.localToWorld(v(side*.132,1.129,-.393))
    const palm=root.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(1.424,1.57,0)))
    const outward=v(side*.69,-1,.13).applyQuaternion(root.quaternion)
    hands.push(grip(armature,wrist,palm,outward))
  }
  return t=>{
    const moving=s>0?step(t,5,12)-step(t,30,36):.24
    body.rotation.x=-.123-.051*moving+.027*Math.sin(t*.94)
    for(const hold of hands)hold()
    skull.rotation.set(-.13-.155*moving+.036*Math.sin(t),-.16+.27*Math.cos(.76*t),-.05)
  }
}
export function* crew(scene,m){
  const receive=ironworker(scene,m,-.783,.093,4.132,-.31)
  yield
  const lookouts=[]
  for(const s of both){
    lookouts.push(lookout(scene,m,s))
    yield
  }
  const others=[]
  for(let [x,y,z,a] of [[-4.83,.09,2.76,-.67],[-27.88,-12.19,6.21,-2],[-15.95,jump+.31,2.88,-.78],[-12.12,jump+.31,3.18,-2.6],[-.25,-12.19,6.21,-2.9],[-24.3,jump+.31,3.02,-1.8]]){
    const g=group(scene,x,y,z)
    g.rotation.y=a
    for(let s of both){
      oval(g,m.boot,.167*s,.075,0,.073,.079,.137)
      oval(g,m.pants,.139*s,.526,0,.102,.478,.106,0,0,s*.092)
    }
    oval(g,m.shirt,0,1.215,0,.237,.374,.129)
    oval(g,m.skin,0,1.603,0,.093,.137,.108)
    oval(g,m.hat,0,1.698,0,.112,.097,.124)
    oval(g,m.hat,0,1.659,0,.136,.022,.157)
    for(let s of both)oval(g,m.shirt,s*.216,1.257,-.11,.079,.238,.075,.68)
    others.push(g)
  }
  return t=>{
    receive(t)
    for(const watch of lookouts)watch(t)
    others.forEach((g,i)=>g.rotation.x=-.075+.061*Math.sin(.62*t+2*i))
  }
}
