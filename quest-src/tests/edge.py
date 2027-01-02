import sys
exec(open('edge_lib.py').read())
b=mk(scale=.5);b.ev(BJ);b.ev("window.END8=0")
for d in range(int(sys.argv[2])):
    for c,cps,dr,cz,en,ST in ((26,(2,3,4),-1,40,-83.4,E8),(27,(2,3),1,-29.6,60,M8)):
        if str(c) not in sys.argv[1]: continue
        for cp in cps:
            b.ev(f"window.END8={int(c==26)};__g.bot.act=__g.bot.jump=0;__g.U.time.value+={d}*.77+{cp}*.3");b.g.wait_for_timeout(1500);bld(b,c,cp);print(c,cp,b.ev(f"run8(70,{dr},{cz},{en},{ST})"),b.E[:2],flush=True)
b.close()
