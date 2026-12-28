import lib,re,collections
from zl import *
def nz(n):
    n=n.lower(); n=re.sub(r'\b(right|left|the|of|to|muscle|artery|arteries|vein|veins|nerve|bone|set|tooth|trunk|branch|branches|s)\b','',n); n=re.sub(r'\(.*?\)|[^a-z0-9 ]',' ',n); n=n.replace('cervicis','colli').replace('interosseus','interosseous'); return ' '.join(sorted(n.split()))
new={nz(nm(s['id'])) for s in m['structures']}
if __name__=='__main__':
    for sy in ['arterial','venous','nervous','muscular','digestive','respiratory','cardiac','sensory','reproductive','urinary','connective','lymphatic','endocrine','integumentary']:
        l=collections.Counter(re.sub(r'\b([Rr]ight|[Ll]eft) ','',p['name']).lower() for p in lib.a['parts'] if p['system']==sy and nz(p['name']) not in new)
        print('##',sy,len(l),'; '.join(l))
