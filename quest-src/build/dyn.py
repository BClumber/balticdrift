from props import *
import lib
D=[]
def part(n): z=zone(Zone(n,256));D.append(z);return z
SHIRT=0xe8dcc2;PANT=0x6b5a42;BOOT=0x4a3220;LEA=0x7a4a28;SCF=0xb03a2e;SKIN='birch'
def ball(m,c,r,s=(1,1,1),col=0xffffff,n=18,R=I3): 
    t=np.linspace(-pi/2,pi/2,11);lathe(m,c,[(max(0,r*math.cos(a)),r*math.sin(a)) for a in t],n,np.asarray(R)@scl(*s),col=col,var=0,sharp=90)
def limb(m,pr,s=(1,1,1),col=0xffffff,n=18,c=(0,0,0),R=I3,sharp=60): lathe(m,c,pr,n,np.asarray(R)@scl(*s),col=col,var=0,sharp=sharp)
part('pelvis');limb('paint',[(0,-.13),(.09,-.12),(.135,-.05),(.142,.04),(.125,.10),(0,.10)],(1.12,1,.82),PANT);limb('paint',[(.142,.045),(.150,.05),(.150,.10),(.140,.105)],(1.10,1,.84),0x3a2616,sharp=80);box('brass',(0,.075,.126),(.075,.06,.02),bev=.008,col=BRS,solid=False);box('paint',(.165,.02,.0),(.05,.13,.11),rot(0,0,.06),bev=.015,col=LEA,solid=False)
part('belly');ball('paint',(0,.06,0),.115,(1.08,1,.84),SHIRT)
part('chest');limb('paint',[(0,-.12),(.10,-.11),(.142,-.04),(.170,.08),(.168,.16),(.13,.225),(.06,.255),(0,.255)],(1.10,1,.74),SHIRT,24)
box('paint',(0,.21,.105),(.07,.07,.02),rot(0,-.4),bev=.006,col=0xc99a6a,solid=False)
for i in range(16): # satchel strap runs shoulder to hip
    a=i/15;q=np.array([.13-.27*a,.235-.33*a]);zf=.135*math.sin(min(1,.25+a*1.1)*pi*.62)+.012
    for sg in(1,-1): box('paint',(q[0],q[1],sg*zf),(.052,.046,.012),rot(0,0,.885),bev=.003,col=LEA,solid=False,var=.03)
lathe('paint',(0,.255,0),[(.062,-.03),(.105,-.02),(.112,.015),(.092,.05),(.058,.055)],20,rot(0,.12)@scl(1.1,1,1),col=SCF);prism('paint',(-.03,.20,.135),[(-.05,.05),(.05,.05),(.02,-.10),(-.035,-.12)],.014,rot(.15,-.12),col=SCF);prism('paint',(.03,.20,.140),[(-.04,.05),(.04,.05),(.055,-.07),(.0,-.085)],.012,rot(-.2,-.12),col=0x9c3026)
part('bag');box('paint',(0,-.10,0),(.09,.20,.24),bev=.025,col=LEA,solid=False);box('paint',(-.045,-.055,0),(.02,.13,.245),bev=.01,col=0x8a5630,solid=False);box('brass',(-.058,-.11,0),(.012,.035,.035),bev=.004,col=BRS,solid=False);cyl('birch',(0,.03,.03),.028,.23,12,rot(0,pi/2),col=0xf6ecd2,bev=.004,solid=False)
part('head');limb(SKIN,[(0,-.075),(.045,-.07),(.05,-.02)],(1,1,1),0xe8c8a0);ball(SKIN,(0,.085,0),.118,(.90,1.16,.97),0xf2d4ac,24);prism(SKIN,(0,.075,.116),[(-.012,.03),(.0,.035),(.012,.03),(.018,-.018),(-.018,-.018)],.034,col=0xe8c096)
for s in(-1,1):
    ball('paint',(s*.041,.098,.099),.0165,(1,1.15,.6),0xfbf6ea,12);ball('rubber',(s*.040,.097,.1075),.0092,(1,1.15,.5),0x1c140e,10);box('walnut',(s*.042,.131,.100),(.045,.011,.016),rot(s*.35,0,-s*.12),bev=.003,col=0x6a4a34,solid=False);ball(SKIN,(s*.105,.075,-.005),.024,(.5,1.1,.9),0xe8c096,10)
box('walnut',(0,.022,.099),(.044,.008,.012),rot(0,0,.10),bev=.002,col=0x5a3020,solid=False)
q=np.random.default_rng(4)
limb('walnut',[(.112,.02),(.121,.07),(.118,.13),(.085,.195),(.04,.222),(0,.226)],(.93,1.0,1.0),0x8a6248,22,(0,.01,-.014),rot(0,-.16))
for i in range(26):
    a=q.uniform(-2.2,2.2)+(0 if i<16 else pi);e=q.uniform(.55,1.35);p=np.array([.108*math.cos(e)*math.sin(a),.10+.128*math.sin(e),.112*math.cos(e)*math.cos(a)-.008]);ball('walnut',p,.034,(.75,.55,1.3),0x7a5640,8,rot(a+q.uniform(-.5,.5),q.uniform(-.5,.1)))
part('uarm');ball('paint',(0,0,0),.062,(1,1,1),SHIRT);limb('paint',[(.05,.0),(.058,-.06),(.056,-.15),(.060,-.19),(.052,-.20)],col=SHIRT);limb(SKIN,[(.040,-.19),(.041,-.25),(.030,-.29)],col=0xf0d0a6);ball('walnut',(0,-.30,0),.036,col=0xb48a68)
part('farm');limb(SKIN,[(.030,-.02),(.044,-.07),(.042,-.14),(.029,-.23),(.028,-.25)],col=0xf0d0a6);limb('paint',[(.034,-.205),(.036,-.212),(.036,-.235),(.034,-.242)],col=LEA)
part('hand');ball('walnut',(0,0,0),.026,col=0xb48a68);box(SKIN,(0,-.055,0),(.062,.07,.030),bev=.012,col=0xf0d0a6,solid=False)
for i in range(4): box(SKIN,(-.0235+i*.0157,-.112,.004+.002*(i%3)),(.0142,.058,.021),rot(0,-.25),bev=.005,col=0xf0d0a6,solid=False)
box(SKIN,(.040,-.055,.012),(.018,.05,.02),rot(0,-.2,.5),bev=.006,col=0xf0d0a6,solid=False)
part('thigh');ball('paint',(0,0,0),.082,(1,1,1),PANT);limb('paint',[(.075,.0),(.082,-.08),(.070,-.25),(.060,-.38),(.055,-.41)],col=PANT);ball('paint',(0,-.43,0),.056,col=0x5c4c38)
part('shin');limb('paint',[(.052,-.01),(.060,-.08),(.054,-.20),(.056,-.23)],col=PANT);limb('paint',[(.060,-.20),(.066,-.21),(.060,-.32),(.056,-.38),(0,-.40)],col=BOOT);limb('paint',[(.066,-.20),(.071,-.205),(.071,-.235),(.066,-.24)],col=0x5e4028)
part('foot');ball('paint',(0,0,0),.05,col=BOOT);box('paint',(0,-.035,.055),(.092,.085,.235),bev=.035,col=BOOT,solid=False);box('rubber',(0,-.078,.055),(.100,.022,.245),bev=.008,col=0x2a1c12,solid=False)
part('sling');prism('oak',(0,0,0),[(-.03,-.20),(.03,-.20),(.028,0),(.10,.12),(.11,.20),(.07,.20),(.06,.14),(0,.05),(-.06,.14),(-.07,.20),(-.11,.20),(-.10,.12),(-.028,0)],.04,smooth=60)
# ---- machines you ride
def slices(prof,ws,cols,mat='ply'):
    """plywood ribs side by side, the way the Baltic puzzles go together"""
    x=-sum(ws)/2
    for i,w in enumerate(ws): prism(mat,(x+w/2,0,0),prof(i,(x+w/2)),w-.025,rot(-pi/2),col=cols(i),var=.05,smooth=35);x+=w
part('car')
def cp(i,x):
    e=abs(x)/1.15;n=2.45-.35*e*e;t=-2.25+.15*e;h=1.0-.16*e*e
    if abs(x)<.52: return [(t,.38),(n,.34),(n+.04,.55),(1.5,.80*h),(.75,.98*h),(.62,.62),(-.75,.58),(-.95,1.05),(-1.6,1.10*h),(t,.92)]
    return [(t,.38),(-1.95,.34),(-1.85,.62),(-1.5,.80),(-1.15,.62),(-1.05,.32),(1.0,.32),(1.1,.62),(1.45,.80),(1.8,.62),(1.9,.34),(n,.36),(n+.02,.55),(1.55,.93*h),(.7,1.02*h),(-.7,1.06*h),(-1.5,1.08*h),(t,.92)] if e>.62 else [(t,.38),(n,.34),(n+.04,.55),(1.5,.90*h),(.7,1.02*h),(-.8,1.04*h),(-1.6,1.10*h),(t,.92)]
slices(cp,[.23]*10,lambda i:0xd8432e if i not in(4,5) else 0xfff0d8)
box('ply',(0,1.62,-2.05),(2.2,.09,.62),bev=.02,col=0xd8432e,solid=False);[box('ply',(s*.7,1.32,-2.0),(.09,.6,.4),bev=.02,col=0xfff0d8,solid=False) for s in(-1,1)]
for s in(-1,1): cyl('paint',(s*.72,.66,2.36),.15,.16,18,rot(0,pi/2),col=0xfff2c0,bev=.03,solid=False);rod('steel',(s*.42,.45,-2.2),(s*.42,.45,-2.55),.11,14,col=0xc9ccd0)
lathe('paint',(0,1.02,.62),[(.20,-.02),(.235,0),(.20,.02),(.17,0),(.20,-.02)],20,rot(0,-1.1),col=0x2a2c30);rod('steel',(0,1.0,.66),(0,.8,.95),.03,8);box('paint',(0,.62,-.1),(.8,.12,.9),bev=.04,col=LEA,solid=False);box('paint',(0,.95,-.68),(.8,.7,.14),rot(0,-.2),bev=.05,col=LEA,solid=False);box('print',(0,1.16,-1.55),(.52,.02,.52),bev=0,uvr=(.25,0,.5,.25),solid=False)
part('wheel');cyl('rubber',(0,0,0),.50,.34,28,rot(0,0,pi/2),col=0x2a2a2d,bev=.07,solid=False)
for i in range(3): cyl('ply' if 0 else 'birch',(.10+.035*i,0,0),.34-.05*i,.05,22,rot(0,0,pi/2),col=[0xffffff,0xd8432e,0xffffff][i],bev=.01,solid=False)
for i in range(24): a=i/24*2*pi;box('rubber',(0,.5*math.cos(a),.5*math.sin(a)),(.32,.03,.06),rot(0,a),bev=0,col=0x1c1c1e,solid=False)
cyl('brass',(.2,0,0),.07,.08,12,rot(0,0,pi/2),col=BRS,solid=False)
part('ski')
def sp(i,x):
    e=abs(x)/.62;n=2.1-.75*e**2.2;k=.02+.34*e*e;q=.62-.06*e
    if abs(x)<.26: return [(-1.75,k),(1.2,k),(n,.55),(n-.15,.74),(1.0,.98),(.55,1.12),(.35,.80),(-1.2,.84),(-1.75,.60)]
    return [(-1.7,k),(1.0,k+.02),(n,.52),(n-.2,.68),(.8,.80*q/.62),(.3,.52),(-1.6,.48)]
slices(sp,[.124]*10,lambda i:0x1f9e92 if i not in(4,5) else 0xfff0d8);box('paint',(0,.91,-.45),(.42,.16,1.4),bev=.06,col=0x2a2c30,solid=False);rod('steel',(-.42,1.28,.55),(.42,1.28,.55),.028,10,col=0xb9bcc0);rod('steel',(0,1.28,.55),(0,1.0,.75),.04,10)
for s in(-1,1): rod('rubber',(s*.28,1.28,.55),(s*.45,1.28,.55),.045,12,col=0x222222,caps=True)
cyl('brass',(0,.3,-1.78),.14,.2,16,rot(0,pi/2),col=BRS,solid=False);box('print',(.0,1.0,1.15),(.34,.02,.5),rot(0,.36),bev=0,uvr=(.25,0,.5,.25),solid=False)
def deckshape(L,W,t,up,sharp,cf,mat='birch'):
    n=48;m=10;P=[[],[]];C=[]
    for i in range(n+1):
        s=-1+2*i/n;w=W/2*(1-abs(s)**(sharp if s>0 else 3.4))**(.55 if s>0 else .5);w=max(w,.012);y=up*max(0,abs(s)-.72)**1.6*8
        for j in range(m+1):
            d=-1+2*j/m;P[0].append((d*w,y+t/2-(abs(d)**6)*t*.3,s*L/2));P[1].append((d*w,y-t/2+(abs(d)**6)*t*.3,s*L/2));C.append(lin(hx(cf(s,d*w/(W/2)))))
    F=[];k=m+1
    for i in range(n):
        for j in range(m): a=i*k+j;F+=[(a,a+k,a+1),(a+1,a+k,a+k+1)]
    F=np.array(F)
    for q in(0,1):
        p=np.array(P[q]);fn=np.array([0,1 if q==0 else -1,0]);ch=lib.Z.chart(W,L);lib.Z.emit(mat,p,np.tile(fn,(len(p),1)),np.c_[p[:,2]/9,p[:,0]/6.5],np.array(C),ch,np.c_[p[:,0]+W/2,p[:,2]+L/2],F if q==0 else F[:,[0,2,1]])
    e=[i*k for i in range(n+1)]+[i*k+m for i in range(n,-1,-1)];r=len(e);p=np.concatenate([np.array(P[0])[e],np.array(P[1])[e]]);nn=p*[1,0,.15];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;f=[]
    for i in range(r): a,b=i,(i+1)%r;f+=[(a,b,a+r),(b,b+r,a+r)]
    f=np.array(f);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);bad=(fn*nn[f].sum(1)).sum(1)<0;f[bad]=f[bad][:,[0,2,1]];ch=lib.Z.chart(L*2,t);lib.Z.emit('plyedge',p,nn,np.c_[np.r_[np.arange(r)/r*3,np.arange(r)/r*3],np.r_[np.ones(r),np.zeros(r)]],lin(hx(0xffffff)),ch,np.c_[np.r_[np.arange(r),np.arange(r)],np.r_[np.ones(r),np.zeros(r)]],f)
part('snowb');deckshape(1.75,.38,.045,.035,3.4,lambda s,d:0xd8432e if .25<abs(s)<.62 and d<.1 else 0xf0a92a if .25<abs(s)<.62 else 0xffffff)
for s in(-1,1): box('paint',(0,.05,s*.36),(.26,.06,.20),bev=.02,col=0x2a2c30,solid=False)
part('surfb');deckshape(2.5,.62,.07,.02,2.0,lambda s,d:0xd8432e if .32<s<.40 or .46<s<.5 else 0x26365a if s<-.55 else 0xffffff)
for s in(-.16,0,.16): prism('ply',(s,-.10,-1.0),[(-.10,.06),(.10,.06),(-.06,-.14),(-.13,-.12)],.02,rot(-pi/2),col=0x26365a)
part('beetle');lathe('paint',(0,.20,0),[(.60,0),(.66,.06),(.60,.30),(.40,.52),(.15,.62),(0,.63)],26,scl(1,1,1.25),col=0xffffff);lathe('steel',(0,.20,0),[(0,-.04),(.60,-.04),(.68,.02),(.66,.06)],26,scl(1,1,1.25),col=0x9a9da1);ball('rubber',(0,.34,.80),.27,(1.1,.9,.9),0x26272a)
for s in(-1,1): ball('paint',(s*.13,.42,.98),.085,col=0xfff2c0,n=12);rod('steel',(s*.1,.55,.85),(s*.25,.85,1.05),.018,6);ball('brass',(s*.25,.85,1.05),.05,col=BRS,n=8);[cyl('rubber',(s*.58,.17,z),.17,.12,16,rot(0,0,pi/2),col=0x222222,solid=False) for z in(-.4,.4)]
box('paint',(0,.62,-.05),(.05,.45,1.2),bev=.02,col=0x26272a,solid=False)
part('key');rod('brass',(0,0,0),(0,.4,0),.05,10,col=BRS);[lathe('brass',(s*.17,.56,0),[(.10,-.03),(.18,-.03),(.18,.03),(.10,.03),(.10,-.03)],18,rot(0,pi/2),col=BRS) for s in(-1,1)]
part('ball');ball('walnut',(0,0,0),1,n=56);[lathe('brass',(0,0,0),[(1.004*math.cos(a),1.004*math.sin(a)) for a in np.linspace(-.05,.05,3)],56,R,col=BRS) for R in(I3,rot(0,pi/2))]
part('block');box('oak',(0,0,0),(2.2,2.2,2.2),bev=.07,solid=False,var=0);[box('brass',(a*1.0,b*1.0,c*1.0),(.34,.34,.34),bev=.04,col=BRS,solid=False) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
part('door');box('ply',(0,0,0),(.8,9.9,17.1),bev=.05,solid=False,col=0xfff4e0);[box('walnut',(-.42,y,0),(.12,.5,16),bev=.04,solid=False) for y in(-4.2,4.2)]
part('plank');box('pine',(0,0,0),(3.6,.42,3.3),bev=.05,solid=False,grain=2,col=0xe8c8a0)
part('weight');cyl('brass',(0,-1.9,0),1.7,3.8,32,col=BRS,bev=.2,solid=False);cyl('brass',(0,-.02,0),1.78,.1,32,col=0xe8bc6a,solid=False);rod('steel',(0,0,0),(0,60,0),.09,6)
part('pend');rod('brass',(0,0,0),(0,-34,0),.22,10,col=BRS);lathe('brass',(0,-34,0),[(0,-.5),(1.6,-.42),(2.5,0),(1.6,.42),(0,.5)],40,rot(0,pi/2),col=BRS)
def gear(n,r,t,name):
    part(name);p=[]
    for i in range(n):
        for q,k in((0,.90),(.22,.90),(.34,1),(.66,1),(.78,.90)): a=(i+q)/n*2*pi;p.append((r*k*math.cos(a),r*k*math.sin(a)))
    H=[]
    if r>2.2:
        for i in range(5):
            a0=i*2*pi/5+.18;a1=(i+1)*2*pi/5-.18;H.append([(r*.74*math.cos(a),r*.74*math.sin(a)) for a in np.linspace(a0,a1,9)]+[(r*.30*math.cos(a),r*.30*math.sin(a)) for a in np.linspace(a1-.1,a0+.1,5)])
    prism('brass',(0,0,0),p,t,col=BRS,holes=H,smooth=12);cyl('brass',(0,0,0),r*.16,t*2.2,18,rot(0,pi/2),col=0xe8bc6a,solid=False)
gear(28,3.2,.5,'gearA');gear(16,1.8,.5,'gearB')
part('turn');gp=[];n=30
for i in range(n):
    for q,k in((0,.92),(.22,.92),(.34,1),(.66,1),(.78,.92)): a=(i+q)/n*2*pi;gp.append((2.9*k*math.cos(a),2.9*k*math.sin(a)))
prism('brass',(0,-.3,0),gp,.6,rot(0,pi/2),col=BRS,smooth=12);cyl('brass',(0,.02,0),.5,.12,20,col=0xe8bc6a,solid=False);lathe('brass',(0,.004,0),[(1.9,0),(2.1,0)],40,col=0xa87c3c);rod('steel',(0,-.6,0),(0,-9,0),.3,10)
part('keystone');K=[(-.42,.34),(.42,.34),(.24,0),(.42,-.34),(-.42,-.34),(-.24,0)];prism('brass',(0,0,0),K,.34,col=0xffcf6a);prism('brass',(0,0,0),[(a*.6,b*.6) for a,b in K],.40,col=0xffe6a8)
part('cog');gp=[(.30*k*math.cos((i+q)/9*2*pi),.30*k*math.sin((i+q)/9*2*pi)) for i in range(9) for q,k in((0,.78),(.2,.78),(.33,1),(.67,1),(.8,.78))];prism('brass',(0,0,0),gp,.10,col=0xffcf6a,smooth=10,holes=[[(.1*math.cos(a),.1*math.sin(a)) for a in np.linspace(0,2*pi,10,endpoint=False)]])
part('hook');prism('steel',(0,0,0),[(.0,.35),(.08,.35),(.08,.0),(.22,-.18),(.14,-.36),(-.08,-.36),(-.16,-.2),(-.09,-.18),(-.04,-.28),(.08,-.28),(.13,-.18),(.0,-.02)],.09,smooth=50);rod('oak',(-.32,-.42,0),(.32,-.42,0),.05,10,caps=True)
part('crate');box('pine',(0,0,0),(3,3,3),bev=.05,solid=False,col=0xe0c090)
for a in(-1,1):
    for ax in range(3):
        for b in(-1,1): s=[.34,.34,.34];s[ax]=3.1;c=[0,0,0];c[(ax+1)%3]=a*1.42;c[(ax+2)%3]=b*1.42;box('oak',c,s,bev=.04,solid=False)
part('log');cyl('oak',(0,0,0),.9,9,24,rot(0,0,pi/2),col=0xb08c64,bev=.1,solid=False)
part('page');box('print',(0,0,0),(1.5,.03,1.1),bev=0,uvr=(.75,0,1,.25),solid=False)
part('treasure');box('walnut',(0,-1.0,0),(4.4,.5,3),bev=.1,solid=False,col=0xf0d0ac);prism('birch',(-.8,.1,0),[(-1.2,-.5),(.6,-.5),(.6,-.32),(1.1,-.5),(1.1,.5),(.6,.32),(.6,.5),(-1.2,.5)],1.1);prism('walnut',(1.05,.1,0),[(-.75,-.5),(.75,-.5),(.75,.5),(-.75,.5),(-.75,.5),(-1.25,.32),(-1.25,-.32),(-.75,-.5)][:-1],1.1,col=0xffe0c0)
if __name__=='__main__': export(D,'../game/dyn.bin')
