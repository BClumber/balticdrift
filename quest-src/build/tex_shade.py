# Close-up detail maps shared by every material: R,G = normal, B = height (128 = level). Lossless, both tile.
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
N=512;O=sys.argv[1] if len(sys.argv)>1 else '../game/tex/';r=np.random.default_rng(5)
fy=np.fft.fftfreq(N)[:,None]*N;fx=np.fft.fftfreq(N)[None,:]*N
def nz(cx,cy,p=1.5):
    f=np.sqrt((fx/cx)**2+(fy/cy)**2);a=1/(1+f*f)**p;a[0,0]=0;n=np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*a).real;return n/n.std()
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def slits(n,l0,l1,ang,w=1,sup=3): # soft scratches or pores, wrapped, drawn oversize then shrunk
    M=N*sup;h=Image.new('F',(M,M));d=ImageDraw.Draw(h)
    for _ in range(n):
        x,y=r.random(2)*M;a=(r.random()*2-1)*ang;L=(l0+r.random()**2*(l1-l0))*sup;v=.35+.65*r.random();q=np.array(h.size)
        for ox in(-M,0,M):
            for oy in(-M,0,M):
                X,Y=x+ox,y+oy
                if -L<X<M+L and -L<Y<M+L: d.line([X,Y,X+np.cos(a)*L,Y+np.sin(a)*L],fill=v,width=int(w*sup*(.6+.8*r.random()))or 1)
    A=np.array(h).reshape(N,sup,N,sup).mean((1,3));return A
def save(n,h,ns,lv=32):
    h=(h-h.mean())/h.std();dx=(np.roll(h,-1,1)-np.roll(h,1,1))*ns;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*ns
    v=np.stack([-dx,dy],-1)/np.sqrt(1+dx*dx+dy*dy)[...,None];v=v-v.mean((0,1));c=np.concatenate([v*.5+.5,np.clip(.5+h*.13,0,1)[...,None]],-1)
    c=np.round(np.clip(c,0,1)*lv*2)/(lv*2);Image.fromarray((c*255).round().astype('u1')).save(O+n+'.webp',lossless=True,quality=100,method=6);print(n,h.min(),h.max(),v.std())
pits=S(1.7,2.6,nz(70,70,2.2));grain=nz(150,150,1.6);sand=S(1.2,2.2,nz(120,120,2))
save('detail',nz(18,18,1.6)*.45+grain*.75+sand*.8-pits*2.6-slits(26,20,120,3.14,1)*1.2,.22,14)
po=slits(1500,5,34,.03,1.5);fib=nz(5,150,1.1);fine=nz(14,240,1.)
save('detailw',nz(3,26,1.6)*.45+fib*.6+fine*.35-nd.gaussian_filter(po,(.35,.8),mode='wrap')*4.2-slits(10,30,140,3.14,1)*.8,.20)
S2=Image.new('RGB',(1536,1024))
for i,n in enumerate(['detail','detailw']):
    a=Image.open(O+n+'.webp').convert('RGB');S2.paste(a,(0,i*512));t=np.array(a)[...,2];b=Image.fromarray(np.tile(t,(2,2)));S2.paste(b.resize((512,512)).convert('RGB'),(512,i*512));S2.paste(Image.fromarray(t[:170,:170]).resize((512,512)).convert('RGB'),(1024,i*512))
S2.save('/tmp/detail.png')
