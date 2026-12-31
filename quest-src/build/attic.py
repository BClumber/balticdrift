from props import *
import lib,pickle
rnd=np.random.default_rng(5);lib.rnd=rnd
LEN=960
def cx(s): return 20*math.sin(s/90)+8*math.sin(s/37)
KICK=[(130,11,3.2,0,9),(236,12,3.8,-4,8),(352,12,4.2,5,9),(470,14,4.8,0,10),(585,12,4.0,-5,8),(690,14,5.2,3,10),(800,14,5.0,0,11)]
def base(s): return -.25*s-2.6*math.sin(s/52)
def surf(s,d):
    y=base(s)+.0085*d*d+.35*math.sin(s*.31+d*.12)*math.sin(d*.23+s*.05)
    for k,l,h,c,w in KICK:
        if k-l<s<=k+2.2:
            q=max(0,1-max(0,abs(d-c)-w*.55)/(w*.45));t=(s-(k-l))/l
            y+=h*q*(t*t*(3-2*t)*.5+t*.5 if t<=1 else max(0,1-(s-k)/2.2))
    return y
if __name__=='__main__':
    at=zone(Zone('attic',2048))
    # dust, in strips so the lightmap packs
    for a in range(0,LEN,48):
        S=np.linspace(a,a+48,72);D=np.linspace(-37,37,46);X=np.zeros((72,46,3))
        for i,s in enumerate(S):
            c=cx(s)
            for j,d in enumerate(D): X[i,j]=(c+d,surf(s,d),-s)
        e=.05
        N=np.zeros_like(X)
        for i,s in enumerate(S):
            for j,d in enumerate(D):
                g=(surf(s+e,d)-surf(s-e,d))/(2*e);h=(surf(s,d+e)-surf(s,d-e))/(2*e);k=(cx(s+e)-cx(s-e))/(2*e);v=np.cross(np.array([1,h,0]),np.array([k,g,-1]));v=-v if v[1]<0 else v;N[i,j]=v/np.linalg.norm(v)
        P=X.reshape(-1,3);F=[]
        for i in range(71):
            for j in range(45): q=i*46+j;F+=[(q,q+1,q+46),(q+1,q+47,q+46)]
        ch=at.chart(74,48,1.3);ST=np.stack([(D[None,:]+37).repeat(72,0).ravel(),(S[:,None]-a).repeat(46,1).ravel()],1);at.emit('dust',P,N.reshape(-1,3),np.stack([ST[:,0]/9,(ST[:,1]+a)/9],1),tint(0xfff6e6),ch,ST,F)
    BAY=32
    def put(f,s,*a,**k): pass
    for i in range(-1,LEN//BAY+2):
        s=i*BAY;c=cx(s);y=base(max(s,0)) if s>=0 else base(0)-.25*s;z=-s;c2=cx(s+BAY);y2=base(s+BAY);yaw=math.atan2(c2-c,BAY);pit=math.atan2(y2-y,BAY);L=math.hypot(BAY,c2-c,y2-y)+.6
        Rm=rot(-yaw,pit);col=0xb08c64
        for sg in(-1,1):
            rod_a=(c+sg*39,y+6,z);box('pine',(c+sg*19.7,y+31,z),(2.0,63,3.4),rot(0,0,sg*.70),bev=.12,col=col,grain=1,solid=False,lm=.55,g=0);box('pine',(c+sg*36.5,y+7,z),(2.6,20,2.6),bev=.12,col=col,grain=1,solid=False,lm=.6)
            m=np.array([(c+c2)/2,(y+y2)/2,z-BAY/2])
            # roof boards, some bays with a skylight open to the sun on the right
            RR=Rm@rot(0,0,sg*(.70+math.pi/2));cen=m+Rm@np.array([sg*21.4,32.4,0])
            sky=sg>0 and i%4!=3
            for q in range(8):
                off=(q-3.5)*8;p=cen+RR@np.array([off,0,0])
                if sky and q in(3,4): 
                    for e in(-1,1): box('pine',p+RR@np.array([0,0,e*(L/2-4)]),(8,.7,8),RR,bev=0,col=0x9c7c58,solid=False,lm=.4,grain=0)
                    if q==3: 
                        for e in(-4.1,12.1): box('pine',p+RR@np.array([e,0,0]),(.8,1.6,L-15),RR,bev=.06,col=CREAM,solid=False,lm=.5,grain=2)
                        box('pine',p+RR@np.array([4,0,0]),(16,1.2,.7),RR,bev=.06,col=CREAM,solid=False,lm=.5,grain=0)
                    continue
                box('pine',p,(7.95,.7,L),RR,bev=0,col=0xa07e58 if q%2 else 0x957350,var=.12,solid=False,lm=.4,grain=2)
            box('brick' if i%7==3 else 'pine',m+Rm@np.array([sg*39,4,0]),(1,26,L),Rm,bev=0,col=0xb59672 if i%7!=3 else 0xffffff,solid=False,lm=.4,grain=2)
        box('pine',(c,y+37,z),(34,2.6,1.8),bev=.1,col=col,grain=0,solid=False,lm=.6);box('oak',(c,y+52.6,z-BAY/2),(3,5,L),Rm,bev=.1,col=col,grain=2,solid=False,lm=.4)
        if i%2 and i>0: rod('rubber',(c,y+36,z),(c,y+30,z),.12,5,col=0x1d1d1f,lm=.3);lathe('emis',(c,y+29,z),[(0,-1.0),(.7,-.8),(1.05,-.1),(.8,.7),(.4,1.3)],12,col=0xffd9a0,lm=.3);lathe('brass',(c,y+30.2,z),[(.45,0),(.5,.8),(.2,1.2)],10,col=BRS,lm=.3)
    # half-buried attic things and the obstacles: s, side, kind
    OB=[];q=np.random.default_rng(3)
    def at_(s,d,dy=0): return np.array([cx(s)+d,surf(s,d)+dy,-s])
    for s in range(60,LEN-30,17):
        if any(k-26<s<k+34 for k,_,_,_,_ in KICK): continue
        d=float(q.uniform(-17,17));t=int(q.integers(0,4));p=at_(s,d);yw=float(q.uniform(0,3))
        if t==0: can(p-[0,1.2,0],2.2,4.6,[RED,NAVY,GRN][s%3]);r=2.4
        elif t==1: box('print',p+[0,1.2,0],(5,5,4.4),rot(yw,.12,.1),bev=.08,uvr=(.5,.25,1,.5));r=3.0
        elif t==2: box('oak',p+[0,1.4,0],(3,4.4,3),rot(yw,.2,.15),bev=.1,var=.2);r=2.2
        else: cyl('pine',p+[0,1,0],2.0,5,22,rot(yw,.1,.08),bev=.1);r=2.2
        OB.append([round(s,1),round(d,2),r])
    for s in range(20,LEN,13): 
        for sg in(-1,1):
            d=sg*float(q.uniform(27,34));p=at_(s,d);t=int(q.integers(0,6))
            if t==0: box('walnut',p+[0,3,0],(7,10,6),rot(float(q.uniform(0,3)),.1,.1),bev=.2,solid=False,lm=.7)
            elif t==1: box('print',p+[0,2,0],(8,8,7),rot(float(q.uniform(0,3)),.05,.1),bev=.1,uvr=(.5,.25,1,.5),solid=False,lm=.7)
            elif t==2:
                for w in range(4): box(['pine','oak'][w%2],p+[0,1+w*.7,w*.6],(1.6,.6,18),rot(float(q.uniform(-.2,.2)),-.24),bev=.04,var=.2,solid=False,lm=.6)
            elif t==3: can(p-[0,1,0],3.2,7,[RED,NAVY,GRN,CREAM][s%4])
            elif t==4: book(p+[0,1,0],(8,2,6),R_BOOK if s%2 else G_BOOK,float(q.uniform(0,3)))
    # end wall with the open hatch
    p=at_(LEN,0);box('pine',p+[0,24,-1],(84,70,1),bev=0,col=0x8a6a48,solid=False,lm=.4)
    pack(at);json.dump(dict(kick=KICK,ob=OB,len=LEN),open('attic.json','w'));pickle.dump((at,),open('attic.pkl','wb'));export((at,),'../game/attic.bin')
