# The assembly bay: an assembly bench, two tall carcasses on the floor, a framed floor on saw horses, air lines on the walls
import wing
from wing import *
from wing import hexb,screen,estop,tower,duct
import lib,pickle,json
rnd=np.random.default_rng(77);lib.rnd=rnd
sw=zone(Zone('assy',2048));X0,X1,Z0,Z1,H=-100,124,-40,66,84;ZM=(Z0+Z1)/2;ZD=Z1-Z0;ZH=ZD/2
GN=0x4b5a50;CR=0xe4e0d2;ORG_=0xe8792b
for i in range(5):
    for j in range(2): P((X0+22.4+i*44.8,-.5,Z0+ZH/2+j*ZH),(44.6,1,ZH-.2),0xa3a8aa,bev=.06,lm=.75,var=.05,solid=False,skip='xXyzZ')
sw.collider((12,-.5,ZM),(230,1,ZD+4),g=0)
for z,s in((Z0-1,1),(Z1+1,-1)):
    for i in range(5): B('plaster',(X0+22.4+i*44.8,H/2+5,z),(44.8,H-10,2),bev=0,col=W_,var=.01,lm=.45,solid=False);P((X0+22.4+i*44.8,5,z+s*.1),(44.8,10,2),0x2f5a63,bev=0,lm=.5,solid=False);S((X0+22.4+i*44.8,10.3,z+s*.3),(44.8,.5,2),bev=.05,lm=.4,solid=False)
    sw.collider((12,H/2,z),(230,H,2),g=0)
for x,s in((X0-1,1),(X1+1,-1)):
    for i in range(2): B('plaster',(x,H/2+5,Z0+ZH/2+i*ZH),(2,H-10,ZH),bev=0,col=W_,var=.01,lm=.45,solid=False);P((x+s*.1,5,Z0+ZH/2+i*ZH),(2,10,ZH),0x2f5a63,bev=0,lm=.5,solid=False)
    sw.collider((x,H/2,ZM),(2,H,ZD+4),g=0)
for i in range(29): P((X0+4+i*7.9,H+1.2+(i%2)*.7,ZM),(7.9,.5,ZD+2),0xc9ced2,bev=.05,lm=.28,solid=False,skip='Y')
for i in range(5):
    x=X0+20+i*46
    for y in(H-6.5,H-.6): S((x,y,ZM),(1.1,1,ZD),col=0x9aa1a7,bev=.08,lm=.35,solid=False)
    for k in range(13):
        z=Z0+4+k*7.9;rod('steel',(x,H-6.2,z),(x,H-.8,z+3.95),.24,6,col=0x9aa1a7,lm=.2);rod('steel',(x,H-.8,z+3.95),(x,H-6.2,z+7.9),.24,6,col=0x9aa1a7,lm=.2)
LMP=[]
for x in(-76,-32,12,56,100):
    for z in(-16,20,50): LMP.append((x,75,z));P((x,75.6,z),(24,.8,5),0xf4f6f6,bev=.1,lm=.3,solid=False);[rod('steel',(x+e,76,z),(x+e,H,z),.08,5,lm=.1) for e in(-10,10)]
TY=21.6;BZ=-14;DY=39.6
# -------- assembly bench with vise-height doors below
def cabinet(x0,x1,col=GN):
    P(((x0+x1)/2,10.6,BZ),(x1-x0,17.4,13.4),col,bev=.15,lm=.7,g=0);P(((x0+x1)/2,1,BZ),(x1-x0-.6,2,12),DK,bev=.05,solid=False)
    n=max(1,round((x1-x0)/12));w=(x1-x0)/n
    for i in range(n):
        x=x0+w*(i+.5);P((x,16.6,BZ+6.8),(w-.6,4.4,.5),0x5b6c60,bev=.12,solid=False,lm=.6);P((x,8,BZ+6.8),(w-.6,11.8,.5),0x5b6c60,bev=.12,solid=False,lm=.6);S((x,17.2,BZ+7.4),(3.4,.4,.5),bev=.1,solid=False,lm=.15);S((x+w/2-1.6,11,BZ+7.4),(.4,3,.5),bev=.1,solid=False,lm=.15)
def top(x0,x1): B('birch',((x0+x1)/2,TY-.9,BZ),(x1-x0,1.8,15.4),bev=.12,var=.03,grain=0,lm=1.1,solid=False);B('oak',((x0+x1)/2,TY-.9,BZ+7.9),(x1-x0,1.9,.5),bev=.1,solid=False,lm=.4);sw.collider(((x0+x1)/2,TY-.9,BZ),(x1-x0,1.8,16))
cabinet(-94,-30);top(-94,-30)
# the air board stands at the back of the bench
B('birch',(-78,TY+6.6,BZ-7.0),(18,13.2,.9),bev=.06,var=.02,grain=0,lm=1.);
for e in(-9.3,9.3): B('pine',(-78+e,TY+6.9,BZ-7.0),(.9,13.8,1.3),bev=.06,grain=1,lm=.6,solid=False)
B('pine',(-78,TY+13.6,BZ-7.0),(19.5,.9,1.3),bev=.06,grain=0,lm=.5,solid=False)
# -------- two tall carcasses standing on the floor behind the bench; the near one has a pine side facing you
def carc(x0,x1,z0,z1,h,face='pine'):
    xm=(x0+x1)/2;zm=(z0+z1)/2;w=x1-x0;d=z1-z0
    n=4
    for i in range(n): B(face,(x0+w*(i+.5)/n,h/2+.3,z1-.45),(w/n-.03,h-.9,.9),bev=.05,var=.05,grain=1,lm=1.2,solid=False)
    for x in(x0+.45,x1-.45): B('birch',(x,h/2+.3,zm-.45),(.9,h-.9,d-.9),bev=.04,var=.02,grain=1,lm=.7,solid=False)
    B('birch',(xm,h-.45,zm),(w+.5,.9,d+.5),bev=.06,var=.02,grain=0,lm=1.3,solid=False);P((xm,.9,zm),(w-1,1.8,d-1),DK,bev=.05,solid=False,lm=.3)
    sw.collider((xm,h/2,zm),(w,h,d),g=0);sw.collider((xm,h-.45,zm),(w+.5,.9,d+.5))
carc(-62,-38,-36,-21.9,DY);carc(-8,8,-36,-21.9,DY,'oak')
# -------- the framed floor: four islands of joists and plywood on saw horses
ISL=[(12,18.6),(22.2,30),(44,55),(69,80),(94,110)];JO=[]
def horse(x,z0,z1,h):
    B('pine',(x,h-.9,(z0+z1)/2),(.9,1.8,z1-z0),bev=.06,var=.08,grain=0,lm=.4,solid=False)
    for z in(z0+1.6,z1-1.6):
        for s in(-1,1): rod('pine',(x+s*.5,h-1.2,z),(x+s*3,.1,z+(-.8 if z<BZ else .8)),.42,6,lm=.3)
        B('pine',(x,h*.42,z),(4.2,1.5,.5),bev=.05,var=.08,grain=0,lm=.2,solid=False)
for a,b in ISL:
    w=b-a;xs=[a+.5]+[a+.5+4.8*i for i in range(1,int((w-1.2)/4.8)+1)]+[b-.5];xs=[x for i,x in enumerate(xs) if i==len(xs)-1 or xs[-1]-x>1.6]
    B('birch',((a+b)/2,TY-.22,BZ),(w,.44,15.4),bev=.04,var=.03,grain=0,lm=1.2,solid=False)
    for x in xs: B('pine',(x,TY-3.0,BZ),(.9,5.1,13.6),bev=.06,var=.10,grain=0,lm=.5,solid=False)
    for z in(BZ-7.25,BZ+7.25): B('pine',((a+b)/2,TY-3.0,z),(w,5.1,.9),bev=.06,var=.08,grain=0,lm=.6,solid=False)
    JO.append(xs);sw.collider(((a+b)/2,TY-2.8,BZ),(w,5.6,15.4))
    for x in([a+2,b-2] if w<9 else [a+2.4,b-2.4]): horse(x,BZ-8.4,BZ+8.4,TY-5.55)
# coupler board at the far end
B('birch',(102,TY+10.9,BZ-7.0),(17,21.8,.9),bev=.06,var=.02,grain=0,lm=1.);
for e in(-8.8,8.8): B('pine',(102+e,TY+11.1,BZ-7.0),(.9,22.4,1.3),bev=.06,grain=1,lm=.6,solid=False)
# -------- pancake compressor on the floor, and the wall pipe
CPX,CPZ=-72,12
lathe('paint',(CPX,4.6,CPZ),[(.01,-2.6),(5.2,-2.5),(7,-1.5),(7.6,0),(7,1.5),(5.2,2.5),(.01,2.6)],44,col=0xc4302a,lm=.9,solid=False,wood=False)
for i in range(4): a=i*pi/2+.78;rod('rubber',(CPX+math.cos(a)*5.4,0,CPZ+math.sin(a)*5.4),(CPX+math.cos(a)*5.4,2.9,CPZ+math.sin(a)*5.4),.7,14,caps=True,col=BLK,lm=.2)
P((CPX-1.4,8.2,CPZ),(6.4,2.2,4.6),0x24282d,bev=.5,lm=.5,solid=False);cyl('cast',(CPX-2.4,10.9,CPZ),2.0,3.6,26,col=0x8b9096,solid=False,lm=.4)
for i in range(6): cyl('cast',(CPX-2.4,9.7+i*.5,CPZ),2.5,.14,26,col=0x7d8288,solid=False,lm=.3)
P((CPX-2.4,12.9,CPZ),(3.8,.8,3.8),0x2a2e33,bev=.15,solid=False,lm=.3);cyl('paint',(CPX+2.6,10.4,CPZ),2.1,4.2,28,rot(0,pi/2),col=0x24282d,solid=False,lm=.5)
tube('steel',[(CPX-4.6,10.4,CPZ+1),(CPX-5.6,9.6,CPZ+2),(CPX-5.4,7.6,CPZ+2.6),(CPX-4.2,6.8,CPZ+2.6)],.16,8,col=0xc98a4b,lm=.2)
P((CPX+3.4,8.3,CPZ+3.6),(3,1.9,.5),0x17191c,bev=.1,solid=False,lm=.3)
for e in(-.75,.75): cyl('steel',(CPX+3.4+e*1.0,8.5,CPZ+4.0),.62,.3,24,rot(0,pi/2),col=0xe9ecee,solid=False,lm=.3)
tube('steel',[(CPX-5,13.2,CPZ-2.6),(CPX-5,15.4,CPZ-2.6),(CPX+5,15.4,CPZ-2.6),(CPX+5,13.2,CPZ-2.6)],.34,10,col=0x24282d,lm=.3);[rod('steel',(CPX+e,6.6,CPZ-2.6),(CPX+e,13.4,CPZ-2.6),.34,10,col=0x24282d,lm=.3) for e in(-5,5)]
sw.collider((CPX,6.5,CPZ),(14,13,13),g=0)
tube('rubber',[(CPX-6.9,4.6,CPZ+1),(CPX-12,.8,CPZ+3),(CPX-19,.34,CPZ-1),(-95.6,.34,CPZ-9),(-96.6,2,CPZ-20),(-96.6,16,BZ-4),(-95.6,TY+5,BZ-6.4),(-93,TY+2.9,BZ-6.3),(-87.6,TY+2.9,BZ-6.2)],.34,10,col=0xd0342c,lm=.3,sub=14)
# ring main along the back wall with drops
for z in(Z0+.9,): rod('steel',(X0,58,z),(X1,58,z),.5,14,col=0x2f6fb5,lm=.3)
for x in range(-90,121,30):
    S((x,58,Z0+.5),(1.2,1.6,1),bev=.1,solid=False,lm=.2)
    if x in(-90,-30,30,60): rod('steel',(x,58,Z0+.9),(x,30,Z0+.9),.36,12,col=0x2f6fb5,lm=.3);cyl('paint',(x,29,Z0+1),.8,2.4,20,col=0x24282d,solid=False,lm=.2);cyl('glass' if 0 else 'steel',(x,27.2,Z0+1),.65,1.4,20,col=0xdfe6e8,solid=False,lm=.2)
# -------- round about: clamps on the back wall, shelves of boxes, sheet stock
def clamps(x0,n,sp,top=52):
    w=(n-1)*sp+4;P((x0+w/2-2,top-.5,Z0+.9),(w,2.2,1.4),0xb9a37c,bev=.1,solid=False,lm=.4)
    for i in range(n):
        x=x0+i*sp;L=[22,22,18,18,26,26,14,14,20,20,24,24,16][i%13];c=[0x2d6da8,ORG_,0xc4302a][(i//2)%3];rod('steel',(x,top+1,Z0+2.3),(x,top-L,Z0+2.3),.24,8,col=0xb9bec3,lm=.3);P((x,top+.9,Z0+3),(1.1,1.3,2.6),c,bev=.12,solid=False,lm=.25);P((x,top-L*.72,Z0+3),(1.1,1.6,2.6),c,bev=.12,solid=False,lm=.25);rod('oak',(x,top-L*.72-.8,Z0+3.8),(x,top-L*.72-5,Z0+3.8),.42,10,lm=.2)
clamps(34.5,6,4.3);clamps(64,6,4.3);clamps(-27,5,4.3)
for x0,x1,y in((11,27,34),(11,27,44),(90,118,50)):
    B('oak',((x0+x1)/2,y,Z0+4),(x1-x0,.9,8),bev=.06,var=.03,grain=0,lm=.7,solid=False)
    for x in(x0+1.5,x1-1.5): P((x,y-1.8,Z0+2),(.5,3,4),GY,bev=.05,solid=False,lm=.2)
    x=x0+2
    while x<x1-3:
        w=rnd.uniform(3,5.4);h=rnd.uniform(3,6.4);k=rnd.integers(0,4);B(['birch','oak','walnut','pine'][k],(x+w/2,y+.45+h/2,Z0+4),(w-.4,h,5),bev=.08,var=.1,grain=0,lm=.5,solid=False)
        if k!=2: P((x+w/2,y+.45+h*.5,Z0+6.55),(w*.5,h*.3,.08),[YL,W_,BL,W_][k],bev=0,solid=False,lm=.15)
        x+=w
for k,(x,z,m) in enumerate(((-40,50,'birch'),(-8,52,'oak'),(92,48,'birch'))):
    for i in range(7): B(m,(x+rnd.uniform(-.3,.3),1.7+i*.92,z+rnd.uniform(-.2,.2)),(30,.88,18),bev=.03,var=.06,grain=0,solid=False,lm=.6)
    for e in(-12,0,12): B('pine',(x+e,.6,z),(2,1.2,18),bev=.05,solid=False,lm=.2)
    sw.collider((x,4,z),(30.4,8,18.4),g=0)
for i,(x,z,h) in enumerate(((20,40,16),(34,42,11),(-74,46,18),(-88,44,13))):
    w=12;[B('birch',(x+e,h/2+.3,z),(.9,h,11),bev=.04,var=.02,grain=1,lm=.7,solid=False) for e in(-w/2+.45,w/2-.45)];[B('birch',(x,y,z),(w-1.8,.9,11),bev=.04,var=.02,grain=0,lm=.6,solid=False) for y in(.9,h*.55,h-.3)];B('birch',(x,h/2+.3,z-5.2),(w-1.8,h-1,.5),bev=.02,var=.02,grain=1,lm=.6,solid=False);sw.collider((x,h/2,z),(w,h+.6,11),g=0)
for i,(x,z) in enumerate(((-22,16),(-14,22))): cyl('paint',(x,6,z),4.4,12,30,col=[BL,YL][i],lm=.5)
heap('dust',-94,-30,BZ+6,BZ+16,lambda x,z:-.05+1.2*max(0,1-math.hypot((x+60)/30,(z-BZ-10)/5)),36,12,edge=0);chips(-94,110,.05,-26,30,150,1.)
ln(-96,2,118,2);ln(118,2,118,58);ln(-96,58,118,58)
for x0,x1,z0,z1 in((-92,-32,-20,-8),(12.5,18,-20,-8),(22.6,29.6,-20,-8),(44.4,54.6,-20,-8),(94.4,109,-19,-8)): chips(x0,x1,TY+.02,z0,z1,max(4,int((x1-x0)*.5)),.7)
pack(sw);J=dict(col=[dict(c=c['c'],h=c['h'],**({'g':c['g']} if 'g' in c else {})) for c in sw.col],lamps=LMP,isl=ISL,joist=JO);json.dump(J,open('assy.json','w'));json.dump(J,open('../game/assy.json','w'));pickle.dump((sw,),open('assy.pkl','wb'));export((sw,),'../game/assy.bin');print(JO)
