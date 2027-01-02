# the mouse: two squeaks, sniffing, running feet, a wire door dropping, a floor sweeper
import snd
from snd import *
def sq(d,f0,f1,n=1):
    t=T(d);f=f0+(f1-f0)*np.sin(np.pi*t/d)**.7+140*np.sin(2*np.pi*31*t);p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.28*np.sin(2*p)+.1*F(N(d),3000,9000))*np.sin(np.pi*t/d)**.6
x=np.zeros(int(SR*.8));add(x,sq(.09,2900,4300),.0,.8);add(x,sq(.14,3100,4700),.13,1);save('squeak',rev(x,.10),.55)
x=np.zeros(int(SR*1.2));[add(x,sq(.16,3600,5300),i*.2,1-.1*i) for i in range(4)];save('squeal',rev(x,.10),.6)
x=np.zeros(int(SR*1.0));[add(x,F(N(.07),900,5200)*np.sin(np.pi*T(.07)/.07)**2,i*.115+R.uniform(0,.012),R.uniform(.6,1)) for i in range(8)];save('sniff',x,.35)
L=1.2;x=np.zeros(int(SR*L));[add(x,wood(R.uniform(900,1700),.03,160)+F(N(.03),2500,9000)*env(.03,.001,140)*.6,(i*.05+[0,.011,.024,.035][i%4]*.5)%(L-.04),R.uniform(.5,1)) for i in range(24)];save('skitter',x,.5)
save('cage',rev(pad(modal([640,1480,2330,3710,5100],.7,9,[1,.8,.7,.5,.3])+F(N(.7),1500,8000)*env(.7,.001,30)*.5,1),.2),.8)
t=T(2.);x=sum(np.sin(2*np.pi*round(f*2)/2*t)*a for f,a in((92,1),(184,.6),(368,.3),(551,.2)))*(.8+.2*np.sin(2*np.pi*6*t))+F(N(2.),300,3000)*.25;save('sweep',x,.5)
