import sys
from shot import run
T=sys.argv[1]
def f(pg):
    ev=pg.evaluate; F="JSON.stringify(VE.S.focus)"
    pg.click('#sModel'); pg.wait_for_function('VE.A.have.v',timeout=20000); pg.wait_for_timeout(1800); pg.screenshot(path=f'k{T}0.png')
    for i in range(3): pg.click('#bNext'); pg.wait_for_timeout(1300 if i==2 else 200); print(ev(F))
    pg.screenshot(path=f'k{T}1.png'); pg.click('#bPrev'); print('prev',ev(F)); pg.keyboard.press('ArrowRight'); print('key',ev(F))
    print(ev("(()=>{const r={};for(const v of['bones','muscles','deep','organs','vessels','nerves','lymph','joints']){VE.setView_(v);const T=VE.lab.tour(),seen=new Set();for(let i=0;i<T.length;i++){VE.lab.step(1);seen.add(VE.S.focus.s+VE.S.focus.d+VE.S.focus.nm)}VE.lab.step(1);r[v]=[T.length,seen.size,seen.size==new Set(T.map(q=>q.s+q.d+q.nm)).size,VE.S.focus.s==T[0].s,document.getElementById('bNext').textContent]}return JSON.stringify(r)})()"))
    ev("VE.setView_('muscles')"); print(ev("VE.lab.tour().slice(0,34).map(q=>q.row+q.s+q.d).join(' ')"))
    ev("for(let i=0;i<40;i++)VE.lab.step(1)"); pg.wait_for_timeout(1600); pg.screenshot(path=f'k{T}2.png')
run(f,*((1280,760) if T=='d' else (390,844)))
