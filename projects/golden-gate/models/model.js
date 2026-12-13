// Metres from the San Francisco pier. +X runs south, +Z faces the Pacific.
// The timeline is reversible. Each part has an interval and an optional motion
// function of t (months since 1 January 1933). No animation state is integrated.
import * as T from '../../../engine/renderer/three.js'
import {lastRivet} from '../construction/ceremony.js'
import {foundations} from '../construction/foundations.js'
import {towers} from '../construction/towers.js'
import {approaches} from '../construction/approaches.js'
import {suspend} from '../construction/span.js'
import {marine,opening} from '../construction/traffic.js'
import {equipment} from '../construction/works.js'
import {landmarks} from "./landmarks.js"

export * from '../research/survey.js'
import {colors} from '../research/survey.js'
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),right=V(1,0,0)
const surfaces=new Map()
for(let [a,names] of Object.entries({paint:'red primer iron dark lip',concrete:'stone concrete shade cap brick',deck:'wood timber planks',cable:'cable rope'}))
 for(let name of names.split(' '))surfaces.set(colors[name],a)
export function build(){
 const parts=[],movers=[],boats=[],steam=[]
 const known=new Set()
 let start=-1,end=100,motion=null,radius=0,base=null,seed=19330105
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function phase(a=-1,b=100,f=null){
   start=a;end=b;motion=f
   if(f){
     if(!known.has(f)){movers.push(f);known.add(f);f.first=a;f.last=b}
     else{f.first=Math.min(a,f.first);f.last=Math.max(b,f.last)}
   }
 }
 function near(r,fn){const v=radius;radius=r;fn();radius=v}
 function place(x,y,z,angle,fn){
   const old=base
   base=new T.Matrix4().makeRotationY(angle).setPosition(x,y,z)
   if(old)base.premultiply(old)
   fn()
   base=old
 }
 const m=new T.Matrix4(),q=new T.Quaternion(),pivot=V(),scale=V()
 function add(c,x,y,z,w,h,d,rot,shape,kind){
   m.compose(pivot.set(x,y,z),rot,scale.set(w,h,d))
   if(base)m.premultiply(base)
   const p={c,m:m.elements.slice(),start,end,motion,radius,shape,kind:kind||surfaces.get(c)||'steel'}
   parts.push(p)
   return p
 }
 function box(c,x,y,z,w,h,d,theta=0,kind,shape='cube'){
   return add(c,x,y,z,w,h,d,q.setFromAxisAngle(up,theta),shape,kind)
 }
 const pipe=(c,x,y,z,w,h,d=w,shape='pipe',kind)=>box(c,x,y,z,w,h,d,0,kind,shape)
 const ball=(c,x,y,z,w,h=w,d=w,shape='ball',kind)=>pipe(c,x,y,z,w,h,d,shape,kind)
 const a=V(),b=V(),e=V(),axes=new T.Matrix4()
 // The local Y axis follows the segment. Width stays horizontal even on grades.
 function beam(c,x,y,z,X,Y,Z,width,height=width,kind,shape='cube'){
   b.set(X-x,Y-y,Z-z)
   const length=b.length()
   if(length<.00001)return
   b.multiplyScalar(1/length)
   if(Math.abs(b.y)>.999999)a.copy(right)
   else a.crossVectors(up,b).normalize()
   e.crossVectors(a,b)
   q.setFromRotationMatrix(axes.makeBasis(a,b,e))
   return add(c,(x+X)/2,(y+Y)/2,(z+Z)/2,width,length+.009,height,q,shape,kind)
 }
 const line=(c,x,y,z,X,Y,Z,d,kind)=>beam(c,x,y,z,X,Y,Z,d,d,kind,'rod')
 const kit={phase,near,place,box,pipe,ball,beam,line,random,boats,steam}
 Object.assign(kit,equipment(kit))
 foundations(kit)
 towers(kit)
 approaches(kit)
 suspend(kit)
 marine(kit)
 opening(kit)
 landmarks(kit)
 lastRivet(kit)
 return {parts,movers,boats,steam}
}
