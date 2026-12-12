// The model, water and terrain all resolve into a single depth buffer.
// Small-scale contact shadows sit on top of the directional light's long shadows.
import * as T from './three.js'
export function optics(renderer){
 const rt=new T.WebGLRenderTarget(8,8,{
   samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
   generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
 })
 const u={picture:{value:rt.texture},depth:{value:rt.depthTexture},
   size:{value:new T.Vector2(8,8)},focus:{value:1},archive:{value:0}}
 const shader=new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
   vertexShader:`varying vec2 st;
     void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 st;
    uniform vec2 size;
    uniform sampler2D picture,depth;
    uniform float focus,archive;
    float distanceAt(vec2 p){
      float z=textureLod(depth,p,0.).r;
      return .65/(1.-z*(1.-.65/31500.));
    }
    float rand(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
    float component(vec2 u,float z){
      float a=distanceAt(st-u)-z,b=z-distanceAt(st+u);
      return abs(a)<abs(b)?a:b;
    }
    float contact(float d,float angle){
      if(d>2050.)return 1.;
      vec2 unit=1./size;
      float width=d/focus;
      float radius=min(29.,8.9/width);
      vec2 grad=vec2(component(vec2(unit.x,0.),d),component(vec2(0.,unit.y),d));
      vec3 n=normalize(vec3(-grad,width));
      vec2 p=vec2(cos(angle),sin(angle));
      float total=0.;
      for(int j=0;j<14;j++){
        float f=(float(j)+1.)/14.;
        vec2 delta=round(p*(1.+radius*f*f));
        float neighbor=distanceAt(st+delta*unit);
        vec3 r=vec3(width*delta,d-neighbor);
        float l=max(.001,length(r));
        float occ=max(0.,dot(n,r)/l-.129);
        total+=occ*(1.-smoothstep(1.6,10.7,l));
        p=mat2(-.73737,.67549,-.67549,-.73737)*p;
      }
      float fade=1.-smoothstep(580.,2050.,d);
      return max(.45,1.-total*.089*fade);
    }
    float luma(vec3 c){return dot(c,vec3(.27,.57,.16));}
    void main(){
      vec3 c=textureLod(picture,st,0.).rgb;
      float z=distanceAt(st);
      float noise=rand(gl_FragCoord.xy);
      float occlusion=contact(z,noise*6.283);
      vec3 local=textureLod(picture,st,1.).rgb;
      vec3 soft=textureLod(picture,st,3.).rgb;
      vec3 haze=textureLod(picture,st,5.).rgb;
      float grain=rand(gl_FragCoord.xy+vec2(14.3,4.8))-.5;
      c+=(c-local)*.164+(c-soft)*.038;
      c*=occlusion;
      float bloom=max(0.,luma(soft)-.724)*.21+max(0.,luma(haze)-.68)*.16;
      c+=bloom*vec3(1.,.836,.617);
      // Slightly cool shadows and warm sunlit highlights, with a softer rolloff
      // in the archive where matching the photograph takes priority.
      float lum=luma(c);
      vec3 tone=clamp(c,0.,1.);
      vec3 s=tone*tone*(3.-2.*tone);
      tone=mix(tone,s,.355-archive*.215);
      tone=mix(vec3(luma(tone)),tone,.943);
      tone+=vec3(.017,.028,.047)*(1.-smoothstep(.06,.421,lum));
      tone+=vec3(.044,.011,-.004)*smoothstep(.19,.817,lum);
      tone*=1.-.12*dot(st-.5,st-.5)*(1.-archive);
      tone+=grain*.018;
      gl_FragColor=vec4(tone,1.);
    }`})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 return {
   capture(cam,survey){
     const size=renderer.getDrawingBufferSize(u.size.value)
     rt.setSize(size.x,size.y)
     u.focus.value=cam.projectionMatrix.elements[5]*.5*size.y
     u.archive.value=survey?1:0
     renderer.setRenderTarget(rt);renderer.clear()
   },
   show(){
     renderer.setRenderTarget(null);renderer.clear()
     renderer.render(scene,camera)
   }
 }
}
