import sys
from shot import run
T=sys.argv[1]; w,h=(390,844) if T=='m' else (1280,760)
def f(pg):
    n=[0]
    def s(ms=1800): pg.wait_for_timeout(ms); pg.screenshot(path=f'q{T}{n[0]}.png'); n[0]+=1
    pg.evaluate("VE.reelTo(0)"); pg.wait_for_timeout(5000); pg.evaluate("VE.reelTo(0);VE.reel.t=0"); s(300); pg.click('#sModel'); s(5000)
    pg.evaluate("VE.choose('biceps','L')"); s(4000)
    for m in ['learn','play','move','atlas']: pg.evaluate(f"VE.go('{m}')"); s(1500)
    pg.evaluate("VE.go('explore')"); pg.click('[data-y=heart_s]'); s(5000)
run(f,w,h)
