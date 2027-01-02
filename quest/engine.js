// Renderer, materials, light probes, post effects, water, dust and sparks.
import * as T from './three.module.min.js';
export { T };
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), PI = Math.PI, TAU = PI * 2;
export const wrap = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI };
export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const Q = new URLSearchParams(location.search);

export const canvas = document.getElementById('c');
export const R = new T.WebGLRenderer({ canvas, antialias: false, depth: false, powerPreference: 'high-performance', stencil: false });
R.outputColorSpace = T.LinearSRGBColorSpace; R.toneMapping = T.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = true;
export const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .12, 1400);
export const touch = matchMedia('(pointer:coarse)').matches;
const rm = matchMedia('(prefers-reduced-motion:reduce)'); export const still = { get on() { return rm.matches } }; // asked for less movement: softer shake, no speed blur

/* ---------- textures and materials ---------- */
// Files: counted in bytes for the progress bar, retried when the line drops, kept packed so a picture can leave memory and come back.
export const load = { got: 0, of: 47186055, on: () => {} }; const got = {}; let heard = 0; const nap = ms => new Promise(r => setTimeout(r, ms));
async function pull(url, type) {
  const c = new AbortController(), w = setInterval(() => { if (performance.now() - heard > 20000) c.abort() }, 1000); let n = 0; try {
    const r = await fetch(url, { signal: c.signal }); heard = performance.now(); if (!r.ok) throw Error(url + ' ' + r.status); if (!r.body || !r.body.getReader) return new Blob([await r.arrayBuffer()], { type });
    const rd = r.body.getReader(), P = []; for (; ;) { const { done, value } = await rd.read(); if (done) break; heard = performance.now(); P.push(value); n += value.length; load.got += value.length; load.on() } return new Blob(P, { type })
  } catch (e) { load.got -= n; throw e } finally { clearInterval(w) }
}
export const grab = (url, type = '') => got[url] || (got[url] = (async () => { heard = performance.now(); for (let k = 0; ; k++) try { return await pull(url, type) } catch (e) { if (k > 1) throw e; await nap(700 * (k * 2 + 1)); heard = performance.now() } })().catch(e => { delete got[url]; throw e }));
export const drop = url => { delete got[url] };
export const json = url => grab(url).then(b => b.text()).then(t => JSON.parse(t));
const aniso = Math.min(8, R.capabilities.getMaxAnisotropy());
const TT = []; const picture = b => createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(() => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = URL.createObjectURL(b) }));
const slim = (i, m) => i.close && i.width > m ? createImageBitmap(i, { resizeWidth: m, resizeHeight: m, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(j => { i.close(); return j }).catch(() => i) : i; // phones get a lighter copy
const gray = document.createElement('canvas'); gray.width = gray.height = 1; { const x = gray.getContext('2d'); x.fillStyle = '#4a4a4a'; x.fillRect(0, 0, 1, 1) }
export function tex(url, srgb, rep = true) { // the unpacked copy is let go as soon as the GPU has it
  const t = new T.Texture(); t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = rep ? Math.min(aniso, tier0 < 1 ? 2 : 8) : 1; grab(url, 'image/webp').catch(() => { });
  t.wake = () => t.up || (t.up = grab(url, 'image/webp').then(picture).then(i => rep && touch ? slim(i, srgb ? 1536 : 768) : i).then(i => { if (!t.up) { i.close && i.close(); return } t.dispose(); t.image = i; t.flipY = !i.close; t.needsUpdate = true }).catch(e => { t.up = null; throw e }));
  t.have = () => grab(url, 'image/webp'); t.sleep = () => { if (!t.up) return; t.up = null; const i = t.image; t.dispose(); t.image = gray; t.needsUpdate = true; i && i.close && i.close() }; t.onUpdate = () => { const i = t.image; if (i && i.close) i.close() }; TT.push(t); return t
}
export const tier0 = +(Q.get('q') || (touch ? 1 : 2)); // 2 computer, 1 phone, 0 weak phone
const TX = {}, tx = n => TX[n] || (TX[n] = { a: tex(`tex/${n}.webp`, 1), n: n === 'print' ? null : tex(`tex/${n}_n.webp`, 0) });
const MAT = { linen: ['linen', .95, 0], twill: ['twill', .95, 0], leather: ['leather', .52, 0], eye: ['wear', .07, 0], steel: ['wear', .34, 1], brass: ['wear', .28, .72], cast: ['wear', .46, .9], paint: ['wear', .42, 0], rubber: ['wear', .78, 0], plaster: ['wear', .95, 0], print: ['print', .55, 0], concrete: ['concrete', .62, 0], brick: ['brick', .85, 0], dust: ['dust', .96, 0], plyedge: ['plyedge', .72, 0], endgrain: ['endgrain', .75, 0], pine: ['pine', .55, 0], birch: ['birch', .5, 0], oak: ['oak', .5, 0], walnut: ['walnut', .42, 0], glass: ['wear', .05, 0], emis: ['wear', 1, 0] };
export const U = { time: { value: 0 }, key: { value: V3(-.3, .8, -.5).normalize() }, wetY: { value: -99 }, expo: { value: 1 }, hero: { value: V3(0, -99, 0) }, rim: { value: V3(.5, .5, .5) }, amb: { value: V3(1, 1, 1) } };
// Wood tone as [saturation, gain, blue]: warm light pushes the raw textures toward orange, walnut most of all.
const TONE = { walnut: [.67, 1.52, .72], oak: [.90, 1.1, .92], endgrain: [.90, 1.08, .94], pine: [.94, 1, 1], plyedge: [.95, 1, 1], birch: [.96, .92, 1] };
// Close-up layer: [detail map (g grit, w wood fibre), repeats per tile across u and v, bump, light/dark, roughness, anti-tiling]. Woods stretch it along the grain (u).
// Anti-tiling: x = same map turned and rescaled in drifting patches, b = brick shifted by whole bricks, or for woods [mean brightness, strength] of a broad figure laid over the board.
const DET = { linen: ['g', .9, .9, .15, .06, .1], twill: ['g', .9, .9, .15, .08, .1], leather: ['g', 1.3, 1.3, .25, .12, .25], eye: ['g', 1, 1, 0, 0, 0], pine: ['w', 7.3, 7.1, .55, .36, .22, [.458, .30]], birch: ['w', 7.3, 7.1, .45, .24, .2, [.601, .26]], oak: ['w', 7.3, 6.1, .8, .55, .3, [.285, .32]], walnut: ['w', 7.3, 7.1, .6, .5, .3, [.053, .30]], plyedge: ['w', 3.1, .37, .5, .3, .2], endgrain: ['g', 3.3, 3.3, .8, .5, .2], concrete: ['g', 9.7, 9.7, .7, .34, .25, 'x'], brick: ['g', 8.3, 8.3, .9, .3, .15, 'b'], dust: ['g', 4.7, 4.7, 1., .5, 0, 'x'], plaster: ['g', 17.3, 17.3, .5, .14, .1], print: ['g', 24, 24, 0, .14, .2], steel: ['w', 2.7, 2.7, .22, .10, .3], brass: ['w', 2.3, 2.3, .16, .10, .25], cast: ['g', 4.3, 4.3, .9, .3, .3], paint: ['g', 3.7, 3.7, .22, .10, .2], rubber: ['g', 3.3, 3.3, .5, .22, .15] };
let dG, dW; const detail = k => k === 'w' ? dW || (dW = soft(tex('tex/detailw.webp', 0))) : dG || (dG = soft(tex('tex/detail.webp', 0))), soft = t => { t.anisotropy = Math.min(tier0 > 1 ? 4 : 1, aniso); return t };
// How much sawdust lies about in each place, 0 clean to 1 never swept. Prints is a small picture of the ground round Finn that his boots draw into.
export const DUST = { room: .86, rack: .80, bench: .66, attic: 0, clock: .50, duct: .7, mill: .78, saws: .92, wing: .42, yard: 0, assy: .74, scrap: .62 };
export const prints = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.flipY = false; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return { c, t, W: 12 } })();
const DRIFT = 'float drift(vec2 p){float a=sin(p.x*.23+1.7*sin(p.y*.19+.6))*sin(p.y*.27+1.3*sin(p.x*.17));return .5*a+.35*sin(p.x*.71+2.1*sin(p.y*.53+a))*sin(p.y*.83+1.9*sin(p.x*.47));}';
const CH = T.ShaderChunk;
// Lightmapped things take all their light from the bake; moving things only take light away with their shadow.
const FB = CH.lights_fragment_begin.replace(/RE_Direct\([^;]*;/g, '').replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow(', 'dynSh *= ( directLight.visible && receiveShadow ) ? getShadow(');
const FM = `
  vec3 lm0 = texture2D( lightMap, vLightMapUv ).rgb; lm0 = lm0*lm0*8.0; lm0 = pow(lm0, vec3(.74))*.98 + vec3(.052,.056,.066); lm0 = mix(vec3(dot(lm0,vec3(.3,.59,.11))), lm0, .80); lm0 /= 1.+.10*max(lm0.r,lm0.g);
  { vec3 q = vWP-hero; float up = max(-q.y,0.); lm0 *= 1.-.55*smoothstep(.95+up*.12,.05,length(q.xz))*smoothstep(4.,.0,up)*step(q.y,.35)*smoothstep(.2,.7,worldN.y); } // soft contact shadow under the hero
  vec3 gN = normalize(vNormal); float gk = dot(gN, keyV), ng = max(.22, gk), nd = max(.0, dot(normal, keyV));
  lm0 *= mix(1.0, clamp(nd/ng,.35,1.7), .7*smoothstep(.02,.35,gk)) * clamp(1.+dot(normal-gN,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.55,.6,1.4); // faces turned from the sun keep their light and take grain relief from above
  float sunny = smoothstep(.45,1.5,max(lm0.r,lm0.g)); lm0 *= mix(1.0, mix(.50,.26,sunny), 1.0-dynSh);
  irradiance += lm0 * 3.14159;
  float lmL = dot(lm0, vec3(.33));
#if defined( USE_ENVMAP )
  radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * mix(clamp(lmL*2.2,.05,1.6), clamp(.55+lmL*1.8,.55,2.4), metalnessFactor);
#endif`;
// Polished metal needs something bright to mirror; indoors we fake a soft window and a floor bounce.
// The rougher the spot, the wider and weaker the glint. Varnish and polish take the same window at a low angle.
const SHEEN = '{vec3 vd=normalize(vViewPosition),rv=inverseTransformDirection(reflect(-vd,normal),viewMatrix);float gl=1.-roughnessFactor,w=smoothstep(-.1,.75,rv.y)*.42+pow(max(dot(rv,keyDir),0.),mix(3.,26.,gl*gl))*(.35+gl*.95)+smoothstep(.35,-.7,rv.y)*.14+.03,nv=dot(vd,normal),fr=1.-clamp(nv,.14,1.);fr*=fr;fr=(.03+.42*fr*fr)*gl*gl*smoothstep(-.02,.10,nv);outgoingLight+=LIT*mix(vec3(fr)*w*1.5,diffuseColor.rgb*w,metalnessFactor);}\n';
const V = (...a) => `vec3(${a.map(x => x.toFixed(3)).join()})`, F1 = x => x.toFixed(3);
// All the picture reads happen here, once: colour, relief and close-up detail, with the repeats broken up.
function reads(name, st) {
  const [, su, sv, , ka, , mix2] = DET[name], N = name !== 'print', x2 = st && tier0 > 0 && typeof mix2 === 'string', two = st && (x2 || tier0 > 1) && mix2, bend = st && Array.isArray(mix2); // phones skip the board figure and let the grain wander instead, which costs no read
  return `float dV=length(vViewPosition),dNear=1.-smoothstep(6.,30.,dV);
  ${st ? `vec3 wq=vWP*.083; float n1=sin(wq.x+1.7*sin(wq.z*1.31+wq.y*.7))*sin(wq.z*1.13+wq.y*1.37+wq.x*.41); vec3 wr=vWP*.41; float n2=sin(wr.x+2.1*sin(wr.z*.83+wr.y*.57+n1))*sin(wr.z*1.07+wr.y*1.21+2.*n1);` : ''}
  vec2 uvM=${name === 'dust' && st ? 'mix(vMapUv,vWP.xz*.19,step(.01,dAmt))' : 'vMapUv'}${bend ? '+vec2(0.,n1*.040+n2*.010)' : ''}; vec4 sampledDiffuseColor=texture2D(map,uvM); vec3 mapN=${N ? 'texture2D(normalMap,uvM).xyz*2.-1.' : 'vec3(0.,0.,1.)'};
  ${x2 ? `{ float t=smoothstep(-.22,.22,n1+n2*.35); vec2 u2=${two === 'b' ? 'vMapUv+vec2(.5,.5)' : 'vec2(-vMapUv.y,vMapUv.x)*.71+.31'}; sampledDiffuseColor.rgb=mix(sampledDiffuseColor.rgb,texture2D(map,u2).rgb,t);
    ${tier0 > 1 ? `vec3 m2=texture2D(normalMap,u2).xyz*2.-1.; mapN=mix(mapN,${two === 'b' ? 'm2' : 'vec3(m2.y,-m2.x,m2.z)'},t);` : ''} }` : two ? `{ float b=dot(texture2D(map,vMapUv*vec2(.23,.43)+vec2(.17,.61)).rgb,vec3(.3,.59,.11)); sampledDiffuseColor.rgb*=1.+clamp(b/${F1(two[0])}-1.,-.7,.7)*${F1(two[1])}; }` : ''}
  float mapL=length(mapN); // shorter where far-off relief has been averaged away: that part turns into roughness
  ${!N && st ? 'vec3 pa=abs(vWN); vec2 du=(pa.y>max(pa.x,pa.z)?vWP.xz:pa.x>pa.z?vWP.zy:vWP.xy)*.43;' : `vec2 du=vMapUv*vec2(${F1(su)},${F1(sv)});`}
  vec3 dt=(texture2D(detM,du).rgb-.502)*dNear; diffuseColor*=sampledDiffuseColor; diffuseColor.rgb*=max(0.,1.+dt.z*2.*${F1(ka)});
  ${N && name !== 'dust' ? 'diffuseColor.rgb*=1.-.45*clamp((1.-mapN.z/max(mapL,.01))*2.5,0.,1.);' : ''}`;
}
// What years in a shop do: every board its own tone, grime along the floor, sawdust lying on top.
function age(name, st) {
  const wood = !!TONE[name], loose = name === 'dust', [, , , , , kr] = DET[name], out = name === 'concrete' || name === 'brick';
  return `roughnessFactor=clamp(roughnessFactor-dt.z*${F1(kr * 2)}+clamp(.96-mapL,0.,.4)*.8${st && !loose ? '+n2*.05' : ''},.05,1.);
  ${st && !loose ? `${wood ? `{ float bt=vBd-.5; diffuseColor.rgb*=(1.+bt*.24)*vec3(1.+bt*.05,1.,1.-bt*.09); }` : ''} diffuseColor.rgb*=1.+n1*.05+n2*.04;
  float upF=normalize(vWN).y, gr=smoothstep(6.,0.,vWP.y-grY)*(1.-smoothstep(.3,.8,upF))*step(grY-1.,vWP.y); gr*=.62+.38*n2; diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.46,.39),gr*.8); roughnessFactor=mix(roughnessFactor,.9,gr*.6);
  ${name === 'plaster' ? '' : `float upD=smoothstep(.80,.97,upF)*dstK*(1.-wet); if(upD>.01&&dAmt>.01){ vec3 ds=${tier0 > 0 ? 'texture2D(dusM,vWP.xz*.19).rgb' : 'vec3(.60,.38,.17)*(1.+dt.z*2.)'}; ${tier0 > 1 ? 'ds=mix(ds,texture2D(dusM,vec2(-vWP.z,vWP.x)*.137+.37).rgb,smoothstep(-.3,.3,n2));' : ''} float dl=dot(ds,vec3(.3,.59,.11))/.36-1.;
    float pr=texture2D(ftM,vWP.xz/12.).r*(1.-smoothstep(4.2,5.3,max(abs(vWP.x-hero.x),abs(vWP.z-hero.z))))*step(abs(vWP.y-hero.y),.6), dr=drift(vWP.xz)+dAmt-.72;
    float cv=smoothstep(.0,.34,dr+clamp(dl,-.7,.9)*.20+dt.z*.10), fl=smoothstep(-.55,.25,dr)*.20*dAmt*(.7+dt.z*1.2)+smoothstep(.55,.95,dl)*smoothstep(-.6,.1,dr)*.75*dNear; dst=clamp(max(cv*.94,fl),0.,.96)*(1.-.42*pr)*upD;
    dstH=smoothstep(-.06,.40,dr)*(.085-.11*pr)*upD; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.64,.45,.25),ds,.8)*(1.0+.12*n1)*(1.-.36*pr),dst); roughnessFactor=mix(roughnessFactor,.97,min(1.,dst*1.6)); }`}` : ''}`;
}
function glass() { // clear face on, greener and mirror-bright toward the edge, with a few smears
  const M = new T.MeshStandardMaterial({ color: 0xcfe0dc, roughness: .05, metalness: 0, transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide });
  M.onBeforeCompile = s => {
    s.uniforms.keyDir = U.key; s.uniforms.liG = U.amb; s.uniforms.detM = { value: detail('g') };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 keyDir,liG;uniform sampler2D detM;varying vec3 vWP,vWN;')
      .replace('#include <opaque_fragment>', `{ vec3 vd=normalize(vViewPosition),rv=inverseTransformDirection(reflect(-vd,normal),viewMatrix); float nv=clamp(abs(dot(vd,normal)),0.,1.),f=1.-nv; f=.04+.96*f*f*f*f*f;
        vec3 a=abs(vWN); float sm=texture2D(detM,(a.y>max(a.x,a.z)?vWP.xz:a.x>a.z?vWP.zy:vWP.xy)*.031).b; sm=smoothstep(.47,.60,sm);
        float path=1./max(nv,.16)-1.; vec3 tint=mix(vec3(.60,.72,.68),vec3(.10,.30,.24),clamp(path*.22,0.,1.));
        float win=smoothstep(.05,.8,rv.y)*(.55+.45*smoothstep(.0,.06,abs(fract(rv.x*1.5+rv.z*.8)-.5)-.03)), sun=pow(max(dot(rv,keyDir),0.),180.)*9.;
        vec3 refl=totalSpecular*(1.+f*2.)+liG*(f*win*1.3+sun*(.2+f))+liG*sm*.012; float ta=clamp(diffuseColor.a*(.55+path*.34)+sm*.03,0.,.72);
        float al=clamp(ta+max(refl.r,max(refl.g,refl.b))*.85,0.,.96); outgoingLight=(tint*liG*ta*.55+refl)/max(al,.02); diffuseColor.a=al; }\n#include <opaque_fragment>`);
  }; M.customProgramCacheKey = () => 'glass2'; return M
}
export function material(name, lm, o = {}, { vl } = {}) {
  const [t, r, m] = MAT[name], x = tx(t), st = !!(lm || vl), dirt = { value: lm && lm.zone !== 'attic' ? 0 : -1e4 };
  if (name === 'glass') return glass();
  if (name === 'emis') return new T.MeshBasicMaterial({ color: new T.Color(9, 5.6, 2.6) });
  const M = new T.MeshStandardMaterial({ map: x.a, normalMap: x.n, roughness: r, metalness: m, vertexColors: true, lightMap: lm || null, ...o });
  if (lm) lm.channel = 1; M.normalScale.setScalar(name === 'concrete' ? .7 : 1);
  M.onBeforeCompile = s => {
    if (vl) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 lit;varying vec3 vLit;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit=lit;');
    s.uniforms.keyDir = U.key; s.uniforms.wetY = U.wetY; s.uniforms.uT = U.time; s.uniforms.hero = U.hero; s.uniforms.rimC = U.rim; s.uniforms.detM = { value: detail(DET[name][0]) }; s.uniforms.grY = dirt; s.uniforms.dusM = { value: st ? tx('dust').a : null }; s.uniforms.ftM = { value: prints.t }; s.uniforms.dAmt = { value: lm ? DUST[lm.zone] ?? .5 : 0 }; s.uniforms.dstK = { value: lm ? 1 : 0 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP,vWN;varying float vBd;').replace('#include <project_vertex>', '#include <project_vertex>\nvBd=.5;\n#ifdef USE_COLOR\nvBd=color.r+color.g+color.b>2.99?.5:fract(dot(floor(color.rgb*4000.+.5),vec3(.6180,.4142,.7321)));\n#endif\n{vec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvWP=(modelMatrix*wp).xyz;vWN=mat3(modelMatrix)*normal;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 keyDir;uniform vec3 hero,rimC;uniform float wetY,uT,grY,dstK;uniform sampler2D detM;varying vec3 vWP,vWN;varying float vBd;float dynSh=1.,dst=0.,dstH=0.;uniform sampler2D dusM,ftM;uniform float dAmt;\n' + DRIFT)
      .replace('#include <map_fragment>', reads(name, st)).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-dst;')
      .replace('#include <normal_fragment_maps>', name === 'print' ? '' : `mapN.xy=(mapN.xy+dt.xy*${F1(DET[name][3] * 2)})*normalScale; normal=normalize(tbn*mapN);${st && name !== 'dust' && name !== 'plaster' ? ' if(dst>.02){ normal=normalize(mix(normal,normalize(vNormal),dst*.85)); vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dd=dot(sx,r1); vec3 gr3=sign(dd)*(dFdx(dstH)*r1+dFdy(dstH)*r2); normal=normalize(abs(dd)*normal-gr3*1.1*dNear); }' : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        { float lu=dot(sampledDiffuseColor.rgb,vec3(.33)); roughnessFactor=clamp(roughnessFactor*(1.28-lu*.5),.05,1.);
          ${name === 'concrete' ? 'float pol=smoothstep(.10,.32,lu); roughnessFactor=mix(.76,.42,pol);' : ''}
          float wet=1.-smoothstep(wetY-.1,wetY+1.6,vWP.y); roughnessFactor=mix(roughnessFactor,.12,wet*.8); diffuseColor.rgb*=1.-.45*wet;
          ${TONE[name] ? `diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,${TONE[name][0].toFixed(2)})*${TONE[name][1].toFixed(2)}*vec3(1.,1.,${TONE[name][2].toFixed(2)});` : ''}
          ${name === 'brick' ? 'float red=smoothstep(.02,.16,diffuseColor.r-diffuseColor.g*1.25); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.30,.235)*(.75+lu),red*.5);' : ''}
          ${name === 'brass' ? 'diffuseColor.rgb*=mix(1.,.62/max(lu,.2),.6)*vec3(1.10,1.10,1.02);' : ''}
          if(wetY>-5.){ float wl=wetY+.32*sin(vWP.x*.16+uT*1.3)+.24*sin(vWP.z*.21-uT*1.6+vWP.x*.05)+.12*sin((vWP.x+vWP.z)*.42+uT*2.4), e=sin(vWP.x*3.1+vWP.z*2.3+uT*2.)*.05+sin(vWP.x*7.7-vWP.z*6.1-uT*3.)*.04; // lapping foam line
            float fm=smoothstep(.24+e,.10+e,abs(vWP.y-wl-.05))*(1.-smoothstep(.15,.6,normalize(vWN).y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.65),fm*.7); roughnessFactor=mix(roughnessFactor,.8,fm); }
          ${age(name, st)} }`);
    if (st && name !== 'dust' && name !== 'rubber' && name !== 'plaster') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', SHEEN.replace('LIT', 'lm0') + '#include <opaque_fragment>');
    if (!lm && !vl) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', (MAT[name][2] ? SHEEN.replace('LIT', 'rimC*.85') : '') + 'outgoingLight+=rimC*(diffuseColor.rgb*.55+.014)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);\n#include <opaque_fragment>');
    if (vl) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLit;'); if (lm || vl) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', FB).replace('#include <lights_fragment_maps>', 'vec3 worldN=normalize(vWN);vec3 keyV=normalize((viewMatrix*vec4(keyDir,0.)).xyz);' + (vl ? FM.replace('texture2D( lightMap, vLightMapUv ).rgb; lm0 = lm0*lm0*8.0;', 'vLit;') : FM));
  };
  M.customProgramCacheKey = () => name + (lm ? 'L' : vl ? 'V' : 'D'); return M
}
export const lightmap = n => { const t = tex(`lm_${n}.webp`, 0, false); t.repeat.y = -1; t.offset.y = 1; t.zone = n; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t };
export async function bin(url, lms) { // the packed meshes written by build/lib.py
  const b = await grab(url).then(q => q.arrayBuffer()), h = new Uint32Array(b, 0, 1)[0], L = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))), G = {}, C = {};
  for (const e of L) {
    let o = 4 + h + e.o; const g = new T.BufferGeometry(), n = e.nv; g.setAttribute('position', new T.BufferAttribute(new Uint16Array(b.slice(o, o + n * 6)), 3, true)); o += n * 6; o = 4 + h + Math.ceil((o - 4 - h) / 4) * 4;
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b.slice(o, o + n * 4)), 4, true)); o += n * 4; g.setAttribute('uv', new T.BufferAttribute(new Float32Array(b.slice(o, o + n * 8)), 2)); o += n * 8; g.setAttribute('uv1', new T.BufferAttribute(new Uint16Array(b.slice(o, o + n * 4)), 2, true)); o += n * 4;
    const c = new Uint8Array(b.slice(o, o + n * 4)), f = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) f[i * 3 + j] = Math.pow(c[i * 4 + j] / 255, 2.2); g.setAttribute('color', new T.BufferAttribute(f, 3)); o += n * 4; g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(o, o + e.ni * 4)), 1));
    const lm = lms ? lms[e.z] : null, k = e.m + (lm ? e.z : ''), m = new T.Mesh(g, C[k] || (C[k] = material(e.m, lm))); m.scale.setScalar(e.sc); m.position.fromArray(e.lo); g.boundingBox = new T.Box3(V3(), V3(1, 1, 1)); g.computeBoundingSphere(); m.name = e.m; m.receiveShadow = true; m.castShadow = !lms && e.m !== 'glass'; if (lms) { m.matrixAutoUpdate = false; m.updateMatrix() } if (e.m === 'glass') m.renderOrder = 5;
    (G[e.z] || (G[e.z] = new T.Group())).add(m)
  }
  return G
}
export const early = () => { for (const k in MAT) tx(MAT[k][0]); detail('g'); detail('w') };
export const ready = keep => Promise.all(TT.map(t => keep(t) ? t.wake() : t.have()));
export const again = keep => { for (const t of TT) t.up = null; pm = new T.PMREMGenerator(R); envRT = null; return Promise.all(TT.filter(keep).map(t => t.wake())) }; // after the browser took the graphics away and gave them back

/* ---------- light that moves with the hero ---------- */
export const sun = new T.DirectionalLight(0xfff0d8, 2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); scene.add(sun, sun.target);
export const sunDir = V3(.28, -1, .24).normalize();
export const sky = (r, g, b) => scene.background = new T.Color(r, g, b);
export function follow(p, r = 9) { const c = sun.shadow.camera; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix() } const q = r / 512; sun.target.position.set(Math.round(p.x / q) * q, Math.round(p.y / q) * q, Math.round(p.z / q) * q); U.hero.value.copy(p); sun.position.copy(sun.target.position).addScaledVector(sunDir, -30) }
const cubeT = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), cubeC = new T.CubeCamera(.2, 900, cubeT); let pm = new T.PMREMGenerator(R), envRT = null;
export const cube = cubeT.texture;
export function capture(p, hide = []) { const v = hide.map(h => h.visible); hide.forEach(h => h.visible = false); scene.environment = null; cubeC.position.copy(p); cubeC.update(R, scene); hide.forEach((h, i) => h.visible = v[i]); const n = pm.fromCubemap(cubeT.texture); if (envRT) envRT.dispose(); envRT = n; scene.environment = n.texture }

/* ---------- picture: depth of field, bloom, grade ---------- */
const HF = T.HalfFloatType; let rt, dn = [], W = 1, H = 1; export let Dpr = 1, tier = tier0;
const fsV = `varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`, fsG = new T.BufferGeometry(); fsG.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const fsS = new T.Scene(), fsC = new T.Camera(), fsM = new T.Mesh(fsG); fsM.frustumCulled = false; fsS.add(fsM);
const pass = (f, u) => new T.ShaderMaterial({ vertexShader: fsV, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false });
const run = (m, to) => { fsM.material = m; R.setRenderTarget(to); R.render(fsS, fsC) };
const pDn = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;c=min(c/8.,vec3(24.));gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, th: { value: 0 } });
const pUp = pass(`varying vec2 v;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(t,v+vec2(-px.x*2.,0.)).rgb+texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v+vec2(0.,-px.y*2.)).rgb+(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb)*2.;gl_FragColor=vec4(mix(texture2D(b,v).rgb,c/12.,k),1.);}`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: .6 } });
export const G = { focus: 6, dof: .4, expo: 1, sat: 1, hurt: 0, bars: 0, fade: 0, warm: .8, speed: 0, haze: V3(.53, .45, .36), hazeK: .0016 };
const pOut = pass(`varying vec2 v;uniform sampler2D t,b1,b2,b3,d;uniform vec2 res;uniform float nr,fr,focus,dof,expo,sat,hurt,fade,time,warm,speed,hazeK;uniform vec3 haze;uniform sampler2D mir;uniform vec4 mR;uniform float mK;
  float lin(float z){return nr*fr/(fr-z*(fr-nr));}
  float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 agx(vec3 c){ // filmic curve with soft shoulder, keeps wood colours honest
    c=max(c,0.);const float a=2.51,b=.03,cc=2.43,d2=.59,e=.14;vec3 x=c*.62;vec3 y=(x*(a*x+b))/(x*(cc*x+d2)+e);y=mix(y,x/(x+.45),.12);float l=dot(y,vec3(.2126,.7152,.0722));return mix(vec3(l),y,.93);}
  void main(){vec2 c=v-.5;float z=lin(texture2D(d,v).r);vec3 s=clamp(texture2D(t,v).rgb,0.,80.);
    float far=smoothstep(focus*3.,focus*22.,z)*dof,near=smoothstep(focus*.42,focus*.12,z)*dof;
    vec3 l1=texture2D(b1,v).rgb,l2=texture2D(b2,v).rgb,l3=texture2D(b3,v).rgb;
    float k=max(far,near);s=mix(s,l1,clamp(k*2.2,0.,1.));s=mix(s,l2,clamp(k*2.-1.,0.,.75));
    if(speed>.01){vec3 a=vec3(0.);for(int i=1;i<7;i++){a+=texture2D(t,.5+c*(1.-float(i)*.012*speed)).rgb;}s=mix(s,a/6.,smoothstep(.10,.55,length(c))*min(1.,speed*1.6));}
    s=mix(s,haze*(l3*.6+.22),1.-exp(-z*hazeK));
    vec3 bl=l2*.45+l3*.55;s+=max(bl-.55,0.)*.16+l3*.045;
    s*=expo;float lu=dot(s,vec3(.3,.59,.11));s=mix(vec3(lu),s,sat);s*=mix(vec3(1.),vec3(1.05,1.,.93),warm);
    s=agx(s);s=pow(s,vec3(1./2.2));s=mix(s,s*s*(3.-2.*s),.06);
    float vg=smoothstep(.92,.30,length(c*vec2(1.,.92)));s*=mix(.76,1.,vg);s=mix(s,vec3(.42,.03,.02)*(1.-vg*.7)+s*.8,hurt*(1.-vg*.75));
    s+=(h12(v*res+fract(time)*91.)-.5)*.016;if(mK>0.){vec2 px=v*res,h=mR.zw*.5,q=abs(px-mR.xy-h)-h+h.y*.42;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-h.y*.42,b=h.y*.13;if(sd<b){vec2 m=(px-mR.xy)/mR.zw;vec3 g=pow(agx(texture2D(mir,vec2(1.-m.x,m.y)).rgb*expo*1.15),vec3(1./2.2));g*=mix(vec3(1.),vec3(1.5,.55,.45),hurt*.7);float e=smoothstep(-1.5,0.,sd);vec3 fr=mix(vec3(.20,.115,.065),vec3(.42,.27,.15),smoothstep(b,0.,sd)*(.5+.5*m.y));s=mix(s,mix(g,fr,e),smoothstep(b,b-1.5,sd)*mK);}}
    s*=1.-fade;gl_FragColor=vec4(s,1.);}`,
  { mir: { value: null }, mR: { value: new T.Vector4() }, mK: { value: 0 }, t: { value: null }, b1: { value: null }, b2: { value: null }, b3: { value: null }, d: { value: null }, res: { value: new T.Vector2() }, nr: { value: 1 }, fr: { value: 2 }, focus: { value: 6 }, dof: { value: 1 }, expo: { value: 1 }, sat: { value: 1 }, hurt: { value: 0 }, fade: { value: 0 }, time: U.time, warm: { value: 1 }, speed: { value: 0 }, haze: { value: G.haze }, hazeK: { value: 0 } });
let AA = null; function smooth() { // some phones lose the depth when smoothing edges: try it on a tiny picture first
  const n = tier > 1 ? 4 : 2, t = new T.WebGLRenderTarget(8, 8, { type: HF, samples: n }), o = new T.WebGLRenderTarget(1, 1, { depthBuffer: false }), px = new Uint8Array(4); t.depthTexture = new T.DepthTexture(8, 8, T.UnsignedIntType);
  const a = new T.ShaderMaterial({ vertexShader: fsV, fragmentShader: 'void main(){gl_FragColor=vec4(.5,0.,0.,1.);}', depthFunc: T.AlwaysDepth }), b = pass('uniform sampler2D t,d;void main(){gl_FragColor=vec4(texture2D(t,vec2(.5)).r,texture2D(d,vec2(.5)).r,0.,1.);}', { t: { value: t.texture }, d: { value: t.depthTexture } });
  try { run(a, t); run(b, o); R.readRenderTargetPixels(o, 0, 0, 1, 1, px) } catch { } R.setRenderTarget(null); a.dispose(); b.dispose(); t.depthTexture.dispose(); t.dispose(); o.dispose(); return Math.abs(px[0] - 128) < 12 && Math.abs(px[1] - 128) < 12 ? n : 0
}
export const info = () => ({ AA, w: rt.width, h: rt.height, Dpr });
export function size(scale) {
  AA ??= smooth();
  if (scale) Dpr = scale; W = Math.max(2, innerWidth); H = Math.max(2, innerHeight); const p = Math.min(devicePixelRatio || 1, touch ? 2 : 1.75, Math.sqrt((touch ? 2.2e6 : 5e6) / (W * H))) * Dpr; R.setPixelRatio(p); R.setSize(W, H, false); const w = Math.round(W * p), h = Math.round(H * p); rt && (rt.depthTexture.dispose(), rt.dispose()); dn.forEach(t => t.dispose());
  rt = new T.WebGLRenderTarget(w, h, { type: HF, samples: AA }); rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); dn = [2, 4, 8, 16, 32].map(k => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), { type: HF, depthBuffer: false }));
  dn.up = [4, 8, 16].map(k => new T.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), { type: HF, depthBuffer: false })); cam.aspect = W / H; pOut.uniforms.res.value.set(w, h)
}
const mT = new T.WebGLRenderTarget(320, 132, { type: HF }); export const rear = new T.PerspectiveCamera(46, 320 / 132, .3, 260), mirror = { on: false, k: 0, x: 0, y: 0, w: 0, h: 0, n: 0 }; // place it in screen pixels, from the top left
export function draw() {
  mirror.k += ((mirror.on ? 1 : 0) - mirror.k) * .15; { const u = pOut.uniforms, q = u.res.value.x / W; u.mK.value = mirror.k < .02 ? 0 : mirror.k; u.mir.value = mT.texture; u.mR.value.set(mirror.x * q, (H - mirror.y - mirror.h) * q, mirror.w * q, mirror.h * q); if (mirror.on && mirror.n++ % 2 === 0) { const a = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; rear.updateMatrixWorld(); R.setRenderTarget(mT); R.clear(); R.render(scene, rear); R.shadowMap.autoUpdate = a } }
  cam.updateProjectionMatrix(); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); let s = rt; for (const t of dn) { pDn.uniforms.t.value = s.texture; pDn.uniforms.px.value.set(1 / s.width, 1 / s.height); run(pDn, t); s = t }
  s = dn[4]; for (let i = 2; i >= 0; i--) { const b = dn[i + 1]; pUp.uniforms.t.value = s.texture; pUp.uniforms.b.value = b.texture; pUp.uniforms.px.value.set(.5 / s.width, .5 / s.height); pUp.uniforms.k.value = [.45, .6, .7][i]; run(pUp, dn.up[i]); s = dn.up[i] }
  const u = pOut.uniforms; u.t.value = rt.texture; u.b1.value = dn[0].texture; u.b2.value = dn.up[0].texture; u.b3.value = dn.up[2].texture; u.d.value = rt.depthTexture; u.nr.value = cam.near; u.fr.value = cam.far; for (const k of ['focus', 'dof', 'expo', 'sat', 'hurt', 'fade', 'warm', 'speed', 'hazeK']) u[k].value = G[k]; if (still.on) u.speed.value = 0; run(pOut, null)
}

const WN = `highp float hh(vec2 p){uvec2 q=uvec2(ivec2(floor(p+.5)))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)*(1./16777216.);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}`;
/* ---------- soft particles: dust, spray, sparks, splinters ---------- */
const PN = 700, pG = new T.InstancedBufferGeometry(); pG.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); pG.setIndex([0, 1, 2, 0, 2, 3]); const pA = new T.InstancedBufferAttribute(new Float32Array(PN * 4), 4), pB = new T.InstancedBufferAttribute(new Float32Array(PN * 4), 4), pC = new T.InstancedBufferAttribute(new Float32Array(PN * 4), 4); for (const a of [pA, pB, pC]) a.setUsage(T.DynamicDrawUsage); pG.setAttribute('a', pA); pG.setAttribute('b', pB); pG.setAttribute('c', pC);
const pM = new T.ShaderMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { li: U.amb }, vertexShader: `attribute vec4 a,b,c;varying vec2 q;varying vec4 col;varying vec2 k;void main(){q=position.xy;col=b;k=c.xy;vec4 m=viewMatrix*vec4(a.xyz,1.);float s=sin(c.z),o=cos(c.z);vec2 p=vec2(q.x*o-q.y*s,q.x*s+q.y*o)*a.w;p.y*=c.w;m.xy+=p;gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 q;varying vec4 col;varying vec2 k;uniform vec3 li;${WN}void main(){float r=length(q);if(r>1.)discard;float a;vec3 c=col.rgb;if(k.x<.5||k.x>1.5)c*=li;if(k.x>2.5){vec2 g=q*4.6+k.y*37.;float v=vn(g)*.6+vn(g*2.3)*.4;a=clamp(smoothstep(.50,.66,v-r*.16)*.95+(1.-r)*.16,0.,1.)*smoothstep(1.,.55,r)*col.a*1.5;a=min(a,1.);gl_FragColor=vec4(c*a,a);}else if(k.x<.5){float v=fb(q*1.7+k.y*37.);a=smoothstep(1.,.1,r+(v-.47)*1.5)*(1.-r*r)*col.a*1.25;c*=.80+.30*q.y+.35*v;gl_FragColor=vec4(c*a,a);}else if(k.x<1.5){a=(exp(-r*r*11.)-.0000167)*col.a;gl_FragColor=vec4(c*a,0.);}else{a=step(max(abs(q.x),abs(q.y)),.7)*col.a;gl_FragColor=vec4(c*a,a);}}` });
export const parts = new T.Mesh(pG, pM); parts.frustumCulled = false; parts.renderOrder = 9; scene.add(parts); const PL = [];
// kind 0 puff, 1 glow, 2 chip
// kind 3 is broken-up spray: any puff that is cooler than it is warm becomes water
export function emit(o) { if (o.k === undefined && o.c && o.c[2] >= o.c[0]) o.k = 3; if (PL.length < PN) PL.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: .2, grow: 0, g: 0, drag: 1, life: 1, age: 0, k: 0, a: 1, c: [1, 1, 1], s: Math.random(), rot: rnd(TAU), vr: 0, asp: 1 }, o)) }
export function puff(p, n = 4, o = {}) { const sp = o.sp || 1; for (let i = 0; i < n; i++) emit({ x: p.x + rnd(-.2, .2) * sp, y: p.y + rnd(.1), z: p.z + rnd(-.2, .2) * sp, vx: rnd(-1, 1) * sp, vy: rnd(.2, 1.1) * sp, vz: rnd(-1, 1) * sp, r: rnd(.12, .3) * sp, grow: .7 * sp, drag: .94, life: rnd(.5, 1.1), a: .38, c: [.62, .48, .32], ...o }) }
export function chips(p, n = 10, o = {}) { for (let i = 0; i < n; i++) emit({ k: 2, x: p.x, y: p.y, z: p.z, vx: rnd(-4, 4), vy: rnd(1, 7), vz: rnd(-4, 4), r: rnd(.04, .14), g: 16, life: rnd(.6, 1.2), c: [.62, .42, .22], vr: rnd(-12, 12), asp: rnd(.3, 1), ...o }) }
export function sparks(p, n = 12, o = {}) { for (let i = 0; i < n; i++) emit({ k: 1, x: p.x, y: p.y, z: p.z, vx: rnd(-5, 5), vy: rnd(0, 7), vz: rnd(-5, 5), r: rnd(.05, .13), g: 14, life: rnd(.25, .7), c: [4.4, 2.2, .6], ...o }) }
export function stepParts(dt) {
  let n = 0; for (let i = PL.length; i--;) { const p = PL[i]; p.age += dt; if (p.age > p.life) { PL[i] = PL[PL.length - 1]; PL.pop(); continue } p.vy -= p.g * dt; const d = Math.pow(p.drag, dt * 60); p.vx *= d; p.vy *= d; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.grow * dt; p.rot += p.vr * dt }
  const c = cam.position; if (PL.length < 500) PL.sort((a, b) => ((b.x - c.x) ** 2 + (b.y - c.y) ** 2 + (b.z - c.z) ** 2) - ((a.x - c.x) ** 2 + (a.y - c.y) ** 2 + (a.z - c.z) ** 2));
  for (const p of PL) { const t = p.age / p.life, a = p.a * sst(p.k === 1 ? 2.2 : .9, p.k === 1 ? 6 : 3.6, Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z)) * (p.k === 0 || p.k === 3 ? Math.min(1, p.age * 9) * (1 - t) : p.k === 1 ? 1 - t * t : 1 - sst(.8, 1, t)); pA.setXYZW(n, p.x, p.y, p.z, p.r); pB.setXYZW(n, p.c[0], p.c[1], p.c[2], a); pC.setXYZW(n, p.k, p.s, p.rot, p.asp); n++ } pG.instanceCount = n; pA.needsUpdate = pB.needsUpdate = pC.needsUpdate = true
}
// motes that hang in the sunbeams, wrapped round the camera
const mN = 260, mP = new Float32Array(mN * 3).map(() => Math.random()), mG = new T.BufferGeometry(); mG.setAttribute('position', new T.BufferAttribute(mP, 3)); export const motes = new T.Points(mG, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.time, o: { value: V3() }, k: { value: 1 }, s: { value: 900 } }, vertexShader: `uniform vec3 o;uniform float t,s;varying float a;void main(){vec3 b=vec3(22.,14.,22.);vec3 p=position*b+vec3(sin(t*.21+position.y*40.)*.8+t*.12,sin(t*.17+position.x*50.)*.5-t*.10,cos(t*.19+position.z*30.)*.8);p=mod(p-o,b)-b*.5+o;vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;a=smoothstep(.4,2.,d)*smoothstep(12.,5.,d)*(.10+.55*pow(fract(position.x*97.),3.))*(.6+.4*sin(t*1.4+position.z*90.));gl_PointSize=clamp(s*(.004+.007*fract(position.y*57.))/d,1.,4.5);gl_Position=projectionMatrix*m;}`, fragmentShader: `uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.78,.5)*a*k*smoothstep(1.,.1,r),1.);}` })); motes.frustumCulled = false; scene.add(motes);
// beams of light through a window or skylight: a slab swept along the sun
export function shaft(c, u, v, dir, len, col = 0xffc88a, k = .05) {
  const g = new T.BufferGeometry(), P = [], A = []; const N = 7; for (let i = 0; i < N; i++) { const f = i / (N - 1) - .5; const a = c.clone().addScaledVector(u, f).addScaledVector(v, -.5), b = c.clone().addScaledVector(u, f).addScaledVector(v, .5), a2 = a.clone().addScaledVector(dir, len), b2 = b.clone().addScaledVector(dir, len); P.push(...a, ...b, ...b2, ...a, ...b2, ...a2); A.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1) }
  for (let i = 0; i < N; i++) { const f = i / (N - 1) - .5; const a = c.clone().addScaledVector(v, f).addScaledVector(u, -.5), b = c.clone().addScaledVector(v, f).addScaledVector(u, .5), a2 = a.clone().addScaledVector(dir, len), b2 = b.clone().addScaledVector(dir, len); P.push(...a, ...b, ...b2, ...a, ...b2, ...a2); A.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1) }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('e', new T.Float32BufferAttribute(A, 2)); const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(col) }, k: { value: k }, t: U.time }, vertexShader: `attribute vec2 e;varying vec2 q;varying vec3 w;varying float f;void main(){q=e;w=position;vec4 m=viewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(0.,0.,1.));f=smoothstep(2.,14.,-m.z);gl_Position=projectionMatrix*m;}`, fragmentShader: `uniform vec3 c;uniform float k,t;varying vec2 q;varying vec3 w;varying float f;void main(){float a=smoothstep(0.,.18,q.x)*smoothstep(1.,.82,q.x)*pow(clamp(1.-q.y,0.,1.),1.3)*(.75+.25*sin(w.x*.7+w.z*.5+t*.25)*sin(w.y*.4-t*.2));gl_FragColor=vec4(c*a*k*f,1.);}` })); m.frustumCulled = false; m.renderOrder = 8; return m
}

/* ---------- water ---------- */
export const wave = (x, z, t) => .32 * Math.sin(x * .16 + t * 1.3) + .24 * Math.sin(z * .21 - t * 1.6 + x * .05) + .12 * Math.sin((x + z) * .42 + t * 2.4);
export const waterU = { t: U.time, env: { value: cube }, hero: { value: V3() }, vel: { value: new T.Vector2() }, sunD: { value: V3(-.34, .60, -.72).normalize() } };
export const water = new T.Mesh(new T.PlaneGeometry(1, 1, 150, 150).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: waterU, vertexShader: `uniform float t;uniform vec3 hero;varying vec3 w;void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;p.x=clamp(p.x,-150.,150.);p.z=clamp(p.z,-100.,100.);p.y+=.32*sin(p.x*.16+t*1.3)+.24*sin(p.z*.21-t*1.6+p.x*.05)+.12*sin((p.x+p.z)*.42+t*2.4);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform float t;uniform samplerCube env;uniform vec3 hero,sunD;uniform vec2 vel;varying vec3 w;${WN}
  float dt;float hf(vec2 p){return fb(p*.55+vec2(t*.5,-t*.35))*.9+fb(p*1.5-vec2(t*.8,t*.6))*.38*dt;}
  void main(){vec2 e=vec2(.09,0.);float d=distance(cameraPosition,w);float lod=1./(1.+d*.034);dt=1./(1.+d*.06);float h=hf(w.xz);vec3 n=normalize(vec3(-(hf(w.xz+e.xy)-h)/e.x*.62*lod-.05*cos(w.x*.16+t*1.3),1.,-(hf(w.xz+e.yx)-h)/e.x*.62*lod-.05*cos(w.z*.21-t*1.6)));
    vec3 V=normalize(cameraPosition-w),r=reflect(-V,n);r.y=abs(r.y);float f=.03+.97*pow(1.-max(dot(n,V),0.),5.);vec3 c=textureCube(env,r,1.).rgb;vec3 deep=vec3(.022,.056,.054),sc=vec3(.07,.165,.14);
    vec3 col=mix(deep,sc,clamp(h*.9-.1+max(0.,dot(V,vec3(0.,0.,1.)))*.2,0.,1.));float sp=pow(max(dot(r,sunD),0.),mix(210.,60.,clamp(d*.018,0.,1.)))*mix(5.,1.6,clamp(d*.02,0.,1.));
    vec2 q=w.xz-hero.xz;vec2 u=normalize(vel+vec2(1e-4));float al=dot(q,-u),ac=abs(dot(q,vec2(-u.y,u.x)));float wk=smoothstep(0.,2.,al)*exp(-al*.045)*(smoothstep(1.1,0.,abs(ac-al*.30-.5))*.9+smoothstep(1.2,0.,ac)*.6)*min(1.,length(vel)*.06);
    float fo=fb(w.xz*1.6+t*.3);float foam=smoothstep(.62,.80,h*.62+.06)*.35+wk*smoothstep(.28,.62,fo);vec3 o=mix(col,c,clamp(f*1.15,0.,1.))+vec3(1.,.75,.45)*sp;o=mix(o,vec3(.72,.72,.66)*(.35+.65*clamp(dot(c,vec3(.33))*1.2,0.,1.)),clamp(foam,0.,.9));gl_FragColor=vec4(o,mix(.90,1.,f));}` })); water.frustumCulled = false; water.scale.set(300, 1, 200); water.visible = false; water.renderOrder = 3; scene.add(water);
export { WN };
