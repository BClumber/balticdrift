import pickle,json,sys
from bake import *
zs=pickle.load(open('wing.pkl','rb'));L=json.load(open('wing.json'))['lamps']
AR=[((x,55.9,z),(0,-1,0.0001),24,5,(1,.965,.91),9500) for x,y,z in L]
o=setup(zs,(.62,.75,1),.12,areas=AR)
if __name__=='__main__':
    import sys
    [shot(*v) for k,v in dict(a=((-58,40,14),(14,14,-20),'/tmp/wa.png',70,900,520,14),b=((14,30,16),(-60,18,46),'/tmp/wb.png',74,900,520,14),c=((40,34,4),(72,14,30),'/tmp/wc.png',70,900,520,14),d=((52,30,-2),(84,8,-40),'/tmp/wd.png',74,900,520,14)).items() if k in sys.argv[1]]
