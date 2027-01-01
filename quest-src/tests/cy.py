src=open('/tmp/n0.py').read().replace("exec(open('/tmp/n1.py').read())",open('/tmp/n1.py').read().replace("w=560,h=420","w=412,h=860"));exec(src)
ev("__g.build(16,0,false)");b.g.wait_for_timeout(500);ev("W2(30)")
ev("""(()=>{const q=__g.W.cols.filter(c=>c.c.y>2&&c.c.y<9).sort((a,b)=>a.c.y-b.c.y)[1];__g.F.pos.set(q.c.x,q.c.y+q.hy+.02,q.c.z);__g.F.v.set(0,0,0);__g.F.st='ground';W2(20)})()""");print(st())
for y in range(0,360,60):
    ev(f"(()=>{{const C=__g.cam0;for(let i=0;i<60;i++){{C.yaw={y}*Math.PI/180;C.pitch=.16;C.held=9;__g.sim(1)}}C.held=9;__g.render();__g.render()}})()");print(y,ev("Math.hypot(__g.cam0.p.x,__g.cam0.p.z)"));b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
err();b.close()
