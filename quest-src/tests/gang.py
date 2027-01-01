exec(open('/tmp/rg.py').read().split('b.ev("__g.build(0')[0])
b.ev("(()=>{__g.build(13,1,false);__g.sim(10);const F=__g.F;F.pos.set(18.5,34,-26);F.st='ground';F.damage=()=>{};0})()")
for i in range(9):
    b.ev("(()=>{const F=__g.F;for(let i=0;i<26;i++){F.hp=3;__g.sim(1)}})()")
    p=b.ev("__g.F.pos.toArray()")
    sh([p[0]+1,p[1]+6,p[2]+8.5],[p[0]-.8,p[1]+.8,p[2]],50)
print(b.E[:3]);b.close()
