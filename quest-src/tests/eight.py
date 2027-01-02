import sys,json;sys.path.insert(0,'/tmp')
exec(open('/tmp/car.py').read())
from PIL import Image
b=Bot(w=384,h=832,scale=.7,q=1);I=[]
def cam(): b.ev("__g.render()");b.shot('/tmp/o/t.png');I.append(Image.open('/tmp/o/t.png').convert('RGB'))
b.ev("""window.skip=()=>{let n=0;while(__g.film()&&n++<9000){__g.I.jump=1;__g.step(1/60)}};
window.ins=(p,skipQ,r=.1)=>{for(const q of __g.W.cols){if(!q.on||q===skipQ||q.rad>90)continue;const d=[p.x-q.c.x,p.y-q.c.y,p.z-q.c.z];if(Math.hypot(...d)>q.rad)continue;const l=q.ax.map(a=>a.x*d[0]+a.y*d[1]+a.z*d[2]);if(Math.abs(l[0])<q.h.x-r&&Math.abs(l[1])<q.h.y-r&&Math.abs(l[2])<q.h.z-r)return q}return null};
window.A={n:0,body:{},lens:0,block:0,hurt:0,feetfeet:0,feetbox:{}};
{const o=__g.sim;__g.sim=(n,dt)=>{for(let i=0;i<n;i++){const h=__g.F.hp;o(1,dt);const F=__g.F,S=__g.S;if(__g.s.ch!=20||__g.s.mode!='play'||__g.film())continue;A.n++;if(F.hp<h)A.hurt++;
 if(F.st!='mantle'&&F.st!='dead')for(const y of[.5,1,1.5]){const q=ins(__g.V3(F.pos.x,F.pos.y+y,F.pos.z));if(q){const k=F.st+' '+F.pos.toArray().map(v=>v.toFixed(0))+' in '+q.c.toArray().map(v=>v.toFixed(0));A.body[k]=(A.body[k]||0)+1;break}}
 const c=__g.cam0.p,t=__g.V3(F.pos.x,F.pos.y+1,F.pos.z);for(const w of S.crowd)for(const f of w.ft){for(let u=0;u<.8;u+=.04){const p=c.clone().lerp(t,u),q=f.q,d=p.clone().sub(q.c),l=q.ax.map(a=>a.dot(d));const leg=Math.hypot(p.x-f.sn.position.x,p.z-f.sn.position.z)<2&&p.y<18&&p.y>4;if((Math.abs(l[0])<1.5&&Math.abs(l[1])<2&&Math.abs(l[2])<4||leg)&&f.o>.35){u<.05?A.lens++:A.block++;break}}
  if(f.p.y<2)for(const z of[-3.2,.6,4.4]){const p=__g.V3(f.p.x+Math.sin(f.y)*z,1,f.p.z+Math.cos(f.y)*z),q=ins(p,f.q,.05);if(q){const k=(q.tag||'')+q.c.toArray().map(v=>v.toFixed(0));A.feetbox[k]=(A.feetbox[k]||0)+1}}}}}}
window.cross=(x1,xl,mode)=>{const F=__g.F,S=__g.S;let t=0;while(t++<60*40){if(__g.s.mode!='play')return 'DEAD';const near=S.crowd.filter(w=>w.x<F.pos.x+1&&w.x>F.pos.x-22&&w.x>x1);let bad=0,tz=59.4;
  const L=near.sort((a,b)=>b.x-a.x);const go=L.every(w=>{const s=w.stage;const T=w.o.air+w.o.hold;return (s==3)||(s==4)||(s==2&&w.t>w.o.hold*.5&&0)});
  if(go||!L.length||L[0].x>F.pos.x-4){B.aim(x1,59.4);__g.sim(1)}else{const wx=L[0].x+6;if(Math.abs(F.pos.x-wx)>.5)B.aim(wx,59.4,.6);else __g.bot.mx=__g.bot.my=0;__g.sim(1)}
  if(F.pos.x<x1+.6){__g.bot.mx=__g.bot.my=0;return 'ok '+(t/60).toFixed(1)}}return 'TIMEOUT'};0""")
b.ev("__g.build(20,0,true)");b.g.wait_for_timeout(700);b.ev("skip();__g.sim(5)")
r=b.ev("cross(106.6)");print(r,b.st(),b.ev("JSON.stringify(A)"));cam()
r=b.ev("cross(86.9)");print(r,b.st());cam()
r=b.ev("cross(74)");print(r,b.st());cam()
# climb
b.ev("""window.dbg=[];window.up=()=>{const F=__g.F,D=__g.S.D;let t=0,o=[];const N=[[2.7,-4.8],[5.4,4.8],[8.1,-4.8],[10.8,4.8],[13.5,-4.8],[16.2,-3]];let i=0,st=0;while(t++<60*60&&i<N.length){if(__g.s.mode!='play')return 'DEAD '+o;const [y,z]=N[i];if(F.st=='ground'&&Math.abs(F.pos.y-y)<.3){o.push(y+'@'+(t/60).toFixed(0));i++;st=0;continue}st++;const tx=i==5?D.x+1.5:D.x+6.3,tz=D.z+z;__g.bot.held=1;if(F.st=='ground'){const dz=tz-F.pos.z;const want=F.pos.y<1?[D.x+10,tz]:[D.x+6.6,tz];B.aim(...(Math.abs(dz)>2.4&&F.pos.y<1?want:[tx,tz]));if(Math.abs(dz)<(F.pos.y<1?1.5:6.2)&&st>20)__g.bot.jump=1}else if(F.st=='hang'){__g.bot.mx=0;__g.bot.my=1}else B.aim(tx,tz);__g.sim(1)}__g.bot.mx=__g.bot.my=0;__g.bot.held=0;return (i==N.length?'top ':'TIMEOUT ')+o+JSON.stringify(__g.s)};0""")
r=b.ev("up()");print(r);cam()
print(b.ev("JSON.stringify(A)"))
print(b.ev("B.go(57,64,.8,8)"),b.st());b.ev("__g.sim(20)");cam();b.ev("__g.bot.act=1;__g.sim(3)");print('film',b.ev("!!__g.film()"))
for n in (100,100,160,170,200,300,200,200): b.ev(f"__g.sim({n})");cam()
b.ev("__g.sim(200)");b.g.wait_for_timeout(800);print(b.st(),b.E[:4]);b.close()
w,h=I[0].size;c=7;o=Image.new('RGB',(w*c,h*2));[o.paste(x,(i%c*w,i//c*h)) for i,x in enumerate(I)];o.save('/tmp/o/P.png')
