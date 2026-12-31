from playwright.sync_api import sync_playwright as PW
from PIL import Image
U='http://localhost:8097/'
import re
sw=open('../../sw.js').read();nQ=len(re.search(r"Q=\[([^\]]*)\]",sw)[1].split(','))
with PW() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);E=[]
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(U);g.wait_for_timeout(2500);g.screenshot(path='/tmp/h1.png')
    for i in range(90):
        n=g.evaluate("(async()=>{const o={};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).length;return o})()")
        if any(k.startswith('baltic-quest') and v>=nQ for k,v in n.items()): break
        g.wait_for_timeout(1500)
    print('saved',n,'need',nQ);c.set_offline(True)
    g.tap('#hFinn');g.wait_for_timeout(1000);print('offline url',g.url);g.wait_for_function("window.__g&&document.getElementById('load').hidden",timeout=120000);g.evaluate("window.__hold=1");g.screenshot(path='/tmp/h2.png');print('worlds shown',g.evaluate("[...document.querySelectorAll('.worlds')].map(b=>!b.hidden&&b.textContent)"))
    g.tap('#title .worlds');g.wait_for_timeout(2000);print('back',g.url,g.evaluate("!document.getElementById('home').hidden"));c.set_offline(False)
    for i,u in(('hShred','snow'),('hPocket','pocket'),('hSurf','surf')):
        g.goto(U);g.wait_for_timeout(800);g.evaluate(f"document.getElementById('{i}').click()");g.wait_for_timeout(1500);print(i,g.url,u in g.url)
    g.goto(U);g.wait_for_timeout(800);g.evaluate("document.getElementById('hDrift').click()");print('drift',g.evaluate("document.getElementById('home').hidden"));g.goto(U+'?kids');g.wait_for_timeout(600);print('kids',g.evaluate("!document.getElementById('kids').hidden"));c.close()
    for k,(w,h) in enumerate(((844,390),(667,375),(1280,720))):
        g=b.new_page(viewport={'width':w,'height':h});g.goto(U);g.wait_for_timeout(2000);g.screenshot(path=f'/tmp/h{3+k}.png');print(w,g.evaluate("[...document.querySelectorAll('#home b')].filter(e=>e.scrollWidth>e.parentElement.clientWidth-20).map(e=>e.textContent)"));g.close()
    print('errors',E);b.close()
o=Image.new('RGB',(1980,1240));x=0
for f,(x,y) in zip('12345',((0,0),(400,0),(800,0),(800,400),(800,790))): i=Image.open(f'/tmp/h{f}.png').convert('RGB');i=i.resize((800,450)) if f=='5' else i;o.paste(i,(x,y))
o.save('/tmp/s.png')
