exec(open('/home/claude/quest/t.py').read())
import sys
b=Bot(w=560,h=420,scale=1,q=1);k=0
def err():
    if b.E: print('ERR',b.E[:3]);b.E.clear()
def sh(e,a,f=50):
    global k
    b.ev(f"cm({e},{a},{f})");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
def cam():
    global k
    b.ev("__g.sim(90)");b.ev("__g.render();__g.render()");b.g.screenshot(path=f'/tmp/w{k}.png');k+=1
b.ev("""window.cm=(e,a,f=50)=>{const C=__g.cam0;C.p.set(...e);C.a.set(...a);C.fov=f;C.shake=0;__g.G.focus=Math.hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2]);__g.render();__g.render()};0""")
