# lays the decals of tex/decal.webp on the real surfaces: every decal is projected on the baked triangles, clipped, and keeps their lightmap uv.
# writes decor.bin. RUN AGAIN after shop.bin or its lightmaps are rebuilt.
import json,struct,sys,numpy as np
from math import *
import lane,track
from tex_decor import CELL
D='../game/';R=np.random.default_rng(5);b=open(D+'shop.bin','rb').read();h0=struct.unpack('<I',b[:4])[0];M={}
for e in json.loads(b[4:4+h0]):
    n=e['nv'];o=4+h0+e['o'];p=np.frombuffer(b,'<u2',n*3,o).reshape(-1,3)/65535*e['sc']+e['lo'];o+=n*6;o=4+h0+-(-(o-4-h0)//4)*4;nr=np.frombuffer(b,'i1',n*4,o).reshape(-1,4)[:,:3]/127.;o+=n*12;l=np.frombuffer(b,'<u2',n*2,o).reshape(-1,2)/65535.;o+=n*4;c=(np.frombuffer(b,'u1',n*4,o).reshape(-1,4)[:,:3]/255.)**2.2;o+=n*4;f=np.frombuffer(b,'<u4',e['ni'],o).reshape(-1,3)
    P=p[f];g=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);g/=np.linalg.norm(g,axis=1)[:,None]+1e-12;M[e['z'],e['m']]=dict(P=P,N=nr[f],L=l[f],C=c[f],g=g,lo=P.min(1),hi=P.max(1))
road=lane.spline(track.CAR);B=np.frombuffer(open(D+'floor.bin','rb').read(),'u1').reshape(400,600)
rd=lambda x,z:float(np.hypot(road[:,0]-x,road[:,1]-z).min())
OUT={k:[] for k in('room','bench','rack')};bad=[];ID=[0]
def decal(zone,mats,c,n,a,w,h,cell,tint=(1,1,1),alpha=1.,flip=0,depth=.25,dot=.55,lift=.02,u01=(0,1),light=None):
    c=np.array(c,float);n=np.array(n,float)
    if abs(n[1])>.9: r=np.array([cos(a),0,-sin(a)])
    else: r0=np.cross([0,1.,0],n);r=r0*cos(a)+np.array([0,1.,0])*sin(a)
    up=np.cross(n,r);x0,y0,cw,ch=CELL[cell];rad=hypot(w,h)/2;k=0;ID[0]+=1
    if zone=='room': # keep the road clear, all four corners and the edges
        for u in np.linspace(-.5,.5,9):
            for v in np.linspace(-.5,.5,5):
                q=c+r*u*w+up*v*h
                if rd(q[0],q[2])<7.45 or abs(q[0])>152 or abs(q[2])>102: bad.append((cell,c.round(1).tolist()));return 0
    if zone=='bench' and c[0]+rad>17 and abs(c[2]+72)-rad<5.4: bad.append((cell,c.tolist()));return 0
    for m in mats:
        g=M[zone,m];s=np.nonzero((g['g']@n>(.12 if m=='dust' else dot))&((g['lo']<c+rad+depth)&(g['hi']>c-rad-depth)).all(1))[0]
        for i in s:
            P=g['P'][i]-c;V=np.c_[P@r/w+.5,P@up/h+.5,P@n,g['N'][i],g['L'][i],g['P'][i]]
            if V[:,2].min()>depth or V[:,2].max()<-depth: continue
            for ax,sg,t in((0,1,0),(0,-1,-1),(1,1,0),(1,-1,-1),(2,1,-depth),(2,-1,-depth)):
                Q=[];
                for j in range(len(V)):
                    A,Bv=V[j-1],V[j];da,db=sg*A[ax]-t,sg*Bv[ax]-t
                    if (da>=0)!=(db>=0): Q.append(A+(Bv-A)*(da/(da-db)))
                    if db>=0: Q.append(Bv)
                V=np.array(Q)
                if len(V)<3: break
            if len(V)<3: continue
            nn=V[:,3:6];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9;pos=V[:,8:11]+nn*lift;u=u01[0]+(u01[1]-u01[0])*V[:,0];u=1-u if flip&1 else u;v=V[:,1] if not flip&2 else 1-V[:,1]
            if zone=='room' and m=='concrete':pass
            if light: V[:,6:8]=light(pos)
            OUT[zone].append((pos,nn,np.c_[(x0+1.5+u*(cw-3))/2048,1-(y0+1.5+(1-v)*(ch-3))/2048],V[:,6:8],np.tile([*tint,alpha],(len(V),1)),ID[0]));k+=1
    return k
UP=(0,1,0);FL=('concrete','dust');CO=('concrete',);r=lambda a,b:a+(b-a)*R.random()
fl=lambda x,z,a,w,h,cell,tint=(1,1,1),alpha=1.,mats=CO,**k:decal('room',mats,(x,0,z),UP,a,w,h,cell,tint,alpha,**k)
# ---- the floor, bottom layer first ----
dc=M['room','dust']['C'].reshape(-1,3).mean(0);print('dust tint',dc.round(2));DT=tuple(np.clip(dc,0,1))
for x,z,a,w in((60,-72,.4,22),(-92,-76,1.9,22),(4,52,1.2,20),(-46,-6,2.6,26),(80,82,1.5,20),(72,4,.2,16),(-30,-58,1.5,18),(134,-62,0,20)): fl(x,z,a,w*.62,w,'crack',alpha=.75)
for x,z,a,w,k in((97,-20,.4,13,.75),(82,-4,2,10,.7),(-52,16,1,14,.7),(-112,76,3,11,.7),(28,-20.5,.7,8,.55),(108,-86,1.4,13,.8),(-2,30,2,8,.55),(64,-18,.3,8,.6),(-70,82,1.2,9,.5)): fl(x,z,a,w,w,'oil',alpha=k)
for x,z,a,w,h in((-64,87,1.45,22,6),(-58,86,1.7,20,5),(-20,14,.5,34,6),(-112,30,1.62,34,5.5),(80,-60,.25,30,5.5),(-88,-52,.9,30,6),(20,-46.5+1,0,1,1)): fl(x,z,a,w,h,'skid',alpha=.75)
for x,z,a,w in((-46,24,.6,18),(-20,51,2.8,14),(46,85,3.1,14),(-60,-70,.2,16),(80,14,1.6,14),(4,-20,.4,14),(-118,2,1.6,16),(88,-50,3.0,18)): fl(x,z,a,w,w,'arcs',alpha=.75)
def tape(pts):
    for (x0,z0),(x1,z1) in zip(pts[:-1],pts[1:]):
        L=hypot(x1-x0,z1-z0);n=max(1,round(L/12));a=atan2(-(z1-z0),x1-x0)
        for i in range(n):
            t=(i+.5)/n;fl(x0+(x1-x0)*t,z0+(z1-z0)*t,a,L/n+(.3 if i else 0),1.5,'tape',tint=(.9,.9,.9),alpha=.92,flip=int(R.integers(0,4)),mats=FL)
tape([(-1,-19),(41,-19),(41,41.5),(-1,41.5),(-1,-19)]);tape([(84,-9),(108,-9),(108,30)]);tape([(84,-9),(84,25)]);tape([(-60,34),(-44,12),(-14,30)]);tape([(78,-44),(114,-44)]);tape([(-121,-66),(-121,-30)]);tape([(-121,28),(-121,70)])
fl(-28,-12,.12,20,20,'chalk',alpha=.85);fl(-6,60,0,1,1,'chalk') if 0 else None;fl(74,-84,-.3,17,17,'chalk',alpha=.8);fl(-108,-62,1.4,15,15,'chalk',alpha=.8)
for x,z,a,cell in((-10,-2,.1,'dim2'),(26,80,0,'tally2'),(-46,-78,.1,'fas')): fl(x,z,a,12,3,cell,tint=(.88,.9,.87) if cell!='dim2' else (1,1,1),alpha=.8)
for x,z,a,w,c in((-72,42,.4,13,(.80,.77,.68)),(-106,74,2,14,(.42,.09,.06)),(-122+8,82-6,1,9,(.10,.17,.27)),(66,-54,1,12,(.08,.20,.14)),(-20,-60,2.2,11,(.80,.77,.68)),(52,83,.2,9,(.75,.5,.12))): fl(x,z,a,w,w,'splat',tint=c,alpha=.95)
for x,z,w,c in((-68,46,4.4,(.8,.77,.68)),(-65.5,43,4.4,(.8,.77,.68)),(-101,76,8.2,(.38,.08,.05)),(62,-50,4.4,(.08,.2,.14)),(-16,-57,4.4,(.8,.77,.68)),(-60,-80,8,(.07,.12,.2))): fl(x,z,r(0,6),w,w,'can',tint=c,alpha=.85)
fl(1,80,1,3.4,3.4,'coffee',tint=(.55,.5,.5),alpha=1);fl(-6,78,2,6,6,'coffee',tint=(.4,.4,.4)) if 0 else None
# sawdust drifted against feet and walls: dense edge touches the thing
def foot(x,z,nx,nz_,L,h,al=.95): a=atan2(-nx,-nz_)+pi;a=atan2(nx,nz_);fl(x+nx*(h/2-.06),z+nz_*(h/2-.06),a+pi,L,h,'drift',tint=DT,alpha=al,flip=int(R.integers(0,2)),mats=FL,lift=.03)
def rect(cx,cz,w,d,rot,h,k=.9):
    for nx,nz_,L in((0,1,w),(0,-1,w),(1,0,d),(-1,0,d)):
        if R.random()>k: continue
        X,Z=(nx*w/2,nz_*d/2);co,s=cos(rot),sin(rot);foot(cx+X*co+Z*s,cz-X*s+Z*co,nx*co+nz_*s,-nx*s+nz_*co,L*r(.9,1.12),h*r(.8,1.25))
rect(20,0,28,26,0,4.5);rect(-36,34,18,12,.5,4);rect(96,6,14,20,0,4);rect(96,-34,26,9,0,4)
for x,z in((-75,-34),(-75,34),(75,34)): rect(x,z,7,7,0,2.6,.8)
for x in(-62,-10,42): rect(x,-56,5,5,0,2.4,.9);rect(x,-88,5,5,0,2.2,.6)
rect(140.4,-22,9,20,0,3.4,1)
for k in range(17): foot(-142+k*17.5+r(-3,3),-100,0,1,r(15,22),r(2,4.6),.85)
for x in(-128,-40+.0,28,38,96,112,128): foot(x,100,0,-1,18,r(2,4),.85)
for z in(-78,-50,20,-90): foot(150,z,-1,0,18,r(2.4,4),.85)
for z in(68,50,33,12,-8,-32,-48,-62): foot(-127.7,z,1,0,r(12,17),r(2.4,4.2),.9)
# feather the hard rims of the modelled mounds
du=M['room','dust'];V=du['P'].reshape(-1,3);n=0
for cx,cz,rr in((20,20,17),(-24,44,14),(100,18,10),(-62,-46,12),(120,-20,9),(-118,60,8),(66,40,9),(-80,20,9)):
    ld=du['L'].reshape(-1,2);q=np.hypot(V[:,0]-cx,V[:,2]-cz)<rr*.8;fit=np.linalg.lstsq(np.c_[V[q][:,[0,2]],np.ones(q.sum())],ld[q],rcond=None)[0];print('light fit error',np.abs(np.c_[V[q][:,[0,2]],np.ones(q.sum())]@fit-ld[q]).max().round(5))
    d=np.hypot(V[:,0]-cx,V[:,2]-cz);an=np.arctan2(V[:,2]-cz,V[:,0]-cx);K=max(11,int(rr*1.5))
    for i in range(K):
        t=-pi+(i+r(-.15,.15))*2*pi/K;s=(np.abs((an-t+pi)%(2*pi)-pi)<.16)&(V[:,1]>.03)&(d<rr*1.35)
        if s.any():
            e=d[s].max();w=r(5,7)
            def light(p,e=e,fit=fit): v=p[:,[0,2]]-[cx,cz];m=np.hypot(*v.T)+1e-6;v=v*(np.minimum(m,max(1,e-2.2))/m)[:,None]+[cx,cz];return np.c_[v,np.ones(len(v))]@fit
            fl(cx+cos(t)*(e+.8),cz+sin(t)*(e+.8),r(0,6.3),w*1.35,w*1.35,'dust',tint=DT,alpha=.96,flip=int(R.integers(0,4)),lift=.03,light=light);n+=fl(cx+cos(t)*(e+.2),cz+sin(t)*(e+.2),r(0,6.3),w,w,'dust',tint=DT,alpha=.96,mats=FL,depth=1.6,flip=int(R.integers(0,4)),lift=.035,light=light)>0
print('rim patches',n)
for x,z,w in((-20,20,16),(46,-24+3,10),(-50,-66,16),(20,-60,18),(-36,2,13),(80,-14,12),(-112,-6,12),(-110,50,12),(62,70+10,14),(-14,78,13),(-95,-60,16),(110,-10,8),(4,-78,18),(-118,-84,16),(40,30,10),(136,8,8)): fl(x,z,r(0,6.3),w,w*r(.7,1),'dust',tint=DT,alpha=r(.5,.85),flip=int(R.integers(0,4)),lift=.025)
for x,z,w in((-26,18,9),(6,24,8),(44,-14,7),(88,-24,9),(102,-26,8),(-48,-56,9),(-36,-60,10),(30,-58,9),(-116,44,9),(-114,-12,9),(82,20,7),(-14,52,9),(24,52,9),(-66,84,8),(-60,20,8),(112,-72+0,7)): fl(x,z,r(0,6.3),w,w,'shave',alpha=.95,flip=int(R.integers(0,4)),mats=FL,depth=1.,lift=.04)
# someone walked here: dusty prints on concrete, dark dents in the sawdust
def walk(pts,al0=.62,al1=.25):
    P=np.array(pts,float);S=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];L=S[-1];s=2;i=0
    while s<L-2:
        x,z=np.interp(s,S,P[:,0]),np.interp(s,S,P[:,1]);x2,z2=np.interp(s+2,S,P[:,0]),np.interp(s+2,S,P[:,1]);dx,dz=x2-x,z2-z;m=hypot(dx,dz) or 1;dx/=m;dz/=m;sd=1 if i%2 else -1;X=x-dz*sd*2.5;Z=z+dx*sd*2.5;a=atan2(-dz,dx)-pi/2-sd*.12+r(-.06,.06);k=al0+(al1-al0)*s/L
        fl(X,Z,a,2.75,7.3,'sole',tint=(.62,.50,.34),alpha=k,flip=sd<0,lift=.03);fl(X,Z,a,2.75,7.3,'sole',tint=(.20,.12,.06),alpha=.62,flip=sd<0,mats=('dust',),depth=3.2,lift=.05);s+=r(11,13);i+=1
walk([(20,17),(22,34),(12,48),(-8,52),(-22,50),(-30,46)],.7,.55);walk([(-26,48),(-14,36),(-10,12),(-20,-14),(-44,-14)],.75,.25);walk([(-66,93),(-70,79),(-100,76),(-114,66),(-114,20),(-113,-40),(-104,-60),(-70,-50),(-52,-49)],.6,.45);walk([(100,18),(92,24),(78,14),(76,-14),(86,-24),(100,-26)],.75,.35);walk([(-48,-49.3),(-20,-49)],.4,.3);walk([(18,82),(44,79.5),(100,80),(124,70)],.5,.3)
# ---- the bench top, y 22 ----
OK=('oak',);bn=lambda x,z,a,w,h,cell,tint=(1,1,1),alpha=1.,**k:decal('bench',OK,(x,22,z),UP,a,w,h,cell,tint,alpha,depth=.08,dot=.9,**k)
for x,z,a,w in((-22.5,-79.6,2.4,2.6),(-6.3,-78.6,2,2.6),(36.5,-62,.6,2.8),(-57,-90,1.2,2.2),(3,-88.5,3.4,2.4)): bn(x,z,a,w,w,'burn',alpha=.85)
for x,z,a,w in((-36.2,-66,1,3.0),(-56.2,-71.6,5,3.0),(31,-81,2,3.0),(-5.6,-62.6,4,3.0),(-30.6,-77.6,2,2.8),(-29.4,-76.4,4,2.8)): bn(x,z,a,w,w,'coffee',alpha=.95)
for x,z,a,w in((-30,-66,.3,9),(-42,-76.5,1.4,8),(26,-61,.1,10),(-3,-64,.7,8),(-54,-59.6,2.5,7),(6.4,-68,2.1,7),(-24,-72,1,7),(42,-82.5,.2,8),(-28,-78,2,8),(-64,-60,1,7)): bn(x,z,a,w,w/2,'knife',alpha=.9)
bn(-27.6,-67.4,-.06,11,5.5,'plan');bn(1.6,-72,-1.57,12,6,'plan');bn(38,-78.6-.4,-.08,11,5.5,'plan')
for x,z,a,w,c in((-55.6,-67.2,-1.35,5.2,'dim'),(-44.5,-65.6,-1.2,5.2,'dim2'),(-21.8,-74.5,-1.6,5.6,'dim'),(-6.2,-67,-1.62,5.2,'dim2'),(6.6,-82-.6,-1.5,5,'dim'),(42,-56.2,.05,5.6,'dim2'),(-31,-81,.3,5.4,'dim'),(-44,-55.0+1,.1,5,'dim')): bn(x,z,a,w,w/4,c)
for x,z,a,w in((-57.6,-68,.2,2.4),(-27,-70.5,1.8,2.6),(6,-76.5,1.6,2.4),(44,-55.5,0,2.6),(-5,-55,.4,2.4)): bn(x,z,a,w,w,'tri')
for x,z,a,w in((-57.6,-83,.3,4),(-59.6,-78.8,2,3.2),(-57.8,-86.6,4,3),(33.8,-84.6,1,3.6),(-24.2,-58.2,5,3),(-6.4,-84,2,2.8),(27.5,-57.5,1,2.6)): bn(x,z,a,w,w,'glue',alpha=.95)
for x,z,w,c in((-47.5,-57,3,(.35,.07,.05)),(38,-81.5,3.4,(.08,.14,.24)),(-68,-66,3,(.75,.72,.62)),(-1.5,-90,3,(.07,.19,.13))): bn(x,z,r(0,6),w,w,'drops',tint=c,alpha=.9)
bn(-67,-62.5,1,4.4,4.4,'can',tint=(.75,.72,.62),alpha=.8);bn(-66,-61,1,4.4,4.4,'can',tint=(.3,.06,.05),alpha=.7)
BD=tuple(np.clip(M['bench','dust']['C'].reshape(-1,3).mean(0),0,1))
for x,z,w in((-40,-59.6,8),(-34.5,-81,9),(40,-55.2,7),(26,-62.5,7),(-52,-57,7),(-29,-62,8),(2,-60,8),(-2.5,-79,6),(-64,-69-1,6),(34,-87,6),(-25.5,-75,6)): decal('bench',('oak','dust'),(x,22,z),UP,r(0,6.3),w,w,'shave',alpha=.95,flip=int(R.integers(0,4)),depth=.5,lift=.03)
for x,z,w in((-46,-66,9),(-23,-70,7),(4,-70,7),(38,-60,9),(-60,-64,8),(22,-88,8),(-36,-72,9),(-52,-54.5,7),(5,-85,6)): bn(x,z,r(0,6.3),w,w/2,'crumbs',tint=BD,alpha=.9,flip=int(R.integers(0,4)))
# ---- the rack: painted ends, grades and tallies on real board faces ----
eg=M['rack','endgrain'];ends=0
def faces(g,ax,sg):
    s=np.nonzero(g['g'][:,ax]*sg>.99)[0]
    for i,j in zip(s[:-1],s[1:]): # the two triangles of one flat face follow each other
        if j==i+1:
            Q=np.concatenate([g['P'][i],g['P'][j]]);lo,hi=Q.min(0),Q.max(0);u=2-ax
            A=lambda T:np.linalg.norm(np.cross(T[1]-T[0],T[2]-T[0]))/2
            if A(g['P'][i])+A(g['P'][j])>.98*(hi[u]-lo[u])*(hi[1]-lo[1]): yield (lo+hi)/2,hi-lo
MILL=[(.33,.055,.035),(.05,.15,.09),(.06,.11,.21),(.62,.36,.05),(.55,.53,.47)]
for sg in(-1,1):
    for c,s in faces(eg,2,sg):
        if s[0]<1.6 or s[1]<.35 or c[0]<-146: continue
        k=int((c[1]//16)*3+(c[2]+70)//47*2+(sg>0))%5
        if (k==3 and abs(c[2]-36.6)<2) or R.random()>.62: continue # leave the climbing face with the yellow rules easy to read
        ends+=decal('rack',('endgrain',),c,(0,0,sg),0,s[0]*.99,s[1]*.98,'paint',tint=MILL[k],alpha=r(.62,.9),flip=int(R.integers(0,4)),depth=.06,dot=.95,lift=.012)>0
marks=0;W=['fas','sel','c2','oak','tally','tally2','cross']
for m in('pine','oak','walnut'):
    for c,s in faces(M['rack',m],0,1):
        if s[2]<5 or s[1]<.42 or c[0]<-133 or c[1]>62 or R.random()>(.5 if s[1]>.7 else .3): continue
        w=W[int(R.integers(0,7))];h=min(1.25,s[1]*.86);L=h*(1 if w=='cross' else 4);z=c[2]+r(-.40,.40)*(s[2]-L);T=(.86,.86,.82) if R.random()<.55 else [(.42,.05,.035),(.05,.10,.30),(.05,.05,.05)][int(R.integers(0,3))]
        marks+=decal('rack',(m,),(c[0],c[1],z),(1,0,0),r(-.02,.02),L,h,w,tint=T,alpha=.92,depth=.06,dot=.95,lift=.012)>0
for y,z,x in((14,46,-128),(14,24,-126),(14,5,-126.4),(30,-18,-125.6),(30,-38,-126),(50.2,-64,-124)): 
    for q in range(3): marks+=decal('rack',('birch','oak','pine'),(x-R.random()*3,y,z+r(-3,3)),UP,1.57+r(-.2,.2),4.4,1.1,W[int(R.integers(0,6))],tint=(.10,.09,.09),alpha=.75,depth=.1,dot=.9)>0
    decal('rack',('birch','oak','pine'),(x-1,y,z+r(-2,2)),UP,r(0,6),6,6,'shave',depth=.1,dot=.9,alpha=.9);decal('rack',('birch','oak','pine'),(x-2,y,z),UP,r(0,6),8,4,'crumbs',tint=BD,depth=.1,dot=.9,alpha=.85)
print('ends',ends,'marks',marks,'refused (road or edge)',bad)
buf=bytearray();H=[]
for z,L in OUT.items(): # weld, then pack: position, atlas uv and light uv in 16 bits, normal and tint in 8
    P,Nn,U,Lm,Cc=(np.concatenate([q[i] for q in L]) for i in range(5));lo=P.min(0);sc=float((P.max(0)-lo).max());D_=np.repeat([q[5] for q in L],[len(q[0]) for q in L])
    K=np.c_[((P-lo)/sc*65535).round(),np.zeros(len(P)),(U*65535).round(),(Lm*65535).round(),D_].astype(np.int64);_,first,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);rk=np.argsort(np.argsort(first));first=np.sort(first);inv=rk[inv.ravel()];I=[];k=0
    for q in L: n=len(q[0]);I+=[(inv[k],inv[k+i],inv[k+i+1]) for i in range(1,n-1) if len({inv[k],inv[k+i],inv[k+i+1]})==3];k+=n
    H.append(dict(z=z,nv=len(first),ni=len(I)*3,o=len(buf),lo=lo.round(5).tolist(),sc=sc));assert len(first)<65536
    buf+=K[first][:,:8].astype('<u2').tobytes()+np.c_[(Nn*127).round(),np.zeros(len(P))].astype('i1')[first].tobytes()+(np.clip(Cc,0,1)**(1/2.2)*255).round().astype('u1')[first].tobytes()+np.array(I,'<u2').tobytes()
    while len(buf)%4: buf+=b'\0'
h=json.dumps(H).encode();h+=b' '*(-len(h)%4);open(D+'decor.bin','wb').write(struct.pack('<I',len(h))+h+buf);print(H,len(buf)//1024,'KB')
