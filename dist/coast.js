import * as T from './three.js'
// The foothills beneath the north anchorage. Use the coastal plate for the rock texture.
export function coast(){
 const geo=new T.PlaneGeometry(475,540,168,140)
 const attr=geo.attributes.position,colors=[]
 let seed=10607
 function rnd(){return (seed=seed*16807%2147483647)/2147483647}
 for(let i=0;i<attr.count;i++){
 let x=attr.getX(i)+237.5,z=attr.getY(i)
 let u=x-42-Math.abs(z)*.64-15*Math.sin(z*.046)-Math.sin(z*.119)*9
 let h=u*.19+10*Math.sin(u*.021)+6*Math.sin(z*.031+u*.024)+Math.sin(x*.043-z*.038)*6+Math.sin(x*.069+z*.093)*3+Math.sin(x*.125+z*.075)*2+rnd()*3
 h=Math.min(h,68+Math.sin(z*.067)*5, (245-Math.abs(z))*.55,(475-x)*.72)
 const tone=.6+rnd()*.59
 colors.push(tone,tone,tone)
 attr.setXYZ(i,-1320-x,Math.max(0,h),z)
 geo.attributes.uv.setXY(i,.18+(.63*x-z+270)*.00079,.46+Math.max(0,h)*.0011+Math.sin(x*.03+z*.017)*.011)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const vertices=geo.index.array,indices=[]
 for(let i=0;i<vertices.length;i+=3){
 let a=vertices[i],b=vertices[i+1],c=vertices[i+2]
 if(Math.max(attr.getY(a),attr.getY(b),attr.getY(c))>0)indices.push(a,b,c)
 }
 geo.setIndex(indices);geo.computeVertexNormals()
 const rock=new T.TextureLoader().load('bay.jpg')
 rock.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,map:rock,side:T.DoubleSide,roughness:1,emissiveMap:rock,emissive:0x797168}))
 mesh.receiveShadow=true
 return mesh
}
