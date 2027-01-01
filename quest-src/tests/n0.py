exec(open('/tmp/n1.py').read())
ev=b.ev
def st(): return ev("[__g.F.st,...__g.F.pos.toArray().map(v=>+v.toFixed(1)),__g.S.A&&JSON.stringify({m:__g.S.A.mode,air:__g.S.A.air,u:__g.S.A.used,mx:__g.S.A.max,top:__g.S.A.top,j:__g.S.A.jobs})]")
ev("""(()=>{window.W2=n=>{for(let i=0;i<n;i++)__g.sim(1)};window.go=(x,z,n=300,r=.5)=>{const F=__g.F;for(let i=0;i<n;i++){const d=Math.hypot(x-F.pos.x,z-F.pos.z);if(d<r)break;B.aim(x,z);__g.sim(1)}__g.bot.mx=__g.bot.my=0;W2(4)};
window.tap=k=>{__g.bot[k]=1;__g.sim(1);__g.bot[k]=0;W2(14)};window.stick=(x,y)=>{__g.bot.mx=x;__g.bot.my=y;__g.sim(2);__g.bot.mx=__g.bot.my=0;W2(4)};0})()""")
