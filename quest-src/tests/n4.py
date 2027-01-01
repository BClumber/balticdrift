exec(open('/tmp/n1.py').read())
ev=b.ev
def st(): return ev("[__g.F.st,...__g.F.pos.toArray().map(v=>+v.toFixed(1)),__g.S.A&&JSON.stringify({m:__g.S.A.mode,air:__g.S.A.air,u:__g.S.A.used,mx:__g.S.A.max,top:__g.S.A.top,j:__g.S.A.jobs})]")
ev("""(()=>{window.W2=n=>{for(let i=0;i<n;i++)__g.sim(1)};window.go=(x,z,n=300,r=.5)=>{const F=__g.F;for(let i=0;i<n;i++){const d=Math.hypot(x-F.pos.x,z-F.pos.z);if(d<r)break;B.aim(x,z);__g.sim(1)}__g.bot.mx=__g.bot.my=0;W2(4)};
window.tap=k=>{__g.bot[k]=1;__g.sim(1);__g.bot[k]=0;W2(14)};window.stick=(x,y)=>{__g.bot.mx=x;__g.bot.my=y;__g.sim(2);__g.bot.mx=__g.bot.my=0;W2(4)};0})()""")

ev("__g.build(33,1,false)");b.g.wait_for_timeout(600);ev("W2(40)");print(st())
ev("go(-33.4,-16.4)");ev("tap('act');tap('act')");ev("go(-52,-17)");ev("tap('act')")
for c,r in [(0,0),(0,1),(0,2),(1,2),(2,2),(3,2),(3,3),(3,4)]:
    ev(f"""(()=>{{const N=__g.S.NG;let g=0;while(N.c!=={c}&&g++<9)stick(Math.sign({c}-N.c),0);while(N.r!=={r}&&g++<19)stick(0,Math.sign({r}-N.r));W2(30);tap('jump');W2(50)}})()""")
print(st(),ev("__g.S.A.nails.length"));err()
ev("W2(60)");cam();print(st())
ev("go(-58.4,-18.2,200,.25);W2(40);go(-58.4,-20.4,200,.25)");print(st());ev("__g.bot.my=1;__g.sim(3);__g.bot.jump=1;__g.bot.held=1;__g.sim(1);__g.bot.jump=0;W2(20);__g.bot.my=0;__g.bot.held=0;W2(20)")
print(st());cam()
# climb: up up, right x3, up, up, up
def hop(x,y):
    ev(f"__g.bot.mx={x};__g.bot.my={y};__g.sim(1);__g.bot.jump=1;__g.sim(1);__g.bot.jump=0;__g.bot.mx=__g.bot.my=0;W2(45)");print(x,y,st())
for x,y in [(0,1),(0,1),(1,0),(1,0),(1,0),(0,1),(0,1),(0,1)]: hop(x,y); cam() if (x,y)==(1,0) else 0
ev("W2(60)");print(st());cam();err();b.close()
