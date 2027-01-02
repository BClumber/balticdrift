import sys;sys.path.insert(0,'/tmp')
exec(open('/tmp/car.py').read())
b=Bot(w=384,h=832,scale=.4,q=1)
b.ev("skip=()=>{let n=0;while(__g.film()&&n++<9000){__g.I.jump=1;__g.step(1/60)}};0")
for c in range(38):
    b.ev(f"__g.build({c},0,true)");b.g.wait_for_timeout(250);b.ev("__g.sim(20);skip();__g.sim(90);__g.render()");s=b.st();print(c+1,s['mode'],s['st'],len(b.E),end=' | ')
for c in range(4):
    b.ev(f"__g.build(20,{c},false);__g.sim(60)");print('\n21 cp',c,b.st()['p'],b.st()['hp'] if 'hp' in b.st() else '')
# stand still in the worst places for two minutes: is he ever left inside a boot?
b.ev("""window.bad=0;window.dm=0;for(const [x,z] of [[112.5,66.4],[110.2,52.4],[101,66],[92.4,53],[82.4,59.4],[84.6,66]]){__g.build(20,1,false);__g.F.pos.set(x,0,z);for(let i=0;i<1500;i++){const h=__g.F.hp;__g.F.hp=3;__g.sim(1);if(__g.F.hp<3)dm++;const F=__g.F;if(i%200==199){F.pos.set(x,0,z);F.v.set(0,0,0);for(const w of __g.S.crowd)for(const f of w.ft){const d=__g.V3(F.pos.x,1,F.pos.z).sub(f.q.c);if(Math.abs(d.dot(f.q.ax[0]))<1.7&&Math.abs(d.dot(f.q.ax[2]))<4.2&&f.p.y<2)F.pos.x+=5}continue}for(const w of __g.S.crowd)for(const f of w.ft){const d=__g.V3(F.pos.x,F.pos.y+.9,F.pos.z).sub(f.q.c);if(Math.abs(d.dot(f.q.ax[0]))<1.5&&Math.abs(d.dot(f.q.ax[2]))<4&&Math.abs(d.y)<3)bad++}}};0""")
print('inside boot frames',b.ev("bad"),'hits',b.ev("dm"),b.E);b.close()
