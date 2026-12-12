import * as T from '../../../engine/renderer/three.js'

// Separate faces into spatial patches, retaining smooth normals at panel edges.
export function surface(data){
 const count=new Uint32Array(data,0,1)[0], src=new Float32Array(data,4,count*4)
 const indices=new Uint32Array(data,4+count*16)
 const coords=new Float32Array(count*3)
 for(let i=0;i<count;i++) for(let k=0;k<3;k++)coords[i*3+k]=src[i*4+k]
 const base=new T.BufferGeometry()
 base.setAttribute('position',new T.BufferAttribute(coords,3))
 base.setIndex(new T.BufferAttribute(indices,1))
 base.computeVertexNormals()
 const geo=base.toNonIndexed(), xyz=geo.attributes.position.array
 const colors=new Float32Array(indices.length*3),panelData=new Float32Array(indices.length*3)
 for(let i=0;i<indices.length;i+=3){
   const j=i*3,x=(xyz[j]+xyz[j+3]+xyz[j+6])/3,y=(xyz[j+1]+xyz[j+4]+xyz[j+7])/3,z=(xyz[j+2]+xyz[j+5]+xyz[j+8])/3
   const ring=Math.floor(Math.max(0,y)/2),a=Math.atan2(x,z)
   const sector=Math.floor((a/Math.PI+1)*8)
   // Install the root of the tablet before its outer edge. Sweep each
   // course from the centre front so adjacent sections meet in sequence.
   const order=.004+.975*(ring+Math.min(.93,Math.abs(sector-7.5)/8))/24
   const piece=x< -3.35&&y>28?1:x>=-3.35&&y>28.8 && (x> -1.94||y>32)?2:0
   const tone=.958+.048*Math.sin(ring*372+sector*17)
   for(let k=0;k<3;k++){
     const c=src[indices[i+k]*4+3], b=(.16+.84*c)*tone
     colors.set([b,b,b],j+k*3)
     panelData.set([order,piece,a],j+k*3)
   }
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.setAttribute('panelData',new T.BufferAttribute(panelData,3))
 const values={skin:{value:1},part:{value:0},cut:{value:0}}
 const mat=new T.MeshStandardMaterial({vertexColors:true,color:0xd78854,roughness:.48,metalness:.51,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,values)
   s.vertexShader='attribute vec3 panelData; uniform float skin,part,cut; varying vec3 localP;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    localP=position;
    if(part>0.){
      if(abs(panelData.y-part)>.1) transformed=vec3(0.);
    } else {
      float lift=clamp((panelData.x-skin)/.003,0.,1.);
      transformed+=vec3(sin(panelData.z),.52,cos(panelData.z))*lift*.16;
      if(lift>=1. || (cut>0. && panelData.z>-.9 && panelData.z<1.25))transformed=vec3(0.);
    }`)
   s.fragmentShader='varying vec3 localP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float grain=fract(sin(dot(floor(localP*94.),vec3(42.2,91.5,7.1)))*154.13);
   // Hammered sheet with restrained variation along worked plates.
   float seam=abs(fract(localP.y*.5+.5)-.5);
   float rivets=abs(fract(atan(localP.x,localP.z)*35.)-.5);
   float joint=1.-smoothstep(.0015,.0025+fwidth(seam),seam);
   float oxid=.5+.5*sin(localP.y*3.+sin(localP.x*4.2)+localP.z*.93);
   diffuseColor.rgb*=(.89+.22*grain)*mix(vec3(.79,.74,.66),vec3(1.04,1.04,1.),oxid);
   diffuseColor.rgb*=1.-joint*.27+joint*.67*(1.-smoothstep(.05,.15,rivets));

   `)
 }
 const mesh=new T.Mesh(geo,mat)
 return {mesh,values}
}
