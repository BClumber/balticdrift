function boot(){
'use strict';
const $=i=>document.getElementById(i),T=THREE,PI=Math.PI,TAU=PI*2,qs=new URLSearchParams(location.search);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(b,a,Math.exp(-k*dt)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const wrap=(a,m)=>{a=(a+m/2)%m;return(a<0?a+m:a)-m/2};
let seed=1;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0],mr=(a,b)=>a+(b-a)*Math.random();
const hsh=(x,y)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);return lerp(lerp(hsh(i,j),hsh(i+1,j),x),lerp(hsh(i,j+1),hsh(i+1,j+1),x),y)*2-1};
const store={get(k){try{return localStorage.getItem('balticshred.'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('balticshred.'+k,v)}catch(e){}}};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches||'ontouchstart'in window;
if(touch){document.body.classList.add('touch');$('how').innerHTML='Left thumb steers, then spins and flips in the air.<br>Hold <b>Jump</b>, let go at the lip.'}

/* ───────── the three mountains ───────── */
const RUNS=[
 {k:'day',n:'Timberline',d:'Sun and big kickers',L:2700,seed:31,az:8,el:30,sun:0xfff0dc,si:2.75,env:.92,ex:.80,fog:[.70,.81,.90],fsun:[.93,.95,.96],fd:.00125,plan:'k r w K t p k c r K b k',fl:0},
 {k:'sun',n:'Golden Hour',d:'Rails and rollers',L:2800,seed:77,az:-73,el:8.5,sun:0xffa35e,si:3.3,env:.80,ex:.92,fog:[.80,.68,.68],fsun:[1,.84,.60],fd:.0013,plan:'r k w t r K b c r p k K',fl:0},
 {k:'night',sky:'night',n:'Northern Lights',d:'Night half-pipes',L:2900,seed:12,az:-122,el:33,sun:0xa9c4ff,si:.85,env:.62,ex:1.25,fog:[.20,.28,.44],fsun:[.30,.40,.58],fd:.0016,plan:'k p r K t w p c k r K p',fl:1},
 {k:'pipe',sky:'night',jam:1,n:'Superpipe',d:'Half-pipe contest',L:1240,seed:5,az:-122,el:33,sun:0xa9c4ff,si:.85,env:.62,ex:1.3,fog:[.20,.28,.44],fsun:[.30,.40,.58],fd:.0016,plan:'',fl:1},
 {k:'wild',sky:'day',free:1,n:'Backwoods',d:'Open mountain, any line',L:4300,seed:404,az:8,el:30,sun:0xfff0dc,si:2.5,env:.95,ex:.80,fog:[.72,.80,.88],fsun:[.90,.92,.94],fd:.0021,plan:'',fl:1}];
const DIFF=[{n:'Easy',a:-1.5,l:1.35,m:.65},{n:'Normal',a:0,l:1,m:1},{n:'Hard',a:1.25,l:.74,m:1.35}];let DI=clamp(+(store.get('diff')??1)|0,0,2),df=DIFF[DI];
let RI=clamp(+(store.get('run')||0)|0,0,4),run=RUNS[RI],MODE=store.get('mode')==='show'?'show':'race';

const racing=()=>MODE==='race'&&!run.jam&&!run.free;

/* ───────── renderer ───────── */
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});document.body.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.physicallyCorrectLights=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.autoClear=false;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.25,2600);
/* cast shadows melt away before they get too thin to draw cleanly */
{const k='lights_fragment_begin',c=T.ShaderChunk[k],a=c.replace(/directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/,'directLight.color *= all( bvec2( directLight.visible, receiveShadow ) ) ? mix( 1.0, $1, 1.0 - smoothstep( 38.0, 58.0, length( vViewPosition ) ) ) : 1.0;');if(a===c)console.error('shadow fade not applied');T.ShaderChunk[k]=a}
const sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;const SM=touch?1536:2048;sun.shadow.mapSize.set(SM,SM);{const c=sun.shadow.camera;c.left=c.bottom=-34;c.right=c.top=34;c.near=1;c.far=260}sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(sun,sun.target);
const FX={uT:{value:0},uFog:{value:new T.Vector3()},uFs:{value:new T.Vector3()},uSun:{value:new T.Vector3()},uFd:{value:.001},uNight:{value:0},uSC:{value:new T.Color()},uP:{value:new T.Vector3()},uCm:{value:new T.Vector3()}};
/* every surface shares the same haze, which brightens toward the sun */
function fx(m,o={}){m.fog=false;const key='fx'+(o.k||'')+(o.depth?'d':'');
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,FX,o.u||{});
  s.vertexShader='varying vec3 vWP;\n'+(o.vp||'')+s.vertexShader;
  if(o.vn)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.vn);
  s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(o.vb||'')).replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);
#ifdef USE_INSTANCING
 q=instanceMatrix*q;
#endif
 vWP=(modelMatrix*q).xyz;}`);
  if(o.depth)return;
  s.fragmentShader='varying vec3 vWP;uniform float uT,uFd,uNight;uniform vec3 uFog,uFs,uSun,uSC,uP;\n'+(o.fp||'')+s.fragmentShader;
  if(o.fc)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+o.fc);
  if(o.nb)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;float faceDirection=1.;');
  if(o.fn)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.fn);
  if(o.fr)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.fr);
  if(o.fe)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.fe);
  if(o.sp!=null)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*='+o.sp.toFixed(2)+';reflectedLight.indirectSpecular*='+o.sp.toFixed(2)+';');
  s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`{vec3 fv=vWP-cameraPosition;float fd=length(fv);float fk=1.-exp(-pow(fd*uFd,1.35));
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFog,uFs,pow(max(dot(fv/fd,uSun),0.),5.)),fk);}`)};
 if(m.isMeshBasicMaterial){const f0=m.onBeforeCompile;m.onBeforeCompile=s=>{f0(s);s.uniforms.uCm=FX.uCm;s.fragmentShader="uniform vec3 uCm;\n"+s.fragmentShader.replace(/cameraPosition/g,"uCm")}}
 m.customProgramCacheKey=()=>key;return m}
const std=(o,f)=>fx(new T.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},o)),f);
const cTex=(w,h,f,o={})=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(!o.lin)t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t};

/* ───────── sky: a rendered 360° mountain range, also used as the light on everything ───────── */
const skyM=new T.ShaderMaterial({uniforms:{t:{value:null},tL:{value:null}},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:'varying vec3 d;uniform sampler2D t,tL;void main(){vec3 n=normalize(d);float e=asin(clamp(n.y,-1.,1.)),u=atan(n.z,n.x)*.15915494+.5;float v=(e*57.29578+12.)/45.;vec3 c=texture2D(tL,vec2(u,e*.31830989+.5)).rgb;float k=smoothstep(.004,.03,v)*smoothstep(.996,.93,v);if(k>0.)c=mix(c,texture2D(t,vec2(u,v)).rgb,k);gl_FragColor=vec4(c,1.);}'});
const sky=new T.Mesh(new T.SphereGeometry(10,48,32),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const TL=new T.TextureLoader(),skies={},loadT=u=>new Promise((ok,no)=>TL.load(u,ok,null,()=>no(new Error('missing '+u))));
async function loadSky(i){const q=RUNS[i];if(!skies[i]){const kk=q.sky||q.k,[t,b]=await Promise.all([loadT('snow/sky-'+kk+'-far.jpg'),loadT('snow/sky-'+kk+'.webp')]);for(const x of[t,b]){x.encoding=T.sRGBEncoding;x.generateMipmaps=false;x.minFilter=T.LinearFilter;x.wrapS=T.RepeatWrapping}b.encoding=T.LinearEncoding;
  const pm=new T.PMREMGenerator(R);const env=pm.fromEquirectangular(t).texture;pm.dispose();t.encoding=T.LinearEncoding;t.needsUpdate=true;skies[i]={t,b,env};
  for(const k in skies)if(+k!==i){skies[k].t.dispose();skies[k].b.dispose();skies[k].env.dispose();delete skies[k]}}return skies[i]}

/* ───────── snow ───────── */
const snowTex=cTex(512,512,(g,w,h)=>{const f=new Float32Array(w*h);let oct=[[8,1],[21,.55],[47,.4],[110,.34],[230,.26]];
  for(const[n,a]of oct)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w*n,Y=y/h*n,i=X|0,j=Y|0;let u=X-i,v=Y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const q=(p,r)=>hsh((p%n)+n*7,(r%n)+n*13);f[y*w+x]+=a*lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}
  const im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=f[y*w+x],b=f[y*w+(x+1)%w],c=f[((y+1)%h)*w+x],i=(y*w+x)*4;d[i]=clamp(128+(a-b)*620,0,255);d[i+1]=clamp(128+(a-c)*620,0,255);d[i+2]=clamp(a/2.55*255,0,255);d[i+3]=255}g.putImageData(im,0,0)},{rep:true,lin:true});
const LAMP=48;
const HI={uB0:{value:new T.Vector2()},uM:{value:new Float32Array(20)},uFr:{value:0}};
const mkSnow=low=>{const snowM=std({color:0xffffff,roughness:.62},{k:'snow'+low,u:{tS:{value:snowTex},uB0:HI.uB0,uM:HI.uM,uFr:HI.uFr},vp:'attribute vec4 aT;attribute vec2 aW;varying vec4 vT;varying vec2 vW;\n',vb:'vT=aT;vW=aW;',
 fp:`${low?'#define LOW\n':''}uniform sampler2D tS;uniform vec2 uB0;uniform float uM[20];uniform float uFr;varying vec4 vT;varying vec2 vW;float h21(vec2 p){vec3 q=fract(vec3(mod(p,1024.).xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n`,
 fc:`float cd=distance(vWP,cameraPosition);
#ifdef LOW
 {vec2 q=floor(vT.xy/vec2(60.,56.))-uB0;if(q.x>-.5&&q.x<3.5&&q.y>-.5&&q.y<4.5){int k=int(q.x*5.+q.y+.5);for(int i=0;i<20;i++)if(i==k&&uM[i]>.5)discard;}}
#endif
vec3 n1=texture2D(tS,vWP.xz*.037).rgb,n2=mix(texture2D(tS,vWP.xz*.31+n1.rg*.1).rgb,mix(texture2D(tS,vWP.xz*.42).rgb,vec3(.5),.45),uFr),n3=texture2D(tS,vWP.xz*.0061).rgb;
 float cw=fwidth(vT.y)*7.;float cor=sin(vT.y*39.)*vT.w*smoothstep(3.,.6,cw*5.6)*(.55+.45*smoothstep(.3,.6,n1.b));
 float far=smoothstep(26.,36.,cd);float bs=mix(1.,vT.z,far*(1.-uFr*smoothstep(80.,130.,cd)));
 diffuseColor.rgb=mix(vec3(.86,.905,.965),vec3(.955,.965,.98),smoothstep(.25,.75,n1.b*.6+n3.b*.4));
 diffuseColor.rgb*=.93+.07*n2.b*1.6;{vec3 w0=texture2D(tS,vec2(vWP.x*.055+vWP.z*.018,vWP.z*.21-vWP.x*.05),3.).rgb;diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.90,.93,.97),vec3(1.02),smoothstep(.3,.7,w0.b)),(1.-vT.w)*(1.-smoothstep(20.,110.,cd)));}diffuseColor.rgb*=1.-.055*(cor*.5+.5)*vT.w;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.22,.62),vW.x*.72*(.75+.5*n2.b));`,
 fr:'roughnessFactor=mix(.72,.5,n2.b);',
 fn:`vec2 wq=vec2(vWP.x*.055+vWP.z*.018,vWP.z*.21-vWP.x*.05);vec3 w1=texture2D(tS,wq,3.2).rgb,w2=texture2D(tS,wq*2.7+.3,2.6).rgb;float wf=(1.-vT.w)*(1.-smoothstep(18.,95.,cd));
 vec3 wn=vec3((n1.r-.5)*.5+(n2.r-.5)*.62*smoothstep(60.,8.,cd)+(n3.r-.5)*.3,0.,(n1.g-.5)*.5+(n2.g-.5)*.62*smoothstep(60.,8.,cd)+(n3.g-.5)*.3)*mix(1.,.55,vT.w);
 vec2 rt=vec2(cos(vW.y),sin(vW.y));wn+=vec3((w1.r-.5)*.62+(w2.r-.5)*.2,0.,(w1.g-.5)*.95+(w2.g-.5)*.32)*wf;wn.xz+=rt*cos(vT.y*39.)*.17*vT.w*smoothstep(3.,.6,cw*5.6);
 normal=normalize(normal+(viewMatrix*vec4(wn,0.)).xyz);`,
 fe:`{ /* light bouncing around inside the snow keeps the shade blue, not grey */
 totalEmissiveRadiance+=vec3(.018,.045,.095)*(1.-uNight*.8)*uSC;
 if(uNight>.5){vec2 l=vec2(mod(vT.x+${LAMP/2}.,${LAMP}.)-${LAMP/2}.,abs(vT.y)-14.);float side=step(.5,fract(vT.x/${LAMP*2}.+.25))*2.-1.;l.y=vT.y-side*13.;float p=1./(1.+dot(l,l)*.012);p*=p;totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.74,.44)*p*1.05;}}
 reflectedLight.directDiffuse*=1.;`});
snowM.userData={};
const GLINT=`vec3 vd=normalize(cameraPosition-vWP);vec3 hv=normalize(vd+uSun);vec2 g=vWP.xz*34.;vec2 c=floor(g);float a=h21(c),b=h21(c+17.3);vec3 fnn=normalize(vec3((a-.5)*1.5,1.,(b-.5)*1.5));
 float gl=pow(max(dot(fnn,hv),0.),260.)*smoothstep(.34,.08,length(fract(g)-.5))*smoothstep(26.,5.,cd);totalEmissiveRadiance+=reflectedLight.directDiffuse*gl*16.*(1.-uNight*.6);`;
{const of=snowM.onBeforeCompile;snowM.onBeforeCompile=s=>{of(s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=bs;reflectedLight.directSpecular*=bs*.5;{'+GLINT+'}')}}
return snowM};const snowM=mkSnow(0),snowL=mkSnow(1);

/* ───────── course: a curved spine, with everything placed by distance (s) and offset (u) ───────── */
const W0=15,US=[];{for(let u=0;u<15.4;u+=u>6.7&&u<12.2?.32:.8)US.push(u);let d=.9;while(US[US.length-1]<150){US.push(US[US.length-1]+d);d*=1.17}const n=US.slice(1).reverse().map(x=>-x);US.unshift(...n)}
const NC=US.length,DS=1.25,CH=60;let N1=0,X,Z,HD,BY,CV,WD,PIPE,kicks=[],kb=[],rails=[],trees=[],tb=[],coins=[],feats=[],gates=[];
let PF=4.2,PRd=6.6,LIP=10.57,SINK=2.2;const inPipe=s=>ix(PIPE,s)>.5;
const ix=(A,s)=>{s=clamp(s,0,N1-2);const i=s|0;return A[i]+(A[i+1]-A[i])*(s-i)};
/* the open mountain: ridges, a frozen creek, cliff bands and bowls, with three winding ways down */
const FW=320,line=(j,s)=>(j-1)*205*clamp(ix(WD,s)/FW,.05,1)+62*vn(s*.0033+j*9.1,j*3.3)*clamp(ix(WD,s)/FW,0,1),creek=s=>line(1,s)+92*clamp(ix(WD,s)/FW,0,1)+38*Math.sin(s*.0052);
let cliffs=[],spots=[],bumps=[];
function Hfree(s,u){const w=ix(WD,s),au=u<0?-u:u,op=clamp((w-26)/140,0,1);let c=.0009*Math.min(u*u,900)*(1-op)+vn(s*.055,u*.055)*.38+vn(s*.017,u*.019+9)*1.5*(.4+.6*op)+op*(vn(s*.0046,u*.0072)*15+vn(s*.0115,u*.0135+5)*4.6);
  const a=au-w;if(a>-30)c+=ss(-30,70,a)*46+Math.max(0,a)*.12+vn(s*.03,u*.03)*5*ss(-20,30,a);
  if(op>.5&&s>900&&s<3500){const d=(u-creek(s))/11.5,k=ss(900,1010,s)*(1-ss(3380,3500,s));if(d>-3&&d<3)c-=6.4*k*Math.exp(-d*d*d*d*.9)}
  for(const q of cliffs){const e=s-q.s-7*vn(u*.05,q.s);if(e<=0||e>190)continue;const f=1-ss(q.w*.72,q.w,Math.abs(u-q.u));if(f>0)c-=q.h*f*ss(0,2.6,e)*(1-ss(45,190,e))}
  for(const q of bumps){const d=Math.hypot(s-q.s,u-q.u)/q.r;if(d<1){const k=(1-d*d)*(1-d*d);c+=q.p?k*2.6*Math.max(0,vn(s*.15,u*.15)+.12):-q.h*k}}
  const b=kb[s/20|0];if(b)for(const k of b){const t=(s-k.s)/k.l;if(t<=0||t>1)continue;const d=Math.abs(u-k.u)-k.w;if(d>1.5)continue;c+=k.h*t*t*(d>0?1-ss(0,1.5,d):1)}
  return ix(BY,s)+c}
function H(s,u){if(run.free)return Hfree(s,u);let y=ix(BY,s);const w=ix(WD,s),au=u<0?-u:u,p=ix(PIPE,s);
  let c=.0011*u*u;const a=au-w;
  if(a>0){const e=vn(s*.0042+(u>0?40:9),u>0?3.3:8.8);c+=8.5*ss(0,26,a)+a*.1+(e*34+(u>0?4:-4))*ss(24,120,a)+vn(s*.03,u*.05)*2.6*ss(0,20,a)}
  c+=vn(s*.055,u*.09)*.32+vn(s*.017,u*.03+9)*.7;
  if(p>.001){const q=au-PF;let h=0;if(q>0){const z=Math.min(q,PRd*.965);h=PRd-Math.sqrt(PRd*PRd-z*z)}if(au>LIP)h+=Math.min((au-LIP)*.12,1);h-=SINK;c=lerp(c,h+(a>0?c*.6:0),p)}
  const b=kb[s/20|0];if(b)for(const k of b){const t=(s-k.s)/k.l;if(t<=0||t>1)continue;const d=Math.abs(u-k.u)-k.w;if(d>1.3)continue;c+=k.h*t*t*(d>0?1-ss(0,1.3,d):1)}
  return y+c}
const P3=(s,u,y,o)=>{const i=clamp(s,0,N1-2),h=ix(HD,i);o.set(ix(X,i)+Math.cos(h)*u,y,ix(Z,i)+Math.sin(h)*u);return o};
function kick(s,u,w,l,h){s=Math.round(s/DS)*DS;l=Math.round(l/DS)*DS;const k={s,u,w,l,h,e:s+l};kicks.push(k);for(let i=s/20|0;i<=(k.e/20|0);i++)(kb[i]=kb[i]||[]).push(k);return k}
const railY=(r,s)=>{const t=clamp((s-r.s)/(r.e-r.s),0,1)*(r.y.length-1),i=Math.min(t|0,r.y.length-2);return r.y[i]+(r.y[i+1]-r.y[i])*(t-i)};
const railU=(r,s)=>lerp(r.u,r.u2,clamp((s-r.s)/(r.e-r.s),0,1));
function genCourse(){seed=run.seed;PF=run.jam?3.3:4.2;PRd=run.jam?8.2:6.6;LIP=PF+PRd*.965;SINK=run.jam?3.4:2.2;const L=run.L;N1=L+420;X=new Float32Array(N1);Z=new Float32Array(N1);HD=new Float32Array(N1);BY=new Float32Array(N1);CV=new Float32Array(N1);WD=new Float32Array(N1).fill(W0);PIPE=new Float32Array(N1);
  kicks=[];kb=[];rails=[];trees=[];tb=[];coins=[];feats=[];gates=[];
  const sl=new Float32Array(N1).fill(.235),add=new Float32Array(N1),cv=new Float32Array(N1);const rj=[];
  let s=120;const plan=run.plan.split(' ');let pi=0;const seg=(a,b,v,e=18)=>{for(let i=Math.max(0,a-e|0);i<Math.min(N1,b+e);i++){const k=ss(a-e,a,i)*(1-ss(b,b+e,i));sl[i]=lerp(sl[i],v,k)}};
  cliffs=[];bumps=[];spots=[];HI.uFr.value=run.free?1:0;if(run.free){genFree();return}
  if(run.jam){sl.fill(.32);seg(0,70,.46,20);for(let i=0;i<N1;i++)PIPE[i]=ss(58,98,i)*(1-ss(L-34,L-4,i));for(let q=150,k=1;q<L-90;q+=62,k=-k)for(let i=0;i<5;i++)coins.push({s:q+i*4.5,u:k*(LIP-.6),y:null,up:2.6+Math.sin(i/4*PI)*1.6})}
  while(!run.jam&&s<L-190){const f=plan[pi++%plan.length],opts=[];
    if(f==='k'){for(const u of pick([[-5,5],[0],[-6,6]]))opts.push([s+35,kick(s+30,u,3.1,15,rr(2.5,3.1))]);seg(s+52,s+165,.33);s+=172}
    else if(f==='K'){opts.push([s+40,kick(s+30,0,3.6,20,4.3)]);opts.push([s+40,kick(s+35,-9.5,2,12.5,2)]);opts.push([s+40,kick(s+35,9.5,2,12.5,2)]);seg(s,s+40,.29);seg(s+58,s+205,.37);s+=212}
    else if(f==='r'){const u=pick([-1,1]);for(const[a,b,o,o2,h]of[[24,72,0,0,.75],[44,84,-7.5*u,-7.5*u,1],[104,150,5*u,5*u,.8],[96,152,-6*u,-2*u,1.1]])rj.push([s+a,s+b,o,o2,h]);seg(s,s+160,.25);opts.push([s+70,kick(s+62,9.5,2,10,1.6)]);s+=178}
    else if(f==='w'){for(let i=0;i<150;i++)add[s+i|0]+=1.35*Math.sin(i/37.5*TAU-PI/2)*ss(0,20,i)*(1-ss(130,150,i))+1.35*ss(0,20,i)*(1-ss(130,150,i));seg(s,s+150,.29);opts.push([s+76,kick(s+66,-6,2.4,10,1.5)],[s+76,kick(s+66,6,2.4,10,1.5)]);s+=170}
    else if(f==='t'){for(let i=0;i<9;i++){const q=s+20+i*16;tree(q,(i%2?-1:1)*rr(1.5,8.5),rr(.75,1.05),1)}for(let i=0;i<190;i++)WD[s+i|0]=lerp(W0,18,ss(0,30,i)*(1-ss(160,190,i)));opts.push([s+100,kick(s+88,-11,1.9,11.25,1.9)],[s+100,kick(s+88,11,1.9,11.25,1.9)]);s+=195}
    else if(f==='p'){for(let i=0;i<250;i++)PIPE[s+i|0]=ss(0,28,i)*(1-ss(222,249,i));seg(s,s+240,.30);feats.push({s:s+70,o:[-14,14],pipe:1},{s:s+130,o:[14,-14],pipe:1},{s:s+190,o:[-14,14],pipe:1});s+=258}
    else if(f==='c'){const k=kick(s+30,0,30,10,.9);opts.push([s+38,k]);const e=k.e+1|0;for(let i=e;i<N1;i++)add[i]-=7;k.cl=1;seg(s+44,s+150,.42);s+=185}
    else if(f==='b'){const g=pick([-1,1]);for(let i=0;i<190;i++)cv[s+i|0]+=g*.0072*Math.sin(i/190*TAU);seg(s,s+190,.27);s+=200}
    if(opts.length)feats.push({s:opts[0][0],o:opts.map(o=>o[1].u),k:opts.map(o=>o[1])})}
  seg(L-60,L+60,.13,50);seg(L+110,L+215,.0,40);seg(0,55,.30);
  let h=0,x=0,z=0,y=0;const p1=rr(0,99);for(let i=0;i<N1;i++){const c=(vn(i*.0045+p1,2.5)*.0042)*ss(40,140,i)*(1-ss(L-120,L-30,i))*(run.jam?0:1)+cv[i]-h*.0011;CV[i]=c;X[i]=x;Z[i]=z;HD[i]=h;BY[i]=y+add[i];h+=c;x+=Math.sin(h);z-=Math.cos(h);y-=sl[i]+.02*vn(i*.02,p1)}
  for(const[a,b,u,u2,hh]of rj){const r={s:a,e:b,u,u2,y:[]};kick(a-5,u,1.1,5,hh*.8);const n=Math.max(4,(b-a)/6|0);for(let i=0;i<=n;i++){const q=a+(b-a)*i/n;r.y.push(H(q,lerp(u,u2,i/n))+hh+(i?0:.1))}for(let i=1;i<n;i++)r.y[i]=lerp(r.y[i],(r.y[i-1]+r.y[i+1])/2,.5);rails.push(r)}
  for(const r of rails)feats.push({s:r.s-3,o:[r.u],r});feats.sort((a,b)=>a.s-b.s);
  /* forest */
  for(let i=0;i<(touch?2300:2700);i++){const q=rr(4,N1-6),sd=pick([-1,1]),w=ix(WD,q),u=sd*(w+3.2+Math.pow(rnd(),1.5)*96);if(vn(q*.016,u*.05)+rr(-.45,.6)<-.05||ix(PIPE,q)>.1&&Math.abs(u)<20||q>L-25&&q<L+25&&Math.abs(u)<26)continue;tree(q,u,rr(.62,1.45)*(1+.0*sd))}
  /* birch coins on the good lines */
  for(const k of kicks){if(k.w<1.5||k.cl)continue;const v=28,sp=(H(k.e-.1,k.u)-H(k.e-1.4,k.u))/1.3;let y0=H(k.e-.05,k.u),vy=v*sp+4.2;for(let i=1;i<=6;i++){const t=i*.26;coins.push({s:k.e+v*t,u:k.u,y:y0+vy*t-6.5*t*t+1})}}
  for(const r of rails)for(let q=r.s+5;q<r.e;q+=6.5)coins.push({s:q,u:railU(r,q),y:railY(r,q)+1});
  for(let q=run.jam?L:160;q<L-80;q+=rr(60,130)){const u=rr(-9,9);if(ix(PIPE,q)>.1)continue;for(let i=0;i<4;i++)coins.push({s:q+i*5,u:u+Math.sin(i*.6)*1.4,y:null})}
  for(const c of coins)c.y=c.y===null?H(c.s,c.u)+(c.up||.9):Math.max(c.y,H(c.s,c.u)+.9);coins.sort((a,b)=>a.s-b.s)}
function genFree(){const L=run.L;let y=0;for(let i=0;i<N1;i++){WD[i]=lerp(lerp(26,FW,ss(70,420,i)),24,ss(L-620,L-130,i));X[i]=0;Z[i]=-i;BY[i]=y;const f=1-ss(L-70,L+40,i);y-=(.275+.075*vn(i*.0042,3.3)+.05*vn(i*.013,8.1))*f+.1*(1-f)*(1-ss(L+80,L+130,i))}
  const at2=(j,s,d=0)=>[s,line(j,s)+d],C=(j,s,w,h,d)=>{const[a,u]=at2(j,s,d);cliffs.push({s:a,u,w,h})};
  C(0,820,58,8);C(2,1180,62,9);C(1,1720,50,7,-20);C(0,2140,75,11);C(2,2560,55,8);C(1,2980,70,10,-10);C(0,3260,50,7);
  const bu=(j,s,d,rd,h,p)=>{const[a,u]=at2(j,s,d);bumps.push({s:a,u,r:rd,h,p})};bu(2,1700,0,95,15);bu(0,1420,-20,80,0,1);bu(1,2420,30,90,0,1);bu(0,2700,0,85,13);
  /* wind lips down each line, and small ones hidden between */
  for(let j=0;j<3;j++)for(let s=300+j*46;s<L-420;s+=rr(125,175)){const u=line(j,s+14)+rr(-3,3);if(cliffs.some(q=>Math.abs(q.s-s)<48&&Math.abs(q.u-u)<q.w))continue;const k=kick(s,u,2.8,rr(12,16),rr(2.1,3.2));feats.push({s:s+5,o:[u],k:[k]})}
  for(const q of cliffs){const k=kick(q.s-11,q.u,6,10,.8);k.cl=1;feats.push({s:q.s-6,o:[q.u],k:[k]})}
  for(let i=0;i<46;i++)kick(rr(380,L-450),rr(-300,300),2.2,10,rr(1.3,2.1));
  /* fallen logs to slide, and the cabin you can ride over */
  const lg=(s,u,l,h,d=0)=>rails.push({s,e:s+l,u,u2:u+d,y:[],h,log:1});for(let j=0;j<3;j++)for(let s=520+j*130;s<L-500;s+=rr(420,560))lg(s,line(j,s)+pick([-9,9]),rr(26,38),.85,rr(-3,3));
  {const s=1990,u=line(1,s)-14;for(let i=0;i<4;i++)lg(s+i*24,u+[0,7,-5,3][i],30,.8+i*.12,[2,-2,2,-1][i])}
  const cb=(s,u)=>{const k=kick(s,u,3.6,17.5,4.4);k.cab=1;feats.push({s:s+6,o:[u],k:[k]});return[k.e,u]};const c1=cb(1110,line(0,1110)-16),c2=cb(3100,line(2,3100)+10);
  spots=[["Trapper's Cabin",...c1,14],['Frozen Creek',1240,creek(1240),12],['Widowmaker',cliffs[3].s+8,cliffs[3].u,50],['The Log Jam',2020,line(1,1990)-12,16],['Pillow Field',1420,line(0,1420)-20,40],['Moonrise Bowl',1700,line(2,1700),48],['Fire Tower',2360,line(2,2360)+30,26],["Hermit's Shack",...c2,14]].map(q=>({n:q[0],s:q[1],u:q[2],r:q[3]}));
  for(const q of rails){kick(q.s-5,q.u,1.1,5,q.h*.8);const n=Math.max(4,(q.e-q.s)/5|0);for(let i=0;i<=n;i++)q.y.push(H(lerp(q.s,q.e,i/n),lerp(q.u,q.u2,i/n))+q.h+(i?0:.1));for(let k=0;k<4;k++)for(let i=1;i<n;i++)q.y[i]=Math.max(lerp(q.y[i],(q.y[i-1]+q.y[i+1])/2,.6),H(lerp(q.s,q.e,i/n),lerp(q.u,q.u2,i/n))+.35);feats.push({s:q.s-3,o:[q.u],r:q})}
  feats.sort((a,b)=>a.s-b.s);
  /* old forest: thick stands with glades, never on the three lines, a landing or a log */
  const clear=(s,u)=>{for(let j=0;j<3;j++)if(Math.abs(u-line(j,s))<9.5+3*vn(s*.02,j))return 0;if(Math.abs(u-creek(s))<9&&s>880&&s<3520)return 0;for(const q of rails)if(s>q.s-24&&s<q.e+14&&Math.abs(u-q.u)<4.5)return 0;for(let b=(s-70)/20|0;b<=s/20;b++)for(const k of kb[b]||[])if(s>k.s-26&&s<k.e+72&&Math.abs(u-k.u)<k.w+3.4)return 0;for(const q of bumps)if(!q.p&&Math.hypot(s-q.s,u-q.u)<q.r*.7)return 0;for(const q of cliffs)if(Math.abs(s-q.s)<9&&Math.abs(u-q.u)<q.w)return 0;return 1};
  for(let i=0;i<(touch?30000:40000);i++){const s=rr(6,N1-8),w=ix(WD,s),u=rr(-1,1)*(w+80),f=vn(s*.011,u*.012)+.55*vn(s*.035,u*.035+3);if(Math.abs(u)<w&&(f<rr(-.5,.12)||!clear(s,u))||s>L-30&&Math.abs(u)<30||s<60&&Math.abs(u)<14)continue;tree(s,u,rr(.75,1.7)*(rnd()<.08?1.3:1))}
  for(const k of kicks){if(k.w<2.5||k.cl)continue;const sp=(H(k.e-.1,k.u)-H(k.e-1.4,k.u))/1.3,y0=H(k.e-.05,k.u),vy=26*sp+4;for(let i=1;i<=5;i++){const t=i*.28;coins.push({s:k.e+26*t,u:k.u,y:y0+vy*t-6.5*t*t+1})}}
  for(const q of rails)for(let s=q.s+4;s<q.e;s+=6)coins.push({s,u:railU(q,s),y:railY(q,s)+1});for(let s=960;s<3440;s+=95)for(let i=0;i<3;i++)coins.push({s:s+i*5,u:creek(s+i*5),y:null});for(let j=0;j<3;j++)for(let s=380+j*40;s<L-420;s+=rr(120,180))for(let i=0;i<4;i++)coins.push({s:s+i*5,u:line(j,s+i*5),y:null});
  for(const c of coins)c.y=c.y===null?H(c.s,c.u)+.9:Math.max(c.y,H(c.s,c.u)+.9);coins.sort((a,b)=>a.s-b.s)}
function tree(s,u,k,mid){const t={s,u,k,mid,r:rnd()*TAU,v:rnd()};trees.push(t);const b=s/20|0;(tb[b]=tb[b]||[]).push(t)}

/* ───────── terrain mesh, with every tree's long shadow baked in for the distance ───────── */
let chunks=[];const V=new T.Vector3(),V2=new T.Vector3(),V3=new T.Vector3(),V4=new T.Vector3(),MX=new T.Matrix4(),MY=new T.Matrix4();
const TS=60,TU=56,TR=48,TC=40,TNR=4,TNC=5;const hiF=[];let hiT=null,hiQ=[],loT=[],b0=-99,b1=-99;
function tileGeo(nr,nc){const w=nc+3,id=[];for(let j=0;j<nr+2;j++)for(let i=0;i<nc+2;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;id.push(a,b,d,a,d,c)}const n=(nr+3)*w,g=new T.BufferGeometry();for(const[k,s]of[['position',3],['normal',3],['aT',4],['aW',2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*s),s));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(id):new Uint16Array(id),1));return g}
const hB0=new Float32Array(9000);let hB=hB0;const hRow=(B,j,s0,u0,nc,ds,du)=>{const s=clamp(s0+j*ds-.001,0,N1-2),w=nc+3;for(let i=-1;i<=nc+1;i++)B[(j+1)*w+i+1]=H(s,u0+i*du)};
function fillTile(g,s0,u0,nr,nc,ds,du,shade,sk,pre){hB=pre||hB0;const w=nc+3,P=g.attributes.position.array,N=g.attributes.normal.array,A=g.attributes.aT.array;if(!pre)for(let j=-1;j<=nr+1;j++)hRow(hB,j,s0,u0,nc,ds,du);
  for(let j=0;j<nr+3;j++)for(let i=0;i<w;i++){const o=j*w+i,ej=clamp(j,1,nr+1),ei=clamp(i,1,nc+1),e=ej*w+ei,s=s0+(ej-1)*ds,u=u0+(ei-1)*du,out=ej!==j||ei!==i;P[o*3]=u;P[o*3+1]=hB[e]-(out?sk:0);P[o*3+2]=-s;
    const nx=(hB[e-1]-hB[e+1])/(2*du),nz=(hB[e+w]-hB[e-w])/(2*ds),l=1/Math.hypot(nx,1,nz);N[o*3]=nx*l;N[o*3+1]=l;N[o*3+2]=nz*l;A[o*4]=s;A[o*4+1]=u;A[o*4+2]=1;A[o*4+3]=0}
  if(shade){const S=FX.uSun.value,hl=Math.hypot(S.x,S.z),dx=-S.x/hl,dz=S.z/hl,tl=1/Math.tan(run.el*PI/180);for(let b=Math.max(0,(s0-40)/20|0);b<=(s0+nr*ds+40)/20;b++)for(const t of tb[b]||[]){if(t.u<u0-34||t.u>u0+nc*du+34)continue;const len=Math.min(9.5*t.k*tl,26);for(let q=0;q<len;q+=1.3){const rd=2.3*t.k*(1-q/len*.85),s=t.s+dz*q-s0,u=t.u+dx*q-u0,j1=Math.min(nr,(s+rd)/ds|0),i1=Math.min(nc,(u+rd)/du|0);for(let j=Math.max(0,Math.ceil((s-rd)/ds));j<=j1;j++)for(let i=Math.max(0,Math.ceil((u-rd)/du));i<=i1;i++){const d=Math.hypot(j*ds-s,i*du-u);if(d<rd){const o=((j+1)*w+i+1)*4+2;A[o]=Math.max(.14,A[o]*(1-.42*(1-d/rd)))}}}}}
  for(const k in g.attributes)g.attributes[k].needsUpdate=true;g.computeBoundingSphere()}
function buildFree(){for(let s=0;s+120<N1-2;s+=120){const g=tileGeo(20,150);fillTile(g,s,-450,20,150,6,6,0,0);const m=new T.Mesh(g,snowL);m.userData.s=s+60;loT.push(m);scene.add(m)}
  hiT=[...Array(TNR*TNC)].map(()=>{const m=new T.Mesh(tileGeo(TR,TC),snowM);m.receiveShadow=true;m.visible=false;m.userData={k:''};scene.add(m);return m});b0=b1=-99;hiQ=[]}
function freeTerrain(s,u,all){const a=Math.max(0,Math.floor((s-14)/TS)),b=Math.floor(u/TU)-2;if(a!==b0||b!==b1){b0=a;b1=b;HI.uB0.value.set(a,b);const want=new Map();for(let i=0;i<TNR;i++)for(let j=0;j<TNC;j++)want.set((a+i)+','+(b+j),i*TNC+j);const spare=[];HI.uM.value.fill(0);for(const m of hiT){if(want.has(m.userData.k)){HI.uM.value[want.get(m.userData.k)]=1;want.delete(m.userData.k)}else{m.visible=false;m.userData.k='';spare.push(m)}}
    hiQ=[...want.keys()].map(k=>{const[i,j]=k.split(',').map(Number);return{k,i,j,m:spare.pop(),d:Math.abs((i+.5)*TS-s-25)+Math.abs((j+.5)*TU-u)}}).sort((p,q)=>q.d-p.d)}
  let n=all?99:1;while(n-->0&&hiQ.length){const q=hiQ[hiQ.length-1];if(!all){if(!q.h){q.h=hiF.pop()||new Float32Array(9000);q.r=-1}const e=Math.min(TR+1,q.r+9);for(;q.r<=e&&q.r<=TR+1;q.r++)hRow(q.h,q.r,q.i*TS,q.j*TU,TC,DS,TU/TC);if(q.r<=TR+1)break}hiQ.pop();fillTile(q.m.geometry,q.i*TS,q.j*TU,TR,TC,DS,TU/TC,1,1.6,all?null:q.h);if(q.h)hiF.push(q.h);q.m.userData.k=q.k;q.m.visible=true;const x=(q.i-b0)*TNC+q.j-b1;HI.uM.value[x]=1}
  for(const m of loT){const d=m.userData.s-s;m.visible=d>-90&&d<1150}}
function buildTerrain(){for(const m of[...loT,...(hiT||[])]){scene.remove(m);m.geometry.dispose()}loT=[];hiT=null;if(run.free){for(const c of chunks){scene.remove(c);c.geometry.dispose()}chunks=[];buildFree();return}for(const c of chunks){scene.remove(c);c.geometry.dispose()}chunks=[];const NR=Math.floor((N1-2)/DS)+1,px=new Float32Array(NR*NC*3),nm=new Float32Array(NR*NC*3),sh=new Float32Array(NR*NC).fill(1);
  for(let j=0;j<NR;j++){const s=j*DS,hh=ix(HD,s),cx=ix(X,s),cz=ix(Z,s),c=Math.cos(hh),n=Math.sin(hh);for(let i=0;i<NC;i++){const o=(j*NC+i)*3,u=US[i];px[o]=cx+c*u;px[o+1]=H(Math.max(0,s-.001),u);px[o+2]=cz+n*u}}
  for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const a=(j*NC+Math.max(0,i-1))*3,b=(j*NC+Math.min(NC-1,i+1))*3,c=(Math.max(0,j-1)*NC+i)*3,d=(Math.min(NR-1,j+1)*NC+i)*3,o=(j*NC+i)*3;
    V.set(px[b]-px[a],px[b+1]-px[a+1],px[b+2]-px[a+2]);V2.set(px[d]-px[c],px[d+1]-px[c+1],px[d+2]-px[c+2]);V.cross(V2).normalize();nm[o]=V.x;nm[o+1]=V.y;nm[o+2]=V.z}
  const S=FX.uSun.value,tl=1/Math.tan(run.el*PI/180),uc=u=>{let a=0,b=NC-1;while(b-a>1){const m=a+b>>1;US[m]<u?a=m:b=m}return a};
  for(const t of trees){const hd=ix(HD,t.s),hl=Math.hypot(S.x,S.z),dx=-S.x/hl,dz=-S.z/hl,ds=dx*Math.sin(hd)-dz*Math.cos(hd),du=dx*Math.cos(hd)+dz*Math.sin(hd),ht=9.5*t.k,len=Math.min(ht*tl,42);
    for(let q=0;q<len;q+=1.1){const r=2.3*t.k*(1-q/len*.85),s=t.s+ds*q,u=t.u+du*q,j0=Math.max(0,Math.ceil((s-r)/DS)),j1=Math.min(NR-1,Math.floor((s+r)/DS));for(let j=j0;j<=j1;j++){for(let i=uc(u-r);i<NC&&US[i]<u+r;i++){const d=Math.hypot(j*DS-s,US[i]-u);if(d<r)sh[j*NC+i]*=1-.42*(1-d/r)}}}}
  const rows=CH/DS;const idx=[];for(let j=0;j<rows;j++)for(let i=0;i<NC-1;i++){const a=j*NC+i,b=a+1,c=a+NC,d=c+1;idx.push(a,b,d,a,d,c)}const IB=new T.BufferAttribute(new Uint16Array(idx),1);
  for(let j0=0;j0+rows<NR;j0+=rows){const n=(rows+1)*NC,g=new T.BufferGeometry(),aT=new Float32Array(n*4),aW=new Float32Array(n*2);
    for(let j=0;j<=rows;j++)for(let i=0;i<NC;i++){const o=j*NC+i,s=(j0+j)*DS,u=US[i],w=ix(WD,s),gz=(1-ss(w-3,w+1.5,Math.abs(u)));aT[o*4]=s;aT[o*4+1]=u;aT[o*4+2]=Math.max(.12,sh[(j0+j)*NC+i]);aT[o*4+3]=gz*(1-.0*ix(PIPE,s));let dy=0;const b=kb[s/20|0];if(b)for(const k of b){if(k.w<1.5)continue;const d=Math.abs(u-k.u)-k.w;if(d<.4&&(Math.abs(s-k.e)<1.3||!k.cl&&Math.abs(s-k.s)<.7&&d<.1))dy=1}
      const L=run.L;if(Math.abs(s-L)<1.3&&Math.abs(u)<16)dy=1;if(ix(PIPE,s)>.7&&Math.abs(Math.abs(u)-LIP)<.24)dy=1;aW[o*2]=dy;aW[o*2+1]=ix(HD,s)}
    g.setAttribute('position',new T.BufferAttribute(px.slice(j0*NC*3,(j0+rows+1)*NC*3),3));g.setAttribute('normal',new T.BufferAttribute(nm.slice(j0*NC*3,(j0+rows+1)*NC*3),3));g.setAttribute('aT',new T.BufferAttribute(aT,4));g.setAttribute('aW',new T.BufferAttribute(aW,2));g.setIndex(IB);g.computeBoundingSphere();
    const m=new T.Mesh(g,snowM);m.receiveShadow=true;m.userData.s=j0*DS;chunks.push(m);scene.add(m)}}

/* ───────── snow-loaded spruces: painted boughs on bent cards, and a flat copy of the same tree for far away ───────── */
class Geo{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[]}
 v(p,n,u,v,c=[1,1,1]){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.t.push(u,v);this.c.push(...c);return this.p.length/3-1}
 geo(){const g=new T.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),s));f('position',this.p,3);f('normal',this.n,3);f('uv',this.t,2);f('color',this.c,3);g.setIndex(this.i);return g}
 box(w,h,d,m,c){const b=new T.BoxGeometry(w,h,d);this.merge(b,m,c)}
 cyl(r1,r2,h,n,m,c){this.merge(new T.CylinderGeometry(r1,r2,h,n),m,c)}
 merge(b,m,c){const P=b.attributes.position,N=b.attributes.normal,U=b.attributes.uv,o=this.p.length/3,k=new T.Color(c).convertSRGBToLinear();for(let i=0;i<P.count;i++){this.v(V.fromBufferAttribute(P,i).applyMatrix4(m),V2.fromBufferAttribute(N,i).transformDirection(m),U?U.getX(i):0,U?U.getY(i):0,[k.r,k.g,k.b])}if(b.index)for(const q of b.index.array)this.i.push(q+o);else for(let i=0;i<P.count;i++)this.i.push(i+o);b.dispose()}}
const at=(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s));
function spruce(){seed=5;const g=new Geo(),HT=9.5,NB=touch?60:88;
  for(let k=0;k<NB;k++){const t=k/(NB-1),h=Math.pow(t,1.12),y=.95+h*(HT-1.75)+rr(-.07,.07),a=k*2.39996+rr(-.25,.25),L=lerp(2.55,.42,Math.pow(h,.82))*rr(.80,1.12)*(t<.05?.8:1),wd=L*lerp(.46,.56,h)*(touch?1.16:1),dx=Math.cos(a),dz=Math.sin(a),dr=lerp(.62,-.18,Math.pow(h,.8))+rr(-.09,.12),top=rnd()<.62?1:0,ids=[],tw=rr(-.20,.20),ao=lerp(.62,1,h*.6+.25),J=h<.6?3:2;
    const X=q=>dx*q*L,Y=q=>y+.10*L*q-dr*L*q*q+.10*L*Math.max(0,q-.7),Z=q=>dz*q*L;
    for(let j=0;j<=J;j++){const q=j/J;for(const s of[-1,0,1]){V.set(X(q)-dz*s*wd,Y(q)-(s?.20*L*(.4+.6*q):0)+s*tw*wd*.6,Z(q)+dx*s*wd);V2.set(dx*(.3+q*.5)-dz*s*.35,.85,dz*(.3+q*.5)+dx*s*.35).normalize();const c=lerp(ao*.40,1,Math.min(1,q*1.3));ids.push(g.v(V,V2,.02+q*.96,(top?.75:.25)+s*.235,[c,c,c]))}}
    for(let j=0;j<J;j++)for(let s=0;s<2;s++){const a=ids[j*3+s],b=ids[j*3+s+1],c=ids[j*3+s+3],d=ids[j*3+s+4];g.i.push(a,b,d,a,d,c)}
    /* twigs hanging under the bough: what you see from the side and from below */
    if(h<.93){const id=[],hg=wd*.80;for(const q of[.10,.55,.97]){const n=.34+.30*h;V2.set(dx*.8,.35,dz*.8).normalize();V.set(X(q),Y(q)+.02*L,Z(q));id.push(g.v(V,V2,.02+q*.96,.262,[n,n,n]));V.set(X(q)*.97,Y(q)-hg*(q>.9?.45:1),Z(q)*.97);id.push(g.v(V,V2,.02+q*.96,.02,[n*.62,n*.62,n*.62]))}g.i.push(id[0],id[1],id[3],id[0],id[3],id[2],id[2],id[3],id[5],id[2],id[5],id[4])}}
  /* leader */
  for(let i=0;i<4;i++){const a=i*PI/4,dx=Math.cos(a),dz=Math.sin(a),id=[];for(const[q,s]of[[0,-1],[0,1],[1,-1],[1,1]]){V.set(dx*s*.40,HT-1.9+q*1.9,dz*s*.40);V2.set(0,1,0);id.push(g.v(V,V2,.25+q*.73,.75+s*.2))}g.i.push(id[0],id[1],id[3],id[0],id[3],id[2])}
  /* dense dark heart of the tree, so no sky shows between the boughs */
  for(let r=0;r<2;r++)for(let i=0;i<7;i++){const id=[],R0=r?.62:1.02,y0=r?.9:1.15,y1=r?HT*.62:HT*.86;for(const[y,R,u]of[[y0,R0,.92],[y1,.10,.2]])for(const q of[i-.35,i+1.35]){const a=(q+r*.5)/7*TAU;V.set(Math.cos(a)*R,y,Math.sin(a)*R);V2.set(Math.cos(a),.4,Math.sin(a)).normalize();const c=y===y0?.34:.5;id.push(g.v(V,V2,u,q<i?.06:.44,[c,c,c]))}g.i.push(id[0],id[3],id[1],id[0],id[2],id[3])}
  /* trunk, flared into the snow */
  for(let i=0;i<8;i++){const id=[];for(const[y,r,c]of[[-.7,.30,.55],[.55,.19,.8],[HT*.82,.04,.4]])for(const q of[i,i+1]){const a=q/8*TAU;V.set(Math.cos(a)*r,y,Math.sin(a)*r);V2.set(Math.cos(a),0,Math.sin(a));id.push(g.v(V,V2,.3,.252,[.115*c,.075*c,.05*c]))}for(const o of[0,2])g.i.push(id[o],id[o+3],id[o+1],id[o],id[o+2],id[o+3])}
  return g.geo()}
const TN=touch?230:340,TF=9000;let nearT,farT,nearN=0;
async function initTrees(){const tx=await loadT('snow/bough.webp');tx.encoding=T.sRGBEncoding;tx.anisotropy=4;const g=spruce(),swv='float swk=smoothstep(0.,1.,uv.x)*.05;transformed.xz+=swk*vec2(sin(uT*1.3+position.y*2.+instanceMatrix[3].x),cos(uT*1.1+position.x*2.+instanceMatrix[3].z));';
  const m=std({map:tx,vertexColors:true,alphaToCoverage:true,side:T.DoubleSide,roughness:.86},{k:'tree',nb:1,sp:.3,fc:'if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=smoothstep(3.0,6.5,distance(vWP,cameraPosition)))discard;float al=(diffuseColor.a-.40)/max(fwidth(diffuseColor.a),.02)+.5;if(al<.02)discard;diffuseColor.a=clamp(al,0.,1.);diffuseColor.rgb=pow(diffuseColor.rgb,vec3(.86))*vec3(.98,1.02,1.0)+vec3(.010,.022,.016);',vp:'uniform float uT;\n',vb:swv,fe:'totalEmissiveRadiance+=diffuseColor.rgb*uSC*.10*pow(max(dot(normalize(vWP-cameraPosition),uSun),0.),2.);'});
  nearT=new T.InstancedMesh(g,m,TN);nearT.castShadow=true;nearT.receiveShadow=true;nearT.frustumCulled=false;nearT.customDepthMaterial=fx(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tx,alphaTest:.42,side:T.DoubleSide}),{k:'treeD',depth:1,vp:'uniform float uT;\n',vb:swv});scene.add(nearT);
  /* bake the far tree */
  const rt=new T.WebGLRenderTarget(384,768,{encoding:T.sRGBEncoding,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});const sc=new T.Scene(),mm=new T.Mesh(g,new T.MeshBasicMaterial({map:tx,vertexColors:true,alphaTest:.4,side:T.DoubleSide}));sc.add(mm);const oc=new T.OrthographicCamera(-2.9,2.9,9.7,-.3,-20,20);oc.position.set(0,.6,5);oc.lookAt(0,0,0);oc.position.y=.3;
  const tmp=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setClearColor(0x54646a,0);R.setRenderTarget(rt);R.clear();R.render(sc,oc);R.setRenderTarget(null);R.toneMapping=tmp;R.setClearColor(0,1);
  const f=new Geo();for(const a of[0,PI/2]){const id=[],c=Math.cos(a),n=Math.sin(a);for(const[x,y]of[[-1,0],[1,0],[-1,1],[1,1]]){V.set(c*x*2.9,-.3+y*10,n*x*2.9);V2.set(c*x*.8,.55,n*x*.8).normalize();id.push(f.v(V,V2,(x+1)/2,y))}f.i.push(id[0],id[1],id[3],id[0],id[3],id[2])}
  farT=new T.InstancedMesh(f.geo(),std({map:rt.texture,color:0x93a3a8,alphaToCoverage:true,side:T.DoubleSide,roughness:.9},{k:'far',nb:1,sp:0,fn:'normal=normalize((viewMatrix*vec4(vWP.x*0.,1.,0.,0.)).xyz);',fc:'float ta=diffuseColor.a;diffuseColor.rgb/=max(ta,.35);float al=(ta-.36)/max(fwidth(ta),.06)+.5;if(al<.03)discard;diffuseColor.a=clamp(al,0.,1.);{float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(vec3(.018,.034,.028),vec3(.40,.45,.50),smoothstep(.07,.38,lu));}'}),TF);farT.frustumCulled=false;scene.add(farT)}
let trS=-99,trU=0;function placeTrees(s,ru){if(Math.abs(s-trS)<7&&Math.abs(ru-trU)<9)return;trS=s;trU=ru;let n=0,f=0;const o=nearT.instanceMatrix.array,p=farT.instanceMatrix.array;
  for(let b=Math.max(0,(s-60)/20|0);b<Math.min(tb.length,(s+(run.free&&touch?640:900))/20|0);b++){const L=tb[b];if(!L)continue;for(const t of L){if(t.rock)continue;if(!t.m){t.y=H(t.s,t.u);P3(t.s,t.u,t.y-.25,V);const k=t.k;t.m=at(V.x,V.y,V.z,t.r,(t.v-.5)*.07,(t.v*7%1-.5)*.07,k);t.m.elements[5]*=.9+t.v*.35}
    const d=t.s-s;if(d<78&&(run.free?Math.abs(t.u-ru)<(touch?46:60)&&d>-16:Math.abs(t.u)<70)&&n<TN)t.m.toArray(o,n++*16);else if(d>0&&f<TF)t.m.toArray(p,f++*16)}}
  nearT.count=n;farT.count=f;nearT.instanceMatrix.needsUpdate=farT.instanceMatrix.needsUpdate=true}

/* ───────── wood and hardware on the hill ───────── */
const plyTex=cTex(256,256,(g,w,h)=>{g.fillStyle='#d9b17a';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){const y=Math.random()*h;g.strokeStyle=`rgba(${120+Math.random()*60|0},${70+Math.random()*40|0},30,${Math.random()*.16})`;g.lineWidth=.6+Math.random()*1.8;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.0245+y*.06)*4);g.stroke()}},{rep:true});
const woodM=std({map:plyTex,vertexColors:true,roughness:.55}),metM=std({vertexColors:true,roughness:.42,metalness:.55}),glowM=std({color:0xffe2b0,emissive:0xffc36b,emissiveIntensity:3.2});
const bannerTex=cTex(1024,128,(g,w,h)=>{const a=g.createLinearGradient(0,0,w,0);a.addColorStop(0,'#c8371b');a.addColorStop(1,'#e8622a');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='italic 800 74px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BARNEY & CAREY LUMBER',w/2,h/2+4)});
const finTex=cTex(1024,160,(g,w,h)=>{g.fillStyle='#0c2540';g.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(i*32,j*16,32,16);g.fillRect(i*32,h-32+j*16,32,16)}g.fillStyle='#fff';g.font='italic 800 92px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('FINISH',w/2,h/2+4)});
function rockMesh(N){const g=new T.IcosahedronGeometry(1,3),P=g.attributes.position;for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).normalize();const q=1+.42*vn(V.x*1.6+4,V.y*1.6+V.z*1.9)+.16*vn(V.x*4.3+V.z*3,V.y*4.7);P.setXYZ(i,V.x*q*1.2,V.y*q*.85,V.z*q)}g.computeVertexNormals();
    const im=new T.InstancedMesh(g,std({color:0x7b746c,roughness:.95},{k:'rock',u:{tS:{value:snowTex}},fp:'uniform sampler2D tS;\n',fc:'vec3 rn=normalize(cross(dFdx(vWP),dFdy(vWP)));vec3 q1=texture2D(tS,vWP.xy*.23+vWP.z*.1).rgb,q2=texture2D(tS,vWP.zy*.9).rgb;diffuseColor.rgb*=.35+1.1*q1.b*q2.b*1.7;float cap=smoothstep(.50,.62,rn.y+(q1.b-.5)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.98),cap);'}),N);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;return im}
let props=[];const addP=(g,m,c=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!c;o.receiveShadow=true;props.push(o);scene.add(o);return o};
function frame(s,u,y,ry=0){P3(s,u,y,V);return at(V.x,V.y,V.z,-ix(HD,s)+ry)} // local -z runs downhill, +x is rider's right
const link=(a,b,w,h,g,c)=>{const l=a.distanceTo(b);const m=new T.Matrix4().lookAt(a,b,new T.Vector3(0,1,0)).setPosition(V3.addVectors(a,b).multiplyScalar(.5));g.box(w,h,l+.02,m,c)};
function buildProps(){for(const o of props){scene.remove(o);o.geometry.dispose()}props=[];const night=run.sky==='night',mul=(a,b)=>a.clone().multiply(b);
  if(run.free){freeProps(mul);return}
  /* glulam rails with a steel cap */
  for(const r of rails){const w=new Geo(),m=new Geo(),n=r.y.length-1;let a=null;for(let i=0;i<=n;i++){const q=lerp(r.s,r.e,i/n),b=P3(q,railU(r,q),r.y[i],new T.Vector3());if(a){const A=a.clone(),B=b.clone();link(A.clone().setY(A.y-.19),B.clone().setY(B.y-.19),.24,.3,w,0xffffff);link(A.clone().setY(A.y-.1),B.clone().setY(B.y-.1),.25,.02,w,0x7a4a26);link(A.clone().setY(A.y-.27),B.clone().setY(B.y-.27),.25,.02,w,0x7a4a26);link(A.setY(A.y-.02),B.setY(B.y-.02),.09,.05,m,0x8d969e)}
      if(i%2===0){const g=H(q,railU(r,q));w.box(.16,r.y[i]-g+.8,.16,at(b.x,(r.y[i]+g)/2-.6,b.z,-ix(HD,q)),0xc79b66)}a=b}addP(w.geo(),woodM);addP(m.geo(),metM)}
  /* start and finish */
  for(const[s,tx]of[[40,bannerTex],[run.L,finTex]]){const w=new Geo(),F=frame(s,0,0);for(const u of[-14,14]){const y=H(s,u);w.box(.5,8.6,.5,mul(F,at(u,y+3.5,0)),0xffffff);w.box(.3,.3,3.4,mul(F,at(u,y+1.2,0)),0xd8b080)}const y=Math.max(H(s,-14),H(s,14));w.box(29,.5,.6,mul(F,at(0,y+7.9,0)),0xffffff);w.box(29,.35,.5,mul(F,at(0,y+5.6,0)),0xffffff);for(let i=0;i<9;i++)w.box(.16,2.9,.16,mul(F,at(-12+i*3,y+6.7,0,0,0,i%2?.8:-.8)),0xe0bd8a);addP(w.geo(),woodM);
    const p=new T.Mesh(new T.PlaneGeometry(24,1.9),std({map:tx,side:T.DoubleSide,roughness:.7}));p.applyMatrix4(mul(F,at(0,y+6.75,.36)));props.push(p);scene.add(p)}
  /* chairlift up the side of the run */
  {const m=new Geo(),d=new Geo();let pv=null;for(let s=70;s<N1-20;s+=88){const u=30,y=H(s,u),F=frame(s,u,0),top=y+11;m.cyl(.28,.42,12.5,10,mul(F,at(0,y+5,0)),0x6d7780);m.box(5.4,.32,.4,mul(F,at(0,top,0)),0x6d7780);for(const x of[-2.5,2.5])m.box(.22,.3,2.4,mul(F,at(x,top+.25,0)),0x2d343a);
      const A=[-2.5,2.5].map(x=>V.set(x,top+.45,0).applyMatrix4(F).clone());if(pv)for(let k=0;k<2;k++){let q=pv[k];for(let i=1;i<=6;i++){const t=i/6,b=pv[k].clone().lerp(A[k],t);b.y-=Math.sin(t*PI)*1.8;link(q,b,.05,.05,m,0x22282d);if(i%2===(k?0:1)){const c=at(b.x,b.y,b.z,-ix(HD,s-44)+(k?PI:0));m.box(.05,2,.05,mul(c,at(0,-1,0)),0x3a4248);m.box(1.7,.07,.5,mul(c,at(0,-2.1,0)),0x2b3238);d.box(1.7,.62,.07,mul(c,at(0,-1.75,.26)),0xc33a1e);m.box(1.8,.04,.04,mul(c,at(0,-1.65,-.4)),0x8d979f)}q=b}}pv=A}addP(m.geo(),metM);addP(d.geo(),std({vertexColors:true,roughness:.5}))}
  /* sponsor banners beside the kickers */
  {const w=new Geo(),b=new Geo();for(const k of kicks){if(k.w<3||k.cl)continue;for(const sd of[-1,1]){const u=k.u+sd*(k.w+2.6);if(Math.abs(u)>14)continue;const s=k.e-3,y=H(s,u),F=frame(s,u,0);for(const z of[-2.5,2.5])w.cyl(.05,.05,1.7,6,mul(F,at(0,y+.6,z)),0xd8b080);const m=mul(F,at(0,y+.85,0,PI/2)),q=new T.PlaneGeometry(5,.64);b.merge(q,m,0xffffff);b.merge(new T.PlaneGeometry(5,.64),mul(m,at(0,0,-.02,PI)),0xffffff)}}
    if(run.jam)for(let s=110,k=1;s<run.L-50;s+=21,k=-k)for(const sd of[-1,1]){const u=sd*(LIP+3.4),y=H(s,u),F=frame(s,u,0);for(const z of[-2.5,2.5])w.cyl(.05,.05,1.7,6,mul(F,at(0,y+.6,z)),0xd8b080);b.merge(new T.PlaneGeometry(5,.64),mul(F,at(0,y+.85,0,PI/2*-sd)),0xffffff);b.merge(new T.PlaneGeometry(5,.64),mul(F,mul(at(0,y+.85,0,PI/2*-sd),at(0,0,-.02,PI))),0xffffff)}
    /* orange course fence on the outside of the bends */
    addP(w.geo(),woodM);if(b.p.length)addP(b.geo(),std({map:bannerTex,vertexColors:true,roughness:.75}))}
  /* boulders with snow caps */
  {seed=run.seed+9;const im=rockMesh(90);let n=0;
    while(n<90){const s=rr(60,N1-60),sd=pick([-1,1]),u=sd*(ix(WD,s)+rr(5,48));P3(s,u,H(s,u),V);im.setMatrixAt(n++,at(V.x,V.y,V.z,rr(0,6),rr(-.3,.3),0,Math.pow(rnd(),2)*2.6+.5))}im.castShadow=im.receiveShadow=true;im.frustumCulled=false;props.push(im);scene.add(im)}
  /* floodlights */
  if(night){const w=new Geo(),l=new Geo();for(let i=1;i*LAMP<N1-10;i++){const s=i*LAMP,sd=(((s/(LAMP*2)+.25)%1)>=.5)?1:-1,u=sd*17.5,y=H(s,u),F=frame(s,u,0);w.cyl(.12,.17,8.4,8,mul(F,at(0,y+3.6,0)),0x4b545c);w.box(1.9,.12,.12,mul(F,at(-sd*.7,y+7.7,0)),0x4b545c);l.box(1.2,.12,.55,mul(F,at(-sd*1.1,y+7.58,0,0,0,sd*.25)),0xffffff)}addP(w.geo(),metM);addP(l.geo(),glowM,0)}
  /* lodge at the bottom */
  {const w=new Geo(),r=new Geo(),l=new Geo(),s=run.L+165,y=H(s,0),F=frame(s,0,0);for(let i=0;i<11;i++){for(const z of[-5,5])w.cyl(.24,.24,17,8,mul(F,at(0,y+.3+i*.45,z,0,0,PI/2)),i%2?0xb98852:0xa8763f);for(const x of[-8,8])w.cyl(.24,.24,10.6,8,mul(F,at(x,y+.5+i*.45,0,0,PI/2)),0xa8763f)}
    for(const sd of[-1,1]){r.box(19.5,.5,8,mul(F,at(0,y+6.6,sd*3.2,0,sd*.62)),0xf3f8ff);w.box(19,.2,7.8,mul(F,at(0,y+6.2,sd*3.2,0,sd*.62)),0x6b4524)}for(const x of[-5.5,-2,2,5.5])l.box(1.7,1.7,.1,mul(F,at(x,y+2.6,5.3)),0xffffff);for(let i=0;i<9;i++)w.box(15.5-i*1.7,.42,.3,mul(F,at(0,y+5.1+i*.42,4.9)),0xb98852);addP(w.geo(),woodM);addP(r.geo(),std({vertexColors:true}));addP(l.geo(),glowM,0)}}
const barkTex=cTex(256,256,(g,w,h)=>{g.fillStyle='#6b5542';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*h,l=12+Math.random()*46;g.strokeStyle=Math.random()<.6?`rgba(30,20,14,${.15+Math.random()*.4})`:`rgba(170,148,124,${Math.random()*.35})`;g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.random()*6-3,y+l/2,x+Math.random()*4-2,y+l);g.stroke()}},{rep:true});
const barkM=std({map:barkTex,vertexColors:true,roughness:.95},{k:'bark',u:{tS:{value:snowTex}},fp:'uniform sampler2D tS;\n',fc:'vec3 bn=normalize(cross(dFdx(vWP),dFdy(vWP)));float bs1=texture2D(tS,vWP.xz*.5).b;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.98),smoothstep(.62,.8,bn.y+(bs1-.5)*.6)*.9);'});
function freeProps(mul){seed=77;const L=run.L,bk=new Geo(),w=new Geo(),sn=new Geo(),gl=new Geo(),me=new Geo();
  for(const r of rails){const n=r.y.length-1;let a=null;for(let i=0;i<=n;i++){const s=lerp(r.s-1.2,r.e+1.5,i/n),b=new T.Vector3(railU(r,s),r.y[i]-.31,-s);if(a){const m=new T.Matrix4().lookAt(a,b,new T.Vector3(0,1,0)).setPosition(V3.addVectors(a,b).multiplyScalar(.5)).multiply(MX.makeRotationX(PI/2));bk.cyl(.31,.31+.03*(i%2),a.distanceTo(b)+.05,12,m,0xffffff)}a=b}
    for(let i=1;i<5;i++){const s=lerp(r.s,r.e,i/5+.05*rnd()),sd=i%2?1:-1;bk.cyl(.04,.08,1.1,6,at(railU(r,s)+sd*.6,railY(r,s)-.25,-s,0,0,-sd*1.15),0xcfc0b0)}}
  const cabin=(k)=>{const s=k.e-6,hh=4.4,F=at(k.u,0,-s),y=H(k.s-1,k.u);const y2=H(k.e+1,k.u);const W=6.4,D=9;const lo=Math.min(y,y2)-.6,top=H(k.e-.2,k.u)-.25;for(let i=0;lo+i*.42<top;i++){const q=lo+i*.42+.2;for(const z of[-D/2,D/2])if(!(z>0&&q>y+.3))w.cyl(.23,.23,W*2+1,8,mul(F,at(0,q,z,0,0,PI/2)),i%2?0x8a6238:0x7a5530);for(const x of[-W,W])w.cyl(.23,.23,D+1,8,mul(F,at(x,q+.2,0,0,PI/2)),0x7a5530)}
    for(const sd of[-1,1]){sn.box(2.8,.42,D+1.6,mul(F,at(sd*(W-.7),top+.12,0,0,0,-sd*.16)),0xf4f8ff);w.box(2.9,.16,D+1.7,mul(F,at(sd*(W-.7),top-.17,0,0,0,-sd*.16)),0x4a3220);gl.box(1.3,1.1,.12,mul(F,at(sd*3.2,lo+2.4,-D/2-.24)),0xffffff);w.box(1.55,.12,.2,mul(F,at(sd*3.2,lo+1.8,-D/2-.24)),0x4a3220)}w.box(1.3,2.3,.14,mul(F,at(0,lo+1.7,-D/2-.24)),0x5c2c1c);w.box(1,3.2,1,mul(F,at(W-1.2,top+1.1,1.5)),0x6d655e);sn.box(1.1,.25,1.1,mul(F,at(W-1.2,top+2.8,1.5)),0xf4f8ff)};
  for(const k of kicks)if(k.cab)cabin(k);
  /* fire tower */
  {const q=spots[6],y=H(q.s,q.u),F=at(q.u,y,-q.s);for(const x of[-1,1])for(const z of[-1,1]){const a=new T.Vector3(x*3.4,-1,z*3.4).applyMatrix4(F),b=new T.Vector3(x*1.7,19,z*1.7).applyMatrix4(F);link(a,b,.3,.3,w,0x9a7448)}for(let i=0;i<5;i++){const e=3.2-i*.3,h=i*3.8+1.5;for(const sd of[-1,1]){link(new T.Vector3(-e,h,sd*e).applyMatrix4(F),new T.Vector3(e,h+3.4,sd*e*.92).applyMatrix4(F),.14,.14,w,0x8a653c);link(new T.Vector3(sd*e,h+3.4,-e*.92).applyMatrix4(F),new T.Vector3(sd*e,h,e).applyMatrix4(F),.14,.14,w,0x8a653c)}}
    w.box(5.4,.3,5.4,mul(F,at(0,19,0)),0x8a653c);w.box(4,1.1,4,mul(F,at(0,19.7,0)),0x9a7448);gl.box(3.8,1.2,3.8,mul(F,at(0,20.8,0)),0xffffff);for(const x of[-1.95,0,1.95])for(const z of[-1.95,1.95]){w.box(.16,1.3,.16,mul(F,at(x,20.8,z)),0x6a4a2a);w.box(.16,1.3,.16,mul(F,at(z,20.8,x)),0x6a4a2a)}w.box(5.4,.25,5.4,mul(F,at(0,21.6,0)),0x5a3d24);sn.box(5.2,.3,5.2,mul(F,at(0,21.85,0)),0xf4f8ff)}
  /* trail signs at the top of each way down, an arch at each end */
  for(const[s,tx]of[[40,bannerTex],[L,finTex]]){for(const u of[-14,14])w.box(.5,9.4,.5,at(u,H(s,u)+3.6,-s),0xb98852);const y=Math.max(H(s,-14),H(s,14));w.box(29,.5,.6,at(0,y+7.9,-s),0xb98852);w.box(29,.35,.5,at(0,y+5.6,-s),0xb98852);const p=new T.Mesh(new T.PlaneGeometry(24,1.9),std({map:tx,side:T.DoubleSide,roughness:.7}));p.position.set(0,y+6.75,-s+.36);props.push(p);scene.add(p)}
  {const s=L+150,y=H(s,0),F=at(0,y,-s);for(let i=0;i<9;i++){w.cyl(.24,.24,17,8,mul(F,at(0,.3+i*.45,5,0,0,PI/2)),i%2?0x8a6238:0x7a5530);for(const x of[-8,8])w.cyl(.24,.24,10.6,8,mul(F,at(x,.5+i*.45,0,0,PI/2)),0x7a5530)}for(const sd of[-1,1]){sn.box(19.5,.6,8,mul(F,at(0,5.9,sd*3.2,0,sd*.62)),0xf3f8ff);w.box(19,.2,7.8,mul(F,at(0,5.5,sd*3.2,0,sd*.62)),0x4a3220)}for(const x of[-5.5,-2,2,5.5])gl.box(1.7,1.7,.12,mul(F,at(x,2.4,5.28)),0xffffff)}
  addP(bk.geo(),barkM);addP(w.geo(),woodM);addP(sn.geo(),std({vertexColors:true}));addP(gl.geo(),glowM,0);
  const im=rockMesh(260);let n=0;while(n<260){let s,u;if(n<130){const q=cliffs[n%cliffs.length];s=q.s+rr(-3,5);u=q.u+rr(-1,1)*q.w*.95;if(Math.abs(u-q.u)<11){n++;im.setMatrixAt(n-1,at(0,-900,0));continue}}else{s=rr(90,N1-60);u=rr(-1,1)*(ix(WD,s)+20);if([0,1,2].some(j=>Math.abs(u-line(j,s))<13)||Math.abs(u-creek(s))<12||s>L-40&&Math.abs(u)<24)continue}const k=Math.pow(rnd(),1.6)*2.8+.6;im.setMatrixAt(n++,at(u,H(s,u)-.15*k,-s,rr(0,6),rr(-.3,.3),0,k));if(k>1.3){const t={s,u,k:k*.16,rk:k*.95,mid:0};(tb[s/20|0]=tb[s/20|0]||[]).push(t);t.rock=1}}props.push(im);scene.add(im)}
/* coins cut from birch */
const coinG=(()=>{const g=new Geo();g.cyl(.52,.52,.1,28,at(0,0,0,0,PI/2),0xffd36b);g.cyl(.40,.40,.13,24,at(0,0,0,0,PI/2),0xffefc4);g.cyl(.20,.20,.16,5,at(0,0,0,0,PI/2),0xff8a2c);return g.geo()})();
const coinI=new T.InstancedMesh(coinG,std({vertexColors:true,roughness:.35,metalness:.1,emissive:0xff9a2a,emissiveIntensity:.28}),46);coinI.frustumCulled=false;coinI.castShadow=true;scene.add(coinI);

/* ───────── the snowboarder: one sculpted mesh on a 15-bone rig that is solved every frame ───────── */
const RG=(()=>{const s=atob(window.RIDER_B64),n=s.length,b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);const D=b.buffer,h=new Uint32Array(D,0,2),nv=h[0],nf=h[1];let o=8;const g=new T.BufferGeometry(),q=new Int16Array(D,o,nv*3);o+=nv*6;const p=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)p[i]=q[i]/32767+(i%3===1?.95:0);
  const nn=new Int8Array(D,o,nv*3);o+=nv*3;const nm=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)nm[i]=nn[i]/127;const ma=new Uint8Array(D.slice(o,o+nv*2));o+=nv*2;const bi=new Uint8Array(D.slice(o,o+nv*4));o+=nv*4;const bw=new Uint8Array(D.slice(o,o+nv*4));o+=nv*4;o+=(4-o%4)%4;const ib=nv>65535?new Uint32Array(D.slice(o)):new Uint16Array(D.slice(o,o+nf*6));
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nm,3));g.setAttribute('aM',new T.BufferAttribute(ma,2));g.setAttribute('aB',new T.BufferAttribute(bi,4));g.setAttribute('aQ',new T.BufferAttribute(bw,4,true));g.setIndex(new T.BufferAttribute(ib,1));return g})();
delete window.RIDER_B64;
const clothTex=cTex(128,128,(g,w,h)=>{const im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=150+40*Math.sin((x+y)*PI/4)+40*Math.sin((x-y)*PI/8)+Math.random()*50,i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(im,0,0)},{rep:true,lin:true});
const SKv='attribute vec2 aM;attribute vec4 aB,aQ;uniform mat4 uB[15];varying vec2 vM;varying vec3 vR;mat4 skm(){return uB[int(aB.x+.5)]*aQ.x+uB[int(aB.y+.5)]*aQ.y+uB[int(aB.z+.5)]*aQ.z+uB[int(aB.w+.5)]*aQ.w;}\n';
const RJ={hip:[0,.98,0],sp:[0,1.14,0],nk:[0,1.54,-.01],shL:[.185,1.46,-.015],elL:[.4,1.24,-.02],haL:[.6,1.04,0],thL:[.1,.95,0],knL:[.155,.53,.015],anL:[.2,.12,-.01]};for(const k in RJ)if(k.endsWith('L')){const[x,y,z]=RJ[k];RJ[k.slice(0,-1)+'R']=[-x,y,z]}for(const k in RJ)RJ[k]=new T.Vector3(...RJ[k]);
const bas=(d,p,o)=>{const y=V.copy(d).normalize(),x=V2.crossVectors(y,p).normalize(),z=V3.crossVectors(x,y);return o.makeBasis(x,y,z)};
const ZF=new T.Vector3(0,0,1),ZB=new T.Vector3(0,0,-1),REST={};for(const s of'LR'){for(const[a,b,p,k]of[['th','kn',ZF,'t'],['kn','an',ZF,'k'],['sh','el',ZB,'u'],['el','ha',ZB,'f']])REST[k+s]=bas(new T.Vector3().subVectors(RJ[b+s],RJ[a+s]),p,new T.Matrix4()).clone().transpose()}
/* board: pressed birch, sidecut, turned-up tips */
const boardG=(()=>{const g=new Geo(),n=36,prof=x=>{const a=Math.abs(x),q=clamp((a-.60)/.19,0,1);return[(a<.6?lerp(.124,.147,(a/.6)**2):.147*Math.sqrt(Math.max(0,1-q*q))),q*q*.105]};const rows=[];
  for(let i=0;i<=n;i++){const x=Math.sin((i/n-.5)*PI)*.39+(i/n-.5)*.8,[w,y]=prof(clamp(x,-.7899,.7899));rows.push([clamp(x,-.79,.79),Math.max(w,.004),y])}
  const face=(yo,ny,v0)=>{const id=rows.map(([x,w,y])=>[-1,1].map(s=>g.v(V.set(x,y+yo,s*w),V2.set(0,ny,0),(x/.79+1)/2,v0+(s*w/.15+1)/4)));for(let i=0;i<n;i++){const[a,b]=id[i],[c,d]=id[i+1];ny>0?g.i.push(a,b,d,a,d,c):g.i.push(a,d,b,a,c,d)}};face(.020,1,.5);face(.006,-1,0);
  for(const s of[-1,1]){const id=rows.map(([x,w,y])=>[.006,.020].map(q=>g.v(V.set(x,y+q,s*w),V2.set(0,0,s),.02,.5,[.62,.42,.22])));for(let i=0;i<n;i++){const[a,b]=id[i],[c,d]=id[i+1];s>0?g.i.push(a,d,b,a,c,d):g.i.push(a,b,d,a,d,c)}}
  return g.geo()})();
const boardTex=c=>cTex(1024,512,(g,w,h)=>{g.drawImage(plyTex.image,0,0,w,h/2);g.drawImage(plyTex.image,0,0,w,h);const top=h/2;/* top sheet is drawn in the lower half of v (canvas top) */
  for(const y0 of[0,top]){g.save();g.beginPath();g.rect(0,y0,w,top);g.clip();g.fillStyle=c;for(let i=0;i<6;i++){g.globalAlpha=.94;g.beginPath();const x=y0?80+i*190:-40+i*210;g.moveTo(x,y0+top);g.lineTo(x+90,y0+top);g.lineTo(x+230,y0);g.lineTo(x+140,y0);g.fill()}g.globalAlpha=1;if(y0){g.fillStyle='#23140a';g.font='italic 800 150px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('BALTIC SHRED',w/2,y0+top/2)}else{g.fillStyle='#23140a';g.font='italic 800 120px "Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('B&C',w/2,top/2)}g.restore()}});
const bindG=(()=>{const g=new Geo();for(const x of[-.27,.27]){const m=at(x,.03,0,x>0?.2:-.2);const q=(a)=>m.clone().multiply(a);g.box(.125,.024,.29,q(at(0,0,.0)),0x15181c);g.box(.13,.2,.03,q(at(0,.11,-.135,0,-.18)),0x15181c);for(const s of[-1,1])g.box(.014,.075,.22,q(at(s*.068,.035,-.02)),0x15181c);g.box(.15,.035,.05,q(at(0,.135,.03,0,.5)),0x2b3036);g.box(.15,.03,.045,q(at(0,.085,.115,0,.6)),0x2b3036)}return g.geo()})();
const LOOK=[['You',0xd8451e,0x3d4857,0x14171a,0xffb21e,'#e0481f'],['Keel',0x1d6fb8,0x3b3f3a,0xe9edf0,0x39d0ff,'#1d6fb8'],['Maple',0xe0a92a,0x4a3527,0x2b2f35,0xff5fa0,'#e0a92a'],['Dado',0x3c8f5a,0x1d2126,0xd8e2dc,0x9dff57,'#3c8f5a'],['Burl',0x7a3fa0,0x5a5f66,0x15171a,0xff8a3c,'#8a4fb5'],['Rasp',0xdfe5e8,0x9b2f24,0xc4362a,0x6fe0ff,'#cfd8dd']];
class Rig{constructor(L){this.B=[...Array(15)].map(()=>new T.Matrix4());const col=c=>new T.Color(c).convertSRGBToLinear();
   const pal=[0,L[1],L[2],L[3],0x17191c,0x26221f,0x101214,0xc98d68,L[2],0x000000].map(col);const u={uB:{value:this.B},uC:{value:pal},uLens:{value:col(L[4])},tC:{value:clothTex},tS:{value:snowTex}};
   const m=std({color:0xffffff,roughness:.78},{k:'rider',u,vp:SKv,vn:'mat4 sk=skm();objectNormal=mat3(sk)*objectNormal;',vb:'vR=position;vM=aM;transformed=(sk*vec4(transformed,1.)).xyz;',
    fp:'varying vec2 vM;varying vec3 vR;uniform vec3 uC[10];uniform vec3 uLens;uniform sampler2D tC,tS;float mR,mE;\n',
    fc:`{float nd=distance(vWP,cameraPosition);if(nd<3.1&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(2.0,3.1,nd))discard;}int id=int(vM.x+.5);float ao=vM.y/255.;vec3 bc=uC[0];for(int i=0;i<10;i++)if(i==id)bc=uC[i];mR=.8;float cl=texture2D(tC,vec2(vR.x+vR.z,vR.y)*22.).r;
     if(id==1){if(vR.y>1.30&&vR.y<1.375||abs(vR.x)>.44&&abs(vR.x)<.475)bc=mix(bc,vec3(.86),.9);if(vR.y<1.02)bc*=.62;if(vR.z>0.&&abs(vR.x)<.008&&vR.y>.9)bc=vec3(.02);if(vR.y>1.51)bc*=.75;}
     if(id==2){if(vR.y<.62&&vR.y>.42&&vR.z>.05)bc*=.62;if(vR.y<.24)bc*=.7;if(vR.y>.70&&vR.y<.715&&abs(vR.x)>.13)bc*=.45;}
     if(id==1||id==2||id==8||id==4)bc*=.72+.45*cl;if(id==3)mR=.28;if(id==5)mR=.55;if(id==9){bc=vec3(.012);mR=.04;}diffuseColor.rgb=bc*mix(.35,1.,ao);`,
    fr:'roughnessFactor=mR;',fn:'if(id!=9){vec3 fq=texture2D(tS,vec2(vR.x*1.3+vR.z*1.7,vR.y*.85)).rgb-.5,fw=texture2D(tS,vec2(vR.x*3.1-vR.z*2.6,vR.y*2.3)).rgb-.5;normal=normalize(normal+(viewMatrix*vec4(fq.r*.9+fw.r*.5,fq.g*1.1+fw.g*.6,fq.g*.5-fq.r*.5,0.)).xyz*(id==1||id==2||id==8?.85:.2));}',fe:'{float rm=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=mix(vec3(.30,.42,.60),vec3(.10,.16,.30),uNight)*rm*.38;}if(id==9){vec3 rv=reflect(normalize(-vViewPosition),normal);float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);totalEmissiveRadiance+=uLens*(.10+.5*fr)*(.35+.65*max(rv.y*.5+.5,0.))*(1.-uNight*.7);}totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.8,.55)*uNight*.30;'});
   this.mesh=new T.Mesh(RG,m);this.mesh.customDepthMaterial=fx(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),{k:'riderD',depth:1,u,vp:SKv,vb:'mat4 sk=skm();transformed=(sk*vec4(transformed,1.)).xyz;vR=position;vM=aM;'});
   this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;
   this.board=new T.Group();const b=new T.Mesh(boardG,std({map:boardTex(L[5]),vertexColors:true,roughness:.3})),k=new T.Mesh(bindG,std({vertexColors:true,roughness:.5}));for(const o of[b,k]){o.castShadow=true;o.receiveShadow=true;this.board.add(o)}
   this.g=new T.Group();this.g.add(this.mesh,this.board);this.g.matrixAutoUpdate=false;this.board.matrixAutoUpdate=false;scene.add(this.g);
   this.p={c:.4,yaw:.4,cy:.8,cp:.3,cr:0,hy:1.3,hp:-.1,hx:0,hz:-.06,lx:.5,ly:1.05,lz:.25,rx:-.5,ry:1.0,rz:.1,gl:0,gr:0,det:0,bx:0,by:0,bz:0,ba:0,bb:0,sp:0,bc:0,ff:0}}
 /* p holds the pose in board space: x to the nose, y up, z to the toe edge */
 solve(){const p=this.p,B=this.B,rot=(x,y,z)=>MX.makeRotationFromEuler(E1.set(x,y,z,'YXZ')),set=(i,pos,m,r)=>{B[i].copy(m).setPosition(pos).multiply(MY.makeTranslation(-r.x,-r.y,-r.z))};
  const bm=this.board.matrix;bm.makeRotationFromEuler(E1.set(p.bb,p.ba,p.bc,'ZXY')).setPosition(p.bx,p.by,p.bz);
  const hy=lerp(.99,.50,p.c);A1.set(p.hx,hy,p.hz);set(0,A1,rot(p.cp*lerp(.45,.95,p.det),p.yaw,p.cr*.4),RJ.hip);
  A2.copy(RJ.sp).applyMatrix4(B[0]);set(1,A2,rot(p.cp,p.cy,p.cr),RJ.sp);A2.copy(RJ.nk).applyMatrix4(B[1]);set(2,A2,rot(p.hp,p.hy,p.cr*.3),RJ.nk);
  for(let i=0;i<2;i++){const s='LR'[i],sx=i?-1:1,o=9+i*3;
   A1.copy(RJ['th'+s]).applyMatrix4(B[0]);const dk=sx*.2;F1.set(sx*.27+p.sp*sx,.145,-.045).applyMatrix4(bm);if(p.det>.001){F2.set(sx*(.17+p.sp),.17+(i?.12:0)*(1-p.ff)+p.ff*.55,-.10-(i?.10:0)*(1-p.ff)+p.ff*.72).applyMatrix4(B[0]);F1.lerp(F2,p.det)}
   PO.set(sx*(.45+.2*p.c)+.12,-.1,1);this.limb(o,A1,F1,PO,'th','kn','an','t','k',s);const fm=rot(p.det*(.35+p.cp),dk*(1-p.det)+p.ba*(1-p.det)+p.yaw*p.det,0);if(p.det<.5&&p.bb)fm.premultiply(MY.makeRotationX(p.bb));set(o+2,K2,fm,RJ['an'+s]);
   /* arms */
   A1.copy(RJ['sh'+s]).applyMatrix4(B[1]);if(i)F1.set(p.rx,p.ry,p.rz);else F1.set(p.lx,p.ly,p.lz);const g=i?p.gr:p.gl;if(g>0){F2.copy(i?this.hr||(this.hr=new T.Vector3()):this.hl||(this.hl=new T.Vector3())).applyMatrix4(bm);F1.lerp(F2,g)}
   PO.set(sx*.7,-.75,-.5).applyMatrix4(MY.makeRotationY(p.cy));this.limb(3+i*3,A1,F1,PO,'sh','el','ha','u','f',s);MX.copy(LQ);set(5+i*3,K2,MX,RJ['ha'+s])}}
 limb(o,a,t,pole,ja,jb,jc,k1,k2,s){const ra=RJ[ja+s],rb=RJ[jb+s],rc=RJ[jc+s],l1=ra.distanceTo(rb),l2=rb.distanceTo(rc);K1.subVectors(t,a);let d=K1.length();const m=(l1+l2)*.995;K1.divideScalar(d||1);if(d>m)d=m;if(d<.12)d=.12;K2.copy(a).addScaledVector(K1,d);
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));K3.copy(pole).addScaledVector(K1,-pole.dot(K1)).normalize();K4.copy(a).addScaledVector(K1,x).addScaledVector(K3,h);
  for(const[i,p0,p1,rk,rj]of[[o,a,K4,k1,ra],[o+1,K4,K2,k2,rb]]){K5.subVectors(p1,p0);LQ.copy(bas(K5,K3,LT)).multiply(REST[rk+s]);this.B[i].copy(LQ).setPosition(p0).multiply(MY.makeTranslation(-rj.x,-rj.y,-rj.z))}}}
const E1=new T.Euler(),A1=new T.Vector3(),A2=new T.Vector3(),F1=new T.Vector3(),F2=new T.Vector3(),PO=new T.Vector3(),K1=new T.Vector3(),K2=new T.Vector3(),K3=new T.Vector3(),K4=new T.Vector3(),K5=new T.Vector3(),LQ=new T.Matrix4(),LT=new T.Matrix4();

/* ───────── tricks ───────── */
/* grabs: which hand, where on the board; two per stick direction, taking turns */
const GI=[-.03,.03,.17],GM=[.04,.03,-.16];
const GR=[[{n:'Indy',h:'r',p:GI},{n:'Mute',h:'l',p:[.08,.03,.17]}],
 [{n:'Nose Grab',h:'l',p:[.70,.09,.02]},{n:'Rocket Air',h:'b',p:[.66,.09,.07],q:[.66,.09,-.07]}],
 [{n:'Crail',h:'r',p:[.50,.05,.13]},{n:'Stiffy',h:'r',p:[.10,.03,.17],st:1}],
 [{n:'Method',h:'l',p:[.10,.03,-.17],arch:1},{n:'Japan',h:'l',p:[.16,.03,.17],arch:-1}],
 [{n:'Roast Beef',h:'r',p:[-.02,.03,-.16],st:1},{n:'Chicken Salad',h:'l',p:[.0,.03,-.16],st:1}],
 [{n:'Tail Grab',h:'r',p:[-.70,.09,.02]},{n:'Seatbelt',h:'l',p:[-.52,.06,.12]}],
 [{n:'Canadian Bacon',h:'r',p:[-.12,.03,.17],st:1},{n:'Tindy',h:'r',p:[-.44,.05,.14]}],
 [{n:'Stalefish',h:'r',p:[-.06,.03,-.16]},{n:'Melon',h:'l',p:GM}],
 [{n:'Truck Driver',h:'b',p:GM,q:GI,st:.6},{n:'Double Tail',h:'b',p:[-.60,.09,.08],q:[-.68,.09,-.03]}]];
const SIG=[{n:'Superman'},{n:'Rip Cut'},{n:'Timber!'},{n:'Dado Flip'},{n:'Air Guitar'},{n:'Chopper'},{n:'Easy Chair'},{n:'Spread Eagle'}],WORD='BALTIC';
const DN=['no push','up','up and right','right','down and right','down','down and left','left','up and left'];
const BOOK=[['Spins',[180,360,540,720,900,1080].map(d=>[d+'','Push left or right in the air'])],
 ['Flips',[['Frontflip','Push up in the air'],['Backflip','Push down in the air'],['Double Flip','Keep pushing up or down'],['Misty','Up and sideways: front flip plus spin'],['Rodeo','Down and sideways: back flip plus spin'],['Double Cork','Two flips plus a spin']]],
 ['Grabs',GR.flatMap((a,i)=>a.map((q,k)=>[q.n,(i?'GRAB with the stick '+DN[i]:'GRAB with '+DN[i])+(k?', second time':'')]))],
 ['Big tricks',SIG.map(q=>[q.n,'Red button when the meter is full'])],
 ['Rails',[['Fifty-Fifty','Ride the beam, no push'],['Boardslide','Push left on a beam'],['Lipslide','Push right on a beam'],['Nosepress','Push up on a beam'],['Tailpress','Push down on a beam']]],
 ['Backwoods places',[["Trapper's Cabin",'Left line, near the top. Ride over the roof'],['Pillow Field','Left line, below the cabin'],['Widowmaker','Left line, the biggest cliff'],['Frozen Creek','The gully right of the middle line'],['The Log Jam','Middle line, halfway down'],['Moonrise Bowl','Right line, above halfway'],['Fire Tower','Right line, halfway down'],["Hermit's Shack",'Right line, near the bottom']]],
 ['Half-pipe',[['Handplant','Pull down as you reach the lip'],['Big Air','Go 15 ft over the lip'],['Alley-Oop','Spin uphill off the wall'],['Switch','Take off riding backwards, then spin']]]];
const GOT=new Set((store.get('book')||'').split('|').filter(Boolean)),BN=BOOK.reduce((a,b)=>a+b[1].length,0);
function learn(n){if(GOT.has(n))return;GOT.add(n);store.set('book',[...GOT].join('|'));G.nw=(G.nw||0)+1}
const GA=13,GG=11.4;
class Rider{constructor(i){this.i=i;this.L=LOOK[i];this.ai=i>0;this.rig=new Rig(this.L);this.tr=new Trail(i?.24:.3);this.in={x:0,y:0,j:0,b:0,g:0};this.pos=new T.Vector3();this.up=new T.Vector3(0,1,0);this.fw=new T.Vector3(0,0,-1);this.reset(20,0)}
 reset(s,u){Object.assign(this,{s,u,y:H(s,u),v:0,ph:0,vy:0,air:false,at:0,spin:0,flip:0,rsp:0,rfl:0,sw:0,ch:0,pj:0,rail:null,rs:0,crash:0,ct:0,grab:null,gt:0,sig:null,st:0,sigN:0,tA:0,lean:0,boost:0,lit:false,score:0,mul:1,mt:0,combo:[],tp:0,fin:0,best:0,bestN:'',big:0,letters:0,vyG:0,land:0,hs:0,wob:0,dead:0,stuck:0,ait:0,aiu:u,aij:0,aisp:0,aifl:0,aig:0,aif:0,gx:0,imm:1,bk:0,rt:0,air0:0,plant:0,lp:0,pv:0,amp:0,prs:0,seen:new Set(),kinds:0});this.up.set(0,1,0);this.tr.clear();this.place(0)}
 say(t,p,big){if(!this.i)trick(t,p,big)}
 step(dt){const I=this.in;if(this.ai||G.demo)this.think(dt);this.imm=Math.max(0,this.imm-dt);this.land=Math.max(0,this.land-dt*2.2);
  if(this.crash>0){this.crash-=dt;this.ct+=dt;this.v=damp(this.v,4,1.6,dt);this.s+=this.v*dt*Math.cos(this.ph);this.u+=this.v*dt*Math.sin(this.ph)*.4;const h=H(this.s,this.u);if(this.y>h){this.vy-=GA*dt;this.y+=this.vy*dt}if(this.y<=h){this.y=h;this.vy=Math.abs(this.vy)>3?-this.vy*.3:0}
   if(this.crash<=0){this.imm=1.6;this.ph=0;this.v=Math.max(this.v,11);this.y=h;this.air=false;this.spin=this.flip=0;this.sw=0;this.vyG=0}this.place(dt);return}
  if(this.mt>0&&!this.air&&!this.rail){this.mt-=dt;if(this.mt<=0)this.bank()}
  const boosting=I.b&&(this.boost>.01||this.big)&&!G.wait&&!this.fin;this.bo=damp(this.bo||0,boosting?1:0,6,dt);if(boosting&&!this.big){this.boost=Math.max(0,this.boost-dt*.17);if(this.lit&&this.boost<.3)this.lit=false}
  /* jump button: hold to load the legs, let go to pop */
  if(!this.air){if(I.j){this.ch=Math.min(1,this.ch+dt*2.1);this.pj=1}else{if(this.pj){this.pop(this.ch)}this.pj=0;this.ch=Math.max(0,this.ch-dt*5)}}else this.ch=0;
  if(this.rail)this.onRail(dt);else if(this.air)this.fly(dt);else this.ride(dt);this.place(dt)}
 pop(c){const a=3.1+4.3*c;if(this.rail){const r=this.rail;this.endRail();this.take((railY(r,this.s+.5)-railY(r,this.s-.5))*this.v+a+.6);this.u+=this.in.x*.4;this.ph=this.in.x*.25;return}
  this.take(Math.max(this.vyG,-this.v*.3)+a);if(!this.i)snd('pop',c)}
 take(vy){this.vy=vy;this.air=true;this.at=0;this.air0=this.y;this.rsp=this.rfl=0;this.spin=this.sw?PI:0;this.flip=0;this.s0=this.spin;this.pre=this.in.x;this.grabs=[];this.sigN=0;this.grab=null;this.gheld=this.in.j;this.amp=0;this.pipe=inPipe(this.s)&&Math.abs(this.u)>LIP-2.6&&this.ph*this.u>0?Math.sign(this.u):0;if(this.pipe){const pop=this.pj||this.ch?1:0;this.pv=this.v;this.lp=this.pipe;this.vy=Math.min(vy,(run.jam?6+clamp(this.v-20,0,16)*.1:7)+pop*2.5);this.v*=.5;this.ph=-this.pipe*.10;if(this.in.y<-.5&&!this.ai){this.plant=1e-4;this.v=4;if(!this.i)snd('land',.2)}}else this.vy=Math.min(vy,Math.abs(this.u)>ix(WD,this.s)+2?9:18)}
 ride(dt){const I=this.in,e=.45,s=this.s,u=this.u,k=ix(CV,s),hs=(H(s+e,u)-H(s-e,u))/(2*e),hu=(H(s,u+e)-H(s,u-e))/(2*e),c=Math.cos(this.ph),n=Math.sin(this.ph),sf=c*hs+n*hu,pip=inPipe(s),sq=pip?1/Math.sqrt(1+hu*hu):1,sl=(-n*hs+c*hu)*sq;
  let a=-GG*sf/(pip?Math.sqrt(1+sf*sf):1+sf*sf)-.42-.0031*this.v*this.v;if(this.v<12&&!this.fin)a+=5;if(this.bo>.02)a+=this.bo*15*(1-ss(34,47,this.v));a-=Math.abs(I.x)*this.v*.022;if(I.y<-.4&&!this.ai){if(!pip)a-=9*-I.y}else if(I.y>.4)a+=.9;if(this.ai)a+=this.rub+(G.demo?0:df.a);if(this.fin||G.wait)a=G.wait?0:-7;this.v=clamp(this.v+a*dt,G.wait||this.fin?0:3,52);if(G.wait)this.v=0;
  const tr=I.x*(1.75-.017*this.v)*(this.v>1?1:0);this.lean=damp(this.lean,I.x,9,dt);this.ph+=tr*dt;this.ph-=GG*sl/(this.v+6)*.55*dt;this.ph-=k*this.v*dt*.25;if(Math.abs(I.x)<.12&&!pip)this.ph=damp(this.ph,0,1.5,dt);if(pip&&Math.abs(u)>LIP+.4)this.ph=damp(this.ph,-Math.sign(u)*.7,4,dt);this.ph=clamp(this.ph,-1.15,1.15);
  const w=ix(WD,s)+15;if(Math.abs(u)>w)this.ph-=Math.sign(u)*dt*(1.2+(Math.abs(u)-w)*.25);
  const ns=s+this.v*Math.cos(this.ph)*dt/(1-k*u),nu=u+this.v*Math.sin(this.ph)*dt*sq,nh=H(ns,nu),yb=this.y+this.vyG*dt-.5*GA*dt*dt;this.s=ns;this.u=nu;
  if(!G.wait&&yb>nh+.015){const t=.2,fy=this.y+this.vyG*t-.5*GA*t*t-H(ns+this.v*Math.cos(this.ph)*t,nu+this.v*Math.sin(this.ph)*t*sq);if(fy>.42){this.y=Math.max(yb,nh);const c0=this.pj?this.ch:0;this.take(this.vyG+(c0?2.4+4.3*c0:0));this.pj=0;this.gheld=this.in.j;if(!this.i&&c0>.5)snd('pop',1);return}}
  const vg=(nh-this.y)/Math.max(dt,.001);this.vyG=lerp(this.vyG,clamp(vg,-30,30),clamp(dt*30,0,1));this.y=nh;
  this.catchRail(false);this.hits()}
 catchRail(air){if(this.rt>0){this.rt-=1/60;return}for(const r of rails){if(this.s<r.s-1.2||this.s>r.e-2)continue;const d=Math.abs(this.u-railU(r,this.s)),y=railY(r,this.s),g=this.s-r.s;if(air?(d<1.9&&this.vy<2&&this.y<y+.45&&this.y>y-1.5):(d<1.7&&g<5)){this.rail=r;if(air)this.touch(true);this.air=false;this.rs=0;this.ph=0;this.gt=0;this.railYaw=0;this.rk={};this.prs=0;this.railD=(hsh(r.s|0,this.i)>.35?1:-1);if(!this.i){snd('clank');buzz(18)}return}}}
 endRail(){this.rail=null;this.rt=.5;if(this.rs>.35){const k=Object.entries(this.rk).sort((a,b)=>b[1]-a[1]).filter(q=>q[1]>.22).map(q=>q[0]);if(k.length)this.addT((this.rs>1.6?'Long ':'')+k.slice(0,3).join(' to '),Math.round((this.rs*420+(k.length-1)*350)/10)*10,k)}this.prs=0}
 onRail(dt){const r=this.rail,I=this.in,sl=(railY(r,this.s+.6)-railY(r,this.s-.6))/1.2;this.v=clamp(this.v+(-GG*sl*.8-.6+(this.bo>.02?9*this.bo:0))*dt,12,48);this.s+=this.v*dt;this.rs+=dt;const ax=Math.abs(I.x)>.35&&Math.abs(I.x)>=Math.abs(I.y)?Math.sign(I.x):0,ay=!ax&&Math.abs(I.y)>.4?Math.sign(I.y):0,rd=this.ai?this.railD:ax,rn=rd?(rd<0?'Boardslide':'Lipslide'):ay?(ay>0?'Nosepress':'Tailpress'):'Fifty-Fifty';this.rk[rn]=(this.rk[rn]||0)+dt;this.prs=damp(this.prs,ay*.30,9,dt);if(!this.i&&!G.demo&&G.tl<=0&&G.lv!==rn){G.lv=rn;trEl.className='live';trEl.textContent=rn}
  this.railYaw=damp(this.railYaw,(this.sw?PI:0)+rd*PI/2*.96,9,dt);this.spin=this.railYaw;this.u=damp(this.u,railU(r,this.s),14,dt);this.y=damp(this.y,railY(r,this.s),40,dt);this.score+=dt*300*this.mul;this.gain(dt*.05);this.mt=3;
  if(this.s>=r.e){this.endRail();const q=(railY(r,r.e)-railY(r,r.e-2))/2;this.y=railY(r,r.e);this.take(q*this.v+1.2);this.spin=this.railYaw;this.s0=this.sw?PI:0}}
 eta(){let y=this.y,vy=this.vy,s=this.s,t=0;const vs=this.v*Math.cos(this.ph),vu=this.v*Math.sin(this.ph);while(t<4.5){t+=.06;vy-=GA*.06;y+=vy*.06;if(y<H(s+vs*t,this.u+vu*t))break}return t}
 fly(dt){const I=this.in;if(this.plant>0){/* one hand on the lip, upside down, then back in */
   this.plant+=dt/1.05;const x=this.plant;this.at+=dt;this.tA=1;this.s+=this.v*dt;this.u=damp(this.u,this.pipe*(LIP-.35),12,dt);this.y=H(this.s,this.pipe*(LIP+.3))+.42*Math.sin(Math.min(1,x)*PI);this.flip=-PI*.97*ss(0,.34,x)*(1-ss(.68,1,x));this.spin=damp(this.spin,this.s0-this.pipe*PI/2*0,8,dt);this.rfl=this.rsp=0;
   if(x>=1){this.plant=0;this.flip=0;this.vy=-.5;this.v=this.pv*.6;this.grabs.push(['Handplant',1100])}if(!this.i&&!G.demo&&trEl.textContent!=='Handplant'){trEl.className='live';trEl.textContent='Handplant'}return}
  if(this.pipe)this.amp=Math.max(this.amp,(this.y-H(this.s,this.pipe*(LIP+.4)))*3.28);this.at+=dt;this.tA=this.eta();let sx=I.x,sy=I.y;const sig=this.sig!==null;if(sig){sx*=.3;sy*=.0}
  const S=7.6,F=6.3;const late=this.tA<.36&&!(Math.abs(sx)>.5||Math.abs(sy)>.5)||this.tA<.2;
  if(Math.abs(sx)>.18&&!late)this.rsp=damp(this.rsp,sx*S,5.5,dt);else{const w=PI,ah=this.rsp*.16,t=Math.round((this.spin+ah)/w)*w;const e=t-this.spin;this.rsp=damp(this.rsp,clamp(e*Math.max(5,1.5/Math.max(this.tA,.1)),-S*1.15,S*1.15),12,dt)}
  if(Math.abs(sy)>.3&&!late)this.rfl=damp(this.rfl,sy*F,5,dt);else{const w=TAU,ah=this.rfl*.3,t=Math.round((this.flip+ah)/w)*w;const e=t-this.flip;this.rfl=damp(this.rfl,clamp(e*Math.max(3.5,1.7/Math.max(this.tA,.1)),-F*1.25,F*1.25),11,dt)}
  this.spin+=this.rsp*dt;this.flip+=this.rfl*dt;this.lean=damp(this.lean,0,3,dt);
  /* grabs, and the big ones when the meter is lit */
  if(this.gheld&&!I.j)this.gheld=0;const want=I.g||(I.j&&!this.gheld);
  if(sig){this.st+=dt/1.25;if(this.st>=1){this.sigDone=this.sig;this.grabs.push([SIG[this.sig].n,3000]);this.sigN++;this.sig=null}}
  else if(want&&!this.grab&&this.at>.08){if((this.lit||this.big)&&this.tA>1.15&&this.sigN<2&&!this.wantHeld){this.sig=(this.lastSig=((this.lastSig??(this.i?this.i:+(store.get('sig')??-1)))+1)%SIG.length);if(!this.i&&!G.demo)store.set('sig',this.sig);this.st=0;if(!this.i){snd('big');G.slow=.75;buzz(40)}}else if(this.tA>.3){const x=I.x,y=I.y,d=Math.hypot(x,y)<.35?0:1+Math.round(((Math.atan2(x,y)+TAU)%TAU)/(PI/4))%8;const c=this.gc=this.gc||{};c[d]=(c[d]??-1)+1;this.grab=GR[d][c[d]%2];this.gt=0}}
  else if(this.grab){this.gt+=dt;if(!want||this.tA<.2){if(this.gt>.12)this.grabs.push([this.grab.n,200+Math.round(this.gt*36)*10]);this.grab=null}}
  this.wantHeld=want;
  const k=ix(CV,this.s);this.vy-=GA*dt;this.y+=this.vy*dt;this.s+=this.v*Math.cos(this.ph)*dt/(1-k*this.u);this.u+=this.v*Math.sin(this.ph)*dt;this.ph=clamp(this.ph-k*this.v*dt*.3,-1,1);if(!this.pipe)this.ph=damp(this.ph,0,.35,dt);if(this.bo>.02)this.v=Math.min(48,this.v+6*this.bo*dt);
  if(!this.i&&!G.demo)liveTrick(this);
  if(this.at>.12)this.catchRail(true);if(this.rail)return;const h=H(this.s,this.u);if(this.y<=h){this.y=h;const vg=(H(this.s+.5,this.u)-H(this.s-.5,this.u))*this.v*Math.cos(this.ph);this.imp=vg-this.vy;this.vyG=vg;this.air=false;const w=this.pipe;if(w)this.imp*=.45;this.touch(false);if(w&&this.crash<=0){this.v=Math.max(this.pv*.985,17);this.ph=-w*.52;const hu=(H(this.s,this.u+.3)-H(this.s,this.u-.3))/.6;this.vyG=this.v*(Math.sin(this.ph)*hu/Math.sqrt(1+hu*hu)-Math.cos(this.ph)*.32)}}this.hits()}
 touch(rail){const es=Math.abs(wrap(this.spin,PI)),ef=Math.abs(wrap(this.flip,TAU));const half=Math.round((this.spin-this.s0)/PI),fl=Math.round(this.flip/TAU);
  if(this.sig!==null&&this.st<.8||ef>1.2*(this.ai?1:df.l)||es>1.12*(this.ai?1:Math.min(df.l,1.3))&&!rail){if(!this.ai||Math.random()<.4){this.sig=null;this.wipe();return}}
  this.sig=null;if(this.grab){if(this.gt>.12)this.grabs.push([this.grab.n,200+Math.round(this.gt*36)*10]);this.grab=null}
  this.sw=Math.round(this.spin/PI)&1;this.spin=rail?this.spin%TAU:(this.sw?PI:0);this.flip=0;this.land=1;
  const names=[];let p=0,al=[];const af=Math.abs(fl),d=Math.abs(half),was=Math.round(this.s0/PI)&1;
  if(fl)p+=[0,500,1300,2500,4000][Math.min(4,af)];if(half)p+=d*160+(d>3?(d-3)*160:0);
  if(was&&half){names.push('Switch');al.push('Switch');p+=200}
  if(this.pipe&&d>=2&&Math.sign(half)===this.pipe){names.push('Alley-Oop');al.push('Alley-Oop');p+=250}
  if(fl&&half){names.push((af>1?['','','Double Cork','Triple Cork','Quad Cork'][Math.min(4,af)]:fl>0?'Misty':'Rodeo')+' '+d*180);al.push(af>1?'Double Cork':fl>0?'Misty':'Rodeo');p=Math.round(p*1.15/10)*10}
  else if(fl){names.push((af>1?['','','Double ','Triple ','Quad '][Math.min(4,af)]:'')+(fl>0?'Frontflip':'Backflip'));al.push(af>1?'Double Flip':fl>0?'Frontflip':'Backflip')}
  else if(half)names.push(d*180+'');if(half)al.push(Math.min(6,d)*180+'');
  const ft=Math.round(this.amp);if(this.pipe&&ft>=6){p+=ft*30;if(ft>=15)al.push('Big Air')}
  for(const[n,q]of this.grabs||[]){names.push(n);al.push(n);p+=q}
  if(this.at>1.6)p+=Math.round((this.at-1)*12)*10;
  if(p>0&&names.length){const perfect=es<.16&&ef<.2&&this.at>.8;if(perfect&&!this.sigN){p=Math.round(p*1.25/10)*10}this.addT((perfect?'Clean ':'')+names.join(' ')+(this.pipe&&ft>=6?', '+ft+' ft':''),p,al);if(this.sigN)for(let i=0;i<this.sigN;i++)this.letter()}else if(!this.i&&this.at>1&&!rail&&!G.demo)hint('air','Next jump, push the stick to spin or flip',1);
  if(!rail){const q=clamp((this.imp||0)/14,0,1);if(!this.i){snd('land',q);buzz(12+q*25|0);G.sh=Math.max(G.sh,q*.35)}puff(this,8+q*26|0,q);this.v=Math.max(this.v-(q>.8?1.5:0),8)}}
 addT(n,p,al){let nw=0;for(const a of al||[]){if(!this.seen.has(a)){this.seen.add(a);nw++}if(!this.i&&!G.demo)learn(a)}p+=nw*150;this.mul=this.combo.length?Math.min(run.jam?4:10,this.combo.length+1):1;this.combo.push([n,p]);this.mt=3.2;this.tp+=p;const pts=p*this.mul;this.score+=pts;this.gain(.10+p/3600);if(pts>this.best){this.best=pts;this.bestN=n}this.say(n,pts,this.mul);if(!this.i)snd('good',Math.min(1,p/3000))}
 bank(){this.combo=[];this.mul=1}
 gain(x){if(this.big)return;const o=this.boost;this.boost=Math.min(1,this.boost+x);if(this.boost>=1&&!this.lit){this.lit=true;if(!this.i){snd('lit');hint('lit',touch?'Meter full! Jump, then hit the big red button':'Meter full! Press Space in the air',2)}}}
 letter(){if(this.letters<6){this.letters++;if(this.letters===6){this.big=1;this.boost=1;this.say('B A L T I C','Unlimited boost',0);if(!this.i)snd('lit')}}}
 wipe(){if(this.imm>0&&this.crash<=0&&!this.air){return}this.crash=1.35;this.plant=0;this.prs=0;this.ct=0;this.bank();this.grab=null;this.air=false;this.ch=0;this.pj=0;this.boost*=.7;if(this.boost<1&&!this.big)this.lit=false;this.vy=3;this.v*=.6;puff(this,40,1);if(!this.i){snd('crash');buzz([30,40,60]);G.sh=.8;trick('Wipeout','',0);if(this.at>.5)hint('fall','Let go of the stick before you land',2)}}
 hits(){if(this.ai||this.imm>0||G.demo)return;const b=this.s/20|0;for(let q=b;q<=b+1;q++)for(const t of tb[q]||[]){const d=Math.hypot(t.s-this.s,t.u-this.u);if(d<(t.rk||.75)&&this.y<(t.rock?H(t.s,t.u)+t.rk*.8:(t.y??H(t.s,t.u))+7*t.k)){this.ph=-this.ph;this.u+=Math.sign(this.u-t.u||1)*1.6;this.wipe();return}}}
 /* rivals ride the same physics; they only pick a line and press the buttons */
 think(dt){const I=this.in;this.ait-=dt;const f=feats[this.aif];if(f&&(f.s<this.s-1||run.free&&Math.abs(f.o[0]-this.u)>40)){this.aif++;this.sel=null;return}
  if(f&&f.s-this.s<75){if(!this.sel){this.sel={u:f.o[Math.random()*f.o.length|0]};if(f.r&&Math.random()<.35)this.sel.u=this.u}this.aiu=this.sel.u}else if(this.ait<0){this.ait=mr(1,2.6);this.aiu=run.free?line(this.i%3,this.s+40)+mr(-4,4):mr(-8,8)}
  for(let b=this.s/20|0,q=b;q<=b+2;q++)for(const t of tb[q]||[])if(t.mid&&t.s>this.s&&t.s-this.s<34&&Math.abs(t.u-this.u)<2.2)this.aiu=t.u+(this.u>t.u?4:-4);
  if(inPipe(this.s))this.aiu=-(this.lp||(this.i%2?1:-1))*15;
  const me=riders[0];this.rub=G.demo?0:clamp((me.s+this.off-this.s)*.03,-2.4,3.2);
  if(!this.air){I.x=clamp((this.aiu-this.u)*.11-this.ph*1.9,-1,1);I.y=0;I.b=0;I.g=0;let j=0;for(const k of f&&f.k||[])if(Math.abs(k.u-this.u)<k.w&&k.e-this.s<this.v*.55&&k.e>this.s)j=1;I.j=j;this.aisp=0;if(this.rail)I.x=0;if(G.demo&&this.boost>.6&&!this.lit)I.b=1}
  else{if(this.at<.1&&!this.aisp){const e=this.eta();this.aisp=e>1.1?(Math.random()<.5?-1:1):1e-6;this.aifl=e>1.7&&Math.random()<.65?(Math.random()<.5?-1:1):0;this.aig=e>1&&Math.random()<.75?1:0}const go=this.tA>.75;I.x=go&&Math.abs(this.aisp)>.5?this.aisp*(this.aifl?.45:.9):0;I.y=go&&this.aifl?this.aifl:0;I.j=0;I.g=this.aig&&this.at>.3&&this.tA>.5?1:0}}
 /* turn state into a pose and a place in the world */
 place(dt){const s=this.s,u=this.u,hd=ix(HD,clamp(s,0,N1-2)),h=hd+this.ph,P=this.pos;P3(s,u,this.y,P);const e=.6;if(!this.air&&!this.rail){V.set(Math.sin(h),0,-Math.cos(h));const cs=Math.cos(this.ph),sn=Math.sin(this.ph),a=(H(s+e*cs,u+e*sn)-H(s-e*cs,u-e*sn))/(2*e),b=(H(s-e*sn,u+e*cs)-H(s+e*sn,u-e*cs))/(2*e);V2.set(Math.sin(h)*a*-1-Math.cos(h)*b,1,Math.cos(h)*a-Math.sin(h)*b).normalize()}
  else{const sl=this.rail?(railY(this.rail,s+1)-railY(this.rail,s-1))/2:clamp(this.vy/Math.max(this.v,8)*.45-.1,-.5,.45);V2.set(-Math.sin(h)*sl,1,Math.cos(h)*sl).normalize()}
  const k=dt?1-Math.exp(-(this.air?4:18)*dt):1;this.up.lerp(V2,k).normalize();const f=V.set(Math.sin(h),0,-Math.cos(h)).addScaledVector(this.up,-(Math.sin(h)*this.up.x-Math.cos(h)*this.up.z)).normalize(),r=V3.crossVectors(f,this.up);this.fw.copy(f);
  const M=this.rig.g.matrix.makeBasis(f,this.up,r);const cv=!this.air&&!this.rail?this.lean*clamp(this.v/20,.2,1):0;const pv=this.air||this.crash>0?.75:0;
  M.setPosition(P.x+this.up.x*pv,P.y+this.up.y*pv,P.z+this.up.z*pv);if(this.crash>0){const q=Math.min(1,this.ct/.95),z=1-(1-q)*(1-q);M.multiply(MX.makeTranslation(0,-.35*Math.sin(q*PI),0));M.multiply(MX.makeRotationZ(-z*TAU*2));M.multiply(MX.makeRotationY(z*PI*2))}
  else if(this.prs)M.multiply(MX.makeRotationZ(-this.prs)).multiply(MX.makeTranslation(0,Math.abs(this.prs)*.55,0));else if(this.flip)M.multiply(MX.makeRotationZ(-this.flip));M.multiply(MX.makeRotationY(-this.spin-(this.air||this.rail?0:cv*.32)));if(pv)M.multiply(MX.makeTranslation(0,-pv,0));const swd=Math.cos(this.spin);if(cv)M.multiply(MX.makeRotationX(cv*.62*Math.sign(swd||1)));
  this.rig.g.matrixWorldNeedsUpdate=true;this.pose(dt||.016,cv,swd);this.tr.add(this,dt)}
 pose(dt,cv,swd){const p=this.rig.p,q=Q;const w=this.sw&&!this.air?-1:1,t=G.t+this.i*1.7,bump=Math.sin(t*9.1)*.02*clamp(this.v/25,0,1);const cl=cv*Math.sign(swd||1);
  Object.assign(q,{c:.40+bump+this.land*.42+this.ch*.38+Math.abs(cv)*.12+clamp(this.v-25,0,12)*.008,yaw:.35*w,cy:.80*w,cp:.34+this.ch*.35+this.land*.3+cl*-.05,cr:-.08*w,hy:1.32*w,hp:.04,hx:0,hz:-.08-.05*this.ch,lx:.56*w,ly:.98,lz:.34,rx:-.50*w,ry:1.0,rz:.02,gl:0,gr:0,det:0,bx:0,by:0,bz:0,ba:0,bb:0,sp:0,bc:0,ff:0});
  if(w<0){q.lx=.42;q.rx=-.62;q.lz=.05;q.rz=.36}
  if(this.bo>.3&&!this.air){q.c+=.22;q.cp+=.32;q.ly=.72;q.ry=.72;q.lx=.36*w;q.rx=-.2*w;q.lz=.42;q.rz=.3}
  if(Math.abs(cv)>.2){if(cl>0){q.ly-=.18*cl;q.lz+=.12;q.ry+=.12;q.hz+=.06}else{q.ry-=.1;q.rz-=.18;q.ly+=.18;q.cp-=.12;q.hz-=.05}}
  if(this.fin&&this.v<3){q.ly=1.75+.1*Math.sin(t*7);q.ry=1.75+.1*Math.cos(t*7);q.lx=.45;q.rx=-.45;q.c=.2;q.cp=0}
  if(G.wait){q.c=.42+.04*Math.sin(t*2);q.cp=.42}
  if(this.rail){q.c=.52+.03*Math.sin(t*11);q.lx=.78;q.rx=-.78;q.ly=1.18+.12*Math.sin(t*6);q.ry=1.18-.12*Math.sin(t*6);q.lz=.16;q.rz=.1;q.yaw=.2;q.cy=.2;q.cp=.3;q.hy=this.railYaw>0?1.35:-1.35;if(this.sw)q.hy*=1}
  if(this.air){const tu=clamp(this.at*3,0,1),r=clamp(Math.abs(this.rsp)/7,0,1),fl=clamp(Math.abs(this.rfl)/6,0,1);q.c=lerp(.35,.62+.2*fl,tu);q.cp=.34+.35*fl;q.cy=.5+.7*Math.sign(-this.rsp)*r*.6;q.hy=lerp(1.2,1.2*Math.sign(-this.rsp||1),r);q.lx=.66-.25*r;q.rx=-.66+.25*r;q.ly=1.18-.25*r+.05*Math.sin(t*5);q.ry=1.2-.25*r;q.lz=.32;q.rz=.18;if(this.tA<.4){q.c=.3;q.ly=1.1;q.ry=1.1}
   if(this.grab){const g=this.grab,l=g.h!=='r',b=g.h==='b',Y=this.rig,st=g.st||0;Y.hl=Y.hl||new T.Vector3();Y.hr=Y.hr||new T.Vector3();q.c=1-st*.34;q.cp=.88+st*.42;q.cy=.35;q.hz=g.p[2]<0?-.02:-.14;q.hz-=st*.16;q.hx=g.p[0]*.35;(l?Y.hl:Y.hr).set(...g.p);if(b)Y.hr.set(...g.q);
    if(b){q.gl=q.gr=1;q.cr=-g.p[0]*.55}else if(l){q.gl=1;q.rx=-.55;q.ry=1.5;q.rz=-.15;q.cr=g.p[0]<-.2?.5:-.28}else{q.gr=1;q.lx=.55;q.ly=1.5;q.lz=-.1;q.cr=g.p[0]>.2?-.5:.28}if(Math.abs(g.p[0])>.55&&!b)q.cr*=2;
    if(g.arch>0){q.bb=-.55;q.cp=.45;q.hz=.12;q.cy=.9;q.c=.85}else if(g.arch<0){q.bb=-.75;q.cp=.30;q.hz=.18;q.cy=1.1;q.c=.95;q.hp=-.35}else if(g.p[2]<0){q.bb=-.3;q.cp=Math.max(.72,q.cp-.1)}else q.bb=.18}
   if(this.plant>0){const Y=this.rig;(Y.hl=Y.hl||new T.Vector3()).set(.08,.03,.17);q.c=.72;q.cp=.25;q.gl=1;q.rx=-.18;q.ry=2.25;q.rz=.1;q.cr=.15;q.hp=-.4;q.bb=.2}
   if(this.sig!==null){const x=this.st,o=ss(0,.2,x)*(1-ss(.8,1,x));if(this.sig===0){q.det=o;q.c=lerp(.6,0,o);q.cp=lerp(.4,1.35,o);q.hp=-.5*o;q.yaw=q.cy=lerp(.6,1.5,o);q.hy=1.5;q.bx=.86*o;q.by=1.12*o;q.bz=0;q.ba=1.57*o;q.bb=0;q.gl=q.gr=o;(this.rig.hl=this.rig.hl||new T.Vector3()).set(.26,.02,-.1);(this.rig.hr=this.rig.hr||new T.Vector3()).set(-.26,.02,-.1)}
    else if(this.sig===1){q.det=o;q.c=lerp(.6,.12,o);q.cp=.05;q.sp=.28*o;q.ba=ss(.1,.9,x)*TAU*3;q.by=-.28*o;q.lx=.95;q.rx=-.95;q.ly=1.55;q.ry=1.55;q.lz=q.rz=.1;q.yaw=q.cy=.3}
    else if(this.sig===3){q.det=o;q.c=lerp(.6,.75,o);q.cp=.5;q.sp=.16*o;q.bb=ss(.1,.88,x)*TAU*2;q.by=-.42*o;q.lx=.9;q.rx=-.9;q.ly=1.35;q.ry=1.35;q.lz=q.rz=.15}
    else if(this.sig===4){const Y=this.rig;q.det=o;q.c=lerp(.6,.35,o);q.yaw=q.cy=.35;q.cp=-.12;q.hp=.25;q.sp=.13*o;q.ff=.22*o;q.bb=1.5*o;q.bc=.42*o;q.bx=.14*o;q.by=1.04*o;q.bz=.30*o;(Y.hl=Y.hl||new T.Vector3()).set(.52,.06,-.02);q.gl=o;q.rx=-.06;q.ry=1.02+.13*Math.sin(x*62);q.rz=.42}
    else if(this.sig===5){q.det=o;q.c=lerp(.6,.18,o);q.cp=0;q.hp=-.4*o;q.sp=.12*o;q.ba=ss(.08,.95,x)*TAU*4;q.by=2.12*o;q.bx=0;q.bz=.05*o;q.lx=.09;q.rx=-.09;q.ly=q.ry=2.02;q.lz=q.rz=.07}
    else if(this.sig===6){q.det=o;q.c=lerp(.6,.95,o);q.yaw=q.cy=1.1;q.hy=1.2;q.cp=lerp(.4,-.62,o);q.hp=.35*o;q.ff=.95*o;q.by=.12*o;q.lx=.10;q.rx=-.32;q.ly=1.18;q.ry=1.18;q.lz=-.42;q.rz=-.30}
    else if(this.sig===7){const Y=this.rig;q.det=o;q.c=lerp(.6,.05,o);q.cp=.02;q.yaw=q.cy=.1;q.sp=.42*o;q.gr=o;(Y.hr=Y.hr||new T.Vector3()).set(0,.03,.14);q.bx=-.92*o;q.by=1.52*o;q.bb=1.4*o;q.bc=ss(.15,.85,x)*TAU*o;q.lx=.95;q.ly=1.72;q.lz=.05}
    else{q.det=o;q.c=lerp(.6,.25,o);const sw=Math.sin(ss(.15,.85,x)*TAU*1.5)*o;q.yaw=.5;q.cy=.5+sw*.5;q.cp=.2+sw*.5;q.ba=1.57*o;q.bb=(1.35-sw*1.25)*o;q.bx=.25*o;q.by=(1.75-Math.max(0,sw)*.5)*o;q.bz=(.25+sw*.45)*o;q.gl=q.gr=o;(this.rig.hl=this.rig.hl||new T.Vector3()).set(-.62,.02,.05);(this.rig.hr=this.rig.hr||new T.Vector3()).set(-.62,.02,-.06)}}}
  if(this.crash>0){q.c=.8;q.cp=.9;q.lx=.7*Math.sin(t*13);q.rx=-.7*Math.cos(t*11);q.ly=1.2+.3*Math.sin(t*17);q.ry=1.1+.3*Math.cos(t*15)}
  const sg=this.sig!==null,kk=1-Math.exp(-(sg?24:this.grab?11:13)*dt);for(const n in q)p[n]=(n==='ba'||sg&&(n==='bb'||n==='bc'))?q[n]:p[n]+(q[n]-p[n])*kk;this.rig.solve()}}
const Q={};
/* young firs and twigs poking through the untracked snow, always the same ones in the same place */
const SPN=touch?70:120;let sapT=null,sS=-99,sU=0;function saplings(s,ru){if(!run.free){if(sapT)sapT.visible=false;return}if(!sapT){sapT=new T.InstancedMesh(nearT.geometry,nearT.material,SPN);sapT.customDepthMaterial=nearT.customDepthMaterial;sapT.castShadow=sapT.receiveShadow=true;sapT.frustumCulled=false;scene.add(sapT);sS=-99}sapT.visible=true;if(Math.abs(s-sS)<3&&Math.abs(ru-sU)<3)return;sS=s;sU=ru;const c=6.5;let n=0;for(let i=Math.floor((s-8)/c);i<=(s+74)/c&&n<SPN;i++)for(let j=Math.floor((ru-40)/c);j<=(ru+40)/c&&n<SPN;j++){const h=hsh(i*3+1,j*7+5),g=hsh(j*5+2,i*11+3);if(vn(i*.21,j*.21)+.55<g*1.25)continue;const q=(i+h)*c,u=(j+g)*c,d=Math.hypot(q-s-20,u-ru);if(q<90||q>run.L-60)continue;const k=(.07+.17*h*h)*clamp((52-d)/9,0,1);if(k<.02)continue;const y=H(q,u);P3(q,u,y-.35*k*4,V);at(V.x,V.y,V.z,h*31,(g-.5)*.3,(h-.5)*.3,k).toArray(sapT.instanceMatrix.array,n++*16)}sapT.count=n;sapT.instanceMatrix.needsUpdate=true}

/* ───────── carved line behind each board ───────── */
const trailM=fx(new T.MeshStandardMaterial({roughness:.75,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexColors:true}),{nb:1,fe:"totalEmissiveRadiance+=vec3(.018,.045,.095)*(1.-uNight*.8)*uSC;",k:'trail',vp:'attribute float aA;varying float vA;\n',vb:'vA=aA;',fp:'varying float vA;\n',fc:'diffuseColor.a*=vA*(1.-smoothstep(28.,75.,distance(vWP,cameraPosition)));'});trailM.side=T.DoubleSide;
/* cross-section of the groove: feather, thrown-up lip, cut wall, flat floor, cut wall, lip, feather. The wall on the sun's side sits in shade */
const TX=[-1.25,-.8,-.52,-.4,.4,.52,.8,1.25],TV=8;
class Trail{constructor(w){this.w=w;this.n=190;const N=this.n*TV,g=this.geo=new T.BufferGeometry();this.p=new Float32Array(N*3);this.a=new Float32Array(N);this.c=new Float32Array(N*3);const id=[];for(let i=0;i<this.n-1;i++)for(let k=0;k<TV-1;k++){const a=i*TV+k;id.push(a,a+1,a+TV+1,a,a+TV+1,a+TV)}g.setIndex(id);g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('aA',new T.BufferAttribute(this.a,1).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(this.c,3).setUsage(T.DynamicDrawUsage));this.m=new T.Mesh(g,trailM);this.m.frustumCulled=false;this.m.renderOrder=1;this.m.receiveShadow=true;this.nn=new Float32Array(N*3);g.setAttribute('normal',new T.BufferAttribute(this.nn,3).setUsage(T.DynamicDrawUsage));scene.add(this.m);this.h=[];this.ls=-9}
 clear(){this.h=[];this.a.fill(0);this.geo.attributes.aA.needsUpdate=true;this.ls=-9}
 add(r,dt){if(!dt)return;const on=!r.air&&!r.rail&&r.crash<=0;if(Math.abs(r.s-this.ls)<.42)return;this.ls=r.s;const hd=ix(HD,r.s)+r.ph,L=Math.abs(r.lean),pow=run.free?1:.35,j=mr(.86,1.14),wd=(.17+.30*L)*(1+pow*.35)*j;const X0=r.pos.x,Z0=r.pos.z,rx=Math.cos(hd),rz=Math.sin(hd),cs=Math.cos(r.ph),sn=Math.sin(r.ph);
  const up=r.up.clone(),q={on:on?1:0,N:up,l:clamp(.35+L*.9+pow*.35,0,1),sd:rx*FX.uSun.value.x+rz*FX.uSun.value.z>0?1:-1,ot:-Math.sign(r.lean||1)};q.pt=TX.map((x,k)=>{const lip=(k===1||k===2||k===5||k===6)?.03+.05*L*mr(.4,1.3):0,o=x*wd*((k===0||k===7)?mr(.85,1.5):1);return[X0+rx*o,H(r.s-sn*o,r.u+cs*o)+.028+lip,Z0+rz*o]});
  this.h.unshift(q);if(this.h.length>this.n)this.h.pop();
  const ng=run.sky==='night',sn2=run.k==='sun',sh=ng?[.34,.46,.74]:sn2?[.50,.52,.80]:[.36,.50,.78],fl=[.80,.86,.95],hi=[1.04,1.04,1.04];
  for(let i=0;i<this.h.length;i++){const e=this.h[i],f=Math.min(1,(1-i/this.n)*2.2)*e.on,A=[0,.55*e.l,.8,.62,.62,.8,.55*e.l,0];for(let k=0;k<TV;k++){const o=i*TV+k;this.p[o*3]=e.pt[k][0];this.nn[o*3]=e.N.x;this.nn[o*3+1]=e.N.y;this.nn[o*3+2]=e.N.z;this.p[o*3+1]=e.pt[k][1];this.p[o*3+2]=e.pt[k][2];const wall=k===5||k===2,near=(k>3?1:-1)===e.sd,c=wall?(near?sh:hi):(k===3||k===4)?fl:hi;this.c[o*3]=c[0];this.c[o*3+1]=c[1];this.c[o*3+2]=c[2];this.a[o]=A[k]*f*(wall?(.55+.45*e.l):1)}}
  this.geo.setDrawRange(0,Math.max(0,this.h.length-1)*(TV-1)*6);this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=this.geo.attributes.aA.needsUpdate=this.geo.attributes.color.needsUpdate=true}}

/* ───────── powder spray, drifting flakes ───────── */
const PN=touch?900:1300,pp=new Float32Array(PN*3),pd=new Float32Array(PN*2),pv=[...Array(PN)].map(()=>({l:0,x:0,y:0,z:0,m:1,s:1,g:1}));let pI=0;
const puffTex=cTex(64,64,(g,w)=>{const a=g.createRadialGradient(32,32,0,32,32,32);a.addColorStop(0,'rgba(255,255,255,1)');a.addColorStop(.35,'rgba(255,255,255,.55)');a.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=a;g.fillRect(0,0,w,w)});
const pG=new T.BufferGeometry();pG.setAttribute('position',new T.BufferAttribute(pp,3).setUsage(T.DynamicDrawUsage));pG.setAttribute('aD',new T.BufferAttribute(pd,2).setUsage(T.DynamicDrawUsage));
const pM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:puffTex},uK:{value:800},uCol:{value:new T.Color(1,1,1)}},vertexShader:'attribute vec2 aD;varying float a;uniform float uK;void main(){a=aD.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(180.,aD.x*uK/max(.6,-m.z));}',fragmentShader:'varying float a;uniform sampler2D t;uniform vec3 uCol;void main(){if(a<.004)discard;float q=texture2D(t,gl_PointCoord).a;vec2 pc=gl_PointCoord-.5;gl_FragColor=vec4(uCol*mix(vec3(.86,.90,.97),vec3(1.),1.-smoothstep(-.3,.3,pc.y+pc.x*.4)),q*a);}'});
const pts=new T.Points(pG,pM);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);
function spray(x,y,z,vx,vy,vz,life,size,g=1){const i=pI=(pI+1)%PN,q=pv[i];pp[i*3]=x;pp[i*3+1]=y;pp[i*3+2]=z;q.x=vx;q.y=vy;q.z=vz;q.l=q.m=life;q.s=size;q.g=g}
function puff(r,n,k){for(let i=0;i<n;i++){const a=mr(0,TAU),v=mr(1,3+4*k),f=r.fw;spray(r.pos.x+Math.cos(a)*.4,r.pos.y+.1,r.pos.z+Math.sin(a)*.4,f.x*r.v*mr(.3,.75)+Math.cos(a)*v,mr(.6,2.5+2.5*k),f.z*r.v*mr(.3,.75)+Math.sin(a)*v,mr(.35,1.0),mr(.18,.65),.7)}}
function sprayStep(dt){const n=dt>0;for(const r of riders){if(!r.on)continue;const far=r.i&&Math.abs(r.s-riders[0].s)>60;if(!r.air&&!r.rail&&r.crash<=0&&r.v>5&&!far&&n){const c=Math.abs(r.lean),k=(Math.pow(c,1.3)*2.6+(r.bo||0)*.5+(run.free?.22:.07)+(r.in.y<-.4?1.2:0))*r.v/26*(r.i?.35:1);r.em=(r.em||0)+Math.min(k,2.6)*dt*(touch?210:270);while(r.em>1){r.em--;const f=r.fw,sd=-Math.sign(r.lean||mr(-1,1)),rx=-f.z,rz=f.x,b=mr(-.8,.5);spray(r.pos.x+f.x*b+rx*sd*.15,r.pos.y+.06,r.pos.z+f.z*b+rz*sd*.15,f.x*r.v*mr(.3,.72)+rx*sd*mr(1,8.5)*c,f.y*r.v*.5+mr(.8,4.9)*(.3+c*.95),f.z*r.v*mr(.3,.72)+rz*sd*mr(1,8.5)*c,mr(.35,1.15),Math.random()<.4?mr(.03,.09):mr(.14,.62)*(.6+c*.7),1)}}
   if(r.crash>0&&Math.random()<.6)puff(r,2,.6)}
  for(let i=0;i<PN;i++){const q=pv[i];if(q.l<=0){pd[i*2+1]=0;continue}q.l-=dt;q.y-=7*q.g*dt;const d=Math.exp(-2.1*dt);q.x*=d;q.z*=d;q.y*=Math.exp(-.8*dt);pp[i*3]+=q.x*dt;pp[i*3+1]+=q.y*dt;pp[i*3+2]+=q.z*dt;const t=1-q.l/q.m;pd[i*2]=q.s*(.5+1.9*t);pd[i*2+1]=(1-t)*(1-t)*(q.s<.1?1:.8)}
  pG.attributes.position.needsUpdate=pG.attributes.aD.needsUpdate=true}
const flN=900,flG=new T.BufferGeometry();{const a=new Float32Array(flN*3);for(let i=0;i<a.length;i++)a[i]=Math.random();flG.setAttribute('position',new T.BufferAttribute(a,3))}
const flM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:FX.uT,uK:pM.uniforms.uK,uA:{value:.7},uW:{value:new T.Vector3()},t:{value:puffTex}},vertexShader:'uniform float uT,uK;uniform vec3 uW;varying float a;void main(){vec3 b=vec3(26.,16.,26.);vec3 p=position*b;p.y-=uT*(1.1+position.x);p.x+=sin(uT*.8+position.z*30.)*.6;p=mod(p-cameraPosition,b)-b*.5+cameraPosition;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;a=smoothstep(.6,2.5,d)*smoothstep(13.,8.,d);gl_PointSize=clamp((.022+.03*position.y)*uK/max(.5,d),1.,16.);}',fragmentShader:'varying float a;uniform float uA;uniform sampler2D t;void main(){gl_FragColor=vec4(1.,1.,1.,texture2D(t,gl_PointCoord).a*a*uA);}'});
const flakes=new T.Points(flG,flM);flakes.frustumCulled=false;flakes.renderOrder=6;scene.add(flakes);

/* ───────── sound: all made on the fly ───────── */
const A={on:false,mute:store.get('mute')==='1'};
function audio(){if(A.on){A.c.resume&&A.c.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{const c=A.c=new C();A.on=true;A.m=c.createGain();A.m.gain.value=A.mute?0:.85;const cp=c.createDynamicsCompressor();A.m.connect(cp);cp.connect(c.destination);
  const nb=A.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const lay=(ty,f,q)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;const b=c.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(b);b.connect(g);g.connect(A.m);s.start();return{b,g}};
  A.wind=lay('bandpass',500,.6);A.edge=lay('bandpass',2400,.7);A.grind=lay('bandpass',1250,6);A.mu=c.createGain();A.mu.gain.value=.34;A.lp=c.createBiquadFilter();A.lp.type='lowpass';A.lp.frequency.value=16000;A.mu.connect(A.lp);A.lp.connect(A.m);A.nx=c.currentTime+.1;A.st=0}catch(e){A.on=false}}
const env=(g,t,a,d,v)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
function tone(ty,f0,f1,t,d,v,out,a=.004){const o=A.c.createOscillator(),g=A.c.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,a,d,v);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+d+.05)}
function noise(ty,f,q,t,d,v,out,f1){const s=A.c.createBufferSource();s.buffer=A.nb;const b=A.c.createBiquadFilter();b.type=ty;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+d);b.Q.value=q;const g=A.c.createGain();env(g,t,.002,d,v);s.connect(b);b.connect(g);g.connect(out);s.start(t,Math.random());s.stop(t+d+.06)}
function snd(k,v=1){if(!A.on||A.mute||G.demo&&k!=='ui')return;const t=A.c.currentTime,m=A.m;switch(k){case'pop':noise('bandpass',900,1,t,.12,.5*v+.15,m,2600);tone('sine',150,60,t,.12,.35,m);break;case'land':noise('lowpass',700,.6,t,.22+.2*v,.55*v+.2,m,160);tone('sine',95,40,t,.2,.6*v+.1,m);break;case'clank':for(const f of[820,1310,2140])tone('triangle',f,f*.99,t,.3,.14,m);break;case'crash':noise('lowpass',1600,.6,t,.8,.9,m,120);tone('sine',120,34,t,.4,.7,m);break;
  case'coin':tone('triangle',880*v,880*v,t,.09,.2,m);tone('triangle',1318*v,1318*v,t+.06,.2,.2,m);break;case'good':[0,4,7].forEach((n,i)=>tone('triangle',523*2**(n/12),523*2**(n/12),t+i*.055,.22,.17,m));break;case'lit':[0,4,7,12,16].forEach((n,i)=>tone('sawtooth',392*2**(n/12),392*2**(n/12),t+i*.06,.3,.09,m));break;case'big':noise('bandpass',300,1.5,t,.9,.5,m,5200);tone('sawtooth',110,440,t,.7,.14,m);break;case'cd':tone('square',440,440,t,.14,.12,m);break;case'go':tone('square',880,880,t,.4,.14,m);break;case'ui':tone('triangle',660,660,t,.08,.15,m)}}
const buzz=p=>{try{navigator.vibrate&&!G.demo&&navigator.vibrate(p)}catch(e){}};
/* a small breakbeat machine; the filter closes while you are in the air */
const SONG=[{b:118,r:38,ch:[[0,3,7,10],[-4,0,3,7],[-2,2,5,9],[-5,-2,2,7]]},{b:104,r:41,ch:[[0,4,7,11],[-3,0,4,7],[-5,-1,2,7],[-7,-3,0,5]]},{b:126,r:36,ch:[[0,3,7,10],[3,7,10,14],[-2,2,5,8],[-4,0,3,8]]},{b:132,r:40,ch:[[0,3,7,10],[-2,2,5,10],[-4,0,3,7],[-5,-2,2,5]]},{b:96,r:43,ch:[[0,4,7,11],[-5,-1,2,7],[-3,0,4,7],[-7,-3,0,4]]}];
function music(){if(!A.on||document.hidden)return;const c=A.c,S=SONG[RI],q=60/S.b/4;if(A.nx<c.currentTime-.3)A.nx=c.currentTime+.05;while(A.nx<c.currentTime+.16){const i=A.st%16,bar=(A.st/16|0),t=A.nx+(i%2?q*.12:0),o=A.mu,ch=S.ch[(bar/2|0)%4],mt=p=>440*2**((p-69)/12),full=bar%16>=2||bar>16;
   if([0,3,10].includes(i)||(bar%4===3&&i===13))tone('sine',135,42,t,.24,.95,o,.002);if(i===4||i===12){noise('highpass',1300,.7,t,.17,.55,o);tone('triangle',210,150,t,.1,.35,o)}if((i===7||i===15)&&bar%2)noise('highpass',1700,.7,t,.06,.18,o);noise('highpass',7800,.8,t,i%4===2?.13:.035,i%4===2?.2:.12,o);
   if(full&&[0,3,6,8,11,14].includes(i)){const p=S.r+ch[0]+(i===14?7:i===6?12:0),b=c.createBiquadFilter();b.type='lowpass';b.Q.value=7;b.frequency.setValueAtTime(900,t);b.frequency.exponentialRampToValueAtTime(140,t+.22);b.connect(o);tone('sawtooth',mt(p),mt(p),t,.24,.42,b);tone('sine',mt(p),mt(p),t,.24,.4,o)}
   if([2,5,10].includes(i)&&bar%8<6)for(const n of ch)tone('sawtooth',mt(S.r+24+n)*(1+Math.random()*.004),mt(S.r+24+n),t,.11,.05,o);
   if(bar%8>=4){const n=ch[[0,2,1,3,2,1,3,2][(A.st)%8]]+(i%8>4?12:0);tone('square',mt(S.r+36+n),mt(S.r+36+n),t,.12,.035,o)}
   A.st++;A.nx+=q}}
function audioStep(dt){if(!A.on)return;const c=A.c,t=c.currentTime,r=riders[0],s=(x,v)=>x.setTargetAtTime(v,t,.06),pl=G.mode==='play'&&!G.demo;const v=r.v/45;s(A.wind.g.gain,pl?(r.air?.34:.16)*clamp(v*v*1.5+.05,0,1):.02);s(A.wind.b.frequency,360+900*v);s(A.edge.g.gain,pl&&!r.air&&!r.rail&&r.crash<=0?(.05+.30*Math.abs(r.lean))*clamp(v*1.3,0,1):0);s(A.edge.b.frequency,1700+1500*Math.abs(r.lean));s(A.grind.g.gain,pl&&r.rail?.55:0);s(A.lp.frequency,pl&&r.air&&r.at>.25?(r.sig!==null?420:900):pl?16000:5200);music()}

/* ───────── game state ───────── */
const G={mode:'load',t:0,time:0,demo:true,wait:false,cd:0,slow:0,sh:0,fov:66};let riders=[];const KEY={},TP={x:0,y:0,j:0,b:0},HN={};
let hT=0;function hint(k,t,n=1){if(G.demo||(HN[k]||0)>=n)return;HN[k]=(HN[k]||0)+1;$('hint').firstElementChild.textContent=t;$('hint').classList.add('on');hT=3.4}
const fm=n=>Math.round(n).toLocaleString('en-US'),tf=t=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
const trEl=$('tr');function trick(n,p,m){if(G.demo)return;trEl.className='';trEl.innerHTML='';trEl.append(n);const b=document.createElement('b');b.textContent=typeof p==='number'?'+'+fm(p)+(m>1?'  ×'+m:''):p;trEl.append(b);void trEl.offsetWidth;trEl.className='a';G.tl=1.3}
function liveTrick(r){if(G.tl>0)return;const d=Math.floor(Math.abs(r.spin-r.s0)/PI+.35)*180,f=Math.floor(Math.abs(r.flip)/TAU+.3),a=[];if(f)a.push((f>1?f+'× ':'')+(r.flip>0?'Frontflip':'Backflip'));if(d)a.push(d);if(r.sig!==null)a.push(SIG[r.sig].n);else if(r.grab)a.push(r.grab.n);const t=a.join(' ');if(t&&t!==G.lv){G.lv=t;trEl.className='live';trEl.textContent=t}}
async function setRun(i,quiet){G.loading=true;RI=i;run=RUNS[i];store.set('run',i);const S=await loadSky(i);skyM.uniforms.t.value=S.b;skyM.uniforms.tL.value=S.t;scene.environment=S.env;
  const a=run.az*PI/180,e=run.el*PI/180,n=run.sky==='night';FX.uSun.value.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e));FX.uFog.value.set(...run.fog);FX.uFs.value.set(...run.fsun);FX.uFd.value=run.fd;FX.uNight.value=n?1:0;const c=new T.Color(run.sun).convertSRGBToLinear();FX.uSC.value.copy(c);sun.color.copy(c);sun.intensity=run.si;R.toneMappingExposure=run.ex;
  for(const m of[snowM,woodM,metM,nearT.material,farT.material,trailM])m.envMapIntensity=run.env;snowM.envMapIntensity=run.env*(n?1:.86);flakes.visible=true;flM.uniforms.uA.value=run.fl?.85:.38;pM.uniforms.uCol.value.setRGB(...(n?[.80,.86,.96]:run.k==='sun'?[1,.90,.84]:[1,1,1]));
  genCourse();buildTerrain();buildProps();trS=-999;if(run.free)freeTerrain(130,0,1);G.loading=false}
function reset(demo){G.demo=demo;G.t=0;G.time=0;G.slow=0;G.sh=0;G.tl=0;G.wait=!demo;G.cd=demo?0:3.4;G.cn=9;G.got=0;G.nw=0;G.done=0;for(const c of coins)c.off=0;for(const q of spots)q.hit=0;G.ci=0;hT=0;$('hint').classList.remove('on');trEl.className='';
  if(!riders.length)for(let i=0;i<6;i++)riders.push(new Rider(i));const n=demo||racing()?6:1;riders.forEach((r,i)=>{r.on=i<n;r.rig.g.visible=r.on;r.tr.m.visible=r.on;r.reset(i?27+(i%3)*2:26,i?[0,-7.5,-4.4,4.4,7.5,-10.5][i]:0);r.off=[0,26,14,3,-9,-22][i];r.rub=0;r.aif=0;r.sel=null;if(demo){r.v=16;r.s+=130+i*5}});
  G.mode='play';camInit=true;hud(true);if(run.free)freeTerrain(riders[0].s,riders[0].u,1)}
async function start(){audio();$('start').hidden=$('end').hidden=$('pause').hidden=true;$('wht').style.transition='none';$('wht').style.opacity=1;if(G.runN!==RI){await setRun(RI);G.runN=RI}for(const k in KEY)KEY[k]=0;TP.x=TP.y=TP.j=TP.b=0;reset(false);$('hud').classList.add('on');requestAnimationFrame(()=>{$('wht').style.transition='opacity .6s';$('wht').style.opacity=0});HN.start=0;hint('start',touch?'Drag here to steer':'A and D to steer',1)}
function menu(){$('hud').classList.remove('on');$('end').hidden=$('pause').hidden=true;$('start').hidden=false;reset(true)}
function rank(){const m=riders[0];let n=1;for(const r of riders)if(r.on&&r.i&&(m.fin?(r.fin&&r.fin<m.fin):r.fin||r.s>m.s))n++;return n}
const ORD=['','1st','2nd','3rd','4th','5th','6th'],MED0=[[80000,'Gold'],[42000,'Silver'],[18000,'Bronze']],MEDP=[[110000,'Gold'],[55000,'Silver'],[20000,'Bronze']],MEDF=[[130000,'Gold'],[65000,'Silver'],[25000,'Bronze']];let MED=MED0;
function results(){MED=(run.jam?MEDP:run.free?MEDF:MED0).map(([a,b])=>[Math.round(a*df.m/1000)*1000,b]);const sf=DI===1?'':'.'+DI;G.mode='end';$('hud').classList.remove('on');const r=riders[0];r.bank();const race=racing(),k=(race?'t.':'s.')+run.k+sf,v=race?r.fin:Math.round(r.score),o=+(store.get(k)||0),nb=!o||(race?v<o:v>o);if(nb)store.set(k,v);const n=rank();
  $('eH').textContent=race?['','You won it','Second place','Third place','Fourth place','Fifth place','Sixth place'][n]:((MED.find(m=>v>=m[0])||[0,'No medal yet'])[1]+(v>=MED[2][0]?' medal':''));$('eW').textContent=run.n;$('eS').textContent=race?tf(v):fm(v);$('eB').textContent=nb?'New personal best':'Your best '+(race?tf(o):fm(o));
  const L=$('eL');L.innerHTML='';if(race){const rows=riders.filter(q=>q.on).map(q=>({n:q.L[0],t:q.fin||r.fin+Math.max(.2,(run.L-q.s)/Math.max(20,q.v)),me:!q.i})).sort((a,b)=>a.t-b.t);rows.forEach((q,i)=>{const e=document.createElement('li');if(q.me)e.className='me';for(const x of[i+1,q.n,tf(q.t)]){const s=document.createElement('span');s.textContent=x;e.append(s)}L.append(e)})}
  const D=$('eD');D.innerHTML='';const rows=[['Best trick',r.bestN?r.bestN+', '+fm(r.best):'None landed'],['Different tricks',r.seen.size],['Trick book',GOT.size+' of '+BN+(G.nw?', '+G.nw+' new':'')],['Coins',G.got+' of '+coins.length]];if(run.free)rows.push(['Places found',BOOK.find(b=>b[0].startsWith('Back'))[1].filter(q=>GOT.has(q[0])).length+' of 8']);if(race)rows.unshift(['Trick score',fm(r.score)]);else{const nx=[...MED].reverse().find(m=>v<m[0]);if(nx)rows.push(['Next medal',nx[1]+' at '+fm(nx[0])])}for(const[a,b]of rows){const x=document.createElement('dt'),y=document.createElement('dd');x.textContent=a;y.textContent=b;D.append(x,y)}$('end').hidden=false}

/* ───────── camera ───────── */
let camInit=true;const cp=new T.Vector3(),cl=new T.Vector3(),cd=new T.Vector3(0,0,-1);
function camera(dt){const r=riders[0],port=innerHeight>innerWidth,hd=ix(HD,clamp(r.s,0,N1-2))+r.ph*(r.air?.5:.72);const sl=(H(r.s+9,r.u*.8)-H(r.s-3,r.u*.8))/12;V.set(Math.sin(hd),clamp(r.air?-.16:sl,-.42,.12),-Math.cos(hd)).normalize();if(camInit)cd.copy(V);cd.lerp(V,1-Math.exp(-(r.air?2.2:4.2)*dt)).normalize();
  const sg=r.sig!==null,D=(port?5.3:4.9)+clamp(r.v-20,0,25)*.035+(r.air?clamp(r.at,0,1)*(port?1.9:1.5):0)-(sg?1.6:0),up=(port?1.95:1.65)+(r.air?.35:0);A1.copy(r.pos);if(G.demo){const a=G.t*.16+2.3;A1.x+=Math.cos(a)*.0;V2.copy(cd).applyAxisAngle(K1.set(0,1,0),Math.sin(G.t*.21)*.85+.25)}else V2.copy(cd);if(sg&&!RM)V2.applyAxisAngle(K1.set(0,1,0),Math.sin(r.st*PI)*.9);
  V.copy(A1).addScaledVector(V2,-D);V.y+=up;if(camInit){cp.copy(V)}const kx=1-Math.exp(-(sg?9:16)*dt),ky=1-Math.exp(-(r.air?7:10)*dt);cp.x+=(V.x-cp.x)*kx;cp.z+=(V.z-cp.z)*kx;cp.y+=(V.y-cp.y)*ky;
  /* never let the camera sink in the snow */
  const q=near(cp,r),fl=H(q.s,q.u)+.75;if(cp.y<fl)cp.y=fl;A2.copy(r.pos).addScaledVector(cd,port?3.2:3.6);A2.y+=port?1.35:1.25;if(camInit)cl.copy(A2);cl.lerp(A2,1-Math.exp(-14*dt));cam.position.copy(cp);const k=G.sh*G.sh*.35;if(!RM&&k>.001){cam.position.x+=mr(-k,k);cam.position.y+=mr(-k,k)}cam.up.set(0,1,0);cam.lookAt(cl);if(!RM)cam.rotateZ(-(r.air||r.rail?0:r.lean)*.055);
  const b=r.bo||0,F=(port?69:57)+clamp(r.v-18,0,30)*.32+b*8;G.fov=camInit?F:damp(G.fov,F,4,dt);if(Math.abs(cam.fov-G.fov)>.02){cam.fov=G.fov;cam.updateProjectionMatrix()}camInit=false;$('spd').style.opacity=RM||G.demo?0:(b*.75).toFixed(2);
  /* sunlight box rides along, snapped to its own texels so shadows don't crawl */
  const S=FX.uSun.value,tx=68/SM;V.copy(r.pos).addScaledVector(cd,14);sun.target.position.copy(V);sun.position.copy(V).addScaledVector(S,130);MX.lookAt(sun.position,sun.target.position,cam.up);MY.copy(MX).invert();V2.copy(V).applyMatrix4(MY);V2.x=Math.round(V2.x/tx)*tx;V2.y=Math.round(V2.y/tx)*tx;V2.applyMatrix4(MX);sun.target.position.copy(V2);sun.position.copy(V2).addScaledVector(S,130)}
const NQ={};function near(p,r){let s=r.s-5;for(let i=0;i<3;i++){const h=ix(HD,s),dx=p.x-ix(X,s),dz=p.z-ix(Z,s);s=clamp(s+dx*Math.sin(h)-dz*Math.cos(h),1,N1-3);NQ.u=dx*Math.cos(h)+dz*Math.sin(h)}NQ.s=s;return NQ}

/* ───────── main step ───────── */
function sim(dt){G.t+=dt;FX.uT.value+=dt;G.sh=Math.max(0,G.sh-dt*1.8);G.tl-=dt;const me=riders[0];if(hT>0&&(hT-=dt)<=0)$('hint').classList.remove('on');
  if(!G.demo){const I=me.in,kx=(KEY.r?1:0)-(KEY.l?1:0),ky=(KEY.u?1:0)-(KEY.d?1:0);G.kx=damp(G.kx||0,kx,kx?9:14,dt);I.x=clamp(G.kx+TP.x,-1,1);I.y=clamp(ky+TP.y,-1,1);I.j=KEY.j||TP.j?1:0;I.b=KEY.b||TP.b?1:0;I.g=0;
    if(G.wait){G.cd-=dt;const n=Math.ceil(G.cd);if(n!==G.cn&&n<=3){G.cn=n;$('cd').textContent=n>0?n:'';snd(n>0?'cd':'go')}if(G.cd<=0){G.wait=false;$('cd').textContent='';for(const r of riders)r.v=9+(r.i?mr(-1,2):I.j?3:0);trick('Drop in!','',0)}}else G.time+=dt;
    if(!me.fin&&!G.wait){const f=feats.find(q=>q.k&&q.s>me.s);if(f&&!me.air&&f.s-me.s<48&&f.s-me.s>12){if(!run.free||Math.abs(f.o[0]-me.u)<9)hint('jump',(touch?'Hold JUMP':'Hold Space')+', let go at the '+(run.free?'lip':'blue line'),2)}if(run.free&&me.s>150&&me.s<200)hint('free','Three ways down. Go anywhere you like',1);if(run.jam&&inPipe(me.s)&&!me.air&&!me.lp)hint('pipe','Steer up the wall. The curve throws you',1);if(run.jam&&me.lp&&!me.air&&me.s>380)hint('plant','Pull the stick down at the lip: handplant',2);if(me.air&&me.tA>1.2&&me.at>.1&&me.at<.5)hint('trk',touch?'Drag to spin and flip. JUMP grabs':'Arrows spin and flip. Space grabs',2)}}
  const sub=dt>.02?2:1;for(const r of riders)if(r.on)for(let i=0;i<sub;i++)r.step(dt/sub);
  for(const r of riders){if(r.on&&!r.fin&&r.s>=run.L&&!G.demo){r.fin=G.time||.01;if(!r.i){G.done=3.2;trick(racing()?ORD[rank()]+' place':'Finish','',0);snd('lit')}}if(r.on&&r.s>run.L+150)r.v=Math.min(r.v,3);if(r.s>N1-25){r.s=N1-25;r.v=0}}
  /* keep boards from riding through each other */
  if(!G.demo)for(let i=1;i<6;i++){const q=riders[i];if(!q.on)continue;const a=q.s-me.s,b=q.u-me.u;if(Math.abs(a)<1.5&&Math.abs(b)<.9&&Math.abs(q.y-me.y)<1.4&&me.rail&&q.rail){q.v=Math.max(12,q.v-(a<0?25:-12)*dt)}else if(Math.abs(a)<1.5&&Math.abs(b)<.9&&Math.abs(q.y-me.y)<1.4&&!me.rail&&!q.rail){const d=(b<0?-1:1)*(.9-Math.abs(b))*.5;q.u+=d;me.u-=d}}
  while(G.ci<coins.length&&coins[G.ci].s<me.s-4)G.ci++;if(!G.demo)for(let i=G.ci;i<coins.length&&coins[i].s<me.s+3;i++){const c=coins[i];if(!c.off&&Math.abs(c.s-me.s)<1.7&&Math.abs(c.u-me.u)<2&&Math.abs(c.y-me.y-.7)<2.4){c.off=1;G.got++;me.score+=50*me.mul;me.gain(.035);G.cs=G.t-(G.cl||-9)<1?Math.min((G.cs||1)*1.06,2):1;G.cl=G.t;snd('coin',G.cs)}}
  if(run.free&&!G.demo)for(const q of spots)if(!q.hit&&Math.abs(q.s-me.s)<q.r&&Math.abs(q.u-me.u)<q.r&&!me.crash){q.hit=1;const nw=!GOT.has(q.n);learn(q.n);me.score+=1000;me.gain(.25);trick(q.n,nw?'Discovered +1,000':'+1,000',0);snd('lit')}
  if(G.done>0&&(G.done-=dt)<=0)results();if(G.demo&&me.s>run.L-60)reset(true)}
function coinsStep(){let n=0;for(let i=G.ci;i<coins.length&&n<46&&coins[i].s<riders[0].s+230;i++){const c=coins[i];if(c.off)continue;P3(c.s,c.u,c.y+Math.sin(G.t*2.4+c.s)*.08,V);coinI.setMatrixAt(n++,at(V.x,V.y,V.z,G.t*2.6+c.s*.2))}coinI.count=n;coinI.instanceMatrix.needsUpdate=true}
const hc={},put=(k,e,v)=>{if(hc[k]!==v){hc[k]=v;e.textContent=v}},lt=$('lt'),bi=$('bar').firstElementChild;for(const c of WORD){const e=document.createElement('span');e.textContent=c;lt.append(e)}let dots=[];
function hud(re){const r=riders[0];if(re){const p=$('pg');p.innerHTML='';dots=riders.filter(q=>q.on).reverse().map(q=>{const e=document.createElement('i');e.style.background=q.L[5];if(!q.i)e.className='me';p.append(e);return[q,e]});$('pos').style.display=racing()?'':'none'}
  if(G.demo)return;put('p',$('pts'),fm(r.score));put('m',$('mul'),r.mt>0&&r.combo.length>1?'×'+Math.min(run.jam?4:10,r.combo.length)+' combo':'');if(racing())put('o',$('pos'),ORD[rank()]);put('t',$('tim'),tf(r.fin||G.time));put('s',$('sp'),Math.round(r.v*2.237)+' mph');const b=r.big?1:r.boost;if(Math.abs((hc.b??-1)-b)>.004){hc.b=b;bi.style.transform='scaleX('+b.toFixed(3)+')'}const lit=r.lit||r.big;if(hc.l!==lit){hc.l=lit;$('mt').classList.toggle('lit',!!lit)}if(hc.w!==r.letters){hc.w=r.letters;[...lt.children].forEach((e,i)=>e.classList.toggle('on',i<r.letters))}
  put('j',$('bJ'),r.air?(lit?'BIG TRICK':'GRAB'):'JUMP');const bg=r.air&&lit;if(hc.bg!==bg){hc.bg=bg;$('bJ').classList.toggle('big',!!bg)}for(const[q,e]of dots)e.style.top=clamp(q.s/run.L,0,1)*100+'%';if(!r.air&&!r.rail&&trEl.className==='live'){trEl.className='';G.lv=''}if(r.air&&r.at<.05)G.lv=''}
function tick(dt){if(G.loading||G.mode==='load'||G.mode==='pause')return;let d=dt;if(G.slow>0){G.slow-=dt;if(!RM)d*=.55}sim(d);camera(dt);placeTrees(riders[0].s,riders[0].u);saplings(riders[0].s,riders[0].u);if(run.free)freeTerrain(riders[0].s,riders[0].u,0);coinsStep();sprayStep(d);if(G.mode==='play')hud();audioStep(dt);const s=riders[0].s;for(const c of chunks){const q=c.userData.s-s;c.visible=q>-CH-25&&q<980;}for(const r of riders)if(r.i&&r.on)r.rig.g.visible=r.s>s-14&&r.s<s+420&&r.pos.distanceToSquared(cam.position)>6.5}
function draw(){FX.uCm.value.copy(cam.position);R.clear();R.render(scene,cam)}
let PR=Math.min(devicePixelRatio||1,2);function size(){const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);R.setPixelRatio(PR);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();pM.uniforms.uK.value=h*PR*.8}addEventListener('resize',size);

/* ───────── input ───────── */
const KM={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'j',ShiftLeft:'b',ShiftRight:'b',KeyB:'b'};
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter')&&G.demo)return;if(e.code==='KeyP'||e.code==='Escape'){G.mode==='pause'?resume():pause();return}if(e.code==='KeyM'){mute();return}if(e.code==='Enter'&&(!$('start').hidden||!$('end').hidden)&&!$('go').disabled){start();return}const k=KM[e.code];if(k){KEY[k]=1;if(!G.demo)e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)KEY[k]=0});addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();A.on&&A.c.suspend&&A.c.suspend()}else A.on&&A.c.resume&&A.c.resume()});addEventListener('contextmenu',e=>e.preventDefault());
{const z=$('zone'),k=$('stk'),n=k.firstElementChild;let id=null,ox=0,oy=0;const mv=e=>{const R=52;let x=(e.clientX-ox)/R,y=(e.clientY-oy)/R;const l=Math.hypot(x,y);if(l>1){ox+=(x-x/l)*R*.6;oy+=(y-y/l)*R*.6;x/=l;y/=l}const dz=v=>Math.abs(v)<.12?0:Math.sign(v)*(Math.abs(v)-.12)/.88;TP.x=clamp(dz(x)*1.12,-1,1);TP.y=clamp(dz(-y)*1.12,-1,1);n.style.transform=`translate(${x*36}px,${y*36}px)`};
 const off=e=>{if(e.pointerId!==id)return;id=null;TP.x=TP.y=0;n.style.transform='';k.style.left=k.style.top=''};z.addEventListener('pointerdown',e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{z.setPointerCapture(id)}catch(_){}const b=z.getBoundingClientRect();ox=e.clientX;oy=e.clientY;k.style.left=ox-b.left+'px';k.style.top=oy-b.top+'px'});z.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const t of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(t,off);
 for(const[i,q]of[['bJ','j'],['bB','b']]){const b=$(i),up=()=>{TP[q]=0;b.classList.remove('d')};b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}TP[q]=1;b.classList.add('d')});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,up)}}
const pause=()=>{if(G.mode==='play'&&!G.demo&&!G.done){G.mode='pause';TP.x=TP.y=TP.j=TP.b=0;$('pause').hidden=false}},resume=()=>{if(G.mode==='pause'){G.mode='play';$('pause').hidden=true;audio()}},mute=()=>{A.mute=!A.mute;store.set('mute',A.mute?1:0);$('bM').style.opacity=A.mute?.45:1;if(A.on)A.m.gain.setTargetAtTime(A.mute?0:.85,A.c.currentTime,.02)};
$('bM').style.opacity=A.mute?.45:1;$('bM').onclick=e=>{mute();e.currentTarget.blur()};$('bP').onclick=e=>{e.currentTarget.blur();pause()};$('re').onclick=resume;$('p2').onclick=$('ag').onclick=$('go').onclick=start;$('p3').onclick=$('cv').onclick=menu;
$('home').onclick=()=>{if(window.parent!==window&&window.name==='balticshred')parent.postMessage('baltic-home','*');else location.href='./index.html'};
const rb=RUNS.map((q,i)=>{const b=document.createElement('button'),m=document.createElement('small');b.style.backgroundImage=`linear-gradient(#0b1c3000 10%,#0b1c30d9),url(snow/thumb-${q.k}.jpg)`;b.append(q.n);m.textContent=q.d;b.append(m);b.onclick=async()=>{if(G.loading)return;audio();snd('ui');sel(i);if(G.runN!==i){$('go').disabled=true;$('wht').style.transition='opacity .2s';$('wht').style.opacity=1;await new Promise(r=>setTimeout(r,220));try{await setRun(i);G.runN=i;reset(true)}catch(e){console.error(e)}$('go').disabled=false;$('wht').style.transition='opacity .6s';$('wht').style.opacity=0}};$('runs').append(b);return b});
const sel=i=>{RI=i;$('mode').style.display=RUNS[i].jam||RUNS[i].free?'none':'';rb.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};sel(RI);
const dbs=DIFF.map((d,i)=>{const b=document.createElement('button');b.textContent=d.n;b.onclick=()=>{DI=i;df=d;store.set('diff',i);dbs.forEach((x,j)=>x.setAttribute('aria-pressed',i===j));audio();snd('ui')};b.setAttribute('aria-pressed',i===DI);$('diff').append(b);return b});
const mb=[['race','Race 5 rivals'],['show','Trick score']].map(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>{MODE=k;store.set('mode',k);mb.forEach(x=>x[1].setAttribute('aria-pressed',x[0]===k));audio();snd('ui')};b.setAttribute('aria-pressed',k===MODE);$('mode').append(b);return[k,b]});
$('bk').onclick=()=>{const L=$('bL');L.innerHTML='';for(const[h,a]of BOOK){const t=document.createElement('h3');t.textContent=h+' '+a.filter(q=>GOT.has(q[0])).length+'/'+a.length;L.append(t);for(const[n,w]of a){const e=document.createElement('p'),b=document.createElement('b');b.textContent=n;e.className=GOT.has(n)?'ok':'';e.append(b,touch?w:w.replace('GRAB','Space').replace('Red button','Space'));L.append(e)}}$('bT').textContent='Trick book, '+GOT.size+' of '+BN;$('book').hidden=false};$('bX').onclick=()=>$('book').hidden=true;
$('nx').onclick=()=>{sel((RI+1)%5);start()};

/* ───────── go ───────── */
let last=0,fT=0,fn=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;if(raw>.5||raw<=0)return;tick(Math.min(.045,raw));if(G.mode!=='pause'&&G.mode!=='load'&&!G.loading)draw();
  fT+=raw;if(++fn>=60){const f=fn/fT;fn=fT=0;if(G.t>1.5&&G.mode==='play'){if(f<50&&PR>.7){PR=Math.max(.7,PR*(f<34?.78:.88));size()}}}}
size();(async()=>{try{if(qs.get('run'))sel(clamp(+qs.get('run'),0,4));await initTrees();await setRun(RI);G.runN=RI;reset(true);tick(.016);draw();const g=$('go');g.disabled=false;g.textContent='DROP IN';if(!window.__hold)requestAnimationFrame(t=>{last=t;loop(t)});window.READY=1}catch(e){console.error(e);$('go').textContent='No 3D';document.querySelector('.sub').textContent='The mountain could not load. Check your connection and reload. ('+e.message+')'}})();
window.SHRED={get spots(){return spots},line,creek,GR,SIG,BOOK,G,tick,draw,start,reset,setRun,KEY,TP,H,RUNS,cam,R,sel,get riders(){return riders},get feats(){return feats},get kicks(){return kicks},get rails(){return rails},get coins(){return coins},sun,mode:k=>{MODE=k},results,scene,setD:i=>{DI=i;df=DIFF[i]}};
}
