import sys;sys.path.insert(0,'.')
from t import *
b=Bot(w=640,h=360,scale=.5);d=b.do
b.ev("__g.build(1,0,false)");b.ev("__g.sim(20)")
d("B.go(-57.5,-72,1)")
d("(()=>{let t=0;while(__g.S.foes.some(e=>!e.dead)&&t<3600){const e=__g.S.foes.filter(e=>!e.dead).sort((a,b)=>a.g.position.distanceTo(__g.F.pos)-b.g.position.distanceTo(__g.F.pos))[0],L=B.aim(e.g.position.x,e.g.position.z);if(L<14&&t%40==0)__g.bot.fire=1;if(L<9)__g.bot.mx=__g.bot.my=0;__g.sim(1);t++;if(__g.F.st=='dead')return 'DEAD'}__g.bot.mx=__g.bot.my=0;return t+' hp '+__g.F.hp})()")
d("B.go(__g.F.pos.x,-67,1)");d("B.go(-36,-67,1)");d("B.go(-28.5,-79,1)");d("B.go(-28,-75.2,.5)")
d("(()=>{for(let i=0;i<20&&!(__g.F.pos.x>-26.6);i++){B.aim(-20,-75.2);__g.sim(1)}__g.bot.act=1;__g.bot.actHeld=1;for(let i=0;i<240;i++){B.aim(-10,-75.2);__g.sim(1)}__g.bot.actHeld=0;__g.bot.mx=__g.bot.my=0;__g.sim(5);return __g.F.st})()")
d("B.leap(-23,-75.2,-20.4,-75.2)");d("B.climb()");d("B.leap(-20.8,-75.2,-18,-75.5)");d("B.climb()")
d("B.go(-19.4,-73,.35)");d("B.leap(-19.3,-72.6,-18.8,-69)");d("B.climb()");d("B.go(-18.9,-71,.3)");d("B.leap(-18.9,-71.4,-18.8,-75)");d("B.climb()")
b.shot('/tmp/x.png')
d("B.leap(-18.6,-76.5,-14,-76.5)");d("B.climb()");d("B.go(-12,-80,1)");d("B.go(-9,-72,.6)");d("B.go(-3,-72,1.5)");d("B.go(4,-72,1)")
for z,n in((-77,1),(-72,1),(-67,1)):
    d(f"B.go(8.2,{z},.35)")
    for _ in range(n): d("(__g.bot.act=1,__g.sim(45),__g.F.pos.x)")
d("(__g.sim(60),__g.s.cine)")
b.shot('/tmp/y.png')
d("(__g.sim(500),__g.s.cine)");d("B.go(14,-72,1)")
b.shot('/tmp/z.png');d("(__g.bot.act=1,__g.sim(10),__g.s.mode)");b.close()
