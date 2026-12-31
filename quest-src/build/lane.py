# what does a course line run into? every visible triangle near it, by height
import pickle,json,numpy as np,sys
T=[]
for z in pickle.load(open('shop.pkl','rb')):
    for m,g in z.m.items():
        p=np.concatenate(g['p']);F=np.concatenate(g['f']);h=np.concatenate(g['h']);a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;n=np.clip(np.ceil(ar/.5),1,400).astype(int);i=np.repeat(np.arange(len(F)),n);r=np.random.default_rng(1).random((len(i),2));w=r.sum(1)>1;r[w]=1-r[w];q=a[i]+(b-a)[i]*r[:,:1]+(c-a)[i]*r[:,1:];T.append((q,np.full(len(q),0),np.array([z.name+':'+m]*1),i.shape[0]))
P=np.concatenate([t[0] for t in T]);L=np.repeat([t[2][0] for t in T],[t[3] for t in T])
def spline(pts,n=40):
    p=np.array([[q[0],q[1]] for q in pts],float);e=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);o=[]
    for i in range(1,len(e)-2):
        P0,P1,P2,P3=e[i-1:i+3];t=[0]
        for a,b in((P0,P1),(P1,P2),(P2,P3)): t.append(t[-1]+np.linalg.norm(b-a)**.5)
        for u in np.linspace(t[1],t[2],n,endpoint=False):
            A1=(t[1]-u)/(t[1]-t[0])*P0+(u-t[0])/(t[1]-t[0])*P1;A2=(t[2]-u)/(t[2]-t[1])*P1+(u-t[1])/(t[2]-t[1])*P2;A3=(t[3]-u)/(t[3]-t[2])*P2+(u-t[2])/(t[3]-t[2])*P3;B1=(t[2]-u)/(t[2]-t[0])*A1+(u-t[0])/(t[2]-t[0])*A2;B2=(t[3]-u)/(t[3]-t[1])*A2+(u-t[1])/(t[3]-t[1])*A3;o.append((t[2]-u)/(t[2]-t[1])*B1+(u-t[1])/(t[2]-t[1])*B2)
    o=np.array(o+[p[-1]]);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(o,axis=0),axis=1))]);s=np.arange(0,d[-1],1.);return np.stack([np.interp(s,d,o[:,0]),np.interp(s,d,o[:,1])],1)
def check(pts,half,y0,y1,skip=0):
    from scipy.spatial import cKDTree
    c=spline(pts);t=cKDTree(c);k=(P[:,1]>y0)&(P[:,1]<y1);d,i=t.query(P[k][:,[0,2]]);b=(d<half)&(i>skip)&(i<len(c)-1);tg=np.gradient(c,axis=0);an=np.unwrap(np.arctan2(tg[:,0],tg[:,1]));cur=np.abs(np.gradient(an));print('length',len(c),'tightest radius',round(1/cur[5:-5].max(),1))
    self=[];
    for a in range(0,len(c),4):
        q=np.linalg.norm(c-c[a],axis=1);far=np.abs(np.arange(len(c))-a)>60
        if far.any() and q[far].min()<2*half: self.append((a,round(q[far].min(),1)))
    print('comes close to itself',self[:6])
    pk=P[k][b];lk=L[k][b];ik=i[b];dk=d[b]
    if not len(pk): print('clear');return
    o=np.argsort(ik);seg=np.split(o,np.where(np.diff(ik[o])>4)[0]+1)
    for g in seg: print('s',ik[g].min(),'-',ik[g].max(),'closest',round(dk[g].min(),1),'top',round(pk[g][:,1].max(),2),dict(zip(*[x.tolist() for x in np.unique(lk[g],return_counts=True)])))
if __name__=='__main__':
    CAR=[[104,-71],[120,-58],[126,-34],[125,0],[116,28],[98,45],[78,50],[62,38],[57,8],[54,-18],[36,-37],[0,-38],[-36,-36],[-62,-22],[-88,-12],[-102,8],[-102,34],[-90,56],[-66,67],[-30,69],[20,69],[62,69]]
    check(CAR,7.4,1.2,12)
