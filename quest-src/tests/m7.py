import sys;sys.path.insert(0,'.')
from t import *
b=Bot(w=640,h=360,scale=.5);d=b.do
b.ev("__g.build(6,%d,false)"%int(sys.argv[1]) if len(sys.argv)>1 else "__g.build(6,0,false)");b.ev("__g.sim(20)")
c=int(sys.argv[1]) if len(sys.argv)>1 else 0
if c==0:
    d("B.go(-6.5,-3.6,.5)");d("B.leap(-6.5,-3.8,-6.5,-5.5)");d("B.climb(8)");d("B.go(-5.2,-4.6,.4)")
    # wait for the bob to swing out, then go
    W="(()=>{let t=0,o=-9;while(t<600){const g=__g.S.obj.find(o=>o.position.y==48);const a=g.rotation.x;if(a<.06&&a<o){break}o=a;__g.sim(1);t++}return t})()"
    d("B.leap(-4.7,-4.6,-2.5,-5.3)");d("B.side(1,.9)");b.shot('/tmp/x.png');d(W);d("B.dirjump(1,0)");d("B.side(1,1.2)");d("B.dirjump(1,.3)");d("B.side(1,.8)");d("B.climb(8)")
    print(b.st())
    d("B.climb(2)");d("B.go(8,-4,.5)");d("B.leap(8,-4.1,8,-5.4)");d("B.climb(9)")
if c<=1:
    d("B.go(5.4,-2.6,.4)");d("B.leap(5.0,-2.5,2.6,-2.4)");d("(__g.sim(260),__g.F.pos.y)");b.shot('/tmp/y.png');d("B.leap(.6,-2.4,-6,-2.6)");d("B.climb(4)")
    d("B.go(-8,-4,.5)");d("B.leap(-8,-4.1,-8,-5.4)");d("B.climb(9)");d("B.go(-6.4,-2.6,.5)");d("B.leap(-5.9,-2.6,-2.8,-2.4)");d("B.climb(3)");b.shot('/tmp/z.png')
    d("B.leap(-1.4,-2.2,3,-2)");d("B.climb(3)");d("B.leap(4.0,-2.2,8,-2.6)");d("B.climb(3)")
d("B.go(8,-3.4,.7)");d("B.go(8.2,-4.2,.4)");d("B.leap(8.2,-4.3,8.2,-5.4)");d("B.climb(9)");d("B.climb(3)")
d("B.go(1.2,-1.2,.6)");b.shot('/tmp/w.png');d("(__g.bot.act=1,__g.sim(60),__g.s.cine)");d("(__g.sim(700),__g.s.cine)");b.shot('/tmp/w.png');b.close()
