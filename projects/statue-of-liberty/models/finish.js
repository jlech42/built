import * as T from '../../../engine/renderer/three.js'

// Three derives the filtered reflection cube from the panorama width. A
// thumbnail needs neither six 1024px faces nor a 1536px shadow pass per shot.
export function lightingSize(scene,sky,shadow,reflection){
 let smallSky
 return (width,height)=>{
   const small=width>0&&height>0&&width<=640&&height<=360
   if(small&&!smallSky){
     const image=document.createElement('canvas')
     image.width=1024;image.height=512
     image.getContext('2d').drawImage(sky.image,0,0,image.width,image.height)
     smallSky=new T.CanvasTexture(image,sky.mapping)
     smallSky.colorSpace=sky.colorSpace
   }
   scene.background=scene.environment=reflection.value=small?smallSky:sky
   const size=small?512:1536
   if(shadow.mapSize.x===size)return
   shadow.mapSize.setScalar(size)
   // Three allocates the target on the first shadow pass and reuses it.
   shadow.map?.dispose()
   shadow.map=null
 }
}

// World-scale aggregate, salt stains and weathering, including on instanced faces.
export function weather(mesh,map,scale=.24,strength=.6){
 const material=mesh.material
 material.customProgramCacheKey=()=>[scale,strength].join(':')
 material.onBeforeCompile=s=>{
   s.uniforms.grit={value:map}
   s.vertexShader='varying vec3 sitePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec4 point=vec4(position,1.);
     #ifdef USE_INSTANCING
     point=instanceMatrix*point;
     #endif
     sitePoint=point.xyz;`)
   s.fragmentShader='uniform sampler2D grit; varying vec3 sitePoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 q=sitePoint*${scale.toFixed(4)};
     vec3 weights=abs(cross(dFdx(sitePoint),dFdy(sitePoint)));
     weights/=max(.00000001,weights.x+weights.y+weights.z);
     vec3 pattern=texture2D(grit,q.yz).rgb*weights.x+texture2D(grit,q.xz).rgb*weights.y+texture2D(grit,q.xy).rgb*weights.z;
     diffuseColor.rgb*=clamp(1.+(pattern-.55)*${strength.toFixed(4)},vec3(.34),vec3(1.37));`)
 }
}

export function curtain(){
 const geo=new T.PlaneGeometry(5.75,6.1,84,52)
 const cloth=new T.MeshStandardMaterial({color:0x937654,roughness:.94,side:T.DoubleSide,vertexColors:true})
 const veil=new T.Mesh(geo,cloth)
 const flat=geo.attributes.position.clone(),pos=geo.attributes.position
 const colors=new T.BufferAttribute(new Float32Array(pos.count*3),3)
 geo.setAttribute('color',colors)
 veil.castShadow=veil.receiveShadow=true
 veil.frustumCulled=false
 const pigment=[0x1c365f,0xf5e5c7,0xb32a1c].map(c=>new T.Color(c))
 veil.drape=(s,base,time)=>{
   const flag=s.i===18,drop=flag?(1-s.veil)**2:0
   veil.visible=s.veil>0
   if(!veil.visible)return
   veil.position.set(.27+drop,base+30.62-drop*8,1.74+3.1*drop)
   cloth.color.setHex(flag?0xffffff:0x92785f)
   for(let i=0;i<pos.count;i++){
     const x=flat.getX(i),y=flat.getY(i),free=1-flat.getY(i)/6.1
     const wave=.155*Math.sin(8*x+y*.6)+.077*Math.cos(15*x)+.14*Math.sin(y*2+time*2.7)
     const height=flag?y:3.05-(3.05-y)*s.veil
     pos.setXYZ(i,x*(1-y*.024)+.19*free*Math.cos(time*3+y*.5),
       height+.08*Math.cos(2*x)+drop*(x*.71+Math.cos(y*2+time*5)),
       wave*free-x*x*.185+drop*Math.sin(time*4+x+y)*.7)
     const c=pigment[x<-.96?0:x<.96?1:2]
     if(flag)colors.setXYZ(i,c.r,c.g,c.b)
     else colors.setXYZ(i,1,1,1)
   }
   colors.needsUpdate=pos.needsUpdate=true
   geo.computeVertexNormals()
 }
 return veil
}

export function shower(scene){
 const data=new Float32Array(1500*6)
 const g=new T.BufferGeometry(),attr=new T.BufferAttribute(data,3)
 g.setAttribute('position',attr)
 const m=new T.LineBasicMaterial({color:0xdfedfa,transparent:true,depthWrite:false,opacity:.16})
 const rain=new T.LineSegments(g,m)
 scene.add(rain);rain.frustumCulled=false
 return (camera,time,wet)=>{
   rain.visible=wet
   if(!wet)return
   rain.position.copy(camera.position);rain.quaternion.copy(camera.quaternion)
   for(let i=0;i<data.length;i+=6){
     const z=-2-11*(i*1.823%1),x=-10+20*((i*.853+time*.104)%1)
     const y=6-12*((i*.3991+time*(.93+.1*Math.sin(i)))%1)
     data.set([x,y,z,x+.024,y-.138,z],i)
   }
   attr.needsUpdate=true
 }
}
