# The mouse: one smooth skin round simple solids, each tied to a bone. Writes mouse.bin. +z is forward; units as in the game (1 inch is .6)
import numpy as np,json
from skimage import measure
B=[('hips',-1,(0,.66,-.5)),('chest',0,(0,.64,.30)),('head',1,(0,.74,.74)),('earL',2,(-.17,.93,.80)),('earR',2,(.17,.93,.80)),
 ('thighL',0,(-.27,.56,-.50)),('footL',5,(-.37,.13,-.70)),('thighR',0,(.27,.56,-.50)),('footR',7,(.37,.13,-.70)),
 ('armL',1,(-.22,.50,.42)),('pawL',9,(-.22,.13,.44)),('armR',1,(.22,.50,.42)),('pawR',11,(.22,.13,.44))]+[('tail%d'%i,0 if i==0 else 12+i,(0,.44-.05*min(i,4)-.03*i,-1.10-.36*i)) for i in range(7)]
def ell(p,c,r,tilt=0):
    q=p-np.array(c);
    if tilt: s,k=np.sin(tilt),np.cos(tilt);q=np.stack([q[...,0],q[...,1]*k-q[...,2]*s,q[...,1]*s+q[...,2]*k],-1)
    r=np.array(r);a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/(r*r),axis=-1);return a*(a-1)/np.maximum(b,1e-6)
def cap(p,a,b,ra,rb):
    a,b=np.array(a),np.array(b);d=b-a;t=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def prims():
    L=[(lambda p:ell(p,(0,.66,-.52),(.47,.50,.66),.12),{0:1}),(lambda p:ell(p,(0,.69,-.08),(.42,.43,.58)),{0:.55,1:.45}),(lambda p:ell(p,(0,.63,.36),(.33,.37,.42)),{1:1}),
       (lambda p:ell(p,(0,.72,.66),(.25,.28,.30)),{1:.45,2:.55}),(lambda p:ell(p,(0,.77,.93),(.25,.255,.30),.12),{2:1}),(lambda p:cap(p,(0,.74,1.02),(0,.655,1.36),.175,.068),{2:1})]
    for s,t,f,a,w in((-1,5,6,9,10),(1,7,8,11,12)):
        L+=[(lambda p,s=s:ell(p,(s*.33,.46,-.50),(.17,.33,.36),-.25),{t:1}),(lambda p,s=s:cap(p,(s*.37,.36,-.52),(s*.37,.11,-.72),.13,.066),{t:.7,f:.3}),
            (lambda p,s=s:cap(p,(s*.37,.065,-.72),(s*.39,.05,-.22),.060,.055),{f:1}),
            (lambda p,s=s:cap(p,(s*.22,.50,.42),(s*.245,.30,.36),.135,.09),{a:1}),(lambda p,s=s:cap(p,(s*.245,.30,.36),(s*.22,.07,.47),.075,.045),{a:.6,w:.4}),(lambda p,s=s:cap(p,(s*.22,.05,.47),(s*.225,.04,.60),.045,.042),{w:1}),
            (lambda p,s=s:ell(p,(s*.12,.70,1.02),(.13,.12,.16)),{2:1})]
        for k in(-1,0,1): L.append((lambda p,s=s,k=k:cap(p,(s*.39+k*.045,.045,-.24),(s*.39+k*.085,.032,-.07+(.03 if k==0 else 0)),.030,.020),{f:1}));L.append((lambda p,s=s,k=k:cap(p,(s*.225+k*.028,.036,.59),(s*.225+k*.065,.028,.70),.021,.015),{w:1}))
    return L
L=prims()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def field(p):
    d=None
    for i,(f,_) in enumerate(L): v=f(p);d=v if d is None else smin(d,v,.10 if i<6 else .055 if v.min()<9 else .03)
    return d
h=.048;lo=np.array([-.62,-.04,-1.36]);hi=np.array([.62,1.32,1.56]);n=np.ceil((hi-lo)/h).astype(int);G=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1)
V,F,_,_=measure.marching_cubes(field(G),0);V=V*h+lo
for _ in range(2): # onto the true surface
    e=.004;g=np.stack([field(V+np.eye(3)[i]*e)-field(V-np.eye(3)[i]*e) for i in range(3)],-1)/(2*e);N=g/np.maximum(np.linalg.norm(g,axis=1),1e-6)[:,None];V=V-N*np.clip(field(V),-.03,.03)[:,None]
V[:,1]=np.maximum(V[:,1],.004)
fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);F=F if (fn*N[F].sum(1)).sum()>0 else F[:,::-1]
W=np.zeros((len(V),len(B)))
for f,w in L:
    d=f(V);e=np.exp(-np.maximum(d,-.02)/.045)
    for b,k in w.items(): W[:,b]+=e*k
# along the back the bend is spread out evenly
z=V[:,2];t=np.clip((z+.5)/.85,0,1);t=t*t*(3-2*t);body=W[:,0]+W[:,1];W[:,0]=body*(1-t);W[:,1]=body*t
x,y=V[:,0],V[:,1]
back,side,belly,pink,dark=[np.array(c) for c in((.235,.165,.112),(.36,.262,.175),(.60,.51,.40),(.80,.50,.44),(.13,.09,.065))]
S=lambda a,b,q:np.clip((q-a)/(b-a),0,1)**2*(3-2*np.clip((q-a)/(b-a),0,1))
k=S(.30,.62,y)[:,None];C=belly*(1-k)+side*k;k=S(.72,1.05,y+np.abs(x)*-.2)[:,None];C=C*(1-k)+back*k
eye=np.exp(-(np.linalg.norm(np.stack([np.abs(x),y,z],1)-np.array([.196,.835,1.05]),axis=1)/.105)**4);C=C*(1-eye[:,None]*.8)+dark*eye[:,None]*.8
foot=np.maximum(S(.15,.09,y)*(np.abs(x)>.12),0);tip=S(1.27,1.36,z)
fur=1-np.maximum(foot,tip);fur*=.42+.58*S(1.15,.55,z);fur*=1-eye;fur*=1-.35*S(.3,.15,y)
k=np.maximum(foot,tip)[:,None];C=C*(1-k)+pink*k
P=[V];NN=[N];CC=[C];WW=[W];FF=[F];Fu=[fur];kV=len(V)
# ears: thin dishes, dark and lightly furred behind, pink inside
for s,b in((-1,3),(1,4)):
    for side_ in(1,-1):
        R=7;A=20;p=[];c=[];w=[];f=[]
        ax=np.array([s*.52,.80,-.12]);ax/=np.linalg.norm(ax);nr=np.array([s*.36,-.06,.93]);nr-=ax*(nr@ax);nr/=np.linalg.norm(nr);tx=np.cross(ax,nr)
        for i in range(R+1):
            for j in range(A):
                a=j/A*2*np.pi;r=i/R;u=np.cos(a)*r*.195*(1+.14*np.sin(a));v=(np.sin(a)*r*.225+.17);dish=-.13*(1-r*r)+.012*side_*(1-r**6);q=np.array(B[b][2])+tx*u+ax*(v-.02)+nr*dish;p.append(q);m=pink*.82 if side_>0 else back*1.25;c.append(m*(1-.25*r**4) if side_>0 else m);w.append(min(1,max(0,v/.12)))
        for i in range(R):
            for j in range(A): a0=i*A+j;b0=i*A+(j+1)%A;f+=[(a0,a0+A,b0+A),(a0,b0+A,b0)]
        p=np.array(p);f=np.array(f);nn=np.zeros_like(p);q=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
        if (q@nr).sum()*side_<0: f=f[:,::-1];q=-q
        for i in range(3): np.add.at(nn,f[:,i],q)
        nn/=np.maximum(np.linalg.norm(nn,axis=1),1e-9)[:,None];ww=np.zeros((len(p),len(B)));ww[:,b]=w;ww[:,2]=1-np.array(w);P.append(p);NN.append(nn);CC.append(np.array(c));WW.append(ww);FF.append(f+kV);Fu.append(np.full(len(p),.0 if side_>0 else .22));kV+=len(p)
# tail: ringed scales, bare
T=42;A=9;path=np.array([B[13+i][2] for i in range(7)]+[(0,.06,-1.10-.36*7)]);path=np.concatenate([[(0,.50,-.95)],path]);u=np.linspace(0,len(path)-1.001,T);i0=u.astype(int);fr=(u-i0)[:,None];pc=np.pad(path,((1,2),(0,0)),'edge');q=lambda o:pc[i0+o]
c_=.5*(2*q(1)+(q(2)-q(0))*fr+(2*q(0)-5*q(1)+4*q(2)-q(3))*fr**2+(3*q(1)-q(0)-3*q(2)+q(3))*fr**3);rr=(.100*(1-np.linspace(0,1,T))**.75+.012)*(1+.05*np.cos(np.arange(T)*np.pi));p=[];nn=[];w=[];c=[];f=[];al=np.linspace(0,1,T)
for i in range(T):
    d=c_[min(i+1,T-1)]-c_[max(i-1,0)];d/=np.linalg.norm(d);xx=np.array([1,0,0]);yy=np.cross(d,xx)
    for j in range(A):
        a=j/A*2*np.pi;m=xx*np.cos(a)+yy*np.sin(a);p.append(c_[i]+m*rr[i]);nn.append(m);ww=np.zeros(len(B));g=u[i]-1;g0=int(np.clip(np.floor(g),0,6));ft=np.clip(g-g0,0,1)
        if g<0: ww[0]=-g;ww[13]=1+g
        else:
            ww[13+g0]=1-.5*ft if g0<6 else 1
            if g0<6: ww[14+g0]=.5*ft
        w.append(ww);c.append(pink*(.62 if i%2 else .74)*(1-.25*(m[1]>0)))
for i in range(T-1):
    for j in range(A): a0=i*A+j;b0=i*A+(j+1)%A;f+=[(a0,a0+A,b0+A),(a0,b0+A,b0)]
p=np.array(p);f=np.array(f);nn=np.array(nn);qn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);f=f if (qn*nn[f].sum(1)).sum()>0 else f[:,::-1]
P.append(p);NN.append(nn);CC.append(np.array(c));WW.append(np.array(w));FF.append(f+kV);Fu.append(np.zeros(len(p)))
P,NN,CC,WW,Fu=[np.concatenate(q) for q in(P,NN,CC,WW,Fu)];FF=np.concatenate(FF);skin=np.argsort(-WW,1)[:,:4];wt=np.take_along_axis(WW,skin,1);wt/=wt.sum(1)[:,None];wt=(wt*255+.5).astype(int);wt[:,0]+=255-wt.sum(1)
nf=int((Fu[FF].max(1)>.05).sum());o=np.argsort(Fu[FF].max(1)<=.05,kind='stable');FF=FF[o] # furry triangles first, so the fur layers can stop there
buf=P.astype('<f4').tobytes()+np.c_[(NN*127).round().astype('i1'),np.zeros(len(P),'i1')].tobytes()+np.c_[(np.clip(CC,0,1)**(1/2.2)*255).round().astype('u1'),(Fu.clip(0,1)*255).astype('u1')].tobytes()+skin.astype('u1').tobytes()+wt.astype('u1').tobytes()+FF.astype('<u2').tobytes()
hd=json.dumps(dict(nv=len(P),ni=int(FF.size),nf=nf*3,bones=[[n,p,list(c)] for n,p,c in B])).encode();hd+=b' '*(-len(hd)%4);open('../game/mouse.bin','wb').write(np.array([len(hd)],'<u4').tobytes()+hd+buf);print(len(P),'points',len(FF),'triangles',nf,'furry',len(buf)//1024,'KB')
