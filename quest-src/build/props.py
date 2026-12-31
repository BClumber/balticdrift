from lib import *
import lib
GRN=0x3f6b57;ORG=0xd2622a;STL=0xb9bcc0;DRK=0x2c2d30;CREAM=0xe9dfc8;NAVY=0x26365a;RED=0xb8402f;YEL=0xe9b83a;BRS=0xd9a955;CAST=0x9a9ca0
pi=math.pi
def board(c,L,w,t,mat='pine',yaw=0,**k): box(mat,c,(L,t,w),rot(yaw),bev=.035,grain=0,var=.16,**k)
def stack(x0,x1,y,z0,z1,rows,mat='pine',t=(.55,1.2),cols=None,solid=True,lm=1,over=.9,H=None):
    """boards running along z, ends a little uneven like a real pile"""
    for r in range(rows):
        th=[t[0],t[1]][int(rnd.random()<.4)];x=x0
        if H: th=(H-.4*((rows-1)//4))/rows
        while x<x1-.8:
            w=min(2.2+rnd.random()*2.6,x1-x)
            if x1-x-w<.8: w=x1-x
            a,b=rnd.random(2)*over;box(mat,(x+w/2,y+th/2,(z0+z1)/2+(a-b)/2),(w-.05,th-.03,z1-z0-a-b),bev=.035,grain=2,var=.2,solid=False,lm=lm);x+=w
        y+=th
        if r%4==3 and r<rows-1:
            for q in(.15,.5,.85): box('pine',((x0+x1)/2,y+.2,z0+(z1-z0)*q),(x1-x0,.4,.5),bev=.03,grain=0,solid=False,lm=lm)
            y+=.4
    if solid: lib.Z.collider(((x0+x1)/2,0,0),(0,0,0)) if False else None
    return y
def can(c,r=3.2,h=6.6,col=RED,lid=True,label=None,**k):
    x,y,z=c;lathe('steel',(x,y,z),[(r*.93,0),(r,.12),(r,.3),(r*.985,.36)],28,col=0xc9ccd0,solid=None);lathe('paint',(x,y,z),[(r*.985,.36),(r*.985,h-.4)],28,col=col,solid=None)
    lathe('steel',(x,y,z),[(r*.985,h-.4),(r,h-.34),(r,h),(r*.9,h),(r*.88,h-.22),(r*.1,h-.2),(0,h-.2)],28,col=0xc9ccd0,solid=None);lib.Z.collider((x,y+h/2,z),(r*1.84,h,r*.8),**k);lib.Z.collider((x,y+h/2,z),(r*.8,h,r*1.84),**k);lib.Z.collider((x,y+h/2,z),(r*1.42,h,r*1.42),**k)
def fclamp(top,L,ledges,z,x,face=1,col=ORG):
    """bar clamp hung by its fixed jaw; the sliding jaws are the holds"""
    box('steel',(x,top-L/2,z),(.28,L,.95),bev=.05,col=0xc4c7cb,var=.02,solid=False)
    for i in range(int(L/.5)): box('steel',(x+face*.15,top-.4-i*.5,z),(.03,.12,.8),bev=.01,col=0x85888c,solid=False,skip='x',lm=.5)
    for y in ledges:
        box('paint',(x+face*.55,y-.42,z),(1.5,.84,1.5),bev=.12,col=col,var=.03,g=1);cyl('steel',(x+face*1.0,y-1.6,z),.2,2.0,10,col=0xb0b3b7,solid=False);cyl('steel',(x+face*1.0,y-2.65,z),.5,.24,14,col=0x9a9da1,solid=False)
        rod('oak',(x+face*1.0,y+.0,z),(x+face*1.0,y+.02,z),.01)
def ruler(c,L,axis='z',h=.95,t=.42,face=None,yaw=0,**k):
    """yellow folding rule: the classic climbable edge"""
    x=rnd.integers(0,8)/24;w=L/14.4;R=rot({'x':0,'z':pi/2}[axis]+yaw)
    box('print',c,(L,h,t),R,bev=.03,uvr=(x,.5005,x+min(w,1-x),.6245),var=.02,g=1,**k)
    n=int(L/4)+1
    for i in range(n):
        p=np.array([-L/2+.5+i*(L-1)/max(n-1,1),0,0])
        for s in(-1,1): lathe('brass',np.asarray(c)+R@(p+[0,0,s*(t/2+.03)]),[(0,-.03),(.2,-.03),(.2,.02),(.1,.06),(0,.06)],10,R@rot(0,pi/2*s),col=BRS,solid=None,lm=.5)
def bottle(c,r=2.2,h=7.4):
    x,y,z=c;lathe('paint',c,[(0,0),(r*.9,0),(r,.25),(r,h*.70)],28,col=0xf0e4c4,solid=None);lathe('print',(x,y+h*.14,z),[(r+.015,0),(r+.015,h*.48)],28,uvr=(0,0,.25,.375),solid=None)
    lathe('paint',c,[(r,h*.70),(r*.92,h*.78),(r*.55,h*.88),(r*.42,h*.9),(r*.42,h*.95)],28,col=0xf0e4c4,solid=None);lathe('paint',c,[(r*.46,h*.93),(r*.46,h*1.04),(r*.3,h*1.08),(r*.13,h*1.27),(0,h*1.27)],18,col=0xd8622c,solid=None);lib.Z.collider((x,y+h*.4,z),(r*1.6,h*.8,r*1.6))
def pencil(a,b,r=.22,col=YEL):
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L
    rod('paint',a+d*.7,b-d*.9,r,6,col=col);rod('brass',b-d*.9,b-d*.45,r*1.08,12,col=BRS);rod('rubber',b-d*.45,b,r,12,col=0xd98880,caps=True)
    y=d;t=np.array([0,1.,0]);x=np.cross(t,y);x/=np.linalg.norm(x);R=np.stack([x,y,np.cross(x,y)],1);lathe('pine',a,[(.05,.18),(r*.98,.72)],6,R,col=0xf4d9b0);lathe('rubber',a,[(0,0),(.05,.18)],6,R,col=0x222222)
def chisel(c,R=I3,L=5.6,w=.75,hc='walnut'):
    """blade down local -y, handle up"""
    c=np.asarray(c,float);R=np.asarray(R);box('steel',c+R@np.array([0,-L*.30,0]),(w,L*.44,.16),R,bev=.04,col=0xd4d7da,solid=False);lathe('steel',c+R@np.array([0,-L*.10,0]),[(.12,0),(.16,.3),(.30,.5),(.34,.62)],14,R,col=0xb9bcc0);lathe(hc,c+R@np.array([0,L*.02,0]),[(.34,0),(.42,.35),(.36,.9),(.44,1.7),(.40,2.2),(.44,2.35)],16,R,sharp=70);lathe('brass',c+R@np.array([0,L*.02+2.35,0]),[(.46,0),(.46,.28),(.34,.36),(0,.38)],16,R,col=BRS)
def plane(c,yaw=0):
    """a number five hand plane, 8.4 long"""
    R=rot(yaw);c=np.asarray(c,float);P=lambda *a:c+R@np.array(a)
    box('cast',P(0,.12,0),(8.4,.24,1.5),R,bev=.06,col=0xaeb1b5,solid=False);
    prof=[(-4.1,0),(4.1,0),(4.1,.35),(2.6,.5),(1.3,1.15),(-.2,1.2),(-1.2,.55),(-3.0,.45),(-4.1,.3)]
    for s in(-1,1): prism('cast',P(0,.2,s*.68),prof,.14,R,col=0x8f9296)
    box('cast',P(-.2,.75,0),(1.9,.5,1.2),R@rot(0,0,.75),bev=.06,col=0x3a3c40,solid=False);box('steel',P(.0,1.45,0),(2.9,.12,1.15),R@rot(0,0,-.8),bev=.03,col=0xd4d7da,solid=False);box('steel',P(-.12,1.55,0),(2.0,.16,1.1),R@rot(0,0,-.8),bev=.05,col=0xb9bcc0,solid=False)
    cyl('brass',P(-.75,1.35,0),.3,.5,14,R@rot(0,pi/2,0),col=BRS,solid=False)
    lathe('walnut',P(2.7,.25,0),[(.30,0),(.34,.15),(.22,.45),(.30,.75),(.44,1.0),(.40,1.25),(0,1.4)],18,R)
    tote=[(-3.3,.2),(-2.3,.2),(-2.35,.7),(-2.6,1.3),(-2.5,1.9),(-2.1,2.35),(-2.35,2.6),(-3.0,2.3),(-3.25,1.7),(-3.1,1.0)];prism('walnut',P(0,.05,0),tote,.42,R,smooth=60)
    lib.Z.collider(P(0,.5,0),(8.4,1.0,1.5),R);lib.Z.collider(P(-.2,.85,0),(3,1.7,1.4),R)
def jar(c,r=1.7,h=4.4,fill=.6):
    x,y,z=c;lathe('glass',c,[(r*.9,0),(r,.2),(r,h*.78),(r*.82,h*.88),(r*.82,h*.93)],24,col=0xd8e8e4,solid=None);cyl('brass',(x,y+h*.97,z),r*.9,.55,24,col=0xc9a45a,solid=False)
    for i in range(46): 
        a,q=rnd.random()*6.28,math.sqrt(rnd.random())*r*.72;p=np.array([x+math.cos(a)*q,y+.2+rnd.random()*h*fill*.9,z+math.sin(a)*q]);v=rnd.standard_normal(3);v/=np.linalg.norm(v);rod('steel' if i%3 else 'brass',p-v*.4,p+v*.4,.07,5,caps=True,col=0xbfc2c6 if i%3 else BRS,lm=.4)
    lib.Z.collider((x,y+h/2,z),(r*1.6,h+.4,r*1.6))
def tape(c,yaw=0):
    R=rot(yaw);c=np.asarray(c,float);pr=[(-1.5,-1.35),(1.5,-1.35),(1.5,.3),(1.2,1.0),(.6,1.35),(-.6,1.4),(-1.2,1.05),(-1.5,.3)];prism('paint',c+[0,1.4,0],pr,1.3,R,col=RED,smooth=50);
    prism('rubber',c+[0,1.4,0],[(p[0]*1.05,p[1]*1.04) for p in pr],.9,R,col=0x26272a,smooth=50);lathe('print',c+R@np.array([0,1.42,.66]),[(0,.0),(1.0,.0)],24,R@rot(0,pi/2),col=0xffffff,uvr=(.25,0,.5,.25)) if False else box('print',c+R@np.array([0,1.42,.67]),(1.9,1.9,.04),R,bev=.01,uvr=(.25,0,.5,.25),solid=False)
    box('print',c+R@np.array([3.2,.12,0]),(3.6,.03,.62),R,bev=0,uvr=(0,.5,.25,.625),solid=False);lib.Z.collider(c+[0,1.4,0],(3.1,2.8,1.4),R)
def lamp(c,top,on=True,r=5.5):
    x,y,z=c;rod('rubber',(x,y+3,z),(x,top,z),.16,6,col=0x1d1d1f,lm=.3);lathe('paint',c,[(r,0),(r*.96,.5),(r*.62,1.9),(r*.3,2.7),(r*.24,3.4),(0,3.5)],28,col=GRN);lathe('paint',c,[(0,3.3),(r*.2,3.2),(r*.27,2.6),(r*.58,1.82),(r*.93,.45),(r*.98,.02)],28,col=0xf4f0e4);lathe('emis',(x,y+.6,z),[(0,-1.0),(.7,-.8),(1.05,-.1),(.8,.7),(.4,1.3)],16,col=0xffd9a0)
def book(c,size,cov,yaw=0,**k):
    L,t,w=size;R=rot(yaw);c=np.asarray(c,float);box('print',c+[0,t/2-.05,0],(L,.1,w),R,bev=.02,uvr=cov,solid=False);box('print',c-[0,t/2-.05,0],(L,.1,w),R,bev=.02,uvr=cov,solid=False);box('plaster',c+R@np.array([.1,0,0]),(L-.3,t-.18,w-.24),R,bev=.02,col=0xeee2c6,solid=False);box('print',c+R@np.array([-L/2+.05,0,0]),(.1,t,w),R,bev=.03,uvr=(cov[0],cov[1],cov[0]+.05,cov[3]),solid=False);lib.Z.collider(c,(L,t,w),R,**k)
G_BOOK=(.25,.25,.5,.5);R_BOOK=(0,.375,.25,.5)
def chips(x0,x1,y,z0,z1,n,s=1.):
    for _ in range(n):
        p=(x0+(x1-x0)*rnd.random(),y+.05,z0+(z1-z0)*rnd.random());a=rnd.random()*6.28;r=(.18+.35*rnd.random())*s;t=np.linspace(0,1.5+rnd.random()*3.4,7);prism(['pine','walnut','oak'][int(rnd.random()*3)],(p[0],p[1]+r*.9,p[2]),[(r*(1-.08*q)*math.cos(q),r*(1-.08*q)*math.sin(q)) for q in t]+[(r*.86*(1-.08*q)*math.cos(q),r*.86*(1-.08*q)*math.sin(q)) for q in t[::-1]],.35*s+.3*rnd.random(),rot(a,0,rnd.random()*6),lm=.4)
def tablesaw(c):
    x,y,z=c;H=20.4;box('paint',(x,H*.45,z),(26,H*.84,24),bev=.5,col=0xd8d4c6,g=0);box('paint',(x,1.1,z),(28,2.2,26),bev=.3,col=0x4a4e52,g=0);box('cast',(x,H-.9,z),(34,1.8,28),bev=.15,col=CAST,g=0)
    for s in(-1,1): box('cast',(x+s*22,H-.8,z),(9.6,1.5,28),bev=.15,col=CAST,g=0);box('rubber',(x+s*8,H+.005,z),(1.0,.03,28),bev=0,col=0x3a3a3c,solid=False)
    n=40;p=[]
    for i in range(n):
        a=i/n*2*pi;p+=[(5.9*math.cos(a),5.9*math.sin(a)),(5.45*math.cos(a+.05),5.45*math.sin(a+.05)),(5.3*math.cos(a+.10),5.3*math.sin(a+.10))]
    prism('steel',(x-1,H-3.3,z+1),p,.16,rot(pi/2),col=0xd6d9dc,smooth=5);box('rubber',(x-1,H+.01,z+1),(3.4,.04,14),bev=0,col=RED,solid=False)
    box('steel',(x+10,H+1.1,z),(2,2.4,31),bev=.12,col=0xc4c7cb,g=0);box('ply',(x+8.8,H+1.2,z),(.4,2.3,28),bev=.03,solid=False);box('paint',(x+16,H-1.2,z+15.6),(78,2.2,1.8),bev=.1,col=0x2f3236,g=0);box('print',(x+16,H-.05,z+15.6),(57.6,.05,1.0),bev=0,uvr=(0,.5005,1,.6245),solid=False)
    lathe('cast',(x-4,H*.42,z+13.2),[(3.2,-.3),(3.6,-.3),(3.6,.3),(3.2,.3),(3.2,-.3)],28,rot(0,pi/2),col=0x2e3034)
    for a in range(3): rod('cast',(x-4,H*.42,z+13.2),(x-4+3.3*math.cos(a*2.1),H*.42+3.3*math.sin(a*2.1),z+13.2),.28,8,col=0x2e3034)
    lathe('paint',(x-6.3,H*.42+1.5,z+13.6),[(.35,0),(.45,.8),(.35,1.5),(0,1.6)],14,rot(0,pi/2),col=0x1f2022);box('paint',(x+6,H*.62,z+12.4),(3.4,4.4,1.0),bev=.15,col=0x2a2c30,solid=False);cyl('paint',(x+6,H*.62+.9,z+13.0),.8,.5,18,rot(0,pi/2),col=0x4caf50,solid=False);cyl('paint',(x+6,H*.62-1,z+13.1),1.15,.6,18,rot(0,pi/2),col=0xd03a2c,solid=False)
    box('ply',(x+40,H-.8,z),(26,1.6,28),bev=.08,g=0,lm=.8)
    for a in(-1,1): box('paint',(x+51.5,(H-1.6)/2,z+a*12),(1.6,H-1.6,1.6),bev=.12,col=0x2f3236,g=0)
    box('print',(x+0,H*.68,z+12.15),(12,3,.1),bev=.02,uvr=(0,.625,1,.75),solid=False)
def bandsaw(c,yaw=0):
    x,y,z=c;R=rot(yaw);P=lambda *a:np.array([x,0,z])+R@np.array(a,float)
    box('paint',P(0,8,0),(18,16,12),R,bev=.5,col=GRN,g=0);box('paint',P(-9,28,0),(5,40,7),R,bev=.5,col=GRN,g=0)
    for yy in(13,42): cyl('paint',P(0,yy,4.2),9.6,4,40,R@rot(0,pi/2),bev=.6,col=GRN,solid=False);cyl('paint',P(0,yy,6.4),1.4,.6,20,R@rot(0,pi/2),col=0x2e3034,solid=False)
    lib.Z.collider(P(0,42,4),(18,19,5),R,g=0);box('cast',P(4,22.4,2),(20,1.4,17),R,bev=.15,col=CAST,g=0);box('steel',P(7.6,29,4),(.5,14,.06),R,bev=0,col=0xd6d9dc,solid=False);box('steel',P(7.6,33,4),(1.8,8,1.6),R,bev=.15,col=0xb4b7bb,solid=False);box('print',P(0,42,6.3),(9,2.2,.06),R,bev=0,uvr=(0,.625,1,.75),solid=False)
def drillpress(c):
    x,y,z=c;box('cast',(x,1,z),(14,2,20),bev=.4,col=0x55595e,g=0);cyl('steel',(x,24,z-5),1.8,46,24,col=0xc9ccd0);box('cast',(x,21,z+3),(14,1.4,14),bev=.3,col=CAST,g=0);box('cast',(x,20,z-4),(4,3,5),bev=.4,col=0x55595e,solid=False);box('paint',(x,43,z),(9,11,20),bev=1.2,col=0x33506e,g=0);box('paint',(x,50,z+0),(10,3,24),bev=1.2,col=0x2b2d30,g=0)
    cyl('steel',(x,35,z+4),1.2,6,18,col=0xb9bcc0,solid=False);lathe('steel',(x,29,z+4),[(0,0),(.5,.1),(1.3,1.4),(1.5,2.0),(1.5,3.2),(1.1,3.4)],20,col=0x8d9094);rod('steel',(x,29.2,z+4),(x,23.6,z+4),.28,8,caps=True,col=0xd6d9dc)
    for i in range(3): a=i*2.09+.4;rod('steel',(x+4.6,40,z+3),(x+5.6,40+7*math.sin(a),z+3+7*math.cos(a)),.22,8,col=0xc9ccd0);cyl('rubber',(x+5.6,40+7*math.sin(a),z+3+7*math.cos(a)),.7,1.1,12,rot(0,a),col=0x1f2022,solid=False)
def jointer(c):
    x,y,z=c;box('paint',(x,8,z),(26,16,9),bev=.4,col=GRN,g=0)
    for s in(-1,1): box('cast',(x+s*13,18,z),(25,1.8,8),bev=.15,col=CAST,g=0)
    box('cast',(x,21,z-3.4),(30,4,.9),bev=.1,col=CAST,g=0);cyl('steel',(x,17.7,z),1.2,7.8,20,rot(0,pi/2),col=0xb9bcc0,solid=False)
def window(x,y0,w,h,z):
    for a in(-1,1): box('pine',(x+a*(w/2+.9),y0+h/2,z),(1.8,h+3.6,2.2),bev=.12,col=CREAM,solid=False,grain=1)
    for yy in(y0-.9,y0+h+.9): box('pine',(x,yy,z),(w+3.6,1.8,2.2),bev=.12,col=CREAM,solid=False)
    box('pine',(x,y0-2,z+1.6),(w+6,.7,5),bev=.12,col=CREAM,g=1)
    for i in range(1,4): box('pine',(x-w/2+w*i/4,y0+h/2,z-.2),(.7,h,.8),bev=.08,col=CREAM,solid=False,grain=1,lm=.6)
    for j in range(1,3): box('pine',(x,y0+h*j/3,z-.2),(w,.7 if j!=2 else 1.3,.8),bev=.08,col=CREAM,solid=False,lm=.6)
