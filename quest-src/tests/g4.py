exec(open('car.py').read())
b=Bot(w=320,h=640,scale=.6,q=1);b.ev(PIL+";0");b.ev(open('rf.js').read())
b.ev("__g.build(2,0)");b.ev("__g.sim(30)")
for k in range(4):
    r=b.ev("pilot(12)");print(r,flush=True)
    if json.loads(r)[1] is None or json.loads(r)[1]['done']: break
b.ev("while(__g.s.mode!='play')__g.sim(5);0") if 0 else None
print(b.ev("rf(120)"),b.E[:3],flush=True);b.close()
