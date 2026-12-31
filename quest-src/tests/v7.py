exec(open('/tmp/sw2.py').read().split('b.ev("__g.build(31')[0])
# lathe: lean left
b.ev("__g.build(12,0,false)");b.g.wait_for_timeout(700);b.ev("__g.sim(40)")
print('lathe',b.ev("""(()=>{const F=__g.F,B=__g.bot,Z=56;let t=0,mn=9,j=0;const o=[];while(t<60*60&&F.st!=='dead'&&!__g.film()){const x=F.pos.x,g=__g.S;__g.cam0.yaw=Math.PI/2;B.my=1;B.mx=Math.max(-1,Math.min(1,-(F.pos.z-(Z-.9))*1.2));const D=[-64.6,-52.8,-42,-36.6,-27.6,-15.6,1-.6-1,9.6,12.4,25.4,37.4,51];if(F.st==='ground'&&x>-65&&x<54&&D.some(d=>x>d&&x<d+.6)){B.jump=1;B.held=1}__g.sim(1);t++;if(t%90===0)o.push([+x.toFixed(0),+F.pos.y.toFixed(1),+(F.pos.z-Z).toFixed(1),F.hp])}B.mx=B.my=0;B.held=0;return JSON.stringify([t/60,F.st,__g.film(),o])})()"""),b.E[:2],flush=True)
# hog: stand between hog and crate, roll when locked, shoot in stun
b.ev("__g.build(9,0,false)");b.ev("__g.sim(40)")
print('hog',b.ev("""(()=>{const F=__g.F,B=__g.bot,S=__g.S,H=S.H;let t=0,ev=[],lk=0,hp=F.hp,op=0;while(t<150*60&&F.st!=='dead'&&!__g.film()&&__g.S===S){const O=S.O;let best=null,bd=1e9;for(const c of S.cr){if(c.gone)continue;const dx=c.p.x-H.p.x,dz=c.p.z-H.p.z,L=Math.hypot(dx,dz);if(L<9)continue;const px=c.p.x-dx/L*5,pz=c.p.z-dz/L*5,d=Math.hypot(px-F.pos.x,pz-F.pos.z);if(d<bd){bd=d;best=[px,pz]}}
if(S.lk&&!lk){lk=1;const a=H.yaw+Math.PI/2;window.T=[F.pos.x+Math.sin(a)*12,F.pos.z+Math.cos(a)*12];b1=0}if(!S.lk&&lk>0){lk++;if(lk>40)lk=0}
if(lk){B2(T[0],T[1],1);if(lk===1&&!b1){b1=1;B.act=1}}else if(H.open){B2(H.p.x,H.p.z,Math.hypot(H.p.x-F.pos.x,H.p.z-F.pos.z)>9?1:.05);if(t%25===0)B.shoot=1,B.fire=1}else if(best&&bd>1.5)B2(best[0],best[1],1);else{B.mx=B.my=0}
__g.sim(1);t++;if(F.hp<hp){ev.push('hit '+(t/60).toFixed(0));}hp=F.hp;if(H.open&&!op)ev.push('stun '+(t/60).toFixed(0));op=H.open}
B.mx=B.my=0;return JSON.stringify([t/60,F.st,__g.film(),ev])})()""".replace("B2(","window.aimAt(")) if b.ev("window.aimAt=(x,z,k)=>B.aim(x,z,k);b1=0;0")==0 else '',b.E[:2])
b.ev("__g.build(9,0,false);__g.sim(200)")
for i in range(60):
    if b.ev("__g.S.lk||0"): break
    b.ev("__g.sim(4)")
b.ev("__g.render()");b.g.screenshot(path='/tmp/w0.png');b.close()
