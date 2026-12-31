import sys;sys.path.insert(0,'.')
from t import *
PIL="""window.pilot=(max)=>{const r=__g.ride;if(!r)return JSON.stringify([0,null]);let t=0;const b=__g.bot;while(t<max*60&&__g.ride===r&&!r.done){if(!__g.film()){let tgt=0;const c=r.coins.find(c=>!c.got&&c.s>r.s+6&&c.s<r.s+40);if(c)tgt=c.d;for(const o of r.obs){if(o.gone||o.s<r.s-1||o.s>r.s+26)continue;const n=o.r+2;if(Math.abs(o.d-tgt)<n)tgt=o.d+(tgt>=o.d?n:-n)}const hw=r.half(r.s)-.8;tgt=Math.max(-hw,Math.min(hw,tgt));
 const T=r.kind=='ski'?.092:.086,want=Math.atan2(tgt-r.d,13);b.mx=Math.max(-1,Math.min(1,(want-r.hd||0)*3.2+(r.C?(r.C?r.C.bend(r.s+3):0)/T:0)));b.actHeld=r.boost>.6?1:0}else{b.mx=0;b.actHeld=0}__g.sim(1);t++}b.mx=0;b.actHeld=0;return JSON.stringify([+(t/60).toFixed(1),__g.s.ride,__g.s.mode,'pts',r.pts])}"""
