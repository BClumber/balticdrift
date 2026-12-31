# a contact sheet of a bot's play-through: a frame every N sim steps
src=open('/tmp/plat.py').read();src=src[:src.index("for x in a:")];import sys,os,glob;args=sys.argv[1:];sys.argv=['x'];exec(src)
for f in glob.glob('/tmp/s_*.png'): os.remove(f)
import base64
b.ev("window.SH=[];(()=>{const o=__g.sim;let k=0;window.EV=100;__g.sim=(n,dt)=>{o(n,dt);if(__g.s.mode=='play'&&++k%EV==0&&SH.length<40){__g.render();const c=document.createElement('canvas');c.width=234;c.height=456;c.getContext('2d').drawImage(__g.R.domElement,0,0,234,456);SH.push(c.toDataURL('image/jpeg',.85))}}})();0")
n=0
for x in args:
    c,cp=map(int,x.split(':'));b.ev(f"__g.build({c},{cp})");b.g.wait_for_timeout(700);b.ev("__g.sim(5)");R={13:A11,18:A16,14:G,4:W4,21:A19,27:A27}.get(c,C)
    b.ev("queenb(40)") if c==17 else b.ev("trainb(40)") if c==19 else b.ev("cutb(40)") if c==22 else b.ev("beltb(50)") if c==24 else b.ev("moulb(50)") if c==25 else b.ev("armb(50)") if c==28 else b.ev(f"plat({c},45,{R})")
for i,u in enumerate(b.ev("SH")): open(f'/tmp/s_{i:02d}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
b.close()
