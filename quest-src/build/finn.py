# Finn himself: carved head and hands, turned arms, sewn clothes (from finn_cloth.py), leather, boots. Writes ../game/finn.bin
# Zones named sk_* are in the bind pose (arms out 40 degrees) and carry two skin numbers in the lightmap uv.
import bpy,sys,pickle,math,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from skimage.measure import marching_cubes
import lib
from lib import Zone,zone,rot,lin,hx,export
src=open('finn_cloth.py').read();exec(src[src.index('sst='):src.index('bpy.ops.wm.read_factory')])
rnd=np.random.default_rng(9);pi=math.pi;I3=np.eye(3);A_=lambda *v:np.array(v,float)
def noise(p,f,seed=0): # smooth value noise
    r=np.random.default_rng(seed).random((32,32,32))*2-1;return nd.map_coordinates(r,(p.reshape(-1,3)*f+16.37*(seed+1)).T,order=1,mode='grid-wrap').reshape(p.shape[:-1])
def deci(v,F,n):
    if len(F)<=n: return v,F
    o=obj('d',v,F);m=o.modifiers.new('d','DECIMATE');m.ratio=n/len(F);m.use_symmetry=False;e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();r=np.array([q.co[:] for q in e.vertices]),np.array([list(t.vertices) for t in e.loop_triangles]);bpy.data.objects.remove(o);return r
def grad(f,v,e=.0008):
    n=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def solid(f,lo,hi,h,n): v,F=mesh(f,lo,hi,h);v,F=deci(v,F,n);return v,F,grad(f,v)
def fnormal(v,F):
    c=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);n=np.zeros_like(v);[np.add.at(n,F[:,i],c) for i in range(3)];return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
PARTS=[] # zone, material, v, F, n, colour(n,3 linear), uv, skin, bind offset (R,t)
def add(z,mat,v,F,n,col,uv=None,skin=None,bind=(I3,A_(0,0,0)),ts=1.,ax=None):
    col=np.tile(lin(hx(col)),(len(v),1)) if isinstance(col,int) else np.asarray(col)
    if uv is None: v,F,n,col,uv,skin=boxuv(v,F,n,col,skin,ts,ax)
    PARTS.append([z,mat,v,F,n,col,uv,skin,bind])
def boxuv(v,F,n,col,skin,ts,ax): # flat projection from the nearest side, split where the side changes
    fn=np.abs(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]));k=fn.argmax(1) if ax is None else np.full(len(F),ax);key=(F+k[:,None]*len(v)).ravel();u,ix=np.unique(key,return_inverse=True);vi=u%len(v);kk=u//len(v);p=v[vi]
    uv=np.where((kk==0)[:,None],p[:,[1,2]],np.where((kk==1)[:,None],p[:,[0,2]],p[:,[1,0]]))/ts;return p,ix.reshape(F.shape),n[vi],col[vi],uv,None if skin is None else skin[vi]
def lathe(z,mat,prof,col,ts=1.,m=26,R=I3,t=(0,0,0),bind=(I3,A_(0,0,0)),sc=(1,1,1)): # turned on the lathe, grain along y
    pr=np.array(prof,float);a=np.linspace(0,2*pi,m+1);k=len(pr);v=np.stack([np.outer(pr[:,0],np.sin(a)),np.outer(pr[:,1],np.ones(m+1)),np.outer(pr[:,0],np.cos(a))],-1).reshape(-1,3)*np.array(sc)
    F=[];[F.extend([(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j),(i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j)]) for i in range(k-1) for j in range(m)];F=np.array(F)
    if pr[-1,1]<pr[0,1]: F=F[:,::-1]
    n=fnormal(v,F);g=n.reshape(k,m+1,3);g[:,0]=g[:,-1]=g[:,0]+g[:,-1];n=g.reshape(-1,3);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    if (n*(v*[1,0,1])).sum()<0: F=F[:,::-1];n=-n
    r=pr[:,0].max();uv=np.stack([np.outer(pr[:,1],np.ones(m+1)),np.outer(np.ones(k),a*r)],-1).reshape(-1,2)/ts;R=np.asarray(R);add(z,mat,v@R.T+np.array(t),F,n@R.T,col,uv,bind=bind)
def sphere(c,r,m=16,sc=(1,1,1)): return None
def ball(z,mat,c,r,col,ts=1.,m=20,sc=(1,1,1),bind=(I3,A_(0,0,0)),R=I3): lathe(z,mat,[(max(0,r*math.cos(a)),r*math.sin(a)) for a in np.linspace(-pi/2,pi/2,m//2+2)],col,ts,m,R,c,bind,sc)
PEL=A_(0,.93,0);BEL=PEL+[0,.10,0];CHE=BEL+[0,.19,0];HEA=CHE+[0,.345,.008]
# ---------- cloth
def garment(name,n,mat,col,tile,skin,shade):
    r,v,F=pickle.load(open('finn_%s.pkl'%name,'rb'));v=np.asarray(v);F=np.asarray(F);N=fnormal(v,F)
    if (N*(v-[0,1.1,0])).sum()<0: F=F[:,::-1];N=-N
    v1,F1=deci(v,F,n);T=cKDTree(v);d,i=T.query(v1,3);w=1/(d+1e-5);n1=(N[i]*w[...,None]).sum(1);n1/=np.linalg.norm(n1,axis=1,keepdims=True);r1=(r[i]*w[...,None]).sum(1)/w.sum(1)[:,None]
    # pattern pieces: front and back, seams down the sides; threads follow the cloth as it was cut
    s=np.sign(r1[F1].mean(1)[:,0]);limb=skin(r1)[:,1];fr=(r1[F1].mean(1)[:,2]>-.004).astype(int);key=(F1+fr[:,None]*len(v1)).ravel();u,ix=np.unique(key,return_inverse=True);vi=u%len(v1);F2=ix.reshape(F1.shape);uv=r1[vi][:,[0,1]].copy();fb=u//len(v1)
    ax=r1[vi];uv[:,0]=np.sign(ax[:,0]+1e-9)*np.abs(ax[:,0]);cz=np.abs(ax[:,2]);uv[:,0]+=np.sign(ax[:,0])*np.clip(.10-cz,0,.1)*.0
    c=np.tile(lin(hx(col)),(len(vi),1))*shade(r1[vi],v1[vi])[:,None];add('sk_'+name,mat,v1[vi],F2,n1[vi],c,uv/tile,skin(r1[vi]));return v,F,N
def torsoW(p): y=p[:,1];return .5*sst(.965,1.07,y)+.5*sst(1.08,1.20,y)
def shirtW(p):
    w=np.zeros(len(p))
    for s in(-1,1):
        q=p-mir(SHO,s);a=mir(ARM,s);t=q@a;rr=np.linalg.norm(q-t[:,None]*a,axis=1);w=np.maximum(w,sst(-.045,.075,t)*(1-sst(.085,.125,rr))*(p[:,0]*s>.08))
    return np.stack([torsoW(p),w],1)
def pantW(p):
    t=np.stack([(p-mir(HIP,s))@mir(LEG,s) for s in(-1,1)],1);t=np.where(p[:,0]<0,t[:,0],t[:,1]);return np.stack([sst(-.03,.13,t)*sst(-.004,.03,np.abs(p[:,0])+np.clip(t-.06,0,1)*.6),sst(.36,.50,t)],1)
def seam(r,v): return 1-.22*np.exp(-((r[:,2]+.004)/.004)**2)
SH=garment('shirt',7600,'linen',0xefe4cb,.40,shirtW,lambda r,v:seam(r,v)*(1+.05*noise(r,9,3))*(1-.16*sst(1.0,.95,r[:,1])))
def ps(r,v):
    kn=sum(np.exp(-(((r-mir(HIP+LEG*.43+A_(0,0,.07),s))/[.06,.075,.06])**2).sum(1)) for s in(-1,1));return seam(r,v)*(1+.07*noise(r,8,5))*(1+.38*kn)*(1-.12*sst(.35,.2,r[:,1]))
PA=garment('pants',7000,'twill',0x8a7656,.50,pantW,ps)
ALL=[SH,PA]
def bvh(): 
    V=[];Fs=[];k=0
    for v,F,_ in ALL: V+=v.tolist();Fs+=(F+k).tolist();k+=len(v)
    return BVHTree.FromPolygons(V,Fs)
def hems(name,r,mat,col,tile,skin,pick):
    rr,v,F=pickle.load(open('finn_%s.pkl'%name,'rb'));e={}
    for a,b in np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]): e[(a,b)]=1
    nx={a:b for a,b in e if (b,a) not in e};seen=set()
    for a in list(nx):
        if a in seen: continue
        L=[a];seen.add(a);b=nx.get(a)
        while b is not None and b not in seen: L.append(b);seen.add(b);b=nx.get(b)
        if len(L)<30 or not pick(rr[L].mean(0)): continue
        p=np.stack([nd.gaussian_filter1d(v[L][:,i],4,mode='wrap') for i in range(3)],1);q=np.stack([nd.gaussian_filter1d(rr[L][:,i],4,mode='wrap') for i in range(3)],1);c=p.mean(0);s=np.r_[0,np.cumsum(np.linalg.norm(np.roll(p,-1,0)-p,axis=1))];k=64;t=np.linspace(0,s[-1],k,endpoint=False);P=np.stack([np.interp(t,s,np.r_[p[:,i],p[0,i]]) for i in range(3)],1);Q=np.stack([np.interp(t,s,np.r_[q[:,i],q[0,i]]) for i in range(3)],1)
        tn=np.roll(P,-1,0)-np.roll(P,1,0);tn/=np.linalg.norm(tn,axis=1,keepdims=True);out=P-c;up=np.cross(tn,out);up=up.mean(0);up/=np.linalg.norm(up);out-=np.outer(out@up,up);out/=np.linalg.norm(out,axis=1,keepdims=True);up*=np.sign(up[1]);m=12
        # a turned-up cuff: flat outside, soft fold at the bottom
        prof=[(.000,-.004),(.006,-.012),(.013,-.008),(.0155,.004),(.0165,.018),(.0165,.030),(.013,.036),(.006,.034),(.002,.020),(-.004,.012),(-.006,.002),(-.004,-.004)];prof=[(a*r,b*r) for a,b in prof];wob=np.stack([nd.gaussian_filter1d(rnd.standard_normal(k),3,mode='wrap') for _ in prof],1)*.0035
        V=np.stack([P+out*(a+wob[:,j:j+1])+up*(b+wob[:,(j+3)%m:(j+3)%m+1]) for j,(a,b) in enumerate(prof)],1).reshape(-1,3);f=[]
        for i in range(k):
            for j in range(m): a,b,d,g=i*m+j,((i+1)%k)*m+j,i*m+(j+1)%m,((i+1)%k)*m+(j+1)%m;f+=[(a,b,d),(b,g,d)]
        f=np.array(f);n=fnormal(V,f)
        if (n*(V-np.repeat(P,m,0))).sum()<0: f=f[:,::-1];n=-n
        uv=np.stack([np.repeat(np.arange(k)/k*s[-1],m),np.tile(np.arange(m)*.0085,k)],1);sk=skin(np.repeat(Q,m,0));co=np.tile(lin(hx(col)),(len(V),1))*(1+.05*rnd.standard_normal(len(V)))[:,None];add('sk_'+name,mat,V,f,n,co,uv/tile,sk);ALL.append((V,f,n))
hems('shirt',1.0,'linen',0xeadfc4,.40,shirtW,lambda c:abs(c[0])>.2);hems('pants',1.15,'twill',0x927d5a,.50,pantW,lambda c:c[1]<.5)
# ---------- leather bands laid on the cloth by casting rays at it
def band(z,rays,w,th,mat,col,skin,closed=False,lift=.002,cross=5,stitch=None,smooth=3,tile=.5):
    B=bvh();n=len(rays);H=np.zeros((n,cross,3));Nn=np.zeros_like(H);ds=[]
    for i,(o,d,s) in enumerate(rays):
        for j in range(cross):
            q=o+s*(j/(cross-1)-.5)*w;h=B.ray_cast(Vector(q),Vector(d),2.);H[i,j]=(1e9 if h[0] is None else h[3]);Nn[i,j]=q
    D=H[...,0].copy();D[D>1e8]=np.nan
    for j in range(cross): x=D[:,j];g=np.isnan(x);x[g]=np.interp(np.flatnonzero(g),np.flatnonzero(~g),x[~g])
    mode='wrap' if closed else 'nearest';D=np.minimum(nd.minimum_filter1d(D,5,0,mode=mode),D.min(1,keepdims=True)+.004);D=nd.gaussian_filter1d(D,smooth,0,mode=mode)-lift
    dr=np.array([r[1] for r in rays]);bot=Nn+dr[:,None]*(D[...,None]+.004);top=Nn+dr[:,None]*(D-th)[...,None];top[:,0]+=dr*th*.45;top[:,-1]+=dr*th*.45
    ring=np.concatenate([top,bot[:,::-1]],1);m=ring.shape[1];V=ring.reshape(-1,3);f=[]
    for i in range(n if closed else n-1):
        for j in range(m): a,b,c,g=i*m+j,((i+1)%n)*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m;f+=[(a,b,c),(b,g,c)]
    f=np.array(f);N=fnormal(V,f)
    if (N.reshape(n,m,3)[:,2]*dr).sum()>0: f=f[:,::-1];N=-N
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(top[:,cross//2],axis=0),axis=1))];uv=np.stack([np.repeat(L,m),np.tile(np.r_[np.arange(cross)/(cross-1)*w,w+.01+np.arange(cross)/(cross-1)*w],n)],1)/tile
    e=np.tile(np.r_[np.array([.62]+[1.]*(cross-2)+[.62]),np.full(cross,.5)],n);co=np.tile(lin(hx(col)),(len(V),1))*(e*(1+.10*noise(V,14,7)))[:,None];add(z,mat,V,f,N,co,uv,skin(V) if skin else None);ALL.append((V,f,N))
    if stitch:
        out=[];q=.008
        for sd in(0,-1):
            for s in np.arange(q,L[-1]-q,q*1.45):
                P=lambda s:A_(*[np.interp(s,L,(top[:,sd]*.76+top[:,1 if sd==0 else -2]*.24)[:,k]) for k in range(3)]);i=np.searchsorted(L,s).clip(0,n-1);out.append((P(s-q*.42)-dr[i]*.0012,P(s+q*.42)-dr[i]*.0012,-dr[i]))
        threads(z,out,.0014,stitch,skin)
    return top,-dr,L
def threads(z,segs,r,col,skin=None,mat='linen',bind=(I3,A_(0,0,0))):
    V=[];f=[];N=[]
    for a,b,u in segs:
        a,b,u=map(np.asarray,(a,b,u));t=b-a;t=t/np.linalg.norm(t);s=np.cross(t,u);s/=np.linalg.norm(s);k=len(V);mid=(a+b)/2+u*r*.9
        for p,sc in((a-u*r*.5,.5),(mid,1.),(b-u*r*.5,.5)):
            for d in(s,u,-s): V.append(p+d*r*sc);N.append(d)
        for i in(0,3): f+=[(k+i,k+i+3,k+i+1),(k+i+1,k+i+3,k+i+4),(k+i+1,k+i+4,k+i+2),(k+i+2,k+i+4,k+i+5)]
    V=np.array(V);f=np.array(f);N=np.array(N);c=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]]);bad=(c*N[f].sum(1)).sum(1)<0;f[bad]=f[bad][:,::-1];add(z,mat,V,f,N,col,V[:,:2]/.1,skin(V) if skin else None,bind)
LE=0x8a5530;TH=0xe6d2a0
kn=lambda p:np.stack([torsoW(p),np.zeros(len(p))],1)
def sheet(z,O,Dv,lift,th,mat,col,skin,tile,smooth=(2,2),ripple=0,stitch=None,edges=(1,1,1,1),pool=5):
    """a panel of cloth laid on whatever is under it; O, Dv: rays [row][col]"""
    B=bvh();O=np.asarray(O,float);Dv=np.asarray(Dv,float);n,m=O.shape[:2];D=np.full((n,m),np.nan)
    for i in range(n):
        for j in range(m):
            h=B.ray_cast(Vector(O[i,j]),Vector(Dv[i,j]),2.)
            if h[0] is not None: D[i,j]=h[3]
    g=np.isnan(D)
    if g.any(): ix=nd.distance_transform_edt(g,return_distances=False,return_indices=True);D=D[tuple(ix)]
    D=nd.minimum_filter(D,pool,mode='nearest');D=nd.gaussian_filter(D,smooth,mode='nearest')-lift
    D=D-ripple
    T=O+Dv*D[...,None];Bk=O+Dv*(D+th)[...,None];V=np.concatenate([T.reshape(-1,3),Bk.reshape(-1,3)]);k=n*m;f=[];q=lambda i,j:i*m+j
    for i in range(n-1):
        for j in range(m-1): a,b,c,d=q(i,j),q(i+1,j),q(i,j+1),q(i+1,j+1);f+=[(a,b,c),(b,d,c),(a+k,c+k,b+k),(b+k,c+k,d+k)]
    f=np.array(f);N=np.zeros_like(V);fn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]])
    if (fn[::4]*(-Dv[:-1,:-1].reshape(-1,3))).sum()<0: f=f[:,::-1];fn=-fn
    [np.add.at(N,f[:,i],fn) for i in range(3)];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    rim=[[q(0,j) for j in range(m)],[q(i,m-1) for i in range(n)],[q(n-1,j) for j in range(m)][::-1],[q(i,0) for i in range(n)][::-1]];rv=[];rf=[];rn=[]
    cen=T.reshape(-1,3).mean(0)
    for L in rim:
        for a,b in zip(L[:-1],L[1:]):
            p=[V[a],V[b],V[a+k],V[b+k]];o=np.cross(V[b]-V[a],V[a+k]-V[a]);o/=np.linalg.norm(o)+1e-12;mid=(V[a]+V[b])/2;w=len(rv);sg=1 if o@(mid-T.reshape(-1,3)[np.linalg.norm(T.reshape(-1,3)-mid,axis=1).argsort()[6:14]].mean(0))>0 else -1;o=o*sg;rv+=p;rn+=[o]*4;t=[(w,w+1,w+2),(w+1,w+3,w+2)];rf+=t if sg>0 else [x[::-1] for x in t]
    L1=np.r_[0,np.cumsum(np.linalg.norm(np.diff(T[:,m//2],axis=0),axis=1))];W1=np.stack([np.r_[0,np.cumsum(np.linalg.norm(np.diff(T[i],axis=0),axis=1))] for i in range(n)]);W1-=W1[:,m//2:m//2+1];uv=np.stack([W1,np.repeat(L1[:,None],m,1)],-1).reshape(-1,2)/tile;uv=np.concatenate([uv,uv,np.array(rv)[:,:2]/tile])
    V2=np.concatenate([V,np.array(rv)]);F2=np.concatenate([f,np.array(rf)+len(V)]);N2=np.concatenate([N,np.array(rn)]);u=noise(V2,13,3);w=np.clip(noise(V2,34,6)*.9+noise(V2,90,2)*.7-.35,0,1);c=np.tile(lin(hx(col)),(len(V2),1))*(1+.16*u)[:,None];c=c+(lin(hx(0xcdb88e))-c)*(w*.42)[:,None]
    add(z,mat,V2,F2,N2,c,uv,skin(V2) if skin else None);ALL.append((V2,F2,N2))
    if stitch:
        for e,L in zip(edges,rim):
            if not e: continue
            P=np.array([V[a] for a in L]);I=np.array([a//m for a in L]),np.array([a%m for a in L]);inn=np.stack([np.clip(I[0],1,n-2),np.clip(I[1],1,m-2)]);Q=T[inn[0],inn[1]];dirn=Q-P;dirn/=np.maximum(np.linalg.norm(dirn,axis=1,keepdims=True),1e-9);P=P+dirn*.0075;nr=N[np.array(L)];S=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];o=[]
            for s_ in np.arange(.010,S[-1]-.010,.0125): at=lambda x:A_(*[np.interp(x,S,P[:,i]) for i in range(3)]);nn=A_(*[np.interp(s_,S,nr[:,i]) for i in range(3)]);o.append((at(s_-.0036)+nn*.0022,at(s_+.0036)+nn*.0022,nn))
            if o: threads(z,o,.0013,stitch,skin)
    return T,N[:k].reshape(n,m,3)
def belt(): return [(A_(math.sin(a)*.5,1.004,math.cos(a)*.5),A_(-math.sin(a),0,-math.cos(a)),A_(0,1,0)) for a in np.linspace(0,2*pi,72,endpoint=False)]
band('sk_shirt',[(A_(.004,y,.5),A_(0,0,-1),A_(1,0,0)) for y in np.linspace(1.02,1.44,34)],.030,.0022,'linen',0xe4d7ba,shirtW,lift=.0015,smooth=2,tile=.40)
bt,_,_=band('sk_belt',belt(),.040,.0065,'leather',0x5a3620,lambda p:np.zeros((len(p),2)),closed=True,lift=.003,stitch=0xcdb27c,smooth=5)
while PARTS[-1][0]=='sk_belt': PARTS.pop()
ALL.pop()
def brace(s): 
    o=[];c=A_(0,1.21,-.004)
    for a in np.linspace(-.335*pi,1.20*pi,64): d=A_(0,math.sin(a),math.cos(a));o.append((c+A_(s*(.088-.030*max(0,-math.cos(a))),0,0)+d*.5,-d,A_(1,0,0)))
    return o
# the shirt blouses over the belt: close the gap all the way round
_B=bvh();_c=bt.mean(1);_m=len(_c);_V=[]
for i in range(_m):
    p=_c[i];o=p*[1,0,1];r0=np.linalg.norm(o);d=o/r0;h_=None
    for y in(1.066,1.080,1.095):
        q=BVHTree.FromPolygons(SH[0].tolist(),SH[1].tolist()).ray_cast(Vector(d*.5+[0,y,0]),Vector(-d),.6) if i==0 and y<0 else SB_.ray_cast(Vector(d*.5+[0,y,0]),Vector(-d),.6) if 'SB_' in globals() else None
        if q is None: SB_=BVHTree.FromPolygons(SH[0].tolist(),SH[1].tolist());q=SB_.ray_cast(Vector(d*.5+[0,y,0]),Vector(-d),.6)
        if q[0] is not None: h_=(np.linalg.norm(np.array(q[0])*[1,0,1]),y);break
    r1,y1=h_ if h_ else (r0-.01,1.08);w=.0035*math.sin(i*1.9)+.0025*math.sin(i*.83+1);_V.append([d*(r0-.012)+[0,1.004,0],d*(r0-.004+w*.5)+[0,1.024,0],d*(max(r0-.001,r1+.004)+w)+[0,1.040,0],d*((r0+r1*2)/3+.003+w*.6)+[0,1.056,0],d*(r1-.0025)+[0,y1+.004,0]])
_V=np.array(_V);_V=nd.gaussian_filter1d(_V,.8,0,mode='wrap').reshape(-1,3);_F=[]
for i in range(_m):
    for j in range(4): a,b,c_,g=i*5+j,((i+1)%_m)*5+j,i*5+j+1,((i+1)%_m)*5+j+1;_F+=[(a,b,c_),(b,g,c_)]
_F=np.array(_F);_N=fnormal(_V,_F)
if (_N*(_V*[1,0,1])).sum()<0: _F=_F[:,::-1];_N=-_N
add('sk_shirt','linen',_V,_F,_N,np.tile(lin(hx(0xe6dabf)),(len(_V),1)),np.stack([np.repeat(np.arange(_m)*.0125,5),np.tile(np.arange(5)*.016,_m)],1)/.40,shirtW(_V));ALL.append((_V,_F,_N))
# ---------- the shop apron: canvas bib, split skirt so each half goes with its own leg, leather straps crossed behind
AP=0x44566c;AS=0xc9b283
ys=np.linspace(1.322,.998,30);O=[];Dd=[]
for y in ys:
    t=sst(1.10,1.032,y);ha=np.interp(y,[1.0,1.03,1.06,1.10,1.18,1.322],[1.92,1.86,1.52,1.12,.86,.62]);r=[]
    for a in np.linspace(-ha,ha,33): d=A_(math.sin(a),0,math.cos(a));O.append(A_(0,y,-.012)+d*.5);Dd.append(-d)
O=np.array(O).reshape(30,33,3);Dd=np.array(Dd).reshape(30,33,3)
BT,BN=sheet('sk_apron',O,Dd,.0045,.0034,'twill',AP,kn,.42,(2.2,1.6),0,AS,(1,1,0,1))
ys=np.linspace(1.012,.585,34)
for s in(-1,1):
    O=[];Dd=[];rp=np.zeros((34,22));lf=np.zeros((34,22))
    for i,y in enumerate(ys):
        cx=.085+max(0,.90-y)*math.tan(LG);a0=-math.atan2(cx-.0045,.115)*np.interp(y,[.58,.85,1.01],[.92,1,1]);a1=np.interp(y,[.58,.80,1.0],[1.18,1.42,1.60])
        for j,u in enumerate(np.linspace(0,1,22)): a=a0+(a1-a0)*u;d=A_(s*math.sin(a),0,math.cos(a));O.append(A_(s*cx,y,-.004)+d*.42);Dd.append(-d);k=sst(.95,.60,y);rp[i,j]=k*(.0045*math.sin(u*9+s*1.3+y*3)+.003*math.sin(u*17+s));lf[i,j]=.0050+.011*k
    sheet('sk_skirt',np.array(O).reshape(34,22,3),np.array(Dd).reshape(34,22,3),lf,.0034,'twill',AP,pantW,.42,(3.2,1.8),rp,AS,(0,1,1,1),7)
    # a deep pocket on each half
    O=[];Dd=[]
    for y in np.linspace(.905,.765,12):
        cx=.085+max(0,.90-y)*math.tan(LG)
        for u in np.linspace(0,1,12): a=-.10+u*.98;d=A_(s*math.sin(a),0,math.cos(a));O.append(A_(s*cx,y,-.004)+d*.42);Dd.append(-d)
    bul=.0055*np.outer(np.sin(np.linspace(.6,pi,12)),np.sin(np.linspace(0,pi,12)))+.0035*np.outer(np.linspace(1,0,12)**2,np.ones(12));sheet('sk_skirt',np.array(O).reshape(12,12,3),np.array(Dd).reshape(12,12,3),.0022,.0030,'twill',0x3c4d62,pantW,.42,(1.5,1.5),bul,AS,(1,1,1,1),3)
# bib pocket, sewn in two: rule and pencils
O=[];Dd=[]
for y in np.linspace(1.262,1.172,10):
    for x in np.linspace(-.058,.058,16): O.append(A_(x,y,.5));Dd.append(A_(0,0,-1))
xx=np.linspace(-.058,.058,16);bul=np.outer(np.linspace(1,.15,10),.0070*np.abs(np.cos((xx-.014)/.058*pi*.9))**.6*(np.abs(xx)<.054)+.001);PT,PN=sheet('sk_apron',np.array(O).reshape(10,16,3),np.array(Dd).reshape(10,16,3),.0022,.0028,'twill',0x3c4d62,kn,.42,(1,1),bul,AS,(1,1,1,1),3)
def xback(s):
    o=[];c=A_(0,1.21,-.004)
    for a in np.linspace(.205*pi,1.30*pi,62): d=A_(0,math.sin(a),math.cos(a));x=np.interp(a/pi,[.2,.36,.5,.66,.95,1.3],[.066,.082,.088,.070,.010,-.070]);o.append((c+A_(s*x,0,0)+d*.5,-d,A_(1,0,0)))
    return o
for s in(-1,1): band('sk_strap',xback(s),.026,.0045,'leather',0x7a4c2b,kn,lift=.002,stitch=TH,smooth=3)
bt,_,_=band('sk_belt',belt(),.042,.0065,'leather',0x5a3620,lambda p:np.zeros((len(p),2)),closed=True,lift=.003,stitch=0xcdb27c,smooth=5)
# buttons, buckle, brace clips
B=bvh();hit=lambda o,d:np.array(B.ray_cast(Vector(o),Vector(d),2.)[0])
def rbox(p,c,h,r): q=np.abs(p-np.array(c))-(np.array(h)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def pmesh(z,mat,f,lo,hi,h,n,col,ts=1.,bind=(I3,A_(0,0,0)),skin=None,colf=None,ax=None,shift=None):
    v,F,N=solid(f,lo,hi,h,n);c=np.tile(lin(hx(col)),(len(v),1)) if colf is None else colf(v,N);v=v if shift is None else v+shift;add(z,mat,v,F,N,c,None,skin(v) if skin else None,bind,ts,ax);return v,F,N
for y in(1.362,):
    p=hit((.004,y,.5),(0,0,-1));lathe('sk_shirt','birch',[(0,-.002),(.0095,-.002),(.0105,.001),(.009,.0035),(.0065,.0030),(.005,.002),(0,.002)],0x9a7048,.5,16,rot(0,pi/2),p+[0,0,.0005]);PARTS[-1][7]=shirtW(PARTS[-1][2])
    threads('sk_shirt',[(p+[-.003,a,.0035],p+[.003,a,.0035],A_(0,0,1)) for a in(-.0018,.0018)],.0008,0xf4ecd8,shirtW)
zb=bt[0,:,2].max()
pmesh('pelvis','brass',lambda p:np.maximum(np.minimum(np.abs(rbox(p,(0,0,0),(.033,.029,.02),.010))-.0036,rbox(p,(.006,0,0),(.026,.0032,.004),.002)),np.abs(p[...,2])-.0042),(-.045,-.04,-.012),(.045,.04,.012),.0018,1300,0xe8bd62,1.,(I3,PEL),shift=A_(0,1.004,zb+.004)-PEL)
for s in(-1,1):
    p=hit((s*.064,1.306,.5),(0,0,-1));pmesh('sk_strap','brass',lambda q:np.maximum(np.abs(rbox(q,(0,0,0),(.0185,.0125,.02),.004))-.0026,np.abs(q[...,2])-.003),(-.03,-.025,-.008),(.03,.025,.008),.0018,500,0xe0b45a,skin=kn,shift=p+[0,0,.003])
    for dx in(-.007,.007): p=hit((s*.064+dx,1.283,.5),(0,0,-1));lathe('sk_strap','brass',[(0,-.001),(.0040,-.001),(.0038,.001),(.002,.0024),(0,.0027)],0xe0b45a,1,12,rot(0,pi/2),p);PARTS[-1][7]=kn(PARTS[-1][2])
# ---------- scarf
S0=A_(0,1.468,.002)
def scarf(p):
    q=p-S0;c,s=math.cos(.20),math.sin(.20);q=np.stack([q[...,0],q[...,1]*c+q[...,2]*s,q[...,2]*c-q[...,1]*s],-1);a=np.arctan2(q[...,0],q[...,2]*1.12);R=np.hypot(q[...,0],q[...,2]*1.12);t=np.arctan2(q[...,1],R-.076);r=np.hypot(R-.076,q[...,1]*.88)
    fold=.0050*np.sin(5*t+3*a+2.4*np.sin(a*2+.6))+.0028*np.sin(9*t-5*a+1.7*np.sin(3*a))+.003*noise(p,22,2);d=r-(.026+.004*np.cos(a))-fold
    k=ell(p,(.034,1.428,.108),(.021,.019,.016))-.0022*np.sin((p[...,0]*260+p[...,1]*190));d=smin(d,k,.006)
    for (x0,y0,z0),(x1,y1,z1),w0,w1,ph in(((.036,1.42,.112),(.062,1.342,.140),.012,.030,0.),((.030,1.42,.112),(.012,1.352,.142),.011,.026,2.)):
        a0=A_(x0,y0,z0);b0=A_(x1,y1,z1);D=b0-a0;t=np.clip(((p-a0)@D)/(D@D),0,1);q=p-a0-t[...,None]*D;w=w0+(w1-w0)*t;side=q[...,0]/w;rip=.0065*t*np.sin(side*3.3+ph)+.003*np.sin(side*7+ph+t*4)*t;e=np.sqrt((q[...,0]/w)**2+(q[...,1]/.012)**2);d=smin(d,np.maximum(np.abs(q[...,2]-rip)-.0032,(e-1)*.012),.004)
    return d
def sc_col(v,N):
    c=np.tile(lin(hx(0xb23a2c)),(len(v),1));return c*(1+.12*noise(v,16,1))[:,None]
pmesh('scarf','linen',scarf,(-.13,1.28,-.12),(.13,1.52,.17),.0032,6200,0,.32,(I3,CHE),colf=sc_col,shift=-CHE)
ALL.append((PARTS[-1][2]+CHE,PARTS[-1][3],PARTS[-1][4]))
# ---------- head
SK=0xf3d9b2;EYE=A_(.0405,.1005,.0815)
def head(p):
    x=np.abs(p[...,0]);y=p[...,1];z=p[...,2];q=np.stack([x,y,z],-1)
    d=ell(q,(0,.108,-.006),(.099,.121,.108));d=smin(d,ell(q,(0,.036,.020),(.066,.070,.074)),.045);d=smin(d,ell(q,(.047,.063,.058),(.032,.028,.032)),.034);d=smin(d,ell(q,(0,-.008,.066),(.028,.022,.026)),.026)
    d=smin(d,cone(q,(.014,.126,.098),(.066,.128,.076),.0095,.007),.020);d=-smin(-d,ell(q,(.041,.101,.118),(.030,.0205,.024)),.013)
    d=smin(d,cone(q,(0,.118,.096),(0,.074,.1165),.0080,.0115),.013);d=smin(d,ell(q,(0,.0700,.1195),(.0142,.0125,.0130)),.007);d=smin(d,ell(q,(.0125,.0665,.1105),(.0080,.0080,.0105)),.007);d=-smin(-d,ell(q,(.0068,.0580,.1165),(.0038,.0042,.0055)),.003)
    e=ell(q,(.1035,.088,-.012),(.0125,.034,.0225));e=-smin(-e,ell(q,(.1135,.090,-.006),(.0085,.022,.0135)),.004);d=smin(d,e,.010)
    # lids over the eyeball
    r=np.linalg.norm(q-EYE,axis=-1);w=np.sqrt(np.clip(1-((x-.0405)/.0238)**2,0,1));yo=.1005+.0128*w-.0010*(x-.040)/.02;yu=.1005-.0098*w
    d=np.maximum(d,.0222-r);lid=np.maximum(np.abs(r-.0243)-.0025,np.minimum(yo-y,y-yu));lid=np.maximum(np.maximum(lid,.064-z),np.abs(x-.043)-.033);d=smin(d,lid,.0032)
    m=sst(.031,.014,x)*sst(.055,.075,z);ym=.0345+.0060*(x/.026)**2+.0012*(p[...,0]/.026)
    d-=m*(.0030*np.exp(-((y-ym-.0050)/.0040)**2)*(1-.4*np.exp(-(x/.005)**2))+.0044*np.exp(-((y-ym+.0070)/.0052)**2)-.0046*np.exp(-((y-ym)/.0017)**2)-.0020*np.exp(-((y-ym+.0175)/.005)**2))
    d+=.0022*np.exp(-((x-.0315)/.004)**2-((y-.041)/.007)**2)*sst(.05,.07,z)
    nk=np.minimum(cone(q,(0,-.095,-.004),(0,.0,-.006),.040,.043),9);d=smin(d,nk,.022);return d+.0011*noise(p,38,4)+.0009*noise(p,75,6)
def hcol(v,N):
    x=np.abs(v[:,0]);y,z=v[:,1],v[:,2];c=np.tile(lin(hx(SK)),(len(v),1));ch=np.exp(-((x-.054)/.020)**2-((y-.062)/.018)**2)*(z>.04);nz_=np.exp(-((x)/.014)**2-((y-.066)/.013)**2)*(z>.11);ym=.0345+.0060*(x/.026)**2;lp=np.exp(-((y-ym+.001)/.0072)**2)*sst(.027,.017,x)*(z>.07)
    c=c*(1-.26*(ch*.8+nz_*.6)[:,None]*A_(.05,.75,1.));c=c*(1-lp[:,None]*.38*A_(.22,.85,1.));gr=np.exp(-((y-ym)/.0020)**2)*sst(.030,.020,x)*(z>.07);return c*(1-.55*gr[:,None])*(1+.05*noise(v,40,8))[:,None]
HB=(I3,HEA)
pmesh('head','birch',head,(-.125,-.10,-.125),(.125,.24,.15),.0024,10500,0,1.35,HB,colf=hcol,ax=2)
for s in(-1,1): # glass eyes
    a=np.r_[np.linspace(0,.30,4),np.linspace(.32,.62,6),np.linspace(.65,.72,3),np.linspace(.78,2.2,8)];pr=[(math.sin(t),math.cos(t)) for t in a];gz=rot(-s*.04+.0,-.02);k0=len(PARTS);lathe('eyes','eye',[(r*.0217,h*.0217) for r,h in pr],0xffffff,1.,28,gz@rot(0,pi/2),(s*EYE[0],EYE[1],EYE[2]),HB)
    P=PARTS[-1];t=np.repeat(a,29);th=np.tile(np.arange(29),len(a));iris=lin(hx(0x7a4a22))*(1+.45*np.sin(th*2.3+np.sin(th*5.1))*.5)[:,None]*(.75+1.1*sst(.55,.32,t))[:,None];c=np.where((t<.31)[:,None],lin(hx(0x070504)),np.where((t<.63)[:,None],iris,np.where((t<.73)[:,None],lin(hx(0x2a1a10)),lin(hx(0xf3eada))*(1-.25*sst(.9,1.5,t))[:,None])));P[5]=c
def browf(p):
    d=head(p);x=np.abs(p[...,0]);t=np.clip((x-.016)/.054,0,1);yb=.1455+.0075*np.sin(t*2.3)-.005*t+.0022*np.sign(p[...,0]);w=.0062*(1-.55*t)*np.minimum(1,.35+t*6);h=.0032*(1+.5*np.sin((x*1.0+p[...,1]*.55)*1500))*1.
    return np.maximum(np.maximum(d-h,-d-.003),np.maximum(np.abs(p[...,1]-yb)-w,np.maximum(np.abs(x-.043)-.028,.03-p[...,2])))
pmesh('hair','walnut',browf,(-.08,.12,.05),(.08,.165,.125),.0017,1500,0x5a3a26,1.,HB)
# carved hair: locks laid out from the crown, each cut in with a gouge
CR=A_(-.018,.226,-.045);LK=[]
for i in range(210):
    k=(i+.5)/210;ph=math.acos(1-k*1.28);th=i*2.39996;n=A_(math.sin(ph)*math.sin(th),math.cos(ph),math.sin(ph)*math.cos(th));c=A_(0,.108,-.006);p=c+n*A_(.099,.121,.108)
    front=n[2]>.0;hl=.186+.008*math.sin(n[0]*5) if front else .10-.075*sst(.15,-.75,n[2])
    if front and p[1]<hl and abs(p[0])<.085: continue
    if not front and p[1]<hl-.03: continue
    if abs(p[0])>.082 and p[1]<.118 and p[2]>-.045: continue
    path=[p*1.];d=(p-CR);d-=n*(d@n);d/=np.linalg.norm(d)+1e-9;sw=A_(.75,.15,.35) if front else A_(.12*np.sign(p[0]),-.9,-.1);L=.060 if front else .058;q=p.copy()
    for j in range(5):
        nn=(q-c)/A_(.099,.121,.108)**2;nn/=np.linalg.norm(nn);g=d*(.75-.10*j)+sw*(.30+.13*j)+A_(*rnd.normal(0,.22,3));g-=nn*(g@nn)*.92;g/=np.linalg.norm(g);q=q+g*L/5;l=np.linalg.norm((q-c)/A_(.099,.121,.108));q=c+(q-c)*max(1,1.0/l);path.append(q+nn*(.008+(.014 if front else .004)*math.sin((j+1)/5*2.4)))
    LK.append((path,.0125+.0035*rnd.random()))
lo=A_(-.135,-.005,-.15);hh=.0030;shp=(A_(.135,.275,.14)-lo)/hh;shp=np.ceil(shp).astype(int);G=np.stack(np.meshgrid(*[lo[i]+np.arange(shp[i])*hh for i in range(3)],indexing='ij'),-1)
hd=head(G);capm=np.maximum(ell(G,(0,.110,-.008),(.103,.126,.112)),np.minimum(1e3,.176+.09*sst(.05,.10,np.abs(G[...,0]))*-1.0-G[...,1]+np.where(G[...,2]<-.02,.06+(-.02-G[...,2])*.7,-G[...,2]*-.10)));D=np.full(shp,1.)
for path,r in LK:
    P=np.array(path);a=((P.min(0)-r*2-lo)/hh).astype(int).clip(0);b=((P.max(0)+r*2-lo)/hh).astype(int)+2;s=tuple(slice(a[i],min(b[i],shp[i])) for i in range(3));g=G[s];d=np.full(g.shape[:3],1.)
    for j in range(5): d=smin(d,cone(g,P[j],P[j+1],r*(1-.13*j),r*(1-.13*(j+1))-.0008*j),.003)
    D[s]=smin(D[s],d,.0022)
D=smin(D,capm,.004);D=np.maximum(D,-(hd+.004));gf=nd.gaussian_filter(D,.5);v,F,_,_=marching_cubes(gf,0,spacing=(hh,)*3);v+=lo
N=fnormal(v,F);v1,F1=deci(v,F,8000);_,i=cKDTree(v).query(v1);dep=head(v1);c=np.tile(lin(hx(0x7a5236)),(len(v1),1))*(.55+.6*sst(.004,.022,dep))[:,None]*(1+.10*noise(v1,30,2))[:,None];add('hair','walnut',v1,F1,N[i],c,None,None,HB,1.1,2)
# ---------- Dot's own things: a ribbed wool hat with a rolled brim, and a braid
HC=A_(0,.128,-.010)
def knit(p,n,row): # rows of little v stitches
    q=p-HC;a=np.arctan2(q[...,0],q[...,2]);u=a*n/(2*pi);f=u-np.floor(u)-.5;v=p[...,1]/row+np.abs(f)*1.1;return .0024*np.cos(2*pi*f)+.0011*np.cos(2*pi*v)
def hat(p):
    q=p.copy();q[...,1]=p[...,1]-np.clip(-p[...,2],-.1,.1)*-.18;d=ell(q,HC,(.137,.142,.143));d=np.maximum(np.maximum(d,-(d+.010)),.168-q[...,1])-knit(p,46,.0105)*sst(.275,.24,p[...,1])
    r=q-HC;R=np.hypot(r[...,0]/.137,r[...,2]/.143)*.140;b=np.sqrt(((R-.1385)/.0125)**2+((q[...,1]-.183)/.0235)**2)-1;d=smin(d,b*.0115-knit(p,38,.0125)*1.15,.003)
    o=p-A_(0,.286,-.030);l=np.linalg.norm(o,axis=-1);return smin(d,l-.032-.007*noise(p,95,1)-.004*noise(p,190,2),.004)
pmesh('dothat','linen',hat,(-.17,.13,-.18),(.17,.335,.16),.0033,8200,0,.16,HB,colf=lambda v,N:np.tile(lin(hx(0xe6a92e)),(len(v),1))*(1+.10*noise(v,60,3)+90*(knit(v,46,.0105)-.0012))[:,None])
def braid(p):
    d=np.full(p.shape[:-1],1.)
    for k in range(3):
        t=np.linspace(0,1,25);w=.0165*(1-.35*t);x=w*np.sin(t*15+k*2*pi/3);z=.0085*np.sin(2*(t*15+k*2*pi/3));P=np.stack([.062+.022*t+x,.075-.235*t,-.112+.018*np.sin(t*3)+z],1)
        for i in range(24): d=np.minimum(d,cone(p,P[i],P[i+1],.0125*(1-.3*t[i]),.0125*(1-.3*t[i+1])))
    e=ell(p,(.086,-.190,-.106),(.013,.034,.012))-.0025*np.sin(p[...,0]*700);d=np.minimum(d,e);b=ell(p,(.084,-.160,-.107),(.0165,.0065,.015));return np.minimum(d+.0010*np.sin((p[...,0]+p[...,1]*.6)*900),b)
pmesh('dotbraid','walnut',braid,(.02,-.24,-.15),(.13,.10,-.06),.0030,3600,0xa8693c,1.,HB)
# ---------- arms, hands
def armB(s,k): a=mir(ARM,s);R=np.stack([np.cross(-a,A_(0,0,1)),-a,A_(0,0,1)],1);return (R,mir(SHO,s)+a*k)
UB=armB(1,0);FB=armB(1,.30);HBn=armB(1,.56);W=0xe9c493
lathe('uarm','birch',[(0,.055),(.030,.047),(.050,.024),(.055,0),(.050,-.024),(.040,-.045),(.041,-.10),(.046,-.17),(.0445,-.225),(.037,-.252),(.031,-.262),(.030,-.270),(0,-.272)],W,.9,28,bind=UB)
ball('uarm','walnut',(0,-.30,0),.0345,0xa9764c,.5,24,bind=UB)
lathe('uarm','brass',[(0,.0),(.0085,.0),(.0095,.002),(.0075,.0045),(0,.0052)],0xe8bd62,1,14,rot(0,0,-pi/2),(.0335,-.30,0),UB);lathe('uarm','brass',[(0,.0),(.0085,.0),(.0095,.002),(.0075,.0045),(0,.0052)],0xe8bd62,1,14,rot(0,0,pi/2),(-.0335,-.30,0),UB)
lathe('farm','birch',[(0,-.022),(.027,-.024),(.033,-.031),(.0415,-.055),(.0435,-.085),(.040,-.13),(.031,-.185),(.0265,-.215),(.0275,-.224),(.024,-.234),(0,-.236)],W,.9,28,bind=FB)
lathe('farm','leather',[(.0335,-.166),(.0372,-.167),(.0382,-.172),(.0352,-.205),(.0345,-.210),(.0305,-.211),(.029,-.200)],0x6b4226,.35,28,bind=FB)
threads('farm',[(A_(math.sin(a)*r,y,math.cos(a)*r),A_(math.sin(a+.16)*r,y,math.cos(a+.16)*r),A_(math.sin(a+.08),0,math.cos(a+.08))) for y,r in((-.1735,.0386),(-.2035,.0360)) for a in np.linspace(0,2*pi,24,endpoint=False)],.0013,TH,bind=FB)
ball('farm','walnut',(0,-.26,0),.0215,0xa9764c,.5,20,bind=FB)
def hand(p):
    d=rbox(p,(0,-.052,0),(.030,.034,.0125),.011);d=smin(d,cone(p,(0,-.008,0),(0,-.03,0),.0165,.020),.012);d=smin(d,ell(p,(.018,-.040,.007),(.013,.022,.011)),.008);o=d
    for i,(x,L,sp) in enumerate(((.0225,.060,.05),(.0076,.066,.012),(-.0076,.062,-.025),(-.0222,.048,-.075))):
        q=A_(x,-.084,.000);b=.0;r=.0078 if i<3 else .0068
        for k,(l,an) in enumerate(((.42,.16),(.32,.42),(.27,.36))): b+=an;dv=A_(sp,-math.cos(b),math.sin(b));e=q+dv/np.linalg.norm(dv)*L*l;sg=cone(p,q,e,r*(1-.07*k),r*(1-.07*k-.09));kn_=.0016 if k else .004;d=smin(d,sg,kn_);q=e+dv/np.linalg.norm(dv)*.0012
    q=A_(.0235,-.030,.006)
    for l,dv,r in((.032,A_(.50,-.70,.42),.0098),(.028,A_(.30,-.86,.42),.0088)): dv=dv/np.linalg.norm(dv);e=q+dv*l;d=smin(d,cone(p,q,e,r,r*.90),.003);q=e
    return d+.0007*noise(p,70,3)
def handcol(v,N): c=np.tile(lin(hx(W)),(len(v),1));return c*(1+.05*noise(v,60,8))[:,None]
pmesh('hand','birch',hand,(-.05,-.17,-.03),(.065,.012,.07),.0021,3000,0,.9,HBn,colf=handcol,ax=2)
# ---------- shins and boots
def legB(k,s=1): a=mir(LEG,s);R=np.stack([np.cross(-a,A_(0,0,1)),-a,A_(0,0,1)],1);return (R,mir(HIP,s)+a*k)
SB=legB(.43);FT=(I3,mir(HIP,1)+LEG*.81)
lathe('shin','birch',[(0,-.18),(.045,-.18),(.044,-.22),(.037,-.275),(.0325,-.315),(.034,-.322),(.029,-.336),(0,-.338)],W,.9,26,bind=SB);ball('shin','walnut',(0,-.362,0),.031,0xa9764c,.5,22,bind=SB)
def boot0(p):
    d=np.maximum(cone(p,(0,.052,-.010),(0,-.03,-.006),.049,.049),p[...,1]-.040);d=smin(d,ell(p,(0,-.045,-.018),(.043,.040,.046)),.02);d=smin(d,cone(p,(0,-.026,.020),(0,-.046,.085),.043,.038),.026);d=smin(d,ell(p,(0,-.049,.108),(.0475,.033,.058)),.022);return np.maximum(d,-.074-p[...,1])
def boot(p):
    d=boot0(p);z=p[...,2];y=p[...,1];tc=z-.098+.10*(y+.04)**2*20;d-=.0022*sst(-.0012,.0012,tc)*sst(-.07,-.06,y);d+=.0014*np.exp(-((tc-.004)/.0014)**2)
    hc=-z-.018-(y+.02)*.25;d-=.0020*sst(-.0012,.0012,hc)*(y<.01);cr=(z>.035)*(z<.09);d+=.0016*cr*np.sin(z*230+2*np.sin(p[...,0]*40))*sst(-.055,-.02,y);op=np.maximum(np.abs(p[...,0])-.012-.10*np.clip(y+.02,0,1),.0-z);d+=.0030*np.exp(-(op/.0022)**2)*sst(-.03,-.018,y)
    d-=.0030*np.exp(-((y-.034)/.006)**2);inn=np.maximum(cone(p,(0,.08,-.010),(0,.0,-.010),.0415,.040),.012-y);d=np.maximum(d,-inn);return d+.0010*noise(p,45,5)
def bcol(v,N):
    c=np.tile(lin(hx(0x7a4a2a)),(len(v),1));sc=np.clip(noise(v,55,3)*.5+.5,0,1)**2*sst(.08,.14,v[:,2]);du=sst(-.045,-.074,v[:,1]);c=c*(1+.12*noise(v,20,1)+.45*sc)[:,None];return c*(1-.45*du[:,None])+lin(hx(0xb09a78))*.45*du[:,None]
pmesh('foot','leather',boot,(-.065,-.085,-.08),(.065,.05,.18),.0026,3800,0,.42,FT,colf=bcol)
def sole(p): q=p.copy();q[...,1]=np.clip(p[...,1],-.060,-.052);d=boot0(q)-.0055;d=np.maximum(d,np.abs(p[...,1]+.0795)-.0085);h=(p[...,2]>-.004)&(p[...,2]<.030);return np.maximum(d,np.where(h,-.0835-p[...,1],-1))+.0
pmesh('foot','leather',sole,(-.07,-.095,-.085),(.07,-.065,.19),.0026,1500,0x3a2416,.42,FT)
ls=[];BV=None
def onboot(x,y,z0=.16):
    z=np.linspace(z0,-.02,900);d=boot(np.stack([np.full(900,x),np.full(900,y),z],-1));i=np.argmax(d<.0015);return A_(x,y,z[i])
for i,y in enumerate((-.022,-.008,.006,.020)):
    a,b=onboot(-.019-.001*i,y),onboot(.019+.001*i,y+.011);c,d=onboot(.019+.001*i,y),onboot(-.019-.001*i,y+.011);m=onboot(0,y+.0055)+[0,0,.0022];ls+=[(a,m,A_(0,.4,.9)),(m,b,A_(0,.4,.9)),(c,m+[0,0,.002],A_(0,.4,.9)),(m+[0,0,.002],d,A_(0,.4,.9))]
    for q in(a,c): lathe('foot','brass',[(.0014,.0012),(.0034,.0016),(.0036,0),(.003,-.001)],0xd8ac58,1,10,rot(0,pi/2-.5),q,FT)
k=onboot(0,.032)+[0,0,.003]
for s in(-1,1): ls+=[(k,k+[s*.016,.008,.004],A_(0,.3,1)),(k+[s*.016,.008,.004],k+[s*.019,-.004,.004],A_(0,.3,1)),(k+[s*.019,-.004,.004],k,A_(0,.3,1)),(k,k+[s*.010,-.020,.006],A_(0,.3,1))]
threads('foot',ls,.0023,0xd9c39a,bind=FT);st=[]
for a in np.linspace(-2.3,2.3,46):
    f=lambda a:(lambda r,d:A_(math.sin(a)*r[np.argmax(d>0)],-.0705,.045+math.cos(a)*r[np.argmax(d>0)]))(*(lambda r:(r,sole(np.stack([np.sin(a)*r,np.full(500,-.0745),.045+np.cos(a)*r],-1))))(np.linspace(0,.2,500)));p,q=f(a-.028),f(a+.028);u=A_(0,1,0);st.append((p*[.965,1,1]+[0,0,0],q*[.965,1,1],u))
threads('foot',st,.0014,TH,bind=FT)
# ---------- satchel (its flap faces -x), pouch, cradle for Shim
QB=(rot(.95),A_(-.150,.905,-.118))
def bagf(p): d=rbox(p,(0,-.105,0),(.034,.082,.100),.020);return d-.004*np.exp(-((p[...,1]+.12)/.05)**2)*np.exp(-(p[...,2]/.07)**2)+.0022*noise(p,16,2)
def flap(p): q=p-A_(-.014,0,0);d=rbox(q,(0,-.066,0),(.0275,.0465,.1055),.020);d=np.maximum(d,-rbox(q,(.010,-.125,0),(.0295,.10,.1),.018));return np.maximum(d,-.108+.018*np.cos(p[...,2]*24)-.0-p[...,1])+.0018*noise(p,18,4)
lc=lambda col,s=1.:(lambda v,N:np.tile(lin(hx(col)),(len(v),1))*(1+.14*noise(v,16,3)+.10*noise(v,50,1))[:,None])
pmesh('bag','leather',bagf,(-.05,-.20,-.115),(.05,-.01,.115),.004,1700,0,.42,QB,colf=lc(0x8f5a38))
pmesh('bag','leather',flap,(-.055,-.125,-.125),(.035,-.005,.125),.0034,2400,0,.42,QB,colf=lc(0xa86c42))
for z in(-.055,.055):
    pmesh('bag','leather',lambda p:np.minimum(rbox(p,(-.0435,-.112,z),(.0030,.045,.0105),.0025),rbox(p,(-.0425,-.150,z),(.006,.006,.0135),.002)),(-.055,-.17,z-.02),(-.035,-.055,z+.02),.0022,420,0x5e3820,.42,QB)
    pmesh('bag','brass',lambda p:np.maximum(np.abs(rbox(p,(0,-.128,z),(.9,.0115,.0145),.004))-.0020,np.abs(p[...,0]+.0475)-.0022),(-.053,-.145,z-.02),(-.042,-.11,z+.02),.0016,420,0xe2b75c,1,QB)
for z in(-.050,.050): pmesh('bag','leather',lambda p:np.maximum(np.abs(rbox(p,(.022,.030,z),(.014,.052,.012),.006))-.0024,np.abs(p[...,2]-z)-.0105),(0,-.035,z-.02),(.045,.095,z+.02),.0026,420,0x5e3820,.42,QB)
def zed(p): 
    s=np.linspace(-.060,.0,500);d=flap(np.stack([s,np.full(500,p[0]),np.full(500,p[1])],-1));return A_(s[np.argmax(d<0)]-.0004,p[0],p[1])
path=[(-.035-.0014*i,-.0945) for i in range(37)]+[(-.0885+.010*0-.0,-.0945+.0052*i) for i in range(1,36)];path=[(max(-.099+.018*math.cos(b*24)*1.0+.0,a),b) for a,b in path]+[(-.035-.0014*(36-i),.0945) for i in range(37)]
threads('bag',[(zed(path[i]),zed(path[i+1]),A_(-1,0,0)) for i in range(0,len(path)-1,2) if abs(path[i][1]-path[i+1][1])+abs(path[i][0]-path[i+1][0])<.02 and abs(abs(path[i][1])-.055)>.013],.0014,TH,bind=QB)
# a rolled map under the flap straps
def roll(p): r=np.hypot(p[...,0]+.004,p[...,1]-.004);a=np.arctan2(p[...,1]-.004,p[...,0]+.004)/(2*pi)+.5;s=r-.0235;sp=np.abs((r/.0052-a)%1-.5)*.0052-.0009;return np.maximum(np.maximum(s,np.abs(p[...,2]+.012)-.128),np.where(np.abs(p[...,2]+.012)>.116,-sp,-1))+.0006*noise(p,30,2)
pmesh('bag','linen',roll,(-.04,-.03,-.148),(.03,.036,.124),.0026,1500,0xe6d6b0,.8,QB,colf=lambda v,N:np.tile(lin(hx(0xe6d2a4)),(len(v),1))*(1+.10*noise(v,30,3))[:,None]);
for z in(-.06,.045): lathe('bag','leather',[(.0245,-.004),(.0265,-.0035),(.0265,.0035),(.0245,.004)],0x5e3820,.3,22,rot(0,pi/2),(-.004,.004,z),QB)
PB=(rot(-.80),A_(.158,.955,-.070))
pmesh('pelvis','leather',lambda p:np.minimum(rbox(p,(0,-.02,0),(.022,.045,.040),.014),np.maximum(rbox(p,(.004,.004,0),(.026,.024,.044),.013),-1))+.0016*noise(p,20,2),(-.04,-.08,-.06),(.045,.045,.06),.0034,1300,0,.42,PB,colf=lc(0x8f5a36));PARTS[-1][2]=PARTS[-1][2]@PB[0].T+PB[1]-PEL;PARTS[-1][4]=PARTS[-1][4]@PB[0].T;PARTS[-1][8]=(I3,PEL)
ball('pelvis','brass',(PB[0]@A_(.031,-.012,0)+PB[1]-PEL),.0068,0xe2b75c,1,12,bind=(I3,PEL))
SR=rot(0,.12,.1)[:]; # Shim stands in this
def rxyz(x,y,z): cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z);return np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
SR=rxyz(.12,0,.1);SP=A_(-.02,-.13,-.232)
def wedge(p,o=0): k=np.clip(p[...,1]/1.35,0,1);return np.maximum(np.maximum(np.abs(p[...,0])-.31*(.94+.06*k)-o,np.abs(p[...,2])-.21*(.18+.82*k)-o),-p[...,1]-o)
def cradle(p): q=p/.46;a=wedge(q,.055);b=wedge(q,.018);top=.60-.13*np.cos(np.clip(q[...,0]*5.0,-pi,pi))*(q[...,2]<0);return np.maximum(np.maximum(a,-b),q[...,1]-top)*.46+.0010*noise(p,20,2)
pmesh('chest','leather',cradle,(-.19,-.04,-.12),(.19,.36,.12),.0042,2600,0,.42,(I3,CHE),colf=lc(0xa87146));P=PARTS[-1];P[2]=P[2]@SR.T+SP;P[4]=P[4]@SR.T
def cz(x,y): z=np.linspace(-.16,.0,900);d=cradle(np.stack([np.full(900,x),np.full(900,y),z],-1));return A_(x,y,z[np.argmax(d<0)]-.0006)
_l=[(-.145,y) for y in np.arange(.225,.0,-.0065)]+[(x,-.004) for x in np.arange(-.145,.146,.0065)]+[(.145,y) for y in np.arange(.0,.226,.0065)];_t=[(x,(.60-.13*math.cos(min(max(x/.46*5,-pi),pi)))*.46-.012) for x in np.arange(-.145,.146,.0065)]
for L_ in(_l,_t): threads('chest',[(SR@cz(*L_[i])+SP,SR@cz(*L_[i+1])+SP,SR@A_(0,0,-1)) for i in range(0,len(L_)-1,2)],.0016,TH,bind=(I3,CHE))
# ---------- what a woodworker carries
def pencil(z,p0,p1,flat_,col,bind,shift=A_(0,0,0),tip=True,ferr=False):
    p0,p1=np.array(p0,float),np.array(p1,float);L=np.linalg.norm(p1-p0);y=(p1-p0)/L;x=np.cross(y,A_(0,0,1) if flat_ else A_(1,0,0));x/=np.linalg.norm(x);R=np.stack([x,y,np.cross(x,y)],1);m=8 if flat_ else 6;sc=(1.45,1,.72) if flat_ else (1,1,1);r=.0068 if flat_ else .0056
    def piece(prof,c,mat,seg=m):
        V=[];f=[];N=[]
        for (ra,ya),(rb,yb) in zip(prof[:-1],prof[1:]):
            for j in range(seg):
                a,b=(j-.5)*2*pi/seg,(j+.5)*2*pi/seg;q=[A_(math.sin(t)*rr*sc[0],yy,math.cos(t)*rr*sc[2]) for t,rr,yy in((a,ra,ya),(b,ra,ya),(a,rb,yb),(b,rb,yb))];n=np.cross(q[1]-q[0],q[2]-q[0])+np.cross(q[3]-q[1],q[2]-q[1]);n/=np.linalg.norm(n)+1e-12;k=len(V);V+=q;N+=[n]*4;f+=[(k,k+1,k+2),(k+1,k+3,k+2)]
        V=np.array(V)@R.T+p0+shift;add(z,mat,V,np.array(f),np.array(N)@R.T,c,V[:,[1,0]]/.4,bind=bind)
    t=.026 if tip else 0;piece([(1e-5,0),(r,0),(r,L-t)],col,'paint')
    if tip: piece([(r*.97,L-t),(r*.30,L-.007)],0xe8c795,'birch');piece([(r*.30,L-.007),(1e-5,L)],0x2a2a2e,'steel')
    if ferr: piece([(r*1.10,.012),(r*1.10,.026),(r,.0262)],0xcfae5c,'brass',12);piece([(1e-5,-.004),(r*1.02,-.003),(r*1.02,.012)],0xd9867c,'rubber',12)
zp=lambda x,y:hit((x,y,.5),(0,0,-1))[2]
Bp=bvh();zb0=np.interp(1.25,[1.0],[0]) if 0 else None
base_=BVHTree.FromPolygons(np.concatenate([BT.reshape(-1,3)]).tolist(),[(i*33+j,(i+1)*33+j,(i+1)*33+j+1,i*33+j+1) for i in range(29) for j in range(32)])
bz=lambda x,y:np.array(base_.ray_cast(Vector((x,y,.5)),Vector((0,0,-1)),2.)[0])[2]
IC=(I3,CHE);w=lambda x,y,o:A_(x,y,bz(x,y)+o)-CHE
pencil('chest',w(.022,1.185,.0065),w(.018,1.318,.0095),False,0xe3a62a,IC);pencil('chest',w(.037,1.185,.0065),w(.040,1.300,.0085),False,0x2f6b4a,IC);pencil('chest',w(.050,1.190,.0055),w(.0535,1.308,.0085),True,0xb8322a,IC)
def rule(p): return rbox(p,(0,0,0),(.0125,.075,.0016),.0008)
_r=w(-.030,1.258,.0078);_t=A_(0,bz(-.030,1.30)-bz(-.030,1.21),0)[1]/.09;_R=rot(0,_t,.05);pmesh('chest','steel',rule,(-.02,-.08,-.006),(.02,.08,.006),.0024,300,0xd6dade,1.,IC);P=PARTS[-1];P[2]=P[2]@_R.T+_r;P[4]=P[4]@_R.T
_m=[]
for i in range(19): L_=.0075 if i%4==0 else .0052 if i%2==0 else .0036;yy=.068-i*.0062;_m.append((_R@A_(.0118,yy,.0017)+_r,_R@A_(.0118-L_,yy,.0017)+_r,_R@A_(0,0,1)))
threads('chest',_m,.0006,0x1c1c20,None,'paint',IC)
# tape measure, clipped on the belt
_a=.66;_d=A_(math.sin(_a),0,math.cos(_a));_h=bvh().ray_cast(Vector(A_(0,1.0,-.004)+_d*.5),Vector(-_d),2.);TR=rot(_a);TP=np.array(_h[0])+_d*.0230-PEL+A_(0,-.026,0);PZ=(I3,PEL)
def tz(P): P[2]=P[2]*[1.22,1.22,1.1]@TR.T+TP;P[4]=P[4]@TR.T
def tape(p): d=smin(rbox(p,(0,.003,0),(.037,.035,.0165),.0125),rbox(p,(-.006,-.018,0),(.040,.017,.0165),.007),.004);return d
def tcol(v,N): e=(np.abs(v[:,2])>.0125)|(np.abs(N[:,2])>.75);k=np.hypot(v[:,0]-.002,v[:,1]-.004);c=np.where((e&(k<.0265))[:,None],lin(hx(0x1b1c20)),lin(hx(0xf4b81c)));c=np.where((e&(k<.0205))[:,None],lin(hx(0xf6eedb)),c);c=np.where((e&(k<.0205)&(np.abs(v[:,1]-.004)<.0055)&(np.abs(v[:,0]-.002)<.013))[:,None],lin(hx(0xb8322a)),c);return np.where((np.abs(v[:,2])<.0045)[:,None],lin(hx(0x23252a)),c)
pmesh('pelvis','paint',tape,(-.055,-.045,-.025),(.045,.045,.025),.0019,4600,0,1.,PZ,colf=tcol);tz(PARTS[-1])
pmesh('pelvis','paint',lambda p:np.minimum(rbox(p,(-.052,-.0305,0),(.010,.0012,.0115),.0006),9),(-.07,-.036,-.016),(-.035,-.025,.016),.0014,260,0xf2c230,1.,PZ);tz(PARTS[-1])
pmesh('pelvis','steel',lambda p:np.minimum(rbox(p,(-.0625,-.0345,0),(.0010,.0062,.0118),.0005),rbox(p,(.0,.012,-.0195),(.011,.026,.0012),.0006)),(-.07,-.046,-.026),(.016,.044,.016),.0014,400,0xcfd4d8,1.,PZ);tz(PARTS[-1])
# two chisel handles standing in the back pouch
for dx,dz_,c in((-.004,-.017,0xb5713a),(.004,.014,0x8c4a26)):
    o=PB[0]@A_(dx,.018,dz_)+PB[1]-PEL;R=rot(0,.10*np.sign(dz_),.06);lathe('pelvis','birch',[(.0065,-.01),(.0075,.010),(.0098,.028),(.0092,.046),(.0100,.055),(.0085,.061),(0,.062)],c,.5,18,R,o,PZ);lathe('pelvis','brass',[(.0083,.006),(.0088,.007),(.0088,.013),(.0083,.014)],0xdcb45c,1,18,R,o,PZ)
# carpenter's pencil behind the ear
pencil('earpencil',(-.1370,.1285,-.070),(-.1205,.1400,.108),True,0xb8322a,HB)
# ---------- shade: how much sky each point sees, near things only
V=[];Fs=[];k=0;W=[];Fb=[];HID=('sk_apron','sk_skirt','sk_strap','chest','dothat','dotbraid','earpencil')
def world(P): R,t=P[8];return P[2]@np.asarray(R).T+t
for P in PARTS:
    w=world(P);W.append(w)
    for s in((1,-1) if P[0] in('uarm','farm','hand','shin','foot') else (1,)): V.append(w*[s,1,1]);Fs.append(P[3]+k);P[0] in HID or Fb.append(P[3]+k);k+=len(w)
T=BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(Fs).tolist());TB=BVHTree.FromPolygons(np.concatenate(V).tolist(),np.concatenate(Fb).tolist());g=np.arange(40);ph=np.arccos(1-(g+.5)/40);th=g*2.39996;H=np.stack([np.sin(ph)*np.cos(th),np.sin(ph)*np.sin(th),np.cos(ph)],1)
zs={};nt=0
for P,w in zip(PARTS,W):
    if P[1]=='eye': ao=np.ones(len(w))
    else:
        n=P[4]@np.asarray(P[8][0]).T;ao=np.zeros(len(w))
        for i in range(len(w)):
            z=Vector(n[i]);q=z.to_track_quat('Z','Y').to_matrix();o=Vector(w[i])+z*.0022;s=0
            for h in H:
                h_=(TB if P[0] in('sk_shirt','sk_pants','head','hair') else T).ray_cast(o,q@Vector(h),.16);s+=1 if h_[0] is None else min(1,(h_[3]/.16)**.8)*.9
            ao[i]=s/40
    f=(.22+.78*np.clip(ao*1.12,0,1)**1.25)[:,None];P[5]=np.clip(P[5]*(f+(1-f)*f*.25*A_(1,.55,.3)),0,1)
    if P[0] not in zs: zs[P[0]]=Zone(P[0],256)
    z=zs[P[0]];l=np.zeros((len(P[2]),2)) if P[7] is None else np.clip(P[7],0,1);z.emit(P[1],P[2],P[4],P[6],P[5],0,l,P[3]);z.m[P[1]].setdefault('L',[]).append(l);nt+=len(P[3])
for z in zs.values():
    for g_ in z.m.values(): g_['l']=np.concatenate(g_['L'])
export(list(zs.values()),'../game/finn.bin');print('triangles',nt,{z:sum(sum(len(f) for f in g['f']) for g in q.m.values()) for z,q in zs.items()})
