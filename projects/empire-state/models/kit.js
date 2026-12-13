// The instance stream is three basis vectors with their translation packed
// into w, a surface tint + material ID, then two per-surface parameters.
// Boxes, rods, actors and vehicles all use the same layout.
export const surface={
  plain:0, masonry:1, office:2, steel:3, asphalt:4, roof:5, glass:6,
  limestone:7, earth:8, water:9, timber:10, metal:11, luminous:12,
  spandrel:13, brick:14, window:15, banner:16, gravel:17, concrete:18,
  track:19, tank:20, scaffold:21, trees:22, shop:23, bronze:24, carve:25, gild:26, standing:27, skin:28
}
export const stride=18
export class Stream {
  constructor(capacity=256){
    this.data=new Float32Array(capacity*stride)
    this.count=0
  }
  append(x,y,z,ix,iy,iz,jx,jy,jz,kx,ky,kz,c,mat=0,u=0,v=0){
    const i=this.count++*stride
    if(i===this.data.length){
      const bigger=new Float32Array(this.data.length*2)
      bigger.set(this.data); this.data=bigger
    }
    const a=this.data
    a[i]=ix; a[i+1]=iy; a[i+2]=iz; a[i+3]=x
    a[i+4]=jx; a[i+5]=jy; a[i+6]=jz; a[i+7]=y
    a[i+8]=kx; a[i+9]=ky; a[i+10]=kz; a[i+11]=z
    a[i+12]=(c>>16&255)/255; a[i+13]=(c>>8&255)/255; a[i+14]=(c&255)/255
    a[i+15]=mat; a[i+16]=u; a[i+17]=v
  }
  block(x,y,z,w,h,d,c,mat,u,v,yaw=0){
    const a=Math.cos(yaw), b=Math.sin(yaw)
    this.append(x,y,z,a*w,0,-b*w,0,h,0,b*d,0,a*d,c,mat,u,v)
  }
  between(x,y,z,X,Y,Z,w,d,c,mat,u,v){
    // Local Y lies along the segment. Keep the other axes perpendicular.
    let dx=X-x,dy=Y-y,dz=Z-z
    const len=Math.hypot(dx,dy,dz),r=Math.hypot(dx,dz)
    if(len<1e-5)return
    const a=r>1e-6?dz/r:1, b=r>1e-6?-dx/r:0
    this.append((x+X)/2,(y+Y)/2,(z+Z)/2,a*w,0,b*w,dx,dy,dz,
      -b*dy/len*d,(b*dx-a*dz)/len*d,a*dy/len*d,c,mat,u,v)
  }
}
export class Batch {
  constructor(){
    this.streams={}
    this.boxes=this.part('box')
    this.rods=this.part('rod')
  }
  part(name){
    return this.streams[name]??=new Stream()
  }
  box(...params){this.boxes.block(...params)}
  beam(x,y,z,X,Y,Z,w,d,c,mat=3){this.boxes.between(x,y,z,X,Y,Z,w,d,c,mat)}
  rod(x,y,z,r,h,c,mat=0,u,v){this.rods.block(x,y,z,2*r,h,2*r,c,mat,u,v)}
  cable(a,b,d,c=0x3b3430,mat=3){this.rods.between(...a,...b,d,d,c,mat)}
  reset(){for(const key in this.streams)this.streams[key].count=0}
}
export function tone(c,m){
  return Math.min(255,(c>>16)*m)<<16 | Math.min(255,(c>>8&255)*m)<<8 | Math.min(255,(c&255)*m)
}
