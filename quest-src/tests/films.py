src=open('/tmp/pz.py').read();i=src.index('b.ev("__g.build(11,0,true)")');exec(src[:i])
import base64,sys
b.ev("""window.SH=[];window.roll=(ev,max)=>{let k=0;while(__g.film()&&k++<max){__g.sim(1);if(k%ev==0){__g.render();const c=document.createElement('canvas');c.width=195;c.height=380;c.getContext('2d').drawImage(__g.R.domElement,0,0,195,380);SH.push(c.toDataURL('image/jpeg',.85))}}return k};0""")
def go(n): 
    b.g.wait_for_timeout(500);print(n,b.ev("(()=>{const s=SH.length,k=roll(75,4000);return k+' '+(SH.length-s)})()"),b.E[:2])
b.ev("__g.build(20,2);__g.F.pos.x=__g.S.D.x+.4;__g.F.pos.z=__g.S.D.z+5;__g.sim(20);__g.bot.act=1;__g.sim(5)");go('end2')
b.ev("__g.build(21,0,true);__g.sim(3)");go('wing')
b.ev("__g.build(12,1);__g.F.pos.set(58,17.2,56);__g.sim(8)");go('lathe')
b.ev("__g.build(28,2);__g.S.M.w=2;__g.sim(5);__g.S.M.st='stuck';__g.S.M.p.set(70,.1,-20);__g.S.acts.filter(a=>a.name=='Pull hose')[0].on=true;__g.F.pos.set(66.5,0,-19);__g.sim(3);__g.bot.act=1;__g.sim(4)");go('final')
import glob,os
for f in glob.glob('/tmp/s_*'): os.remove(f)
for i,u in enumerate(b.ev("SH")): open(f'/tmp/s_{i:03d}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
b.close()
