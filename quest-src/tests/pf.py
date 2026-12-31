import sys
exec(open('/tmp/sw.py').read())
PF="""window.fly=(sec,every)=>{const r=__g.ride,B=__g.bot,o=[];let t=0,hp=r.hp,n=__g.S.A.n;const S=__g.S;while(t<sec*60&&__g.ride===r&&!r.done&&!__g.film()){const g=r.tgt();let tx=g.x,tz=g.z,ty=g.y;
 const D=Math.hypot(tx-r.pos.x,tz-r.pos.z);if(r.pos.y<24&&D>40&&S.A.n!==2&&S.A.n!==4){const l=S.lift.slice().sort((a,b)=>Math.hypot(a.x-r.pos.x,a.z-r.pos.z)-Math.hypot(b.x-r.pos.x,b.z-r.pos.z))[0];tx=l.x;tz=l.z}
 let a=Math.atan2(tx-r.pos.x,tz-r.pos.z)-r.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));for(const f of S.fall){const dx=f.x-r.pos.x,dz=f.z-r.pos.z,d=Math.hypot(dx,dz);if(d<16){let q=Math.atan2(dx,dz)-r.yaw;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<.45)a+=q>0?-.8:.8}}
 B.mx=Math.max(-1,Math.min(1,-a*1.6));B.my=Math.max(-1,Math.min(1,(ty-r.pos.y)/Math.max(12,D)*2));__g.sim(1);t++;if(r.hp!==hp||S.A.n!==n){o.push([(t/60).toFixed(1),'n'+S.A.n,'hp'+r.hp,r.pos.toArray().map(v=>Math.round(v)).join()]);hp=r.hp;n=S.A.n}if(every&&t%every===0)break}B.mx=B.my=0;return JSON.stringify([+(t/60).toFixed(1),r.done,!!__g.film(),r.pos.toArray().map(v=>Math.round(v)),+r.v.toFixed(0),o])};0"""
if __name__=='__main__':
    b.ev(PF);b.ev("__g.build(7,0,false)");b.g.wait_for_timeout(900);b.ev("__g.sim(20)")
    for i in range(16):
        x=b.ev("fly(8,200)");print(x,flush=True);snap()
        if '"t"' in x or __import__('json').loads(x)[2]: break
    for i in range(3): b.ev("__g.sim(130)");snap()
    print(b.st(),b.E[:3],k);b.close()
