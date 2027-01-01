exec(open('/tmp/n0.py').read())
ev("__g.build(34,0,false)");b.g.wait_for_timeout(600)
ev("""(()=>{const F=__g.F,S=__g.S;window.log=[];let hp=0;const d=F.damage.bind(F);F.damage=(a)=>{hp++;d(a)};
window.jmp=(edge,land,z,n=400)=>{for(let i=0;i<n;i++){B.aim(land,z);__g.bot.held=1;if(F.st==='ground'&&F.pos.x>edge-.7&&F.pos.x<edge+.2)__g.bot.jump=1;__g.sim(1);__g.bot.jump=0;if(F.st==='dead'||F.pos.x>land-.5)break}__g.bot.mx=__g.bot.my=0;W2(3)};
window.bait=(x,z,k)=>{const p=S.PL[k];for(let j=0;j<4&&!p.ok&&F.st!=='dead';j++){const n0=p.n;go(x,z,200,.3);let i=0;while(S.A.st!=='lock'&&i++<300)__g.sim(1);const ez=z>-14?z-3:z+3;for(let q=0;q<45;q++){B.aim(x,ez);__g.sim(1)}__g.bot.mx=__g.bot.my=0;if(p.n>n0)break}};
window.hits=()=>hp;0})()""")
ev("W2(60)");print(st());cam()
ev("jmp(18.6,24,-9)");print('1',st());ev("bait(25.1,-14,0)");print('wrong x',ev("[__g.S.PL[0].ok,__g.S.PL[0].n]"));cam()
ev("bait(27.5,-14,0)");print('right x',ev("[__g.S.PL[0].ok,hits()]"));cam()
ev("go(28,-14);jmp(41.4,46,-14,500)");print('2',st(),ev("hits()"));err()
ev("bait(49.3,-11.6,1)");print('steel',ev("[__g.S.PL[1].ok,__g.S.PL[1].n]"));ev("bait(54.5,-11.6,1)");print(ev("[__g.S.PL[1].ok,hits()]"));cam()
ev("go(54,-11.6);jmp(66.4,71,-11.6,500)");print('3',st(),ev("hits()"))
ev("bait(74.3,-16.4,2);bait(79.5,-16.4,2)");print(ev("[__g.S.PL[2].ok,__g.S.PL[2].n,hits()]"))
ev("go(79,-16.4);jmp(91.4,97,-16.4,500)");print('4',st(),ev("hits()"));cam()
print('answer',ev("__g.S.ANS"))
b.close()
