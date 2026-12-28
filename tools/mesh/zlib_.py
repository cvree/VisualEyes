import numpy as np
from zl import *
ZP=np.fromfile('z/p.bin','<f4').reshape(-1,3).astype(float); ZI=np.fromfile('z/i.bin','<u4').reshape(-1,3).astype(int); IX=json.load(open('z/ix.json'))
def mesh(k):
    V,F,b=[],[],0
    for vo,nv,io,ni in IX[str(k)]:
        V.append(ZP[vo:vo+nv]); F.append(ZI[io//3:(io+ni)//3]+b); b+=nv
    return np.vstack(V),np.vstack(F)
def geom(i):
    V,F,b=[],[],0
    for k in S[i]['meshes']:
        if str(k) in IX: v,f=mesh(k); V.append(v); F.append(f+b); b+=len(v)
    return np.vstack(V),np.vstack(F)
