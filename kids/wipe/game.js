/* Wipe the snow: engine. Scenes are layers rendered in 3D (see scenes.js for their measurements); snow is a live height map. */
{
const $ = i => document.getElementById(i), B = document.body, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv = $('view'), hit = $('hit'), mitt = $('mitt'), SC = window.SCENES, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), rnd = (a, b) => a + Math.random() * (b - a);
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });

/* ---------- sound: ready-made clips, unlocked by the first touch ---------- */
let ac, out, rubGain, quiet = false; const clips = {}, raw = {};
try { quiet = localStorage.getItem('snowQuiet') === '1' } catch {}
const need = n => { if (raw[n]) return raw[n]; return raw[n] = fetch('sound/' + n + '.mp3').then(r => r.arrayBuffer()).catch(() => null) };
function clip(n) { if (clips[n] || !ac) return; clips[n] = 'wait'; need(n).then(b => b && ac.decodeAudioData(b.slice(0), a => clips[n] = a, () => {})) }
function wake() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = quiet ? 0 : .8; const cp = ac.createDynamicsCompressor(); out.connect(cp).connect(ac.destination);
      ['rub', 'chime', 'plop', 'plop2'].forEach(clip); clip(SC[now].sound); if (SC[now].roll) clip(SC[now].roll);
      const t = setInterval(() => { if (clips.rub && clips.rub.duration) { clearInterval(t); const s = ac.createBufferSource(); s.buffer = clips.rub; s.loop = true; rubGain = ac.createGain(); rubGain.gain.value = 0; s.connect(rubGain).connect(out); s.start() } }, 120);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch {}
}
function play(n, v = 1, at = 0, rate = 1) { const b = clips[n]; if (!ac || !b || !b.duration) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g).connect(out); s.start(ac.currentTime + at); return { s, g } }

/* ---------- GL helpers ---------- */
const QUAD = `#version 300 es
in vec2 p;uniform vec4 box;uniform vec4 src;out vec2 uv;out vec2 q;void main(){q=p;uv=mix(src.xy,src.zw,p);vec2 s=mix(box.xy,box.zw,p);gl_Position=vec4(s.x*2.-1.,1.-s.y*2.,0,1);}`;
const prog = (vs, fs) => { const P = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 o;\n' + fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(P, h) } gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); const u = {}; for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(P, i).name; u[n] = gl.getUniformLocation(P, n) } return { P, u } };
const tex = (w, h, data, f = 'RGBA8', wrap = gl.CLAMP_TO_EDGE, mip = false) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl[f], w, h, 0, gl.RGBA, f === 'RGBA16F' ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, data); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (mip && data) gl.generateMipmap(gl.TEXTURE_2D); return t };
let G = {}, noise, fmt, vao, pbuf, pvao;
function noiseTex() { // tileable, no lattice: white noise blurred at several sizes. r = soft drifts, g = lumps, b = fine crumbs, a = grain
  const N = 256, M = 255, white = () => Float32Array.from({ length: N * N }, () => Math.random() - .5);
  const box = (src, r) => { const w = 2 * r + 1, t = new Float32Array(N * N), o = new Float32Array(N * N); for (let y = 0; y < N; y++) { let v = 0; for (let k = -r; k <= r; k++) v += src[y * N + (k & M)]; for (let x = 0; x < N; x++) { t[y * N + x] = v / w; v += src[y * N + (x + r + 1 & M)] - src[y * N + (x - r & M)] } } for (let x = 0; x < N; x++) { let v = 0; for (let k = -r; k <= r; k++) v += t[(k & M) * N + x]; for (let y = 0; y < N; y++) { o[y * N + x] = v / w; v += t[(y + r + 1 & M) * N + x] - t[(y - r & M) * N + x] } } return o };
  const blur = r => { let a = white(); for (let k = 0; k < 3; k++) a = box(a, r); let q = 0; for (const v of a) q += v * v; q = Math.sqrt(q / a.length); return a.map(v => v / q) };
  const B = {}; for (const r of [24, 13, 7, 4, 2, 1]) B[r] = blur(r); const d = new Uint8Array(N * N * 4), put = (c, L) => { const n = Math.sqrt(L.reduce((t, l) => t + l[1] * l[1], 0)); for (let i = 0; i < N * N; i++) { let v = 0; for (const [r, w] of L) v += B[r][i] * w; d[i * 4 + c] = clamp(128 + v / n * 46, 0, 255) } };
  put(0, [[24, 1], [13, .5], [7, .25], [4, .12]]); put(1, [[7, 1], [4, .6], [2, .32], [1, .16]]); put(2, [[2, 1], [1, .75]]); for (let i = 0; i < N * N; i++) d[i * 4 + 3] = 255 * Math.random();
  return tex(N, N, d, 'RGBA8', gl.REPEAT, true)
}
function setup() {
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  fmt = 'RGBA16F'; { const t = tex(4, 4, null, fmt), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) fmt = 'RGBA8'; gl.bindFramebuffer(gl.FRAMEBUFFER, null) }
  noise = noiseTex();
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  G.img = prog(QUAD, `in vec2 uv,q;uniform sampler2D t;uniform float a;void main(){o=texture(t,uv)*a;}`);
  G.two = prog(QUAD, `in vec2 uv,q;uniform sampler2D t;uniform vec4 src2;uniform vec4 src;uniform float k;void main(){vec2 b=mix(src2.xy,src2.zw,q);o=mix(texture(t,uv),texture(t,b),k);}`);
  // between two poses: bend each toward the other along the measured motion, so nothing double-exposes
  G.morph = prog(QUAD, `in vec2 uv,q;uniform sampler2D t,m;uniform vec4 src,src2,fsrc;uniform float k;uniform vec2 mv;void main(){vec2 f=(texture(m,mix(fsrc.xy,fsrc.zw,q)).rg-vec2(.50196))*mv;vec2 a=clamp(q-f*k,0.,1.),b=clamp(q+f*(1.-k),0.,1.);o=mix(texture(t,mix(src.xy,src.zw,a)),texture(t,mix(src2.xy,src2.zw,b)),k);}`);
  // picture with a living pond: ripples bend what the water shows
  G.plate = prog(QUAD, `in vec2 uv,q;uniform sampler2D t,m,n;uniform float time,wet,asp;uniform vec4 duck;void main(){float w=wet>.5?texture(m,uv).r:0.;
    // ripples get finer and flatter toward the far bank
    float y=(uv.y-duck.y)*duck.w,z=1./max(.35,1.+y*.32);vec2 s=vec2((uv.x-duck.x)*duck.z*z*.5,z*3.4);
    float a=textureLod(n,s*.42+vec2(time*.010,time*.021),0.).g,b=textureLod(n,s*.71-vec2(time*.013,time*.012)+.37,0.).g,c=textureLod(n,s*1.7+vec2(-time*.02,time*.03),0.).g;
    vec2 r=(uv-duck.xy)*duck.zw;float l=length(r),rg=sin(l*22.-time*3.6)*exp(-l*1.35)*smoothstep(.35,.95,l);
    vec2 d=vec2(a+c*.4-.7,b+c*.4-.7)+normalize(r+1e-4)*rg*.30;vec3 k=textureLod(t,uv+d*w*vec2(.011,.0085),0.).rgb;
    float crest=smoothstep(.10,.34,(a-.5)+(b-.5)+(c-.5)*.6+rg*.22);vec3 base=texture(t,uv).rgb;o=vec4(mix(base,k+crest*vec3(.10,.13,.15)*(.6+k),w),1);}`);
  // ---- snow: first fall, swipe, clump, settle
  G.fill = prog(QUAD, `in vec2 uv,q;uniform sampler2D n,toy;uniform vec2 size;uniform vec4 tb;uniform float seed;void main(){vec2 p=uv*size/300.;
    float h=1.12+.62*(texture(n,p*.13+seed).r-.5)+.34*(texture(n,p*.34+seed*1.7).r-.5)+.10*(texture(n,p*.8+seed).g-.5);
    vec2 t=(uv-tb.xy)/(tb.zw-tb.xy);float a=0.;for(int i=0;i<40;i++){float g=float(i)*2.4;vec2 k=t+vec2(cos(g),sin(g)*(tb.z-tb.x)*size.x/((tb.w-tb.y)*size.y))*sqrt(float(i)/40.)*.075-vec2(0.,.02);if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.)a+=textureLod(toy,k,3.).a;}
    a/=40.;h+=.46*a*a*(3.-2.*a);o=vec4(h,0,0,1);}`);
  G.swipe = prog(QUAD, `in vec2 uv,q;uniform sampler2D n;uniform vec2 size,A,Bp;uniform float R,seed;void main(){vec2 p=uv*size;vec2 d=Bp-A;float L=dot(d,d);float t=L>0.?clamp(dot(p-A,d)/L,0.,1.):0.;vec2 c=p-A-d*t;float l=length(c);
    float n1=texture(n,p/210.+seed*.0).g-.5,n2=texture(n,p/74.).b-.5;float e=l+n1*R*.62+n2*R*.13;
    vec2 dir=L>1.?d/sqrt(L):vec2(1,0);vec2 st=vec2(dot(p,dir)/520.,dot(p,vec2(-dir.y,dir.x))/46.);float str=smoothstep(.60,.80,texture(n,st+seed).b)*smoothstep(.25,.8,l/R);
    float keep=smoothstep(R*.74,R*1.10,e);float f=mix(str*.10,1.,keep);f*=1.+.24*smoothstep(R*1.0,R*1.13,e)*(1.-smoothstep(R*1.18,R*1.62,e))*(1.+n2*2.2);o=vec4(f,1,1,1);}`);
  G.clump = prog(QUAD, `in vec2 uv,q;uniform sampler2D n;uniform float seed,amt;void main(){vec2 c=q*2.-1.;float l=length(c);float a=atan(c.y,c.x);float e=l+(texture(n,q*.42+seed).g-.5)*.75+(texture(n,q*1.1+seed).b-.5)*.32;float b=1.-smoothstep(.35,.78,e);b*=(1.15-.85*l*l)*(.8+.4*texture(n,q*.35+seed*2.).g);float dust=(1.-smoothstep(.6,1.,l))*smoothstep(.62,.8,texture(n,q*1.7+seed).b)*.35;o=vec4((b+dust)*amt,0,0,1);}`);
  G.settle = prog(QUAD, `in vec2 uv,q;uniform sampler2D t;uniform vec2 px;uniform float melt;void main(){float h=texture(t,uv).r;float a=(texture(t,uv+vec2(px.x,0)).r+texture(t,uv-vec2(px.x,0)).r+texture(t,uv+vec2(0,px.y)).r+texture(t,uv-vec2(0,px.y)).r)*.25;float k=smoothstep(.35,1.,abs(a-h));h=mix(h,a,.05+.25*k);float m=0.;for(int i=0;i<8;i++){float a=float(i)*.785;m+=texture(t,uv+vec2(cos(a),sin(a))*px*9.).r;}if(h<.16||m*.125<.30)h=max(0.,h-melt*(m*.125<.30?5.:1.));h=min(h,mix(h,2.1,.08));o=vec4(h,0,0,1);}`);
  const SNOW = `in vec2 uv,q;uniform sampler2D t,n;uniform vec2 size;uniform float time;uniform vec3 lit,dim,tint;
    float H(vec2 u){return texture(t,u).r;}
    void main(){vec2 px=1./size,p=uv*size;float h=H(uv);
      vec2 L=vec2(-.55,.72);vec4 nz=texture(n,p/190.);float n2=texture(n,p/150.).b,n3=texture(n,p/64.).b;
      float ed=smoothstep(0.,.3,h);float e=h+(nz.g-.5)*.22*ed+(n2-.5)*.11*ed;float cov=smoothstep(.13,.36,e);
      // soft shadow the snow throws on the picture
      float s=0.;for(int i=1;i<6;i++){float f=float(i);s=max(s,smoothstep(.25+.09*f,.8+.12*f,H(uv+L*px*f*4.2))*(1.-f*.12));}
      float sh=s*.55*(1.-cov);
      if(cov<.004){o=vec4(vec3(.02,.05,.13)*sh,sh);return;}
      float r=1.4;float gx=(H(uv+vec2(px.x*r,0))-H(uv-vec2(px.x*r,0)))/(2.*r),gy=(H(uv+vec2(0,px.y*r))-H(uv-vec2(0,px.y*r)))/(2.*r);
      float R2=7.;float bx=(H(uv+vec2(px.x*R2,0))-H(uv-vec2(px.x*R2,0)))/(2.*R2),by=(H(uv+vec2(0,px.y*R2))-H(uv-vec2(0,px.y*R2)))/(2.*R2);
      vec2 g=vec2(gx,gy)*12.+vec2(bx,by)*24.;
      vec2 f1=vec2(texture(n,(p+vec2(1.6,0))/150.).b-n2,texture(n,(p+vec2(0,1.6))/150.).b-n2),f2=vec2(texture(n,(p+vec2(.7,0))/64.).b-n3,texture(n,(p+vec2(0,.7))/64.).b-n3);
      float steep=min(1.,length(vec2(gx,gy))*9.);g+=f1*(.36+steep*.95)+f2*(.30+steep*.5);vec3 N=normalize(vec3(-g,1.));
      vec3 Ld=normalize(vec3(L,.95));float d=dot(N,Ld);float ao=0.;for(int i=0;i<8;i++){float a=float(i)*.785;ao+=max(0.,H(uv+vec2(cos(a),sin(a))*px*11.)-h);}ao=clamp(ao*.15,0.,.5);
      float sun=smoothstep(.02,1.02,d);sun=mix(sun,1.,.1);vec3 c=mix(dim,lit,sun);c*=1.-ao*vec3(.55,.42,.26);
      float gr=texture(n,p/170.).a*.5+texture(n,p/118.+.4).a*.5;c*=1.+(gr-.5)*.13;
      // light glows through thin edges
      float thin=1.-smoothstep(.15,.65,h);c=mix(c,mix(dim,lit,.62)*vec3(.94,.99,1.03),thin*.45);
      c+=pow(max(0.,dot(N,normalize(Ld+vec3(0,0,1)))),26.)*.10*lit;
      // ice glints
      vec2 cell=floor(p/2.6);vec4 k=texelFetch(n,ivec2(mod(cell,256.)),0);float gli=step(.985,k.a)*pow(max(0.,sin(k.r*40.+k.g*60.+time*(.6+k.b*1.4)+(g.x+g.y)*5.)),14.);vec2 cc=fract(p/2.6)-.5;c+=gli*smoothstep(.5,.08,length(cc))*.75*lit;
      o=vec4(c*cov+vec3(.02,.05,.13)*sh,cov+sh);}`;
  G.snow = prog(QUAD, SNOW); G.fall = prog(QUAD, SNOW.replace('float H(vec2 u){return texture(t,u).r;}', `uniform sampler2D t2;uniform float front;float H(vec2 u){float y=1.-u.y,k=smoothstep(0.,.075,front+(texture(n,vec2(u.x*.55,.3)).r-.5)*.30+(texture(n,vec2(u.x*.9,u.y*1.5)).g-.5)*.13-y);return mix(texture(t2,u).r,texture(t,u).r*(1.+.35*k*(1.-k)*4.),k);}`));
  // ---- particles: one quad each, drawn by kind
  G.part = prog(`#version 300 es
    in vec2 p;in vec4 a;in vec4 b;in vec4 c;uniform vec2 size;out vec2 q;out vec4 col;flat out vec4 k;void main(){q=p*2.-1.;float s=sin(b.x),e=cos(b.x);vec2 v=q*a.z*vec2(1.,b.w);v=vec2(v.x*e-v.y*s,v.x*s+v.y*e);vec2 w=(a.xy+v)/size;gl_Position=vec4(w.x*2.-1.,1.-w.y*2.,0,1);col=c;k=vec4(a.w,b.y,b.z,b.w);}`,
    `in vec2 q;in vec4 col;flat in vec4 k;uniform sampler2D n;uniform vec3 lit,dim;void main(){float l=length(q);if(l>1.)discard;float kind=k.x,sd=k.y,age=k.z;
      if(kind<.5){ // clump of snow
        float e=l+(texture(n,q*.21+sd).g-.5)*.8+(texture(n,q*.5+sd).b-.5)*.3;float a=1.-smoothstep(.55,.72,e);vec2 g=q+vec2(texture(n,q*.5+sd+.02).b-.5,texture(n,q*.5+sd+.31).b-.5)*1.1;float d=dot(normalize(vec3(g,sqrt(max(.05,1.-dot(q,q))))),normalize(vec3(-.55,-.72,.8)));vec3 c=mix(dim,lit,smoothstep(-.15,.95,d));a*=col.a;o=vec4(c*a,a);}
      else if(kind<1.5){ // powder and flakes
        float a=exp(-l*l*3.6)*(1.-smoothstep(.8,1.,l))*col.a;o=vec4(col.rgb*a,a);}
      else if(kind<2.5){ // steam
        vec2 w=q*.17+sd;float v=texture(n,w+age*.05).r*.62+texture(n,w*2.3-age*.08).g*.38;float e=(1.-l*1.15)*1.05+(v-.5)*2.5-.10-age*.55;float a=smoothstep(0.,.72,e)*smoothstep(1.,.66,l)*col.a;float v2=texture(n,w+age*.05+vec2(.035,.045)).r*.62+texture(n,(w+vec2(.035,.045))*2.3-age*.08).g*.38;float d=clamp(.70+(v-v2)*2.1-dot(q,vec2(.42,.62))*.42,0.,1.);vec3 c=mix(vec3(.66,.72,.82),vec3(1.),d)*col.rgb;o=vec4(c*a,a);}
      else { // paper confetti
        float a=1.-smoothstep(.56,.68,max(abs(q.x),abs(q.y)));o=vec4(col.rgb*(.72+.28*q.y),1.)*a*col.a;}}`);
  pvao = gl.createVertexArray(); gl.bindVertexArray(pvao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); pbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, 600 * 48, gl.DYNAMIC_DRAW);
  ['a', 'b', 'c'].forEach((n, i) => { const l = gl.getAttribLocation(G.part.P, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1) }); gl.bindVertexArray(vao);
}
const use = g => { gl.useProgram(g.P); cur = g }; let cur;
const U = (n, ...v) => { const l = cur.u[n]; if (l != null) gl['uniform' + v.length + 'f'](l, ...v) };
const T = (n, t, unit) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); if (cur.u[n] != null) gl.uniform1i(cur.u[n], unit) };
const quad = (b, s = [0, 0, 1, 1]) => { U('box', ...b); U('src', ...s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };

/* ---------- pictures ---------- */
const store = {}; // name -> {tex...}
async function image(url, t0) { const r = await fetch(url); if (!r.ok) throw 0; const b = await r.blob(); let im; try { im = await createImageBitmap(b, { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' }) } catch { im = await new Promise((k, x) => { const i = new Image; i.onload = () => k(i); i.onerror = x; i.src = URL.createObjectURL(b) }) } return im }
function upload(im, mip) { const t = tex(0, 0, null, 'RGBA8', gl.CLAMP_TO_EDGE, mip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !(window.ImageBitmap && im instanceof ImageBitmap)); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (mip) gl.generateMipmap(gl.TEXTURE_2D); const o = { t, w: im.width, h: im.height }; im.close && im.close(); return o }
const tall = () => W / H < 1.05;
function load(i) {
  const s = SC[i], k = tall() ? 'tall' : 'wide', st = store[s.id] || (store[s.id] = {}); const get = (key, f, mip) => st[key] || (st[key] = image('art/' + s.id + '/' + f + '.webp').then(im => st['_' + key] = upload(im, mip)).catch(() => { st[key] = null }));
  const w = [get(k, k, true), get('toy', 'toy', true)]; if (s.shade) w.push(get('shade', 'shade')); if (s.strip) { w.push(get('anim', 'anim')); if (s.flow) w.push(get('flow', 'flow')) } if (s.water) w.push(get(k + 'm', k + 'm'));
  need(s.sound); s.roll && need(s.roll); if (ac) { clip(s.sound); s.roll && clip(s.roll) } if (!st.word) { st.word = new Image; st.word.src = 'art/' + s.id + '/word.webp' }
  return Promise.all(w)
}
function drop(keep) { for (const n in store) if (!keep.includes(n)) { for (const k in store[n]) if (k[0] === '_') gl.deleteTexture(store[n][k].t); delete store[n] } }

/* ---------- layout ---------- */
let W = 1, H = 1, D = 1, R = 30, S = 1, OX = 0, OY = 0, sw = 1, sh = 1, hA, hB, cells = [], left = 0, total = 1, quality = 1;
const X = x => (OX + x * S) / W, Y = y => (OY + y * S) / H;
function layout() {
  const s = SC[now], b = tall() ? s.tall : s.wide; let v = Math.max(Math.min(W / 1180, H / 880), W / (b[2] - b[0]), H / (b[3] - b[1]));
  S = v; OX = clamp(W / 2, W - b[2] * v, -b[0] * v); OY = clamp(H * (tall() ? .53 : .53), H - b[3] * v, -b[1] * v);
}
const target = (w, h) => { const t = tex(w, h, null, fmt), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f } };
function fit() {
  W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1) * quality; cv.width = Math.round(W * D); cv.height = Math.round(H * D); R = Math.max(28, Math.min(W, H) * .072);
  const k = Math.min(1.5, 1400 / Math.max(W, H)); sw = Math.round(W * k); sh = Math.round(H * k); for (const h of [hA, hB]) if (h) { gl.deleteTexture(h.t); gl.deleteFramebuffer(h.f) } hA = target(sw, sh); hB = target(sw, sh); layout()
}
const toyBox = () => { const t = SC[now].toy; return [X(t[0]), Y(t[1]), X(t[2]), Y(t[3])] };
function cover() {
  const st = store[SC[now].id]; gl.bindFramebuffer(gl.FRAMEBUFFER, hA.f); gl.viewport(0, 0, sw, sh); gl.disable(gl.BLEND); use(G.fill); T('n', noise, 0); T('toy', st && st._toy ? st._toy.t : noise, 1); U('size', W, H); U('seed', Math.random()); const t = toyBox(); st && st._toy ? U('tb', ...t) : U('tb', 9, 9, 10, 10); quad([0, 0, 1, 1]);
  const x0 = Math.max(12, t[0] * W), x1 = Math.min(W - 12, t[2] * W), y0 = Math.max(12, t[1] * H), y1 = Math.min(H - 12, t[3] * H), g = Math.max(18, R * .72), n = Math.max(6, Math.round((x1 - x0) / g)), m = Math.max(5, Math.round((y1 - y0) / g)); cells = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) cells.push({ x: x0 + (x1 - x0) * (a + .5) / n, y: y0 + (y1 - y0) * (b + .5) / m, on: 1 }); total = left = cells.length;
}

/* ---------- snow ---------- */
function into(g) { gl.bindFramebuffer(gl.FRAMEBUFFER, hA.f); gl.viewport(0, 0, sw, sh); gl.enable(gl.BLEND); use(g); T('n', noise, 0) }
function wipe(x0, y0, x1, y1, soft) {
  into(G.swipe); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); const m = R * 2.1, b = [Math.min(x0, x1) - m, Math.min(y0, y1) - m, Math.max(x0, x1) + m, Math.max(y0, y1) + m]; U('size', W, H); U('A', x0, H - y0); U('Bp', x1 + .01, H - y1); U('R', R); U('seed', (x0 * .013 + y0 * .007) % 1); quad([b[0] / W, b[1] / H, b[2] / W, b[3] / H], [b[0] / W, 1 - b[1] / H, b[2] / W, 1 - b[3] / H]);
  const dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1; let got = 0; for (const c of cells) if (c.on) { const t = clamp(((c.x - x0) * dx + (c.y - y0) * dy) / l, 0, 1), u = c.x - x0 - t * dx, v = c.y - y0 - t * dy; if (u * u + v * v < R * R * .92) { c.on = 0; left--; got++ } }
  const len = Math.sqrt(l), fresh = snowAt(x1, y1, dx, dy); if (len > 2 && !soft) { load_ = Math.min(1, load_ + fresh * len * .011); const f = Math.min(1, len / 18); push = [x1, y1, mix(push[2], dx / len, f), mix(push[3], dy / len, f)] } if (!calm && len > 2) { const n = Math.min(5, 1 + len / 14) * (soft ? .5 : 1) * fresh; for (let k = 0; k < n; k++) spray(x1, y1, dx / len, dy / len, Math.min(9, 2 + len * .16)) }
  if (!won && !soft && left / total <= .15) win()
}
let seen = new Map; const snowAt = (x, y, dx, dy) => { const k = (x / 26 | 0) + '_' + (y / 26 | 0), v = seen.get(k) || 0; seen.set(k, Math.min(4, v + 1)); return [1, .5, .2, .08, .08][v] };
function land(d) {
  into(G.clump); gl.blendFunc(gl.ONE, gl.ONE); const r = d.r * 1.65; U('seed', d.s); U('amt', .92); quad([(d.x - r) / W, (d.y - r) / H, (d.x + r) / W, (d.y + r) / H]);
  for (const c of cells) if (!c.on && Math.hypot(c.x - d.x, c.y - d.y) < d.r * .75) { c.on = 1; left++ }
  for (const k of [...seen.keys()]) { const [a, b] = k.split('_'); if (Math.hypot(a * 26 + 13 - d.x, b * 26 + 13 - d.y) < d.r) seen.delete(k) }
  if (!calm) for (let k = 0; k < 9; k++) { const a = rnd(0, 6.28), v = rnd(.6, 2.6); add({ k: k < 3 ? 0 : 1, x: d.x + Math.cos(a) * d.r * .7, y: d.y + Math.sin(a) * d.r * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - .8, r: k < 3 ? rnd(3, 6) : rnd(9, 20), g: k < 3 ? .2 : .01, life: k < 3 ? 34 : 40, a: k < 3 ? 1 : .55 }) } play(Math.random() < .5 ? 'plop' : 'plop2', .35, 0, rnd(.85, 1.2))
}
let settleT = 0; function settle(dt) { settleT += dt; if (settleT < 30) return; const m = settleT / 1000 * .11; settleT = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, hB.f); gl.viewport(0, 0, sw, sh); gl.disable(gl.BLEND); use(G.settle); T('t', hA.t, 0); U('px', 1 / sw, 1 / sh); U('melt', m); quad([0, 0, 1, 1], [0, 1, 1, 0]);[hA, hB] = [hB, hA] }

/* ---------- particles ---------- */
const P = [], buf = new Float32Array(600 * 12); let flakes = [], drops = [];
const add = p => { if (P.length < 460) { p.age = 0; p.s = Math.random(); p.rot = rnd(0, 6.28); p.vr = p.vr || rnd(-.08, .08); p.c = p.c || [1, 1, 1]; P.push(p) } };
function spray(x, y, dx, dy, v) { const side = Math.random() < .5 ? 1 : -1, a = rnd(0, 1); if (Math.random() < .62) add({ k: 0, x: x + dx * R * .6 - dy * side * R * a, y: y + dy * R * .6 + dx * side * R * a, vx: dx * v * rnd(.3, .9) - dy * side * rnd(0, 2.4), vy: dy * v * rnd(.3, .9) + dx * side * rnd(0, 2.4) - rnd(.5, 2.6), r: rnd(2.5, 9) * (Math.random() < .12 ? 1.7 : 1), g: .34, life: 60, a: 1 }); else add({ k: 1, x: x + rnd(-R, R) * .7, y: y + rnd(-R, R) * .7, vx: dx * v * .3, vy: dy * v * .3 - .3, r: rnd(12, 30), g: .012, life: 34, a: .5 }) }
function puff(x, y, big = 1, vx = 0, vy = -1) { add({ k: 2, x: x + rnd(-3, 3), y, vx: vx + rnd(-.18, .18), vy: vy * rnd(.8, 1.2), r: 15 * S * 2.4 * big * rnd(.7, 1.35), grow: .60 * S * 2.4 * big, g: -.004, life: rnd(110, 155), a: .62, drag: .985, c: SC[now].steam || [1, 1, 1], vr: rnd(-.006, .006) }) }
const particle = (a, i, x, y, r, k, rot, s, age, asp, c, al) => { buf.set([x, y, r, k, rot, s, age, asp, c[0], c[1], c[2], al], i * 12) };
function drawParts(list, k) { let n = 0; for (const p of list) { const t = p.age / p.life, a = p.k === 2 ? p.a * Math.min(1, p.age / 9) * (1 - ease(clamp((t - .55) / .45, 0, 1))) : p.a * (p.k === 1 ? 1 - t : 1 - ease(clamp((t - .7) / .3, 0, 1))); particle(0, n++, p.x, p.y, p.r, p.k, p.rot, p.s, p.k === 2 ? t : 0, p.asp || 1, p.c, a); if (n >= 600) break } if (!n) return; gl.bindVertexArray(pvao); use(G.part); T('n', noise, 0); U('size', W, H); const l = SC[now].lit || LIT, d = SC[now].dim || DIM; U('lit', ...l); U('dim', ...d); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf, 0, n * 12); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.bindVertexArray(vao) }
const LIT = [1, .995, .975], DIM = [.60, .725, .90];

/* ---------- game ---------- */
let now = 0, won = false, ready = false, touched = false, wait = 2500, swiped = 0, nextAt = 0, rub = 0, round = 0, act = null, d = 0, frame = 0, spd = 0, hop = 0, puffT = 0, smokeT = 0, load_ = 0, push = [0, 0, 1, 0];
const pathAt = u => { const p = SC[now].path, i = clamp((u - p[0][0]) / (p[1][0] - p[0][0]), 0, p.length - 1.001), a = i | 0, f = i - a; return [mix(p[a][1], p[a + 1][1], f), mix(p[a][2], p[a + 1][2], f), mix(p[a][3], p[a + 1][3], f)] };
function show() { // toy does its thing
  const s = SC[now]; if (act || !store[s.id] || !store[s.id]._toy) return; play(s.sound, .9); act = { t: 0, k: s.kind, r: null };
  if (s.kind === 'drive' && !calm) { // far enough right to be out of sight, then in again from the left
    const need = dir => { for (let u = 0; u <= 14; u += .25) { const [px, , sc] = pathAt(u * dir), t = s.toy, x = (v => s.pivot[0] + px + (v - s.pivot[0]) * sc); if (dir > 0 ? OX + x(t[0]) * S > W + 20 : OX + x(t[2]) * S < -20) return u } return 14 }; act.out = need(1); act.inn = need(-1); if (s.roll) act.r = play(s.roll, .0) } }
function win() {
  won = true; drops = []; const at = ++round; play('chime', .8); setTimeout(() => at === round && show(), 420); const w = store[SC[now].id].word; $('word').replaceChildren(w); w.alt = SC[now].title; w.draggable = false; B.classList.add('won'); hit.setAttribute('aria-label', SC[now].title);
  setTimeout(() => { if (at === round) { ready = true; B.classList.add('ready') } }, 1300); nextAt = performance.now() + (SC[now].kind === 'drive' && !calm ? 8200 : 6200);
  if (!calm) { const c = [[.87, .2, .17], [.97, .74, .2], [.2, .47, .75], [.24, .56, .36], [.98, .93, .82]]; for (let k = 0; k < 44; k++) { const a = rnd(-2.7, -.45), v = rnd(5, 13); add({ k: 3, x: W / 2 + rnd(-.3, .3) * W, y: H * .42, vx: Math.cos(a) * v * .8, vy: Math.sin(a) * v, r: rnd(7, 12), g: .2, life: rnd(90, 140), a: 1, c: c[k % 5], vr: rnd(-.25, .25), asp: rnd(.4, 1), drag: .982, flip: rnd(.1, .25) }) } }
}
let front = -1, after = null;
function reset() { won = ready = false; act && act.r && fadeRoll(act); act = null; d = spd = hop = 0; frame = 0; wait = 2500; drops = []; seen.clear(); hit.setAttribute('aria-label', 'Snow. Wipe it away to find the picture.') }
function start(i) { // straight to a picture, already snowed over
  now = (i + SC.length) % SC.length; const at = ++round; front = -1; B.classList.remove('won', 'ready'); reset(); P.length = 0; layout(); const s = SC[now], ok = store[s.id] && store[s.id]._toy; cover();
  return load(now).then(() => { if (at !== round) return; if (!ok) { layout(); if (left === total) cover() } ahead(at) })
}
const ahead = at => setTimeout(() => { if (at !== round) return; const nx = (now + 1) % SC.length; load(nx); drop([SC[now].id, SC[nx].id]) }, 700);
const fadeRoll = a => { try { a.r.g.gain.linearRampToValueAtTime(0, ac.currentTime + .3); a.r.s.stop(ac.currentTime + .4) } catch {} };
async function change(i) { // a wall of fresh snow rolls down; the picture is swapped once it is buried
  if (front !== -1) return; i = (i + SC.length) % SC.length; const at = ++round; won = ready = false; document.activeElement?.blur?.(); mitt.style.opacity = 0; pts.clear(); B.classList.remove('won', 'ready'); front = -.25; after = null;
  await Promise.race([load(i), new Promise(r => setTimeout(r, 1500))]); if (at !== round) return; const was = now; now = i; layout();[hA, hB] = [hB, hA]; cover(); now = was; layout(); play('plop', .5); play('plop2', .5, .25);
  after = () => { now = i; layout(); reset(); load(i).then(() => { if (at === round) ahead(at) }) } }
const next = () => change(now + 1), again = () => change(now);

function move(dt) { // toy motion
  const s = SC[now], k = dt / 1000, n = s.frames; let f = null;
  if (act) {
    act.t += k; const t = act.t;
    if (act.k === 'drive' && act.out) { // pull away, leave, come round again, glide to a stop
      const t0 = .75, a = act.out, b = act.inn, T1 = 2.7, T2 = 2.9, gap = .35, od = d;
      if (t < t0) { d = 0 } else if (t < t0 + T1) { const u = (t - t0) / T1; d = a * u * u * (1.6 - .6 * u) } else if (t < t0 + T1 + gap) d = 99; else if (t < t0 + T1 + gap + T2) { const u = (t - t0 - T1 - gap) / T2; d = -b * Math.pow(1 - u, 2) * (1 + .35 * u) } else { d = 0; if (act.r) fadeRoll(act); act = null }
      const v = d === 99 || od === 99 ? spd : Math.abs(d - od) / Math.max(.001, k); spd = mix(spd, v, .35); if (d !== 99 && od !== 99) frame += (d - od) / s.rollLen * n; if (act && act.r) act.r.g.gain.value = clamp(spd / 6, 0, 1) * .6 * (d === 99 ? .4 : 1)
    } else if (act.k === 'door') { f = (n - 1) * ease(clamp(t / 1.1, 0, 1)) * (1 - ease(clamp((t - 3.6) / 1.1, 0, 1))); frame = f; if (t > 4.8) { act = null; frame = 0 } }
    else if (act.k === 'loop') { const e = Math.sin(Math.PI * clamp(t / 3.2, 0, 1)); frame += k * n * (s.rate + (s.fast - s.rate) * Math.min(1, e * 1.6)); hop = Math.abs(Math.sin(t * 7)) * e * (s.hop || 0); if (t > 3.2) { act = null; hop = 0 } }
    else if (t > 1.5) act = null
  } else if (s.kind === 'loop' && !calm) frame += k * n * s.rate;
  // steam: slow puffs at rest, one per chuff when working
  if (s.puffs && d !== 99) { puffT -= dt * (1 + spd * 1.7 + (act && act.t < .9 ? 4 : 0)); if (puffT < 0) { puffT = s.puffs * rnd(.8, 1.2); const [px, py, sc] = pathAt(d), g = q => [OX + (s.pivot[0] + px + (q[0] - s.pivot[0]) * sc) * S, OY + (s.pivot[1] + py + (q[1] - s.pivot[1]) * sc) * S]; const q = g(s.puff); if (!calm) for (let j = 0; j < 2; j++) puff(q[0] + rnd(-4, 4) * S, q[1] - j * 7 * S, (s.puffSize || 1) * (act ? 1.3 : 1) * sc * (j ? .75 : 1), -.12 - spd * .16 + rnd(-.25, .25), -(1.15 + j * .45) * S * 2.4); if (s.puff2 && !calm) { const z = g(s.puff2); puff(z[0], z[1], .8, -.1, -1 * S * 2.4) } } }
  if (s.jet && act && d !== 99 && !calm) { const [px, py, sc] = pathAt(d), z = S * 2.4, x = OX + (s.pivot[0] + px + (s.puff[0] - s.pivot[0]) * sc) * S, y = OY + (s.pivot[1] + py + (s.puff[1] - s.pivot[1]) * sc) * S; const gust = .9 + .14 * Math.sin(act.t * 9) + .08 * Math.sin(act.t * 23); for (let j = 0; j < 6; j++) { const c = j < 2, w = c ? 1.3 : .8; add({ k: c ? 0 : 1, x: x + rnd(-7, 7) * z, y: y + rnd(-3, 4) * z, vx: (3.6 * gust + rnd(-1.3, 1.3) * w) * z, vy: (-7.6 * gust + rnd(-1.5, 1.5) * w) * z, r: (c ? rnd(1.6, 5) : rnd(7, 17)) * z, grow: c ? 0 : .34 * z, g: .22 * z, life: c ? 78 : rnd(34, 62), a: c ? 1 : .27, c: [.95, .96, 1] }) } }
  if (s.crater && !calm) { smokeT -= dt; if (smokeT < 0) { smokeT = 620; const x = OX + s.crater[0] * S, y = OY + s.crater[1] * S; add({ k: 2, x: x + rnd(-5, 5), y, vx: rnd(.12, .3), vy: -.5 * S * 2.4, r: 26 * S * 2.4, grow: .36 * S * 2.4, g: 0, life: 230, a: .62, drag: .996, c: [.80, .70, .70], vr: rnd(-.003, .003) }) } }
}
function snowing(tm, dt) {
  if (!touched || won) return; wait -= dt * (tm - swiped > 1500 ? 2.2 : 1);
  if (wait < 0) { wait = 800; const open = cells.filter(c => !c.on), c = open.length && Math.random() < .6 ? open[Math.random() * open.length | 0] : null; drops.push({ x: c ? c.x : Math.random() * W, t: c ? c.y : Math.random() * H, y: -50, r: R * rnd(.95, 1.45), s: Math.random(), rot: rnd(0, 6), v: 0 }) }
  drops = drops.filter(o => { o.v = Math.min(6.4, o.v + .16 * dt / 16.7); o.y += (2.2 + o.v) * dt / 16.7; o.rot += .008 * dt / 16.7; if (o.y >= o.t) { o.y = o.t; land(o); return false } return true })
}
function step(k) { for (let i = P.length; i--;) { const p = P[i]; p.age += k; if (p.age >= p.life || p.y > H + 60) { P[i] = P[P.length - 1]; P.pop(); continue } p.vy += p.g * k; if (p.drag) { p.vx *= Math.pow(p.drag, k); p.vy *= Math.pow(p.drag, k) } p.x += p.vx * k; p.y += p.vy * k; p.rot += p.vr * k; if (p.grow) p.r += p.grow * k * (1 - p.age / p.life * .6); if (p.flip) p.asp = Math.abs(Math.cos(p.age * p.flip)) * .9 + .1 } }

function draw(tm) {
  const s = SC[now], st = store[s.id] || {}, k = tall() ? 'tall' : 'wide', b = s[k]; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
  if (st['_' + k]) {
    use(G.plate); T('t', st['_' + k].t, 0); const m = st['_' + k + 'm']; if (m) { T('m', m.t, 1); T('n', noise, 2); const w = b[2] - b[0], h = b[3] - b[1]; U('duck', (s.wake[0] - b[0]) / w, (s.wake[1] - b[1]) / h, w / 330, h / 95) } U('wet', m && !calm ? 1 : 0); U('time', tm / 1000 % 1000); U('asp', (b[2] - b[0]) / (b[3] - b[1])); quad([X(b[0]), Y(b[1]), X(b[2]), Y(b[3])]);
    gl.enable(gl.BLEND);
    if (d !== 99) {
      const [px, py, sc] = pathAt(d), sq = hop ? 1 : 1, up = hop * 26, q = (a, dy = 0) => [X(s.pivot[0] + px + (a[0] - s.pivot[0]) * sc), Y(s.pivot[1] + py + (a[1] - s.pivot[1]) * sc - dy), X(s.pivot[0] + px + (a[2] - s.pivot[0]) * sc), Y(s.pivot[1] + py + (a[3] - s.pivot[1]) * sc - dy)];
      if (st._shade) { gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); use(G.img); T('t', st._shade.t, 0); U('a', 1); quad(q(s.shade)) }
      if (st._toy) {
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); const t = s.toy, m = s.strip, tw = t[2] - t[0], th = t[3] - t[1], moving = m && st._anim && (s.kind === 'loop' || act || Math.abs(frame) > .01); use(G.img); T('t', st._toy.t, 0); U('a', 1); const bounce = s.kind === 'drive' && spd > .3 ? Math.sin(tm * .021) * .9 * Math.min(1, spd / 4) : 0, dy = up + bounce;
        if (!moving) quad(q(t, dy)); else {
          const part = (x0, y0, x1, y1) => { if (x1 - x0 > .5 && y1 - y0 > .5) quad(q([x0, y0, x1, y1], dy), [(x0 - t[0]) / tw, (y0 - t[1]) / th, (x1 - t[0]) / tw, (y1 - t[1]) / th]) }; part(t[0], t[1], t[2], m[1]); part(t[0], m[3], t[2], t[3]); part(t[0], m[1], m[0], m[3]); part(m[2], m[1], t[2], m[3]);
          const n = s.frames, c = s.cols, r = Math.ceil(n / c), f = s.kind === 'door' ? clamp(frame + .5, 0, n - 1) : ((frame % n) + n) % n, i = f | 0, j = s.kind === 'door' ? Math.min(n - 1, i + 1) : (i + 1) % n, A = st._anim, e = .5, uv = i => { const x = i % c / c, y = (i / c | 0) / r; return [x + e / A.w, y + e / A.h, x + 1 / c - e / A.w, y + 1 / r - e / A.h] }; const M = st._flow; use(M ? G.morph : G.two); T('t', A.t, 0); if (M) { T('m', M.t, 1); const x = i % c / c, y = (i / c | 0) / r, ex = .5 / M.w, ey = .5 / M.h; U('fsrc', x + ex, y + ey, x + 1 / c - ex, y + 1 / r - ey); U('mv', ...s.flow) } U('src2', ...uv(j)); U('k', s.kind === 'loop' ? f - i : 0); quad(q(m, dy), uv(i))
        }
      }
    }
  } else { gl.clearColor(.62, .76, .9, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND) }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); drawParts(P.filter(p => p.k === 2));
  use(after ? G.fall : G.snow); if (after) { T('t2', hB.t, 2); U('front', front) } T('t', hA.t, 0); T('n', noise, 1); U('size', W, H); U('time', tm / 1000 % 1000); U('lit', ...(s.lit || LIT)); U('dim', ...(s.dim || DIM)); quad([0, 0, 1, 1], [0, 1, 1, 0]);
  const L = P.filter(p => p.k !== 2); for (const o of drops) { L.push({ k: 1, x: o.x + 7, y: o.y + 13, r: o.r * 1.25, rot: 0, s: 0, age: 0, life: 9, a: .16, c: [.05, .1, .22] }); L.push({ k: 0, x: o.x, y: o.y, r: o.r * 1.2, rot: o.rot, s: o.s, age: 0, life: 9, a: 1, c: [1, 1, 1] }) }
  if (load_ > .05 && pts.size) { const [x, y, ax, ay] = push, n = Math.hypot(ax, ay) || 1, ux = ax / n, uy = ay / n; for (let j = 0; j < 7; j++) { const o = (j - 3) / 3, z = 1 - o * o * .55; L.push({ k: 0, x: x + (ux * z - uy * o * 1.02) * R * 1.02, y: y + (uy * z + ux * o * 1.02) * R * 1.02, r: R * (.30 + .42 * load_) * (.72 + .5 * z * ((j * 7) % 3 ? 1 : .8)), rot: j * 1.9 + (x + y) * .006 * (j % 2 ? 1 : -1), s: j * .137, age: 0, life: 9, a: 1, c: [1, 1, 1] }) } }
  for (const f of flakes) L.push({ k: 1, x: f.x, y: f.y, r: f.r, rot: 0, s: 0, age: 0, life: 9, a: f.a, c: [1, 1, 1] }); drawParts(L)
}

/* ---------- touch ---------- */
const pts = new Map; let tap = null, mt = 0;
const mitten = (x, y, vx = 0) => { mt = mix(mt, clamp(vx * 1.1, -22, 22), .25); mitt.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${mt}deg)`; mitt.style.opacity = 1 };
hit.addEventListener('pointerdown', e => { e.preventDefault(); touched = true; wake(); if (front !== -1) return; try { hit.setPointerCapture(e.pointerId) } catch {} swiped = performance.now(); nextAt = Math.max(nextAt, swiped + 3000); tap = ready ? [e.clientX, e.clientY] : null; pts.set(e.pointerId, [e.clientX, e.clientY]); wipe(e.clientX, e.clientY, e.clientX, e.clientY); rub = .7; mitten(e.clientX, e.clientY) });
hit.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const x = e.clientX, y = e.clientY, l = Math.hypot(x - p[0], y - p[1]); if (l < 2) return; swiped = performance.now(); nextAt = Math.max(nextAt, swiped + 3000); wipe(p[0], p[1], x, y); rub = Math.min(1, rub + l * .02); if (tap && Math.hypot(x - tap[0], y - tap[1]) > 14) tap = null; mitten(x, y, x - p[0]); pts.set(e.pointerId, [x, y]) });
const lift = e => { if (tap && e.type === 'pointerup') { show(); nextAt = Math.max(nextAt, performance.now() + (SC[now].kind === 'drive' ? 7600 : 5000)) } tap = null; pts.delete(e.pointerId); wake(); if (!pts.size) mitt.style.opacity = 0 };
for (const n of ['pointerup', 'pointercancel']) hit.addEventListener(n, lift); hit.addEventListener('click', wake);
for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
$('go').onclick = () => { wake(); next() }; $('again').onclick = () => { wake(); again() };
const bell = () => { $('on').style.display = quiet ? 'none' : ''; $('off').style.display = quiet ? '' : 'none'; $('mute').setAttribute('aria-pressed', !quiet); if (out) out.gain.value = quiet ? 0 : .8 };
$('mute').onclick = () => { quiet = !quiet; wake(); bell(); try { localStorage.setItem('snowQuiet', quiet ? '1' : '0') } catch {} };
addEventListener('keydown', e => { if (e.target.tagName === 'BUTTON') return; if (e.key === ' ' || e.key === 'Enter') { touched = true; wake(); if (won) next(); else if (front === -1) { for (let y = -R; y < H + R; y += R * 1.2) wipe(0, y, W, y, 1); left = 0; win() } } });
addEventListener('resize', () => { if (innerWidth === W && Math.abs(innerHeight - H) < 110) return; const keep = won; fit(); load(now).then(() => { layout(); if (!won) cover() }); if (!keep) cover() });
function demo() { const f = t => [W * (.2 + .6 * t), H * (.51 - .07 * Math.sin(t * 6.3))], go = round; let t = 0, a = f(0); const stepD = () => { if (touched || go !== round) { if (!touched) mitt.style.opacity = 0; return } do { t += .014; const b = f(Math.min(1, t)); wipe(...a, ...b, 1); mitten(...b, b[0] - a[0]); a = b } while (calm && t < 1); if (t < 1) requestAnimationFrame(stepD); else setTimeout(() => { if (!touched) mitt.style.opacity = 0 }, 900) }; stepD() }

/* ---------- loop ---------- */
let last = 0, slow = 0, warm = 0;
function tick(tm) {
  const dt = Math.min(50, tm - last || 16.7), k = dt / 16.7; if (last && document.visibilityState === 'visible' && ++warm > 60) { slow = mix(slow, tm - last, .03); if (slow > 27 && quality > .5) { quality *= .8; slow = 16; warm = 0; D = Math.min(2, devicePixelRatio || 1) * quality; cv.width = Math.round(W * D); cv.height = Math.round(H * D) } } last = tm;
  if (front === -1) { snowing(tm, dt); if (won && tm > nextAt && !pts.size && !act) next() } move(dt);
  if (after) { front += dt / 1000 * (.9 + Math.max(0, front) * .5); if (!calm) for (let j = 0; j < 2; j++) if (front < 1.1) add({ k: Math.random() < .5 ? 0 : 1, x: rnd(0, W), y: H * front + rnd(-20, 26), vx: rnd(-.6, .6), vy: rnd(4, 9), r: rnd(4, 15), g: .2, life: 46, a: .95 }); if (front > 1.4) { front = -1; const f = after; after = null; f() } }
  step(k); for (const f of flakes) { f.y += f.v * k; f.p += .018 * k; f.x += Math.sin(f.p) * .45 * k; if (f.y > H + 20) { f.y = -20; f.x = Math.random() * W } } if (front === -1) settle(dt); draw(tm);
  load_ *= Math.pow(pts.size ? .985 : .8, k); rub *= Math.pow(.86, k); if (rubGain) rubGain.gain.value = rub * .5; requestAnimationFrame(tick)
}
window.__game = { get state() { return { now, won, ready, left: left / total, act: !!act, d, id: SC[now].id } }, win: () => { touched = true; left = 0; win() }, start, clear() { for (let y = -R; y < H + R; y += R * 1.2) wipe(0, y, W, y, 1) } };
async function boot(s) {
  if (!gl) { $('word').textContent = 'This browser is too old for the snow. Try a newer one.'; B.classList.add('won'); return }
  setup(); now = clamp((s && s.i) | 0, 0, SC.length - 1); fit(); bell(); flakes = Array.from({ length: calm ? 0 : 34 }, (_, i) => { const n = i % 9 === 0; return { x: Math.random() * W, y: Math.random() * H, r: n ? rnd(9, 15) : rnd(2.4, 5), v: n ? rnd(2, 2.8) : rnd(.6, 1.5), a: n ? .55 : .95, p: Math.random() * 7 } });
  const p = start(now); requestAnimationFrame(tick); await p; if (!touched) setTimeout(demo, 250)
}
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload()); // phone reclaimed the graphics while asleep
document.addEventListener('visibilitychange', () => { last = 0; if (ac) document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}) });
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ i: now })); hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
