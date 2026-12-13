// A pair of fine falls can project onto the same fraction of a pixel.
// Widen across the line only, keeping the block and boom contacts fixed.
export function resolveHoist(m,i,eye,kind,t){
 if(t<45.65||t>=46.32)return
 const d=Math.hypot(m[i+12]-eye.x,m[i+13]-eye.y,m[i+14]-eye.z)
 // Keep the lattice chords heavier than the falls, even at phone scale.
 const width=kind==='boom'?Math.min(.46,d*.00078):Math.min(.32,d*.00053)
 const scale=width/Math.hypot(m[i],m[i+1],m[i+2])
 if(scale>1)for(let j=0;j<3;j++){
   m[i+j]*=scale
   m[i+8+j]*=scale
 }
}

// Pack stationary instances before moving ones. The stationary prefix stays
// in GPU memory between construction changes. Rebuild it on either boundary
// of the interval, so jumps and rewinds use exactly the same matrices.
export function animateBatch(mesh,parts,transform){
 const fixed=[],active=[]
 for(const p of parts)(p.motion||p.radius?active:fixed).push(p)
 const ma=mesh.instanceMatrix.array,ca=mesh.instanceColor.array
 let lo=Infinity,hi=-Infinity,count=0
 return function update(t,eye,survey){
   let first=count
   if(t<lo||t>=hi){
     lo=-Infinity;hi=Infinity;count=first=0
     for(const p of fixed){
       if(p.start>t){hi=Math.min(hi,p.start);continue}
       if(p.end<=t){lo=Math.max(lo,p.end);continue}
       lo=Math.max(lo,p.start);hi=Math.min(hi,p.end)
       ma.set(p.m,count*16);ca.set(p.rgb,count*3)
       count++
     }
   }
   let n=count
   for(const p of active){
     if(t<p.start||t>=p.end||survey&&p.motion?.vessel)continue
     const v=p.motion?.v
     if(p.radius&&(Math.abs(p.m[12]+(v?v[0]:0)-eye.x)>p.radius||
       Math.abs(p.m[14]+(v?v[2]:0)-eye.z)>p.radius))continue
     ma.set(p.m,n*16);ca.set(p.rgb,n*3)
     if(v)transform(ma,n*16,v)
     if(p.hoist&&!survey)resolveHoist(ma,n*16,eye,p.hoist,t)
     n++
   }
   mesh.count=n;mesh.visible=n>0
   if(n>first){
     mesh.instanceMatrix.clearUpdateRanges();mesh.instanceColor.clearUpdateRanges()
     mesh.instanceMatrix.addUpdateRange(first*16,(n-first)*16)
     mesh.instanceColor.addUpdateRange(first*3,(n-first)*3)
     mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
   }
 }
}
