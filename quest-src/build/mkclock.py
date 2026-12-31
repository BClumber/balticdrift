import sys;sys.path.insert(0,'.')
import extras as X,json
import clock
J=json.load(open('clock.json'));J['col']=[c for c in J['col'] if not c.get('x')];e=X.extras(clock.ck);J['col']+=e;json.dump(J,open('clock.json','w'),separators=(',',':'));print('clock extra',len(e))