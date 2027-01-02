exec(open('edge_lib.py').read())
import base64
b=mk(scale=.7);b.ev(BJ)
b.ev("""window.SH=[];window.grabS=()=>{if(SH.length<24){__g.render();const c=document.createElement('canvas');c.width=270;c.height=585;c.getContext('2d').drawImage(__g.R.domElement,0,0,270,585);SH.push(c.toDataURL('image/jpeg',.9))}};
window.booth=(R,late)=>{const o=[],F=()=>__g.F;let hp=3,t=0,cm=0,pv=null;const tick=()=>{__g.sim(1);t++;const f=F(),M=__g.S.M;if(f.hp<hp-.5)o.push(['hurt',f.pos.x|0,f.pos.z|0,M.st]);hp=f.hp;const c=__g.cam0.p;if(pv)cm=Math.max(cm,Math.hypot(c.x-pv[0],c.y-pv[1],c.z-pv[2]));pv=[c.x,c.y,c.z];if(t%170==0)grabS();return __g.s.mode!='play'||__g.film()};
for(const w of R){const [x,z,k]=w;let n=0;if(k!='go')while(n++<1500&&!(__g.S.M.st=='rest'&&__g.S.M.t<.3)&&!(late&&__g.S.M.st=='scan'))if(tick())return JSON.stringify([t/60|0,__g.s.mode,cm,o]);n=0;while(n++<420&&B.aim(x,z)>.5)if(tick())return JSON.stringify([t/60|0,__g.s.mode,cm,o]);__g.bot.mx=__g.bot.my=0;if(k=='v'){for(let i=0;i<3;i++){__g.bot.act=1;for(let j=0;j<32;j++)if(tick())return JSON.stringify([t/60|0,'end',cm,o])}o.push(['valves',__g.S.A.valve,t/60|0])}}
return JSON.stringify([t/60|0,__g.s,cm,o])};0""")
R="[[36.5,17.2],[25.2,26],[24.2,30.3,'v'],[25.2,26,'go'],[36.5,17.2],[59.5,17.2],[70.8,26],[71.8,30.3,'v'],[70.8,26,'go'],[69,40.5],[57.5,46.3],[48.8,45.4,'v']]"
bld(b,28,1);print(b.ev(f"booth({R})"));print(b.ev("[!!__g.film(),__g.S.A.valve]"))
# stand hidden 60 s behind each door: never hit
b.g.wait_for_timeout(1500)
bld(b,28,1);print('hidden test',b.ev("""(()=>{const o=[];for(const [x,z] of [[48,16.6],[36,18],[60,18],[26.5,27],[69.5,27],[28.5,40],[67.5,40],[41,45.5],[56.5,45.5]]){const F=__g.F;F.hp=3;F.put(__g.V3(x,.6,z).clone(),0);let h=0,s=0;for(let i=0;i<1200;i++){F.hp=3;F.hurtT=Math.min(F.hurtT,0);__g.sim(1);if(F.hp<3)h++;if(__g.S.M.st=='spray')s++}o.push([x,h,(s/60).toFixed(0)])}return JSON.stringify(o)})()"""))
# dawdle in the open
bld(b,28,1);print('open',b.ev("(()=>{const F=__g.F;F.put(__g.V3(42,.6,15.5).clone(),0);let t=0;while(t++<1800&&F.hp==3)__g.sim(1);return [t/60,F.hp]})()"))
fs=[]
for i,u in enumerate(b.ev("SH")): f=f'/tmp/k/o{i}.jpg';open(f,'wb').write(base64.b64decode(u.split(',')[1]));fs.append(f)
sheet(fs,'/tmp/k/booth.jpg',8);print(b.E[:3]);b.close()
