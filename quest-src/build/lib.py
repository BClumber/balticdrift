import numpy as np, math, json
rnd=np.random.default_rng(11)
def lin(c): c=np.asarray(c,float);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def hx(h): return [((h>>16)&255)/255,((h>>8)&255)/255,(h&255)/255]
def rot(y=0,x=0,z=0):
    cy,sy,cx,sx,cz,sz=math.cos(y),math.sin(y),math.cos(x),math.sin(x),math.cos(z),math.sin(z)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])
I3=np.eye(3)
def nrm(n,R):
    q=n@np.linalg.inv(np.asarray(R,float));return q/np.maximum(np.linalg.norm(q,axis=1),1e-9)[:,None]
def scl(x,y,z): return np.diag([x,y,z]).astype(float)
WOOD={'pine','oak','walnut','birch'}
SC={'concrete':(26,26),'brick':(19.2,19.2),'dust':(9,9),'steel':(7,7),'paint':(7,7),'rubber':(5,5),'plaster':(40,40),'brass':(4,4),'endgrain':(4.5,4.5),'emis':(4,4),'glass':(9,9),'cast':(9,9)}
class Zone:
    def __init__(s,name,size): s.name=name;s.size=size;s.m={};s.ch=[];s.col=[];s.dens=1.
    def chart(s,w,h,d=1.): s.ch.append((max(w,.01),max(h,.01),d*s.dens));return len(s.ch)-1
    def emit(s,mat,P,N,UV,C,ch,ST,F):
        g=s.m.setdefault(mat,dict(p=[],n=[],u=[],c=[],h=[],s=[],f=[],k=0))
        P=np.asarray(P,float).reshape(-1,3);k=len(P);g['p'].append(P);g['n'].append(np.asarray(N,float).reshape(-1,3));g['u'].append(np.asarray(UV,float).reshape(-1,2))
        c=np.asarray(C,float);g['c'].append(np.tile(c,(k,1)) if c.ndim==1 else c);g['h'].append(np.full(k,ch) if np.isscalar(ch) else np.asarray(ch));g['s'].append(np.asarray(ST,float).reshape(-1,2));g['f'].append(np.asarray(F,int).reshape(-1,3)+g['k']);g['k']+=k
    def collider(s,c,size,R=I3,**k): s.col.append(dict(c=[round(float(v),3) for v in c],h=[round(float(v)/2,3) for v in size],r=[round(float(v),5) for v in np.asarray(R).reshape(-1)],**k))
Z=None
def zone(z):
    global Z;Z=z;return z
def tint(col,var=.0):
    c=lin(hx(col)) if isinstance(col,int) else lin(col);return c*(1+var*(rnd.random()*2-1))
def fmat(mat,ax,size,g,thin):
    """texture for a face whose normal is axis ax"""
    if mat=='ply': return ('birch','f') if ax==thin else ('plyedge','e')
    if mat in WOOD and ax==g: return 'endgrain','n'
    return mat,'f' if mat in WOOD else 'n'
def box(mat,c,size,R=I3,bev=.05,col=0xffffff,var=.06,grain=None,lm=1.,solid=True,skip='',uvr=None,**k):
    """beveled box; skip holds faces to leave out, as x X y Y z Z (lower case is the minus side)"""
    c=np.asarray(c,float);s=np.asarray(size,float);h=s/2;b=min(bev,s.min()*.3);tc=tint(col,var)
    g=int(np.argmax(s)) if grain is None else grain;thin=int(np.argmin(s));o=rnd.random(2)*7
    E=[(0,1,2),(1,2,0),(2,0,1)]
    for ax in range(3):
        for sg in(-1,1):
            nm='xyz'[ax] if sg<0 else 'XYZ'[ax]
            if nm in skip: continue
            a1,a2=(ax+1)%3,(ax+2)%3
            m,kind=fmat(mat,ax,s,g,thin)
            # u axis runs with the grain
            if kind=='f': ua=g if g!=ax else a1
            elif kind=='e': ua=[q for q in(a1,a2) if q!=thin][0]
            else: ua=2 if ax==0 else 0
            va=3-ax-ua
            w,ht=s[ua],s[va];ch=Z.chart(w,ht,lm)
            def uv(p):
                if m=='print' and uvr is not None:
                    fu=(p[:,ua]+h[ua])/w;fv=(p[:,va]+h[va])/ht
                    if (ax==0 and sg>0) or (ax==2 and sg<0): fu=1-fu
                    if ax==1 and sg>0: fv=1-fv
                    return np.stack([uvr[0]+(uvr[2]-uvr[0])*fu,1-(uvr[3]+(uvr[1]-uvr[3])*fv)],1)
                if kind=='f': return np.stack([p[:,ua]/17+o[0],p[:,va]/6.5+o[1]+ax*.31],1)
                if kind=='e': return np.stack([p[:,ua]/7+o[0],(p[:,va]+h[va])/ht],1)
                q=SC.get(m,(8,8));return np.stack([p[:,ua]/q[0]+o[0]*(m not in('brick',)),p[:,va]/q[1]+o[1]*(m not in('brick',))],1)
            P=[];Nn=[]
            def pt(u,v,d,n):
                p=np.zeros(3);p[ua]=u;p[va]=v;p[ax]=d*sg;P.append(p);q=np.zeros(3);q[n[0]]=n[1];Nn.append(q)
            hu,hv,hd=h[ua],h[va],h[ax]
            for u,v in((-1,-1),(1,-1),(1,1),(-1,1)): pt(u*(hu-b),v*(hv-b),hd,(ax,sg))
            F=[(0,1,2),(0,2,3)]
            if b>.004:
                # the chamfer to the two neighbours that come later in x,y,z order belongs to this face
                for (ea,es,i,j) in((va,-1,0,1),(ua,1,1,2),(va,1,2,3),(ua,-1,3,0)):
                    if (ax,ea) not in((0,1),(1,2),(2,0)): continue
                    q=len(P)
                    for idx in(i,j):
                        p=P[idx].copy();p[ea]=es*h[ea];p[ax]=sg*(hd-b);P.append(p);n=np.zeros(3);n[ea]=es;Nn.append(n)
                    F+= [(i,q,q+1),(i,q+1,j)]
                if ax==0: # corners
                    for idx in range(4):
                        p=P[idx];q=len(P)
                        for ea in(ua,va):
                            e=p.copy();e[ea]=math.copysign(h[ea],p[ea]);e[ax]=sg*(hd-b);P.append(e);n=np.zeros(3);n[ea]=math.copysign(1,p[ea]);Nn.append(n)
                        F.append((idx,q,q+1))
            P=np.array(P);Nn=np.array(Nn);F=np.array(F)
            # wind outward
            fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);an=Nn[F].sum(1);fl=(fn*an).sum(1)<0;F[fl]=F[fl][:,[0,2,1]]
            Z.emit(m,P@np.asarray(R).T+c,nrm(Nn,R),uv(P),tc if kind!='e' else tc*1.0,ch,np.stack([P[:,ua]+hu,P[:,va]+hv],1),F)
    if solid: Z.collider(c,s,R,**k)
    return c
def lathe(mat,c,prof,n=24,R=I3,col=0xffffff,var=.05,lm=1.,solid=None,sharp=35,wood=True,uvs=None,a0=0,a1=2*math.pi,uvr=None,**k):
    """spin [(radius,height),...] about local y; splits normals where the profile turns sharply"""
    pr=np.array(prof,float);c=np.asarray(c,float);tc=tint(col,var);R=np.asarray(R);o=rnd.random(2)*5
    d=np.diff(pr,axis=0);L=np.hypot(d[:,0],d[:,1]);nr=np.stack([d[:,1],-d[:,0]],1)/np.maximum(L,1e-9)[:,None]
    segs=[[0]]
    for i in range(1,len(d)):
        if math.degrees(math.acos(np.clip((nr[i-1]*nr[i]).sum(),-1,1)))>sharp: segs.append([i])
        else: segs[-1].append(i)
    m0='endgrain' if False else mat
    for sg in segs:
        idx=sg+[sg[-1]+1];q=pr[idx];rm=max(q[:,0].max(),.01);l=np.concatenate([[0],np.cumsum(L[sg])])
        nn=np.zeros((len(idx),2))
        for j in range(len(idx)):
            if j>0: nn[j]+=nr[sg[j-1]]
            if j<len(sg): nn[j]+=nr[sg[j]]
        nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-9)[:,None]
        A=np.linspace(a0,a1,n+1);ca,sa=np.cos(A),np.sin(A);P=[];N=[];U=[];ST=[]
        flat=l[-1]>0 and np.ptp(q[:,1])<1e-6
        W=2*math.pi*rm*(a1-a0)/(2*math.pi)
        if flat: W=2*rm
        ch=Z.chart(W,2*rm if flat else max(l[-1],.02),lm);s=SC.get(mat,(17,6.5))
        for j in range(len(idx)):
            P.append(np.stack([q[j,0]*ca,np.full(n+1,q[j,1]),q[j,0]*sa],1));N.append(np.stack([nn[j,0]*ca,np.full(n+1,nn[j,1]),nn[j,0]*sa],1))
            if flat: U.append(np.stack([q[j,0]*ca/s[0]+o[0],q[j,0]*sa/s[1]+o[1]],1));ST.append(np.stack([q[j,0]*ca+rm,q[j,0]*sa+rm],1))
            else:
                if uvr is not None: U.append(np.stack([uvr[0]+(uvr[2]-uvr[0])*(1-A/(2*math.pi)),np.full(n+1,1-(uvr[3]+(uvr[1]-uvr[3])*l[j]/l[-1]))],1))
                elif mat in WOOD: U.append(np.stack([np.full(n+1,l[j]/17+o[0]),A*rm/6.5+o[1]],1))
                elif mat=='plyedge': U.append(np.stack([A*rm/7,np.full(n+1,l[j]/l[-1])],1))
                else: U.append(np.stack([A*rm/s[0]+o[0],np.full(n+1,l[j]/s[1]+o[1])],1))
                ST.append(np.stack([(A-a0)*rm,np.full(n+1,l[j])],1))
        F=[]
        for j in range(len(idx)-1):
            for i in range(n):
                a=j*(n+1)+i;b=a+n+1
                if q[j,0]>1e-6: F.append((a,b,a+1))
                if q[j+1,0]>1e-6: F.append((a+1,b,b+1))
        Z.emit(mat,np.concatenate(P)@R.T+c,nrm(np.concatenate(N),R),np.concatenate(U),tc,ch,np.concatenate(ST),F)
    if solid:
        r=pr[:,0].max();y0,y1=pr[:,1].min(),pr[:,1].max();cc=c+R@np.array([0,(y0+y1)/2,0]);k2=dict(k)
        if solid=='box': Z.collider(cc,(r*1.8,y1-y0,r*1.8),R,**k2)
        else:
            for a in(0,math.pi/4): Z.collider(cc,(r*1.84,y1-y0,r*.80),R@rot(a),**k2);Z.collider(cc,(r*.80,y1-y0,r*1.84),R@rot(a),**k2)
def cyl(mat,c,r,h,n=20,R=I3,bev=.05,**k):
    b=min(bev,r*.4,h*.3);lathe(mat,c,[(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],n,R,sharp=50,**k)
def rod(mat,a,b,r,n=10,caps=False,**k):
    a,b=np.asarray(a,float),np.asarray(b,float);d=b-a;L=np.linalg.norm(d);y=d/L;t=np.array([1,0,0]) if abs(y[0])<.9 else np.array([0,0,1]);x=np.cross(t,y);x/=np.linalg.norm(x);z=np.cross(x,y);R=np.stack([x,y,z],1)
    pr=[(r,-L/2),(r,L/2)]
    if caps: pr=[(0,-L/2),(r,-L/2),(r,L/2),(0,L/2)]
    lathe(mat,(a+b)/2,pr,n,R,**k)
def tube(mat,pts,r,n=8,col=0xffffff,lm=1.,sub=6,**k):
    p=np.array(pts,float);q=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,sub,endpoint=False): o.append(.5*((2*q[i])+(-q[i-1]+q[i+1])*t+(2*q[i-1]-5*q[i]+4*q[i+1]-q[i+2])*t*t+(-q[i-1]+3*q[i]-3*q[i+1]+q[i+2])*t**3))
    o.append(p[-1]);o=np.array(o);T=np.gradient(o,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))]);ch=Z.chart(l[-1],2*math.pi*r,lm);P=[];N=[];U=[];S=[];up=np.array([0,1.,.03]);tc=tint(col,.04)
    if abs(T[0][1])>.9: up=np.array([1.,0,.03])
    x=np.cross(up,T[0]);A=np.linspace(0,2*math.pi,n+1)
    for i in range(len(o)):
        x=x-T[i]*(x@T[i]);x/=np.linalg.norm(x);y=np.cross(T[i],x);d=np.cos(A)[:,None]*x+np.sin(A)[:,None]*y;P.append(o[i]+d*r);N.append(d);U.append(np.stack([np.full(n+1,l[i]/5),A*r/3],1));S.append(np.stack([np.full(n+1,l[i]),A*r],1))
    F=[]
    for j in range(len(o)-1):
        for i in range(n): a=j*(n+1)+i;b=a+n+1;F+=[(a,a+1,b),(a+1,b+1,b)]
    Z.emit(mat,np.concatenate(P),np.concatenate(N),np.concatenate(U),tc,ch,np.concatenate(S),F)
def prism(mat,c,poly,d,R=I3,col=0xffffff,var=.05,lm=1.,edge=None,holes=(),smooth=40,ucol=None):
    """polygon in local xy pushed out along z by d, centred"""
    import mapbox_earcut as ec
    poly=np.array(poly,float)
    if ((poly[:,0]*np.roll(poly[:,1],-1)-np.roll(poly[:,0],-1)*poly[:,1]).sum())<0: poly=poly[::-1]
    rings=[poly]+[np.array(h,float) for h in holes];V=np.concatenate(rings);T=ec.triangulate_float64(V,np.cumsum([len(r) for r in rings]).astype('u4')).reshape(-1,3)
    R=np.asarray(R);c=np.asarray(c,float);lo,hi=V.min(0),V.max(0);tc=tint(col,var);o=rnd.random(2)*5;fm='birch' if mat=='ply' else mat;s=(17,6.5) if fm in WOOD else SC[fm]
    t=T.copy();a=V[t[:,1]]-V[t[:,0]];b=V[t[:,2]]-V[t[:,0]];w=(a[:,0]*b[:,1]-a[:,1]*b[:,0])<0;t[w]=t[w][:,[0,2,1]]
    for sg in(1,-1):
        ch=Z.chart(*(hi-lo),lm);P=np.c_[V,np.full(len(V),sg*d/2)];Z.emit(fm,P@R.T+c,np.tile([0,0,sg],(len(V),1))@R.T,V/np.array(s)+o,tc,ch,V-lo,t if sg>0 else t[:,[0,2,1]])
    em=edge or('plyedge' if mat=='ply' else mat);s=SC.get(em,(17,6.5))
    for ri,r in enumerate(rings):
        if ri and ((r[:,0]*np.roll(r[:,1],-1)-np.roll(r[:,0],-1)*r[:,1]).sum())>0: r=r[::-1]
        n=len(r);e=np.roll(r,-1,0)-r;L=np.maximum(np.hypot(*e.T),1e-9);nn=np.stack([e[:,1],-e[:,0]],1)/L[:,None];ch=Z.chart(L.sum(),d,lm);l=np.concatenate([[0],np.cumsum(L)]);P=[];N=[];U=[];S=[];F=[]
        for i in range(n):
            for (k,pt,la) in((0,r[i],l[i]),(1,r[(i+1)%n],l[i+1])):
                nb=nn[i-1] if k==0 else nn[(i+1)%n];q=nn[i]+nb if (nn[i]@nb)>math.cos(math.radians(smooth)) else nn[i];q=q/np.linalg.norm(q)
                for z in(-1,1): P.append([pt[0],pt[1],z*d/2]);N.append([q[0],q[1],0]);U.append([la/s[0],(z+1)/2 if em=='plyedge' else z*d/2/s[1]]);S.append([la,(z+1)/2*d])
            a=i*4;F+=[(a,a+2,a+3),(a,a+3,a+1)]
        Z.emit(em,np.array(P)@R.T+c,np.array(N)@R.T,U,tc,ch,S,F)
def heap(mat,x0,x1,z0,z1,fn,nx=40,nz=40,col=0xffffff,lm=1.,scale=None,edge=-.02):
    X,Zz=np.meshgrid(np.linspace(x0,x1,nx),np.linspace(z0,z1,nz));Yy=np.vectorize(fn)(X,Zz);gx=np.gradient(Yy,X[0],axis=1);gz=np.gradient(Yy,Zz[:,0],axis=0);N=np.stack([-gx,np.ones_like(Yy),-gz],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    s=scale or SC.get(mat,(9,9));P=np.stack([X,Yy,Zz],-1).reshape(-1,3);F=[]
    for j in range(nz-1):
        for i in range(nx-1):
            a=j*nx+i;q=[a,a+1,a+nx,a+nx+1]
            if max(P[v][1] for v in q)<edge: continue
            F+=[(a,a+nx,a+1),(a+1,a+nx,a+nx+1)]
    ch=Z.chart(x1-x0,z1-z0,lm);Z.emit(mat,P,N.reshape(-1,3),np.stack([P[:,0]/s[0],P[:,2]/s[1]],1),tint(col),ch,np.stack([P[:,0]-x0,P[:,2]-z0],1),F)
# ---- lightmap packing: simple shelves, density searched so the sheet fills
def pack(z,pad=2):
    n=z.size;c=np.array(z.ch)
    def tr(k):
        w=np.maximum(np.ceil(c[:,0]*c[:,2]*k),2).astype(int);h=np.maximum(np.ceil(c[:,1]*c[:,2]*k),2).astype(int);f=h>w;W=np.where(f,h,w);H=np.where(f,w,h)
        if W.max()+2*pad>n: return None
        o=np.lexsort((-W,-H));x=y=sh=0;px=np.zeros((len(c),2),int)
        for i in o:
            if x+W[i]+2*pad>n: y+=sh;x=0;sh=0
            if sh==0: sh=H[i]+2*pad
            if y+H[i]+2*pad>n: return None
            px[i]=(x+pad,y+pad);x+=W[i]+2*pad
        return px,w,h,f
    lo,hi=.05,60
    for _ in range(26):
        m=(lo*hi)**.5
        if tr(m) is None: hi=m
        else: lo=m
    px,w,h,f=tr(lo);z.k=lo;print(z.name,'lightmap',round(lo,2),'px/u, charts',len(c))
    for g in z.m.values():
        ch=np.concatenate(g['h']);st=np.concatenate(g['s']);a=np.clip(st/c[ch][:,:2],0,1);u=.5+a[:,0]*(w[ch]-1);v=.5+a[:,1]*(h[ch]-1)
        X=np.where(f[ch],v,u);Y=np.where(f[ch],u,v);g['l']=np.stack([px[ch,0]+X,px[ch,1]+Y],1)/n
    return z
def export(zs,path,lm=True):
    """one .bin with a json header: meshes of position, normal, uv, lightmap uv, colour"""
    out=[];buf=bytearray()
    for z in zs:
        for mat,g in z.m.items():
            P=np.concatenate(g['p']);N=np.concatenate(g['n']);U=np.concatenate(g['u']);C=np.concatenate(g['c']);F=np.concatenate(g['f']).astype('u4')
            U=U-np.floor(U.min(0)) if mat!='print' else U
            lo,hi=P.min(0),P.max(0);sc=float((hi-lo).max()) or 1
            e=dict(z=z.name,m=mat,nv=len(P),ni=int(F.size),o=len(buf),lo=lo.round(5).tolist(),sc=sc)
            buf+=((P-lo)/sc*65535+.5).astype('<u2').tobytes()
            while len(buf)%4: buf+=b'\0'
            buf+=np.c_[(N*127).round().astype('i1'),np.zeros(len(N),'i1')].tobytes();buf+=U.astype('<f4').tobytes()
            buf+=(((g['l'] if 'l' in g else np.zeros((len(P),2)))*65535)+.5).astype('<u2').tobytes()
            buf+=np.c_[(np.clip(C,0,1)**(1/2.2)*255).round().astype('u1'),np.full(len(C),255,'u1')].tobytes();buf+=F.astype('<u4').tobytes();out.append(e)
    h=json.dumps(out).encode();h+=b' '*(-len(h)%4);open(path,'wb').write(np.array([len(h)],'<u4').tobytes()+h+bytes(buf));print(path,round((len(buf)+len(h))/1e6,2),'MB',sum(e['ni']//3 for e in out),'tris')
