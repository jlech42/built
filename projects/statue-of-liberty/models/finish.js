import * as T from '../../../engine/renderer/three.js'
import {picks,usingDerrick} from '../construction/sequence.js'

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
 const geo=new T.PlaneGeometry(5.6,6.8,60,36),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i)
   pos.setXYZ(i,x*(1-y*.02),y+.12*Math.cos(2*x),.17*Math.sin(9*x+y*.6)+.08*Math.cos(15*x)-x*x*.22+.12*Math.sin(y*2))
 }
 geo.computeVertexNormals()
 const veil=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x89725c,roughness:1,side:T.DoubleSide}))
 veil.position.set(.22,31.1,3.22)
 return veil
}

export function rig(scene,figures){
 const group=new T.Group()
 scene.add(group)
 const wood=new T.MeshStandardMaterial({color:0x8b532f}),metal=new T.MeshStandardMaterial({color:0x352b23})
 function rod(a,b,r,mat=metal){
   const start=new T.Vector3(...a),v=new T.Vector3(...b).sub(start)
   const m=new T.Mesh(new T.CylinderGeometry(r,r,1,10),mat)
   m.position.copy(start.addScaledVector(v,.5));m.scale.y=v.length()
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   group.add(m);return m
 }
 rod([0,0,0],[0,11,0],.16,wood)
 rod([0,0,0],[0,7,10],.17,wood)
 for(const s of [-.14,.14]){
   rod([s,11,0],[s,7,10],.034)
   rod([0,11,0],[s*12,-3,-3],.033)
 }
 for(let i=0;i<9;i++)rod([0,i+.6,0],[0,i+.7,0],.185)
 const lines=[-.12,.12].map(x=>rod([x,7,10],[x,0,10],.032))
 const sling=new T.Group()
 group.add(sling)
 for(const x of [-1.15,1.15])sling.add(rod([x,.84,0],[0,2.22,0],.034))
 const plate=new T.Mesh(new T.CylinderGeometry(4,4,1.82,20,1,true,-.31,.62),new T.MeshStandardMaterial({color:0xd8864c,metalness:.54,side:T.DoubleSide}))
 plate.position.z=-3.81;sling.add(plate)
 sling.add(rod([-.21,2.2,0],[.21,2.2,0],.26))
 const team=new T.Group()
 const deck=new T.Mesh(new T.BoxGeometry(4,.18,2.4),wood)
 team.add(deck)
 for(let j=0;j<3;j++){
   const man=new T.Mesh(figures,new T.MeshStandardMaterial({vertexColors:true}))
   man.position.set(j*1.31-1.32,.1,.4-j%2)
   man.rotation.y=Math.PI*(.3+j*.19)
   team.add(man)
 }
 group.add(team)
 team.position.z=-.65
 return (s,base)=>{
   group.visible=usingDerrick(s)
   if(!group.visible)return
   const cycle=s.u*picks(s.i)
   const v=cycle%1,ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)))
   const lift=ease(v/.69),slew=ease((v-.54)/.46)
   const arm=Math.max(0,Math.min(1,(s.skin-.5)*3))
   group.position.set(-4.8*arm,base+Math.min(39,3+43*s.skin),arm*2)
   group.rotation.y=-.26+slew*.36
   const reach=10-4.8*slew,top=7+4*slew
   const length=top+3+(1-lift)*(6+Math.min(11,s.skin*22))
   sling.position.set(0,top-length-2.22,reach)
   sling.rotation.y=.1*Math.sin(v*7)
   for(const line of lines){line.scale.y=length;line.position.y=top-length/2;line.position.z=reach}
   const boom=group.children[1]
   const pitch=Math.atan2(top,reach)
   boom.rotation.x=Math.PI/2-pitch;boom.scale.y=Math.hypot(top,reach)
   boom.position.set(0,top/2,reach/2)
   for(const cable of [group.children[2],group.children[4]]){
     cable.position.set(cable.position.x,(11+top)/2,reach/2)
     cable.scale.y=Math.hypot(11-top,reach);cable.rotation.x=Math.atan2(reach,top-11)
   }
 }
}
