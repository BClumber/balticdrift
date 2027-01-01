exec(open('/tmp/n0.py').read())
ev("__g.build(34,3,false)");b.g.wait_for_timeout(600)
ev("""(()=>{const F=__g.F,S=__g.S;window.log=[];let hp=0;const d=F.damage.bind(F);F.damage=(a)=>{hp++;d(a)};
window.jmp=(edge,land,z,n=400)=>{for(let i=0;i<n;i++){B.aim(land,z);__g.bot.held=1;if(F.st==='ground'&&F.pos.x>edge-.7&&F.pos.x<edge+.2)__g.bot.jump=1;__g.sim(1);__g.bot.jump=0;if(F.st==='dead'||F.pos.x>land-.5)break}__g.bot.mx=__g.bot.my=0;W2(3)};
window.bait=(x,z,k)=>{const p=S.PL[k];for(let j=0;j<4&&!p.ok&&F.st!=='dead';j++){const n0=p.n;go(x,z,200,.3);let i=0;while(S.A.st!=='lock'&&i++<300)__g.sim(1);const ez=z>-14?z-3:z+3;for(let q=0;q<45;q++){B.aim(x,ez);__g.sim(1)}__g.bot.mx=__g.bot.my=0;if(p.n>n0)break}};
window.hits=()=>hp;0})()""")
ev("W2(60)");print(st());cam()

ev("W2(200)");cam();print(st())
ev("go(99.9,-17.2,200,.4);tap('act')");print('wrong',st());ev("W2(20)");cam();ev("W2(80)");print(st())
ev("go(108.2,-17.2,300,.4);tap('act')");print('right',st(),ev("!!__g.film()"));cam();cam();ev("W2(200)");cam();ev("W2(200)");b.g.wait_for_timeout(2500);print(ev("JSON.stringify(__g.s)"));err()
ev("__g.build(34,0,false)");b.g.wait_for_timeout(300)
ev("W2(30);jmp(18.6,24,-9);go(24,-14,200,.4);for(let i=0;i<160;i++){B.aim(44,-14);__g.sim(1);if(i==62)window.zz=1}0");print('tip',st(),ev("__g.S.PL?__g.S.PL[0].fall:0"));cam();b.close()
