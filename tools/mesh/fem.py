import numpy as np
def L(n): return np.fromfile(f'orgf/{n}.p','f4').reshape(-1,3).astype(float),np.fromfile(f'orgf/{n}.i','u4').reshape(-1,3).astype(int)
def fit(src,dst):
    a,b=src.min(0),src.max(0);c,d=dst.min(0),dst.max(0);k=(d-c)/(b-a);print('scale',k.round(3));return lambda v:(v-a)*k+c
