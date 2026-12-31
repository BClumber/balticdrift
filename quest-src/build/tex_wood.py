"""Wood texture sets for Finn Dowel: pine birch oak walnut plyedge endgrain (colour 2048, normal 1024).
usage: tex_wood.py OUTDIR [name ...]
Face grain is a slice through a simulated log. One tile is 28.4 x 10.9 real inches (17 x 6.5 units), grain along x.
Ring number = F(v) + n*x/LX: F is the distance to the pith across the board (hyperbola: wide flat-cut centre, tight
rift edges), n whole rings run out along the length (taper), so cathedrals close exactly at the tile edge."""
import sys,time
import numpy as np,cv2
from PIL import Image
from scipy import fft as sf
N=2048;LX,LY=28.4,10.9;OUT=sys.argv[1] if len(sys.argv)>1 else '../game/tex';ONLY=sys.argv[2:]
R=np.random.default_rng(1);f4=np.float32
fy=(np.fft.fftfreq(N)*N).astype(f4)[:,None];fx=(np.fft.rfftfreq(N)*N).astype(f4)[None,:]
X,Y=np.meshgrid(np.arange(N,dtype=f4)/N,np.arange(N,dtype=f4)/N)
def nz(cx,cy,p=2.0):                       # tileable noise; cx, cy = features per tile
    a=1/(1+(fx/cx)**2+(fy/cy)**2)**p;a[0,0]=0
    n=sf.irfft2(sf.rfft2(R.standard_normal((N,N),dtype=f4),workers=2)*a,s=(N,N),workers=2);return n/n.std()
def S(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t): t=t[...,None];return np.asarray(a,f4)*(1-t)+np.asarray(b,f4)*t
def warp(im,dx,dy): return cv2.remap(im,((X*N+dx)%N).astype(f4),((Y*N+dy)%N).astype(f4),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def at(a,x,y): return a[(np.asarray(y)*N).astype(int)%N,(np.asarray(x)*N).astype(int)%N]
def strokes(x,y,dx,dy,w,v,ss=2,pad=160):   # tapered-by-antialias strokes: tile coords, px lengths, px widths, value 0..1
    M=N*ss;P=pad*ss;im=np.zeros((M+2*P,M+2*P),np.uint8);k=16
    a=np.stack([x*M+P-dx*ss/2,y*M+P-dy*ss/2],1);b=np.stack([x*M+P+dx*ss/2,y*M+P+dy*ss/2],1);a=np.rint(a*k).astype(int);b=np.rint(b*k).astype(int);W=np.maximum(1,np.rint(w*ss)).astype(int);V=(v*255).astype(int)
    for i in np.argsort(v): cv2.line(im,(int(a[i,0]),int(a[i,1])),(int(b[i,0]),int(b[i,1])),int(V[i]),int(W[i]),cv2.LINE_AA,4)
    im[P:2*P]=np.maximum(im[P:2*P],im[M+P:]);im[M:M+P]=np.maximum(im[M:M+P],im[:P]);im[:,P:2*P]=np.maximum(im[:,P:2*P],im[:,M+P:]);im[:,M:M+P]=np.maximum(im[:,M:M+P],im[:,:P])
    return cv2.resize(im[P:P+M,P:P+M],(N,N),interpolation=cv2.INTER_AREA).astype(f4)/255
def blur(a,sx,sy=None): 
    p=int(3*max(sx,sy or sx))+2;return cv2.GaussianBlur(cv2.copyMakeBorder(a.astype(f4),p,p,p,p,cv2.BORDER_WRAP),(0,0),sx,sigmaY=sy or sx)[p:-p,p:-p]
def save(name,c,h,mean,ns,q=80,qn=80,sat=None):
    c=np.clip(c,0,1)
    for _ in range(4): c=np.clip(c*(np.array(mean,f4)/255/c.mean((0,1))),0,1)    # keep the mean the vertex tints were tuned to
    Image.fromarray((c*255+R.random(c.shape,dtype=f4)).clip(0,255).astype('u1')).save(f'{OUT}/{name}.webp',quality=q,method=6)
    h=cv2.resize(h.astype(f4),(N//2,N//2),interpolation=cv2.INTER_AREA)
    dx=np.roll(h,-1,1)-np.roll(h,1,1);dy=np.roll(h,-1,0)-np.roll(h,1,0);k=ns/127.5/max(dy.std(),1e-6);dx=dx*k;dy=dy*k   # ns = wanted relief (std of the green channel)
    v=np.stack([-dx,dy,np.ones_like(h)],-1);v/=np.linalg.norm(v,axis=-1,keepdims=True);e=(v*.5+.5)*255
    Image.fromarray((e+.5).astype('u1')).save(f'{OUT}/{name}_n.webp',quality=qn,method=6)
    import os;print(name,[os.path.getsize(f'{OUT}/{name}{s}.webp')//1024 for s in('','_n')],'KB std',(c.std((0,1))*255).round(1),'n std',e.std((0,1)).round(1),round(time.time()-T0,1),flush=True)
def rings(phi,n,jit=.55):                 # uneven growth: ring number -> (fraction, per-ring random), periodic every n rings
    w=1+jit*(R.random(n)*2-1);w=np.concatenate([[0],np.cumsum(w/w.sum()*n)]);q=np.mod(phi,n);i=np.clip(np.searchsorted(w,q.ravel(),side='right').reshape(q.shape)-1,0,n-1)
    return ((q-w[i])/(w[i+1]-w[i])).astype(f4),i
def board(n,s,w0,wob,rag,v0=.5,knots=(),fold=.35):
    """returns ring phase and the fibre displacement in px (dx,dy)"""
    x=X*LX;W=nz(1.3,1.6,2.4)*wob+nz(4,5,2.2)*wob*.22;v=Y*LY+W;D=np.zeros((N,N),f4);bump=np.zeros((N,N),f4)
    for kx,ky,r in knots:                  # fibres part round a knot like water round a post
        ax=((x-kx*LX+LX/2)%LX-LX/2);ay=((Y*LY-ky*LY+LY/2)%LY-LY/2);q=(ax/2.3)**2+ay**2;D-=ay*r*r*1.25/np.maximum(q,r*r*1.25)*np.exp(-q/(r*r*22))
        bump+=np.exp(-q/(r*r*5))*1.6
    v=v+D;t=(v-v0*LY+LY/2)%LY-LY/2;a=np.abs(t);H=LY/2;a=H-(np.sqrt((H-a)**2+fold**2)-fold)
    F=(np.sqrt(a*a+w0*w0)-w0)/s
    phi=F+n*X+nz(2,3,2.2)*.55*rag+nz(7,14,2)*.16*rag+nz(16,110,1.5)*.05*rag+bump*.5
    return phi,(W+D)*N/LY,a/H
def fibre(d,k=1.):                         # long fibres that follow the warped grain
    f=nz(4,330,1.05)*.55+nz(12,560,1.0)*.35+nz(2.5,90,1.4)*.5;f=warp(f/f.std(),0*d,d)+nz(46,1000,.8)*.55;return f/f.std()
def slope(d): g=cv2.blur((np.roll(d,-4,1)-np.roll(d,4,1))/8,(9,9));return -g
def pores(phi_t,prob,count,L,W,d,vmin=.45):
    x,y=R.random((2,count));k=R.random(count)<at(prob,x,y);x,y=x[k],y[k];m=len(x);l=L[0]+(L[1]-L[0])*R.random(m)**2.2;sl=at(slope(d),x,y)
    return strokes(x,y,l,l*sl+R.normal(0,.35,m),W[0]+(W[1]-W[0])*R.random(m),vmin+(1-vmin)*R.random(m))
def shoplife(c,h,planer=1.,dents=9,grime=.05,pencil=0,saw=0.):
    """what a real board picks up: cutterhead ripple, saw chatter, dents, hand grime, a pencil tick"""
    pm=S(-.2,1.6,nz(2,3,2));rp=np.sin(2*np.pi*(X*230+nz(2,3,2)*.25));c=c*(1+.012*planer*rp*pm)[...,None];h=h+rp*pm*.035*planer
    if saw: sm=S(.5,1.7,nz(3,4,2));st=np.sin(2*np.pi*(X*118+Y*9+nz(3,2,2)*.4))*(.6+.4*nz(118,3,1.5));c=c*(1-.05*saw*sm*np.clip(st,0,1.5))[...,None];h=h-sm*np.clip(st,0,2)*.14*saw
    for _ in range(dents):
        x,y=R.random(2);a=R.random()*3.14;r1=R.uniform(7,20);r2=R.uniform(3,7);ax=((X-x+.5)%1-.5)*N*1.6;ay=((Y-y+.5)%1-.5)*N*.62;u=(ax*np.cos(a)+ay*np.sin(a))/r1;v=(-ax*np.sin(a)+ay*np.cos(a))/r2
        q=np.exp(-(u*u+v*v)**1.5);h=h-q*.9;c=c*(1-.10*q)[...,None]
    g=S(.3,2.4,nz(6,8,1.6)*.8+.5*nz(30,50,1.3))*grime;c=mix(c,c*np.array([.62,.55,.48],f4),g)
    m=90;ang=R.normal(0,.5,m);l=R.uniform(15,90,m);sc=strokes(R.random(m),R.random(m),np.cos(ang)*l*.4,np.sin(ang)*l,np.full(m,.6),R.uniform(.15,.7,m));c=c*(1-.09*sc)[...,None];h=h-sc*.25
    for _ in range(pencil):
        x,y=R.random(2);p=strokes(np.array([x,x+.0065]),np.array([y,y+.002]),np.array([16.,-13.]),np.array([95.,88.]),np.array([1.8,1.6]),np.array([.8,.7]));p=p*S(-1.6,.6,nz(300,300,1.));c=mix(c,(.27,.26,.26),p*.62)
    return c,h
def pine():
    kn=((.27,.27,.36),(.71,.80,.13));n=6;phi,d,ed=board(n,.20,2.3,.085,.42,v0=.52,knots=kn);t,i=rings(phi,n);ri=R.random(n)[i].astype(f4)
    late=S(.42-.16*ri,.90,t)**1.35*(1-S(.965,1.,t))*(.86+.14*S(-1,1,nz(5,70,1.3)));f=fibre(d);am=(.62+.38*ri)*(1+.10*nz(3,40,1.4))
    c=mix((.925,.755,.52),(.675,.395,.18),np.clip(late*am,0,1));c=mix(c,(.95,.80,.585),S(0,.25,t)*(1-S(.25,.5,t))*.35)
    c=c*(1+f*(.030+.026*late)+.022*nz(2,2.5,2))[...,None]
    can=pores(t,.25+.75*late,5200,(10,70),(.6,1.0),d,.25);c=mix(c,(.60,.37,.18),can*.42)                       # resin canals
    m=34;x,y=R.random((2,m));l=R.uniform(120,300,m);rs=blur(strokes(x,y,l,l*at(slope(d),x,y),R.uniform(1.2,3.6,m),R.uniform(.3,1,m)),7,1.5);c=mix(c,np.array([.80,.49,.20]),np.clip(rs*.62,0,.6)) # resin streaks
    h=late*.55+f*.05-can*.35
    for kx,ky,r in kn:
        ax=((X-kx+.5)%1-.5)*LX/1.22;ay=((Y-ky+.5)%1-.5)*LY;wo=1+.05*blur(nz(9,9,1.8),3);q=np.hypot(ax,ay)/r*wo+.02*nz(30,60,1.4);th=np.arctan2(ay,ax)
        halo=np.exp(-np.clip(q-1,0,9)**2/.35)*(q>=.9);c=mix(c,np.array([.70,.42,.20]),halo*.50)
        k=1-S(.93,1.0,q);kr=(q*7.5+.2*np.sin(3*th+1))%1;kc=mix((.66,.36,.17),(.43,.20,.085),S(.2,.95,kr)*.75);kc=mix(kc,(.36,.16,.07),S(.55,1,q)*.55);kc=mix(kc,(.30,.14,.07),1-S(.05,.16,q))
        kc=kc*(1+.07*nz(90,160,1.1))[...,None];c=mix(c,kc,k);rim=np.exp(-((q-.98)/.032)**2)*np.clip(.35+.55*np.sin(th*1.+2)+.3*nz(60,90,1.5),0,1);c=mix(c,(.17,.09,.05),np.clip(rim,0,1)*.75)
        ck=np.zeros((N,N),f4)
        for a0 in(.5,2.3,3.9): dd=np.abs(np.angle(np.exp(1j*(th-a0-.16*np.sin(q*7)))))*q;ck=np.maximum(ck,(1-S(.012,.045,dd*(1+q)))*S(.03,.1,q)*(1-S(.5,.85,q)))
        ck=ck.astype(f4);c=mix(c,(.13,.07,.04),ck*.85);h=h*(1-k)+k*(.45+kr*.12)-np.clip(rim,0,1)*.7-ck*1.1
    c,h=shoplife(c,h,1.1,8,.07,1,saw=.7);save('pine',c,h,(216.5,164.8,101.9),21,q=82)
def oak():
    n=6;phi,d,ed=board(n,.18,2.0,.08,.45,v0=.46);t,i=rings(phi,n,.45);ri=R.random(n)[i].astype(f4)
    ew=(1-S(.14,.36,t))*S(0,.03,t);lw=S(.3,.85,t);f=fibre(d);flat=1-S(.42,.72,ed)
    c=mix((.79,.60,.39),(.71,.505,.305),lw*(.55+.45*ri));c=mix(c,(.60,.405,.225),ew*(.42+.25*ri));c=c*(1+f*.042+.03*nz(2,3,2)+.018*nz(3,60,1.4))[...,None]
    po=pores(t,.05+.95*ew,105000,(7,60),(.6,1.7),d,.45);fine=pores(t,.25+.5*lw,42000,(4,16),(.5,.8),d,.2)
    c=mix(c,(.27,.155,.075),np.clip(po*.70,0,1));c=mix(c,(.42,.265,.14),fine*.38)
    # rays: brown spindles end-on in the flat-cut middle, silver flecks lying across the grain where the board runs to quarter
    m=9000;x,y=R.random((2,m));k=R.random(m)<at(flat,x,y);x,y=x[k],y[k];l=R.uniform(14,60,len(x));ra=strokes(x,y,l,l*at(slope(d),x,y),np.full(len(x),.8),R.uniform(.3,.9,len(x)));c=mix(c,(.50,.30,.155),ra*.55)
    m=5200;x,y=R.random((2,m));q=S(.52,.68,ed)*(1-S(.86,.93,ed))*S(-.2,1.0,nz(4,7,1.6));k=R.random(m)<at(q,x,y);x,y=x[k],y[k];m=len(x);a=R.normal(1.42,.09,m);l=R.uniform(10,46,m);fl=strokes(x,y,np.cos(a)*l,-np.sin(a)*l,R.uniform(1.2,3.6,m),R.uniform(.45,1,m))
    fl=blur(fl,.7);c=mix(c,(.88,.71,.49),fl*.36)
    h=f*.07-po*1.15-fine*.25+lw*.16+fl*.10;c,h=shoplife(c,h,.9,8,.05,0);save('oak',c,h,(177.8,129.9,79.5),25,q=70,qn=66)
def walnut():
    n=6;phi,d,ed=board(n,.27,2.4,.22,.85,v0=.55,fold=.6);t,i=rings(phi,n,.6);ri=R.random(n)[i].astype(f4);lw=S(.35,.94,t)*(1-S(.965,1.,t));f=fibre(d)
    st=np.interp(np.mod(phi,n).ravel(),np.arange(0,n+.01,.5),(lambda q:np.r_[q,q[0]])(R.normal(0,1,2*n))).reshape(N,N).astype(f4)   # colour streaks follow the rings
    st=st+warp(nz(1.6,16,1.8),0*d,d)*.8;c=mix((.395,.258,.170),(.235,.140,.092),np.clip(lw*(.5+.5*ri),0,1))
    c=mix(c,(.300,.205,.185),S(.3,1.7,st)*.60);c=mix(c,(.17,.105,.085),S(1.1,2.4,-st)*.62);c=mix(c,(.47,.335,.225),S(.9,2.2,warp(nz(1.3,11,1.8),0*d,d))*.42)
    fig=nz(20,2.6,2.2);c=c*(1+f*.062+.028*fig+.05*nz(2,2,2))[...,None]
    po=pores(t,.20+.55*(1-S(.1,.55,t)),60000,(7,32),(.6,1.25),d,.3);c=mix(c,(.085,.048,.034),po*.78)
    h=f*.08-po*.85+lw*.12+fig*.05;c,h=shoplife(c,h,.6,7,.05,0);save('walnut',c,h,(88.7,55.2,35.0),24,q=82,qn=68)
def birch():
    # rotary peel: the knife rides round the log at almost one radius, so rings wander in broad, jagged islands
    d=(nz(1.4,2,2.4)*.22+nz(4,5,2)*.05)*N/LY;r=nz(1.1,3.2,2.3)*1.45+nz(2.5,8,2.1)*.36+nz(12,34,1.7)*.085+nz(30,190,1.3)*.03+20;n=64;t,i=rings(r,n,.5);ri=R.random(n)[i].astype(f4)
    ln=S(.62,.965,t)*(1-S(.975,1.,t));f=fibre(d);c=mix((.93,.80,.605),(.845,.675,.455),np.clip(ln*(.45+.55*ri),0,1));c=mix(c,(.955,.845,.665),S(0,1.8,nz(2,3,2))*.4)
    fl=warp(nz(26,5,2.),nz(4,4,2)*20,0*d);c=c*(1+f*.026+.011*fl)[...,None]
    po=pores(t,np.full((N,N),.6,f4),42000,(4,18),(.5,.8),d,.2);c=mix(c,(.66,.475,.29),po*.42)
    h=f*.055-po*.30+ln*.10
    for kx,ky,r0 in((.18,.62,.075),(.55,.21,.055),(.83,.77,.09),(.62,.55,.04)):
        ax=((X-kx+.5)%1-.5)*LX;ay=((Y-ky+.5)%1-.5)*LY;q=np.hypot(ax/1.15,ay)/r0*(1+.08*nz(40,60,1.5));c=mix(c,(.74,.545,.33),np.exp(-(np.hypot(ax/3.2,ay)/r0/1.7)**2)*.5);c=mix(c,(.46,.27,.14),(1-S(.7,1.15,q))*.85);c=mix(c,(.24,.13,.07),(1-S(.2,.5,q))*.8);h=h-(1-S(.6,1.1,q))*.4
    c,h=shoplife(c,h,0,6,.06,0);save('birch',c,h,(229.8,194.8,141.7),14,q=84,qn=74)
def plyedge():
    # 13 plies up V once per tile; the edge is ~9x stretched along U, so round pores are tall here
    k=13;e=np.arange(1,k)/k+R.normal(0,.0016,k-1);B=np.stack([e[j]+nz(2.5,.01,1.8)[0:1]*.0011+nz(12,.01,1.6)[0:1]*.0004 for j in range(k-1)]);B=B[:,0]          # wandering glue lines
    i=(Y[None,...]*0 if False else sum((Y>B[j][None]).astype(int) for j in range(k-1)));lo=np.r_[np.zeros((1,N)),B];hi=np.r_[B,np.ones((1,N))];cx=(X*N).astype(int);a=lo[i,cx];b=hi[i,cx];t=((Y-a)/(b-a)).astype(f4);lg=i%2==0;pr=R.random(k)[i].astype(f4)
    lf=nz(5,420,1.05)*.6+nz(16,200,1.2)*.5;c1=mix((.925,.785,.575),(.84,.665,.435),S(-.6,1.8,nz(2,46,1.6)+pr-.5)*.75)*(1+.028*lf)[...,None]
    sp=nz(700,120,1.);ray=nz(520,9,1.4);c2=mix((.70,.495,.295),(.58,.385,.21),S(-1,1.6,nz(16,14,1.8)+2*pr-1))*(1+.05*sp+.075*ray)[...,None]
    m=26000;x,y=R.random((2,m));p=strokes(x,y,np.zeros(m),R.uniform(4,13,m),R.uniform(1.2,2.4,m),R.uniform(.35,1,m));c2=mix(c2,(.27,.155,.08),p*.75)
    m=1500;x,y=R.random((2,m));an=R.normal(.0,.25,m);l=R.uniform(35,110,m);lc=strokes(x,y,9+an*20,-l,np.full(m,.9),R.uniform(.2,.9,m));c2=mix(c2,(.25,.14,.075),lc*.6)     # lathe checks from the peeler knife
    m=9000;x,y=R.random((2,m));lp=strokes(x,y,R.uniform(8,34,m),0*x,np.full(m,2.),R.uniform(.2,.8,m));c1=mix(c1,(.62,.435,.25),lp*.40)
    lgf=lg.astype(f4);c=mix(c2,c1,lgf);h=np.where(lg,lf*.07-lp*.2,sp*.14+ray*.10-p*.7-lc*.6-.15)
    px=(b-a)*N;g=np.minimum(t,1-t)*px;inn=((i>0)|(t>.5))&((i<k-1)|(t<.5));gv=.55+.35*nz(30,40,1.5);gl=(1-S(1.2,4.2,g+nz(140,60,1.4)*.5))*inn*np.clip(gv+.35,.35,1);c=mix(c,(.27,.155,.085),gl*.80);c=c*(1-.10*(1-S(2,16,g))*inn)[...,None];h=h-gl*.8
    for (u,q,w) in((.13,3,.013),(.47,9,.020),(.80,7,.006)):          # voids where a crossband core was short
        ax=((X-u+.5)%1-.5)/w+.10*nz(60,90,1.5);v=((1-S(.86,1.0,np.abs(ax)))*(i==q)*S(.05,.16,t+.03*nz(90,3,1.4))*(1-S(.86,.96,t+.03*nz(90,3,1.4)))).astype(f4);c=mix(c,np.array([.085,.05,.03]),v*.95);h=h-v*2.6
    ed=np.minimum(Y,1-Y)*N;to=S(1.5,2.3,nz(46,.01,1.2)[:1]*1.+0*Y)*(1-S(5,34,ed+nz(120,30,1.4)*6));c=mix(c,np.array([.70,.50,.30]),to*.75);h=h-to*1.1          # tear-out on the faces
    sw=np.sin(2*np.pi*(X*150+Y*1+nz(4,.5,2)*.3));sm=S(-.3,1.6,nz(4,1.2,1.8));c=c*(1-.035*sw*sm)[...,None];h=h+sw*sm*.12
    bm=S(1.3,2.4,nz(5,1.2,1.8));c=mix(c,c*np.array([.66,.55,.44],f4),bm*.38);save('plyedge',c,h,(200.9,157.6,106.4),24,q=74,qn=72)
def endgrain():
    # looking down the log: arcs 7.5 in across, bent so they close at both tile edges
    n=38;y=1-Y;phi=n*Y+1.15*np.cos(2*np.pi*X)+nz(1.3,1.3,2.6)*.32+nz(6,6,2)*.06+nz(40,40,1.5)*.03;t,i=rings(phi,n,.6);ri=R.random(n)[i].astype(f4)
    gx=blur((np.roll(phi,-3,1)-np.roll(phi,3,1)),4);gy=np.roll(phi,-3,0)-np.roll(phi,3,0);gy=blur(np.where(np.abs(gy)>n/2,gy+n*np.sign(-gy),gy),4);g=np.hypot(gx,gy)+1e-6;ux,uy=gx/g,gy/g
    lw=S(.25,.92,t)*(1-S(.955,1.,t));ew=(1-S(.10,.30,t));c=mix((.80,.605,.385),(.585,.375,.195),lw*(.55+.45*ri));c=c*(1+.045*nz(260,260,1.1)+.045*nz(2,2,2)+.03*nz(24,24,1.6))[...,None]
    m=120000;x,yy=R.random((2,m));k=R.random(m)<at(.07+.93*ew*(.5+.5*ri),x,yy);x,yy=x[k],yy[k];m=len(x);po=strokes(x,yy,np.full(m,.6),np.full(m,.6),R.uniform(1.,3.,m),R.uniform(.35,1,m))
    m=26000;x,yy=R.random((2,m));l=R.uniform(18,110,m);ra=strokes(x,yy,at(ux,x,yy)*l,at(uy,x,yy)*l,R.uniform(.6,1.5,m),R.uniform(.2,.85,m));c=mix(c,(.88,.70,.47),ra*.34);c=mix(c,(.25,.145,.075),po*.80)
    h=lw*.40-po*.9+ra*.10+.10*nz(300,300,1.)
    ck=np.zeros((N,N),f4)                                                                       # drying checks run out along the rays
    for _ in range(4):
        x,yy=R.random(2);L=R.uniform(110,430);P=[];w=[]
        for s in range(int(L/6)): P.append((x,yy));w.append(np.sin(np.pi*min(1,(s+.6)/(L/6)))**.7);j=R.normal(0,.22);a=np.arctan2(at(uy,x,yy),at(ux,x,yy))+j;x+=np.cos(a)*6/N;yy+=np.sin(a)*6/N
        P=np.array(P)%1;w=np.array(w);D=np.diff(np.r_[P,P[-1:]],axis=0);D=((D+.5)%1-.5)*N;ck=np.maximum(ck,strokes((P[:,0]+D[:,0]/2/N)%1,(P[:,1]+D[:,1]/2/N)%1,D[:,0]*1.1,D[:,1]*1.1,.6+w*R.uniform(1.6,4.2),.55+.45*w))
    c=c*(1-.25*blur(ck,4))[...,None];c=mix(c,(.10,.055,.03),ck*.92);h=h-ck*2.2
    pm=S(-.6,1.5,nz(2,2,2));sa=X*13+Y*64+nz(1.5,1.5,2.2)*.55;sw=np.sin(2*np.pi*sa)*.6+np.sin(2*np.pi*(sa*2+nz(3,3,2)*.4))*.4;sh=S(.35,1,sw)*pm*(.6+.4*nz(5,60,1.4));c=c*(1-.10*np.clip(sh,0,1.4))[...,None];h=h-sh*.38      # saw kerf chatter
    gr=S(.5,2.4,nz(6,6,1.6)*.85+.5*nz(40,40,1.4));c=mix(c,c*np.array([.62,.53,.44],f4),gr*.28);save('endgrain',c,h,(177.1,129.5,79.0),24,q=68,qn=70)
if __name__=='__main__':
    T0=time.time()
    for k,(n,fn) in enumerate((('pine',pine),('birch',birch),('oak',oak),('walnut',walnut),('plyedge',plyedge),('endgrain',endgrain))):
        if not ONLY or n in ONLY: R=np.random.default_rng(100+k);fn()
