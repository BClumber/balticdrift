exec(open('car.py').read())
b=Bot(w=390,h=760,scale=1,q=1)
b.ev("""window.sk=(ch,mode)=>{__g.build(ch,0);const r=__g.ride;let t=0,slow=0,worst=0,at=0,ls=r.s,inside=0,back=0,hits=0,hp=4,m=0;while(t<9000&&__g.ride===r&&r.done!==1){r.done=0;if(r.hp<hp)hits++;r.hp=4;hp=4;if(r.gap!==undefined&&ch!=3)r.gap=30;if(r.curl!==undefined)r.curl=r.s-14;if(mode==1&&t%40==0)m=Math.random()*2-1;if(mode==2){const o=r.obs.find(o=>!o.gone&&o.s>r.s&&o.s<r.s+30);m=o?Math.max(-1,Math.min(1,(o.d-(ch==4?r.u*10:r.d))*.5*(ch==4?-1:1))):0}__g.bot.mx=m;__g.bot.actHeld=mode==2;__g.sim(1);t++;if(r.s<ls-1)back++;if(r.s-ls<.09)slow++;else{if(slow>worst){worst=slow;at=r.s}slow=0}ls=r.s;for(const o of r.obs)if(!o.gone&&ch!=4&&r.h<o.h*.8&&Math.abs(o.s-r.s)<o.r+.6&&Math.abs(o.d-r.d)<(o.w||o.r)+.2)inside++}__g.bot.mx=0;__g.bot.actHeld=0;return JSON.stringify({ch,mode:['no steering','random','aims at crates'][mode],sec:+(t/60).toFixed(0),end:r.s|0,longestStop:+(worst/60).toFixed(2),at:at|0,insideFrames:inside,hits})};0""")
for c in(5,):
    for m in(0,1,2): print(b.ev(f"sk({c},{m})"),b.E[:2],flush=True)
b.ev("__g.build(4,0)");print(b.ev("JSON.stringify([__g.ride.s,__g.ride.u,__g.ride.obs.slice(0,3).map(o=>[o.s,o.d,o.r])])"))
b.close()
