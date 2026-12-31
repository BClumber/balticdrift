import sys;sys.path.insert(0,'.')
from t import *
b=Bot(w=640,h=360,scale=.5)
b.ev("__g.build(0,0,false)");b.ev("__g.sim(20)");d=b.do
d("B.climb()");d("B.go(-126,60,1)");d("B.go(-126,51,1)");d("B.leap(-126,49.4,-126,40)");d("B.climb()");d("B.go(-128,39,.6)");d("B.leap(-128,38.6,-128,34)");d("B.climb(10)")
d("B.go(-131,27,.6)");d("B.go(-130,22.2,.5)");d("B.leap(-128,21.2,-126.3,15)")
d("(()=>{let F=__g.F,t=0;while(F.st=='rope'&&t<900){const v=F.rope.v;__g.bot.my=0;B.aim(F.pos.x+0,F.pos.z+(v.z>0?5:-5));if(F.rope.v.z<-5&&F.pos.z<13){B.aim(-128.6,7);__g.bot.jump=1}__g.sim(1);t++}for(let i=0;i<90&&F.st=='air';i++){B.aim(-128,7.6);__g.sim(1)}__g.bot.mx=__g.bot.my=0;return t})()")
d("B.climb()")
d("B.go(-126.4,5.2,.5)");d("B.leap(-126.0,4.3,-122.9,-1)");d("B.climb()");d("B.leap(-122.9,-1.3,-122.9,-5)");d("B.climb()");d("B.leap(-122.9,-5.3,-122.9,-9)");d("B.climb()");d("B.leap(-122.9,-9.3,-122.9,-13)");d("B.climb()");d("B.leap(-123.2,-13.1,-126,-16)");d("B.climb()")
d("B.go(-125.4,-21,.6)");d("B.go(-125.6,-30,.8)");d("B.leap(-125.4,-33.2,-125.6,-37)");d("B.climb()");d("B.go(-126,-37.4,.4)");d("B.leap(-126,-37.6,-126,-42)");d("B.leap(-126,-40.6,-126,-43)");d("B.climb()")
d("B.go(-126.2,-46.6,.5)");d("B.leap(-127.4,-47.6,-128.6,-51)");d("B.climb(9)");

d("B.go(-122,-61.8,.7)");d("(__g.bot.act=1,__g.sim(200),__g.s.st)")
b.close()
