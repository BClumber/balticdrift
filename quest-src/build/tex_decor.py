# printed labels (tex/print.webp) and the decal atlas (tex/decal.webp). run: python3 tex_decor.py [print] [decal]; then decor_place.py lays the decals
import sys,subprocess,numpy as np
from math import *
from scipy import ndimage as nd
from PIL import Image,ImageDraw,ImageFont,ImageFilter
OUT='../game/tex/';R=np.random.default_rng(11);_f={}
def F(n,s):
    if n not in _f: _f[n]=subprocess.check_output(['fc-match','-f','%{file}|%{index}',n]).decode().split('|')
    p,i=_f[n];f=ImageFont.truetype(p,int(s),index=int(i or 0)&0xffff)
    try: f.set_variation_by_axes([{'Weight':900 if 'black' in n else 700 if 'bold' in n else 480,'Optical Size':14,'Optical size':14}.get(a['name'].decode() if isinstance(a['name'],bytes) else a['name'],a['default']) for a in f.get_variation_axes()])
    except OSError: pass
    return f
def nz(h,w,fy,fx=None,p=1.):
    """soft noise, 0 mean 1 dev; fx, fy: feature counts across the picture"""
    fx=fx or fy;o=np.zeros((h,w),np.float32);a=1.;fy=float(fy);fx=float(fx)
    for _ in range(4):
        gh,gw=int(min(h,fy))+3,int(min(w,fx))+3;g=R.standard_normal((gh,gw)).astype(np.float32);o+=a*np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC));a*=.5**p;fy*=2.1;fx*=2.1
    return (o-o.mean())/(o.std()+1e-6)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,m:a*(1-m[...,None])+np.asarray(b,np.float32)*m[...,None]
C=lambda h:np.array([h>>16&255,h>>8&255,h&255],np.float32)/255
class P:
    """a sheet of paper or enamel that takes ink: draw masks big, print them, wear them, squash into the baked rectangle"""
    def __init__(s,w,h,col): s.w,s.h=w,h;s.a=np.ones((h,w,3),np.float32)*C(col);s.q=np.zeros((h,w),np.float32)
    def m(s,f):
        i=Image.new('L',(s.w,s.h));f(ImageDraw.Draw(i),i);return np.asarray(i,np.float32)/255
    def ink(s,f,col,k=.95,press=.5,slip=0):
        m=s.m(f) if callable(f) else f
        if slip: m=nd.shift(m,(slip,-slip),order=1)
        # letterpress: paper tooth shows through, a darker squeezed rim at the edge of every shape
        g=nz(s.h,s.w,s.h/5);b=nz(s.h,s.w,7);t=np.clip(k-press*(.30*sst(.7,2.1,g)+.10*sst(.4,1.8,b)),0,1);soft=nd.gaussian_filter(m,2.2);rim=m*sst(.98,.6,soft)
        s.a=mix(s.a,C(col),m*t);s.a*=1-(.13*press*rim*t)[...,None];s.q=np.maximum(s.q,m);return m
    def text(s,x,y,t,font,sz,col,sx=1.,anchor='mm',track=0,**k): return s.ink(s.tm(x,y,t,font,sz,sx,anchor,track),col,**k)
    def tm(s,x,y,t,font,sz,sx=1.,anchor='mm',track=0,fit=None):
        f=F(font,sz);L=sum(f.getlength(c) for c in t)+track*(len(t)-1) if track else f.getlength(t);w=int(L+sz);h=int(sz*1.8);i=Image.new('L',(w,h));d=ImageDraw.Draw(i)
        if track:
            u=sz/2
            for c in t: d.text((u,h/2),c,font=f,fill=255,anchor='lm');u+=f.getlength(c)+track
        else: d.text((w/2,h/2),t,font=f,fill=255,anchor='mm')
        if fit: sx=fit/L
        i=i.resize((max(1,int(w*sx)),h),Image.LANCZOS);o=Image.new('L',(s.w,s.h));bx=i.getbbox();cy=(bx[1]+bx[3])/2;ax=x-i.width/2 if anchor[0]=='m' else x-sz*sx/2;o.paste(i,(int(ax),int(y-cy)));return np.asarray(o,np.float32)/255
    def foil(s,m,hue=0xd9aa4e,k=1.):
        """stamped gold: bright and dark streaks, flaked where thumbs go, pressed into the cloth"""
        y,x=np.mgrid[0:s.h,0:s.w];l=.5+.5*np.sin((x*.9+y*.6)/s.w*9+nz(s.h,s.w,3)*.6);c=C(hue)*(.72+.62*l[...,None]**2);fl=sst(1.0,1.5,nz(s.h,s.w,26)+.35*nz(s.h,s.w,110))
        e=nd.gaussian_filter(m,1.6);d=(nd.shift(e,(1.5,1.5))-nd.shift(e,(-1.5,-1.5)));t=m*(1-fl*.85)*k;s.a=s.a*(1-t[...,None])+c.clip(0,1)*t[...,None];s.a*=(1-.35*d.clip(-.6,.6))[...,None]
    def age(s,spots=.3,shade=.12,edge=.2,crease=0):
        h,w=s.h,s.w;y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y))/min(h,w);n=nz(h,w,5);s.a*=(1+.05*n+.022*nz(h,w,h/3))[...,None]
        s.a*=1-(edge*np.exp(-e*22)*(.7+.5*n).clip(0,1.4))[...,None]*np.array([.6,.9,1.25]);fx=sst(1.9,3.0,nz(h,w,38));s.a*=1-(spots*fx)[...,None]*np.array([.35,.6,.9]);s.a*=(1-shade*(y/h-.4))[...,None]
        for _ in range(crease):
            a=R.random()*pi;c0,c1=R.random(2);d=(x/w-c0)*sin(a)+(y/h-c1)*cos(a)+.006*nz(h,w,4);s.a*=(1+.16*np.exp(-(d*260)**2)-.12*np.exp(-((d-.004)*220)**2))[...,None]
    def worn(s,col,edge=.02,scr=10,amt=1.,corner=.05,scol=None):
        """rubbed edges and corners plus scratches down to what is underneath"""
        h,w=s.h,s.w;M=min(h,w);y,x=np.mgrid[0:h,0:w];ex=np.minimum(x,w-1-x)/M;ey=np.minimum(y,h-1-y)/M;n=nz(h,w,16)+.5*nz(h,w,70);d=np.minimum(ex,ey)-edge*(.35+.55*n);cd=np.hypot(ex,ey)-corner*(1+.35*n);m=np.maximum(sst(.006,-.004,d),sst(.008,-.004,cd))*amt
        def sc(dr,i):
            for _ in range(scr):
                a=R.normal(.3,.7);l=R.random()**2*M*.5+8;x0,y0=R.random()*w,R.random()*h;dr.line([x0,y0,x0+cos(a)*l,y0+sin(a)*l],fill=int(60+R.random()*150),width=1+int(R.random()*2.3))
        k=s.m(sc)*(.5+.5*(nz(h,w,60)>-.2));s.a=mix(s.a,C(scol or col),k*.7);s.a=mix(s.a,C(col)*1.,m);s.a*=(1+.05*nz(h,w,h/3)*m)[...,None]
    def out(s,w,h): return np.asarray(Image.fromarray((s.a.clip(0,1)*255).astype('u1')).resize((w,h),Image.LANCZOS))
def cloth(s,k=.10):
    h,w=s.h,s.w;y,x=np.mgrid[0:h,0:w];s.a*=(1+k*(.5*np.sin(x*2*pi/6+.8*nz(h,w,60))*np.sign(np.sin(y*pi/6))+.5*np.sin(y*2*pi/6)*.6+.35*nz(h,w,h/2.5)))[...,None]
def leaf(cx,cy,r,rot=0):
    H=[(0,1.0),(.10,.62),(.30,.74),(.26,.38),(.62,.62),(.66,.44),(.98,.34),(.78,.12),(.86,-.02),(.44,-.24),(.50,-.40),(.06,-.32)];p=H+[(-a,b) for a,b in H[::-1]];return [(cx+r*(a*cos(rot)+b*sin(rot)),cy-r*(b*cos(rot)-a*sin(rot))) for a,b in p]
def ring(d,cx,cy,r,w,fill=255): d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=fill,width=int(w))
def arc(s,cx,cy,r,t,font,sz,a0,sp=1.0,flip=False):
    i=Image.new('L',(s.w,s.h));f=F(font,sz);L=[f.getlength(c)*sp for c in t];T=sum(L)/r;a=a0-(T/2)*(-1 if flip else 1)
    for c,l in zip(t,L):
        st=l/r/2*(-1 if flip else 1);a+=st;g=Image.new('L',(int(sz*2),int(sz*2)));ImageDraw.Draw(g).text((sz,sz),c,font=f,fill=255,anchor='mm');dg=-degrees(a)-(180 if flip else 0);g=g.rotate(dg,Image.BICUBIC);x=cx+r*sin(a);y=cy-r*cos(a);i.paste(255,(int(x-sz),int(y-sz)),g);a+=st
    return np.asarray(i,np.float32)/255
def half(s,g,col,cell=9,ang=.4,k=.9):
    """halftone screen of a 0..1 tone picture"""
    y,x=np.mgrid[0:s.h,0:s.w];u=(x*cos(ang)+y*sin(ang))*2*pi/cell;v=(-x*sin(ang)+y*cos(ang))*2*pi/cell;t=(np.cos(u)+np.cos(v))/4+.5;s.a=mix(s.a,C(col),sst(-.12,.12,g-t)*k)
def tiny(s,x0,y0,w,n,lh,col,k=.8,font='Bitter',sz=None,lines=None,align='l'):
    Z=lines or ['Apply a thin even coat to both faces.','Clamp thirty minutes, leave overnight.','Wipe squeeze-out with a damp rag.','Do not let the cat help.','Keep from freezing. Shake if settled.','Shop use only. Not a food product.','Stir well. Cap tightly after use.']
    m=np.zeros((s.h,s.w),np.float32)
    for i in range(n): m=np.maximum(m,s.tm(x0 if align=='l' else x0+w/2,y0+i*lh,Z[i%len(Z)],font,sz or lh*.7,anchor='lm' if align=='l' else 'mm'))
    s.ink(m,col,k=k,press=.6)
def prints():
    A=np.asarray(Image.open('print0.png').convert('RGB')).copy()
    if 1: # glue bottle, 13.8 round by 3.55 high; the front is printed twice so one always faces out
        s=P(2976,768,0xe0982a);nv,cr=0x232b40,0xf6e6bd
        for o in(0,1488):
            cx=o+500;y,x=np.mgrid[0:768,0:2976];a=np.arctan2(y-330,x-cx);w=(np.abs(x-cx)<500);s.a=mix(s.a,C(0xf0b548),(sst(-.1,.1,np.sin(a*22))*w*.75).astype(np.float32));half(s,(.62-np.hypot(x-cx,(y-330)*1.2)/760).clip(0,.8)*w,0xfbdc8e,11)
            s.ink(lambda d,i:d.rectangle([o,392,o+1000,600],fill=255),nv);s.ink(lambda d,i:[d.rectangle([o,378,o+1000,385],fill=255),d.rectangle([o,607,o+1000,614],fill=255)],nv)
            sh=s.tm(cx+9,150,'BENCH','Archivo Black',215,fit=800);s.ink(sh,0xb8431f);s.text(cx,141,'BENCH','Archivo Black',215,nv,sx=800/F('Archivo Black',215).getlength('BENCH'))
            s.text(cx,310,'BUDDY','Archivo Black',120,cr if 0 else 0xb8431f,sx=1.05,track=26);s.ink(lambda d,i:[d.polygon([(o+60,310),(o+190,296),(o+190,324)],fill=255),d.polygon([(o+940,310),(o+810,296),(o+810,324)],fill=255)],nv)
            s.text(cx,468,'WOOD GLUE','Anton',135,cr,sx=1.38,track=8);s.text(cx,562,'GRABS FAST  ·  HOLDS FOREVER','DM Sans:bold',40,0xe9a93a,sx=1.25)
            s.text(cx,660,'16 FL OZ','Archivo Black',76,nv,sx=1.2);s.text(cx,724,'SHOP STRENGTH  No. 9','Bitter:bold',34,nv,sx=1.2)
            # side panel: directions
            s.ink(lambda d,i:d.rounded_rectangle([o+1035,26,o+1455,742],18,fill=255),cr,press=.2);s.ink(lambda d,i:d.rounded_rectangle([o+1047,38,o+1443,730],12,outline=255,width=5),nv);s.text(o+1245,84,'DIRECTIONS','Anton',56,0xb8431f,sx=1.2);tiny(s,o+1070,146,350,7,34,nv,sz=19)
            s.ink(lambda d,i:[d.line([o+1066,390,o+1424,390],fill=255,width=4)]+[d.rectangle([o+1090+k*11.5,600,o+1090+k*11.5+[3,6,4,8][int(q)],702],fill=255) for k,q in enumerate(R.integers(0,4,27))],nv)
            s.ink(lambda d,i:[d.rectangle([o+1080,425,o+1250,560],outline=255,width=7),d.rectangle([o+1240,425,o+1410,560],outline=255,width=7)]+[d.polygon([(o+1215,432+k*44),(o+1262,425+k*44),(o+1262,458+k*44),(o+1215,451+k*44)],fill=255) for k in range(3)],nv)
        s.age(.35,.10,.10)
        def drip(d,i):
            for k in range(5):
                x=(k*610+330+R.random()*150)%2976;w=16+R.random()*26;l=60+R.random()**2*520;d.rectangle([x,0,x+w,l],fill=255);d.ellipse([x-6,l-w*.7,x+w+6,l+w*.9],fill=255)
        m=nd.gaussian_filter(s.m(drip),2.4);s.a=mix(s.a,C(0xe9d9a8),m*.9);g=nd.gaussian_filter(m,4);s.a*=(1+.5*(nd.shift(g,(3,3))-nd.shift(g,(-3,-3))).clip(-.3,.3))[...,None]
        s.worn(0xe9dcbc,.005,60,1,.012);A[0:768,0:512]=s.out(512,768)
    if 1: # tape measure plate, enamel on steel
        s=P(1024,1024,0xb8341f);y,x=np.mgrid[0:1024,0:1024];r=np.hypot(x-512,y-512);s.a*=(1.12-.25*r/720)[...,None];bk,cr=0x1f1d20,0xf7e8c6
        s.ink(lambda d,i:d.rounded_rectangle([34,34,990,990],70,outline=255,width=16),cr,press=.15);s.ink(lambda d,i:d.ellipse([110,110,914,914],fill=255),bk,press=.1);s.foil(s.m(lambda d,i:(ring(d,512,512,402,14),ring(d,512,512,290,7))));s.ink(lambda d,i:d.ellipse([232,232,792,792],fill=255),cr,press=.15)
        half(s,((r<278)*(.05+(y-512)/900).clip(0,.6)).astype(np.float32),0xe39a35,12);s.foil(arc(s,512,512,345,'LONGFELLOW','Archivo Black',92,0,1.06));s.foil(arc(s,512,512,345,'POWER RETURN · LOCKING','DM Sans:bold',44,pi,1.1,True))
        s.ink(s.tm(520,480,'25','Anton',330,1.12),0xb8341f);s.text(512,470,'25','Anton',330,bk,sx=1.12);s.text(512,696,'FEET','Archivo Black',74,0xb8341f,track=14)
        for q,t in((-1,'1 IN'),(1,'WIDE')): s.text(512+q*365,935,t,'Anton',44,cr)
        s.text(512,955,'EASY READ BLADE','DM Sans:bold',30,cr);s.age(.1,.1,.12);s.worn(0xa9a59c,.004,55,1,.03,0xd8cfc0);A[0:512,512:1024]=s.out(512,512)
    if 1: # back of the sandpaper, latex paper with a running print
        s=P(1024,1024,0xb2966f);h=1024;fb=s.m(lambda d,i:[d.line([a,b,a+cos(c)*l,b+sin(c)*l],fill=int(70+R.random()*120),width=1) for a,b,c,l in zip(R.random(2600)*h,R.random(2600)*h,R.random(2600)*6.3,8+R.random(2600)*26)]);s.a*=(1-.16*fb+.05*nz(h,h,240))[...,None]
        i=Image.new('L',(1500,1500));d=ImageDraw.Draw(i)
        for k in range(12):
            u=-((k*173)%420)
            while u<1500: d.text((u,k*128+30),'P80',font=F('Archivo Black',78),fill=255,anchor='lm');d.text((u+190,k*128+14),'GRITWELL',font=F('Anton',38),fill=255,anchor='lm');d.text((u+190,k*128+52),'ALUM. OXIDE  OPEN COAT',font=F('DM Sans:bold',19),fill=255,anchor='lm');u+=460
        m=np.asarray(i.rotate(24,Image.BICUBIC).crop((238,238,1262,1262)),np.float32)/255;s.ink(m,0x5c3a22,k=.8,press=1.0);s.age(.3,.05,.12,5);s.worn(0xcdb48e,.01,30,.8,.03);A[0:512,1024:1536]=s.out(512,512)
    if 1: # the page from the Master's journal (1.5 wide by 1.1 high): leaf, saw, acorn
        s=P(1396,1024,0xe9dcba);ik,rd=0x33261c,0x9a3520;h,w=1024,1396;s.ink(lambda d,i:[d.line([60,170+k*62,w-50,170+k*62],fill=255,width=2) for k in range(14)],0x8fa0a6,k=.35,press=.6);s.ink(lambda d,i:d.line([118,0,118,h],fill=255,width=3),rd,k=.4)
        s.text(w/2+30,92,'For my box','TeX Gyre Chorus',112,ik,k=.88);s.ink(lambda d,i:d.line([(430+k*6,152+4*sin(k*.21)) for k in range(100)],fill=255,width=5),ik)
        for k,t in enumerate(('a leaf that fell','a saw that sings','an acorn, small')): s.text(340+k*390,730,t,'TeX Gyre Chorus',60,ik,k=.85)
        s.text(720,840,'from which all springs','TeX Gyre Chorus',78,ik,k=.88);s.text(720,935,'left to right, slowly','TeX Gyre Chorus',50,rd,k=.8)
        def dr(d,i):
            L=lambda p,wd=6:d.line(p,fill=255,width=wd,joint='curve');q=leaf(340,420,185,.35);L(q+[q[0]],7);L([(340-70,600),(340+62,250)],5)
            for a in(-1,1): L([(330,430),(330+a*110,350)],4);L([(312,490),(312+a*90,470)],4)
            L([(590,350),(890,410),(890,500),(590,500),(590,350)],7);[L([(600+k*18,500),(609+k*18,524),(618+k*18,500)],5) for k in range(16)];L([(890,390),(960,370),(975,540),(890,520)],7);d.ellipse([912,420,944,478],outline=255,width=6)
            L([(1120+108*cos(a)*(1-.25*max(0,sin(a))**3),440+215*sin(a)) for a in np.linspace(0,pi,40)],7);L([(1120,652),(1120,678)],7);d.chord([995,345,1245,520],180,360,outline=255,width=7);L([(1120,350),(1135,295)],9)
            for k in range(9):
                for j in range(3): d.arc([1005+k*26,385+j*20-abs(k-4)*4,1030+k*26,405+j*20-abs(k-4)*4],0,180,fill=255,width=4)
        m=s.ink(dr,ik,k=.9);half(s,nd.gaussian_filter(m,14)*.55,ik,8,k=.4)
        y,x=np.mgrid[0:h,0:w];d=np.abs(np.hypot(x-1180,y-900)-165+5*nz(h,w,5));s.a*=1-(.30*np.exp(-(d/9)**2)*(1+.4*nz(h,w,7)).clip(0,2))[...,None]*np.array([.6,.85,1.2]);s.age(.5,.08,.34,4);s.worn(0xb99f72,.006,0,1,.02);A[0:512,1536:2048]=s.out(512,512)
    def cover(s,W,H,base,edge,deco,lines):
        cloth(s);s.a*=(1+.05*nz(H,W,4))[...,None];n=.05*H;g=.105*W
        s.foil(s.m(lambda d,i:[d.rectangle([g+n,n,W-n,H-n],outline=255,width=9),d.rectangle([g+n*1.5,n*1.5,W-n*1.5,H-n*1.5],outline=255,width=3)]+[d.polygon([(a,b-26),(a+26,b),(a,b+26),(a-26,b)],fill=255) for a in(g+n*2.6,W-n*2.6) for b in(n*2.6,H-n*2.6)]+[d.rectangle([a*W,0,a*W+b,H],fill=255) for a,b in((.012,7),(.030,14),(.055,4),(.072,14),(.086,5))]))
        s.a*=(1-.45*np.exp(-((np.arange(W)-g)/7)**2)+.12*np.exp(-((np.arange(W)-g-18)/9)**2))[None,:,None]
        s.foil(s.m(deco));cx=(g+W)/2
        for y,t,f,z,k in lines: s.foil(s.tm(cx,y*H,t,f,z,k,track=z*.06))
        s.age(.12,.1,.18);s.worn(edge,.004,26,1,.03);M=nz(H,W,3);s.a*=(1+.05*M)[...,None]
    if 1:
        W,H=1290,1024;s=P(W,H,0x2b4a3c);cx=(.105*W+W)/2;cover(s,W,H,0,0x9a8a68,lambda d,i:(d.polygon(leaf(cx,355,185),fill=255),d.line([(cx,560),(cx,420)],fill=255,width=11),[d.line([(cx,420),(cx+a,b)],fill=0,width=5) for a,b in((0,215),(-105,310),(105,310),(-80,395),(80,395))]),((.60,'FIGURED','Bitter:black',128,1.),(.735,'MAPLE','Bitter:black',150,1.08),(.845,'A FIELD GUIDE','Cardo:bold',52,1.),(.905,'E. H. THORNBURY','Cardo',36,1.)));A[512:1024,512:1024]=s.out(512,512)
        W,H=1330,1024;s=P(W,H,0x7c2321);cx=(.105*W+W)/2
        def dv(d,i):
            for k in range(5): x=cx-250+k*100;d.polygon([(x+16,170),(x+84,170),(x+66,262),(x+34,262)],fill=255)
            d.rectangle([cx-262,140,cx+262,166],fill=255);d.rectangle([cx-262,266,cx+262,292],fill=255);d.line([cx-300,700,cx+300,700],fill=255,width=6);d.polygon([(cx,680),(cx+20,700),(cx,720),(cx-20,700)],fill=255)
        cover(s,W,H,0,0xa58d66,dv,((.52,'JOINERY','Bitter:black',225,1.),(.775,'VOLUME II','Bitter:bold',92,1.05),(.875,'DOVETAILS TO DRAWBORES','Cardo:bold',42,1.)));A[768:1024,0:512]=s.out(512,256)
    if 1: # shipping crate board
        W,H=1536,1024;s=P(W,H,0xcba87a);y,x=np.mgrid[0:H,0:W];s.a*=(1+.022*np.sin(x*2*pi/13)+.03*nz(H,W,H/3,30))[...,None];rd,bk=0x9c3322,0x4a3425
        def sten(m,cuts): 
            for a,b in cuts: m[:,int(a):int(a+b)]=0
            return m
        m=s.tm(620,300,'FRAGILE','Anton',330,1.0,fit=960);xs=[232,372,520,655,790,905,1015];s.ink(sten(m,[(a,11) for a in(265,421,569,716,1004)]),rd,k=.86,press=1.2);s.text(620,555,'THIS WAY UP','Anton',135,bk,sx=1.12,track=8,k=.82,press=1.2);s.text(620,690,'HANDLE LIKE GRANDMOTHER\'S CLOCK','DM Sans:bold',38,bk,k=.8,press=1.2)
        s.ink(lambda d,i:[(d.polygon([(a,130),(a+75,235),(a+36,235),(a+36,400),(a-36,400),(a-36,235),(a-75,235)],fill=255)) for a in(1235,1405)]+[d.rectangle([1160,420,1480,440],fill=255)],bk,k=.82,press=1.2)
        s.ink(lambda d,i:[d.polygon([(1180,500),(1300,500),(1285,600),(1250,630),(1250,700),(1285,715),(1195,715),(1230,700),(1230,630),(1195,600)],fill=255),d.chord([1340,500,1480,650],180,360,fill=255),d.line([1410,570,1410,700],fill=255,width=9),d.arc([1382,680,1412,716],0,180,fill=255,width=9)],bk,k=.82,press=1.2)
        s.ink(lambda d,i:d.rectangle([150,780,790,970],outline=255,width=8),bk,k=.75,press=1.4);s.text(470,832,'PELL & DAUGHTERS','Anton',62,bk,sx=1.1,k=.78,press=1.2);s.text(470,915,'BRASS FITTINGS   LOT 4417   GROSS 38 LB','DM Sans:bold',27,bk,k=.78,press=1.2)
        # a pasted label, corner lifting
        L=P(500,200,0xefe3c4);L.text(250,40,'FREIGHT','Anton',44,rd,sx=1.3,track=10);tiny(L,30,88,440,3,30,bk,sz=22,font='Courier 10 Pitch',lines=['TO   THE LONG RACK, BAY 3','FROM PELL & DAUGHTERS','VIA  WAGON     PAID']);L.ink(lambda d,i:[d.rectangle([330+k*6,150,332+k*6+int(k*7%4),188],fill=255) for k in range(24)],bk);L.age(.5,.1,.3,2);lb=Image.fromarray((L.a.clip(0,1)*255).astype('u1')).rotate(-2.5,Image.BICUBIC,expand=True);mk=Image.new('L',(500,200),255).rotate(-2.5,Image.BICUBIC,expand=True);im=Image.fromarray((s.a.clip(0,1)*255).astype('u1'));sh=Image.new('L',(W,H));sh.paste(130,(968,772),mk);im.paste((70,48,30),(0,0),sh.filter(ImageFilter.GaussianBlur(7)));im.paste(lb,(960,762),mk);s.a=np.asarray(im,np.float32)/255
        d=np.abs(y-H+150+40*nz(H,W,3)+(x/W-.3)*160);s.a*=1-(.17*np.exp(-(d/10)**2)+.07*(y>H-150-40*nz(H,W,3)))[...,None]*np.array([.7,.9,1.1]);s.age(.35,.08,.22,3);s.worn(0xa57f55,.003,30,.6,.022,0xe0c599);A[512:1024,1024:2048]=s.out(1024,512)
    if 1: # folding rule, 24 inches in one strip; 14.4 long by .95 high, so drawn wide and squeezed
        W,H=4096,256;s=P(W,H,0xf2bd2c);y,x=np.mgrid[0:H,0:W];s.a*=(1+.055*nz(H,W,60,9)+.025*nz(H,W,120,W/8))[...,None];bk=0x1d1913
        s.ink(lambda d,i:[d.rectangle([k*W/384-(3 if k%16==0 else 2),0 if e==0 else H-l,k*W/384+(3 if k%16==0 else 2),l if e==0 else H],fill=255) for k in range(385) for e in(0,1) for l in[76 if k%16==0 else 62 if k%8==0 else 46 if k%4==0 else 34 if k%2==0 else 22]],bk,press=.25)
        t=np.zeros((H,W),np.float32);r=t.copy()
        for k in range(1,24):
            m=s.tm(k*W/24,130,str(k),'Archivo Black' if k%12 else 'Archivo Black',92,1.02)
            if k%12: t=np.maximum(t,m)
            else: r=np.maximum(r,m)
        s.ink(t,bk,press=.3);s.ink(r,0xa82a18,press=.3);s.a*=(1-.12*sst(.6,1.8,nz(H,W,3,40))-.10*sst(1.2,2.2,nz(H,W,10,120)))[...,None]
        k=sst(1.35,1.9,nz(H,W,5,60)+.5*nz(H,W,30,400))*sst(.35,.5,np.abs(y/H-.5));s.a=mix(s.a,C(0xd2b27a),k*.8);s.a*=(1-.25*np.exp(-np.minimum(y,H-1-y)/7.))[...,None];A[1024:1280]=s.out(2048,256)
    if 1: # the shop sign, enamel with gold leaf; 4 to 1 on every wall and machine
        W,H=4096,1024;s=P(W,H,0x1e2b49);y,x=np.mgrid[0:H,0:W];s.a*=(1+.06*nz(H,W,3,9)+.03*nz(H,W,60,20))[...,None];cr=0xefe1bd
        s.ink(lambda d,i:[d.rounded_rectangle([46,46,W-46,H-46],60,outline=255,width=16),d.rounded_rectangle([80,80,W-80,H-80],40,outline=255,width=5)],cr,press=.4);t='BARNEY & CAREY LUMBER';m=s.tm(W/2,400,t,'Bitter:black',330,fit=3560)
        for o in range(26,0,-2): s.ink(nd.shift(m,(o,-o),order=0),0x8f2f22 if o>4 else 0x10182c,press=.1)
        s.ink(m,cr,press=.35);inn=nd.minimum_filter(m,15);s.foil(sst(.5,1,inn)*(m>.5),0xe2b354);s.ink(((nd.minimum_filter(m,13)>.5)&(nd.minimum_filter(m,17)<.5)).astype(np.float32),0x5a3a18,k=.8,press=.2)
        s.ink(lambda d,i:[d.line([300,712,1120,712],fill=255,width=7),d.line([W-1120,712,W-300,712],fill=255,width=7)]+[d.polygon(leaf(a,712,46),fill=255) for a in(1190,W-1190)],0xd6aa5a);s.text(W/2,712,'EST. AVON, MASS.','Bitter:bold',112,0xd6aa5a,track=10,press=.4);s.text(W/2,868,'HARDWOODS   •   MILLWORK','Bitter:bold',132,cr,track=26,press=.4)
        s.age(.1,.14,.25);e=np.minimum(np.minimum(x,W-1-x),np.minimum(y,H-1-y));ch=sst(2.72,2.84,nz(H,W,9,36)+.45*nz(H,W,60,240)+1.5*np.exp(-e/40.));s.a=mix(s.a,C(0x6d3c22),ch);hl=nd.maximum_filter(ch,9)*(1-ch);s.a=mix(s.a,C(0xb8b0a0),hl*.55)
        for a in(150,W-150):
            for b in(150,H-150): r=np.hypot(x-a,y-b);s.a=mix(s.a,C(0x6d3c22),.5*np.exp(-(r/48)**4)*1.);s.a=mix(s.a,C(0xa89f8e)*1.,sst(27,24,r));s.a=mix(s.a,C(0x3a322a),(sst(27,24,r)*(np.abs((x-a)*.8+(y-b)*.6)<4)));rn=np.exp(-((x-a+6*np.sin(y/40.))/13.)**2)*(y>b)*np.exp(-(y-b)/190.);s.a=mix(s.a,C(0x7a4424),(rn*.55).astype(np.float32))
        A[1280:1536]=s.out(2048,256)
    A[1536:]=np.array([222,210,184],'u1') # never used by the baked uvs
    Image.fromarray(A).save(OUT+'print.webp',quality=90,method=6);Image.fromarray(A[:1536]).save('/tmp/print.png')

# ---------- decal atlas: colour + alpha, 2048. cells are x,y,w,h; white cells take their colour from the vertex ----------
CELL=dict(dust=(0,0,512,512),drift=(512,0,1024,256),tape=(512,256,1024,128),skid=(512,384,1024,128),sole=(1536,0,192,512),crack=(1728,0,320,512),oil=(0,512,512,512),chalk=(512,512,512,512),splat=(1024,512,512,512),arcs=(1536,512,512,512),
 plan=(0,1024,1024,512),shave=(1024,1024,512,512),coffee=(1536,1024,256,256),can=(1792,1024,256,256),burn=(1536,1280,256,256),glue=(1792,1280,256,256),knife=(1024,1536,512,256),crumbs=(1024,1792,512,256),paint=(1536,1536,256,256),cross=(1792,1536,256,256),tri=(1536,1792,256,256),drops=(1792,1792,256,256),
 fas=(0,1536,512,128),sel=(0,1664,512,128),c2=(0,1792,512,128),oak=(0,1920,512,128),tally=(512,1536,512,128),tally2=(512,1664,512,128),dim=(512,1792,512,128),dim2=(512,1920,512,128))
# a carpenter's printing hand: polylines in a box 1 high, y down
iso=lambda h,w,f: nz(h,w,f,f*w/h)
G={'0':(.6,[[(.3,0),(.05,.3),(.05,.7),(.3,1),(.55,.7),(.55,.3),(.3,0)]]),'1':(.3,[[(.02,.2),(.2,0),(.18,1)]]),'2':(.6,[[(.05,.25),(.28,0),(.52,.22),(.4,.55),(.03,1),(.58,.97)]]),'3':(.55,[[(.05,.08),(.35,0),(.5,.22),(.25,.46),(.52,.7),(.35,1),(.03,.9)]]),'4':(.6,[[(.35,0),(.03,.62),(.58,.6)],[(.42,.3),(.4,1)]]),'5':(.55,[[(.5,0),(.12,.02),(.08,.42),(.4,.42),(.52,.7),(.3,1),(.02,.9)]]),'6':(.55,[[(.42,0),(.12,.4),(.05,.75),(.28,1),(.5,.75),(.3,.52),(.07,.7)]]),'7':(.55,[[(.02,.03),(.53,0),(.2,1)]]),'8':(.55,[[(.3,.45),(.08,.22),(.28,0),(.48,.22),(.05,.75),(.28,1),(.52,.75),(.3,.45)]]),'/':(.4,[[(.4,-.08),(.0,1.08)]]),'"':(.3,[[(.06,-.05),(.04,.2)],[(.22,-.05),(.2,.2)]]),'-':(.45,[[(.05,.5),(.4,.48)]]),' ':(.38,[]),'x':(.5,[[(.05,.35),(.45,.95)],[(.45,.35),(.03,.95)]]),
 'I':(.2,[[(.12,0),(.08,1)]]),'D':(.58,[[(.07,0),(.05,1)],[(.0,.02),(.4,.1),(.55,.5),(.35,.95),(.0,1)]]), 'F':(.52,[[(.07,0),(.05,1)],[(.05,.02),(.52,0)],[(.06,.48),(.4,.45)]]),'A':(.62,[[(.02,1),(.3,0),(.6,1)],[(.12,.65),(.5,.62)]]),'S':(.52,[[(.5,.12),(.28,0),(.06,.2),(.2,.45),(.45,.6),(.42,.92),(.2,1),(.02,.88)]]),'E':(.5,[[(.5,0),(.06,.02),(.05,1),(.5,.97)],[(.05,.5),(.4,.47)]]),'L':(.48,[[(.06,0),(.05,1),(.48,.96)]]),'C':(.55,[[(.5,.14),(.28,0),(.05,.45),(.25,1),(.52,.86)]]),'O':(.64,[[(.32,0),(.05,.4),(.2,.95),(.5,.85),(.6,.4),(.32,0)]]),'K':(.56,[[(.06,0),(.05,1)],[(.52,.02),(.08,.55),(.54,1)]]),'M':(.75,[[(.04,1),(.1,0),(.36,.6),(.62,0),(.7,1)]]),'P':(.52,[[(.05,1),(.07,.02),(.42,.05),(.45,.4),(.07,.52)]]),'T':(.55,[[(.02,.02),(.55,0)],[(.28,.02),(.26,1)]]),'U':(.58,[[(.05,0),(.08,.75),(.3,1),(.5,.75),(.54,0)]])}
def curve(p,n=9):
    if len(p)<3: a,b=np.array(p[0],float),np.array(p[-1],float);return [a+(b-a)*t for t in np.linspace(0,1,8)]
    q=[p[0]]+list(p)+[p[-1]];o=[]
    for i in range(1,len(q)-2):
        a,b,c,d=(np.array(v,float) for v in q[i-1:i+3])
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)*.75+(b+(c-b)*t)*.25)
    return o+[np.array(p[-1],float)]
def hand(x,y,s,h,slant=.12,tr=.17):
    L=[]
    for c in s:
        w,S=G[c];j=R.normal(0,.03,2);k=1+R.normal(0,.05)
        for p in S: L.append([(x+(u*k+j[0]+(1-v)*slant)*h,y+(v*k+j[1])*h) for u,v in curve(p)])
        x+=(w+tr)*h
    return L
def strokes(w,h,L,wd,soft=.7,wob=.5):
    """ink with a hand's pressure: 3x supersampled, width drifts along the stroke"""
    i=Image.new('L',(w*3,h*3));d=ImageDraw.Draw(i)
    for p in L:
        P=[];
        for a,b in zip(p[:-1],p[1:]):
            n=max(1,int(hypot(b[0]-a[0],b[1]-a[1])*2));P+=[(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n) for t in range(n)]
        P.append(tuple(p[-1]));f=R.random()*9
        for k,(x,y) in enumerate(P):
            r=wd*1.5*(1+.22*sin(k*.02+f)+.12*sin(k*.07+f));x+=wob*sin(k*.012+f);y+=wob*cos(k*.015+f);d.ellipse([x*3-r,y*3-r,x*3+r,y*3+r],fill=255)
    m=np.asarray(i.resize((w,h),Image.LANCZOS),np.float32)/255;return nd.gaussian_filter(m,soft)
def edge0(w,h,m=10):
    y,x=np.mgrid[0:h,0:w];e=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y));return sst(2,m,e)
def chalk(m,h=1.):
    H,W=m.shape;g=iso(H,W,H/2.2)*.7+iso(H,W,H/5)*.5;halo=nd.gaussian_filter(m,5)*.35*h;return np.clip(m*sst(-1.1,.7,g)*.95+halo*sst(-.8,1.6,g),0,1)
def lead(m):
    H,W=m.shape;return np.clip(m*(.78+.22*iso(H,W,H/2.5)),0,1)
def decals():
    N=2048;A=np.zeros((N,N,4),np.float32);A[...,:3]=.6
    def put(n,rgb,a,m=10):
        x,y,w,h=CELL[n];A[y:y+h,x:x+w,:3]=np.broadcast_to(rgb,(h,w,3)) if np.ndim(rgb)<3 else rgb;A[y:y+h,x:x+w,3]=np.clip(a,0,1)*edge0(w,h,m)
    dt=np.asarray(Image.open(OUT+'dust.webp').convert('RGB'),np.float32)/255;k=dt.shape[0];wh=np.array([.93,.93,.92],np.float32)
    D=lambda w,h:np.asarray(Image.fromarray((np.tile(dt,(2,2,1))[:min(2*k,h*2),:min(2*k,w*2)]*255).astype('u1')).resize((w,h),Image.LANCZOS),np.float32)/255
    def grains(h,w,den):
        """density 0..1 to single grains: thick where dense, loose specks at the rim"""
        n=iso(h,w,h/2.4)*.62+iso(h,w,h/6)*.38;return sst(-.35,.25,(den-.5)*4.2+n*(1.25-.7*den))*sst(0,.12,den)
    y,x=np.mgrid[0:512,0:512]/511.;r=np.hypot(x-.5,y-.5)*2+.13*nz(512,512,4);put('dust',D(512,512)*(1+.035*nz(512,512,9))[...,None],grains(512,512,np.clip(1.05-r*1.15,0,1)))
    y,x=np.mgrid[0:256,0:1024];u=x/1023.;v=1-y/255.;ht=(.72+.20*nz(256,1024,1,7)[128][None])*np.sin(pi*np.clip(u,0,1))**.45;a=grains(256,1024,np.clip(1.08-v/np.maximum(ht,.05),0,1));put('drift',D(1024,256),a,3);cx,cy,cw,chh=CELL['drift'];A[cy+3:cy+chh,cx+8:cx+cw-8,3]=np.clip(a,0,1)[3:,8:-8]
    # floor tape, scuffed through and lifting
    y,x=np.mgrid[0:128,0:1024];n=nz(128,1024,6,40)+.5*nz(128,1024,40,200);c=np.array([.86,.62,.10])*(1-.10*nz(128,1024,3,16)-.22*sst(.4,2,nz(128,1024,40,60)))[...,None];ed=np.minimum(y-18,110-y)+2.5*nz(128,1024,2,50);cu=np.sin(x*.012)*0
    a=sst(0,2.5,ed)*(1-.95*sst(1.05,1.5,n))*(1-.5*sst(.3,1.6,nz(128,1024,60,20)));x0,y0,w0,h0=CELL['tape'];A[y0:y0+h0,x0:x0+w0,:3]=c;A[y0:y0+h0,x0:x0+w0,3]=a*.94
    y,x=np.mgrid[0:128,0:1024];a=0
    for c0,wd in((40,17),(92,15)): a=a+np.exp(-((y-c0-5*np.sin(x*.006))/wd)**4)*(.55+.45*np.sin(x*.42+y*.0))*.5
    put('skid',[.05,.048,.045],a*sst(-1.2,.9,nz(128,1024,40,30))*np.sin(pi*x/1023)**.6,6)
    # boot sole: lugs, arch, heel, worn on the outside
    def sole(d,i):
        pass
    y,x=np.mgrid[0:512,0:192].astype(np.float32);t=y/511.;cxs=96+10*np.sin(t*5.2-.6);hw=np.where(t<.62,74*np.sqrt(np.clip(1-((t-.30)/.31)**2,0,1))**.75+0,0);sh=np.maximum(sst(1.,.93,((t-.30)/.27)**2*1.+((x-cxs)/72)**2),sst(1.,.92,((t-.83)/.135)**2+((x-cxs+2)/55)**4*1.));sh=np.maximum(sh,(np.abs(x-cxs+4)<38)*(t>.52)*(t<.70)*.55)
    lug=sst(-.2,.25,np.sin(t*92+np.abs(x-cxs)*.055));lug=np.where(t>.70,sst(-.2,.25,np.sin(t*80)),lug);core=((x-cxs)**2/46**2+((t-.30)/.17)**2<1);ln=sst(-.3,.2,np.sin(x*.36)*np.sin(t*110));m=sh*np.where(core,ln,lug)
    put('sole',wh,nd.gaussian_filter(m,1.1)*sst(-1.5,.8,nz(512,192,60,24)+.6*nz(512,192,6,3)),5)
    # hairline cracks
    L=[]
    def walk(px,py,an,ln,dep):
        p=[(px,py)]
        for _ in range(int(ln)):
            an+=R.normal(0,.35);an=an*.93+(pi/2 if dep==0 else an)*.07;px+=cos(an)*7;py+=sin(an)*7
            if not(6<px<314 and 6<py<506): break
            p.append((px,py))
            if dep<2 and R.random()<.045: walk(px,py,an+R.choice([-1,1])*(.7+R.random()*.5),12+R.random()*20,dep+1)
        if len(p)>2: L.append(p)
    walk(150,8,1.5,90,0);m=strokes(320,512,L,1.05,.5,0);put('crack',[.035,.032,.03],m*.95+nd.gaussian_filter(m,4)*.7)
    # oil: a dark pool that has soaked and spread, tide lines
    y,x=np.mgrid[0:512,0:512]/511.;r=np.hypot(x-.5,(y-.5)*1.12)*2.45+.12*nz(512,512,3)+.03*nz(512,512,30);a=.62*sst(.72,.30,r)+.26*sst(.92,.62,r)+.16*np.exp(-((r-.78)/.03)**2)
    for _ in range(16): 
        q,b=R.random()*6.3,.62+.3*R.random();rr=.008+.016*R.random();a=np.maximum(a,.6*sst(rr*1.3,rr*.8,np.hypot(x-.5-cos(q)*b/2,y-.5-sin(q)*b/2)))
    put('oil',[.042,.034,.026],a*(.9+.08*nz(512,512,50)))
    # chalk: a cabinet side set out full size on the concrete
    Q=[[(60,90),(430,84)],[(430,84),(436,440)],[(436,440),(66,446)],[(66,446),(60,90)],[(60,90),(436,440)],[(430,84),(66,446)],[(44,52),(446,46)],[(44,42),(45,64)],[(446,36),(447,58)],[(474,84),(480,440)],[(464,84),(486,84)],[(468,440),(490,440)],[(62,180),(433,174)]]
    m=strokes(512,512,Q+hand(210,14,'36 1/2',26)+hand(110,196,'SAME',30)+hand(250,470,'TOP',26),2.3,.8,1.4);put('chalk',[.90,.91,.88],chalk(m)*.9)
    # paint: a drip line and a fall of drops
    i=Image.new('L',(1536,1536));d=ImageDraw.Draw(i)
    for _ in range(95):
        q=R.random()*6.3;b=R.random()**.8*640;r0=(4+R.random()**3*58)*(1.15-b/900);X=768+cos(q)*b;Y=768+sin(q)*b*.8;d.ellipse([X-r0,Y-r0*.93,X+r0,Y+r0],fill=255)
        if r0>18:
            for _ in range(7): e=R.random()*6.3;f=r0*(1.15+R.random()*.7);z=r0*(.05+.09*R.random());d.ellipse([X+cos(e)*f-z,Y+sin(e)*f-z,X+cos(e)*f+z,Y+sin(e)*f+z],fill=255);d.line([X,Y,X+cos(e)*f,Y+sin(e)*f],fill=255,width=int(z*.9))
    m=np.asarray(i.resize((512,512),Image.LANCZOS),np.float32)/255;b=nd.gaussian_filter(m,3);sd=(nd.shift(b,(2,2))-nd.shift(b,(-2,-2)));put('splat',np.repeat((.90+.35*sd*-1).clip(.55,1)[...,None],3,2),m*.96)
    # scrape arcs: something heavy and toothed got dragged and swung
    y,x=np.mgrid[0:512,0:512].astype(np.float32);a=0
    for _ in range(26): 
        r0=300+R.normal(0,60);c0=(256+R.normal(0,8),520+R.normal(0,10));r=np.hypot(x-c0[0],y-c0[1]);th=np.arctan2(x-c0[0],c0[1]-y);t0=R.normal(0,.35);a=np.maximum(a,np.exp(-((r-r0)/(.7+R.random()))**2)*sst(.45+.2*R.random(),.2,np.abs(th-t0))*(.4+.6*R.random()))
    put('arcs',[.66,.65,.62],a*sst(-1.3,.5,nz(512,512,90)))
    # pencil: a dovetailed drawer side drawn on the bench, with its sums
    Q=[[(70,150),(900,143)],[(70,150),(73,372)],[(73,372),(903,366)],[(900,143),(903,366)],[(150,120),(154,400)],[(822,112),(826,392)],[(40,262),(960,254)],[(72,92),(898,85)],[(72,80),(72,104)],[(898,73),(898,97)],[(940,145),(943,366)],[(930,145),(952,145)],[(932,366),(954,366)],[(72,92),(86,87)],[(72,92),(86,98)],[(898,85),(884,80)],[(898,85),(884,91)]]
    for k in range(4): yy=156+k*54;Q+=[[(71,yy+14),(151,yy+5)],[(72,yy+34),(152,yy+44)]];Q+=[[(824,yy+5),(900,yy+14)],[(825,yy+44),(901,yy+34)]]
    for k in range(9): Q.append([(76,176+k*3+0*k),(148,170+k*4)]) if k%2 else None
    Q+=hand(410,38,'23 3/4"',36)+hand(962,235,'6"',30)+hand(260,290,'SIDE  2 x',34)+hand(330,190,'3/4 OAK',30)+hand(560,424,'23 3/4 - 1 1/2',26)+hand(600,462,'22 1/4',28)+[[(556,456),(880,453)],[(590,498),(740,495)],[(595,503),(742,501)]]
    m=strokes(1024,512,Q,1.9,.5,.5);put('plan',[.07,.065,.075],lead(m)*.92+nd.gaussian_filter(m,6)*.10)
    m=strokes(512,128,hand(40,28,'23 3/4"',64)+[[(20,112),(420,106)],[(24,96),(22,122)],[(418,92),(416,120)]],2.9,.6,.5);put('dim',[.07,.065,.075],lead(m)*.93)
    m=strokes(512,128,hand(30,24,'5/8 x 11 1/4',50)+[[(30,98),(400,92)],[(80,108),(330,102)]],2.7,.6,.5);put('dim2',[.07,.065,.075],lead(m)*.93)
    m=strokes(256,256,[[(30,215),(128,34),(226,212)],[(30,215),(226,212)],[(78,130),(178,127)]],2.9,.6,.7);put('tri',[.07,.065,.075],lead(m)*.93)
    # shavings: curls seen from above, each with its shadow
    i=Image.new('RGBA',(1536,1536));sh=Image.new('L',(1536,1536));d=ImageDraw.Draw(i);ds=ImageDraw.Draw(sh);W=[(232,196,140),(214,166,104),(150,102,62),(240,212,164)]
    for _ in range(120):
        q=R.random()*6.3;b=R.random()**.6*600;X=768+cos(q)*b;Y=768+sin(q)*b;an=R.random()*6.3;big=R.random()<.3;L0=(60+R.random()*90) if big else 12+R.random()*34;wd=(16+R.random()*22) if big else 3+R.random()*7;cv=R.normal(0,1.6);c=np.array(W[int(R.random()*4)])*(.85+.25*R.random());P=[]
        for t in np.linspace(0,1,14): P.append((X,Y));X+=cos(an+cv*t)*L0/14;Y+=sin(an+cv*t)*L0/14
        ds.line([(u+9,v+9) for u,v in P],fill=170,width=int(wd),joint='curve')
        for e in range(int(wd)):
            f=e/wd;cc=tuple(int(min(255,v)) for v in c*(.62+.55*sin(pi*min(1,f*1.1))));d.line([(u-sin(an)*(e-wd/2)*.98,v+cos(an)*(e-wd/2)*.98) for u,v in P],fill=cc+(255,),width=2)
    im=np.asarray(i.resize((512,512),Image.LANCZOS),np.float32)/255;s=np.asarray(sh.filter(ImageFilter.GaussianBlur(7)).resize((512,512)),np.float32)/255*.55;a=im[...,3];o=a+s*(1-a);c=(im[...,:3]*a[...,None]+np.array([.10,.06,.03])*(s*(1-a))[...,None])/np.maximum(o,1e-3)[...,None];put('shave',np.where(o[...,None]>.02,c,.5),o)
    # rings
    y,x=np.mgrid[0:256,0:256]/255.-.5;th=np.arctan2(y,x);r=np.hypot(x,y)*2;nn=nz(256,256,4);r1=r+.012*nn;a=.85*np.exp(-((r1-.80)/.022)**2)*(.55+.45*np.sin(th*1.-.7))+.40*np.exp(-((r1-.75)/.05)**2)*(.6+.3*nn).clip(0,1)+.10*(r1<.78)*(.6+.4*nn).clip(0,1);r2=np.hypot(x-.03,y+.02)*2;a=a+.35*np.exp(-((r2-.79)/.012)**2)*(np.sin(th*1.+2.2)>.1)
    a=np.maximum(a,.5*sst(.05,.035,np.hypot(x-.42,y-.36)));put('coffee',[.13,.06,.022],a)
    a=np.exp(-((r-.84)/.03)**4)*sst(-1.1,.3,nn+.4*nz(256,256,30))+.55*np.exp(-((np.hypot(x-.05,y-.03)*2-.80)/.02)**2)*(np.sin(th+.8)>.2)*sst(-.6,.6,nn);put('can',wh,a*.95)
    y,x=np.mgrid[0:256,0:256]/255.-.5;bx=np.abs(x)*1.0+.5*np.maximum(0,-(y+.05))+.02*nn;d0=np.maximum(bx-.20,np.abs(y)-.36+.0);a=.88*sst(.035,-.03,d0)*(.72+.2*nz(256,256,14)).clip(.3,1)+.42*sst(.11,.0,d0);put('burn',[.055,.030,.016],a)
    # dried glue: a yellow, half clear run with a bright rim
    i=Image.new('L',(768,768));d=ImageDraw.Draw(i)
    for X,Y,r0 in((300,260,120),(420,330,80),(240,400,60),(560,520,44),(620,600,26),(150,560,20),(500,180,24),(640,300,14)): d.ellipse([X-r0,Y-r0*.85,X+r0,Y+r0*.85],fill=255)
    d.line([(420,330),(560,520)],fill=255,width=40);m=nd.gaussian_filter(np.asarray(i.resize((256,256)),np.float32)/255,3);m=sst(.42,.58,m);e=nd.gaussian_filter(m,4);rim=m*(1-sst(.6,.95,e));g=nd.shift(e,(2,2))-nd.shift(e,(-2,-2));c=np.array([.80,.62,.30])*(1-.9*g)[...,None].clip(.5,1.7);put('glue',c.clip(0,1),m*(.42+.4*rim+.5*np.abs(g)))
    # knife and chisel marks, dark cut with a raised light lip
    y,x=np.mgrid[0:256,0:512];L=[];
    for _ in range(26): a0=R.choice([.12,1.45,.75])+R.normal(0,.12);l=30+R.random()*120;X=40+R.random()*430;Y=25+R.random()*200;L.append([(X,Y),(X+cos(a0)*l,Y+sin(a0)*l*.9)])
    L=[[(min(498,max(12,a)),min(244,max(12,b))) for a,b in p] for p in L];st=R.bit_generator.state;m=strokes(512,256,L,1.15,.4,0);l=nd.shift(m,(1.6,1.6))*(1-m);o=np.clip(m*.9+l*.5,0,1);c=(np.array([.09,.05,.03])*m[...,None]*.9+np.array([.95,.80,.60])*(l*.5)[...,None])/np.maximum(o,1e-3)[...,None];put('knife',np.where(o[...,None]>.02,c,.3),o)
    y,x=np.mgrid[0:256,0:512];r=np.hypot((x-256)/256,(y-128)/128)+.15*nz(256,512,3,6);put('crumbs',D(512,256)*.95,grains(256,512,np.clip(.62-r*.6,0,1)))
    # rack: brushed end paint, lumber crayon, chalk grades
    y,x=np.mgrid[0:256,0:256];b=nz(256,256,60,3)*.5+nz(256,256,20)*.3+nz(256,256,4)*.5;e=np.minimum(np.minimum(x,255-x),np.minimum(y,255-y))+5*nz(256,256,9);x0,y0,w0,h0=CELL['paint'];A[y0:y0+h0,x0:x0+w0,:3]=(wh*(1+.07*b)[...,None]).clip(0,1);A[y0:y0+h0,x0:x0+w0,3]=sst(4,12,e)*(.93-.30*sst(.3,1.6,b))
    for n,t in(('fas','FAS 4/4'),('sel','SEL 8/4'),('c2','2C 5/4'),('oak','OAK 6/4')): put(n,wh,chalk(strokes(512,128,hand(48,20,t,84),5.2,.9,1.),.6))
    def tl(g,extra=None):
        L=[];X=40
        for n in g:
            for k in range(min(4,n)): L.append([(X+k*18+R.normal(0,2),20+R.normal(0,4)),(X+k*18-5,104+R.normal(0,5))])
            if n==5: L.append([(X-12,88),(X+68,34)])
            X+=106
        return L+(hand(X,34,extra,58) if extra else [])
    put('tally',wh,chalk(strokes(512,128,tl((5,5,5,3)),4.6,.8,1.),.3));put('tally2',wh,chalk(strokes(512,128,tl((5,5),'148'),4.6,.8,1.),.3))
    put('cross',wh,chalk(strokes(256,256,[[(40,44),(212,210)],[(208,40),(44,214)]],8,.9,1.5),.5))
    i=Image.new('L',(768,768));d=ImageDraw.Draw(i)
    for _ in range(26): X=50+R.random()*668;Y=50+R.random()*668;r0=4+R.random()**3*44;d.ellipse([X-r0,Y-r0,X+r0,Y+r0*.95],fill=255)
    put('drops',wh,np.asarray(i.resize((256,256),Image.LANCZOS),np.float32)/255*.95)
    B=(A.clip(0,1)*255+.5).astype('u1');im=Image.fromarray(B);im.save(OUT+'decal.webp',quality=84,alpha_quality=80,method=6)
    bg=np.full((N,N,3),.33,np.float32);bg[1024:1536]=[.68,.50,.32];bg[1536:]=[.66,.48,.30];Image.fromarray(((bg*(1-A[...,3:])+A[...,:3]*A[...,3:]).clip(0,1)*255).astype('u1')).save('/tmp/decal.png')
if __name__=='__main__':
    if len(sys.argv)<2 or 'print' in sys.argv: prints()
    if len(sys.argv)<2 or 'decal' in sys.argv: decals()
