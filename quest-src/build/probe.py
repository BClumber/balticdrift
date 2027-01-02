import pickle,json,numpy as np,sys,os
ONLY=sys.argv[1:];out=json.load(open('../game/probes.json')) if ONLY else {} # name one place to redo just that one
[out.pop(k,None) for k in ONLY]
for f,cs in(('shop',3.),('attic',6.),('clock',3.),('wing',3.),('mill',3.),('duct',6.),('yard',6.),('saws',3.),('assy',3.),('scrap',3.)):
    if ONLY and f not in ONLY: continue
    for z in pickle.load(open(f+'.pkl','rb')):
        if not os.path.exists(z.name+'.npy'): print('no',z.name);continue
        a=np.load(z.name+'.npy').astype('f4');P=[];C=[]
        for m,g in z.m.items():
            if m in('glass','emis'): continue
            p=np.concatenate(g['p']);n=np.concatenate(g['n']);l=g['l'];F=np.concatenate(g['f']);T=p[F].mean(1);ar=np.linalg.norm(np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]),axis=1);up=n[F].mean(1)[:,1]>.6
            for k in np.where(up)[0]:
                t=int(min(400,max(1,ar[k]/cs)));r=np.random.default_rng(int(k)).random((t,2));w=r.sum(1)>1;r[w]=1-r[w];i=F[k];b=lambda q:q[i[0]]+(q[i[1]]-q[i[0]])*r[:,:1]+(q[i[2]]-q[i[0]])*r[:,1:]
                uv=(b(l)*z.size).astype(int).clip(0,z.size-1);P.append(b(p));C.append(a[uv[:,1],uv[:,0]])
        P=np.concatenate(P);C=np.concatenate(C);K=np.floor(P/cs).astype(int);u,ix=np.unique(K,axis=0,return_inverse=True);ix=ix.ravel();n=np.bincount(ix);s=np.stack([np.bincount(ix,C[:,c])/n for c in range(3)],1)
        for k,v in zip(u,s):
            o=out.setdefault(f,dict(s=cs,d={}))['d'];key='%d,%d,%d'%tuple(k);v=[int(min(999,q*50)) for q in v]
            if key not in o or sum(o[key])<sum(v): o[key]=v
json.dump(out,open('../game/probes.json','w'),separators=(',',':'));print({k:len(v['d']) for k,v in out.items()},os.path.getsize('../game/probes.json')//1024,'KB')
