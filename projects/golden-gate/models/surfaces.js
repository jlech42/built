import * as T from '../../../engine/renderer/three.js'
import {reflectPaint} from '../construction/coachwork.js'
import {walking,contactShade} from '../construction/figures.js'

// A detail's scale is specific to its material. Work in metres on the
// original faces so seams, mill marks and fibres travel with a moving load.
const stock=/* glsl */`
 varying vec3 metric,sideNormal,extent;
`
const face=/* glsl */`
  vec3 n=abs(sideNormal);
  vec3 border=extent-abs(metric);
  vec2 sheet,edge;
  if(n.y>max(n.x,n.z)){sheet=metric.xz;edge=border.xz;}
  else if(n.x>n.z){sheet=metric.zy;edge=border.zy;}
  else {sheet=metric.xy;edge=border.xy;}
  float pitch=max(.0003,max(length(dFdx(sheet)),length(dFdy(sheet))));
  float lip=max(0.,min(edge.x,edge.y));
  float gate=1.-smoothstep(.012,.091,pitch);
  float seed=fract(dot(extent,vec3(12.913,17.918,4.712)));
  vec2 base=sheet+vec2(4.17,7.14)*seed;
  float bump=0.,glint=0.;
`
const plate=/* glsl */`
  // The plate edges have a narrow worn arris and a darker recessed return.
  vec3 scale=texture2D(steel,base*vec2(.41,.26)).rgb;
  float streak=texture2D(steel,base*vec2(2.71,.107)).b;
  float spot=texture2D(steel,base*vec2(1.91,2.81)).g;
  float oxide=texture2D(steel,base*.095).g;
  float wear=.18+.32*scale.g+.19*streak+.29*spot+.56*oxide;
  float pitting=smoothstep(.57,.87,1.-spot+.15*(1.-scale.b));
  float arris=1.-smoothstep(.001,.008+pitch,lip);
  float height=1.-smoothstep(.092,.32,pitch);
  float seam=0.,head=0.,rim=0.;
  if(min(extent.x+extent.z,extent.y)>.46&&n.y<.6){
    // Cell faces are 3½ ft wide. Filter both the seam and rounded heads as
    // they shrink to subpixel widths, leaving the mesh rivets for silhouettes.
    float dx=min(abs(fract(sheet.x/1.0668+.5)-.5)*1.0668,edge.x);
    float dy=min(abs(fract(sheet.y/4.35+.5)-.5)*4.35,edge.y);
    float line=min(dx,dy);
    seam=(1.-smoothstep(.003,.014+pitch,line))*height*min(1.,.028/pitch);
    vec2 pin=vec2(dx-.059,(fract(sheet.y/.1524)-.5)*.1524);
    float r=length(pin);
    head=(1.-smoothstep(.012,.026+pitch*.34,r))*gate;
    rim=(1.-smoothstep(.016,.046+pitch*.3,r))*gate;
    bump+=head*.009-seam*.0049;
  }
  float smoothEdge=arris*min(1.,.015/pitch);
  vec3 colour=diffuseColor.rgb*vec3(.899,.928,.978);
  colour*=clamp(wear,.44,1.35)*(.98+.33*f);
  colour*=1.-.31*seam-.41*rim+.71*head;
  colour*=1.-.29*exp(-lip*27.)*height;
  colour=mix(colour,vec3(.067,.045,.032),.38*pitting*gate);
  colour+=vec3(.147,.094,.061)*smoothEdge*(.27+spot);
  diffuseColor.rgb=colour;
  bump+=gate*(.0021*scale.g+.0012*streak+.00083*spot-.0011*pitting);
  glint=clamp((scale.g-.41)*.48+smoothEdge*.44+head*.18,-.21,.34);
`
// Millimetre-scale pigment and chips on the splice. Keep the steel
// relief shallow here so it does not compete with the actual rivet heads.
const railPaint=/* glsl */`
  vec2 plane=site.xy+vec2(.31,.18)*site.z;
  float pigment=texture2D(steel,plane*4.7).g;
  float tooth=texture2D(steel,plane*18.).b;
  float chips=smoothstep(.63,.77,pigment*.65+tooth*.52);
  diffuseColor.rgb*=.73+.35*pigment+.18*tooth;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.089,.046,.027),chips*.76);
  if(extent.x>.1){
    float dist=length(metric.xy-vec2(0.,.112));
    float scar=1.-smoothstep(.0003,.003,abs(dist-.017)+.008*(.53-tooth)+.006*(.49-pigment));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.138,.091),scar);
    chips=max(chips,scar);
  }else{
    // Darken the rolled heel where light is occluded by the plate.
    diffuseColor.rgb*=.51+.49*smoothstep(.06,.6,-sideNormal.z);
  }
  bump=.00018*tooth+.00023*pigment-.00019*chips;
  glint=.03+.09*pigment-.15*chips;
`
const timberFace=/* glsl */`
  // Run the grain down the timber, including tilted beams and catwalks.
  vec2 span=edge+abs(sheet);
  vec2 wood=span.x>span.y?base.yx:base;
  float saw=texture2D(timber,wood*vec2(1.24,.41)).r;
  float fibre=texture2D(timber,wood*vec2(3.43,.156)).g;
  float plank=field(wood*vec2(.57,.042));
  float scrape=(1.-smoothstep(.001,.009+pitch,lip))*gate;
  float bleaching=.26+.52*saw+.43*fibre+.36*plank+.195*seed;
  diffuseColor.rgb*=bleaching*(.74+.26*smoothstep(.1,.88,contact));
  diffuseColor.rgb+=vec3(.104,.078,.042)*scrape;
  bump=gate*(saw*.0031+fibre*.0018+plank*.0038-scrape*.002);
  glint=(fibre-.5)*.21;
`
const fresh=/* glsl */`
  float grain=texture2D(concrete,site.xz*.83).r;
  float strokes=field(site.xz*vec2(.31,3.7));
  float water=smoothstep(-extent.x,extent.x,metric.x);
  diffuseColor.rgb*=mix(1.02,.59,water)*(.71+.37*grain+.19*strokes);
  glint=.21*water;
  bump=.0012*grain+.00053*strokes;
`
const formed=/* glsl */`
  float wall=texture2D(concrete,uv*.14).r;
  float wash=texture2D(steel,uv*vec2(.148,.019)).g;
  float pores=texture2D(concrete,uv*.89).g;
  float waterline=smoothstep(.16,2.81,site.y+f*.55+wash*.3);
  float groove=0.,bolt=0.,pattern=0.;
  if(vN.y<.61){
    vec2 form=uv/vec2(2.4384,1.2192);
    float stain=field(uv*vec2(.047,.009))+.32*field(uv*vec2(.44,.026));
    vec2 edge=abs(fract(form+.5)-.5)*vec2(2.4384,1.2192);
    groove=(1.-smoothstep(.003,.02+pitch,min(edge.x,edge.y)))*min(1.,.032/pitch);
    vec2 inset=(fract(form*vec2(3.,2.))-.5)*vec2(.813,.61);
    bolt=(1.-smoothstep(.012,.026+pitch,length(inset)))*gate;
    float wood=texture2D(timber,uv*vec2(.112,1.74)).g;
    pattern=stain*.44+wood*.31-.156;
  }
  diffuseColor.rgb*=(.19+.94*wall+.24*wash+.29*pores+f*.35+pattern)*(.365+.635*waterline);
  diffuseColor.rgb*=1.-groove*.32-.48*bolt;
  bump=gate*(.0046*pores+.0135*wall+.005*pattern-.012*bolt)-groove*.009;
  glint=(1.-waterline)*.42+(wall-.5)*.16;
`
const rope=/* glsl */`
  float r=max(.002,extent.x);
  float arc=atan(metric.z,metric.x)*r;
  vec2 fibre=vec2(arc,metric.y)+seed;
  float twist=sin((arc+.34*fibre.y)*6.28318/max(.022,.3*r));
  float strand=sin((arc-.15*fibre.y)*6.28318/.014);
  float sheath=texture2D(steel,fibre*vec2(2.38,.23)).b;
  float show=1.-smoothstep(.004,.021,pitch);
  float lines=twist*gate*.071+strand*show*.15;
  diffuseColor.rgb*=.79+.48*sheath+lines;
  bump=gate*(lines*.0024+.001*sheath);
  glint=gate*(.37*lines+.11);
`
// Perturb the lit normal from screen-space height derivatives. For a
// subpixel triangle the bevel and plate heads should vanish without shimmer.
const relief=/* glsl */`
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 u=cross(dy,normal),v=cross(normal,dx);
  float det=dot(dx,u);
  vec3 tilt=sign(det)*(dFdx(bump)*u+dFdy(bump)*v);
  normal=normalize(max(1.e-12,abs(det))*normal-tilt);
`

export function surfaces(u,walk,air){
 const materials=new Map()
 function finish(kind){
   if(materials.has(kind))return materials.get(kind)
   if(kind==='contact'){
     const shade=contactShade()
     materials.set(kind,shade)
     return shade
   }
   const plastic=kind==='net'||kind==='manila'
   const stockFinish={railPaint,fresh,paint:plate,concrete:formed,deck:timberFace,cable:rope}[kind]
   const polished=kind==='machined'||kind==='gilt'
   const m=new T.MeshStandardMaterial({
     roughness:kind==='railPaint'?.48:kind==='fresh'?.39:polished?.29:kind==='paint'?.618:kind==='cable'?.536:.824,
     metalness:polished?.67:kind==='paint'?.12:kind==='cable'?.36:.022,
     transparent:plastic,depthWrite:!plastic,side:plastic?T.DoubleSide:T.FrontSide
   })
   m.customProgramCacheKey=()=>kind
   m.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,u)
     if(kind==='visitor')walking(shader,walk,true)
     if(kind==='enamel')reflectPaint(shader)
     const attrs=stockFinish?stock:''
     shader.vertexShader=attrs+'varying vec3 site; varying vec3 axis;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       site=(instanceMatrix*vec4(transformed,1.)).xyz;
       axis=normalize(mat3(instanceMatrix)*normal);
       ${stockFinish?`
       vec3 mag=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
       metric=position*mag;
       extent=.5*mag;
       sideNormal=normal;
       axis=normalize(mat3(instanceMatrix)*(normal/(mag*mag)));
       `:''}
     `)
     shader.fragmentShader=attrs+air+'\nvarying vec3 site;varying vec3 axis;uniform sampler2D steel,concrete,timber,outcrop,bluff;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 vN=abs(axis);
       vec2 uv=(vN.y>.66?site.xz:(vN.z>vN.x?site.xy:site.zy));
       float d=distance(cameraPosition,site);
       float f=field(uv*.023);
       float contact=smoothstep(-1.,3.3,site.y);
       diffuseColor.rgb*=mix(vec3(.43,.47,.48),vec3(1.),contact);
       ${stockFinish?face+stockFinish:kind==='brick'?`
       vec2 coursing=uv/vec2(.327,.087);
       coursing.x+=mod(floor(coursing.y),2.)*.5;
       float mortar=1.-smoothstep(.034,.11,min(fract(coursing.y),fract(coursing.x)*3.68));
       float age=texture2D(concrete,uv*.08).r;
       float bond=field(floor(coursing)/126.);
       float level=1.-smoothstep(35.,148.,d);
       diffuseColor.rgb*=.237+1.44*age+.32*f+(mortar*.44+bond*.21)*level;
       diffuseColor.rgb*=.727+.39*smoothstep(3.8,6.2,site.y);
       `:kind==='earth'?`
       diffuseColor.rgb*=.75+.44*texture2D(concrete,site.xz/17.).r+f*.35;
       `:kind==='leaf'?`
       diffuseColor.rgb*=.91+f*.56+.74*field(uv/19.);
       `:kind==='spoil'?`
       float mass=texture2D(outcrop,uv/1.71).g+.77*texture2D(bluff,uv/2.74).g;
       diffuseColor.rgb*=.22+mass*1.34+f*.604;
       `:kind==='rock'?`
       diffuseColor.rgb*=.41+texture2D(concrete,uv*.135).r+.54*f;
       `:kind==='manila'?`
       // Filter the six-inch squares into a stable veil at distance.
       vec2 cell=site.xz/.1524;
       vec2 footprint=max(fwidth(cell),vec2(.001));
       vec2 edge=abs(fract(cell+.5)-.5);
       vec2 cord=1.-smoothstep(vec2(.03125)-.5*footprint,vec2(.03125)+.5*footprint,edge);
       cord=mix(cord,vec2(.0625),smoothstep(vec2(.15),vec2(.78),footprint));
       // At shallow angles several courses occupy a pixel. Preserve
       // their silhouette against sky without a flickering screen pattern.
       vec3 sheetNormal=normalize(cross(dFdx(site),dFdy(site)));
       float grazing=1.-abs(dot(normalize(cameraPosition-site),sheetNormal));
       float veil=mix(.27,.53,grazing)*smoothstep(.12,.85,max(footprint.x,footprint.y));
       diffuseColor.a=mix(veil,1.,max(cord.x,cord.y));
       `:kind==='net'?`
       vec2 mesh=abs(fract(uv*3.3)-.5);
       diffuseColor.a=.18+.32*smoothstep(.35,.49,max(mesh.x,mesh.y))*(1.-smoothstep(45.,195.,d));
       `:`diffuseColor.rgb*=.96+.19*f;`}
     `).replace('#include <colorspace_fragment>',`
      vec3 stockLight=max(vec3(0.),gl_FragColor.rgb);
      // Keep texture in sunlit primer and pale concrete before adding air.
      vec3 dye=stockLight*(1.71*stockLight+.127)/(stockLight*(1.64*stockLight+.61)+.176);
      vec3 encoded=mix(pow(clamp(dye,0.,1.),vec3(.454545)),sRGBTransferOETF(gl_FragColor).rgb,survey);
      gl_FragColor.rgb=atmosphere(encoded,site);
     `)
     if(polished)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 bounced=reflect(-normalize(vViewPosition),normal);
       float height=dot(bounced,viewMatrix[1].xyz);
       float band=smoothstep(.032,.236,height)*(1.-smoothstep(.59,.86,height));
       float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
       vec3 env=vec3(.105,.093,.086)+vec3(.316,.352,.401)*smoothstep(.09,.167,height)+band*vec3(.57,.56,.56);
       outgoingLight+=diffuseColor.rgb*env+edge*vec3(.16,.136,.084);
       #include <opaque_fragment>
     `)
     if(stockFinish)shader.fragmentShader=shader.fragmentShader
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+relief)
       .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-glint,.28,.985);
       `)
   }
   materials.set(kind,m)
   return m
 }
 return finish
}
