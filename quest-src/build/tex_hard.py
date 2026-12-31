# concrete, brick, dust, wear. Usage: tex_hard.py <outdir> [names]
import sys,numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1].rstrip('/')+'/';WANT=sys.argv[2:] or ['concrete','brick','dust','wear']
N=2048;R=None
fy=(np.fft.fftfreq(N)*N).astype('f4')[:,None];fx=(np.fft.rfftfreq(N)*N).astype('f4')[None]
def nz(cx,cy=None,p=2.):
    cy=cy or cx;a=1/(1+(fx/cx)**2+(fy/cy)**2)**p;a[0,0]=0
    n=np.fft.irfft2(np.fft.rfft2(R.standard_normal((N,N)).astype('f4'))*a,s=(N,N)).astype('f4');return n/n.std()
def S(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t): return a*(1-t[...,None])+np.asarray(b,'f4')*t[...,None]
def bl(x,s): return nd.gaussian_filter(x,s,mode='wrap')
def warp(im,dx,dy):
    Y,X=np.mgrid[0:N,0:N].astype('f4');return cv2.remap(np.asarray(im,'f4'),X+dx.astype('f4'),Y+dy.astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
class Cv: # wrapping canvas for strokes
    def __init__(s,ch=1,k=255.,fl=False): s.k=1. if fl else k;s.a=np.zeros((N+600,N+600)+((ch,) if ch>1 else ()),'f4' if fl else 'u1') # 8 bit so the edges are smoothed
    def poly(s,p,v,fill=False,w=1):
        v=tuple(float(min(z*s.k,255)) for z in v) if isinstance(v,tuple) else float(v)*s.k
        q=np.asarray(p,'f4');c=q.mean(0);
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                m=c+[ox,oy]
                if -290<m[0]<N+290 and -290<m[1]<N+290:
                    k=np.round((q+[ox+300,oy+300])*16).astype(np.int32)
                    if fill: cv2.fillPoly(s.a,[k],v,cv2.LINE_AA,4)
                    else: cv2.polylines(s.a,[k],False,v,w,cv2.LINE_AA,4)
    def get(s): return s.a[300:300+N,300:300+N].astype('f4')/s.k
def save(n,c,h,ns,mean,q=84,nq=84,sz=N):
    if sz!=N: c=cv2.resize(c.astype('f4'),(sz,sz),interpolation=cv2.INTER_AREA)
    for _ in range(3): c=np.clip(c*(np.array(mean,'f4')/c.mean((0,1))),0,1)
    Image.fromarray((c*255+R.random(c.shape)-.5).clip(0,255).astype('u1')).save(O+n+'.webp',quality=q,method=6)
    h=cv2.resize(h.astype('f4'),(1024,1024),interpolation=cv2.INTER_AREA)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*ns;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*ns
    v=np.stack([-dx,dy,np.ones_like(h)],-1);v/=np.linalg.norm(v,axis=-1,keepdims=True);Image.fromarray(((v*.5+.5)*255+.5).astype('u1')).save(O+n+'_n.webp',quality=nq,method=6)
    import os;print(n,os.path.getsize(O+n+'.webp')//1024,os.path.getsize(O+n+'_n.webp')//1024,'mean',c.mean((0,1)).round(3),'std',c.std((0,1)).round(3),flush=True)

def concrete(): # one tile = 43 real inches
    global R;R=np.random.default_rng(101)
    b=nz(3,p=1.5);m=nz(16,p=1.4);f=nz(260,p=1.1);g=nz(700,p=1.)
    c=np.array([.470,.455,.428],'f4')*(1+.045*b+.022*m+.05*f+.05*g)[...,None];c=c*(1+np.stack([.010*nz(5),0*b,-.014*nz(4)],-1))
    # trowel: overlapping arcs, each a fan of fine parallel burnish lines
    T=np.zeros((N,N),'f4');W=np.zeros((N,N),'f4')
    for _ in range(190):
        x,y=R.random(2)*N;r=R.uniform(170,430);a0=R.random()*6.28;sp=R.uniform(.5,1.1);cv=Cv(fl=True);wd=R.uniform(50,120);n=26;v=R.normal(0,1,n)
        v=np.convolve(v,[.25,.5,.25],'same')
        t=a0+np.linspace(-sp/2,sp/2,26);x0,y0=x-np.cos(a0)*r,y-np.sin(a0)*r
        for k in range(n): rr=r+(k/n-.5)*wd;cv.poly(np.stack([x0+np.cos(t)*rr,y0+np.sin(t)*rr],1),float(v[k])+(2.0 if k in(0,n-1) and R.random()<.5 else 0),w=int(wd/n)+1)
        T=T*.75+cv.get()
    T=bl(T,1.);T=np.tanh(T/T.std()*.9)*1.5;T*=S(-1.6,.6,nz(5,p=2))*(.8+.25*nz(260,p=1.2))
    Y=np.arange(N,dtype='f4')[:,None]/N;X=np.arange(N,dtype='f4')[None]/N # a foot-worn paler path, wandering through the tile
    dd=np.abs((Y-.52-.10*np.sin(6.283*X)-.05*np.sin(12.566*X+1.)+.030*nz(5,p=1.8)+.5)%1-.5);path=np.exp(-(dd/.17)**2);c*=(1+.30*path-.10)[...,None]
    c*=(1+.085*T)[...,None]
    # aggregate: fine sand everywhere, small stones where the paste has worn
    worn=S(.25,1.4,nz(5,p=1.8)+.3*nz(40,p=1.4)+.9*path-.3);cv=Cv(3);hh=Cv()
    pal=[(.60,.58,.53),(.36,.35,.34),(.55,.47,.38),(.66,.64,.60),(.42,.38,.33),(.50,.50,.50)]
    for _ in range(9000):
        x,y=R.random(2)*N
        if R.random()>worn[int(y),int(x)]*.95+.05: continue
        r=1.6+R.random()**3*8;k=9;an=np.linspace(0,6.28,k,endpoint=False)+R.random();q=r*R.uniform(.7,1.15,k);e=R.uniform(.6,1);p=np.stack([x+np.cos(an)*q,y+np.sin(an)*q*e],1);col=np.array(pal[R.integers(6)])*R.uniform(.88,1.1);cv.poly(p,tuple(float(z) for z in col),True);hh.poly(p,1.,True)
    a=cv.get();ma=np.clip(hh.get(),0,1);c=c*(1-ma[...,None]*.6)+a*.6;ring=np.clip(bl(ma,1.6)-ma,0,1);c*=(1-.25*ring)[...,None]
    c*=(1+.05*S(1.6,3,nz(520,p=1.))-.10*S(1.7,3,nz(420,p=1.)))[...,None]
    # pits with sawdust caught in them
    pit=S(2.35,2.75,nz(120,p=1.7)+.45*worn);c=mix(c,(.25,.235,.21),pit*.75);sd=S(.2,1.2,nz(9))*bl(pit,.8);c=mix(c,(.70,.56,.37),sd*.8)
    # hairline cracks: a few long wandering ones with branches
    ck=Cv()
    def crack(x,y,a,L,w,d=0):
        p=[(x,y)]
        for i in range(int(L/7)):
            a+=R.normal(0,.27);a=a*.97+a0*.03 if d==0 else a;x+=np.cos(a)*7;y+=np.sin(a)*7;p.append((x,y))
            if R.random()<.028 and d<2: crack(x,y,a+R.choice([-1,1])*R.uniform(.6,1.2),L*R.uniform(.12,.35),w*.6,d+1)
        for i in range(0,len(p)-1,12): ck.poly(p[i:i+13],float(w*R.uniform(.75,1)*(1-.5*i/len(p))),w=1 if R.random()<.6 or d else 2)
    for x,y,a0,L in((250,500,.35,1300),(1500,250,1.9,1100),(900,1500,-.5,1000),(1650,1700,2.6,600)): crack(x,y,a0,L,1.)
    ck=np.clip(ck.get(),0,1);c=mix(c,(.13,.12,.105),ck*.85);c=mix(c,(.31,.29,.26),np.clip(bl(ck,5)*2.2,0,.42))
    # stains, polish, drips
    st=S(.6,2.6,nz(4,p=2.2)+.35*nz(18,p=1.6))*(1-.7*path);c=mix(c,(.30,.265,.22),st*.42)
    ed=nz(7,p=2.2);tide=np.exp(-((ed-1.3)/.035)**2)*S(0,1,nz(12));c=mix(c,(.27,.24,.20),tide*.28)
    dr=Cv(3);dm=Cv()
    def blob(x,y,r,col,h=1.,sq=1.):
        k=22;an=np.linspace(0,6.283,k,endpoint=False);q=r*(1+.10*np.sin(an*3+R.random()*6)+.07*np.sin(an*5+R.random()*6)+R.normal(0,.03,k));p=np.stack([x+np.cos(an)*q,y+np.sin(an)*q*sq],1);dr.poly(p,col,True);dm.poly(p,h,True)
    cols=[(.78,.75,.66)]*4+[(.72,.60,.36)]*4+[(.20,.31,.27),(.48,.15,.11),(.17,.22,.32),(.80,.79,.75)]
    for _ in range(20):
        x,y=R.random(2)*N;col=cols[R.integers(12)];a=R.random()*6.28;r=R.uniform(5,17)
        blob(x,y,r,col)
        for j in range(R.integers(2,12)):
            d=r*R.uniform(1.3,7);t=a+R.normal(0,.6);blob(x+np.cos(t)*d,y+np.sin(t)*d,R.uniform(1.2,r*.33),col)
    m1=np.clip(dm.get(),0,1);wear_=S(-.9,.1,nz(110,p=1.4)+.5*nz(20));al=m1*(.30+.62*wear_);c=c*(1-al[...,None])+(dr.get()/np.maximum(m1,.01)[...,None])*al[...,None]
    # loose sawdust specks
    sp=Cv(3);sm=Cv();
    for _ in range(1500):
        x,y=R.random(2)*N;a=R.random()*6.28;L=R.uniform(1.5,7);p=[(x,y),(x+np.cos(a)*L,y+np.sin(a)*L)];t=R.uniform(.75,1.1);sp.poly(p,(.80*t,.64*t,.42*t),w=int(R.integers(1,3)));sm.poly(p,1.,w=1)
    q=sp.get();k=np.clip(q.max(-1)*1.2,0,1)*.7;c=c*(1-k[...,None])+q*.7
    # scuffs
    sc=Cv()
    for _ in range(170):
        x,y=R.random(2)*N;a=R.random()*3.14;L=R.random()**2*230+14;t=np.linspace(0,1,9);bend=R.normal(0,.1)*L;sc.poly(np.stack([x+np.cos(a)*L*t-np.sin(a)*bend*t*t,y+np.sin(a)*L*t+np.cos(a)*bend*t*t],1),float(R.uniform(.2,.9)),w=1)
    s=sc.get()*S(-.5,1,nz(160,p=1.2));c*=(1+.20*s)[...,None]
    h=.5*m*.25+f*.10*(.4+.6*worn)+g*.05+T*.055+ma*.55*worn-pit*2.2+sd*1.1-ck*2.6+bl(al,1)*.9-s*.15
    save('concrete',c,h,1.5,(.492,.474,.442),78)

def brick(): # 4 wide, 12 high; one tile = 32 real inches
    global R;R=np.random.default_rng(202);BH,BW=12,4
    n1=nz(22,p=1.6);n2=nz(22,p=1.6);dx=n1*3.2+nz(110,p=1.5)*1.3;dy=n2*3.0+nz(110,p=1.5)*1.3
    Y,X=np.mgrid[0:N,0:N].astype('f4');Xw,Yw=(X+dx)%N,(Y+dy)%N;ph=N/BH;pw=N/BW
    row=np.floor(Yw/ph).astype(int)%BH;u=Xw/pw+.5*(row%2);col=np.floor(u).astype(int)%BW;uu=(u%1)*pw;vv=Yw%ph
    r2=R.random((BH,BW,8));id_=r2[row,col];tilt=(id_[...,0]-.5)*.035
    mj=13.;uc=uu-pw/2;vc=vv-ph/2+uc*tilt;ha=pw/2-mj*.5-id_[...,1]*3;hb=ph/2-mj*.5-id_[...,2]*3;rad=9.
    qx=np.abs(uc)-ha+rad;qy=np.abs(vc)-hb+rad;sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-rad
    chip=S(1.0,2.0,nz(34,p=1.7))*17+S(1.9,2.7,nz(12,p=2))*16;sd=sd+chip*S(-34,-2,sd)+nz(260,p=1.1)*.9
    br=1-S(-1.5,2.,sd);round_=S(-20,0,sd)
    f=nz(300,p=1.1);g=nz(700,p=1.);m=nz(45,p=1.5);big=nz(4,p=1.8)
    pal=np.array([[.52,.255,.175],[.46,.215,.155],[.575,.315,.21],[.42,.205,.16],[.55,.29,.18],[.37,.20,.165],[.60,.36,.25]],'f4')
    bc=pal[(id_[...,3]*6.99).astype(int)]*(1+(id_[...,4]-.5)*.16+.06*m+.07*f+.05*g)[...,None]
    drag=nz(10,170,p=1.4);bc=bc*(1+.05*drag)[...,None];flash=S(.2,1.6,nz(7,14,p=1.8)+(id_[...,5]-.5)*2);bc=mix(bc,(.27,.155,.14),flash*.4)
    grit=S(2.0,2.8,nz(420,p=1.));bc=mix(bc,(.74,.62,.52),grit*.55);hole=S(2.3,2.9,nz(150,p=1.5));bc=mix(bc,(.20,.10,.08),hole*.7)
    sand=nz(520,p=.9);mc=np.array([.66,.575,.45],'f4')*(1+.09*sand+.05*m+.05*nz(60))[...,None];mc=mix(mc,(.36,.33,.29),S(1.7,2.5,nz(480,p=1.))*.6);mc=mix(mc,(.80,.77,.70),S(1.9,2.6,nz(460,p=1.))*.6)
    c=mc*(1-br[...,None])+bc*br[...,None]
    # whitewash: thick over most, flaking in patches, thinner at arrises, brush marks
    k=nz(7,p=1.55)+.42*nz(46,p=1.5)+.12*nz(170,p=1.4)+(id_[...,6]-.5)*.95*br+round_*br*.30+.18*f+(1-br)*-.10
    lost=bl(S(1.36,1.46,k),.8);thin=S(.15,1.3,k)
    brush=nz(9,150,p=1.5)*S(-1,1.2,nz(5,9));wc=np.array([.86,.80,.705],'f4')*(1+.014*brush+.022*f+.016*g+.022*m+.035*big+(id_[...,7]-.5)*.085*br)[...,None]
    wc=mix(wc,(.70,.62,.51),S(.3,2.2,nz(8,3,p=1.7))*.40);wc=mix(wc,(.66,.61,.53),S(.6,2.2,nz(38,p=1.4)+.4*f)*.35)
    crz=np.abs(nz(26,p=2.3)+.12*nz(120));cr=(1-S(0,.035,crz))*S(-.2,1.2,k);wc=mix(wc,(.47,.39,.33),cr*.75)
    wash=(1-lost)*(1-.50*thin*S(-.2,1.4,f+.6*g))*(1-(1-br)*np.clip(.42+.30*sand+.25*nz(18),.05,.95));pinh=S(2.35,2.8,nz(230,p=1.3)+.5*thin);wash*=1-pinh*.8
    # ghost of old wash left in the texture of bare brick
    gh=lost*S(.5,2.0,nz(140,p=1.2)+.5*nz(20))*.42;wash=np.maximum(wash,gh);
    W=wash[...,None];c=c*(1-W)+wc*W
    edge=np.clip(lost-np.roll(lost,(-3,-2),(0,1)),0,1);c*=(1-.28*np.clip(bl(lost,2.4)-lost,0,1)*0-.30*edge)[...,None]
    lip=np.clip(np.roll(lost,(3,2),(0,1))-lost,0,1);c=mix(c,(.92,.89,.83),lip*.45)
    ao=np.exp(-np.clip(sd,-60,40)**2/220.)*S(-6,3,sd);c*=(1-.42*S(-5,5,sd)*np.exp(-np.maximum(sd,0)/8.))[...,None];c*=(1-.05*S(0,9,sd))[...,None]
    h=br*3.4-round_*br*1.3+(1-br)*(sand*.24+.1*m)+br*(.18*m+.16*f+.10*drag-hole*.9)*(1-.55*wash)+(1-lost)*.62+wash*brush*.05-cr*.3+tilt*uc*.0
    save('brick',c,bl(h,.7),1.15,(.755,.705,.638),70)

def dust(): # one tile = 15 real inches
    global R;R=np.random.default_rng(303)
    low=nz(5,p=1.9);h=nz(60,p=1.5)*.55+nz(16,p=2)*.8;pw=nz(420,p=.9);pw2=nz(800,p=.8)
    c=np.array([.80,.645,.42],'f4')*(1+.09*pw+.08*pw2+.05*nz(120,p=1.2))[...,None];H=h+pw*.30
    cols=np.array([[.93,.80,.58],[.90,.74,.49],[.86,.67,.41],[.95,.85,.66],[.78,.57,.34],[.72,.47,.30],[.50,.33,.21],[.84,.70,.50]]);pr=[.23,.24,.18,.12,.10,.055,.035,.04]
    def layer(n,kind,dens=None):
        nonlocal c,H
        a=Cv(4);hh=Cv(k=80.);sh=Cv()
        for _ in range(n):
            x,y=R.random(2)*N;col=cols[R.choice(8,p=pr)]*R.uniform(.86,1.08);an=R.random()*6.283;ca,sa=np.cos(an),np.sin(an)
            def P(q): q=np.asarray(q);return np.stack([x+q[:,0]*ca-q[:,1]*sa,y+q[:,0]*sa+q[:,1]*ca],1)
            C=lambda k:tuple(float(min(v*k,1)) for v in col)+(1.,)
            if kind=='grain':
                r=R.uniform(1.2,3.8);e=R.uniform(1,2.6);p=P([(-r*e,-r*.6),(0,-r*R.uniform(.6,1)),(r*e,-r*.4),(r*e*.8,r*.7),(-r*e*.7,r*.8)]);sh.poly(p+[1.5,2],1.,True);a.poly(p,C(R.uniform(.88,1.1)),True);hh.poly(p,float(R.uniform(.5,1.2)),True)
            elif kind=='flake':
                L=R.uniform(6,24);w=R.uniform(3,9);j=lambda s:R.uniform(-s,s);p=P([(-L,-w+j(2)),(-L*.3,-w+j(2)),(L*.5,-w+j(2)),(L,-w*.6+j(3)),(L*R.uniform(.8,1.1),w*.7+j(2)),(L*.2,w+j(2)),(-L*.6,w+j(2)),(-L*R.uniform(.8,1.1),w*.5+j(3))])
                sh.poly(p+[2.5,4],1.,True);a.poly(p,C(1.),True);hh.poly(p,float(R.uniform(1.,2.2)),True)
                for _ in range(int(w)): q=j(w*.85);a.poly(P([(-L*.85,q),(L*.8,q+j(1))]),C(R.uniform(.80,1.07)),w=1)
            elif kind=='splinter':
                L=R.uniform(8,38);w=R.uniform(1.,2.6);b=R.normal(0,.12)*L;p=P([(-L,0),(0,b-w),(L,b*.2),(0,b+w)]);sh.poly(p+[1.5,2.5],1.,True);a.poly(p,C(1.),True);hh.poly(p,1.4,True)
            else: # curl: a ribbon seen from above, light inside, dark where it turns under
                r=R.uniform(9,24);w=R.uniform(6,14);tu=R.uniform(2.6,5.6);t=np.linspace(0,tu,18);rr=r*(1-.07*t);i=np.stack([np.cos(t)*rr,np.sin(t)*rr*.8],1);o=np.stack([np.cos(t)*rr,np.sin(t)*rr*.8+w],1)
                sh.poly(P(np.concatenate([i,o[::-1]]))+[4,6],1.,True)
                for k in np.argsort(np.sin(t[:-1])):
                    q=P([i[k],i[k+1],o[k+1],o[k]]);s=np.sin(t[k]+an);a.poly(q,C(.80+.24*s),True);hh.poly(q,float(2.2+.9*s),True)
                for f_ in(.25,.55,.8): a.poly(P(i*(1-f_)+o*f_),C(.86),w=1)
        q=a.get();m=np.clip(q[...,3],0,1);hb=hh.get();s=np.clip(bl(sh.get(),2.),0,1);c*=(1-.42*s*(1-m))[...,None];c=c*(1-m[...,None])+q[...,:3];H=H*(1-m)+(h+hb*1.5)*m
    layer(26000,'grain');layer(2600,'splinter');layer(2500,'flake')
    k=S(.1,1.6,nz(13,p=1.7)+.35*nz(140,p=1.2))*.55;c=mix(c,(.86,.71,.485),k*(.8+.2*np.clip(pw,-1,1)));H=H*(1-k*.6)+pw*.25*k # powder settling back over the chips
    layer(17000,'grain');layer(700,'splinter');layer(520,'flake');layer(150,'curl')
    c*=(1+.035*low+.04*bl(H-h,3)/1.0*0)[...,None];hh=bl(H,1.);cav=np.clip(bl(hh,7)-hh,0,2);c*=(1-.16*cav)[...,None]
    c=c*.80+c.mean((0,1))*.20;save('dust',c,bl(H,.8),.55,(.851,.696,.467),62,76,1536)

def wear(): # neutral: mean .824, tinted per part
    global R;R=np.random.default_rng(404)
    g=1+.025*nz(4,p=1.8)+.018*nz(30,p=1.5)+.016*nz(500,p=1.)
    br=nz(4,620,p=1.1);g+=.024*br*S(-1,1,nz(5))
    sm=S(.6,2.2,nz(6,9,p=2)+.25*nz(50,8,p=1.5));g-=.075*sm # greasy smudges
    def scr(n,L0,L1,w,pw_=2,spread=3.14,cl=0):
        cv=Cv();cc=R.random((8,2))*N
        for _ in range(n):
            x,y=(cc[R.integers(8)]+R.normal(0,150,2)) if cl and R.random()<cl else R.random(2)*N;x%=N;y%=N
            a=R.normal(0,spread);L=L0+R.random()**pw_*(L1-L0);t=np.linspace(0,1,10);b=R.normal(0,.07)*L;q=np.stack([x+np.cos(a)*L*t-np.sin(a)*b*t*t,y+np.sin(a)*L*t+np.cos(a)*b*t*t],1);v=float(R.uniform(.15,1))
            for i in range(0,9,3): cv.poly(q[i:i+4],v*[.7,1,.45][i//3],w=w)
        return cv.get()
    br1=nz(240,p=1.2);fine=scr(2400,10,330,1,2.5,3.14,.35)*S(-1.2,.6,br1);deep=scr(60,30,260,2,2,.9,.5)*S(-1.3,.2,br1);hair=scr(1500,8,70,1,2,.35,.8)
    g=g-.22*fine-.36*deep+.14*np.roll(deep,(2,2),(0,1))-.07*hair
    # chips: dark undercoat, pale lip on the lit side
    cv=Cv();cc=R.random((14,2))*N
    for _ in range(150):
        x,y=(cc[R.integers(14)]+R.normal(0,60,2))%N if R.random()<.65 else R.random(2)*N;r=1.2+R.random()**5*7;k=10;an=np.linspace(0,6.283,k,endpoint=False);q=r*R.uniform(.55,1.25,k);cv.poly(np.stack([x+np.cos(an)*q*R.uniform(.8,1.5),y+np.sin(an)*q],1),1.,True)
    ch=np.clip(cv.get(),0,1);lip=np.clip(np.roll(ch,(2,1),(0,1))-ch,0,1);g=g*(1-ch*.30)+lip*.05
    halo=np.clip(bl(ch,7)*1.6,0,1)*S(-.5,1,nz(70,p=1.3));spk=S(2.6,3.2,nz(260,p=1.2)+.5*S(.5,2,nz(6)))
    g=np.clip(g,0,1.2);c=np.repeat((g*.835)[...,None],3,2);c=mix(c,(.62,.555,.50),np.clip(halo*.40+ch*.25+spk*.30,0,.6)) # a hint of rust only
    h=-fine*.35-deep*1.1-ch*1.6-hair*.12+nz(500,p=1.)*.05+br*.03+nz(60,p=1.6)*.10-spk*.3
    save('wear',c,h,.55,(.824,.824,.824),82)
for n in WANT: globals()[n]()
