# floor map for free driving: 255 = solid thing at car height, else how high the loose stuff is (x80)
import pickle,numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import lane,track
W,H=600,400;S=np.zeros((H,W),bool);Hm=np.zeros((H,W));rng=np.random.default_rng(1);cr=cKDTree(lane.spline(track.CAR))
for z in pickle.load(open('shop.pkl','rb')):
    for m,g in z.m.items():
        p=np.concatenate(g['p']);F=np.concatenate(g['f'])
        if z.name=='room' and m not in('concrete','brick'):
            k=(p[:,1]<1.75)&(p[:,1]>.03);d,_=cr.query(p[:,[0,2]]);p=p.copy();p[k&(d<7.2),1]=.02
        a,b,c=p[F[:,0]],p[F[:,1]],p[F[:,2]];y=np.stack([a[:,1],b[:,1],c[:,1]],1);k=(y.max(1)>.12)&(y.min(1)<3.6);a,b,c=a[k],b[k],c[k]
        ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2;n=np.clip(np.ceil(ar/.04),1,40000).astype(int);i=np.repeat(np.arange(len(a)),n);r=rng.random((len(i),2));w=r.sum(1)>1;r[w]=1-r[w];q=a[i]+(b-a)[i]*r[:,:1]+(c-a)[i]*r[:,1:]
        q=q[(q[:,1]>.12)&(q[:,1]<3.6)];X=((q[:,0]+150)*2).astype(int);Z=((q[:,2]+100)*2).astype(int);k=(X>=0)&(X<W)&(Z>=0)&(Z<H);X,Z,Y=X[k],Z[k],q[k,1]
        hi=2.6 if m=='dust' else .9;s=Y>hi;S[Z[s],X[s]]=1;s=~s;np.maximum.at(Hm,(Z[s],X[s]),Y[s])
S[:2]=S[-2:]=1;S[:,:2]=S[:,-2:]=1
c=lane.spline(track.CAR);free=nd.distance_transform_edt(~S)*.5
q=free[((c[:,1]+100)*2).astype(int),((c[:,0]+150)*2).astype(int)];print('road clearance min',q.min(),'at',c[q.argmin()])
lab,_=nd.label(free>2.4);L=lab[int((c[5,1]+100)*2),int((c[5,0]+150)*2)];ok=nd.binary_dilation(lab==L,iterations=4);S|=~ok
o=np.where(S,255,np.clip(nd.uniform_filter(Hm,3)*80,0,250)).astype(np.uint8);open('../game/floor.bin','wb').write(o.tobytes());print('open floor',round(ok.mean()*100),'%')
from PIL import Image;im=np.stack([o]*3,2);im[((c[:,1]+100)*2).astype(int),((c[:,0]+150)*2).astype(int)]=[255,60,0];Image.fromarray(im).resize((1200,800),0).save('/tmp/floor.png')
