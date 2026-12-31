import lane,json,pickle,numpy as np
from scipy.spatial import cKDTree
import lib
CAR=[[104,-71],[119,-60],[126,-36],[125.5,0],[119,26],[102,44],[83,50],[66,42],[57.5,23],[56.5,3],[53,-16],[34,-34.5],[0,-38],[-34,-35],[-62,-24],[-88,-10],[-101,12],[-101,36],[-88,57],[-64,67.5],[-30,69],[20,69],[62,69]]
if __name__=='__main__':
    lane.check(CAR,7.4,1.2,12);json.dump(CAR,open('../game/track.json','w')) if 0 else None
    c=cKDTree(lane.spline(CAR));zs=pickle.load(open('shop.pkl','rb'));n=0
    for z in zs:
        if z.name!='room': continue
        for m,g in z.m.items():
            if m in('concrete','brick'): continue
            for i,p in enumerate(g['p']):
                k=(p[:,1]<1.75)&(p[:,1]>.03)
                if not k.any(): continue
                d,_=c.query(p[:,[0,2]]);q=k&(d<7.2);n+=int(q.sum());p[q,1]=.02
            a=np.concatenate(g['p'])
            for i,f in enumerate(g['f']):
                if len(f): keep=~((a[f][:,:,1]<=.021)&(a[f][:,:,1]>.0195)).all(1);g['f'][i]=f[keep] if keep.any() else f[:1]
    print('pressed flat',n,'points');lib.export(zs,'../game/shop.bin')
