import sys,json;sys.path.insert(0,'.')
from t import *
ch=int(sys.argv[1]);cp=int(sys.argv[2]);n=int(sys.argv[3]);o=sys.argv[4] if len(sys.argv)>4 else '{}'
b=Gm(w=320,h=180,scale=.5);b.ev(open('hum.js').read()+";0")
import os
b.ev("window.skip=%s"%os.environ.get("SKIP","0"))
r=b.ev(f"many(R{ch},{ch},{cp},{n},1,{o})")
print('ok %d/%d deaths %d avg %.0fs'%(r['ok'],r['n'],r['deaths'],r['t']));print({k:tuple(v) for k,v in r['L'].items()})
for x in r['nb']: print('  ',x)
for x in r['bad']: print(x['why'],x.get('at'),x.get('best'),x['dl'],'\n    '+'\n    '.join(x['tr'][-14:]))
for x in r['out']: print(x)
print(b.E[:3]);b.close()
