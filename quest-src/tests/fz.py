exec(open('car.py').read())
b=Bot(w=320,h=180,scale=.5)
b.ev("""window.fz=(ch,cp,sec)=>{__g.build(ch,cp);let ins=0,ex=[],dead=0,stuck=0,ls=null,sl=0;const V=__g.V3();let a=0;for(let t=0;t<sec*60;t++){if(__g.film()){__g.I.jump=1;__g.sim(1);continue}if(__g.s.mode!='play'){dead++;__g.build(ch,cp);continue}if(t%50==0){a=Math.random()*6.28;__g.bot.mx=Math.sin(a);__g.bot.my=Math.cos(a)}if(Math.random()<.012){__g.bot.jump=1;__g.bot.held=1}__g.sim(1);const F=__g.F;if(F.st!='ground'&&F.st!='air')continue;const c=[F.pos.x,F.pos.y+1.0,F.pos.z];for(const q of __g.W.cols){const d=[c[0]-q.c.x,c[1]-q.c.y,c[2]-q.c.z];let i=0;for(;i<3;i++){const x=q.ax[i];if(Math.abs(d[0]*x.x+d[1]*x.y+d[2]*x.z)>q.h.getComponent(i)-.05)break}if(i==3){ins++;if(ex.length<4)ex.push(c.map(v=>+v.toFixed(1)).concat([q.c.x,q.c.y,q.c.z].map(v=>+v.toFixed(1))));break}}}return JSON.stringify({ch,cp,ins,dead,ex})};0""")
for ch,n in((0,5),(1,3),(6,4)):
    for cp in range(n): print(b.ev(f"fz({ch},{cp},60)"),b.E[:2],flush=True)
b.close()
