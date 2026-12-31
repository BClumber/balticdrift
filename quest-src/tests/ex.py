import sys
exec(open('car.py').read())
out=sys.argv[1];b=Bot(w=390,h=600,scale=.8,q=1);b.ev(PIL+";0")
for i,(c,p,t) in enumerate(((0,0,1),(0,3,1),(1,0,1),(1,2,1),(2,1,2),(3,0,2),(4,0,2),(5,0,3),(6,0,1),(6,2,1))):
    b.ev(f"__g.build({c},{p})");b.g.wait_for_timeout(1300);b.ev(f"__g.ride?pilot({t}):__g.sim({t*60})" if c in(2,3) else f"__g.sim({t*60})");b.ev("__g.render()");b.shot(f'/tmp/x{out}{i}.png')
print(b.E[:3]);b.close()
