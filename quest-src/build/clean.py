import pickle,numpy as np
from PIL import Image
from scipy import ndimage as nd
from bake import labels
import sys
for f in(sys.argv[1:] or ('shop','attic','clock','wing')):
    for z in pickle.load(open(f+'.pkl','rb')):
        a=np.load(z.name+'.npy').astype('f4');lab=labels(z);
        for it in range(2):
            l=a.mean(-1);m=nd.median_filter(l,5);bad=l>m*1.18+.012;b=np.stack([nd.median_filter(a[...,c],5) for c in range(3)],-1);a[bad]=b[bad]
        acc=np.zeros_like(a);wt=np.zeros(a.shape[:2]);l0=np.log(a.mean(-1)+.02)
        for rep in range(2 if z.name in('rack','clock') else 1):
         pass
        for dy in range(-3,4):
            for dx in range(-3,4):
                q=np.roll(a,(dy,dx),(0,1));w=np.exp(-(dx*dx+dy*dy)/5.)*(np.roll(lab,(dy,dx),(0,1))==lab)*np.exp(-((np.log(q.mean(-1)+.02)-l0)/(.75 if z.name in('rack','clock') else .4))**2);acc+=q*w[...,None];wt+=w
        a=acc/wt[...,None];e=np.sqrt(np.clip(a/8,0,1));Image.fromarray((e*255+np.random.random(e.shape)).clip(0,255).astype('u1')).save('../game/lm_%s.webp'%z.name,quality=91,method=6);print(z.name)
