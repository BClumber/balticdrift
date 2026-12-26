'use strict';
/* Baltic Pocket: a 160 x 144 side-scroller. Three colours and clear per sprite palette, 15-bit colour, 60 steps a second. */
(()=>{
const $=i=>document.getElementById(i),cv=$('lcd'),g=cv.getContext('2d'),SW=160,SH=144,TS=8,ROWS=18;
const store={get(k){try{return localStorage.getItem('balticpocket.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('balticpocket.'+k,v)}catch(e){}}};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,sg=Math.sign,R=Math.round;
/* every colour goes through the 15-bit step the old colour handhelds had */
const c5=h=>{const n=parseInt(h.slice(1),16);return'#'+[n>>16&255,n>>8&255,n&255].map(v=>{v=v>>3;return(v<<3|v>>2).toString(16).padStart(2,'0')}).join('')};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x);return c};

/* ───────── pixel art ───────── */
const PAL={o:'#2a1509',b:'#d09a58',c:'#f8dfae',t:'#12786f',T:'#3fd8c4',g:'#2f7a2c',G:'#8fd84a',r:'#a02818',R:'#f0583a',y:'#f8c030',Y:'#fff0a0',w:'#ffffff',s:'#788098',S:'#c8d0e0',k:'#181020',m:'#8a5428',p:'#7a4a90',P:'#d8a0e8',n:'#4a3020'};
for(const k in PAL)PAL[k]=c5(PAL[k]);
const spr=(rows,w)=>{w=w||Math.max(...rows.map(r=>r.length));const N=mk(w,rows.length,x=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(PAL[r[i]]){x.fillStyle=PAL[r[i]];x.fillRect(i,j,1,1)}})),F=mk(w,rows.length,x=>{x.translate(w,0);x.scale(-1,1);x.drawImage(N,0,0)}),W=mk(w,rows.length,x=>{x.drawImage(N,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,w,99)});return{N,F,W,w,h:rows.length}};
const PEGT=[
'......gG........',
'.....gGG........',
'.....og.........',
'...ooooooo......',
'..obbcccccbo....',
'..obcccccccco...',
'..obcccwocwoo...',
'..obcccoocooo...',
'..obcccccccco...',
'..obbccccccbo...'];
const PEGB={
idle:['..ottTTTTTTo....','.ttottttttto....','..obccccccbo....','..obbbbbbbbo....','...oo...oo......','...ooo..ooo.....'],
r1:['..ottTTTTTTo....','tttottttttto....','..obccccccbo....','..obbbbbbbbo....','..oo.....oo.....','.oo.......oo....'],
r2:['tttttTTTTTTo....','.t.ottttttto....','..obccccccbo....','..obbbbbbbbo....','....oooo........','....ooooo.......'],
up:['..ottTTTTTTo....','..ottttttttoo...','.tobccccccbo....','.tobbbbbbbbo....','.t..oo..ooo.....','....oo..........'],
dn:['tttttTTTTTToo...','..ottttttto.....','..obccccccbo....','..obbbbbbbbo....','..ooo...ooo.....','................']};
const PEG={};for(const k in PEGB)PEG[k]=spr([...PEGT,...PEGB[k]],16);
PEG.hurt=spr(['................','......gg........','.....gG.........','...ooooooo......','..obbcccccbo....','..obcccccccco...','..obcocoococo...','..obccoccocco...','..obcocoococo...','..obbccccccbo...',...PEGB.dn],16);
const grit=f=>spr(['..rrrrrrrrrrrr..','.rRRrRRRrRRRRRr.','.rRwwRRRRwwRRRr.','.rRwkRRRRwkRRRr.','.rRRRRRRRRRRRRr.','.rrRRkkkkkkRRrr.','.obcbbcbbcbbcbo.','.obbbbbbbbbbbbo.','..oooooooooooo..',f?'..ooo.....ooo...':'...ooo....ooo...'],16);
const GRIT=[grit(0),grit(1)],GRITX=spr(['.rRRrRRRrRRRRRr.','rrkkRRRRkkRRRRrr','oobcbbcbbcbbcboo'],16);
const STAP=[spr(['.kkkkkkkkkk.','kSSSSSSSSSSk','kSwkSSSSwkSk','kSkkSSSSkkSk','kSSSSssSSSSk','kSkkkkkkkkSk','kSk......kSk','kSk......kSk','ksk......ksk','.k........k.'],12),spr(['............','............','.kkkkkkkkkk.','kSSSSSSSSSSk','kSwkSSSSwkSk','kSkkSSSSkkSk','kSSSSssSSSSk','kSkkkkkkkkSk','ksk......ksk','.k........k.'],12)];
const brad=f=>spr(['.....kk.....','....kwsk....','....kSsk....','...kSSssk...','...kSSssk...','..kSSSsssk..','..kwkSwksk..','..kkkSkksk..','..kSSSsssk..','.kSkkkkkssk.','.kSSSSSsssk.','.krrrrrrrrk.','..kkkkkkkk..',f?'..kk...kk...':'...kk...kk..'],12);
const BRAD=[brad(0),brad(1)];
const MOTH=[spr(['.pp........pp.','pPPp......pPPp','pPyPp.pp.pPyPp','pPPPPpyypPPPPp','.pPPPyyyyPPPp.','..ppykyykypp..','....pyyyyp....','.....pyyp.....','......pp......'],14),spr(['..............','..............','......pp......','..pppryyrppp..','.pPPPyyyyPPPp.','pPyPykyykyPyPp','pPPPpyyyypPPPp','.pp..pyyp..pp.','......pp......'],14)];
const saw=a=>{const c=mk(18,18,x=>{for(let j=0;j<18;j++)for(let i=0;i<18;i++){const X=i-8.5,Y=j-8.5,r=Math.hypot(X,Y),t=(Math.atan2(Y,X)+a+7)%(Math.PI/4)/(Math.PI/4),e=6.6+t*2.2;if(r<e){x.fillStyle=r<1.6?PAL.k:r<3.2?PAL.R:r>e-1.1?PAL.k:t>.45&&r>4.4?PAL.s:PAL.S;x.fillRect(i,j,1,1)}}});return{N:c,F:c,W:c,w:18,h:18}};
const SAW=[0,1,2,3].map(i=>saw(i*Math.PI/16));
const pin=w=>spr(['.oooooo.','oYyyyymo','oYyyyymo','oYyyyymo','oYyyyymo','oYyyyymo','oYyyyymo','oYyyyymo','oyyyymmo','.oooooo.'].map(r=>w===8?r:w===4?r[0]+r[1]+r[5]+r[7]:r[0]+r[7]),w);
const PIN=[pin(8),pin(4),pin(2),pin(4)];
const PLANK=spr(['.ooooooooooooo.','oYccccccccccccoo','occcccbbccccccbo','occbbccccbbbccbo','oTTTTTTTTTTTTTto','occcccccbbccccbo','ocbbbccccccbbcbo','obbbbbbbbbbbbbmo','.oooooooooooooo.'],16);
const GLUE=spr(['....oo....','...oRRo...','...orro...','..owwwwo..','.owwwwwwo.','.oTTTTTTo.','.oTwwwwTo.','.oTTTTTTo.','.owwwwwwo.','.oSSSSSSo.','..oooooo..'],10);
const BIS=[spr(['..oooo..','.occccbo','occcbbbo','obbbbbo.','.oooo...'],8),spr(['.ooo.','occbo','occbo','occbo','ocbbo','ocbbo','.ooo.'],5)];
const CRATE=spr(['oooooooooooooooo','occccccccccccccо'.replace('о','o'),'ocbbbbbbbbbbbbmo','ocboooooooooobmo','ocbocboooooocbmo'.replace('ocbocboooooocbmo','ocbocbnnnnbcobmo'),'ocbobcbnnbcbobmo','ocbonbcbbcbnobmo','ocbonnbccbnnobmo','ocbonnbccbnnobmo','ocbonbcbbcbnobmo','ocbobcbnnbcbobmo','ocbocbnnnnbcobmo','ocboooooooooobmo','ocbbbbbbbbbbbbmo','ommmmmmmmmmmmmmo','oooooooooooooooo'],16);
const SPR=[spr(['oooooooooooooooo','oRRRRRRRRRRRRRro','orrrrrrrrrrrrrro','.oooooooooooooo.','...osS....osS...','...oSs....oSs...','...osS....osS...','oooooooooooooooo','obcbcbcbcbcbcbmo'],16),spr(['................','................','................','................','oooooooooooooooo','oRRRRRRRRRRRRRro','.oooooooooooooo.','oooooooooooooooo','obcbcbcbcbcbcbmo'],16)];
const lamp=on=>spr(['...oooo...','..o'+(on?'YYYY':'ssss')+'o..','.o'+(on?'YwwYyy':'sSSsss')+'o.','.o'+(on?'YwwYyy':'sSSsss')+'o.','.o'+(on?'YYYyyy':'ssssss')+'o.','..oooooo..','....oo....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','....ob....','..oooooo..','.obcbcbmo.'],10);
const LAMP=[lamp(0),lamp(1)];
const BELL=spr(['......oo......','.....oyyo.....','....ooyyoo....','...oYyyyyyo...','..oYYyyyyymo..','..oYyyyyyymo..','..oYyyyyyymo..','..oYyyyyyymo..','..oYyyyyyymo..','.oYyyyyyyyymo.','.oYyyyyyyyymo.','oYyyyyyyyyyymo','oooooooooooooo','.....oyyo.....','......oo......'],14);
const HEART=[spr(['.oo.oo.','oRRoRRo','oRwRRRo','.oRRRo.','..oRo..','...o...'],7),spr(['.oo.oo.','onnonno','onnnnno','.onnno.','..ono..','...o...'],7)];
/* the boss: a belt sander that has had enough */
const boss=(a,z)=>{const c=mk(40,26,x=>{const f=(X,Y,w,h,k)=>{x.fillStyle=PAL[k];x.fillRect(X,Y,w,h)};f(5,4,28,14,'o');f(6,5,26,12,'R');f(6,5,26,3,'y');f(6,14,26,3,'r');f(9,0,15,6,'o');f(10,1,13,3,'s');f(12,5,9,2,'o');f(30,6,9,9,'o');f(31,7,7,7,'s');for(let i=0;i<3;i++)f(32,8+i*2,5,1,'k');
f(0,16,40,10,'o');f(1,17,38,8,'m');for(let i=-1;i<10;i++){const X=1+((i*4+a)%40+40)%40;if(X<39){f(X,17,1,2,'c');f(X,23,1,2,'c')}}f(3,18,6,6,'k');f(5,20,2,2,'S');f(31,18,6,6,'k');f(33,20,2,2,'S');f(12,20,16,2,'n');
if(z){for(const X of[9,19]){for(let i=0;i<5;i++){f(X+i,8+i,1,1,'k');f(X+4-i,8+i,1,1,'k')}}}else{f(8,8,6,6,'w');f(18,8,6,6,'w');f(8,10,3,3,'k');f(18,10,3,3,'k');for(let i=0;i<4;i++){f(8+i*1.5|0,6+i*.6|0,3,2,'o');f(22-i*1.5|0,6+i*.6|0,3,2,'o')}}});const F=mk(40,26,x=>{x.translate(40,0);x.scale(-1,1);x.drawImage(c,0,0)}),W=mk(40,26,x=>{x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,40,26)});return{N:c,F,W,w:40,h:26}};
const BOSS=[boss(0,0),boss(2,0),boss(0,1),boss(2,1)];

/* 5 x 7 letters */
const FN={'0':'3E5149453E','1':'00427F4000','2':'4261514946','3':'2141454B31','4':'1814127F10','5':'2745454539','6':'3C4A494930','7':'0171090503','8':'3649494936','9':'064949291E',A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141221C',E:'7F49494941',F:'7F09090901',G:'3E4149497A',H:'7F0808087F',I:'00417F4100',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'4649494931',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0708700807',Z:'6151494543','!':'00005F0000','.':'0060600000',"'":'0005030000','-':'0808080808','/':'2010080402',':':'0036360000',',':'0050300000','?':'0201510906','<':'0814224100','>':'0041221408'};
const text=(s,x,y,c='#ffffff',k=1,sh)=>{s=String(s).toUpperCase();if(sh)text(s,x+k,y+k,sh,k);g.fillStyle=c;for(const ch of s){const f=FN[ch];if(f)for(let i=0;i<5;i++){const v=parseInt(f.substr(i*2,2),16);for(let j=0;j<7;j++)if(v>>j&1)g.fillRect(x+i*k,y+j*k,k,k)}x+=6*k}};
const ctext=(s,y,c,k=1,sh)=>text(s,R((SW-(String(s).length*6-1)*k)/2),y,c,k,sh);

/* ───────── levels: built left to right, a segment at a time ───────── */
/* tiles: 1 ground, 2 beam, 3 shelf you can jump up through, 4 crate, 5 screws, 6 belt right, 7 belt left */
function build(fn){const col=[],E=[],CR=[];let n=0;const at=(x,y)=>(col[x]||(col[x]=new Uint8Array(ROWS))),L={
 g(w,h=3){const s=n;for(let i=0;i<w;i++,n++)for(let r=ROWS-h;r<ROWS;r++)at(n)[r]=1;return s},pit(w){const s=n;for(let i=0;i<w;i++)at(n++);return s},
 beam(x,y,w,h=1){for(let i=0;i<w;i++)for(let j=0;j<h;j++)at(x+i)[y+j]=2},shelf(x,y,w){for(let i=0;i<w;i++)at(x+i)[y]=3},screws(x,y,w){for(let i=0;i<w;i++)at(x+i)[y]=5},belt(x,y,w,d){for(let i=0;i<w;i++)at(x+i)[y]=d>0?6:7},
 crate(x,y,c='pins'){const i=CR.push({x,y,c})-1;for(let a=0;a<2;a++)for(let b=0;b<2;b++){at(x+a)[y+b]=4;L.ci[(x+a)+','+(y+b)]=i}},ci:{},
 pins(x,y,k,arc=0){for(let i=0;i<k;i++)E.push({k:'pin',x:(x+i*2)*TS,y:y*TS-1-R(Math.sin(i/(k-1||1)*Math.PI)*arc)})},
 e(k,x,y,o){E.push(Object.assign({k,x:x*TS,y:y*TS},o))}};
 fn(L);return{w:n,col,E,CR,ci:L.ci,L}}
const foe=(L,k,x,y)=>{const h={grit:10,staple:10,brad:14}[k];L.e(k,x,0,{y:y*TS-h,vx:-.35})};
const lampAt=(L,x,y)=>L.e('lamp',x,0,{y:y*TS-20}),bellAt=(L,x,y)=>L.e('bell',x,0,{y:y*TS-40});
const LV=[
{n:'Lumber Yard',th:0,f(L){let a=L.g(26);L.pins(a+10,14,4);L.crate(a+17,9);foe(L,'grit',a+23,15);L.pit(3);
 a=L.g(16);L.pins(a-4,11,4,8);foe(L,'grit',a+9,15);foe(L,'grit',a+13,15);a=L.g(8,5);L.pins(a+1,12,3);a=L.g(16);L.crate(a+5,9,'glue');L.crate(a+7,9);foe(L,'grit',a+12,15);
 L.pit(4);L.pins(a+16,10,3,6);a=L.g(20);L.shelf(a+4,12,6);L.shelf(a+11,9,6);L.pins(a+5,11,2);L.pins(a+12,8,2);L.e('plank',a+13.5,3.5);L.shelf(a+4,6,5);foe(L,'staple',a+15,15);
 lampAt(L,a+18,15);L.pit(5);a=L.g(14,4);L.pins(a-6,9,4,8);foe(L,'grit',a+8,14);foe(L,'staple',a+11,14);a=L.g(8,6);L.e('spring',a+4,0,{y:12*8-9});a=L.g(12,10);L.pins(a+2,7,4);L.e('moth',a+9,5);
 a=L.g(10,3);L.e('plank',a+1,13.6);L.pit(4);a=L.g(4,5);L.pit(4);L.pins(a+5,9,2);a=L.g(4,7);L.pit(4);a=L.g(18);L.pins(a+2,14,4);foe(L,'brad',a+9,15);L.crate(a+5,9,'glue');foe(L,'grit',a+15,15);
 L.shelf(a+8,12,3);L.beam(a+12,9,6,1);L.e('plank',a+14,7.4);L.pins(a+12,14,3);L.pit(5);a=L.g(24);L.pins(a-6,10,4,8);foe(L,'grit',a+6,15);bellAt(L,a+14,15)}},
{n:'The Sawmill',th:1,f(L){let a=L.g(16);L.pins(a+9,14,3);a=L.g(20);L.belt(a+2,15,16,1);L.pins(a+4,12,5,6);L.e('saw',a+12,0,{y:15*8-11,ax:0,am:0});L.pit(4);
 a=L.g(18);L.crate(a+4,9,'glue');foe(L,'staple',a+10,15);L.belt(a+6,15,12,-1);foe(L,'grit',a+15,15);L.pit(9);L.e('plat',a+20,13,{w:24,ax:20,am:.02});L.pins(a+20,9,4,6);
 a=L.g(16);L.screws(a+6,14,3);L.pins(a+5,11,3,8);L.beam(a+11,10,5,1);L.e('plank',a+12,8.4);foe(L,'grit',a+13,15);lampAt(L,a+2,15);
 a=L.g(10,5);L.e('saw',a+4,0,{y:13*8-11,ax:16,am:.03});a=L.g(8);foe(L,'brad',a+5,15);L.pit(5);L.pins(a+8,10,3,6);a=L.g(4,4);L.pit(8);L.e('plat',a+7,12,{w:24,ay:22,am:.022});L.e('plank',a+7.6,3.5);
 a=L.g(22,6);L.belt(a+3,12,16,1);L.pins(a+4,10,5);L.crate(a+9,6);L.crate(a+11,6,'glue');L.e('saw',a+16,0,{y:12*8-11,ax:0,am:0});L.e('moth',a+18,6);L.pit(4);lampAt(L,a+20.5,12);
 a=L.g(12);foe(L,'staple',a+6,15);foe(L,'staple',a+10,15);L.pit(10);L.e('plat',a+14,13,{w:24,ax:22,am:.024,ph:1.5});L.e('saw',a+16,6,{ax:0,ay:18,am:.035});L.pins(a+14,14.5,0);
 a=L.g(10);L.e('spring',a+6,0,{y:15*8-9});a=L.g(12,9);L.shelf(a+3,5,5);L.pins(a+3,8,4);L.e('plank',a+4.4,2.6);a=L.g(22);foe(L,'brad',a+6,15);foe(L,'grit',a+9,15);bellAt(L,a+15,15)}},
{n:'Rooftop Night',th:2,f(L){let a=L.g(14,4);L.pins(a+8,13,3);L.pit(4);a=L.g(8,6);L.e('moth',a+5,8);L.pit(5);L.pins(a+8,8,3,6);a=L.g(10,8);foe(L,'staple',a+6,10);L.crate(a+3,4,'glue');L.pit(5);a=L.g(10,5);L.pins(a+2,12,4);foe(L,'brad',a+7,13);
 L.pit(12);L.e('plat',a+13,12,{w:24,ax:14,am:.022});L.e('plat',a+18.5,10,{w:24,ax:14,am:.022,ph:3.1});L.e('plank',a+15.6,3.6);L.shelf(a+13,7,3);
 a=L.g(8,8);lampAt(L,a+2,10);L.e('moth',a+7,5);L.pit(5);a=L.g(5,6);L.pit(5);L.e('moth',a+7,7,{ph:2});a=L.g(5,6);L.pit(5);a=L.g(14,4);L.e('spring',a+9,0,{y:14*8-9});foe(L,'grit',a+6,14);L.shelf(a+7,5,6);L.pins(a+7,4,3);L.e('plank',a+13.6,2.6);
 a=L.g(6,9);a=L.g(16,5);L.screws(a+4,12,2);L.screws(a+9,12,2);foe(L,'staple',a+13,13);L.pins(a+3,9,2);L.pins(a+8,9,2);lampAt(L,a+14.5,13);
 L.pit(20);L.e('plat',a+18,12,{w:24,ay:16,am:.025});L.e('plat',a+24,10,{w:24,ay:20,am:.025,ph:2});L.e('plat',a+30,10,{w:24,ay:16,am:.025,ph:4});L.pins(a+19,6,1);L.pins(a+25,4,1);L.pins(a+31,5,1);
 a=L.g(9,6);foe(L,'grit',a+5,12);L.pit(5);L.e('moth',a+11,6);a=L.g(9,8);L.crate(a+4,4);L.e('plank',a+1,8.4);foe(L,'brad',a+7,10);a=L.g(24,4);foe(L,'staple',a+7,14);foe(L,'grit',a+10,14);bellAt(L,a+16,14)}},
{n:'Old Belter',th:3,f(L){let a=L.g(16);L.crate(a+6,9,'glue');L.pins(a+8,14,3);lampAt(L,a+12.5,15);a=L.g(26);L.arena=a;L.shelf(a+3,11,5);L.shelf(a+16,11,5);L.beam(a+24,2,2,13);L.e('boss',a+17,0,{y:15*8-26,hp:4,s:'nap',d:-1})}}];
for(const l of LV){Object.assign(l,build(l.f));l.x0=l.L.arena?l.L.arena*TS:0;l.planks=l.E.filter(e=>e.k==='plank').length}

/* ───────── the game itself: W holds everything that moves, so a round can be copied and tried ───────── */
let W=null,quiet=0;const fx=[];
const snd=(n,...a)=>{if(!quiet)SND[n]&&SND[n](...a)},dust=(x,y,n,c,s=1)=>{if(quiet)return;for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*2.4*s,vy:-Math.random()*2.2*s-.3,t:18+Math.random()*16,c})};
const peg=(x,y)=>({x,y,vx:0,vy:0,f:1,gr:0,co:0,jb:0,hp:3,inv:0,cd:0,on:-1,an:0,st:0,spring:0});
function begin(i,keep){const l=LV[i];W={i,t:keep?keep.t:0,s:'play',p:peg(20,l.col[2].indexOf(1)*TS-14),cam:0,pins:keep?keep.pins:0,pl:keep?keep.pl:[0,0,0],lamp:keep?keep.lamp:-1,tries:keep?keep.tries+1:0,cr:l.CR.map(()=>1),pj:1,pb:1,shake:0,lock:0,end:0,
 e:l.E.map((e,k)=>({id:k,vx:0,vy:0,t:0,on:1,x0:e.x,y0:e.y,ph:0,...e}))};
 let q=0;for(const e of W.e)if(e.k==='plank'){e.q=q;if(W.pl[q])e.on=0;q++}
 if(W.lamp>=0){const e=W.e[W.lamp];e.lit=1;W.p.x=e.x+1;W.p.y=e.y+6}W.cam=clamp(W.p.x-64,0,l.w*TS-SW);fx.length=0}
const tile=(x,y)=>{const l=LV[W.i],c=x>>3,r=y>>3;if(c<0||c>=l.w)return 2;if(r<0||r>=ROWS)return 0;const v=l.col[c][r];return v===4?(W.cr[l.ci[c+','+r]]?4:0):v};
const solid=v=>v===1||v===2||v===4||v===6||v===7;
/* slide a box through the tiles; says what it touched */
function moveX(o,w,h,dx){if(!dx)return 0;o.x+=dx;const x=dx>0?o.x+w-.01:o.x;for(let y=o.y+.01;;y+=7.9){const Y=Math.min(y,o.y+h-.01);if(solid(tile(Math.floor(x),Math.floor(Y)))){o.x=dx>0?(Math.floor(x)>>3)*8-w:((Math.floor(x)>>3)+1)*8;return 1}if(Y>=o.y+h-.01)return 0}}
function moveY(o,w,h,dy,head){const b0=o.y+h;o.y+=dy;const y=dy>0?o.y+h-.01:o.y;let hit=0;for(let x=o.x+.01;;x+=7.9){const X=Math.min(x,o.x+w-.01),v=tile(Math.floor(X),Math.floor(y));if(solid(v)||(v===3&&dy>0&&b0<=(Math.floor(y)>>3)*8+.02)){hit=v;if(dy<0&&v===4&&head)head(Math.floor(X)>>3,Math.floor(y)>>3)}if(X>=o.x+w-.01)break}
 if(hit){o.y=dy>0?(Math.floor(y)>>3)*8-h:((Math.floor(y)>>3)+1)*8}return hit}
const SZ={pin:[8,10],plank:[16,9],glue:[10,11],grit:[16,10],staple:[12,10],brad:[12,14],moth:[14,9],saw:[18,18],spring:[16,9],lamp:[10,20],bell:[14,15],boss:[40,26],bis:[7,6],sand:[6,6]};
const hitBox=(p,e,m=0)=>{const s=SZ[e.k];return p.x+8>e.x+m&&p.x<e.x+s[0]-m&&p.y+14>e.y+m&&p.y<e.y+s[1]-m};
function smash(k){const l=LV[W.i],c=l.CR[k];if(!W.cr[k])return;W.cr[k]=0;snd('crate');const x=c.x*8+8,y=c.y*8+8;dust(x,y,12,PAL.b,1.3);dust(x,y,6,PAL.c,1.3);if(c.c==='glue')W.e.push({id:W.e.length,k:'glue',x:x-5,y:y-6,vx:0,vy:-2.4,t:0,on:1});else{W.pins+=3;for(let i=0;i<3;i++)if(!quiet)fx.push({x:x-10+i*8,y:y-8,vx:0,vy:-1.6,t:24,s:PIN[0]});snd('pin')}}
function ouch(p,from){if(p.inv||W.s!=='play')return;p.hp--;p.inv=90;p.vx=(p.x+4<from?-1:1)*1.5;p.vy=-1.9;p.st=16;W.shake=6;snd('ouch');dust(p.x+4,p.y+8,6,PAL.c);if(p.hp<=0)die()}
function die(){if(W.s!=='play')return;W.s='dead';W.end=70;W.p.vy=-3.2;W.p.vx=0;snd('dead')}
function pop(e,by){e.on=0;e.dead=1;W.kills=(W.kills||0)+1;snd('pop');dust(e.x+8,e.y+6,9,e.k==='grit'?PAL.R:e.k==='moth'?PAL.P:PAL.S);if(by==='foot'&&e.k==='grit'&&!quiet)fx.push({x:e.x,y:e.y+7,vx:0,vy:0,t:26,s:GRITX,still:1})}
function step(I){const l=LV[W.i],p=W.p,LW=l.w*TS;W.shake=Math.max(0,W.shake-1);
 if(W.s==='dead'){p.vy=Math.min(p.vy+.16,4);p.y+=p.vy;if(--W.end<=0)W.s='retry';return}
 if(W.s==='won'){W.end--;p.an+=.2;p.vx=0;p.vy=Math.min(p.vy+.2,3);if(moveY(p,8,14,p.vy))p.vy=W.end>30&&W.end%24===0?-2:0;if(W.end<=0)W.s='clear';return}
 W.t++;const jp=I.a&&!W.pj,bp=I.b&&!W.pb;W.pj=I.a?1:0;W.pb=I.b?1:0;
 /* moving platforms go first and carry whoever stands on them */
 for(const e of W.e)if(e.k==='plat'||(e.k==='saw'&&(e.ax||e.ay))){e.px=e.x;e.py=e.y;const a=W.t*e.am+e.ph;e.x=e.x0+Math.sin(a)*(e.ax||0);e.y=e.y0+Math.sin(a)*(e.ay||0)}
 if(p.on>=0){const e=W.e[p.on];moveX(p,8,14,e.x-e.px);p.y=e.y-14}
 if(p.st>0)p.st--;const dir=p.st?0:(I.r?1:0)-(I.l?1:0),top=1.55;
 if(dir){p.f=dir;const turn=sg(p.vx)===-dir;if(turn||Math.abs(p.vx)<top)p.vx=clamp(p.vx+dir*(turn?.17:p.gr?.075:.065),-top,top);else p.vx=sg(p.vx)*Math.max(top,Math.abs(p.vx)-.05)}else if(!p.st)p.vx=Math.abs(p.vx)<.1?0:p.vx-sg(p.vx)*(p.gr?.1:.035);
 p.jb=jp?7:Math.max(0,p.jb-1);p.co=p.gr?7:Math.max(0,p.co-1);
 if(p.jb&&p.co&&!p.st){p.vy=-3.05;p.jb=p.co=0;p.gr=0;p.on=-1;p.spring=0;snd('jump');dust(p.x+4,p.y+14,3,PAL.c,.5)}
 p.vy=Math.min(p.vy+(p.vy<0&&(I.a||p.spring)?.13:p.vy<0?.36:.21),3.7);if(p.vy>=0)p.spring=0;
 let bx=0;if(p.gr&&p.on<0){const a=tile(R(p.x+4),R(p.y+15));bx=a===6?.7:a===7?-.7:0}
 if(moveX(p,8,14,p.vx))p.vx=0;if(bx)moveX(p,8,14,bx);if(W.lock){p.x=clamp(p.x,W.cam+2,W.cam+SW-10)}
 const was=p.gr,b0=p.y+14;p.gr=0;p.on=-1;
 const h=moveY(p,8,14,p.vy,(c,r)=>smash(l.ci[c+','+r]));if(h){if(p.vy>0){p.gr=1;if(!was&&p.vy>1.5)dust(p.x+4,p.y+14,3,PAL.c,.5)}else snd('bonk');p.vy=p.vy>0?0:.4}
 if(p.vy>=0&&!p.gr)for(const e of W.e)if(e.k==='plat'&&p.x+8>e.x&&p.x<e.x+e.w&&b0<=e.py+3&&p.y+14>=e.y-.5){p.y=e.y-14;p.vy=0;p.gr=1;p.on=e.id}
 p.an+=p.gr?Math.abs(p.vx)*.13:0;if(p.inv)p.inv--;if(p.cd)p.cd--;
 if(p.y>SH+14){p.hp=0;die();return}
 for(const x of[p.x+1,p.x+7])if(tile(R(x),R(p.y+12))===5)ouch(p,p.x+4+p.f);
 if(bp&&!p.cd&&!p.st){p.cd=20;snd('throw');W.e.push({id:W.e.length,k:'bis',x:p.x+(p.f>0?6:-5),y:p.y+4,vx:p.f*2.7+p.vx*.3,vy:-.5,t:0,on:1})}
 /* everything else */
 const act=(x,m=48)=>x>W.cam-m&&x<W.cam+SW+m;
 for(let n=0,N=W.e.length;n<N;n++){const e=W.e[n];if(!e.on)continue;const k=e.k;if(k!=='boss'&&k!=='plat'&&!act(e.x))  {if(k==='bis'||k==='sand')e.on=0;continue}e.t++;
  if(k==='pin'){if(hitBox(p,e)){e.on=0;W.pins++;snd('pin');dust(e.x+4,e.y+5,3,PAL.Y,.6)}}
  else if(k==='plank'){if(hitBox(p,e)){e.on=0;W.pl[e.q]=1;snd('plank');dust(e.x+8,e.y+4,12,PAL.T)}}
  else if(k==='glue'){e.vy=Math.min(e.vy+.15,3);if(moveY(e,10,11,e.vy))e.vy=0;if(e.t>14&&hitBox(p,e)){e.on=0;p.hp=Math.min(3,p.hp+1);W.pins+=5;snd('glue');dust(e.x+5,e.y+5,8,PAL.T)}}
  else if(k==='lamp'){if(!e.lit&&p.x>e.x-2){for(const q of W.e)if(q.k==='lamp')q.lit=0;e.lit=1;W.lamp=e.id;p.hp=Math.min(3,p.hp+1);snd('lamp');dust(e.x+5,e.y+3,8,PAL.Y)}}
  else if(k==='spring'){if(e.sq)e.sq--;if(p.vy>0&&hitBox(p,e)){p.vy=-4.35;p.spring=1;p.gr=0;p.y=e.y-14;e.sq=10;snd('spring')}}
  else if(k==='bell'){if(p.x+8>e.x+2&&p.y<e.y+44){W.s='won';W.end=110;e.t=0;e.ring=1;snd('bell');for(let i=0;i<4;i++)dust(e.x+7,e.y+6,6,[PAL.Y,PAL.T,PAL.R,PAL.G][i],1.6);return}}
  else if(k==='saw'){if(hitBox(p,e,4))ouch(p,e.x+9)}
  else if(k==='bis'){e.vy+=.05;e.x+=e.vx;e.y+=e.vy;const v=tile(R(e.x+3),R(e.y+3));if(v===4){smash(l.ci[(R(e.x+3)>>3)+','+(R(e.y+3)>>3)]);e.on=0}else if(solid(v)||e.t>60){e.on=0;dust(e.x+3,e.y+3,4,PAL.c,.7)}else for(const q of W.e)if(q.on&&(q.k==='grit'||q.k==='staple'||q.k==='brad'||q.k==='moth'||q.k==='boss')){const s=SZ[q.k];if(e.x+7>q.x&&e.x<q.x+s[0]&&e.y+6>q.y&&e.y<q.y+s[1]){e.on=0;if(q.k==='boss'){snd('bonk');dust(e.x,e.y,4,PAL.c)}else{pop(q,'bis');W.pins++}break}}}
  else if(k==='sand'){e.vy+=.09;e.x+=e.vx;e.y+=e.vy;if(solid(tile(R(e.x+3),R(e.y+3))))e.on=0;else if(hitBox(p,e))ouch(p,e.x)}
  else if(k==='grit'||k==='brad'||k==='staple'||k==='moth'){const s=SZ[k];
   if(k==='moth'){if(!e.go)e.go=1;e.x-=.55;e.y=e.y0+Math.sin(e.t*.05+e.ph)*18;if(e.x<W.cam-30)e.on=0}
   else{e.vy=Math.min(e.vy+.18,3.5);const gr=moveY(e,s[0],s[1],e.vy);if(gr)e.vy=0;if(e.y>SH+20){e.on=0;continue}
    if(k==='staple'){if(gr){e.w=(e.w||0)+1;e.vx=0;if(e.w>34){e.w=0;e.vy=-2.7;e.vx=(p.x<e.x?-1:1)*.7}}}
    if(e.vx&&moveX(e,s[0],s[1],e.vx))e.vx*=-1;
    if(k!=='staple'&&gr){const a=e.vx>0?e.x+s[0]:e.x-1;if(!tile(R(a),R(e.y+s[1]+2)))e.vx*=-1}}
   if(hitBox(p,e,1)){if(k!=='brad'&&p.vy>.2&&p.y+14<e.y+8){pop(e,'foot');p.vy=I.a?-3.1:-2.1;p.gr=0;W.pins++}else ouch(p,e.x+s[0]/2)}}
  else if(k==='boss')bossStep(e,p,l)}
 /* camera leads a little the way Peg faces */
 if(l.x0&&!W.lock&&p.x>l.x0+14){W.lock=1;snd('boss')}
 const want=W.lock?l.x0+16:clamp(p.x-68+p.f*12,0,LW-SW);W.cam+=clamp((want-W.cam)*.09,-2.6,2.6)}
function bossStep(e,p,l){if(!W.lock)return;const L0=l.x0+18,R0=l.x0+24*8-40-1;e.vy=Math.min(e.vy+.2,4);if(moveY(e,40,26,e.vy)){if(e.vy>2)W.shake=6;e.vy=0}if(e.hurt)e.hurt--;e.c=(e.c||0)+1;const sp=1.35+(4-e.hp)*.28;
 if(e.s==='nap'){if(e.c>70){e.s='aim';e.c=0}}
 else if(e.s==='aim'){e.d=p.x+4<e.x+20?-1:1;if(e.c>(e.hp>2?55:38)){e.s='go';e.c=0;snd('rev')}}
 else if(e.s==='go'){e.x+=e.d*sp;if(e.c%5===0)dust(e.x+(e.d>0?0:40),e.y+24,2,PAL.b);if(e.x<=L0||e.x>=R0){e.x=clamp(e.x,L0,R0);e.s='dizzy';e.c=0;W.shake=12;snd('crash');for(let i=0;i<(e.hp<4?3:2);i++)W.e.push({id:W.e.length,k:'sand',x:e.x+20,y:e.y-4,vx:-e.d*(.55+i*.5),vy:-2.6-i*.25,t:0,on:1})}}
 else if(e.s==='dizzy'){if(e.c>125){e.s='aim';e.c=0}}
 else if(e.s==='bye'){if(e.c%9===0&&!quiet){dust(e.x+Math.random()*40,e.y+Math.random()*24,8,[PAL.R,PAL.y,PAL.S][e.c%3],1.5);snd('crate')}if(e.c>110){e.on=0;W.shake=14;snd('crash');W.e.push({id:W.e.length,k:'bell',x:l.x0+11.5*8,y:80,x0:0,y0:80,vx:0,vy:0,t:0,on:1,ph:0})}return}
 if(p.x+8>e.x+4&&p.x<e.x+36&&p.y+14>e.y+3&&p.y<e.y+26&&!e.hurt){if(p.vy>.2&&p.y+14<e.y+13){p.vy=-3.2;p.gr=0;p.vx=(p.x+4<e.x+20?-1:1)*1.4;if(e.s==='dizzy'){e.hp--;e.hurt=50;W.shake=8;snd('hit');dust(p.x+4,e.y,10,PAL.y,1.4);e.s=e.hp>0?'aim':'bye';e.c=e.hp>0?-20:0;if(e.hp<=0)for(const q of W.e)if(q.k==='sand')q.on=0}else snd('bonk')}else if(e.s!=='dizzy')ouch(p,e.x+20)}}

/* ───────── scenery ───────── */
const TH=[{sky:['#58b0f0','#88ccf8','#c0e8f8','#f8f0c8'],top:'#a8d848',t2:'#4c8c28',a:'#e8c080',b:'#b87838',d:'#5c3418'},{sky:['#3a2430','#4a2e34','#5c3a38','#6e4a3e'],top:'#f8d890',t2:'#c08848',a:'#c8a070',b:'#8c5c38',d:'#402418'},{sky:['#101038','#1c1c58','#383080','#7848a0'],top:'#88a8d8',t2:'#506898',a:'#8878b0',b:'#54487c',d:'#201c40'},{sky:['#38100c','#5c1c10','#883018','#c05820'],top:'#f8c048',t2:'#c86820',a:'#b87850',b:'#784028',d:'#30140c'}];
for(const t of TH){t.sky=t.sky.map(c5);for(const k of['top','t2','a','b','d'])t[k]=c5(t[k])}
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const rect=(x,c,...a)=>{x.fillStyle=c5(c);x.fillRect(...a.map(Math.round))};
TH.forEach((t,k)=>{
 t.t=mk(56,8,x=>{const f=(c,...a)=>{x.fillStyle=c;x.fillRect(...a)};/* plies: light veneer, dark glue line */
  f(t.b,0,0,16,8);for(const o of[0,8]){f(t.a,o,1,8,3);f(t.a,o,5,8,2);f(t.d,o,4,8,1);f(t.d,o,0,8,1);f(t.b,o+2,2,3,1);f(t.b,o+5,6,2,1)}
  f(t.top,0,0,8,3);f(t.t2,0,3,8,1);f(t.top,1,3,2,1);f(t.top,6,3,1,2);f(t.t2,2,4,1,1);
  f(PAL.o,16,0,8,8);f(PAL.c,16,1,8,2);f(PAL.b,16,3,8,3);f(PAL.m,16,6,8,1);f(PAL.m,18,2,3,1);f(PAL.m,21,4,2,1);
  f(PAL.o,24,0,8,4);f(PAL.c,24,1,8,1);f(PAL.b,24,2,8,1);
  for(const X of[32,36]){f(PAL.k,X,1,3,7);f(PAL.S,X+1,0,1,7);f(PAL.s,X,3,3,1);f(PAL.s,X,5,3,1)}
  f(PAL.k,40,0,16,8);f(PAL.s,40,1,16,2);f(PAL.S,41,1,2,1);f(PAL.S,49,1,2,1);f('#303040',40,3,16,4)});
 const r=rng(77+k*13);
 t.far=mk(320,144,x=>{t.sky.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*36,320,36);if(i)for(let q=0;q<320;q+=2){x.fillRect(q,i*36-2,1,1);x.fillRect(q+1,i*36-4,1,1)}});
  if(k===0){for(const[X,Y,w]of[[20,26,34],[120,16,44],[230,34,30],[285,20,24]]){rect(x,'#ffffff',X,Y,w,6);rect(x,'#ffffff',X+5,Y-4,w*.5,5);rect(x,'#d8f0f8',X,Y+5,w,2)}for(let i=0;i<320;i++){const h=34+Math.sin(i/320*6.283*2)*10+Math.sin(i/320*6.283*5)*4;rect(x,'#88c8a0',i,144-h-16,1,h+16)}}
  if(k===1){for(let i=0;i<20;i++)rect(x,'#33202a',i*16,0,1,144);for(let i=0;i<4;i++){const X=i*80+24;rect(x,'#20141c',X-2,26,36,34);for(let a=0;a<2;a++)for(let b=0;b<2;b++)rect(x,'#f0a848',X+a*17,28+b*16,15,14);rect(x,'#f8d880',X+2,30,5,3);rect(x,'#f8d880',X+19,30,5,3)}}
  if(k===2){for(let i=0;i<60;i++)rect(x,i%4?'#a8a8e0':'#ffffff',r()*320,r()*80,1,1);for(let a=-13;a<14;a++){const h=Math.sqrt(169-a*a);rect(x,'#f8ecc0',236+a,34-h,1,h*2)}rect(x,'#e0c890',230,28,5,4);rect(x,'#e0c890',239,38,6,5);rect(x,'#e0c890',233,40,3,2);for(let i=0;i<22;i++){const w=10+r()*14,h=26+r()*34,X=i*15;rect(x,'#2a2468',X,144-h-20,w,h+20);for(let q=0;q<5;q++)if(r()<.6)rect(x,'#f8c860',X+2+(r()*(w-5)|0),144-h-16+(r()*h*.7|0),2,2)}}
  if(k===3){for(let i=0;i<20;i++){rect(x,'#48140c',i*16,0,2,144);rect(x,'#a04018',i*16+2,0,1,144)}for(let i=0;i<4;i++){rect(x,'#200808',i*80+20,40,40,50);rect(x,'#f87820',i*80+24,46,32,40);rect(x,'#f8c848',i*80+28,62,24,24);rect(x,'#fff0a8',i*80+34,74,12,12);for(let q=0;q<4;q++)rect(x,'#200808',i*80+30+q*7,44,2,44)}}});
 t.near=mk(320,144,x=>{if(k===0)for(let i=0;i<9;i++){const X=i*36+r()*10|0;/* birches and lumber stacks */if(i%3===2){for(let q=0;q<5;q++){rect(x,'#a87840',X,112-q*6,30,5);rect(x,'#d8a860',X+1,112-q*6,28,2);rect(x,'#6c4420',X+5,117-q*6,3,1);rect(x,'#6c4420',X+22,117-q*6,3,1)}}else{const h=54+r()*22|0;rect(x,'#e8e8e0',X+8,120-h,5,h);rect(x,'#b0b0a8',X+12,120-h,1,h);for(let q=0;q<6;q++)rect(x,'#484840',X+8+(r()*3|0),124-h+q*(h/6)|0,2,1);for(let q=0;q<13;q++)rect(x,q%3?'#58a838':'#80c850',X-3+r()*20,110-h+r()*26,9,6)}}
  if(k===1)for(let i=0;i<4;i++){const X=i*80;rect(x,'#281820',X+58,0,6,144);rect(x,'#70483c',X+58,0,1,144);rect(x,'#181018',X+20,0,1,14);rect(x,'#289088',X+13,14,15,4);rect(x,'#f8e090',X+16,18,9,2);const cx=X+38,cy=108;for(let j=-15;j<16;j++)for(let a=-15;a<16;a++){const q=Math.hypot(a,j),e=12+(Math.floor((Math.atan2(j,a)+7)*8/6.283*2)%2?2.6:0);if(q<e&&q>3)rect(x,q>9||Math.abs(a)<2||Math.abs(j)<2?'#7c5044':'#4c3038',cx+a,cy+j,1,1)}}
  if(k===2)for(let i=0;i<6;i++){const X=i*54+r()*8|0,h=34+r()*20|0;rect(x,'#141040',X,144-h,42,h);rect(x,'#3c3878',X,144-h,42,2);rect(x,'#141040',X+7,144-h-9,7,9);rect(x,'#3c3878',X+6,144-h-10,9,2);for(let q=0;q<3;q++)rect(x,'#f8d068',X+6+q*12,144-h+10,5,7)}
  if(k===3)for(let i=0;i<5;i++){rect(x,'#280c08',i*64,0,9,144);rect(x,'#90401c',i*64,0,1,144);rect(x,'#280c08',i*64,18,64,5)}})});

/* ───────── drawing ───────── */
let ft=0;const im=(s,x,y,f,w)=>g.drawImage(w?s.W:f?s.F:s.N,R(x),R(y));
function world(){const l=LV[W.i],t=TH[l.th],sx=W.shake?(W.shake%4<2?1:-1):0,C=R(W.cam)+sx,p=W.p;
 for(const[c,k]of[[t.far,.2],[t.near,.5]]){const o=R(C*k)%320;g.drawImage(c,-o,0);if(o>160)g.drawImage(c,320-o,0)}
 const c0=C>>3,bs=(ft>>2)&7;for(let c=c0;c<=c0+20;c++){const q=l.col[c];if(!q)continue;for(let r=1;r<ROWS;r++){const v=q[r],X=c*8-C,Y=r*8;if(!v||v===4)continue;if(v===1){const up=q[r-1]!==1&&q[r-1]<6;g.drawImage(t.t,up?0:8,0,8,8,X,Y,8,8);const L=l.col[c-1],Rr=l.col[c+1];g.fillStyle=t.d;if(L&&L[r]!==1&&L[r]<6)g.fillRect(X,Y+(up?1:0),1,8);if(Rr&&Rr[r]!==1&&Rr[r]<6)g.fillRect(X+7,Y+(up?1:0),1,8)}else if(v===6||v===7)g.drawImage(t.t,40+(v===6?7-bs:bs),0,8,8,X,Y,8,8);else g.drawImage(t.t,v===2?16:v===3?24:32,0,8,8,X,Y,8,8)}}
 l.CR.forEach((c,i)=>{if(W.cr[i])im(CRATE,c.x*8-C,c.y*8)});
 for(const e of W.e){if(!e.on)continue;const X=e.x-C,k=e.k;if(X<-50||X>210)continue;const an=(ft>>3)&1;
  if(k==='pin'){const s=PIN[(ft>>3)&3];im(s,X+(8-s.w)/2,e.y)}else if(k==='plank')im(PLANK,X,e.y+Math.sin(ft*.07)*2);else if(k==='glue')im(GLUE,X,e.y);
  else if(k==='grit')im(GRIT[an],X,e.y,e.vx>0);else if(k==='staple')im(STAP[e.vy===0&&e.w>22?1:0],X,e.y);else if(k==='brad')im(BRAD[an],X,e.y,e.vx>0);else if(k==='moth')im(MOTH[(ft>>2)&1],X,e.y);
  else if(k==='saw'){if(e.ay){g.fillStyle=PAL.k;g.fillRect(R(X+8),0,2,R(e.y+8))}im(SAW[(ft>>1)&3],X,e.y)}else if(k==='spring')im(SPR[e.sq?1:0],X,e.y);else if(k==='lamp')im(LAMP[e.lit?1:0],X,e.y);
  else if(k==='plat'){for(let i=0;i<e.w;i+=8)g.drawImage(t.t,16,0,8,8,R(X)+i,R(e.y),8,8);g.fillStyle=PAL.o;g.fillRect(R(X),R(e.y),1,8);g.fillRect(R(X)+e.w-1,R(e.y),1,8);g.fillStyle=PAL.S;g.fillRect(R(X)+3,R(e.y)+3,2,2);g.fillRect(R(X)+e.w-5,R(e.y)+3,2,2)}
  else if(k==='bell'){const b=R(e.y)-8;g.fillStyle=PAL.o;g.fillRect(R(X)-5,b,3,48);g.fillRect(R(X)-5,b,24,4);g.fillStyle=PAL.b;g.fillRect(R(X)-4,b+1,1,46);g.fillRect(R(X)-4,b+1,22,1);const sw=e.ring?Math.sin(ft*.5)*Math.max(0,3-e.t*0):0;im(BELL,X+sw,e.y-3)}
  else if(k==='bis')im(BIS[(e.t>>2)&1],X,e.y);else if(k==='sand'){g.fillStyle=PAL.o;g.fillRect(R(X),R(e.y),6,6);g.fillStyle=PAL.R;g.fillRect(R(X)+1,R(e.y)+1,4,4)}
  else if(k==='boss'){const z=e.s==='dizzy'||e.s==='bye',a=(e.s==='go'||e.s==='bye')?(ft>>1)&1:0,j=e.s==='aim'?(ft>>1&1):0;im(BOSS[(z?2:0)+a],X+j,e.y,e.d>0,e.hurt&&ft&2);if(e.s==='dizzy')for(let i=0;i<3;i++){const q=ft*.12+i*2.1;g.fillStyle=PAL.Y;g.fillRect(R(X+19+Math.cos(q)*15),R(e.y-5+Math.sin(q)*3),2,2)}}}
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(f.s)im(f.s,f.x-C,f.y);else{g.fillStyle=f.c;g.fillRect(R(f.x-C),R(f.y),2,2)}}
 if(!(p.inv&&W.s==='play'&&ft&2)){let s=PEG.idle;if(W.s==='dead'||p.st)s=PEG.hurt;else if(W.s==='won')s=p.vy<0?PEG.up:PEG.idle;else if(!p.gr)s=p.vy<0?PEG.up:PEG.dn;else if(Math.abs(p.vx)>.15)s=[PEG.r1,PEG.idle,PEG.r2,PEG.idle][Math.floor(p.an)&3];im(s,p.x-3-C-(p.f<0?1:0),p.y-2+(p.gr?0:0),p.f<0)}
 /* score strip */
 g.fillStyle=PAL.k;g.fillRect(0,0,160,11);g.fillStyle=PAL.b;g.fillRect(0,11,160,1);for(let i=0;i<3;i++)im(HEART[i<p.hp?0:1],3+i*9,2);im(PIN[1],37,1);text(W.pins,44,2);
 for(let i=0;i<l.planks;i++){const X=80+i*12;g.fillStyle=W.pl[i]?PAL.T:PAL.n;g.fillRect(X,3,10,5);if(W.pl[i]){g.fillStyle=PAL.w;g.fillRect(X+1,4,8,1)}}const s=W.t/60|0;text((s/60|0)+':'+String(s%60).padStart(2,'0'),134,2);
 const b=W.e.find(e=>e.k==='boss');if(b&&W.lock&&b.hp>0){text('Old Belter',50,16,'#ffffff',1,PAL.k);for(let i=0;i<4;i++){g.fillStyle=PAL.k;g.fillRect(50+i*15,25,14,5);g.fillStyle=i<b.hp?PAL.R:PAL.n;g.fillRect(51+i*15,26,12,3)}}}
const box=(x,y,w,h)=>{g.fillStyle=PAL.o;g.fillRect(x,y,w,h);g.fillStyle=PAL.c;g.fillRect(x+1,y+1,w-2,h-2);g.fillStyle=PAL.b;g.fillRect(x+2,y+2,w-4,h-4);g.fillStyle=PAL.k;g.fillRect(x+3,y+3,w-6,h-6)};

/* ───────── screens ───────── */
let mode='title',mt=0,sel=0,open=clamp(+(store.get('open')||0),0,3),wipe=0,best=(()=>{try{return JSON.parse(store.get('best'))||{}}catch(e){return{}}})();sel=Math.min(open,3);
const go=(m)=>{mode=m;mt=0;wipe=14};
function play(i,keep){begin(i,keep);go(keep?'play':'card');if(!keep)music(-1);else music(LV[i].th)}
const total=()=>LV.reduce((a,l,i)=>a+(best[i]?best[i].p.filter(Boolean).length:0),0),ALL=LV.reduce((a,l)=>a+l.planks,0);
function tick(I){ft++;mt++;if(wipe)wipe--;const A=I.a&&!tick.a,S=I.s&&!tick.s,L=I.l&&!tick.l,Rt=I.r&&!tick.r;tick.a=I.a;tick.s=I.s;tick.l=I.l;tick.r=I.r;
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];if(!f.still){f.vy+=.12;f.x+=f.vx;f.y+=f.vy}if(--f.t<=0)fx.splice(i,1)}
 if(mode==='title'){if(mt<8)return;if(L&&sel>0){sel--;snd('tick')}if(Rt&&sel<open){sel++;snd('tick')}if(A||S){snd('plank');play(sel)}}
 else if(mode==='card'){if(mt>95||(mt>25&&(A||S))){go('play');W.pj=1;music(LV[W.i].th)}}
 else if(mode==='play'){if(S){mode='pause';mt=0;hush(1);snd('tick');return}step(I);if(W.s==='won'&&W.end===109)music(-1);if(W.s==='retry')play(W.i,{t:W.t,pins:W.pins,pl:W.pl,lamp:W.lamp,tries:W.tries});
  if(W.s==='clear'){const o=best[W.i],p=W.pl.map((v,i)=>v||(o&&o.p[i])?1:0);W.rec=!o||W.t<o.t;best[W.i]={t:o?Math.min(o.t,W.t):W.t,p,n:Math.max(o?o.n:0,W.pins)};store.set('best',JSON.stringify(best));if(W.i===open&&open<3){open++;store.set('open',open)}go('clear')}}
 else if(mode==='pause'){if(S||A){mode='play';W.pj=1;hush(0)}else if(I.b&&mt>8){go('title');hush(0);music(4)}}
 else if(mode==='clear'){if(mt>40&&(A||S)){if(W.i<3){sel=W.i+1;play(sel)}else{go('fin');music(4)}}}
 else if(mode==='fin'){if(mt>90&&(A||S))go('title')}}
function draw(){g.imageSmoothingEnabled=false;const blink=(ft>>4)&1;
 if(mode==='title'){const t=TH[0],o=(ft>>2)%320;g.drawImage(t.far,-(o>>1),0);g.drawImage(t.near,-o,0);if(o>160)g.drawImage(t.near,320-o,0);for(let c=0;c<21;c++)for(let r=15;r<18;r++)g.drawImage(t.t,r===15?0:8,0,8,8,c*8-(ft%8|0),r*8,8,8);
  for(const[s,y,c]of[['Baltic',8,PAL.c],['Pocket',35,PAL.T]]){for(const[a,b]of[[-1,0],[1,0],[0,-1],[-1,1],[1,1],[-1,2],[1,2],[0,3],[-1,3],[1,3]]){g.save();g.translate(a,b);ctext(s,y,PAL.o,3);g.restore()}ctext(s,y+1,PAL.b,3);ctext(s,y,c,3)}
  im([PEG.r1,PEG.idle,PEG.r2,PEG.idle][(ft>>3)&3],70,105);im(GRIT[(ft>>3)&1],24,110,1);
  box(14,64,132,29);ctext((sel>0?'< ':'  ')+(sel+1)+' '+LV[sel].n+(sel<open?' >':'  '),69,'#ffffff');if(best[sel]){const s=best[sel].t/60|0;ctext('Best '+(s/60|0)+':'+String(s%60).padStart(2,'0')+(LV[sel].planks?'  '+best[sel].p.filter(Boolean).length+'/'+LV[sel].planks:''),81,PAL.y)}else ctext('Press Jump',81,blink?PAL.y:PAL.k)}
 else if(mode==='card'){g.fillStyle=PAL.k;g.fillRect(0,0,160,144);ctext('Level '+(W.i+1),42,PAL.T);ctext(LV[W.i].n,56,'#ffffff');im([PEG.r1,PEG.idle,PEG.r2,PEG.idle][(ft>>3)&3],72,78);ctext(['Ring the lunch bell','Mind the blades','Mind the gap','Dodge, then jump on it'][W.i],106,PAL.b)}
 else if(mode==='play'||mode==='pause'){world();if(W.i===0&&!W.tries&&W.t<260&&mode==='play'){ctext('Jump on the grit',24,'#ffffff',1,PAL.o);ctext('Throw at the nails',34,'#ffffff',1,PAL.o)}
  if(mode==='pause'){box(26,46,108,50);ctext('Coffee break',54,'#ffffff');ctext('Jump: carry on',68,PAL.T);ctext('Throw: quit',80,PAL.R)}}
 else if(mode==='clear'){world();box(18,30,124,84);ctext(W.i===3?'Belter beaten!':'Lunch time!',38,PAL.y);const s=W.t/60|0;text('Time',28,54,PAL.b);text((s/60|0)+':'+String(s%60).padStart(2,'0')+(W.rec?' best':''),70,54);text('Pins',28,66,PAL.b);text(W.pins,70,66);if(LV[W.i].planks){text('Planks',28,78,PAL.b);text(W.pl.filter(Boolean).length+' of '+LV[W.i].planks,70,78)}if(mt>40&&blink)ctext('Press Jump',98,'#ffffff')}
 else if(mode==='fin'){const t=TH[2];g.drawImage(t.far,-(ft>>3)%160,0);ctext('The end',16,PAL.y,2,PAL.o);ctext('The shop is quiet again.',44,'#ffffff');const n=total();ctext('Planks '+n+' of '+ALL,60,PAL.T);ctext(n===ALL?'Every last board!':'Some are still hidden.',72,PAL.b);for(let c=0;c<20;c++)for(let r=15;r<18;r++)g.drawImage(t.t,r===15?0:8,0,8,8,c*8,r*8,8,8);im(Math.abs(Math.sin(ft*.08))>.3?PEG.up:PEG.idle,72,104-Math.abs(Math.sin(ft*.08))*14);if(mt>90&&blink)ctext('Press Jump',92,'#ffffff')}
 if(wipe&&!window.__nowipe){g.fillStyle=PAL.k;const h=R(wipe/14*72);g.fillRect(0,0,160,h);g.fillRect(0,144-h,160,h)}}

/* ───────── sound: two square voices, a soft bass and noise ───────── */
let ac=null,out=null,mus=null,nz=null,on=store.get('snd')!=='0';
function wake(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();out=ac.createGain();out.gain.value=on?.5:0;out.connect(ac.destination);mus=ac.createGain();mus.gain.value=.34;mus.connect(out);const n=ac.sampleRate/2;nz=ac.createBuffer(1,n,ac.sampleRate);const d=nz.getChannelData(0);let v=0;for(let i=0;i<n;i++){if(i%3===0)v=Math.random()<.5?-1:1;d[i]=v}if(song>=0)nextT=ac.currentTime+.05}if(ac.state==='suspended')ac.resume()}
const f0=m=>440*2**((m-69)/12);
function note(type,fa,fb,d,v,t,to){if(!ac)return;t=t||ac.currentTime;const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(fa,t);if(fb!==fa)o.frequency.exponentialRampToValueAtTime(fb,t+d);a.gain.setValueAtTime(v,t);a.gain.setValueAtTime(v*.8,t+d*.6);a.gain.linearRampToValueAtTime(0,t+d);o.connect(a).connect(to||out);o.start(t);o.stop(t+d+.02)}
function hiss(d,v,fr,t,to){if(!ac)return;t=t||ac.currentTime;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();s.buffer=nz;s.loop=true;f.type='bandpass';f.frequency.value=fr;f.Q.value=.6;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(a).connect(to||out);s.start(t);s.stop(t+d)}
const Q=(f,b,d,v=.2)=>note('square',f,b,d,v),SND={jump(){Q(240,560,.13,.13)},pin(){const t=ac?ac.currentTime:0;note('square',f0(83),f0(83),.05,.12,t);note('square',f0(90),f0(90),.12,.12,t+.05)},plank(){const t=ac?ac.currentTime:0;[67,71,74,79,83].forEach((m,i)=>note('square',f0(m),f0(m),.09,.16,t+i*.06))},glue(){Q(200,800,.28,.16)},crate(){hiss(.16,.5,900)},pop(){Q(420,120,.12,.2);hiss(.08,.25,2400)},throw(){Q(700,380,.07,.1)},bonk(){Q(150,90,.07,.2)},ouch(){Q(330,110,.28,.24)},dead(){const t=ac?ac.currentTime:0;[71,68,64,59,52].forEach((m,i)=>note('square',f0(m),f0(m)*.94,.13,.2,t+i*.11))},lamp(){const t=ac?ac.currentTime:0;[72,79].forEach((m,i)=>note('triangle',f0(m),f0(m),.2,.35,t+i*.1))},spring(){Q(170,900,.22,.18)},bell(){const t=ac?ac.currentTime:0;[0,.28,.56].forEach(q=>{note('triangle',1568,1560,.5,.4,t+q);note('square',2349,2340,.2,.06,t+q)});[67,71,74,79,78,79].forEach((m,i)=>note('square',f0(m),f0(m),.12,.14,t+.85+i*.12))},tick(){Q(900,900,.04,.1)},rev(){note('sawtooth',70,190,.5,.25)},crash(){hiss(.4,.8,260);Q(90,40,.25,.25)},hit(){Q(700,160,.2,.24);hiss(.14,.4,1400)},boss(){note('sawtooth',55,110,.8,.3)}};
/* tunes: 32 steps of melody and bass, two halves */
const _=0,TUNE=[
{b:.135,m:[67,_,71,74,_,71,72,_,69,_,72,76,_,72,71,_,67,_,71,74,_,79,78,74,76,_,72,69,71,_,67,_, 79,_,78,76,_,74,76,_,72,_,74,71,_,67,69,_,79,_,78,76,_,74,76,79,81,_,78,74,79,_,_,_],l:[43,50,47,50,45,52,48,52,43,50,47,50,50,45,43,43,48,52,55,52,43,47,50,47,48,52,45,48,50,42,43,43]},
{b:.15,m:[62,_,62,65,_,62,68,67,65,_,62,_,60,62,_,_,62,_,62,65,_,69,72,70,69,_,65,_,67,64,62,_, 74,_,72,_,70,_,69,65,67,_,69,_,70,67,62,_,74,_,72,_,70,_,69,65,64,_,67,64,62,_,_,_],l:[38,38,50,38,38,45,43,41,38,38,50,38,45,41,43,45,46,46,41,41,43,43,46,46,46,46,41,41,45,45,38,38]},
{b:.165,m:[76,_,_,71,_,_,72,74,72,_,_,69,_,_,_,_,74,_,_,69,_,_,71,72,71,_,67,_,64,_,_,_, 69,_,72,_,76,_,81,_,79,_,76,_,72,_,74,_,76,_,74,72,71,_,68,_,69,_,_,_,_,_,_,_],l:[45,52,57,52,41,48,53,48,50,57,53,45,40,47,52,47,45,52,57,52,48,55,52,48,40,47,44,40,45,52,45,45]},
{b:.115,m:[64,64,_,67,64,_,70,69,64,64,_,67,72,71,67,_,64,64,_,67,64,_,70,69,75,74,71,67,66,_,64,_, 76,_,75,76,_,71,_,67,72,_,71,72,_,67,_,64,76,_,75,76,_,79,_,78,75,_,71,_,64,_,64,_],l:[40,40,52,40,40,40,46,45,40,40,52,40,48,47,43,42,45,45,57,45,40,40,52,40,45,45,57,45,47,47,40,40]},
{b:.17,m:[71,_,74,_,79,_,78,76,74,_,_,71,_,_,72,_,69,_,72,_,76,_,74,72,71,_,_,67,_,_,_,_],l:[43,50,55,50,47,50,48,52,45,52,48,52,43,50,50,43]}];
let song=-1,si=0,nextT=0,held=0;function music(k){song=k;si=0;nextT=ac?ac.currentTime+.08:0}const hush=v=>{held=v;if(!v&&ac)nextT=ac.currentTime+.05};
function seq(){if(!ac||song<0||held)return;const T=TUNE[song];if(nextT<ac.currentTime-.3)nextT=ac.currentTime+.05;while(nextT<ac.currentTime+.14){const n=si%T.m.length,m=T.m[n];if(m){let k=1;while(k<3&&T.m[(n+k)%T.m.length]===0)k++;note('square',f0(m),f0(m),T.b*k*.86,.17,nextT,mus);note('square',f0(m-(n%8<4?5:8)),f0(m-(n%8<4?5:8)),T.b*.6,.05,nextT+T.b*.5,mus)}if(n%2===0){const q=T.l[(n/2)%T.l.length];note('triangle',f0(q),f0(q),T.b*1.7,.5,nextT,mus)}if(n%8===4)hiss(.09,.3,1800,nextT,mus);else if(n%2===0)hiss(.03,.13,6000,nextT,mus);nextT+=T.b;si++}}

/* ───────── controls ───────── */
const K={},tp={l:0,r:0,a:0,b:0},/* a tap quicker than a frame still counts */tq={a:0,b:0},MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'a',KeyW:'a',Space:'a',KeyZ:'a',KeyX:'b',KeyC:'b',ShiftLeft:'b',ShiftRight:'b',Enter:'s',Escape:'s',KeyP:'s'};let sTap=0;
addEventListener('keydown',e=>{const k=MAP[e.code];if(!k||e.metaKey||e.ctrlKey)return;if(document.activeElement&&document.activeElement.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space')&&document.activeElement.matches(':focus-visible'))return;e.preventDefault();wake();K[e.code]=1;if(k in tq&&!e.repeat)tq[k]=1});addEventListener('keyup',e=>{K[e.code]=0});
const clear=()=>{for(const k in K)K[k]=0;for(const k in tp)tp[k]=0;for(const q of['A','B'])$(q).classList.remove('on');lit()};
const pad=$('pad'),[pl,pr]=pad.querySelectorAll('b');const lit=()=>{pl.classList.toggle('on',!!tp.l);pr.classList.toggle('on',!!tp.r)};let pid=null;
const mv=e=>{const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5;tp.l=x<-.05?1:0;tp.r=x>.05?1:0;lit()};
pad.addEventListener('pointerdown',e=>{e.preventDefault();wake();pid=e.pointerId;try{pad.setPointerCapture(pid)}catch(_){}mv(e)});pad.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(e.pointerId===pid){pid=null;tp.l=tp.r=0;lit()}});
for(const[i,k]of[['A','a'],['B','b']]){const b=$(i),off=()=>{tp[k]=0;b.classList.remove('on')};b.addEventListener('pointerdown',e=>{e.preventDefault();wake();try{b.setPointerCapture(e.pointerId)}catch(_){}tp[k]=tq[k]=1;b.classList.add('on')});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,off)}
$('S').onclick=()=>{wake();sTap=3};cv.addEventListener('pointerdown',()=>{wake();if(mode!=='play')sTap=3});
$('snd').onclick=()=>{on=!on;wake();if(out)out.gain.value=on?.5:0;store.set('snd',on?1:0);sl()};const sl=()=>{$('snd').textContent=on?'Sound':'Muted';$('snd').setAttribute('aria-pressed',on)};sl();
$('home').onclick=()=>{if(window.parent!==window&&window.name==='balticshred')parent.postMessage('baltic-home','*');else location.href='./index.html'};
document.addEventListener('visibilitychange',()=>{clear();if(document.hidden){if(mode==='play'){mode='pause';mt=0;hush(1)}if(ac)ac.suspend()}else if(ac)ac.resume()});addEventListener('blur',clear);addEventListener('contextmenu',e=>e.preventDefault());
function input(){const I={l:tp.l,r:tp.r,a:tp.a||tq.a,b:tp.b||tq.b,s:0};tq.a=tq.b=0;for(const c in K)if(K[c])I[MAP[c]]=1;if(sTap){I.s=1;sTap--}const q=navigator.getGamepads?[...navigator.getGamepads()].find(Boolean):null;if(q){const x=q.axes[0]||0,B=i=>q.buttons[i]&&q.buttons[i].pressed;if(x<-.35||B(14))I.l=1;if(x>.35||B(15))I.r=1;if(B(0))I.a=1;if(B(2)||B(1))I.b=1;if(B(9))I.s=1}return I}
/* whole device pixels per game pixel, so every pixel is the same size */
function fit(){const land=innerWidth>innerHeight,d=window.devicePixelRatio||1,w=land?innerWidth-2*Math.min(168,innerWidth*.22)-90:innerWidth-60,h=land?innerHeight-100:innerHeight*.52-60,k=Math.max(1,Math.floor(Math.min(w/SW,h/SH)*d))/d;cv.style.width=SW*k+'px';cv.style.height=SH*k+'px'}addEventListener('resize',fit);fit();
let last=0,acc=0;function loop(t){requestAnimationFrame(loop);const d=Math.min(100,t-last);last=t;acc+=d;let n=0;while(acc>=16.6&&n++<6){acc-=16.667;tick(input())}if(acc<-5)acc=0;if(n)draw();seq()}
music(4);draw();if(!window.__hold)requestAnimationFrame(loop);
window.POCKET={get W(){return W},set W(v){W=v},LV,step,begin,tick,draw,play,go,input,get mode(){return mode},set quiet(v){quiet=v},fx,TH,unlock(){open=3}};
})();
