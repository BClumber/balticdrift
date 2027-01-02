# More music: four more 'explore' and five more 'action' tunes, so the score changes every two or three chapters.
# Same players and the same five-note call as snd.py (1 2 3 5 4 of the scale), in other keys, speeds and grooves.
src=open('snd.py').read();a=src.index("for i,f in enumerate((210");b=src.index("# ---------- music:");c=src.index("# D dorian")
exec(src[:a]+src[b:c])
import sys
MODE={'dor':(0,2,3,5,7,9,10),'min':(0,2,3,5,7,8,10),'har':(0,2,3,5,7,8,11),'maj':(0,2,4,5,7,9,11),'mix':(0,2,4,5,7,9,10),'lyd':(0,2,4,6,7,9,11),'phr':(0,1,3,5,7,8,10)}
def sc(root,mode): m=MODE[mode];return lambda d:root+12*((d-1)//7)+m[(d-1)%7] # 1 is the root, 8 the octave
def chord(s,d,lo=55): # four notes on a scale degree, folded into the middle of the instrument
    n=sorted(lo+(s(d+k)-lo)%12 for k in(0,2,4));return n+[n[0]+12]
def low(s,d,lo=34): return lo+(s(d)-lo)%12
def fit(s,C,M,bar=4): # a held note a half step off the chord moves to its nearest neighbour inside it
    o=[]
    for t,d,l in M:
        c={x%12 for x in chord(s,C[int(t//bar)%len(C)])}
        if l>=1 and s(d)%12 not in c and any((s(d)-x)%12 in(1,11) for x in c): d=next((d+e for e in(-1,1,-2,2) if s(d+e)%12 in c),d)
        o.append((t,d,l))
    return o
def piece(name,bpm,beats,fn):
    global R;R=np.random.default_rng(sum(map(ord,name)));globals()['R']=R
    b=60/bpm;ln=beats*b;L=np.zeros(int((ln+5)*SR));Q=np.zeros_like(L)
    def put(x,beat,pan=0,g=1): h=R.uniform(0,.008);add(L,x,beat*b+h,g*np.sqrt(.5-.5*pan)*1.4);add(Q,x,beat*b+h,g*np.sqrt(.5+.5*pan)*1.4)
    fn(put,b);mixd(L,Q,name,ln);print(name,round(ln,1),'s',flush=True)
def lead(p,b,mel,s,o,voice,pan=.12,g=.85):
    for t,d,l in mel: p(voice(s(d),l*b*.94),o+t,pan,g)
fl=lambda m,d:flute(m,d,.85)
ma=lambda m,d:mar(m,.9)
pl=lambda m,d:pluck(m,min(2.2,d+.9),.8,.75)
sw=lambda m,d:swell([m-12,m],d,.85)

# ---- explore 2: a shop waltz in G, three to the bar
def explore2(p,b):
    s=sc(67,'mix');C=(1,5,4,1,6,7,4,1);M=fit(s,C,[(0,1,1.5),(1.5,2,.5),(2,3,1),(3,5,2),(5,4,1),(6,6,1.5),(7.5,5,.5),(8,4,1),(9,3,3),(12,3,1),(13,4,1),(14,5,1),(15,7,2),(17,5,1),(18,6,1),(19,4,1),(20,2,1),(21,1,3)],3)
    for r in range(4):
        for i,d in enumerate(C):
            o=(r*8+i)*3;c=chord(s,d);p(pluck(low(s,d,38),2.2,1,.35,.997),o,-.05,1);[p(pluck(n,1.3,.55,.6),o+1+k*.03,-.35,.7) for k,n in enumerate(c[:3])];[p(pluck(n,1.1,.45,.6),o+2+k*.03,-.3,.65) for k,n in enumerate(c[1:])]
            p(pad(c[:3],3*b,1),o,0,.4)
            if r%2: [p(mar(c[q]+12,.5),o+k,.45,.5) for k,q in((.5,2),(1.5,3),(2.5,1))]
            p(drum(72,.7,.6),o,0,.5);p(tap(.45),o+1,.25,.5);p(tap(.6),o+2,.25,.5);[p(shaker(.45),o+k+.5,.5,.45) for k in range(3)]
        lead(p,b,M,s,r*24,(pl,fl,ma,fl)[r])
# ---- explore 3: the shop after dark, slow, in A minor
def explore3(p,b):
    s=sc(69,'min');C=(1,6,3,7,4,1,2,5);M=fit(s,C,[(0,1,2),(2,2,1),(3,3,1),(4,5,3),(7,4,1),(8,3,2),(10,1,2),(12,2,4),(16,4,2),(18,5,1),(19,6,1),(20,5,2),(22,3,2),(24,2,2),(26,-1,2),(28,0,4)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d,52);p(pluck(low(s,d),3,.9,.3,.998),o,0,1);p(pad(c,4*b,1.2),o,0,.75)
            for k,q in enumerate((0,2,3,1,2,3)): p(mar(c[q]+12,.55 if k else .7),o+k*2/3,.4 if k%2 else -.4,.6)
            p(tap(.35),o+2,.3,.45);p(drum(60,1.1,.45),o,0,.5)
            if r: p(pluck(c[3],1.6,.5,.5),o+3.5,-.3,.6)
        lead(p,b,M,s,r*32,fl if r==0 else (lambda m,d:flute(m-12,d,.95)),.1,.9)
        if r: lead(p,b,[(t+.5,d+2,l) for t,d,l in M if l>=2],s,32,pl,-.35,.35)
# ---- explore 4: bright morning, F lydian, a lazy swing
def explore4(p,b):
    s=sc(65,'lyd');C=(1,2,1,5,6,2,4,5);M=fit(s,C,[(0,5,.66),(.66,6,.34),(1,8,1),(2,7,.66),(2.66,5,.34),(3,4,1),(4,5,2.66),(6.66,3,.34),(7,4,1),(8,5,.66),(8.66,4,.34),(9,3,1),(10,2,2),(12,1,3),(16,1,.66),(16.66,2,.34),(17,3,1),(18,5,1),(19,8,1),(20,9,2),(22,7,2),(24,6,1),(25,5,.66),(25.66,4,.34),(26,3,1),(27,2,1),(28,1,3.5)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d);lo=low(s,d,36);[p(pluck(m,1.2,.95,.4,.995),o+k,0,.95) for k,m in((0,lo),(1,lo+7),(2,lo+12),(3,lo+7))]
            for k in(1,3): [p(pluck(n,.6,.55,.75,.992),o+k+.02*j,-.35,.7) for j,n in enumerate(c)];p(tap(.6),o+k,.2,.55)
            for k in range(4): p(shaker(.7),o+k,.5,.5);p(shaker(.4),o+k+.66,.5,.5)
            if r: [p(mar(c[q]+12,.5),o+k,.4,.55) for k,q in((.66,1),(1.66,2),(2.66,3),(3.66,2))]
            p(drum(80,.5,.5),o,0,.5);p(drum(80,.5,.35),o+2.66,0,.45)
        lead(p,b,M,s,r*32,ma if r==0 else (lambda m,d:flute(m+(12 if m<70 else 0),d,.75)))
# ---- explore 5: the new wing, cool and tidy, little wheels inside wheels
def explore5(p,b):
    s=sc(64,'dor');C=(1,1,4,4,7,7,5,1);M=fit(s,C,[(0,1,3),(3,2,1),(4,3,3),(7,5,1),(8,4,4),(12,2,3),(16,5,3),(19,7,1),(20,6,3),(23,4,1),(24,5,2),(26,3,2),(28,1,4)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d)
            for k in range(16):
                if k%5 in(0,2,3): p(mar(c[(k*3+i)%4]+12,.5),o+k*.25,-.45,.6)
                if r and k%3==0: p(mar(c[(k+i)%4],.55),o+k*.25,.45,.6)
            p(pluck(low(s,d),2.2,1,.35,.997),o,0,1);p(pluck(low(s,d)+12,1,.6,.4),o+2.5,0,.8);p(swell(c[:3],4*b*.97,.7),o,0,.5);p(drum(88,.4,.5),o,.1,.5);p(tap(.5),o+1.5,.2,.5);p(tap(.5),o+3,.2,.5)
        lead(p,b,M,s,r*32,(lambda m,d:flute(m+12,d,.7)) if r==0 else sw,.1,.8)

def kit(p,o,hits,lo=68,hi=104,g=1): [p(drum(lo if h else hi,.6,v*g),o+k,0 if h else .18,1) for k,h,v in hits]
# ---- action 2: a gallop in G minor, triplets all the way
def action2(p,b):
    s=sc(67,'min');C=(1,7,6,5,1,3,4,5);T3=1/3;M=fit(s,C,[(0,1,1),(1,2,T3*2),(1+T3*2,3,T3),(2,5,1.3),(3+T3,4,T3*2),(4,3,1),(5,4,1),(6,2,2),(8,3,1),(9,4,T3*2),(9+T3*2,5,T3),(10,8,1.3),(11+T3,7,T3*2),(12,5,3.5),(16,8,1),(17,7,1),(18,6,1),(19,5,1),(20,7,2),(22,5,2),(24,4,1),(25,5,1),(26,6,1),(27,4,1),(28,5,3.5)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d);lo=low(s,d)
            for k in range(12): p(pluck(lo+12+(7 if k%3==2 else 0),.5,1 if k%3==0 else .5,.7,.990),o+k*T3,-.3,.85);p(shaker(.8 if k%3==0 else .4),o+k*T3,.5,.5)
            for k in(0,1,2,3): [p(pluck(n,.5,.6,.8,.991),o+k+T3*2,.35,.5) for n in c[1:]]
            kit(p,o,((0,1,1),(T3*2,0,.5),(1,0,.8),(1+T3*2,0,.5),(2,1,.95),(2+T3*2,0,.5),(3,0,.85),(3+T3,0,.5),(3+T3*2,1,.6)));p(swell(c,4*b*.95,.7),o,0,.5);p(pluck(lo,1.4,1,.4),o,0,1);p(pluck(lo+7,1,.9,.4),o+2,0,.9)
        lead(p,b,M,s,r*32,fl if r==0 else sw,.1,.85)
        if r: lead(p,b,M,s,32,ma,.4,.55)
# ---- action 3: fast and light in E minor, two players trading bars
def action3(p,b):
    s=sc(64,'dor');C=(1,1,7,4,1,3,7,5);M=fit(s,C,[(0,1,.5),(.5,2,.5),(1,3,1),(2,5,1),(3,4,1),(4,3,.5),(4.5,2,.5),(5,1,2.5),(8,2,.5),(8.5,3,.5),(9,4,1),(10,6,1),(11,5,1),(12,4,1),(13,2,2.5),(16,5,.5),(16.5,6,.5),(17,8,1),(18,7,1),(19,5,1),(20,6,1.5),(21.5,5,.5),(22,3,2),(24,4,1),(25,3,.5),(25.5,2,.5),(26,3,1),(27,0,1),(28,1,3.5)])
    for r in range(3):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d);lo=low(s,d)
            for k in range(8): p(pluck(c[(0,2,1,3,2,3,1,2)[k]]+(12 if r==1 else 0),.6,.9 if k%2==0 else .6,.8,.990),o+k*.5,-.35,.8);p(shaker(.8 if k%2 else .4),o+k*.5,.5,.5)
            if r: [p(mar(c[q]+12,.6),o+k,.42,.6) for k,q in((.25,1),(.75,2),(1.5,3),(2.25,1),(2.75,2),(3.5,3))]
            kit(p,o,((0,1,1),(1,0,.6),(1.5,1,.7),(2,1,.8),(3,0,.9),(3.5,0,.5)),74,118);[p(tap(.8),o+k,-.2,.6) for k in(1,3)];p(pluck(lo,1,1,.45),o,0,1);p(pluck(lo,.7,.8,.45),o+1.5,0,.9);p(pluck(lo+12,.7,.7,.45),o+2.5,0,.8)
        lead(p,b,[q for q in M],s,r*32,(pl,(lambda m,d:flute(m+12,d,.75)),fl)[r],.15,.85)
        if r==2: lead(p,b,M,s,64,sw,-.2,.5)
# ---- action 4: heavy feet. A slow march in A, harmonic minor
def action4(p,b):
    s=sc(69,'har');C=(1,1,4,5,1,6,4,5);M=fit(s,C,[(0,1,1),(1,2,.5),(1.5,3,.5),(2,5,1),(3,4,1),(4,3,1),(5,2,1),(6,0,2),(8,4,1),(9,5,.5),(9.5,6,.5),(10,5,1),(11,4,1),(12,2,1.5),(13.5,3,.5),(14,0,2),(16,8,1.5),(17.5,7,.5),(18,5,2),(20,6,1.5),(21.5,5,.5),(22,3,2),(24,4,1),(25,3,1),(26,2,1),(27,0,1),(28,1,3)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d,52);lo=low(s,d)
            p(drum(50,1.1,1.25),o,0,1.1);p(drum(50,1.1,1.05),o+2,0,1.05);p(drum(96,.4,.6),o+1.5,.2,.9);p(drum(96,.4,.7),o+3,.2,.9);p(drum(96,.4,.5),o+3.5,.2,.9);[p(tap(.7),o+k,-.25,.6) for k in(1,1.75,3)]
            for k in(0,1,2,3): p(pluck(lo if k%2==0 else lo+7,.9,1,.45,.994),o+k,0,1);[p(pluck(n,.35,.65,.8,.985),o+k+.5,-.35,.7) for n in c[:3]]
            p(swell([lo+12,*c[:2]],1.6*b,.9),o,-.1,.55);p(swell([lo+12,*c[:2]],1.6*b,.8),o+2,-.1,.5)
            if r: [p(mar(c[q]+12,.55),o+k*.5,.42,.55) for k,q in enumerate((0,1,2,3,2,1,2,1))]
        lead(p,b,M,s,r*32,(lambda m,d:swell([m-12],d,1.2)) if r==0 else fl,.1,.9)
# ---- action 5: a flat-out chase in D, nearly a hoedown
def action5(p,b):
    s=sc(62,'mix');C=(1,1,7,4,1,5,7,1);M=fit(s,C,[(0,8,.5),(.5,9,.5),(1,10,1),(2,12,1),(3,11,1),(4,10,.5),(4.5,9,.5),(5,8,1),(6,7,1),(7,5,1),(8,7,.5),(8.5,8,.5),(9,9,1),(10,7,1),(11,5,1),(12,6,1),(13,8,2.5),(16,12,1.5),(17.5,11,.5),(18,10,1),(19,8,1),(20,9,1.5),(21.5,8,.5),(22,7,1),(23,5,1),(24,7,1),(25,8,1),(26,9,1),(27,7,1),(28,8,3.5)])
    for r in range(3):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d);lo=low(s,d)
            for k in range(8): p(pluck(lo if k%4==0 else lo+7 if k%4==2 else c[1+k//2%3],.55,1 if k%2==0 else .7,.7,.991),o+k*.5,-.2,.9)
            for k in(.5,1.5,2.5,3.5): [p(pluck(n,.35,.6,.9,.986),o+k,.35,.6) for n in c[1:]];p(tap(.9),o+k,-.2,.6)
            kit(p,o,((0,1,1),(1,1,.7),(2,1,.9),(2.75,0,.5),(3,1,.7),(3.5,0,.6)),76,120);[p(shaker(.8 if k%2 else .4),o+k*.25,.5,.5) for k in range(16)]
            if r==2: p(swell(c,4*b*.95,.7),o,0,.5)
        lead(p,b,M,s,r*32,((lambda m,d:pluck(m,min(1.6,d+.6),.95,.9,.994)),fl,sw)[r],.15,.9)
        if r: lead(p,b,M,s,r*32,ma,.4,.5)
# ---- action 6: the machines. C minor, the beat split three, three, two
def action6(p,b):
    s=sc(60,'min');C=(1,1,6,6,4,4,7,5);M=fit(s,C,[(0,8,1.5),(1.5,9,1.5),(3,10,1),(4,12,2.5),(6.5,11,1.5),(8,10,1.5),(9.5,8,1.5),(11,7,1),(12,8,3.5),(16,11,1.5),(17.5,10,1.5),(19,9,1),(20,11,2.5),(22.5,10,1.5),(24,9,1.5),(25.5,7,1.5),(27,9,1),(28,7,2),(30,7,2)])
    for r in range(2):
        for i,d in enumerate(C):
            o=(r*8+i)*4;c=chord(s,d);lo=low(s,d)
            for k in range(16): ac=k%8 in(0,3,6);p(mar(c[(0,2,1,3,1,2,0,1)[k%8]]+(12 if r and ac else 0),.85 if ac else .4),o+k*.25,-.4,.75);p(shaker(.9 if ac else .35),o+k*.25,.5,.5)
            for k in(0,.75,1.5,2,2.75,3.5): p(pluck(lo+(12 if k in(1.5,3.5) else 0),.7,1,.5,.992),o+k,0,1)
            kit(p,o,((0,1,1.1),(.75,1,.7),(1.5,0,.8),(2,1,.9),(2.75,1,.7),(3.5,0,.9)),62,98);p(wood(900,.06,80)*.4,o+1,-.3,.6);p(wood(900,.06,80)*.4,o+3,-.3,.6);p(swell(c[:3],4*b*.95,.8),o,0,.5)
        lead(p,b,M,s,r*32,(lambda m,d:flute(m,d,.9)) if r==0 else sw,.1,.85)
        if r: lead(p,b,M,s,32,fl,.25,.5)
ALL={'explore2':(112,96,explore2),'explore3':(80,64,explore3),'explore4':(108,64,explore4),'explore5':(98,64,explore5),'action2':(134,64,action2),'action3':(150,96,action3),'action4':(112,64,action4),'action5':(160,96,action5),'action6':(138,64,action6)}
if __name__=='__main__':
    for n in(sys.argv[1:] or ALL): piece(n,*ALL[n])
