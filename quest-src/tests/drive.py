import sys
exec(open('/tmp/car.py').read())
b=Bot(w=390,h=760,scale=.6,q=1)
b.ev(f"__g.build(22,{sys.argv[1]})");b.g.wait_for_timeout(900)
b.ev("""window.pl=(n)=>{const b=__g.bot,o=[];for(let i=0;i<n;i++){const r=__g.ride;if(!r||r.done||__g.film())break;const C=r.C;let bd=0,bs=-1e9;for(let d=-5;d<=5;d+=1){let sc=-Math.abs(d-r.d)*.4-Math.abs(d)*.3;for(const q of r.obs){if(q.gone)continue;const ds=q.s-r.s;if(ds<-2||ds>26)continue;if(Math.abs(q.d-d)<(q.R||q.r)+2)sc-=(30-ds)}if(sc>bs){bs=sc;bd=d}}
const s=r.s+9,p=C.at(s),t=C.dir(s),x=p.x-t.z*bd,z=p.z+t.x*bd;let w=Math.atan2(x-r.X,z-r.Z)-r.A;w=Math.atan2(Math.sin(w),Math.cos(w));b.mx=Math.max(-1,Math.min(1,-w*2.6));b.actHeld=r.boost>.7||(b.actHeld&&r.boost>.2)?1:0;if(Math.abs(r.v)<3)r.stk=(r.stk||0)+1;const h=r.hp;__g.sim(1);if(r.hp<h)o.push(['hit',r.s|0,+r.d.toFixed(1)])}b.mx=0;b.actHeld=0;const r=__g.ride;return JSON.stringify(r&&[r.s|0,+r.d.toFixed(1),+r.v.toFixed(1),r.hp,r.done,r.stk,o])}""")
for i in range(8): 
    print(b.ev("pl(%d)"%int(sys.argv[2])));b.ev("__g.render()");b.shot(f'/tmp/v{i}.png')
print(b.st(),b.E[:4]);b.close()
