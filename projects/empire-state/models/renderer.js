import {eagle} from './ornament.js'
import {steam} from '../materials/steam.js'
import * as T from '../../../engine/renderer/three.js'
import {optics} from '../../../engine/renderer/optics.js'
import {vertexShader,fragmentShader,skyShader,transform} from '../materials/light.js'
import {stride} from './kit.js'
import {rng,during,clamp} from '../research/survey.js'
import {opening,end,clock,day} from '../construction/timeline.js'

function texture(){
  const random=rng(34)
  const field=new Uint8Array(256*256)
  for(let i=0;i<field.length;i++)field[i]=Math.floor(random()*256)
  const map=new T.DataTexture(field,256,256,T.RedFormat)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipMapLinearFilter
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=map.needsUpdate=true
  return map
}

// One orthographic sun camera follows the work. A separate depth render gives
// PCF shadows to both instanced city blocks and moving rigging.
export function renderer(canvas,gl,extra={},scan=false){
  const r=new T.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'high-performance'})
  const post=optics(r,{film:true})
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.65,31500)
  const light=new T.OrthographicCamera(-250,250,250,-250,.5,1600)
  const shadow=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)})
  const u={
    phase:{value:0},grain:{value:texture()},sun:{value:new T.Vector3()},lightProjection:{value:new T.Matrix4()},
    pixel:{value:.2},shade:{value:null},clock:{value:0},veil:{value:1},twilight:{value:0},opacityLight:{value:0}
  }
  const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u})
  const depth=new T.ShaderMaterial({
    vertexShader:transform+'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(place(),1.);}',
    fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false
  })
  for(const mat of [depth,material]){
    mat.defaultAttributeValues.fabric=[-1,0,0,0]
    mat.defaultAttributeValues.joint=[0,0]
    mat.defaultAttributeValues.trim=[0]
  }
  let variant,current=material,repaint
  if(scan){
    const redraw=()=>{if(!gl.isContextLost())repaint?.()}
    import('../materials/scan.js')
      .then(({scanMaterial})=>scanMaterial(material,r.capabilities.getMaxAnisotropy()))
      .then(({material:ready,uniforms})=>{
        variant=ready
        globalThis.__scan={uniforms,repaint:redraw}
        redraw()
      },()=>{/* Optional files unavailable. Keep the original material. */})
  }
  const sky=new T.Mesh(new T.SphereGeometry(15000,48,20),
    new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
      vertexShader:`varying vec3 ray; void main(){
       ray=position;
       gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,fragmentShader:skyShader}))
  sky.renderOrder=100; sky.frustumCulled=false
  scene.add(sky)
  const shapes={eagle:eagle(),flag:new T.BoxGeometry(1,1,1,36,6,1),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,10),
    cone:new T.CylinderGeometry(.001,.5,1,14),round:new T.SphereGeometry(.5,10,8),
    drum:new T.CylinderGeometry(.5,.5,1,48),...extra}
  if(scan){
    // Negative IDs mark shared primitives. Resolve their role per instance.
    const garments={shirt:1,sleeve:1,cap:1,trousers:2,glove:3,finger:3,palm:3,boot:3,
      face:4,forearm:4,round:-1,rod:-2,box:-3}
    for(const [name,id] of Object.entries(garments)){
      const shape=shapes[name]
      if(shape)shape.setAttribute('garment',new T.BufferAttribute(
        new Float32Array(shape.attributes.position.count).fill(id),1))
    }
  }
  function attach(stream,name,moving,order,cast){
    const g=new T.InstancedBufferGeometry()
    const shape=shapes[name]
    g.index=shape.index
    for(const key in shape.attributes)g.setAttribute(key,shape.attributes[key])
    if(shape.attributes.textile)g.setAttribute('fabric',shape.attributes.textile)
    const mesh=new T.Mesh(g,current)
    mesh.frustumCulled=false
    mesh.renderOrder=order
    if(!cast)mesh.layers.set(1)
    scene.add(mesh)
    let buf
    function bind(){
      if(buf)g.dispose()
      buf=new T.InstancedInterleavedBuffer(stream.data,stride)
      if(moving)buf.setUsage(T.DynamicDrawUsage)
      for(const [i,attr] of ['ix','iy','iz','paint','meta'].entries()){
        g.setAttribute(attr,new T.InterleavedBufferAttribute(buf,i===4?2:4,i*4))
      }
    }
    bind()
    return (count=stream.count)=>{
      if(buf.array!==stream.data)bind()
      mesh.visible=count>0
      g.instanceCount=count
      if(moving&&count){
        buf.clearUpdateRanges()
        buf.addUpdateRange(0,stride*count)
        buf.needsUpdate=true
      }
    }
  }
  camera.layers.enable(1)
  function add(batch,{moving=false,order=0,cast=true}={}){
    const draw={}
    return count=>{
      for(const [name,stream] of Object.entries(batch.streams)){
        if(!draw[name])draw[name]=attach(stream,name,moving,order,cast)
        draw[name](name==='box'?count:undefined)
      }
    }
  }
  let previous='',width=0,height=0
  function render(s,pose,survey=false,refresh=false){
    const t=s.t
    if(scan){
      repaint=()=>render(s,pose,survey)
      const lift=pose.close&&!pose.moment&&t>=day(726)&&t<day(727)
      const study=pose.moment==='iron'||pose.moment==='derrick'
      const next=variant&&(lift||study)?variant:material
      if(next!==current){
        for(const mesh of scene.children)if(mesh.material===current)mesh.material=next
        current=next
      }
    }
    const {eye,target,vertical,fx=.5,fy=.5}=pose
    camera.focus=Math.hypot(eye[0]-target[0],eye[1]-target[1],eye[2]-target[2])
    camera.fov=vertical
    camera.zoom=pose.zoom??1
    camera.position.fromArray(eye); camera.lookAt(...target)
    camera.setViewOffset(width,height,(.5-fx)*width,(.5-fy)*height,width,height)
    const lightDir=u.sun.value
    const seconds=clock.onScreen(t)
    const endLight=during(seconds,clock.duration-6,clock.duration)
    u.twilight.value=survey?0:endLight*.86
    u.opacityLight.value=survey?0:during(t,opening+.2,end-.06)
    u.veil.value=pose.moment==='icarus'?.42:pose.moment==='rest'?.75:survey?.72:1+.23*Math.sin(t*.053)-.24*endLight
    u.phase.value=u.clock.value=seconds
    // Slightly lower, warmer light as the weather changes.
    const azimuth=.43+.58*Math.sin(t*.022)
    lightDir.set(Math.cos(azimuth),.72+.33*Math.cos(t*.03)-.4*endLight,Math.sin(azimuth)).normalize()
    if(pose.sun)lightDir.fromArray(pose.sun).normalize()
    const key=[t,survey,pose.close,pose.moment].join('/')
    if(key!==previous||refresh){
      const range=pose.range??(pose.moment?5:pose.close?73:190)
      const at=new T.Vector3(...(pose.close?target:[0,Math.max(0,Math.min(190,s.steel*2.2+8)),0]))
      light.left=light.bottom=-range; light.right=light.top=range
      light.position.copy(at).addScaledVector(lightDir,800)
      light.lookAt(at);light.updateProjectionMatrix();light.updateMatrixWorld()
      u.lightProjection.value.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
      u.pixel.value=range/1024
      scene.overrideMaterial=depth; sky.visible=false
      r.setRenderTarget(shadow); r.render(scene,light)
      scene.overrideMaterial=null; sky.visible=true
      u.shade.value=shadow.depthTexture
      previous=key
    }
    // Stop down for the long views past the steel. The rivers and the
    // neighbouring towers are visual landmarks in Hine's compositions.
    post.capture(camera,survey,pose.moment==='icarus'?.28:pose.moment==='rest'?.35:1)
    r.render(scene,camera)
    post.show()
  }
  function resize(w,h,dpr=1){
    width=w;height=h
    const scale=clamp(dpr,.35,2)
    r.setSize(Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),false)
  }
  function chimneys(points){scene.add(steam(u,points))}
  return {chimneys,add,render,resize,camera,renderer:r}
}
