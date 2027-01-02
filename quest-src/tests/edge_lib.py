import sys,json;sys.path.insert(0,'/tmp')
from t import *
def mk(w=384,h=832,scale=1,q=1):
    b=Bot(w=w,h=h,scale=scale,q=q)
    b.ev("""document.body.classList.add('touch');window.skip=()=>{let n=0;while(__g.film()&&n++<9000){__g.I.jump=1;__g.step(1/60)}};
    window.go2=(b,wx,wz)=>{const L=Math.hypot(wx,wz)||1,s=Math.sin(__g.cam0.yaw),c=Math.cos(__g.cam0.yaw);b.my=(wx*s+wz*c)/L;b.mx=-(wx*c-wz*s)/L};0""")
    return b
def bld(b,c,cp=0,fresh='false'): b.ev(f"__g.build({c},{cp},{fresh})");b.g.wait_for_timeout(900);b.ev("__g.sim(5)")
def sh(b,f): b.ev("__g.render();__g.render()");b.g.screenshot(path=f)
def sheet(fs,out,n=5):
    from PIL import Image
    I=[Image.open(f).convert('RGB') for f in fs];w,h=I[0].size;r=(len(I)+n-1)//n;o=Image.new('RGB',(w*n,h*r))
    for i,x in enumerate(I): o.paste(x,(i%n*w,i//n*h))
    o.save(out,quality=88)
BJ=r"""
window.W8=n=>{for(let i=0;i<n;i++)__g.sim(1)};window.key=(k,v)=>{const b=__g.bot;if(k=='x')b.mx=v;else if(k=='y')b.my=v;else b[k]=1;W8(2);b.mx=b.my=0;W8(3)};
window.LOG=[];window.JUMPW=1;
/* a decent but not perfect player: reads the lamps the same way a person does, by testing what each station is doing */
window.run8=(sec,dir,CZ,end,ST)=>{const b=__g.bot,o=[];let t=0,hp=3,ch=__g.s.ch,lastx=0;const F0=()=>__g.F;let deaths=0;
 while(t++<sec*60){if(__g.s.ch!=ch){o.push('NEXT');break}if(__g.s.mode!='play'){if(!deaths||o[o.length-1][0]!='dead')o.push(['dead',+F.pos.x.toFixed(0)]);deaths++;break}if(__g.film()){o.push(['film',t/60|0]);skip();continue}
  var F=__g.F;if(F.hp<hp-.5)o.push(['hurt',window.PV]);hp=F.hp;window.PV=[+F.pos.x.toFixed(1),+(F.pos.y-19).toFixed(1),+F.pos.z.toFixed(1),F.st,+F.t.toFixed(2),+(((__g.U.time.value+(window.PH||0))%2.8).toFixed(2))];const x=F.pos.x,T=__g.U.time.value;if(Math.abs(x-lastx)>6){lastx=x}
  let go=1,tz=CZ-.0;b.jumpHeld=1;
  for(const [k,sx,ph,per,r,fr] of ST){const d=(sx-x)*dir;if(d<-3||d>4.6)continue;
   const q=((T+ph)%per+per)%per;
   if(k=='slide'){const safe=q<per-1.95-.35;if(d>r+.7&&d<r+2.9&&!(q<per-3.1+.9&&safe)&&!(q<.55))go=d<r+1.8?-.3:.45;if(d<=r+.7&&d>-r-.7)go=1;tz=CZ}
   if(k=='press'){const s=per?(q<.95):1;if(d>1.3&&d<2.5&&F.st=='ground'){if(s&&d<2.3)b.act=1;else go=d<1.9?-.2:.45}}
   if(k=='bottom'){if(d>1.1&&d<2.5&&F.st=='ground')b.jump=1}
   if(k=='rise'){const H=per/2,high=q>.3&&q<H-.72,low=q>H+.3&&q<per-.72;if(d>.9&&d<2.6&&F.st=='ground'){if(high&&d<2.2)b.act=1;else if(low&&d>1.2&&d<2.3)b.jump=1;else go=d<1.5?-.2:.45}}
   if(k=='trim'){const t0=per-1,s=q<t0-.75&&q>.05;if(d>.7&&d<2.2&&!s)go=d<1.3?-.3:.45}
   if(k=='glue'&&d<3&&d>-3&&F.st=='ground'&&t%50==0)b.jump=1}
  if(!window.END8&&x>3&&x<31){const z=__g.S.kz;tz=z>CZ?z-2:z+2}
  if(window.END8&&(end-x)*dir<1.2){go=0;tz=CZ+1.6;if(t%20==0)b.act=1}
  const s=Math.sin(__g.cam0.yaw),c=Math.cos(__g.cam0.yaw),uz=Math.max(-.6,Math.min(.6,(tz-F.pos.z)*.5)),ux=go*dir;b.my=ux*s+uz*c;b.mx=-(ux*c-uz*s);__g.sim(1)}
 b.mx=b.my=0;return JSON.stringify([t/60|0,__g.s.ch,__g.s.cp,__g.s.p,o])};0
"""
E8="[['slide',-9,0,3.9,1.7],['slide',-15,1.95,3.9,1.7],['press',-22,0,0],['rise',-32,0,4.2],['rise',-38.5,2.1,4.2],['trim',-46,0,2.9],['trim',-50,1.45,2.9],['press',-58,0,2.8],['press',-62.6,1.4,2.8],['glue',-69,0,1],['bottom',-75.5,0,1],['slide',-79.6,.8,3.6,1.4]]"
M8="[['bottom',-43,0,1],['press',-36,.3,2.8],['slide',-28,.4,3.5,1.5],['slide',-22.5,2.1,3.5,1.5],['press',-14,0,0],['bottom',-8.4,0,1],['rise',8,.9,4.2],['press',14,1.6,2.8],['bottom',20,0,1],['slide',26.5,1,3.4,1.5],['rise',33,0,4.2],['rise',38.4,2.1,4.2]]"
