import * as T from './three.js'
import {coast} from './coast.js'
import {build,progress,mix,clamp,ease} from './model.js'
const world=document.querySelector('#world'),guides=document.querySelector('#guides')
const cam=new T.PerspectiveCamera(34,1,1,9000),scene=new T.Scene(),canvas=document.createElement('canvas')
const project=(x,y,z=0)=>{let p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*W/2,(1-p.y)*H/2]}
const {parts,movers}=build()
let W,H,last,render,resize,loaded=false
const img=new Image();img.onload=()=>{loaded=true;last=null};img.src='bay.jpg'
// Camera shots: focus X and elevation, standoff, azimuth, eye level, lens shifts.
const wide=[0,114,640,.648,153,.736,.438]
const north=[-1280,112,623,.98,130,.626,.44]
const deck=[-42,85,280,.48,129,.57,.45]
const shots=[
[0,[-200,42,739,.8,127,.57,.46]],
[2,[108,28,575,.96,122,.48,.48]],
[4.2,[116,19,366,1.14,86,.5,.47]],
[7,[37,15,247,1.12,66,.59,.45]],
[9.99,[0,15,208,1.18,57,.59,.45]],
[11.7,[-1280,35,327,.93,88,.62,.45]],
[18,north],
[20,north],
[21.86,[0,15,245,.78,93,.61,.44]],
[24.24,[0,28,255,.71,74,.64,.45]],
[29.7,wide],[31,wide],
[34,[0,174,409,.58,180,.72,.43]],
[37,[-9,202,220,.55,218,.69,.43]],
[40.72,wide],[41.62,wide],
[43,deck],
[46.55,[-640,75,391,1.31,116,.58,.44]],
[47.9,wide],[48.5,wide],
[50.15,deck],[51,[0,85,300,.4,119,.6,.42]],
[52.65,wide],[52.84,[0,86,238,.19,101,.64,.415]],[52.87,[0,86,238,.19,101,.64,.415]],[52.91,wide]
]
function director(t){
 let n=shots.findIndex(s=>s[0]>t)
 if(n<1)return wide
 const [lo,a]=shots[n-1],[hi,b]=shots[n]
 return a.map((v,i)=>mix(v,b[i],ease(progress(t,lo,hi))))
}
function position(t,mode){
 let [x,y,d,theta,h,sx,sy]=[director(t),wide,north,deck][mode]
 const narrow=clamp((1.3-W/H)*1.42)
 sx=mix(sx,.69,narrow);sy=mix(sy,.335,narrow)
 d*=1+narrow*.46
 if(narrow&&x===0&&d>730){theta-=narrow*.37;sx+=narrow*.055}
 cam.position.set(x+d*Math.cos(theta),h,d*Math.sin(theta))
 cam.lookAt(x,y,0);cam.setViewOffset(W,H,(.5-sx)*W,(.5-sy)*H,W,H)
 cam.updateMatrixWorld()
 // Keep the distant waterline behind the foot of the Marin pier.
 let edge=project(-1280,0)[1]/H
 return [Math.min(.56,edge-.013),theta,x,d]
}
function webgl(gl){
 const r=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false})
 r.autoClear=false
 r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFSoftShadowMap
 const reflection=new T.WebGLRenderTarget(800,500)
 const tex=new T.TextureLoader().load('bay.jpg',()=>last=null)
 const uniforms={sky:{value:tex},sea:{value:reflection.texture},clock:{value:0},water:{value:.45},aspect:{value:1},yaw:{value:0}}
 const sky=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 u;uniform sampler2D sky,sea;uniform float clock, water,aspect,yaw;
 float rand(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1.,0.)),f.x),mix(rand(i+vec2(0.,1.)),rand(i+1.),f.x),f.y);}
 void main(){
 vec2 p=vec2(u.x,1.-u.y);
 float k=clamp(aspect*.48,.35,.99);
 float x=(p.x-.5)*k+.5+(1.-k)*clamp((yaw-.76)*.6,-.48,.48);
 float dy=p.y-water;
 float y=.547+dy*min(.9,.544/max(water,.01));
 float swell=max(0.,dy);
 vec2 st=vec2(p.x*aspect*95.,p.y*545.)/(.9+swell*.5);
 float w=noise(st+vec2(clock*.82,clock*.97))-.5;
 float q=noise(st*2.3-vec2(clock*.5,clock*1.2))-.5;
 vec2 offset=vec2(w*.0028,q*.0039)*smoothstep(.01,.24,swell);
 if(dy>0.) y=.547+dy*.485;
 vec3 c=texture2D(sky,vec2(x,1.-y)+offset).rgb;
 if(dy>.0){
 vec4 reflectColor=texture2D(sea,u+vec2(.045*w+.012*q,.077*q+.025*w)*(.18+swell*1.6));
 c=mix(c,reflectColor.rgb,reflectColor.a*.57);
 float light=noise(vec2(p.x*26.,p.y*105.+clock*.06))-.5;
 c+=light*.023;
 c+=vec3(1.,.64,.32)*pow(1.-p.x,4.)*.15*max(0.,.68+w+q);
 
 c+=vec3(.94,.86,.75)*(smoothstep(.64,.95,w+q)*.2)*smoothstep(0.,.2,swell);
 }
 c=mix(c,vec3(.86,.81,.75),.09*exp(-abs(dy)*9.));
 c+=(rand(gl_FragCoord.xy)-.5)*.022;
 gl_FragColor=vec4(c,1.);
 }`})
 sky.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 const group=new T.Group();scene.add(group);group.add(coast())
 scene.fog=new T.FogExp2(0xb7aba1,.000392)
 const sun=new T.DirectionalLight(0xffdfbd,3.42);sun.position.set(-300,510,720)
 scene.add(sun,new T.HemisphereLight(0xfbe9e6,0xe3bda1,1.02))
 sun.castShadow=true;scene.add(sun.target)
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.16;sun.shadow.bias=-.00015
 const material=new T.MeshStandardMaterial({roughness:.74,metalness:.12})
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vWorld;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWorld=(instanceMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 vWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float fleck=fract(sin(dot(floor(vWorld*4.),vec3(83.,47.,39.)))*119.26);
 float tone=fract(sin(dot(floor(vWorld*1.1),vec3(45.,111.,67.)))*19.13);
 diffuseColor.rgb*=.907+.13*fleck+.056*tone;
 diffuseColor.rgb*=.56+.44*smoothstep(.35,3.5,vWorld.y);
 `)
 }
 const mist=new T.Scene()
 const haze=new T.ShaderMaterial({transparent:true,uniforms,depthTest:false,depthWrite:false,
 vertexShader:mat.vertexShader,fragmentShader:`
 varying vec2 u;uniform float clock,water,aspect;
 float hash(vec2 p){return fract(sin(dot(p,vec2(83.13,39.9)))*853.17);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 void main(){
 float y=1.-u.y-water;
 vec2 uv=vec2(u.x*aspect*2.6-clock*.13,y*22.);
 float n=noise(uv)*.5+noise(uv*2.5+clock*.037)*.3+noise(uv*6.1)*.2;
 float strength=.105+.62*exp(-pow(abs(clock-15.)*1.09,2.))+.21*exp(-pow(abs(clock-54.)*.38,2.))+.19*exp(-pow(abs(clock-73.)*.23,2.));
 float f=exp(-abs(y+.042-n*.045)*10.)*strength*(.18+.97*n);
 gl_FragColor=vec4(.9,.844,.786,f);
 }`})
 mist.add(new T.Mesh(new T.PlaneGeometry(2,2),haze))
 const batches=[false,true].map(round=>{
 let list=parts.filter(p=>p.round===round)
 const m=new T.InstancedMesh(round?new T.CylinderGeometry(.5,.5,1,28):new T.BoxGeometry(),material,list.length)
 m.frustumCulled=false;m.receiveShadow=true;m.castShadow=true;m.setColorAt(0,new T.Color());group.add(m)
 for(let p of list)p.rgb=new T.Color(p.c).toArray()
 return [list,m]
 })
 resize=()=>{r.setPixelRatio(Math.min(2,devicePixelRatio,2250/W));r.setSize(W,H,false);reflection.setSize(Math.floor(W*.63),Math.floor(H*.63))}
 render=(t,line,theta,x,d)=>{
 let length=Math.min(410,d*.51)
 sun.position.set(x-530,590,680);sun.target.position.set(x,109,0)
 Object.assign(sun.shadow.camera,{left:-length,right:length,top:length,bottom:-length,near:10,far:1800})
 sun.shadow.camera.updateProjectionMatrix()
 for(let [list,m] of batches){
 let n=0,ma=m.instanceMatrix.array,ca=m.instanceColor.array
 for(let p of list)if(t>=p.start&&t<p.end){
 ma.set(p.m,n*16);ca.set(p.rgb,n*3)
 if(p.motion){let v=p.motion.v;for(let k=0;k<3;k++)ma[n*16+12+k]+=v[k]}
 n++
 }
 m.count=n;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
 }
 uniforms.water.value=line;uniforms.clock.value=t*2;uniforms.aspect.value=W/H;uniforms.yaw.value=theta
 group.scale.y=-1;r.setRenderTarget(reflection);r.setClearColor(0,0);r.clear();r.render(scene,cam)
 group.scale.y=1;r.shadowMap.needsUpdate=true;r.setRenderTarget(null);r.clear();r.render(sky,ortho);r.render(scene,cam);r.render(mist,ortho)
 }
}
// Shared projection and geometry also support browsers with GPU acceleration disabled.
function software(){
 const c=canvas.getContext('2d')
 const cube=Array.from({length:8},(_,i)=>new T.Vector3((i&1)-.5,((i>>1)&1)-.5,((i>>2)&1)-.5))
 const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
 let scale
 resize=()=>{scale=Math.min(1.5,devicePixelRatio);canvas.width=W*scale;canvas.height=H*scale;c.scale(scale,scale)}
 render=(t,line)=>{
 if(loaded){c.drawImage(img,0,0,img.width,img.height*.547,0,0,W,line*H);c.drawImage(img,0,img.height*.547,img.width,img.height*.32,0,line*H-1,W,H*(1-line)+1)}
 const items=[],view=cam.matrixWorldInverse.elements
 for(let p of parts)if(t>=p.start&&t<p.end){
 let m=p.m,v=p.motion?.v,x=m[12]+(v?v[0]:0),y=m[13]+(v?v[1]:0),z=m[14]+(v?v[2]:0)
 let depth=-(view[2]*x+view[6]*y+view[10]*z+view[14])
 if(depth<1)continue
 items.push({p,x,y,z,depth})
 }
 const matrix=new T.Matrix4(),pv=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 for(let {p,x,y,z,depth} of items.sort((a,b)=>b.depth-a.depth)){
 matrix.fromArray(p.m).setPosition(x,y,z).premultiply(pv)
 let pts=cube.map(v=>{let q=v.clone().applyMatrix4(matrix);return [(1+q.x)*W/2,(1-q.y)*H/2]})
 if(pts.every(a=>a[0]<0)||pts.every(a=>a[0]>W))continue
 let fog=1-Math.exp(-depth*depth*1.5e-7)
 for(let [i,f] of faces.entries()){
 let [a,b,d,e]=f.map(j=>pts[j]);if((b[0]-a[0])*(d[1]-a[1])<(b[1]-a[1])*(d[0]-a[0]))continue
 let shade=[.65,1.1,.6,1.19,1,.75][i]
 c.fillStyle='rgb('+[16,8,0].map((s,l)=>Math.round(mix(((p.c>>s)&255)*shade,180-l*8,fog))).join(',')+')'
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.closePath();c.fill()
 }
 }
 }
}
let gl=canvas.getContext('webgl2',{antialias:true})
if(gl)webgl(gl);else software()
world.append(canvas)
function dimensions(t){
 let svg=''
 function rule(a,b,str,vertical=false){
 let [x,y]=a,[X,Y]=b
 if([x,X].some(v=>v<15||v>W-15)||Math.min(y,Y)<28||Math.max(y,Y)>H-50)return
 let w=str.length*7.6+24,tx=Math.min(W-w/2-5,Math.max(w/2+5,(x+X)/2)),ty=(y+Y)/2
 let ticks=vertical?'m-7 0h14':'m0 -7v14'
 svg+='<path d="M'+x+' '+y+'L'+X+' '+Y+'M'+x+' '+y+ticks+'M'+X+' '+Y+ticks+'" stroke="#fff2da" stroke-width="1.4"/><g transform="translate('+tx+' '+ty+')"><rect x="'+(-w/2)+'" y="-15" width="'+w+'" height="30" rx="3" fill="#10232bee"/><text y="5" fill="#ffe5bd" text-anchor="middle" font-family="DM" font-size="14">'+str+'</text></g>'
 }
 const x=t>=10.2&&t<24.2?-1280:0
 let ht=x===0?15+212*progress(t,24.22,29.74):15+212*progress(t,10.2,17.87)
 if(t>=10.2&&(x!==0||t>=24.22))rule(project(x,0,58),project(x,ht,58),(ht>=227?746:Math.round(ht*3.284))+' ft',true)
 if(t<10.2)rule(project(0,16,25),project(335,16,25),'1,100 ft offshore')
 if(t>=29.74)rule(project(-1280,151),project(0,151),'4,200 ft span')
 if(!svg){let str=t<10.2?'South pier site · 1,100 ft offshore':t<33?'Tower design · 746 ft':t<41.55?'Main cable · 36⅜ in diameter':'Roadway · 62 ft wide'
 svg='<rect x="'+(W/2-127)+'" y="'+(H*.29-18)+'" width="254" height="30" rx="4" fill="#14272eeb"/><text x="50%" y="29%" fill="#ffe5bd" font-family="DM" font-size="14" text-anchor="middle">'+str+'</text>'}
 guides.innerHTML=svg
}
export function draw(t,mode,labels){
 const key=[t,mode,labels,innerWidth,innerHeight].join('/')
 if(last===key)return
 if(W!==innerWidth||H!==innerHeight){W=innerWidth;H=innerHeight;resize()}
 const [line,theta,x,d]=position(t,mode)
 for(let f of movers)f.v=f(t)
 render(t,line,theta,x,d)
 if(labels)dimensions(t);else if(guides.firstChild)guides.innerHTML=''
 last=key
}
