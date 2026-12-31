exec(open('/tmp/sw.py').read())
import sys
JS="""window.cross=(n)=>{const S=__g.S,V=__g.V3().constructor,W=__g.W,out={};const cols=W.cols.filter(c=>c.on!==false&&!c.tag);S.obj.forEach((o,oi)=>{o.updateMatrixWorld(true)});for(let t=0;t<n;t++){__g.sim(20);S.obj.forEach((o,oi)=>{o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||!m.visible||m.isInstancedMesh||!m.geometry.attributes.position)return;let v=o.visible;if(!v)return;const p=m.geometry.attributes.position,q=new V();const st=Math.max(1,p.count/400|0);for(let i=0;i<p.count;i+=st){q.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);for(let ci=0;ci<cols.length;ci++){const c=cols[ci];if(c.r&&Math.abs(c.r[0]||1)<.99)continue;const d=Math.min(c.h.x-Math.abs(q.x-c.c.x),c.h.y-Math.abs(q.y-c.c.y),c.h.z-Math.abs(q.z-c.c.z));if(d>.12){const k=oi+'@'+o.position.toArray().map(x=>+x.toFixed(1))+' x col '+c.c.toArray().map(x=>+x.toFixed(1))+' h '+c.h.toArray().map(x=>+x.toFixed(1));out[k]=Math.max(out[k]||0,+d.toFixed(2))}}}})})}return out}"""
b.ev(JS+";0")

for ch in map(int,sys.argv[2].split(',')):
    b.ev(f"__g.build({ch},0,false)");b.g.wait_for_timeout(500);r=b.ev(f"cross({sys.argv[1]})");print('==',ch,b.E[:1],flush=True)
    for k,v in sorted(r.items(),key=lambda x:-x[1])[:14]: print(v,k,flush=True)
b.close()
