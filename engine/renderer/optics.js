// The model, water and terrain all resolve into a single depth buffer.
// Small-scale contact shadows sit on top of the directional light's long shadows.
import * as T from './three.js'
// Opt in to a photographic finish with {film:true} and set cam.focus to
// the subject distance in scene units. Survey comparisons keep the deep lens.
export function optics(renderer,{film=false}={}){
 const rt=new T.WebGLRenderTarget(8,8,{
   samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
   generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter
 })
 // Release the old context's attachments before a later resize tries to
 // free them on a restored context. Three recreates them on the next bind.
 renderer.domElement.addEventListener('webglcontextlost',()=>rt.dispose())
 const u={picture:{value:rt.texture},depth:{value:rt.depthTexture},
   size:{value:new T.Vector2(8,8)},clip:{value:new T.Vector2()},focus:{value:1},plane:{value:1},aperture:{value:1},archive:{value:0}}
 const shader=new T.ShaderMaterial({uniforms:u,defines:film?{FILM:1}:{},depthWrite:false,depthTest:false,
   vertexShader:`varying vec2 st;
     void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
    varying vec2 st;
    uniform vec2 size,clip;
    uniform sampler2D picture,depth;
    uniform float focus,archive,plane,aperture;
    float distanceAt(vec2 p){
      float z=textureLod(depth,p,0.).r;
      return clip.x/(1.-z*(1.-clip.x/clip.y));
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
      #ifdef FILM
       // Resolve the small gaps around boots, rails and bolts as well
       // as the much larger cavities between girders on distant shots.
       radius=min(clamp(.034*size.y,18.,49.),(.13+min(9.,.056*d))/width);
      #endif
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
        #ifdef FILM
         float reach=clamp(d*.089,.31,14.);
         total+=occ*(1.-smoothstep(reach*.11,reach,l));
        #else
         total+=occ*(1.-smoothstep(1.6,10.7,l));
        #endif
        p=mat2(-.73737,.67549,-.67549,-.73737)*p;
      }
      float fade=1.-smoothstep(580.,2050.,d);
      #ifdef FILM
       return max(.55,1.-total*mix(.127,.081,smoothstep(1.,360.,d))*fade);
      #else
       return max(.45,1.-total*.089*fade);
      #endif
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
      #ifdef FILM
       if(archive<.5){
         float close=1.-smoothstep(9.,145.,plane);
         float blur=abs(1.-plane/max(z,.2));
         float coc=clamp(aperture*close*smoothstep(.14,1.06,blur)*size.y*.00275,0.,3.6);
         // Depth-limited defocus. A near wire should still read as a wire
         // when its projected width drops below a pixel against the bay.
         if(coc>.18){
           vec2 delta=vec2(coc,0.);
           vec3 gather=c*2.;
           float norm=2.;
           for(int i=0;i<8;i++){
             vec2 uv=st+delta/size;
             float test=distanceAt(uv);
             float w=1.-smoothstep(.06,.42,abs(z-test)/z);
             gather+=textureLod(picture,uv,.28).rgb*w;
             norm+=w;
             delta=mat2(.7071,.7071,-.7071,.7071)*delta;
           }
           c=mix(c,gather/norm,smoothstep(.18,.91,coc));
         }
         float clear=1.-smoothstep(.15,1.85,coc);
         c+=clear*((c-local)*.114+(c-soft)*.049);
         c*=occlusion;
         float glow=max(0.,luma(soft)-.74)*.155+max(0.,luma(haze)-.685)*.173;
         c+=vec3(1.,.903,.78)*glow;
         float l=luma(c);
         vec3 v=clamp(c,0.,1.);
         vec3 roll=v*v*(3.-2.*v);
         v=mix(v,roll,.254);
         v=mix(vec3(luma(v)),v,.862);
         v*=vec3(.988,1.006,1.012);
         v+=vec3(.014,.026,.046)*(1.-smoothstep(.05,.52,l));
         v+=vec3(.031,.011,-.014)*smoothstep(.36,.87,l);
         vec2 edge=(st-.5)*vec2(1.,.98);
         v*=1.-.324*dot(edge,edge);
         v+=grain*.021;
         gl_FragColor=vec4(v,1.);
         return;
       }
      #endif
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
   capture(cam,survey,aperture=1){
     u.aperture.value=aperture
     const size=renderer.getDrawingBufferSize(u.size.value)
     rt.setSize(size.x,size.y)
     u.clip.value.set(cam.near,cam.far)
     u.plane.value=cam.focus||1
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
