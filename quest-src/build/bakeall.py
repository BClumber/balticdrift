import sys,pickle,json,bake as BK
from bake import *
BK.BAKING=True
which,spp=sys.argv[1],int(sys.argv[2])
if which=='clock':
    zs=pickle.load(open('clock.pkl','rb'));exec(open('clights.py').read());o=setup(zs,*CL_ENV,**CL)
elif which=='attic':
    zs=pickle.load(open('attic.pkl','rb'));o=setup(zs,(.62,.80,1),2.6,sun=((-.62,-.70,-.18),(1,.74,.46),14.,.012))
else:
    zs=pickle.load(open('shop.pkl','rb'));p=json.load(open('shop.json'))['pts']['lamps'];o=setup(zs,(.62,.80,1),1.2,**shop_lights(p))
for z in zs:
    if which in('clock','attic','shop',z.name): finish(BK.bake(o[z.name],z.size,spp,''),labels(z),z.name)
