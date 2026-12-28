import json,sys,re,collections
R='sources/authorod_svitylo-3d-anatomy-data/package/releases/1.2.0/'
m=json.load(open(R+'manifest.json')); en=json.load(open(R+'names/en.json'))
E=en['entries']
def nm(i):
    e=E.get(i); return e if isinstance(e,str) else (e or {}).get('name') or (e or {}).get('text') or (e or {}).get('label') or str(e)[:60]
S={s['id']:s for s in m['structures']}
