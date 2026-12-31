exec(open('/tmp/sw.py').read())
b.ev("__g.build(31,0,true)");b.g.wait_for_timeout(900)
b.ev("window.skip=()=>{let n=0;while(__g.film()&&n++<6000){__g.I.jump=1;__g.step(1/60)}};skip()")
r=b.ev("""(()=>{const o=[];const F=__g.F,saws=[[-68,3.3],[-44,5]],U=__g.U;let t=0,last=0,js=0;const bl=x=>x<-60?-68:x<-36?-44:x<-12?-17.3:x<-1?-6:5.3;
const T=()=>U.time.value;const c1=()=>T()%3.3,c2=()=>(T()+.9)%5;const ok=x=>{if(x==-68){const u=c1();return u>1.3&&u<2.6}if(x==-44){const u=c2();return u>2.9&&u<4.4||0}const i=[-17.3,-6,5.3].indexOf(x),u=(T()+[0,1.05,2.1][i])%3.1;return u>1.6&&u<2.5};
while(t<90*60){if(__g.film())break;if(F.st=='dead'){o.push('DEAD '+F.pos.x.toFixed(1)+' t'+(t/60).toFixed(1)+' '+document.getElementById('fate').textContent);break}
 const x=F.pos.x;let tx=x+6,tz=-13;if(x<8){const s=[-68,-44,-17.3,-6,5.3].find(s=>s>x-.8);if(s!==undefined&&x>s-3.4&&x<s-1.2&&!ok(s))tx=x+(x<s-2.6?0:-.02)}
 if(tx-x<1&&tx!=x+6){__g.bot.mx=__g.bot.my=0;if(x>-24&&x<8&&[-17.3,-6,5.3].some(s=>x>s-6&&x<s-2.4))B.aim(x+3,tz,.6)}else B.aim(tx,tz);
 if(x>24){const st=[30,43,61,74].find(s=>s>x&&s<x+2.4);if(st&&F.st=='ground'){__g.bot.jump=1;__g.bot.held=1}if(x>82.9&&F.st=='ground'&&!js){js=1;__g.bot.jump=1;__g.bot.held=1}}
 if(F.st=='rope'){B.aim(99,-14);if(F.pos.x>92&&F.rope.v.x>2){__g.bot.jump=1}}
 __g.sim(1);t++;if(t-last>150){last=t;o.push([x.toFixed(0),F.st,__g.S.A.x.toFixed(0),F.pos.y.toFixed(1)].join(' '))}}
 __g.bot.mx=__g.bot.my=0;o.push('film '+__g.film()+' t '+(t/60).toFixed(1));return o})()""")
print(r);print(b.st(),b.E[:3]);b.close()
