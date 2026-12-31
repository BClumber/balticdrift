import sys
exec(open('/tmp/car.py').read())
b=Bot(w=560,h=420,scale=1,q=1);k=0
def snap(t=''):
    global k; b.ev("__g.render()");b.shot(f'/tmp/w{k}.png');k+=1
def tp(x,y,z,yaw=1.57):
    b.ev(f"(()=>{{const f=__g.F;f.pos.set({x},{y},{z});f.v.set(0,0,0);f.st='ground';f.yaw={yaw};__g.sim(50)}})()")
