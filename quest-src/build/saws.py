# The saw room: a chop-saw line that runs into a gang rip, and a big resaw bandsaw with its doors open
import wing
from wing import *
from wing import hexb,screen,estop,tower,duct
import lib,pickle,json
rnd=np.random.default_rng(41);lib.rnd=rnd
sw=zone(Zone('saws',2048));X0,X1,Z0,Z1,H=-100,108,-40,72,88;ZM=(Z0+Z1)/2;ZD=Z1-Z0;ZH=ZD/2
GN=0x36454f;CR=0xe4e0d2;ORG_=0xe8792b
for i in range(5):
    for j in range(2): P((X0+20.8+i*41.6,-.5,Z0+ZH/2+j*ZH),(41.4,1,ZH-.2),0xa3a8aa,bev=.06,lm=.75,var=.05,solid=False,skip='xXyzZ')
sw.collider((4,-.5,ZM),(214,1,ZD+4),g=0)
for z,s in((Z0-1,1),(Z1+1,-1)):
    for i in range(5): B('plaster',(X0+20.8+i*41.6,H/2+5,z),(41.6,H-10,2),bev=0,col=W_,var=.01,lm=.45,solid=False);P((X0+20.8+i*41.6,5,z+s*.1),(41.6,10,2),0xa8402c,bev=0,lm=.5,solid=False);S((X0+20.8+i*41.6,10.3,z+s*.3),(41.6,.5,2),bev=.05,lm=.4,solid=False)
    sw.collider((4,H/2,z),(214,H,2),g=0)
for x,s in((X0-1,1),(X1+1,-1)):
    for i in range(2): B('plaster',(x,H/2+5,Z0+ZH/2+i*ZH),(2,H-10,ZH),bev=0,col=W_,var=.01,lm=.45,solid=False);P((x+s*.1,5,Z0+ZH/2+i*ZH),(2,10,ZH),0xa8402c,bev=0,lm=.5,solid=False)
    sw.collider((x,H/2,ZM),(2,H,ZD+4),g=0)
for i in range(27): P((X0+4+i*7.9,H+1.2+(i%2)*.7,ZM),(7.9,.5,ZD+2),0xc9ced2,bev=.05,lm=.28,solid=False,skip='Y')
for i in range(5):
    x=X0+18+i*43
    for y in(H-6.5,H-.6): S((x,y,ZM),(1.1,1,ZD),col=0x9aa1a7,bev=.08,lm=.35,solid=False)
    for k in range(14):
        z=Z0+4+k*7.9;rod('steel',(x,H-6.2,z),(x,H-.8,z+3.95),.24,6,col=0x9aa1a7,lm=.2);rod('steel',(x,H-.8,z+3.95),(x,H-6.2,z+7.9),.24,6,col=0x9aa1a7,lm=.2)
LMP=[]
for x in(-76,-34,8,50,92):
    for z in(-14,24,56): LMP.append((x,79,z));P((x,79.6,z),(24,.8,5),0xf4f6f6,bev=.1,lm=.3,solid=False);[rod('steel',(x+e,80,z),(x+e,H,z),.08,5,lm=.1) for e in(-10,10)]
TY=21.6;BZ=-14
def cabinet(x0,x1,col=GN):
    P(((x0+x1)/2,10.6,BZ),(x1-x0,17.4,13.4),col,bev=.15,lm=.7,g=0);P(((x0+x1)/2,1,BZ),(x1-x0-.6,2,12),DK,bev=.05,solid=False)
    n=max(1,round((x1-x0)/12));w=(x1-x0)/n
    for i in range(n):
        x=x0+w*(i+.5);P((x,16.6,BZ+6.8),(w-.6,4.4,.5),0x40525d,bev=.12,solid=False,lm=.6);P((x,8,BZ+6.8),(w-.6,11.8,.5),0x40525d,bev=.12,solid=False,lm=.6);S((x,17.2,BZ+7.4),(3.4,.4,.5),bev=.1,solid=False,lm=.15);S((x+w/2-1.6,11,BZ+7.4),(.4,3,.5),bev=.1,solid=False,lm=.15)
def top(x0,x1): B('birch',((x0+x1)/2,TY-.9,BZ),(x1-x0,1.8,15.4),bev=.12,var=.03,grain=0,lm=1.1,solid=False);B('oak',((x0+x1)/2,TY-.9,BZ+7.9),(x1-x0,1.9,.5),bev=.1,solid=False,lm=.4);sw.collider(((x0+x1)/2,TY-.9,BZ),(x1-x0,1.8,16))
cabinet(-92,-26);top(-92,-26)
# fence with a sticky tape and flip stops; two chop saw beds
for a,b in((-92,-68.8),(-67.2,-44.8),(-43.2,-26)): P(((a+b)/2,TY+2.2,BZ-6.9),(b-a,4.4,1),0xd4d8db,bev=.1,lm=.7);S(((a+b)/2,TY+4.6,BZ-6.7),(b-a,.5,1.5),bev=.08,lm=.4,solid=False)
P((-59,TY+1.1,BZ-6.36),(65.6,.9,.06),YL,bev=0,solid=False,lm=.5)
for i in range(110): P((-91.4+i*.6,TY+(1.3 if i%4 else 1.15),BZ-6.32),(.05,.35 if i%4 else .66,.04),0x141414,bev=0,solid=False,lm=.1)
for x in(-80,-53,-31): P((x,TY+4.2,BZ-6.2),(1.4,1.6,1.8),ORG_,bev=.15,solid=False,lm=.3)
CH=[-68,-44]
for x in CH:
    cyl('cast',(x,TY-.35,BZ),7.2,.9,44,col=0x9aa0a4,bev=.1,solid=False,lm=.8);P((x,TY+.12,BZ+.6),(1.5,.08,13),RD,bev=0,solid=False,lm=.5);P((x,TY+.17,BZ+.6),(.34,.04,12.6),0x050505,bev=0,solid=False,lm=.3)
    P((x,TY-1.2,BZ+8.6),(3.4,1.2,3),0x2a2e33,bev=.3,solid=False,lm=.3);cyl('rubber',(x,TY-1.2,BZ+10.6),.8,1.8,18,rot(0,pi/2),col=BLK,solid=False,lm=.2)
    P((x,TY+2,BZ-9.6),(4.4,4.6,3),0x9aa0a4,bev=.3,lm=.4,solid=False)
    for s in(-1,1): rod('steel',(x+s*1.4,TY+5,BZ-16),(x+s*1.4,TY+5,BZ-9),.42,14,col=AL,lm=.2)
heap('dust',-92,-26,BZ-15,BZ-7.4,lambda x,z:TY-22-.05+min(3,2.4*sum(math.exp(-((x-c)/7)**2) for c in CH)*max(0,1-abs(z-BZ+11)/4.2)),40,12,edge=0)
# roller conveyor with slots for the up-cut blades
RL=[(-26,14)]
for zz in(BZ-7.6,BZ+7.6): P((-6,TY-.9,zz),(40,2.6,.8),YL,bev=.12,lm=.5,solid=False)
for x in(-24,-6,12):
    for zz in(-6.6,6.6): P((x,9.6,BZ+zz),(1.4,18.6,1.4),GY,bev=.1,solid=False);P((x,.3,BZ+zz),(3,.6,3),DK,bev=.1,solid=False)
    P((x,5,BZ),(1,1,13),GY,bev=.08,solid=False)
UP=[-17.3,-6,5.3]
for i in range(27):
    x=-25.2+i*1.5
    if min(abs(x-u) for u in UP)<.9: continue
    cyl('steel',(x,TY-.62,BZ),.6,14.4,20,rot(0,pi/2),col=0xc9ced2,solid=False,lm=.5)
for u in UP: P((u,TY-.35,BZ),(1.7,.6,14.4),0x2a2e33,bev=.05,solid=False,lm=.5);P((u,TY-.02,BZ),(.6,.06,13),0x040404,bev=0,solid=False,lm=.3);[P((u+s*.72,TY+.0,BZ),(.22,.08,14.2),YL,bev=0,solid=False,lm=.3) for s in(-1,1)];P((u,12,BZ),(3.4,15,13.8),GN,bev=.3,solid=False)
# the long rip bench
cabinet(14,84,0x4a3f35);top(14,84)
for zz in(BZ-7.9,BZ+7.9): S((49,TY+.35,zz),(70,.7,.7),bev=.12,lm=.5,solid=False);S((49,TY+.9,zz),(70,.4,.4),bev=.1,col=0x9aa0a4,lm=.3,solid=False)
STP=[30,43,61,74]
P((81,TY+5,BZ-9.2),(5,9,1.2),0xd9dde0,bev=.15,solid=False);screen((81,TY+6,BZ-8.4),4.4,4.6);estop((83,TY+1.6,BZ-8.2),rot(0,pi/2));tower((79,TY+9.6,BZ-9))
P((99,TY-.6,BZ),(8,1.2,12),0xc9ced2,bev=.1);[S((99+a*3.4,10.2,BZ+b*5),(.8,20.6,.8),bev=.08,solid=False) for a in(-1,1) for b in(-1,1)];sw.collider((99,10,BZ),(7.6,19.5,11.6),g=0)
# -------- the bandsaw. wheels and blade turn at run time; doors hang open; stock feeds in from the front, into the teeth
CX,CZ_=40,22;LY,UY=15,52;MC=0x2f5f58;BX=29.2
P((CX+1,LY-1,CZ_-5),(30.6,29,4.6),MC,bev=1.0,lm=.8,solid=False);P((CX+1,UY+1,CZ_-5),(30.6,27,4.6),MC,bev=1.0,lm=.8,solid=False)
P((49,34,CZ_-3.1),(14,12.6,9),MC,bev=.5,lm=.8,solid=False)
for y,h in((LY-1,28),(UY+1,26)): P((CX+1,y,CZ_-2.6),(29,h-1,.3),0x1c2a28,bev=.05,solid=False,lm=.7)
for y,h in((LY-1,29),(UY+1,27)):
    P((26.9,y,CZ_-1.35),(3,h-.6,5.5),MC,bev=.2,solid=False,lm=.7);P((54.3,y,CZ_-1.35),(3.6,h-.6,5.5),MC,bev=.2,solid=False,lm=.7)
    P((70.8,y,CZ_+3.6),(27.6,h-1.4,.9),MC,rot(-.26),bev=.4,solid=False,lm=.6);P((70.6,y,CZ_+4.25),(23,h-6,.3),0x24504a,rot(-.26),bev=.3,solid=False,lm=.4)
    for q in(-8,8): cyl('steel',(56.8,y+q,CZ_+.4),.55,3,14,col=AL,solid=False,lm=.2)
P((41,66.1,CZ_-1.35),(30.6,.9,5.5),MC,bev=.15,solid=False,lm=.7)
for a,b in((25.6,28.7),(29.7,56)): P(((a+b)/2,28,CZ_-1.35),(b-a,.8,5.5),MC,bev=.1,solid=False,lm=.4)
P((CX+1,.8,CZ_-4),(33,1.6,13),DK,bev=.3,lm=.4,solid=False)
B('print',(70.2,UY+1,CZ_+4.5),(12,5,.1),rot(-.26),bev=0,uvr=(0,.625,1,.75),solid=False,lm=.3)
sw.collider((41,33,CZ_-5),(30.4,66,4.6),g=0);sw.collider((49,19.7,CZ_-3.1),(14,39.4,9),g=0);sw.collider((54.3,53,CZ_-1.35),(3.4,26,5.5),g=0);sw.collider((26.9,53,CZ_-1.35),(3,26,5.5),g=0);sw.collider((41,66.1,18.95),(30.6,.9,8.9))
# table in two halves with the blade slot between, and an extension on the right
def tb(a,b,z0,z1):
    S(((a+b)/2,30,(z0+z1)/2),(b-a,1.8,z1-z0),col=0xb4babd,bev=.12,lm=1.,solid=False);n=int((z1-z0)/2)
    for i in range(n): P(((a+b)/2,30.92,z0+1+i*(z1-z0)/n),(b-a-.3,.03,.14),0x6d7376,bev=0,solid=False,lm=.2)
tb(17,28.9,15,31.5);tb(29.5,41.8,15,31.5);tb(42,57,23.6,31.5);sw.collider((29.5,30,23.25),(25,1.8,16.5),g=0);sw.collider((49.5,30,27.55),(15,1.8,7.9),g=0)
P((29.2,29.2,CZ_+1),(3,.6,16),0x101214,bev=0,solid=False,lm=.2)
for x in(19,55): P((x,14.5,29.6),(1.6,29,1.6),GY,bev=.1,solid=False);P((x,.3,29.6),(3.4,.6,3.4),DK,bev=.1,solid=False)
P((37,28.4,29.6),(38,1.4,1.4),GY,bev=.1,solid=False,lm=.3)
# infeed rollers
for i in range(18): cyl('steel',(BX,30.1,33.2+i*1.9),.8,14,18,rot(0,pi/2),col=0xc9ced2,solid=False,lm=.4)
for x in(BX-7.6,BX+7.6):
    P((x,30,49.4),(.8,2.4,35),YL,bev=.12,solid=False,lm=.4)
    for z in(35,50,65): P((x,14.4,z),(1.4,28.8,1.4),GY,bev=.1,solid=False);P((x,.3,z),(3,.6,3),DK,bev=.1,solid=False)
for z in(35,50,65): P((BX,8,z),(14.4,1,1),GY,bev=.08,solid=False)
sw.collider((BX,30,49.2),(16,1.8,35.4),g=0)
# blade guide on its post
rod('steel',(BX,36.5,18.9),(BX,41,18.9),.9,14,col=AL,lm=.3);P((BX,36.4,19.2),(4.2,2.6,2),0x2a2e33,bev=.25,solid=False,lm=.4)
for e in(-1,1): P((BX+e*1.15,35.8,20.9),(1.5,1.8,1.8),0x2a2e33,bev=.15,solid=False,lm=.3);cyl('steel',(BX+e*.62,35.8,21.1),.5,.7,16,rot(0,pi/2),col=0xe3e6e8,solid=False,lm=.2)
# yellow rungs up the right post, the bearing bar across, and up the left post
RA=[33.6,36.4,39.2,42,44.8,47.4,49.8];RB=[54.8,57.6,60.4,63.2]
for y in RA: P((54.3,y-.25,CZ_+1.85),(3.2,.5,.9),YL,bev=.08,lm=.4)
for y in RB: P((26.9,y-.25,CZ_+1.85),(2.8,.5,.9),YL,bev=.08,lm=.4)
S((41,51.4,CZ_+2.7),(22,1.2,2.6),col=0x9aa1a7,bev=.1,lm=.9);P((41,51.4,CZ_+4.04),(22,.5,.1),YL,bev=0,solid=False,lm=.3)
for a,b in((28,30.2),(51.8,53)): P(((a+b)/2,51.2,CZ_+1.75),(b-a,.7,.7),GY,bev=.05,solid=False,lm=.2)
P((41,51.4,CZ_+1.1),(3,3,.6),GY,bev=.3,solid=False,lm=.2)
# tension screw housing on top
P((41,67.4,17),(5,1.8,4),GY,bev=.3,solid=False,lm=.3);cyl('steel',(41,69,17),.5,2.4,16,col=AL,solid=False,lm=.2);sw.collider((41,68,16.6),(5,3,3.4),g=0)
heap('dust',14,46,CZ_-1,CZ_+12,lambda x,z:-.06+5.4*max(0,1-math.hypot((x-30)/15,(z-CZ_-4)/8))**1.1,40,26,edge=0)
# round about: ducts, blade store, stacked stock, bins
duct((X0,58,-30),(X1,58,-30),3.4)
for x in CH+[-6,30]: tube('steel',[(x,58,-30),(x,50,-29),(x,34,-27),(x,TY+9,-26.4)],1.7,16,col=0xc4c9cd,lm=.4)
tube('steel',[(CX+22,58,-30),(CX+22,56,-6),(CX+20,30,6),(CX+10,12,CZ_-6.6)],2.2,16,col=0xc4c9cd,lm=.4)
P((-60,34,70.6),(56,26,1),0xb9a37c,bev=.1,solid=False)
for i in range(7):
    r=[6,5,4,5.4,3.6,6,4.6][i];x=-82+i*7.6;cyl('steel',(x,35+(i%2)*3,69.7),r*.62,.16,40,rot(0,pi/2),col=0xc6ccd1,solid=False,lm=.4);cyl('steel',(x,35+(i%2)*3,69.5),r*.2,.2,24,rot(0,pi/2),col=0x5a6066,solid=False,lm=.2)
for k,(x,z) in enumerate(((-80,60),(-50,62),(-18,62),(88,60))):
    for i in range(6): B(['oak','walnut','birch','pine'][k],(x+rnd.uniform(-.7,.7),2.6+i*2.3,z+rnd.uniform(-.3,.3)),(24,2,9),bev=.06,var=.16,grain=0,solid=(i==5));[B('pine',(x+e,1.4+i*2.3,z),(.8,.4,9),bev=0,solid=False,lm=.15) for e in(-9,0,9)]
    sw.collider((x,7,z),(24.4,14,9.4),g=0)
for i,(x,z) in enumerate(((-20,20),(66,62))): cyl('paint',(x,6,z),4.4,12,30,col=[BL,YL][i])
heap('dust',-40,30,-6,12,lambda x,z:-.05+1.6*max(0,1-math.hypot((x+6)/26,(z-1)/6)),36,16,edge=0);chips(-90,90,.05,-5,40,130,1.)
ln(-96,-4.5,96,-4.5);ln(8,12,8,70);ln(62,12,62,50);chips(-90,90,0.05,20,66,90,1.)
pack(sw);J=dict(col=[dict(c=c['c'],h=c['h'],**({'g':c['g']} if 'g' in c else {})) for c in sw.col],lamps=LMP,chop=CH,up=UP,stop=STP,ra=RA,rb=RB);json.dump(J,open('saws.json','w'));json.dump(J,open('../game/saws.json','w'));pickle.dump((sw,),open('saws.pkl','wb'));export((sw,),'../game/saws.bin')
