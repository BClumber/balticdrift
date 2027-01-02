# The scrap corner: lumber on bunks, half sheets, offcut bins, all seen from the floor. A long gap between two racks runs off to the far wall, where the mouse lives.
import wing
from wing import *
import lib,pickle,json
rnd=np.random.default_rng(91);lib.rnd=rnd
sc=zone(Zone('scrap',2048));X0,X1,Z0,Z1,H=-100,196,-34,34,56;XM=(X0+X1)/2;L_=X1-X0
WALL=0xcfcabd
def quad_floor():
    n=7
    for i in range(n):
        w=L_/n
        for z in(-17,17): B('concrete',(X0+w*(i+.5),-.5,z),(w-.16,1,33.84),bev=.05,lm=1.5 if i<6 else 1.3,var=.05,col=0xd8d8d4,solid=False,skip='xXyzZ')
    P((XM,-.9,0),(L_,.9,68),0x2a2a2a,bev=0,lm=.1,solid=False,skip='xXyzZ');sc.collider((XM,-.5,0),(L_+6,1,74),g=0)
quad_floor()
for z,s in((Z0-1,1),(Z1+1,-1)):
    for i in range(6):
        w=L_/6;B('plaster',(X0+w*(i+.5),H/2,z),(w,H,2),bev=0,col=WALL,var=.02,lm=.35,solid=False);B('pine',(X0+w*(i+.5),1.5,z+s*1.25),(w-.05,3,.5),bev=.08,col=0xd8cdb4,grain=0,lm=.5,solid=False)
    sc.collider((XM,H/2,z+s*.25),(L_,H,2.5),g=0)
for x,s in((X0-1,1),):
    for z in(-20,20): B('plaster',(x,H/2,z),(2,H,28),bev=0,col=WALL,var=.02,lm=.35,solid=False)
    B('plaster',(x,H/2+12,0),(2,H-24,12),bev=0,col=WALL,lm=.3,solid=False);P((x-.6,12,0),(1,24,12),0x14110e,bev=0,lm=.2,solid=False)
    for z in(-6.4,6.4): B('pine',(x+1.2,12.4,z),(.5,24.8,1.5),bev=.08,grain=1,col=0xd8cdb4,lm=.4,solid=False)
    sc.collider((x,H/2,0),(2,H,70),g=0)
# far wall with the hole she gnawed through the baseboard
HZ=5.;hw,hh=1.9,2.5
import math
def arch(a0,a1,n=14): return [(HZ+hw*math.cos(a0+(a1-a0)*i/n)*(1+.07*math.sin(i*2.3)),hh-1.3+1.3*math.sin(a0+(a1-a0)*i/n)*(1+.06*math.cos(i*3.1))) for i in range(n+1)]
RY=rot(-pi/2)
hole=[(HZ+hw,0.001)]+arch(0,pi)+[(HZ-hw,0.001)]
def wallpiece(mat,y0,y1,x,d,col,lm,**k):
    out=[(-34,y0),(HZ-hw-.02,y0)]+list(reversed(hole))+[(HZ+hw+.02,y0),(34,y0),(34,y1),(-34,y1)]
    prism(mat,(x,0,0),out,d,np.array([[0,0,-1.],[0,1.,0],[1.,0,0]]),col=col,lm=lm,**k)
wallpiece('plaster',0,H,X1+1,2,WALL,.35);wallpiece('pine',0,3,X1-.25,.5,0xd8cdb4,.6)
P((X1+14,3,HZ),(26,.3,20),0x3b2a1c,bev=0,lm=.3,solid=False);P((X1+14,-.1,HZ),(26,.3,20),0x6a543c,bev=0,lm=.5,solid=False);P((X1+20,4,HZ),(1,9,20),0xc99a6a,bev=0,lm=.4,solid=False)
for z in(HZ-7,HZ+7): B('pine',(X1+12,4,z),(20,9,.9),bev=.05,lm=.3,solid=False)
for a,b in((-34,HZ-hw),(HZ+hw,34)): sc.collider((X1+.75,H/2,(a+b)/2),(2.6,H,b-a),g=0)
sc.collider((X1+.75,H/2+hh/2,HZ),(2.6,H-hh,2*hw),g=0)
# ceiling in shadow, a few lamps, some of them dead
for i in range(20): P((X0+7.4+i*14.8,H+1,0),(14.7,.5,70),0xa9aeb2,bev=.05,lm=.12,solid=False,skip='Y')
for i in range(8): S((X0+18+i*38,H-2,0),(1.2,3,68),col=0x8b9197,bev=.08,lm=.2,solid=False)
LMP=[(-78,46,8),(-22,46,-8),(28,46,8),(84,46,0),(132,46,0),(176,46,0)]
for x,y,z in LMP+[(56,46,0)]: P((x,y+.6,z),(24,.8,5),0xf4f6f6,bev=.1,lm=.3,solid=False);[rod('steel',(x+e,y+1,z),(x+e,H,z),.08,5,lm=.1) for e in(-10,10)]
# ---------- lumber on bunks, with stickers between the rows
def pile(x0,x1,z0,z1,h,wood,lm=1.,ragged=1.2,g=None,var=.14,col=0xffffff):
    w=z1-z0;t=.62;st=.42;y=.9
    for x in np.linspace(x0+2,x1-2,max(2,int((x1-x0)/11)+1)): B('pine',(x,.45,(z0+z1)/2),(2.1,.9,w),bev=.06,var=.1,lm=.4,solid=False)
    top=y
    while y<h-.3:
        z=z0
        while z<z1-1.4:
            b=min(rnd.uniform(3.0,5.6),z1-z)
            if z1-z-b<1.4: b=z1-z
            a0=x0+rnd.uniform(0,ragged);a1=x1-rnd.uniform(0,ragged);B(wood,((a0+a1)/2,y+t/2,z+b/2),(a1-a0,t,b-.08),bev=.045,var=var,col=col,grain=0,lm=lm*(1.2 if y+t+st>h-.3 else .7),solid=False);z+=b
        y+=t;top=y
        if y+st<h-.3:
            for x in np.linspace(x0+2.4,x1-2.4,max(2,int((x1-x0)/11)+1)): B('pine',(x,y+st/2,(z0+z1)/2),(.9,st,w-.1),bev=.03,var=.1,lm=.3,solid=False)
        y+=st
    sc.collider(((x0+x1)/2,top/2,(z0+z1)/2),(x1-x0-.3,top,w),**({} if g is None else dict(g=g)));return top
def sheets(x0,x1,z0,z1,h,wood='birch',lm=1.):
    for x in np.linspace(x0+2.4,x1-2.4,max(2,int((x1-x0)/10)+1)): B('pine',(x,.45,(z0+z1)/2),(2.1,.9,z1-z0),bev=.06,var=.1,lm=.4,solid=False)
    y=.9;n=int((h-.9)/.45)
    for i in range(n): B(wood,((x0+x1)/2+rnd.uniform(-.25,.25),y+.225,(z0+z1)/2+rnd.uniform(-.2,.2)),(x1-x0,.43,z1-z0),bev=.02,var=.05,lm=lm*(1.2 if i==n-1 else .6),solid=False);y+=.45
    sc.collider(((x0+x1)/2,y/2,(z0+z1)/2),(x1-x0,y,z1-z0));return y
def bucket(x,z,col,r=3.5,h=8.7,tip=0):
    lathe('paint',(x,0,z),[(.01,.1),(r*.86,.1),(r*.86,.0),(r*.9,.1),(r*.97,h-1.6),(r*1.04,h-1.5),(r*1.04,h-1.25),(r*.98,h-1.2),(r,h-.5),(r*1.06,h-.35),(r*1.06,h),(r*.94,h),(r*.9,h-.6),(r*.84,.5),(.01,.5)],40,col=col,lm=.7,solid=False,wood=False)
    for a in range(4): sc.collider((x,h/2,z),(2*r*.98,h,2*r*.42),rot(a*pi/4),g=0)
def crate(x0,x1,z0,z1,h,lm=.8):
    for z in(z0+.3,z1-.3):
        y=.6
        while y<h-1: B('pine',((x0+x1)/2,y+1.2,z),(x1-x0,2.2,.6),bev=.05,var=.12,grain=0,lm=lm,solid=False);y+=2.45
    for x in(x0+.3,x1-.3):
        y=.6
        while y<h-1: B('pine',(x,y+1.2,(z0+z1)/2),(.6,2.2,z1-z0-1.3),bev=.05,var=.12,grain=2,lm=lm*.8,solid=False);y+=2.45
        for z in(z0+1.2,z1-1.2): B('pine',(x+(.5 if x<(x0+x1)/2 else -.5),h/2,z),(1,h-.4,1.6),bev=.05,var=.1,grain=1,lm=.3,solid=False)
    for _ in range(16):
        x=rnd.uniform(x0+2,x1-2);z=rnd.uniform(z0+2,z1-2);L=rnd.uniform(5,9);a=rnd.uniform(-.35,.35);b=rnd.uniform(-.35,.35);B(['pine','oak','walnut','birch'][rnd.integers(0,4)],(x,h-3+L*.25,z),(rnd.uniform(.5,1.4),L,rnd.uniform(.9,2.4)),rot(rnd.uniform(0,3),a,b),bev=.05,var=.12,grain=1,lm=.35,solid=False)
    sc.collider(((x0+x1)/2,(h+1.2)/2,(z0+z1)/2),(x1-x0,h+1.2,z1-z0),g=0)
# stalk: three lanes either side of the piles
pile(-76,-50,-20,-9,6.4,'oak');sheets(-74,-45.2,5,20,4.4)
bucket(-86,17,0xeceae2);bucket(-83,-25,0xd9622a)
lathe('paint',(-34,0,-1),[(.01,0),(6.6,0),(6.8,.3),(6.6,.8),(6.6,6.4),(6.85,6.7),(6.6,7),(6.6,13),(6.85,13.3),(6.6,13.6),(6.6,19.5),(6.9,19.8),(6.9,20.2),(6.3,20.2),(6.2,19.4),(6.2,16),(.01,16)],48,col=0x2f5a63,lm=.9,solid=False,wood=False)
for a in range(4): sc.collider((-34,10,-1),(13.2,20,5.5),rot(a*pi/4),g=0)
pile(-28,0,-25,-14,5.4,'walnut',col=0xffffff);crate(-25,-10,5,18,8)
pile(8,34,13,23,5.4,'pine');pile(15,39,-29,-18,6.4,'oak',col=0xe8f0d8)
sheets(9,23.4,-8,4,4.0,'birch');bucket(-3,26,0x3c6ea8);bucket(41,-12.5,0xeceae2)
# leaning full sheets and long boards along both walls
def lean(x0,x1,z,s,n,h=28.8):
    a=.17
    for i in range(n): R=rot(0,-s*a,0);B('birch' if i%3 else 'oak',((x0+x1)/2+rnd.uniform(-1,1),h/2*math.cos(a)+.05,z+s*(1.4+i*.5+h/2*math.sin(a)*.0)+s*-2.0+s*2.45),(x1-x0,h,.44),R,bev=.02,var=.05,grain=0,lm=.7 if i==n-1 else .2,solid=False)
    sc.collider(((x0+x1)/2,h/2,z+s*(2.6+n*.25)),(x1-x0,h,5+n*.5),g=0)
lean(-94,-38,Z0,1,4);lean(-32,6,Z0,1,3) if 0 else None
for x0,n in((-30,9),(44-32,8)):
    for i in range(n): w=rnd.uniform(3,5);hh_=rnd.uniform(34,50);B(['oak','walnut','pine'][i%3],(x0+i*3.9,hh_/2*.985,Z1-3.2),(w*.8,hh_,.7),rot(0,.12,rnd.uniform(-.02,.02)),bev=.05,var=.12,grain=1,lm=.35,solid=False)
    sc.collider((x0+(n-1)*1.95,20,Z1-3.2),(n*3.9+1,40,5.2),g=0)
# the partition: stacked crates of shorts with one gap
def block(x0,x1,z0,z1,h,wood='pine',lm=.8):
    y=0
    while y<h-.1:
        d=min(rnd.uniform(1.8,2.6),h-y);z=z0
        while z<z1-.1:
            b=min(rnd.uniform(3.4,5.4),z1-z); b=z1-z if z1-z-b<1.5 else b
            B([wood,'oak','pine','birch'][rnd.integers(0,4)],((x0+x1)/2+rnd.uniform(-.12,.12),y+d/2,z+b/2),(x1-x0-rnd.uniform(.1,1.1),d-.06,b-.07),bev=.07,var=.13,grain=0,lm=lm,solid=False);z+=b
        y+=d
    sc.collider(((x0+x1)/2,h/2,(z0+z1)/2),(x1-x0,h,z1-z0),g=0)
block(44,50,-34,-3.2,13);block(44,50,3.2,34,13)
# ---------- the gap: two long racks, sixteen apart, with what people have let fall between them
for s in(-1,1):
    for a,b,w in((50,84,'oak'),(85,118,'pine'),(119,151,'walnut' if s>0 else 'oak')): pile(a,b,8 if s>0 else -19,19 if s>0 else -8,10.4,w,ragged=.5,g=0,lm=.9)
    for x in(51,84.5,118.5,150.5): P((x,22,s*8.5),(1.2,44,1.2),0xd9622a,bev=.1,lm=.5,solid=False);P((x,22,s*18.5),(1.2,44,1.2),0xd9622a,bev=.1,lm=.3,solid=False);sc.collider((x,22,s*8.3),(1.3,44,1.3),g=0)
    for y in(14,27):
        P((100.5,y,s*8.5),(100,1.6,.8),0xd9622a,bev=.1,lm=.5,solid=False);P((100.5,y,s*18.5),(100,1.6,.8),0xd9622a,bev=.1,lm=.2,solid=False)
        for a in range(52,150,9): B(['oak','pine','walnut','birch'][rnd.integers(0,4)],(a+4,y+1.7,s*13.5),(8.4,1.8,rnd.uniform(8,11)),bev=.06,var=.12,grain=0,lm=.3,solid=False)
OB=[]
def over(x,wood='pine',yaw=0,h=.95,d=2.1): B(wood,(x,h/2,0),(d,h,15.6),rot(yaw),bev=.08,var=.1,grain=2,lm=1.,g=0);OB.append(dict(k='over',x=x))
def under(x,wood='oak'):
    for z in(-6.6,6.6): B('pine',(x,.7,z),(2.6,1.4,2.2),bev=.07,var=.1,grain=2,lm=.5,g=0)
    OB.append(dict(k='under',x=x))
def tin(x,z,col,r=2.9,h=6.4): bucket(x,z,col,r,h);OB.append(dict(k='side',x=x,z=z))
over(58);tin(66,-3.6,0x3c6ea8);under(74);over(82.5,'oak',.06);B('walnut',(91,1.1,4.6),(3.4,2.2,6.4),bev=.1,lm=.8,g=0);over(98);under(106);tin(114,.4,0xeceae2);over(122,'oak',-.07);under(130);over(138.5)
for x in(143.5,): pass
# the run narrows to the mouth of the trap
block(151,154,-34,-1.9,9);block(151,154,1.9,34,9)
# her corner: a torn sack of bird seed, a rag, a fallen broom
B('linen' if 0 else 'plaster',(178,2.2,-15),(13,4.4,9),rot(.3),bev=1.2,col=0xcbb38a,lm=.9,solid=False);B('plaster',(174.5,5.2,-15.4),(7,3.4,7.6),rot(.42,.1,.2),bev=1.1,col=0xcbb38a,lm=.8,solid=False);sc.collider((177.5,3.2,-15.2),(13,6.4,9),rot(.3),g=0)
heap('dust',166,176,-13.5,-6.5,lambda x,z:-.06+.62*max(0,1-math.hypot((x-171.6)/3.6,(z+10.2)/2.9)),34,26,col=0xb98a4a,edge=-.01,lm=1.2)
bucket(186,-25,0x3c6ea8);pile(164,186,14,24,4.6,'pine')
rod('oak',(160,.5,-28),(192,.5,-22),.36,12,lm=.5)
# ---------- what the floor is covered with. loud: dry planer curls. cedar: red shavings, strong enough to lose a scent in
LOUD=[[-68,-47,-7.6,3.8],[-45,-37,9,29],[-18,7,-12,3.4],[-8,5,6,22],[25,42,-12,10],[-40,-29,-29,-12]]
CED=[[-60,-25.2,3.4],[-43,4.5,3.1],[-31,25,3.3],[4,-27,3.2],[3.6,25.2,3.2],[30,-14.2,2.9]]
def bump(x,z,k): return math.sin(x*1.9+k)*math.sin(z*2.3-k)*.5+math.sin(x*4.7+z*3.1+k)*.3+math.sin(x*9.1-z*7.7)*.2
for k,(a,b,c,d) in enumerate(LOUD): heap('dust',a,b,c,d,lambda x,z:-.06+.36*max(0,min(1,(min(x-a,b-x,z-c,d-z)-.9-.85*math.sin(x*.9+k)*math.sin(z*.7+k*2)-.35*bump(x,z,k+3))/1.5))*(1+.55*bump(x,z,k)),int((b-a)*2.6),int((d-c)*2.6),col=0xf3d9a4,edge=-.02,lm=1.1)
for x,z,r in CED: heap('dust',x-r,x+r,z-r,z+r,lambda X,Z_:-.06+.72*max(0,1-(math.hypot(X-x,Z_-z)/r)**2)*(1+.22*bump(X,Z_,x)),26,26,col=0xb87a58,edge=-.01,lm=1.4)
heap('dust',60,150,5.4,8,lambda x,z:-.05+.3*max(0,(z-5.6)/2.4)*(1+.4*bump(x,z,2)),110,6,edge=-.02,lm=.6);heap('dust',52,150,-8,-5.6,lambda x,z:-.05+.3*max(0,(-5.8-z)/2.2)*(1+.4*bump(x,z,5)),110,6,edge=-.02,lm=.6)
chips(-94,42,.03,-26,30,170,.8);chips(50,192,.03,-7,7,120,.8)
pack(sc);J=dict(col=[dict(c=c['c'],h=c['h'],**({'r':c['r']} if any(abs(c['r'][i]-v)>1e-4 for i,v in enumerate((1,0,0,0,1,0,0,0,1))) else {}),**({'g':c['g']} if 'g' in c else {})) for c in sc.col],lamps=LMP,loud=LOUD,cedar=CED,ob=OB);json.dump(J,open('scrap.json','w'));json.dump(J,open('../game/scrap.json','w'));pickle.dump((sc,),open('scrap.pkl','wb'));export((sc,),'../game/scrap.bin');print(len(J['col']),'solids')
