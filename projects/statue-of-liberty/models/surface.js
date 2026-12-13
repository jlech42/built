import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {refine} from './ornament.js'
import {bays,splitBay} from './panels.js'

export function surface(data){
 const count=new Uint32Array(data,0,1)[0], src=new Float32Array(data,4,count*4)
 const indices=new Uint32Array(data,4+count*16)
 const coords=new Float32Array(count*3)
 for(let i=0;i<count;i++)coords.set(refine(src[i*4],src[i*4+1],src[i*4+2]),3*i)
 const base=new T.BufferGeometry()
 base.setAttribute('position',new T.BufferAttribute(coords,3))
 base.setIndex(new T.BufferAttribute(indices,1))
 base.computeVertexNormals()
 const normals=base.attributes.normal.array
 const points=Array.from({length:count},(_,i)=>[...coords.subarray(3*i,3*i+3),...normals.subarray(3*i,3*i+3),src[4*i+3]])
 const patches=bays.map(()=>[])
 const geo=new T.BufferGeometry()
 let used=0,capacity=indices.length
 const attrs={position:3,normal:3,color:3,panelData:4,edge:2}
 const buffers={}
 function allocate(){
   for(const [name,size] of Object.entries(attrs)){
     const array=new Float32Array(capacity*size)
     if(buffers[name])array.set(buffers[name])
     buffers[name]=array
   }
 }
 allocate()
 function triangle(a,b,c,id=-1){
   if(used+3>capacity){capacity+=12000;allocate()}
   const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3
   const angle=Math.atan2(x,z),row=Math.floor(y/1.65),sector=Math.floor(angle*3+row%2*.5)
   const order=Math.max(.001,(row+Math.abs(sector+.5)*.088)/28)
   // Separate the two left crown points from the adjacent forearm.
   const ray=y>32.2&&y<33.42&&z<-.73||y>33.8&&y<34.6&&x> -4.1&&z<.8
   const arm=x< -3.35&&y>28&&!ray
   const piece=arm?1:y>28.8&&(x> -1.94||y>32)?2:0
   const tone=.95+.06*Math.sin(row*372+sector*17)
   if(id>=0)patches[id].push([a,b,c])
   for(const p of [a,b,c]){
     const i=used++,ao=(.12+.88*p[6])*tone
     buffers.position.set([p[0],p[1],p[2]],3*i)
     buffers.normal.set([p[3],p[4],p[5]],3*i)
     buffers.color.set([ao,ao,ao],3*i)
     buffers.panelData.set([order,piece,angle,id],4*i)
     if(id>=0){
       const [cx,cy,w,h]=bays[id]
       buffers.edge.set([w/2-Math.abs(p[0]-cx),h/2-Math.abs(p[1]-cy-h/2)],i*2)
     }else buffers.edge.set([1,1],i*2)
   }
 }
 function fan(poly,id){
   for(let j=2;j<poly.length;j++)triangle(poly[0],poly[j-1],poly[j],id)
 }
 for(let i=0;i<indices.length;i+=3){
   const a=points[indices[i]],b=points[indices[i+1]],c=points[indices[i+2]]
   let split=false
   for(let j=0;j<bays.length;j++){
     const [x,y,w,h,z]=bays[j]
     if(Math.max(a[1],b[1],c[1])<y||Math.min(a[1],b[1],c[1])>y+h||
        Math.max(a[0],b[0],c[0])<x-w/2||Math.min(a[0],b[0],c[0])>x+w/2||Math.max(a[2],b[2],c[2])<z)continue
     const {inner,outside}=splitBay([a,b,c],bays[j])
     if(!inner.length)continue
     fan(inner,j)
     for(const poly of outside)fan(poly,-1)
     split=true;break
   }
   if(!split)triangle(a,b,c)
 }
 for(const [name,size] of Object.entries(attrs))geo.setAttribute(name,new T.BufferAttribute(buffers[name].subarray(0,used*size),size))
 // Locate both lifting dogs on the actual cut, even on the knuckles.
 const fittings=patches.map((triangles,id)=>{
   const [x,y,w,h]=bays[id]
   return [-1,1].map(side=>{
     const target=x+side*w*.34
     const candidates=triangles.flat().filter(p=>p[1]>y+h-.001)
     const score=p=>Math.abs(p[0]-target)-.06*p[2]
     return candidates.sort((a,b)=>score(a)-score(b))[0].slice(0,3)
   })
 })
 const values={ceiling:{value:50},course:{value:new T.Vector2(0,50)},fastened:{value:1},skin:{value:1},part:{value:0},cut:{value:0},bay:{value:-1},shift:{value:new T.Vector3()},assembled:{value:0},wet:{value:0}}
 const mat=new T.MeshStandardMaterial({vertexColors:true,color:0xcb7848,roughness:.48,metalness:.54,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,values)
   s.vertexShader=`attribute vec4 panelData; attribute vec2 edge;
   uniform float skin,part,cut,bay,assembled;
   uniform vec3 shift;
   varying float travelling; varying vec3 localP; varying vec2 lip;
   `+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;
    travelling=0.; localP=position; lip=edge;
    if(part>2.5){
      // Keep the draped upper torso for the fair. The loose yard head
      // still uses part 2. Trim through the shoulder below the raised arm.
      transformed=position;
    }else if(part>0.){
      if(abs(panelData.y-part)>.1)transformed=vec3(0.);
    }else{
      bool selected=assembled>0. && panelData.w>=0. && bay>=0.;
      bool moving=selected && abs(panelData.w-bay)<.1;
      bool present=selected ? panelData.w<=bay : panelData.x<=skin;
      if(moving){transformed+=shift; travelling=1.;}
      if(!present || (cut>0. && panelData.z>-.9 && panelData.z<1.25))transformed=vec3(0.);
    }`)
   s.fragmentShader=`varying float travelling; varying vec3 localP; varying vec2 lip; uniform float wet,part,fastened,ceiling; uniform vec2 course;
   float hash(vec2 v){
     vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));
     q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
   }
   float mottling(vec2 v){
     vec2 f=fract(v),p=floor(v);f=f*f*(3.-2.*f);
     return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(part<.5 && localP.y>ceiling)discard;
   if(part>2.5){
     // The upraised forearm crosses behind the two left crown points.
     if(localP.x< -3.25 && localP.z>-.7 && (localP.y<33.8 || localP.z>.8 || localP.x< -4.1))discard;
     float shoulder=mix(-3.25,-1.93,smoothstep(27.,29.,localP.y));
     if(localP.y<24.5 || localP.y>36. || (localP.y<32.1 ?
        localP.x<shoulder || localP.x>4.22 : localP.x< -5.1)) discard;
   }
   vec2 q=localP.xy+localP.z*vec2(.51,.26);
   float brushed=mottling(q*vec2(6.,1.3))+mottling(q*14.)*.4-.7;
   float dents=mottling(q*29.)-.5;
   float row=localP.y/1.65;
   float sector=atan(localP.x,localP.z)*3.+mod(floor(row),2.)*.5;
   vec2 joints=abs(fract(vec2(row,sector)+.5)-.5)*vec2(1.65,1.);
   float d=min(min(lip.x,lip.y),min(joints.x,joints.y));
   float aa=max(.002,fwidth(d));
   float seam=(1.-smoothstep(.004,.007+aa,d))*(localP.y>29.&&localP.y<32.&&localP.x> -2.?.19:1.);
   float pitch=lip.x<.055||joints.y<.055?localP.y:localP.x+localP.z*.34;
   float pin=length(vec2(d-.033,(fract(pitch*7.5)-.5)/7.5));
   float rivet=1.-smoothstep(.009,.014+aa,pin);
   // Holes along the cut fill from bottom to top before the dogs release.
   float head=1.;
   if(travelling>.5 && fastened<1. && min(lip.x,lip.y)<.06){
     float level=(localP.y-course.x)/(course.y-course.x);
     head=smoothstep(0.,.06,fastened-.94*level);
   }
   diffuseColor.rgb*=vec3(1.)+vec3(.21,.32,.38)*brushed+.115*dents;
   diffuseColor.rgb*=1.+clamp(.025/aa,0.,1.)*(mix(-.84,.42,head)*rivet-.49*seam);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor+=brushed*.115+dents*.085-wet*.12;
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=normalize(normal+vec3(dents,brushed,0.)*.066);
   `)
 }
 const mesh=new T.Mesh(geo,mat)
 return {mesh,values,fittings,armature:armature(points)}
}

// Sample the inside of the robe at half-metre intervals. These are approximate
// working profiles of the replica, not a survey of Eiffel's individual bars.
function armature(points){
 const {bar,box,finish}=kit(),rows=47,cols=40
 const sections=Array.from({length:rows},()=>Array(cols))
 for(const [x,y,z] of points){
   const row=Math.round(y*2)
   if(row<1||row>=rows)continue
   const a=Math.atan2(x,z+.04*y)
   const col=(Math.round(a*cols/(2*Math.PI))+cols)%cols
   const r=Math.hypot(x,z+.04*y)
   if(r<2.2||r>6.2)continue
   const prior=sections[row][col]
   if(prior===undefined||r<prior)sections[row][col]=r
 }
 for(let j=0;j<cols;j++){
   const a=j*2*Math.PI/cols
   let prev
   for(let i=1;i<rows;i++){
     const y=i*.5,r=sections[i][j]
     if(!r)continue
     const point=depth=>[(r-depth)*Math.sin(a),y,(r-depth)*Math.cos(a)-.04*y]
     const p=point(.112)
     if(prev)bar(prev,p,.041,0x664032)
     if(i%3===0){
       box(...p,.19,.09,.071,0x924f2c,a)
       bar(p,point(.025),.064,0x6f4a32)
     }
     if(i%6===0&&j%2===0){
       const root=2.05-y*.037
       const scale=root/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))
       bar([scale*Math.sin(a),y,scale*Math.cos(a)-.04*y],p,.058,0x453833)
     }
     prev=p
   }
 }
 return finish()
}
