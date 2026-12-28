import sys
from shot import run
T=sys.argv[1]; w,h=(390,844) if T=='m' else (1100,760)
def f(pg):
    ev=pg.evaluate; eff=lambda:round(ev("VE.S.h/VE.S.zoom"),3); S=lambda:ev("[VE.S.focus&&(VE.S.focus.nm||VE.S.focus.s),+VE.S.cy.toFixed(2),+VE.S.cx.toFixed(2)]")
    pg.click('#sModel'); pg.wait_for_function('VE.A.have.v',timeout=20000); pg.wait_for_timeout(1000)
    for i in range(4): pg.click('#bNext'); pg.wait_for_timeout(1500); print('auto',eff(),S())
    pg.mouse.move(w*.6,h*.3)
    for i in range(6): pg.mouse.wheel(0,200); pg.wait_for_timeout(50)
    k=eff(); print('user zoom',k); bad=0
    for i in range(6):
        pg.click('#bNext'); pg.wait_for_timeout(1300); print('next',eff(),S()); bad+=abs(eff()-k)>.002
    pg.screenshot(path=f'k_{T}.png'); pg.click('#bPrev'); pg.wait_for_timeout(1200); print('prev',eff())
    ev("VE.lab.step(300)"); 
    for i in range(3): ev("for(let i=0;i<90;i++)VE.lab.step(1)"); pg.wait_for_timeout(1800); print('far',eff(),S(),ev("VE.centre(VE.S.focus.s,VE.S.focus.d)"))
    pg.click('#pClose'); pg.wait_for_timeout(1000); print('clear',eff())
    pg.click('#bNext'); pg.wait_for_timeout(1000); print('next',eff(),'BAD',bad)
    pg.click('[data-v=bones]'); pg.wait_for_timeout(2500); print('layer switch',eff()); pg.click('#bNext'); pg.wait_for_timeout(2500); print('auto again',eff())
    pg.mouse.move(w*.6,h*.3); pg.mouse.wheel(0,-600); pg.wait_for_timeout(200); k=eff(); pg.click('#bNext'); pg.wait_for_timeout(1500); print('zoom in kept',k,eff())
    ev("VE.go('learn');VE.startLesson('arm')"); pg.wait_for_timeout(2500); print('lesson',eff()); pg.mouse.wheel(0,500); pg.wait_for_timeout(200); k=eff(); pg.click('#hNext'); pg.wait_for_timeout(2000); print('lesson kept',k,eff())
    ev("VE.go('explore')"); pg.wait_for_timeout(2500); print('explore',eff())
run(f,w,h)
