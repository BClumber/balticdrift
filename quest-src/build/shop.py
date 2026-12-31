from props import *
import lib,pickle,sys
pts={}
# ================= the room =================
room=zone(Zone('room',2048))
T=90
box('concrete',(0,-1,0),(300,2,200),bev=0,var=0,skip='xXyzZ',lm=1.5,g=0)
def wall(x0,x1,y0,y1,z,n,mat='brick'): box(mat,((x0+x1)/2,(y0+y1)/2,z-n*.5),(x1-x0,y1-y0,1),bev=0,var=0,skip=('xXyYz' if n>0 else 'xXyYZ'),lm=.55,g=0)
def wallx(z0,z1,y0,y1,x,n,mat='brick'): box(mat,(x-n*.5,(y0+y1)/2,(z0+z1)/2),(1,y1-y0,z1-z0),bev=0,var=0,skip=('xyYzZ' if n>0 else 'XyYzZ'),lm=.55,g=0)
W=[(-104,36),(-42,44),(18,44),(78,44)];y0,y1=36,76;cur=-150
for x,w in W:
    wall(cur,x-w/2,0,T,-100,1);wall(x-w/2,x+w/2,0,y0,-100,1);wall(x-w/2,x+w/2,y1,T,-100,1);cur=x+w/2;window(x,y0,w,y1-y0,-100.6)
    for a,b in((x-w/2,-1),(x+w/2,1)): box('plaster',(a,(y0+y1)/2,-102),(.1,y1-y0,4),bev=0,col=CREAM,solid=False,lm=.4)
wall(cur,150,0,T,-100,1);wall(-150,150,0,T,100,-1);wallx(-100,100,0,T,-150,1);wallx(-100,100,0,T,150,-1)
box('pine',(0,T+.5,0),(300,1,200),bev=0,col=0xb09a80,skip='xXYzZ',lm=.35,g=0,grain=0)
for i in range(13): box('pine',(-144+i*24,T-3,0),(2.4,6,200),bev=.1,col=0xa88a68,skip='Y',solid=False,lm=.45,grain=2)
for z in(-34,34): box('oak',(0,T-9,z),(300,7,5),bev=.2,col=0x9a7a58,solid=False,lm=.45)
for x in(-75,75):
    for z in(-34,34):
        if not(x==75 and z==-34): box('oak',(x,(T-12)/2,z),(4.6,T-12,4.6),bev=.3,col=0x9a7a58,grain=1,g=0,lm=.6);box('cast',(x,1,z),(7,2,7),bev=.2,col=0x3a3c40,g=0)
def duct(p,r=3): 
    tube('steel',p,r,20,col=0xb4b8bc,lm=.35,sub=8)
    for a in p: pass
duct([(-90,T-16,-10),(-20,T-16,-10),(30,T-16,-10),(90,T-16,-10),(140,T-16,-10)],3.4);duct([(20,T-17,-10),(20,T-24,-10),(20,T-30,-9)],2);duct([(-35,T-17,-10),(-35,T-20,10),(-35,60,28),(-35,50,34)],2);duct([(92,T-17,-10),(92,T-22,-2),(92,58,2)],2)
for x,z in((-104,14),(-104,-44),(-104,62),(-45,-70),(10,-70),(20,18),(95,30),(-30,66),(110,-60)): lamp((x,60 if z>-60 else 56,z),T-6)
pts['lamps']=[(x,60 if z>-60 else 56,z) for x,z in((-104,14),(-104,-44),(-104,62),(-45,-70),(10,-70),(20,18),(95,30),(-30,66),(110,-60))]
tablesaw((20,0,0));bandsaw((-36,0,34),.5);drillpress((96,0,6));jointer((96,0,-34))
# the old clock against the east wall
def clockbody(x,z):
    box('walnut',(x,3,z),(9,6,20),bev=.4,g=0);box('walnut',(x+.6,25,z),(7,38,15),bev=.3,grain=1,g=0);box('walnut',(x,50,z),(10,14,20),bev=.4,grain=1,g=0);box('walnut',(x,57.6,z),(11,1.4,22),bev=.4,solid=False)
    lathe('plaster',(x-5.1,50,z),[(0,.1),(5.6,.1),(5.8,0)],36,rot(0,0,pi/2),col=0xf3ead2);lathe('brass',(x-5.05,50,z),[(5.6,0),(5.7,.35),(6.2,.4),(6.4,0)],36,rot(0,0,pi/2),col=BRS)
    for i in range(12): a=i*pi/6;box('rubber',(x-5.25,50+4.7*math.cos(a),z+4.7*math.sin(a)),(.06,1.0,.25),rot(0,a),bev=0,col=0x1c1a18,solid=False,lm=.3)
    box('rubber',(x-5.3,51.2,z-1),(.08,3.4,.3),rot(0,-.7),bev=0,col=0x1c1a18,solid=False,lm=.3);box('rubber',(x-5.34,51.8,z+.9),(.08,4.6,.24),rot(0,.45),bev=0,col=0x1c1a18,solid=False,lm=.3)
    box('walnut',(x-3.2,25,z),(.7,30,11),bev=.15,grain=1,solid=False);box('glass',(x-3.6,25,z),(.1,26,8),bev=0,col=0x2a2620,solid=False);cyl('brass',(x-3.75,17,z),2.4,.12,28,rot(0,0,pi/2),col=BRS,solid=False)
clockbody(145,-22)
# stairs up to the attic, south east
for i in range(15): box('oak',(142,1+i*5.6,24+i*4.8),(14,1.2,6),bev=.15,g=0,lm=.6);
for s in(-1,1): box('pine',(142+s*7.4,40,58),(1,7,110),rot(0,-.862),bev=.1,col=0xc8b08c,solid=False,grain=2,lm=.5)
# door, notice board, wall signs
box('pine',(-62,32,99.4),(38,64,1.2),bev=.2,col=0x6c8478,grain=1,solid=False,lm=.6)
for a,b in((-9,46),(9,46),(-9,17),(9,17)): box('pine',(-62+a,b,98.7),(13,22 if b>30 else 20,.6),bev=.3,col=0x7a9486,grain=1,solid=False,lm=.6)
cyl('brass',(-47,31,97.6),1.3,1.6,20,rot(0,pi/2),col=BRS,solid=False);box('pine',(-62,65.5,99),(44,3,2.4),bev=.2,col=CREAM,solid=False)
for a in(-1,1): box('pine',(-62+a*20.5,32,99),(3,64,2.4),bev=.2,col=CREAM,solid=False,grain=1)
box('print',(30,62,99),(80,20,1),bev=.1,uvr=(0,.625,1,.75),solid=False,lm=.7);box('print',(-149,76,0),(1,14,56),bev=.1,uvr=(0,.625,1,.75),solid=False,lm=.6)
# sheet goods leaning on the south wall, drums, bins
for i in range(9): box('ply',(58+i*.2,24,93-i*.75),(58,48,.5),rot(0,.10),bev=.03,var=.1,solid=False,lm=.55)
lib.Z.collider((58,24,92),(58,48,10),g=0)
for i in range(6): box(['pine','walnut','oak'][i%3],(2+i*4.4,36,95-i%2),(3.6,72-i*4,1.1),rot(0,.07,.02*(i%3-1)),bev=.05,grain=1,var=.2,solid=False,lm=.55)
def drum(x,z,r=7,h=21,col=0x35506e):
    lathe('paint',(x,0,z),[(r,0),(r,h*.32),(r*1.035,h*.335),(r,h*.35),(r,h*.65),(r*1.035,h*.665),(r,h*.68),(r,h),(r*.95,h),(r*.94,h-.7),(0,h-.7)],36,col=col,solid=None,lm=.7);lib.Z.collider((x,h/2,z),(r*1.6,h,r*1.6),g=0)
drum(-108,86);drum(-92,88,col=0x8a3a2c);drum(118,-90,6.5,20,0x4a4e52)
box('print',(-20,6,88),(20,12,16),rot(.2),bev=.1,uvr=(.5,.25,1,.5),g=0);box('print',(-24,16,89),(14,8,12),rot(-.15),bev=.1,uvr=(.5,.25,1,.5),g=0)
# sawdust drifted round the machines, scraps on the floor
def drift(cx,cz,r,h,seed):
    q=np.random.default_rng(seed);a=q.random(6)*6.28
    f=lambda x,z:(lambda d,t:h*max(0,1-(d/(r*(1+.18*math.sin(3*t+a[0])+.1*math.sin(5*t+a[1]))))**1.35)-.03+.10*math.sin(x*.9+a[2])*math.sin(z*.8+a[3])*max(0,1-d/r))(math.hypot(x-cx,z-cz),math.atan2(z-cz,x-cx))
    heap('dust',cx-r*1.3,cx+r*1.3,cz-r*1.3,cz+r*1.3,f,42,42,lm=1.2)
drift(20,20,17,3.0,1);drift(-24,44,14,3.6,2);drift(100,18,10,2.2,3);drift(-62,-46,12,2.0,4);drift(120,-20,9,1.4,5);drift(-118,60,8,1.2,6);drift(66,40,9,1.2,7);drift(-80,20,9,1.5,8)
for i in range(70):
    x,z=rnd.random()*250-115,rnd.random()*180-90
    if abs(x-20)<16 and abs(z)<16: continue
    L=1.5+rnd.random()**2*9;box(['pine','oak','walnut','ply'][int(rnd.random()*4)],(x,.28,z),(L,.5,.6+rnd.random()*2),rot(rnd.random()*6.28),bev=.04,var=.2,solid=False,lm=.6)
chips(-110,130,0,-50,90,170,1.5)
tube('rubber',[(24,.3,14),(40,.3,30),(52,.3,46),(30,.3,58),(0,.3,56),(-14,.3,72),(-16,.3,98)],.32,8,col=0xd2622a,lm=.6)
box('pine',(74,11.1,-72),(53.5,.9,9),rot(0,0,-.432),bev=.05,g=0,lm=1.5) # the ramp plank off the bench
# ================= chapter one: the lumber rack =================
rack=zone(Zone('rack',2048))
F=-126.
for z in(72,25,-22,-70):
    for x in(F-.8,-148.5): box('paint',(x,34,z),(1.8,68,1.8),bev=.12,col=ORG,var=.02,g=0,lm=.7)
    for y in(13,29,45,61): box('paint',(-137.5,y-.6,z),(22,1.6,1.4),bev=.1,col=ORG,var=.02,g=0,lm=.6)
    for i in range(14): box('rubber',(F+.12,4+i*4.6,z),(.03,1.2,.6),bev=0,col=0x3a1c10,solid=False,lm=.3)
def deck(z0,z1,y,x1=F+2.6,mat='ply',**k):
    n=max(1,round((z1-z0)/12));L=(z1-z0)/n
    for i in range(n): box(mat,((-149+x1)/2,y-.25,z0+L*(i+.5)),(x1+149,.5,L-.06),bev=.03,var=.12,solid=False,**k)
    lib.Z.collider(((-149+x1)/2,y-.25,(z0+z1)/2),(x1+149,.5,z1-z0))
def pile(z0,z1,y,rows,x1=-129.4,mat='pine',h=None,top=True):
    y2=stack(-148,x1,y,z0,z1,rows,mat,lm=.8,H=h);lib.Z.collider(((-148+x1)/2,(y+y2)/2,(z0+z1)/2),(x1+148,y2-y,z1-z0));return y2
# deck A, y 14
box('oak',(-119,13.5,62),(18,1.0,5.4),bev=.05,grain=0,var=0);pts['start']=[-110,14,62]
deck(49,71,14);deck(20.6,44,14);pile(50,70,14,7,mat='oak');t=pile(28,36.6,14,13,x1=F+1.2,mat='pine',h=11.0)
pts['A']=t
# rules nailed to the end of the pile (faces +z)
ruler((-128.0,17.0,36.9),6,'x');ruler((-129.6,19.4,36.9),5,'x');ruler((-126.9,21.6,36.9),4,'x');ruler((-128.6,23.6,36.9),4,'x')
lib.Z.collider((-136,(14+t)/2,32.2),(21.8,t-14,8.7))
box('oak',(-133,t+.3,24.6),(12,.6,7.6),bev=.04,grain=0,var=.1);lib.Z.collider((-136,t-1,24.4),(20,2,7.0));stack(-146,-127,14,21,28,8,'walnut',lm=.6,H=10.2)
TA=t+.6;pts['TA']=TA
# across the gap on the cord to the paint cans
can((-128.6,14,7.6),4.2,8.2,NAVY);can((-138,14,9),4.2,8.2,RED);can((-128.4,22.2,7.8),0.1,.1,RED) if False else None
deck(-4,13,14)
# hanging clamps, shimmy across them
for z,l in((-1.0,(23.2,)),(-5.0,(24.6,)),(-9.0,(26.2,)),(-13.0,(27.6,))): fclamp(45.2,45.2-l[0]+5,l,z,F+2.6)
box('steel',(F+2.2,45.6,-7),(1.2,1,22),bev=.1,col=0x9a9da1,solid=False)
# deck B, y 30: holes, thin boards that give way
deck(-22,-11,30);pile(-21,-13,30,5,mat='walnut')
pts['crumble']=[[-124.8,30,-24.2],[-126.2,30.3,-28.2],[-125.2,30.6,-32.2]]
deck(-49,-35,30);t2=pile(-48,-41,30,9,x1=F+1.0,mat='oak',h=7.7)
lib.Z.collider((-136,(30+t2)/2,-44.5),(22,t2-30,7.2))
book((-125.4,30.95,-37.6),(4.8,1.9,3.8),G_BOOK,.1);book((-126,32.6,-38.2),(4.4,1.4,3.6),R_BOOK,-.12)
ruler((-126.0,34.6,-40.6),5,'x');pts['t2']=t2
box('oak',(-127,t2+.25,-44.5),(9,.5,7.4),bev=.04,grain=2)
# face of the upright bundle: a proper climb to deck C
for i in range(7): box(['pine','walnut','oak'][i%3],(-129.4+i*.1,40+i*.6,-49.6-i*1.55),(1.4,24+i*1.2,1.45),bev=.05,grain=1,var=.18,solid=False)
lib.Z.collider((-129.6,42,-54),(1.6,26,11))
ruler((-128.2,40.4,-51.4),4.6,'z');ruler((-128.2,42.7,-55.2),4.4,'z');ruler((-128.2,45.0,-52.0),4.6,'z');ruler((-128.2,47.2,-56.4),4.4,'z')
deck(-70,-59.4,50.2,x1=F+4.4);can((-131,50.2,-66),2.6,5,GRN);jar((-126.4,50.2,-68.2),1.4,3.6)
pts['zip0']=[-121.6,54.6,-63];box('oak',(-122.4,52.6,-64.6),(.9,5.4,.9),bev=.06,grain=1);box('oak',(-122.0,55.2,-64),(.8,.8,2.4),bev=.05,grain=2,solid=False)
# dressing: full decks above and below
deck(-70,71,62.4,x1=F+.6,lm=.6);pile(26,68,62.4,8,mat='pine');pile(-18,20,62.4,6,mat='oak');pile(-66,-26,62.4,9,mat='walnut')
deck(14,71,46,x1=F+.4,lm=.6);pile(30,68,46,11,mat='walnut');pile(-20,21,46.4,9,mat='oak');deck(-22,14,46,x1=F+.4,lm=.6);deck(16,71,30,x1=F+.4,lm=.6);pile(28,68,30,10,mat='oak');deck(-3,16,30,x1=F-1.5,lm=.6);pile(-2,15,30,7,x1=-131,mat='pine')
stack(-148,-128,.6,28,68,9,'pine',lm=.6);stack(-148,-128,.6,-18,21,9,'oak',lm=.6);stack(-148,-128,.6,-66,-26,8,'walnut',lm=.6)
heap('dust',F-10,F+2.4,50,70,lambda x,z:14+.5*max(0,1-abs(z-60)/9)*max(0,1-abs(x+133)/7)-.02,16,16) if False else None
# ================= chapter two: the bench =================
bench=zone(Zone('bench',2048))
B=22.
for i in range(5): box('oak',(-10,B-1.2,-88+i*8),(120,2.4,7.94),bev=.07,grain=0,var=.12,col=0xf2dcc0,solid=False,lm=1.15)
lib.Z.collider((-10,B-1.2,-72),(120,2.4,40))
for x in(-62,-10,42):
    for z in(-88,-56): box('oak',(x,(B-2.4)/2,z),(5,B-2.4,5),bev=.15,grain=1,g=0,lm=.4)
box('oak',(-10,8,-72),(112,1.4,34),bev=.1,grain=0,g=0,lm=.35);box('oak',(-10,B-4.4,-54),(110,4,1.6),bev=.1,grain=0,g=0,lm=.4)
for i in range(4): can((-40+i*9,8.7,-66),3.4,7,[RED,NAVY,GRN,CREAM][i])
heap('dust',-70,50,-92,-52,lambda x,z:B-.04+.32*max(0,math.sin(x*.13+1)*math.sin(z*.21+x*.05)-.45)+.9*max(0,1-math.hypot(x+48,z+84)/7)+1.1*max(0,1-math.hypot(x-30,(z+62)*1.3)/8),120,44,lm=.8,edge=B)
chips(-68,48,B,-90,-54,120,.9)
# landing pad of books, glue, jars
book((-63,B+.9,-74),(8,1.8,6),R_BOOK,.15);bottle((-66,B,-85));bottle((-61,B,-88),2.2,7.4);jar((-55,B,-88));jar((-51,B,-86.4),1.5,3.6);pencil((-57,B+.23,-66),(-49,B+.23,-63.5));pencil((-55,B+.23,-60),(-50.4,B+.23,-57),col=RED)
tape((-54,B,-79),.6)
# arena cover: planes, offcuts, sanding blocks
plane((-40,B,-62),.35);plane((-36,B,-84),-.5)
for c,s,m,y in(((-45,1.1,-73),(2.4,2.2,4.4),'walnut',.3),((-33,1.3,-73),(2.2,2.6,3.4),'pine',-.4),((-26,.9,-61),(5,1.8,2),'oak',.8),((-29,.8,-88),(4,1.6,3),'ply',.1)): box(m,(c[0],B+c[1],c[2]),s,rot(y),bev=.06,var=.15)
box('print',(-47.6,B+.65,-59),(3.4,1.3,2.0),rot(-.5),bev=.06,uvr=(.5,0,.75,.25));chisel((-43,B+.5,-55.6),rot(.4,0,pi/2));chisel((-24,B+.5,-83),rot(-.9,0,pi/2),hc='oak')
# machinist's chest: full width wall to climb
cx,cw,cz0,cz1=-13.,10.,-91.,-53.
box('walnut',(cx,B+4.6,-72),(cw,9.2,38),bev=.12,grain=2,var=.04,solid=False);lib.Z.collider((cx,B+4.6,-72),(cw,9.2,38))
for r in range(4):
    for i in range(4):
        z=-87.0+i*10;y=B+1.35+r*2.2;o=.35
        if (r,i)==(1,1): o=2.2
        if (r,i)==(2,2): o=1.7
        if (r,i)==(3,1): o=1.5
        box('oak',(cx-cw/2-o/2+.2,y,z),(o+.4,1.95,9.2),bev=.09,grain=2,var=.08,col=0xffe6c4,g=1);cyl('brass',(cx-cw/2-o-.35,y,z),.42,.5,14,rot(0,0,pi/2),col=BRS,solid=False);cyl('brass',(cx-cw/2-o-.1,y,z),.62,.12,14,rot(0,0,pi/2),col=BRS,solid=False)
for z in(cz0+.4,cz1-.4):
    for y in(B+.6,B+8.6): box('brass',(cx-cw/2-.02,y,z),(.3,1.2,1.2),bev=.05,col=BRS,solid=False)
pts['chestTop']=B+9.2;pts['block']=[-24.5,B+1.1,-71.5];pts['page']=[-12,B+9.2,-80]
book((-11,B+10.0,-62),(5,1.6,4),G_BOOK,.5);jar((-14.6,B+9.2,-88),1.6,4)
# the vault: a dovetailed birch box, front faces the hero (-x)
vx,vz=10.,-72.
for z in(vz-9,vz+9): box('ply',(vx+8,B+5,z),(16,10,.9),bev=.04)
box('ply',(vx+8,B+10.4,vz),(17,.9,19),bev=.05)
for i in range(5):
    for z in(vz-9,vz+9): box('walnut',(vx-.02,B+1+i*2,z),(.5,1.0,1.1),bev=.03,solid=False)
pts['vault']=[vx,B,vz];pts['dials']=[[vx-.6,B+3.0,vz-5],[vx-.6,B+3.0,vz],[vx-.6,B+3.0,vz+5]]
for z in(-85.5,-58.5): stack(vx-2,vx+12,B,z-4,z+4,4,'oak',lm=.7);lib.Z.collider((vx+5,B+4,z),(16,8,9))
# east end: vise and the run-out to the ramp
box('cast',(44,B+2,-86),(5,4,8),bev=.3,col=0x2f4f7a,g=0);box('cast',(38,B+2.6,-86),(2,5,8),bev=.3,col=0x2f4f7a,g=0);rod('steel',(30,B+2,-86),(44,B+2,-86),.7,14,col=0xc9ccd0);rod('steel',(30.5,B-1,-86),(30.5,B+5,-86),.28,8,col=0xc9ccd0,caps=True);bottle((33,B,-88));plane((40,B,-58),0)
# wall above the bench: pegboard and tools
for x in(-73,-12,48): 
    box('paint',(x,34,-99),(14,40,.4),bev=.05,col=0xe4d6b4,solid=False,lm=.5) if x!=48 else None
for i in range(5): chisel((-15+i*1.9,44-i*.5,-98.2),L=7.5,hc=['walnut','oak'][i%2],w=.4+i*.2)
for i,(x,y) in enumerate(((-76,46),(-70,40))):
    prism('steel',(x,y,-98.5),[(-6,-1.2),(6,-2.4),(6,2.2),(-6,.2)],.1,col=0xc9ccd0);prism('oak',(x+7.2,y-.3,-98.4),[(-1.4,-2.2),(1.4,-1.8),(1.5,2),(-1.2,2.4)],.8,smooth=60)
if __name__=='__main__':
    for z in(room,rack,bench): pack(z)
    json.dump(dict(pts=pts,col={z.name:z.col for z in(room,rack,bench)}),open('shop.json','w'));pickle.dump((room,rack,bench),open('shop.pkl','wb'));print({k:v for k,v in pts.items() if k!='lamps'});export((room,rack,bench),'../game/shop.bin')
