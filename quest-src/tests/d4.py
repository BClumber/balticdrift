import sys
ph=len(sys.argv)>1
src=open('/tmp/n0.py').read()
if ph: src=src.replace("exec(open('/tmp/n1.py').read())",open('/tmp/n1.py').read().replace("w=560,h=420","w=412,h=860"))
exec(src)
hide="const st=document.createElement('style');st.textContent='#sub,#card,#toast,#hint{display:none!important}';document.head.append(st);0";ev(hide)
for c,s,x,z in ((21,0,-94,30),(33,1,-50,-10),(31,0,-76,-10),(6,0,5,-2),(1,0,-57,-72),(34,0,17,-10)):
    ev(f"__g.build({c},{s},false)");b.g.wait_for_timeout(500);ev(f"W2(30);go({x},{z},110,.4)")
    if ph: ev("__g.render();__g.render()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
    else:
        p=ev("__g.F.pos.toArray()");y=ev("__g.F.yaw");import math;q,w=math.sin(y),math.cos(y);sh([p[0]+q*1.0+w*1.3,p[1]+2.7,p[2]+w*1.0-q*1.3],[p[0]-q*2.2,p[1],p[2]-w*2.2],58)
print(ev("__g.F.pos.toArray()"));err();b.close()
