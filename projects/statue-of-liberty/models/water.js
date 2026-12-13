import * as T from '../../../engine/renderer/three.js'

export function ocean(sky){
 // Concentrate vertices at the ship. The harbour keeps the same horizon
 // and trades the long swells for wind ripples in the lee of the island.
 const geo=new T.PlaneGeometry(2,2,188,156),pos=geo.attributes.position
 const curve=x=>x*(94+1220*x**6)
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,curve(pos.getX(i)),0,-curve(pos.getY(i)))
 geo.computeBoundingSphere()
 const sea=new T.Mesh(geo,new T.ShaderMaterial({
   uniforms:{time:{value:0},sailing:{value:0},rain:{value:0},sunset:{value:sky}},
   vertexShader:`varying vec3 p;uniform float time,sailing;
   void main(){
     p=(modelMatrix*vec4(position,1.)).xyz;
     vec2 u=p.xz-vec2(time*4.,0.);
     float swell=.42*sin(dot(u,vec2(.23,.095)))+.225*sin(dot(u,vec2(.29,-.27))+time*1.6)+.14*cos(u.y*.55+u.x*.42);
     p.y+=swell*sailing+(1.-sailing)*(.096*sin(p.x*.16+p.z*.37-time*1.32)+.048*cos(p.x*.43-p.z*.14+time*1.54));
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec3 p;uniform float time,sailing,rain;uniform sampler2D sunset;
   float hash(vec2 p){
     vec3 t=fract(p.xyx*vec3(.139,.144,.103));t+=dot(t,t.yzx+31.32);return fract((t.x+t.y)*t.z);
   }
   float n(vec2 v){
     vec2 i=floor(v),q=fract(v),f=q*q*(3.-2.*q);
     return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
     vec3 v=normalize(cameraPosition-p);float d=distance(p,cameraPosition);
     vec2 q=(p.xz-vec2(time*sailing*4.,0.))*vec2(.44,1.14);
     vec2 chop=p.xz*vec2(.13,.53)+vec2(time*.13,-time*.45);
     float current=n(chop)+.43*n(chop*.245-time*.057);
     q+=(1.-sailing)*vec2(current,.49*current);
     float a=n(q+time*.36)*.62+n(q*.23-time*.19)*.38;
     float b=n(q*2.43-time*.56)*.21+a;
     vec3 N=normalize(cross(dFdx(p),dFdy(p)));
     N=normalize(N+vec3(a-.5,0.,b-.605)*.39);
     vec3 R=reflect(-v,N);
     vec2 uv=vec2(.5+atan(R.z,R.x)*.15915,.5+asin(clamp(R.y,0.,1.))*.3183);
     vec3 reflection=texture2D(sunset,uv).rgb;
     float fresnel=pow(1.-max(0.,dot(v,N)),3.);
     vec3 c=mix(vec3(.041,.123,.16),vec3(.25,.401,.43),b);
     c=mix(c,reflection,.1+.4*fresnel);
     float harbor=1.-sailing;
     c*=1.+harbor*(.35*(current-.71)-.14);
     float streak=smoothstep(.62,.93,b)*smoothstep(.43,.95,current);
     c+=harbor*streak*vec3(.19,.195,.18)*(1.-.5*rain);
     c*=1.-.48*harbor*(1.-smoothstep(.91,1.29,length((p.xz+vec2(4.,25.))/vec2(78.,92.))));
     float glint=pow(max(dot(R,normalize(vec3(.51,.21,-.93))),0.),140.);
     c+=vec3(1.,.79,.47)*glint*.87*(1.-rain);
     float wake=abs(abs(p.z)-min(5.,sqrt(max(0.,p.x+25.))*1.44)-max(0.,p.x+16.)*.166);
     float foam=smoothstep(.55,.85,b+smoothstep(.38,.86,p.y)*.22);
     float train=1.-smoothstep(0.,3.+max(0.,p.x)*.062,wake);
     float shadow=1.-smoothstep(0.,1.,length(vec2(p.x/28.,p.z/10.)));
     c*=1.-shadow*sailing*.81;
     c+=sailing*vec3(.73,.78,.79)*foam*(.32+train*smoothstep(-26.,-19.,p.x));
     c=mix(c,vec3(.31,.35,.36),rain*.32);
     gl_FragColor=vec4(mix(c,mix(vec3(.68,.67,.645),vec3(.59,.625,.64),rain),smoothstep(55.,620.-rain*230.,d)),1.);
   }`
 }))
 return sea
}
