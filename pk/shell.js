'use strict';
/* The handheld: one height map, lit once on the graphics chip. Where a cutter goes below the face it passes through the plies, so every edge shows them. */
window.PKSHELL=(()=>{const $=i=>document.getElementById(i),cv=$('body'),gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true,depth:false,stencil:false});let pr=null,U={},tex=null,st={a:0,b:0,x:0,y:0},G=null,d=1,land=0;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',FS=`precision highp float;
uniform vec2 uR;uniform float uD,uL;uniform vec4 uBz,uSc,uA,uB,uP,uPr,uT[3];uniform sampler2D uX;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*3.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.1+3.7)*.15+vn(p*8.3+1.3)*.08;}
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float ro(float e,float r){e=clamp(e,0.,r);return -(r-sqrt(max(0.,r*r-(r-e)*(r-e))));}
float cr(vec2 p,float s){float w=s*.165;return min(rb(p,vec2(s*.48,w),s*.05),rb(p,vec2(w,s*.48),s*.05));}
const float uS=28.;
float slot(vec2 p){if(uL>.5)return 9.;vec2 c=vec2(uR.x-72.,uR.y-44.);vec2 q=p-c;q=mat2(.82,.57,-.57,.82)*q;float m=9.;for(int i=0;i<5;i++)m=min(m,rb(q-vec2(float(i)*10.-20.,0.),vec2(2.1,17.),2.1));return m;}
/* returns height; mat: 0 ply, 1 glass, 2 walnut pad, 3 red, 4 teal, 5 brass */
float H(vec2 p,out float mt){mt=0.;float h=ro(-rb(p-uR*.5,uR*.5-3.,30.),11.);
 float b=-rb(p-uBz.xy-uBz.zw*.5,uBz.zw*.5,16.);if(b>0.){h=min(h,-min(b*.95,7.5));if(b>8.6){mt=1.;h=-9.;}}
 for(int i=0;i<3;i++){float t=-rb(p-uT[i].xy-uT[i].zw*.5,uT[i].zw*.5,9.);if(t>0.)h=min(h,-min(t*.8,2.7));}
 float s=slot(p);if(s<0.)h=min(h,max(s*2.2,-9.));
 {vec2 q=p-uP.xy;float r=length(q),R=uP.z*.56;if(r<R){h=min(h,-5.4*(1.-pow(r/R,5.))-.6);}float c=cr(q,uP.z);if(c<1.8)h=min(h,-7.);if(c<0.){float k=uP.z;h=5.5+ro(-c,5.)*1.1-1.6*exp(-dot(q,q)/(k*k*.012))+dot(q,uPr.zw)/k*9.-(abs(uPr.z)+abs(uPr.w))*1.4;mt=2.;}}
 for(int i=0;i<2;i++){vec4 B=i==0?uA:uB;float pd=i==0?uPr.x:uPr.y;vec2 q=p-B.xy;float r=length(q);if(r<B.z+11.)h=min(h,-min((B.z+11.-r)*.8,4.));if(r<B.z+2.4)h=min(h,-8.);if(r<B.z){h=7.-pd*7.+ro(B.z-r,7.)*1.15-1.9*(1.-smoothstep(0.,B.z*.86,r));mt=i==0?3.:4.;}}
 for(int i=0;i<4;i++){vec2 c=vec2(mod(float(i),2.)<.5?uS:uR.x-uS,i<2?uS:uR.y-uS);float r=length(p-c);if(r<6.4)h=min(h,-2.2);if(r<5.4){mt=5.;float a=float(i)*.9+.5;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*(p-c);h=-1.+ro(5.4-r,2.);if(abs(q.x)<.85&&r<4.4)h=-3.2;}}
 return h;}
float Ho(vec2 p){float m;return H(p,m);}
vec3 birch(vec2 p){vec2 q=uL>.5?p.yx:p;float w=(fb(vec2(q.x*.006,q.y*.0035)+3.)-.5)*90.;float x=q.x+w;float a=fb(vec2(x*.028,q.y*.0016)),b=vn(vec2(x*.19,q.y*.006)),c=vn(vec2(x*1.15+w*.3,q.y*.018)),f=vn(vec2(q.x*.02+w*.02,q.y*.05));
 vec3 k=mix(vec3(.73,.51,.285),vec3(.90,.71,.465),smoothstep(.26,.70,a));k*=mix(.94,1.03,b)*mix(.965,1.02,c)*mix(.975,1.02,f);
 float fl=0.;for(int j=0;j<2;j++){vec2 g=vec2(q.x*(j==0?1.15:.8)+w*.12,q.y*(j==0?.17:.11)+float(j)*5.),i=floor(g);float n=h1(i+float(j)*31.),l=h1(i+9.7);vec2 u=fract(g)-vec2(.5,.35+.3*l);fl+=step(.86,n)*smoothstep(.42,.10,abs(u.x))*smoothstep(.30,.12,abs(u.y))*(.4+.6*l);}k*=1.-min(fl,1.)*.10;float st=smoothstep(.62,.80,fb(vec2(x*.045+9.,q.y*.0011+4.)));k=mix(k,k*vec3(.90,.83,.73),st*.75);return k;}
vec3 ply(vec2 p,float h){float t=-h/2.35;if(t<.06)return birch(p);float fw=clamp(length(vec2(dFdx(t),dFdy(t))),.001,1.);float i=floor(t),f=fract(t);float odd=mod(i,2.);vec3 a=vec3(.80,.60,.37)*(.92+.14*vn(p*vec2(.9,.05))),b=vec3(.55,.35,.18)*(.80+.42*vn(p*1.7));vec3 c=mix(a,b,odd);c=mix(c,vec3(.68,.48,.28),smoothstep(.35,1.,fw)*.7);float ln=min(f,1.-f);c=mix(vec3(.20,.10,.045),c,smoothstep(.0,.10+fw*.7,ln));return c;}
vec3 shade(vec2 p){float mt;float h=H(p,mt);
 float o=rb(p-uR*.5,uR*.5-3.,30.);vec2 e=vec2(.6,0.);vec3 n=normalize(vec3(Ho(p-e.xy)-Ho(p+e.xy),Ho(p-e.yx)-Ho(p+e.yx),1.2));
 vec4 tx=texture2D(uX,p/uR);vec2 te=vec2(1./uR.x,1./uR.y);vec2 tg=vec2(texture2D(uX,p/uR+vec2(te.x,0.)).r-texture2D(uX,p/uR-vec2(te.x,0.)).r,texture2D(uX,p/uR+vec2(0.,te.y)).r-texture2D(uX,p/uR-vec2(0.,te.y)).r);if(mt<.5||mt>1.5)n=normalize(n+vec3(tg*.8,0.));
 vec3 c;float gs=26.,sp=.16;
 if(mt<.5){c=ply(p,h);c=mix(c,vec3(.030,.012,.005),tx.r*.97);float bk=smoothstep(3.,0.,abs(slot(p)))*0.;}
 else if(mt<1.5){c=vec3(.028,.022,.022);gs=140.;sp=.5;}
 else if(mt<2.5){vec2 q=p-uP.xy;float a=fb(vec2(q.x*.02+3.,q.y*.10+fb(q*.02)*2.)),b=vn(vec2(q.x*.05,q.y*1.3));c=mix(vec3(.115,.055,.028),vec3(.27,.145,.075),smoothstep(.25,.75,a))*mix(.82,1.1,b);c=mix(c,vec3(.85,.66,.40),tx.g*.9);gs=48.;sp=.30;}
 else if(mt<4.5){vec4 B=mt<3.5?uA:uB;vec2 q=p-B.xy;float a=fb(vec2(q.x*.11+fb(q*.03)*2.,q.y*.012+5.)),b=vn(vec2(q.x*1.4,q.y*.05));c=(mt<3.5?mix(vec3(.42,.035,.016),vec3(.72,.10,.040),a):mix(vec3(.010,.15,.145),vec3(.025,.33,.30),a))*mix(.84,1.08,b);c=mix(c,vec3(.95,.88,.74),tx.g*.94);gs=70.;sp=.42;}
 else{c=vec3(.72,.47,.17)*(.8+.3*vn(p*vec2(3.,.6)));gs=60.;sp=.9;}
 /* light from the upper left, soft shadow, and dirt-dark corners */
 vec3 L=normalize(vec3(-.52,-.72,.86));float sh=1.;{float jt=h1(gl_FragCoord.xy)*.8;for(int i=1;i<=18;i++){float t=(float(i)-.5+jt)*1.35;float hh=Ho(p+L.xy*t);float r=h+L.z*t*1.02;sh=min(sh,1.-clamp((hh-r)*1.6/(1.+t*.16),0.,1.));}}
 float ao=0.;{float ja=h1(gl_FragCoord.yx+3.)*6.283;for(int i=0;i<12;i++){float a=float(i)*2.399+ja,r=1.8+float(i)*1.15;ao+=clamp((Ho(p+vec2(cos(a),sin(a))*r)-h)/r,0.,1.1);}ao=clamp(1.-ao/12.*1.25,.12,1.);}
 float nl=max(dot(n,L),0.);vec3 v=vec3(0.,0.,1.),hf=normalize(L+v);float s=pow(max(dot(n,hf),0.),gs)*sp*sh;float vg=1.-.20*length((p-uR*vec2(.36,.30))/uR.yy);
 vec3 lt=vec3(1.30,1.20,1.04)*nl*sh*vg+vec3(.40,.44,.50)*ao*(.72+.28*n.z)+vec3(.20,.12,.06)*max(-n.y,0.)*0.;vec3 col=c*lt+s*vec3(1.,.95,.86);
 if(mt>.5&&mt<1.5){/* glass picks up a window */float w=smoothstep(.0,.10,sin((p.x*.9+p.y*1.0-uBz.x*.9-uBz.y)*.0105+.55)-.80);col=c+vec3(.035,.040,.048)*w+vec3(.018)*(1.-smoothstep(0.,uBz.w,p.y-uBz.y));vec2 q=p-vec2(uBz.x+(uL>.5?uBz.z*.5:30.),uL>.5?uBz.y+uBz.w-15.:uBz.y+uBz.w-20.);float r=length(q);col+=vec3(1.,.10,.04)*(smoothstep(2.9,2.1,r)*.95+exp(-r*.42)*.20)+vec3(1.,.7,.6)*smoothstep(1.3,.2,length(q+vec2(.7,.8)))*.8;col=mix(col,vec3(.62,.50,.34),tx.r*.85);col=mix(col,vec3(.24,.68,.62),tx.b*.9);float sd=rb(p-uSc.xy-uSc.zw*.5,uSc.zw*.5+1.6,2.);col*=smoothstep(-.5,2.4,sd)*.6+.4;}
 col=mix(col,vec3(.055,.038,.028),smoothstep(-.6,.6,o));
 col=col*(1.+col*.18)/(1.+col*.55);col=pow(max(col,0.),vec3(1./2.2));return col;}
void main(){vec2 p=vec2(gl_FragCoord.x,uR.y*uD-gl_FragCoord.y)/uD;float q=.33/uD;vec3 c=(shade(p+vec2(-q,-q*.4))+shade(p+vec2(q*.4,q))+shade(p+vec2(q*.7,-q*.8)))/3.;gl_FragColor=vec4(c+(h1(gl_FragCoord.xy+.5)-.5)/220.,1.);}`;
if(gl){gl.getExtension('OES_standard_derivatives');const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,t===gl.FRAGMENT_SHADER?'#extension GL_OES_standard_derivatives:enable\n'+s:s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};const q=gl.createProgram();gl.attachShader(q,mk(gl.VERTEX_SHADER,VS));gl.attachShader(q,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(q);if(gl.getProgramParameter(q,gl.LINK_STATUS)){pr=q;gl.useProgram(q);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(q,0,'p');const l=gl.getAttribLocation(q,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const k of['uR','uD','uL','uBz','uSc','uA','uB','uP','uPr','uT','uX'])U[k]=gl.getUniformLocation(q,k);tex=gl.createTexture()}}
if(!pr)document.documentElement.classList.add('flat');else document.documentElement.classList.add('lit');
const rc=i=>{const r=$(i).getBoundingClientRect();return[r.left,r.top,r.width,r.height]};
function words(w,h){const s=2,c=document.createElement('canvas');c.width=w*s;c.height=h*s;const x=c.getContext('2d');x.scale(s,s);x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';x.textAlign='center';x.textBaseline='middle';const F=getComputedStyle(document.documentElement).getPropertyValue('--f'),t=(k,X,Y,z,c,wt=800,it='')=>{x.fillStyle=c;x.font=it+' '+wt+' '+z+'px '+F;x.fillText(k,X,Y)};
 for(const i of['home','snd','S']){const[a,b,q,r]=rc(i);t($(i).textContent,a+q/2,b+r/2+1,15,'#f00',800)}
 {const[a,b,q,r]=G.bz,y=b+r-(land?13:19);if(!land){x.textAlign='left';x.font='800 17px '+F;const w1=x.measureText('Baltic ').width;x.font='italic 800 17px '+F;const w2=x.measureText('Pocket').width,X=a+q/2-(w1+w2)/2;x.font='800 17px '+F;x.fillStyle='#f00';x.fillText('Baltic ',X,y);x.font='italic 800 17px '+F;x.fillStyle='#00f';x.fillText('Pocket',X+w1,y);x.textAlign='center'}}
 {const p=G.p,s=p[2];x.fillStyle='#0f0';for(const[a,b,r]of[[-1,0,0],[1,0,Math.PI],[0,-1,Math.PI/2],[0,1,-Math.PI/2]]){x.save();x.translate(p[0]+a*s*.355,p[1]+b*s*.355);x.rotate(r);x.beginPath();x.moveTo(-s*.045,0);x.lineTo(s*.03,-s*.05);x.lineTo(s*.03,s*.05);x.fill();x.restore()}}
 t('Jump',G.a[0],G.a[1]+1,G.a[2]*.42,'#0f0');t('Throw',G.b[0],G.b[1]+1,G.b[2]*.42,'#0f0');
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
function paint(b){if(!pr)return;gl.uniform4f(U.uPr,st.a,st.b,st.x,st.y);if(b){gl.enable(gl.SCISSOR_TEST);gl.scissor(b[0]*d|0,(innerHeight-b[1]-b[3])*d|0,b[2]*d|0,b[3]*d|0)}else gl.disable(gl.SCISSOR_TEST);gl.drawArrays(gl.TRIANGLES,0,3)}
function lay(){land=innerWidth>innerHeight?1:0;const D=window.devicePixelRatio||1,w=innerWidth,h=innerHeight;d=Math.min(D,2);
 const side=land?Math.min(190,w*.225):0,aw=land?w-side*2-60:w-58,ah=land?h-62:Math.min(h*.50,h-330)-52,k=Math.max(1,Math.floor(Math.min(aw/160,ah/144)*D))/D,L=$('lcd');L.style.width=160*k+'px';L.style.height=144*k+'px';
 const gr=$('grid');if(k*D>=4){gr.style.display='block';gr.style.backgroundSize=k+'px '+k+'px';const p=1/D;gr.style.backgroundImage=`linear-gradient(to left,rgba(20,24,40,.12) ${p}px,transparent ${p}px),linear-gradient(to top,rgba(20,24,40,.12) ${p}px,transparent ${p}px)`}else gr.style.display='none';
 if(!pr)return;const q=(i,z)=>{const r=rc(i);return[r[0]+r[2]/2,r[1]+r[3]/2,r[2]/2*(z||1)]};G={bz:rc('bez'),sc:rc('lcd'),a:q('A'),b:q('B'),p:(()=>{const r=rc('pad');return[r[0]+r[2]/2,r[1]+r[3]/2,r[2]*.92]})()};
 cv.width=w*d;cv.height=h*d;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(U.uR,w,h);gl.uniform1f(U.uD,d);gl.uniform1f(U.uL,land);gl.uniform4fv(U.uBz,G.bz);gl.uniform4fv(U.uSc,G.sc);gl.uniform4f(U.uA,...G.a,0);gl.uniform4f(U.uB,...G.b,0);gl.uniform4f(U.uP,...G.p,0);gl.uniform4fv(U.uT,[...rc('home'),...rc('snd'),...rc('S')]);words(w,h);paint()}
let q=0;addEventListener('resize',()=>{clearTimeout(q);q=setTimeout(lay,60)});lay();
new MutationObserver(()=>{if(pr){words(innerWidth,innerHeight);const r=rc('snd');paint([r[0]-6,r[1]-6,r[2]+12,r[3]+12])}}).observe($('snd'),{childList:true,characterData:true,subtree:true});
return{lay,press(t){if(!pr)return;const x=t.r-t.l,y=t.d-t.u;const R=c=>[c[0]-c[2]-16,c[1]-c[2]-16,c[2]*2+38,c[2]*2+38];if(st.a!==t.a){st.a=t.a;paint(R(G.a))}if(st.b!==t.b){st.b=t.b;paint(R(G.b))}if(st.x!==x||st.y!==y){st.x=x;st.y=y;const z=G.p[2]*.62;paint([G.p[0]-z,G.p[1]-z,z*2,z*2])}}}})();
