import bpy,sys,pickle,math,numpy as np,time,os
from PIL import Image
from scipy import ndimage as nd
import lib
RG={'steel':(.32,1),'brass':(.28,1),'cast':(.42,1),'paint':(.4,0),'rubber':(.8,0),'plaster':(.95,0),'print':(.6,0),'concrete':(.7,0),'brick':(.85,0),'dust':(.95,0),'plyedge':(.7,0),'endgrain':(.7,0),'glass':(.05,0)}
TX={'steel':'wear','brass':'wear','cast':'wear','paint':'wear','rubber':'wear','plaster':'wear','glass':'wear'}
def setup(which,env,strength,sun=None,areas=(),pts=()):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');o=w.node_tree.nodes.get('World Output') or w.node_tree.nodes.new('ShaderNodeOutputWorld');w.node_tree.links.new(bg.outputs[0],o.inputs[0]);bg.inputs[0].default_value=(*env,1);bg.inputs[1].default_value=strength
    mats={}
    def mat(n):
        if n in mats: return mats[n]
        m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial')
        if n=='emis':
            e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,.72,.38,1);e.inputs[1].default_value=8;t.links.new(e.outputs[0],out.inputs[0]);mats[n]=m;return m
        if n=='glass':
            e=t.nodes.new('ShaderNodeBsdfTransparent');t.links.new(e.outputs[0],out.inputs[0]);mats[n]=m;return m
        b=t.nodes.new('ShaderNodeBsdfPrincipled');im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.path.abspath('../game/tex/%s.webp'%TX.get(n,n)),check_existing=True);uv=t.nodes.new('ShaderNodeUVMap');uv.uv_map='U0';t.links.new(uv.outputs[0],im.inputs[0])
        vc=t.nodes.new('ShaderNodeVertexColor');vc.layer_name='C';mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;t.links.new(im.outputs[0],mx.inputs[6]);t.links.new(vc.outputs[0],mx.inputs[7]);t.links.new(mx.outputs[2],b.inputs['Base Color']);r,me=RG.get(n,(.55,0));b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me*(0 if BAKING else 1);t.links.new(b.outputs[0],out.inputs[0]);mats[n]=m;return m
    obs={}
    for z in which:
        P=[];N=[];U=[];L=[];C=[];FF=[];MI=[];k=0;me=bpy.data.meshes.new(z.name)
        for i,(mn,g) in enumerate(z.m.items()):
            p=np.concatenate(g['p']);P.append(p);N.append(np.concatenate(g['n']));U.append(np.concatenate(g['u']));L.append(g['l']);C.append(np.concatenate(g['c']));f=np.concatenate(g['f']);FF.append(f+k);k+=len(p);MI+=[i]*len(f);me.materials.append(mat(mn))
        P,N,U,L,C,FF=[np.concatenate(q) for q in(P,N,U,L,C,FF)];A=lambda q:np.stack([q[:,0],-q[:,2],q[:,1]],1)
        me.vertices.add(len(P));me.vertices.foreach_set('co',A(P).astype('f4').ravel());me.loops.add(FF.size);me.loops.foreach_set('vertex_index',FF.ravel().astype('i4'));me.polygons.add(len(FF));me.polygons.foreach_set('loop_start',np.arange(0,FF.size,3,dtype='i4'));me.polygons.foreach_set('material_index',np.array(MI,'i4'))
        ix=FF.ravel()
        for nm,q in(('U0',U),('LM',L)): l=me.uv_layers.new(name=nm);q=np.stack([q[:,0],1-q[:,1]],1) if nm=='LM' else q;l.data.foreach_set('uv',q[ix].astype('f4').ravel())
        c=me.color_attributes.new('C','FLOAT_COLOR','CORNER');c.data.foreach_set('color',np.c_[C,np.ones(len(C))][ix].astype('f4').ravel());me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',np.ones(len(FF),bool));me.normals_split_custom_set_from_vertices(A(N).astype('f4'))
        ob=bpy.data.objects.new(z.name,me);S.collection.objects.link(ob);obs[z.name]=ob
    from mathutils import Vector
    if sun:
        d,col,e,ang=sun;l=bpy.data.lights.new('sun','SUN');l.energy=e;l.color=col;l.angle=ang;ob=bpy.data.objects.new('sun',l);ob.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(ob)
    for c,d,sx,sy,col,e in areas:
        l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=col;ob=bpy.data.objects.new('a',l);ob.location=(c[0],-c[2],c[1]);ob.rotation_euler=Vector((d[0],-d[2],d[1])).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(ob);ob.visible_camera=False
    for c,col,e,r in pts:
        l=bpy.data.lights.new('p','POINT');l.energy=e;l.color=col;l.shadow_soft_size=r;ob=bpy.data.objects.new('p',l);ob.location=(c[0],-c[2],c[1]);S.collection.objects.link(ob);ob.visible_camera=False
    return obs
BAKING=False
def shot(eye,at,path,fov=60,w=960,h=540,spp=24,exp=0):
    from mathutils import Vector
    S=bpy.context.scene;cd=bpy.data.cameras.new('c');cd.angle=math.radians(fov);cd.clip_end=3000;o=bpy.data.objects.new('c',cd);S.collection.objects.link(o);e=Vector((eye[0],-eye[2],eye[1]));a=Vector((at[0],-at[2],at[1]));o.location=e;o.rotation_euler=(a-e).to_track_quat('-Z','Y').to_euler();S.camera=o;S.render.resolution_x=w;S.render.resolution_y=h;S.cycles.samples=spp;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.exposure=exp;S.render.filepath=path;bpy.ops.render.render(write_still=True)
def denoise(im):
    """run a float image through Blender's own denoiser with a flat scene"""
    return im
def bake(ob,n,spp,path,mul=1.,rng=6.):
    global BAKING
    S=bpy.context.scene;S.cycles.samples=spp;S.cycles.use_denoising=False;S.cycles.max_bounces=5;S.cycles.diffuse_bounces=4;S.cycles.sample_clamp_indirect=6;S.render.bake.margin=3;S.render.bake.use_clear=True
    bpy.ops.object.select_all(action='DESELECT') if bpy.context.view_layer.objects.active else None;ob.select_set(True);bpy.context.view_layer.objects.active=ob;ob.data.uv_layers['LM'].active=True;ob.data.uv_layers['LM'].active_render=True
    R=[]
    for ps in({'DIRECT'},{'INDIRECT'}):
        im=bpy.data.images.new('b',n,n,float_buffer=True,alpha=False);im.colorspace_settings.name='Non-Color'
        for m in ob.data.materials:
            t=m.node_tree;q=t.nodes.new('ShaderNodeTexImage');q.image=im;t.nodes.active=q
        t0=time.time();S.cycles.samples=spp if 'DIRECT' in ps else spp;bpy.ops.object.bake(type='DIFFUSE',pass_filter=ps);a=np.empty(n*n*4,'f4');im.pixels.foreach_get(a);R.append(a.reshape(n,n,4)[::-1,:,:3].copy());print(ob.name,ps,round(time.time()-t0),'s',flush=True)
    return R
def finish(R,charts,path,rng=8.):
    """charts: label image so light never bleeds from one part to the next"""
    d,i=R;lab=charts
    # indirect light is smooth: cross-chart-safe blur, edge aware on brightness
    for it,s in enumerate((1,2,4)):
        acc=np.zeros_like(i);wt=np.zeros(i.shape[:2]);l0=np.log1p(i.mean(-1)*4)
        for dy in(-2,-1,0,1,2):
            for dx in(-2,-1,0,1,2):
                q=np.roll(i,(dy*s,dx*s),(0,1));lb=np.roll(lab,(dy*s,dx*s),(0,1));w=np.exp(-(dx*dx+dy*dy)/3.)*(lb==lab)*np.exp(-((np.log1p(q.mean(-1)*4)-l0)/(.55/(it+1)))**2);acc+=q*w[...,None];wt+=w
        i=acc/np.maximum(wt,1e-6)[...,None]
    acc=np.zeros_like(d);wt=np.zeros(d.shape[:2]);l0=np.log1p(d.mean(-1)*4)
    for dy in(-1,0,1):
        for dx in(-1,0,1):
            q=np.roll(d,(dy,dx),(0,1));w=np.exp(-(dx*dx+dy*dy)/1.6)*(np.roll(lab,(dy,dx),(0,1))==lab)*np.exp(-((np.log1p(q.mean(-1)*4)-l0)/.5)**2);acc+=q*w[...,None];wt+=w
    a=acc/np.maximum(wt,1e-6)[...,None]+i
    m=lab<0;idx=nd.distance_transform_edt(m,return_distances=False,return_indices=True);a=a[idx[0],idx[1]]
    np.save(path+'.npy',a.astype('f2'));e=np.sqrt(np.clip(a/rng,0,1));Image.fromarray((e*255+.5).astype('u1')).save('../game/lm_%s.webp'%path,quality=90,method=6);print(path,'mean',a[~m].mean(),'p99',np.percentile(a[~m],99),os.path.getsize('../game/lm_%s.webp'%path)//1024,'KB',flush=True)
def labels(z):
    n=z.size;im=np.full((n,n),-1,'i4')
    for g in z.m.values():
        ch=np.concatenate(g['h']);l=g['l']*n
        for c in np.unique(ch): 
            q=l[ch==c];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int);im[y0:y1+1,x0:x1+1]=c
    return im
# the shop: late sun through the north windows, sky fill, pendants
SUN=((.34,-.60,.72),(1,.72,.42),13.,.012)
def shop_lights(p):
    W=[(-104,36),(-42,44),(18,44),(78,44)];return dict(sun=SUN,areas=[((x,56,-99),(0,-.25,1),w,40,(.62,.80,1),46000*w/44) for x,w in W],pts=[((x,y-1.2,z),(1,.66,.34),13000,1.) for x,y,z in p])
if __name__=='__main__':
    import json
    zs=pickle.load(open('shop.pkl','rb'));p=json.load(open('shop.json'))['pts']['lamps']
    if sys.argv[1]=='look':
        setup(zs,(.62,.80,1),1.2,**shop_lights(p));V=dict(a=((-60,48,60),(-60,20,-60)),rack=((-104,30,50),(-128,22,20)),rack2=((-108,42,-24),(-128,38,-52)),bench=((-70,33,-50),(-10,20,-78)),b2=((-32,26,-70),(-10,27,-73)),floor=((100,8,-10),(20,6,40)),hero=((-104,17,68),(-128,17,40)))
        for k in sys.argv[2].split(','): t=time.time();shot(*V[k],'/tmp/l_%s.png'%k,62,int(sys.argv[3]) if len(sys.argv)>3 else 800,int(sys.argv[3])*9//16 if len(sys.argv)>3 else 450,20,0);print(k,time.time()-t)
    if sys.argv[1]=='bake':
        BAKING=True;spp=int(sys.argv[2]);obs=setup(zs,(.62,.80,1),1.2,**shop_lights(p))
        for z in zs:
            if len(sys.argv)>3 and z.name not in sys.argv[3].split(','): continue
            R=bake(obs[z.name],z.size,spp,'');finish(R,labels(z),z.name)
