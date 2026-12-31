# the mill and finishing hall: six-head moulder, spray booth, bag-house dust collector, vacuum veneer press
import wing
from wing import *
import lib,pickle,json
rnd=np.random.default_rng(31);lib.rnd=rnd
mill=zone(Zone('mill',2048));X0,X1,Z0,Z1,H=-90,90,-56,56,60
FLR=0xa7adb1
for i in range(4):
    for j in range(3): P((X0+22.5+i*45,-.5,Z0+18.7+j*37.3),(44.8,1,37.1),FLR,bev=.06,lm=.8,var=.04,solid=False,skip='xXyzZ')
mill.collider((0,-.5,0),(182,1,114),g=0)
for z,s in((Z0-1,1),(Z1+1,-1)):
    for i in range(4): B('plaster',(X0+22.5+i*45,H/2+5,z),(45,H-10,2),bev=0,col=W_,var=.01,lm=.45,solid=False);P((X0+22.5+i*45,5,z+s*.1),(45,10,2),0x2f6b4a,bev=0,lm=.5,solid=False);S((X0+22.5+i*45,10.3,z+s*.3),(45,.5,2),bev=.05,lm=.4,solid=False)
    mill.collider((0,H/2,z),(182,H,2),g=0)
for x,s in((X0-1,1),(X1+1,-1)):
    for i in range(3): B('plaster',(x,H/2+5,Z0+18.7+i*37.3),(2,H-10,37.3),bev=0,col=W_,var=.01,lm=.45,solid=False);P((x+s*.1,5,Z0+18.7+i*37.3),(2,10,37.3),0x2f6b4a,bev=0,lm=.5,solid=False);S((x+s*.3,10.3,Z0+18.7+i*37.3),(2,.5,37.3),bev=.05,lm=.4,solid=False)
    mill.collider((x,H/2,0),(2,H,114),g=0)
for i in range(23): P((X0+4+i*7.9,H+1.2+(i%2)*.7,0),(7.9,.5,114),0xc9ced2,bev=.05,lm=.28,solid=False,skip='Y')
for i in range(5):
    x=X0+18+i*36
    for y in(H-6.5,H-.6): S((x,y,0),(1.1,1.,112),col=0x9aa1a7,bev=.08,lm=.35,solid=False)
    for k in range(14):
        z=Z0+4+k*7.9;rod('steel',(x,H-6.2,z),(x,H-.8,z+3.95),.24,6,col=0x9aa1a7,lm=.2);rod('steel',(x,H-.8,z+3.95),(x,H-6.2,z+7.9),.24,6,col=0x9aa1a7,lm=.2)
    for z in(Z0+1.2,Z1-1.2): P((x,(H-6)/2,z),(2.6,H-6,2),0x9aa1a7,bev=.1,lm=.5)
LM=[]
for x in(-60,-20,20,60):
    for z in(-32,2,34): 
        LM.append((x,52,z));P((x,52.6,z),(24,.8,5),0xf4f6f6,bev=.1,lm=.3,solid=False)
        for e in(-10,10): rod('steel',(x+e,53,z),(x+e,H,z),.08,5,lm=.1)
# ---- the moulder: infeed table, feed beam with drive wheels, six spindles, hood with windows, outfeed
MX,MZ=-14,-30;GN=0x2f6b4a;rect(MX-66,MZ-15,MX+66,MZ+15)
P((MX,8,MZ),(112,16,20),GN,bev=.5,lm=.7);P((MX,2,MZ),(108,3,17),DK,bev=.2,lm=.5);S((MX,17.4,MZ),(118,2.8,16),bev=.12,lm=.8);mill.collider((MX,18.75,MZ),(118,.5,16))
S((MX,20.6,MZ-7.2),(118,3.6,1.2),bev=.1,lm=.6)
P((MX,38,MZ-5),(106,16,12),GN,bev=.6,lm=.7);P((MX,31.4,MZ+1.6),(106,3,1.6),0xe8ecec,bev=.2,lm=.5)
for i in range(6):
    x=MX-42+i*16.8;P((x,39,MZ+1.1),(13,11,.4),0x16201c,bev=.2,solid=False,lm=.5);P((x,39,MZ+1.36),(11.6,9.6,.1),0x3f6a62,bev=0,solid=False,lm=.4);P((x,46.4,MZ+1.3),(3.4,2,.3),YL,bev=.05,solid=False,lm=.3);S((x+5.6,36,MZ+1.7),(.4,2.4,.6),bev=.1,col=AL,solid=False,lm=.2)
    P((x,10,MZ+10.1),(13.6,9,.3),0x37795a,bev=.15,solid=False,lm=.6);cyl('steel',(x-4,12,MZ+10.6),1.6,.7,30,rot(0,pi/2),col=AL,solid=False,lm=.4);rod('steel',(x-4,13.1,MZ+10.9),(x-4,13.1,MZ+12),.25,8,lm=.2);P((x+2,12.4,MZ+10.4),(3.6,1.8,.4),DK,bev=.1,solid=False,lm=.2)
    for k in range(3): P((x+1+k*1.1,12.5,MZ+10.63),(.8,1.1,.06),0xf4f1e6,bev=0,solid=False,lm=.15)
    tube('steel',[(x,46,MZ-8),(x,49,MZ-10),(x,51,MZ-15)],2.0,16,col=0xc4c9cd,lm=.5)
duct((-86,51,MZ-16),(52,51,MZ-16),3.0)
for i in range(16): cyl('rubber',(MX-50+i*6.7,30.0,MZ-3.6),1.5,1.8,20,rot(0,pi/2),col=0x25282c,solid=False,lm=.2);cyl('steel',(MX-50+i*6.7,30.0,MZ-2.6),.6,.5,14,rot(0,pi/2),col=AL,solid=False,lm=.12)
P((MX-52,33.4,MZ+6),(6,13,6),0xdfe3e5,bev=.3,solid=False);screen((MX-52,36,MZ+9.4),5.6,5);estop((MX-52,30.4,MZ+9.1),rot(0,pi/2));tower((MX+50,46,MZ-4))
for s in(-1,1):
    for i in range(6): cyl('steel',(MX+s*(61+i*2.2),18.2,MZ),.7,15,16,rot(0,pi/2),col=AL,solid=False,lm=.3)
    for z in(-7,7): P((MX+s*67,9,MZ+z),(1.4,17,1.4),GY,bev=.1);S((MX+s*67,17.4,MZ+z),(14,1,.8),bev=.05,col=GY,solid=False)
# cutter wall: a rack where the profile knives hang
P((MX+4,19,Z0+1.2),(64,26,1),0xdfe3e5,bev=.1,lm=.7)
# ---- spray booth on the right front: filter wall, clean white box, lights
SX,SZ=48,32;rect(SX-30,SZ-20,SX+30,SZ+20,OR_)
P((SX,.25,SZ),(56,.5,36),0xf1f2ee,bev=.05,lm=.8,var=.01);P((SX-28.4,19,SZ),(1.2,38,36),0xf4f5f2,bev=.1,lm=.6);P((SX+28.4,19,SZ),(1.2,38,36),0xf4f5f2,bev=.1,lm=.6);P((SX,38.6,SZ),(58,1.2,37),0xf4f5f2,bev=.1,lm=.4,solid=False)
P((SX,3,SZ+18.4),(56,5,1.6),0xdfe3e5,bev=.1);P((SX,36,SZ+18.4),(56,4,1.6),0xdfe3e5,bev=.1,solid=False)
for i in range(9):
    for j in range(5): B('plaster',(SX-24.6+i*6.15,8.4+j*5.7,SZ+18.8),(5.7,5.3,1.2),bev=.25,col=[0xeef0e6,0xe6dcc2,0xf0efe8][(i*3+j)%3],var=.05,solid=False,lm=.4)
    S((SX-27.7+i*6.15,19.8,SZ+18.1),(.4,28.6,.4),bev=.04,solid=False,lm=.3)
mill.collider((SX,19,SZ+18.6),(56,38,2),g=0)
for s in(-1,1): P((SX+s*27.5,24,SZ-4),(.5,20,3),0xfdfdf8,bev=.1,solid=False,lm=.4);S((SX+s*27.4,24,SZ-4),(.4,21,4),bev=.05,solid=False,lm=.3)
cyl('paint',(SX,1.6,SZ+2),9,2.2,40,col=DK,solid=False);cyl('steel',(SX,2.8,SZ+2),8.6,.5,40,col=0xb5bcc2,solid=True)
# paint kitchen: shelves of cans, mixing pots, scale
for y in(10,18,26,34):
    S((84,y,14),(9,.7,34),bev=.05,col=GY)
    for k in range(8): can((84,y+.4,-.4+k*4.1),1.7,4.6,[0x8a4a22,0xd9a65c,0x5a2f1c,0xb5722f,0x2d2420,0xe6d3a8,RD,BL][(k*3+int(y))%8])
for z in(-3,31): P((84,18,z),(9,36,1),GY,bev=.1)
# ---- bag-house dust collector on the left: hopper, drums, cloth bags above and below, blower
DX,DZ=-70,28;rect(DX-17,DZ-22,DX+17,DZ+22)
P((DX,27,DZ),(26,7,36),BL,bev=.4,lm=.7)
for i in range(2):
    for j in range(3):
        x=DX-6.4+i*12.8;z=DZ-12+j*12;lathe('plaster',(x,31,z),[(5,0),(5.5,1.2),(5.2,5),(5.5,9),(5.2,13),(5.3,15.5),(3.6,17.6),(0,18)],30,col=0xe6dcc0,var=.04,lm=.6);lathe('steel',(x,30.6,z),[(5.2,0),(5.8,.1),(5.8,1.1),(5.2,1.2)],30,col=AL,lm=.3)
        lathe('plaster',(x,2.4,z),[(0,0),(4.8,.4),(5.6,3),(5.3,9),(5.6,15),(5.0,20.6)],30,col=0xd8c9a0,var=.04,lm=.6,solid=True);lathe('steel',(x,22.6,z),[(5.1,0),(5.7,.1),(5.7,1.1),(5.1,1.2)],30,col=AL,lm=.3);cyl('paint',(x,1.2,z),5.4,2.4,28,col=DK,solid=False,lm=.4)
for x in(-11.6,11.6):
    for z in(-16.4,16.4): P((DX+x,12,DZ+z),(1.6,24,1.6),BL,bev=.1)
lathe('paint',(DX,30,DZ-24),[(0,-3.4),(7.4,-3.4),(7.8,-3),(7.8,3),(7.4,3.4),(0,3.4)],36,rot(0,pi/2),col=0x3a4046,solid=False);cyl('steel',(DX,30,DZ-28.6),3,4,24,rot(0,pi/2),col=GY,solid=False);tube('steel',[(DX,37,DZ-24),(DX,46,DZ-26),(DX,51,MZ-15)],3,20,col=0xc4c9cd)
# ---- vacuum veneer press: table with a clear bag frame, pump, clamps
VX,VZ=-22,30;rect(VX-25,VZ-15,VX+25,VZ+15)
P((VX,7,VZ),(44,1.4,24),GY,bev=.2);P((VX,15,VZ),(48,1.6,28),0xdfe3e5,bev=.2);B('birch',(VX,16.2,VZ),(46,.9,26),bev=.05,col=MDF,grain=0)
for x in(-20,20):
    for z in(-10,10): P((VX+x,7.4,VZ+z),(2,14.6,2),GY,bev=.1)
for x in(-23.4,23.4): S((VX+x,17.4,VZ),(1.4,1.4,28),bev=.1,col=AL)
for z in(-13.4,13.4): S((VX,17.4,VZ+z),(48,1.4,1.4),bev=.1,col=AL)
for i in range(9):
    for z in(-14.4,14.4): P((VX-21+i*5.2,17.6,VZ+z),(1.2,1.8,1.),OR_,bev=.1,solid=False,lm=.2)
cyl('paint',(VX+31,4,VZ-6),3,8,26,col=RD,solid=True);tube('rubber',[(VX+31,8,VZ-6),(VX+30,16,VZ-6),(VX+24,18,VZ-5)],.7,10,col=BLK)
# lumber cart, moulding stock, broom corner, windows of light
for i in range(9): B(['oak','walnut','pine'][i%3],(-20+rnd.uniform(-2,2),2.6+i//3*2.1,50+(i%3)*1.9-2),(60,1.9,1.7),bev=.05,grain=0,var=.12)
for x in(-44,-20,4): P((x,.8,50),(2,1.6,8),DK,bev=.1)
for i in range(7): tube('steel',[(20+i*3.4,1,-53),(20.4+i*3.4,24+i*1.3,-54.4)],.5,8,col=0xb98a5a)
chips(-70,60,.05,-14,2,120,.9);chips(-90,-54,.05,8,50,60,.8)
heap('dust',-84,-56,8,48,lambda x,z:-.05+1.2*max(0,1-math.hypot((x+76)/6,(z-16)/5))+.9*max(0,1-math.hypot((x+63)/5,(z-42)/5)),30,30,edge=.0)
if __name__=='__main__':
    pack(mill);json.dump(dict(col=mill.col,lamps=LM),open('mill.json','w'),separators=(',',':'));pickle.dump((mill,),open('mill.pkl','wb'));export((mill,),'../game/mill.bin');print(len(mill.col),'bodies')
