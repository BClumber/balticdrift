import sys,json
from playwright.sync_api import sync_playwright as PW
JS="window.__hold=1;"
class Gm:
    def __init__(s,w=960,h=540,scale=1,q=1):
        s.p=PW().start();s.b=s.p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);s.g=s.b.new_page(viewport={'width':w,'height':h},device_scale_factor=scale);s.E=[]
        s.g.on('pageerror',lambda e:s.E.append('PE '+str(e)+' '+str(e.stack)[:400]));s.g.on('console',lambda m:s.E.append(m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'fallback' not in m.text else None);s.g.add_init_script(JS);s.g.goto('http://localhost:8098/index.html?q=%d'%q);s.g.wait_for_function("window.__g && document.getElementById('load').hidden",timeout=120000)
    def ev(s,x): return s.g.evaluate(x)
    def shot(s,f): s.ev("__g.render()");s.g.screenshot(path=f)
    def st(s): return s.ev("__g.s")
    def close(s): s.b.close();s.p.stop()
import math
class Bot(Gm):
    def __init__(s,**k):
        super().__init__(**k);s.ev("document.getElementById('title').classList.remove('on');document.body.classList.remove('menu');document.getElementById('black').style.opacity=0")
        s.ev("""window.B={
 aim(x,z,k=1){const F=__g.F,c=__g.cam0,dx=x-F.pos.x,dz=z-F.pos.z,L=Math.hypot(dx,dz)||1,a=Math.atan2(dx,dz)-c.yaw;__g.bot.mx=-Math.sin(a)*k;__g.bot.my=Math.cos(a)*k;return L},
 go(x,z,tol=.5,max=10){let t=0;while(t<max*60){if(B.aim(x,z)<tol){__g.bot.mx=__g.bot.my=0;return 'ok'}__g.sim(1);t++;if(__g.F.st=='dead')return 'DEAD';if(__g.film())return 'film'}__g.bot.mx=__g.bot.my=0;return 'TIMEOUT '+JSON.stringify(__g.s)},
 leap(ex,ez,x,z,max=6){let t=0,j=0;const F=__g.F;const d0=Math.sign((ex-F.pos.x)*(x-ex)+(ez-F.pos.z)*(z-ez));while(t<max*60){B.aim(x,z);const past=((F.pos.x-ex)*(x-ex)+(F.pos.z-ez)*(z-ez))>=0;if(!j&&past){__g.bot.jump=1;__g.bot.held=1;j=1}__g.sim(1);t++;if(F.st=='dead')return 'DEAD';if(j&&t>2&&(F.st=='ground'||F.st=='hang'||F.st=='rope')&&!(__g.bot.jump)){if(F.t<.03&&F.st=='ground'&&j++<4)continue;__g.bot.mx=__g.bot.my=0;__g.bot.held=0;return F.st}}return 'TIMEOUT'},
 climb(max=8,stopY=1e9){let t=0;const F=__g.F;while(t<max*60){__g.bot.mx=0;__g.bot.my=1;__g.sim(1);t++;if(F.st=='ground'){__g.bot.my=0;__g.sim(5);return 'ground'}if(F.st=='dead')return 'DEAD';if(F.st=='hang'&&F.pos.y>stopY)break}__g.bot.my=0;return F.st},
 side(dx,sec){__g.bot.mx=dx;__g.sim(sec*60);__g.bot.mx=0;return __g.F.st},
 dirjump(mx,my){__g.bot.mx=mx;__g.bot.my=my;__g.bot.jump=1;__g.sim(45);__g.bot.mx=__g.bot.my=0;return __g.F.st+' '+__g.F.pos.toArray().map(v=>v.toFixed(1))}};__g.bot.on=1""")
    def do(s,x):
        r=s.ev(x);p=s.st();print(x[:60].ljust(60),r,p['st'],p['p'],'cp',p['cp'],s.E[:2] if s.E else '',flush=True);return r
_do=Bot.do
def do2(s,x):
    r=_do(s,x)
    if isinstance(r,str) and (r.startswith('TIMEOUT') or r=='DEAD'): s.shot('/tmp/x.png');s.close();sys.exit('stopped')
    return r
Bot.do=do2
