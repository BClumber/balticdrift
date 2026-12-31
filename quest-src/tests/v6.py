exec(open('/tmp/sw2.py').read().split('b.ev("__g.build(31')[0])
# boat
b.ev("__g.build(3,0,false)");b.g.wait_for_timeout(700)
print('boat',b.ev("""(()=>{const r=__g.ride,B=__g.bot;let t=0,hits=0,hp=4;const seen=[];while(t<80*60&&!r.done){let tg=0;const o=r.obs.filter(o=>o.s>r.s-3&&o.s<r.s+34).sort((a,b)=>a.s-b.s);if(o.length){const s0=o[0].s,g=o.filter(q=>q.s===s0);if(g.length===3)tg=g[0].d<0?5.5:-5.5;else if(g.length===1)tg=r.d<0?-5.6:5.6;else{tg=0;if(s0-r.s<9&&s0-r.s>4&&!r.air)B.jump=1}}B.mx=Math.max(-1,Math.min(1,(tg-r.d)*.35-(r.hd||0)*.8));__g.sim(1);t++;if(r.hp<hp){seen.push([Math.round(r.s),+r.d.toFixed(1),(o[0]||{}).s]);}hp=r.hp}B.mx=0;return JSON.stringify([t/60,r.done,r.s,seen,r.pts])})()"""),b.E[:2],flush=True)
# screws
b.ev("__g.build(11,1,false)");b.ev("__g.sim(40)")
print('screws',b.ev("""(()=>{const S=__g.S,B=S.B,F=__g.F,out=[];const act=(a)=>{F.pos.set(a.p?a.p.x:a.x,0,(a.p?a.p.z:a.z));};out.push(Object.keys(B.scr[0].a).join());return out})()"""))
b.ev("window.near=a=>{const p=a.p||a.pos;const q=Array.isArray(p)?p:[p.x,p.y,p.z];__g.F.pos.set(q[0],0,q[2]);__g.F.v.set(0,0,0);__g.F.st='ground';__g.F.yaw=Math.PI;__g.sim(3);__g.bot.act=1;__g.sim(3)};0")
O=b.ev("[__g.S.O.x,__g.S.O.z]")
def seq(i,job):
    b.ev(f"near(__g.S.B.scr[{i}].a)");h=b.ev("!!__g.S.B.held")
    x=O[0]-6.8+6.8*job;b.ev(f"near({{p:[{x},0,{O[1]-1.4}]}});__g.sim(110)");return h
print(seq(1,0));sh([O[0]-9,5,O[1]+5],[O[0]-6.8,2,O[1]-3.4],46);b.ev("__g.sim(150)")
print(seq(2,2));sh([O[0]+9,7,O[1]+6],[O[0]+6.8,3,O[1]-3.4],50);b.ev("__g.sim(150)")
for i,j in((3,0),(0,1),(4,2)):
    print(seq(i,j),b.ev("__g.S.B.done"))
    if j: sh([O[0]-6.8+6.8*j+2,6,O[1]+5],[O[0]-6.8+6.8*j,3,O[1]-3.4],50)
    b.ev("__g.sim(120)")
print('film',b.st()['cine'],b.ev("__g.S.B.done"),b.E[:2]);sh([O[0],8,O[1]+13],[O[0],3,O[1]-2],56)
b.ev("__g.build(0,0,false);__g.sim(30)");sh([-118,20,40],[-126,16,32],60)
b.close()
