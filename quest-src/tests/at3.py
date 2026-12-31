exec(open('/tmp/at.py').read().split('for s in (820')[0])
print(b.ev("""(()=>{const r=__g.ride,B=__g.bot;let t=0;const o=[];while(t<60*60&&!__g.film()&&__g.ride===r&&r.done>=0){let tg=r.s>860?-3:0;for(const q of r.obs)if(q.s>r.s-2&&q.s<r.s+45&&Math.abs(q.d-tg)<q.r+2.5)tg=q.d+(q.d>tg?-1:1)*(q.r+4);B.mx=Math.max(-1,Math.min(1,(tg-r.d)*.25-r.vd*.03))||.02;__g.sim(1);t++}B.mx=0;return [t/60,r.s,r.hp,r.done,r.gap]})()"""))
for i in range(8): b.ev("__g.sim(%d)"%(36));b.ev("__g.render()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
b.ev("__g.sim(200)");b.g.wait_for_timeout(1500);print(b.st(),b.E[:3]);b.close()
