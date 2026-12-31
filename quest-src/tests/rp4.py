exec(open('/tmp/rp.py').read().split('d("B.go(-131')[0])
for aim,zc,pump in [('clamp',13,1),('clamp',11,2),('clamp',8,1),('clamp',15,2),('none',12,1),('none',9,2),('shelf',13,1),('shelf',10,2)]:
    b.ev("__g.build(0,1,false);__g.sim(20)")
    print(aim,zc,pump,b.ev("""(([aim,zc,pump])=>{const F=__g.F,S=__g.S;F.pos.set(-126.6,26.6,16.6);F.v.set(0,0,-6);F.st='air';let t=0,sw=0,pv=0,gone=0,dm=0,mn=0,pz=0;const T=aim==='clamp'?[-122.85,-1]:[-128.6,7];while(t<700){t++;if(!gone){const v=F.rope?F.rope.v.z:0;if(pv>0&&v<0)sw++;pv=v;B.aim(F.pos.x,F.pos.z+(v>0?5:-5));if(F.st==='rope'&&v<-4&&F.pos.z<zc&&sw>=pump){gone=1;pz=F.pos.z;__g.bot.jump=1;__g.bot.held=1}}if(gone){if(aim==='none'){__g.bot.mx=__g.bot.my=0}else B.aim(...T);if(F.doom)dm=1;if(['hang','ground','dead'].includes(F.st))break}__g.sim(1)}__g.bot.mx=__g.bot.my=0;return [t,'from z'+pz.toFixed(1),F.st,dm?'doom':'',F.pos.toArray().map(v=>+v.toFixed(1)).join()].join(' ')})(%s)"""%__import__('json').dumps([aim,zc,pump])))
b.close()
