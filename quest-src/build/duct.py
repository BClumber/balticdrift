# Under the bag house: a long steel trough of fine dust, filter bags hanging the whole way down
from props import *
import wing
from wing import P,S,AL,DK,YL,GY
from props import *
import lib,pickle,json,sys
rnd=np.random.default_rng(77);lib.rnd=rnd
LEN=1000
H=dict(a=24,la=78,b=9,lb=31,m=.27,w=3.0,lw=47,q=.0125)
KICK=[(118,12,4.0,3,9),(262,13,4.6,-6,8),(392,13,4.4,6,8),(560,14,5.4,0,10),(700,13,5.0,-6,8),(862,15,5.8,2,11)]
# pipes to ride: from s, to s, d at start, d at end, height
RAIL=[(170,232,-6,-2,2.4),(306,366,9,3,2.8),(470,532,-9,-1,3.0),(610,672,8,0,3.0),(770,836,-7,5,3.2)]
RR_=.62
def cx(s): return H['a']*math.sin(s/H['la'])+H['b']*math.sin(s/H['lb'])
def base(s): return -H['m']*s-H['w']*math.sin(s/H['lw'])
def surf(s,d):
    y=base(s)+H['q']*d*d+.35*math.sin(s*.31+d*.12)*math.sin(d*.23+s*.05)
    for k,l,h,c,w in KICK:
        if k-l<s<=k+2.2:
            q=max(0,1-max(0,abs(d-c)-w*.55)/(w*.45));t=(s-(k-l))/l
            y+=h*q*(t*t*(3-2*t)*.5+t*.5 if t<=1 else max(0,1-(s-k)/2.2))
    return y
def ss(t): t=max(0,min(1,t));return t*t*(3-2*t)
def rail(r,s): # centre of the pipe
    a,b,d0,d1,h=r;d=d0+(d1-d0)*ss((s-a)/(b-a));return d,surf(s,d)-RR_-.1+(h+.1)*ss((s-a)/14)
def at_(s,d,dy=0): return np.array([cx(s)+d,surf(s,d)+dy,-s])
CL=0xe9dfc6
if __name__=='__main__':
    z=zone(Zone('duct',2048));NS,ND=48,31
    for a in range(-48,LEN+48,48):
        Sx=np.linspace(a,a+48,NS);D=np.linspace(-38,38,ND);X=np.zeros((NS,ND,3));N=np.zeros_like(X);e=.05
        for i,s in enumerate(Sx):
            for j,d in enumerate(D):
                X[i,j]=(cx(s)+d,surf(s,d),-s);g=(surf(s+e,d)-surf(s-e,d))/(2*e);h=(surf(s,d+e)-surf(s,d-e))/(2*e);k=(cx(s+e)-cx(s-e))/(2*e);v=np.cross([1,h,0],[k,g,-1]);v=-v if v[1]<0 else v;N[i,j]=v/np.linalg.norm(v)
        F=[]
        for i in range(NS-1):
            for j in range(ND-1): q=i*ND+j;F+=[(q,q+1,q+ND),(q+1,q+ND+1,q+ND)]
        ch=z.chart(76,48,1.3);ST=np.stack([(D[None,:]+38).repeat(NS,0).ravel(),(Sx[:,None]-a).repeat(ND,1).ravel()],1);z.emit('dust',X.reshape(-1,3),N.reshape(-1,3),np.stack([ST[:,0]/5,(ST[:,1]+a)/5],1),tint(0xfff8ea),ch,ST,F)
    BAY=32;lamps=[]
    def bag(x,top,bot,zz,r=2.6,n=12,lm=.5):
        L=top-bot;prof=[(.0,0),(r*.80,.05),(r*.98,.6)]
        for k in range(1,3): prof+=[(r*(.99+.03*(k%2)),L*k/3)]
        prof+=[(r*.96,L-1.4),(r*.9,L)]
        lathe('plaster',(x,bot,zz),prof,n,col=CL,var=.05,lm=lm,wood=False);lathe("steel",(x,bot,zz),[(r*1.03,1.6),(r*1.08,1.8),(r*1.08,2.4)],n,col=AL,lm=.15,wood=False)
    for i in range(-1,LEN//BAY+2):
        s=i*BAY;c=cx(s);y=base(s);c2=cx(s+BAY);y2=base(s+BAY);yaw=math.atan2(c2-c,BAY);pit=math.atan2(y2-y,BAY);L=math.hypot(BAY,c2-c,y2-y)+.5;Rm=rot(-yaw,pit);m=np.array([(c+c2)/2,(y+y2)/2,-s-BAY/2]);O=lambda a,b,c_=0:m+Rm@np.array([a,b,c_])
        for sg in(-1,1):
            vent=(i%2==0) if sg>0 else i%4==1
            P(O(sg*39.4,9),(1,30,L),0xa9b2b6,Rm,bev=0,solid=False,lm=.4);P(O(sg*39.4,43),(1,10,L),0xa9b2b6,Rm,bev=0,solid=False,lm=.35)
            if vent: # a blown-out explosion vent lets the sun in
                for e in(-1,1): P(O(sg*39.4,31,e*(L/2-4)),(1,14,8),0xa9b2b6,Rm,bev=0,solid=False,lm=.35);P(O(sg*38.7,31,e*(L/2-8.3)),(1.4,15.6,.8),YL,Rm,bev=.06,solid=False,lm=.4)
                for h in(23.8,38.2): P(O(sg*38.7,h),(1.4,.8,L-15.8),YL,Rm,bev=.06,solid=False,lm=.4)
            else: P(O(sg*39.4,31),(1,14,L),0xa9b2b6,Rm,bev=0,solid=False,lm=.35)
            for e in(-1.5,-.5,.5,1.5): 
                q=e*L/4
                if vent and abs(e)<1:
                    S(O(sg*38.6,14,q),(1,19,.9),Rm,col=0x8f989d,bev=.06,solid=False,lm=.35)
                else: S(O(sg*38.6,25,q),(1,46,.9),Rm,col=0x8f989d,bev=.06,solid=False,lm=.35)
            # compressed air header, a blow pipe to each bag row, yellow pulse valves
            rod('paint',O(sg*35.5,44,-L/2),O(sg*35.5,44,L/2),1.1,14,col=0x2f6fae,lm=.4)
            for e in(-1,0,1): lathe('paint',O(sg*35.5,44.9,e*10),[(0,1.7),(.8,1.6),(.95,1.2),(.95,.3),(.6,0)],14,col=YL,lm=.25,wood=False);rod('steel',O(sg*35.5,44,e*10),O(sg*8,46.6,e*10),.28,8,lm=.25,col=AL)
            if not vent:
                for e in(-1,.15):
                    for d in(24.5,32): 
                        p=O(sg*d,48,e*10);s2=-p[2];d2=p[0]-cx(s2);bag(p[0],p[1],surf(s2,d2)+(9 if d<30 else 7.5)+float(rnd.uniform(-1,1)),p[2],2.7)
        P(O(0,48.6),(79,1,L),0x8d969b,Rm,bev=0,solid=False,lm=.35);S(O(0,46.8,L/2),(78,3,1.4),Rm,col=0x8f989d,bev=.1,solid=False,lm=.4)
        for d in(-8,8) if i%3 else (): p=O(d,48,0);bag(p[0],p[1],p[1]-17,p[2],2.7)
        if i%3==0: p=O(0,46,0);P(p,(5,1.2,9),DK,bev=.15,solid=False,lm=.3);box('emis',p-[0,.7,0],(4,.2,8),col=0xfff0d8,bev=0,solid=False,lm=.1);lamps.append([round(float(v),2) for v in p-[0,1,0]])
    # pipes
    for r in RAIL:
        pt=[]
        for s in np.linspace(r[0],r[1],26): d,y=rail(r,s);pt.append((cx(s)+d,y,-s))
        tube('paint',pt,RR_,14,col=0xe0701e,lm=.8,sub=2);p=np.array(pt[-1]);v=p-np.array(pt[-2]);v/=np.linalg.norm(v);rod('steel',p-v*.5,p+v*.35,RR_+.22,16,caps=True,col=AL,lm=.3)
        for s in np.arange(r[0]+16,r[1]-1,12): d,y=rail(r,s);p=np.array([cx(s)+d,y,-s]);rod('steel',p-[0,.4,0],p-[0,r[4]+2.4,0],.26,8,col=0x8f989d,lm=.3);rod('steel',p+v*.5,p-v*.5,RR_+.16,16,caps=True,col=AL,lm=.2)
    # what you steer round
    OB=[];q=np.random.default_rng(11);last=0
    for s in range(56,LEN-46,12):
        if any(k-24<s<k+40 for k,*_ in KICK): continue
        rl=[r for r in RAIL if r[0]-26<s<r[1]+24]
        for t in range(40):
            d=float(q.uniform(-17,17))
            if all(abs(d-rail(r,min(max(s,r[0]),r[1]))[0])>7.5 for r in rl) and abs(d-last)>5: break
        else: continue
        last=d;p=at_(s,d);k=int(q.integers(0,5));yw=float(q.uniform(0,3))
        if k<3: bag(p[0],base(s)+48.5,p[1]+.25,p[2],2.3,20,.8);R=2.3;h=99
        elif k==3: can(p-[0,1.0,0],2.2,4.6,[RED,NAVY,GRN][s%3]);R=2.4;h=3
        else: box('mdf' if 0 else 'birch',p+[0,1.2,0],(5,4.6,4.2),rot(yw,.14,.1),bev=.08,var=.1);R=3.0;h=3
        OB.append([s,round(d,2),R,h])
    for s in range(14,LEN,23):
        for sg in(-1,1):
            d=sg*float(q.uniform(28,33));p=at_(s,d);t=int(q.integers(0,4))
            if t==0: can(p-[0,1,0],2.6,5.4,[RED,NAVY,GRN,CREAM][s%4])
            elif t==1:
                for w in range(3): box(['birch','oak'][w%2],p+[0,.8+w*.7,w*.7],(1.6,.6,12),rot(float(q.uniform(-.2,.2)),-.24),bev=.04,var=.2,solid=False,lm=.6)
            elif t==2: cyl('plaster',p+[0,1.2,0],2.2,10,16,rot(float(q.uniform(-.5,.5)),math.pi/2),bev=.4,col=CL,solid=False,lm=.6)
    e=LEN+8;p=at_(e,0);P(p+[0,24,-1],(84,84,1.4),0xa9b2b6,bev=0,solid=False,lm=.4);P(p+[0,7,0],(22,18,1.4),YL,bev=.2,solid=False,lm=.6);P(p+[0,7,.5],(18,15,1.2),0x15181b,bev=.1,solid=False,lm=.5)
    pack(z);json.dump(dict(hill=H,kick=KICK,ob=OB,rail=RAIL,len=LEN,lamps=lamps),open('duct.json','w'));json.dump(dict(hill=H,kick=KICK,ob=OB,rail=RAIL,len=LEN,lamps=lamps),open('../game/duct.json','w'));pickle.dump((z,),open('duct.pkl','wb'));export((z,),'../game/duct.bin');print(len(OB),'obstacles')
