import extras as X,json,hashlib,pickle,numpy as np
import shop
old=pickle.load(open('shop.pkl','rb'));J=json.load(open('shop.json'))
for a,b in zip(old,(shop.room,shop.rack,shop.bench)):
    same=all(np.allclose(np.concatenate(a.m[m]['p']),np.concatenate(b.m[m]['p'])) for m in a.m if a.m[m]['k']==b.m[m]['k']) and all(a.m[m]['k']==b.m[m]['k'] for m in a.m)
    e=X.extras(b);J['col'][b.name]=[c for c in J['col'][b.name] if not c.get('x')]+(e if b.name!='room' else [c for c in e if c['c'][1]-max(c['h'])<9]);print(b.name,'same geometry' if same else 'CHANGED','extra bodies',len(e))
json.dump(J,open('shop.json','w'),separators=(',',':'))
