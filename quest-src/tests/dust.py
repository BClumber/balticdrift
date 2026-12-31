import sys,json
exec(open('/tmp/car.py').read())
b=Bot(w=390,h=760,scale=.5,q=1);n=int(sys.argv[1])
b.ev(f"__g.build({n},0)");b.g.wait_for_timeout(700)
b.ev("""window.ss=(n)=>{const b=__g.bot;const o=[];for(let i=0;i<n;i++){const r=__g.ride;if(!r||r.done)break;let best=0,bs=-1e9;for(let d=-17;d<=17;d+=1){let sc=-Math.abs(d-r.d)*.35-Math.abs(d)*.12;for(const q of r.obs){if(q.gone)continue;const ds=q.s-r.s;if(ds<-1||ds>34)continue;const m=Math.abs(q.d-d)-q.r-1.6;if(m<0)sc-=(40-ds)*2}
for(const c of r.coins)if(!c.got&&c.s>r.s+8&&c.s<r.s+34&&Math.abs(c.d-d)<1)sc+=3;for(const R of r.pipes||[]){if(r.s>R[0]-34&&r.s<R[0]+3)sc-=Math.abs(d-R[2])*1.5;else if(!r.rail&&r.s>R[0]&&r.s<R[1]&&Math.abs(d-(R[2]+R[3])/2)<4)sc-=15}if(sc>bs){bs=sc;best=d}}
b.mx=Math.max(-1,Math.min(1,(best-r.d)*.35-r.vd*.04));b.actHeld=r.gap<16&&r.boost>.2&&!r.air?1:0;const h=r.hp;const wasr=!!r.rail;__g.sim(1);if(r.hp<h)o.push(['hit',Math.round(r.s),Math.round(r.d)]);if(!!r.rail!==wasr)o.push([r.rail?'on':'off',Math.round(r.s),+(r.y).toFixed(1)])}b.mx=0;const r=__g.ride;return JSON.stringify([__g.mode||'',r&&[r.s|0,r.hp,r.done,r.gap|0,r.pts],o])}""")
for i in range(6): 
    print(b.ev("ss(300)"))
    b.ev("__g.render()");b.shot(f'/tmp/v{i}.png')
print(b.st(),b.E[:4]);b.close()
