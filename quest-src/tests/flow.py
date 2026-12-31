import sys;sys.path.insert(0,'.')
from t import *
g=Gm(w=960,h=540,scale=1);g.ev("window.__hold=0;0");g.g.wait_for_timeout(8000);g.g.screenshot(path='/tmp/q.png')
g.g.click('#play');g.g.wait_for_timeout(3000);g.ev("window.__hold=1;0");print(g.st(),g.E[:3])
g.ev("__g.sim(150)");g.shot('/tmp/f1.png');g.ev("__g.sim(400)");g.shot('/tmp/f2.png');g.ev("__g.sim(400)");print('after film',g.st())
g.ev("__g.R.info.autoReset=false;__g.R.info.reset();__g.render();0");print(g.ev("JSON.stringify(__g.R.info.render)+JSON.stringify(__g.R.info.memory)"))
# chapter hand-overs, through the real win shots
for c in(2,3,4,5):
    g.ev(f"__g.build({c},0,false);__g.sim(30);__g.ride.s=__g.ride.len-6;__g.ride.gap=20;__g.ride.curl=__g.ride.s-15;__g.sim(60);0");m=g.st();n=0
    if c==2: g.ev("__g.sim(120);0");g.shot('/tmp/f3.png')
    while n<20 and g.st()['ch']==c: g.ev("__g.sim(60);0");g.g.wait_for_timeout(250);n+=1
    g.g.wait_for_timeout(500);print(c,m['ride']['done'],'->',g.st()['ch'],g.st()['mode'],g.E[:2])
# die and come back
g.ev("__g.build(0,2,false);__g.sim(30);__g.F.die();__g.sim(90);0");g.g.wait_for_timeout(1500);g.ev("__g.sim(60);0");print('respawn',g.st())
g.ev("__g.build(6,2,false);__g.sim(20);__g.S.key=1;__g.F.pos.set(1,67.7,-1.2);__g.sim(10);__g.bot.on=1;__g.bot.act=1;__g.sim(120);0");print(g.st())
g.ev("__g.sim(60*7);0");g.shot('/tmp/f4.png');g.ev("__g.sim(60*5);0");g.shot('/tmp/f5.png');g.ev("__g.sim(60*16);0");g.g.wait_for_timeout(900);print(g.st(),g.ev("document.getElementById('mt').textContent"),g.E[:3])
g.close()
from PIL import Image
o=Image.new('RGB',(1920,1620));[o.paste(Image.open(p).convert('RGB'),(i%2*960,i//2*540)) for i,p in enumerate(['/tmp/q.png']+[f'/tmp/f{k}.png' for k in range(1,6)])];o.save('/tmp/s.png')
