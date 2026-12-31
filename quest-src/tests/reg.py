import sys
exec(open('/tmp/car.py').read())
b=Bot(w=320,h=600,scale=.5,q=1);b.ev(PIL+";0")
for c in range(int(sys.argv[2]) if len(sys.argv)>2 else 0,int(sys.argv[1])):
    b.ev(f"__g.build({c},0,true)");b.ev("__g.sim(200)");b.ev("{let n=0;while(__g.film()&&n++<6000){__g.I.jump=1;__g.step(1/60)}}");b.ev("__g.sim(120);__g.render()");s=b.st();print(c,s['mode'],s['p'],s['ride'] and s['ride']['s'],b.E[:2],flush=True)
b.ev("__g.build(6,3)");b.ev("__g.S.key=1;__g.F.pos.set(1,67.7,-1);__g.sim(20);__g.bot.act=1;__g.sim(30);{let n=0;while(__g.film()&&n++<6000){__g.I.jump=1;__g.step(1/60)}}");b.g.wait_for_timeout(1500);print('after finale',b.st()['ch'],b.E[:2]);b.close()
