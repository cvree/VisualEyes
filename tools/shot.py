import os
EX=os.environ.get('CHROME')  # optional: path of a Chromium to use
from playwright.sync_api import sync_playwright
def run(fn,w=390,h=844,args=[],touch=True):
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=EX,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist',*args])
        c=b.new_context(viewport={'width':w,'height':h},permissions=['camera'] if args else []); pg=c.new_page()
        pg.on('console',lambda m:m.type=='error' and not any(k in m.text for k in('W1224','INFO:','404','GPU stall')) and print('[c]',m.text[:300])); pg.on('pageerror',lambda e:print('[E]',str(e)[:500]))
        pg.goto('http://127.0.0.1:8123/index.html?cpu'); pg.wait_for_function('window.VE',timeout=12000); fn(pg); b.close()
