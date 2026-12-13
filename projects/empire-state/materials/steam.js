import * as T from '../../../engine/renderer/three.js'
import {rng} from '../research/survey.js'

// Thin, windblown plumes soften the rooftops. Billboards face the lens in
// view space and share the playback clock. They do not cast solid shadows.
export function steam(uniforms,chimneys){
  const random=rng(43)
  const geometry=new T.InstancedBufferGeometry(),plane=new T.PlaneGeometry(1,1)
  geometry.index=plane.index
  geometry.setAttribute('position',plane.attributes.position)
  const origins=[]
  for(const [x,y,z] of chimneys){
    const offset=random()
    for(let i=0;i<9;i++)origins.push(x,y,z,i/9+offset)
  }
  geometry.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(origins),4))
  geometry.instanceCount=origins.length/4
  const material=new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec4 origin;
      uniform float clock;
      varying vec2 st;
      varying float density,seed;
      void main(){
        float age=fract(origin.w+clock*.071);
        vec3 p=origin.xyz+vec3(-18.*age*age,13.*age+.5,6.*age+.5*sin(8.*age));
        vec4 center=viewMatrix*vec4(p,1.);
        float scale=1.9+age*16.;
        center.xy+=position.xy*scale;
        st=position.xy;seed=origin.w*165.;
        density=(1.-age)*.4*smoothstep(.0,.1,age)*(1.-smoothstep(440.,1460.,-center.z));
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float density,seed;
      uniform float clock,twilight;
      uniform sampler2D grain;
      void main(){
        vec2 uv=st+vec2(seed,clock*.022);
        float n=.6*texture2D(grain,uv*.014).r+.4*texture2D(grain,uv*.048).r;
        float cloud=(1.-smoothstep(.065,.485,length(st)+(n-.5)*.22))*n;
        gl_FragColor=vec4(mix(mix(vec3(.37,.34,.32),vec3(.89,.838,.78),fract(seed/165.)),vec3(.535,.499,.48),twilight),cloud*density);
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.layers.set(1)
  return mesh
}
