import pickle
from bake import *
zs=pickle.load(open('yard.pkl','rb'));setup(zs,(.50,.70,1),1.5,sun=((.62,-.50,.36),(1,.80,.56),7.5,.012))
shot((-133,7,62),(-90,3,57),'/tmp/y_0.png',66,640,420,12)
shot((-60,60,90),(20,0,-10),'/tmp/y_1.png',70,640,420,12)
shot((108,8,-6),(130,6,-44),'/tmp/y_2.png',70,640,420,12)
