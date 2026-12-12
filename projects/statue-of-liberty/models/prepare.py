"""Blender --background --factory-startup --python models/prepare.py -- /path/to/scan.glb"""
import bpy, sys, numpy as np, json, hashlib, pathlib, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
source=pathlib.Path(sys.argv[-1]).read_bytes()
assert hashlib.md5(source).hexdigest()=='10635d07bf02d176bae177db634c3371'
n=int.from_bytes(source[12:16],'little')
j=json.loads(source[20:20+n])
def read(i):
    a=j['accessors'][i]
    view=j['bufferViews'][a['bufferView']]
    return np.frombuffer(source,'f' if a['componentType']==5126 else 'I',a['count']*(3 if a['type']=='VEC3' else 1),28+n+view.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,3)
v=[];tri=[];offset=0
for i in range(0,33,3):
    pts=read(i)
    v.append(pts);tri.append(read(i+2)+offset)
    offset+=len(pts)
x,h,z=np.concatenate(v).T
# Level the scanned base. Y is vertical in the browser.
y=26-h+.078*(z-709)+.016*(x+170)
p=np.stack([x+170+.016*y,y,709-z-.078*y],1)
p*=46.05/p[:,1].max()
f=np.concatenate(tri)
f=f[p[f,1].mean(axis=1)>-.15]
bpy.ops.wm.read_factory_settings(use_empty=True)
m=bpy.data.meshes.new('Copper')
m.from_pydata(p.tolist(),[],f.tolist())
obj=bpy.data.objects.new('Liberty',m)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=.012)
bpy.ops.mesh.delete_loose()
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')
mod=obj.modifiers.new('Reduced surface','DECIMATE')
mod.ratio=min(1,156000/len(m.polygons))
bpy.ops.object.modifier_apply(modifier=mod.name)
m.update()
tree=BVHTree.FromPolygons([v.co for v in m.vertices],[list(f.vertices) for f in m.polygons],all_triangles=True)
dirs=[Vector((math.cos(i*2.4)*math.sqrt(i/24),math.sin(i*2.4)*math.sqrt(i/24),math.sqrt(1-i/24))) for i in range(24)]
def light(v):
    q=v.normal.to_track_quat('Z','Y')
    origin=v.co+v.normal*.028
    hits=[tree.ray_cast(origin,q@d,6)[3] for d in dirs]
    return sum(1 if h is None else h/6 for h in hits)/len(hits)
path=pathlib.Path(__file__).resolve().parents[1]/'public/statue-of-liberty/copper.bin'
with path.open('wb') as out:
    np.array([len(m.vertices)],'<u4').tofile(out)
    np.array([(*v.co,light(v)) for v in m.vertices],'<f4').tofile(out)
    np.array([list(f.vertices) for f in m.polygons],'<u4').tofile(out)
print(path,len(m.vertices))
