// For browsers without WebGL2. This path renders the same surveyed site
// and the same construction intervals with a smaller, software depth buffer.
import * as T from '../../../engine/renderer/three.js'
import {modelData} from '../../../model-data.js'
import {onScreen} from '../construction/timeline.js'
import {resolveHoist} from './batches.js'
import {profiles} from './profiles.js'
import {masonry} from './fort.js'
import {clamp} from '../research/survey.js'

async function relief(){
 const data=await modelData('bay/ridges.bin')
 const [nx,nz]=new Uint16Array(data,0,2)
 const x=new Int16Array(data,4,nx),z=new Int16Array(data,4+nx*2,nz)
 const offset=4+2*(nx+nz),h=new Int16Array(data,offset,nx*nz)
 const shadow=new Uint8Array(data,offset+nx*nz*3,nx*nz)
 const step=4,points=[],triangles=[]
 for(let j=0;j<nz;j+=step)for(let i=0;i<nx;i+=step){
   const k=j*nx+i,b=Math.max(0,i-2),f=Math.min(nx-1,i+2)
   const u=Math.max(0,j-2),d=Math.min(nz-1,j+2)
   const a=(h[j*nx+b]-h[j*nx+f])/(32*(x[f]-x[b])),c=(h[u*nx+i]-h[d*nx+i])/(32*(z[d]-z[u]))
   const m=1/Math.hypot(a,1,c)
   const p=points.length
   points.push({x:x[i],y:h[k]/32,z:z[j],nx:a*m,ny:m,nz:c*m,shadow:shadow[k]/255,X:0,Y:0,r:0})
   if(j&&i){
     const r=p-Math.ceil(nx/step)
     if(Math.max(points[p].y,points[p-1].y,points[r].y,points[r-1].y)>-.5)triangles.push(r-1,r,p,r-1,p,p-1)
   }
 }
 return {points,triangles:new Int32Array(triangles)}
}

async function skyMap(){
 const photo=new Image()
 photo.src='bay/clouds.webp'
 await photo.decode()
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 ctx.drawImage(photo,0,0,1024,512)
 return ctx.getImageData(0,0,1024,512).data
}
const faces=[[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]]
const rgb=(r,g,b)=>(255<<24)|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)
export async function software(canvas,cam,parts,transform){
 const ctx=canvas.getContext('2d',{alpha:false})
 const [land,sky,sea]=await Promise.all([relief(),skyMap(),modelData('bay/swell.bin').then(b=>new Uint8Array(b))])
 const brick=masonry().attributes.position
 const pv=new T.Matrix4(),moved=new Float64Array(16)
 const points=Array.from({length:8},()=>({X:0,Y:0,r:0}))
 let w,h,hw,hh,frame,z,color,scale,light,haze,clearance,survey
 const size=m=>Math.hypot(m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10])
 const local=[]
 function add(p,coarse=null){
   const radius=size(p.m)*.5
   const wire=p.shape==='rod'&&radius>6&&Math.hypot(p.m[0],p.m[1],p.m[2])<1.15
   local.push({part:p,radius,wire,coarse})
 }
 for(let p of parts){
   // The opaque fallback keeps the scalloped perimeter and rigging.
   // Filling the mesh with a solid box would conceal the open truss.
   if(p.kind==='contact'||p.shape==='catchNet')continue
   if(p.kind!=='visitor'&&p.kind!=='enamel'){add(p);continue}
   const actor={part:p,detail:false}
   local.push(actor)
   function form(x,y,z,w,h,d,c=p.c,radius=p.radius){
     const m=p.m.slice()
     for(let i=0;i<3;i++){
       m[12+i]+=x*m[i]+y*m[4+i]+z*m[8+i]
       m[i]*=w;m[4+i]*=h;m[8+i]*=d
     }
     add({...p,c,m,radius},actor)
   }
   if(p.kind==='visitor'){
     form(0,1.01,0,.35,.94,.5)
     form(0,1.57,0,.24,.25,.251,0xc49176,414)
     form(0,1.742,0,.32,.121,.32,p.c,267)
     for(let k of [-1,1])form(k*.053,.366,k*.117,.178,.73,.141,0x373335)
   }else{
     form(0,.376,0,3.42,.36,1.73,0x141313)
     form(0,.74,0,4.52,.648,1.83)
     form(-.467,1.303,0,2.51,.582,1.584,0x43545a)
     form(-.467,1.635,0,2.64,.166,1.65)
     form(2.16,.596,0,.32,.83,.748,0x9a9383,320)
     for(let k of [-1,1]){
       form(1.987,.863,k*.65,.32,.292,.317,0xebce9b,312)
       form(0,.42,k*.93,4.53,.29,.18,0x1f201d,326)
       for(let j of [-1,1])form(j*1.52,.4,k*.812,.745,.771,.239,0x201e1b,276)
     }
   }
 }
 function resize(width,height){
   const ratio=Math.min(1.5,1100/width,Math.sqrt(700000/(width*height)))
   w=canvas.width=Math.ceil(width*ratio);hw=w*.5
   h=canvas.height=Math.ceil(height*ratio);hh=h*.5
   frame=ctx.createImageData(w,h)
   color=new Uint32Array(frame.data.buffer)
   z=new Float32Array(w*h)
 }
 // Projective depth is affine in screen space. Clip the scanlines before
 // rasterizing to keep cross members in front of the hills and behind the deck.
 // Deck slabs and long girders can straddle the eye in close-ups.
 // Intersect each crossing edge in camera space before projecting.
 const cutA={},cutB={}
 function intersect(v,a,b){
   const near=cam.near*.93,k=(near-a.depth)/(b.depth-a.depth)
   v.r=1/near
   v.X=hw+(a.u+(b.u-a.u)*k)*v.r
   v.Y=hh-(a.v+(b.v-a.v)*k)*v.r
   return v
 }
 function tri(a,b,c,ink){
   const visible=(a.r>0)+(b.r>0)+(c.r>0)
   if(!visible)return
   if(visible===3)return scan(a,b,c,ink)
   // Rotate so A is the only vertex on its side of the plane.
   if((b.r>0)===(a.r>0)){const q=c;c=b;b=a;a=q}
   else if((c.r>0)===(a.r>0)){const q=a;a=b;b=c;c=q}
   const ab=intersect(cutA,a,b),ac=intersect(cutB,a,c)
   if(visible===1)return scan(a,ab,ac,ink)
   scan(b,c,ac,ink);scan(b,ac,ab,ink)
 }
 function scan(a,b,c,ink){
   if(a.Y>b.Y){let q=b;b=a;a=q}
   if(a.Y>c.Y){let q=c;c=a;a=q}
   if(b.Y>c.Y){let q=c;c=b;b=q}
   let top=Math.max(0,Math.ceil(a.Y)),base=Math.min(h,Math.ceil(c.Y))
   if(top>=base||Math.max(a.X,b.X,c.X)<0||Math.min(a.X,b.X,c.X)>=w)return
   const inv=1/(c.Y-a.Y),ix=(c.X-a.X)*inv,iz=(c.r-a.r)*inv
   for(let y=top;y<base;y++){
     const lo=y<b.Y?a:b,hi=y<b.Y?b:c
     const u=(y-lo.Y)/(hi.Y-lo.Y)
     let l=a.X+(y-a.Y)*ix,r=lo.X+(hi.X-lo.X)*u
     let zl=a.r+(y-a.Y)*iz,zr=lo.r+(hi.r-lo.r)*u
     if(r<l){let temp=r;r=l;l=temp;temp=zr;zr=zl;zl=temp}
     const x0=Math.max(0,Math.ceil(l)),x1=Math.min(w,Math.ceil(r))
     if(x0>=x1)continue
     const dz=(zr-zl)/(r-l)
     let v=zl+(x0-l)*dz
     for(let k=y*w+x0,end=y*w+x1;k<end;k++,v+=dz)if(v>z[k]){z[k]=v;color[k]=ink}
   }
 }
 function project(out,x,y,d){
   const a=pv.elements
   const depth=a[3]*x+a[7]*y+a[11]*d+a[15]
   out.depth=depth
   out.u=hw*(a[0]*x+a[4]*y+a[8]*d+a[12])
   out.v=hh*(a[1]*x+a[5]*y+a[9]*d+a[13])
   out.r=depth>cam.near*.93?1/depth:0
   out.X=hw+out.u*out.r
   out.Y=hh-out.v*out.r
 }
 function air(depth){return clamp(1-1/(1+haze*depth+Math.max(depth-26,0)*clearance))}
 function tone(base,shade,fog){
   let v=shade*(1-fog)
   return rgb((base>>16)*v+fog*182,((base>>8)&255)*v+fog*188,(base&255)*v+fog*194)
 }
 function ground(){
   const {points:q,triangles:idx}=land
   for(let i=0;i<q.length;i++){const p=q[i];project(p,p.x,p.y,p.z)}
   for(let i=0;i<idx.length;i+=3){
     const a=q[idx[i]],b=q[idx[i+1]],c=q[idx[i+2]]
     if(a.r<=0||b.r<=0||c.r<=0||Math.max(a.X,b.X,c.X)<0||Math.min(a.X,b.X,c.X)>w||Math.min(a.Y,b.Y,c.Y)>h)continue
     let shade=.57+.67*Math.max(0,a.nx*light[0]+a.ny*light[1]+a.nz*light[2])*(1-a.shadow*.71)
     let stone=a.ny<.83||a.y<4
     let base=stone?0x756451:a.ny>.97?0x867144:0x858054
     tri(a,b,c,tone(base,shade,air(1/a.r)))
   }
 }
 function environment(seconds){
   const A=cam.matrixWorld.elements,P=cam.projectionMatrix.elements,C=cam.position
   const dx=A[0]/(hw*P[0]),dy=A[1]/(hw*P[0]),dz=A[2]/(hw*P[0])
   const px=(P[8]-1)/P[0]
   for(let j=0;j<h;j++){
     const py=(P[9]+1-j/hh)/P[5]
     const rx=px*A[0]+py*A[4]-A[8],ry=px*A[1]+py*A[5]-A[9],rz=px*A[2]+py*A[6]-A[10]
     for(let i=0;i<w;i++){
       const k=i+j*w,y=ry+dy*i
       if(y>-.00006){
         const x=rx+dx*i,d=rz+dz*i
         const u=(Math.atan2(d,x)*162.974+2476+seconds*.044)&1023
         const v=Math.min(511,Math.max(0,253-Math.asin(clamp(y/Math.sqrt(x*x+y*y+d*d)))*186))|0
         const ix=4*(v*1024+u),f=clamp(y*12)*(1-Math.min(1,clearance*100))
         color[k]=rgb(201+(sky[ix]-181)*f,191+(sky[ix+1]*.92-174)*f,190+(sky[ix+2]*.92-170)*f)
         z[k]=0
       }else{
         const distance=-C.y/y,x=C.x+distance*(rx+dx*i),d=C.z+distance*(rz+dz*i)
         const swell=sea[4*(((x*3.7+seconds*2)&511)+((d*4.79-seconds*6)&511)*512)]
         const f=clamp(1-1/(1+distance*(haze+clearance)+.000000032*distance*distance))
         const v=(swell-127)*(.11+.29*clamp(100/distance))+40+clamp(1+y*5)*45
         color[k]=rgb(v*(1-f)+192*f,(v+32)*(1-f)+188*f,(v+44)*(1-f)+192*f)
         z[k]=1/distance
       }
     }
   }
 }
 const profile=profiles(project,tri,tone)
 function structures(t){
   const view=pv.elements
   for(let j=0;j<local.length;j++){
     const entry=local[j],{part:p,radius,wire,coarse}=entry
     if(coarse?.detail)continue
     if(t<p.start||t>=p.end||survey&&p.motion?.vessel)continue
     let m=p.m,r=radius
     if(p.motion){
       moved.set(m);transform(moved,0,p.motion.v);m=moved
       if(p.hoist&&!survey)resolveHoist(m,0,cam.position,p.hoist,t)
       if(p.motion.v.length>3)r=.5*size(m)
     }
     const x=m[12],y=m[13],d=m[14]
     if(entry.detail!==undefined){
       entry.detail=Math.abs(x-cam.position.x)<(p.kind==='visitor'?12:19)&&Math.abs(y-cam.position.y)<14&&Math.abs(d-cam.position.z)<11
       if(!entry.detail)continue
       r=p.kind==='visitor'?2.1:3.4
     }
     if(p.radius&&(Math.abs(x-cam.position.x)>p.radius||Math.abs(d-cam.position.z)>p.radius))continue
     if(p.shape==='masonry'){
       for(let k=0;k<brick.count;k+=3){
         for(let i=0;i<3;i++)project(points[i],x+brick.getX(k+i),y+m[5]*brick.getY(k+i),d+brick.getZ(k+i))
         tri(points[0],points[1],points[2],tone(p.c,.84,air(1/points[0].r)))
       }
       continue
     }
     const depth=x*view[3]+y*view[7]+d*view[11]+view[15]
     if(depth+r<cam.near*.94||r*scale<.49*depth)continue
     if(Math.abs(x*view[0]+y*view[4]+d*view[8]+view[12])>depth+r*(scale/hw+1.8))continue
     if(Math.abs(x*view[1]+y*view[5]+d*view[9]+view[13])>depth+r*(scale/hh+1.8))continue
     let fog=air(depth)
     if(entry.detail||depth<2.4&&(p.shape==='ring'||p.shape==='lamp'||p.shape==='button'||p.shape==='torn')){
       profile(p,m,light,fog,t)
       continue
     }
     if(wire){
       const width=Math.hypot(m[0],m[1],m[2])
       const grow=Math.min(16,.78*depth/(scale*width))
       if(grow>1){
         if(m!==moved){moved.set(m);m=moved}
         for(let i=0;i<3;i++){m[i]*=grow;m[8+i]*=grow}
         fog+=.36*(1-fog)*(1-1/grow)
       }
     }
     for(let i=0;i<8;i++){
       const a=(i&1)-.5,b=((i>>1)&1)-.5,c=((i>>2)&1)-.5
       project(points[i],x+a*m[0]+b*m[4]+c*m[8],y+a*m[1]+b*m[5]+c*m[9],d+a*m[2]+b*m[6]+c*m[10])
     }
     for(let k=0;k<6;k++){
       const face=faces[k]
       const a=points[face[0]],b=points[face[1]],c=points[face[2]],e=points[face[3]]
       if(a.r&&b.r&&c.r&&e.r&&(b.X-a.X)*(c.Y-a.Y)>=(c.X-a.X)*(b.Y-a.Y))continue
       let u=(k>>1)*4,X=m[u],Y=m[u+1],Z=m[u+2]
       let norm=(k%2?1:-1)/Math.sqrt(.000001+X*X+Y*Y+Z*Z)
       const v=(X*light[0]+Y*light[1]+Z*light[2])*norm
       const ink=tone(p.c,.646+Math.max(0,v)*.542+Y*norm*.168,fog)
       tri(a,b,c,ink);tri(a,c,e,ink)
     }
   }
 }
 return {resize,render(t,line,theta,x,d,y,match){
   pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   scale=cam.projectionMatrix.elements[5]*hh
   const ferryDay=t>=52.84&&t<52.87&&!match
   light=match?.sun||[.28,.38,.89]
   survey=!!match
   haze=match ? .00008 : .00018
   clearance=ferryDay?.036:.00341*Math.exp(-(((t-7.51)*1.32)**2))+.00183*Math.exp(-(((t-10.078)*5.2)**2))
   environment(onScreen(t));ground();structures(t)
   ctx.putImageData(frame,0,0)
 }}
}
