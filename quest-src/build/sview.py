import pickle,json
from bake import *
zs=pickle.load(open('saws.pkl','rb'));L=json.load(open('saws.json'))['lamps'];setup(zs,(.62,.75,1),.35,areas=[((x,y-.1,z),(0,-1,.0001),24,5,(1,.965,.91),15000) for x,y,z in L])
shot((-88,34,14),(-30,20,-16),'/tmp/z_0.png',66,560,420,8);shot((29.2,42,66),(36,36,22),'/tmp/z_1.png',60,560,420,8);shot((44,47,58),(41,46,22),'/tmp/z_2.png',62,560,420,8);shot((60,60,40),(38,56,20),'/tmp/z_3.png',62,560,420,8)
