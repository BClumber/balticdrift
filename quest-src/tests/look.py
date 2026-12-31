import sys
exec(open('/tmp/car.py').read())
b=Bot(w=760,h=760,scale=1,q=1);out=sys.argv[1] if len(sys.argv)>1 else '/tmp/f'
b.ev("__g.build(8,0,false)");b.g.wait_for_timeout(900);b.ev("__g.sim(90)")
b.ev("""window.look=(a,d,h,ty,fov)=>{const F=__g.F,C=__g.cam0;C.p.set(F.pos.x+Math.sin(F.yaw+a)*d,F.pos.y+h,F.pos.z+Math.cos(F.yaw+a)*d);C.a.set(F.pos.x,F.pos.y+ty,F.pos.z);C.fov=fov;C.shake=0;__g.G.focus=d;__g.render();__g.render()};document.querySelectorAll('.round,#hud,#sub,#card,#toast,#hint').forEach(e=>e.style.display='none')""")
for i,(a,d,h,ty,f) in enumerate([(.0,.75,1.66,1.64,30),(.7,.8,1.68,1.64,30),(.45,3.2,1.3,.9,36),(2.6,3.2,1.5,.95,36),(-1.6,3.2,1.2,.9,36),(.5,1.5,1.65,1.45,34),(.9,1.5,1.0,.95,36),(3.0,1.7,1.5,1.2,36)]):
    b.ev(f"look({a},{d},{h},{ty},{f})");b.shot(f'{out}{i}.png')
print(b.E[:2]);b.close()
