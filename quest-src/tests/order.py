exec(open('/tmp/car.py').read())
b=Bot(w=390,h=760,scale=.8,q=1);k=0
def snap():
    global k; b.ev("__g.render()");b.shot(f'/tmp/v{k}.png');k+=1
b.ev("__g.build(21,0,true)");b.g.wait_for_timeout(900)
b.ev("__g.sim(120)");snap();b.ev("__g.sim(330)");snap()
b.ev("__g.sim(400)")
print(b.st())
b.ev("""window.tap=n=>{const s=__g.S,a=s.acts.find(a=>a.name===n&&a.on);if(!a)return 'none '+n;const f=__g.F;f.pos.copy(a.p);f.v.set(0,0,0);__g.sim(3);if(a.if&&!a.if())return 'blocked '+n;a.f();__g.sim(20);return 'ok '+n}""")
for n in ('Read','Unlock','Look in','Lift the tin','Unlock'): print(b.ev(f"tap('{n}')"))
b.ev("__g.sim(120)")
b.ev("(()=>{const s=__g.S,f=__g.F;f.pos.copy(s.D.p);f.pos.x+=1.6;f.pos.z+=1.3;f.v.set(0,0,0);f.st='ground'})()");b.ev("__g.sim(10)");snap()
print(b.ev("""(()=>{const s=__g.S,f=__g.F,o=[];for(let i=0;i<900&&!s.E.busy&&!s.E.load;i++){const D=s.D.p,M=s.M;let a=M.x-D.x,c=M.z-D.z,m=Math.hypot(a,c);a/=m;c/=m;const gx=D.x-a*1.5-f.pos.x,gz=D.z-c*1.5-f.pos.z,g=Math.hypot(gx,gz);let wx,wz;if(g<.7){wx=a;wz=c}else{wx=gx/g;wz=gz/g;const dx=D.x-f.pos.x,dz=D.z-f.pos.z,q=Math.hypot(dx,dz);if(q<1.9&&(dx*wx+dz*wz)>0){wx=-dz/q*Math.sign(-dz*gx+dx*gz||1);wz=dx/q*Math.sign(-dz*gx+dx*gz||1)}}const y=__g.cam0.yaw,sn=Math.sin(y),cs=Math.cos(y);__g.bot.my=sn*wx+cs*wz;__g.bot.mx=-cs*wx+sn*wz;__g.sim(1);if(i%120==0)o.push([D.x.toFixed(1),D.z.toFixed(1)])}__g.bot.mx=__g.bot.my=0;return JSON.stringify([s.E,o,[s.M.x,s.M.z]])})()"""))
b.ev("__g.sim(200)");snap();b.ev("__g.sim(160)")
for n in ('Strap it down','Strap it down','Choke','Turn key'): print(b.ev(f"tap('{n}')"))
b.ev("__g.sim(60)");snap()
print(b.ev("""(()=>{const s=__g.S,o=[];for(let j=0;j<3;j++){for(let i=0;i<400&&(Math.abs(s.E.nd)>.3||s.E.ct>0);i++)__g.sim(1);o.push(tap('Crank'),s.E.n)}o.push(tap('Choke'),s.E.done);return o.join()})()"""))
b.ev("__g.sim(80)");snap();b.ev("__g.sim(200)");snap()
print(b.st(),b.E[:4]);b.close()
