import numpy as np,subprocess,os
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;R=np.random.default_rng(3);O='../game/snd/'
def T(d): return np.arange(int(SR*d))/SR
def N(d): return R.standard_normal(int(SR*d))
def F(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo,'hp',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(o,hi,'lp',fs=SR,output='sos'),x)
    return x
def env(d,a=.003,k=6): t=T(d);return np.minimum(1,t/a)*np.exp(-t*k)
def modal(fs,d,ds,amps=None): t=T(d);return sum((amps[i] if amps else 1/(i+1))*np.sin(2*np.pi*f*t+R.random()*6)*np.exp(-t*ds*(1+i*.6)) for i,f in enumerate(fs))
IR=N(2.2)*np.exp(-T(2.2)*3.2);IR=F(IR,200,5200);IR/=np.sqrt((IR**2).sum())
IRs=N(.7)*np.exp(-T(.7)*9);IRs=F(IRs,300,6000);IRs/=np.sqrt((IRs**2).sum())
def rev(x,w=.2,ir=IRs): y=fftconvolve(x,ir)*w;y[:len(x)]+=x;return y
def wood(f,d=.18,k=38): return modal([f,f*2.76,f*5.4,f*1.5],d,k,[1,.5,.25,.4])+F(N(d),1200,7000)*env(d,.001,120)*.5
def save(n,x,g=.9,br='96k',norm=True):
    x=np.asarray(x,float)
    if norm: x=x/np.abs(x).max()*g
    x=(np.clip(x,-1,1)*32767).astype('<i2');ch=2 if x.ndim==2 else 1
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac',str(ch),'-i','-','-b:a',br,O+n+'.mp3'],input=x.tobytes());assert p.returncode==0
def pad(x,d): return np.concatenate([x,np.zeros(max(0,int(SR*d)-len(x)))])
def add(L,x,t,g=1):
    i=int(t*SR);n=min(len(x),len(L)-i)
    if n>0: L[i:i+n]+=x[:n]*g
for i,f in enumerate((210,185,236)): save(f'step{i+1}',rev(pad(wood(f,.12,60)+F(N(.12),None,900)*env(.12,.002,50)*.8,.3),.12),.6)
save('jump',rev(pad(F(N(.2),300,2400)*np.sin(np.pi*np.minimum(1,T(.2)/.2))*.6+pad(wood(260,.1,60),.2)*.6,.4),.1),.6)
save('land',rev(pad(wood(120,.25,26)+F(N(.25),None,500)*env(.25,.002,24)*2,.5),.18),.85)
save('grab',rev(pad(wood(330,.1,55)+pad(wood(290,.09,60),.1),.3),.12),.7)
save('pull',F(N(.5),250,1500)*np.sin(np.pi*T(.5)/.5)**2*(1+.5*np.sin(T(.5)*60)),.5)
x=np.zeros(int(SR*.9));[add(x,modal([f,f*2.01,f*3.0],.6,9,[1,.4,.2])*env(.6,.002,5),t) for f,t in((1318,0),(1976,.07))];save('cog',rev(x,.15),.7)
x=np.zeros(int(SR*1.4));add(x,F(N(.9),60,1800)*env(.9,.002,7)*2.5,0);[add(x,wood(R.uniform(110,520),.2,25),R.uniform(0,.35),R.uniform(.4,1)) for _ in range(16)];save('crash',rev(x,.25),.95)
x=np.zeros(int(SR*1));add(x,F(N(.5),200,3500)*env(.5,.001,14)*1.5,0);[add(x,wood(R.uniform(260,900),.14,40),R.uniform(0,.3)**1.3,R.uniform(.3,.9)) for _ in range(18)];save('smash',rev(x,.18),.9)
t=T(1.1);x=F(N(1.1),350,5200)*np.minimum(1,t/.015)*np.exp(-t*4.2)*(1+.4*F(N(1.1),None,30)*4)+F(N(1.1),None,300)*np.exp(-t*8)*3;save('splash',rev(x,.15),.8)
t=T(.25);save('hop',np.sin(2*np.pi*(170*t+420*t*t))*env(.25,.004,12)+wood(300,.25,40)*.4,.6)
save('thud',rev(pad(modal([68,103,149],.35,15,[1,.6,.3])+F(N(.35),None,420)*env(.35,.002,18)*1.6,.6),.15),.9)
t=T(.3);x=np.sin(2*np.pi*(620*t-900*t*t))*env(.3,.001,16)*.7+F(N(.3),900,5000)*env(.3,.001,30);save('sling',x,.7)
save('clunk',rev(pad(modal([392,911,1530,2210],.5,13,[1,.8,.5,.3])+wood(200,.5,30),.8),.2),.8)
x=np.zeros(int(SR*.7));[add(x,modal([880+R.uniform(-60,60),2130,3310],.08,70,[1,.6,.4]),i*.055) for i in range(7)];save('gear',rev(x,.15),.6)
t=T(5);x=sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,a,k in((98,1,.7),(196.5,.8,.8),(233,.5,1.0),(294,.5,1.1),(392,.35,1.5),(523,.2,2),(820,.12,3)))*np.minimum(1,t/.004);save('gong',rev(x,.35,IR)[:int(SR*6)],.85)
x=np.zeros(int(SR*.6));[add(x,F(N(.12),1500,8000)*env(.12,.02,25),.02+i*.13,.6) for i in range(3)];save('page',x,.5)
save('click',wood(700,.06,90),.5);save('tick',rev(pad(wood(520,.08,80)+modal([1900],.08,90)*.3,.35),.25),.6)
x=np.zeros(int(SR*1.6));[add(x,modal([f,f*2,f*3.98],1.0,5,[1,.35,.2])*env(1.0,.002,3),i*.09) for i,f in enumerate((523,659,784,1046))];save('win',rev(x,.3,IR)[:int(SR*2)],.7)
x=np.zeros(int(SR*1.6));[add(x,modal([f,f*1.5],.8,4,[1,.5])*env(.8,.005,4),i*.2) for i,f in enumerate((220,207,185,146))];save('die',rev(x,.3,IR)[:int(SR*2)],.7)
x=np.zeros(int(SR*.9));_t=0
while _t<.75: add(x,wood(330+130*np.sin(_t*7),.05,95),_t,.3+.6*np.sin(np.pi*_t/.75));_t+=.016+.022*abs(np.cos(_t*5))
save('creak',rev(x,.15),.6)
t=T(.6);save('whoosh',F(N(.6),300,2600)*np.sin(np.pi*t/.6)**2,.6)
x=np.zeros(int(SR*.6));[add(x,F(N(.03),2000,7000)*env(.03,.001,90),i*.028) for i in range(20)];save('key',x,.45)
x=N(.35)*(R.random(int(SR*.35))>.8)*env(.35,.001,7);save('spark',F(x,1500,9000),.6)
t=T(2.2);x=F(N(2.2),500,3500)*np.sin(np.pi*t/2.2)*.6+np.sin(2*np.pi*(300*t+160*t*t))*np.sin(np.pi*t/2.2)*.15;save('zip',x,.6)
def lp(x,f=.25): # seamless loop
    n=int(SR*f);a=x[:-n].copy();w=np.linspace(0,1,n);a[:n]=x[:n]*np.sqrt(w)+x[-n:]*np.sqrt(1-w);return a
d=3.25;t=T(d);save('rumble',lp(F(N(d),None,130)*(1+.4*np.sin(2*np.pi*2*t))+F(N(d),None,45)*2+F(N(d),200,700)*.12),.85)
x=F(N(d),120,900)*(.7+.3*np.sin(2*np.pi*4*t/1.0))*1.2+F(N(d),None,110)*1.4
_n=int(SR*d);x=np.concatenate([x,np.zeros(SR)]);[add(x,wood(R.uniform(150,240),.09,55),i*d/26+R.uniform(0,.01),.35+.25*(i%2)) for i in range(26)];x=x[:_n];save('car',lp(x),.5)
ph=2*np.pi*74*t;x=(np.sin(ph)+.5*np.sin(2*ph)+.22*np.sin(3*ph)+.1*np.sin(4*ph))*(1+.25*np.sin(2*np.pi*7*t))*.5+F(N(d),300,2600)*.9;save('ski',lp(x),.5)
save('water',lp(F(N(d),250,3800)*(1+.35*np.sin(2*np.pi*t*.9))+F(N(d),None,200)*1.6),.6);save('carve',lp(F(N(d),700,5200)*(1+.2*np.sin(2*np.pi*t*3))),.5)

save('wind',lp(F(N(d),220,1500)*(1+.3*np.sin(2*np.pi*t*4/3.0))+F(N(d),1500,5000)*.25),.7)
x=np.zeros(int(SR*1.5));[add(x,wood(R.uniform(240,820),.12,45),.02+R.random()**1.6*1.1,R.uniform(.25,.9)) for _ in range(22)];save('scatter',rev(x,.18),.85)
t=T(1.0);x=(F(N(1.0),500,3000)*np.minimum(1,t/.5)**2*np.where(t>.55,np.exp(-(t-.55)*14),1))+modal([55,82],1.0,4,[1,.6])*(t>.5)*1.2;save('gasp',rev(x,.3,IR)[:int(SR*1.6)],.8)
# ---------- music: plucked wood and gut, a low flute, hand drums. Nothing that buzzes on a phone speaker.
from scipy.signal import lfilter
def nt(m): return 440*2**((m-69)/12)
def pluck(m,d=2.2,g=1,br=.5,dec=.9965,body=1): # string model with a wooden body
    f=nt(m);n=int(SR*d);P=SR/f-.5;L=int(P);fr=P-L;e=np.zeros(n);b=R.uniform(-1,1,L);b=F(np.tile(b,3),None,min(9000,1200+6500*br),1)[L:2*L];b-=b.mean();k=max(1,int(L*.18));e[:L]=b-np.roll(b,k)
    dk=dec**(max(1,220/f)**-.3) if f>220 else dec
    a=np.zeros(L+3);a[0]=1;a[L]-=dk*.5*(1-fr);a[L+1]-=dk*.5;a[L+2]-=dk*.5*fr
    x=lfilter([1],a,e);x=x/np.abs(x).max()
    if body: x=x+.35*F(x,90,240,1)+.25*F(x,380,620,1)
    x*=np.minimum(1,np.arange(n)[::-1]/(SR*.08));return x*g*.5
def flute(m,d,g=1): # wooden flute: near-pure tone, breath, late vibrato
    t=T(d+.22);f=nt(m)*(1+.0045*np.sin(2*np.pi*5*t)*np.clip((t-.25)/.5,0,1)-.012*np.exp(-t*30));p=2*np.pi*np.cumsum(f)/SR;e=np.minimum(1,t/.07)*np.where(t>d,np.maximum(0,1-(t-d)/.22)**1.5,1)
    x=np.sin(p)+.20*np.sin(2*p)+.07*np.sin(3*p);br=F(N(d+.22),nt(m)*.9,nt(m)*2.2,1)[:len(t)]*.10+F(N(d+.22),1500,4500)[:len(t)]*.05*np.exp(-t*12)*4
    return (x+br)*e*g*.34
def pad(notes,d,g=1): # warm chord from soft partials
    t=T(d+1.0);e=np.minimum(1,t/1.1)*np.where(t>d,np.maximum(0,1-(t-d)/1.0),1);x=0
    for m in notes:
        for dt in(-.05,.05): f=nt(m+dt);x=x+sum(np.sin(2*np.pi*f*k*t+R.random()*6)/k**2.4 for k in(1,2,3,4))
    return x*e*g*.10
def swell(notes,d,g=1): # bowed feel without the rasp
    t=T(d+.3);e=np.minimum(1,t/.12)*np.where(t>d,np.maximum(0,1-(t-d)/.3),1);x=0
    for m in notes: f=nt(m)*(1+.003*np.sin(2*np.pi*5.4*t+R.random()*6));p=2*np.pi*np.cumsum(f)/SR+R.random()*6;x=x+sum(np.sin(p*k)/k**1.9 for k in range(1,7))
    return x*e*g*.16
def mar(m,g=1): f=nt(m);t=T(.9);return (np.sin(2*np.pi*f*t)*np.exp(-t*6)+.30*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.08*F(N(.9),800,4000)*np.exp(-t*150))*np.minimum(1,t/.002)*g*.5
def drum(f,d=.7,g=1): t=T(d);return (np.sin(2*np.pi*(f*t+f*.6*(1-np.exp(-t*26))/26))*np.exp(-t*7.5)+.5*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*16)+F(N(d),200,2200)*np.exp(-t*60)*.6)*g
def tap(g=1): return (wood(640,.1,60)*.5+F(N(.1),1800,6000)*env(.1,.001,70)*.6)*g
def shaker(g=1): return F(N(.08),3500,8000)*env(.08,.018,45)*g*.35
def mixd(L,Rr,name,ln):
    o=[]
    for x in(L,Rr):
        w=fftconvolve(x,IR)*.22;w[:len(x)]+=x;n=int(ln*SR);y=w[:n].copy();tail=w[n:2*n];y[:len(tail)]+=tail;o.append(F(y,45,11000,1))
    s=np.stack(o,1);s=s/np.sqrt((s**2).mean())*.15;s=np.tanh(s*1.15)/1.15;save(name,s,.8,'112k')
def tune(name,bpm,bars,fn):
    b=60/bpm;ln=bars*4*b;L=np.zeros(int((ln+4)*SR));Q=np.zeros_like(L)
    def put(x,beat,pan=0,g=1): h=R.uniform(0,.008);add(L,x,beat*b+h,g*np.sqrt(.5-.5*pan)*1.4);add(Q,x,beat*b+h,g*np.sqrt(.5+.5*pan)*1.4)
    fn(put,b);mixd(L,Q,name,ln);print(name,round(ln,1),'s')
# D dorian: curious, a bit brave
CH=[(38,[57,62,65,69]),(43,[55,59,62,67]),(36,[55,60,64,67]),(38,[57,62,65,69]),(41,[57,60,65,69]),(36,[55,60,64,67]),(43,[55,59,62,67]),(45,[57,61,64,69])]
MEL=[(0,74,1.5),(1.5,76,.5),(2,77,1),(3,81,1),(4,79,2.5),(6.5,77,.5),(7,76,1),(8,79,1.5),(9.5,76,.5),(10,72,2),(12,74,3.5),(16,81,1.5),(17.5,82,.5),(18,81,1),(19,77,1),(20,79,1.5),(21.5,76,.5),(22,72,2),(24,71,1),(25,74,1),(26,79,2),(28,76,1.5),(29.5,73,.5),(30,76,2)]
def explore(p,b):
    for r in range(2):
        for i,(lo,c) in enumerate(CH):
            o=(r*8+i)*4;p(pluck(lo,2.6,1.0,.35,.997),o,-.05,1.0);p(pluck(lo+7 if i%2 else lo+12,1.6,.7,.35),o+2.5,-.05,.8);p(pad(c,4*b,1),o,.0,.55)
            for k,(q,g) in enumerate(((0,.8),(2,.55),(3,.6),(1,.5),(2,.7),(3,.55),(2,.5),(1,.55))): p(pluck(c[q],1.8,g,.6),o+k*.5,-.38,.72)
            if r or i>3: [p(mar(c[q]+12,g),o+k,.42,.55) for k,q,g in((.5,2,.5),(1.25,3,.6),(2,1,.45),(3.25,2,.6))]
            p(drum(74,.8,.7),o,0,.55);p(tap(.5),o+1,.2,.5);p(drum(110,.4,.5),o+2.5,.1,.45);p(tap(.6),o+3,.2,.5);[p(shaker(.6 if k%2 else .3),o+k*.5,.5,.5) for k in range(8)]
        for t,m,d in MEL:
            if r==1: p(flute(m,d*b*.95,.8),32+t,.12,.9)
            elif t<14 or t>=24: p(pluck(m,2.0,.7,.75),t,.25,.7)
tune('explore',100,16,explore)
def action(p,b):
    for r in range(2):
        for i,(lo,c) in enumerate(CH):
            o=(r*8+i)*4
            for k in range(16):
                acc=k in(0,3,6,10,12);p(pluck(lo+12+(12 if k%4==2 else 0),.5,1 if acc else .55,.7,.990),o+k*.25,-.3,.85)
                if acc: [p(pluck(n,.7,.7,.8,.992),o+k*.25,.35,.5) for n in c[1:]]
            for k,g in((0,1),(.75,.6),(1.5,.85),(2.5,.7),(3,.95),(3.5,.5),(3.75,.5)): p(drum(68 if k in(0,1.5,3) else 104,.6,g),o+k,0 if k==0 else .15,1.0)
            [p(tap(.8),o+k,-.2,.6) for k in(1,3)];[p(shaker(.9 if k%2 else .5),o+k*.25,.5,.5) for k in range(16)]
            p(swell(c,4*b*.96,.8),o,0,.5);p(pluck(lo,1.4,1,.4),o,0,1.0);p(pluck(lo,1.0,.9,.4),o+1.5,0,.9);p(pluck(lo+7,1.0,.9,.4),o+3,0,.8)
        for t,m,d in MEL:
            p(flute(m,d*b*.92,.9),r*32+t,.1,.75 if r else .5)
            if r: p(swell([m-12,m],d*b*.9,.9),32+t,-.15,.6);p(mar(m,.8),32+t,.4,.6)
tune('action',144,16,action)
def finale(p,b):
    F2=[(38,[57,62,66,69]),(43,[59,62,67,71]),(45,[57,61,64,69]),(38,[57,62,66,69]),(47,[59,62,66,71]),(43,[59,62,67,71]),(45,[57,61,64,69]),(38,[57,62,66,69])]
    M=[(0,74,1.5),(1.5,78,.5),(2,81,2),(4,83,1.5),(5.5,81,.5),(6,79,2),(8,81,1.5),(9.5,79,.5),(10,76,2),(12,78,4),(16,78,1.5),(17.5,79,.5),(18,83,2),(20,86,1.5),(21.5,83,.5),(22,81,2),(24,79,1),(25,78,1),(26,76,1),(27,73,1),(28,74,4)]
    for i,(lo,c) in enumerate(F2):
        o=i*4;p(pluck(lo,3,1,.35,.998),o,0,1);p(pad(c,4*b,1.2),o,0,.9);p(swell(c,4*b*.97,.6),o,0,.5);[p(pluck(c[[0,1,2,3,2,3,2,1][k]],2,.65,.6),o+k*.5,-.35,.7) for k in range(8)];p(drum(66,1.1,.8),o,0,.6)
    for t,m,d in M: p(flute(m,d*b*.95,.9),t,.1,1);p(mar(m+(0 if m>80 else 12),.5),t,.4,.5)
tune('finale',84,8,finale)
