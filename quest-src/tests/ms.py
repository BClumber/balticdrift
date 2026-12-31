from playwright.sync_api import sync_playwright as PW
import math
with PW() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);E=[]
    c=b.new_context(viewport={'width':1000,'height':600});g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto('http://localhost:8098/');g.wait_for_selector('#chap:not([hidden])',timeout=60000)
    g.click('#chap');g.wait_for_timeout(300);g.screenshot(path='/tmp/v0.png');g.click('#chs button >> nth=1');g.wait_for_timeout(5000);g.evaluate("{let n=0;while(__g.film()&&n++<4000){__g.I.jump=1;__g.step(1/60)}}");g.wait_for_timeout(500)
    lk="document.pointerLockElement&&document.pointerLockElement.id"
    print('locked',g.evaluate(lk),g.evaluate("[__g.s.mode,__g.s.cine,__g.cam0.yaw]"))
    g.mouse.click(500,300);g.wait_for_timeout(300);print(g.evaluate(lk));y0=g.evaluate("__g.cam0.yaw")
    for i in range(12): g.mouse.move(500+i*15,300);g.wait_for_timeout(20)
    print('turned',g.evaluate("__g.cam0.yaw")-y0)
    D="(()=>{let d=__g.F.yaw-__g.cam0.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return [+d.toFixed(2),+__g.F.v.length().toFixed(1),+__g.cam0.held.toFixed(1)]})()"
    g.keyboard.down('KeyW');g.wait_for_timeout(1500);print('W',g.evaluate(D));g.keyboard.up('KeyW')
    g.evaluate("window.__hold=1;__g.build(1,0,false);__g.cam0.held=0");
    for key in ('W','A','D','S'):
        g.keyboard.down('Key'+key);g.evaluate("__g.sim(30)");a=g.evaluate(D);y=g.evaluate("__g.cam0.yaw");g.evaluate("__g.sim(60)");print(key,a,g.evaluate(D),'cam turned',round(g.evaluate("__g.cam0.yaw")-y,2));g.keyboard.up('Key'+key);g.evaluate("__g.sim(5)")
    g.evaluate("__g.build(1,0,false);window.__hold=0");g.evaluate("document.exitPointerLock()");g.wait_for_timeout(700);print('esc',g.evaluate("[__g.s.mode,document.body.className]"));g.screenshot(path='/tmp/v1.png');g.click('#resume',timeout=3000);g.wait_for_timeout(500);print(g.evaluate(lk),g.evaluate("__g.s.mode"))
    print(E);b.close()
