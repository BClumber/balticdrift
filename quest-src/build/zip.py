import lane,json,numpy as np,sys
P,L=lane.P,lane.L;z0=np.array([-122,54.5,-63.1]);z1=np.array(json.loads(sys.argv[1]) if len(sys.argv)>1 else [-62.5,27.6,-74.2]);print('from',z0,'to',z1,'length',np.linalg.norm(z1-z0).round(1))
sag=float(sys.argv[2]) if len(sys.argv)>2 else 1.6
def scan(off,r,nm):
    d=z1-z0;h=d.copy();h[1]=0;h/=np.linalg.norm(h);rt=np.array([-h[2],0,h[0]]);hit={}
    for t in np.linspace(.018,.905,300):
        c=z0+d*t;c[1]-=np.sin(np.pi*t)*sag+2.86;q=c+h*off[2]+rt*off[0]+np.array([0,off[1],0]);k=(abs(P-q)<r+.01).all(1);k[k]=np.linalg.norm(P[k]-q,axis=1)<r
        for m,n in zip(*np.unique(L[k],return_counts=True)): hit.setdefault(m,[]).append((round(t,2),q.round(1).tolist(),int(n)))
    print(nm,{m:(v[0],v[-1],len(v)) for m,v in hit.items()} or 'clear')
for y in(.3,1.0,1.7): scan((0,y,0),.55,'body %.1f'%y)
scan((0,2.12,0),.12,'wire');scan((0,3.0,-6),.5,'camera')
