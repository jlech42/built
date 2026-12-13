import * as T from '../../../engine/renderer/three.js'
import {kit,group,both,seeded} from './fabrication.js'
import {passengerFerry} from '../models/ferry.js'
import {centre, north, seat, ferryAt} from './motion.js'

// Convert the surveyed model's south/up/west into this camera's east/up/south.
// Retain the full sampling grid on the headlands, thin the distant ridges.
function* headlands(buffer){
  const [w,h]=new Uint16Array(buffer,0,2), n=w*h
  const south=new Int16Array(buffer,4,w),west=new Int16Array(buffer,4+w*2,h)
  const off=4+2*(w+h)
  const heights=new Int16Array(buffer,off,n),ao=new Uint8Array(buffer,off+n*2,n)
  const columns=[],rows=[]
  for(let x=0;x<w;x+=south[x]<-3400||south[x]>-300?3:1)columns.push(x)
  for(let y=0;y<h;y+=Math.abs(west[y])>2200?3:1)rows.push(y)
  const stride=columns.length,count=stride*rows.length
  const pts=new Float32Array(count*3),light=new Float32Array(count),tris=new Uint32Array(count*6)
  // Accumulate the same area-weighted normals as computeVertexNormals,
  // one strip at a time so the full grid never blocks a playback frame.
  const normals=new Float32Array(count*3)
  const ab=new T.Vector3(),cb=new T.Vector3(),origin=new T.Vector3()
  let used=0
  function vertex(i){
    tris[used++]=i
    normals[3*i]+=cb.x
    normals[3*i+1]+=cb.y
    normals[3*i+2]+=cb.z
  }
  function face(a,b,c){
    origin.fromArray(pts,3*b)
    ab.fromArray(pts,3*a).sub(origin)
    cb.fromArray(pts,3*c).sub(origin).cross(ab)
    vertex(a);vertex(b);vertex(c)
  }
  for(let j=0;j<rows.length;j++){
   if(j%64===0)yield
   for(let i=0;i<stride;i++){
    const k=columns[i]+rows[j]*w
    const a=j*stride+i,b=a-1,c=b-stride,d=a-stride
    pts[3*a]=centre-west[rows[j]]
    pts[3*a+1]=heights[k]/32-seat
    pts[3*a+2]=south[columns[i]]
    light[a]=ao[k]/255
    if(i&&j&&Math.max(pts[a*3+1],pts[b*3+1],pts[c*3+1],pts[d*3+1])>-seat-.1){
      face(a,c,b);face(c,a,d)
    }
   }
  }
  yield
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pts,3))
  geo.setAttribute('cavity',new T.BufferAttribute(light,1))
  geo.setIndex(new T.BufferAttribute(tris.slice(0,used),1))
  geo.setAttribute('normal',new T.BufferAttribute(normals,3))
  geo.normalizeNormals()
  return geo
}

const vs=`
varying vec3 p;
varying vec3 slope;
attribute float cavity;
varying float occlusion;
void main(){
  p=position;
  slope=normal;
  occlusion=cavity;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const landscape=`
varying vec3 p;
varying vec3 slope;
varying float occlusion;
uniform vec3 sun;
uniform sampler2D rock,scrub,cliffs,swell;
uniform float datum;
float f(vec2 a){return texture2D(swell,a).b;}
void main(){
  float height=p.y+datum;
  if(height<0.)discard;
  vec3 n=normalize(slope);
  vec3 w=pow(abs(n),vec3(4.));
  w/=w.x+w.y+w.z;
  vec2 uv=p.xz;
  vec2 q=uv*.00025;
  float folds=f(q)+.45*f(uv*.002)+.18*f(uv*.01);
  vec3 crag=texture2D(rock,p.zy*.018).rgb*w.x+texture2D(rock,p.xz*.018).rgb*w.y+texture2D(rock,p.xy*.018).rgb*w.z;
  vec3 g=texture2D(scrub,p.xz*.009).rgb;
  vec3 stone=texture2D(cliffs,vec2(p.x-.55*p.z,p.y+.23*p.x)/117.).rgb;
  float fescue=smoothstep(.51,.97,n.y+.69*folds-.56)*smoothstep(7.,48.,height);
  vec3 heath=mix(vec3(.112,.145,.11),vec3(.46,.335,.194),smoothstep(.63,1.17,folds))*g.r*3.85;
  vec3 strata=mix(crag,stone,.72)*vec3(1.04,1.055,1.07);
  vec3 ground=mix(strata,heath,fescue);
  vec2 uv2=(p.xz*.7+vec2(1.,-.71)*p.y)/239.;
  float thicket=smoothstep(.45,.79,texture2D(scrub,uv2).g+.35*f(uv2*.051)+.24*f(p.xz*.00089));
  ground=mix(ground,vec3(.099,.126,.101)*(.6+f(uv2*.54)),thicket*smoothstep(.28,.89,n.y));
  ground*=.6+.69*f(uv2*.102);
  float light=max(dot(n,sun)+.26*(g.r-.32)+.19*(stone.r-.3),0.);
  float shadow=mix(.32,1.,smoothstep(.25,.71,f(uv*.00018+.035)+.24*f(uv*.0007)));
  vec3 rgb=ground*(vec3(.29,.32,.34)+vec3(1.24,1.051,.79)*light*shadow)*(.45+.55*occlusion);
  rgb*=mix(.49,1.,smoothstep(0.,23.,height));
  float rockShade=texture2D(cliffs,vec2(p.x-.36*p.z,.17*p.x+p.y+.33*p.z)/36.).g;
  rgb*=clamp(.63+1.59*rockShade,.57,1.41);
  gl_FragColor=vec4(rgb,1.);
}`

// The sky and the water are evaluated along the same view ray. Local choppy
// wave slopes and broad swell travel at separate speeds. No texture of a boat
// or of the bridge is present in the ocean.
const screen=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}
`
const sea=`
varying vec2 st;
uniform vec3 sun,boat;
uniform sampler2D clouds,swell,shore;
uniform float sec,datum;
uniform mat4 viewRay;
float f(vec2 a){return texture2D(swell,a).b;}
vec3 sky(vec3 r){
  vec2 uv=vec2(atan(r.z,r.x)*.159155+.833,.506+asin(clamp(r.y,0.,1.))*.299);
  vec3 tex=texture2D(clouds,uv+vec2(.000086*sec,0.)).rgb;
  tex=mix(tex,vec3(.34,.452,.55),smoothstep(.88,.998,r.y));
  float gray=dot(tex,vec3(.299,.587,.114));
  float sunSide=pow(max(dot(sun,r),0.),5.);
  vec3 color=mix(vec3(gray),tex,.41)*vec3(.86,.98,1.01)+.069;
  vec3 horizon=mix(vec3(.81,.838,.83),vec3(1.,.916,.75),sunSide);
  color=mix(horizon,color,smoothstep(0.,.225,r.y));
  color+=vec3(.36,.19,.101)*sunSide;
  return color;
}
float trail(vec2 p,float chop){
  vec2 q=p-boat.xz;
  q=mat2(.99014,-.14007,.14007,.99014)*q;
  float t=q.x+43.;
  if(t< -4.||t>540.)return 0.;
  float fade=(1.-smoothstep(54.,512.,t))*smoothstep(-4.,4.,t);
  float axis=abs(q.y+chop*min(8.,.03*abs(t)));
  float d=axis-9.-t*.202;
  float branch=exp(-abs(d)*.36)+.45*exp(-abs(d+7.)*.29)+.32*exp(-abs(d+12.)*.27);
  float core=exp(-axis*.038)*(1.-smoothstep(0.,280.,t))*smoothstep(59.,91.,t);
  float bow=exp(-.49*abs(length(vec2((t-19.)*.62,axis))-12.))*(1.-smoothstep(19.,53.,t));
  return fade*(1.58*branch+2.3*core+1.65*bow);
}
void main(){
  vec3 ray=normalize((viewRay*vec4(st*2.-1.,.5,1.)).xyz);
  if(ray.y>-.007){gl_FragColor=vec4(sky(ray),1.);return;}
  float distanceToSea=-(cameraPosition.y+datum)/ray.y;
  vec2 p=cameraPosition.xz+distanceToSea*ray.xz;
  vec2 uv=mat2(.48,.88,-.88,.48)*p;
  vec4 a=texture2D(swell,uv/327.+sec*vec2(.001,.0035))-.5;
  vec4 b=texture2D(swell,uv.yx/104.+sec*vec2(.006,-.004))-.5;
  vec4 c=texture2D(swell,uv/38.+sec*vec2(-.004,.012))-.5;
  vec4 d=texture2D(swell,p/17.+sec*vec2(.011,.024))-.5;
  vec4 e=texture2D(swell,uv/8.+sec*vec2(-.006,.027))-.5;
  float level=clamp(log2(distanceToSea/325.),0.,4.);
  vec4 wind=textureLod(swell,uv.yx/149.+vec2(sec*.007,.008*sec),level)-.5;
  vec4 chop=textureLod(swell,p/87.+vec2(-.003*sec,.015*sec),level+.56)-.5;
  vec2 slope=a.xy*.34+b.yx*.49+c.xy*.54+d.xy*.28+e.xy*.23+wind.xy*.16+chop.yx*.174;
  float broad=f(uv*.00026)+f(p*.0007)*.54-.78;
  float current=f(vec2(p.x+.6*p.y+a.z*43.,p.y*.42)*.00043);
  slope*=.78+current*.59;
  vec3 N=normalize(vec3(slope.x,1.,slope.y));
  vec3 R=reflect(ray,N);
  float face=clamp(-dot(ray,N),0.,1.);
  float graze=pow(1.-face,4.);
  vec3 water=mix(vec3(.067,.175,.175),vec3(.165,.321,.339),.51+broad*.72+a.z*.29);
  water*=.77+.41*current+.71*(a.z*.32+b.z*.3+c.z*.41);
  float light=max(0.,dot(N,sun));
  float flash=max(dot(R,normalize(vec3(.529,.236,-.91))),0.);
  vec3 air=mix(vec3(.47,.54,.535),vec3(.19,.35,.42),smoothstep(.1,.68,R.y));
  float ripple=max(0.,slope.x*.7-slope.y*.35);
  float shadow=1.-.20*smoothstep(.55,.88,f(p*.00021+vec2(.1,.05))+.16*b.z);
  float reflectance=.094+.48*graze;
  water=mix(water*(.74+light*.94),air,reflectance);
  water*=shadow;
  vec2 offset=p-boat.xz;
  float hull=1.-smoothstep(0.,9.,max(abs(offset.x)-42.,abs(offset.y-.141*offset.x)-14.+slope.x*18.));
  water*=1.-.52*hull;
  vec3 glint=vec3(1.,.841,.589);
  float ridge=b.a+.69*c.a+.55*a.a+.41*d.a;
  float cloudShadow=smoothstep(.03,.315,broad+.39*wind.b);
  water*=.94+.18*cloudShadow;
  float caps=smoothstep(.17,.47,ridge+.16*broad+.91*wind.a+.47*chop.x+.07*(current-.52));
  float wake=trail(p,a.z+b.z);
  vec2 s=(vec2(p.y,-16.383-p.x)+vec2(2140.,1200.))/vec2(3000.,2400.);
  float edge=texture2D(shore,clamp(s,.001,.999)).r;
  float beach=clamp(.85-(edge-.25)*4.4+b.z+a.z*.64,0.,1.)*step(.001,min(s.x,s.y))*step(max(s.x,s.y),.999);
  float shoreWash=(1.-smoothstep(0.,.21,abs(edge-.264)))*step(.002,min(s.x,s.y))*step(max(s.x,s.y),.998);
  float foam=shoreWash*(.24+.21*wind.z)+caps*.64+(wake+beach)*smoothstep(.13,1.35,.75+ridge+b.b+.6*c.y+d.z);
  water=mix(water,vec3(.84,.895,.855),clamp(foam,0.,1.));
  float streak=pow(flash,45.)*.105+pow(flash,260.)*.465+pow(flash,1350.)*1.25;
  water+=glint*(streak+.29*smoothstep(.19,.37,ripple)*smoothstep(.16,.68,flash))*shadow;
  float farTower=1.-smoothstep(.2,1.,abs(abs(p.x+16.38+wind.b*12.+slope.x*16.)-13.716)*.127);
  float smear=farTower*smoothstep(-1280.,-1180.,p.y)*(1.-smoothstep(-1170.,-900.,p.y));
  water=mix(water,vec3(.213,.119,.097),smear*clamp(.24-2.*slope.x,0.,.67));
  water=mix(water,sky(ray),smoothstep(6400.,16200.,distanceToSea));
  gl_FragColor=vec4(water,1.);
}`

// The photographic archive is for comparison only. Terrain, sky, vessels and
// atmosphere move with the camera and time. The density field is deterministic.
function noiseVolume(){
  const n=64, data=new Uint8Array(n**3),random=seeded(1935)
  for(let i=0;i<data.length;i++)data[i]=random()*256
  const texture=new T.Data3DTexture(data,n,n,n)
  texture.format=T.RedFormat
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping
  texture.needsUpdate=true
  return texture
}

const fog=`
precision highp sampler3D;
varying vec2 st;
uniform sampler2D depth;
uniform sampler3D noiseTex;
uniform mat4 viewRay;
uniform vec3 eye,sun;
uniform float datum,sec,zNear,zFar;
float noiseAt(vec3 v){return texture(noiseTex,v).r-.5;}
float bank(vec3 p){
  float elevation=p.y+datum;
  vec3 uv=(p-vec3(sec*3.,0.,sec*.68))*vec3(.000092,.000135,.000064);
  float billow=noiseAt(uv)+noiseAt(uv*2.45)*.52+noiseAt(uv*6.46)*.24;
  float high=156.+billow*171.+39.*sin(.003*p.x-.0025*p.z);
  float field=.82-abs(elevation-high)/66.+1.49*billow;
  field+=noiseAt(uv*13.4)*.125+noiseAt(uv*31.)*.086;
  float base=smoothstep(.01,1.36,field)*smoothstep(19.,90.,elevation);
  float tendril=1.-abs(elevation-69.-56.*billow-18.*sin(p.x*.006))/24.;
  return base+smoothstep(.06,1.38,tendril+.94*billow)*.87;
}
void main(){
  vec3 d=(viewRay*vec4(st*2.-1.,.5,1.)).xyz;
  vec3 dir=normalize(d);
  float depthValue=texture2D(depth,st).r;
  float end=zNear*zFar/(zFar-(zFar-zNear)*depthValue)*length(d);
  if(dir.y<-.001)end=min(end,-(eye.y+datum)/dir.y);
  float start=790.;
  float stride=(min(end,4400.)-start)/36.;
  if(stride<=0.||abs(dir.y)>.365){gl_FragColor=vec4(0.);return;}
  vec3 ray=eye+dir*(start+stride*.5);
  vec4 color=vec4(0.);
  for(int i=0;i<36;i++){
    float h=ray.y+datum;
    if(h>=18.&&h<385.){
      float amount=bank(ray)*smoothstep(1150.,2070.,length(ray-eye));
      float alpha=1.-exp(-.0073*amount*stride);
      float lit=clamp((h-33.)/194.+.42*noiseAt(ray*.00013),0.,1.);
      vec3 shade=mix(vec3(.413,.453,.51),vec3(1.,.918,.803),lit);
      color+=(1.-color.a)*vec4(shade*alpha,alpha);
    }
    ray+=dir*stride;
  }
  gl_FragColor=color;
}`
export function fullPass(uniforms,fragmentShader){
  const material=new T.ShaderMaterial({uniforms,vertexShader:screen,fragmentShader,depthWrite:false,depthTest:false})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material)
  quad.frustumCulled=false
  return quad
}
export async function loadBay(){
  const loader=new T.TextureLoader()
  async function texture(name) {
    const t=await loader.loadAsync('bay/'+name+'.webp')
    t.wrapS=t.wrapT=T.RepeatWrapping
    return t
  }
  async function binary(name) {
    const r=await fetch('bay/'+name+'.bin')
    if(!r.ok)throw Error('Missing terrain file '+name)
    return r.arrayBuffer()
  }
  const maps=await Promise.all([binary('ridges'),binary('swell'),binary('shore'),
    ...['clouds','scrub','outcrop','bluff'].map(texture)])
  return bay(...maps)
}

// The embedded shot gets the main scene's decoded data synchronously.
export function* bay(dem,wave,shore,clouds,scrub,rock,cliffs){
  const scene=new T.Scene()
  function data(array,w,h,format,repeat){
    const t=new T.DataTexture(new Uint8Array(array),w,h,format)
    t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
    t.generateMipmaps=true;t.needsUpdate=true
    return t
  }
  const sun=new T.Vector3(.94,.413,.164).normalize()
  const u={viewRay:{value:new T.Matrix4()},sec:{value:0},datum:{value:seat},
    sun:{value:sun},boat:{value:new T.Vector3()},clouds:{value:clouds},scrub:{value:scrub},
    rock:{value:rock},cliffs:{value:cliffs},swell:{value:wave.isTexture?wave:data(wave,512,512,T.RGBAFormat,true)},
    shore:{value:shore.isTexture?shore:data(shore,1200,960,T.RedFormat,false)}}
  const sky=fullPass(u,sea)
  sky.renderOrder=-1000
  const land=yield* headlands(dem)
  scene.add(sky,new T.Mesh(land,new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:landscape})))
  yield
  const farCam=new T.PerspectiveCamera(35,1,30,26000)
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
  const fogTarget=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const mist=fullPass({...u,depth:{value:target.depthTexture},noiseTex:{value:noiseVolume()},
    eye:{value:farCam.position},zNear:{value:farCam.near},zFar:{value:farCam.far}},fog)
  const ship=shipping(scene,sun,u)
  return {sun,scene,water:target.texture,depth:target.depthTexture,mist:fogTarget.texture,
    dispose(){target.dispose();fogTarget.dispose()},
    resize(w,h){
      target.setSize(w,h)
      fogTarget.setSize(Math.ceil(w/3),Math.ceil(h/3))
    },
    render(r,cam,t){
      farCam.position.copy(cam.position)
      farCam.quaternion.copy(cam.quaternion)
      farCam.fov=cam.fov;farCam.aspect=cam.aspect
      farCam.view=cam.view
      farCam.updateProjectionMatrix()
      farCam.updateMatrixWorld()
      u.viewRay.value.copy(farCam.matrixWorld).setPosition(0,0,0).multiply(farCam.projectionMatrixInverse)
      u.boat.value.fromArray(ferryAt(t))
      ship.position.copy(u.boat.value)
      u.sec.value=t
      r.setRenderTarget(target);r.render(scene,farCam)
      r.setRenderTarget(fogTarget);r.render(mist,farCam)
    }}
}

function shipping(scene,sun,shared){
  const ship=group(scene), paint=new T.MeshLambertMaterial()
  paint.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',
      'gl_FragColor.rgb = pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.4545));')
  }
  const materials={metal:paint,wire:paint,timber:paint}
  const k=kit(ship,materials)
  const shipRig={...k,steam:[],near(){},person(x,y,z){k.box(0x493b2f,x,y+.86,z,.42,1.72,.38)},beam:(color,...a)=>k.bar(color,a.slice(0,3),a.slice(3,6),a[6],a[7]),
    line:(color,...a)=>k.rope(a.slice(0,3),a.slice(3,6),a[6],color),
    pipe:(c,x,y,z,w,h,d=w,shape)=>k.part('metal',shape==='bow'?'bow':'drum',c,x,y,z,w,h,d),
    ball:(c,x,y,z,w,h,d)=>k.part('metal','dot',c,x,y,z,w,h,d)}
  passengerFerry(shipRig,null,0,38,-1,0)
  k.finish(false)
  ship.rotation.y=Math.PI-.141
  // Diffuse exhaust from the moving steamer. A sheared top edge follows the
  // prevailing wind and an advected noise field breaks up the plume.
  const plume=new T.Mesh(new T.PlaneGeometry(81,42),new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{sec:shared.sec,swell:shared.swell},
    vertexShader:`
      varying vec2 tex;
      void main(){
        tex=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 tex;
      uniform sampler2D swell;
      uniform float sec;
      void main(){
        float x=1.-tex.x;
        float h=tex.y-.025-.55*sqrt(max(.001,x));
        vec2 p=vec2(x-.11*sec,tex.y-.027*sec);
        float n=texture2D(swell,p*.159).b+.58*texture2D(swell,p*.448).b;
        float w=.036+.228*x;
        float fog=exp(-pow(abs(h+(n-.8)*w*.9)/w,2.))*(1.-smoothstep(.04,.96,x));
        gl_FragColor=vec4(.09,.093,.095,clamp(fog*n*.73,0.,1.));
      }`
  }))
  plume.position.set(-35,39,0)
  ship.add(plume)
  const b=kit(scene,materials)
  for(let s of both){
    const x=centre+13.716*s
    for(let [lo,hi,w] of [[1,72,9.74],[72,117,7.58],[117,157,7.5],[157,191,6.5],[191,219,5.44],[219,230,4.31]]){
      b.box(0xa54325,x,(lo+hi)/2-seat,north,w,hi-lo,1.5*w)
      b.box(0x943820,x,(lo+hi)/2-seat,north,w*.58,hi-lo,w*1.78)
    }
    b.box(0xa28b75,x,7-seat,north,15,14,24)
    for(let y of [34.7,59.3])b.bar(0x953a23,[centre-11,y-10.67*s-seat,north],[centre+11,y+10.67*s-seat,north],3.9,2.5)
  }
  for(let y of [22,47,71,116,156,190,219])b.box(0xb44928,centre,y-seat,north,23.5,3.7,5.1)
  b.box(0x948478,centre,2-seat,north,48,6,30)
  // The first tower is complete. Small trestles and access staging remain.
  for(let i=0;i<22;i++){
    b.box(0x5f4939,centre-26,3-seat,north-5.6*i,4,.61,5.73)
    for(let s of both)b.box(0x4f3c2c,centre-26+s*1.6,1.4-seat,north-5.6*i,.38,3.4,.38)
  }
  for(let s of both){
    const x=centre+s*13.716
    b.box(0x6e4f36,x,224-seat,north,13.7,.67,11)
    for(let d of both){
      b.box(0x5b4036,x+4.7*d,226-seat,north,.49,12.81,.55)
      b.rope([x+4.7*d,230-seat,north],[x+6.8*d,159-seat,north+5],.112)
      b.rope([x+6.8*d,159-seat,north+5],[x+7.2*d,4-seat,north+7],.112)
    }
  }
  b.finish(false)
  const key=new T.DirectionalLight(0xffe4c4,3.15)
  key.position.copy(sun)
  scene.add(key,new T.HemisphereLight(0xddefff,0xe9bf99,1.44))
  return ship
}
