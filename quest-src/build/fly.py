# a clear way through the air of the shop: voxel map, then the roomiest route through the stops
import pickle,json,sys,numpy as np,heapq
from scipy import ndimage as nd
C=3.0;N=(100,30,67);O=np.array([-150,0,-100.]);S=np.zeros(N,bool);rng=np.random.default_rng(1)
for z in pickle.load(open('shop.pkl','rb')):
    for m,g in z.m.items():
        p=np.concatenate(g['p']);F=np.concatenate(g['f']);a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]];ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;n=np.clip(np.ceil(ar/1.2),1,60000).astype(int);i=np.repeat(np.arange(len(a)),n);r=rng.random((len(i),2));w=r.sum(1)>1;r[w]=1-r[w];q=a[i]+(b-a)[i]*r[:,:1]+(c-a)[i]*r[:,1:];v=((q-O)/C).astype(int);k=((v>=0)&(v<N)).all(1);v=v[k];S[v[:,0],v[:,1],v[:,2]]=1
P=np.pad(S,1,constant_values=True);D=nd.distance_transform_edt(~P)[1:-1,1:-1,1:-1]*C
def cell(p): return tuple(np.clip(((np.array(p,float)-O)/C).astype(int),0,np.array(N)-1))
def route(a,b,minr=7):
    a,b=cell(a),cell(b);H=[(0,a)];G={a:0};pr={}
    while H:
        f,u=heapq.heappop(H)
        if u==b: break
        for d in np.ndindex(3,3,3):
            d=np.array(d)-1
            if not d.any(): continue
            w=tuple(np.array(u)+d)
            if min(w)<0 or any(w[i]>=N[i] for i in range(3)): continue
            r=D[w]
            if r<4.5: continue
            c=G[u]+np.linalg.norm(d)*(1+ (max(0,14-r)/5)**2)
            if c<G.get(w,1e9): G[w]=c;pr[w]=u;heapq.heappush(H,(c+np.linalg.norm(np.subtract(w,b)),w))
    o=[b]
    while o[-1]!=a: o.append(pr[o[-1]])
    return o[::-1]
if __name__=='__main__':
    st=json.loads(sys.argv[1]);o=[]
    for a,b in zip(st,st[1:]): o+=route(a,b)[:-1]
    o.append(cell(st[-1]));p=(np.array(o)+.5)*C+O
    for _ in range(3): p[1:-1]=nd.uniform_filter1d(p,7,axis=0,mode='nearest')[1:-1]
    q=p[::7];q=np.vstack([q,p[-1:]]);cl=np.array([D[cell(x)] for x in p]);print('len',np.linalg.norm(np.diff(p,axis=0),axis=1).sum().round(),'clear min',cl.min().round(1),'mean',cl.mean().round(1),'tight share',(cl<9).mean().round(2))
    print(json.dumps([[round(float(v),1) for v in x] for x in q]).replace(' ',''))
    print(json.dumps([round(float(D[cell(x)]),1) for x in q]).replace(' ',''))
