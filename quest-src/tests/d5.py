exec(open('/home/claude/quest/t.py').read())
for q in (0,2):
    b=Bot(w=300,h=240,scale=1,q=q);b.ev("__g.build(21,0,false)");b.g.wait_for_timeout(600);b.ev("__g.sim(30);__g.render();__g.render()")
    r=b.g.evaluate("""async()=>{const m=await import('./dust.js');const P=m.Dust.prototype,u=P.update,s=P.step;let t=0,n=0,mx=0;P.update=function(...a){const k=performance.now();u.apply(this,a);const d=performance.now()-k;t+=d;n++;mx=Math.max(mx,d)};for(let i=0;i<200;i++){B.aim(-60,44);__g.sim(1)}return ['avg ms',+(t/n).toFixed(3),'max',+mx.toFixed(1)]}""")
    b.g.screenshot(path=f'/tmp/q{q}.png');print('q',q,r,b.E[:3]);b.close()
