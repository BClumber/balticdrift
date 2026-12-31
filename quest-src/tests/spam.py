exec(open('/tmp/car.py').read())
# any sound fired far too often, in the opening films and first seconds of every chapter
b=Bot(w=320,h=600,scale=.3,q=1)
b.g.evaluate("window.lg={};const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){if(!this.loop){const k=this.buffer.duration.toFixed(3);lg[k]=(lg[k]||0)+1}return s.apply(this,arguments)};0")
b.g.mouse.click(160,590);b.g.wait_for_timeout(3000)
for n in (0,2,3,8,17,20,21,23):
    b.ev(f"__g.build({n},0,true);window.lg={{}};0");b.ev("{let n=0;while(__g.film()&&n++<2600)__g.sim(1);window.nn=n;__g.sim(200)}")
    print(n,b.ev("nn"),b.ev("JSON.stringify(Object.entries(lg).filter(e=>e[1]>14))"),b.ev('Object.values(lg).reduce((a,c)=>a+c,0)'),end=' ; ',flush=True)
print(b.E[:2]);b.close()
