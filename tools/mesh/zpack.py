# Writes the mesh as two compressed files (core: bones, muscles, organs, skin; extra: vessels, nerves, joints, lymph).
import pickle,json,gzip,base64,numpy as np,re,os
res,J,SEG=pickle.load(open('zres.pkl','rb')); ST=5e-5; lo=np.min([x[1].min(0) for x in res],0)-1e-3; lo=np.round(lo,4)
ABOUT='Anatomy mesh for VisualEyes, adapted from Z-Anatomy (CC BY-SA 4.0) via @authorod/svitylo-3d-anatomy-data, with Brain for Blender (CC BY-SA 3.0), Human Reference Atlas and OpenEar (CC BY 4.0) parts, and some BodyParts3D parts (CC BY 4.0). Simplified and rigged. Shared under CC BY-SA 4.0.'
KC={k:c for c,ks in enumerate(('bmos','vjl')) for k in ks}; files=['anatomy-core.json','anatomy-extra.json']; S='../../'
parts=[]; vo=io=0; cut=None
def planes(a): a=np.asarray(a,'<u2'); return (a&255).astype('u1').tobytes()+(a>>8).astype('u1').tobytes()
def zz(d):
    d=((d.astype(np.int32)+32768)&65535)-32768; return ((d<<1)^(d>>31))&65535
def dl(a): return np.diff(a.astype(np.int32),axis=0,prepend=np.zeros((1,a.shape[1]),np.int32))
sizes={}
for c in (0,1):
    P=[];JW=[];IX=[]; nv=ni=0
    for m,v,N,o,w,i in res:
        if KC[m['k']]!=c: continue
        q=np.round((v-lo)/ST).astype(np.int32); assert 0<=q.min() and q.max()<65536; P.append(zz(dl(q)))
        JW.append(np.hstack([o,w]).astype(np.int32)); f=i.ravel(); h=np.maximum.accumulate(np.concatenate([[-1],f[:-1]]))+1; IX.append((h-f).astype(np.uint32)); assert (h-f).min()>=0 and len(v)<65536
        m=dict(m); m.update(v=vo,m=len(v),i=io,n=len(f)); vo+=len(v); io+=len(f); nv+=len(v); ni+=len(f); parts.append(m)
    P=np.vstack(P);JW=np.vstack(JW);IX=np.concatenate(IX); JD=(dl(JW)&255).astype('u1')
    b=b''.join(planes(P[:,k]) for k in range(3))+b''.join(JD[:,k].tobytes() for k in range(8))+planes(IX)
    z=gzip.compress(b,9); json.dump(dict(about=ABOUT,encoding='base64',nv=nv,ni=ni,bytes=len(z),data=base64.b64encode(z).decode()),open(S+files[c],'w')); sizes[c]=(os.path.getsize(S+files[c]),nv,ni); print(files[c],sizes[c])
json.dump(dict(nv=vo,ni=io,core=[sizes[0][1],sizes[0][2]],lo=lo.tolist(),hi=(lo+65535*ST).round(5).tolist(),seg=SEG,joints=J,parts=parts),open(S+'anatomy.json','w'),separators=(',',':')); print(len(parts),os.path.getsize(S+'anatomy.json'))
a=open(S+'app.js').read(); a=re.sub(r'const MESH=\[[^\]]*\]',f'const MESH=[{sizes[0][0]},{sizes[1][0]}]',a); open(S+'app.js','w').write(a)
