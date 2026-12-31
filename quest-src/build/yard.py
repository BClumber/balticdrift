# The lumber yard between the old shop and the big one, on a bright morning after snow
from props import *
import wing
from wing import P,S,AL,DK,YL,GY
from props import *
import lib,pickle,json,lane
from scipy.spatial import cKDTree
from scipy import ndimage as nd
rnd=np.random.default_rng(12);lib.rnd=rnd;pi=math.pi
LANE=[(-131,62),(-108,62),(-86,56),(-76,34),(-88,8),(-112,-12),(-116,-42),(-94,-68),(-62,-72),(-40,-54),(-44,-26),(-52,2),(-46,34),(-26,62),(6,70),(30,54),(28,26),(10,2),(-4,-26),(4,-58),(30,-74),(56,-62),(62,-34),(56,-4),(66,26),(92,42),(116,28),(114,0),(108,-24),(120,-42),(139,-44)]
W=0xf3f7ff
def sp():
    c=lane.spline(LANE);return np.asarray(c)[:,:2]
if __name__=='__main__':
    LN=sp();T=cKDTree(LN);z=zone(Zone('yard',2048));print('road length',np.linalg.norm(np.diff(LN,axis=0),axis=1).sum())
    packs=[]
    def solidrect(x,zz,hx,hz): z.collider((x,10,zz),(hx*2,20,hz*2),g=0)
    # asphalt under it all, snow heaped to each side of the plowed lane
    for i in range(10):
        for j in range(7): box('concrete',(-135+i*30,-.5,-86+j*28.7),(30,1,28.7),bev=0,col=0x6d727a,var=.05,solid=False,skip='xXyzZ',lm=.8)
    n1,n2,n3=[rnd.random((24,24)) for _ in range(3)]
    def noise(x,zz,k,a): 
        u=(x*k)%24;v=(zz*k)%24;i=int(u);j=int(v);f=u-i;g=v-j;f=f*f*(3-2*f);g=g*g*(3-2*g);q=lambda a_,b_:a[a_%24,b_%24];return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g
    def snow(x,zz):
        d=T.query((x,zz))[0]+noise(x,zz,.22,n3)*2.2-1.1;b=max(0,min(1,(d-6.3)/2.4));b=b*b*(3-2*b);berm=math.exp(-((d-9.6)/1.7)**2)*.75
        return -.35+b*(.75+berm+noise(x,zz,.08,n1)*.5+noise(x,zz,.31,n2)*.18)
    for i in range(10):
        for j in range(7): heap('plaster',-150+i*30,-120+i*30,-100.4+j*28.7,-71.7+j*28.7,snow,30,29,col=W,lm=1.0,edge=-9 if False else -.02)
    cap=lambda c,s,R=I3,h=.8: box('plaster',np.asarray(c)+[0,h/2,0],(s[0]+.3,h,s[1]+.3),R,bev=min(.35,h*.45),col=W,var=.02,solid=False,lm=.7)
    # west: the old brick shop, its dock door open. east: the big shop
    for a,b in((-100,40),(84,100)): box('brick',(-151.5,30,(a+b)/2),(3,60,b-a),bev=0,solid=False,lm=.6)
    box('brick',(-151.5,48,62),(3,24,44),bev=0,solid=False,lm=.6)
    for e in(-1,1): box('pine',(-150,18,62+e*21),(3,36,2.4),bev=.15,col=0x3e5c50,solid=False,grain=1)
    box('pine',(-150,36.6,62),(3.4,2.6,46),bev=.15,col=0x3e5c50,solid=False);box('concrete',(-153,18,62),(1,36,44),col=0x1c1512,bev=0,solid=False,lm=.3)
    for zz in(-78,-44,-10): 
        box('pine',(-149.8,34,zz),(1.6,26,20),bev=.15,col=CREAM,solid=False,grain=1);P((-148.9,34,zz),(.3,23,17),0x2a3e4c,bev=0,solid=False,lm=.4)
        for q in(-1,0,1): box('pine',(-148.7,34,zz+q*5.6),(.5,23,.6),bev=0,col=CREAM,solid=False,lm=.3,grain=1)
        cap((-149.2,20.6,zz),(4,21))
    box('pine',(-148.6,54,62),(1,9,54),bev=.15,col=0x3e5c50,solid=False)
    for i in range(20): 
        zz=-95+i*10
        if not(-68<zz<-18): S((151.5,30,zz),(3,60,9.9),col=[0xc8d0d6,0xbcc5cc][i%2],bev=.2,solid=False,lm=.5)
        else: S((151.5,48,zz),(3,24,9.9),col=[0xc8d0d6,0xbcc5cc][i%2],bev=.2,solid=False,lm=.5)
    for e in(-1,1): P((149.4,18,-44+e*24),(2.6,36,3),YL,bev=.2,solid=False);cyl('paint',(143,6,-44+e*18),1.6,12,20,col=YL,solid=False);cyl('plaster',(143,12.4,-44+e*18),1.7,.9,18,col=W,bev=.35,solid=False,lm=.4)
    P((149.4,37.4,-44),(2.6,3,51),YL,bev=.2,solid=False);P((154,18,-44),(1,36,48),0xffe9c4,bev=0,solid=False,lm=.3);P((148.8,49,-44),(1,11,62),0x1f5f8f,bev=.2,solid=False)
    for q in range(5): box('emis',(152.6,34-q*.1,-62+q*9),(1.4,.4,6),col=0xfff0d8,bev=0,solid=False,lm=.1)
    # board fence north and south, snow along the top
    for zz,s in((-100.8,1),(100.8,-1)):
        for i in range(38): h=44+float(rnd.uniform(-1.4,1.4));x=-146+i*7.9;box('pine',(x,h/2,zz),(7.6,h,1),bev=.08,col=0x9a8264,var=.18,grain=1,solid=False,lm=.5);box('plaster',(x,h+.4,zz),(7.7,.9,1.5),bev=.3,col=W,solid=False,lm=.2)
        for y in(9,34): box('pine',(0,y,zz+s*1),(300,3,1.2),bev=.08,col=0x8a7254,solid=False,lm=.4)
    S_=[]
    def ok(x,zz,hx,hz,m,gap=5.2):
        g=np.array([(x+a*hx,zz+b*hz) for a in np.linspace(-1,1,7) for b in np.linspace(-1,1,7)])
        if T.query(g)[0].min()<m or abs(x)+hx>143 or abs(zz)+hz>96: return 0
        return all(abs(x-a)>hx+c+gap or abs(zz-b)>hz+d+gap for a,b,c,d in S_)
    # lumber packs on bearers, layers parted by stickers, strapped, snow on top
    def pack_(x,zz,L,Wd,n,mat,al):
        Rr=rot(0 if al else pi/2);y=2.2;V=lambda a,b,c:np.array([x,0,zz])+Rr@np.array([a,b,c])
        for e in(-.38,0,.38): box('pine',V(e*L,1.1,0),(2.6,2.2,Wd+1),Rr,bev=.1,col=0x8a7254,solid=False,lm=.5)
        for k in range(n):
            m=max(2,round(Wd/3.6));w=Wd/m
            for q in range(m): box(mat,V(float(rnd.uniform(-.5,.5)),y+.9,(q-(m-1)/2)*w),(L,1.8,w-.12),Rr,bev=.06,var=.2,solid=False,lm=.6)
            y+=1.8
            if k<n-1:
                for e in(-.42,-.14,.14,.42): box('pine',V(e*L,y+.25,0),(.9,.5,Wd),Rr,bev=0,solid=False,lm=.15)
                y+=.5
        for e in(-.27,.27):
            P(V(e*L,y+.08,0),(.9,.16,Wd+.3),0x2f6fae,Rr,bev=0,solid=False,lm=.3)
            for s in(-1,1): P(V(e*L,(y+2)/2,s*(Wd/2+.12)),(.9,y-2,.16),0x2f6fae,Rr,bev=0,solid=False,lm=.3)
        box('plaster',V(0,y+.8,0),(L+.6,1.6,Wd+.5),Rr,bev=.7,col=W,var=.02,solid=False,lm=.8)
        for s in(-1,1): 
            hx,hz=(L/2,Wd/2) if al else (Wd/2,L/2)
        S_.append((x,zz,hx,hz));solidrect(x,zz,hx+.3,hz+.3)
    mats=['pine','oak','walnut','birch','pine','oak'];c=0
    for t in range(6000):
        al=rnd.random()<.5;L=float(rnd.uniform(24,42));Wd=float(rnd.uniform(11,16));x,zz=float(rnd.uniform(-140,140)),float(rnd.uniform(-94,94));hx,hz=(L/2,Wd/2) if al else(Wd/2,L/2)
        if ok(x,zz,hx,hz,11.5): pack_(x,zz,L,Wd,int(rnd.integers(4,10)),mats[c%6],al);c+=1
        if c>=24: break
    print(c,'packs')
    c=0
    for t in range(6000): # the small stuff: pails, blocks, logs, pallets, a snowman
        k=c%6;x,zz=float(rnd.uniform(-140,140)),float(rnd.uniform(-94,94));r=[4.6,4.2,3.6,8.5,5.4,3.6][k]
        if not ok(x,zz,r,r,9.6,3): continue
        yw=float(rnd.uniform(0,3));R=rot(yw)
        if k==0: can(np.array([x,0,zz]),3.6,8.4,[RED,NAVY,GRN][c%3]);cyl('plaster',(x,8.9,zz),3.5,1,24,col=W,bev=.4,solid=False,lm=.5);h=3.6
        elif k==1:
            for q in(0,1): box('concrete',(x,2.2+q*4.4,zz),(8,4.3,4.2),rot(yw+q*.3),bev=.15,col=0xb8b8b4,solid=False)
            cap((x,8.7,zz),(8,4.2),rot(yw+.3));h=3.6
        elif k==2: cyl('oak',(x,4,zz),3.3,8,22,rot(yw),bev=.2);cyl('plaster',(x,8.4,zz),3.3,1,22,col=W,bev=.4,solid=False,lm=.5);h=3.3
        elif k==3:
            for lay in range(2):
                y0=lay*4.2
                for q in(-1,0,1): box('pine',np.array([x,y0+1.5,zz])+R@np.array([q*7,0,0]),(1.4,2.4,14),R,bev=.05,col=0xa08a68,solid=False,lm=.4)
                for q in range(5): box('pine',np.array([x,y0+3.1,zz])+R@np.array([0,0,(q-2)*3.1]),(15.6,.7,2.5),R,bev=.05,col=0xb09a76,var=.15,solid=False,lm=.6)
            cap(np.array([x,7.7,zz]),(15.6,15),R,.9);h=8
        elif k==4:
            for rr,y in((4.6,3.6),(3.3,9.4),(2.3,13.8)): lathe('plaster',(x,y,zz),[(0,-rr)]+[(rr*math.cos(a),rr*math.sin(a)) for a in np.linspace(-1.35,1.35,9)]+[(0,rr)],22,col=W,lm=.6,wood=False)
            D=rot(yw)@np.array([0,0,1]);q=np.array([x,13.8,zz]);rod('paint',q+D*2.1,q+D*4.6,.32,8,col=0xe0701e,lm=.2)
            for e in(-1,1): s=q+rot(yw)@np.array([e*.8,.6,2.1]);cyl('rubber',s,.28,.4,10,rot(yw,pi/2),col=0x111111,solid=False,lm=.1);rod('oak',np.array([x,10,zz])+rot(yw)@np.array([e*3,0,0]),np.array([x,13,zz])+rot(yw)@np.array([e*8,0,1]),.22,6,lm=.2)
            lathe('rubber',(x,15.6,zz),[(3,0),(3,.4),(2,.45),(1.9,3.2),(0,3.2)],22,col=0x1b1b1f,wood=False,lm=.3);h=4.6
        else: drumh=9;lathe('paint',(x,0,zz),[(3.4,0),(3.4,3),(3.6,3.1),(3.4,3.2),(3.4,6),(3.6,6.1),(3.4,6.2),(3.4,9),(0,9)],26,col=[0x35506e,0x8a3a2c][c%2],lm=.6,wood=False);cyl('plaster',(x,9.4,zz),3.3,.9,22,col=W,bev=.35,solid=False,lm=.5);h=3.5
        S_.append((x,zz,r,r));solidrect(x,zz,h,h);c+=1
        if c>=34: break
    print(c,'small')
    # yard lights on poles
    for x,zz in((-140,-90),(-30,-92),(140,90),(-140,92)): rod('steel',(x,0,zz),(x,66,zz),.9,12,col=GY,lm=.4);P((x,66,zz),(7,1.4,4),DK,bev=.2,solid=False,lm=.3)
    pack(z)
    # where a little van can go
    H_=np.zeros((400,600));So=np.zeros((400,600),bool);gx=(np.arange(600)+.5)/2-150;gz=(np.arange(400)+.5)/2-100
    for j in range(0,400): H_[j]=[max(0,snow(x,gz[j])) for x in gx]
    for x,zz,hx,hz in S_:
        So|=(np.abs(gx[None]-x)<hx+.2)&(np.abs(gz[:,None]-zz)<hz+.2)
    So[:6]=So[-6:]=1;So[:,:8]=1;dk=np.abs(gz+44)<17;So[:,-18:]=1;So[dk,-60:-6]=0
    free=nd.distance_transform_edt(~So)*.5;lab,_=nd.label(free>2.2);i=lab[int((62+100)*2),int((-120+150)*2)];okk=nd.binary_dilation(lab==i,iterations=4);So|=~okk
    q=free[((LN[:,1]+100)*2).astype(int).clip(0,399),((LN[:,0]+150)*2).astype(int).clip(0,599)];print('lane clearance',q[12:-25].min(),'open',okk.mean())
    open('../game/yfloor.bin','wb').write(np.where(So,255,np.clip(H_*80,0,250)).astype(np.uint8).tobytes())
    J=dict(lane=LANE,col=[dict(c=c['c'],h=c['h']) for c in z.col],men=[]);json.dump(J,open('../game/yard.json','w'));json.dump(J,open('yard.json','w'));pickle.dump((z,),open('yard.pkl','wb'));export((z,),'../game/yard.bin')
