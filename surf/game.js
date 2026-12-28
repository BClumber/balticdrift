/* Baltic Surf: one breaking wave, one surfer, all made in code */
function boot(){
'use strict';
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,TAU=PI*2,qs=new URLSearchParams(location.search);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(b,a,Math.exp(-k*dt)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const wrap=(a,m)=>{a=(a+m/2)%m;return(a<0?a+m:a)-m/2};
let seed=1;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0],mr=(a,b)=>a+(b-a)*Math.random();
const hsh=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);return lerp(lerp(hsh(i,j),hsh(i+1,j),x),lerp(hsh(i,j+1),hsh(i+1,j+1),x),y)*2-1};
const store={get(k){try{return localStorage.getItem('balticsurf.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('balticsurf.'+k,v)}catch(e){}}};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
if(touch){document.body.classList.add('touch');$('how').innerHTML='Stick right climbs, left drops, pull back to stall into the tube.<br><b>Trick</b> turns, snaps and grabs. <b>Pump</b> for speed.'}

/* ───────── the four breaks ───────── */
/* H wave height, L tube length, W how far the lip throws, vp how fast it peels, c how fast it runs at the beach */
const BREAKS=[
 {k:'day',n:'Sawdust Point',d:'Long friendly walls',H:2.35,W:.95,vp:8.4,c:7,sh:.60,jk:1,plan:'wwtrwwtrwt',sky:'day',az:-118,el:42,sun:0xfff2dc,si:2.6,ex:.86,deep:[.006,.105,.150],tur:[.10,.62,.52],ab:[2.6,.62,.72],foam:[1,1,1],bt:1,seed:4},
 {k:'pipe',n:'Plywood Pipe',d:'Heavy tubes over the reef',H:3.3,W:1.12,vp:10.2,c:9,sh:.52,jk:1.75,plan:'tTwtTrtTwT',sky:'day',az:-118,el:42,sun:0xfff2dc,si:2.6,ex:.86,deep:[.004,.075,.135],tur:[.07,.66,.62],ab:[2.9,.50,.58],foam:[1,1,1],bt:1,seed:9},
 {k:'sun',n:'Golden Grain',d:'Sunset ramps for airs',H:2.6,W:.98,vp:9.2,c:8,sh:.58,jk:1,plan:'rwrtrwRtrR',sky:'sun',az:-146,el:7,sun:0xffa860,si:3.0,ex:.95,deep:[.012,.075,.125],tur:[.52,.60,.42],ab:[2.7,2.5,2.9],foam:[1,.90,.80],bt:1.5,seed:2},
 {k:'big',n:'Big Timber',d:'Forty-foot faces. Hold on',H:7.6,W:.92,vp:13.6,c:13,sh:.62,jk:1.35,plan:'wTwTwrTwTT',sky:'big',az:-60,el:40,sun:0xe6edf2,si:1.5,ex:.92,deep:[.013,.050,.060],tur:[.16,.40,.34],ab:[2.6,1.5,1.6],foam:[.93,.96,.98],bt:.6,seed:7}];
let BI=clamp(+(store.get('break')||0)|0,0,3),br=BREAKS[BI],MODE=store.get('mode')==='free'?'free':'heat';
/* difficulty: pace of the wave, how forgiving the foam and the landings are, how sharp the judges and rivals are */
const DIFF=[{n:'Easy',v:.86,gr:1.5,ld:1.45,j:.80,rv:.80},{n:'Normal',v:1,gr:1,ld:1.05,j:1,rv:1},{n:'Hard',v:1.13,gr:.65,ld:.72,j:1.28,rv:1.14}];
let DI=clamp(+(store.get('diff')??1)|0,0,2),df=DIFF[DI];

/* ───────── renderer ───────── */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});document.body.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.physicallyCorrectLights=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.12,2600);
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-4;c.right=c.top=4;c.near=1;c.far=60}sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
const cTex=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(!o.lin)t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
const std=(o)=>new T.MeshStandardMaterial(Object.assign({roughness:.6,metalness:0},o));

/* ───────── sky ───────── */
const skyM=new T.ShaderMaterial({uniforms:{t:{value:null},tL:{value:null}},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:'varying vec3 d;uniform sampler2D t,tL;void main(){vec3 n=normalize(d);float e=asin(clamp(n.y,-1.,1.)),u=atan(n.z,n.x)*.15915494+.5;float v=(e*57.29578+12.)/45.;vec3 c=texture2D(tL,vec2(u,e*.31830989+.5)).rgb;float k=smoothstep(.004,.03,v)*smoothstep(.996,.93,v);if(k>0.)c=mix(c,texture2D(t,vec2(u,v)).rgb,k);gl_FragColor=vec4(c,1.);}'});
const sky=new T.Mesh(new T.SphereGeometry(10,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const TL=new T.TextureLoader(),skies={},loadT=u=>new Promise((ok,no)=>TL.load(u,ok,null,()=>no(new Error('missing '+u))));
async function loadSky(k){if(!skies[k]){const[t,b]=await Promise.all([loadT('surf/sky-'+k+'-far.jpg'),loadT('surf/sky-'+k+'.webp')]);for(const x of[t,b]){x.encoding=T.sRGBEncoding;x.wrapS=T.RepeatWrapping;x.generateMipmaps=false;x.minFilter=T.LinearFilter}b.encoding=T.LinearEncoding;
  const pm=new T.PMREMGenerator(R),env=pm.fromEquirectangular(t).texture;pm.dispose();t.encoding=T.LinearEncoding;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;skies[k]={t,b,env};
  for(const j in skies)if(j!==k){for(const q in skies[j])skies[j][q].dispose();delete skies[j]}}return skies[k]}

/* ───────── the wave ─────────
   s runs down the line (world x = -s), z toward the beach, y up. d = s - curl: ahead of the curl is positive.
   A section is one continuous sheet: back, over the crest, out along the lip, back under it, down the face, across the flat. */
const W={C:0,H:2.4,L:4,W:1,sh:.6,st:18,cT:0,vp:8,on:1};
const PH0=1.31,S0=Math.sin(PH0),C0=Math.cos(PH0);
const hN=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);return lerp(lerp(hsh(i,j),hsh(i+1,j),x),lerp(hsh(i,j+1),hsh(i+1,j+1),x),y)};
function hgt(d){return W.H*(d>0?lerp(1,W.sh,ss(3,48,d)):lerp(1,.50,ss(-W.L*.8,-W.L-16,d)))}
/* point on the face: q 0 at the crest, 1 out on the flat */
function face(d,q,o){const H=hgt(d),sg=Math.pow(ss(W.st,0,d),1.35),th=.13*H*sg*lerp(.12,1,ss(1,-W.L*.22,d)),A=H*.50*W.W,B=(1.05*H-th)/(1+S0),yb=B-.05*H,zc=A*C0;let ez,ey;if(q<.72){const p=lerp(PH0,-PI/2,q/.72);ez=zc-A*Math.cos(p);ey=yb+B*Math.sin(p)}else{const k=(q-.72)/.28;ez=zc+k*1.6*H;ey=-.05*H*(1-ss(0,1,k))}
 const Lz=4.2*H,sz=q*Lz,sy=H*.5*(1+Math.cos(PI*q))-th*Math.pow(1-q,4);o.z=lerp(sz,ez,sg);o.y=lerp(sy,ey,sg);return o}
/* the thrown lip at age t (0 root, 1 landing) */
function lipP(d,t,o){const H=hgt(d);o.z=W.W*H*1.02*t;o.y=H*(1+.30*t-1.28*t*t);return o}
const FG={a:{y:0,z:0},b:{y:0,z:0},c:{y:0,z:0}};
/* world position and frame on the face */
function frameAt(s,q,P,N,Ts,Tq){const d=s-W.C,e=.012,f=.25;face(d,q,FG.a);face(d,Math.max(0,q-e),FG.b);face(d,q+e,FG.c);const m=(q+e-Math.max(0,q-e));P.set(-s,FG.a.y+chop(-s,FG.a.z)*ss(0,.5,q),FG.a.z);Tq.set(0,(FG.b.y-FG.c.y)/m,(FG.b.z-FG.c.z)/m);const ml=Tq.length();Tq.divideScalar(ml);face(d+f,q,FG.b);face(d-f,q,FG.c);Ts.set(-1,(FG.b.y-FG.c.y)/(2*f),(FG.b.z-FG.c.z)/(2*f)).normalize();N.crossVectors(Tq,Ts).normalize();if(N.y*.6+N.z*.4<-.55||N.z<-.5)N.negate();return ml}
const chop=(x,z)=>{const t=U.uT.value,k=br.k==='big'?2.1:1;return k*(.055*Math.sin(x*.34+z*.21+t*1.1)+.04*Math.sin(-x*.19+z*.47-t*1.4)+.028*Math.sin(x*.71-z*.62+t*2.1))};

const WGL=`
uniform float uC,uH,uL,uW,uSh,uSt,uT,uCT,uBig;
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float sst(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
float hgt(float d){return uH*(d>0.?mix(1.,uSh,sst(3.,48.,d)):mix(1.,.50,sst(-uL*.8,-uL-16.,d)));}
float chop(vec2 p){float k=uBig>.5?2.1:1.;return k*(.055*sin(p.x*.34+p.y*.21+uT*1.1)+.04*sin(-p.x*.19+p.y*.47-uT*1.4)+.028*sin(p.x*.71-p.y*.62+uT*2.1));}
/* g: 0 back, 1 top of lip, 2 under lip, 3 face, 4 flat. returns z,y and the water label */
vec3 sec(float d,float s,float g,float q){float H=hgt(d),sg=pow(sst(uSt,0.,d),1.35),th=.13*H*sg*mix(.12,1.,sst(1.,-uL*.22,d)),A=H*.50*uW,B=(1.05*H-th)/(1.+${S0.toFixed(5)}),yb=B-.05*H,zc=A*${C0.toFixed(5)};
 float tear=(vn(vec2(s*.9,3.))-.5)*.20+(vn(vec2(s*2.4,7.))-.5)*.10;float a=clamp(-d/uL,0.,1.),ta=clamp(a+tear*sst(0.,.3,a)*(1.-a*.5),.012,1.03),om=sst(.90,1.75,-d/uL+(vn(vec2(s*.8,2.))-.5)*.25);
 float hb=H*mix(.95,.70,om)*(.86+.28*vn(vec2(s*.31,9.))),wb=H*mix(1.25,1.55,om)*(.74+.34*vn(vec2(s*.45,uT*.5))+.24*vn(vec2(s*1.3,uT*.9))),ze=mix(4.2*H,zc+1.6*H,sg),Lf=mix(4.35*H,2.9*H,sg);vec2 p,b;float lab;
 if(g<.5){float z=-(pow(q,2.7)*1400.+q*7.);float w=H*mix(3.1,1.75,sg);p=vec2(z,mix(H,hb,om)/(1.+z*z/(w*w)));p.y+=uH*.42*exp(-pow((z+uH*30.)/(uH*6.),2.));lab=ze-Lf+z;return vec3(p,lab);}
 if(g>3.5){float z=ze+q*9.+pow(q,3.)*420.;return vec3(z,0.,z);}
 if(g<2.5){float t=q*ta;vec2 c=vec2(uW*H*1.02*t,H*(1.+.30*t-1.28*t*t)-th*.5),tn=normalize(vec2(uW*1.02,.30-2.56*t)),nr=normalize(mix(vec2(0.,1.),vec2(-tn.y,tn.x),smoothstep(0.,.35,q)));float h=th*mix(1.,.16,pow(q,1.4))*sqrt(max(1.-pow(q,6.),0.))*.5;p=c+nr*(g<1.5?h:-h);lab=ze-Lf-t*1.35*H*(g<1.5?2.-t:1.);
  float al=q*1.5708,sc=g<1.5?1.:.96;b=sc*vec2(wb*pow(sin(al),1.05),hb*pow(max(cos(al),0.),.86));p=mix(p,b,om);return vec3(p,lab);}
 {float k=(q-.72)/.28;vec2 e;if(q<.72){float ph=mix(${PH0},-1.570796,q/.72);e=vec2(zc-A*cos(ph),yb+B*sin(ph));}else e=vec2(zc+k*1.6*H,-.05*H*(1.-sst(0.,1.,k)));
  vec2 w=vec2(q*4.2*H,H*.5*(1.+cos(3.14159265*q))-th*pow(1.-q,4.));p=mix(w,e,sg);lab=ze-(1.-q)*Lf;
  if(q<.75){float al=q/.75*1.5708;b=.88*vec2(wb*pow(sin(al),1.05),hb*pow(max(cos(al),0.),.86));}else b=vec2(mix(.88*wb,ze,(q-.75)/.25),0.);p=mix(p,b,om);return vec3(p,lab);}}
/* full point with chop and the boil of broken water */
vec3 pos(float d,float s,float g,float q,out float lab){vec3 r=sec(d,s,g,q);lab=r.z;float om=sst(.90,1.75,-d/uL+(vn(vec2(s*.8,2.))-.5)*.25);vec3 P=vec3(-s,r.y,r.x);
 float cm=g>3.5?1.:g<.5?sst(0.,.10,q):g>2.5?sst(.0,.5,q):0.;P.y+=chop(P.xz)*cm;{float cr=g<.5?exp(-abs(r.x)/(uH*.5)):g<2.5?1.-q*.6:g<3.5?1.-sst(0.,.30,q):0.;P.y+=cr*(1.-om)*uH*(.085*(vn(vec2(s*.42,1.7))-.5)+.05*(vn(vec2(s*1.5,5.))-.5));}
 if(om>0.&&(g>2.5&&g<3.5&&q<.86||g<2.5&&g>.5||g<.5&&q<.12)){float l=r.z*.0+uT*1.9;vec2 u=vec2(s*.62,(g<.5?-q*30.:q*4.2)-l);float n=vn(u)*.50+vn(u*2.3+4.)*.32+vn(u*4.9+9.)*.18;float m=om*(g<.5?1.-sst(.05,.12,q):g<2.5?1.-sst(.78,1.,q):0.);P.y+=(n-.40)*uH*.46*m;P.z+=(n-.45)*uH*.44*m*(g<.5?0.:1.);}
 return P;}`;
const V=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),V4=new T.Vector3(),MX=new T.Matrix4(),MY=new T.Matrix4();
const U={uT:{value:0},uC:{value:0},uH:{value:2.4},uL:{value:4},uW:{value:1},uSh:{value:.6},uSt:{value:18},uCT:{value:0},uBig:{value:0},tN:{value:null},tF:{value:null},tL:{value:null},uSun:{value:new T.Vector3()},uSC:{value:new T.Color()},uDeep:{value:new T.Vector3()},uTur:{value:new T.Vector3()},uAb:{value:new T.Vector3()},uFo:{value:new T.Vector3()},uBt:{value:1},uAmb:{value:new T.Vector3()},uRd:{value:new T.Vector4(0,-99,0,0)},uSpit:{value:0}};
/* tiling noise baked once: ripples as slopes, and foam as a net of bubbles */
const tnoise=(n,f)=>{const o=new Float32Array(n*n);for(const[k,a]of f)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*k,Y=y/n*k,i=X|0,j=Y|0;let u=X-i,v=Y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const q=(p,r)=>hsh((p%k)+k*7,(r%k)+k*13);o[y*n+x]+=a*lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}return o};
const texOf=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);f(im.data);g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};
{const n=256,h=tnoise(n,[[5,1],[11,.55],[23,.33],[47,.18],[90,.08]]);U.tN.value=texOf(n,d=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=h[i],b=h[y*n+(x+1)%n],c=h[((y+1)%n)*n+x],o=i*4;d[o]=clamp(128+(a-b)*900,0,255);d[o+1]=clamp(128+(a-c)*900,0,255);d[o+2]=clamp(a/2.14*255,0,255);d[o+3]=255}});
 /* foam net: distance to the nearest edge between random bubbles, at two sizes, broken up by soft noise */
 const m=512,wa=tnoise(m,[[7,1],[17,.6],[37,.3]]),wc=tnoise(m,[[6,1],[19,.6],[41,.3]]),cell=(k,sd)=>{const P=[];for(let j=0;j<k;j++)for(let i=0;i<k;i++)P.push([(i+hsh(i+sd,j*3+1))/k,(j+hsh(i*5+2,j+sd))/k]);const o=new Float32Array(m*m);for(let y=0;y<m;y++)for(let x=0;x<m;x++){const wi=y*m+x,am=k<12?.085:k<30?.040:.016;let X=x/m+(wa[wi]-.9)*am,Y=y/m+(wc[wi]-.9)*am;X-=Math.floor(X);Y-=Math.floor(Y);const ci=X*k|0,cj=Y*k|0;let a=9,b=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=P[((cj+j+k)%k)*k+(ci+i+k)%k];let dx=Math.abs(q[0]-X),dy=Math.abs(q[1]-Y);if(dx>.5)dx=1-dx;if(dy>.5)dy=1-dy;const e=(dx*dx+dy*dy)*k*k;if(e<a){b=a;a=e}else if(e<b)b=e}o[y*m+x]=Math.sqrt(b)-Math.sqrt(a)}return o};
 const c1=cell(9,3),c2=cell(24,11),c3=cell(58,23),w=tnoise(m,[[4,1],[9,.6],[19,.4],[41,.25],[90,.15]]),w2=tnoise(m,[[13,1],[29,.6]]);
 U.tF.value=texOf(m,d=>{for(let i=0;i<m*m;i++){const k=w[i]/2.4,br_=.12+1.25*w2[i]/1.6,l=Math.max(Math.pow(clamp(1-c1[i]*1.75,0,1),1.7)*Math.min(1,br_),Math.pow(clamp(1-c2[i]*1.8,0,1),1.4)*.8*Math.min(1,br_+.15),Math.pow(clamp(1-c3[i]*1.6,0,1),1.2)*.55);d[i*4]=clamp((l*.72+k*.55-.08)*255,0,255);d[i*4+1]=clamp((.35+.65*clamp(c3[i]*1.6,0,1))*(.55+.6*k)*255,0,255);d[i*4+2]=k*255;d[i*4+3]=255}})}
const waterM=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,alphaToCoverage:true,extensions:{derivatives:true,shaderTextureLOD:true},vertexShader:'attribute vec3 aP;varying vec3 vP,vN,vQ;varying vec4 vD;varying float vL;'+WGL+`
void main(){float g=aP.y,q=aP.z,d=aP.x,s=uC+d,l,l2;vec3 p=pos(d,s,g,q,l);float e=g<.5?.004+q*.02:g>3.5?.01:.02,eq=q+e>1.&&g>.5&&g<3.5?-e:e;vec3 a=pos(d,s,g,q+eq,l2);if(eq<0.)a=2.*p-a;float ds=.12+abs(d)*.004;vec3 b=pos(d+ds,s+ds,g,q,l2);
 vec3 tq=a-p,ts=b-p;vec3 n=cross(ts,tq);float m=length(n);n=m>1e-7?n/m:vec3(0.,1.,0.);
 /* the sheet winds one way, so its two inner-facing parts always turn over */if(g<.5||g>1.5&&g<2.5)n=-n;
 vP=p;vN=n;vQ=normalize(tq+vec3(0.,1e-6,0.));vD=vec4(d,g,q,0.);vL=l+uCT;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D tN,tF,tL;uniform vec3 uSun,uDeep,uTur,uAb,uFo,uAmb;uniform vec3 uSC;uniform float uBt,uSpit;uniform vec4 uRd;varying vec3 vP,vN,vQ;varying vec4 vD;varying float vL;`+WGL+`
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(c,vec3(.41666))-.055,step(.0031308,c));}
vec3 sky(vec3 r,float b){r.y=max(r.y,.012);r=normalize(r);vec2 u=vec2(atan(r.z,r.x)*.15915494+.5,asin(r.y)*.31830989+.5);return lin(texture2DLodEXT(tL,u,b).rgb);}
void main(){float d=vD.x,g=vD.y,q=vD.z,s=-vP.x,H=hgt(d),dist=distance(vP,cameraPosition);vec3 V=normalize(cameraPosition-vP),N=normalize(vN);bool inn=g>1.5&&g<2.5;bool fc=g>2.5&&g<3.5;
 float om=sst(.90,1.55,-d/uL),a=clamp(-d/uL,0.,1.),hy=clamp(vP.y/max(H,.1),0.,1.),wall=fc?1.-smoothstep(.55,1.,q):inn?1.:0.;
 float j=inn?sst(0.,.55,q):0.;vec3 vQ_=inn?-vQ:vQ;
 /* ripples ride with the water; on the face they are drawn long, the way the wave stretches them */
 vec2 w=vec2(s,vL);const float st=.52;vec2 u1=vec2(w.x*.085,w.y*.085*st),u2=vec2(w.x*.23+w.y*.05*st,w.y*.23*st-w.x*.03),u3=vec2(w.x*.71,w.y*.71*st);
 vec2 n1=texture2D(tN,u1+uT*.008).rg-.5,n2=texture2D(tN,u2-uT*.017).rg-.5,n3=texture2D(tN,u3+uT*vec2(.03,-.02)).rg-.5;
 float graze=clamp(abs(dot(N,V))*5.,.12,1.);float f3=exp(-dist*.06)*graze,f2=exp(-dist*.022)*mix(graze,1.,.3),f1=exp(-dist*.008)*mix(graze,1.,.4);vec2 sl=n1*.75*f1+n2*.62*f2+n3*.42*f3;sl*=mix(1.,.62,wall)*(uBig>.5?1.9:1.);vec2 n0=texture2D(tN,vec2(w.x*.030,w.y*.017)+.37).rg-.5;sl+=n0*(uBig>.5?1.25:.42)*exp(-dist*.006)*mix(graze,1.,.5);
 if(g>3.5)sl*=mix(1.,.55,sst(6.,45.,dist));vec3 Ts=normalize(cross(N,vQ_));vec3 n=normalize(N+Ts*sl.x+vQ_*sl.y);if(dot(n,V)<.02)n=normalize(n+V*(.03-dot(n,V)));
 float A0=H*.50*uW,zt=mix(4.2*H*.8,A0*.26+.2*H,pow(sst(uSt,0.,d),1.35)),fz=max(vP.z-zt,0.);
 /* where it is white */
 vec2 fu=vec2(w.x*.155,w.y*.070),fv=fu*2.7+.3;vec3 F1=texture2D(tF,fu+n1*.05).rgb,F2=texture2D(tF,fv+n2*.05).rgb;float patchy=smoothstep(.36,.66,texture2D(tN,vec2(w.x*.021,w.y*.010)).b*.6+texture2D(tN,vec2(w.x*.047+.4,w.y*.030)).b*.4);float lace=F1.r*.50+F2.r*.40+F2.b*.24-.03,near=exp(-dist*.02);
 vec3 FO=texture2D(tF,vec2(w.x*.24,(vP.z+vP.y*.8)*.24-uT*.10)).rgb;float cov=0.;
 float splash=1.05*sst(-uL*.62,-uL*1.0,d+(F1.b-.5)*2.5)*sst(uW*H+2.6*H,uW*H*.55,vP.z+(F1.b-.5)*2.*H);
 if(fc){cov=.24+.17*sst(12.,1.,d)-.10*a+.36*sst(.20,0.,q+(F1.b-.45)*.35)*sst(7.,.3,d)*(1.-a)+.10*sst(.45,.72,q)*sst(12.,0.,d);cov=mix(cov,.22,sst(.60,1.,q))+splash*sst(.45,.8,q);}
 else if(g>.5&&g<2.5){float tip=.95*sst(.55,1.,q+(F1.b-.5)*.5)*sst(.02,.25,a);if(g<1.5)cov=mix(.24+.17*sst(12.,1.,d)+.26*sst(7.,.3,d),.30+tip*.9+.16*a,sst(0.,.3,q));else cov=mix(.24+.17*sst(12.,1.,d)-.10*a+.36*sst(.20,0.,(F1.b-.45)*.35)*sst(7.,.3,d)*(1.-a),.22+tip,j);}
 else if(g<.5){float bz=-vP.z;cov=.16+.65*sst(1.2,0.,bz/H)*sst(5.,.5,d)+.85*sst(uL*-.6,-uL*1.1,d)*sst(9.*H,.3*H,bz);cov*=sst(600.,40.,bz);}
 else{cov=.22*mix(.35,1.,sst(9.*H,0.,fz))+splash;cov*=sst(220.,14.,dist);}
 cov=max(cov*mix(.30,1.18,patchy),om*1.13*(g>3.5?0.:1.)*(fc?1.-sst(.66,.90,q+(F1.b-.5)*.55+(F2.r-.4)*.2)*.62:g<.5?sst(3.2*H,.4*H,-vP.z):1.));
 float alp=1.,foam=smoothstep(1.02-cov,1.30-cov*.96,lace+.10*F2.b);foam=clamp(foam,0.,1.);if(g>.5&&g<2.5){float ed=sst(mix(.72,.80,om),1.,q)*sst(.03,.2,a)*mix(1.,.92,om);float e=mix(F2.r*.45+F2.g*.25+F1.b*.45,FO.r*.35+FO.g*.25+FO.b*.55,om)-ed*.86;alp=clamp(e/max(fwidth(e),.004)+.5,0.,1.);if(alp<.03)discard;foam=max(foam,(1.-smoothstep(.02,.22,e))*sst(.0,.12,ed));}
 /* the board's own track and shadow */
 float ao=1.,fw=fc?1.-sst(.62,1.,q):inn?1.:0.,az=mix(1.,.62,a*sst(2.2*H,.3*H,vP.z));if(fc||inn)ao=mix(az,mix(1.,.50,sst(.05,.75,a))*(1.-.25*sst(.35,.7,q)*(1.-sst(.72,1.,q))*a),fw);if(g>3.5)ao=az;
 float lit=mix(1.,.34,sst(.12,.7,a)*fw);
 /* light through the water: thin at the lip, thick at the foot */
 float thk=g>2.5?(1.02-hy)*H*.62+.10+fz*.35:g>1.5?mix((1.02-hy)*H*.62+.10,H*mix(.12,.03,q),j):g>.5?H*mix(.12,.03,q):4.;vec3 rd=-V;float bk=pow(max(dot(normalize(rd+vec3(0.,.25,0.)),uSun),0.),1.6);
 float band=.72+.56*texture2D(tN,vec2(w.x*.06,w.y*.028)+n1*.10).b+.35*(n1.y-n1.x);vec3 thru=uTur*exp(-thk*uAb)*uSC*(.20+1.05*bk*uBt)*mix(1.,.72,a*fw*(1.-j))*mix(band,band*band*(.62+.75*F1.b),mix(.35,1.,j));
 vec3 up=uDeep*(uAmb*1.15+uSC*.42*max(uSun.y,.12));up*=mix(1.,1.5,smoothstep(.3,1.,dot(n,V)))*(1.+(uBig>.5?1.6:.7)*(n0.y-n0.x*.6)+(uBig>.5?.8:.3)*(n1.y-n1.x*.5));vec3 body=up*mix(1.,ao,.8)+thru*(g>.5?1.:exp(vP.z/H*2.)*.55);
 body+=uTur*.055*uAmb*(1.-hy*.4)*mix(1.,.5,a)*exp(-fz*.05)*(g<.5?exp(vP.z*.15):1.);
 vec3 r=reflect(rd,g>3.5?normalize(n+N*mix(.4,2.2,sst(3.,20.,dist))):n);float nv=max(dot(n,V),0.),fr=.02+mix(.86,.62,sst(3.,40.,dist))*pow(1.-max(nv,.035),5.);vec3 rf=sky(vec3(r.x,abs(r.y)+.05*(1.-near)+(g>3.5?mix(.13,.21,sst(2.,14.,dist)):fc?.17*(1.-fw):0.),r.z),(g>3.5?mix(3.4,5.2,sst(5.,22.,dist)):1.8)+(g>3.5?1.:3.6)*(1.-near));float rb=(fc||inn)?clamp(r.z*1.2+r.y*.5+.25,0.,1.):1.;rf*=mix(1.,mix(.22,1.,rb),sst(0.,.6,a)*fw);
 if(g>3.5&&r.z<0.){/* the wave stands in its own mirror */float ty=(uH*.0+H-vP.y)/max(-r.z,.05)*0.;float t=max(vP.z-.3*H,0.)/max(-r.z,.02),y=vP.y+r.y*t,k=smoothstep(H*1.02,H*.8,y);vec3 wc=up*.9+uTur*exp(-(1.-clamp(y/H,0.,1.))*H*.62*uAb)*uSC*.5;rf=mix(rf,wc,k*.9*sst(0.,.12,q));}
 vec3 c=mix(body,rf,fr);
 float sp=pow(max(dot(r,uSun),0.),300.)*2.6+pow(max(dot(r,uSun),0.),46.)*.30;c+=uSC*sp*lit*(1.-foam);
 /* foam: lumpy, lit, blue in its shade */
 vec2 fg=mix(texture2D(tF,fv*1.9).gb,FO.gb,om);float bump=F2.g*.6+fg.x*.5;vec2 wb=vec2(w.x*.11,w.y*.11+uT*.05*om);vec4 W1=texture2D(tN,wb),W2=texture2D(tN,wb*2.7+vec2(.2,-uT*.09));vec2 wn=(W1.rg-.5)*2.6+(W2.rg-.5)*1.9;float wc_=smoothstep(.30,.68,W1.b*.62+W2.b*.38);vec3 fn=normalize(N+Ts*mix((F2.b-.5+n2.x)*1.1,wn.x,om)+vQ_*mix((F1.b-.5+n2.y)*1.1,wn.y,om));float fd=max(dot(fn,uSun)*.75+.25,0.);vec3 am=mix(uAmb,vec3(dot(uAmb,vec3(.33))),mix(.55,.22,om));vec3 fo=uFo*(uSC*fd*.60*mix(lit,1.,max(om,sst(.65,1.05,a)*.7))+am*mix(.55,mix(.95,.80,om),fn.y*.5+.5)*mix(ao,1.,max(om,sst(.55,.95,a)))+uSC*vec3(.30,.30,.30)*om)*mix(mix(.66,.44,om),1.10,mix(bump,wc_*.62+F2.g*.18+fg.x*.34-.04,om));fo=mix(fo,fo*vec3(.72,.90,.98)+thru*.35,(1.-om)*.45*(fc||inn?1.:.4));if(g>.5&&g<1.5&&om<.99)fo+=(thru*.9+uTur*uSC*.16)*(1.-om);if(inn||fc)fo+=mix((thru*.55+uFo*uSC*.16)*(1.-om),thru*.8+uTur*uSC*.10,j);
 c=mix(c,fo,foam*mix(.90,1.,om));
 /* under the surfer */
 {vec2 k=vec2((s-uRd.x)*uRd.z+0.,0.);vec3 dl=vP-vec3(-uRd.x,uRd.y,uRd.z);float sh=exp(-dot(dl*vec3(1.15,2.2,2.2),dl*vec3(1.15,2.2,2.2)));c*=1.-.55*sh*uRd.w;}
 float hz=1.-exp(-pow(dist*(uBig>.5?.0042:.0021),1.5));vec3 sea=lin(texture2DLodEXT(tL,vec2(atan(rd.z,rd.x)*.15915494+.5,.5-.0135),3.5).rgb);c=mix(c,sea,clamp(hz,0.,1.));
 gl_FragColor=vec4(srgb(c),alp);}`});
/* the sheet: columns bunched round the curl, rows through each part of the section */
{const D=[];{const a=touch?84:116,b=touch?30:44;for(let i=0;i<a;i++)D.push(-13+i/a*19);for(let i=0;i<=b;i++)D.push(6+i/b*19)}const lo=[],hi=[];for(let i=1;i<=22;i++){lo.unshift(-13-i*.34-Math.pow(i/22,3)*180);hi.push(25+i*.34+Math.pow(i/22,3)*640)}const X=[...lo,...D,...hi],rows=[];const add=(g,n,f=q=>q)=>{for(let i=0;i<=n;i++)rows.push([g,f(i/n)])};add(0,24,q=>q*q*.6+q*.4);const b1=rows.length;add(1,touch?20:26);const b2=rows.length;add(2,touch?14:18);const b3=rows.length;add(3,touch?38:48);const b4=rows.length;add(4,24,q=>q*q*.55+q*.45);const cut=new Set([b1-1,b2-1,b3-1,b4-1]);
 const P=new Float32Array(X.length*rows.length*3),I=[],m=rows.length;X.forEach((x,i)=>rows.forEach(([g,q],j)=>{const o=(i*m+j)*3;P[o]=x;P[o+1]=g;P[o+2]=q;if(i<X.length-1&&j<m-1&&!cut.has(j)){const a=i*m+j,b=a+m;I.push(a,b,a+1,b,b+1,a+1)}}));
 const g=new T.BufferGeometry();g.setAttribute('aP',new T.BufferAttribute(P,3));g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);var water=new T.Mesh(g,waterM);water.frustumCulled=false;scene.add(water)}
function setBreak(){const a=br.az*PI/180,e=br.el*PI/180;U.uSun.value.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));const c=new T.Color(br.sun).convertSRGBToLinear();U.uSC.value.copy(c);sun.color.copy(c);sun.intensity=br.si;R.toneMappingExposure=br.ex;U.uDeep.value.set(...br.deep).multiplyScalar(1);U.uTur.value.set(...br.tur);U.uAb.value.set(...br.ab).multiplyScalar(2.4/Math.max(br.H,2.4)*1.0);U.uFo.value.set(...br.foam);U.uBt.value=br.bt;U.uBig.value=br.k==='big'?1:0;U.uAmb.value.set(...(br.sky==='day'?[.46,.62,.82]:br.sky==='sun'?[.50,.44,.52]:[.56,.62,.68]));W.H=br.H;W.W=br.W;W.sh=br.sh}
class Geo{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[]}
 v(p,n,u,v,c=[1,1,1]){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.t.push(u,v);this.c.push(...c);return this.p.length/3-1}
 geo(){const g=new T.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('uv',this.t,2);f('color',this.c,3);g.setIndex(this.i);return g}
 box(w,h,d,m,c){const b=new T.BoxGeometry(w,h,d);this.merge(b,m,c)}
 cyl(r1,r2,h,n,m,c){this.merge(new T.CylinderGeometry(r1,r2,h,n),m,c)}
 merge(b,m,c){const P=b.attributes.position,N=b.attributes.normal,U=b.attributes.uv,o=this.p.length/3,k=new T.Color(c).convertSRGBToLinear();for(let i=0;i<P.count;i++){this.v(V.fromBufferAttribute(P,i).applyMatrix4(m),V2.fromBufferAttribute(N,i).transformDirection(m),U?U.getX(i):0,U?U.getY(i):0,[k.r,k.g,k.b])}if(b.index)for(const q of b.index.array)this.i.push(q+o);else for(let i=0;i<P.count;i++)this.i.push(i+o);b.dispose()}}
const at=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));
/* ───────── the surfer: one sculpted mesh on a 15-bone rig that is solved every frame ───────── */
const RG=(()=>{const s=atob(window.RIDER_B64),n=s.length,b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);const D=b.buffer,h=new Uint32Array(D,0,2),nv=h[0],nf=h[1];let o=8;const g=new T.BufferGeometry(),q=new Int16Array(D,o,nv*3);o+=nv*6;const p=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)p[i]=q[i]/32767+(i%3===1?.95:0);
  const nn=new Int8Array(D,o,nv*3);o+=nv*3;const nm=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)nm[i]=nn[i]/127;const ma=new Uint8Array(D.slice(o,o+nv*2));o+=nv*2;const bi=new Uint8Array(D.slice(o,o+nv*4));o+=nv*4;const bw=new Uint8Array(D.slice(o,o+nv*4));o+=nv*4;o+=(4-o%4)%4;const ib=nv>65535?new Uint32Array(D.slice(o)):new Uint16Array(D.slice(o,o+nf*6));
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nm,3));g.setAttribute('aM',new T.BufferAttribute(ma,2));g.setAttribute('aB',new T.BufferAttribute(bi,4));g.setAttribute('aQ',new T.BufferAttribute(bw,4,true));g.setIndex(new T.BufferAttribute(ib,1));return g})();
delete window.RIDER_B64;
const clothTex=cTex(128,128,(g,w,h)=>{const im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=150+40*Math.sin((x+y)*PI/4)+40*Math.sin((x-y)*PI/8)+Math.random()*50,i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(im,0,0)},{rep:true,lin:true});
const SKv='attribute vec2 aM;attribute vec4 aB,aQ;uniform mat4 uB[15];varying vec2 vM;varying vec3 vR;mat4 skm(){return uB[int(aB.x+.5)]*aQ.x+uB[int(aB.y+.5)]*aQ.y+uB[int(aB.z+.5)]*aQ.z+uB[int(aB.w+.5)]*aQ.w;}\n';
const RJ={hip:[0,.98,0],sp:[0,1.14,0],nk:[0,1.54,-.01],shL:[.185,1.46,-.015],elL:[.4,1.24,-.02],haL:[.6,1.04,0],thL:[.1,.95,0],knL:[.155,.53,.015],anL:[.2,.12,-.01]};for(const k in RJ)if(k.endsWith('L')){const[x,y,z]=RJ[k];RJ[k.slice(0,-1)+'R']=[-x,y,z]}for(const k in RJ)RJ[k]=new T.Vector3(...RJ[k]);
const bas=(d,p,o)=>{const y=V.copy(d).normalize(),x=V2.crossVectors(y,p).normalize(),z=V3.crossVectors(x,y);return o.makeBasis(x,y,z)};
const ZF=new T.Vector3(0,0,1),ZB=new T.Vector3(0,0,-1),REST={};for(const s of'LR'){for(const[a,b,p,k]of[['th','kn',ZF,'t'],['kn','an',ZF,'k'],['sh','el',ZB,'u'],['el','ha',ZB,'f']])REST[k+s]=bas(new T.Vector3().subVectors(RJ[b+s],RJ[a+s]),p,new T.Matrix4()).clone().transpose()}
/* board: a pressed-birch shortboard. Nose at +x, domed deck, thin rails, squash tail, three fins */
const plyTex=cTex(512,256,(g,w,h)=>{g.fillStyle='#dcb680';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const y=Math.random()*h;g.strokeStyle=`rgba(${120+Math.random()*60|0},${70+Math.random()*40|0},30,${Math.random()*.15})`;g.lineWidth=.5+Math.random()*1.6;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.0123+y*.06)*4);g.stroke()}});
const BSH=.30,boardG=(()=>{const g=new Geo(),n=44,m=10,hw=t=>.244*Math.pow(Math.max(0,1-Math.pow(Math.abs((t-.47)/(t<.47?.53:.53)),2.3)),.60),yk=t=>.135*Math.pow(Math.max(0,(t-.52)/.48),2.3)+.05*Math.pow(Math.max(0,(.30-t)/.30),1.8),th=t=>.030*Math.pow(Math.max(.03,1-Math.pow(Math.abs(t-.48)/.53,3)),.7)+.004;
 for(const sd of[1,-1]){const id=[];for(let i=0;i<=n;i++){const t=.5-.5*Math.cos(i/n*PI)*.985,w=Math.max(hw(t),t<.02?.07:.004),x=(t-.5)*1.86+BSH,r=[];for(let j=0;j<=m;j++){const u=j/m*2-1,e=Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),2.6)));r.push(g.v(V.set(x,yk(t)+.028+sd*th(t)*e*(sd>0?1:.75),u*w),V2.set((sd>0?-1:1)*(t>.52?.35*(t-.52):0),sd,u*Math.abs(u)*1.3).normalize(),t,(sd>0?.5:0)+(u*.5*w/.244+.5)*.5,Math.abs(u)>.93?[.50,.32,.17]:[1,1,1]))}id.push(r)}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=id[i][j],b=id[i][j+1],c=id[i+1][j],d=id[i+1][j+1];sd>0?g.i.push(a,b,d,a,d,c):g.i.push(a,d,b,a,c,d)}}
 for(const[x,z,k]of[[-.80,0,.9],[-.60,.13,1],[-.60,-.13,1]]){const q=[[0,0],[.12,0],[.02,-.115],[-.035,-.12]].map(([a,b])=>[x+BSH+a*k,.035+b*k]);for(const s of[-1,1]){const id=q.map(([a,b])=>g.v(V.set(a,b,z+s*.004),V2.set(0,0,s),.5,.1,[.10,.10,.12]));s>0?g.i.push(id[0],id[1],id[2],id[0],id[2],id[3]):g.i.push(id[0],id[2],id[1],id[0],id[3],id[2])}}
 return g.geo()})();
const boardTex=c=>cTex(1024,512,(g,w,h)=>{const top=h/2;for(const y0 of[0,top]){g.drawImage(plyTex.image,0,y0,w,top);g.fillStyle='rgba(70,38,16,.85)';g.fillRect(0,y0+top/2-2,w,4);g.save();g.beginPath();g.rect(0,y0,w,top);g.clip();g.fillStyle=c;if(!y0){/* deck: canvas top is v=1 */
   g.globalAlpha=.95;g.beginPath();g.moveTo(w*.63,0);g.lineTo(w*.76,0);g.lineTo(w*.66,top);g.lineTo(w*.53,top);g.fill();g.beginPath();g.moveTo(w*.79,0);g.lineTo(w*.815,0);g.lineTo(w*.715,top);g.lineTo(w*.69,top);g.fill();g.globalAlpha=1;
   g.fillStyle='#22262b';for(let i=0;i<5;i++)for(let j=0;j<7;j++)if(Math.abs(j-3)<3.6-(i===0?.6:0))g.fillRect(w*(.045+i*.030),top*(.18+j*.093),w*.026,top*.083);
   g.fillStyle='#23140a';g.font='italic 800 60px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(w*.90,top*.5);g.scale(1,-1);g.fillText('B&C',0,0);g.restore()}
  else{for(let i=0;i<4;i++){g.beginPath();const x=120+i*230;g.moveTo(x,y0+top);g.lineTo(x+90,y0+top);g.lineTo(x+200,y0);g.lineTo(x+110,y0);g.fill()}g.fillStyle='#23140a';g.font='italic 800 118px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BALTIC SURF',w*.50,y0+top/2)}g.restore()}});
const LOOK=['You',0x1d6a78,0xd8451e,'#e0481f'];
class Rig{constructor(L){this.B=[...Array(15)].map(()=>new T.Matrix4());const col=c=>new T.Color(c).convertSRGBToLinear();const u={uB:{value:this.B},uC1:{value:col(L[1])},uC2:{value:col(L[2])},tC:{value:clothTex}};this.u=u;
  const m=std({color:0xffffff,roughness:.62}),pat=(s,d)=>{Object.assign(s.uniforms,u);s.vertexShader=SKv+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vM=aM;transformed=(sk0*vec4(transformed,1.)).xyz;').replace('void main() {','void main() {\nmat4 sk0=skm();');if(!d)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(sk0)*objectNormal;')};
  m.onBeforeCompile=s=>{pat(s);s.fragmentShader='varying vec2 vM;varying vec3 vR;uniform vec3 uC1,uC2;uniform sampler2D tC;float mR;\n'+s.fragmentShader.replace('#include <color_fragment>',`int id=int(vM.x+.5);float ao=vM.y/255.;vec3 bc=vec3(.66,.345,.205);mR=.42;
   if(id==1){bc=uC1;mR=.34;if(abs(vR.x)>.30&&vR.y<1.40){bc=mix(bc,vec3(.80,.62,.38),step(.40,abs(vR.x))*step(abs(vR.x),.425));}if(vR.y<1.335&&vR.y>1.295&&abs(vR.x)<.2)bc=vec3(.80,.62,.38);bc*=.8+.35*texture2D(tC,vec2(vR.x+vR.z,vR.y)*30.).r;}
   else if(id==2){bc=uC2;mR=.5;float st=abs(vR.x)-.135+(vR.y-.8)*.12;if(st>0.&&st<.022)bc=vec3(.85,.80,.70);if(vR.y>1.003)bc*=.7;bc*=.72+.4*texture2D(tC,vec2(vR.x+vR.z,vR.y)*26.).r;}
   else if(id==10||id==8||id==9&&length(vec3(abs(vR.x)-.031,vR.y-1.703,vR.z-.076))>.018){bc=mix(vec3(.07,.036,.016),vec3(.26,.145,.065),clamp(ao*1.1-.15,0.,1.));mR=.55;}
   else if(id==9){float r=length(vec2(abs(vR.x)-.031,vR.y-1.702));bc=r<.0062?vec3(.03,.02,.015):vec3(.62);mR=.12;}
   else{if(vR.y>1.62&&vR.y<1.652&&vR.z>.07&&abs(vR.x)<.028)bc*=vec3(.92,.66,.62);if(vR.y>1.714&&vR.y<1.728&&vR.z>.055&&abs(abs(vR.x)-.032)<.017)bc*=.35;if(vR.y<.03)bc*=.8;}
   diffuseColor.rgb=bc*mix(.38,1.,ao);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mR;').replace('#include <emissivemap_fragment>','{float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.5);totalEmissiveRadiance+=vec3(.30,.44,.56)*rm*.13;}')};
  this.mesh=new T.Mesh(RG,m);const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.onBeforeCompile=s=>pat(s,1);this.mesh.customDepthMaterial=dm;this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;this.mat=m;
  this.board=new T.Group();this.bm=std({map:boardTex(L[3]),vertexColors:true,roughness:.16});const b=new T.Mesh(boardG,this.bm);b.castShadow=b.receiveShadow=true;b.frustumCulled=false;this.board.add(b);this.g=new T.Group();this.g.add(this.mesh,this.board);this.g.matrixAutoUpdate=false;this.board.matrixAutoUpdate=false;scene.add(this.g);
  this.p={c:.5,yaw:.5,cy:.9,cp:.4,cr:0,hy:1.2,hp:-.05,hx:0,hz:-.05,lx:.55,ly:1.05,lz:.2,rx:-.5,ry:1.05,rz:.05,gl:0,gr:0,bx:0,by:0,bz:0,ba:0,bb:0,bc:0,w:.31,bf:0,det:0};this.hl=new T.Vector3();this.hr=new T.Vector3()}
 /* p holds the pose in board space: x to the nose, y up, z to the toe side */
 solve(){const p=this.p,B=this.B,rot=(x,y,z)=>MX.makeRotationFromEuler(E1.set(x,y,z,'YXZ')),set=(i,pos,m,r)=>{B[i].copy(m).setPosition(pos).multiply(MY.makeTranslation(-r.x,-r.y,-r.z))};
  const bm=this.board.matrix;bm.makeRotationFromEuler(E1.set(p.bb,p.ba,p.bc,'ZXY')).setPosition(p.bx,p.by,p.bz);
  const hy=lerp(1.02,.44,p.c);A1.set(p.hx,hy,p.hz);set(0,A1,rot(p.cp*.45,p.yaw,p.cr*.4),RJ.hip);A2.copy(RJ.sp).applyMatrix4(B[0]);set(1,A2,rot(p.cp,p.cy,p.cr),RJ.sp);A2.copy(RJ.nk).applyMatrix4(B[1]);set(2,A2,rot(p.hp,p.hy,p.cr*.3),RJ.nk);
  for(let i=0;i<2;i++){const s='LR'[i],sx=i?-1:1,o=9+i*3;A1.copy(RJ['th'+s]).applyMatrix4(B[0]);const dk=sx>0?.55:.05;F1.set(sx*p.w,.170+(i?.012:.0),-.035).applyMatrix4(bm);if(p.det>.001){F2.set(sx*(.20+.10*p.det),.28+(i?.16:0),-.16-(i?.20:0)).applyMatrix4(B[0]);F1.lerp(F2,p.det)}PO.set(sx*(.40+.25*p.c)+.15,-.1,1);this.limb(o,A1,F1,PO,'th','kn','an','t','k',s);const fm=rot(i&&p.bf?p.bf:0,dk+p.ba*(1-p.det)+p.yaw*p.det,0);if(p.bb)fm.premultiply(MY.makeRotationX(p.bb));set(o+2,K2,fm,RJ['an'+s]);
   A1.copy(RJ['sh'+s]).applyMatrix4(B[1]);if(i)F1.set(p.rx,p.ry,p.rz);else F1.set(p.lx,p.ly,p.lz);const g=i?p.gr:p.gl;if(g>0){F2.copy(i?this.hr:this.hl).applyMatrix4(bm);F1.lerp(F2,g)}
   PO.set(sx*.6,-.8,-.5).applyMatrix4(MY.makeRotationY(p.cy));this.limb(3+i*3,A1,F1,PO,'sh','el','ha','u','f',s);MX.copy(LQ);set(5+i*3,K2,MX,RJ['ha'+s])}}
 limb(o,a,t,pole,ja,jb,jc,k1,k2,s){const ra=RJ[ja+s],rb=RJ[jb+s],rc=RJ[jc+s],l1=ra.distanceTo(rb),l2=rb.distanceTo(rc);K1.subVectors(t,a);let d=K1.length();const m=(l1+l2)*.995;K1.divideScalar(d||1);if(d>m)d=m;if(d<.12)d=.12;K2.copy(a).addScaledVector(K1,d);
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));K3.copy(pole).addScaledVector(K1,-pole.dot(K1)).normalize();K4.copy(a).addScaledVector(K1,x).addScaledVector(K3,h);
  for(const[i,p0,p1,rk,rj]of[[o,a,K4,k1,ra],[o+1,K4,K2,k2,rb]]){K5.subVectors(p1,p0);LQ.copy(bas(K5,K3,LT)).multiply(REST[rk+s]);this.B[i].copy(LQ).setPosition(p0).multiply(MY.makeTranslation(-rj.x,-rj.y,-rj.z))}}}
const E1=new T.Euler(),A1=new T.Vector3(),A2=new T.Vector3(),F1=new T.Vector3(),F2=new T.Vector3(),PO=new T.Vector3(),K1=new T.Vector3(),K2=new T.Vector3(),K3=new T.Vector3(),K4=new T.Vector3(),K5=new T.Vector3(),LQ=new T.Matrix4(),LT=new T.Matrix4();

/* ───────── spray: hard droplets, torn sheets and soft mist, all from one little atlas ───────── */
const PN=touch?1300:2000,pw3=new Float32Array(6000),pp=new Float32Array(PN*3),pd=new Float32Array(PN*4),pv=[...Array(PN)].map(()=>({l:0,x:0,y:0,z:0,m:1,s:1,g:1,k:0,a:1,d:1}));let pI=0;
const sprTex=cTex(256,128,(g)=>{for(let k=0;k<2;k++){g.save();g.beginPath();g.rect(k*128,0,128,128);g.clip();g.translate(k*128+64,64);if(k){/* sheet of droplets */for(let i=0;i<420;i++){const a=Math.random()*TAU,r=Math.pow(Math.random(),.62)*60,z=.5+Math.random()*2.0*(1-r/75);g.globalAlpha=.35+.65*Math.random();g.fillStyle='#fff';g.beginPath();g.arc(Math.cos(a)*r,Math.sin(a)*r,z,0,7);g.fill()}for(let i=0;i<9;i++){const a=Math.random()*TAU,r=Math.random()*26,q=g.createRadialGradient(Math.cos(a)*r,Math.sin(a)*r,0,Math.cos(a)*r,Math.sin(a)*r,22);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1;g.fillStyle=q;g.fillRect(-64,-64,128,128)}}
  else for(let i=0;i<90;i++){const a=Math.random()*TAU,r=Math.pow(Math.random(),.6)*42,z=4+Math.random()*15,X=Math.cos(a)*r,Y=Math.sin(a)*r,q=g.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,'rgba(255,255,255,.17)');q.addColorStop(.6,'rgba(255,255,255,.07)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(-64,-64,128,128)}g.restore()}},{lin:true});
const pG=new T.BufferGeometry();pG.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pG.setAttribute('aD',new T.BufferAttribute(pd,4).setUsage(T.DynamicDrawUsage));
const pM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:sprTex},uK:{value:800},uA:{value:new T.Vector3()},uB:{value:new T.Vector3()}},vertexShader:'attribute vec4 aD;attribute vec3 aV;varying vec4 v;varying float vS;uniform float uK;void main(){v=aD;vec4 m=modelViewMatrix*vec4(position,1.);vS=1.;if(aD.w>.5){vec3 w=mat3(modelViewMatrix)*aV;vec2 sd=w.xy-m.xy/m.z*w.z;float sp=length(sd);if(sp>.4){v.z=atan(-sd.y,sd.x);vS=1.+min(2.1,sp*.22);}}float d=max(.5,-m.z);gl_PointSize=min(300.,aD.x*uK/d*(1.+(vS-1.)*.35));v.y*=smoothstep(.35,1.6,-m.z);vec4 p=vec4(m.xyz*max(.75,1.-aD.x*.45/d),1.);gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec4 v;varying float vS;uniform sampler2D t;uniform vec3 uA,uB;void main(){if(v.y<.004)discard;vec2 c=gl_PointCoord-.5;float s=sin(v.z),k=cos(v.z);vec2 q=mat2(k,-s,s,k)*c;q.y*=vS;if(abs(q.x)>.49||abs(q.y)>.49)discard;q+=.5;float a=texture2D(t,vec2((q.x+v.w)*.5,q.y)).a;vec3 col=mix(uB,uA,smoothstep(.42,-.38,c.y+c.x*.35));gl_FragColor=vec4(col,min(1.,a*1.25)*v.y);}'});
pG.setAttribute('aV',new T.BufferAttribute(pw3,3).setUsage(T.DynamicDrawUsage));const pts=new T.Points(pG,pM);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
/* k 0 mist, 1 droplets. grow g: how much it spreads. dr: air drag */
function spray(x,y,z,vx,vy,vz,life,size,k=0,a=1,g=1,dr=1){const i=pI=(pI+1)%PN,q=pv[i];pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;q.x=vx;q.y=vy;q.z=vz;q.l=q.m=life;q.s=size;q.k=k;q.a=a;q.g=g;q.d=dr;pd[i*4+2]=Math.random()*6.28;pd[i*4+3]=k}
function sprayStep(dt){for(let i=0;i<PN;i++){const q=pv[i];if(q.l<=0){pd[i*4+1]=0;continue}q.l-=dt;q.y-=(q.k?8.6:4.2)*dt;const e=Math.exp(-(q.k?.7:2.0)*q.d*dt);q.x*=e;q.z*=e;q.y*=Math.exp(-(q.k?.25:1.1)*dt);pw3[i*3]=q.x;pw3[i*3+1]=q.y;pw3[i*3+2]=q.z;pp[i*3]+=q.x*dt;pp[i*3+1]+=q.y*dt;pp[i*3+2]+=q.z*dt;const t=1-q.l/q.m;pd[i*4]=q.s*(.55+1.5*t*q.g);pd[i*4+1]=q.a*Math.min(1,t*9)*(1-t)*(1-t*.4)}
 pG.attributes.aV.needsUpdate=pG.attributes.position.needsUpdate=pG.attributes.aD.needsUpdate=true}
/* the wave throws its own water about: lip explosion, boil, and mist blown off the back */
let em1=0,em2=0,em3=0;function waveFx(dt){const H=W.H,k=H/2.6,q=touch?.75:1,L=W.L;if(W.on<.2)return;
 em1+=dt*170*q;while(em1>1){em1--;const f=Math.random(),d=-L*lerp(.80,1.75,f*f),s=W.C+d,z=W.W*hgt(d)*mr(.72,1.25);spray(-s,mr(.05,.5)*k,z,mr(-1.4,1.4),mr(2.2,6.2)*Math.sqrt(k),mr(.2,3.4)*Math.sqrt(k),mr(.5,1.0)*Math.sqrt(k),mr(.5,1.35)*k,Math.random()<.42?1:0,.9)}
 em2+=dt*74*q;while(em2>1){em2--;const cr=Math.random()<.45,d=-L*(cr?mr(.86,1.3):1.05)-(cr?0:Math.pow(Math.random(),1.6)*22*Math.sqrt(k)),s=W.C+d,h=hgt(d);spray(-s,h*(cr?mr(.8,1.08):mr(.05,.7)),h*(cr?mr(0,.5):mr(.5,1.7)),mr(-.8,.8),mr(.6,2.8)*Math.sqrt(k),mr(.3,1.7),mr(.6,1.2)*Math.sqrt(k),mr(.7,1.5)*k,Math.random()<.2?1:0,.62)}
 em3+=dt*30*q;while(em3>1){em3--;const d=mr(-L*.9,3.2),s=W.C+d,h=hgt(d);spray(-s,h*mr(.97,1.03),-.05,mr(-.4,.4),mr(.6,2.0)*Math.sqrt(k),mr(-4.8,-1.8)*Math.sqrt(k),mr(.5,1.1),mr(.18,.55)*k,Math.random()<.5?1:0,.40)}}
const splash=(x,y,z,n,p,sz)=>{for(let i=0;i<n;i++){const a=mr(0,TAU),v=mr(.4,1)*p;spray(x+Math.cos(a)*.3,y+mr(0,.4),z+Math.sin(a)*.3,Math.cos(a)*v*.7,mr(.5,1.1)*p,Math.sin(a)*v*.7,mr(.5,1.1),mr(.3,1)*sz,Math.random()<.55?1:0,.9)}};
/* tube spit: the wave blows its breath out behind you */
let spitT=0;function spitStep(dt){if(spitT<=0)return;spitT-=dt;const H=W.H,n=touch?3:5;for(let i=0;i<n;i++){const d=-W.L*mr(.35,.75),z=W.W*H*mr(.15,.6);spray(-(W.C+d),H*mr(.2,.65),z,-mr(15,25),mr(-.4,1.6),mr(-.6,1.4),mr(.4,.8),mr(.5,1.2)*H/2.6,Math.random()<.3?1:0,.45,1.3,.6)}}

/* ───────── the white line the board leaves, carried up the face by the moving water ───────── */
const WKN=70,wkG=new T.BufferGeometry(),wkP=new Float32Array(WKN*9),wkA=new Float32Array(WKN*9),wk=[];wkG.setAttribute('position',new T.BufferAttribute(wkP,3).setUsage(T.DynamicDrawUsage));wkG.setAttribute('aA',new T.BufferAttribute(wkA,3).setUsage(T.DynamicDrawUsage));{const I=[];for(let i=0;i<WKN-1;i++)for(let k=0;k<2;k++){const a=i*3+k;I.push(a,a+1,a+3,a+1,a+4,a+3)}wkG.setIndex(I)}
const wkM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3,uniforms:{tF:U.tF,uA:pM.uniforms.uA,uB:pM.uniforms.uB},vertexShader:'attribute vec3 aA;varying vec3 a;varying vec3 p;void main(){a=aA;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 a;varying vec3 p;uniform sampler2D tF;uniform vec3 uA,uB;void main(){vec3 f=texture2D(tF,vec2(a.y*.30,a.z*.16+a.y*.04)).rgb;float e=1.-abs(a.z);float th=1.04-a.x*.56;float c=smoothstep(th,th+.34,f.r*.80+f.b*.30+e*e*.34);gl_FragColor=vec4(mix(uB,uA,.35+.65*f.g),c*min(1.,a.x*1.5)*smoothstep(0.,.45,e)*.9);}'});
const wkMesh=new T.Mesh(wkG,wkM);wkMesh.frustumCulled=false;wkMesh.renderOrder=2;scene.add(wkMesh);
const LF=(d,o)=>{const H=hgt(d),sg=Math.pow(ss(W.st,0,d),1.35);o.L=lerp(4.35*H,2.9*H,sg);o.ze=lerp(4.2*H,H*.5*W.W*C0+1.6*H,sg);return o},LO={L:1,ze:1};
let wkS=0;function wakeAdd(s,q,pw,wd,up){const o=LF(s-W.C,LO);const lab=o.ze-(1-q)*o.L+W.cT;if(up&&wk[0]){Object.assign(wk[0],{s,lab,p:pw,w:wd,t:0,u:wkS});return}wk.unshift({s,lab,p:pw,w:wd,t:0,u:wkS});if(wk.length>WKN)wk.pop()}
function wakeStep(dt){let n=0;for(let i=0;i<WKN;i++){const e=wk[i];let ok=0;if(e){e.t+=dt;const d=e.s-W.C;if(d>-W.L*1.1&&e.p>.02){const o=LF(d,LO),q=1-(o.ze-(e.lab-W.cT))/o.L;if(q>.02&&q<1.2){frameAt(e.s,Math.min(q,1.1),V,V2,V3,V4);const f=(1-ss(.1,1.9,e.t))*e.p*ss(.02,.12,q)*ss(0,.035,e.t+(i?.03:0)),nx=wk[i+1]||wk[i-1]||e;let ts=nx.s-e.s,tq=(nx.lab-e.lab);const l=Math.hypot(ts,tq)||1;ts/=l;tq/=l;const w=e.w*(.40+e.t*2.3);
    for(let k=0;k<3;k++){const j=(i*3+k)*3,m=(k-1)*w;wkP[j]=V.x+V2.x*.02+(V3.x*-tq+V4.x*-ts)*m;wkP[j+1]=V.y+V2.y*.02+(V3.y*-tq+V4.y*-ts)*m;wkP[j+2]=V.z+V2.z*.02+(V3.z*-tq+V4.z*-ts)*m;wkA[j]=f;wkA[j+1]=e.u;wkA[j+2]=k-1}ok=1;n=i+1}}}
  if(!ok)for(let k=0;k<3;k++){const j=(i*3+k)*3,b=i?((i-1)*3+k)*3:0;wkP[j]=wkP[b];wkP[j+1]=wkP[b+1];wkP[j+2]=wkP[b+2];wkA[j]=0}}
 wkG.attributes.position.needsUpdate=wkG.attributes.aA.needsUpdate=true}
/* ───────── riding ───────── */
const GRB=[['Indy','r',[.02,.03,.24]],['Nose Grab','l',[1.05,.16,.05]],['Slob','l',[.40,.03,.25]],['Method','l',[.30,.03,-.24]],['Stalefish','r',[-.10,.03,-.24]],['Tail Grab','r',[-.55,.07,.12]]];
const gid=(x,y)=>Math.hypot(x,y)<.35?0:y>.55?1:y<-.55?5:x>0?2:Math.abs(y)>.25?3:4;
const BOOK=[['On the wave',[['Bottom Turn','Trick, low on the wave'],['Snap','Trick, up at the lip'],['Layback Snap','Snap right by the curl'],['Cutback','Trick, way out on the shoulder'],['Floater','Climb to the lip right as it breaks'],['Barrel','Pull back when the wave throws'],['Deep Barrel','Three seconds behind the curtain'],['Spat Out','Come out of a deep one']]],
 ['In the air',[['Straight Air','Hold right and hit the lip at speed'],['Air 180','Spin half way'],['Air 360','Spin all the way'],['Air 540','One and a half'],['Air 720','Two full spins'],['Backflip','Pull down in the air'],['Frontflip','Push up in the air'],['Rodeo','Flip and spin together']]],
 ['Grabs',GRB.map((g,i)=>[g[0],'Hold Trick in the air'+['',', stick up',', stick right',', stick up and left',', stick left',', stick down'][i]])]];
const GOT=new Set((store.get('book')||'').split('|').filter(Boolean)),BN=BOOK.reduce((a,b)=>a+b[1].length,0);
function learn(n){if(GOT.has(n)||!BOOK.some(b=>b[1].some(q=>q[0]===n)))return;GOT.add(n);store.set('book',[...GOT].join('|'));G.nw++}
const Q={},PF=new T.Vector3(),NF_=new T.Vector3(),TS=new T.Vector3(),TQ=new T.Vector3(),UP=new T.Vector3(0,1,0),FW=new T.Vector3(),RT=new T.Vector3(),UV=new T.Vector3();
const S={rig:new Rig(LOOK),in:{x:0,y:0,j:0,b:0},pos:new T.Vector3(),
 reset(s){Object.assign(this,{s,q:.04,th:-.5,v:W.vp*.9,m:'pop',t:0,qT:.42,lean:0,wr:0,pm:0,pc:0,bt:0,tb:0,tbM:0,fb:0,ay:0,az:0,avy:0,avz:0,spin:0,flip:0,rsp:0,rfl:0,at:0,tA:9,grab:null,gt:0,grabs:[],cr:0,ld:0,pj:0,pb:0,mul:1,mt:0,cmb:0,score:0,best:0,bestN:'',jp:0,rep:{},seen:new Set(),fl:0,fire:0,imm:0,hold:0,ts:0,vis:1,em:0,wa:0,yaw:0,rollX:0,flt:0,near:0,top:0});this.up=this.up||new T.Vector3(0,1,0);wk.length=0},
 d(){return this.s-W.C},
 pts(n,p,al){for(const a of al||[n]){if(!this.seen.has(a)){this.seen.add(a);p+=120}if(!G.demo)learn(a)}const jk=n.replace(/[\d.]+ s.*/,'').replace('Clean ',''),jr=this.rep[jk]=(this.rep[jk]||0)+1;this.jp+=p*Math.pow(.62,jr-1)*(jk.includes('Barrel')?.5:1);this.cmb=this.mt>0?this.cmb+1:1;this.mul=Math.min(5,this.cmb)*(this.fire>0?2:1);this.mt=4.6;const v=Math.round(p*this.mul/10)*10;this.score+=v;if(v>this.best){this.best=v;this.bestN=n}this.fl=Math.min(1,this.fl+p/4200);if(this.fl>=1&&this.fire<=0){this.fire=10;this.fl=1;snd('lit');say('In the zone','Double points',0,1)}else if(!G.demo){trick(n,v,this.mul);snd('good',Math.min(1,p/2400))}},
 step(dt){const I=this.in,d=this.d(),H=W.H,tr=I.j&&!this.pj;this.pj=I.j;this.mt=Math.max(0,this.mt-dt);if(!this.mt)this.cmb=0;this.ld=Math.max(0,this.ld-dt*2);this.imm=Math.max(0,this.imm-dt);if(this.fire>0){this.fire-=dt;this.fl=Math.max(0,this.fire/10);if(this.fire<=0)this.fl=0}
  if(I.b&&!this.pb&&this.pc<=0&&(this.m==='ride')){this.pm=1;this.pc=.62;snd('pump')}this.pb=I.b;this.pm=Math.max(0,this.pm-dt*1.5);this.pc-=dt;this.t+=dt;
  if(this.m==='pop'){/* paddle in, jump up, drop */const x=this.t/1.05;this.q=lerp(.05,.34,ss(.1,1,x));this.th=lerp(-.55,-.15,x);this.v=damp(this.v,W.vp*1.04,2,dt);this.s+=this.v*dt;if(x>=1){this.m='ride';this.t=0;this.th=-.4}}
  else if(this.m==='air')this.fly(dt);else if(this.m==='wipe')this.tumble(dt);else if(this.m==='out')this.kick(dt);else this.ride(dt,I,d,H,tr);
  this.place(dt)},
 ride(dt,I,d,H,tr){const hol=W.L>H*1.7,tube=d<-.7&&hol,k=ss(H*1.7,H*2.4,W.L);
  let dT=I.x<0?lerp(4.4,lerp(1.6,-W.L*.52,k),-I.x):lerp(4.4,14,I.x);if(this.pm>0)dT+=5*this.pm;
  const ml=frameAt(this.s,this.q,PF,NF_,TS,TQ),slope=clamp(TQ.y,-.2,1),vt=W.vp*(1+clamp((dT-d)*.085,-.36,.46));
  /* moves in progress */
  if(this.m==='snap'){const x=this.t/.66;this.th=this.t0+(this.t1-this.t0)*ss(.02,.78,x);this.v=lerp(this.v0*.62,this.v0*.8,x);this.s+=W.vp*lerp(.72,.95,x)*dt;this.q=clamp(this.q-Math.sin(this.th)*this.v*.42*dt/ml,.035,.8);this.lean=lerp(.72,.2,ss(.45,1,x));this.wr=Math.sin(Math.min(1,x*1.2)*PI);if(x<.86){const n=(touch?210:330)*dt*(this.pw||1)*(1.1-x);for(this.em+=n;this.em>1;this.em--){const a=lerp(.75,-.55,x)+mr(-.28,.28),v=(1.4+7.2*Math.pow(Math.random(),1.5))*(this.pw||1);spray(PF.x+mr(-.35,.35),PF.y+mr(-.05,.2),PF.z+mr(-.1,.2),-Math.sin(a)*v*.9-W.vp*.45,Math.cos(a)*v*.72,mr(-.8,2.4),mr(.4,.95),mr(.3,.95),Math.random()<.62?1:0,.95,.9)}}if(x>=1){this.m='ride';this.t=0;this.wr=0;this.qT=.45;this.hold=.35}this.wake(dt,1);return}
  if(this.m==='cut'){const x=this.t/1.75,b=ss(0,.36,x)*(1-ss(.62,1,x));this.th=-2.75*b+(x>.62?.25*Math.sin((x-.62)/.38*PI):0);this.v=lerp(W.vp*1.05,W.vp*.62,b);this.s+=W.vp*lerp(1.0,-.02,b)*dt;this.q=lerp(this.q0,.40,ss(0,.5,x))+.16*Math.sin(x*PI)-(x>.55?.10*Math.sin((x-.55)/.45*PI):0);this.lean=x<.5?-1.0*Math.sin(Math.min(1,x*2.4)*PI*.5):.9*Math.sin((x-.5)*2*PI*.5);if(b>.15&&b<.98){for(this.em+=(touch?110:170)*dt;this.em>1;this.em--){const v=mr(2,6.6);spray(PF.x+mr(-.3,.3),PF.y+.05,PF.z+.1,mr(-.7,.2)*v,mr(.5,1)*v,mr(.1,.9)*v,mr(.45,1),mr(.2,.65),Math.random()<.6?1:0,.9)}}if(x>=1){this.m='ride';this.t=0;this.qT=.42;this.pts('Cutback',620+Math.round(clamp(10-this.d(),0,8)*40))}this.wake(dt,1);if(this.d()<3.2)this.t=Math.max(this.t,1.09);return}
  if(this.m==='float'){const x=this.t/this.fT;this.s+=W.vp*1.12*dt;this.q=.03;this.th=0;this.v=W.vp*1.1;this.lean=.1*Math.sin(this.t*9);for(this.em+=60*dt;this.em>1;this.em--)spray(PF.x+.5,PF.y,PF.z,mr(1,4),mr(.5,2.5),mr(-.5,2.5),mr(.4,.8),mr(.2,.6),0,.8);if(x>=1||this.d()>2.2){this.m='ride';this.t=0;this.th=-1.0;this.qT=.55;this.imm=.5;this.pts('Floater',700+Math.round(this.t*400));this.ld=.6}this.wake(dt,.5);return}
  this.hold=Math.max(0,this.hold-dt);
  if(tr&&!G.demo||tr&&G.demo){if(this.q<.36&&!tube){const deep=d<2.6,pw=clamp(this.v/W.vp,.7,1.5)*(this.bt>0?1.25:1);this.m='snap';this.t=0;this.t0=Math.max(this.th,.35);this.t1=-.72;this.v0=this.v;this.pw=pw;snd('snap',pw);buzz(22);G.sh=Math.max(G.sh,.28);this.pts(deep?'Layback Snap':'Snap',Math.round((520+520*clamp(1-Math.abs(d-1.5)/7,0,1))*pw),[deep?'Layback Snap':'Snap']);this.bt=0;return}
   if(d>8.2&&!tube){this.m='cut';this.t=0;this.q0=this.q;snd('carve');buzz(14);return}
   if(!tube&&this.bt<=0){this.bt=1.5;this.pm=Math.max(this.pm,.5);snd('carve',.7);buzz(12);this.pts('Bottom Turn',140)}}
  if(this.bt>0){this.bt-=dt;if(this.q<.10||I.y<-.5)this.bt=Math.min(this.bt,.35)}
  /* steering: the stick points the nose up or down; let go and he holds his line */
  let th;const lo=tube?.30:.05;if(this.bt>.35&&I.y>-.5)th=1.12;else if(Math.abs(I.y)>.12&&!(this.hold>0&&I.y>0)){th=I.y>0?I.y*1.12:I.y*1.05;this.qT=clamp(this.q-I.y*.12,tube?.40:.16,.66)}else th=clamp((this.q-this.qT)*4.2,-.75,.75);
  if(this.q<lo+.05&&th>0&&!(this.v>W.vp*.92&&I.y>.45||this.bt>.35))th=-.35;if(tube&&this.q<.36&&th>0)th=-.25;if(this.q>.74&&th<0)th=Math.max(th,.18);
  const o=this.th;this.th+=clamp(th-this.th,-1,1)*Math.min(1,(tube?4.2:5.4)*dt)*1.15;const tr_=(this.th-o)/Math.max(dt,.001);this.lean=damp(this.lean,clamp(tr_*.42,-1.1,1.1)+(this.bt>.4&&this.q>.3?.55:0),9,dt);
  this.v+=(vt-this.v)*1.7*dt-5.6*Math.sin(this.th)*slope*dt+(this.pm>.75?9*dt:0);if(this.q>.70)this.v-=3.5*(this.q-.70)*10*dt*.3;this.v=clamp(this.v,W.vp*.5,W.vp*1.75);
  const bg=clamp((H-2.8)*.12,0,.6);this.s+=this.v*lerp(Math.cos(this.th),1,bg)*dt;this.q=clamp(this.q-Math.sin(this.th)*this.v*.62*(1+bg*.7)*dt/ml,.03,.84);
  /* off the top */
  if(this.q<=.05&&this.th>.30){if(d<1.3&&d>-W.L*.6&&!tube&&W.L<H*3.4){this.m='float';this.t=0;this.fT=clamp((1.8-d)*.34+.55,.6,1.5);snd('carve');return}
   if(this.v>W.vp*.90&&d>-.4){this.launch(Math.min(1.15,this.th));return}this.th=-.3;this.qT=.4}
  /* behind the curtain */
  if(tube&&this.q>.2){this.tb+=dt;const deep=clamp(-d/W.L,0,1);this.tbM=Math.max(this.tbM,deep);this.score+=dt*320*(1+deep)*clamp(this.mul,1,2);this.jp+=dt*110*(1+deep);this.fl=Math.min(1,this.fl+dt*.10);if(this.tb>.45&&!G.demo&&G.tl<=0){trEl.className='live';trEl.textContent='Barrel '+this.tb.toFixed(1)+' s'}}
  else if(this.tb>0&&d>.1){if(this.tb>.55){const t=this.tb,sp=this.tbM>.66&&t>1.4,al=['Barrel'];if(t>=3)al.push('Deep Barrel');if(sp){al.push('Spat Out');spitT=.55;snd('spit');G.sh=.5}this.pts((t>=3?'Deep ':'')+'Barrel '+t.toFixed(1)+' s'+(sp?', spat out':''),Math.round((520*Math.pow(t,1.25)+(sp?500:0))/10)*10,al)}this.tb=0;this.tbM=0}
  /* the foam wants you */
  const lim=lerp(-(1.2+H*.50*df.gr),-W.L*(.80+.05*df.gr),ss(H*1.15,H*1.8,W.L)),nr=clamp((lim+2.4-d)/2.4,0,1.4);this.near=damp(this.near,nr,8,dt);if(d<lim){this.fb+=dt;this.v+=dt*(DI===0?9:DI===1?4:1.5);if(this.fb>.34*df.gr){this.wipe(hol?'Eaten by the foam ball':'Caught by the curl');return}}else this.fb=Math.max(0,this.fb-dt);
  this.wake(dt,clamp(.35+Math.abs(this.lean)*.8,0,1));
  const hard=Math.abs(this.lean);for(this.em+=dt*(touch?46:80)*(hard*1.5+(this.v/W.vp-.7)*.5+this.pm*.8);this.em>1;this.em--){const sd=Math.sign(this.lean||1),v=mr(.6,3.4)*(.35+hard);spray(this.pos.x+FW.x*-.55+mr(-.12,.12),this.pos.y+.02,this.pos.z+FW.z*-.55+mr(-.1,.1),-this.v*mr(.12,.45),mr(.4,1)*v+.4,mr(-.2,.9)*v+(sd<0?1:.2),mr(.28,.7),mr(.08,.34)*(1+hard),Math.random()<.7?1:0,.85)}},
 wake(dt,p){this.wa-=dt;const n=this.wa<=0;wkS+=this.v*dt;if(n)this.wa=.035;wakeAdd(this.s-Math.cos(this.th)*.42,this.q+Math.sin(this.th)*.10,.55+.45*p,.10+.22*p,!n)},
 launch(a){this.m='air';this.t=0;this.at=0;this.ay=hgt(this.d());this.az=-.02;const b=this.v/W.vp;this.avy=clamp((3.0+2.4*Math.sin(a)*b)*Math.pow(W.H/2.5,.28)+(W.rp||0)*1.15+(this.bt>0?.6:0),3.4,8.2);this.avz=-.35;this.vx=this.v*.80+W.vp*.14;this.spin=this.flip=this.rsp=this.rfl=0;this.grab=null;this.grabs=[];this.gh=this.in.j;this.bt=0;this.top=0;snd('pop',1);buzz(18);splash(PF.x,PF.y,PF.z,touch?18:30,3.6,.6)},
 eta(){let y=this.ay,vy=this.avy,t=0;const L=hgt(this.d())*.80;while(t<3){t+=.04;vy-=8.4*.04;y+=vy*.04;if(vy<0&&y<L)break}return t},
 fly(dt){const I=this.in;this.at+=dt;this.tA=this.eta();const rm=this.tA,sx=I.x,sy=I.y,Sx=8.2,F=6.6,late=rm<.34&&!(Math.abs(sx)>.5||Math.abs(sy)>.5)||rm<.17;
  if(Math.abs(sx)>.2&&!late)this.rsp=damp(this.rsp,sx*Sx,6,dt);else{const t=Math.round((this.spin+this.rsp*.16)/PI)*PI;this.rsp=damp(this.rsp,clamp((t-this.spin)*Math.max(5.5,1.5/Math.max(rm,.1)),-Sx*1.15,Sx*1.15),13,dt)}
  if(Math.abs(sy)>.45&&!late&&this.at>.10&&this.fy)this.rfl=damp(this.rfl,sy*F,5.5,dt);else{const t=Math.round((this.flip+this.rfl*.3)/TAU)*TAU;this.rfl=damp(this.rfl,clamp((t-this.flip)*Math.max(4,1.8/Math.max(rm,.1)),-F*1.25,F*1.25),12,dt)}if(Math.abs(sy)<.3)this.fy=1;
  this.spin+=this.rsp*dt;this.flip+=this.rfl*dt;if(this.gh&&!I.j)this.gh=0;if(I.j&&!this.gh&&!this.grab&&rm>.28){this.grab=GRB[gid(I.x,I.y)];this.gt=0;snd('ui')}else if(this.grab){this.gt+=dt;if(!I.j||rm<.18){if(this.gt>.12)this.grabs.push([this.grab[0],180+Math.round(this.gt*42)*10]);this.grab=null;this.gh=I.j}}
  this.avy-=8.4*dt;this.ay+=this.avy*dt;const want=hgt(this.d())*.30;this.avz=damp(this.avz,this.avy<0?(want-this.az)*2.6:-.25,3,dt);this.az+=this.avz*dt;this.vx=damp(this.vx,W.vp*1.02+clamp((4.5-this.d())*.35,-1.5,2.2),1.2,dt);this.s+=this.vx*dt;this.top=Math.max(this.top,this.ay-hgt(this.d()));this.lean=damp(this.lean,0,4,dt);if(!G.demo)live(this);
  if(this.avy<0){const d=this.d();let q=.05,b=9,bq=.2;for(;q<.62;q+=.03){face(d,q,FG.a);const e=Math.abs(FG.a.z-this.az);if(e<b){b=e;bq=q}}face(d,bq,FG.a);if(this.ay<=FG.a.y+.05){this.q=Math.max(.10,bq);this.land()}}},
 land(){const es=Math.abs(wrap(this.spin,PI)),ef=Math.abs(wrap(this.flip,TAU)),tol=df.ld,hs=Math.round(this.spin/PI),fl=Math.round(this.flip/TAU);if(this.grab){if(this.gt>.12)this.grabs.push([this.grab[0],180+Math.round(this.gt*42)*10]);this.grab=null}
  if(ef>1.15*tol||es>1.10*tol||this.d()<-1.8){this.wipe(this.d()<-1.8?'Landed behind the curl':'Bad landing');return}
  this.m='ride';this.t=0;this.th=-.75;this.v=W.vp*1.05;this.qT=.52;this.ld=1;this.imm=.7;this.yaw=0;this.spin=this.flip=0;snd('land',.7);buzz(26);G.sh=Math.max(G.sh,.3);splash(this.pos.x,this.pos.y,this.pos.z,touch?22:34,3.4,.7);
  const n=[],al=[];let p=260+Math.round(this.top*260);const a=Math.abs(hs),f=Math.abs(fl);if(f&&a){n.push('Rodeo '+a*180);al.push('Rodeo');p+=1500*f+a*260}else if(f){n.push((f>1?'Double ':'')+(fl>0?'Frontflip':'Backflip'));al.push(fl>0?'Frontflip':'Backflip');p+=1350*f}else if(a){n.push('Air '+a*180);al.push('Air '+Math.min(4,a)*180);p+=a*330+(a>2?(a-2)*250:0)}else if(!this.grabs.length){n.push('Straight Air')}al.push('Straight Air');for(const[g,v]of this.grabs){n.push(g);al.push(g);p+=v}const cl=es<.22&&ef<.22&&(a||f);if(cl)p=Math.round(p*1.2);this.pts((cl?'Clean ':'')+n.join(' '),Math.round(p/10)*10,al)},
 wipe(why){if(this.m==='wipe'||this.m==='out')return;if(this.imm>0&&!why.startsWith('Bad'))return;this.m='wipe';this.t=0;hT=Math.min(hT,.01);this.why=why;this.wy=this.pos.y+.3;this.wz=this.pos.z;this.wv=3.4;this.tb=0;snd('crash');buzz([30,40,60]);G.sh=.9;splash(this.pos.x,this.pos.y,this.pos.z,touch?50:80,4.6,1.1);if(!G.demo){trick('Wipeout',why,0)}G.over(why)},
 tumble(dt){this.s+=damp(this.v,2,1.4,Math.min(this.t,1.5))*dt;this.wv-=9*dt;this.wy+=this.wv*dt;this.wz+=1.2*dt;const h=.35+chop(-this.s,this.wz);if(this.wy<h){this.wy=damp(this.wy,h-.55,3,dt);if(this.wv<-1&&this.t>.2){this.wv=0;splash(-this.s,h,this.wz,touch?26:44,4,1)}this.vis=0}if(this.t<1.1&&Math.random()<.7)splash(-this.s+mr(-.6,.6),h,this.wz,2,2.6,.9)},
 kick(dt){this.th=damp(this.th,.7,4,dt);this.v=damp(this.v,W.vp*.75,1,dt);this.s+=this.v*dt;this.q=Math.max(.03,this.q-dt*.35);this.wake(dt,.4)},
 finish(){if(this.m==='wipe'||this.m==='out')return;if(this.tb>.55)this.pts('Barrel '+this.tb.toFixed(1)+' s',Math.round(520*Math.pow(this.tb,1.25)/10)*10,['Barrel']);this.tb=0;this.m='out';this.t=0},
 place(dt){const P=this.pos,air=this.m==='air',k=dt?dt:.016;let f=FW,cv=clamp(this.lean,-1.3,1.3);
  if(this.m==='wipe'){P.set(-this.s,this.wy,this.wz);f.set(-1,0,0);UV.copy(UP)}
  else if(air){P.set(-this.s,this.ay,this.az);f.set(-1,clamp(this.avy*.07,-.55,.55),0).normalize();UV.set(0,1,.0).addScaledVector(f,-f.y).normalize()}
  else{frameAt(this.s,this.q,PF,NF_,TS,TQ);P.copy(PF);f.copy(TS).multiplyScalar(Math.cos(this.th)).addScaledVector(TQ,Math.sin(this.th)).normalize();{const sn=this.m==='snap'?Math.sin(Math.min(1,this.t/.66)*PI):0;UV.copy(NF_).multiplyScalar(lerp(.66,.34,sn)).addScaledVector(UP,lerp(lerp(1.0,.62,ss(.16,.42,this.q)),1.0,sn))};UV.addScaledVector(f,-UV.dot(f)).normalize()}
  const e=1-Math.exp(-(air?7:16)*k);this.up.lerp(UV,dt?e:1).addScaledVector(f,-this.up.dot(f)).normalize();RT.crossVectors(f,this.up);const M=this.rig.g.matrix.makeBasis(f,this.up,RT),pv=air||this.m==='wipe'?.75:0;
  M.setPosition(P.x+this.up.x*(pv+.0),P.y+this.up.y*pv,P.z+this.up.z*pv);if(!pv)M.elements[12]-=NF_.x*.055,M.elements[13]-=NF_.y*.055,M.elements[14]-=NF_.z*.055;
  if(this.m==='wipe'){const x=Math.min(1,this.t/1.1);M.multiply(MX.makeRotationZ(-x*7)).multiply(MX.makeRotationX(x*4))}else if(this.flip)M.multiply(MX.makeRotationZ(-this.flip));
  if(air)M.multiply(MX.makeRotationY(-this.spin));if(pv)M.multiply(MX.makeTranslation(0,-pv,0));if(cv)M.multiply(MX.makeRotationX(cv*.62));
  this.rig.g.matrixWorldNeedsUpdate=true;this.rig.g.visible=!!this.vis;this.pose(k,cv);U.uRd.value.set(this.s,air?hgt(this.d()):P.y,air?.4:P.z,this.vis?(air?.35:1):0)},
 pose(dt,cv){this.pd=damp(this.pd||0,(this.m==='ride'||this.m==='snap')&&!(this.tb>0)?clamp((-FW.y-.18)*1.35,0,.85):0,12,dt);const p=this.rig.p,t=G.t,q=Q,tube=this.tb>0,b=Math.sin(t*7.3)*.012,pump=this.pm>.0?Math.sin(this.pm*PI)*.28:0;
  Object.assign(q,{c:.50+b+this.ld*.34+Math.abs(cv)*.16-pump,yaw:.62,cy:1.02,cp:.44+this.ld*.22,cr:-.06,hy:1.32,hp:-.10,hx:.04,hz:-.07,lx:.62,ly:.98,lz:.16,rx:-.50,ry:1.12,rz:-.04,gl:0,gr:0,bx:0,by:0,bz:0,ba:0,bb:0,bc:0,w:.31,bf:0,det:0});
  if(this.m==='ride'){const u=this.th;q.ly+=clamp(u,-1,1)*.22;q.ry-=clamp(u,-1,1)*.10;if(this.q<.2)q.c-=.06}
  if(cv>.25){q.cp+=.16*cv;q.lz+=.24*cv;q.ly-=.16*cv;q.lx-=.12*cv;q.ry+=.16*cv;q.hz+=.05}else if(cv<-.25){const a=-cv;q.cp-=.22*a;q.rz-=.30*a;q.ry-=.14*a;q.ly+=.22*a;q.hz-=.10*a}
  if(this.m==='pop'){const x=clamp(this.t/.5,0,1);q.c=lerp(1.0,.62,x);q.cp=lerp(1.25,.6,x);q.ly=lerp(.35,.95,x);q.ry=lerp(.35,1.05,x);q.lx=lerp(.35,.6,x);q.rx=lerp(.05,-.5,x)}
  if(this.m==='snap'){const w=this.wr;q.c=lerp(.68,.44,ss(.15,.6,this.t/.66))+.3*ss(.7,1,this.t/.66);q.cy=1.02+.55*w;q.yaw=.6-.25*w;q.cp=.30;q.cr=-.34*w;q.lx=.36;q.ly=1.30+.15*w;q.lz=.46;q.rx=-.42;q.ry=.86-.34*w;q.rz=-.42*w;q.hy=1.55;q.hz=-.16*w}
  if(this.m==='cut'){const x=this.t/1.75,s=Math.sin(x*PI);q.c=.60+.1*s;q.cy=1.02-.75*s;q.hy=1.32-1.5*s;q.lx=.40;q.lz=-.30*s+.1;q.ly=1.12;q.rx=-.62;q.ry=1.22;q.rz=.34*s}
  if(this.m==='float'){q.c=.44;q.lx=.80;q.rx=-.78;q.ly=1.30+.1*Math.sin(t*8);q.ry=1.30-.1*Math.sin(t*8);q.lz=.05;q.rz=.05}
  if(tube){const l=ss(0,.5,this.tb);q.c=lerp(q.c,.84+.02*Math.sin(t*5),l);q.cp=lerp(q.cp,.74,l);q.lx=.60;q.ly=.66;q.lz=-.02;q.rx=lerp(q.rx,-.34,l);q.ry=lerp(q.ry,.62,l);q.rz=lerp(q.rz,.58,l);q.hp=-.42*l;q.hy=1.45}
  if(this.m==='wipe'){const x=Math.min(1.2,this.t);q.det=1;q.bx=.5+2.1*x;q.by=.35+1.3*x-1.2*x*x;q.bz=.5*x;q.ba=x*2.6;q.bb=x*3.4;q.c=.3;q.cp=.7;const w=Math.sin(this.t*13);q.lx=.62;q.ly=1.5+.25*w;q.lz=.25;q.rx=-.62;q.ry=1.45-.25*w;q.rz=.2;q.hy=.3}
  if(this.m==='out'){q.c=.25;q.cp=.1;q.lx=.4;q.rx=-.4;q.ly=1.86+.08*Math.sin(t*7);q.ry=1.86+.08*Math.cos(t*7);q.hy=.6}
  if(this.m==='air'){const u=clamp(this.at*3,0,1),r=clamp(Math.abs(this.rsp)/7,0,1),fl=clamp(Math.abs(this.rfl)/6,0,1);q.c=lerp(.40,.70+.18*fl,u);q.cp=.42+.3*fl;q.cy=.9-.6*Math.sign(this.rsp)*r*.6;q.hy=lerp(1.2,1.2*Math.sign(-this.rsp||1),r);q.lx=.62-.2*r;q.rx=-.62+.2*r;q.ly=1.24-.2*r;q.ry=1.26-.2*r;q.lz=.28;q.rz=.12;if(this.tA<.32&&this.avy<0){q.c=.32;q.ly=1.15;q.ry=1.15}
   if(this.grab){const[,h,at]=this.grab,l=h==='l';q.c=1;q.cp=.92;(l?this.rig.hl:this.rig.hr).set(...at);if(l){q.gl=1;q.rx=-.55;q.ry=1.5;q.rz=-.15;q.cr=-.2}else{q.gr=1;q.lx=.55;q.ly=1.5;q.lz=-.1;q.cr=.2}if(at[0]>.8)q.cr=-.75;if(at[2]<0){q.bb=-.32;q.cp=.7}else q.bb=.16;q.hz=at[2]<0?0:-.12}}
  if(this.pd>.02&&this.m!=='air'&&this.m!=='wipe'){const u=this.pd;q.hx-=.42*u;q.cr+=.75*u;q.c+=.16*u;q.lx-=.16*u;q.rx-=.10*u;q.ry+=.10*u}
  const e=1-Math.exp(-(this.m==='snap'||this.m==='wipe'?16:this.grab?13:11)*dt);for(const n in q)p[n]+=(q[n]-p[n])*e;this.rig.solve()}};
/* ───────── sound ───────── */
const A={on:false,mute:store.get('mute')==='1'};
function audio(){if(A.on){A.c.resume&&A.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const c=A.c=new C();A.on=true;A.m=c.createGain();A.m.gain.value=A.mute?0:.85;const cp=c.createDynamicsCompressor();A.m.connect(cp);cp.connect(c.destination);
 const nb=A.nb=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=nb.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=(b+.02*w)/1.02;d[i]=w*.6+b*1.4}
 const lay=(ty,f,q)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;const b=c.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(A.m);s.start(0,Math.random()*2);return{b,g}};
 A.sea=lay('lowpass',420,.4);A.roar=lay('lowpass',160,.9);A.hiss=lay('highpass',2600,.5);A.edge=lay('bandpass',1500,.7);A.wind=lay('bandpass',520,.6);
 A.mu=c.createGain();A.mu.gain.value=.36;A.lp=c.createBiquadFilter();A.lp.type='lowpass';A.lp.frequency.value=16000;A.mu.connect(A.lp);A.lp.connect(A.m);
 /* a small spring tank for the guitar */const len=c.sampleRate*1.5|0,ir=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const o=ir.getChannelData(k);for(let i=0;i<len;i++){const t=i/c.sampleRate;o[i]=(Math.random()*2-1)*Math.exp(-t*3.6)*(.55+.45*Math.sin(t*(170+k*23)*(1+t*1.7)))}}const rv=c.createConvolver();rv.buffer=ir;const rg=c.createGain();rg.gain.value=.55;A.rv=c.createGain();A.rv.connect(rv);rv.connect(rg);rg.connect(A.mu);
 A.pl={};A.nx=c.currentTime+.1;A.st=0}catch(e){A.on=false}}
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(ty,f0,f1,t,d,v,out,a=.004){const o=A.c.createOscillator(),g=A.c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,a,d,v);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+d+.05)}
function noise(ty,f,q,t,d,v,out,f1){const s=A.c.createBufferSource();s.buffer=A.nb;const b=A.c.createBiquadFilter();b.type=ty;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+d);b.Q.value=q;const g=A.c.createGain();env(g,t,.002,d,v);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d+.06)}
/* plucked string, worked out once per note */
function pluck(m,bright){const k=m+(bright?'b':'');if(A.pl[k])return A.pl[k];const c=A.c,sr=c.sampleRate,f=440*2**((m-69)/12),n=Math.round(sr/f),len=sr*(bright?.9:1.3)|0,b=c.createBuffer(1,len,sr),o=b.getChannelData(0),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=(Math.random()*2-1)*(bright?1:.8)+Math.sin(i/n*TAU)*.3;const pk=n*.18|0;for(let i=n-1;i>=pk;i--)r[i]-=r[i-pk]*.7;let p=0,l=0;for(let i=0;i<len;i++){const v=r[p],w=r[(p+1)%n];const x=(v*(bright?.52:.5)+w*(bright?.476:.494));r[p]=x*.9985;o[i]=v*Math.min(1,i/60);p=(p+1)%n}return A.pl[k]=b}
function gtr(m,t,v,bright=1,wet=.6){const c=A.c,s=c.createBufferSource(),g=c.createGain(),b=c.createBiquadFilter();s.buffer=pluck(m,bright);b.type='peaking';b.frequency.value=1500;b.gain.value=5;g.gain.value=v;s.connect(b);b.connect(g);g.connect(A.mu);if(wet){const w=c.createGain();w.gain.value=wet;g.connect(w);w.connect(A.rv)}s.start(t)}
function snd(k,v=1){if(!A.on||A.mute||G.demo&&k!=='ui')return;const t=A.c.currentTime,m=A.m;switch(k){case'pop':noise('bandpass',1200,.8,t,.22,.5,m,4200);break;case'land':noise('lowpass',1500,.5,t,.4,.8*v,m,200);tone('sine',90,42,t,.18,.5*v,m);break;case'snap':noise('highpass',900,.6,t,.55,.75*v,m,3800);noise('lowpass',900,.6,t,.3,.5,m,180);break;case'carve':noise('bandpass',1500,.8,t,.6,.42*v,m,700);break;case'pump':noise('bandpass',900,1,t,.25,.35,m,2400);break;case'spit':noise('bandpass',700,.8,t,1.0,1.1,m,3000);noise('lowpass',300,.7,t,.8,.9,m,90);break;case'crash':noise('lowpass',1900,.5,t,1.5,1.1,m,140);tone('sine',80,30,t,.6,.8,m);break;
 case'good':[0,4,7].forEach((n,i)=>tone('triangle',523*2**(n/12),523*2**(n/12),t+i*.055,.22,.15,m));break;case'lit':[0,4,7,12,16].forEach((n,i)=>tone('triangle',392*2**(n/12),392*2**(n/12),t+i*.06,.3,.16,m));break;case'horn':for(const f of[233,294])tone('sawtooth',f,f*.99,t,1.0,.09,m,.03);break;case'ui':tone('triangle',660,660,t,.08,.15,m)}}
const buzz=p=>{try{navigator.vibrate&&!G.demo&&navigator.vibrate(p)}catch(e){}};
/* surf rock: tremolo-picked lead, twang bass, tom-heavy beat. One tune for each break */
const SONG=[{b:150,r:40,ch:[0,0,5,5,0,0,7,5],m:[0,4,7,9],l:[12,16,14,12,19,16,14,12]},{b:168,r:40,ch:[0,0,1,1,0,0,-2,-1],m:[0,4,7,10],l:[12,13,16,17,19,17,16,13]},{b:132,r:43,ch:[0,9,5,7,0,9,5,7],m:[0,4,7,11],l:[19,16,14,16,12,11,7,9]},{b:176,r:38,ch:[0,0,-4,-4,3,3,-2,-1],m:[0,3,7,10],l:[12,14,15,19,20,19,15,14]}];
function music(){if(!A.on||document.hidden)return;const c=A.c,Z=SONG[BI],q=60/Z.b/4;if(A.nx<c.currentTime-.3)A.nx=c.currentTime+.05;while(A.nx<c.currentTime+.16){const i=A.st%16,bar=A.st/16|0,t=A.nx,o=A.mu,rt=Z.r+Z.ch[bar%8],full=bar%16>=2||bar>16;
  if(i===0||i===8||(i===10&&bar%2))tone('sine',125,44,t,.2,.85,o,.002);if(i===4||i===12||(i===6&&bar%4===3)){noise('highpass',1500,.7,t,.15,.5,o);tone('triangle',220,160,t,.09,.3,o)}if(bar%8===7&&i>7)tone('sine',210-(i-8)*13,90,t,.16,.5,o,.002);if(i%2===0)noise('highpass',8200,.8,t,i%4===2?.09:.03,.13,o);
  if([0,3,6,8,11,14].includes(i))gtr(rt-12+(i===6?7:i===14?5:0),t,.62,0,.1);
  if(full&&(i===2||i===6||i===10||i===14))for(const n of Z.m)gtr(rt+12+n,t+n*.0011,.10,1,.5);
  if(bar%16>=4){const n=rt+Z.l[(A.st/2|0)%8]+(bar%4===3&&i>8?12:0);gtr(n+12,t,i%2?.13:.20,1,.75)}
  A.st++;A.nx+=q}}
function audioStep(){if(!A.on)return;const c=A.c,t=c.currentTime,s=(x,v)=>x.setTargetAtTime(v,t,.08),pl=G.mode==='play'&&!G.demo,d=S.d(),tb=clamp(S.tb*2,0,1),cl=clamp(1-(d+1)/14,0,1),big=clamp(W.H/4,.7,1.6);s(A.sea.g.gain,pl?.30:.16);s(A.roar.g.gain,pl?(.18+.55*cl+.35*tb)*big:.12);s(A.roar.b.frequency,140+120*cl+90*tb);s(A.hiss.g.gain,pl?.02+.05*cl+.05*tb:.01);s(A.edge.g.gain,pl&&S.m==='ride'?.05+.20*Math.abs(S.lean):0);s(A.edge.b.frequency,1100+900*Math.abs(S.lean));s(A.wind.g.gain,pl&&S.m==='air'?.35:.03);s(A.lp.frequency,pl&&(tb>.5)?620:pl&&S.m==='wipe'&&S.t>.3?380:pl?16000:6500);music()}

/* ───────── game state ───────── */
const G={mode:'load',t:0,demo:true,sh:0,tl:0,fov:62,nw:0,wave:0,waves:[],seg:0,end:0,next:0,loading:true,over(why){if(this.demo){this.next=2.2;return}this.end=2.5;this.why=why}};
const KEY={},TP={x:0,y:0,j:0,b:0},HN={};
let hT=0;function hint(k,t,n=1){if(G.demo||(HN[k]||0)>=n)return;HN[k]=(HN[k]||0)+1;$('hint').firstElementChild.textContent=t;$('hint').classList.add('on');hT=3.6}
const fm=n=>Math.round(n).toLocaleString('en-US');
const trEl=$('tr');function trick(n,p,m){say(n,typeof p==='number'?'+'+fm(p)+(m>1?'  ×'+m:''):p)}
function say(n,b){if(G.demo)return;trEl.className='';trEl.innerHTML='';trEl.append(n);const e=document.createElement('b');e.textContent=b;trEl.append(e);void trEl.offsetWidth;trEl.className='a';G.tl=1.35}
function live(r){if(G.tl>0)return;const d=Math.floor(Math.abs(r.spin)/PI+.35)*180,f=Math.floor(Math.abs(r.flip)/TAU+.3),a=[];if(f)a.push(r.flip>0?'Frontflip':'Backflip');if(d)a.push(d);if(r.grab)a.push(r.grab[0]);const t=a.join(' ');if(t&&t!==G.lv){G.lv=t;trEl.className='live';trEl.textContent=t}}
/* the wave changes shape as it runs down the reef: w wall, t tube, T big tube, r ramp, R big ramp */
const SEG={w:{L:1.35,v:.96,h:1,rp:0,n:72},t:{L:3.0,v:1.0,h:1.06,rp:0,n:86},T:{L:4.1,v:1.05,h:1.14,rp:0,n:104},r:{L:.95,v:.93,h:.97,rp:.8,n:66},R:{L:.85,v:.95,h:1.04,rp:1.4,n:74}};
let secs=[];function layout(n){secs=[];let s=0,off=(G.wave*3)%br.plan.length;const N=MODE==='free'||G.demo?400:n;for(let i=0;i<N;i++){const k=i===0?'w':br.plan[(i+off)%br.plan.length],z=SEG[k];secs.push({k,s0:s,s1:s+=(i===0?52:z.n)*Math.pow(W.H0/2.6,.45)})}G.len=MODE==='free'||G.demo?1e9:s}
let si=0;function waveStep(dt){while(si<secs.length-1&&W.C>secs[si].s1)si++;const c=secs[si],z=SEG[c.k],k=1-Math.exp(-1.15*dt);W.vp=damp(W.vp,br.vp*z.v*df.v,1.1,dt);const kh=W.on;W.H=damp(W.H,W.H0*z.h*kh,W.on<1?.8:.9,dt);W.L=damp(W.L,W.H0*z.L*(br.k==='big'?.62:1),.95,dt);W.rp=damp(W.rp,z.rp,1.2,dt);W.C+=W.vp*dt;W.cT+=br.c*dt;
 U.uT.value+=dt;U.uC.value=W.C;U.uH.value=W.H;U.uL.value=W.L;U.uW.value=W.W;U.uSh.value=W.sh;U.uSt.value=W.st;U.uCT.value=W.cT;
 if(!G.demo&&S.m==='ride'){const nx=secs[si+1],g=nx?nx.s0-W.C:99;if((c.k==='t'||c.k==='T')&&W.C-c.s0>4&&W.C-c.s0<30)hint('tube',touch?'It is throwing! Pull the stick back to stall into the tube':'It is throwing! Hold S to stall into the tube',2);if((c.k==='r'||c.k==='R')&&W.C-c.s0>4&&W.C-c.s0<30)hint('ramp',touch?'Ramp section. Pump, then hold right to fly off the lip':'Ramp section. Shift for speed, then hold D to fly off the lip',2);const T_=nx&&g<18?{t:'Tube coming',T:'Big tube coming',r:'Ramp coming',R:'Big ramp coming'}[nx.k]:'';put('nx',$('nx'),G.tl>0?'':T_||'')}else put('nx',$('nx'),'')}
async function loadBreak(i){G.loading=true;BI=i;br=BREAKS[i];store.set('break',i);const K=await loadSky(br.sky);skyM.uniforms.t.value=K.b;skyM.uniforms.tL.value=K.t;U.tL.value=K.t;scene.environment=K.env;setBreak();const n=br.sky;pM.uniforms.uA.value.set(...(n==='day'?[1,1,1]:n==='sun'?[1,.87,.74]:[.93,.95,.97]));pM.uniforms.uB.value.set(...(n==='day'?[.72,.83,.90]:n==='sun'?[.62,.56,.66]:[.62,.67,.71]));for(const m of[S.rig.mat,S.rig.bm])m.envMapIntensity=n==='day'?.9:.8;G.loading=false;G.bk=i}
function newWave(demo){W.H0=br.H*(demo?1:1);W.H=W.H0;W.on=1;W.vp=br.vp*df.v*.95;W.C=0;W.cT=0;W.L=W.H0*1.3;W.rp=0;si=0;layout(6);for(const q of pv)q.l=0;spitT=0;S.reset(6.5);S.vis=demo?1:1;G.end=0;G.next=0;G.sh=0;camI=true;G.tw=0;if(demo){W.C=0;S.m='ride';S.q=.4;S.s=5}for(let i=0;i<(demo?90:50);i++){waveFx(1/30);sprayStep(1/30)}}
function reset(demo){G.demo=demo;G.t=0;G.tl=0;G.wave=0;G.waves=[];G.nw=0;hT=0;$('hint').classList.remove('on');trEl.className='';newWave(demo);G.mode='play';camI=true;hud(true)}
async function start(){audio();$('start').hidden=$('end').hidden=$('pause').hidden=true;const w=$('wht');w.style.transition='none';w.style.opacity=1;if(G.bk!==BI)await loadBreak(BI);for(const k in KEY)KEY[k]=0;TP.x=TP.y=TP.j=TP.b=0;reset(false);$('hud').classList.add('on');requestAnimationFrame(()=>{w.style.transition='opacity .7s';w.style.opacity=0});HN.start=0;snd('horn');say(MODE==='free'?'Drop in!':'Wave 1 of 3','');hint('start',touch?'Right climbs, left drops. TRICK low, then again up top':'D climbs, A drops. Space low, then Space at the top',1)}
function menu(){$('hud').classList.remove('on');$('end').hidden=$('pause').hidden=true;$('start').hidden=false;reset(true)}
/* judges: ten points for a perfect wave, best two of three count */
const judge=p=>Math.min(10,Math.round(100*(1-Math.exp(-p/(5200*df.j*br.jk))))/10);
const RIV=['Keel','Maple','Dado','Burl','Rasp'];
function waveDone(){const p=Math.round(S.score),j=judge(S.jp);G.waves.push({p,j,b:S.best,n:S.bestN});if(MODE==='heat'&&G.waves.length<3){G.wave++;const w=$('wht');w.style.transition='opacity .35s';w.style.opacity=1;G.hold=1;setTimeout(()=>{G.hold=0;if(G.mode!=='play'&&G.mode!=='pause')return;newWave(false);hud(true);requestAnimationFrame(()=>{w.style.transition='opacity .7s';w.style.opacity=0});say('Wave '+(G.wave+1)+' of 3','');snd('horn')},380)}else results()}
function results(){G.mode='end';$('hud').classList.remove('on');const heat=MODE==='heat',js=G.waves.map(w=>w.j).sort((a,b)=>b-a),tot=Math.round(((js[0]||0)+(js[1]||0))*10)/10,pt=G.waves.reduce((a,w)=>Math.max(a,w.p),0),v=heat?tot:pt,k=(heat?'h.':'f.')+br.k+'.'+DI,o=+(store.get(k)||0),nb=v>o;if(nb)store.set(k,v);
 const rk=heat?RIV.map((n,i)=>({n,v:Math.min(19.4,Math.round((8.2+i*1.75+hsh(BI*7+i,3)*1.6)*df.rv*10)/10)})).concat([{n:'You',v:tot,me:1}]).sort((a,b)=>b.v-a.v||(a.me?-1:1)):[],pl=rk.findIndex(q=>q.me);
 $('eH').textContent=heat?['You won the heat','Second place','Third place','Fourth place','Fifth place','Sixth place'][pl]:G.why||'Ride over';$('eW').textContent=br.n+', '+df.n;$('eS').textContent=heat?tot.toFixed(1)+' / 20':fm(pt);$('eB').textContent=nb?'New personal best':'Your best '+(heat?o.toFixed(1):fm(o));
 const L=$('eL');L.innerHTML='';rk.forEach((q,i)=>{const e=document.createElement('li');if(q.me)e.className='me';for(const x of[i+1,q.n,q.v.toFixed(1)]){const s=document.createElement('span');s.textContent=x;e.append(s)}L.append(e)});const bw=G.waves.reduce((a,w)=>w.b>a.b?w:a,{b:0,n:''}),D=$('eD');D.innerHTML='';const rows=[];if(heat)rows.push(['Your waves',G.waves.map(w=>w.j.toFixed(1)).join(', ')]);rows.push(['Best trick',bw.n?bw.n+', '+fm(bw.b):'None landed'],['Trick book',GOT.size+' of '+BN+(G.nw?', '+G.nw+' new':'')]);for(const[a,b]of rows){const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;D.append(x,y)}$('end').hidden=false}

/* ───────── camera ───────── */
let camI=true;const cP=new T.Vector3(),cL=new T.Vector3();
function camera(dt){const port=innerHeight>innerWidth,H=W.H,P=S.pos,k=Math.pow(H/2.6,.35);
 if(G.demo){const x=G.t*.12,d=S.d(),a=Math.sin(x)*.5+.35;V.set(-(W.C+lerp(5,10,a)*k),H*.62+.7+.25*Math.sin(x*1.7),H*lerp(3.1,3.7,a)+(port?2.4:1));V2.set(-(W.C+(port?1.6:1)),-H*(port?.55:.42),H*.25);if(camI){cP.copy(V);cL.copy(V2)}cP.copy(V);cL.lerp(V2,1-Math.exp(-3*dt));G.fov=port?64:46}
 else{const tb=ss(0,.6,S.tb),air=S.m==='air',wp=S.m==='wipe',d=S.d();let back=(port?4.3:3.9)*(1-.34*tb)*(1+(k-1)*.55),out=lerp(port?1.8:1.9,.35,tb)*(1+(k-1)*.7),up=lerp(port?1.35:1.1,.25,tb);if(air){back+=.9;out+=1.1;up+=.1}if(wp){back+=1.5;out+=1.5;up+=1}
  V.set(P.x+back,P.y*lerp(.80,.86,tb)+up,P.z+out);
  /* keep the lens out of the water and under the curtain */
  const cd=-V.x-W.C,lim=-W.L*.70;if(tb>.02&&cd<lim)V.x=-(W.C+lerp(cd,lim,tb));const c2=-V.x-W.C;if(c2<0&&W.L>H*1.7){const z=clamp(V.z,H*.16,H*.62*W.W);V.z=lerp(V.z,z,tb);const t=clamp(V.z/(W.W*H*1.02),0,1),roof=hgt(c2)*(1+.30*t-1.28*t*t)-hgt(c2)*.17;V.y=lerp(V.y,Math.min(V.y,roof),tb)}
  if(c2<1){const zz=(W.W*H*1.3+1.1)*(1-ss(.05,.4,S.tb))*ss(1,-2,c2);if(V.z<zz){V.z=lerp(V.z,zz,1)}}
  if(camI){cP.copy(V)}const kx=1-Math.exp(-(wp?3:13)*dt);cP.x+=(V.x-cP.x)*kx;cP.y+=(V.y-cP.y)*(1-Math.exp(-(air?5:6.5)*dt));cP.z+=(V.z-cP.z)*(1-Math.exp(-6*dt));
  const fl=surfY(-cP.x-W.C,cP.z)+.42;if(cP.y<fl)cP.y=fl;
  V2.set(P.x-(wp?0:lerp(port?1.7:1.3,port?3.4:5.5,tb)),lerp(P.y,H*.42,wp?0:.35)+lerp(port?.75:air?1.35:.72,.30,tb),P.z+lerp(.15,.0,tb)-(port?.0:.1));if(camI)cL.copy(V2);cL.x+=(V2.x-cL.x)*(1-Math.exp(-14*dt));cL.y+=(V2.y-cL.y)*(1-Math.exp(-7*dt));cL.z+=(V2.z-cL.z)*(1-Math.exp(-7*dt));
  const F=(port?74:60)+clamp((S.v/W.vp-1)*16,-3,9)+tb*(port?6:12);G.fov=camI?F:damp(G.fov,F,3.5,dt)}
 cam.position.copy(cP);const q=G.sh*G.sh*.22+S.near*S.near*.018;if(!RM&&q>.0008&&!G.demo){cam.position.x+=mr(-q,q);cam.position.y+=mr(-q,q)}cam.up.set(0,1,0);cam.lookAt(cL);if(!RM&&!G.demo)cam.rotateZ(S.lean*.035);if(Math.abs(cam.fov-G.fov)>.02){cam.fov=G.fov;cam.updateProjectionMatrix()}camI=false;
 const s=U.uSun.value;sun.target.position.copy(P);sun.position.copy(P).addScaledVector(s,30);sun.target.updateMatrixWorld()}
/* height of the water in front of the wave, for the lens */
function surfY(d,z){if(z<0)return hgt(d);let y=chop(-(d+W.C),z);const H=hgt(d);if(d<0&&W.L>H*1.7&&d>-W.L)return y;for(let q=.1;q<=1;q+=.06){face(d,q,FG.a);if(FG.a.z>z){return Math.max(y,FG.a.y)}}return y}

/* ───────── things in the water: marker buoys and a photographer's boat in the channel ───────── */
const buoyT=cTex(512,256,(g,w,h)=>{g.fillStyle='#c8371b';g.fillRect(0,0,w,h);g.strokeStyle='#f3d9aa';g.lineWidth=12;g.strokeRect(14,14,w-28,h-28);g.fillStyle='#fff3dc';g.textAlign='center';g.textBaseline='middle';g.font='800 74px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.fillText('BARNEY &',w/2,h*.34);g.fillText('CAREY',w/2,h*.68)});
const BY=[];{const g=new Geo();g.cyl(.62,.62,.62,20,at(0,.12,0),0xf0f2f2);g.cyl(.64,.64,.16,20,at(0,.12,0),0xd8451e);g.cyl(.045,.045,2.3,8,at(0,1.4,0),0xcfd4d6);const G1=g.geo(),fg=new T.PlaneGeometry(1.5,.75,10,1),m1=std({vertexColors:true,roughness:.4}),m2=std({map:buoyT,side:T.DoubleSide,roughness:.8});m2.onBeforeCompile=s=>{s.uniforms.uT=U.uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat fk=position.x/1.5+.5;transformed.z+=sin(fk*7.-uT*9.)*.13*fk;transformed.y-=fk*fk*.10;')};
 for(let i=0;i<4;i++){const o=new T.Group(),f=new T.Mesh(fg,m2);f.position.set(.78,2.12,0);o.add(new T.Mesh(G1,m1),f);o.frustumCulled=false;scene.add(o);BY.push({o,s:0,z:0})}}
function props(){BY.forEach((b,i)=>{const n=Math.floor((W.C+90-i*46)/184),s=n*184+i*46+20;const z=W.H0*3.6+9+hsh(n+i*7,3)*9,y=chop(-s,z);b.o.position.set(-s,y,z);b.o.rotation.set(Math.sin(G.t*1.3+i)*.10,.5,Math.cos(G.t*1.1+i*2)*.12)})}

/* ───────── main step ───────── */
function demoAI(){const I=S.in,d=S.d();I.j=0;I.b=0;const c=secs[si].k;if(c==='t'||c==='T'){I.x=d>-W.L*.42?-.9:.4;I.y=0;return}I.x=0;G.dt=(G.dt||0)+1/60;if(S.m==='ride'){if(S.q>.52){I.y=0;if(S.bt<=0)I.j=1}else if(S.q<.2&&S.th>.2)I.j=1;else if(S.bt<=0&&S.th<=0)I.y=-.7}}
function sim(dt){G.t+=dt;G.sh=Math.max(0,G.sh-dt*1.7);if(G.tl>0)G.tl-=dt;else if(trEl.className==='live'&&!(S.m==='air'||S.tb>0)){trEl.className='';G.lv=''}if(hT>0&&(hT-=dt)<=0)$('hint').classList.remove('on');
 if(!G.demo){const I=S.in,kx=(KEY.r?1:0)-(KEY.l?1:0),ky=(KEY.u?1:0)-(KEY.d?1:0);{const x=clamp(kx+TP.x,-1,1),y=clamp(ky+TP.y,-1,1);/* the wall is on his right: right climbs, left drops, back stalls. In the air it spins and flips */if(S.m==='air'){I.x=x;I.y=y}else{I.x=y;I.y=x}}I.j=KEY.j||TP.j?1:0;I.b=KEY.b||TP.b?1:0}else demoAI();
 if(!G.hold){waveStep(dt);S.step(dt);waveFx(dt);spitStep(dt)}wakeStep(dt);sprayStep(dt);props();
 if(!G.demo&&!G.hold){if(W.C>G.len-6&&S.m!=='wipe'&&S.m!=='air'&&!G.end){S.finish();W.on=.45;G.end=2.6;trick('Kicked out','Wave done',0)}if(G.end>0&&(G.end-=dt)<=0)waveDone()}else if(G.demo){if(G.next>0&&(G.next-=dt)<=0||G.t>95)reset(true)}}
const hc={},put=(k,e,v)=>{if(hc[k]!==v){hc[k]=v;e.textContent=v}},bi=$('bar').firstElementChild,lt=$('lt');
function hud(re){if(re){lt.innerHTML='';if(MODE==='heat')for(let i=0;i<3;i++){const e=document.createElement('span');e.textContent=G.waves[i]?G.waves[i].j.toFixed(1):i===G.waves.length?'·':'';if(G.waves[i])e.className='on';lt.append(e)}hc.f=null}
 if(G.demo)return;put('p',$('pts'),fm(S.score));put('m',$('mul'),S.mt>0&&S.mul>1?'×'+S.mul+' combo':'');put('o',$('pos'),MODE==='heat'?judge(S.jp).toFixed(1):'');put('s',$('sp'),Math.round(S.v*2.237)+' mph');if(hc.f===null||Math.abs(hc.f-S.fl)>.004){hc.f=S.fl;bi.style.transform='scaleX('+S.fl.toFixed(3)+')'}const l=S.fire>0;if(hc.l!==l){hc.l=l;$('mt').classList.toggle('lit',l)}const a=S.m==='air';put('j',$('bJ'),a?'GRAB':'TRICK')}
function tick(dt){if(G.loading||G.mode==='load'||G.mode==='pause')return;const n=dt>.022?2:1;for(let i=0;i<n;i++)sim(dt/n);camera(dt);if(G.mode==='play')hud();audioStep()}
function draw(){R.clear();R.render(scene,cam)}
let PR=Math.min(devicePixelRatio||1,2);function size(){const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);R.setPixelRatio(PR);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();pM.uniforms.uK.value=h*PR*.85}addEventListener('resize',size);

/* ───────── input ───────── */
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'j',ShiftLeft:'b',ShiftRight:'b',KeyB:'b'};
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter')&&G.demo)return;if(e.code==='KeyP'||e.code==='Escape'){G.mode==='pause'?resume():pause();return}if(e.code==='KeyM'){mute();return}if(e.code==='Enter'&&(!$('start').hidden||!$('end').hidden)&&!$('go').disabled){start();return}const k=KM[e.code];if(k){KEY[k]=1;if(!G.demo)e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)KEY[k]=0});addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();A.on&&A.c.suspend&&A.c.suspend()}else A.on&&A.c.resume&&A.c.resume()});addEventListener('contextmenu',e=>e.preventDefault());
{const z=$('zone'),k=$('stk'),n=k.firstElementChild;let id=null,ox=0,oy=0;const mv=e=>{const R=50;let x=(e.clientX-ox)/R,y=(e.clientY-oy)/R;const l=Math.hypot(x,y);if(l>1){ox+=(x-x/l)*R*.6;oy+=(y-y/l)*R*.6;x/=l;y/=l}const dz=v=>Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84;TP.x=clamp(dz(x)*1.12,-1,1);TP.y=clamp(dz(-y)*1.12,-1,1);n.style.transform=`translate(${x*36}px,${y*36}px)`};
 const off=e=>{if(e.pointerId!==id)return;id=null;TP.x=TP.y=0;n.style.transform='';k.style.left=k.style.top=''};z.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{z.setPointerCapture(id)}catch(_){}const b=z.getBoundingClientRect();ox=e.clientX;oy=e.clientY;k.style.left=ox-b.left+'px';k.style.top=oy-b.top+'px'});z.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(t,off);
 for(const[i,q]of[['bJ','j'],['bB','b']]){const b=$(i),up=()=>{TP[q]=0;b.classList.remove('d')};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}TP[q]=1;b.classList.add('d')});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,up)}}
const pause=()=>{if(G.mode==='play'&&!G.demo){G.mode='pause';TP.x=TP.y=TP.j=TP.b=0;$('pause').hidden=false}},resume=()=>{if(G.mode==='pause'){G.mode='play';$('pause').hidden=true;audio()}},mute=()=>{A.mute=!A.mute;store.set('mute',A.mute?1:0);$('bM').style.opacity=A.mute?.45:1;if(A.on)A.m.gain.setTargetAtTime(A.mute?0:.85,A.c.currentTime,.02)};
$('bM').style.opacity=A.mute?.45:1;$('bM').onclick=e=>{mute();e.currentTarget.blur()};$('bP').onclick=e=>{e.currentTarget.blur();pause()};$('re').onclick=resume;$('p2').onclick=$('ag').onclick=$('go').onclick=start;$('p3').onclick=$('cv').onclick=menu;
$('home').onclick=()=>{if(window.parent!==window&&window.name==='balticshred')parent.postMessage('baltic-home','*');else location.href='./index.html'};
const best=i=>{const v=+(store.get((MODE==='heat'?'h.':'f.')+BREAKS[i].k+'.'+DI)||0);return v?(MODE==='heat'?'Best '+v.toFixed(1)+' / 20':'Best '+fm(v)):BREAKS[i].d};
const rb=BREAKS.map((q,i)=>{const b=document.createElement('button'),m=document.createElement('small');b.style.backgroundImage=`linear-gradient(#06202c00 10%,#06202cd9),url(surf/thumb-${q.k}.jpg)`;b.append(q.n);b.append(m);b.onclick=async()=>{if(G.loading)return;audio();snd('ui');BI=i;sel();if(G.bk!==i){$('go').disabled=true;const w=$('wht');w.style.transition='opacity .2s';w.style.opacity=1;await new Promise(r=>setTimeout(r,220));try{await loadBreak(i);reset(true)}catch(e){console.error(e)}$('go').disabled=false;w.style.transition='opacity .6s';w.style.opacity=0}};$('runs').append(b);return b});
const seg=(id,L,get,set)=>{const bs=L.map((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{audio();snd('ui');set(i);sel()};$(id).append(b);return b});return()=>bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===get()))};
const s1=seg('mode',['Contest heat','Free surf'],()=>MODE==='heat'?0:1,i=>{MODE=i?'free':'heat';store.set('mode',MODE)}),s2=seg('diff',DIFF.map(d=>d.n),()=>DI,i=>{DI=i;df=DIFF[i];store.set('diff',i)});
function sel(){rb.forEach((b,i)=>{b.setAttribute('aria-pressed',i===BI);b.lastElementChild.textContent=best(i)});s1();s2()}
/* trick book */
$('bk').onclick=()=>{const L=$('bL');L.innerHTML='';$('bN').textContent=GOT.size+' of '+BN+' landed';for(const[h,q]of BOOK){const e=document.createElement('h3');e.textContent=h;L.append(e);for(const[n,t]of q){const p=document.createElement('p'),b=document.createElement('b');b.textContent=n;p.append(b,t);if(GOT.has(n))p.className='on';L.append(p)}}$('book').hidden=false};$('bX').onclick=()=>{$('book').hidden=true};

/* ───────── go ───────── */
let last=0,fT=0,fn=0;function loop(t){requestAnimationFrame(loop);if(window.__hold)return;const raw=Math.min(.1,(t-last)/1000||.016);last=t;tick(Math.min(raw,.05));if(!document.hidden&&G.mode!=='load')draw();fT+=raw;if(++fn>=60){const f=fn/fT;fn=fT=0;if(G.t>1.5&&G.mode==='play'){if(f<50&&PR>.7){PR=Math.max(.7,PR*(f<34?.78:.88));size()}}}}
(async()=>{size();sel();try{await loadBreak(BI);reset(true);$('go').disabled=false;$('go').textContent='Paddle out';window.READY=1}catch(e){console.error(e);$('go').textContent='Reload to try again'}requestAnimationFrame(loop)})();
window.SURF={G,S,W,U,tick,draw,start,reset,BREAKS,cam,R,scene,KEY,TP,results,loadBreak,sel,judge,get secs(){return secs},get GOT(){return GOT},water,set:(m,d)=>{if(m)MODE=m;if(d!==undefined){DI=d;df=DIFF[d]}}};
}
