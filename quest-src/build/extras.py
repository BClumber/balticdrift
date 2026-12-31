# Finds everything drawn but not solid, and gives it a body. Geometry itself is untouched (same random sequence, so the baked light still fits).
import numpy as np,math,json,lib,props,hashlib,pickle
REC=[];mute=[0]
B0,L0,P0,C0,J0=lib.box,lib.lathe,lib.prism,props.chips,props.jar
def rec(c,s,R,cyl=0): 
    if not mute[0] and lib.Z is not None: REC.append((lib.Z.name,np.asarray(c,float),np.asarray(s,float),np.asarray(R,float).reshape(3,3),cyl))
def box(mat,c,size,R=lib.I3,*a,**k):
    r=B0(mat,c,size,R,*a,**k)
    if not k.get('solid',True) and mat not in('emis',): rec(c,size,R)
    return r
def lathe(mat,c,prof,n=24,R=lib.I3,*a,**k):
    r=L0(mat,c,prof,n,R,*a,**k)
    if not k.get('solid') and mat!='emis':
        p=np.array(prof,float);rm=p[:,0].max();y0,y1=p[:,1].min(),p[:,1].max();rec(np.asarray(c,float)+np.asarray(R)@np.array([0,(y0+y1)/2,0]),(rm*2,max(y1-y0,.02),rm*2),R,1)
    return r
def prism(mat,c,poly,d,R=lib.I3,*a,**k):
    r=P0(mat,c,poly,d,R,*a,**k);p=np.array(poly,float);lo,hi=p.min(0),p.max(0);m=(lo+hi)/2;rec(np.asarray(c,float)+np.asarray(R)@np.array([m[0],m[1],0]),(hi[0]-lo[0],hi[1]-lo[1],d),R);return r
def jar(*a,**k): 
    mute[0]+=1;J0(*a,**k);mute[0]-=1
lib.box,lib.lathe,lib.prism=box,lathe,prism
for n,f in(('box',box),('lathe',lathe),('prism',prism),('jar',jar)): setattr(props,n,f)
def inside(cols,p):
    m=np.zeros(len(p),bool)
    for c in cols: q=(p-c[0])@c[1];m|=(np.abs(q)<=c[2]+.03).all(1)
    return m
def extras(z):
    cols=[(np.array(c['c']),np.array(c['r']).reshape(3,3),np.array(c['h'])) for c in z.col];out=[]
    g=np.stack(np.meshgrid(*[np.linspace(-.92,.92,5)]*3),-1).reshape(-1,3)
    for n,c,s,R,cy in REC:
        if n!=z.name: continue
        d=np.sort(s)
        if d[1]<.22 or d[2]<.4 or d[0]<.05 or (d[0]<.14 and d[1]<.7): continue
        h=s/2*(np.array([.86,1,.86]) if cy else 1);p=(g*h)@R.T+c
        if inside(cols,p).mean()>.8: continue
        q=dict(c=[round(float(v),3) for v in c],h=[round(float(v),3) for v in h],r=[round(float(v),5) for v in R.reshape(-1)],g=0,x=1);out.append(q);cols.append((np.array(c),R,h))
    return out
