exec(open('/tmp/n1.py').read())
import sys
b.ev("const st=document.createElement('style');st.textContent='.round,#hud,#sub,#card,#toast,#hint,#pause,button{display:none!important}';document.head.append(st);0")
V=[(0,0),(1,0),(2,0),(5,0),(6,0),(21,0),(25,0),(31,0),(33,0),(34,0)] if len(sys.argv)<2 else [tuple(map(int,a.split('.'))) for a in sys.argv[1:]]
for c,s in V:
    b.ev(f"__g.build({c},{s},false)");b.g.wait_for_timeout(500);b.ev("__g.sim(40)")
    p=b.ev("[...__g.F.pos.toArray(),__g.F.yaw,__g.S&&__g.S.zone]");import math
    dx,dz=math.sin(p[3]),math.cos(p[3]);print(c,p)
    sh([p[0]-dx*3.2+dz*1.2,p[1]+2.0,p[2]-dz*3.2-dx*1.2],[p[0]+dx*2,p[1]+.2,p[2]+dz*2],58)
err();b.close()
