import * as T from '../../../engine/renderer/three.js'
import {parseRGBE} from '../../../engine/renderer/rgbe.js'
import {pictureShaders} from './light.js'

const root='empire-state/scan/'

// The top row of the 8 x 4 mip covers the first quarter of the panorama.
// Match its mean luminance to the original high-altitude upward ambient.
function skyMap({data,width,height}){
  const rgba=new Uint16Array(width*height*4)
  const up=new T.Vector3()
  const luminance=new T.Vector3(.2126,.7152,.0722)
  const pixel=new T.Vector3()
  let peak=0,longitude=0
  for(let p=0;p<width*height;p++){
    const i=p*3
    const l=pixel.fromArray(data,i).dot(luminance)
    if(l>peak){peak=l;longitude=(p%width+.5)/width}
    if(p<width*height/4)up.add(pixel)
    for(let c=0;c<3;c++)rgba[4*p+c]=T.DataUtils.toHalfFloat(Math.min(65504,data[i+c]))
    rgba[4*p+3]=0x3c00
  }
  up.divideScalar(width*height/4)
  const exposure=.637/up.dot(luminance)
  if(!Number.isFinite(exposure)||exposure<=0)throw Error('Invalid sky exposure')
  const map=new T.DataTexture(rgba,width,height,T.RGBAFormat,T.HalfFloatType)
  map.wrapS=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return {
    environmentMap:{value:map},sunLongitude:{value:longitude},
    skyExposure:{value:exposure},zenith:{value:up.multiplyScalar(exposure)},
    diffuseMip:{value:Math.max(0,Math.log2(width)-3)}
  }
}

async function sky(){
  const response=await fetch(root+'sky.hdr')
  if(!response.ok)throw Error('Missing scan sky')
  return skyMap(parseRGBE(await response.arrayBuffer()))
}

// Determine which image axis follows the boards from the lower average
// brightness change. Keep the normal map in the same UV basis as the colour.
function grainAlongV(image){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0,128,128)
  const {data}=ctx.getImageData(0,0,128,128)
  let dx=0,dy=0
  for(let y=1;y<128;y++)for(let x=1;x<128;x++){
    const i=(y*128+x)*4+1
    dx+=Math.abs(data[i]-data[i-4])
    dy+=Math.abs(data[i]-data[i-512])
  }
  return dy<dx
}

// Four channels per fabric keep the whole program below WebGL2's 16-sampler
// minimum. OpenGL tangent normals point outward, so Z can be reconstructed.
function fabricMap(maps,name,anisotropy){
  const image=channel=>maps[name+'_'+channel].value.image
  const {width,height}=image('color')
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.translate(0,height);ctx.scale(1,-1)
  function pixels(channel){
    ctx.drawImage(image(channel),0,0,width,height)
    return ctx.getImageData(0,0,width,height).data
  }
  const data=pixels('normal'),color=pixels('color'),arm=pixels('arm')
  for(let i=0;i<data.length;i+=4){
    data[i+2]=.2126*color[i]+.7152*color[i+1]+.0722*color[i+2]
    data[i+3]=arm[i+1]
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),width,height)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=anisotropy
  map.generateMipmaps=map.needsUpdate=true
  return {value:map}
}

// Match only the shared shapes used by crew.js and highsteel.js. The studies
// also use steel-tagged rods for necks and steel-tagged boxes for suspenders.
const wardrobe={
  declarations:`
attribute float garment;
attribute vec3 pattern;
varying vec3 weave;
flat out int outfit;
bool sizeIs(vec3 mm,vec3 expected){
 return all(lessThan(abs(mm-expected),vec3(.1)));
}
int clothing(vec3 mm){
 if(garment>=0.)return int(garment);
 ivec3 rgb=ivec3(round(paint.rgb*255.));
 int tint=rgb.r*65536+rgb.g*256+rgb.b;
 if(garment==-1.&&paint.w==0.){
   if(sizeIs(mm,vec3(199,196,199))||sizeIs(mm,vec3(191))||
      sizeIs(mm,vec3(179,25,180))||sizeIs(mm,vec3(181,16,195))||
      sizeIs(mm,vec3(22,16,22)))return 1; // shoulders and cap details
   if(sizeIs(mm,vec3(301,330,393))||sizeIs(mm,vec3(298,280,383))||
      sizeIs(mm,vec3(206,205,205))||sizeIs(mm,vec3(202)))return 2;
   if(tint==0x4a3527||tint==0x986739||tint==0x815337||
      sizeIs(mm,vec3(341,47,149))||sizeIs(mm,vec3(326,30,133)))return 3;
   if(tint==0xbd7953||tint==0x9d6240||tint==0xc29372||tint==0xcd895c||
      sizeIs(mm,vec3(45,68,35)))return 4;
 }
 if(garment==-2.){
   if(tint==0xcd895c)return 4;
   if(tint==0x795233||tint==0x512f22)return 3;
 }
 if(garment==-3.&&(tint==0x65422b||tint==0x512f22||tint==0x211b18||
    (tint==0x2c2825&&mm.x>=40.5&&mm.x<=42.5)))return 3;
 return 0;
}
`,
  mapping:`
 outfit=clothing(dim*1000.);
 weave=vec3(pattern.xy*(pattern.z<0.?dim.xz:vec2(length(dim.xz)*.70710678,dim.y)),abs(pattern.z));
 if(outfit>0&&garment<0.){
   // Three's spheres and cylinders already have a cut and polar UVs.
   weave=vec3(uv*vec2(1.5707963*(dim.x+dim.z),dim.y*(garment==-1.?1.5707963:1.)),1.);
   if(garment==-3.||(garment==-2.&&abs(normal.y)>.999))
     weave.xy=abs(normal.y)>.999?local.xz:(abs(normal.x)>.999?local.zy:local.xy);
 }
`
}

export async function scanMaterial(base,anisotropy){
  const tuning={
    ambientGain:{value:1},skySaturation:{value:.3},reflectionGain:{value:1},
    sunSpecularGain:{value:1},timberChroma:{value:.3},
    steelTile:{value:1.5},timberTile:{value:1.5},
    boardsPerTile:{value:9},boardTone:{value:.08},
    clothTile:{value:.35},denimTile:{value:.3},leatherTile:{value:.25},
    clothDetail:{value:1.5},clothNormal:{value:2},skinWrap:{value:.35},
    normalStrength:{value:1},detailContrast:{value:1.25}
  }
  const loader=new T.TextureLoader()
  async function maps(name){
    const entries=await Promise.all(['color','normal','arm'].map(async channel=>{
      const map=await loader.loadAsync(root+name+'-'+channel+'.jpg')
      map.wrapS=map.wrapT=T.RepeatWrapping
      map.generateMipmaps=true
      map.minFilter=T.LinearMipmapLinearFilter
      map.anisotropy=anisotropy
      return [name+'_'+channel,{value:map}]
    }))
    return Object.fromEntries(entries)
  }
  const fabric=async name=>fabricMap(await maps(name),name,anisotropy)
  const [steel,timber,light,clothMap,denimMap,leatherMap]=await Promise.all([
    maps('steel'),maps('timber'),sky(),fabric('cloth'),fabric('denim'),fabric('leather')
  ])
  const uniforms={...base.uniforms,...steel,...timber,...light,...tuning,clothMap,denimMap,leatherMap,
    verticalGrain:{value:grainAlongV(timber.timber_color.value.image)}}
  const material=new T.ShaderMaterial({defines:{SCAN:1},uniforms,
    ...pictureShaders(declarations,lighting,wardrobe)})
  material.defaultAttributeValues={...base.defaultAttributeValues,garment:[0],pattern:[0,0,0]}
  return {material,uniforms:tuning}
}

const declarations=`
#ifdef SCAN
varying mat3 basis;
varying vec3 weave;
flat in int outfit;
uniform sampler2D clothMap,denimMap,leatherMap;
uniform float clothTile,denimTile,leatherTile,clothDetail,clothNormal,skinWrap;
uniform sampler2D steel_color,steel_normal,steel_arm,timber_color,timber_normal,timber_arm;
uniform sampler2D environmentMap;
uniform vec3 zenith;
uniform bool verticalGrain;
uniform float sunLongitude,skyExposure,diffuseMip;
uniform float ambientGain,skySaturation,reflectionGain,sunSpecularGain,timberChroma;
uniform float steelTile,timberTile,normalStrength,detailContrast;
uniform float boardsPerTile,boardTone;
const vec3 weights=vec3(.2126,.7152,.0722);
const vec3 lowerAmbient=vec3(.294,.253,.235);
vec3 chroma(vec3 rgb){
 float l=dot(rgb,weights);
 return l>.00001?rgb/l:vec3(1.);
}
const float fadeStart=24.,fadeEnd=40.;
const float F0=.04;

float fresnel(float cosine){
 return F0+(1.-F0)*pow(1.-clamp(cosine,0.,1.),5.);
}
vec3 skyLight(vec3 d,float lod){
 // DataTexture row zero is the zenith. Rotate the panorama with today's sun.
 float az=dot(d.xz,d.xz)<1e-8?0.:atan(d.z,d.x);
 float u=sunLongitude+(az-atan(sun.z,sun.x))/6.2831853;
 float v=acos(clamp(d.y,-1.,1.))/3.14159265;
 return textureLod(environmentMap,vec2(u,v),lod).rgb*skyExposure;
}
float sunSpecular(vec3 n,vec3 view,float rough,float nl,float nv){
 vec3 h=normalize(view+sun);
 float nh=clamp(dot(n,h),0.,1.);
 float a=rough*rough,a2=a*a;
 float f=nh*nh*(a2-1.)+1.;
 float distribution=a2/(3.14159265*f*f);
 float k=(rough+1.)*(rough+1.)*.125;
 float visibility=.25/(mix(nv,1.,k)*mix(nl,1.,k));
 return distribution*visibility*fresnel(dot(view,h))*nl;
}

// Recover tangent directions from the actual mapped triangles, including
// mirrored limbs and the planar ends. Keep the original diffuse baseline.
vec3 dressed(vec3 base,vec3 paint,vec3 n,vec3 view,vec3 direct,float vis,float inc){
 vec2 st=weave.xy/(outfit==1?clothTile:outfit==2?denimTile:leatherTile);
 vec4 sampleMap;
 float mean;
 if(outfit==1){
   sampleMap=texture(clothMap,st);
   mean=textureLod(clothMap,vec2(.5),16.).b;
 }else if(outfit==2){
   sampleMap=texture(denimMap,st);
   mean=textureLod(denimMap,vec2(.5),16.).b;
 }else{
   sampleMap=texture(leatherMap,st);
   mean=textureLod(leatherMap,vec2(.5),16.).b;
 }
 vec3 dx=dFdx(point),dy=dFdy(point);
 vec2 du=dFdx(st),dv=dFdy(st);
 vec3 a=cross(dy,n),b=cross(n,dx);
 vec3 t=a*du.x+b*dv.x,h=a*du.y+b*dv.y;
 float scale=inversesqrt(max(1e-20,max(dot(t,t),dot(h,h))));
 vec2 xy=sampleMap.rg*2.-1.;
 float z=sqrt(max(.001,1.-dot(xy,xy)));
 vec3 bump=normalize(n*z+clothNormal*scale*(t*xy.x+h*xy.y));
 float nl=max(0.,dot(bump,sun));
 float contrast=max(0.,1.+clothDetail*(sampleMap.b/max(.001,mean)-1.));
 vec3 result=(base+paint*direct*(nl-inc)*vis)*contrast;
 float rough=sampleMap.a;
 if(outfit==3){
   float spec=sunSpecular(bump,view,max(.48,rough),nl,max(0.,dot(bump,view)));
   result+=direct*vis*min(.035,spec*.45)*sunSpecularGain;
 }else{
   // Broad, weak fibre sheen only.
   result+=paint*direct*vis*nl*(1.-rough)*.045*(1.-max(0.,dot(bump,view)));
 }
 return mix(base,result,smoothstep(0.,.65,weave.z));
}

uint boardHash(float across){
 // Each nominal interval contains one gap. Split there so the two
 // halves of the board straddling a tile edge share an integer index.
 const float gaps[9]=float[9](62.,172.,286.,403.,516.,631.,746.,861.,973.);
 float row=across*boardsPerTile;
 int index=int(floor(row));
 if(boardsPerTile==9.){
   float slot=mod(float(index),9.);
   float gap=(gaps[int(slot)]+.5)/1024.;
   if(slot+fract(row)>=gap*9.)index++;
 }
 // PCG hash of the full signed row, including the across-tile offset.
 uint state=uint(index)*747796405u+2891336453u;
 uint word=((state>>((state>>28u)+4u))^state)*277803737u;
 return (word>>22u)^word;
}

vec3 scanned(int kind,vec3 n,vec3 view,vec3 paint,vec3 ambient,vec3 direct,
             float vis,float ridge,float facing){
 // Project onto the dominant instance face. Choose the longer in-plane
 // dimension for the grain, including beams built along local Y.
 vec3 face=abs(n*basis);
 vec3 x=vec3(1,0,0),y=vec3(0,1,0),z=vec3(0,0,1);
 vec3 s=x,t=y;
 if(face.x>=max(face.y,face.z)){s=y;t=z;}
 else if(face.y>face.z){s=z;t=x;}
 bool steel=kind==3;
 if(!steel&&((dot(dim,s)>dot(dim,t))==verticalGrain)){
   vec3 tmp=s;s=t;t=tmp;
 }
 float tile=steel?steelTile:timberTile;
 vec2 st=vec2(dot(local,s),dot(local,t))/tile;
 vec3 texel,detail;
 vec2 arm;
 float tone=1.;
 float mean;
 // LOD 16 clamps to the 1x1 level (10 for 1024px), in the same
 // colour space as the filtered texel. Only timber borrows its hue.
 if(steel){
   mean=dot(textureLod(steel_color,vec2(.5),16.).rgb,weights);
   texel=texture(steel_color,st).rgb;
   detail=texture(steel_normal,st).xyz;
   arm=texture(steel_arm,st).rg;
 }else{
   vec2 dx=dFdx(st),dy=dFdy(st);
   uint bits=boardHash(verticalGrain?st.x:st.y);
   float shift=float(bits&65535u)/65536.;
   bool reverse=(bits&65536u)!=0u;
   tone+=boardTone*(2.*float(bits>>17u)/32767.-1.);
   int along=verticalGrain?1:0;
   st[along]=(reverse?-st[along]:st[along])+shift;
   mean=dot(textureLod(timber_color,vec2(.5),16.).rgb,weights);
   texel=textureGrad(timber_color,st,dx,dy).rgb;
   detail=textureGrad(timber_normal,st,dx,dy).xyz;
   arm=textureGrad(timber_arm,st,dx,dy).rg;
   if(reverse)detail[along]=1.-detail[along];
 }
 float ratio=dot(texel,weights)/max(.001,mean);
 vec3 tint=steel?paint:mix(paint,chroma(texel)*dot(paint,weights),timberChroma);
 float contrast=max(0.,mix(1.,ratio,detailContrast))*tone;
 detail=detail*2.-1.;
 n=normalize(n*detail.z+normalStrength*basis*(s*detail.x+t*detail.y));
 float rough=clamp(arm.g,.22,1.);
 float nl=max(0.,dot(n,sun)),nv=max(0.,dot(n,view));

 // Keep the face's original gradient, height and AO. The perturbed
 // direction supplies sky colour only, mirrored above the ground.
 vec3 d=vec3(n.x,abs(n.y),n.z);
 vec3 sky=mix(skyLight(d,diffuseMip),zenith,smoothstep(.924,1.,d.y));
 vec3 light=mix(ambient,chroma(sky)*dot(ambient,weights),skySaturation);
 vec3 sunlight=direct*nl*vis;
 // Equal-luminance colours can still change brightness when multiplied.
 // Anchor the lit result to the shaped paint before adding tile contrast.
 vec3 illumination=ambient*ambientGain+sunlight;
 vec3 diffuse=chroma(tint*(light*ambientGain+sunlight))
              *dot(paint*illumination,weights)*contrast;

 vec3 r=reflect(-view,n);
 vec3 env=mix(lowerAmbient,skyLight(r,rough*diffuseMip),smoothstep(-.2,0.,r.y));
 vec3 reflection=env*fresnel(nv)*arm.r;
 // Limit grazing reflections on paint so they don't wash out its colour.
 float limit=.08*dot(paint*(ambient+sunlight),weights)*contrast;
 reflection*=min(1.,limit/max(.00001,dot(reflection,weights)));
 float cap=2.*.27*.49*(.16*ridge+.42*pow(facing,27.)+.89*pow(facing,260.));
 vec3 highlight=min(direct*sunSpecular(n,view,rough,nl,nv)*sunSpecularGain,
                    vec3(1.,.878,.68)*cap)*vis;
 return diffuse+reflection*reflectionGain+highlight;
}
#endif
`

const lighting=`
#ifdef SCAN
 if(outfit>0&&distanceToEye<fadeEnd){
   float weight=1.-smoothstep(fadeStart,fadeEnd,distanceToEye);
   float visibility=inc>0.?vis:sunlit(n);
   vec3 key=direct*(1.-.52*twilight);
   // Shared straps and neck rods can carry the steel tag. Drop its grime
   // and sparkle before applying the worker's own colour.
   vec3 base=colorKind.rgb*(ambient*ao*(1.-.69*twilight)+key*inc*visibility);
   if(outfit==4){
     float wrap=max(0.,(dot(n,sun)+skinWrap)/(1.+skinWrap));
     base+=colorKind.rgb*key*visibility*(wrap-inc);
     base*=1.+vec3(.14,.015,-.075)*skinWrap*(1.-inc*visibility);
     c=mix(c,base,weight);
   }else{
     c=mix(c,dressed(base,colorKind.rgb,n,-ray,key,visibility,inc),weight);
   }
 }else if((kind==3||kind==10)&&distanceToEye<fadeEnd){
   float weight=1.-smoothstep(fadeStart,fadeEnd,distanceToEye);
   vec3 finish=scanned(kind,n,-ray,shapedPaint,ambient*ao*(1.-.69*twilight),
                       direct*(1.-.52*twilight),inc>0.?vis:sunlit(n),ridge,facing);
   c=mix(c,finish,weight);
 }
#endif
`
