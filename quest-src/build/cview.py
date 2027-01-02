import pickle,json,sys,time
import bake as BK
from bake import *
zs=pickle.load(open('scrap.pkl','rb'));L=json.load(open('scrap.json'))['lamps'];setup(zs,(.42,.58,1),.30,areas=[((x,y-.1,z),(0,-1,.0001),22,4.6,(1,.93,.80),13500) for x,y,z in L]+[((-103,14,0),(1,-.25,.0001),9,22,(.62,.78,1),5200),((207,5,5),(-1,-.1,.0001),8,5,(1,.62,.30),420)])
V=dict(top=((-20,44,34),(-20,0,-2)),a=((-98,5,0),(-60,1,0)),b=((-30,7,-8),(20,0,2)),c=((48,4,0),(90,0,0)),d=((156,5,-3),(196,1,6)))
for k in (sys.argv[1:] or V): shot(*V[k],'/tmp/s_%s.png'%k,64,560,420,10,0)
