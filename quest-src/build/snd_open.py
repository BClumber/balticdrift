# The opening: a felt piano and a low string bed under Finn's story. Slow, quiet, nothing percussive.
import numpy as np,subprocess
from scipy.signal import butter,sosfiltfilt,fftconvolve
SR=44100;R=np.random.default_rng(8);bt=60/66;LN=8*4*bt
F=lambda x,f,k:sosfiltfilt(butter(2,f,k,fs=SR,output='sos'),x)
def felt(m,v,d=5.5):
    f=440*2**((m-69)/12);t=np.arange(int(SR*d))/SR;x=0
    for det in(-.00035,.0004):
        for k in range(1,13):
            fk=f*(1+det)*k*np.sqrt(1+.00035*k*k)
            if fk>5200: break
            a=np.exp(-(k-1)*(1.05-.35*v))*(abs(np.sin(np.pi*k*.13))+.15);r=(.42+f/900)*(1+.45*(k-1))
            x=x+a*np.sin(2*np.pi*fk*t+R.random()*.6)*(.72*np.exp(-t*r*1.9)+.28*np.exp(-t*r*.55))
    th=F(R.standard_normal(len(t)),420,'lp')*np.exp(-t*55)*.10
    return (x+th)*(1-np.exp(-t/.006))*np.clip((d-t)/.5,0,1)*v
def bed(ns,d):
    t=np.arange(int(SR*(d+2.4)))/SR;e=np.clip(t/1.8,0,1)**1.5*np.clip((d+2.4-t)/2.4,0,1)**1.5;o=[]
    for s in(0,1):
        x=0
        for m in ns:
            f=440*2**((m-69)/12)
            for j in range(3): x=x+sum(np.sin(2*np.pi*f*(1+(j-1)*.0011+.0004*s)*k*t+R.random()*6.28+.25*np.sin(2*np.pi*(.17+.05*j)*t+R.random()*6))/k**2.1 for k in(1,2,3,4))
        o.append(x*e)
    return np.stack(o,1)
n=int(LN*SR);M=np.zeros((n+SR*9,2))
def put(x,b,p=0,g=1):
    i=int((b*bt+max(0,R.normal(0,.007)))*SR)
    if x.ndim==1: x=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)
    M[i:i+len(x)]+=x*g
C=[(38,57,62,65,(50,57,65)),(34,53,62,65,(46,58,65)),(33,53,60,65,(45,57,65)),(36,55,60,64,(48,55,64)),(31,55,58,65,(43,58,62)),(38,53,57,62,(50,57,62)),(34,53,58,62,(46,58,65)),(33,52,57,64,(45,57,64))]
for i,(lo,a,b,c,s) in enumerate(C):
    o=i*4;put(felt(lo+12 if lo<33 else lo,.5,6),o,-.25,.9);[put(felt(q,v,4),o+k,-.18+.06*j,.75) for j,(k,q,v) in enumerate(((1,a,.30),(1.5,b,.26),(2,c,.32),(3,b,.24)))];put(bed(s,4*bt-.4),o,0,.050)
put(felt(61,.24,4),30,-.1,.75)
for t,m,v in((2,69,.42),(3,74,.48),(4,77,.58),(7,76,.42),(8,72,.5),(10,77,.46),(12,79,.6),(14,76,.44),(16,77,.54),(18,74,.44),(21,69,.36),(22,74,.46),(23,76,.44),(24,77,.58),(26,74,.44),(28,76,.5),(30,73,.40)): put(felt(m,v,6),t,.16,1.15)
t=np.arange(int(SR*3.2))/SR;ir=np.stack([F(F(R.standard_normal(len(t))*np.exp(-t*2.1),180,'hp'),3600,'lp') for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
W=np.stack([fftconvolve(M[:,c],ir[:,c])[:len(M)] for c in(0,1)],1);M=M+W*.30
y=M[:n].copy();q=M[n:2*n];y[:len(q)]+=q;y=np.stack([F(y[:,c],35,'hp') for c in(0,1)],1);y=y/np.abs(y).max()*.62
p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-b:a','128k','../game/snd/opening.mp3'],input=(y*32767).astype('<i2').tobytes());print(p.returncode,LN,'peak',abs(y).max(),'rms',(y**2).mean()**.5)
