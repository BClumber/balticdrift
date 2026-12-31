from props import *
import lib,pickle
ck=zone(Zone('clock',2048));H=86
WN=0xd8b898
for i in range(6): box('walnut',(-8.75+i*3.5,H/2,-6.3),(3.45,H,.8),bev=.07,col=WN,grain=1,var=.10,solid=False,lm=.9)
lib.Z.collider((0,H/2,-6.4),(21,H,1),g=0)
for s in(-1,1):
    for j in range(3): box('walnut',(s*10.9,H/2,-4.4+j*3.4),(.8,H,3.35),bev=.07,col=WN,grain=1,var=.1,solid=False,lm=.8)
    lib.Z.collider((s*10.9,H/2,-1),(.8,H,11),g=0);box('walnut',(s*10.2,H/2,4.4),(1.6,H,1.0),bev=.2,col=WN,grain=1,g=0)
box('walnut',(0,-.5,-1),(22.6,1,11),bev=.08,col=WN,grain=0,g=0);box('walnut',(0,H+.5,-1),(22.6,1,11),bev=.08,col=WN,solid=False)
for y in(20,42): box('walnut',(0,y,-5.7),(20.8,.9,.5),bev=.1,col=WN,solid=False)
def led(x,y,L,mat='brass'): 
    box('brass' if mat=='brass' else 'walnut',(x,y-.25,-5.55),(L,.5,.9),bev=.08,col=BRS if mat=='brass' else 0xffe0c0,g=1)
    for e in(-1,1): box('brass',(x+e*(L/2-.5),y-1.0,-5.8),(.35,1.2,.3),bev=.05,col=BRS,solid=False)
def shelf(x0,x1,y,z1=-1.6): 
    box('walnut',((x0+x1)/2,y-.35,(-6+z1)/2),(x1-x0,.7,z1+6),bev=.07,col=0xf0d0ac,grain=0,g=1)
    for x in(x0+.8,x1-.8): prism('brass',(x,y-1.6,-4.9),[(0,-.9),(.25,-.9),(1.9,.9),(0,.9)],.2,rot(-pi/2),col=BRS)
# up the left side
led(-6.5,3.3,5);led(-7.2,5.9,4);led(-5.6,8.4,4);shelf(-10.4,-4.2,11.2)
# across the back while the pendulum sweeps
led(-2.2,13.6,3.4);led(1.9,13.6,3.2);led(5.2,15.2,2.6);shelf(4.4,10.4,17.4)
led(8.0,20.6,4);led(6.4,23.2,4);led(8.2,25.8,4);shelf(4.6,10.4,28.6)
# the brass weight carries you up to here
shelf(-10.4,-5.0,40.6);led(-8,43.8,4);led(-6.4,46.2,3.6);shelf(-10.4,-5.6,48.8)
# gear steps go here (moving), then the last climb
shelf(5.4,10.4,57.2);led(8.2,60.2,3.6);led(5.6,62.6,3.6);led(8.0,65.0,3.6);shelf(-10.4,4.0,67.6,z1=1.6)
# the movement behind the dial
box('brass',(0,74,-5.4),(15,12,.5),bev=.1,col=BRS,solid=False)
for x in(-6.6,6.6):
    for y in(69,79): cyl('brass',(x,y,-3.6),.45,3.4,14,rot(0,pi/2),col=BRS,solid=False)
box('walnut',(0,69.0,-3.4),(4.6,2.8,2.6),bev=.12,col=0xf0d0ac);box('brass',(0,70.45,-3.4),(3.4,.16,1.9),bev=.04,col=BRS,solid=False)
chips(-9,9,.02,-5,3,26,.7);jar((8,0,-3.6),1.2,3);can((-8.4,0,-3.4),1.6,3.4,GRN);book((4.4,.5,-3.6),(3.4,1.0,2.6),R_BOOK,.3)
heap('dust',-10.4,10.4,-6,3.6,lambda x,z:-.05+.9*max(0,1-math.hypot(x+9.5,z+5)/4.5)+.7*max(0,1-math.hypot(x-9.8,z-2)/4),30,20,edge=.0)
for y,x in((30,-9.6),(52,9.4),(12,9.6),(70,-9.2)): lathe('emis',(x,y,2.6),[(0,-.42),(.3,-.33),(.42,0),(.32,.3),(.16,.52)],12,col=0xffd9a0);lathe('brass',(x,y+.45,2.6),[(.22,0),(.3,.35),(.1,.55)],12,col=BRS)
if __name__=='__main__':
    pack(ck);json.dump(dict(col=ck.col),open('clock.json','w'));pickle.dump((ck,),open('clock.pkl','wb'));export((ck,),'../game/clock.bin')
