exec(open('/tmp/at.py').read().split('b.ev("__g.build(5')[0])
b.ev("__g.build(30,1,false)");b.g.wait_for_timeout(900);L=b.ev("__g.ride.len");print(L)
for s in (L-110,L-45,L-12):
    b.ev(f"(()=>{{const r=__g.ride;r.s={s};r.d=0;r.y=undefined;r.air=0;r.hp=4;r.gap=34;r.snapC=1;__g.sim(5)}})()");b.ev("__g.render()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
for i in range(8): b.ev("__g.sim(34)");b.ev("__g.render()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
print(b.st(),b.E[:2]);b.close()
