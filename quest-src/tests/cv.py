exec(open('/tmp/n0.py').read())
ev("const st=document.createElement('style');st.textContent='.round,#hud,#sub,#card,#toast,#hint,#pause,button{display:none!important}';document.head.append(st);0")
for c,s,y,p in ((0,0,30,.1),(4,0,0,.1),(8,3,0,.1),(11,0,30,.1),(17,1,0,.1),(18,1,240,.1),(24,0,0,.1),(24,2,150,.1),(25,0,180,.1),(29,2,60,.1),(32,2,0,.1),(35,0,180,.1)):
    ev(f"__g.build({c},{s},false)");b.g.wait_for_timeout(200)
    ev(f"(()=>{{W2(25);const C=__g.cam0;for(let i=0;i<40;i++){{C.yaw={y}*Math.PI/180;C.pitch={p};C.held=9;__g.sim(1)}}__g.render();__g.render()}})()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
b.close()
