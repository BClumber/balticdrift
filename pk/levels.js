'use strict';
/* tiles: 1 ground, 2 beam, 3 shelf, 4 crate, 5 screws, 6 belt right, 7 belt left. Levels are laid left to right, a segment at a time */
window.PKLEVELS=(()=>{const TS=8,ROWS=18;
function build(fn){const col=[],E=[],CR=[],D=[];let n=0;const at=(x,y)=>(col[x]||(col[x]=new Uint8Array(ROWS))),top=c=>{c=Math.floor(c);const q=col[c];if(!q)return 18;for(let r=0;r<18;r++)if(q[r]===1)return r;return 18},L={
 g(w,h=3){const s=n;for(let i=0;i<w;i++,n++)for(let r=ROWS-h;r<ROWS;r++)at(n)[r]=1;return s},pit(w){const s=n;for(let i=0;i<w;i++)at(n++);return s},
 beam(x,y,w,h=1){for(let i=0;i<w;i++)for(let j=0;j<h;j++)at(x+i)[y+j]=2},shelf(x,y,w){for(let i=0;i<w;i++)at(x+i)[y]=3},screws(x,y,w){for(let i=0;i<w;i++)at(x+i)[y]=5},belt(x,y,w,d){for(let i=0;i<w;i++)at(x+i)[y]=d>0?6:7},
 crate(x,y,c='pins'){const i=CR.push({x,y,c})-1;for(let a=0;a<2;a++)for(let b=0;b<2;b++){at(x+a)[y+b]=4;L.ci[(x+a)+','+(y+b)]=i}},ci:{},
 pins(x,y,k,arc=0){for(let i=0;i<k;i++)E.push({k:'pin',x:(x+i*2)*TS,y:y*TS-5-Math.round(Math.sin(i/(k-1||1)*Math.PI)*arc)})},
 e(k,x,y,o){E.push(Object.assign({k,x:x*TS,y:y*TS},o))},d(k,x,v=0,y){D.push({k,x:x*TS,y:(y??top(x))*TS,v})},
 foe(k,x,y){const h={grit:16,staple:16,brad:19}[k];E.push({k,x:x*TS,y:(y??top(x))*TS-h,vx:-.35})},lamp(x,y){E.push({k:'lamp',x:x*TS,y:(y??top(x))*TS-24})},spring(x,y){E.push({k:'spring',x:x*TS,y:(y??top(x))*TS-14})},bell(x,y){E.push({k:'bell',x:x*TS,y:(y??top(x))*TS-44})},plank(x,y){E.push({k:'plank',x:x*TS,y:y*TS})},
 saw(x,y,o){E.push(Object.assign({k:'saw',x:x*TS,y:y*TS-15,ax:0,ay:0,am:0},o))},plat(x,y,o){E.push(Object.assign({k:'plat',x:x*TS,y:y*TS,w:32,ax:0,ay:0,am:.02},o))},vent(x,o){E.push(Object.assign({k:'vent',x:x*TS,y:top(x)*TS,ph:0},o))}};
 fn(L);return{w:n,col,E,CR,ci:L.ci,decor:D,L,topAt:top}}
const LV=[
{n:'Lumber Yard',th:0,mu:1,hint:'Ring the lunch bell',f(L){let a=L.g(30);L.d('sign',a+8,0);L.d('fence',a+13,0,undefined);L.d('flower',a+5,0);L.d('flower',a+24,1);L.pins(a+13,13,4);L.crate(a+20,9);L.foe('grit',a+27);
 L.pit(3);a=L.g(20);L.d('logs',a+2,1);L.d('flower',a+16,2);L.pins(a-4,11,4,10);L.foe('grit',a+10);L.foe('grit',a+16);
 a=L.g(9,5);L.pins(a+1,11,4);L.d('stump',a+4);a=L.g(20);L.d('horse',a+13);L.crate(a+5,9,'glue');L.crate(a+7,9);L.crate(a+9,9);L.foe('grit',a+17);
 L.pit(4);L.pins(a+20,10,3,8);a=L.g(30);L.d('fence',a+22,3);L.d('flower',a+3,1);L.shelf(a+4,12,6);L.shelf(a+12,9,6);L.pins(a+5,11,2);L.pins(a+13,8,2);L.shelf(a+4,6,5);L.plank(a+5,3.6);L.foe('staple',a+20);L.lamp(a+27);
 L.pit(5);a=L.g(16,4);L.pins(a-6,9,4,10);L.d('barrel',a+3);L.foe('grit',a+9);L.foe('staple',a+13);a=L.g(9,6);L.spring(a+4);a=L.g(16,10);L.d('flower',a+3,2);L.d('flower',a+12,0);L.pins(a+3,7,5);L.e('moth',a+14,4.4);
 a=L.g(12,3);L.plank(a+1,12.8);L.d('logs',a+6);L.pit(4);a=L.g(5,5);L.pit(4);L.pins(a+6,8,2);a=L.g(5,7);L.pit(5);a=L.g(24);L.d('sign',a+1,1);L.pins(a+2,14,3);L.foe('brad',a+10);L.crate(a+5,9,'glue');L.foe('grit',a+20);
 L.shelf(a+11,12,3);L.beam(a+15,9,8);L.plank(a+18,6.6);L.pins(a+15,14,3);L.pit(5);a=L.g(14,4);L.foe('staple',a+9);L.d('stump',a+3);L.pins(a+2,11,5,6);a=L.g(10,7);L.crate(a+4,3);L.d('flower',a+1,2);L.pit(6);L.pins(a+11,7,3,8);
 a=L.g(30);L.d('fence',a+3,4);L.foe('grit',a+9);L.foe('grit',a+12);L.d('barrel',a+17);L.bell(a+20);L.d('logs',a+25)}},
{n:'Mill Pond',th:1,mu:2,hint:'Logs sink. Keep moving',f(L){let a=L.g(18);L.d('reeds',a+3);L.d('fence',a+9,3);L.pins(a+9,13,3);L.pit(6);L.plat(a+19,14.5,{log:1});a=L.g(8);L.foe('grit',a+5);L.d('reeds',a+1);
 L.pit(15);L.plat(a+9.5,14.5,{log:1});L.plat(a+14.5,13.5,{log:1});L.plat(a+19,14.5,{log:1});L.pins(a+10,11,6,6);a=L.g(16,4);L.d('stump',a+4);L.crate(a+7,8,'glue');L.foe('staple',a+12);
 L.pit(5);L.e('moth',a+22,6);a=L.g(7,6);L.pit(6);L.plat(a+8,12,{log:1});a=L.g(12,8);L.pins(a+2,8,4);L.foe('grit',a+9);L.shelf(a+5,6,4);L.plank(a+5.5,3.6);
 L.pit(20);L.plat(a+14,11,{ax:0,ay:14,am:.022});L.plat(a+20,11,{ax:0,ay:18,am:.022,ph:2});L.plat(a+26,12,{log:1});L.pins(a+14.5,6,1);L.pins(a+20.5,5,1);L.pins(a+27,9,2);a=L.g(14);L.lamp(a+2);L.d('reeds',a+6);L.foe('brad',a+10);
 L.pit(5);a=L.g(4);L.pit(5);L.e('moth',a+6,8,{ph:2});a=L.g(4,5);L.pit(5);a=L.g(20,3);L.d('logs',a+4);L.plank(a-2.8,14.4);L.foe('grit',a+8);L.foe('staple',a+13);L.foe('grit',a+17);L.crate(a+10,9);
 L.pit(24);L.plat(a+21,14.5,{log:1});L.plat(a+26,14.5,{log:1});L.plat(a+31,13.5,{log:1});L.plat(a+36,12.5,{log:1});L.plat(a+40.5,13.5,{log:1});L.pins(a+22,11,2);L.pins(a+32,10,2);L.pins(a+37,9,2);L.shelf(a+30,8,5);L.plank(a+31,5.6);
 a=L.g(12,5);L.spring(a+7);L.d('reeds',a+2);a=L.g(10,10);L.pins(a+2,7,3);L.e('moth',a+9,4);a=L.g(28);L.d('fence',a+3,3);L.foe('staple',a+8);L.foe('brad',a+12);L.bell(a+18);L.d('reeds',a+24)}},
{n:'The Sawmill',th:2,mu:3,hint:'Mind the blades',f(L){let a=L.g(18);L.d('tools',a+8);L.pins(a+10,13,3);a=L.g(24);L.belt(a+2,15,20,1);L.pins(a+5,11,5,8);L.saw(a+13,15.6);L.pit(4);
 a=L.g(22);L.crate(a+4,9,'glue');L.d('barrel',a+1);L.foe('staple',a+11);L.belt(a+7,15,14,-1);L.foe('grit',a+18);L.pit(11);L.plat(a+25,13,{ax:26,am:.02});L.pins(a+24,9,5,8);
 a=L.g(18);L.screws(a+6,14,3);L.pins(a+5,11,3,10);L.shelf(a+10,12,3);L.beam(a+13,10,5);L.plank(a+14,7.6);L.foe('grit',a+15);L.lamp(a+2);
 a=L.g(12,5);L.saw(a+4.5,13.6,{ax:20,am:.03});L.pins(a+2,9,4,6);a=L.g(10);L.d('tools',a+1);L.foe('brad',a+7);L.pit(5);L.pins(a+10,10,3,8);a=L.g(5,4);L.pit(9);L.plat(a+8,11,{ay:24,am:.022});L.plank(a+8.6,2.6);
 a=L.g(26,6);L.belt(a+3,12,20,1);L.pins(a+4,9,5);L.crate(a+9,6);L.crate(a+11,6,'glue');L.saw(a+18,12.6);L.e('moth',a+20,5);L.pit(4);L.lamp(a+23.5);
 a=L.g(14);L.d('barrel',a+3);L.foe('staple',a+7);L.foe('staple',a+12);L.pit(12);L.plat(a+17,13,{ax:26,am:.024,ph:1.5});L.saw(a+20,7,{ay:22,am:.035});
 a=L.g(12);L.d('tools',a+1);L.spring(a+7);a=L.g(14,9);L.shelf(a+3,5,5);L.pins(a+3,8,4);L.plank(a+4,2.4);L.belt(a+8,9,6,-1);a=L.g(16);L.saw(a+5,15.6,{ax:18,am:.028});L.saw(a+11,15.6,{ax:14,am:.028,ph:2});L.pins(a+3,10,6);L.shelf(a+3,12,3);L.shelf(a+9,11,3);
 a=L.g(26);L.foe('brad',a+4);L.foe('grit',a+8);L.d('barrel',a+12);L.bell(a+16);L.d('tools',a+20)}},
{n:'The Kiln',th:3,mu:4,hint:'Wait for the flames',f(L){let a=L.g(20);L.pins(a+8,13,3);L.vent(a+14);a=L.g(16);L.vent(a+4,{ph:0});L.vent(a+9,{ph:80});L.pins(a+5,11,4);L.foe('grit',a+14);L.pit(4);
 a=L.g(8,5);L.foe('staple',a+5);a=L.g(8,7);L.crate(a+3,4,'glue');a=L.g(8,9);L.pins(a+2,7,3);L.pit(8);L.plat(a+10,9,{ax:14,am:.022});a=L.g(12,6);L.vent(a+3);L.vent(a+7,{ph:80});L.foe('brad',a+10);
 a=L.g(14);L.lamp(a+3);L.shelf(a+7,12,4);L.shelf(a+7,9,4);L.shelf(a+7,6,4);L.plank(a+7.5,3.6);L.foe('grit',a+11);L.pit(16);L.plat(a+16,13,{ay:18,am:.025});L.plat(a+22,11,{ay:18,am:.025,ph:2.2});L.pins(a+17,8,1);L.pins(a+23,6,1);L.e('moth',a+28,7);
 a=L.g(22,4);L.belt(a+2,14,18,-1);L.vent(a+7,{ph:30});L.vent(a+13,{ph:110});L.pins(a+5,11,6);L.screws(a+17,13,2);L.pit(5);a=L.g(6,6);L.plank(a-3,12.4);L.pit(5);a=L.g(6,8);L.foe('staple',a+4);L.pit(6);L.e('moth',a+10,5,{ph:1});
 a=L.g(16,5);L.lamp(a+2);L.foe('grit',a+7);L.foe('brad',a+12);L.crate(a+7,8);L.crate(a+9,8,'glue');L.pit(15);L.plat(a+18,12,{ax:18,am:.022});L.plat(a+26,11,{ax:18,am:.022,ph:3.1});L.shelf(a+21,6,4);L.plank(a+21.6,3.6);L.pins(a+19,8,2);
 a=L.g(24);L.vent(a+4);L.vent(a+8,{ph:53});L.vent(a+12,{ph:106});L.pins(a+5,11,4);L.foe('staple',a+18);a=L.g(24,4);L.foe('grit',a+6);L.bell(a+14)}},
{n:'Rooftop Night',th:4,mu:5,hint:'Look before you leap',f(L){let a=L.g(18,4);L.d('chimney',a+5);L.pins(a+10,12,3);L.pit(4);a=L.g(9,6);L.e('moth',a+7,7.4);L.pit(5);L.pins(a+9,7,3,8);a=L.g(12,8);L.foe('staple',a+8);L.crate(a+3,4,'glue');L.pit(5);a=L.g(12,5);L.d('lantern',a+3);L.pins(a+4,11,3);L.foe('brad',a+8);
 L.pit(14);L.plat(a+15,12,{ax:14,am:.022});L.plat(a+21,10,{ax:14,am:.022,ph:3.1});L.shelf(a+15,7,3);L.plank(a+15,4.2);a=L.g(9,8);L.lamp(a+2);L.e('moth',a+8,4.4);L.pit(5);a=L.g(5,6);L.pit(5);L.e('moth',a+8,6.4,{ph:2});a=L.g(5,6);L.pit(5);
 a=L.g(18,4);L.d('chimney',a+2);L.spring(a+10);L.foe('grit',a+7);L.shelf(a+8,5,6);L.pins(a+8,4,3);L.plank(a+15,2.4);L.pit(3);a=L.g(8,9);L.d('lantern',a+2);a=L.g(20,5);L.screws(a+4,12,2);L.screws(a+10,12,2);L.foe('staple',a+15);L.pins(a+3,8,2);L.pins(a+9,8,2);L.lamp(a+17.5);
 L.pit(22);L.plat(a+22,12,{ay:16,am:.025});L.plat(a+28.5,10,{ay:20,am:.025,ph:2});L.plat(a+35,10,{ay:16,am:.025,ph:4});L.pins(a+23,6,1);L.pins(a+29.5,4,1);L.pins(a+36,5,1);
 a=L.g(12,6);L.d('chimney',a+2);L.foe('grit',a+8);L.pit(5);L.e('moth',a+14,5);a=L.g(12,8);L.crate(a+5,4);L.plank(a-3,8.6);L.foe('brad',a+9);L.pit(6);L.pins(a+13,8,3,8);a=L.g(28,4);L.d('lantern',a+3);L.foe('staple',a+8);L.foe('grit',a+13);L.bell(a+19);L.d('chimney',a+24)}},
{n:'Old Belter',th:3,mu:6,hint:'Dodge, then jump on it',f(L){let a=L.g(18);L.crate(a+7,9,'glue');L.pins(a+10,13,3);L.lamp(a+14);a=L.g(28);L.arena=a;L.shelf(a+3,11,5);L.shelf(a+17,11,5);L.beam(a+26,2,2,13);L.e('boss',a+17,0,{y:15*8-36,hp:4,s:'nap',d:-1})}}];
for(const l of LV){Object.assign(l,build(l.f));l.x0=l.L.arena?l.L.arena*TS:0;l.planks=l.E.filter(e=>e.k==='plank').length}
return LV})();
