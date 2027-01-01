import sys
src=open('/tmp/n0.py').read();exec(src)
b.g.evaluate("""async()=>{const m=await import('./engine.js');const T=m.T;window.sweep=(pos)=>{const F=__g.F,C=__g.cam0;const bad=[];for(let k=0;k<12;k++){for(const pt of [.1,.7]){C.yaw=k*Math.PI/6;C.pitch=pt;C.held=9;C.fr=1;C.oc=1;const live=__g.S;for(let i=0;i<14;i++){C.yaw=k*Math.PI/6;C.pitch=pt;C.held=9;__g.sim(1)}
 if(__g.film&&__g.film())return ['film'];if(F.st==='dead')return ['dead'];
 const a=F.pos.clone();a.y+=1.5;const d=C.p.clone().sub(a),L=d.length();if(L<.8)continue;const r=new T.Raycaster(a,d.normalize(),.5,L-.05);const os=[];m.scene.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.material&&!o.material.transparent){let q=o,h=0;while(q){if(q===F.h.g)h=1;q=q.parent}if(!h)os.push(o)}});const sd=new Map();os.forEach(o=>{if(o.material.side!==undefined&&o.material.side!==2){sd.set(o.material,o.material.side);}});sd.forEach((v,k)=>k.side=2);const h=r.intersectObjects(os,false)[0];sd.forEach((v,k)=>k.side=v);if(h)bad.push([k*30,pt,+h.distance.toFixed(1),+L.toFixed(1),h.object.geometry.type.replace('Geometry',''),h.object.material.name||'',h.point.toArray().map(v=>+v.toFixed(0)).join()])}}return bad};0}""")
for ch in map(int,sys.argv[1].split(',')):
    n=ev(f"(()=>{{__g.build({ch},0,false);return [__g.S.cps.length,!!__g.ride]}})()");b.g.wait_for_timeout(300)
    if n[1]: print(ch,'ride',flush=True);continue
    for c in range(n[0]):
        try: ev(f"__g.build({ch},{c},false)");b.g.wait_for_timeout(120);ev("W2(25)")
        except Exception as e: print(ch,c,'ERR',str(e)[:80]);continue
        if ev("!!__g.ride"): print(ch,c,'ride');continue
        r=ev("sweep()");print(ch,c,len(r),r[:4],flush=True)
err();b.close()
