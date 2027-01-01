exec(open('/tmp/rg.py').read().split('b.ev("__g.build(0')[0])
b.ev("(()=>{__g.build(13,1,false);__g.sim(10);const F=__g.F;F.pos.set(21.5,34,-26);F.st='ground';F.damage=()=>{};window.E=__g.S.foes[0];0})()")
def near(n,dx=1.2,dz=3.6):
    b.ev(f"__g.sim({n})");p=b.ev("E.g.position.toArray()");sh([p[0]+dx,p[1]+1.9,p[2]+dz],[p[0]+.3,p[1]+1,p[2]],46)
near(40);near(8);b.ev("(()=>{for(let i=0;i<200&&E.st!==3;i++)__g.sim(1);__g.sim(24)})()");near(0);near(14);
b.ev("E.inv=0;E.hit();E.inv=0;E.hit();0");near(8,1.2,4.5);near(50,1.2,4.5)
print(b.E[:3]);b.close()
