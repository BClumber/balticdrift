from playwright.sync_api import sync_playwright as PW
import json
with PW() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);E=[]
    c=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,permissions=['clipboard-read','clipboard-write']);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
    g.goto('http://localhost:8098/');g.wait_for_selector('#chap:not([hidden])',timeout=60000)
    print('default',g.is_visible('#bBug'));g.tap('#chap');g.wait_for_timeout(500);g.screenshot(path='/tmp/v0.png');g.tap('#bugT');print(g.inner_text('#bugT'));g.evaluate("__g.go(5,0,false)");g.wait_for_timeout(7000)
    print(g.is_visible('#bBug'));g.tap('#bBug');g.wait_for_timeout(600);s0=g.evaluate("__g.s.ride.s");g.tap('#note canvas',position={'x':90,'y':140});g.tap('text=Improvement');g.fill('#note textarea','Finn clips into this crate here');g.wait_for_timeout(1500);print('frozen',s0==g.evaluate("__g.s.ride.s"));g.screenshot(path='/tmp/v1.png')
    g.tap('text=Save note');g.wait_for_timeout(1500);print('mode',g.evaluate("__g.s.mode"),'moving',g.evaluate("__g.s.ride&&__g.s.ride.s")!=s0)
    g.tap('#bBug');g.wait_for_timeout(400);g.tap('text=Save note');g.wait_for_timeout(400);g.tap('#bBug');g.wait_for_timeout(300);g.tap('#note >> text=Notes (2)');g.wait_for_timeout(600);g.tap('text=Copy words');g.wait_for_timeout(400);print(g.evaluate("navigator.clipboard.readText()")[:900]);g.screenshot(path='/tmp/v2.png')
    print('size',g.evaluate("localStorage.getItem('finn.notes').length"),'share',g.evaluate("!!navigator.share"))
    g.evaluate("navigator.share=async d=>{window.sd=[d.files&&d.files.length,d.files&&d.files[0].size,d.text.length]};navigator.canShare=()=>true");g.tap('#note >> text=Close');g.wait_for_timeout(300);print(g.evaluate("__g.s.mode"));g.tap('#bPause');g.wait_for_timeout(500);g.tap('#bugL');g.wait_for_timeout(1200);g.tap('text=Send 2');g.wait_for_timeout(1000);print(g.evaluate("sd"));g.screenshot(path='/tmp/v3.png');g.tap('text=Delete >> nth=0');g.wait_for_timeout(200);print(g.evaluate("JSON.parse(localStorage.getItem('finn.notes')).map(n=>[n.id,n.sent])"));g.tap('#note >> text=Close');print(g.evaluate("[__g.s.mode,document.querySelector('#menu').classList.contains('on')]"));print(E);b.close()
