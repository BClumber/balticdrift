import sys;sys.path.insert(0,'.')
from t import *
# drive every ride with a simple dodge-and-collect pilot
PIL="""window.pilot=(max)=>{if(!__g.ride)return "[0,null,\\"play\\"]";let t=0,why='';const r0=__g.ride;while(t<max*60&&__g.ride===r0&&!r0.done){const r=r0,b=__g.bot;let tgt=0,surf=r.kind=='surf';const me=surf?r.u*10:r.d;
 if(surf){tgt=r.gap>15?6.6:r.gap<7?3.5:5+2.2*Math.sin(t/40)}else{const c=r.coins.find(c=>!c.got&&c.s>r.s+6&&c.s<r.s+45);if(c)tgt=c.d}
 for(const o of r.obs){if(o.gone||o.s<r.s-1||o.s>r.s+(surf?14:26))continue;const need=o.r+(surf?1.6:2.0);if(Math.abs(o.d-tgt)<need)tgt=o.d+(tgt>=o.d?need:-need)}
 const hw=surf?9:r.half(r.s)-.5;if(Math.abs(tgt)>hw)tgt=-tgt*.6;const e=tgt-me;b.mx=Math.max(-1,Math.min(1,e*(surf?-.5:.35)));b.actHeld=(r.boost>.6&&!surf)?1:0;__g.sim(1);t++}__g.bot.mx=0;__g.bot.actHeld=0;return JSON.stringify([+(t/60).toFixed(1),__g.s.ride,__g.s.mode,'pts',r0.pts])}"""
b=Bot(w=640,h=360,scale=1);b.ev(PIL+";0")
for c in [int(x) for x in sys.argv[1].split(',')]:
    b.ev(f"__g.build({c},0,true)");b.ev("__g.sim(10)")
    for k in range(5):
        r=b.ev("pilot(9)");print(c,k,r,b.E[:3],flush=True);b.shot(f'/tmp/r{c}{k}.png')
        if '"play"' not in r or json.loads(r)[1] is None or json.loads(r)[1]['done']: break
b.close()
