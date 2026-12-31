from playwright.sync_api import sync_playwright as PW
with PW() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);E=[];g=b.new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:E.append(str(e)));g.on('response',lambda r:r.status>399 and E.append(r.url))
    g.add_init_script("window.lg=[];const s=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){lg.push([+(performance.now()/1000).toFixed(1),+this.buffer.duration.toFixed(1),this.loop]);return s.apply(this,arguments)}")
    g.goto('http://localhost:8098/');g.wait_for_selector('#play:not([hidden])',timeout=60000);g.click('#play')
    g.wait_for_timeout(9000);print(g.evaluate("lg.splice(0)"));g.evaluate("for(let i=0;i<4&&__g.film();i++){__g.sim(400)}");g.wait_for_timeout(1500);print(g.evaluate("lg.splice(0).filter(x=>x[1]>.9).length"),g.evaluate("!!__g.film()"))
    g.evaluate("{let n=0;while(__g.film()&&n++<3000)__g.sim(1)}");g.wait_for_timeout(2500);print(g.evaluate("lg.splice(0).filter(x=>x[2])"),E);b.close()
