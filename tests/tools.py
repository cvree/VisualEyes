import sys
from shot import run
def f(pg):
    pg.click('#sModel'); pg.wait_for_timeout(4000)
    pg.evaluate("VE.lab.demo('tap',1)"); pg.wait_for_timeout(3500); pg.screenshot(path='d0.png')
    for i,(k,w) in enumerate([('pull',2100),('peel',2100),('pose',2200)]):
        pg.click(f'[data-tool={k}]'); pg.wait_for_timeout(1200); pg.evaluate(f"VE.lab.demo('{k}',1)"); pg.wait_for_timeout(w); pg.screenshot(path=f'd{i+1}.png'); pg.wait_for_timeout(2500)
    print(pg.evaluate("[VE.parts.filter(p=>p.gone).length,VE.parts.filter(p=>Math.hypot(...p.drag)>0).length]"))
    pg.click('[data-tool=look]'); pg.click('#bExp'); pg.wait_for_timeout(3000); pg.screenshot(path='d4.png'); pg.click('#bBack'); pg.click('#bCut'); pg.wait_for_timeout(3000); pg.screenshot(path='d5.png')
    pg.evaluate("VE.lab.putBack();VE.go('play')"); pg.wait_for_timeout(500); pg.click('#qGo'); pg.wait_for_timeout(2500); pg.screenshot(path='d6.png'); pg.click('#qEnd'); pg.evaluate("VE.lab.startPuzzle('organs')"); pg.wait_for_timeout(3500); pg.screenshot(path='d7.png')
run(f,390,844)
