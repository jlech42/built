import {PlaneGeometry} from '../../../engine/renderer/three.js'

// Inferred fracture. Roll a square grid down into the bore at the rim.
// Local dents on the striking face have no common centre or angular pitch.
export function remnant(){
 const head=new PlaneGeometry(2,2,32,32)
 const p=head.attributes.position
 for(let i=0;i<p.count;i++){
   const u=p.getX(i),v=p.getY(i)
   const x=u*Math.sqrt(1-v*v*.5),z=-v*Math.sqrt(1-u*u*.5)
   const r=Math.hypot(x,z)
   const hollow=(a,b,w,d)=>Math.exp(-((x-a)**2/w+(z-b)**2/d))
   const bite=hollow(-.72,.31,.065,.16)
   const edge=Math.max(0,(r-.76)/.24)
   const y=.48+.082*x-.11*z-.09*r*r-.74*edge**3-.24*bite
     -.11*hollow(.13,-.3,.26,.033)+.065*hollow(.42,.5,.06,.21)
     +.012*Math.sin(17*x+4*z)*Math.cos(21*z-8*x)
   p.setXYZ(i,x*(.56-.094*bite)+.052*z*z,y,z*(.487+.059*x))
 }
 head.computeVertexNormals()
 return head
}
