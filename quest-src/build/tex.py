import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
N=1024;O='../game/tex/';R=np.random.default_rng(7)
fy=np.fft.fftfreq(N)[:,None]*N;fx=np.fft.fftfreq(N)[None,:]*N
def nz(cx,cy,p=2.0,seed=None):            # tileable noise, cx/cy = feature count along x/y
    r=np.random.default_rng(seed) if seed is not None else R
    f=np.sqrt((fx/cx)**2+(fy/cy)**2);a=1/(1+f**2)**(p/1.0);a[0,0]=0
    n=np.fft.ifft2(np.fft.fft2(r.standard_normal((N,N)))*a).real;return n/n.std()
def S(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def mix(a,b,t): t=t[...,None] if t.ndim==2 else t;return np.array(a)*(1-t)+np.array(b)*t
Y,X=np.mgrid[0:N,0:N]/N
def save(n,c,h,ns,q=88,sz=1024):
    c=np.clip(c,0,1);Image.fromarray((c*255+R.random(c.shape)-.5).clip(0,255).astype('u1')).resize((sz,sz),3).save(O+n+'.webp',quality=q,method=6)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*ns;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*ns
    v=np.stack([-dx,dy,np.ones_like(h)],-1);v/=np.linalg.norm(v,axis=-1,keepdims=True)
    Image.fromarray(((v*.5+.5)*255).astype('u1')).resize((512,512),3).save(O+n+'_n.webp',quality=86,method=6)
def wood(n,early,late,dark,rings,warp,pore,fig=0.,ray=0.,seed=1):
    global R;R=np.random.default_rng(seed)
    w=nz(1.2,2.2,2.4)*warp+nz(3,5,2)*warp*.18+nz(8,20,2)*.012
    p=(Y+w*.09)*rings+nz(1.5,3,2)*.35;t=p%1
    ring=S(.25,.93,t)*(1-S(.93,1.,t))**1.2;amp=.65+.35*S(-1,1,nz(1,6,2))
    fib=nz(5,260,1.2);fib2=nz(14,400,1.);br=nz(2,3,2)
    c=mix(early,late,ring*amp);c=c*(1+.045*fib[...,None]+.03*fib2[...,None]+.05*br[...,None])
    po=S(1.5,2.6,nz(26,420,1.1)+ring*.4*(pore>.3))*pore;c=mix(c,dark,np.clip(po,0,1)*.8)
    if fig: c*=(1+fig*nz(22,3,2.4))[...,None]
    if ray: r=S(2.1,3,nz(60,120,1.6))*ray;c=mix(c,np.array(early)*1.12,r)
    save(n,c,ring*.35+fib*.06-po*1.1,2.2)
wood('pine',(.90,.72,.47),(.74,.48,.24),(.42,.24,.11),13,1.0,.10,seed=3)
wood('birch',(.93,.80,.60),(.86,.69,.46),(.62,.42,.24),9,1.3,.22,fig=.03,seed=5)
wood('oak',(.76,.57,.36),(.60,.41,.23),(.30,.18,.09),15,.8,1.0,ray=.5,seed=9)
wood('walnut',(.40,.255,.165),(.25,.145,.09),(.10,.055,.035),12,1.5,.75,fig=.05,seed=12)
R=np.random.default_rng(21) # plywood edge: 13 plies up the V axis, once per tile
k=13;l=Y*k;i=np.minimum(l.astype(int),k-1);t=l-i;cr=(i%2==0)
base=np.where(cr[...,None],np.array([.90,.76,.55]),np.array([.70,.49,.29]))*(1+(R.random(k)[i]*.12-.06)[...,None])
fb=nz(5,300,1.2);sp=nz(130,150,1.2);c=base*(1+np.where(cr,fb*.05,sp*.09))[...,None];gl=(1-S(0,.07,t))+S(.93,1,t);c=mix(c,(.30,.18,.10),np.clip(gl,0,1)*.75)
void=S(2.6,3.2,nz(14,60,2))*(~cr);c=mix(c,(.08,.05,.03),void);save('plyedge',c,-gl*.8+np.where(cr,fb*.1,sp*.18)-void*2,1.6)
R=np.random.default_rng(22) # end grain
d=np.sqrt((X-.5)**2*.6+(Y+.65)**2);  # mirrored so it tiles in x
r=(d*26+nz(3,3,2)*.25)%1;ring=S(.2,.92,r)*(1-S(.92,1,r));po=S(1.4,2.4,nz(170,170,1.2));chk=S(2.7,3.3,nz(6,60,2)+0*Y)
c=mix((.80,.62,.40),(.56,.36,.19),ring)*(1+.07*nz(90,90,1.4)[...,None]+.06*nz(2,2)[...,None]);c=mix(c,(.28,.17,.09),po*.6);save('endgrain',c,ring*.3-po*.7+nz(6,130,1.3)*.12,1.6)
R=np.random.default_rng(23) # shop concrete
b=nz(3,3,1.6);m=nz(14,14,1.5);f=nz(150,150,1.2);c=np.array([.47,.455,.43])*(1+.10*b+.06*m+.05*f)[...,None]
st=S(.9,2.2,nz(5,5,2));c=mix(c,(.27,.235,.20),st*.45);
cr=np.abs(nz(5,5,2.6)+.15*nz(30,30,2));ck=(1-S(.0,.018,cr))*S(.2,1.2,nz(2,2,2));c=mix(c,(.14,.125,.11),ck*.85);agg=S(2,2.8,nz(110,110,1.8));c=mix(c,(.62,.59,.54),agg*.5);save('concrete',c,m*.10+f*.10-ck*1.6,1.8)
R=np.random.default_rng(24) # painted brick, 4 wide 12 high
bh=12;bw=4;row=(Y*bh).astype(int);u=(X*bw+.5*(row%2))%1;v=Y*bh%1;wob=nz(30,30,1.6)*.012
ed=np.minimum(np.minimum(u,1-u)*(1/bw)/(1/bh)*1.0,np.minimum(v,1-v))+wob;mo=1-S(.05,.11,ed)
idn=np.random.default_rng(2).random((bh,bw+1))[row,((X*bw+.5*(row%2))%bw).astype(int)]
c=np.array([.80,.765,.70])*(1+.05*(idn-.5)+.035*nz(6,6)+.03*nz(120,120,1.3))[...,None];c=mix(c,(.60,.56,.50),mo*.75)
pe=S(1.45,1.7,nz(9,9,1.7)+.25*nz(60,60,1.5)+.3*(idn-.5))*(1-mo*.6);c=mix(c,np.array([.56,.27,.18])*(1+.12*nz(40,40)[...,None]),pe);save('brick',c,-mo*1.6+nz(60,60,1.4)*.18-pe*.35,2.0)
R=np.random.default_rng(25) # neutral wear for metal, paint, plastic (tinted per part)
s=np.zeros((N,N))
im=Image.new('F',(N*2,N*2));dr=ImageDraw.Draw(im)
for _ in range(900):
    x,y=R.random(2)*N+N/2;a=R.random()*6.28;L=R.random()**2*260+10;dr.line([x,y,x+np.cos(a)*L,y+np.sin(a)*L],fill=float(R.random()),width=1)
s=np.array(im);s=np.maximum(np.maximum(s[:N,:N],s[N:,N:]),np.maximum(s[:N,N:],s[N:,:N]));s=nd.gaussian_filter(s,.6,mode='wrap')
g=.84+.045*nz(4,4)+.03*nz(3,300,1.1)+.02*nz(90,90,1.3)-s*.22-S(1.3,2.6,nz(8,8,1.7))*.18;save('wear',np.repeat(g[...,None],3,2),-s*.5+nz(3,300,1.1)*.03,1.2)
R=np.random.default_rng(26) # sawdust: chips and curls
h=nz(120,120,1.3)*.5+nz(30,30,1.6)*.4;c=np.array([.86,.70,.47])*(1+.05*nz(5,5)+.03*nz(60,60))[...,None];c=c*(1+.10*nz(220,220,1.2)[...,None])
im=Image.new('RGBA',(N,N));dr=ImageDraw.Draw(im,'RGBA');hh=Image.new('F',(N,N));dh=ImageDraw.Draw(hh)
for _ in range(2600):
    x,y=R.random(2)*N;a=R.random()*3.14;L=4+R.random()**2*22;w=int(1+R.random()*4);t=R.random();col=tuple(int(q) for q in np.array([235,196,140])*(.66+.42*t)*np.array([1,1-.06*t,1-.1*t]))
    for ox in(-N,0,N):
        for oy in(-N,0,N):
            if -30<x+ox<N+30 and -30<y+oy<N+30: dr.line([x+ox,y+oy,x+ox+np.cos(a)*L,y+oy+np.sin(a)*L],fill=col+(210,),width=w);dh.line([x+ox,y+oy,x+ox+np.cos(a)*L,y+oy+np.sin(a)*L],fill=1+t*1.6,width=w)
q=np.array(im)/255.;c=mix(c,q[...,:3],q[...,3]);save('dust',c,h*.8+nd.gaussian_filter(np.array(hh),.7),1.5)
# printed things
def F(s,b=1):
    import glob
    c=[f for f in glob.glob('/usr/share/fonts/truetype/**/*.ttf',recursive=True)];p=[f for f in c if ('DejaVuSansCondensed-Bold.' in f or 'LiberationSansNarrow-Bold.' in f)] or [f for f in c if 'Bold.' in f];return ImageFont.truetype(p[0],s)
im=Image.new('RGB',(2048,2048),(240,232,214));d=ImageDraw.Draw(im)
def ct(x,y,s,sz,f): d.text((x,y),s,font=F(sz),fill=f,anchor='mm')
# 0,0 1024x1024 : glue label | tape | sandpaper back | journal page symbols | sign | ruler
d.rectangle([0,0,511,767],fill=(222,150,38));d.rectangle([0,250,511,520],fill=(38,44,60));ct(256,130,'BENCH',110,(38,44,60));ct(256,215,'BUDDY',74,(38,44,60));ct(256,340,'WOOD GLUE',84,(245,228,190));ct(256,440,'grabs fast  holds forever',34,(222,150,38));ct(256,640,'16 FL OZ',60,(38,44,60))
d.rectangle([512,0,1023,511],fill=(192,58,40));ct(768,150,'LONGFELLOW',74,(250,236,205));ct(768,290,'25',190,(250,236,205));ct(768,420,'FEET',64,(250,236,205))
d.rectangle([1024,0,1535,511],fill=(178,150,112))
for a in range(4):
    for b in range(4): d.text((1040+b*128,20+a*128),'P80',font=F(40),fill=(120,88,60))
d.rectangle([0,1024,2047,1279],fill=(246,196,44)) # folding rule, 24 inches per strip
for i in range(24*16):
    x=i*2048/384;h=120 if i%16==0 else 84 if i%8==0 else 58 if i%4==0 else 34;d.line([x,1024,x,1024+h],fill=(30,28,24),width=3 if i%16==0 else 2);d.line([x,1279,x,1279-h],fill=(30,28,24),width=2)
for i in range(1,24): ct(i*2048/24,1152,str(i),72,(30,28,24))
d.rectangle([0,1280,2047,1535],fill=(31,42,68));ct(1024,1375,'BARNEY & CAREY LUMBER',150,(240,228,200));ct(1024,1485,'HARDWOODS  •  MILLWORK  •  EST. AVON, MASS.',58,(214,170,90))
d.rectangle([1536,0,2047,511],fill=(236,226,200));ct(1792,90,'SAFETY',92,(180,44,32));ct(1792,175,'STARTS HERE',58,(40,40,44))
for i in range(5): d.line([1590,250+i*50,1990-((i*37)%90),250+i*50],fill=(90,84,74),width=10)
d.rectangle([512,512,1023,1023],fill=(44,74,60));ct(768,700,'FIGURED',92,(238,222,180));ct(768,810,'MAPLE',120,(238,222,180));ct(768,920,'a field guide',44,(214,170,90))
d.rectangle([0,768,511,1023],fill=(120,36,34));ct(256,860,'JOINERY',90,(238,222,180));ct(256,950,'volume II',48,(214,170,90))
d.rectangle([1024,512,2047,1023],fill=(206,170,120));ct(1536,680,'FRAGILE',170,(150,50,34));ct(1536,850,'THIS WAY UP',100,(80,56,36))
a=np.asarray(im)/255.;a=a*(1+.05*nd.zoom(nz(6,6),2,order=1)+.03*nd.zoom(nz(200,200,1.2),2,order=1))[...,None];Image.fromarray((a.clip(0,1)*255).astype('u1')).save(O+'print.webp',quality=88,method=6)
