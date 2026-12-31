# the new wing: a modern shop next door. CNC router, laser, edgebander, panel storage, robot cell
from props import *
import lib,pickle,json
rnd=np.random.default_rng(21);lib.rnd=rnd
pi=math.pi;W_=0xe9ecec;GY=0x8d949a;DK=0x2b2f35;BL=0x1f5f8f;OR_=0xe8792b;YL=0xf0c22e;AL=0xd4d8db;RD=0xc23322;MDF=0xc2a074
wing=zone(Zone('wing',2048));B=box
X0,X1,Z0,Z1,H=-104,104,-62,62,64
def P(c,s,col=W_,R=I3,**k): B('paint',c,s,R,col=col,var=k.pop('var',.02),**k)
def S(c,s,R=I3,**k): B('steel',c,s,R,col=k.pop('col',AL),**k)
# shell: sealed floor in slabs, white walls with a blue band, corrugated roof on trusses
for i in range(4):
    for j in range(3): P((X0+26+i*52,-.5,Z0+20.7+j*41.3),(51.8,1,41.1),0xa7adb1,bev=.06,lm=.8,var=.04,solid=(i==j==0),skip='xXyzZ')
wing.col.clear();wing.collider((0,-.5,0),(210,1,126),g=0)
for z,s in((Z0-1,1),(Z1+1,-1)):
    for i in range(4): B('plaster',(X0+26+i*52,H/2+5,z),(52,H-10,2),bev=0,col=W_,var=.01,lm=.45,solid=False);P((X0+26+i*52,5,z+s*.1),(52,10,2),BL,bev=0,lm=.5,solid=False);S((X0+26+i*52,10.3,z+s*.3),(52,.5,2),bev=.05,lm=.4,solid=False)
    wing.collider((0,H/2,z),(210,H,2),g=0)
for x,s in((X0-1,1),(X1+1,-1)):
    for i in range(3): B('plaster',(x,H/2+5,Z0+20.7+i*41.3),(2,H-10,41.3),bev=0,col=W_,var=.01,lm=.45,solid=False);P((x+s*.1,5,Z0+20.7+i*41.3),(2,10,41.3),BL,bev=0,lm=.5,solid=False);S((x+s*.3,10.3,Z0+20.7+i*41.3),(2,.5,41.3),bev=.05,lm=.4,solid=False)
    wing.collider((x,H/2,0),(2,H,126),g=0)
for i in range(26): P((X0+4+i*8,H+1.2+(i%2)*.7,0),(8,.5,126),0xc9ced2,bev=.05,lm=.28,solid=False,skip='Y')
for i in range(6):
    x=X0+17+i*35
    for y in(H-6.5,H-.6): S((x,y,0),(1.1,1.0,124),col=0x9aa1a7,bev=.08,lm=.35,solid=False)
    for k in range(16):
        z=Z0+3.9+k*7.75;rod('steel',(x,H-6.2,z),(x,H-.8,z+3.87),.24,6,col=0x9aa1a7,lm=.2);rod('steel',(x,H-.8,z+3.87),(x,H-6.2,z+7.75),.24,6,col=0x9aa1a7,lm=.2)
    for z in(Z0+1.2,Z1-1.2): P((x,(H-6)/2,z),(2.6,H-6,2),0x9aa1a7,bev=.1,lm=.5)
LP=[]
for x in(-68,-23,23,68):
    for z in(-34,2,38): LP.append((x,56,z));P((x,56.6,z),(24,.8,5),0xf4f6f6,bev=.1,lm=.3,solid=False)
    for z in(-34,2,38):
        for e in(-10,10): rod('steel',(x+e,57,z),(x+e,H,z),.08,5,lm=.1)
# safety lines
def ln(x0,z0,x1,z1,w=1.,c=YL): P(((x0+x1)/2,.02,(z0+z1)/2),(abs(x1-x0)+w,.05,abs(z1-z0)+w),c,bev=0,lm=.5,solid=False,skip='yxXzZ')
def rect(x0,z0,x1,z1,c=YL): ln(x0,z0,x1,z0,c=c);ln(x0,z1,x1,z1,c=c);ln(x0,z0+1,x0,z1-1,c=c);ln(x1,z0+1,x1,z1-1,c=c)
# ---- CNC router: 4x8 bed, top at y 20
CX,CZ=0,-18
rect(CX-46,CZ-28,CX+46,CZ+27)
P((CX,9.5,CZ),(70,13,32),0xdfe3e5,bev=.4,lm=.8);P((CX,4,CZ),(66,3,28),DK,bev=.2,lm=.6)
for x in(-30,-10,10,30):
    for z in(-12,12): cyl('rubber',(CX+x,1.3,CZ+z),2,2.6,20,col=0x202225,solid=False,lm=.4)
P((CX,16.6,CZ),(72,1.6,37),BL,bev=.2,lm=.7);S((CX,18.2,CZ),(66,1.8,34),bev=.1)
for i in range(7): S((CX,19.13,CZ-15+i*5),(65,.12,.9),col=0x7d858c,bev=0,solid=False,lm=.5)
B('birch',(CX,19.7,CZ),(62,.9,31),bev=.06,col=MDF,var=.02,grain=0)
for s in(-1,1):
    P((CX,18.7,CZ+s*20),(76,3.4,3.4),0xdfe3e5,bev=.2);S((CX,20.8,CZ+s*20),(75,.8,1.2),bev=.08);B('rubber',(CX,17.4,CZ+s*22.4),(74,1.6,1.2),bev=.1,col=0x202225,solid=False)
    for x in(-37,37): B('rubber',(CX+x,21.6,CZ+s*20),(1.2,2.2,2.2),bev=.2,col=RD,solid=False)
# control cabinet, stop button plinth, vacuum pump
P((-47,14,CZ+12),(9,28,14),0xdfe3e5,bev=.3);P((-42.4,19,CZ+12),(.3,8,9),DK,bev=.05,solid=False);P((-42.4,11,CZ+12),(.3,3,9),0x4a5058,bev=.05,solid=False)
for i in range(6): P((-51.6,6+i*1.6,CZ+12),(.2,.7,9),DK,bev=0,solid=False,lm=.3)
P((46,5,CZ-14),(12,10,10),BL,bev=.4);cyl('steel',(46,12.5,CZ-14),3.6,5,28,col=AL,solid=True);tube('rubber',[(46,15,CZ-14),(46,20,CZ-14),(42,21,CZ-10),(38,16,CZ-6)],1.1,10,col=0x24272b)
# ---- edgebander along the front wall
EZ=40;rect(-90,EZ-13,42,EZ+14)
P((-24,8,EZ),(124,16,18),0xdfe3e5,bev=.4,lm=.7);P((-24,2,EZ),(120,3,15),DK,bev=.2,lm=.5);S((-24,17.4,EZ),(126,2.8,10),bev=.12,lm=.8);wing.collider((-24,18.75,EZ),(126,.5,10))
for i in range(9): P((-80+i*14,9,EZ-9.1),(12.4,11,.3),[0xeef1f2,0xd7dcdf][i%2],bev=.1,solid=False,lm=.6);S((-75.5+i*14,10,EZ-9.4),(.6,3,.4),bev=.1,col=DK,solid=False)
P((-24,36,EZ+4.4),(124,14,9),0xdfe3e5,bev=.5,lm=.7);P((-24,33,EZ-.4),(124,8,1),BL,bev=.2,lm=.6)
for x in(-85,-66,-46,-24,-2,18,37): P((x,24,EZ+7),(3,10,4),DK,bev=.2)
P((48,20,EZ-5),(10,8,1.4),DK,bev=.2,solid=False);P((46,10,EZ-5),(2,20,2),GY,bev=.2)
# ---- laser cabinet, bed at y 17
LX,LZ=66,24;rect(LX-29,LZ-22,LX+29,LZ+21,OR_)
P((LX,7,LZ),(50,14,34),0x31363c,bev=.5,lm=.7)
for s in(-1,1): P((LX,16.6,LZ+s*15.6),(50,5.4,2.8),0xe4e7e8,bev=.25);P((LX+s*23.6,16.6,LZ),(2.8,5.4,28.4),0xe4e7e8,bev=.25)
S((LX,14.9,LZ),(44.4,1.8,28.4),bev=.05,col=0x5a6168)
for i in range(22): S((LX-21+i*2,15.95,LZ),(.22,.3,28),bev=0,col=0x9aa1a7,solid=False,lm=.35)
for i in range(14): S((LX,15.95,LZ-13+i*2),(44,.28,.22),bev=0,col=0x9aa1a7,solid=False,lm=.35)
wing.collider((LX,15.55,LZ),(44.4,1.1,28.4),g=0)
P((LX,34,LZ+17.6),(50,30,1.6),0xe4e7e8,rot(0,.16),bev=.3,solid=False);wing.collider((LX,34,LZ+18),(50,32,4),g=0);tube('steel',[(LX+18,14,LZ+18),(LX+18,40,LZ+24),(LX+18,H,LZ+24)],1.8,14,col=AL)
# ---- panel racking on the left wall
RX,RZ=-88,-30
for z in(-54,-6):
    for x in(-99,-76): P((x,23,z),(2,46,2),OR_,bev=.1)
    for y in(9,18,27,36,45): P((-87.5,y-1,z),(23,1.4,1.6),OR_,bev=.08,solid=False,lm=.6)
for z in(-38,-22):
    for y in(9,18,27,36,45): P((-87.5,y-1,z),(23,1.2,1.2),OR_,bev=.08,solid=False,lm=.5)
for k,(y,n,mat,c) in enumerate(((9,3,'ply',0xffffff),(18,2,'walnut',0xffffff),(27,3,'ply',0xf2e2c8),(36,2,'oak',0xffffff),(45,1,'ply',0xffffff))):
    for i in range(n): B(mat,(-87.5+rnd.uniform(-.8,.8),y+.3+i*1.02,RZ+rnd.uniform(-1,1)),(24+rnd.uniform(-1,1),.95,50),bev=.04,col=c,grain=2,var=.08)
# sheets on a pallet
for x in(-64,-50,-36): B('pine',(x,1.2,-52),(2.4,2.4,15),bev=.08,col=0xd9b98a)
for i in range(7): B('ply' if i%3 else 'oak',(-50+rnd.uniform(-.6,.6),3+i*1.12,-52+rnd.uniform(-.4,.4)),(34,1.05,15.4),bev=.04,grain=0,var=.1)
# ---- robot cell on the right
rect(56,-56,100,-12,RD);cyl('paint',(78,1,-34),9,2,36,col=DK,solid=True);cyl('paint',(78,5.4,-34),6,7,36,col=OR_,solid=True);cyl('steel',(78,9.3,-34),5.2,1,36,col=GY,solid=False)
for x,z in((57,-13),(57,-55),(99,-13)): P((x,9,z),(1.4,18,1.4),YL,bev=.1);P((x,18.4,z),(1.8,.8,1.8),DK,bev=.1,solid=False)
for i in range(4): B('ply',(94,2.8+i*3.4,-50),(9,3.2,8),bev=.06,var=.1)
# ---- ducts, tray, shelving, bench
def duct(a,b,r):
    rod('steel',a,b,r,22,col=0xc4c9cd,lm=.5);a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a)
    for t in np.arange(6,L,12): q=a+(b-a)*t/L;d=(b-a)/L*.35;rod('steel',q-d,q+d,r+.22,22,caps=True,col=0xaab0b5,lm=.2)
duct((-100,50,6),(100,50,6),3.2)
for p in([(CX+30,50,6),(CX+30,44,2),(CX+30,36,-14)],[(-40,50,6),(-40,46,22),(-40,43,EZ+3)],[(20,50,6),(20,46,22),(20,43,EZ+3)],[(LX-10,50,6),(LX-10,46,14),(LX-10,40,LZ+20)]): tube('steel',p,1.9,18,col=0xc4c9cd)
P((0,53,-46),(200,.5,4),GY,bev=.05,solid=False,lm=.4)
for i in range(3): tube('rubber',[(-100,53.6,-47+i),(0,53.5,-46.6+i*.9),(100,53.6,-47+i)],.32,6,col=[DK,BL,RD][i],lm=.3)
for x in(4,34):
    for sx in(-13,13):
        for z in(-60,-54): S((x+sx,16,z),(1,32,1),bev=.05,col=GY)
    for y in(6,14,22,30):
        S((x,y,-57),(27,.7,7.4),bev=.05,col=GY)
        for k in range(4): 
            c=[RD,BL,YL,0x3d8a54][(k+int(y)+x)%4];w=5.2;xx=x-9.6+k*6.4
            P((xx,y+2.3,-56.6),(w,3.8,5.6),c,bev=.2,solid=False,lm=.6);P((xx,y+2.6,-53.7),(3,1.5,.2),0xf4f1e6,bev=0,solid=False,lm=.3)
P((86,18,57),(26,1.4,9),0xdfe3e5,bev=.15)
for x in(75,97): P((x,8.6,57),(2,17,8),DK,bev=.1)
for x in(80,91): P((x,27,59),(10,7.4,.8),DK,bev=.15,solid=False);S((x,21.4,59.4),(1,4.6,1),bev=.05,solid=False)
P((84,19.2,55),(9,.5,3),DK,bev=.1,solid=False);can((95,18.8,55),1.6,3.6,RED)
# roll-up door, extinguisher, barrels, stools
for i in range(14): P((X1-.4,2.2+i*3.2,-34+40),(.8,3,34),0xcfd5d8,bev=.3,solid=False,lm=.45)
for z in(-12,24): P((X1-.6,23,z),(1.6,47,2),YL,bev=.1,solid=False)
cyl('paint',(X0+3.4,13,20),1.8,9,24,col=RD,solid=False);cyl('steel',(X0+3.4,18,20),.7,1.4,12,col=DK,solid=False)
for i,(x,z) in enumerate(((60,-6),(53,-8))): cyl('paint',(x,5.6,z),4,11,30,col=[BL,YL][i],solid=True)
chips(-30,30,.05,-44,8,90,.9);chips(-60,20,.05,24,30,50,.9)
heap('dust',-26,20,-42,-36,lambda x,z:-.05+1.0*max(0,1-math.hypot((x-4)/12,(z+39)/2.6)),30,14,edge=.0)

# ==== the parts that make them real ====
BLK=0x17191c;GLS=0x9fc7d6
def hexb(c,r=.3,h=.3,R=I3): cyl('steel',c,r,h,6,R,col=0x8d949a,solid=False,lm=.15)
def screen(c,w,h,R=I3,lit=0x2c7fb0):
    P(c,(w,h,.7),DK,R,bev=.12,solid=False);q=np.asarray(c,float)+R@np.array([0,.1,.38]);P(q,(w-.7,h-.9,.06),0x10161c,R,bev=0,solid=False,lm=.5)
    for i in range(4): P(q+R@np.array([-(w-.7)*.22,(h-.9)*(.32-.2*i),.05]),((w-.7)*(.46-.07*(i%3)),.16,.03),lit if i else 0xf0c22e,R,bev=0,solid=False,lm=.2)
    P(q+R@np.array([(w-.7)*.26,0,.05]),((w-.7)*.36,(h-.9)*.62,.03),0x1f5a86,R,bev=0,solid=False,lm=.2)
def estop(c,R=I3): cyl('paint',np.asarray(c)+R@np.array([0,.12,0]),.62,.24,22,R,col=YL,solid=False,lm=.3);cyl('paint',np.asarray(c)+R@np.array([0,.45,0]),.46,.45,22,R,col=RD,solid=False,lm=.3)
def tower(c):
    rod('steel',c,(c[0],c[1]+1.6,c[2]),.16,8,lm=.2)
    for i,k in enumerate((0x3d8a54,YL,RD)): cyl('paint',(c[0],c[1]+2+i*.95,c[2]),.5,.86,18,col=k,solid=False,lm=.3)
def chain(p0,p1,w=1.7,up=1.5):
    a,b=np.array(p0,float),np.array(p1,float);L=np.linalg.norm(b-a);n=int(L/.85)
    for i in range(n): B('rubber',a+(b-a)*(i+.5)/n,(.74 if abs(b-a)[0]>1 else w,.9,w if abs(b-a)[0]>1 else .74),bev=.08,col=BLK if i%2 else 0x24272b,solid=False,lm=.18)
# router: cable chain, pop-up pins, vacuum gauges and valves, tool rack, light bars, warning stripes, feet bolts
chain((CX-36,16.2,CZ-22.7),(CX+20,16.2,CZ-22.7));P((CX-8,15.5,CZ-22.7),(60,.4,2.4),GY,bev=.05,solid=False,lm=.4)
for i in range(7): cyl('steel',(CX-30.7+i*10.2,20.6,CZ-15.9),.34,1.3,16,col=AL,solid=False,lm=.3)
for z in(-12,-4,4,12): cyl('steel',(CX-31.5,20.6,CZ+z),.34,1.3,16,col=AL,solid=False,lm=.3)
for i in range(6):
    x=CX-25+i*10;cyl('steel',(x,14.6,CZ+16.4),.8,.5,22,rot(0,pi/2),col=0xf4f6f6,solid=False,lm=.3);cyl('brass',(x,14.6,CZ+16.3),.95,.35,22,rot(0,pi/2),col=0xb8963c,solid=False,lm=.3);rod('steel',(x+2.2,14.6,CZ+16),(x+2.2,14.6,CZ+17.4),.3,10,lm=.2);P((x+2.2,14.6+.7,CZ+17.4),(.4,2,.3),RD,bev=.1,solid=False,lm=.3)
    P((x,10.4,CZ+16.12),(7.6,5.4,.3),0xeef1f2,bev=.12,solid=False,lm=.6);P((x+3,10.4,CZ+16.35),(.3,1.4,.3),DK,bev=.05,solid=False,lm=.2)
for i in range(14): P((CX-32+i*5,17.35,CZ+24.05+(-.9)),(2.5,1.62,.06),YL,bev=0,solid=False,lm=.2)
P((CX+39,21.4,CZ),(2.6,2.4,26),0xdfe3e5,bev=.2);P((CX+39,22.8,CZ),(2.0,.4,25),DK,bev=.08,solid=False)
for i in range(8):
    z=CZ-11+i*3.15;lathe('steel',(CX+39,23.0,z),[(0,0),(.95,0),(.95,.5),(.7,.6),(.7,.9),(.95,1.),(.95,1.4),(.55,1.6),(.32,3.),(0,3.05)],18,col=[AL,0xb8c0c6][i%2],lm=.4);cyl(['brass','steel'][i%2],(CX+39,26.9,z),[.18,.3,.42,.24,.5,.2,.34,.15][i],[1.9,1.4,1.1,2.2,.8,2.4,1.6,2.][i],14,col=0xffffff,solid=False,lm=.3)
screen((-42.2,20.8,CZ+12),6.4,5,rot(pi/2));P((-41.9,16.6,CZ+12),(1.6,.5,7),DK,bev=.1,solid=False);estop((-41.6,16.9,CZ+9.6))
for i in range(8): cyl('paint',(-41.6,16.95,CZ+11.2+i*.62),.2,.2,10,col=[0x3d8a54,YL,W_,W_,BL,W_,W_,RD][i],solid=False,lm=.15)
tower((-47,28,CZ+17));P((-47,27,CZ+4.9),(7,1.4,.2),0x1f5f8f,bev=0,solid=False,lm=.3)
for i in range(5): P((-47,20+i*.9,CZ+19.1),(5,.4,.2),DK,bev=0,solid=False,lm=.2)
# vacuum pump: fins, motor, filter, manifold
for i in range(9): B('cast',(42.2+i*.9,10.7,CZ-14),(.3,2,8.4),bev=.05,col=0x31506b,solid=False,lm=.25)
cyl('paint',(50.6,7,CZ-20.4),2.2,5,26,rot(0,pi/2),col=0x3a4046,solid=False);
for i in range(4): cyl('steel',(50.6,7,CZ-22.4+i*.9),2.4,.2,26,rot(0,pi/2),col=GY,solid=False,lm=.2)
lathe('steel',(43,15,CZ-18.6),[(0,0),(1.6,0),(1.6,3),(1.2,3.6),(0,3.6)],22,col=AL)
# edgebander: numbered stations, hinged doors, coil magazine, glue pot, pressure beam wheels, console on an arm, track pads
for i in range(9):
    x=-80+i*14;P((x,13.2,EZ-9.35),(3,1.8,.12),[YL,W_][i%2],bev=0,solid=False,lm=.3)
    for y in(5,13.6): cyl('steel',(x+5.9,y,EZ-9.4),.26,1.1,10,col=GY,solid=False,lm=.15)
    P((x,36.6,EZ-.3-.1),(10.6,7.6,.3),0x1b242c,bev=.15,solid=False,lm=.5);P((x,36.6,EZ-.62),(9.6,6.6,.1),0x3a5567,bev=0,solid=False,lm=.4);P((x+4.4,34,EZ-.8),(.4,1.8,.5),AL,bev=.1,solid=False,lm=.2)
for i in range(58): cyl('rubber',(-84+i*2.08,28.0,EZ+3.4),.92,1.5,16,rot(0,pi/2),col=0xb8462e,solid=False,lm=.16)
S((-24,29.2,EZ+3.4),(122,1.3,2),bev=.08,solid=False,lm=.5)
for i in range(40): P((-84+i*3.1,18.6,EZ+5.4),(2.9,.6,.5),0x3a4046,bev=.05,solid=False,lm=.18)
for i,c in enumerate((0x6b3f22,0xece4d2,0x2a2624)):
    x=-86+i*9.6;cyl('steel',(x,22.6,EZ+15.6),4.3,.25,34,col=GY,solid=False,lm=.4);cyl('plaster',(x,23.9,EZ+15.6),3.9,2,36,col=c,solid=False,lm=.6);cyl('paint',(x,24.2,EZ+15.6),1.2,2.6,22,col=YL,solid=False,lm=.3);rod('steel',(x,10,EZ+15.6),(x,26,EZ+15.6),.3,8,lm=.2)
P((-76,16,EZ+15.6),(31,1,8.8),0xdfe3e5,bev=.2,solid=False);P((-76,8,EZ+15.6),(28,15,7),0xdfe3e5,bev=.3,solid=False,lm=.6)
lathe('steel',(-70,30.6,EZ+3),[(0,0),(2.4,.8),(2.6,3.5),(2.9,3.8),(2.9,4.3),(0,4.6)],26,col=0xb5bcc2);tube('rubber',[(-70,34.8,EZ+3),(-69,42,EZ+4),(-62,45,EZ+7)],.5,8,col=0xc23322)
tube('steel',[(42,30,EZ),(46,34,EZ-3),(47,30,EZ-8)],.9,12,col=AL);screen((47,27.6,EZ-9),8.6,6,rot(pi,-.12));estop((50.4,23.9,EZ-8.6),rot(0,pi/2*1.0+pi));tower((36,43,EZ+4))
S((38,17.6,EZ-14),(1.2,1,10),bev=.1);
for i in range(9): cyl('steel',(43+i*1.4,18.2,EZ),.55,9.4,14,rot(0,pi/2),col=AL,solid=False,lm=.3)
for x in(41.5,56): P((x,9,EZ),(1.2,17,8),GY,bev=.1)
# laser: gantry rails, honeycomb frame, glass lid struts, tube, extractor, panel with its own stop
for s in(-1,1): S((LX,19.0,LZ+s*13.6),(43,.7,.9),bev=.06,solid=False,lm=.5);rod('steel',(LX+s*22,20,LZ+13),(LX+s*22,38,LZ+17),.4,10,col=DK,lm=.3)
P((LX,20.2,LZ+14.2),(44,1.4,1.4),RD,bev=.2,solid=False,lm=.5);P((LX+14,22.2,LZ-15.4),(9,5.4,.8),DK,rot(0,-.35),bev=.15,solid=False);screen((LX+13,22.4,LZ-16.2),5.4,3.6,rot(pi,-.35));estop((LX+17.4,21.6,LZ-16.6),rot(0,-1.9))
for i in range(4): P((LX-17+i*11.3,7.4,LZ-17.1),(10,10.6,.3),0x3a4148,bev=.15,solid=False,lm=.5);P((LX-13+i*11.3,8.6,LZ-17.4),(.4,2.2,.4),AL,bev=.1,solid=False,lm=.2)
P((LX,27,LZ+15.9),(40,16,.3),0x5a2f14,rot(0,.16),bev=0,solid=False,lm=.5);tower((LX+23.6,19.4,LZ+15));P((LX-12,3,LZ+24),(12,6,7),0x3d8a54,bev=.4,solid=False)
# robot cell: mesh fence, floor bolts, conveyor and pallet
for i in range(12): rod('steel',(57+i*3.6,.2,-13),(57+i*3.6,13,-13),.12,5,col=YL,lm=.12) if i not in(0,1,2,3) else None
for k in range(12): a=k*pi/6;hexb((78+8*math.cos(a),2.15,-34+8*math.sin(a)),.45,.4)
for k in range(8): a=k*pi/4;hexb((78+4.6*math.cos(a),9.95,-34+4.6*math.sin(a)),.36,.4)
P((78,6,-27.9),(5,2.6,.3),W_,bev=0,solid=False,lm=.3)
# compressor, dust barrel under the drop, floor markings, hand sander table, clamps, broom
lathe('paint',(-20,5.2,55),[(0,-7),(2.4,-6.6),(3.6,-5),(3.6,5),(2.4,6.6),(0,7)],28,rot(0,0,pi/2),col=BL,solid='box');P((-20,10.4,55),(7,3,4),DK,bev=.3,solid=False)
for i in range(6): B('cast',(-22.4+i*.9,12.8,55),(.3,2.4,3.4),bev=.05,col=0x31363c,solid=False,lm=.2)
tube('rubber',[(-13,6,55),(-4,2,54),(6,.5,56),(20,.5,55)],.4,8,col=RD)
if __name__=='__main__':
    pack(wing);col=[c for c in wing.col];json.dump(dict(col=col,lamps=LP),open('wing.json','w'),separators=(',',':'));pickle.dump((wing,),open('wing.pkl','wb'));export((wing,),'../game/wing.bin');print(len(col),'bodies')
