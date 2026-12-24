/* Baltic Drift: Plywood County, the open world. Loaded with the game, built the first time it is picked. */
window.OpenWorld=X=>{
'use strict';
const{T,scene,cam,S,st,VEH,C,P,birch,matN,Puz,poly,rect,disc,hole,fr,gear,stroke,smooth,at,mul,flat,side,sideZ,grain,U,touch,clamp,lerp,damp,sst,TAU,PI,canvasTex,cars,car,bodyG,emit,sparks,chips,toast,knock,tone,burst,bonus,hurt,wp,key,tp,pad,F1,col,camS,RM,$,exU,voice}=X;
const vhh=()=>X.vh();
const BI=0xf0cf98,WAL=0x8a5430,DK=0x2b2028,TEAL=0x1fb5a5,RED=0xd8402c,YEL=0xf0a92a,GRN=0x6f9a4a,BLU=0x3f78b8,PNK=0xe56a94,GA=0xffa040,GT=0x22ffe0,GP=0xff2f8a,GW=0xffe9c8;
let sd=90210;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0];
const hsh=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);return lerp(lerp(hsh(i,j),hsh(i+1,j),x),lerp(hsh(i,j+1),hsh(i+1,j+1),x),y)*2-1};
const get=k=>{try{return localStorage.getItem('balticdrift.ow.'+k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem('balticdrift.ow.'+k,v)}catch(e){}};
const V=new T.Vector3(),V2=new T.Vector3(),Q=new T.Quaternion(),Q2=new T.Quaternion(),MX=new T.Matrix4(),ZERO=new T.Matrix4().makeScale(0,0,0),UP=new T.Vector3(0,1,0);
const HALF=800,CE=8,G=HALF*2/CE,GN=G+1,RW=8; // world is 1600 m square; roads are 16 m wide
const grp=new T.Group();grp.visible=false;scene.add(grp);

/* ───────── roads: a town grid, a ring road, eight spokes and a climb ───────── */
const nodes=[],edges=[];const nd=(x,z)=>nodes.push({x,z,e:[]})-1;
function edge(a,b,mid=[],n){const A=nodes[a],B=nodes[b],c=new T.CatmullRomCurve3([[A.x,A.z],...mid,[B.x,B.z]].map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal'),L=c.getLength(),k=Math.max(2,Math.round(L/4)),p=c.getSpacedPoints(k).map(q=>[q.x,q.z]);const e={a,b,p,L,st:L/k,i:edges.length,n};edges.push(e);A.e.push(e.i);B.e.push(e.i);return e.i}
const GX=[-180,-60,60,180],grid=GX.map(z=>GX.map(x=>nd(x,z)));
for(let j=0;j<4;j++)for(let i=0;i<4;i++){if(i<3)edge(grid[j][i],grid[j][i+1]);if(j<3)edge(grid[j][i],grid[j+1][i])}
const RA=[560,470,575,500,565,480,560,490],ring=RA.map((r,i)=>{const a=i/8*TAU;return nd(Math.cos(a)*r,-Math.sin(a)*r)}); // E, NE, N, NW, W, SW, S, SE
const ringE=ring.map((n,i)=>{const m=ring[(i+1)%8],A=nodes[n],B=nodes[m],w=[26,-30,34,-20,30,-28,24,-22][i];const mx=(A.x+B.x)/2,mz=(A.z+B.z)/2,l=Math.hypot(mx,mz),o=l*1.07+w;const am=Math.atan2(mz,mx);return edge(n,m,[[Math.cos(am)*o,Math.sin(am)*o]])});
edge(grid[1][3],ring[0],[[300,-90],[430,10]]);edge(grid[0][3],ring[1],[[262,-220]]);edge(grid[0][1],ring[2],[[-90,-300],[20,-430]]);edge(grid[0][0],ring[3],[[-240,-290]]);
edge(grid[2][0],ring[4],[[-310,90],[-430,-20]]);edge(grid[3][0],ring[5],[[-280,250]]);edge(grid[3][2],ring[6],[[90,310],[-30,430]]);edge(grid[3][3],ring[7],[[250,270]]);
const PK=[440,-440],peak=nd(PK[0],PK[1]+6),climb=(()=>{const N=nodes[ring[1]],a0=Math.atan2(N.z-PK[1],N.x-PK[0]),r0=Math.hypot(N.x-PK[0],N.z-PK[1]),m=[];for(let i=1;i<20;i++){const t=i/20;m.push([PK[0]+Math.cos(a0+t*TAU*2)*lerp(r0,16,t),PK[1]+Math.sin(a0+t*TAU*2)*lerp(r0,16,t)])}return edge(ring[1],peak,m)})();

/* ───────── land ───────── */
const LAKE=[468,418,84],BOWL=[-440,440,78];
const base=(x,z)=>{const r=Math.hypot(x,z),a=sst(265,430,r);let h=a*(8+12*vn(x/165,z/165)+4.5*vn(x/62+7,z/62));let d=Math.hypot(x-PK[0],z-PK[1]);h=h*(1-.7*Math.exp(-d*d/26000))+84*Math.exp(-d*d/16500);
  d=Math.hypot(x-LAKE[0],z-LAKE[1]);h=lerp(h,-5,1-sst(LAKE[2]*.8,LAKE[2]*1.5,d));d=Math.hypot(x-BOWL[0],z-BOWL[1])/BOWL[2];if(d<1.7)h=lerp(h,6,1-sst(1.05,1.7,d))+(d<1?-15*Math.pow(1-d*d,1.3):0)+3.4*Math.exp(-Math.pow((d-1.02)/.11,2));
  const e=Math.max(Math.abs(x),Math.abs(z));return h+26*sst(700,795,e)};
const hg=new Float32Array(GN*GN),dg=new Float32Array(GN*GN).fill(99);
for(const n of nodes)n.y=base(n.x,n.z);
for(const e of edges){const h=e.p.map(p=>base(p[0],p[1]));h[0]=nodes[e.a].y;h[h.length-1]=nodes[e.b].y;for(let k=0;k<26;k++)for(let i=1;i<h.length-1;i++)h[i]=(h[i-1]+h[i]*1.2+h[i+1])/3.2;e.y=h}
{const rh=new Float32Array(GN*GN);for(const e of edges)for(let q=0;q<e.p.length-1;q++)for(let t=0;t<1;t+=.5){const x=lerp(e.p[q][0],e.p[q+1][0],t),z=lerp(e.p[q][1],e.p[q+1][1],t),y=lerp(e.y[q],e.y[q+1],t),gi=(x+HALF)/CE,gj=(z+HALF)/CE;for(let j=Math.max(0,Math.ceil(gj-5));j<=Math.min(G,gj+5);j++)for(let i=Math.max(0,Math.ceil(gi-5));i<=Math.min(G,gi+5);i++){const d=Math.hypot(i-gi,j-gj)*CE,o=j*GN+i;if(d<dg[o]){dg[o]=d;rh[o]=y}}}
 for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const o=j*GN+i,b=base(i*CE-HALF,j*CE-HALF),d=dg[o];hg[o]=d<99?lerp(rh[o],b,sst(14,38,d)):b}}
/* exact height of the drawn triangles, so wheels touch the ground you see */
function land(x,z){let u=(x+HALF)/CE,v=(z+HALF)/CE;u=clamp(u,0,G-.001);v=clamp(v,0,G-.001);const i=u|0,j=v|0;u-=i;v-=j;const o=j*GN+i,a=hg[o],b=hg[o+1],c=hg[o+GN],d=hg[o+GN+1];return u>v?a+(b-a)*u+(d-b)*v:a+(d-c)*u+(c-a)*v}
/* distance to the middle of the nearest road, on a fine grid shared with the shader */
const RN=1024,RS=HALF*2/RN,rd=new Float32Array(RN*RN).fill(24),rs=new Float32Array(RN*RN);
for(const e of edges){let s=0;for(let q=0;q<e.p.length-1;q++){const[x0,z0]=e.p[q],[x1,z1]=e.p[q+1],dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz,l=Math.sqrt(l2);const i0=Math.max(0,Math.floor((Math.min(x0,x1)-24+HALF)/RS)),i1=Math.min(RN-1,Math.ceil((Math.max(x0,x1)+24+HALF)/RS)),j0=Math.max(0,Math.floor((Math.min(z0,z1)-24+HALF)/RS)),j1=Math.min(RN-1,Math.ceil((Math.max(z0,z1)+24+HALF)/RS));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=(i+.5)*RS-HALF,z=(j+.5)*RS-HALF,t=clamp(((x-x0)*dx+(z-z0)*dz)/l2,0,1),d=Math.hypot(x-x0-dx*t,z-z0-dz*t),o=j*RN+i;if(d<rd[o]){rd[o]=d;rs[o]=s+l*t}}s+=l}}
const roadD=(x,z)=>{const i=clamp((x+HALF)/RS|0,0,RN-1),j=clamp((z+HALF)/RS|0,0,RN-1);return rd[j*RN+i]};

/* ───────── what stands on it ───────── */
const kinds={},obs=[],ob={},OC=32;const okey=(x,z)=>(Math.floor(x/OC)+99)*512+Math.floor(z/OC)+99;
function kind(k,geo,o={}){geo.computeBoundingBox();const b=geo.boundingBox;kinds[k]=Object.assign({k,geo,hx:Math.max(-b.min.x,b.max.x),hz:Math.max(-b.min.z,b.max.z),hy:b.max.y,list:[],near:o.near||(touch?200:270),cap:o.cap||24},o)}
const G2=(ex,f)=>{const b=new Puz(ex);f(b);return b.geo()};
/* town houses and towers: finger-jointed panels with lit windows */
function tower(b,w,d,h,c,tr){b.box(w*.96,h,d*.96,at(0,h/2,0),c,{sc:.08});for(const z of[-1,1])b.add(fr(w,h,Math.max(3,h/5|0),.35),.35,at(0,0,z*d/2),BI,{sc:.1});for(const x of[-1,1])b.add(fr(d,h,Math.max(3,h/5|0),.35),.35,sideZ(x*w/2,0,0),BI,{sc:.1});
  const fl=Math.floor((h-4)/3.4);for(let f=0;f<fl;f++)for(const[W,D,ry]of[[w,d,0],[w,d,PI],[d,w,PI/2],[d,w,-PI/2]]){const n=Math.floor((W-1.6)/2.6);for(let i=0;i<n;i++){const lit=rnd()<.52;b.quad(1.35,1.75,mul(at(0,0,0,ry),at((i-(n-1)/2)*2.6,5+f*3.4,D/2+.2)),lit?pick([GA,GA,GW,GT]):0x1a1420,lit?.62:0)}}
  b.add(rect(w+1.2,d+1.2),.5,flat(0,h+.2,0),tr,{pl:5});b.add(rect(w-2,d-2),.5,flat(0,h+.7,0),BI,{pl:5});for(const z of[-1,1])b.box(w*.8,.25,.3,at(0,3.5,z*(d/2+.32)),tr,{g:1.3});b.box(w*.7,2.4,.2,at(0,1.6,d/2+.25),0x1a1420);for(const x of[-1,1])b.box(d*.7,.25,.3,at(x*(w/2+.32),3.5,0,PI/2),tr,{g:1.3})}
kind('tA',G2(1,b=>{tower(b,17,17,46,TEAL,TEAL);b.add(gear(5,4.2,16),.6,at(0,52,0),YEL);b.box(.8,5,.8,at(0,48,0),WAL)}),{cap:9,near:330});
kind('tB',G2(1,b=>{tower(b,22,16,31,RED,GP);for(let i=0;i<5;i++)b.add(disc(2.6,12),.5,flat(5,32+i*.9,0),i%2?BI:WAL);b.add(disc(2.2,12),.4,flat(5,36.6,0),RED)}),{cap:9,near:300});
kind('tC',G2(1,b=>{tower(b,15,20,22,BLU,GA);b.box(9,3,8,at(0,24,0),BI)}),{cap:12,near:280});
kind('row',G2(1,b=>{for(let i=0;i<3;i++){const x=(i-1)*7.4,h=[8,10,8.6][i],c=[TEAL,YEL,PNK][i];b.box(7,h,11,at(x,h/2,0),c,{sc:.1});b.add(fr(7.2,h,3,.3),.3,at(x,0,5.6),BI);b.add(fr(7.2,h,3,.3),.3,at(x,0,-5.6),BI);for(const s of[-1,1])b.add(rect(12.6,5),.35,mul(at(x+s*1.9,h+1.5,0,PI/2),at(0,0,0,0,s*-.72)),WAL);for(const z of[1,-1]){b.box(1.5,2.6,.2,at(x-1.8,1.3,z*5.85),DK);b.quad(1.7,1.9,at(x+1.4,2.4,z*5.8,z>0?0:PI),GA,.75);b.quad(1.5,1.7,at(x-1.6,h-2.4,z*5.8,z>0?0:PI),pick([GA,GW]),.6);b.quad(1.5,1.7,at(x+1.6,h-2.4,z*5.8,z>0?0:PI),GA,.35)}}}),{cap:18});
kind('gas',G2(1,b=>{b.add(rect(17,11),.8,flat(0,6.4,0),BI,{pl:7});b.box(17.2,.3,11.2,at(0,5.9,0),GT,{g:1.2});for(const x of[-6,6])for(const z of[-3.4,3.4])b.box(.7,6,.7,at(x,3,z),WAL);for(const x of[-3,3]){b.box(1.2,2.2,.9,at(x,1.1,0),RED);b.quad(.8,.6,at(x,1.7,.47),GT,1.4)}b.box(9,4,5,at(0,2,-10),TEAL);b.quad(7,2,at(0,2.2,-7.4),GA,.8)}),{cap:5});
/* the lumber yard */
const yardTex=canvasTex(1024,192,(g,w,h)=>{g.fillStyle='#7a1f12';g.fillRect(0,0,w,h);g.strokeStyle='#f3d9aa';g.lineWidth=10;g.strokeRect(12,12,w-24,h-24);g.fillStyle='#fff0d0';g.font='800 96px '+getComputedStyle(document.documentElement).getPropertyValue('--f');g.textAlign='center';g.textBaseline='middle';let t='BARNEY & CAREY LUMBER';const m=g.measureText(t).width;if(m>w-80)g.font=g.font.replace('96px',(96*(w-80)/m|0)+'px');g.fillText(t,w/2,h/2+6)});
kind('mill',G2(1,b=>{b.box(56,13,26,at(0,6.5,0),0x9a4a30,{sc:.06});for(const z of[-1,1])b.add(fr(56.4,13,6,.5),.4,at(0,0,z*13.2),BI,{sc:.08});for(const x of[-1,1])b.add(fr(26.4,13,6,.5),.4,sideZ(x*28.2,0,0),BI,{sc:.08});for(let i=0;i<7;i++){const x=-24+i*8;b.add(poly([[-4,0],[4,0],[4,1],[-4,5]]),26,at(x,13,0),i%2?BI:WAL,{pl:20});b.quad(3.4,24,mul(at(x-3.95,15.2,0,-PI/2),at(0,0,0,0,0,PI/2)),GA,.5)}
  for(const x of[-18,0,18]){b.box(9,8,.4,at(x,4,13.5),0x1a1420);b.quad(8.4,.35,at(x,8.4,13.75),GT,2);for(let i=0;i<4;i++)b.box(8,.12,.5,at(x,1.4+i*1.8,13.6),TEAL)}b.box(2.6,24,2.6,at(24,12,-9),0x9a4a30);b.box(3.2,1,3.2,at(24,24.4,-9),BI)}),{cap:1,near:900});
/* the old game's giant tools become landmarks and warehouses */
for(const[k,s]of[['stack',1],['rack',1],['saw',1.5],['band',1.7],['drill',1.7],['clamp',1.5],['pencils',1.6],['glue',1.6],['cnc',1.4],['house',1.25],['bench',1.2],['plane',1.4],['bits',1.5],['carcass',1.2],['horses',1],['cart',1]]){const g=X.pools[k].m.geometry.clone();g.scale(s,s,s);kind(k,g,{cap:touch?7:10,near:touch?190:250})}
/* slot-together trees */
const tree=(b,c,c2,h)=>{const pr=[[-.35,0],[.35,0],[.3,h*.16],[h*.3,h*.16],[h*.17,h*.4],[h*.24,h*.4],[h*.12,h*.66],[h*.17,h*.66],[0,h],[-h*.17,h*.66],[-h*.12,h*.66],[-h*.24,h*.4],[-h*.17,h*.4],[-h*.3,h*.16],[-.3,h*.16]];b.add(poly(pr),.3,at(),c,{pl:3});b.add(poly(pr),.3,at(0,0,0,PI/2),c2,{pl:3})};
kind('pine',G2(.5,b=>tree(b,GRN,0x86b45c,9)),{cap:touch?260:420,near:touch?250:330,solid:.55,small:1});
kind('oak',G2(.5,b=>{for(const r of[0,PI/2]){b.add(poly([[-.4,0],[.4,0],[.3,4],[-.3,4]]),.3,at(0,0,0,r),WAL);b.add(smooth([[-3,4],[-3.4,6.4],[-1.8,8.6],[1.6,8.8],[3.5,6.6],[2.8,4],[0,3.2]],18),.3,at(0,0,0,r),r?0xd98a3a:0xc86a30,{pl:3})}}),{cap:touch?110:170,near:touch?230:300,solid:.6,small:1});
kind('lamp',X.pools.lamp.m.geometry.clone(),{cap:touch?70:110,near:touch?230:300,small:1,smash:60,r:.5});
kind('rail',X.pools.rail.m.geometry.clone(),{cap:touch?110:170,near:touch?150:200,small:1,smash:25,r:1.4});
kind('crate',G2(.3,b=>{for(const z of[-.75,.75])b.add(fr(1.6,1.6,2,.14),.12,at(0,0,z),BI);for(const x of[-.75,.75])b.add(fr(1.6,1.6,2,.14),.12,sideZ(x,0,0),WAL);b.add(rect(1.6,1.6),.12,flat(0,1.55,0),YEL)}),{cap:140,near:touch?140:180,small:1,smash:50,r:1});
kind('cone',G2(.3,b=>{[.55,.42,.32,.22,.12].forEach((r,i)=>b.add(disc(r,10),.22,flat(0,.1+i*.24,0),i%2?BI:RED,{pl:3}))}),{cap:120,near:touch?120:160,small:1,smash:20,r:.6});
/* ramps you can drive up */
const RL=15,RWD=9,RH=4;kind('ramp',G2(.8,b=>{const pr=[];for(let i=0;i<=10;i++){const t=i/10;pr.push([t*RL-RL/2,t*t*RH])}pr.push([RL/2,0]);for(const x of[-RWD/2+.2,-RWD/6,RWD/6,RWD/2-.2])b.add(poly(pr),.4,side(x,0,0),x<0?RED:TEAL,{sc:.14});for(let i=0;i<10;i++){const a=[i/10,(i/10)**2],c=[(i+1)/10,((i+1)/10)**2],l=Math.hypot(RL/10,(c[1]-a[1])*RH);b.box(RWD,.16,l+.05,mul(at(0,(a[1]+c[1])/2*RH-.06,-((a[0]+c[0])/2*RL-RL/2)),at(0,0,0,0,Math.atan2((c[1]-a[1])*RH,RL/10))),i%2?BI:YEL,{pl:3})}for(const s of[-1,1])b.box(.25,.25,.4,at(s*4.2,RH+.1,-RL/2),GP,{g:2.4});b.box(RWD,.2,.2,at(0,RH-.2,-RL/2-.1),GP,{g:2.2})}),{cap:20,near:420,small:1});
const ramps=[];
/* level a pad under each ramp so its lip meets the ground */
function pad0(x,z,ry){const y=land(x,z),c=Math.cos(ry),s=Math.sin(ry);for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const o=j*GN+i,dx=i*CE-HALF-x,dz=j*CE-HALF-z;if(dg[o]<13||Math.abs(dx)>50||Math.abs(dz)>50)continue;const f=-dx*s-dz*c,l=Math.abs(dx*c-dz*s),a=Math.max(l-9,-f-20,f-12);hg[o]=lerp(y,hg[o],sst(0,16,a))}}
function place(k,x,z,ry=0,sc=1,o={}){if(k==='ramp')pad0(x,z,ry);const q=kinds[k],y=(o.y??land(x,z))-(q.small?0:.25),e={k,x,y,z,ry,sc,m:at(x,y,z,ry,0,0,sc),on:1};if(k==='rail'||o.tilt){const t=1.6,a=(land(x-Math.sin(ry)*t,z-Math.cos(ry)*t)-land(x+Math.sin(ry)*t,z+Math.cos(ry)*t))/(2*t);e.m=at(x,y,z,ry,Math.atan(a),0,sc)}q.list.push(e);
  if(k==='ramp'){const c=Math.cos(ry),s=Math.sin(ry);Object.assign(e,{c,s,y0:y});ramps.push(e);return e}
  if(q.smash)e.r=q.r;else if(q.solid)e.r=q.solid*sc;else{e.hx=q.hx*sc*.94;e.hz=q.hz*sc*.94;e.c=Math.cos(ry);e.s=Math.sin(ry)}e.top=y+q.hy*sc;e.R=e.r||Math.hypot(e.hx,e.hz);
  for(let i=Math.floor((x-e.R)/OC);i<=Math.floor((x+e.R)/OC);i++)for(let j=Math.floor((z-e.R)/OC);j<=Math.floor((z+e.R)/OC);j++){const h=(i+99)*512+j+99;(ob[h]=ob[h]||[]).push(e)}obs.push(e);return e}
const RALLY=[[-339,339],[-440,440],[-540,500],[-610,360],[-640,200],[-590,40],[-480,-60],[-400,-190],[-350,-350]];
const clearAt=(x,z,r)=>{if(Math.hypot(x,z)>250&&x<0)for(let i=0;i<RALLY.length-1;i++){const[a,b]=RALLY[i],[c,d]=RALLY[i+1],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);if(Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t)<r+8)return false}for(let i=Math.floor((x-r)/OC);i<=Math.floor((x+r)/OC);i++)for(let j=Math.floor((z-r)/OC);j<=Math.floor((z+r)/OC);j++)for(const e of ob[(i+99)*512+j+99]||[])if(Math.hypot(e.x-x,e.z-z)<e.R+r)return false;for(const e of ramps){const dx=x-e.x,dz=z-e.z,f=-dx*e.s-dz*e.c,l=dx*e.c-dz*e.s;if(Math.abs(l)<RWD/2+r+1&&f>-46-r&&f<74+r)return false}return true};
/* downtown */
const blk=(i,j)=>[(i-1)*120,(j-1)*120];
{const[x,z]=blk(1,1);place('ramp',x,z+26,0);place('ramp',x,z-26,PI);place('ramp',x-28,z,-PI/2);for(let i=0;i<4;i++)place('crate',x+22+i%2*2.2,z+(i>>1)*2.2-1,.2*i);place('pencils',x+34,z+34,-.7,.8);place('bits',x-34,z-34,.8,.8)}
{const[x,z]=blk(1,2);place('mill',x,z-10,0);for(let i=0;i<5;i++)place('stack',x-38+i*19,z+30,rr(-.1,.1),.62);place('cart',x+40,z+8,PI/2,.8);place('horses',x-41,z+10,PI/2,.7);for(let i=0;i<10;i++)place('crate',x-20+i*4.4,z+12+(i%3),rr(0,3))}
const DT=[[0,0,'tB','tC','row'],[2,0,'tA','tC','tB'],[0,1,'tC','row','tA'],[2,1,'tB','row','tC'],[0,2,'row','gas','tC'],[2,2,'tC','tA','row'],[1,0,'tA','tB','tA']];
for(const[i,j,...ks]of DT){const[x,z]=blk(i,j);const sp=[[-27,-31,PI],[1,-32,PI],[29,-30,PI],[-28,31,0],[2,32,0],[30,30,0],[-33,0,-PI/2],[33,0,PI/2]];sp.forEach(([a,b,r],q)=>{const k=ks[(q*2+i+j)%ks.length],K=kinds[k],hx=(Math.abs(Math.cos(r))>.5?K.hx:K.hz)+1,hz=(Math.abs(Math.cos(r))>.5?K.hz:K.hx)+1;const X0=clamp(a,-48+hx,48-hx),Z0=clamp(b,-48+hz,48-hz);const R=Math.min(hx,hz)*1.02;for(const e of obs)if(Math.abs(e.x-x-X0)<hx+(Math.abs(e.c)>.5?e.hx:e.hz)-1&&Math.abs(e.z-z-Z0)<hz+(Math.abs(e.c)>.5?e.hz:e.hx)-1&&e.hx)return;place(k,x+X0,z+Z0,r)})}
/* landmark tools out in the hills */
for(const[k,x,z,r,s]of[['band',300,-120,-1.2,1.5],['drill',-330,-150,1,1.5],['plane',-120,-420,.4,1.6],['cnc',330,190,-2.2,1.4],['saw',-300,170,2,1.4],['glue',560,330,-1,1.7],['clamp',130,450,2.8,1.6],['pencils',-560,-330,.8,1.8],['bench',-230,-560,.3,1.6],['house',610,-120,-1.4,1.8],['carcass',-620,130,1.5,1.5],['bits',260,600,2.6,1.7],['rack',-150,610,3,1.4],['horses',640,150,-1.6,1.3]]){let q=0,a=x,b=z;while(q++<20&&(roadD(a,b)<Math.min(23.5,17+kinds[k].hx*s)||!clearAt(a,b,kinds[k].hx*s*.8))){a+=rr(-14,14);b+=rr(-14,14)}if(q<20)place(k,a,b,r,s)}
/* jumps: over the ridges, off the peak, into the bowl */
const JP=[[330,-20,0],[-20,-355,1.57],[-350,20,-2.2],[40,365,PI],[-250,-430,.7],[520,-250,2.6],[-560,-60,.1],[250,440,-1.1],[-560,330,-.9],[600,40,3.0],[PK[0]-14,PK[1]+4,.8]];
for(const[x,z,r]of JP){let a=x,b=z,q=0;const pk=x===PK[0]-14;while(!pk&&q++<30&&(roadD(a,b)<20||!clearAt(a,b,10))){a+=rr(-10,10);b+=rr(-10,10)}if(pk||q<30)place('ramp',a,b,r,1,{tilt:0})}
for(let i=0;i<4;i++){const a=i/4*TAU+.4,r=BOWL[2]*1.32;place('ramp',BOWL[0]+Math.cos(a)*r,BOWL[1]+Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a)))}
/* houses along the spokes, lamps, rails on the bends */
for(const e of edges){if(e.i===climb)continue;const town=e.L<130&&Math.abs(nodes[e.a].x)<200;for(let q=6,sg=1;q<e.p.length-6;q+=town?9:12){sg=-sg;const[x,z]=e.p[q],[x1,z1]=e.p[q+1],h=Math.atan2(-(x1-x),-(z1-z)),nx=Math.cos(h)*sg,nz=-Math.sin(h)*sg;if(roadD(x+nx*11,z+nz*11)>10)place('lamp',x+nx*11,z+nz*11,sg>0?h:h+PI)}
  if(!town&&e.i<ringE[0]+99)for(let q=14;q<e.p.length-14;q+=touch?20:15){if(rnd()<.45)continue;const g=pick([-1,1]),[x,z]=e.p[q],[x1,z1]=e.p[q+1],h=Math.atan2(-(x1-x),-(z1-z)),k=rnd()<.42?'row':pick(['stack','cart','house','horses','gas','rack','carcass']),s=k==='row'?1:.75,o=16+kinds[k].hz*s+rr(0,8),a=x+Math.cos(h)*g*o,b=z-Math.sin(h)*g*o;if(kinds[k].list.length<26&&roadD(a,b)>Math.min(23,12+kinds[k].hz*s)&&clearAt(a,b,kinds[k].hx*s*.95)&&Math.abs(land(a+8,b)-land(a-8,b))<7&&Math.hypot(a-LAKE[0],b-LAKE[1])>LAKE[2]*1.5)place(k,a,b,h-g*PI/2,s)}
  for(let q=3;q<e.p.length-3;q++){const a=e.p[q-3],b=e.p[q],c=e.p[q+3],k=Math.atan2((c[0]-b[0])*(b[1]-a[1])-(c[1]-b[1])*(b[0]-a[0]),(c[0]-b[0])*(b[0]-a[0])+(c[1]-b[1])*(b[1]-a[1]));if((Math.abs(k)>.16&&!town)||e.i===climb){const h=Math.atan2(-(c[0]-a[0]),-(c[1]-a[1])),g=k>0?-1:1,x=b[0]+Math.cos(h)*g*9.4,z=b[1]-Math.sin(h)*g*9.4;if(roadD(x,z)>9&&clearAt(x,z,.4))place('rail',x,z,h)}}}
/* woods, crates and cones */
for(let i=0,n=0;i<9000&&n<(touch?2300:2900);i++){const x=rr(-770,770),z=rr(-770,770),r=Math.hypot(x,z);if(r<275||vn(x/95+3,z/95)+.4*vn(x/30,z/30)<rr(-.25,.5)||roadD(x,z)<13||Math.hypot(x-LAKE[0],z-LAKE[1])<LAKE[2]*1.15||Math.hypot(x-BOWL[0],z-BOWL[1])<BOWL[2]*1.45||!clearAt(x,z,1.2))continue;place(vn(x/140,z/140+20)>.12?'oak':'pine',x,z,rr(0,6),rr(.75,1.5));n++}
for(let i=0;i<70;i++){const e=pick(edges),q=4+rnd()*(e.p.length-8)|0;if(!e.p[q+1])continue;const[x,z]=e.p[q],[x1,z1]=e.p[q+1],h=Math.atan2(-(x1-x),-(z1-z)),g=pick([-1,1]),k=rnd()<.5?'crate':'cone';for(let j=0;j<(k==='cone'?5:3);j++){const a=x+Math.cos(h)*g*(9.6+(j%2)*1.8)-Math.sin(h)*j*2,b=z-Math.sin(h)*g*(9.6+(j%2)*1.8)-Math.cos(h)*j*2;if(roadD(a,b)>8.4&&clearAt(a,b,1))place(k,a,b,rr(0,3))}}
/* highest solid thing under a point: land, or a ramp if you are already up on it */
const GR={y:0,r:null};function ground(x,z,y){GR.y=land(x,z);GR.r=null;for(const e of ramps){const dx=x-e.x,dz=z-e.z;if(dx*dx+dz*dz>120)continue;const f=(-dx*e.s-dz*e.c)/RL+.5,l=dx*e.c-dz*e.s;if(f<0||f>1||Math.abs(l)>RWD/2)continue;const h=e.y0+f*f*RH;if(h>GR.y&&h<y+1.1){GR.y=h;GR.r=e}}return GR}

/* golden planks: 40 to find */
const planks=[];{const add=(x,z,up=1.5)=>planks.push({x,z,y:ground(x,z,1e9).y+up});for(const e of ramps){add(e.x-e.s*16,e.z-e.c*16,0);planks[planks.length-1].y=Math.max(planks[planks.length-1].y+1.5,e.y0+RH+2.4)}add(PK[0],PK[1]-16,1.6);add(BOWL[0],BOWL[1],1.6);add(LAKE[0]+4,LAKE[1],1.8);for(const s of[-1,1])add(s*745,s*-745,1.6);let g=0;while(planks.length<40&&g++<4000){const x=rr(-730,730),z=rr(-730,730);if(roadD(x,z)<(planks.length%3?14:0)||!clearAt(x,z,3)||planks.some(p=>Math.hypot(p.x-x,p.z-z)<120))continue;add(x,z)}}
const got=new Set((get('planks')||'').split(',').filter(Boolean).map(Number));

/* ───────── ground: puzzle-cut ply, stepped layers on the slopes, wet stained roads ───────── */
const LN=1024,lc=document.createElement('canvas');lc.width=lc.height=LN;{const g=lc.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,LN,LN);g.globalCompositeOperation='lighter';const sp=(x,z,r,c,a)=>{const u=(x+HALF)/1600*LN,v=(z+HALF)/1600*LN,R=r/1600*LN,q=g.createRadialGradient(u,v,0,u,v,R);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.4,`rgba(${c},${a*.35})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(u-R,v-R,R*2,R*2)};
  for(const e of kinds.lamp.list)sp(e.x-Math.cos(e.ry)*4,e.z+Math.sin(e.ry)*4,17,'255,170,90',.85);for(const[k,c]of[['tA','40,230,210'],['tB','255,60,140'],['tC','255,160,70'],['gas','40,255,225'],['mill','255,150,70'],['row','255,150,70']])for(const e of kinds[k].list)sp(e.x,e.z,Math.max(kinds[k].hx,kinds[k].hz)*2.1,c,.5);for(const e of ramps)sp(e.x-e.s*7,e.z-e.c*7,14,'255,60,150',.6);sp(PK[0],PK[1],40,'60,255,220',.5)}
const lT=new T.CanvasTexture(lc);lT.flipY=false;
const toH=v=>{const f=new Float32Array(1),i=new Int32Array(f.buffer);f[0]=v;const x=i[0],s=x>>16&0x8000,m=x>>12&0x7ff,e=x>>23&255;if(e<103)return s;if(e>142)return s|0x7bff;if(e<113)return s|((m|0x800)>>114-e)+((m|0x800)>>113-e&1);return(s|e-112<<10|m>>1)+(m&1)};
const F1a=new Float32Array(1),I1=new Int32Array(F1a.buffer);const h16=v=>{F1a[0]=v;const x=I1[0],s=x>>16&0x8000,e=(x>>23&255)-112;return e<=0?s:s|e<<10|x>>13&0x3ff};
const rT=(()=>{const a=new Uint16Array(RN*RN*4);for(let o=0;o<RN*RN;o++){const p=rs[o]/8*TAU;a[o*4]=h16(rd[o]);a[o*4+1]=h16(Math.cos(p));a[o*4+2]=h16(Math.sin(p));a[o*4+3]=0}
  for(const n of nodes)if(n.e.length>1){const R=20/RS,cx=(n.x+HALF)/RS,cz=(n.z+HALF)/RS;for(let j=Math.max(0,cz-R|0);j<Math.min(RN,cz+R);j++)for(let i=Math.max(0,cx-R|0);i<Math.min(RN,cx+R);i++){const d=Math.hypot(i+.5-cx,j+.5-cz)*RS;a[(j*RN+i)*4+3]=h16(1-sst(9,13,d))}}
  const t=new T.DataTexture(a,RN,RN,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const matG=new T.MeshStandardMaterial({color:0xffffff,roughness:.6});
matG.onBeforeCompile=s=>{Object.assign(s.uniforms,{tG:{value:grain},tR:{value:rT},tL:{value:lT},uPrev:U.uPrev,uRes:U.uRes,uHor:U.uHor,uT:U.uT});
 s.vertexShader='varying vec3 vP;varying vec3 vN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vN=normal;');
 s.fragmentShader=`uniform sampler2D tG,tR,tL,uPrev;uniform vec2 uRes;uniform float uHor,uT;varying vec3 vP,vN;float wet,rdm;
 float seam(vec2 p,float per){float d=mod(p.y+per*.5,per)-per*.5;float cx=mod(p.x+per*.22,per*.44)-per*.22;float sg=step(.5,fract(floor((p.x+per*.22)/(per*.44))*.5+.1))*2.-1.;float c=length(vec2(cx,d*sg-per*.0525))-per*.0575;float r=min(d*sg,c);return abs(r);}
 `+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 w=vP.xz;vec4 R=texture2D(tR,w/1600.+.5);float d=R.r,fw=fwidth(w.x)+fwidth(w.y),slope=1.-normalize(vN).y;
 float inside=step(abs(w.x),799.)*step(abs(w.y),799.);
 rdm=1.-smoothstep(7.95-fw*.3,8.05+fw*.3,d);float walk=(1.-smoothstep(10.9,11.1+fw*.3,d))*(1.-rdm);
 vec3 g1=texture2D(tG,w*.021).rgb,g2=texture2D(tG,w.yx*vec2(.09,.13)).rgb;float pud=texture2D(tG,w*.0113).b;
 float town=1.-smoothstep(225.,262.,max(abs(w.x),abs(w.y)));
 /* plywood sheets on the flat, dyed by country */
 float zo=texture2D(tG,w*.0011).b;vec3 dye=mix(vec3(.11,.19,.055),vec3(.30,.15,.045),smoothstep(.35,.62,zo));dye=mix(dye,vec3(.20,.12,.075),town);
 vec3 fl=dye*mix(.62,1.12,g2.r*g2.r)*mix(.65,1.,g2.g);
 float sm=(1.-smoothstep(.05,.10+fw*.6,min(seam(w,20.),seam(w.yx+7.,20.))))/(1.+fw*2.5);fl=mix(fl,vec3(.07,.04,.02),sm*.85);
 /* every 1.5 m of height is a new layer; steep ground shows the edges */
 float ly=vP.y/1.5,lw=fwidth(ly),ed=abs(fract(ly)-.5);float plies=smoothstep(.5-min(lw,.45),.5,ed+.02);fl=mix(fl,fl*.45,plies*(1.-smoothstep(.3,1.2,lw))*(1.-town));
 float st=smoothstep(.5-lw*2.,.5+lw*2.,abs(fract(ly*2.5)*2.-1.));vec3 edg=mix(vec3(.22,.10,.04),vec3(.56,.33,.14),mix(st,.55,smoothstep(.15,.5,lw)));fl=mix(fl,edg,smoothstep(.07,.16,slope));
 fl=mix(fl,vec3(.42,.28,.13),smoothstep(.62,.84,pud)*.5*(1.-town));
 vec3 wk=vec3(.42,.29,.16)*g2.r*mix(.7,1.,step(.06,fract(d*.5+.1)));wk=mix(wk,vec3(.12,.06,.03),(1.-smoothstep(.02,.05+fw,abs(d-8.1))));fl=mix(fl,wk,walk*mix(.75,1.,town));
 vec3 road=mix(vec3(.020,.015,.019),vec3(.082,.050,.040),g1.r*g1.r)*(.8+.4*g2.b);float ph=atan(R.b,R.g)*.15915;float mk=1.-R.a;
 float ln=(1.-smoothstep(.07,.07+fw,abs(d-.22)))*mk;road=mix(road,vec3(.95,.45,.06),ln);float dash=smoothstep(.0,.04,ph)*(1.-smoothstep(.36,.4,ph));road=mix(road,vec3(.82,.62,.36),(1.-smoothstep(.07,.07+fw,abs(d-3.9)))*dash*mk);road=mix(road,vec3(.82,.62,.36),(1.-smoothstep(.08,.08+fw,abs(d-7.4)))*mk);
 float zb=step(.5,fract(d*.5))*smoothstep(.55,.6,R.a)*(1.-smoothstep(.94,.99,R.a))*town;road=mix(road,vec3(.80,.62,.38),zb*.8);
 diffuseColor.rgb=mix(fl,road,rdm);
 float lk=1.-smoothstep(${(LAKE[2]*.93).toFixed(1)},${(LAKE[2]*.95).toFixed(1)},distance(w,vec2(${LAKE[0]}.,${LAKE[1]}.))+(pud-.5)*14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.27,.03)*(.5+.8*pud),lk);
 wet=mix(.0,smoothstep(.3,.68,pud)*.75+.25,rdm);wet=max(wet,lk*.9);`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.72,.22,wet);')
 .replace('#include <emissivemap_fragment>',`
 vec3 L=texture2D(tL,w/1600.+.5).rgb;L*=L;totalEmissiveRadiance+=diffuseColor.rgb*(L*2.3+vec3(.30,.20,.17))+vec3(1.,.36,.03)*lk*.10;
 vec2 su=gl_FragCoord.xy/uRes;float up=2.*uHor-su.y;float rip=(g1.r-.85)*.12+(pud-.5)*.03;
 vec3 rf=vec3(0.);for(int i=0;i<4;i++){float k=float(i);vec2 q=vec2(su.x+rip*.35,up+rip+k*.02*(1.4-wet));rf+=min(texture2D(uPrev,clamp(q,.002,.998)).rgb,vec3(3.));}rf*=.25;
 float nv=clamp(dot(normalize(vViewPosition),normalize(vNormal)),0.,1.);float frs=.08+.9*pow(1.-nv,3.);
 totalEmissiveRadiance+=rf*frs*wet*max(rdm,lk)*smoothstep(1.35,.9,up);`)};
{const TN=8,n=G/TN;for(let b=0;b<TN;b++)for(let a=0;a<TN;a++){const w=n+1,p=new Float32Array(w*w*3),no=new Float32Array(w*w*3),id=[];for(let j=0;j<w;j++)for(let i=0;i<w;i++){const gi=a*n+i,gj=b*n+j,o=(j*w+i)*3,h=(x,y)=>hg[clamp(y,0,G)*GN+clamp(x,0,G)];p[o]=gi*CE-HALF;p[o+1]=h(gi,gj);p[o+2]=gj*CE-HALF;V.set(h(gi-1,gj)-h(gi+1,gj),2*CE,h(gi,gj-1)-h(gi,gj+1)).normalize();no[o]=V.x;no[o+1]=V.y;no[o+2]=V.z;if(i<n&&j<n){const q=j*w+i;id.push(q,q+w+1,q+1,q,q+w,q+w+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setIndex(id);g.computeBoundingSphere();grp.add(new T.Mesh(g,matG))}}
/* a tape measure runs round the edge of the bench */
{const b=new Puz(0);for(let i=0;i<4;i++)for(let j=0;j<16;j++){const a=i*PI/2,x=(j-7.5)*100,y=26;b.box(100,5,.8,mul(at(0,0,0,a),at(x,y+land(...(i%2?[790*(i===1?1:-1),0]:[x,0]))*0+1.5,-786)),j%2?YEL:0xf6c04a,{sc:.02});for(let q=0;q<10;q++)b.box(.7,q===0?4.6:q===5?3.2:2,.2,mul(at(0,0,0,a),at(x-45+q*10,y+3,-785.4)),DK);b.box(100,.3,.3,mul(at(0,0,0,a),at(x,y+4.3,-785.4)),GP,{g:1.6})}const m=new T.Mesh(b.geo(),matN);m.frustumCulled=false;grp.add(m)}

/* ───────── drawing: full puzzles close by, plain blocks far off ───────── */
let total=0;for(const k in kinds){const q=kinds[k];q.im=new T.InstancedMesh(q.geo,matN,Math.min(q.cap,q.list.length)||1);q.im.frustumCulled=false;q.im.count=0;grp.add(q.im);total+=q.list.length}
const farB=G2(0,b=>{b.box(1,1,1,at(0,.5,0),BI,{sc:.1});for(const r of[0,PI/2,PI,-PI/2])for(let i=0;i<3;i++)for(let j=0;j<4;j++)if((i*3+j*5)%4)b.quad(.12,.09,mul(at(0,0,0,r),at((i-1)*.28,.2+j*.2,.51)),GA,.5)}),farI=new T.InstancedMesh(farB,matN,260);farI.frustumCulled=false;grp.add(farI);
let lx=1e9,lz=0;function lod(x,z,force){if(!force&&Math.hypot(x-lx,z-lz)<14)return;lx=x;lz=z;let f=0;for(const k in kinds){const q=kinds[k];let n=0;const c=[];for(const e of q.list){if(!e.on)continue;const d=Math.hypot(e.x-x,e.z-z);if(d<q.near)c.push([d,e]);else if(!q.small&&d<900&&f<260){MX.compose(V.set(e.x,e.y,e.z),Q.setFromAxisAngle(UP,e.ry),V2.set(q.hx*2*e.sc,q.hy*e.sc,q.hz*2*e.sc));farI.setMatrixAt(f++,MX)}}
    if(c.length>q.im.instanceMatrix.count)c.sort((a,b)=>a[0]-b[0]);for(const[,e]of c){if(n>=q.im.instanceMatrix.count){if(!q.small&&f<260){MX.compose(V.set(e.x,e.y,e.z),Q.setFromAxisAngle(UP,e.ry),V2.set(q.hx*2*e.sc,q.hy*e.sc,q.hz*2*e.sc));farI.setMatrixAt(f++,MX)}continue}q.im.setMatrixAt(n++,e.m)}q.im.count=n;q.im.instanceMatrix.needsUpdate=true}farI.count=f;farI.instanceMatrix.needsUpdate=true}
{const m=new T.Mesh(new T.PlaneGeometry(46,8.6),new T.MeshBasicMaterial({map:yardTex}));const e=kinds.mill.list[0];for(const s of[1,-1]){const q=m.clone();q.position.set(e.x,e.y+22,e.z+s*13.8);if(s<0)q.rotation.y=PI;grp.add(q)}m.material.color.setScalar(.95)}
const plankI=new T.InstancedMesh(G2(0,b=>{for(let i=0;i<3;i++)b.box(1.9,.5,.16,at((i-1)*.1,i*.56-.56,0),[YEL,0xffd070,YEL][i],{g:.75,pl:3});b.box(.16,1.7,.24,at(0,0,0),GA,{g:1.4})}),matN,40);plankI.frustumCulled=false;grp.add(plankI);

/* ───────── time trials: drive into a teal ring to start one ───────── */
const path=(...n)=>{const o=[];for(let i=0;i<n.length-1;i++){const e=edges.find(e=>(e.a===n[i]&&e.b===n[i+1])||(e.b===n[i]&&e.a===n[i+1]));const p=e.a===n[i]?e.p:[...e.p].reverse();o.push(...(i?p.slice(1):p))}return o},gatesOf=(p,s)=>{const o=[];for(let i=s;i<p.length-s*.4;i+=s)o.push(p[i]);o.push(p[p.length-1]);return o};
const g_=grid,R_=ring;const EV=[
 {n:'Ring Road Lap',g:74,p:path(R_[6],R_[7],R_[0],R_[1],R_[2],R_[3],R_[4],R_[5],R_[6]),s:44},
 {n:'Downtown Dash',g:41,p:path(g_[3][1],g_[2][1],g_[2][2],g_[1][2],g_[1][3],g_[0][3],g_[0][2],g_[0][1],g_[1][1],g_[1][0],g_[2][0],g_[3][0],g_[3][1]),s:15},
 {n:'Summit Climb',g:32,p:path(R_[1],peak),s:20},
 {n:'Coast to Coast',g:34,p:path(R_[4],g_[2][0],g_[2][1],g_[1][1],g_[1][2],g_[1][3],R_[0]),s:32},
 {n:'Sawdust Rally',g:44,p:RALLY,s:1}];
for(const e of EV){e.c=e.s===1?e.p.slice(1):gatesOf(e.p,e.s);e.x=e.p[0][0];e.z=e.p[0][1];const q=e.p[Math.min(2,e.p.length-1)];e.h=Math.atan2(-(q[0]-e.x),-(q[1]-e.z));/* the start ring stands a little way up the road */const o=e.s===1?26:18;e.x-=Math.sin(e.h)*-0;e.best=+(get('t.'+e.n)||0)}
{const seen=[];for(const e of EV){while(seen.some(q=>Math.hypot(q.x-e.x,q.z-e.z)<30)){e.x-=Math.sin(e.h)*24;e.z-=Math.cos(e.h)*24}seen.push(e)}}
const hoop=(c,g)=>G2(0,b=>{const o=[],n=[];for(let i=0;i<=18;i++){const a=PI-i/18*PI;o.push([Math.cos(a)*9.4,Math.sin(a)*8.4]);n.unshift([Math.cos(a)*8.5,Math.sin(a)*7.5])}b.add(poly([...o,...n]),.7,at(),BI,{pl:5});b.add(poly([...o.map(p=>[p[0]*.985,p[1]*.985]),...n.map(p=>[p[0]*1.03,p[1]*1.03])]),.86,at(),c,{g});for(const x of[-9,9])b.box(1.6,.5,1.8,at(x,.2,0),WAL)});
const hS=EV.map(()=>{const m=new T.Mesh(hoop(GT,1.9),matN);grp.add(m);return m}),hC=[0,1].map(i=>{const m=new T.Mesh(hoop(i?GP:GA,i?.7:2.4),matN);grp.add(m);m.visible=false;return m});
const beam=new T.Mesh(new T.CylinderGeometry(1.4,1.4,160,12,1,true),new T.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));beam.visible=false;grp.add(beam);
let ev=null,ei=0,et=0;const setHoop=(m,x,z,h)=>{m.position.set(x,land(x,z)-.2,z);m.rotation.y=h;m.visible=true};
function gates(){if(!ev){hC[0].visible=hC[1].visible=beam.visible=false;EV.forEach((e,i)=>setHoop(hS[i],e.x,e.z,e.h));return}hS.forEach(m=>m.visible=false);for(const i of[0,1]){const c=ev.c[ei+i],p=ev.c[ei+i-1]||[ev.x,ev.z];if(c)setHoop(hC[i],c[0],c[1],Math.atan2(-(c[0]-p[0]),-(c[1]-p[1])));else hC[i].visible=false}const c=ev.c[ei];beam.position.set(c[0],land(c[0],c[1])+78,c[1]);beam.visible=true}
/* speed traps on the long roads */
const TRP=[[ringE[1],.5],[ringE[4],.5],[ringE[6],.45],[ringE[7],.55]].map(([i,f],k)=>{const e=edges[i],q=e.p.length*f|0,a=e.p[q],b=e.p[q+1];return{x:a[0],z:a[1],h:Math.atan2(-(b[0]-a[0]),-(b[1]-a[1])),best:+(get('s.'+k)||0),k,cd:0}});
{const g=G2(0,b=>{for(const s of[-1,1])b.box(.7,9,.7,at(s*9.6,4.5,0),WAL);b.box(20,2.6,.5,at(0,9.4,0),0x1a1420);b.box(20,.2,.6,at(0,8,0),RED,{g:2.6});b.box(20,.2,.6,at(0,10.8,0),RED,{g:2.6});for(let i=0;i<7;i++)b.quad(1.6,1.4,at(-7.2+i*2.4,9.4,.28),i%2?GA:RED,1.6);for(let i=0;i<7;i++)b.quad(1.6,1.4,at(-7.2+i*2.4,9.4,-.28,PI),i%2?GA:RED,1.6)});for(const t of TRP){const m=new T.Mesh(g,matN);m.position.set(t.x,land(t.x,t.z),t.z);m.rotation.y=t.h;grp.add(m)}}
const ZONES=[['Mount Plywood',PK[0],PK[1],95],['Glue Lake',LAKE[0],LAKE[1],110],['Sawdust Bowl',BOWL[0],BOWL[1],112],['Barney & Carey Lumber',0,115,52],['Downtown Dowel',0,-20,215],['Pencil Point',-560,-330,110],['Band Saw Heights',300,-120,80]];

/* ───────── traffic on the road network ───────── */
const NT=touch?13:18,traf=[];
const eAt=(e,s,o)=>{const q=clamp(s/e.st,0,e.p.length-1.001),i=q|0,t=q-i,a=e.p[i],b=e.p[i+1];o.x=lerp(a[0],b[0],t);o.z=lerp(a[1],b[1],t);o.h=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));return o},EO={};
function spawn(c,near){for(let k=0;k<24;k++){const e=edges[rnd()*edges.length|0];if(e.i===climb)continue;const s=rr(8,e.L-8);eAt(e,s,EO);const d=Math.hypot(EO.x-S.px,EO.z-S.pz);if(d<(near?45:150)||d>(near?300:360))continue;if(traf.some(q=>q!==c&&q.on&&Math.hypot(q.x-EO.x,q.z-EO.z)<22))continue;Object.assign(c,{on:1,e,s,dir:rnd()<.5?1:-1,v:0,tv:rr(12,19),hit:0,x:EO.x,z:EO.z,nr:0});c.h=EO.h+(c.dir<0?PI:0);return}c.on=0;c.o.visible=false}
function traffic(dt){for(const c of traf){if(!c.on){if(rnd()<dt)spawn(c);continue}const pd=Math.hypot(c.x-S.px,c.z-S.pz);if(pd>430||c.hit>5&&pd>60||c.hit>14){spawn(c);continue}
  if(c.hit){c.hit+=dt;const f=Math.exp(-1.5*dt);c.vx*=f;c.vz*=f;c.w*=Math.exp(-1.8*dt);c.x+=c.vx*dt;c.z+=c.vz*dt;c.h+=c.w*dt;c.hy=Math.max(0,Math.sin(Math.min(1,c.hit*1.8)*PI)*1.1)}
  else{let tv=c.tv;const fx=-Math.sin(c.h),fz=-Math.cos(c.h),ah=(x,z,r)=>{const dx=x-c.x,dz=z-c.z,f=dx*fx+dz*fz;if(f>0&&f<r+16&&Math.abs(dx*fz-dz*fx)<2.6)tv=Math.min(tv,Math.max(0,(f-r)*1.4))};ah(S.px,S.pz,c.L/2+4.5);for(const q of traf)if(q!==c&&q.on)ah(q.x,q.z,(c.L+q.L)/2+2);const rem=c.dir>0?c.e.L-c.s:c.s;if(rem<26)tv=Math.min(tv,9);c.v+=clamp(tv-c.v,-22*dt,7*dt);c.s+=c.v*c.dir*dt;
    if(c.s<0||c.s>c.e.L){const n=c.dir>0?c.e.b:c.e.a,o=nodes[n].e.filter(i=>i!==c.e.i&&i!==climb),e=edges[o.length?o[rnd()*o.length|0]:c.e.i],ex=c.dir>0?c.s-c.e.L:-c.s;c.dir=e.a===n?1:-1;c.s=c.dir>0?ex:e.L-ex;c.e=e}
    eAt(c.e,c.s,EO);const h=EO.h+(c.dir<0?PI:0),tx=EO.x+Math.cos(h)*3.8,tz=EO.z-Math.sin(h)*3.8,k=1-Math.exp(-5*dt);c.x+=(tx-c.x)*k-Math.sin(h)*c.v*dt*(1-k);c.z+=(tz-c.z)*k-Math.cos(h)*c.v*dt*(1-k);let a=((h-c.h+PI)%TAU+TAU)%TAU-PI;c.h+=a*(1-Math.exp(-5*dt));c.hy=0}
  const y=land(c.x,c.z),l=c.L*.4,pt=Math.atan2(land(c.x-Math.sin(c.h)*l,c.z-Math.cos(c.h)*l)-land(c.x+Math.sin(c.h)*l,c.z+Math.cos(c.h)*l),2*l);c.o.position.set(c.x,y+(c.hy||0),c.z);c.o.quaternion.setFromAxisAngle(UP,c.h).multiply(Q2.setFromAxisAngle(V.set(1,0,0),pt));c.o.scale.set(1,1,1);c.b.rotation.set(0,0,c.hit?Math.sin(c.hit*9)*.2*Math.exp(-c.hit*2):0);c.o.visible=pd<330&&V.set(c.x,y+1,c.z).distanceTo(cam.position)>c.L/2+1.2}}

/* ───────── driving anywhere ───────── */
let hd=0,vx=0,vz=0,py=0,vy=0,air=0,jx=0,jz=0,boW=false,zn=-1,nrm=new T.Vector3(0,1,0),stuck=0,safe=[0,0,0],revT=0;
function spawnAt(x,z,h){S.px=x;S.pz=z;hd=h;vx=vz=vy=0;py=ground(x,z,1e9).y;air=0;nrm.set(0,1,0);S.v=0;S.hh=0;safe=[x,z,h]}
function reset(menu){grp.visible=true;for(let i=0;i<NT;i++){const c=traf[i]||(traf[i]=Object.assign({},{o:cars[i].o,b:cars[i].b,L:cars[i].L,w:cars[i].w}));spawn0(c)}
  for(const e of obs)e.on=1;ev=null;zn=-1;const p=(get('pos')||'').split(',').map(Number);if(!menu&&p.length===3&&p.every(isFinite)&&clearAt(p[0],p[1],3))spawnAt(...p);else spawnAt(63.5,-20,0);sd=Date.now()|0;for(const c of traf)spawn(c,1);gates();lod(S.px,S.pz,1);camS.hx=hd;S.hd=hd;map(1)}
const spawn0=c=>{c.on=0;c.o.visible=false};
function hide(){grp.visible=false;for(const c of traf)c.o.visible=false}
function respawn(){let b=1e9,bx=0,bz=0,bh=0;for(const e of edges)for(let i=2;i<e.p.length-2;i+=2){const d=Math.hypot(e.p[i][0]-S.px,e.p[i][1]-S.pz);if(d<b){b=d;bx=e.p[i][0];bz=e.p[i][1];bh=Math.atan2(-(e.p[i+1][0]-bx),-(e.p[i+1][1]-bz))}}spawnAt(bx+Math.cos(bh)*3.8,bz-Math.sin(bh)*3.8,bh);S.hp=100;S.inv=2;S.va=0;st.mode='play';st.t=4;exU.value=1;camS.hx=hd;toast('Glued back together');knock(.6);lod(S.px,S.pz,1)}
function hitObs(dt){const vh=vhh(),r=vh.w+.12,L=Math.max(0,vh.h-r);for(const q of L>.4?[-1,1]:[0]){let cx=S.px-Math.sin(hd)*L*q,cz=S.pz-Math.cos(hd)*L*q;const sx=cx,sz=cz;for(const e of ob[okey(cx,cz)]||[]){if(!e.on||py>e.top-.3||py<e.y-8)continue;let nx,nz,pen;const dx=cx-e.x,dz=cz-e.z;if(e.r){const d=Math.hypot(dx,dz);if(d>e.r+r)continue;
      if(kinds[e.k].smash){const v=Math.hypot(vx,vz);if(v<4)continue;e.on=0;lod(S.px,S.pz,1);const c=kinds[e.k].smash;chips(e.k==='lamp'?10:6,e.x,e.y+1,e.z,vx*.9,5,vz*.9);S.score+=c*S.mul;S.mt=Math.max(S.mt,2);S.nos=Math.min(1,S.nos+.02);vx*=.985;vz*=.985;burst(900,1,.15,.45);knock(.5);S.shake=Math.max(S.shake,.16);S.sm=(S.sm||0)+1;continue}
      nx=dx/(d||1);nz=dz/(d||1);pen=e.r+r-d}
    else{const lx=dx*e.c-dz*e.s,lz=dx*e.s+dz*e.c,qx=clamp(lx,-e.hx,e.hx),qz=clamp(lz,-e.hz,e.hz);let ax=lx-qx,az=lz-qz,d=Math.hypot(ax,az);if(d>r)continue;if(d<1e-4){const px=e.hx-Math.abs(lx),pz=e.hz-Math.abs(lz);if(px<pz){ax=Math.sign(lx)||1;az=0;pen=px+r}else{ax=0;az=Math.sign(lz)||1;pen=pz+r}}else{ax/=d;az/=d;pen=r-d}nx=ax*e.c+az*e.s;nz=-ax*e.s+az*e.c}
    S.px+=nx*pen;S.pz+=nz*pen;cx+=nx*pen;cz+=nz*pen;bump(nx,nz,q,sx,sz)}}
  /* ramp sides and backs are solid */
  for(const e of ramps){const dx=S.px-e.x,dz=S.pz-e.z;if(dx*dx+dz*dz>150)continue;const f=-dx*e.s-dz*e.c,l=dx*e.c-dz*e.s,t=f/RL+.5;if(t<.05||t>1.12||Math.abs(l)>RWD/2+.9)continue;const h=e.y0+Math.min(1,t)*Math.min(1,t)*RH;if(h<py+1||py>h-.2)continue;const ps=RWD/2+.9-Math.abs(l),pb=(1.12-t)*RL;let nx,nz,p;if(ps<pb){const g=Math.sign(l);nx=e.c*g;nz=-e.s*g;p=ps}else{nx=-e.s;nz=-e.c;p=pb}S.px+=nx*p;S.pz+=nz*p;bump(nx,nz,0,S.px,S.pz)}
  const lim=776;for(const a of['px','pz'])if(Math.abs(S[a])>lim){const g=Math.sign(S[a]);S[a]=g*lim;bump(a==='px'?-g:0,a==='pz'?-g:0,0,S.px,S.pz)}}
function bump(nx,nz,q){const vn=vx*nx+vz*nz;if(vn>=0)return;const I=-vn;vx-=nx*vn*1.25;vz-=nz*vn*1.25;/* glance off walls instead of sticking */const fx=-Math.sin(hd),fz=-Math.cos(hd),cr=fx*nz-fz*nx,dt=fx*nx+fz*nz;if(dt<0&&S.v>4)hd+=clamp(cr*-dt*.35,-.12,.12)*(q>=0?1:0);
  if(I>9&&S.inv<=0){sparks(0,26,S.v*.4);hurt(2+I*.42,Math.min(.95,I/38));S.inv=.7;S.dr=0}else if(I>2&&S.scr<=0){S.scr=.12;burst(2600,2,.1,.2);sparks(vhh().w*(Math.random()<.5?-1:1),4,S.v*.5);S.shake=Math.max(S.shake,.1)}}
function sim(dt){const vh=vhh(),menu=st.mode==='menu',play=st.mode==='play';st.t+=dt;if(exU.value>0&&st.mode!=='crash')exU.value=Math.max(0,exU.value-dt*1.5);
  let sx=0,gas=0,brk=0,hb=0,nb=0;if(play){sx=clamp((key.r||tp.r)-(key.l||tp.l),-1,1);brk=key.d||tp.d;gas=touch?(brk?0:1):key.u;hb=key.j||tp.j;nb=key.n||tp.n;const g=pad();if(g){const ax=g.axes[0]||0;if(Math.abs(ax)>.15)sx=ax;const B=i=>g.buttons[i]?g.buttons[i].value:0;gas=Math.max(gas,B(7));brk=Math.max(brk,B(6));hb=hb||B(0)>.5||B(5)>.5;nb=nb||B(2)>.5||B(1)>.5}}
  S.st=damp(S.st,sx,Math.abs(sx)>Math.abs(S.st)?6:10,dt);const fx=-Math.sin(hd),fz=-Math.cos(hd);let f=vx*fx+vz*fz,l=vx*Math.cos(hd)-vz*Math.sin(hd);
  const on=air<=.12,rdd=roadD(S.px,S.pz),off=rdd>11.5,lake=Math.hypot(S.px-LAKE[0],S.pz-LAKE[1])<LAKE[2]*.9&&on;
  if(!S.dr&&hb&&Math.abs(sx)>.2&&f>13){S.dr=1;S.dd=Math.sign(sx);S.drp=0;l-=S.dd*3}
  if(S.dr){if(on)S.drp+=dt;const keep=hb||S.drp<.45||sx*S.dd>.3&&S.drp<1.1;if(!keep||f<9){S.dr=0;if(S.drp>.8&&play){bonus(Math.round(S.drp*160),'Drift '+S.drp.toFixed(1)+'s');f+=3}S.drT=Math.max(S.drT,S.drp)}}
  const bo=play&&nb&&S.nos>.015&&f>3&&!(boW===false&&S.nos<.08);if(bo&&!boW){tone('sine',150,32,.8,.95);burst(1800,.5,.5,.5);S.shake=Math.max(S.shake,.25)}boW=bo;S.bo=damp(S.bo,bo?1:0,bo?7:3.2,dt);S.bk=damp(S.bk,brk||hb?1:0,10,dt);
  if(on&&play){const vm=lerp(vh.vm*.74,vh.vm+2,S.bo)*(off?.66:1)*(lake?.3:1);let a=0;if(brk){revT=f<1?revT+dt:0;if(f>1)a=-42;else if(revT>.12)a=f>-11?-13:0}else{revT=0;if(gas||bo){a=((bo?36:20)*gas+(bo?14:0))*vh.acc;a*=f<vm?1-Math.pow(Math.max(0,f)/vm,2.2):0;if(f<0)a+=18}else a-=Math.sign(f)*Math.min(Math.abs(f)/dt,5)}
    if(f>vm)a-=(f-vm)*(lake?3.4:1.3);if(hb&&!S.dr&&f>0)a-=22;if(S.dr)a-=2.4;a-=f*.012;/* hills pull */a+=(fx*nrm.x+fz*nrm.z)*17;f+=a*dt}
  else if(!play&&!menu){const k=Math.exp(-1.6*dt);f*=k;l*=k}if(menu)f=l=0;
  /* steering: tight when slow, calm when fast */
  const av=Math.abs(f),yr=(av<11?av*.135:lerp(1.5,.62,clamp((av-11)/56,0,1)))*(S.dr?1.42:1)*Math.min(1.15,vh.lat)*(on?1:.35)*Math.sign(f||1),turn=S.dr?S.dd*lerp(.28,1.12,clamp(S.st*S.dd*.5+.5,0,1)):S.st;
  vx=fx*f+Math.cos(hd)*l;vz=fz*f-Math.sin(hd)*l;hd-=turn*yr*dt;{const c=Math.cos(hd),s=Math.sin(hd);f=-vx*s-vz*c;l=vx*c-vz*s;const g=on?(S.dr?1.7:off?5.2:9.5):0;const l0=l;l*=Math.exp(-g*dt);if(on&&!S.dr)f+=Math.sign(f)*Math.abs(l0-l)*.35;vx=-s*f+c*l;vz=-c*f-s*l}
  S.v=Math.abs(f);S.rv=f<-1;S.lat=l;S.px+=vx*dt;S.pz+=vz*dt;if(play){const m=Math.hypot(vx,vz);S.dist+=m*dt;S.top=Math.max(S.top,m);S.score+=m*dt*.35*S.mul*(S.dr?2:1);if(S.mt>0){S.mt-=dt;if(S.mt<=0)S.mul=1}}
  if(bo)S.nos-=.27*dt;else S.nos+=(S.dr?.21:.045)*dt;S.nos=clamp(S.nos,0,1);S.inv-=dt;S.scr-=dt;if(play&&S.hp<100)S.hp=Math.min(100,S.hp+3*dt);
  hitObs(dt);
  /* wheels on the ground, or not */
  const g0=ground(S.px,S.pz,py).y,gv=(g0-S.gy0)/Math.max(dt,1e-4);S.gy0=g0;const ny=py+vy*dt-13*dt*dt;vy-=26*dt;if(ny>g0+.02&&(air>0||vy>gv+4.5||ny>g0+.3)){py=ny;air+=dt;if(air>.1)S.air=air}
  else{if(air>.25&&play){const I=Math.max(0,gv-vy);S.shake=Math.max(S.shake,Math.min(.6,I*.03));burst(220,.8,.2,.7);tone('sine',95,40,.18,.6);for(let q=0;q<14;q++)emit(0,S.px+(Math.random()-.5)*2.4,g0+.1,S.pz+(Math.random()-.5)*3,vx*.5+(Math.random()-.5)*9,1+Math.random()*2,vz*.5+(Math.random()-.5)*9,.7,1,.62,.47,.34);const far=Math.hypot(S.px-jx,S.pz-jz);if(air>.7){S.nos=Math.min(1,S.nos+air*.15);const b=+(get('jump')||0),ft=Math.round(far*3.281);if(ft>b){put('jump',ft);bonus(Math.round(air*400),ft+' ft jump, new record')}else bonus(Math.round(air*400),ft+' ft jump')}}air=0;S.air=0;py=g0;vy=clamp(gv,-30,16)}
  if(air===0||air<dt*1.5){jx=S.px;jz=S.pz}S.hh=Math.max(0,py-land(S.px,S.pz));
  /* attitude from four corners */
  {const a=vh.h*.62,b=vh.w,c=Math.cos(hd),s=Math.sin(hd),h=(u,v)=>ground(S.px-s*u+c*v,S.pz-c*u-s*v,py+.6).y;if(air<=.06){const F=h(a,0),B=h(-a,0),R=h(0,b),L=h(0,-b),pf=clamp((F-B)/(2*a),-.9,.9),rl=clamp((R-L)/(2*b),-.7,.7);V.set(s*pf-c*rl,1,c*pf+s*rl).normalize()}else{const p=clamp(vy/Math.max(16,S.v)*.8,-.5,.5);V.set(s*p,1,c*p).normalize()}nrm.lerp(V,1-Math.exp(-(air>.06?2.2:16)*dt)).normalize()}
  S.yaw=damp(S.yaw,0,9,dt);S.roll=damp(S.roll,clamp(-turn*S.v*.0022-l*.004,-.11,.11)*-1*(S.dr?1.4:1),7,dt);S.pit=damp(S.pit,S.bk*-.035+S.bo*.03,6,dt);S.hd=hd;
  F1.x=S.px;F1.y=py;F1.z=S.pz;F1.h=hd;F1.p=0;F1.c=0;
  /* bodywork meets traffic */
  if(play&&S.hh<2)for(const c of traf){if(!c.on)continue;const dx=c.x-S.px,dz=c.z-S.pz,d2=dx*dx+dz*dz,R=(c.L+vh.h*2)/2+1;if(d2>R*R)continue;const cs=Math.cos(c.h),sn=Math.sin(c.h),lx=-dx*cs+dz*sn,lz=dx*sn+dz*cs,ox=c.w/2+vh.w+.1,oz=c.L/2+vh.h*.75;const ax=Math.abs(lx),az=Math.abs(lz);
    if(ax<ox&&az<oz){let nx,nz,p;if(ox-ax<oz-az){const g=Math.sign(lx)||1;nx=cs*g;nz=-sn*g;p=ox-ax}else{const g=-Math.sign(lz)||1;nx=-sn*g;nz=-cs*g;p=oz-az;if(-dx*nx-dz*nz<0){nx=-nx;nz=-nz}}S.px+=nx*p;S.pz+=nz*p;const cvx=c.hit?c.vx:-Math.sin(c.h)*c.v,cvz=c.hit?c.vz:-Math.cos(c.h)*c.v,rv=(vx-cvx)*nx+(vz-cvz)*nz;if(rv<0){c.vx=cvx+nx*rv*.75;c.vz=cvz+nz*rv*.75;c.w=clamp((lx*lz>0?1:-1)*rv*.12,-5,5);if(-rv>4)c.hit=c.hit||.001;vx-=nx*rv*.55;vz-=nz*rv*.55;if(-rv>10&&S.inv<=0){sparks(0,34,S.v*.6);hurt(2+-rv*.3,Math.min(.9,-rv/40));S.inv=.8}else if(-rv>3){knock(.5);S.shake=Math.max(S.shake,.2)}}}
    else if(!c.hit&&!c.nr&&S.v>24&&d2<R*R*.6&&ax<ox+1.5){c.nr=1;S.near++;S.nos=Math.min(1,S.nos+.15);bonus(250,'Near miss');knock(.45);tone('sine',500,1200,.18,.2)}}
  if(play)play1(dt);traffic(dt);lod(S.px,S.pz);
  if(on&&!menu&&S.v>9&&(S.dr||off||S.bk>.5)){for(const x of[-.9,.9])if(Math.random()<(S.dr?.9:off?.26:.5)){wp(x*vh.w,.15,vh.h-.7,V);const g=off?1:.7;emit(0,V.x,V.y,V.z,vx*.25+(Math.random()-.5)*3,.8+Math.random()*2.4,vz*.25+(Math.random()-.5)*3,.5+Math.random()*.8,1.1*g,.66,.5,.33)}}
  if(bo&&Math.random()<.8){wp(vh.ex[Math.random()<.5?0:1],vh.ex[2],vh.ex[3]+.4,V);emit(1,V.x,V.y,V.z,vx*.5,1,vz*.5,.25,.16,.4,.5,2.4)}}
let ps=0;function play1(dt){
  for(let i=0;i<planks.length;i++){const p=planks[i];if(got.has(i))continue;if(Math.abs(p.x-S.px)<3&&Math.abs(p.z-S.pz)<3&&Math.abs(p.y-py-1)<3.4){got.add(i);put('planks',[...got].join(','));S.nos=1;S.score+=500;S.treats++;toast(got.size===40?'All 40 golden planks!':'Golden plank '+got.size+' of 40');[0,4,7,12].forEach((n,k)=>tone('triangle',620*2**(n/12),620*2**(n/12),.3,.3,k*.08))}}
  if(ev){et+=dt;const c=ev.c[ei],p=ei?ev.c[ei-1]:[ev.x,ev.z];if(Math.hypot(c[0]-S.px,c[1]-S.pz)<10.5){ei++;S.nos=Math.min(1,S.nos+.12);tone('triangle',700+ei*22,900+ei*22,.16,.3);if(ei>=ev.c.length){const t=et,b=ev.best,m=t<=ev.g?'Gold':t<=ev.g*1.25?'Silver':t<=ev.g*1.6?'Bronze':'';if(!b||t<b){ev.best=t;put('t.'+ev.n,t.toFixed(2))}toast(ev.n+' '+t.toFixed(1)+'s'+(m?', '+m:''));S.score+=m==='Gold'?5000:m==='Silver'?3000:1500;S.nos=1;ev.cd=3;[0,5,9,12].forEach((n,k)=>tone('triangle',520*2**(n/12),520*2**(n/12),.4,.35,k*.12));ev=null}gates()}
    else if(et>ev.g*2.6||Math.hypot(c[0]-S.px,c[1]-S.pz)>520){toast(ev.n+' called off');ev.cd=3;ev=null;gates()}}
  else for(const e of EV){const d=Math.hypot(e.x-S.px,e.z-S.pz);e.cd=Math.max(0,(e.cd||0)-dt);if(d<8.4&&!e.cd&&st.t>1.5){ev=e;ei=0;et=0;while(ei<e.c.length-1&&Math.hypot(e.c[ei][0]-S.px,e.c[ei][1]-S.pz)<16)ei++;gates();toast(e.n);tone('square',880,880,.45,.28);S.nos=Math.max(S.nos,.6);break}}
  for(const t of TRP){t.cd-=dt;if(t.cd<=0&&Math.hypot(t.x-S.px,t.z-S.pz)<10){t.cd=4;const v=Math.round(S.v*2.237);const nb=v>t.best;if(nb){t.best=v;put('s.'+t.k,v)}toast('Speed trap '+X.spd(S.v)+(nb?', new best':''));burst(3200,3,.12,.4);S.score+=v*4}}
  if(st.t>2){let z=-1;for(let i=0;i<ZONES.length&&z<0;i++){const q=ZONES[i];if(q[0]==='Downtown Dowel'?Math.max(Math.abs(S.px),Math.abs(S.pz))<q[3]:Math.hypot(q[1]-S.px,q[2]-S.pz)<q[3])z=i}if(z!==zn&&!ev){if(z>=0)toast(ZONES[z][0]);zn=z}}
  /* wedged? turn the hint on; tapping the map puts you back on the road */
  if((key.u||touch)&&!(key.d||tp.d)&&S.v<1.2&&st.t>4){stuck+=dt;if(stuck>2.6){stuck=-6;toast(touch?'Stuck? Hold Brake to back up, or tap the map':'Stuck? S backs up, T puts you on the road')}}else stuck=Math.min(stuck,0)>-.01?0:stuck+dt;
  if((ps+=dt)>3){ps=0;if(air===0&&roadD(S.px,S.pz)<9)put('pos',[S.px.toFixed(1),S.pz.toFixed(1),hd.toFixed(2)].join(','))}}

/* ───────── camera, car placement, map ───────── */
const B1=new T.Vector3(),B2=new T.Vector3(),B3=new T.Vector3();
function placeCar(o=car){B1.set(-Math.sin(hd),0,-Math.cos(hd));B2.copy(nrm);B3.crossVectors(B1,B2).normalize();B1.crossVectors(B2,B3);MX.makeBasis(B3,B2,B1.negate());o.position.set(S.px,py,S.pz);o.quaternion.setFromRotationMatrix(MX);o.scale.set(1,1,1)}
let cy=0,cInit=true;function camera(dt,pt,sp){const vh=vhh(),mv=Math.hypot(vx,vz);let dir=hd;if(mv>6&&!S.rv){const a=Math.atan2(-vx,-vz);let d=((a-hd+PI)%TAU+TAU)%TAU-PI;dir=hd+clamp(d,-.9,.9)*.55}if(S.rv&&mv>3)dir=hd;let q=((dir-camS.hx+PI)%TAU+TAU)%TAU-PI;camS.hx+=q*(1-Math.exp(-(S.dr?3.4:5.2)*dt));
  const D=(pt?8.8:7)+sp*2+vh.cd+S.bo*2.4-S.bk*.5;camS.d=damp(camS.d,D,3.2,dt);const ty=py+(pt?3.3:2.6)+vh.cy+sp*.4;if(st.t<.05||Math.abs(cy-ty)>30)cy=ty;cy=damp(cy,ty,air>.1?4:9,dt);
  let d=camS.d;/* keep walls out of the shot */for(let k=1;k<=4;k++){const r=camS.d*k/4,x=S.px+Math.sin(camS.hx)*r,z=S.pz+Math.cos(camS.hx)*r;let b=false;for(const e of ob[okey(x,z)]||[]){if(!e.on||!e.hx||e.top<cy)continue;const dx=x-e.x,dz=z-e.z;if(Math.abs(dx*e.c-dz*e.s)<e.hx+.5&&Math.abs(dx*e.s+dz*e.c)<e.hz+.5){b=true;break}}if(b){d=Math.max(2.6,camS.d*(k-1)/4);break}}camS.dd=d<(camS.dd||d)?damp(camS.dd||d,d,14,dt):damp(camS.dd||d,d,3,dt);d=camS.dd;
  const x=S.px+Math.sin(camS.hx)*d,z=S.pz+Math.cos(camS.hx)*d,y=Math.max(cy,land(x,z)+1.2);S.shake=Math.max(0,S.shake-dt*1.7);const sh=RM?0:S.shake*S.shake*.9+S.bo*.028;cam.position.set(x+(Math.random()-.5)*sh,y+(Math.random()-.5)*sh+(st.mode==='crash'?S.va:0),z);V2.set(S.px-Math.sin(camS.hx)*8,py+1.1+vh.cy*.5+(ground(S.px-Math.sin(hd)*14,S.pz-Math.cos(hd)*14,py).y-py)*.35,S.pz-Math.cos(camS.hx)*8);cam.up.set(0,1,0);cam.lookAt(V2);cam.rotateZ(S.dr?-S.dd*.03:-S.st*.012*Math.min(1,S.v/30))}
let tiS=0;function show(t,dt){tiS=t;let n=0;for(let i=0;i<planks.length;i++){const p=planks[i];if(got.has(i)||Math.hypot(p.x-S.px,p.z-S.pz)>420)continue;MX.compose(V.set(p.x,p.y+Math.sin(t*2+i)*.15,p.z),Q.setFromAxisAngle(UP,t*2+i),V2.set(1,1,1));plankI.setMatrixAt(n++,MX)}plankI.count=n;plankI.instanceMatrix.needsUpdate=true;beam.rotation.y=t;beam.material.opacity=.16+.08*Math.sin(t*5)}
/* map */
const mc=document.createElement('canvas');mc.id='map';mc.width=mc.height=264;mc.setAttribute('aria-label','Map. Tap to go back to the nearest road');mc.setAttribute('role','button');$('hud').append(mc);const mg=mc.getContext('2d');mc.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(st.mode==='play')respawn()});
const big=document.createElement('canvas');big.width=big.height=1000;{const g=big.getContext('2d'),q=v=>(v+HALF)/1600*1000;g.fillStyle='#4a3a20';g.fillRect(0,0,1000,1000);const im=g.createImageData(200,200);for(let j=0;j<200;j++)for(let i=0;i<200;i++){const h=hg[j*GN+i],s=(h-hg[Math.min(G,j+1)*GN+i]+h-hg[j*GN+Math.min(G,i+1)])*7,o=(j*200+i)*4,l=(Math.floor(h/6)%2?8:0);im.data[o]=clamp(92+h*.8+s+l,20,220);im.data[o+1]=clamp(80+h*.5+s+l,20,200);im.data[o+2]=clamp(42+h*.3+s*.7+l,10,160);im.data[o+3]=255}const t=document.createElement('canvas');t.width=t.height=200;t.getContext('2d').putImageData(im,0,0);g.drawImage(t,0,0,1000,1000);g.fillStyle='#e8902a';g.beginPath();g.arc(q(LAKE[0]),q(LAKE[1]),LAKE[2]*.62,0,7);g.fill();
  g.lineCap=g.lineJoin='round';for(const[w,c]of[[13,'#1b0f0a'],[8.5,'#f3d9aa']]){g.strokeStyle=c;g.lineWidth=w;for(const e of edges){g.beginPath();e.p.forEach((p,i)=>i?g.lineTo(q(p[0]),q(p[1])):g.moveTo(q(p[0]),q(p[1])));g.stroke()}}g.fillStyle='#8c5a3a';for(const k in kinds)if(!kinds[k].small)for(const e of kinds[k].list){g.save();g.translate(q(e.x),q(e.z));g.rotate(-e.ry);g.fillRect(-e.hx*.62,-e.hz*.62,e.hx*1.25,e.hz*1.25);g.restore()}g.fillStyle='#ff4f9a';for(const e of ramps){g.beginPath();g.arc(q(e.x),q(e.z),5,0,7);g.fill()}}
let mt=0;function map(force){if(!force&&++mt%3)return;const W=264,z=1.35*(ev?.8:1),k=1000/1600;mg.save();mg.clearRect(0,0,W,W);mg.beginPath();mg.arc(W/2,W/2,W/2-4,0,TAU);mg.clip();mg.fillStyle='#120a08';mg.fillRect(0,0,W,W);mg.translate(W/2,W*.6);mg.rotate(hd);mg.scale(z,z);mg.translate(-(S.px+HALF)*k,-(S.pz+HALF)*k);mg.drawImage(big,0,0);
  const dot=(x,y,r,c)=>{mg.fillStyle='#1b0f0a';mg.beginPath();mg.arc((x+HALF)*k,(y+HALF)*k,(r+2)/z,0,7);mg.fill();mg.fillStyle=c;mg.beginPath();mg.arc((x+HALF)*k,(y+HALF)*k,r/z,0,7);mg.fill()};planks.forEach((p,i)=>{if(!got.has(i))dot(p.x,p.z,5,'#ffc62e')});for(const t of TRP)dot(t.x,t.z,5,'#ff3b2a');if(!ev)for(const e of EV)dot(e.x,e.z,8,'#22e6d0');else{const c=ev.c[ei];mg.strokeStyle='#ffa040';mg.lineWidth=5/z;mg.beginPath();mg.moveTo((S.px+HALF)*k,(S.pz+HALF)*k);for(let i=ei;i<Math.min(ei+3,ev.c.length);i++)mg.lineTo((ev.c[i][0]+HALF)*k,(ev.c[i][1]+HALF)*k);mg.stroke();dot(c[0],c[1],9,'#ffa040')}mg.restore();
  mg.save();mg.translate(W/2,W*.6);mg.fillStyle='#ff4a2a';mg.strokeStyle='#fff';mg.lineWidth=4;mg.beginPath();mg.moveTo(0,-15);mg.lineTo(11,12);mg.lineTo(0,6);mg.lineTo(-11,12);mg.closePath();mg.fill();mg.stroke();mg.restore();mg.lineWidth=7;mg.strokeStyle='#f0d3a0';mg.beginPath();mg.arc(W/2,W/2,W/2-4,0,TAU);mg.stroke()}
function hud(setT,eS){map();if(ev){setT('p',eS.p,et.toFixed(1)+'s');setT('m',eS.m,'Gate '+(ei+1)+'/'+ev.c.length+', gold '+ev.g+'s')}else{setT('p',eS.p,Math.floor(S.score).toLocaleString());setT('m',eS.m,(S.mul>1?'x'+S.mul+'  ':'')+'Planks '+got.size+' of 40')}}
addEventListener('keydown',e=>{if(e.code==='KeyT'&&grp.visible&&st.mode==='play')respawn()});
return{reset,hide,sim,placeCar,camera,show,hud,respawn,land,ground,get pos(){return[S.px,py,S.pz,hd]},spawnAt,EV,planks,got,edges,nodes,ring,grid,kinds,obs,ramps,traf,TRP,PK,BOWL,LAKE,path,stop(){ev=null;gates()},get ev(){return ev},get ei(){return ei},roadD,setV:(f)=>{vx=-Math.sin(hd)*f;vz=-Math.cos(hd)*f},grp,total}};
