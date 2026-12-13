import {road,span,side,sides} from '../research/survey.js'
import {onScreen} from './timeline.js'
import {garage as fleet} from '../../../library/vehicles/cars.js'
import {coach} from './bodies.js'

const close=['limousine','sport','tudor']
export function garage(){
 const cars=fleet()
 for(const g of Object.values(cars)){
   g.computeBoundingBox()
   g.translate(0,-g.boundingBox.min.y,0)
 }
 return {...cars,...Object.fromEntries(close.map(name=>[name,coach(name)]))}
}

// May 28. Reserve the close coachwork for the cars that pass the camera.
// Every lane keeps its headway, with three streams each way as on the reel.
export function motorcade({phase,box}){
 const enamel=[0x191817,0x2d2f35,0x213536,0x2e2a26,0x343943,0x302e29,0x4e4e47,0x303637,0x182123,0x423f33,0x651f1a,0x574133,0x354944,0x857059,0xb2996c,0x682f25,0x867f71,0x161f1f]
 let seed=19370528
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const duration=onScreen(52.91)-onScreen(52.87)
 for(let sign of sides)for(let lane=0;lane<3;lane++){
   const runout=10.13*duration+5
   let start=-span-side+(sign===1?8:runout)+random()*14
   while(start<side-(sign===1?runout:9)){
     const x=start,z=sign*(1.52+lane*3.048)+.219*(random()-.5)
     const speed=9.872-.86*lane+.249*random()
     phase(52.87,100,t=>{
       const pos=x+(t-52.87)*duration/.04*speed*sign
       const tilt=Math.atan2(road(pos+.9)-road(pos-.9),1.8)
       return [pos,road(pos),z,1,tilt]
     })
     const style=random(),type=style<.27?0:style<.54?1:2
     const featured=sign===1?x> -12&&x<132:x>34&&x<228
     const shape=featured?close[type]:x< -192||x>231?'touring':['saloon','coupe','sedan'][type]
     const color=enamel[Math.floor(random()*enamel.length)]
     const s=.938+random()*.099,length=s*(.965+random()*.075)
     box(color,0,0,0,length,s,s,sign===1?0:Math.PI,'enamel',shape)
     if(featured){
       box(0,0,.012,0,length*6.03,1,s*2.93,0,'contact','footprint')
       for(const i of sides)for(const k of sides)
         box(0,i*1.445*length,.014,k*.812*s,.96,1,.585,0,'contact','footprint')
     }
     start+=8.43+random()**1.31*(x> -98&&x<202?6.88:14.19)
   }
 }
}

export function reflectPaint(shader){
 const attrs='varying float gloss;varying vec3 bodyPoint;\n'
 shader.vertexShader=attrs+'attribute vec4 fabric;attribute float trim;\n'+shader.vertexShader
   .replace('#include <color_vertex>',`
     #include <color_vertex>
     vColor.rgb=fabric.rgb*mix(vec3(1.),vColor.rgb,fabric.a);
     gloss=mod(trim,10.);
     bodyPoint=position;
   `)
   .replace('#include <begin_vertex>',`
     #include <begin_vertex>
     if(trim>9.){
       float angle=-instanceMatrix[3].x*sign(instanceMatrix[0].x)/(.376*length(instanceMatrix[0].xyz));
       vec2 hub=vec2(sign(position.x)*1.445,.376);
       float c=cos(angle),s=sin(angle);
       transformed.xy=hub+mat2(c,s,-s,c)*(position.xy-hub);
     }
   `)
 shader.fragmentShader=attrs+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=gloss<.5||gloss>4.5?.85:gloss<1.5?.31:gloss>3.5?.28:.165;
   `).replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     if(gloss>2.5&&gloss<3.5)metalnessFactor=.54;
   `).replace('#include <opaque_fragment>',`
     if(gloss>.5){
       vec3 eye=normalize(vViewPosition);
       vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
       float edge=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
       vec3 reflected=mix(vec3(.094,.078,.069),vec3(.74,.81,.945),smoothstep(-.05,.124,ray.y));
       reflected*=1.-.42*smoothstep(.16,.72,ray.y);
       // Trace the near tower and rows of hangers in the lacquer. Highlights
       // follow the car as it rolls past the same steel on every reverse seek.
       float alongSpan=-site.x/(abs(ray.x)<.001?.001:ray.x);
       if(alongSpan>0.){
         vec3 hit=site+alongSpan*ray;
         float upright=1.-smoothstep(2.,3.21,abs(abs(hit.z)-13.716));
         reflected=mix(reflected,vec3(.428,.091,.044),upright*smoothstep(72.,77.,hit.y)*(1.-smoothstep(221.,231.,hit.y)));
       }
       float across=(sign(ray.z)*13.716-site.z)/(abs(ray.z)<.001?.001:ray.z);
       if(across>0.&&across<96.){
         vec3 hit=site+across*ray;
         float rope=abs(fract(hit.x/15.24+.5)-.5);
         float tint=(1.-smoothstep(.003,.018,rope))*smoothstep(75.,79.,hit.y);
         reflected=mix(reflected,vec3(.192,.05,.027),.72*tint);
       }
       float amount=gloss<1.5?.062+.266*edge:gloss<2.5?.29+.37*edge:gloss<3.5?.69+.16*edge:gloss<4.5?.36:.052;
       if(gloss>3.5&&gloss<4.5){
         vec2 xy=vec2(abs(bodyPoint.z),bodyPoint.y)-(gloss>4.05?vec2(.645,1.041):vec2(.611,.96));
         float rim=smoothstep(.092,.12,length(xy));
         float reed=.05*sin(xy.x*382.)+.027*sin(xy.y*185.);
         outgoingLight=vec3(.768,.701,.512)*(.86-.49*rim+reed);
         outgoingLight+=vec3(.49,.46,.38)*exp(-dot(xy,xy)*1231.);
       }
       outgoingLight=mix(outgoingLight,reflected,amount);
     }
     #include <opaque_fragment>
   `)
}
