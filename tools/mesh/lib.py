import json,gzip,numpy as np,pickle
P='sources/_dagno_anatomy-model/package/model/'
a=json.load(open(P+'atlas.json'))
chunks=[gzip.open(P+c['gzip']).read() for c in a['chunks']]
parts={}
def get(p):
    b=chunks[p['chunk']]
    v=np.frombuffer(b,'<f4',p['vertexCount']*3,p['positions']).reshape(-1,3).astype(float)
    import struct
    for t,sz in (('<u4',4),('<u2',2)):
        try:
            i=np.frombuffer(b,t,p['indexCount'],p['indices'])
            if i.max()<p['vertexCount'] and i.max()>p['vertexCount']*.9: return v,i.reshape(-1,3).astype(int)
        except Exception: pass
    raise Exception(p)
def named(n): return [p for p in a['parts'] if p['name']==n]
