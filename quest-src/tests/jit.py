import sys
P=sys.argv[1]
import sys;t=open('/home/claude/quest/t.py').read();print(t.count('8098'));exec(t.replace('8098',P))
b=Bot(w=300,h=220,scale=1,q=0) if 0 else Bot(w=300,h=220,scale=1,q=1)
b.ev("(()=>{"+open('/tmp/jit.js').read()+";return 0})()")
for nm,a in {'rafters':"18,1,null,500,''",'new wing':"23,1,null,500,''",'express':"19,1,null,500,''"}.items():
    print(nm)
    for r in b.ev(f"jit({a})"): print('  ',r)
print(b.E[:3]);b.close()
