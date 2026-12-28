'use strict';
/* Baltic Pocket: 160 x 144, sixty steps a second. W holds everything that moves, so a round can be copied and tried ahead */
(()=>{
const $=i=>document.getElementById(i),A=PKART,{P,px,PEG}=A,LV=PKLEVELS,SN=PKSOUND,cv=$('lcd'),g=cv.getContext('2d'),SW=160,SH=144,TS=8,ROWS=18,HUDH=12;
const store={get(k){try{return localStorage.getItem('balticpocket.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('balticpocket.'+k,v)}catch(e){}}};
/* Normal is the game as designed. sp: how fast the grit moves, hp: hearts, inv: grace after a hit, boss: hits to beat Old Belter */
const DIFF=[{n:'Easy',sp:.70,hp:3,inv:150,boss:3},{n:'Normal',sp:1,hp:3,inv:90,boss:4},{n:'Hard',sp:1.35,hp:2,inv:70,boss:5}];let di=1,df=DIFF[1];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sg=Math.sign,R=Math.round;
const FN={'0':'3E5149453E','1':'00427F4000','2':'4261514946','3':'2141454B31','4':'1814127F10','5':'2745454539','6':'3C4A494930','7':'0171090503','8':'3649494936','9':'064949291E',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141221C',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543','!':'00005F0000','.':'0060600000',"'":'0005030000','-':'0808080808','/':'2010080402',':':'0036360000',',':'0050300000','?':'0201510906','<':'0814224100','>':'0041221408','+':'08083E0808'};
const text=(s,x,y,c='#ffffff',sh)=>{s=String(s).toUpperCase();if(sh){text(s,x+1,y+1,sh);text(s,x,y+1,sh);text(s,x+1,y,sh)}g.fillStyle=c;for(const ch of s){const f=FN[ch];if(f)for(let i=0;i<5;i++){const v=parseInt(f.substr(i*2,2),16);for(let j=0;j<7;j++)if(v>>j&1)g.fillRect(x+i,y+j,1,1)}x+=6}};
const ctext=(s,y,c,sh,cx=80)=>text(s,R(cx-(String(s).length*6-1)/2),y,c,sh);
/* the title: thick letters cut from ply, with the layers showing underneath */
const BIG={B:['11110','10001','11110','10001','10001','11110'],A:['01110','10001','10001','11111','10001','10001'],L:['10000','10000','10000','10000','10000','11111'],T:['11111','00100','00100','00100','00100','00100'],I:['111','010','010','010','010','111'],C:['01111','10000','10000','10000','10000','01111'],P:['11110','10001','10001','11110','10000','10000'],O:['01110','10001','10001','10001','10001','01110'],K:['10001','10010','11100','10010','10001','10001'],E:['11111','10000','11110','10000','10000','11111']};
const LOGO=A.mk(150,66,x=>{const word=(w,Y,c)=>{let W=0;for(const q of w)W+=BIG[q][0].length*4+(q==='L'?-3:3);let X=R((150-W+3)/2);const cell=(k,dy,ex)=>{let XX=X;for(const q of w){BIG[q].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1')px(x,k,XX+i*4-ex,Y+j*4+dy-ex,4+ex*2,4+ex*2)});XX+=BIG[q][0].length*4+(q==='L'?-3:3)}};cell(P.o,5,1);cell(P.o,0,1);cell(P.b,5,0);cell(P.c,4,0);cell(P.m,3,0);cell(P.c,2,0);cell(P.m,1,0);cell(c[1],0,0);let XX=X;for(const q of w){BIG[q].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='1'){if(!BIG[q][j-1]||BIG[q][j-1][i]!=='1')px(x,c[0],XX+i*4,Y+j*4,4,1);if(r[i-1]!=='1')px(x,c[0],XX+i*4,Y+j*4,1,4);if(BIG[q][j+1]&&BIG[q][j+1][i]==='1'&&j>2)px(x,c[2],XX+i*4+((i+j)&1?2:1),Y+j*4+2,1,1)}});XX+=BIG[q][0].length*4+(q==='L'?-3:3)}};word('BALTIC',2,[P.w,P.Y,P.b]);word('POCKET',35,[P.U,P.T,P.t])});

/* ───────── rules of the world ───────── */
let W=null,quiet=0;const fx=[];
const snd=n=>{if(!quiet&&SN.S[n])SN.S[n]()},buzz=n=>{if(!quiet&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
const dust=(x,y,n,c,s=1)=>{if(quiet)return;for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*2.4*s,vy:-Math.random()*2.2*s-.3,t:14+Math.random()*16|0,c:Array.isArray(c)?c[i%c.length]:c,z:Math.random()<.4?2:1})};
const puff=(x,y,d=0)=>{if(!quiet)fx.push({x,y,vx:d,vy:-.15,t:16,m:16,k:'puff'})},say=(s,x,y,c)=>{if(!quiet)fx.push({x,y,vx:0,vy:-.55,t:34,k:'say',s,c})};
const peg=(x,y)=>({x,y,vx:0,vy:0,f:1,gr:0,co:0,jb:0,hp:3,inv:0,cd:0,on:-1,an:0,st:0,spring:0,ld:0,pd:0,sk:0,ch:0,th:0,dt:0});
function begin(i,keep){const l=LV[i];if(!l.art&&!quiet)l.art=A.paintGround(l);W={i,t:keep?keep.t:0,s:'play',p:peg(24,l.topAt(3)*TS-14),cam:0,pins:keep?keep.pins:0,pl:keep?keep.pl:[0,0,0],lamp:keep?keep.lamp:-1,tries:keep?keep.tries+1:0,cr:l.CR.map(()=>1),pj:1,pb:1,pd:1,shake:0,lock:0,end:0,hs:0,
 e:l.E.map((e,k)=>({id:k,vx:0,vy:0,t:0,on:1,x0:e.x,y0:e.y,ph:0,sk:0,...e}))};
 let q=0;for(const e of W.e)if(e.k==='plank'){e.q=q;if(W.pl[q])e.on=0;q++}
 W.p.hp=df.hp;for(const q of W.e)if(q.k==='boss')q.hp=df.boss;if(W.lamp>=0){const e=W.e[W.lamp];e.lit=1;W.p.x=e.x+3;W.p.y=e.y+10;for(const q of W.e)if((q.k==='grit'||q.k==='staple'||q.k==='brad'||q.k==='moth')&&Math.abs(q.x-e.x)<52)q.on=0}W.cam=clamp(W.p.x-64,0,l.w*TS-SW);fx.length=0}
const tile=(x,y)=>{const l=LV[W.i],c=x>>3,r=y>>3;if(c<0||c>=l.w)return 2;if(r<0||r>=ROWS)return 0;const v=l.col[c][r];return v===4?(W.cr[l.ci[c+','+r]]?4:0):v};
const solid=v=>v===1||v===2||v===4||v===6||v===7;
function moveX(o,w,h,dx){if(!dx)return 0;o.x+=dx;const x=dx>0?o.x+w-.01:o.x;for(let y=o.y+.01;;y+=7.9){const Y=Math.min(y,o.y+h-.01);if(solid(tile(Math.floor(x),Math.floor(Y)))){o.x=dx>0?(Math.floor(x)>>3)*8-w:((Math.floor(x)>>3)+1)*8;return 1}if(Y>=o.y+h-.01)return 0}}
function moveY(o,w,h,dy,head,thru){const b0=o.y+h;o.y+=dy;const y=dy>0?o.y+h-.01:o.y;let hit=0;for(let x=o.x+.01;;x+=7.9){const X=Math.min(x,o.x+w-.01),v=tile(Math.floor(X),Math.floor(y));if(solid(v)||(v===3&&!thru&&dy>0&&b0<=(Math.floor(y)>>3)*8+.02)){hit=v;if(v===4&&head)head(Math.floor(X)>>3,Math.floor(y)>>3)}if(X>=o.x+w-.01)break}
 if(hit){o.y=dy>0?(Math.floor(y)>>3)*8-h:((Math.floor(y)>>3)+1)*8}return hit}
/* what can touch what: x, y, w, h inside each picture */
const HB={pin:[0,0,8,12],plank:[1,1,22,12],glue:[0,0,12,13],grit:[2,3,15,13],staple:[1,3,12,13],brad:[3,4,10,15],moth:[4,3,12,9],spring:[1,3,16,11],bis:[0,0,9,7],sand:[0,0,6,6],boss:[4,8,44,28]};
const hits=(p,e,m=0)=>{const b=HB[e.k];return p.x+8>e.x+b[0]+m&&p.x<e.x+b[0]+b[2]-m&&p.y+14>e.y+b[1]+m&&p.y<e.y+b[1]+b[3]-m};
function smash(k){const l=LV[W.i],c=l.CR[k];if(!W.cr[k])return;W.cr[k]=0;snd('crate');buzz(12);const x=c.x*8+8,y=c.y*8+8;if(!quiet)for(let i=0;i<8;i++)fx.push({x:x-6+(i%4)*4,y:y-4+(i>>2)*7,vx:(i%4-1.5)*.7+(Math.random()-.5)*.6,vy:-1.6-Math.random()*1.6,t:42,k:'chip',a:i});puff(x-6,y+6,-.3);puff(x+6,y+6,.3);if(c.c==='glue')W.e.push({id:W.e.length,k:'glue',x:x-6,y:y-6,vx:0,vy:-2.4,t:0,on:1});else{W.pins+=3;if(!quiet)for(let i=0;i<3;i++)fx.push({x:x-14+i*10,y:y-8,vx:0,vy:-1.9,t:26,k:'pin'});snd('pin')}}
function ouch(p,from){if(p.inv||W.s!=='play')return;p.hp--;p.inv=df.inv;p.pd=0;p.vx=(p.x+4<from?-1:1)*1.5;p.vy=-1.9;p.st=18;W.shake=7;W.hs=4;snd('ouch');buzz(40);dust(p.x+4,p.y+8,8,[P.w,P.c]);if(p.hp<=0)die()}
function die(){if(W.s!=='play')return;W.s='dead';W.end=78;W.p.vy=-3.4;W.p.vx=0;W.p.st=99;snd('dead')}
function pop(e,by,p){e.on=0;W.hs=by==='bis'?1:3;snd('pop');buzz(10);const b=HB[e.k],cx=e.x+b[0]+b[2]/2,cy=e.y+b[1]+b[3]/2;dust(cx,cy,8,e.k==='grit'?[P.R,P.r,P.q]:e.k==='moth'?[P.P,P.p]:[P.S,P.W,P.s]);if(!quiet){if(by==='foot'&&e.k==='grit')fx.push({x:e.x,y:e.y+11,vx:0,vy:0,t:24,k:'flat'});else fx.push({x:e.x,y:e.y,vx:by==='bis'?1.2:.4,vy:-2.4,t:50,k:'foe',e})}
 let n=1;if(p){p.ch++;n=Math.min(8,p.ch)}W.pins+=n;say('+'+n,cx-5,e.y-4,n>1?P.y:P.w)}
const TOP=1.55;
function step(I){const l=LV[W.i],p=W.p,LW=l.w*TS;if(W.hs>0){W.hs--;W.pj=I.a?W.pj:0;return}W.shake=Math.max(0,W.shake-1);
 if(W.s==='dead'){if(W.end<70){p.vy=Math.min(p.vy+.17,4.2);p.y+=p.vy}if(--W.end<=0)W.s='retry';return}
 if(W.s==='won'){W.end--;p.vx*=.8;p.vy=Math.min(p.vy+.2,3);moveX(p,8,14,p.vx);if(moveY(p,8,14,p.vy)){p.vy=0;p.gr=1}if(W.end<=0)W.s='clear';for(const e of W.e)if(e.ring)e.t++;return}
 W.t++;const jp=I.a&&!W.pj,bp=I.b&&!W.pb,dp=I.d&&!W.pd;W.pj=I.a?1:0;W.pb=I.b?1:0;W.pd=I.d?1:0;
 for(const e of W.e){if(e.k==='plat'||(e.k==='saw'&&e.am)){e.px=e.x;e.py=e.y;const a=W.t*e.am+e.ph;if(e.log){e.sk=p.on===e.id?Math.min(34,e.sk+.32):Math.max(0,e.sk-.25);e.x=e.x0;e.y=e.y0+e.sk+(e.sk?0:Math.round(Math.sin(W.t*.04+e.x0)*.6))}else{e.x=e.x0+Math.sin(a)*e.ax;e.y=e.y0+Math.sin(a)*e.ay}}else if(e.k==='vent')e.v=(W.t+e.ph)%160}
 if(p.on>=0){const e=W.e[p.on];moveX(p,8,14,e.x-e.px);p.y=e.y-14}
 if(p.st>0)p.st--;if(p.ld)p.ld--;if(p.th)p.th--;if(p.dt)p.dt--;const dir=p.st||p.pd?0:(I.r?1:0)-(I.l?1:0);p.sk=0;
 if(dir){p.f=dir;const turn=sg(p.vx)===-dir;if(turn&&p.gr&&Math.abs(p.vx)>.7){p.sk=1;if(W.t%5===0){puff(p.x+4-dir*4,p.y+13,-dir*.2);snd('skid')}}if(turn||Math.abs(p.vx)<TOP)p.vx=clamp(p.vx+dir*(turn?.17:p.gr?.075:.065),-TOP,TOP);else p.vx=sg(p.vx)*Math.max(TOP,Math.abs(p.vx)-.05)}else if(!p.st)p.vx=Math.abs(p.vx)<.1?0:p.vx-sg(p.vx)*(p.gr?.1:p.pd?.12:.035);
 p.jb=jp?7:Math.max(0,p.jb-1);p.co=p.gr?7:Math.max(0,p.co-1);
 /* down: drop through a shelf, or in the air, the mallet drop */
 if(dp&&p.gr&&p.on<0&&!p.st){let sh=1;for(const q of[p.x+.5,p.x+7.5]){const v=tile(Math.floor(q),Math.floor(p.y+15));if(solid(v))sh=0}if(sh&&(tile(R(p.x+4),R(p.y+15))===3||tile(Math.floor(p.x+.5),R(p.y+15))===3)){p.dt=12;p.gr=0;p.co=0;p.y+=1}}
 else if(dp&&!p.gr&&!p.pd&&!p.st&&!p.dt){p.pd=1;p.vy=-.9;p.vx*=.3;p.spring=0;snd('dive')}
 if(p.jb&&p.co&&!p.st&&!p.pd){p.vy=-3.05;p.jb=p.co=0;p.gr=0;p.on=-1;p.spring=0;snd('jump');puff(p.x+4,p.y+13)}
 if(p.pd){p.pd++;p.vy=p.pd<9?Math.min(p.vy+.1,0):4.3}else p.vy=Math.min(p.vy+(p.vy<0&&(I.a||p.spring)?.13:p.vy<0?.36:.21),3.7);if(p.vy>=0)p.spring=0;
 let bx=0;if(p.gr&&p.on<0){const a=tile(R(p.x+4),R(p.y+15));bx=a===6?.7:a===7?-.7:0}
 if(moveX(p,8,14,p.vx))p.vx=0;if(bx)moveX(p,8,14,bx);if(W.lock)p.x=clamp(p.x,W.cam+2,W.cam+SW-10);
 const was=p.gr,b0=p.y+14,vy0=p.vy;p.gr=0;p.on=-1;let broke=0;
 const h=moveY(p,8,14,p.vy,(c,r)=>{if(vy0<0||p.pd>8){smash(l.ci[c+','+r]);if(vy0>0)broke=1}},p.dt);if(h){if(vy0>0){p.gr=1;p.ch=0;if(p.pd&&broke){p.gr=0;p.vy=3}else if(p.pd){p.pd=0;p.ld=14;p.st=6;W.shake=8;W.hs=2;snd('pound');buzz(25);for(const s of[-1,1]){puff(p.x+4+s*5,p.y+13,s*.8);puff(p.x+4+s*9,p.y+12,s*1.1)}for(const e of W.e)if(e.on&&(e.k==='grit'||e.k==='staple'||e.k==='brad')&&Math.abs(e.x+8-p.x-4)<27&&Math.abs(e.y+16-p.y-14)<6)pop(e,'pound')}else if(!was&&vy0>1.5){p.ld=6;puff(p.x+1,p.y+13,-.3);puff(p.x+7,p.y+13,.3)}}else snd('bonk');if(!(p.pd&&broke))p.vy=vy0>0?0:.4}
 if(p.vy>=0&&!p.gr)for(const e of W.e)if(e.k==='plat'&&p.x+8>e.x&&p.x<e.x+e.w&&b0<=e.py+3&&p.y+14>=e.y-.5){p.y=e.y-14;p.vy=0;p.gr=1;p.on=e.id;p.ch=0;if(p.pd){p.pd=0;p.ld=10}else if(!was)p.ld=5;if(e.log&&!was&&!quiet)dust(e.x+16,e.y+8,5,[P.U,P.w],.7)}
 p.an+=p.gr?Math.abs(p.vx)*.155:0;if(p.gr&&Math.abs(p.vx)>1.2&&!quiet&&Math.floor(p.an)%4===0&&Math.floor(p.an-Math.abs(p.vx)*.155)%4!==0)puff(p.x+3-p.f*4,p.y+13,-p.f*.15);if(p.inv)p.inv--;if(p.cd)p.cd--;
 if(p.y>SH+14){p.hp=0;if(!quiet&&A.TH[l.th].water){snd('splash');dust(p.x+4,138,14,[P.U,P.w,P.T],1.5)}die();return}
 for(const x of[p.x+1,p.x+7])if(tile(R(x),R(p.y+12))===5)ouch(p,p.x+4+p.f);
 if(bp&&!p.cd&&!p.st&&!p.pd){p.cd=20;p.th=12;snd('throw');W.e.push({id:W.e.length,k:'bis',x:p.x+(p.f>0?7:-7),y:p.y+3,vx:p.f*2.7+p.vx*.3,vy:-.5,t:0,on:1})}
 const act=(x,m=52)=>x>W.cam-m&&x<W.cam+SW+m;
 for(let n=0,N=W.e.length;n<N;n++){const e=W.e[n];if(!e.on)continue;const k=e.k;if(k!=='boss'&&k!=='plat'&&!act(e.x)){if(k==='bis'||k==='sand')e.on=0;continue}e.t++;
  if(k==='pin'){if(hits(p,e)){e.on=0;W.pins++;snd('pin');if(!quiet)fx.push({x:e.x+4,y:e.y+6,t:12,m:12,vx:0,vy:0,k:'ring'})}}
  else if(k==='plank'){if(hits(p,e)){e.on=0;W.pl[e.q]=1;snd('plank');buzz(30);dust(e.x+12,e.y+6,16,[P.T,P.U,P.Y],1.3);say('Plank!',e.x-6,e.y-6,P.U)}}
  else if(k==='glue'){e.vy=Math.min(e.vy+.15,3);if(moveY(e,12,13,e.vy))e.vy=0;if(e.t>14&&hits(p,e)){e.on=0;const f=p.hp<3;p.hp=Math.min(df.hp,p.hp+1);W.pins+=5;snd('glue');dust(e.x+6,e.y+6,10,[P.T,P.w]);say(f?'Glued!':'+5',e.x-6,e.y-6,P.U)}}
  else if(k==='lamp'){if(!e.lit&&p.x>e.x-2){for(const q of W.e)if(q.k==='lamp')q.lit=0;e.lit=1;W.lamp=e.id;p.hp=Math.min(df.hp,p.hp+1);snd('lamp');dust(e.x+7,e.y+6,10,[P.Y,P.y])}}
  else if(k==='spring'){if(e.sq)e.sq--;if(p.vy>0&&hits(p,e)){p.vy=p.pd?-4.9:-4.35;p.pd=0;p.spring=1;p.gr=0;p.y=e.y-11;e.sq=11;snd('spring');buzz(15)}}
  else if(k==='bell'){if(p.x+8>e.x+4&&p.x<e.x+20&&p.y<e.y+46){W.s='won';W.end=150;e.t=0;e.ring=1;p.pd=0;snd('bell');buzz([30,60,30]);for(let i=0;i<5;i++)dust(e.x+10,e.y+8,7,[P.Y,P.T,P.R,P.L],1.8);return}}
  else if(k==='saw'){if(Math.hypot(p.x+4-e.x-13,p.y+7-e.y-13)<13)ouch(p,e.x+13)}
  else if(k==='vent'){if(e.v===88&&act(e.x,0))snd('vent');const H=e.v>=96&&e.v<150?Math.min(46,(e.v-96)*6)*(e.v>142?(150-e.v)/8:1):0;e.h=H;if(H>8&&p.x+8>e.x+3&&p.x<e.x+13&&p.y+14>e.y-H+5&&p.y<e.y)ouch(p,e.x+8)}
  else if(k==='bis'){e.vy+=.05;e.x+=e.vx;e.y+=e.vy;const v=tile(R(e.x+4),R(e.y+3));if(v===4){smash(l.ci[(R(e.x+4)>>3)+','+(R(e.y+3)>>3)]);e.on=0}else if(solid(v)||e.t>60){e.on=0;dust(e.x+4,e.y+3,5,[P.c,P.b],.7)}else for(const q of W.e)if(q.on&&(q.k==='grit'||q.k==='staple'||q.k==='brad'||q.k==='moth'||q.k==='boss')){const b=HB[q.k];if(e.x+9>q.x+b[0]&&e.x<q.x+b[0]+b[2]&&e.y+7>q.y+b[1]&&e.y<q.y+b[1]+b[3]){e.on=0;if(q.k==='boss'){snd('bonk');dust(e.x,e.y,5,[P.c,P.b])}else pop(q,'bis');break}}}
  else if(k==='sand'){e.vy+=.09;e.x+=e.vx;e.y+=e.vy;if(solid(tile(R(e.x+3),R(e.y+3)))){e.on=0;dust(e.x+3,e.y+3,4,[P.R,P.r],.6)}else if(hits(p,e))ouch(p,e.x)}
  else if(k==='grit'||k==='brad'||k==='staple'||k==='moth'){const s=HB[k];
   if(k==='moth'){e.x-=.55*df.sp;e.y=e.y0+Math.sin(e.t*.05+e.ph)*18;if(e.x<W.cam-34)e.on=0}
   else{const o={x:e.x+s[0],y:e.y+s[1]};e.vy=Math.min(e.vy+.18,3.5);const gr=moveY(o,s[2],s[3],e.vy);if(gr)e.vy=0;if(o.y>SH+20){e.on=0;continue}e.gr=gr?1:0;
    if(k==='staple'&&gr){e.w=(e.w||0)+1;e.vx=0;if(e.w>36/df.sp){e.w=0;e.vy=-2.7;e.vx=(p.x<e.x?-1:1)*.7}}
    if(e.vx&&moveX(o,s[2],s[3],k==='staple'?e.vx:e.vx*df.sp))e.vx*=-1;if(k!=='staple'&&gr){const a=e.vx>0?o.x+s[2]:o.x-1;if(!tile(R(a),R(o.y+s[3]+2)))e.vx*=-1}e.x=o.x-s[0];e.y=o.y-s[1]}
   if(hits(p,e,1)){if((k!=='brad'||p.pd>8)&&p.vy>.2&&p.y+14<e.y+s[1]+9){pop(e,'foot',p);if(!p.pd){p.vy=I.a?-3.1:-2.1;p.gr=0}}else ouch(p,e.x+s[0]+s[2]/2)}}
  else if(k==='boss')bossStep(e,p,l,I)}
 if(l.x0&&!W.lock&&p.x>l.x0+14){W.lock=1;snd('boss')}
 const want=W.lock?l.x0+32:clamp(p.x-70+p.f*14+p.vx*6,0,LW-SW);W.cam+=clamp((want-W.cam)*.08,-2.8,2.8)}
function bossStep(e,p,l,I){if(!W.lock)return;const L0=l.x0+34,R0=l.x0+26*8-53;e.vy=Math.min(e.vy+.2,4);{const o={x:e.x+4,y:e.y+4};if(moveY(o,44,32,e.vy)){if(e.vy>2)W.shake=6;e.vy=0}e.y=o.y-4}if(e.hurt)e.hurt--;e.c=(e.c||0)+1;const sp=(1.35+(4-Math.min(4,e.hp))*.28)*(di===2?1.12:di===0?.88:1);
 if(e.s==='nap'){if(e.c>70){e.s='aim';e.c=0}}
 else if(e.s==='aim'){e.d=p.x+4<e.x+26?-1:1;if(e.c>(e.hp>2?55:38)){e.s='go';e.c=0;snd('rev')}}
 else if(e.s==='go'){e.x+=e.d*sp;if(e.c%5===0)puff(e.x+(e.d>0?2:50),e.y+33,-e.d*.6);if(e.x<=L0||e.x>=R0){e.x=clamp(e.x,L0,R0);e.s='dizzy';e.c=0;W.shake=14;W.hs=3;snd('crash');buzz(60);for(let i=0;i<(e.hp<4?3:2);i++)W.e.push({id:W.e.length,k:'sand',x:e.x+26,y:e.y,vx:-e.d*(.55+i*.5),vy:-2.6-i*.25,t:0,on:1})}}
 else if(e.s==='dizzy'){if(e.c>125){e.s='aim';e.c=0}}
 else if(e.s==='bye'){if(e.c%8===0&&!quiet){const X=e.x+Math.random()*48,Y=e.y+Math.random()*32;dust(X,Y,9,[P.R,P.y,P.S,P.w],1.6);fx.push({x:X,y:Y,t:20,m:20,vx:0,vy:0,k:'ring'});W.shake=4;snd('crate')}if(e.c>120){e.on=0;W.shake=16;snd('crash');if(!quiet)for(let i=0;i<14;i++)fx.push({x:e.x+10+i%5*8,y:e.y+10+(i/5|0)*8,vx:(Math.random()-.5)*3.4,vy:-2-Math.random()*2.6,t:70,k:'chip',a:i,r:1});W.e.push({id:W.e.length,k:'bell',x:l.x0+13*8,y:15*8-44,x0:0,y0:0,vx:0,vy:0,t:0,on:1,ph:0,sk:0})}return}
 if(!e.hurt&&hits(p,e)){if(p.vy>.2&&p.y+14<e.y+22){const pd=p.pd;p.pd=0;p.vy=-3.2;p.gr=0;p.vx=(p.x+4<e.x+26?-1:1)*1.4;if(e.s==='dizzy'){e.hp--;e.hurt=54;W.shake=10;W.hs=6;snd('hit');buzz(40);dust(p.x+4,e.y+6,12,[P.y,P.w,P.R],1.5);e.s=e.hp>0?'aim':'bye';e.c=e.hp>0?-20:0;if(e.hp<=0)for(const q of W.e)if(q.k==='sand')q.on=0}else snd('bonk')}else if(e.s!=='dizzy')ouch(p,e.x+26)}}

/* ───────── drawing ───────── */
let ft=0;const im=(s,x,y,f,w)=>g.drawImage(w?s.W:f?s.F:s.N,R(x),R(y));
const strip=(c,W0,o)=>{o=((R(o)%W0)+W0)%W0;g.drawImage(c,-o,0);if(o+160>W0)g.drawImage(c,W0-o,0)};
const flame=(X,Y,w,h,sd)=>{for(let i=0;i<w;i+=2){const c=1-Math.abs(i-w/2)/(w/2),n=.62+.38*Math.sin(ft*.31+i*.9+sd)*Math.sin(ft*.17+i*.5+sd*2),H=h*c*n+3*c;const y=R(Y-H);px(g,P.r,X+i,y,2,R(H));px(g,P.R,X+i,R(Y-H*.82),2,R(H*.82));px(g,P.y,X+i,R(Y-H*.58),2,R(H*.58));if(c>.35)px(g,P.Y,X+i,R(Y-H*.30),2,R(H*.30))}};
function scenery(t,C,wob){strip(t.sky,t.W,C*.08+(t.water||t.n==='yard'?ft*.03:0));if(t.stars)for(let i=0;i<14;i++){const X=(i*67+13-R(C*.08)%480+960)%480,Y=14+(i*29)%66;if(X<160&&((ft>>4)+i*3)%9<2)px(g,'#ffffff',X-1,Y,3,1),px(g,'#ffffff',X,Y-1,1,3)}
 strip(t.far,t.W,C*.22);if(t.fires){for(const f of t.fires){const X=f-((R(C*.22)%t.W)+t.W)%t.W;for(const o of[0,t.W]){const x=X+o;if(x<-40||x>200)continue;const q=((ft>>3)%3);for(let j=0;j<40;j++){const w=j<14?R(26*Math.sqrt(1-Math.pow((14-j)/14,2)*.98)):26;px(g,j<16?'#400808':j<28?'#601008':'#901c08',x-w,68+j,w*2+1,1);if(j>14)for(let a=-w;a<w;a+=2)if(A.BY[(j&3)*4+((a+q*4)&3)]<(j-14)*.55)px(g,'#c83808',x+a,68+j)}flame(x-24,116,48,28,f);px(g,P.k,x-27,116,54,3);for(let i=0;i<9;i++)px(g,i&1?P.R:P.r,x-25+i*6,113,4,3)}}}
 strip(t.near,t.W,C*.5);if(t.wheels)for(const[wx,wy,r]of t.wheels){const o=((R(C*.5)%t.W)+t.W)%t.W;for(const q of[0,t.W]){const x=wx-o+q;if(x<-30||x>190)continue;for(let a=0;a<6;a++){const an=ft*.045+a*Math.PI/3;for(let k=3;k<r;k++)px(g,'#584860',x+Math.cos(an)*k-1,wy+Math.sin(an)*k-1,2,2)}for(let a=0;a<64;a++){const an=a/64*6.283,l=Math.cos(an+2.3);px(g,l>.3?'#c0a8b8':'#806878',x+Math.cos(an)*r-1,wy+Math.sin(an)*r-1,3,3);px(g,P.k,x+Math.cos(an)*(r+2),wy+Math.sin(an)*(r+2),1,1)}px(g,P.k,x-3,wy-3,6,6);px(g,P.R,x-2,wy-2,4,4)}}
 if(t.water){/* the pond is this same picture, turned over and rippled a line at a time */const y0=t.water;for(let j=0;j<SH-y0;j++){const d=j/(SH-y0),a=1+d*3.4,dx=R(Math.sin(j*.75-ft*.055)*a*.8+Math.sin(j*.31+ft*.03)*a*.5);g.drawImage(cv,0,y0-1-j*1.35|0,160,1,dx,y0+j,160,1);if(dx>0)g.drawImage(cv,159,y0-1-j*1.35|0,1,1,0,y0+j,dx,1);if(dx<0)g.drawImage(cv,0,y0-1-j*1.35|0,1,1,160+dx,y0+j,-dx,1)}
  g.globalAlpha=.42;g.fillStyle='#38285c';g.fillRect(0,y0,160,SH-y0);g.globalAlpha=1;px(g,'#f8d8b0',0,y0,160,1);const C5=R(C*.62);for(let i=0;i<34;i++){const j=3+(i*17)%29,sp=.4+j*.03,X=((i*53-R(C*(.5+j*.012))-R(Math.sin(ft*.02+i)*3))%176+176)%176-8,w=2+((ft>>4)+i*5)%5+(j>>3);px(g,i%3?'#d898a0':'#ffe8c0',X,y0+j,w,1)}}}
const beltT=[0,1,2,3].map(q=>A.mk(32,10,x=>{px(x,P.k,0,0,32,10);px(x,P.s,0,1,32,2);px(x,P.S,0,1,32,1);px(x,'#383448',0,3,32,5);for(let i=-1;i<5;i++){px(x,P.k,i*8+q*2,1,2,2);px(x,P.S,i*8+q*2+3,8-1,3,1)}for(let i=0;i<4;i++){px(x,P.k,i*8+1,3,6,5);px(x,P.s,i*8+2,4,4,3);px(x,P.W,i*8+2+[0,1,2,1][q],4+[0,0,1,2][q],1,1)}}));
function world(ui=1){const l=LV[W.i],t=A.TH[l.th],p=W.p,sh=W.shake?(W.shake%4<2?1:-1)*(W.shake>8?2:1):0,C=R(W.cam),sy=W.shake>8&&W.shake%3===0?1:0;
 g.save();scenery(t,C);g.translate(sh,sy);g.drawImage(l.art,-C,0);
 const c0=(C>>3)-1,bs=(ft>>2)&3;for(let c=c0;c<=c0+22;c++){const q=l.col[c];if(!q)continue;for(let r=1;r<ROWS;r++)if(q[r]===6||q[r]===7){const X=c*8-C;g.drawImage(beltT[q[r]===6?bs:3-bs],(c&3)*8,0,8,10,X,r*8-1,8,10);if((l.col[c-1]||[])[r]!==q[r]){px(g,P.k,X,r*8-1,1,10)}if((l.col[c+1]||[])[r]!==q[r])px(g,P.k,X+7,r*8-1,1,10)}}
 l.CR.forEach((c,i)=>{const X=c.x*8-C;if(W.cr[i]&&X>-20&&X<170)im(A.CRATE,X,c.y*8)});
 const order=['vent','bell','lamp','spring','plat','saw','pin','plank','glue'],draw=e=>{const X=e.x-C,k=e.k;if(X<-60||X>220)return;
  if(k==='pin')im(A.PIN[((ft>>3)+(e.x>>4))&3],X+(8-A.PIN[((ft>>3)+(e.x>>4))&3].w)/2,e.y);
  else if(k==='plank'){const y=e.y+Math.sin(ft*.07)*2.4;im(A.PLANK[Math.min(5,(ft>>2)%26)],X,y);if((ft>>3)%5===0)px(g,P.w,X+(ft*7)%22,y+(ft*3)%10,1,1)}
  else if(k==='glue')im(A.GLUE,X,e.y);
  else if(k==='grit')im(A.GRIT[(ft>>3)&3],X,e.y,e.vx>0);
  else if(k==='staple')im(A.STAP[!e.gr?2:e.w>26||e.w<5?1:0],X,e.y+(e.gr?0:0));
  else if(k==='brad')im(A.BRAD[(ft>>3)&3],X,e.y,e.vx>0);
  else if(k==='moth')im(A.MOTH[[0,1,2,1][(ft>>2)&3]],X,e.y);
  else if(k==='saw'){if(e.ay){px(g,P.k,X+11,12,4,e.y+4);px(g,P.s,X+12,12,1,e.y+4);px(g,P.S,X+13,12,1,e.y+4)}else if(e.ax){const x0=e.x0-e.ax-C+8,w=e.ax*2+10;px(g,P.k,x0,e.y0+14,w,3);px(g,P.s,x0+1,e.y0+15,w-2,1)}im(A.SAW[(ft>>1)&3],X,e.y);if(!e.ay&&(ft&3)===0&&!quiet)fx.push({x:e.x+13+(Math.random()-.5)*16,y:e.y+10,vx:(Math.random()-.5)*1.4,vy:-1.2-Math.random(),t:12,c:P.c,z:1})}
  else if(k==='spring')im(A.SPRG[e.sq>4?1:0],X,e.y-(e.sq&&e.sq<5?2:0));
  else if(k==='lamp'){if(e.lit){for(let j=-13;j<14;j++)for(let i=-13;i<14;i++){const d=Math.hypot(i,j);if(d>6&&d<13+((ft>>3)&1)&&A.BY[(j&3)*4+(i&3)]<(14-d)*1.1)px(g,P.y,X+7+i,e.y+6+j)}}im(A.LAMP[e.lit?1:0],X,e.y)}
  else if(k==='vent'){px(g,P.k,X,e.y-3,16,4);px(g,P.s,X+1,e.y-2,14,2);px(g,P.S,X+1,e.y-2,14,1);for(let i=0;i<3;i++)px(g,P.k,X+3+i*4,e.y-2,2,2);if(e.v>60&&e.v<96){if(e.v&4)px(g,P.R,X+3,e.y-4,10,1);for(let i=0;i<3;i++)px(g,'#c0b8b8',X+4+i*3,e.y-6-((ft*1.3+i*7)%14),2,2)}if(e.h>2)flame(X+1,e.y-2,14,e.h,e.x)}
  else if(k==='plat'){const Y=R(e.y);if(e.log){const w=e.w;px(g,P.o,X+1,Y,w-2,11);px(g,P.o,X,Y+2,w,7);px(g,P.m,X+2,Y+1,w-6,9);px(g,P.b,X+2,Y+1,w-6,5);px(g,P.c,X+2,Y+1,w-6,1);for(let i=0;i<4;i++)px(g,P.n,X+5+i*6,Y+3+(i&1)*3,3,1);px(g,P.o,X+w-8,Y+1,1,9);px(g,P.c,X+w-7,Y+1,5,9);px(g,P.c,X+w-7,Y+2,6,7);px(g,P.b,X+w-5,Y+3,3,5);px(g,P.Y,X+w-4,Y+5,1,1);const wl=134;if(Y+11>wl-6){px(g,P.U,X-3-((ft>>4)&1),Math.max(Y+8,wl-4),w+6+((ft>>4)&1)*2,1);px(g,P.w,X+3,Math.max(Y+10,wl-2),w-8,1)}}
   else{px(g,P.o,X,Y,e.w,9);px(g,P.b,X+1,Y+1,e.w-2,6);px(g,P.Y,X+1,Y+1,e.w-2,1);px(g,P.c,X+1,Y+2,e.w-2,2);px(g,P.m,X+1,Y+7,e.w-2,1);for(const q of[3,e.w-6]){px(g,P.o,X+q,Y+2,3,4);px(g,P.W,X+q,Y+3,2,2)}if(e.am&&e.ay){px(g,P.s,X+e.w/2-1,12,2,Math.max(0,Y-12))}for(let i=0;i<e.w-4;i+=2)if(((i>>1)+Y)&1)px(g,P.o,X+2+i,Y+9)}}
  else if(k==='bell'){const b=R(e.y)-6;px(g,P.o,X-9,b,5,50);px(g,P.b,X-8,b+1,3,49);px(g,P.Y,X-8,b+1,1,49);px(g,P.o,X-9,b,32,5);px(g,P.c,X-8,b+1,30,1);px(g,P.b,X-8,b+2,30,2);for(let i=0;i<8;i++){px(g,P.o,X-4+i,b+5+7-i,3,2);px(g,P.b,X-4+i,b+5+7-i,1,1)}const sw=e.ring?[0,1,2,1][(ft>>2)&3]:1;im(A.BELL[sw],X,e.y-1);if(e.ring&&e.t<80&&ft&4)for(const s of[-1,1])for(let i=0;i<3;i++)px(g,P.Y,X+10+s*(14+i*4),e.y+4+i*3,3,1)}
  else if(k==='bis')im(A.BIS[(e.t>>2)&3],X,e.y);else if(k==='sand')im(A.SAND,X,e.y);
  else if(k==='boss'){const z=e.s==='dizzy'||e.s==='bye',a=(e.s==='go'||e.s==='bye')?(ft>>1)&1:0,j=e.s==='aim'?(ft>>1&1):0;im(A.BOSS[(z?2:0)+a],X+j,e.y+(e.s==='go'?(ft>>2)&1:0),e.d>0,e.hurt&&(e.hurt>44||e.s==='bye'&&e.c<16)&&ft&2);if(e.s==='dizzy')for(let i=0;i<4;i++){const q=ft*.11+i*1.571,Y=R(e.y-3+Math.sin(q)*3),x=R(X+25+Math.cos(q)*19);px(g,P.y,x-1,Y,5,1);px(g,P.y,x+1,Y-2,1,5);px(g,P.Y,x,Y-1,3,3)}}};
 for(const k of order)for(const e of W.e)if(e.on&&e.k===k)draw(e);for(const e of W.e)if(e.on&&!order.includes(e.k))draw(e);
 for(const f of fx)drawFx(f,C);
 if(!(p.inv&&W.s==='play'&&!p.st&&ft&2)){const v=Math.abs(p.vx);let s;if(W.s==='dead'||(p.st&&!p.ld))s=PEG.hurt(ft);else if(W.s==='won')s=p.gr?PEG.win(ft):PEG.dn(ft);else if(p.pd)s=PEG.pound(ft);else if(p.th&&p.gr&&v<.2)s=PEG.throw();else if(!p.gr)s=p.vy<-1?PEG.up(ft):p.vy<.8?PEG.mid(ft):PEG.dn(ft);else if(p.sk)s=PEG.skid(ft);else if(v>.12)s=PEG.run(Math.floor(p.an),ft,v);else if(p.ld)s=PEG.land();else s=PEG.idle(ft);im(s,p.x-C-(p.f<0?9:10),p.y-11,p.f<0)}
 g.restore();if(ui)hudBar(l,p)}
/* bursts and landing dust, drawn once: outlined, lit from the upper left, breaking up as they thin out */
const BOOM=(()=>{const mk=(rad,lob,amp,hole,tones,ph)=>{const n=rad*2+5,o=document.createElement('canvas');o.width=o.height=n;const c=o.getContext('2d'),m=n/2,on=(x,y)=>{const dx=x+.5-m,dy=y+.5-m,a=Math.atan2(dy,dx),q=Math.hypot(dx,dy),e=rad*(1-amp+amp*Math.abs(Math.sin(a*lob/2+ph)));return q<e&&!(hole&&Math.hypot(dx+rad*.12,dy+rad*.15)<hole*(1+.25*Math.sin(a*3+ph)))};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(on(x,y)){const dx=x+.5-m,dy=y+.5-m,v=(dx*.6+dy*.8)/rad+Math.hypot(dx,dy)/rad*.55;c.fillStyle=tones[v<.12?0:v<.62?1:2];c.fillRect(x,y,1,1)}else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)){c.fillStyle=P.o;c.fillRect(x,y,1,1)}}return o};
 const F=['#ffffff',P.Y,P.y],E=[P.Y,P.y,P.R],D=['#c8b8a8','#907868','#584038'],W1=['#ffffff','#f0e8d8','#c0b0a0'];
 return{fire:[mk(5,8,.35,0,F,.2),mk(9,8,.42,0,F,.5),mk(12,9,.34,3,E,.9),mk(13,9,.38,7,E,1.3),mk(12,11,.55,8,D,1.8)],puff:[mk(3,5,.2,0,W1,.3),mk(4,5,.28,0,W1,.8),mk(4,6,.40,1.6,W1,1.2),mk(3,6,.6,1.6,W1,1.9)]}})();
function drawFx(f,C){const X=f.x-C;if(!f.k){px(g,f.c,X,f.y,f.z,f.z);return}
 if(f.k==='puff'){const L=BOOM.puff,o=L[Math.min(3,(1-f.t/f.m)*4|0)];g.drawImage(o,R(X-o.width/2),R(f.y-o.height/2))}
 else if(f.k==='say')text(f.s,R(X),R(f.y),f.c,P.k);
 else if(f.k==='pin')im(A.PIN[(ft>>1)&3],X,f.y);else if(f.k==='flat')im(A.GRITX,X,f.y);
 else if(f.k==='foe'){const e=f.e,s=e.k==='grit'?A.GRIT[0]:e.k==='staple'?A.STAP[0]:e.k==='brad'?A.BRAD[0]:A.MOTH[0];g.save();g.translate(R(X),R(f.y)+s.h);g.scale(1,-1);g.drawImage(s.N,0,0);g.restore()}
 else if(f.k==='chip'){const q=(f.t>>2)&1,c=f.r?[P.R,P.s,P.y][f.a%3]:f.a&1?P.b:P.c;px(g,P.o,X-3,f.y-2,q?7:5,q?4:6);px(g,c,X-2,f.y-1,q?5:3,q?2:4)}
 else if(f.k==='ring'){const L=BOOM.fire,o=L[Math.min(4,(1-f.t/f.m)*5|0)];g.drawImage(o,R(X-o.width/2),R(f.y-o.height/2))}}
function hudBar(l,p){px(g,P.k,0,0,160,11);px(g,'#483828',0,11,160,1);for(let i=0;i<df.hp;i++){const low=p.hp===1&&i===0&&(ft>>4)&1;im(A.HEART[i<p.hp?0:1],3+i*9,2+(low?1:0))}im(A.PIN[1],34,-1+0);px(g,P.k,33,0,9,1);text(W.pins,43,2);for(let i=0;i<l.planks;i++){const X=78+i*14;px(g,P.o,X,3,12,6);px(g,W.pl[i]?P.c:P.n,X+1,4,10,4);if(W.pl[i]){px(g,P.Y,X+1,4,10,1);px(g,P.T,X+1,6,10,1)}}const s=W.t/60|0;text((s/60|0)+':'+String(s%60).padStart(2,'0'),134,2);
 const b=W.e.find(e=>e.k==='boss');if(b&&W.lock&&b.hp>0){ctext('Old Belter',15,'#ffffff',P.k);px(g,P.k,49,25,62,6);const bw=60/df.boss;for(let i=0;i<df.boss;i++){px(g,i<b.hp?P.R:P.n,50+i*bw,26,bw-1,4);if(i<b.hp)px(g,P.q,50+i*bw,26,bw-1,1)}}}
const box=(x,y,w,h)=>{px(g,P.o,x,y,w,h);px(g,P.Y,x+1,y+1,w-2,h-2);px(g,P.b,x+2,y+2,w-3,h-3);px(g,P.c,x+2,y+2,w-4,h-4);px(g,P.m,x+3,y+3,w-6,h-6);px(g,'#241420',x+4,y+4,w-8,h-8);for(const[a,b]of[[2,2],[w-5,2],[2,h-5],[w-5,h-5]]){px(g,P.o,x+a,y+b,3,3);px(g,P.y,x+a+1,y+b+1,1,1)}};

/* ───────── screens ───────── */
let mode='title',mt=0,sel=0,open=clamp(+(store.get('open')||0),0,5),wipe=0,wc=[80,72],best={},walk=null;sel=open;
const bk_=()=>'best2'+(di===1?'':'.'+di),setD=i=>{di=clamp(i,0,2);df=DIFF[di];store.set('diff',di);try{best=JSON.parse(store.get(bk_()))||{}}catch(e){best={}}};setD(+(store.get('diff')??1)|0);
const NODE=[[24,104],[56,84],[90,98],[122,82],[104,50],[62,40]],PATH=[[0,1,[40,100]],[1,2,[72,92]],[2,3,[108,96]],[3,4,[126,60]],[4,5,[84,38]]];
const qz=(a,b,c,t)=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*b[1]+t*t*c[1]];
/* the shop seen from above, as a map */
const MAP=A.mk(160,144,x=>{const r=A.rng(21);px(x,'#2878c0',0,0,160,144);for(let j=0;j<144;j+=6)for(let i=0;i<160;i+=16)px(x,'#50a0e0',i+((j/6)&1)*8+(r()*4|0),j+(r()*3|0),4,1);const inl=(a,b)=>{const u=(a-80)/76,v=(b-70)/52;return u*u*u*u+v*v*v*v+Math.sin(a*.16)*.05+Math.cos(b*.19+1)*.05};for(let j=0;j<134;j++)for(let i=0;i<160;i++){const q=inl(i,j),q2=inl(i,j-4);if(q<1)px(x,q>.93?'#e8d088':'#58a838',i,j);else if(q2<1)px(x,'#a87840',i,j);else if(inl(i,j-6)<1)px(x,'#1858a0',i,j)}
 for(let i=0;i<150;i++){const a=r()*160|0,b=r()*130|0;if(inl(a,b)<.86)px(x,r()<.5?'#78c048':'#408830',a,b,2,1)}
 const pond=(X,Y)=>{for(let j=-9;j<=9;j++)for(let i=-15;i<=15;i++){const d=i*i/225+j*j/81;if(d<1)px(x,d>.8?'#e8d088':j<-4?'#2878c0':(i+j*3)%7===0?'#98d8f8':'#409cd8',X+i,Y+j)}};pond(48,64);
 for(const[a,b,c]of PATH.map(([a,b,c])=>[NODE[a],c,NODE[b]]))for(let t=0;t<=1;t+=.012){const q=qz(a,b,c,t);px(x,'#a87840',q[0]-3,q[1]-1,6,5)}for(const[a,b,c]of PATH.map(([a,b,c])=>[NODE[a],c,NODE[b]]))for(let t=0;t<=1;t+=.012){const q=qz(a,b,c,t);px(x,((t*24)|0)%2?'#f0d090':'#e0b870',q[0]-2,q[1]-1,4,3)}
 A.logs(x,8,92,3,4,A.C(['#38180c','#7c4420','#b07034','#dca860','#fff0c0']));
 const bld=(X,Y,w,h,c,rf)=>{px(x,P.o,X,Y-h,w,h);px(x,c[0],X+1,Y-h+1,w-2,h-1);px(x,c[1],X+1,Y-h+1,3,h-1);for(let j=0;j<rf;j++)px(x,j===rf-1||j===0?P.o:j%3?c[2]:c[3],X-2+j,Y-h-j,w+4-j*2,1)};
 bld(90,86,30,16,A.C(['#b06848','#d89068','#a03028','#d05040']),8);px(x,P.k,101,77,8,9);px(x,P.y,94,75,4,4);px(x,P.y,112,75,4,4);
 bld(130,72,20,14,A.C(['#883828','#b05838','#583038','#805058']),6);px(x,P.o,142,46,7,16);px(x,'#c06848',143,47,5,15);px(x,'#e09870',143,47,2,15);px(x,P.k,136,62,8,10);px(x,P.R,137,65,6,7);px(x,P.y,139,68,3,4);
 for(const[X,h]of[[108,26],[122,34],[134,22]]){px(x,P.o,X,44-h+4,13,h);px(x,'#484890',X+1,45-h+4,11,h-1);px(x,'#7078c0',X+1,45-h+4,2,h-1);for(let b=0;b<h/7-1;b++)for(const a of[4,8])px(x,(a+b)%3?P.y:'#282858',X+a,50-h+b*6,2,3)}
 bld(40,34,30,14,A.C(['#783028','#a04838','#38283c','#604860']),7);px(x,P.k,50,24,10,10);px(x,P.R,52,26,2,2);px(x,P.R,56,26,2,2);
 const K=A.C(['#143c28','#286c34','#48a038','#a0d848']);for(const[X,Y,a,b]of[[12,64,9,7],[24,52,8,6],[30,72,7,5],[70,64,8,6],[82,70,7,5],[74,112,9,6],[46,112,8,5],[136,104,9,7],[122,112,8,6],[92,114,7,5],[84,20,8,5],[24,36,8,6],[20,86,6,4]]){px(x,'#28702c',X-a+2,Y+b,a*2,2);A.crown(x,X,Y,a,b,K,X+Y,1)}});
const go=(m,c)=>{mode=m;mt=0;wipe=18;wc=c||[80,72]},pegC=()=>W?[clamp(R(W.p.x-W.cam+4),0,160),clamp(R(W.p.y+6),12,140)]:[80,72];
function play(i,keep){begin(i,keep);go(keep?'play':'card',keep?pegC():null);SN.music(keep?LV[i].mu:-1)}
const ALL=LV.reduce((a,l)=>a+l.planks,0),total=()=>LV.reduce((a,l,i)=>a+(best[i]?best[i].p.filter(Boolean).length:0),0);
function tick(I){ft++;mt++;if(wipe)wipe--;const E=k=>I[k]&&!tick[k],a=E('a'),s=E('s'),L=E('l'),Q=E('r'),U=E('u'),D=E('d'),B=E('b');for(const k of'aslrudb')tick[k]=I[k];
 if(!(W&&W.hs>0))for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(!f.k||f.k==='chip'||f.k==='foe'||f.k==='pin')f.vy+=.13;f.x+=f.vx;f.y+=f.vy;if(--f.t<=0)fx.splice(i,1)}
 if(mode==='title'){if((L||Q)&&di+(Q?1:-1)>=0&&di+(Q?1:-1)<3){setD(di+(Q?1:-1));snd('tick')}if(mt>8&&(a||s)){snd('plank');go('map');SN.music(7)}}
 else if(mode==='map'){if(walk){walk.t+=1/(26*walk.k);if(walk.t>=1){sel=walk.to;walk=null}return}const mv=(L||D?-1:0)+(Q||U?1:0),d=NODE[sel+1]&&(Q&&NODE[sel+1][0]>NODE[sel][0]||U&&NODE[sel+1][1]<NODE[sel][1]-6||L&&NODE[sel+1][0]<NODE[sel][0]||D&&NODE[sel+1][1]>NODE[sel][1]+6)?1:NODE[sel-1]&&(L&&NODE[sel-1][0]<NODE[sel][0]||D&&NODE[sel-1][1]>NODE[sel][1]+6||Q&&NODE[sel-1][0]>NODE[sel][0]||U&&NODE[sel-1][1]<NODE[sel][1]-6)?-1:0;if(d&&sel+d<=open&&sel+d>=0){walk={from:sel,to:sel+d,t:0,k:1};snd('tick')}else if(d)snd('bonk');if(mt>10&&(a||s)){snd('plank');play(sel)}else if(B&&mt>8){go('title');SN.music(0)}}
 else if(mode==='card'){if(mt>100||(mt>25&&(a||s))){go('play',pegC());W.pj=1;SN.music(LV[W.i].mu)}}
 else if(mode==='play'){if(s){mode='pause';mt=0;SN.hush(1);snd('tick');return}step(I);if(W.s==='won'&&W.end===149)SN.music(-1);if(W.s==='retry'){play(W.i,{t:W.t,pins:W.pins,pl:W.pl,lamp:W.lamp,tries:W.tries})}
  if(W.s==='clear'){const o=best[W.i],p=W.pl.map((v,i)=>v||(o&&o.p[i])?1:0);W.rec=!o||W.t<o.t;best[W.i]={t:o?Math.min(o.t,W.t):W.t,p,n:Math.max(o?o.n:0,W.pins)};store.set(bk_(),JSON.stringify(best));if(W.i===open&&open<5){open++;store.set('open',open)}mode='clear';mt=0}}
 else if(mode==='pause'){if(s||a){mode='play';W.pj=1;SN.hush(0)}else if(B&&mt>8){go('map');SN.hush(0);SN.music(7)}}
 else if(mode==='clear'){if(mt>1&&mt<60&&mt%6===0&&mt>18)snd('tick');if(mt>64&&(a||s)){if(W.i<5){sel=W.i;go('map');SN.music(7);walk={from:sel,to:sel+1,t:-.4,k:1}}else{go('fin');SN.music(0)}}}
 else if(mode==='fin'){if(mt>90&&(a||s)){go('title')}}}
function draw(){g.imageSmoothingEnabled=false;const blink=(ft>>4)&1;
 if(mode==='title'){const t=A.TH[0];scenery(t,ft*.7);const l=LV[0];if(!l.art)l.art=A.paintGround(l);const o=(ft*.7|0)%160;for(const q of[0,160])g.drawImage(l.art,40,112,160,32,q-o,112,160,32);const dy=R(Math.max(0,1-mt/26)**2*-90);g.drawImage(LOGO,5,8+dy);im(PEG.run(ft>>2,ft,1.5),66,109-7);im(A.GRIT[(ft>>3)&3],18+R(Math.sin(ft*.02)*5),104,1);if(mt>26){if(blink)ctext('Press Jump',78,'#ffffff',P.k);ctext(df.n,91,P.y,P.k);for(let i=0;i<6;i++){if(di>0)px(g,P.k,48+i+1,95-i-1,1,i*2+1);if(di<2)px(g,P.k,111-i-1,95-i-1,1,i*2+1)}for(let i=0;i<4;i++){if(di>0)px(g,(ft>>4)&1?P.Y:P.y,50+i,95-i-1,1,i*2+1);if(di<2)px(g,(ft>>4)&1?P.Y:P.y,109-i,95-i-1,1,i*2+1)}}}
 else if(mode==='map'){g.drawImage(MAP,0,0);for(let i=0;i<6;i++){const[X,Y]=NODE[i],c=best[i],on=i<=open;px(g,P.o,X-5,Y-3,10,7);px(g,P.o,X-4,Y-4,8,9);px(g,on?(c?P.T:(ft>>4)&1&&i===open?P.q:P.R):P.s,X-4,Y-3,8,6);px(g,on?(c?P.U:P.q):P.S,X-3,Y-3,5,2)}for(const f of[[145,44],[146,40]])px(g,'#d8d0d0',f[0]+R(Math.sin(ft*.05+f[1])*1.5),f[1]-((ft>>2)%12),3,2);for(let i=0;i<12;i++){const X=(i*37+ft*.08)%160,Y=(i%2?2:134)+(i*7)%8;px(g,'#a0d8f8',X,Y,5,1)}
  let[X,Y]=NODE[sel],fl=0,s=PEG.idle(ft);if(walk){const u=clamp(walk.t,0,1),f=walk.from,to=walk.to,pa=PATH[Math.min(f,to)],q=f<to?qz(NODE[pa[0]],pa[2],NODE[pa[1]],u):qz(NODE[pa[1]],pa[2],NODE[pa[0]],u);fl=NODE[to][0]<NODE[f][0];X=q[0];Y=q[1];if(walk.t>0)s=PEG.run(ft>>2,ft,1.5)}im(s,X-14,Y-24,fl);
  box(6,113,148,29);const l=LV[walk?walk.to:sel],b=best[walk?walk.to:sel];text((sel+1)+' '+l.n,14,120,'#ffffff');if(b){const q=b.t/60|0;text((q/60|0)+':'+String(q%60).padStart(2,'0'),14,130,P.y);for(let i=0;i<l.planks;i++){px(g,P.o,54+i*14,131,12,6);px(g,b.p[i]?P.c:P.n,55+i*14,132,10,4);if(b.p[i])px(g,P.T,55+i*14,134,10,1)}}else text('Press Jump',14,130,blink?P.y:P.c);text(total()+'/'+ALL,118,130,P.U);px(g,P.o,107,130,9,6);px(g,P.c,108,131,7,4);px(g,P.T,108,133,7,1)}
 else if(mode==='card'){px(g,P.k,0,0,160,144);const l=LV[W.i],t=A.TH[l.th];g.save();g.beginPath();g.rect(0,38,160,58);g.clip();g.translate(0,-14);scenery(t,60+mt*.5);g.restore();px(g,P.b,0,36,160,2);px(g,P.b,0,96,160,2);ctext('Level '+(W.i+1),14,P.T);ctext(l.n,25,'#ffffff');im(PEG.run(ft>>2,ft,1.5),Math.min(66,mt*2-28),67);ctext(l.hint,106,P.c);if(W.i===0)ctext('Down in the air: mallet',122,P.s)}
 else if(mode==='play'||mode==='pause'){world();if(W.i===0&&!W.tries&&mode==='play'){const x=W.p.x;if(W.t<200)ctext('Jump on the grit',18,'#ffffff',P.k);else if(x>150&&x<215&&W.cr[0])ctext('Hit it from below',18,'#ffffff',P.k);else{const b=W.e.find(e=>e.k==='brad'&&e.on);if(b&&b.x-x<130&&b.x>x)ctext('Too sharp! Throw',18,'#ffffff',P.k)}}
  if(mode==='pause'){box(22,44,116,56);ctext('Coffee break',53,'#ffffff');ctext('Jump: carry on',68,P.T);ctext('Throw: the map',82,P.q)}}
 else if(mode==='clear'){world(0);box(16,26,128,92);ctext(W.i===5?'Belter beaten!':'Lunch time!',36,P.y);const s=W.t/60|0,n=clamp((mt-18)/40,0,1);text('Time',28,54,P.b);text((s/60|0)+':'+String(s%60).padStart(2,'0'),74,54);if(W.rec&&mt>40)text('Best!',104,54,(ft>>2)&1?P.y:P.R);text('Pins',28,68,P.b);text(R(W.pins*n),74,68);if(LV[W.i].planks){text('Planks',28,82,P.b);for(let i=0;i<LV[W.i].planks;i++)if(mt>30+i*10){px(g,P.o,74+i*18,82,15,8);px(g,W.pl[i]?P.c:P.n,75+i*18,83,13,6);if(W.pl[i]){px(g,P.Y,75+i*18,83,13,1);px(g,P.T,75+i*18,86,13,1)}}}if(mt>64&&blink)ctext('Press Jump',101,'#ffffff')}
 else if(mode==='fin'){scenery(A.TH[1],120+ft*.1);const y=112;for(let c=0;c<20;c++){px(g,P.o,c*8,y,8,1);px(g,P.c,c*8,y+1,8,3);px(g,P.b,c*8,y+4,8,3);px(g,P.o,c*8+(c&1?3:7),y+1,1,6);px(g,P.o,c*8,y+7,8,1)}for(const X of[20,76,130]){px(g,P.o,X,y+7,8,26);px(g,P.m,X+1,y+7,6,26);px(g,P.b,X+1,y+7,2,26)}box(4,8,152,70);ctext('The end',15,P.y);ctext('The shop is quiet again.',29,'#ffffff');const n=total();ctext('Planks '+n+' of '+ALL,43,P.U);ctext(n===ALL?'Every last board!':'Some are still hidden.',57,P.Y);im(n===ALL?PEG.win(ft):PEG.idle(ft),64,y-25);if(mt>90&&blink)ctext('Press Jump',84,'#ffffff',P.k)}
 if(wipe&&!window.__nowipe){/* an iris closes and opens on Peg */const q=wipe>9?(18-wipe)/9:1-wipe/9,r=wipe>9?0:(1-wipe/9)*190;g.fillStyle=P.k;if(r<=0)g.fillRect(0,0,160,144);else for(let j=0;j<144;j++){const d=r*r-(j-wc[1])**2;if(d<=0)g.fillRect(0,j,160,1);else{const w=Math.sqrt(d)|0;g.fillRect(0,j,Math.max(0,wc[0]-w),1);g.fillRect(wc[0]+w,j,200,1)}}}}

/* ───────── controls ───────── */
const K={},tp={l:0,r:0,u:0,d:0,a:0,b:0},tq={a:0,b:0,d:0},MP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'a',KeyZ:'a',KeyX:'b',KeyC:'b',ShiftLeft:'b',ShiftRight:'b',Enter:'s',Escape:'s',KeyP:'s'};let sTap=0,pid=null;
const lit=()=>window.PKSHELL&&PKSHELL.press(tp);
addEventListener('keydown',e=>{const k=MP[e.code];if(!k||e.metaKey||e.ctrlKey)return;const f=document.activeElement;if(f&&f.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space')&&f.matches(':focus-visible'))return;e.preventDefault();SN.wake();K[e.code]=1;if(k in tq&&!e.repeat)tq[k]=1});addEventListener('keyup',e=>{K[e.code]=0});
const clear=()=>{for(const k in K)K[k]=0;for(const k in tp)tp[k]=0;pid=null;lit()},pad=$('pad');
const mv=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,m=Math.max(Math.abs(x),Math.abs(y)),o=JSON.stringify(tp),D=tp.d;tp.l=x<-.07&&Math.abs(x)>Math.abs(y)*.55?1:0;tp.r=x>.07&&Math.abs(x)>Math.abs(y)*.55?1:0;tp.u=y<-.12&&Math.abs(y)>Math.abs(x)*1.3?1:0;tp.d=y>.12&&Math.abs(y)>Math.abs(x)*1.1?1:0;if(tp.d&&!D)tq.d=1;if(o!==JSON.stringify(tp))lit()};
pad.addEventListener('pointerdown',e=>{e.preventDefault();SN.wake();pid=e.pointerId;try{pad.setPointerCapture(pid)}catch(_){}mv(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(e.pointerId===pid){pid=null;tp.l=tp.r=tp.u=tp.d=0;lit()}});
for(const[i,k]of[['A','a'],['B','b']]){const b=$(i),off=()=>{if(tp[k]){tp[k]=0;lit()}};b.addEventListener('pointerdown',e=>{e.preventDefault();SN.wake();try{b.setPointerCapture(e.pointerId)}catch(_){}tp[k]=tq[k]=1;lit()});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off)}
$('S').onclick=()=>{SN.wake();sTap=3};cv.addEventListener('pointerdown',()=>{SN.wake();if(mode!=='play')sTap=3});
const sl=()=>{$('snd').textContent=SN.on?'Sound':'Muted';$('snd').setAttribute('aria-pressed',SN.on)};SN.setOn(store.get('snd')!=='0');sl();$('snd').onclick=()=>{SN.setOn(!SN.on);SN.wake();store.set('snd',SN.on?1:0);sl()};
$('home').onclick=()=>{if(window.parent!==window&&window.name==='balticshred')parent.postMessage('baltic-home','*');else location.href='./index.html'};
document.addEventListener('visibilitychange',()=>{clear();if(document.hidden){if(mode==='play'){mode='pause';mt=0;SN.hush(1)}SN.suspend()}else SN.resume()});addEventListener('blur',clear);addEventListener('contextmenu',e=>e.preventDefault());
function input(){const I={l:tp.l,r:tp.r,u:tp.u,d:tp.d||tq.d,a:tp.a||tq.a,b:tp.b||tq.b,s:0};tq.a=tq.b=tq.d=0;for(const c in K)if(K[c])I[MP[c]]=1;if(I.u&&mode==='play'&&!tp.u)I.a=1;if(sTap){I.s=1;sTap--}const q=navigator.getGamepads?[...navigator.getGamepads()].find(Boolean):null;if(q){const x=q.axes[0]||0,y=q.axes[1]||0,B=i=>q.buttons[i]&&q.buttons[i].pressed;if(x<-.35||B(14))I.l=1;if(x>.35||B(15))I.r=1;if(y>.6||B(13))I.d=1;if(y<-.6||B(12))I.u=1;if(B(0))I.a=1;if(B(2)||B(1))I.b=1;if(B(9))I.s=1}return I}
let last=0,acc=0;function loop(t){requestAnimationFrame(loop);const d=Math.min(100,t-last);last=t;acc+=d;let n=0;while(acc>=16.6&&n++<6){acc-=16.667;tick(input())}if(acc<-5)acc=0;if(n)draw();SN.seq()}
SN.music(0);draw();if(!window.__hold)requestAnimationFrame(loop);
window.POCKET={get W(){return W},set W(v){W=v},LV,step,begin,tick,draw,play,go,input,tp,get mode(){return mode},set quiet(v){quiet=v},fx,get sel(){return sel},set open(v){open=v},best};
})();
