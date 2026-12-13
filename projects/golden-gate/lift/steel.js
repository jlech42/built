import * as T from '../../../engine/renderer/three.js'
import {both, group, kit, line, seeded, movable, align} from './fabrication.js'
import {seat, east, west, centre, length, cell, boom, pivot, jump, perch, liftAt} from './motion.js'

const oxide=0xae482b, dark=0x78301e, rim=0xc95c34, iron=0x37332e, rail=0x443b32, gray=0x696055
const P=Math.PI, h=P/2
// Two by three 3½ ft cells. The walls, webs and cap angles are discrete
// sheets so looking down from the derrick reveals the open construction.
function column(k,x,y,z,rows=2,cols=3,detail=true,n=1){
  const {box,part}=k, w=rows*cell, d=cols*cell, tall=length*n
  const join=x===0||x===east
  const seam=x===0?-1:1
  const random=seeded(1250+Math.round((x+34)*317))
  const ox=[0xb34929,0xaa472d,0xaf4327,0x9d4024]
  const shade=()=>ox[Math.floor(random()*ox.length)]
  function row(a,b,side,front,flush=false){
    const count=Math.floor(tall/.16)
    for(let i=0;i<count;i++){
      const yy=y+.112+i*(tall-.224)/(count-1)
      const c=random()>.7?0xb75835:0x9a4127
      const [bx,bz]=front?[a,b+.005*side]:[b+.005*side,a]
      if(flush)part('rivet','nut',0x432419,bx,yy,bz,.036,.009,.036,0,0,h)
      else {
        part('rivet','dot',c,bx,yy,bz,.052,.052,.052)
        if(detail)part('rivet','dot',0x622913,bx,yy-.001,bz,...(front?[.064,.064,.01]:[.01,.064,.064]))
      }
    }
  }
  for(let front of [true,false]){
    const count=front?rows:cols
    const sheet=(c,a,b,ww,dd,yy=y+tall*.5,hh=tall)=>front?
      box(c,x+a,yy,z+b,ww,hh,dd):box(c,x+b,yy,z+a,dd,hh,ww)
    const extent=(front?d:w)/2, half=(front?w:d)/2
    for(let j=0;j<count;j++){
      const center=(j+.5-count*.5)*cell
      for(let side of both){
        if(join&&!front&&side===seam){
          sheet(0x8b3623,center,side*(extent-.017),cell-.003,.022)
          if(detail){
            for(let s of both)row(center+s*.455+z,side*(extent-.009)+x,side,false,true)
            const count=Math.ceil(tall/3.8)
            for(let index=1;index<count;index++)
              sheet(0x442114,center,side*(extent-.005),cell-.006,.004,y+index*tall/count,.006)
          }
          continue
        }
        // Leave the lower flange for the drilled connection below.
        const gap=x===0&&y===0&&side===1&&!front?.235:0
        sheet(shade(),center,side*(extent-.014),cell-.002,.028,y+(tall+gap)*.5,tall-gap)
        sheet(rim,center,side*(extent-.014),cell-.002,.031,y+tall-.004,.008)
        for(let k=1;k<n;k++)sheet(dark,center,side*extent,cell,.036,y+length*k,.16)
      }
      if(j)sheet(dark,center-cell/2,0,.021,extent*2-.04)
    }
    for(let side of both){
      if(join&&!front&&side===seam)continue
      for(let i=0;i<=count;i++){
        const at=i*cell-half-(join&&front&&i===0&&seam===-1?-.017:join&&front&&i===count&&seam===1?.017:0)
        const center=at+(i===0?.073:i===count?-.073:0)
        const flange=i===0||i===count?.15:.224
        sheet(0x592713,center,side*(extent+.003),flange+.014,.007)
        sheet(0x843923,center,side*(extent+.013),flange,.028)
        sheet(0xb95330,at,side*(extent+.053),.022,.114)
        sheet(rim,at,side*(extent+.109),.026,.012)
        if(detail)for(let j of both){
          if(i===0&&j===-1||i===count&&j===1)continue
          const a=at+.073*j,b=side*(extent+.026)
          row((front?x:z)+a,(front?z:x)+b,side,front)
        }
      }
      for(let pos of [.12,tall-.12]){
        if(x===0&&y===0&&pos<.2&&side===1&&!front)continue
        sheet(0x913b25,0,side*(extent+.015),half*2,.032,y+pos,.233)
        if(detail)for(let i=0;i<count;i++)for(let j=1;j<=6;j++){
          const a=i*cell-half+j*cell/7,b=side*(extent+.034)
          const bx=x+(front?a:b),bz=z+(front?b:a)
          if(pos<.2&&x===0&&y===0&&side===1){
            part('rivet','dot',0x371c13,bx,y+pos,bz,...(front?[.045,.045,.009]:[.009,.045,.045]))
          }else{
            part('rivet','dot',0x5c2419,bx,y+pos-.002,bz,...(front?[.066,.066,.012]:[.012,.066,.066]))
            part('rivet','dot',rim,bx,y+pos,bz,.052,.052,.052)
          }
        }
      }
    }
  }
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const a=x+cell*(i+.5-rows/2),b=z+cell*(j+.5-cols/2)
    box(0x341c17,a,y+tall-2.4,b,cell-.03,.026,cell-.03)
    k.disk(0x0f1012,a,y+tall-2.382,b,.52,.011)
    for(let s of both)box(0x802f1b,a+cell*s*.454,y+tall-.077,b,.085,.15,cell-.05)
  }
}
// The two rows at the bottom of the load share the receiver's template.
// Both faces have real through-holes so the light changes as the gap closes.
function drilled(shape,rows,depth,paint){
  for(let a of both)for(let i=0;i<rows;i++){
    const hole=new T.Path()
    hole.absarc(.082*a,.209-i*.12,.024,0,2*P,true)
    shape.holes.push(hole)
  }
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:12})
  return ()=>new T.Mesh(geo,paint)
}
function foot(load,m){
  const shape=new T.Shape(),r=cell/2-.003
  shape.moveTo(-r,0);shape.lineTo(-r,.235);shape.lineTo(r,.235);shape.lineTo(r,0);shape.closePath()
  const newPlate=drilled(shape,2,.058,m.flange)
  for(const z of [-cell,0,cell]){
    const plate=newPlate()
    plate.rotation.y=h
    plate.position.set(cell-.027,0,z)
    plate.name='foot plate'
    plate.castShadow=plate.receiveShadow=true
    load.add(plate)
  }
}
// Three tapered alignment plates. Holes above the seat stay open. Below
// the seat the bolts, nuts and washers are modeled separately.
function splice(root,k,m) {
  const shape=new T.Shape()
  shape.moveTo(-.178,-.478);shape.lineTo(-.178,.223)
  shape.lineTo(-.117,.346);shape.lineTo(.117,.346);shape.lineTo(.178,.223)
  shape.lineTo(.178,-.478);shape.closePath()
  const newPlate=drilled(shape,6,.035,m.splice)
  for(let z of [-cell,0,cell]){
    const plate=newPlate()
    plate.name='splice plate'
    plate.rotation.y=h
    plate.position.set(cell+.052,0,z)
    plate.castShadow=plate.receiveShadow=true
    root.add(plate)
    k.box(0x733320,cell+.025,-.246,z,.056,.451,.341)
    for(let a of both)for(let i=0;i<6;i++){
      const y=.209-i*.12,b=z+a*.082
      if(i<2)continue
      k.disk(0x935138,cell+.094,y,b,.099,.014,.099,0,0,h)
      k.part('metal','nut',0x563726,cell+.128,y,b,.083,.056,.083,0,0,h)
      k.disk(0x796252,cell+.158,y,b,.044,.041,.044,0,0,h)
    }
  }
}
function stage(k,root,m){
  const {box,wood,part,bar,disk,rope}=k
  const rand=seeded(36)
  // Timber access gallery and cantilever brackets on the near face.
  for(let i=0;i<12;i++){
    const z=1.82+i*.258
    wood([0xb08960,0xbf9668,0x886546,0xa5815c][i%4],-3.47,.043,z,7.25+rand()*.09,.094,.25,0,.002*rand())
    for(let x of [-6.55,-4.03,-1.27])for(let s of both)
      part('metal','nut',iron,x,.093,z+.068*s,.023,.008,.023)
    for(let j=0;j<6;j++)wood(0x4f3c29,-.054-rand()*.22,.09,z+.22*(rand()-.5),rand()*.21+.07,.002,.003)
  }
  for(let x of [-6.55,-4.03,-1.27]){
    box(iron,x,-.09,3.21,.143,.173,3.57)
    bar(iron,[x,-2.24,1.61],[x,-.13,4.87],.117,.134)
    box(rail,x,-1.29,1.74,.16,2.32,.17)
    box(iron,x,-.86,1.84,.26,.45,.035)
    for(let j=0;j<3;j++)disk(gray,x,-.72-j*.135,1.876,.049,.061,.049,h)
  }
  // The outer return ends beside the receiving crew.
  for(let x of [-6.7,-4.25,-2.51]){
    wood(0x765131,x,.306,4.749,.115,1.64,.108,0,0,.021)
    box(rail,x,.113,4.754,.128,.191,.133)
  }
  for(let y of [.64,1.08])wood(0xb99369,-4.57,y,4.824,4.45,.112,.071,-.011,0,-.004)
  for(let x of [-6.65,-4.24,-2.51])for(let y of [.64,1.08])disk(iron,x,y,4.864,.03,.024,.03,h)
  wood(0x8c6340,-4.08,.147,4.833,6.04,.104,.059)
  // A lower return under the rear half of the access gallery (T26–27).
  // Keep the ladder away from the incoming section and its guide lines.
  for(let x of [-6.59,-4.18]){
    box(iron,x,-2.29,3.21,.143,.173,3.57)
    bar(rail,[x,-4.28,1.61],[x,-2.34,4.79],.112,.131)
    box(rail,x,-3.22,1.74,.16,2.32,.17)
  }
  for(let i=0;i<6;i++)wood(i%2?0x876344:0xa47b4e,-5.21,-2.16,3.31+i*.254,3.76,.091,.245)
  for(let x of [-6.25,-5.68]){
    wood(0x895f3d,x,-.65,4.99,.09,3.83,.096)
    for(let y of [-2.24,-.08])box(iron,x,y,4.84,.071,.097,.41)
  }
  for(let i=0;i<11;i++)wood(0xb99369,-5.965,-2.03+.308*i,4.99,.59,.069,.086)
  // Wire rope and temporary bolts at the joint.
  const coil=[]
  for(let i=0;i<=164;i++){
    let a=i*.224,r=.24+.011*Math.sin(3*a)+.012*Math.cos(a*1.68)
    coil.push([-3.39+r*Math.cos(a),.018+i*.00095,2.79+r*Math.sin(a)])
  }
  coil.push([-3.09,.15,2.45],[-2.87,.016,2.01],[-2.49,.014,1.92])
  line(root,m.hemp,coil.map(([x,y,z])=>[x,y+.09,z]),.013,245)
  for(let j=0;j<6;j++){
    const b=-2.71+rand()*.16,z=2.21+j*.073
    rope([b,.124,z],[b+.191,.124,z+.04],.037,gray)
    part('metal','nut',iron,b,.126,z,.071,.053,.071,0,0,h)
  }
  // A timber rail is braced beside the crew. Thin guide lines run beyond it.
  for(let x of [-1.32,-3.66]){
    wood(0x735138,x,.74,3.47,.105,1.34,.112)
    box(0x3b3026,x,.2,3.47,.134,.221,.136)
    disk(iron,x,.237,3.548,.038,.029,.038,h)
  }
  wood(0x996844,-2.296,1.342,3.499,2.58,.128,.12)
  wood(0x926541,-2.532,.59,3.43,2.48,.111,.073)
  bar(0x553d2d,[-2.96,.16,3.56],[-1.33,1.34,3.56],.075,.054)
  for(let x of [-1.38,-3.61]){
    disk(iron,x,1.344,3.568,.039,.064,.039,h)
    rope([x,.1,3.42],[x-.92,13.81,1.94],.029,0x30281c)
  }
  // The rigger's loose sling, coiled beside the rail.
  const tail=[]
  for(let i=0;i<=176;i++){
    const r=.144+.000537*i
    tail.push([-1.93+r*Math.sin(i*.223),.112+.00034*i+.004*Math.sin(i*.34),4.25+r*Math.cos(i*.223)])
  }
  tail.push([-1.58,.137,4.33],[-1.46,.112,4.41],[-1.3,.11,4.52])
  line(root,m.hemp,tail,.014,280)
  for(let a of [-.82,.82])for(let b of [-1.67,1.67]){
    const sign=Math.sign(b)
    box(0x8e3d26,a,-.06,b,.203,.79,.041)
    box(0x914328,a,.035,b+.04*sign,.25,.66,.042)
    for(let y of [-.205,-.082,.064,.207]){
      if(y<0){
        disk(0x62503e,a,y,b+.081*sign,.101,.026,.101,h)
        part('metal','nut',iron,a,y,b+.11*sign,.086,.054,.086,h)
      }else disk(0x351e15,a,y,b+.062*sign,.045,.008,.045,h)
    }
  }
}
function derrickBase(k){
  const {box,bar,part,disk,rope,wood}=k
  const y=-.29, c=centre, w=79*.3048/2,dep=28*.3048/2, height=33*.3048
  for(const s of both){
    const z=dep*s
    for(let level of [0,-height]){
      box(iron,c,y+level,z,2*w,.88,.19)
      for(let i of both)box(rail,c,y+level+i*.44,z,2*w,.062,.46)
    }
    for(let i=0;i<=4;i++){
      const x=c+w*(i/2-1)
      box(rail,x,y-height/2,z,.46,height,.39)
      if(i<4)for(let b of both){
        bar(iron,[x,y+(b-1)*.5*height,z],[x+w*.5,y-(b+1)*.5*height,z],.212,.322)
      }
      for(let level of [0,-height]){
        box(0x4b4942,x,y+level,z+.218*s,.921,1.29,.097)
        for(let d of both)for(let j=-2;j<=2;j++)part('rivet','dot',0x26272a,x+.337*d,y+level+.219*j,z+.278*s,.093,.093,.093)
      }
    }
    for(let i=0;i<22;i++)box(iron,c-w+i*2*w/21,y+.966,z,.061,1.46,.061)
    rope([c-w,y+1.67,z],[c+w,y+1.67,z],.064)
    rope([c-w,y+.96,z],[c+w,y+.96,z],.049)
    for(let j of both)bar(rail,[c+w*s,y,j*dep],[c+w*s,y-height,-j*dep],.31)
  }
  for(let i=0;i<30;i++)wood(0x8b674b,c,.223,dep*(i/15-.97),2*w,.17,.276)
  for(let s of both){
    let x=c+s*4.6
    box(iron,x,.55,0,5,.49,4.54)
    disk(gray,x,.907,0,3,.286)
    for(let j of both){
      box(rail,x,1.235,j*.53,.67,.741,.24)
      bar(rail,[x,1,j*.64],[c+s*.79,11.9,j*.19],.248)
      bar(iron,[x-s*5.91,1,j*1.98],[c+s*.79,11.9,j*.19],.179)
      box(rail,x-s*2.21,1.33,1.54*j,1.35,1.93,.962)
      disk(iron,x-s*1.84,1.46,j*1.92,1.079,1.59,1.079,h)
      for(let p=0;p<12;p++)disk(rail,x-s*1.84,1.46,j*(1.61+p*.061),.99,.049,.99,h)
    }
    box(iron,c+s*.79,11.94,0,1,.65,1)
    // A crow's nest on the mast, clear of the moving boom stays. Ground
    // hoists received the signals. The wiring and rail layout are inferred.
    const [mx,wy,mz]=perch(s),my=wy-jump
    for(let i=-2;i<=2;i++)wood(0x9a7852,mx,my-.05,mz+i*.26,1.32,.1,.254)
    for(const j of both){
      box(iron,mx,my-.153,mz+.56*j,1.42,.128,.11)
      bar(rail,[mx+.59*s,my-.16,mz+.56*j],[c+s*1.68,9.31,.21*s],.094)
      bar(rail,[mx-.58*s,my-.16,mz+.56*j],[c+s*.89,10.49,.21*s],.085)
      for(const a of both)box(iron,mx+.615*j,my+.474,mz+.616*a,.048,1.18,.048)
      for(const h of [.48,1.05]){
        box(rail,mx+.617*j,my+h,mz,.047,.051,1.29)
        box(rail,mx,my+h,mz+.617*j,1.29,.051,.047)
      }
    }
    box(0x574937,mx+.54*s,my+.84,mz,.245,.37,.526)
    box(iron,mx+.54*s,my+1.043,mz,.271,.06,.55)
    for(let i=-1;i<2;i++)disk(0xa17c46,mx+.531*s,my+1.093,mz+.13*i,.068,.055)
    rope([mx+.54*s,my+.7,mz],[mx+.61*s,.32,mz+.39*s],.032)
    for(let j of both)bar(rail,[x+.239*j,.42,1.58*s],[mx+.239*j,my-.061,1.88*s],.062)
    for(let i=0;i<32;i++){
      const a=i/32
      box(rail,x+(mx-x)*a,.57+(my-.48)*a,(1.58+.3*a)*s,.496,.041,.051)
    }
    for(let i=0;i<5;i++)bar(rail,[x-s*.342*i,1+i*.94,.6],[x-s*.342*i,1+i*.94,-.6],.075)
  }
}
function makeBoom(root,m,side){
  const g=group(root,centre+side*4.6,pivot[1],0)
  const k=kit(g,m)
  const at=(i,a,b)=>{
    const r=.265+.416*Math.sin(i*P/20)
    return [i*boom/20,r*a,r*b]
  }
  for(let i=0;i<20;i++)for(let a of both){
    const sign=i%2?1:-1
    for(let b of both)k.bar(rail,at(i,a,b),at(i+1,a,b),.109,.102)
    k.bar(iron,at(i,a,sign),at(i+1,a,-sign),.069)
    k.bar(iron,at(i,sign,a),at(i+1,-sign,a),.069)
    k.bar(rail,at(i,a,1),at(i,a,-1),.061)
    k.bar(rail,at(i,1,a),at(i,-1,a),.061)
  }
  k.disk(iron,0,0,0,.69,1.93,.69,h)
  for(let i of both){
    k.box(iron,boom-.036,0,i*.426,.93,.912,.15)
    k.disk(gray,boom-.036,0,i*.209,.86,.298,.86,h)
  }
  k.finish()
  const guys=both.map(()=>movable(root,m.black))
  return (reach,head,pitch)=>{
    g.rotation.z=side>0?pitch:P-pitch
    const x=side>0?reach:2*centre-reach
    both.forEach((j,i)=>align(guys[i],[centre+side*.79,11.94+jump,j*.3],[x,head,j*.325],.075))
  }
}
function tackle(g,m){
  const k=kit(g,m),{disk,box,part,rope}=k
  const y=length+3.33
  for(let s of both){
    disk(iron,0,y,s*.128,.702,.222,.702,h)
    disk(gray,0,y,s*.286,.735,.045,.735,h)
    box(rail,0,y-.162,s*.326,.552,.783,.058)
    disk(iron,0,y,s*.36,.221,.069,.221,h)
    part('metal','nut',gray,0,y,s*.413,.153,.067,.153,h)
    for(let a of both)for(let b of both)
      disk(0x746758,.193*a,y-.146+b*.27,s*.37,.071,.052,.071,h)
    // Paired lifting lugs and bridles.
    for(let j of both){
      const x=j*.844,z=s*1.362
      box(0x503327,x,length+.031,z,.082,.267,.267)
      disk(gray,x,length+.151,z,.193,.078,.193,0,0,h)
      disk(iron,x,length+.151,z,.081,.224,.081,0,0,h)
      rope([x,length+.162,z],[j*.06,y-.879,s*.077],.041,0x544a3b)
      rope([x,length+.162,z+.04],[j*.06,y-.877,s*.098],.018,0x302c24)
    }
  }
  disk(iron,0,y-.559,0,.366,.22)
  disk(gray,0,y-.748,0,.164,.32)
  for(let i=0;i<16;i++){
    let a=i*P/8,b=a+P/8
    rope([.168*Math.sin(a),y-.814+.15*Math.cos(a),0],[.168*Math.sin(b),y-.814+.15*Math.cos(b),0],.078)
  }
  k.finish()
}
export function* steel(scene,m){
  const rig=group(scene), fixed=kit(rig,m)
  rig.name='tower'
  const {box,bar,rope,wood}=fixed
  for(let cx of [east,west]){
    for(let i=0;i<7;i++){
      const x=cx+(i-3)*cell
      const d=[4.27,7.47,11.74,11.74,11.74,7.47,4.27][i]
      const height=seat-2*length
      box(i%2?oxide:0x9d4028,x,-seat+height/2,0,cell,height,d)
      for(let j of both){
        box(dark,x+cell*.49,-seat+height/2,j*d/2,.124,height,.12)
        for(let y=-30;y>-seat;y-=12.3)box(dark,x,y,j*d*.5,cell,.154,.115)
      }
    }
    // Outside shell steps in towards the corners.
    column(fixed,cx,-2*length,0,3,11,false,2)
    yield
    for(let i of both){
      column(fixed,cx+2.5*cell*i,-2*length,0,2,3,false,cx===east&&i===1?1:2)
      if(cx===west||i===-1)column(fixed,cx+2.5*cell*i,0,0,2,3,false)
    }
    if(cx===east){
      column(fixed,-2.5*cell,0,0,3,3,true)
      // A tall wall to the left of the staging, shorter sections behind.
      column(fixed,cx,0,-3*cell,3,3,false)
    }else column(fixed,cx,0,0,3,7,false)
    yield
    for(let y of [-12.3,-24.6]){
      for(let j of both){
        wood(0x926641,cx,y,j*6.353,9.77,.22,1.128)
        wood(0x816344,cx+j*4.484,y,0,1.03,.213,12.49)
        for(let n of both){
          rope([cx+j*4.814,y,n*6.67],[cx+j*3.71,y+11.4,n*2.15],.045)
          bar(rail,[cx+j*4.78,y,n*6.75],[cx+j*4.78,y+1.2,n*6.75],.083)
        }
        bar(rail,[cx-4.78,y+1.15,j*6.75],[cx+4.78,y+1.15,j*6.75],.077)
        bar(rail,[cx+j*4.78,y+1.15,6.75],[cx+j*4.78,y+1.15,-6.75],.077)
      }
    }
  }
  for(let y of [-18.3,-63.3,-87,-112.27]){
    box(oxide,centre,y,0,21.15,3.4,4.98)
    for(let s of both)box(rim,centre,y+s*1.7,0,21.21,.161,5.14)
    for(let i=-6;i<=6;i++)box(dark,centre+i*1.438,y,0,.127,3.53,5.22)
  }
  for(let y of [-75.15,-99.8])for(let s of both)bar(oxide,[centre-10,y-10.6*s,0],[centre+10,y+10.6*s,0],4.25,2.71)
  column(fixed,0,-length,0,2,3,true)
  splice(rig,fixed,m)
  stage(fixed,rig,m)
  yield
  const traveler=kit(group(rig,0,jump,0),m)
  derrickBase(traveler)
  traveler.finish()
  yield
  fixed.finish()
  yield
  const load=group(scene),plates=kit(load,m)
  load.name='section'
  column(plates,0,0,0)
  plates.finish()
  foot(load,m)
  tackle(load,m)
  const crane=makeBoom(rig,m,1),idle=makeBoom(rig,m,-1)
  const idleReach=west-2.35,idlePitch=Math.acos((2*centre-idleReach-pivot[0])/boom)
  idle(2*centre-idleReach,pivot[1]+boom*Math.sin(idlePitch),idlePitch)
  const extra=kit(rig,m)
  for(let j of both)extra.rope([idleReach+.12*j,16+jump,0],[idleReach+.12*j,pivot[1]+boom*Math.sin(idlePitch),0],.049)
  extra.box(iron,idleReach,15.97+jump,0,.629,.79,.589)
  extra.finish()
  // The hauling line runs down the inside of each leg.
  const stays=kit(rig,m)
  for(const side of both){
    const x=centre+side*9.1
    for(const z of [-3.2,3.2]){
      stays.rope([x,jump,z],[x,-seat+5,z],.053)
      stays.rope([x,jump,z+.2],[x,-seat+5,z+.2],.032)
      stays.bar(iron,[x-.55,jump+.57,z],[x+.55,jump+.57,z],.26)
      stays.disk(iron,x,jump+.64,z,.761,.272,.76,h)
    }
  }
  stays.finish()
  const cables=Array.from({length:4},()=>movable(scene,m.black))
  return t=>{
    const q=liftAt(t)
    load.position.set(q.x,q.clearance,q.z)
    load.rotation.y=q.yaw
    crane(q.reach,q.head,q.pitch)
    cables.forEach((c,i)=>{
      const z=i<2?.14:-.14,x=i%2?.315:-.315
      const rx=x*Math.cos(q.yaw)+z*Math.sin(q.yaw)
      const rz=z*Math.cos(q.yaw)-x*Math.sin(q.yaw)
      align(c,[q.x+rx,q.hook,q.z+rz],[q.reach+x,q.head,z],.044)
    })
  }
}
