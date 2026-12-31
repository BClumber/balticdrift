exec(open('/tmp/car.py').read())
b=Bot(w=1000,h=600,scale=.5,q=1)
# every on-foot chapter with keys only: hold W, then turn, and see how far the camera is from behind him
b.ev("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyX'}))")
for n in range(32):
    b.ev(f"__g.build({n},0,false)")
    print(n,b.ev("""(()=>{if(__g.ride)return 'ride';let n=0;while(__g.film()&&n++<3000){__g.I.jump=1;__g.step(1/60)}const b=__g.bot,o=[];for(const [x,y] of [[0,1],[.7,.7],[0,1]]){b.mx=x;b.my=y;__g.sim(35);const d=__g.F.yaw-__g.cam0.yaw;o.push(__g.F.st+' '+Math.atan2(Math.sin(d),Math.cos(d)).toFixed(2))}b.mx=b.my=0;return o.join(' | ')})()"""),b.E[:1])
b.close()
