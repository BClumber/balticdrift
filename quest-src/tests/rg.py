exec(open('/tmp/sw.py').read())
b.ev("""window.cm=(e,a,f=50)=>{const C=__g.cam0;C.p.set(...e);C.a.set(...a);C.fov=f;C.shake=0;__g.G.focus=Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]);__g.render();__g.render()};const st=document.createElement('style');st.textContent='.round,#hud,#sub,#card,#toast,#hint,#pause,button{display:none!important}';document.head.append(st);0""")
def sh(e,a,f=50):
    global k
    b.ev(f"cm({e},{a},{f})");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
b.ev("__g.build(0,1,false)");b.g.wait_for_timeout(900);b.ev("__g.sim(20)")
b.ev("(()=>{const F=__g.F;F.pos.set(-126.6,26.6,16.6);F.v.set(0,0,-6);F.st='air';__g.sim(12)})()")
def pump(n,z): b.ev(f"(()=>{{const F=__g.F;for(let i=0;i<{n};i++){{const v=F.rope?F.rope.v.z:0;B.aim(F.pos.x,F.pos.z+(v>0?5:-5));__g.sim(1);if({z})break}}__g.bot.mx=__g.bot.my=0}})()")
for c in("F.rope&&Math.abs(F.rope.p.z-15.2)<1&&i>90","F.rope&&F.rope.p.z<7.5","F.rope&&F.rope.p.z>21"):
    pump(500,c);p=b.ev("__g.F.pos.toArray()");print(p,b.ev("__g.F.st"));a=[p[0],p[1]+1.1,p[2]]
    sh([p[0]+3.6,p[1]+1.6,p[2]+.6],a,42);sh([p[0]+1.4,p[1]+1.5,p[2]-3.4],a,42)
print(b.E[:3]);b.close()
