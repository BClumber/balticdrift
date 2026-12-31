import pickle,json,sys
from bake import *
import duct as A
zs=pickle.load(open('duct.pkl','rb'));L=A.json.load(open('duct.json'))['lamps']
setup(zs,(.62,.78,1),2.4,sun=((-.66,-.66,-.16),(1,.80,.55),15.,.012),areas=[((x,y,z),(0,-1,.0001),4,8,(1,.93,.82),2600) for x,y,z in L])
for k,s in enumerate([int(q) for q in sys.argv[1:]]): shot((A.cx(s),A.surf(s,0)+6,-s),(A.cx(s+40),A.surf(s+40,0)+3,-s-40),'/tmp/d_%d.png'%k,72,560,560,16)
