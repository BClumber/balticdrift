exec(open('/tmp/car.py').read())
b=Bot(w=560,h=560,scale=1,q=1);b.ev("__g.build(8,0,false)");b.g.wait_for_timeout(900);b.ev("__g.sim(60)")
b.g.evaluate("""async()=>{const {pose}=await import('/hero.js');window.po=pose;window.look=(a,d,h,ty,fov,x=0)=>{const F=__g.F,C=__g.cam0;C.p.set(F.pos.x+Math.sin(F.yaw+a)*d,F.pos.y+h,F.pos.z+Math.cos(F.yaw+a)*d);C.a.set(F.pos.x,F.pos.y+ty,F.pos.z);C.fov=fov;C.shake=0;__g.G.focus=d;__g.render();__g.render()};document.querySelectorAll('.round,#hud,#sub,#card,#toast,#hint').forEach(e=>e.style.display='none')}""")
P=["po.run(.9,1)","po.run(2.6,1)","po.hang(1,0,0)","po.roll(.35)","po.car(.4,1)","po.board(.6,0,1,0)","po.aim(0,.6)","po.push(.8,1)","po.rope(1,.4)","po.land()","po.cheer(.2)","po.air(5,1)"]
k=0
for p in P:
    for a in ((.9,) if len(P)>8 else (.9,3.6)):
        b.ev(f"__g.F.h.snap({p});__g.F.sync();__g.F.h.update(.0001);look({a},3.0,1.4,.9,40)");b.shot('/tmp/p%02d.png'%k);k+=1
for a in(2.4,3.6): b.ev(f"__g.F.h.snap({P[0]});__g.F.sync();__g.F.h.update(.0001);look({a},3.0,1.4,.9,40)");b.shot('/tmp/p%02d.png'%k);k+=1
b.ev("__g.F.h.snap(po.idle(0));__g.F.sync();__g.F.h.update(.0001);__g.F.h.shatter({x:0,y:2,z:0},()=>0);for(let i=0;i<9;i++)__g.F.h.update(.016);look(.6,3.4,1.6,.8,44)");b.shot('/tmp/p%02d.png'%k)
print(b.E[:2]);b.close()
