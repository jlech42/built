import * as T from '../../engine/renderer/three.js'
const sides=[-1,1]
// Ring profiles are measured from the soles. Positive X faces forward. Dye is
// the per-instance fabric color. Separate skin, collars and trim keep their hue.
function figure(form){
 const distant=form==='distant',skirt=form==='skirt',woman=skirt||form==='coat'
 const over=form==='coat'||form==='longcoat'
 const x=[],tone=[],joints=[],indices=[]
 function loft(rows,n,c=0xffffff,dye=1,part=0,sign=0){
   const start=x.length/3
   const rgb=new T.Color(c)
   rows.forEach(([h,rx,rz,forward=0,offset=0,shade=1],i)=>{
     for(let j=0;j<n;j++){
       const a=Math.PI*2*j/n
       x.push(forward+Math.cos(a)*rx,h,offset+Math.sin(a)*rz)
       tone.push(rgb.r*shade,rgb.g*shade,rgb.b*shade,dye);joints.push(part,sign)
       if(i){
         const p=start+(i-1)*n+j,q=start+(i-1)*n+(j+1)%n
         indices.push(p,p+n,q+n,p,q+n,q)
       }
     }
   })
   const end=start+(rows.length-1)*n
   for(let j=1;j<n-1;j++)indices.push(start,start+j,start+j+1,end,end+j+1,end+j)
 }
 const hair=form==='suit'?0x3f2e25:0x39281d,skin=woman?0xd9a482:0xc88e68
 const wool=0xeee7e1
 if(distant){
   loft([[.054,.102,.15],[.79,.135,.21],[1.35,.147,.235],[1.49,.105,.152]],5)
   loft([[1.47,.081,.082],[1.71,.109,.103],[1.8,.072,.072]],5,0xb18b67,.2)
 }else{
   for(let k of sides){
     const z=.102*k
     loft([[.018,.143,.054,.051,z],[.054,.151,.061,.046,z],[.117,.11,.059,.012,z],[.14,.066,.052,-.029,z]],8,0x221c18,.12,1,k)
     if(woman)loft([[.11,.045,.041,-.009,z],[.24,.049,.045,-.007,z],[.38,.068,.058,.015,z],[.582,.068,.059,.018,z]],7,0xa88367,.04,1,k)
     else loft([[.105,.084,.079,-.012,z,.66],[.148,.091,.092,-.014,z,.89],[.237,.078,.071,-.011,z],[.466,.09,.081,.017,z],[.69,.102,.093,-.004,z,.87],[.921,.115,.105,-.013,k*.097,.72]],8,0xdad4cc,.84,1,k)
     // A bent arm, cuff, and hand. The sleeve moves opposite its matching leg.
     loft([[.809,.044,.029,.087,k*.247],[.878,.05,.034,.064,k*.251],[.969,.04,.028,.041,k*.249]],7,skin,0,2,k)
     loft([[.952,.051,.042,.046,k*.25],[1.039,.064,.048,.009,k*.252],[1.178,.071,.062,-.047,k*.245],[1.363,.082,.068,-.02,k*.214],[1.451,.071,.064,.004,k*.195],[1.49,.049,.041,.007,k*.18]],8,wool,1,2,k)
   }
   if(woman||over)loft([[woman?.371:.541,.212,.266,-.018,0,.77],[.687,.172,.239,-.004],[.956,.146,.198],[1.136,.119,.164]],12,skirt?0xaca5a1:0xe6e1dc,1,3)
   loft([[woman?.928:over?.71:.758,.149,.212,-.015,0,.74],[.965,.146,.198,-.017,0,.898],[1.136,.122,woman?.15:.183,-.008],[1.331,.151,.213,.006],[1.442,.129,.218,.012],[1.488,.109,.177,.011],[1.517,.083,.093,.012]],12)
   if(over)loft([[1.089,.139,.183],[1.129,.139,.184]],10,0x87817a,.97)
   loft([[1.472,.069,.07,.015],[1.591,.073,.069,.028]],8,skin,0)
   loft([[woman?1.336:1.187,.005,.006,.143],[1.43,.013,.076,.144],[1.496,.008,.072,.088]],6,0xdcd1bf,.02)
   if(!woman)loft([[1.249,.012,.017,.153],[1.414,.009,.009,.154],[1.437,.009,.018,.148]],5,0x5c3530,.25)
   loft([[1.52,.055,.054,.062],[1.565,.093,.079,.042],[1.657,.109,.091,.032],[1.726,.093,.087,.026],[1.77,.062,.054,.013]],11,skin,0)
   loft([[1.577,.05,.082,-.028],[1.672,.092,.101,.004],[1.727,.112,.099,.014],[1.771,.078,.075,.017],[1.788,.032,.034,.012]],10,hair,0)
   loft([[1.597,.017,.013,.138],[1.615,.022,.019,.139],[1.651,.009,.008,.13]],5,skin,0)
   if(form==='fedora'||over||skirt){
     const r=woman?.154:.193,h=skirt?1.699:1.707
     loft([[h,r,r*.913,.029,0,.7],[h+.016,r,r*.927,.028],[h+.026,.122,.119,.01],[h+.102,.109,.103,.009],[h+.126,.087,.086,.009]],13,skirt?0x957655:0xdfcfb8,skirt?.12:.867)
     loft([[h+.024,.131,.124,.011],[h+.056,.126,.119,.01]],12,0x453325,.17)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(x,3))
 g.setAttribute('textile',new T.Float32BufferAttribute(tone,4))
 g.setAttribute('joint',new T.Float32BufferAttribute(joints,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function wardrobe(){
 return Object.fromEntries(['suit','fedora','skirt','coat','longcoat','distant'].map(v=>[v,figure(v)]))
}

// Four parts share the torso's displacement. Planted feet oppose the motion
// of the body. Knees and toes rise only during the returning half of a stride.
export function walking(shader,clock,color){
 shader.uniforms.walkTime=clock
 shader.vertexShader=`
   uniform float walkTime;
   attribute vec4 textile;
   attribute vec2 joint;
   vec3 stepPose(vec3 pos){
     float seed=length(instanceMatrix[1].xyz)*321.;
     float phase=walkTime*(5.23+.26*sin(seed))+seed*8.63;
     float swing=sin(phase)*joint.y, rise=max(0.,cos(phase)*joint.y);
     float bob=.014*cos(phase*2.);
     float h=pos.y;
     pos.y+=bob*smoothstep(.16,.87,h);
     if(joint.x==1.){
       float foot=1.-smoothstep(.09,.94,h);
       float stride=asin(clamp(swing,-.9999,.9999))*.219;
       pos.x+=stride*foot+.102*rise*sin(clamp(h/.89,0.,1.)*3.14);
       pos.y+=rise*.114*(1.-smoothstep(.48,.98,h))+.011*foot*swing*swing;
     }else if(joint.x==2.){
       pos.x-=swing*max(0.,1.41-h)*.326;
       pos.y+=.027*swing*swing;
     }else if(joint.x==3.){
       pos.x+=cos(phase*2.)*.031*(1.-smoothstep(.38,1.04,h));
     }
     pos.z+=.019*sin(phase)*smoothstep(.15,1.42,h);
     return pos;
   }
 `+shader.vertexShader.replace('#include <begin_vertex>','vec3 transformed=stepPose(position);')
 if(color)shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vColor.rgb=textile.rgb*mix(vec3(1.),vColor.rgb,textile.a);
 `)
}
