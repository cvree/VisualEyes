import sys
from shot import run
T=sys.argv[1]
def f(pg):
    ev=pg.evaluate
    pg.click('#sModel'); pg.wait_for_function('VE.A.have.v',timeout=20000)
    print(ev("""(()=>{const r={};for(const v of Object.keys(SYS)){VE.setView_(v);const T=VE.lab.tour(),seen=new Set();for(let i=0;i<T.length;i++){VE.lab.step(1);seen.add(VE.S.focus.s+VE.S.focus.d+VE.S.focus.nm)}r[v]=[T.length,seen.size]}return JSON.stringify(r)})()"""))
    for l in ('glands','meal','breath'):
        ev(f"VE.go('learn');VE.startLesson('{l}')"); n=0; bad=[]
        while ev("!!VE.S.lesson") and n<20:
            pg.wait_for_timeout(700); s=ev("[VE.S.lesson.sid,VE.S.view,Math.max(...VE.bySid[VE.S.lesson.sid].map(p=>p.vis||0))]")
            if s[2]<.5: bad.append(s)
            if l=='glands' and n in(1,3): pg.screenshot(path=f't_{n}.png')
            pg.click('#hNext'); n+=1
        print(l,n,bad)
    ev("VE.go('play');VE.S.reg='h';VE.panel()"); pg.screenshot(path='t_p.png'); pg.click('#qGo'); q=[]
    for k in range(10):
        pg.wait_for_timeout(500); z=ev("[VE.S.quiz.q.s,VE.S.quiz.q.type,VE.S.quiz.q.ask,VE.S.quiz.q.ch.map(c=>c.id).join()]"); q.append(z)
        if k==0: pg.screenshot(path='t_q.png')
        ev(f"VE.answer('{z[0]}')"); pg.wait_for_timeout(500); 
        if k==0: pg.screenshot(path='t_r.png')
        ev("document.getElementById('hN')?.click()")
    for z in q: print(z)
    pg.wait_for_timeout(400); print(ev("document.getElementById('hud').innerText")[:90])
    ev("VE.go('atlas')"); pg.fill('#find','insulin'); pg.wait_for_timeout(300); print('insulin:',ev("document.getElementById('res').innerText")[:120]); pg.fill('#find','ovar'); pg.wait_for_timeout(300); print('ovar:',ev("document.getElementById('res').innerText")[:200].replace('\n',' / ')); pg.click('#res [data-s=ovaries]'); pg.wait_for_timeout(2000); pg.screenshot(path='t_o.png'); print(ev("VE.S.view"))
if T=='a': run(f,390,844)
