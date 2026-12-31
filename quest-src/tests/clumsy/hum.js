window.HU=(seed)=>{let s=seed|0;const r=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};return r};
window.play=(ch,cp,steps,opt={})=>{ // steps:[{n,on(p),go:[x,z],to:[x,z],tol}|{n,on,act}]   hang: opt.hang(p,F)->[x,z]|'up'
 const seed=opt.seed||1,r=HU(seed*7919+13);let _s=seed*31+7;Math.random=HU(_s);
 const A=(opt.ang??25)*Math.PI/180,LOG={},dl=[],ev=[];let T=0,deaths=0,cur=null,best=-1,bt=0,bias=0,jo=0,hd=0,held=0,phase=0,pt=0,hl=0,why='',tr=[];
 const B=__g.bot;B.on=1;__g.build(ch,cp,false);const maxT=(opt.max||240)*60;let F=__g.F;
 const aim=(x,z,k=1,b=0)=>{F=__g.F;const c=__g.cam0,dx=x-F.pos.x,dz=z-F.pos.z,a=Math.atan2(dx,dz)-c.yaw+b;B.mx=-Math.sin(a)*k;B.my=Math.cos(a)*k;return Math.hypot(dx,dz)};
 const SIM=()=>{__g.sim(1);opt.each&&opt.each(__g.F,__g.S||{foes:[]})};let wob=0,hp=0,hangT=0,hy=0,ropeT=0,ropeN=0,noj=0,minfr=1;
 for(T=0;T<maxT;T++){F=__g.F;const S=__g.S,p=F.pos;wob+=(-wob*.05)+(r()-.5)*.09;if(T%30==0){tr.push([+(T/60).toFixed(1),F.st,cur,...p.toArray().map(v=>+v.toFixed(1))].join(' '));if(tr.length>24)tr.shift()}
  if(__g.film()){B.mx=B.my=0;__g.sim(1);if(opt.film)return {ok:1,T:T/60,deaths,LOG,dl};continue}
  if(F.st==='dead'){deaths++;const k=(cur||'?');LOG[k]=LOG[k]||[0,0];LOG[k][1]++;dl.push(k+' hp'+F.hp.toFixed(0)+' '+(opt.where?p.toArray().map(v=>v.toFixed(1)):''));const c=__g.s.cp;if(deaths>(opt.lives||12))return {ok:0,why:'too many deaths',T:T/60,deaths,LOG,dl,tr};__g.build(ch,c,false);phase=0;cur=null;B.held=0;T+=90;continue}
  if(opt.done(p,F,S))return {ok:1,T:T/60,deaths,LOG,dl};
  if(opt.chaos&&T%1500<opt.chaos*60){if(T%25==0){const q=r()*6.283;B.mx=Math.cos(q);B.my=Math.sin(q);if(r()<.35){B.jump=1;held=5+r()*20}if(r()<.12)B.act=1;if(r()<.1)B.fire=1}if(held>0){held--;B.held=1}else B.held=0;B.actHeld=0;phase=0;cur=cur||'chaos';SIM();continue}
  let i=-1;for(let j=0;j<steps.length;j++)if(steps[j].on(p,S,F))i=j;
  if(i>best){best=i;bt=T}if(T-bt>(opt.stuck||90)*60){return {ok:0,why:'STUCK',at:p.toArray().map(v=>+v.toFixed(2)),st:F.st,cur,best:steps[best]&&steps[best].n,T:T/60,deaths,LOG,dl,tr}}
  if(held>0){held--;B.held=1}else B.held=0;
  if(F.st==='ground'||F.st==='roll'){hangT=0;ropeT=0;const st=steps[i];if(!st){B.mx=B.my=0;SIM();continue}
   if(cur!==st.n){cur=st.n;LOG[cur]=LOG[cur]||[0,0];phase=0;pt=T}
   if(st.f){st.f(B,F,S,aim,r,T);SIM();continue}
   if(st.act){const L=aim(st.go[0],st.go[1],1,wob);if(L<(st.tol||.8)){B.mx=B.my=0;if(T%40==0)B.act=1}SIM();continue}
   if(!st.to){aim(st.go[0],st.go[1],1,wob);SIM();continue}
   if(phase===0){const L=aim(st.go[0],st.go[1],L2(p,st.go)<2?.6:1,wob);if(L<(st.tol||.8)||T-pt>400){phase=1;pt=T;bias=(r()*2-1)*A;jo=(r()*2-1)*.6-.35+(st.jo||0);hd=5+r()*26|0;LOG[cur][0]++}}
   if(phase===1){const e=st.edge||st.go,ux=st.to[0]-e[0],uz=st.to[1]-e[1],U=Math.hypot(ux,uz);aim(st.to[0],st.to[1],1,bias);const past=((p.x-e[0])*ux+(p.z-e[1])*uz)/U;const v=F.sp;if(past>=jo||T-pt>90){B.jump=1;held=hd;phase=2;pt=T}}
   else if(phase===2){aim(st.to[0],st.to[1],1,bias);if(T-pt>25){phase=0;pt=T}}
  }else if(F.st==='air'){const st=steps.find(q=>q.n===cur);if(F.fling)aim(opt.rope[0],opt.rope[1],1,bias);else if(st&&st.to)aim(st.to[0],st.to[1],1,bias);}
  else if(F.st==='hang'){phase=0;if(hangT===0){hy=p.y;hp=T}hangT++;const h=opt.hang?opt.hang(p,F,S):'up';const w=wob*.8;if(Math.abs(p.y-hy)>.5){hy=p.y;hp=T}
    if(h==='wait'){B.mx=B.my=0}else if(h!=='up'&&T-hp>50){const c=__g.cam0,dx=h[0]-p.x,dz=h[1]-p.z,rt=-Math.cos(c.yaw)*dx+Math.sin(c.yaw)*dz;if(Math.abs(rt)>.7){B.mx=Math.sign(rt)*.9;B.my=.35+w}else{B.mx=w;B.my=1;}if(h[2]&&Math.abs(rt)>.7&&T%50==0){B.jump=1;held=8}}else{B.mx=w;B.my=1}
    if(T-hp>240&&T%60==0){B.jump=1;held=8}}
  else if(F.st==='rope'){if(!ropeT){ropeN=1.5+r()*2.5;noj=(r()-.3)*3}ropeT++;const g=opt.rope,v=F.rope.v,f=[g[0]-F.rope.top.x,g[1]-F.rope.top.z],U=Math.hypot(...f),vf=(v.x*f[0]+v.z*f[1])/U,pf=((p.x-F.rope.top.x)*f[0]+(p.z-F.rope.top.z)*f[1])/U;if(vf>0)aim(g[0],g[1],1,wob);else if(r()<.5)aim(p.x-f[0],p.z-f[1],1,wob);if(ropeT>ropeN*60&&vf>2&&pf>noj+1){aim(g[0],g[1],1,bias);B.jump=1;held=12}}
  else {const st=steps.find(q=>q.n===cur);if(F.st==='push'&&st&&st.f)st.f(B,F,S,aim,r,T);else {if(F.st==='mantle'||F.st==='hop'){B.mx=wob;B.my=.9}}}
  SIM();
 }return {ok:0,why:'time',best:steps[best]&&steps[best].n,at:F.pos.toArray(),st:F.st,cur,T:T/60,deaths,LOG,dl,tr}};
const L2=(p,g)=>Math.hypot(p.x-g[0],p.z-g[1]);
const near=(p,x,z,r)=>Math.hypot(p.x-x,p.z-z)<r;
window.R0={steps:[
 {n:'plank',on:p=>p.y>13&&p.y<15,go:[-126,60]},
 {n:'gap1',on:p=>p.y>13&&p.y<15&&p.z>48.9&&p.x<-122.5,go:[-126,51.5],edge:[-126,49],to:[-126,43]},
 {n:'ladder',on:p=>p.y>13&&p.y<15&&p.z<44.2&&p.z>36,go:[-128,40],edge:[-128,38.6],to:[-128,34]},
 {n:'side14',on:p=>p.y>13&&p.y<20&&p.z<36&&p.z>20,go:[-124,41]},
 {n:'u14c',on:p=>p.y>13&&p.y<16&&p.z<14&&p.z>2,go:[-133.3,1]},{n:'u14d',on:p=>p.y>13&&p.y<16&&p.z<14&&p.z>2&&p.x>-126,go:[-124,-1]},
 {n:'under14',on:p=>p.y>13&&p.y<16&&p.z<3&&p.z>-5,go:[-130.6,-2],edge:[-130.6,-.8],to:[-130.6,2]},
 {n:'u17',on:p=>p.y>16.8&&p.y<18&&p.z<4&&p.z>-1,go:[-130,1.7],edge:[-129.4,1.7],to:[-127.4,1.7]},
 {n:'u19',on:p=>p.y>18.8&&p.y<20&&p.z<4&&p.z>-1,go:[-127.6,1.9],edge:[-127.6,2.2],to:[-128,6],tol:.5},
 {n:'high30',on:p=>p.y>29.5&&p.y<31&&p.z>-4&&p.z<17,go:[-128,-2.2],edge:[-128,-2.8],to:[-122.85,-6]},
 {n:'to-cord',on:p=>p.y>24&&p.y<27&&p.z>26,go:[-130,25]},
 {n:'cord',on:p=>p.y>24&&p.y<27&&p.z<=28.4&&p.z>18,go:[-128.6,23.5],edge:[-128.3,21],to:[-126.3,15.5]},
 {n:'post1',on:p=>p.y>21.5&&p.y<23&&p.z>3,go:[-126.4,5.4],edge:[-126,4.2],to:[-122.85,-1]},
 {n:'post2',on:p=>p.y>22.9&&p.y<23.5&&p.z<0.2,go:[-122.85,-.8],edge:[-122.85,-1.5],to:[-122.85,-5],tol:.5},
 {n:'post3',on:p=>p.y>24.3&&p.y<25&&p.z<-3,go:[-122.85,-4.8],edge:[-122.85,-5.5],to:[-122.85,-9],tol:.5},
 {n:'post4',on:p=>p.y>25.9&&p.y<26.5&&p.z<-7,go:[-122.85,-8.8],edge:[-122.85,-9.5],to:[-122.85,-13],tol:.5},
 {n:'shelf30',on:p=>p.y>27.3&&p.y<28&&p.z<-11&&p.z>-15,go:[-122.9,-12.9],edge:[-123.2,-13.4],to:[-126,-16],tol:.5},
 {n:'crumble',on:p=>p.y>29.5&&p.y<31&&p.z<-10&&p.z>-23,go:[-125.2,-21.5]},
 {n:'crumble2',on:p=>p.y>29.5&&p.y<31&&p.z<-21&&p.z>-32,go:[-125.5,-32]},
 {n:'gap2',on:p=>p.y>30.2&&p.y<31&&p.z<-29&&p.z>-34,go:[-125.3,-32.5],edge:[-125.3,-33.6],to:[-125.6,-37]},
 {n:'low30',on:p=>p.y>29.5&&p.y<30.2&&p.z<-34.5,go:[-125.4,-34.9],edge:[-125.4,-35.2],to:[-125.4,-38]},
 {n:'books1',on:p=>p.y>31.5&&p.y<32.2&&p.z<-35,go:[-125.8,-35.9],edge:[-125.8,-36],to:[-126,-39],jo:.3},
 {n:'books',on:p=>p.y>33&&p.y<34&&p.z<-35,go:[-126,-37.6],edge:[-126,-38.2],to:[-126,-42]},
 {n:'rung35',on:p=>p.y>34.6&&p.y<36&&p.z<-39,go:[-126,-40.5],edge:[-126,-40.5],to:[-126,-43],tol:.4},
 {n:'shelf38',on:p=>p.y>37.5&&p.y<39&&p.z<-40,go:[-126.4,-46.4],edge:[-127,-48],to:[-128,-51]},
 {n:'top',on:p=>p.y>49.5,go:[-122.1,-61.9],act:1,tol:1.2},
 ],opt:{rope:[-128.5,7.6],hang:p=>p.z<-47?(p.y<40?[-128,-53.6]:p.y<41.5?[-128,-53.6]:p.y<44?[-128,-52]:p.y<46?[-128,-59]:'up'):p.z>36&&p.z<38.5&&p.x<-125?[-128.5,36]:'up',done:(p,F)=>F.st==='zip'}};
window.R6={steps:[
 {n:'rung1',on:p=>p.y>-1&&p.y<11,go:[-6.5,-3.2],edge:[-6.5,-3.6],to:[-6.5,-6]},
 {n:'pend',on:p=>p.y>11&&p.y<11.5,go:[-5.2,-4.4],edge:[-4.6,-4.8],to:[-2.4,-5.6]},
 {n:'l13a',on:p=>p.y>13.4&&p.y<13.9&&p.x<0,go:[-1.2,-5.5],edge:[-.7,-5.5],to:[2,-5.5],tol:.4},
 {n:'l13b',on:p=>p.y>13.4&&p.y<13.9&&p.x>0,go:[3,-5.5],edge:[3.3,-5.5],to:[5.2,-5.5],tol:.4},
 {n:'l15',on:p=>p.y>14.9&&p.y<15.6,go:[5.8,-5.4],edge:[5.8,-5.4],to:[7,-5.8],tol:.4},
 {n:'p17',on:p=>p.y>17&&p.y<18,go:[7.8,-3.6],edge:[7.8,-3.9],to:[8,-6]},
 {n:'lift',on:p=>p.y>28.4&&p.y<29.2&&p.x>4.2,go:[6,-2.6],edge:[4.9,-2.5],to:[2,-2.4]},
 {n:'riding',on:p=>p.y>28.4&&p.y<41&&p.x<4.2&&p.x>-.2,f:(B,F,S,aim,r,T)=>{if(F.pos.y<40){aim(2,-2.4,.0)}else{aim(-6,-2.6,1,(r()-.5)*.3);if(F.pos.x<1.0-r()*.6){B.jump=1;B.held=1}}}},
 {n:'p40',on:p=>p.y>40&&p.y<41.5&&p.x<-4,go:[-7.9,-3.6],edge:[-7.9,-3.9],to:[-8,-6]},
 {n:'p48',on:p=>p.y>48&&p.y<49.5&&p.x<-5,go:[-7,-2.6],edge:[-5.8,-2.6],to:[-3,-2.4]},
 {n:'t50',on:p=>p.y>50.2&&p.y<52,go:[-2.8,-2.4],edge:[-1.6,-2.2],to:[3,-2]},
 {n:'t54',on:p=>p.y>53.5&&p.y<55,go:[3.2,-2],edge:[4.2,-2.2],to:[8,-2.8]},
 {n:'p57',on:p=>p.y>56.8&&p.y<58,go:[8,-3.6],edge:[8,-3.9],to:[8.1,-6]},
 {n:'top',on:p=>p.y>67,go:[1.4,-1.2],act:1,tol:.8},
 ],opt:{film:1,done:(p,F,S)=>!!S.placed,hang:(p,F,S)=>p.y>11.2&&p.y<12.5?(p.x<0?(p.x<-1.9?[-.9,-5]:[2,-5,1]):(p.x<2.9?[3.3,-5]:[5.2,-5,1])):p.y>12.9&&p.y<14?(p.x<5.9?[6.3,-5]:'up'):p.y<9&&p.y>0?'up':'up'}};
window.many=(R,ch,cp,n,s0=1,o={})=>{const L={},out=[],bad=[];let d=0,t=0,ok=0;for(let i=0;i<n;i++){const q=play(ch,cp,R.steps,{...R.opt,seed:s0+i,where:1,...o});ok+=q.ok;d+=q.deaths;t+=q.T;for(const k in q.LOG){L[k]=L[k]||[0,0];L[k][0]+=q.LOG[k][0];L[k][1]+=q.LOG[k][1]}if(!q.ok)bad.push(q);else if(o.v)out.push(q.dl)}return {ok,n,deaths:d,t:t/n,L,bad:bad.slice(0,o.nb??3),nb:bad.map(b=>b.why+' '+(b.cur)+' '+b.st+' '+(b.at||'')),out}};
{const B22=22;let fN=0,rel=0,dn=0;
const fight=(B,F,S,aim,r,T)=>{const e=S.foes.filter(e=>!e.dead).sort((a,b)=>a.g.position.distanceTo(F.pos)-b.g.position.distanceTo(F.pos))[0];const L=aim(e.g.position.x,e.g.position.z,1,(r()-.5)*.4);if(L<10){if(T%90<45){B.mx*=.2;B.my*=.2}if(T>fN||fN>T+100){B.fire=1;fN=T+30+r()*50}if(e.st===2&&r()<.02)B.act=1}else if(T%200<2)B.fire=1};
const push=(B,F,S,aim,r,T)=>{if(rel>T+300)rel=0;if(F.st==='push'){B.actHeld=rel>T?1:0;aim(F.pos.x+5,F.pos.z,1,(r()-.5)*1.2);return}B.actHeld=0;const bx=S.cols.find(q=>Math.abs(q.h.x-1.1)<.01&&Math.abs(q.h.y-1.1)<.01).c.x;const L=aim(bx-1.7,-75.2,1,(r()-.5)*.5);if(F.pos.x>bx-1.2){aim(bx-2.5,F.pos.z<-75.2?-78:-72.4)}if(__g.F.st==='ground'&&document.getElementById('bAct').textContent==='Hold to push'&&T%25===0){B.act=1;B.actHeld=1;rel=T+30+r()*200}};
const dials=(B,F,S,aim,r,T)=>{if(T%500===0)dn=r()*3|0;if(S.page){const G=S.obj.filter(o=>Math.abs(o.position.x-9.3)<.02&&Math.abs(o.position.y-23.65)<.02);const st=G.map(g=>((Math.round(g.rotation.x/(Math.PI/2))%4)+4)%4);dn=[0,1,2].find(i=>st[i]!==[1,0,3][i])??dn}const z=[-77,-72,-67][dn];const L=aim(8.2,z,1,(r()-.5)*.5);if(L<1.2){B.mx=B.my=0;if(T%50===0)B.act=1;if(T%200===0)dn=(dn+1)%3}};
const blk=S=>S.cols.find(q=>Math.abs(q.h.x-1.1)<.01&&Math.abs(q.h.y-1.1)<.01).c.x;
window.R1={steps:[
 {n:'start',on:(p,S)=>1,go:[-57.5,-72]},
 {n:'fight',on:(p,S)=>S.armed&&S.foes.some(e=>!e.dead),f:fight},
 {n:'push',on:(p,S)=>S.armed&&p.y<23&&S.foes.every(e=>e.dead)&&blk(S)<-20.45,f:push},
 {n:'climbblock',on:(p,S)=>p.y<23&&p.x<-17&&S.armed&&blk(S)>-20.46&&S.foes.every(e=>e.dead),go:[-23.4,-75.2],edge:[-22.6,-75.2],to:[-20,-75.2]},
 {n:'onblock',on:(p,S)=>p.y>23.9&&p.y<24.5&&p.x>-22&&p.x<-18,go:[-20.9,-75.2],edge:[-20.8,-75.2],to:[-18,-75.2],tol:.5},
 {n:'dr1',on:p=>p.y>26.2&&p.y<27,go:[-19.4,-73.2],edge:[-19.4,-72.7],to:[-18.8,-69],tol:.5},
 {n:'dr2',on:p=>p.y>28.4&&p.y<29.2,go:[-19,-70.8],edge:[-19,-71.3],to:[-18.8,-75],tol:.5},
 {n:'dr3',on:p=>p.y>30.6&&p.y<31.1&&p.x<-17,go:[-18.6,-75],edge:[-18.2,-75.5],to:[-14,-76]},
 {n:'chest',on:p=>p.y>31.1&&p.x<-6,go:[-12,-80]},
 {n:'drop',on:(p,S,F)=>p.y>31.1&&p.x<-6&&(S.page||skip),go:[-5,-72]},
 {n:'crate2',on:(p,S)=>p.y<23&&p.x>-8.2&&!S.page&&skip<2,go:[-6.3,-64.5],edge:[-6.3,-62.6],to:[-6.3,-59],tol:.8},
 {n:'crate3',on:(p,S)=>p.y>24.8&&p.y<25.3&&p.x>-8.2&&!S.page&&skip<2,go:[-6.3,-60.9],edge:[-6.3,-60.6],to:[-6.3,-57.5],tol:.6},{n:'crate4',on:(p,S)=>p.y>27.8&&p.y<28.3&&p.x>-8.2,go:[-6.4,-58],edge:[-6.7,-58],to:[-10,-58],tol:.6},
 {n:'dials',on:(p,S)=>p.y<23&&p.x>-8.2&&(S.page||skip>1),f:dials},
 ],opt:{done:(p,F,S)=>!!S.open}};window.skip=0}
