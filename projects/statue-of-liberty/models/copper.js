import * as T from '../../../engine/renderer/three.js'

// Overlapping shallow blows on a repeating metre of stock. Store the
// slope, not baked lighting. Mip levels average the marks at yard scale.
function hammerMap(){
 const size=256,pixels=new Uint8Array(size*size*4)
 let seed=946
 const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 pixels.fill(128)
 for(let n=0;n<1150;n++){
   const cx=next()*size,cy=next()*size,r=4+next()*6,angle=next()*Math.PI
   const c=Math.cos(angle),s=Math.sin(angle),weight=.4+next()*.57
   const tilt=next()-.5
   for(let j=Math.floor(cy-r);j<=cy+r;j++)for(let i=Math.floor(cx-r);i<=cx+r;i++){
     const x=(i-cx)/r,y=(j-cy)/r,u=x*c+y*s,v=(y*c-x*s)*1.34
     const d=u*u+v*v
     if(d>=1)continue
     const k=4*((i&255)+size*(j&255)),a=weight*Math.min(1,(1-d)*4)
     pixels[k]+=a*(128+82*(x+tilt)-pixels[k])
     pixels[k+1]+=a*(128+92*y-pixels[k+1])
     pixels[k+2]+=a*(92+94*d-pixels[k+2])
   }
 }
 const map=new T.DataTexture(pixels,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

const blows=hammerMap()
export function workedCopper(shader,bench=false){
 shader.uniforms.blowMap={value:blows}
 shader.fragmentShader='uniform sampler2D blowMap;\n'+shader.fragmentShader.replace(
   '#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   vec2 stock=${bench?'sitePoint.xz':'q'};
   vec3 mark=texture2D(blowMap,stock).rgb-.5;
   vec3 tilt=mat3(viewMatrix)*${bench?'vec3(mark.x,0.,mark.y)':'vec3(mark.xy,dot(mark.xy,vec2(.51,.26)))'};
   normal=normalize(normal+.17*(tilt-dot(tilt,normal)*normal));
   roughnessFactor+=.085*mark.z;`)
}
