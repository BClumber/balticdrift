import sys
exec(open('edge_lib.py').read()) # push.py 35:0:6 ...: walks Finn into everything near the route and lists where he ends up out of sight
b=mk(scale=.3);src=open('lost.py').read(); a=src.index('b.ev("""')+8; b.ev(src[a:src.index('""")',a)])
b.ev("""window.push=(L)=>{const o=[];for(const [x,y,z] of L)for(let a=0;a<8;a+=1){if((a+Math.round(x))%2)continue;const F=__g.F,C=__g.cam0,B=__g.bot,dx=Math.cos(a*Math.PI/4),dz=Math.sin(a*Math.PI/4);F.put(F.pos.clone().set(x,y+.03,z),0);C.t=null;C.held=0;let pn=0,st=0,w='';for(let k=0;k<100;k++){go2(B,dx,dz);if(k%2)F.h.g.parent.updateMatrixWorld();__g.sim(1);if(__g.s.mode!='play')return o.concat([['mode',__g.s.mode]]);if(F.pos.y<y-3)break;if(k>50&&k%7==0){const [n,q]=vis();if(n<3){pn++;w=q}else pn=0;if(pn>=4)break}}B.mx=B.my=0;if(pn>=4)o.push([F.pos.toArray().map(v=>v.toFixed(1)).join(),F.st,w])}return o};0""")
from collections import Counter
import re
for a in sys.argv[1:]:
    c,cp,st=a.split(':');bld(b,int(c),int(cp));b.ev("skip();__g.sim(30);prep()");L=b.ev(f"spots({st},2)");R=[]
    for i in range(0,len(L),15): R+=b.ev(f"push({json.dumps(L[i:i+15])})")
    print(a,len(L),'lost',len(R),[r[:3] for r in R[:12]],b.E[:1],flush=True)
b.close()
