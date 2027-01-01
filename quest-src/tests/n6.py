exec(open('/tmp/n0.py').read())
ev("__g.build(33,2,false)");b.g.wait_for_timeout(600);ev("W2(60)");print(st());cam()
def take(i): ev(f"(()=>{{const o=__g.S.scr[{i}];go(o.a.p.x,o.a.p.z+.2,300,.4);tap('act')}})()");
def nailj(x): ev(f"(()=>{{go(__g.F.pos.x,-25.2,60,.3);go({x-3.4},-25.2,300,.3);go({x-3.4},-30.6,200,.4);go({x},-30.6,200,.4);tap('act')}})()")
idx={j:None for j in range(6)}
ids=ev("__g.S.scr.map(o=>o.q.id)");print(ids)
# wrong first: pin 1 1/4 on the bead
take(ids.index(1));print('held',ev("__g.S.B.held&&__g.S.B.held.q.l"))
nailj(-50);print(st(),ev("__g.S.B.busy"));ev("W2(40)");cam();ev("W2(160)")
for job,x in ((0,-57),(1,-50),(2,-43)):
    ev("go(__g.F.pos.x,-30.4,60,.3);go(%f,-30.4,200,.4);go(%f,-25.2,300,.3)"%(x-3.4,x-3.4))
    take(ids.index([2,0,4][job]));nailj(x);ev("W2(45)");cam();ev("W2(120)");print(st(),ev("__g.S.B.held&&1"))
err();ev("W2(60)");ev("go(-46.5,-30.4,200,.4);go(-46.5,-25,200,.4);go(-40,-25,200,.4);go(-40,-29,200,.4)");cam()
ev("""(()=>{const F=__g.F;for(let i=0;i<900&&!__g.film();i++){__g.bot.held=1;B.aim(0,-29);if(F.st==='ground'&&[-38.4,-28.9,-18.7,-8.6].some(e=>F.pos.x>e-.6&&F.pos.x<e+.1))__g.bot.jump=1;__g.sim(1);__g.bot.jump=0}__g.bot.mx=__g.bot.my=0})()""");print(st(),ev("!!__g.film()"));cam();cam()
ev("W2(200)");cam();err();ev("W2(300)");print(ev("JSON.stringify(__g.s)"))
b.close()
