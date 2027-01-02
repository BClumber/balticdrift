import sys,pickle,json,bake as BK
from bake import *
BK.BAKING=True
which,spp=sys.argv[1],int(sys.argv[2])
if which=='clock':
    zs=pickle.load(open('clock.pkl','rb'));exec(open('clights.py').read());o=setup(zs,*CL_ENV,**CL)
elif which=='wing':
    zs=pickle.load(open('wing.pkl','rb'));L=json.load(open('wing.json'))['lamps'];o=setup(zs,(.62,.75,1),.4,areas=[((x,55.9,z),(0,-1,.0001),24,5,(1,.965,.91),9500) for x,y,z in L])
elif which=='mill':
    zs=pickle.load(open('mill.pkl','rb'));L=json.load(open('mill.json'))['lamps'];o=setup(zs,(.62,.75,1),.4,areas=[((x,51.9,z),(0,-1,.0001),24,5,(1,.965,.91),8600) for x,y,z in L]+[((48+s*27,24,28),(-s,-.1,.0001),2.6,19,(1,.98,.95),2600) for s in(-1,1)])
elif which=='saws':
    zs=pickle.load(open('saws.pkl','rb'));L=json.load(open('saws.json'))['lamps'];o=setup(zs,(.62,.75,1),.35,areas=[((x,y-.1,z),(0,-1,.0001),24,5,(1,.965,.91),15000) for x,y,z in L])
elif which=='assy':
    zs=pickle.load(open('assy.pkl','rb'));L=json.load(open('assy.json'))['lamps'];o=setup(zs,(.62,.75,1),.35,areas=[((x,y-.1,z),(0,-1,.0001),24,5,(1,.955,.89),14500) for x,y,z in L])
elif which=='scrap':
    zs=pickle.load(open('scrap.pkl','rb'));L=json.load(open('scrap.json'))['lamps'];o=setup(zs,(.42,.58,1),.30,areas=[((x,y-.1,z),(0,-1,.0001),22,4.6,(1,.93,.80),13500) for x,y,z in L]+[((-103,14,0),(1,-.25,.0001),9,22,(.62,.78,1),5200),((207,5,5),(-1,-.1,.0001),8,5,(1,.62,.30),420)])
elif which=='yard':
    zs=pickle.load(open('yard.pkl','rb'));o=setup(zs,(.50,.70,1),1.5,sun=((.62,-.50,.36),(1,.80,.56),7.5,.012))
elif which=='duct':
    zs=pickle.load(open('duct.pkl','rb'));L=json.load(open('duct.json'))['lamps'];o=setup(zs,(.62,.78,1),2.4,sun=((-.66,-.66,-.16),(1,.80,.55),15.,.012),areas=[((x,y,z),(0,-1,.0001),4,8,(1,.93,.82),2600) for x,y,z in L])
elif which=='attic':
    zs=pickle.load(open('attic.pkl','rb'));o=setup(zs,(.62,.80,1),2.6,sun=((-.62,-.70,-.18),(1,.74,.46),14.,.012))
else:
    zs=pickle.load(open('shop.pkl','rb'));p=json.load(open('shop.json'))['pts']['lamps'];o=setup(zs,(.62,.80,1),1.2,**shop_lights(p))
for z in zs:
    if which in('clock','attic','duct','yard','saws','assy','scrap','wing','mill','shop',z.name): finish(BK.bake(o[z.name],z.size,spp,''),labels(z),z.name)
