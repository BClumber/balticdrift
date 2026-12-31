exec(open('/tmp/rp.py').read().split('print(b.ev("""(()=>')[0].split('d("B.go(-131')[0])
b.ev("window.LOG=[];window.rec=()=>{const F=__g.F,C=__g.cam0;LOG.push([F.st,...F.pos.toArray(),...F.h.g.position.toArray(),...C.p.toArray(),F.h.g.rotation.y])};0")
b.ev("(()=>{const F=__g.F;F.pos.set(-126.4,22.2,5.2);F.v.set(0,0,0);F.st='ground';F.yaw=2.6;__g.sim(60)})()")
print(b.ev("""(()=>{const F=__g.F,o=[];let t=0;const T=[[-122.9,-1],[-122.9,-5],[-122.9,-9],[-122.9,-13],[-126,-17]];let k=0,w=0;while(t<1500&&k<5){t++;const [x,z]=T[k];B.aim(x,z);if(F.st==='ground'){if(Math.hypot(F.pos.x-x,F.pos.z-z)<1.2){k++;w=0;o.push([t,k]);}else{w++;const edge=k===0?F.pos.z<4.4:w>8;if(edge&&w>8){__g.bot.jump=1;__g.bot.held=1;w=-30}}}else if(F.st==='hang'){__g.bot.mx=0;__g.bot.my=1;if(t%20===0)__g.bot.jump=1}__g.sim(1);rec()}return o})()"""))
import math
L=b.ev("LOG");p=None
for i,r in enumerate(L):
    if p:
        dp=math.dist(r[4:7],p[4:7]);dc=math.dist(r[7:10],p[7:10]);dy=abs((r[10]-p[10]+math.pi)%(2*math.pi)-math.pi)
        if dp>.34 or dc>.4 or dy>.25 or r[0]!=p[0]: print(i,p[0],'>',r[0],'move',round(dp,2),'cam',round(dc,2),'turn',round(dy,2),'pos',[round(x,1) for x in r[1:4]])
    p=r
b.close()
