# linen, cotton twill and leather: small tiles, colour (light, tinted by the mesh) plus relief
import numpy as np
from PIL import Image
from scipy import ndimage as nd,fft
R=np.random.default_rng(4);N=1024;y,x=np.mgrid[0:N,0:N]/N
def nz(f,p=2.):
    q=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.fftfreq(N)*N));a=1/(1+(q/f)**2)**p;a[0,0]=0;n=fft.ifft2(fft.fft2(R.standard_normal((N,N)))*a).real;return n/n.std()
def save(n,c,h,k,q=82):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;m=np.stack([-gx,gy,np.ones_like(h)],-1);m/=np.linalg.norm(m,axis=-1,keepdims=True)
    im=lambda a:Image.fromarray((np.clip(a,0,1)*255).astype('u1'))
    im(c).resize((512,512),1).save('../game/tex/%s.webp'%n,quality=q,method=6);im(m*.5+.5).resize((512,512),1).save('../game/tex/%s_n.webp'%n,quality=78,method=6)
def weave(T,twill,slub):
    wu=nz(6)*.10+nz(30)*.05;wv=nz(6)*.10+nz(30)*.05;u=x*T+wu;v=y*T+wv;iu=np.floor(u).astype(int)%T;iv=np.floor(v).astype(int)%T
    fu,fv=u%1-.5,v%1-.5;tu=1+slub*nd.gaussian_filter1d(R.standard_normal((T,N)),40,1,mode='wrap')*8;tv=1+slub*nd.gaussian_filter1d(R.standard_normal((T,N)),40,1,mode='wrap')*8
    wu_=tu[iu,(y*N).astype(int)];wv_=tv[iv,(x*N).astype(int)]
    over=((iu+iv)%4<2) if twill else ((iu+iv)%2==0)
    warp=np.sqrt(np.clip(1-(fu/(.52*wu_))**2,0,1))*(.62+.38*np.cos(fv*np.pi)*np.where(over,1,-1));weft=np.sqrt(np.clip(1-(fv/(.52*wv_))**2,0,1))*(.62-.38*np.cos(fu*np.pi)*np.where(over,1,-1))
    h=np.maximum(warp,weft);top=warp>weft;ca=R.normal(0,1,T);cb=R.normal(0,1,T);tone=np.where(top,ca[iu],cb[iv]);fib=nd.gaussian_filter(R.standard_normal((N,N)),(3,.6),mode='wrap')*top+nd.gaussian_filter(R.standard_normal((N,N)),(.6,3),mode='wrap')*~top
    return h+fib*.25,top,tone
h,top,t=weave(72,0,.35);l=.60+.30*np.clip(h,0,1.1)+.022*t+.02*nz(5);save('linen',np.stack([l,l*.985,l*.95],-1),h,1.5)
h,top,t=weave(96,1,.2);l=np.where(top,.66,.86)*(.68+.36*np.clip(h,0,1.1))+.018*t+.03*nz(6);save('twill',np.stack([l,l*.985,l*.96],-1),h,1.4)
# leather: wrinkled cells, pores, scuffs
P=R.random((2600,2));from scipy.spatial import cKDTree
T=cKDTree(np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]));w=np.stack([y+nz(14)*.004,x+nz(14)*.004],-1);d,_=T.query(w.reshape(-1,2),2);e=(d[:,1]-d[:,0]).reshape(N,N)*52;h=1-np.exp(-e*3.2);h=h*.8+nz(120)*.05+nz(9)*.16
s=np.clip(nz(4)*.5+nz(16)*.35,-1,2);l=.70+.20*h+.055*s+.02*nz(60);sc=np.clip(nz(3)-1.0,0,1)*np.clip(nz(90),0,2)*.10;l=l+sc;save('leather',np.stack([l,l*.965,l*.92],-1),h,2.2)
