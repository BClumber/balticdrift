import sys,pickle,numpy as np,bake,copy,math
from bake import *
w=sys.argv[1]
AT=dict(sun=((-.62,-.70,-.18),(1,.74,.46),12.,.012),env=(.62,.80,1),k=2.2)
import json
if w=='attic':
    zs=pickle.load(open('attic.pkl','rb'));setup(zs,AT['env'],AT['k'],sun=AT['sun']);import attic as A
    for k,s in enumerate((20,330)): shot((A.cx(s),A.surf(s,0)+7,-s),(A.cx(s+40),A.surf(s+40,0)+3,-s-40),'/tmp/l_%d.png'%k,66,800,450,20)
if w=='clock':
    zs=pickle.load(open('clock.pkl','rb'));exec(open('clights.py').read());setup(zs,*CL_ENV,**CL)
    for k,(e,a) in enumerate((((2,8,18),(0,9,-4)),((-3,62,16),(0,64,-4)))): shot(e,a,'/tmp/l_%d.png'%k,66,800,450,20)
if w=='dyn':
    import dyn;D={z.name:z for z in dyn.D};out=[];import lib
    def put(n,t,R=np.eye(3),s=1):
        z=copy.deepcopy(D[n])
        for g in z.m.values():
            g['p']=[s*p@R.T+np.array(t) for p in g['p']];g['n']=[p@R.T for p in g['n']];g['l']=np.zeros((sum(len(p) for p in g['p']),2))
        z.name=n+str(len(out));out.append(z)
    H=lambda x,z:[put('pelvis',(x,.93,z)),put('belly',(x,1.02,z)),put('chest',(x,1.22,z)),put('head',(x,1.57,z)),put('bag',(x+.20-.4,.93,z)),*[put(a,(x+s*.205,1.42+b,z),lib.rot(0,0,s*.12)) for s in(-1,1) for a,b in(('uarm',0),('farm',-.30),('hand',-.56))],*[put(a,(x+s*.085,b,z)) for s in(-1,1) for a,b in(('thigh',.90),('shin',.47),('foot',.09))]]
    H(0,0);put('car',(3.2,0,0),lib.rot(.6));[put('wheel',np.array([3.2,0,0])+lib.rot(.6)@np.array([a*1.12,.5,b]),lib.rot(.6)@lib.rot(0 if a>0 else math.pi)) for a in(-1,1) for b in(-1.5,1.45)]
    put('ski',(-2.4,0,0),lib.rot(-.6));put('snowb',(-1.2,1,-1),lib.rot(0,1.4));put('surfb',(1.1,1.3,-1.4),lib.rot(0,1.45));put('beetle',(.1,0,2.0),lib.rot(.7));put('key',(.1,.75,1.8));put('gearA',(6,2,-4));put('keystone',(-1.6,.4,1.6));put('cog',(-1.0,.3,2.2));put('treasure',(-3.8,1.5,-3));put('sling',(1.4,.3,1.9))
    setup(out,(.7,.8,1),.8,sun=((-.5,-.7,-.5),(1,.85,.65),4,.05));shot((1.2,2.6,6.4),(.5,.95,0),'/tmp/l_0.png',50,1000,560,40);shot((.55,1.65,1.4),(0,1.35,0),'/tmp/l_1.png',50,1000,560,40)
