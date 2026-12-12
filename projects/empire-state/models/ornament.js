import * as T from '../../../engine/renderer/three.js'

// Local X runs across the façade, Z projects from the wall. The cut planes
// and feather courses are based on the architects’ half elevation, P 552.
// Loft polygonal sections to keep the silhouette legible from street level.
export function eagle(){
  const vertices=[]
  const triangle=(a,b,c)=>vertices.push(...a,...b,...c)
  function loft(stations,n=8){
    const rings=stations.map(([y,x,z,w,d])=>Array.from({length:n},(_,i)=>{
      const a=i*Math.PI*2/n
      return [x+w*Math.cos(a),y,z+d*Math.sin(a)]
    }))
    for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){
      const i=(k+1)%n,a=rings[j],b=rings[j+1]
      triangle(a[k],b[k],a[i]);triangle(a[i],b[k],b[i])
    }
    const a=rings[0],b=rings.at(-1)
    for(let i=1;i<n-1;i++){
      triangle(a[0],a[i],a[i+1]);triangle(b[0],b[i+1],b[i])
    }
  }
  // A stepped fan in shallow relief backs each side of the carved breast.
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=.34+i*.11, lo=.12+i*.125,hi=3.33-i*.194
      const f=.435-i*.046
      loft([
        [lo,s*x,f,.081,.142],[lo+.169,s*x,f,.081,.216],
        [1.93+i*.082,s*x,f,.087,.227],
        [hi-.16,s*(x*.61),f,.077,.21],[hi,s*(x*.55),f-.05,.042,.148]
      ],6)
    }
    for(let j=0;j<3;j++){
      const h=2.51-.216*j
      loft([[h-.29,s*.673,.487,.057,.125],[h-.16,s*.65,.5,.122,.151],
        [h+.21,s*.403,.537,.113,.135],[h+.35,s*.297,.49,.09,.145]],6)
    }
    loft([[.08,s*.22,.65,.19,.151],[.24,s*.22,.67,.19,.18],
      [1.04,s*.202,.744,.087,.104],[1.33,s*.197,.754,.132,.098]],6)
  }
  loft([[0,0,.019,.855,.8],[.156,0,.019,.855,.8],[.33,0,.016,.792,.786]],16)
  loft([[.25,0,.52,.481,.17],[1.44,0,.524,.348,.293],
    [1.94,0,.525,.49,.409],[2.114,0,.55,.521,.453],[2.29,0,.571,.37,.28]],8)
  loft([[1.12,0,.755,.146,.082],[1.91,0,.85,.469,.259],
    [2.18,0,.839,.476,.214],[2.28,0,.8,.273,.22]],8)
  loft([[2.19,0,.665,.359,.329],[2.42,-.044,.696,.238,.29],
    [2.739,.053,.767,.25,.243],[2.86,.103,.792,.163,.188],[2.91,.137,.831,.108,.099]],9)
  loft([[2.48,.365,.999,.018,.059],[2.61,.217,.966,.222,.083],
    [2.731,.195,.94,.259,.153],[2.823,.208,.934,.16,.11]],7)
  for(const s of [-1,1]){
    loft([[2.672,.037,.829+s*.133,.191,.08],[2.745,.044,.824+s*.14,.214,.118],
      [2.81,.108,.827+s*.14,.19,.064]],7)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.computeVertexNormals()
  return g
}
