// Close-range bodies for the opening-day drive, in metres. The shaded
// radiator, long louvers, barrel headlamps and swept wings follow the 1936
// Tudor in The Henry Ford, THF141725. No individual car is identified.
import * as T from '../../../engine/renderer/three.js'
import {sides} from '../research/survey.js'
import {tailor,likeness} from './tailoring.js'
const paint=[0xffffff,1,1],black=[0x171617,0,0],rubber=[0x242225,0,0],dark=[0x17171b,0,1]
const nickel=[0xaba79e,0,3],glass=[0x20292e,0,2],interior=[0x211e1c,0,5]
const power=(n,k)=>Math.sign(n)*Math.abs(n)**k

export function coach(type){
 const early=type==='limousine',compact=type==='sport'
 const positions=[],fabric=[],trim=[],indices=[]
 const rgb=new T.Color()
 function vertex(x,y,z){
   positions.push(x,y,z)
   fabric.push(rgb.r,rgb.g,rgb.b,dye)
   trim.push(finish)
 }
 let finish,dye
 function set([color,power,material]){
   rgb.set(color);dye=power;finish=material
 }
 // Successive transverse sections form the body and fenders. Turn the same
 // profile through ninety degrees to form a wheel, hubcap or bumper.
 function loft(rows,m=paint,k=.57,n=16,across=false){
   const start=positions.length/3
   set(m)
   rows.forEach(([x,b,t,w,z=0],i)=>{
     for(let j=0;j<n;j++){
       const a=j*2*Math.PI/n
       const y=(b+t+power(Math.cos(a),k)*(t-b))*.5
       const lateral=z+w*power(Math.sin(a),k)
       if(across)vertex(lateral,y,x)
       else vertex(x,y,lateral)
       if(i){
         const p=start+(i-1)*n+j,q=start+(i-1)*n+(j+1)%n
         if(across)indices.push(p,p+n,q+n,p,q+n,q)
         else indices.push(p,q,q+n,p,q+n,p+n)
       }
     }
   })
   const end=start+(rows.length-1)*n
   for(let j=1;j<n-1;j++){
     if(across)indices.push(start,start+j,start+j+1,end,end+j+1,end+j)
     else indices.push(start,start+j+1,start+j,end,end+j,end+j+1)
   }
 }
 const bar=(x,y,z,w,h,d,m=nickel)=>loft([[x-w*.5,y-h*.5,y+h*.5,d*.5,z],[x+w*.5,y-h*.5,y+h*.5,d*.5,z]],m,.21,8)
 const along=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 function rod(x,y,z,X,Y,Z,r,m=nickel,n=6){
   const start=positions.length/3
   set(m)
   along.set(X-x,Y-y,Z-z).normalize()
   u.set(0,1,0)
   if(Math.abs(u.dot(along))>.98)u.set(0,0,1)
   u.cross(along).normalize()
   v.crossVectors(u,along)
   for(let k of [0,1])for(let j=0;j<n;j++){
     const a=2*Math.PI*j/n,cos=Math.cos(a)*r,sin=Math.sin(a)*r
     vertex((k?X:x)+u.x*cos+v.x*sin,(k?Y:y)+u.y*cos+v.y*sin,(k?Z:z)+u.z*cos+v.z*sin)
     if(k){
       const p=start+j,q=start+(j+1)%n
       indices.push(p,p+n,q+n,p,q+n,q)
     }
   }
 }
 function oval(x,y,z,w,h,d,m,n=8){
   loft([[-1,.07],[-.7,.716],[0,1],[.7,.716],[1,.07]].map(([a,r])=>[x+a*w,y-r*h,y+r*h,r*d,z]),m,1,n)
 }
 // Bake each seated head into its coach. No extra per-car draw calls.
 function occupant(z,y,hat){
   const person=tailor()
   likeness(person,hat,false)
   const head=person.finish(),start=positions.length/3
   const {position:p,textile:d}=head.attributes
   for(let i=0;i<p.count;i++){
     positions.push(p.getX(i)-.124,p.getY(i)-1.64+y,p.getZ(i)+z)
     const tint=d.getW(i)<-1.5?.078:d.getW(i)<0?.548:.894
     fabric.push(d.getX(i)*tint,d.getY(i)*tint,d.getZ(i)*tint,0)
     trim.push(5)
   }
   for(const index of head.index.array)indices.push(index+start)
 }
 const hub=.376,axle=1.445
 const wing=early?dark:paint
 const top=early?1.823:compact?1.651:1.731
 const sill=early?1.208:compact?1.12:1.161
 const rear=early?-1.87:compact?-1.379:-1.721
 const wind=early?.643:.527,bonnet=early?.794:.811
 const grill=early?1.223:compact?1.108:1.155
 // Chassis, doors and trunk. The main volume stops at the window sill.
 loft([[-2.189,.312,.538,.503],[-1.79,.224,.611,.713],[1.749,.221,.636,.688],[2.204,.294,.496,.338]],black,.37,12)
 loft([[-2.24,.518,.939,.424],[-2.182,.388,1.016,.596],[-2.024,.339,1.105,.682],[-1.742,.325,sill,.738],[-1.41,.318,sill+.018,.79],[-.544,.312,sill+.015,.797],[.581,.321,sill+.008,.786],[.815,.36,sill-.026,.702],[1.058,.41,1.061,.537]],paint,.404,20)
 loft([[.626,.429,sill+.021,.746],[.892,.428,sill+.017,.691],[1.434,.41,sill+.004,.527],[1.955,.415,grill+.01,.399],[2.118,.423,grill,.335],[2.193,.452,grill-.131,.271]],paint,.553,24)
 rod(.827,sill+.019,0,2.117,grill+.006,0,.009)
 // Headliner, back panel and padded benches. The side windows are open.
 loft([[rear-.291,1.03,1.171,.567],[rear-.21,1.051,top-.251,.592],[rear-.068,1.061,top-.124,.699],[rear+.079,1.062,top-.109,.733]],paint,.577)
 loft([[rear-.223,top-.444,top-.251,.476],[rear-.192,top-.412,top-.204,.493]],glass,.488,12)
 loft([[rear-.142,top-.249,top-.184,.651],[rear+.005,top-.132,top-.036,.714],[rear+.374,top-.116,top+.014,.736],[.226,top-.116,top+.021,.729],[wind-.02,top-.135,top-.023,.695],[wind+.045,top-.167,top-.118,.623]],paint,.602,20)
 bar(-.534,top-.117,0,2.001,.042,1.218,interior)
 bar(.611,sill+.021,0,.185,.071,1.368,interior)
 for(let x of compact?[-.411]:[-.389,-1.298])bar(x,sill-.024,0,.199,.291,1.314,[0x554b3a,0,5])
 for(let k of sides){
   const z=.743*k
   rod(wind,top-.114,k*.639,bonnet,sill,k*.692,.058,paint,10)
   rod(wind+.027,top-.112,k*.602,bonnet+.044,sill,k*.645,.012)
   rod(rear+.022,top-.137,k*.632,rear-.039,sill,k*.713,.091,paint,10)
   rod(rear+.079,top-.119,k*.706,wind,top-.127,k*.666,.045,paint,10)
   const pillar=compact?-.632:-.51
   rod(pillar,top-.104,k*.695,pillar-.028,sill,k*.758,.048,paint,8)
   rod(pillar+.039,top-.104,k*.721,pillar+.01,sill,k*.779,.008)
   rod(.59,sill-.043,.767*k,-1.619,sill-.029,.769*k,.041,paint,8)
   rod(.611,sill-.068,.788*k,-1.654,sill-.052,.791*k,.009)
   for(let x of compact?[-.547,.634]:[-1.218,-.531,.634]){
     rod(x,.498,k*.778,x,sill,k*.774,.007,black,4)
     if(x<0){
       rod(x+.027,sill-.152,k*.811,x+.178,sill-.149,k*.811,.014)
       rod(x+.031,sill-.152,k*.802,x+.031,sill-.152,k*.83,.028)
     }
   }
   // Stamped hood vents, chrome spears and running-board ribs.
   const hoodZ=(x,h)=>{
     const w=x<1.434?.691-(x-.892)*.303:.527-(x-1.434)*.246
     const t=sill+.017-(sill+.017-grill)*(x-.892)/1.226
     const r=Math.abs((2*h-t-.417)/(t-.417))
     return k*(.009+w*Math.pow(1-Math.pow(r,3.617),.2765))
   }
   for(let i=0;i<(early?8:14);i++){
     const x=1.031+i*(early?.092:.055)
     rod(x+.061,.897,hoodZ(x+.061,.897),x,1.079,hoodZ(x,1.079),.012,black,5)
   }
   for(const h of [.889,1.016,1.089]){
     rod(1.009,h,hoodZ(1.009,h),1.434,h,hoodZ(1.434,h),.009)
     rod(1.434,h,hoodZ(1.434,h),1.826,h,hoodZ(1.826,h),.009)
   }
   bar(-.083,.374,.84*k,2.387,.083,.302,black)
   for(let j=0;j<4;j++)bar(-.083,.42,(.84+j*.039)*k,2.219,.016,.017,early?dark:nickel)
   bar(-.083,.387,.989*k,2.266,.028,.026)
 }
 // Driver, occasional passenger and wheel visible through the windscreen.
 for(let s of compact?[-1]:sides){
   const z=.346*s
   const jacket=[s===1?0x584438:0x35302c,0,5],face=[0x926349,0,5]
   oval(-.137,sill-.006,z,.154,.213,.233,jacket,12)
   oval(-.088,sill+.114,z,.105,.068,.129,[0xb0a08c,0,5],10)
   occupant(z,sill+(s<0?.238:.211),s<0?early?'hatband':'cap':early?'waves':'cloche')
   if(s<0)for(let k of sides){
     rod(-.095,sill+.127,z+.164*k,.305,sill+.047,z+.171*k,.055,jacket)
     oval(.302,sill+.049,z+.17*k,.046,.046,.036,face)
   }
 }
 for(let j=0;j<16;j++){
   const wheel=a=>[.293-.069*Math.sin(a),sill+.034+.147*Math.sin(a),-.346+.172*Math.cos(a)]
   rod(...wheel(j*Math.PI/8),...wheel((j+1)*Math.PI/8),.014,interior)
 }
 rod(wind,top-.112,-.664,wind,top-.112,.664,.034,paint)
 rod(bonnet,sill+.014,-.682,bonnet,sill+.014,.682,.016)
 if(early)rod(wind,top-.115,0,bonnet,sill+.01,0,.014)
 rod(wind+.026,top-.126,-.201,bonnet-.104,sill+.169,-.37,.009,dark)
 bar(wind-.079,top-.209,0,.034,.078,.201,dark)
 // Rolled fenders leave a separate shadow gap over each tyre.
 for(let k of sides)for(let b of sides){
   const x=b*axle,z=k*.777
   const arches=[[-.833,.353,.421,.146],[-.618,.372,.562,.196],[-.473,.488,.739,.226],[-.318,.701,.836,.228],[-.138,.788,.906,.223],[.026,.814,.92,.221],[.207,.757,.878,.224],[.39,.619,.792,.214],[.537,.415,.693,.216],[.695,.372,.508,.199],[.751,.382,.439,.178]]
   const rows=arches.map(([u,y,Y,w])=>[x+u*b,y,Y,w,z]).sort((a,b)=>a[0]-b[0])
   loft(rows,wing,.711,12)
   for(let j=1;j<rows.length;j++){
     const lip=([u,y,Y,w])=>[u,y+(Y-y)*.287,z+k*w*.956]
     rod(...lip(rows[j-1]),...lip(rows[j]),.011,early?nickel:dark,5)
   }
   const ring=(profiles,material,n=24)=>loft(profiles.map(([u,r])=>[k*u,hub-r,hub+r,r,x]).sort((a,b)=>a[0]-b[0]),material,1,n,true)
   ring([[.678,.309],[.703,.365],[.735,hub],[.847,hub],[.887,.356],[.908,.299],[.912,.235]],rubber,28)
   if(compact)ring([[.891,.338],[.914,.275],[.917,.232]],[0xe4d9bd,0,0],28)
   ring([[.912,.239],[.925,.227],[.93,.213]],dark)
   ring([[.931,.211],[.942,.206],[.938,.191]],nickel)
   ring([[.939,.193],[.942,.179],[.946,.126]],wing)
   ring([[.946,.119],[.968,.113],[.993,.076],[.999,.021]],nickel,20)
   // Only these insets rotate. The toroidal profiles are axially symmetric.
   for(let i=0;i<8;i++){
     let a=i*Math.PI/4
     rod(x+.139*Math.cos(a),hub+.139*Math.sin(a),k*.948,x+.176*Math.cos(a),hub+.176*Math.sin(a),k*.946,.013,[0x171617,0,10],5)
   }
 }
 // The upright radiator on earlier cars gives way to a swept grille.
 const faceX=h=>2.295-(h-.39)*(early?.031:.143)
 const width=early?.348:.302
 loft([[2.079,.375,grill,.319],[2.134,.411,grill-.011,width],[2.194,.45,.607,.209]],black,.42)
 let previous
 for(let i=-11;i<=11;i++){
   const z=i*width/11,h=.446+.034*(i/11)**2,H=grill-.016-.031*(i/11)**4
   const q=early?z*.954:z*.71
   const x=faceX(h)-Math.abs(q)*.12,X=faceX(H)-Math.abs(z)*.12
   const start=positions.length/3
   set(black)
   vertex(x-.012,h,q);vertex(X-.012,H,z)
   if(previous){
     const at=previous.start
     indices.push(at,at+1,start+1,at,start+1,start)
     rod(...previous.top,X,H,z,.013)
   }
   previous={start,top:[X,H,z]}
   rod(x,h,q,X,H,z,i===0||Math.abs(i)===11?.014:.0067,nickel,5)
 }
 rod(1.896,grill+.017,0,2.093,grill+.022,0,.013)
 rod(2.031,grill+.021,0,2.12,grill+.081,0,.017)
 rod(1.982,grill+.08,0,2.154,grill+.08,0,.012)
 for(let k of sides){
   const z=(early?.645:.611)*k,y=early?1.041:.96,lens=[0xc7c3a9,0,early?4.1:4]
   rod(1.904,.709,z,1.963,y,z,.036,dark)
   loft([[1.681,y-.047,y+.033,.041,z],[1.817,y-.114,y+.107,.112,z],[2.011,y-.141,y+.139,.14,z],[2.039,y-.132,y+.131,.132,z]],wing,.982,16)
   loft([[2.016,y-.143,y+.143,.143,z],[2.065,y-.14,y+.14,.14,z],[2.074,y-.131,y+.131,.131,z]],nickel,1,20)
   loft([[2.073,y-.121,y+.121,.121,z],[2.086,y-.117,y+.117,.117,z],[2.096,y-.07,y+.07,.07,z],[2.1,y-.018,y+.018,.018,z]],lens,1,20)
   rod(2.093,y,z-.117,2.093,y,z+.117,.004)
   oval(-2.187,.723,.719*k,.061,.072,.065,dark)
   oval(-2.232,.728,.719*k,.024,.057,.051,[0xb72010,0,1])
 }
 for(const b of sides){
   const bumper=[[-.993,2.184],[-.891,2.301],[-.56,2.356],[-.19,2.331],[0,2.362],[.19,2.331],[.56,2.356],[.891,2.301],[.993,2.184]]
   loft(bumper.map(([z,x])=>[z,.359,.478,.031,x*b]),nickel,.472,8,true)
   for(let k of sides){
     rod(b*2.134,.399,k*.577,b*2.35,.399,k*.577,.046,black)
     oval(b*2.377,.453,k*.49,.048,.152,.034,nickel)
     bar(b*2.419,.448,k*.49,.015,.151,.021,black)
   }
   // California DMV, Appendix 1E. Orange characters on a black 1937 plate.
   bar(b*2.408,.467,0,.034,.165,.361,black)
   const number=early?'3A5629':compact?'1D4538':'2C7396'
   const orange=[0xe18836,0,0]
   const segments={1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg',A:'abcefg',C:'adef',D:'abcdef'}
   for(let j=0;j<6;j++){
     const z=b*(.131-.052*j)
     for(let ch of segments[number[j]]){
       const i=ch.charCodeAt(0)-97
       if([0,3,6].includes(i))bar(b*2.426,[.527,0,0,.449,0,0,.488][i],z,.007,.006,.028,orange)
       else bar(b*2.426,i===1||i===5?.509:.468,z+(i<3?-.016:.016)*b,.007,.037,.006,orange)
     }
   }
 }
 if(early)loft([[-2.41,.65,1.308,.334],[-2.36,.592,1.36,.388],[-2.188,.598,1.357,.382]],dark,1,24)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('fabric',new T.Float32BufferAttribute(fabric,4))
 g.setAttribute('trim',new T.Float32BufferAttribute(trim,1))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
