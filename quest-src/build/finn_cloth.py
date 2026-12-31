# Finn's clothes: patterns wrapped round the puppet, cut a little too big, then dropped with real cloth physics so the folds are true folds
import bpy,numpy as np,sys,math,pickle
from mathutils import Vector
from skimage.measure import marching_cubes
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def cone(p,a,b,ra,rb): # tapered limb
    a,b=np.array(a),np.array(b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(p,c,r): q=(p-np.array(c))/np.array(r);k=np.linalg.norm(q,axis=-1);return (k-1)*min(r)*(.6+.4*np.minimum(k,1.5)/1.5) if 0 else k*(k-1)/np.maximum(np.linalg.norm(q/np.array(r),axis=-1),1e-6)
AR=math.radians(40);LG=math.radians(5)
SHO=np.array([.205,1.395,0]);ARM=np.array([math.sin(AR),-math.cos(AR),0]);HIP=np.array([.085,.90,0]);LEG=np.array([math.sin(LG),-math.cos(LG),0])
mir=lambda v,s:np.array([v[0]*s,v[1],v[2]])
def torso(p):
    d=ell(p,(0,1.27,-.005),(.172,.185,.112));d=smin(d,ell(p,(0,1.12,0),(.128,.17,.094)),.05);d=smin(d,ell(p,(0,.965,-.008),(.150,.115,.112)),.05);d=smin(d,ell(p,(0,1.385,-.012),(.185,.055,.070)),.05);return smin(d,cone(p,(0,1.40,-.01),(0,1.50,0),.062,.055),.03)
def body(p):
    d=torso(p)
    for s in(-1,1):
        d=smin(d,cone(p,mir(SHO,s)*[.93,1,1],mir(SHO+ARM*.30,s),.058,.043),.035);k=mir(HIP+LEG*.43,s);d=smin(d,cone(p,mir(HIP,s)+[0,.02,0],k,.083,.058),.04);d=smin(d,cone(p,k,mir(HIP+LEG*.81,s),.056,.040),.02)
    return d
def mesh(f,lo,hi,h):
    ax=[np.arange(a,b+h,h) for a,b in zip(lo,hi)];P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);v,F,_,_=marching_cubes(f(P),0,spacing=(h,)*3);v+=np.array(lo);return v,F
def obj(n,v,F):
    m=bpy.data.meshes.new(n);m.from_pydata(v.tolist(),[],F.tolist());m.update();o=bpy.data.objects.new(n,m);bpy.context.collection.objects.link(o);return o
def clean(o,vox): # even triangles
    import bmesh;b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=vox*.36);bmesh.ops.triangulate(b,faces=b.faces)
    for _ in range(8): bmesh.ops.smooth_vert(b,verts=b.verts,factor=.35,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(o.data);b.free();print('mesh',len(o.data.vertices),flush=True)
def cut(o,keep): # open the pattern where hands, neck and feet come out
    import bmesh;b=bmesh.new();b.from_mesh(o.data);dead=[v for v in b.verts if not keep(np.array(v.co))];bmesh.ops.delete(b,geom=dead,context='VERTS');b.to_mesh(o.data);b.free()
def sim(o,pin,shrink,frames,stiff=12,bend=.35,mass=.18,grav=1.):
    g=o.vertex_groups.new(name='pin')
    for v in o.data.vertices:
        w=float(pin(np.array(v.co)))
        if w>0: g.add([v.index],w,'REPLACE')
    c=o.modifiers.new('c','CLOTH');s=c.settings;s.vertex_group_mass='pin';s.quality=6;s.mass=mass;s.tension_stiffness=s.compression_stiffness=stiff;s.shear_stiffness=4;s.bending_stiffness=bend;s.shrink_min=shrink;s.air_damping=4;s.effector_weights.gravity=grav
    k=c.collision_settings;k.distance_min=.006;k.use_self_collision=True;k.self_distance_min=.004;k.collision_quality=4;c.point_cache.frame_start=1;c.point_cache.frame_end=frames
    S=bpy.context.scene;S.frame_start=1;S.frame_end=frames
    for f in range(1,frames+1): (S.frame_set(f),f%5==0 and print(f,flush=True))
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=e.to_mesh();v=np.array([q.co[:] for q in m.vertices]);r=np.array([q.co[:] for q in o.data.vertices]);F=np.array([list(p.vertices)[:3] for p in m.polygons]);return r,v,F
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.gravity=(0,-9.8,0)
h=.0070;v,F=mesh(body,(-.55,.0,-.2),(.55,1.55,.2),.012);B=obj('body',v,F);B.modifiers.new('k','COLLISION');B.collision.thickness_outer=.004;B.collision.cloth_friction=12
which=sys.argv[1];out={}
if which=='shirt':
    def f(p):
        d=np.maximum(torso(p)-.012,.88-p[...,1])
        for s in(-1,1): d=smin(d,cone(p,mir(SHO,s)*[.86,.995,1],mir(SHO+ARM*.30,s),.063,.061),.055)
        return d
    v,F=mesh(f,(-.55,.8,-.22),(.55,1.56,.22),h);o=obj('shirt',v,F);clean(o,h)
    sl=lambda p:max((p-mir(SHO,s))@mir(ARM,s) for s in(-1,1))
    cut(o,lambda p:p[1]>.925 and not(p[1]>1.462 and abs(p[0])<.1) and sl(p)<.215)
    r,v,F=sim(o,lambda p:max(sst(.985,.955,p[1]),.9*sst(1.44,1.458,p[1])*(abs(p[0])<.11),.75*sst(.195,.212,sl(p))),-.095,46)
else:
    def f(p):
        q=torso(p)-.013;d=np.maximum(q,p[...,1]-1.05)
        for s in(-1,1): k=mir(HIP+LEG*.43,s);d=smin(d,cone(p,mir(HIP,s)+[0,.02,0],k,.095,.079),.035);d=smin(d,cone(p,k,mir(HIP+LEG*.80,s),.079,.074),.02)
        return d
    v,F=mesh(f,(-.3,.0,-.22),(.3,1.08,.22),h);o=obj('pants',v,F);clean(o,h);lg=lambda p:max((p-mir(HIP,s))@mir(LEG,s) for s in(-1,1))
    cut(o,lambda p:p[1]<1.028 and lg(p)<.70);r,v,F=sim(o,lambda p:max(sst(.985,1.012,p[1]),.8*sst(.675,.695,lg(p))),-.10,46,stiff=18,bend=.9,mass=.3)
print(which,len(v),len(F),np.isfinite(v).all(),abs(v-r).max());pickle.dump((r,v,F),open('finn_%s.pkl'%which,'wb'))
