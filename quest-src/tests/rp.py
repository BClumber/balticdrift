import sys;sys.path.insert(0,'/home/claude/quest')
from t import *
b=Bot(w=640,h=360,scale=.5)
b.ev("__g.build(0,1,false)");b.ev("__g.sim(20)");d=b.do
d("B.go(-131,27,.6)");d("B.go(-130,22.2,.5)")
b.ev("window.LOG=[];window.rec=()=>{const F=__g.F,C=__g.cam0;LOG.push([F.st,...F.pos.toArray(),...F.h.g.position.toArray(),...C.p.toArray(),F.h.g.rotation.y,F.rope?F.rope.p.z:0,F.rope&&F.rope.m.visible?1:0])};0")
print(b.ev("""(()=>{const F=__g.F;let t=0,g=-1;__g.bot.held=1;while(t<900){t++;if(F.st==='ground'&&g<0){B.aim(-126.3,15);if(F.pos.z<21.4)__g.bot.jump=1}else if(F.st==='rope'){if(g<0)g=t;const v=F.rope.v;B.aim(F.pos.x,F.pos.z+(v.z>0?5:-5));if(t-g>200&&v.z<-5&&F.pos.z<13){B.aim(-128.6,7);__g.bot.jump=1;g=1e6}}else if(g>1e5)B.aim(-128,7.6);__g.sim(1);rec();if(g>1e5&&F.st==='ground')break}return [t,g]})()"""))
import math
L=b.ev("LOG");p=None
for i,r in enumerate(L):
    if p:
        dp=math.dist(r[4:7],p[4:7]);dc=math.dist(r[7:10],p[7:10]);dy=abs((r[10]-p[10]+math.pi)%(2*math.pi)-math.pi)
        if dp>.34 or dc>.45 or dy>.25 or r[0]!=p[0] or r[12]!=p[12]: print(i,p[0],'>',r[0],'move',round(dp,2),'cam',round(dc,2),'turn',round(dy,2),'pos',[round(x,1) for x in r[1:4]],'vis',r[12])
    p=r
print([ (i,round(L[i][3],1),round(L[i][2],1)) for i in range(0,len(L),12)])
b.close()
