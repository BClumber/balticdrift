src=open('/tmp/plat.py').read();src=src[:src.index("for x in a:")];import sys;sys.argv=['x'];exec(src)
n=0
def s():
    global n
    b.ev("__g.render()");b.shot(f'/tmp/v{n}.png');n+=1
b.ev("""window.doact=(name,k)=>{const L=__g.S.acts.filter(a=>a.on&&(!a.if||a.if())&&a.name==name);const a=L[k];if(!a)return 'none '+L.length;const F=__g.F;F.pos.set(a.p.x,F.pos.y,a.p.z+.3);F.v.set(0,0,0);__g.sim(12);__g.bot.act=1;__g.sim(3);return __g.S.acts.length};0""")
b.ev("__g.build(11,0,true)");b.g.wait_for_timeout(900);b.ev("__g.sim(560)");s()
print(b.ev("doact('Try it',0)"));b.ev("__g.sim(75)");s();b.ev("__g.sim(160)")
for k in (2,1,3): print(b.ev(f"doact('Try it',{k})"));b.ev("__g.sim(95)");s() if k!=1 else 0;b.ev("__g.sim(130)")
print(b.st()['cp'],b.E[:2]);b.ev("__g.sim(420)");s()
b.ev("__g.build(11,1)");b.ev("__g.sim(60)")
for t,h in ((2,0),(1,0),(1,0)):
    print(b.ev(f"doact('Take',{t})"));b.ev("__g.sim(40)");s() if t==2 else 0;print(b.ev(f"doact('Drive it',{h})"));b.ev("__g.sim(60)");s() if t==2 else 0;b.ev("__g.sim(120)")
print(b.ev("__g.S.B.done"),b.st()['cine']);b.ev("__g.sim(120)");s();print(b.E[:3])
b.ev("""window.lb=(sec)=>{const b=__g.bot,o=[];let t=0,hp=3;while(t++<sec*60){if(__g.s.ch!=12)break;if(__g.s.mode!='play'){o.push('dead',__g.F.pos.toArray().map(v=>v|0));break}if(__g.film()){o.push('film',t/60|0);break}const F=__g.F,x=F.pos.x;if(F.hp<hp)o.push('hurt@'+(x|0));hp=F.hp;const fl=__g.floorAt(x+.8,F.pos.y+.6,F.pos.z,1.2);b.jumpHeld=1;if(F.st=='ground'&&(!fl))b.jump=1;if(F.st=='ground'&&F.sp<2&&t%20==0)b.jump=1;if(F.st=='hang'&&t%14==0)b.jump=1;go2(b,1,Math.max(-1,Math.min(1,(55.0-F.pos.z)*1.1)));__g.sim(1)}b.mx=b.my=0;return JSON.stringify([t/60|0,__g.s,o])};0""")
b.ev("__g.build(12,0)");b.ev("__g.sim(5)");print(b.ev("lb(30)"));b.close()
