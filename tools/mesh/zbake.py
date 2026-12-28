import re,sys,json,time,os,numpy as np,fast_simplification as fs,collections
from multiprocessing import Pool
from scipy.spatial import cKDTree as KD
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as CC
from scipy.interpolate import RBFInterpolator
import zlib_ as Z, lib as O
from zlib_ import S,nm,m,geom
import zcat; from absent import nz
T0=time.time(); log=lambda *a:print(round(time.time()-T0,1),*a,flush=True)
SH=np.array([0,.004,-.061])
def weld(v,i):
    q,inv=np.unique(np.round(v*1e5).astype(np.int64),axis=0,return_inverse=True); inv=inv.ravel(); i=inv[i]; i=i[(i[:,0]!=i[:,1])&(i[:,1]!=i[:,2])&(i[:,0]!=i[:,2])]
    return q/1e5,i
def G(s): v,i=geom(s['id']); return weld(v+SH,i)
ALL=[s for s in m['structures'] if s.get('meshes')]
BY=collections.defaultdict(list)
for s in ALL: BY[nm(s['id'])].append(s)
def V(n,s=None):
    c=[x for x in BY[n] if s is None or x.get('side')=={'L':'left','R':'right'}[s]]
    if not c: raise Exception('no '+n)
    return G(c[0])[0]
# ---- joints
J={}; Fn='second third fourth fifth'.split()
for s in 'LR':
    sg=1 if s=='L' else -1
    h=V('Humerus',s); top=h[h[:,1]>h[:,1].max()-.036]; top=top[np.argsort(top[:,0]*sg)[:max(8,int(len(top)*.7))]]; J['shoulder'+s]=(top.min(0)+top.max(0))/2
    lo=h[h[:,1]<h[:,1].min()+.022]; J['elbow'+s]=(lo.min(0)+lo.max(0))/2
    r=np.vstack([V('Radius',s),V('Ulna',s)]); lo=r[r[:,1]<r[:,1].min()+.008]; J['wrist'+s]=(lo.min(0)+lo.max(0))/2
    f=V('Femur',s); hd=f[(f[:,0]*sg<(f[:,0]*sg).min()+.2)&(f[:,1]>f[:,1].max()-.05)]; hd=hd[np.argsort(hd[:,0]*sg)[:len(hd)//3]]; J['hip'+s]=(hd.min(0)+hd.max(0))/2
    lo=f[f[:,1]<f[:,1].min()+.03]; J['knee'+s]=(lo.min(0)+lo.max(0))/2
    t=V('Tibia',s); lo=t[t[:,1]<t[:,1].min()+.02]; J['ankle'+s]=(lo.min(0)+lo.max(0))/2
    c=V('Calcaneus',s); J['heel'+s]=c[c[:,2]<c[:,2].min()+.012].mean(0)
    J['toe'+s]=(V('Distal phalanx of first finger of foot',s).mean(0)+V('Distal phalanx of second finger of foot',s).mean(0))/2
    k=V('Clavicle',s); J['sc'+s]=k[np.argsort(k[:,0]*sg)[:20]].mean(0)
    def jt(A,Bv):
        d,ix=KD(Bv).query(A); o=np.argsort(d)[:12]; return (A[o].mean(0)+Bv[ix[o]].mean(0))/2
    tip=lambda A,p:A[np.argsort(-np.linalg.norm(A-p,axis=1))[:8]].mean(0)
    ph=lambda a,b:V(f'{a} phalanx of {b} finger of hand',s)
    mc=V('First metacarpal bone',s); H=[J['wrist'+s],jt(mc,V('Trapezium bone',s)),jt(mc,ph('Proximal','first')),jt(ph('Proximal','first'),ph('Distal','first'))]; H.append(tip(ph('Distal','first'),H[-1]))
    for o in Fn:
        x=[jt(V(o.capitalize()+' metacarpal bone',s),ph('Proximal',o)),jt(ph('Proximal',o),ph('Middle',o)),jt(ph('Middle',o),ph('Distal',o))]; H+=x+[tip(ph('Distal',o),x[-1])]
    J['hand'+s]=np.array(H); J['eye'+s]=V('Sclera',s).mean(0)+[0,0,.012]
RP=[Z.ZP]; 
def region(names):
    P=np.fromfile('zr/p.bin','<f4').reshape(-1,3).astype(float); I=np.fromfile('zr/i.bin','<u4').reshape(-1,3).astype(int); X=json.load(open('zr/ix.json')); out=[]
    for s in m['structures']:
        if s['system']!='regions' or not s.get('meshes') or not names(nm(s['id'])): continue
        for k in s['meshes']:
            for vo,nv,io,ni in X.get(str(k),[]): out.append((nm(s['id']),s.get('side'),P[vo:vo+nv]+SH,I[io//3:(io+ni)//3]))
    return out
skin=region(lambda n:not re.search('hair|lash|nail|perionyx|urogenital|anal region',n,re.I))
for s in 'LR':
    sd={'L':'left','R':'right'}[s]; e=[x[2] for x in skin if x[0] in('Tragus','Auricular region') and x[1]==sd]; J['ear'+s]=np.vstack(e).mean(0)
    e=[x[2] for x in skin if x[0]=='Angle of mouth' and x[1]==sd] or [x[2] for x in skin if x[0]=='Labial commissure' and x[1]==sd]; J['mouth'+s]=np.vstack(e).mean(0)
nr=np.vstack([x[2] for x in skin if x[0]=='Nasal region']); q=nr[nr[:,2]>nr[:,2].max()-.004]; J['nose']=np.array([0,q[:,1].mean(),q[:,2].mean()])
OJ=json.load(open('oldj.json')) if os.path.exists('oldj.json') else json.load(open('../../anatomy.json'))['joints']
if not os.path.exists('oldj.json'): json.dump(OJ,open('oldj.json','w'))
for k in J:
    if not k.startswith('hand'): print(k,np.round(J[k],3),'was',OJ[k])
# ---- rig weights (as in the first version)
SEG=['pelvis','thorax','head','giL','giR','uaL','uaR']+[f'fa{s}{k}' for s in'LR' for k in range(4)]+['haL','haR']+[f'fi{s}{f}{k}' for s in 'LR' for f in range(5) for k in range(3)]+['thL','thR','shL','shR','foL','foR']
SI={n:k for k,n in enumerate(SEG)}
Yl0=V('Vertebra L5')[:,1].mean(); Yl1=V('Vertebra T12')[:,1].mean(); Yc0=V('Vertebra T1')[:,1].mean(); Yc1=V('Atlas (C1)')[:,1].mean()
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def axw(v,W,w):
    p=sm((v[:,1]-Yl0)/(Yl1-Yl0)); h=sm((v[:,1]-Yc0)/(Yc1-Yc0)); W[:,0]+=w*(1-p); W[:,2]+=w*h; W[:,1]+=w*(p-h)
def faw(v,W,w,s):
    A,Bb=J['elbow'+s],J['wrist'+s]; t=np.clip(((v-A)@(Bb-A))/((Bb-A)@(Bb-A)),0,1)*3; k=np.minimum(t.astype(int),2); f=t-k; b=SI['fa'+s+'0']; r=np.arange(len(v)); W[r,b+k]+=w*(1-f); W[r,b+k+1]+=w*f
ORD='first second third fourth fifth'.split()
def rigid(seg,name,v,s):
    W=np.zeros((len(v),len(SEG))); o=np.ones(len(v)); l=name.lower()
    if seg=='ax': axw(np.tile(v.mean(0),(len(v),1)) if re.search('^vertebra|disc|atlas|axis|hyoid|cartil',l) else v,W,o)
    elif seg=='fa': faw(v,W,o,s)
    elif seg=='mc': W[:,SI[f'fi{s}00'] if 'first' in l else SI['ha'+s]]=1
    elif seg=='fi':
        f=next(k for k,n in enumerate(ORD) if n in l); k={'pro':0,'mid':1,'dis':2}[l[:3]]; k=(k+1 if k==0 else 2) if f==0 else k; W[:,SI[f'fi{s}{f}{k}']]=1
    elif seg in SI: W[:,SI[seg]]=1
    else: W[:,SI[seg+s]]=1
    return W
# ---- collect: [sid,kind,layer,side,name,v,i,segs,type,raw name,simplified?]
R=zcat.parse(); raw=[]
sd=lambda s:{'left':'L','right':'R'}.get(s.get('side'),'M')
for s in ALL:
    if s['system'] in('regions','insertions'): continue
    p=[nm(s['id'])]; q=s
    while q.get('parent') in S: q=S[q['parent']]; p.append(nm(q['id']))
    r=zcat.pick(R,s['system'],' > '.join(p).lower())
    if not r or r[0]=='x': continue
    n=nm(s['id']); 
    if n in('Lumbrical muscles of foot','Palmar interossei muscles'): continue
    v,i=G(s); sid=r[0]; d=sd(s); par=zcat.pretty(p[1]) if len(p)>1 else ''
    if n=='Superior subscapular nerve' and sid=='n_lumbar': sid='n_brachial'
    raw.append([sid,r[1],r[2],d,zcat.pretty(n),v,i,r[3],r[4],n,0])
log('source',len(raw))
# ---- parts missing from this source, fitted from the other one (BodyParts3D)
def side_of(n): return 'L' if re.search(r'\bleft\b',n,re.I) else 'R' if re.search(r'\bright\b',n,re.I) else 'M'
strip=lambda n:re.sub(' +',' ',re.sub(r'\b(left|right)\b','',n,flags=re.I)).strip()
old=collections.defaultdict(list)
for p in O.a['parts']: old[(nz(strip(p['name'])),side_of(p['name']))].append(p)
A_,B_=[],[]
al={'atlas':'atlas','axis':'axis'}
def bx(v): a,b=v.min(0),v.max(0); c=(a+b)/2; o=[v.mean(0),c]; [o.append(np.where(np.arange(3)==k,e[k],c)) for k in range(3) for e in(a,b)]; return np.array(o)
W2N={'Vertebra C3':'Third cervical vertebra','Vertebra C4':'Fourth cervical vertebra','Vertebra C5':'Fifth cervical vertebra','Vertebra C6':'Sixth cervical vertebra','Vertebra C7':'Seventh cervical vertebra','Vertebra T1':'First thoracic vertebra','Vertebra T6':'Sixth thoracic vertebra','Vertebra T10':'Tenth thoracic vertebra','Vertebra T12':'Twelfth thoracic vertebra','Vertebra L1':'First lumbar vertebra','Vertebra L2':'Second lumbar vertebra','Vertebra L3':'Third lumbar vertebra','Vertebra L4':'Fourth lumbar vertebra','Vertebra L5':'Fifth lumbar vertebra','Atlas (C1)':'Atlas','Axis (C2)':'Axis'}
OK={'b','m','o','v'}
for r in raw:
    if r[1] not in OK or r[1]=='v' : continue
    k=(nz(strip(W2N.get(r[9],r[9]))),r[3]); c=old.get(k)
    if not c or len(c)!=1: continue
    a=bx(weld(*O.get(c[0]))[0]); b=bx(r[5])
    if np.abs((a-b)).max()>.06: continue
    A_.append(a);B_.append(b)
A_,ix=np.unique(np.round(np.vstack(A_),5),axis=0,return_index=True); B_=np.vstack(B_)[ix]
warp=RBFInterpolator(A_,B_-A_,neighbors=80,smoothing=2e-3,kernel='linear'); log('matched points',len(A_))
def comps(v,i):
    n,l=CC(coo_matrix((np.ones(len(i)*2),(np.r_[i[:,0],i[:,1]],np.r_[i[:,1],i[:,2]])),(len(v),len(v))),directed=False); f=l[i[:,0]]; o=[]
    for k in range(n):
        t=i[f==k]
        if len(t)<12: continue
        u,j=np.unique(t,return_inverse=True); o.append((v[u],j.reshape(-1,3)))
    return o
BOR=[('splenius','m',1,'ax',None,'semispinalis capitis','Semispinalis capitis muscle'),('palate_m','m',2,'ax',None,'(levator|tensor) veli palatini',None),('palate_m','m',2,'ax',None,'uvular muscle','Muscle of the uvula'),('pharynx_m','m',2,'ax',None,'salpingopharyngeus','Salpingopharyngeus muscle'),('larynx_m','m',2,'ax',None,'vocalis','Vocalis muscle'),('pelvic_floor','m',2,'pelvis',None,'puborectalis','Puborectalis muscle'),('perineal_m','m',2,'pelvis',None,'superficial perineal muscle','Superficial transverse perineal muscle'),('interspinales','m',2,'ax',None,'medial lumbar intertransversarius','Medial lumbar intertransversarii'),('interspinales','m',2,'ax',None,'set of (anterior|posterior) cervical intertransversarii',None),
('foot_intr','m',1,'fo',None,'(first|second|third|fourth) lumbrical of foot',None),('interossei','m',1,'ha fi',None,'set of palmar interossei of hand','Palmar interossei muscles'),
('a_ulnar','v',0,'ua fa ha','a','anterior interosseous artery',None),('a_radial','v',0,'ua fa ha','a','radial recurrent artery',None),('a_hand','v',0,'ha fi','a','arteria (princeps pollicis|radialis indicis)',None),('a_popliteal','v',0,'th sh','a','descending genicular artery|anterior tibial recurrent artery',None),
('a_trunk','v',0,'ax','a','bronchial artery|esophageal artery',None),('a_gut','v',0,'ax','a','(dorsal|great|caudal|inferior) pancreatic artery|ileal artery|anterior superior pancreaticoduodenal artery|anterior cecal artery|posterior cecal artery',None),('a_renal','v',0,'ax','a','middle suprarenal artery',None),('a_brain','v',0,'head','a','anterior choroidal artery|posterior medial choroidal artery',None),
('v_trunk','v',0,'ax','v','set of anterior intercostal veins','Anterior intercostal veins'),('v_renal','v',0,'ax','v','suprarenal vein',None),('v_gut','v',0,'ax','v','superior rectal vein|ileal vein|pancreaticoduodenal vein',None),('v_coronary','v',0,'thorax','v','small cardiac vein|anterior cardiac vein',None),
('n_trigem','v',0,'head','n','ciliary ganglion|infratrochlear nerve|nasociliary nerve|(long|short) ciliary nerve',None),
('large_int','o',0,'pelvis',None,'rectum',None),('bile_ducts','o',0,'ax',None,'common hepatic duct|cystic duct|hepatic duct',None),('eyes','o',0,'head',None,'choroid',None),('heart','o',0,'thorax',None,'anterior leaflet of mitral valve','Anterior leaflet of left atrioventricular (mitral) valve'),
('j_larynx','j',0,'ax',None,'vocal ligament|conus elasticus|thyro-epiglottic ligament|hyo-epiglottic ligament|pharyngeal raphe|pterygomandibular raphe',None)]
def lateral(v): x=v[:,0].mean(); return 'L' if x>.004 else 'R' if x<-.004 else 'M'
for sid,kind,l,seg,ty,rx,name in BOR:
    r_=re.compile('^('+rx+')$'); seen=set(); n0=len(raw)
    for p in O.a['parts']:
        b=strip(p['name'])
        if not r_.match(b.lower()): continue
        v,i=weld(*O.get(p)); key=tuple(v.mean(0).round(4))
        if key in seen: continue
        seen.add(key); v=v+warp(v); s=side_of(p['name']); s=s if s!='M' else lateral(v); nn=name or zcat.pretty(b.replace('cecal','caecal').replace(' of foot',' muscle of foot')); raw.append([sid,kind,l,s,re.sub('^Set of a','A',re.sub('^Set of p','P',nn)),v,i,seg,ty,nn,0])
    if len(raw)==n0: print('!! none',rx)
log('with borrowed',len(raw))
# ---- small muscles and vessels neither source has, drawn as plain shapes between their real attachments
def tube(P,r,flat=1,nrm=None,n=8,k=14):
    P=np.array(P,float); t=np.linspace(0,1,len(P)); u=np.linspace(0,1,k)
    from scipy.interpolate import make_interp_spline
    C=make_interp_spline(t,P,k=min(3,len(P)-1))(u); r=np.interp(u,np.linspace(0,1,len(r)),r) if hasattr(r,'__len__') else np.full(k,r); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)
    a=np.array(nrm if nrm is not None else [0,0,1.]); v=[];f=[]
    for c,tt,rr in zip(C,T,r):
        x=np.cross(a,tt); x/=np.linalg.norm(x)+1e-9; y=np.cross(tt,x)
        for q in range(n): g=2*np.pi*q/n; v.append(c+rr*(x*np.cos(g)*flat+y*np.sin(g)))
    for a_ in range(k-1):
        for q in range(n): b=(q+1)%n; f+= [[a_*n+q,a_*n+b,(a_+1)*n+q],[a_*n+b,(a_+1)*n+b,(a_+1)*n+q]]
    v+= [C[0],C[-1]]; L=len(v)
    for q in range(n): f+=[[L-2,(q+1)%n,q],[L-1,(k-1)*n+q,(k-1)*n+(q+1)%n]]
    return np.array(v),np.array(f)
def ext(v,d): d=np.array(d,float); return v[np.argsort(-(v@d))[:6]].mean(0)
def near(v,p): return v[np.argsort(np.linalg.norm(v-np.array(p),axis=1))[:5]].mean(0)
sp=np.array([0,0,1.])
for s in 'LR':
    g=1 if s=='L' else -1; X=np.array([g,0,0.]); add=lambda sid,name,P,r,seg,flat=1,nrm=None,kind='m',l=2,ty=None:raw.append([sid,kind,l,s,name,*tube(P,r,flat,nrm),seg,ty,name,1])
    tg=V('Tongue'); hy=V('Stylohyoid muscle',s); sty=ext(hy,[0,1,-.3]); tc=tg.mean(0); side=near(tg,tc+[g*.02,0,.01]); tipt=near(tg,tc+[g*.014,0,.03])
    add('tongue_m','Styloglossus muscle',[sty,(sty+side)/2+[g*.002,-.004,0],side,tipt],[.0015,.0025,.0025,.001],'ax')
    pal=V('Soft palate'); pa=near(pal,pal.mean(0)+[g*.012,-.002,0]); add('tongue_m','Palatoglossus muscle',[pa,(pa+side)/2+[g*.005,0,-.002],near(tg,tc+[g*.02,-.003,-.008])],[.001,.0016,.001],'ax',1.6)
    ma,st=V('Malleus',s),V('Stapes',s); a=ma.mean(0); add('ear_m','Tensor tympani muscle',[a,a+[-g*.004,0,.004],a+[-g*.014,-.003,.013]],[.0004,.0009,.0006],'head'); b=st.mean(0); add('ear_m','Stapedius muscle',[b,b+[g*.0004,-.0005,-.003],b+[g*.001,-.002,-.006]],[.0003,.0008,.0005],'head')
    e=J['ear'+s]; tb=V('Temporal bone' if s=='L' else 'Temporal bone',s); par=np.vstack([V('Parietal bone',s),tb])
    for nme,o1,o2,w in(('Auricularis superior muscle',[0,.028,.002],[0,.062,.004],3.2),('Auricularis anterior muscle',[0,.014,.016],[0,.026,.044],2.4),('Auricularis posterior muscle',[0,.002,-.014],[0,.004,-.036],2)): p1,p2=near(par,e+o1)+X*.004,near(par,e+o2)+X*.0045; add('auricular_m',nme,[p1,(p1+p2)/2+X*.0015,p2],[.0016,.0024,.003],'head',w,X,l=0)
    f=V('Femur',s); k=J['knee'+s]; p0=near(f,k+[0,.105,.03])+[0,0,.003]; p1=near(f,k+[0,.055,.03])+[0,0,.006]; add('artic_genus','Articularis genus muscle',[p0,(p0+p1)/2+[0,0,.002],p1],[.0015,.0022,.0012],'th',4)
    pi=V('Pisiform bone',s); fr=V('Flexor retinaculum of wrist',s) if BY['Flexor retinaculum of wrist'] else pi; c=pi.mean(0)+[0,-.012,0]
    pa_=J['hand'+s]; n_=np.cross(pa_[5]-pa_[0],pa_[17]-pa_[0])*g; n_/=np.linalg.norm(n_); hyp=V('Abductor digiti minimi of hand',s); sgn=np.sign((hyp.mean(0)-V('Fifth metacarpal bone',s).mean(0))@n_) or 1
    top=ext(hyp,n_*sgn); med=pa_[0]*.55+pa_[9]*.45+n_*sgn*.012; ed=near(hyp,pa_[17]*.45+pa_[0]*.55+(pa_[17]-pa_[5])*.35)+n_*sgn*.003; add('hypothenar','Palmaris brevis muscle',[med,(med+ed)/2+n_*sgn*.004,ed],[.0008,.0012,.0008],'ha',9,n_,l=0)
    hb=V('Hip bone',s); isc=hb[hb[:,1]<hb[:,1].min()+.02].mean(0); cc=V('Corpus cavernosum of penis',s) if [x for x in BY['Corpus cavernosum of penis'] if x.get('side')] else V('Corpus cavernosum of penis'); cr=near(cc,isc); mid=near(cc,(cr+cc.mean(0))/2)
    add('perineal_m','Ischiocavernosus muscle',[isc+[-g*.004,.004,.004],cr+[0,-.003,0],mid],[.002,.004,.002],'pelvis',1.4)
    cs=V('Corpus spongiosum of penis'); bk=cs[np.argsort(cs[:,2])[:12]].mean(0); add('perineal_m','Bulbospongiosus muscle',[bk+[g*.003,-.006,-.004],bk+[g*.012,-.002,.012],bk+[g*.006,.012,.026]],[.0015,.003,.0015],'pelvis',2.2)
    add('perineal_m','Deep transverse perineal muscle',[isc+[-g*.006,.018,.012],[g*.014,bk[1]+.014,bk[2]+.004],[g*.001,bk[1]+.014,bk[2]+.004]],[.0015,.0025,.0015],'pelvis',2.4,[0,1,0])
    dd=V('Ductus deferens',s); te=V('Testis',s); dl=dd[np.argsort(np.linalg.norm(dd-te.mean(0),axis=1))]; hi=dd[(dd[:,2]>np.percentile(dd[:,2],80))]; hi=hi[np.argsort(-hi[:,1])[:8]].mean(0); add('perineal_m','Cremaster muscle',[hi+[g*.012,.006,0],hi+[g*.002,-.01,.004],(hi+te.mean(0))/2+[0,0,.006],te.mean(0)+[0,.016,.008]],[.0012,.0018,.0018,.002],'pelvis',1.5)
    rib=[V(n.capitalize()+' rib',s) for n in 'eighth ninth tenth eleventh twelfth'.split()]
    for a_ in range(3): pA=near(rib[a_],[g*.075,rib[a_][:,1].min()+.05,-.07]); pB=near(rib[a_+2],[g*.06,pA[1]-.05,-.07]); d_=np.array([0,0,.006]); add('intercostals',f'Subcostales, {["eighth","ninth","tenth"][a_]} rib',[pA+d_,(pA+pB)/2+d_*1.4,pB+d_],[.0012,.0016,.0012],'ax',6)
    # phrenic nerve: C4 root, over the anterior scalene, beside the heart, to the diaphragm
    sc=V('Scalenus anterior muscle',s); hr=np.vstack([V(n) for n in('Right atrium','Left ventricle','Left atrium','Right ventricle')]); dm=V('Diaphragm'); c4=V('Vertebra C4').mean(0); hs=lambda y:ext(hr[np.abs(hr[:,1]-y)<.012],X)+X*.004; y0,y1=hr[:,1].max(),hr[:,1].min(); ex=hs(y0*.45+y1*.55); dt=near(dm,[ex[0]+g*.008,y1+.03,ex[2]]); 
    raw.append(['n_phrenic','v',0,s,'Phrenic nerve',*tube([c4+[g*.022,-.004,.004],near(sc,sc.mean(0)+[0,.01,.02])+[0,0,.003],ext(sc,[-g*.5,-1,.6])+[0,-.004,.005],hs(y0-.012)+[g*.003,.02,0],ex,dt],.0011,k=40,n=6),'ax','n','Phrenic nerve',1])
az=V('Azygos vein'); lj=V('Internal jugular vein','L'); ys=np.linspace(az[:,1].min()+.02,az[:,1].max()-.05,5); P=[[.003,V('Vertebra L2')[:,1].mean(),V('Vertebra L2')[:,2].max()+.004]]+[[ .002+(.006 if k>2 else 0),y,V('Thoracic aorta')[np.argsort(abs(V('Thoracic aorta')[:,1]-y))[:20]][:,2].mean()-.002] for k,y in enumerate(ys)]
sj=lj[np.argsort(lj[:,1])[:8]].mean(0); P+=[[.018,sj[1]+.0,P[-1][2]+.012],[sj[0]-.004,sj[1]+.014,sj[2]-.008],list(sj)]
raw.append(['l_duct','l',0,'M','Thoracic duct',*tube(P,.0013,k=60,n=6),'ax',None,'Thoracic duct',1]); c=np.array(P[0]); raw.append(['l_duct','l',0,'M','Cisterna chyli',*tube([c-[0,.03,0],c-[0,.012,0],c+[0,.004,0]],[.0012,.0034,.0014],k=16),'ax',None,'Cisterna chyli',1])
# ---- split sets into their single muscles
RIB={}
for k,n in enumerate('First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split()):
    for s in 'LR': RIB[s,k]=np.vstack([V(n+' rib',s)]+([V('Costal cartilage of '+n.lower()+' rib',s)] if k<10 else []))
RT={s:(KD(np.vstack([RIB[s,k] for k in range(12)])),np.concatenate([np.full(len(RIB[s,k]),k) for k in range(12)])) for s in 'LR'}
NTH='First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth'.split()
SP={'Dorsal interossei muscles of hand':('{} dorsal interosseous muscle of hand',-1,4),'Lumbrical muscles of hand':('{} lumbrical muscle of hand',-1,4),'Palmar interossei muscles':('{} palmar interosseous muscle',-1,3),'Dorsal interossei muscles of foot':('{} dorsal interosseous muscle of foot',1,4),'Plantar interossei muscles':('{} plantar interosseous muscle',1,3)}
out=[]
for r in raw:
    if r[4] in SP or r[9] in SP:
        f,o,n=SP.get(r[4]) or SP[r[9]]; c=sorted(comps(r[5],r[6]),key=lambda x:o*abs(x[0][:,0].mean()))
        if len(c)==n:
            for k,(v,i) in enumerate(c): out.append(r[:4]+[f.format(NTH[k]),v,i]+r[7:])
            continue
        print('not split',r[4],r[3],len(c))
    if re.match('(External|Internal|Innermost) intercostal muscles|Intercostal nerves',r[9]):
        by=collections.defaultdict(list); tr,lb=RT[r[3]]
        for v,i in comps(r[5],r[6]):
            h=np.bincount(lb[tr.query(v)[1]],minlength=12); k=int(max(range(11),key=lambda k:h[k]+h[k+1])) if 'nerve' not in r[9] else None
            by[k].append((v,i))
        if None in by:
            c=sorted(by[None],key=lambda x:-x[0][:,1].max())
            for k,(v,i) in enumerate(c): out.append(r[:4]+[f'{NTH[k]} intercostal nerve',v,i]+r[7:])
        else:
            for k,c in sorted(by.items()):
                b=0;vv=[];ii=[]
                for v,i in c: vv.append(v);ii.append(i+b);b+=len(v)
                out.append(r[:4]+[f'{NTH[k]} {r[9].split()[0].lower()} intercostal muscle',np.vstack(vv),np.vstack(ii)]+r[7:])
        continue
    out.append(r)
raw=out
# the source has the two lower parts of trapezius named the wrong way round
for r in raw:
    if r[0]=='trapezius':
        up=r[5][:,1].mean()>1.4
        if re.match('Ascending|Descending',r[4]): r[4]=('Descending' if up else 'Ascending')+' part of trapezius muscle'
# the flat tendons of the obliques cover rectus abdominis: make them pieces of their own
rec={s:np.vstack([r[5] for r in raw if r[0]=='rectus_abd' and r[3]==s and 'Rectus' in r[4]]) for s in 'LR'}
out=[]
for r in raw:
    if r[0] in('ext_oblique','int_oblique'):
        v,i=r[5],r[6]; q=rec[r[3]]; ys=np.linspace(q[:,1].min(),q[:,1].max(),40)
        w=np.array([np.abs(q[np.abs(q[:,1]-y)<.012][:,0]).max() for y in ys]); w=np.convolve(np.pad(w,3,'edge'),np.ones(7)/7,'valid')+.004
        c=v[i].mean(1); m=(c[:,2]>q[:,2].min()-.03)&(np.abs(c[:,0])<np.interp(c[:,1],ys,w)); log('oblique',r[0],r[3],m.sum(),len(m))
        for nm,k in((r[4],~m),('Aponeurosis of '+r[4][0].lower()+r[4][1:].replace(' muscle',''),m)):
            u,j=np.unique(i[k],return_inverse=True); out.append(r[:4]+[nm,v[u],j.reshape(-1,3)]+r[7:])
        continue
    out.append(r)
raw=out
for r in raw:
    if r[4]=='Testis': r[0]='testes'
    if r[4]=='Hypothalamus': r[0]='hypothalamus'
# female organs (Human Reference Atlas, by way of open-anatomy-3d), moved from that model's pelvis and chest to this one's
import fem
def put(sid,s,nm,v,i,seg): raw.append([sid,'o',0,s,nm,v,i,seg,None,nm,0])
fp=fem.fit(fem.L('pelvis')[0],np.vstack([r[5] for r in raw if r[0] in('hipbone','sacrum','coccyx')]))
for sid,src,nm in(('uterus','uterus','Uterus'),('ovaries','ovary_l','Ovary'),('ovaries','ovary_r','Ovary'),('uterine_tubes','fallopian_tubes','Uterine tube'),('vagina','vagina','Vagina')):
    v,i=weld(*fem.L(src)); v=fp(v)
    if src=='fallopian_tubes':
        c=v[i].mean(1)[:,0]
        for s,m in(('L',c>0),('R',c<=0)): u,j=np.unique(i[m],return_inverse=True); put(sid,s,nm,v[u],j.reshape(-1,3),'pelvis')
    else: put(sid,{'_l':'L','_r':'R'}.get(src[-2:],'M'),nm,v,i,'pelvis')
# the source cuts one right breast in two by mistake: join it, set it on the chest muscle, and mirror it
(v1,i1),(v2,i2)=fem.L('breast_l'),fem.L('breast_r'); v,i=weld(np.vstack([v1,v2]),np.vstack([i1,i2+len(v1)])); v=v-(v.min(0)+v.max(0))/2
an=-.3; v=np.c_[v[:,0]*np.cos(an)+v[:,2]*np.sin(an),v[:,1],-v[:,0]*np.sin(an)+v[:,2]*np.cos(an)]; v+=[-.098,1.262,0]
pm=np.vstack([r[5] for r in raw if r[0]=='pec_major' and r[3]=='R']); d_,q_=KD(pm[:,:2]).query(v[:,:2],k=12); front=pm[q_][:,:,2].max(1); v[:,2]+=np.percentile(front-v[:,2],99)-.004
put('breasts','R','Mammary gland',v,i,'thorax'); put('breasts','L','Mammary gland',v*[-1,1,1],i[:,::-1],'thorax')
log('split',len(raw))
v,i=weld(*O.get(O.named('Skin')[0])); raw.append(['skin','s',0,'M','Skin',v+warp(v),i,'skin',None,'Skin',0])
# ---- bone clouds and weights
cl={}
for sid,k,l,s,n,v,i,seg,ty,rn,_ in raw:
    if k!='b' or sid in('discs','teeth'): continue
    W=rigid(seg,rn,v,s); key={'ax':'ax','thorax':'ax'}.get(seg,seg)
    if seg=='mc': key='fi' if 'irst' in rn else 'ha'
    if seg in('pelvis','head'): cl.setdefault((seg,'M'),[]).append((v,W)); key='ax'
    c=v[i].mean(1); cl.setdefault((key,'M' if key=='ax' else s),[]).append((np.vstack([v,c]),np.vstack([W,W[i[:,0]]])))
T={k:(KD(np.vstack([z[0] for z in x])),np.vstack([z[1] for z in x])) for k,x in cl.items()}
def lap(v,i,W,n):
    e=np.vstack([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),len(v))).tocsr(); d=np.maximum(np.asarray(A.sum(1)).ravel(),1)
    for _ in range(n): W=.4*W+.6*(A@W)/d[:,None]
    return W
ARM,LEG=('ua','fa','ha','fi'),('th','sh','fo')
def auto(v,s):
    ks=[k for k in T if k[1] in('M',s) or s=='M']; D=np.array([T[k][0].query(v)[0] for k in ks])
    c=collections.Counter(ks[j] for j in D.argmin(0)); n=len(v); arm=sum(c[k] for k in ks if k[0] in ARM+('gi',)); leg=sum(c[k] for k in ks if k[0] in LEG+('pelvis',)); o=[k for k in c if c[k]>.04*n]
    if arm>=leg: o=[k for k in o if k[0] not in LEG+('pelvis',)] or o
    elif v[:,1].mean()<1.0: o=[k for k in o if k[0] not in ARM+('gi',)] or o
    return o
def muscle(seg,v,i,s):
    if s=='M': s='L' if v[:,0].mean()>=0 else 'R'
    W=np.zeros((len(v),len(SEG)))
    if seg=='skin': segs=[('ax','M')]+[(g,q) for g in('ua','fa','ha','fi','th','sh','fo') for q in 'LR']
    elif seg=='-': segs=auto(v,s)
    else: segs=[(g,'M' if g in('ax','pelvis','head') else s) for g in seg.split()]
    if segs==[('ax','M')]: axw(v,W,np.ones(len(v))); return W
    D=[]
    for g in segs: d,ix=T[g][0].query(v,k=6); wq=1/(d+.004); D.append((d.min(1),ix,wq/wq.sum(1,keepdims=True)))
    ds=np.array([d[0] for d in D]); w=1/(ds+.006)**(3 if seg!='skin' else 4); w/=w.sum(0)
    for g,(d,ix,wq),wk in zip(segs,D,w):
        if g[0]=='ax': axw(v,W,wk)
        elif g[0]=='fa': faw(v,W,wk,g[1])
        else: W+=wk[:,None]*(T[g][1][ix]*wq[:,:,None]).sum(1)
    return lap(v,i,W,6)
# ---- detail budget
DEN={'b':1/2.3e-5,'m':1/2.7e-5,'o':1/4.0e-5,'v':1/2.6e-5,'j':1/3.0e-5,'l':1/3.0e-5,'s':1/2.2e-4}
CAP={'breasts':3600,'brain':700,'cerebellum':450,'deep_brain':420,'trachea':500,'intercostals':520,'small_int':4200,'j_fingers':900,'j_foot':700}
def job(a):
    q,(sid,kind,layer,s,n,v,i,seg,ty,rn,made)=a
    ar=np.linalg.norm(np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]),axis=1).sum()/2; tgt=int(np.clip(ar*DEN[kind]+70,90,CAP.get(sid,2600)))
    if kind=='v': tgt=int(np.clip(ar*DEN[kind]+len(i)*.12+40,70,1300))
    if kind=='s': tgt=12000
    if kind in 'mbo': tgt=max(tgt,900 if sid in('uterus','vagina','ovaries','testes') else {'breasts':3600,'uterine_tubes':700}.get(sid,0),{'m':240,'b':170,'o':130}[kind])
    if n in('Retina','Choroid','Vitreous body','Posterior segment of eyeball'): v=v.mean(0)+(v-v.mean(0))*{'Choroid':.965,'Retina':.94}.get(n,.9)
    if len(i)>tgt: v2,i2=fs.simplify(v.astype(np.float32),i.astype(np.int32),1-tgt/len(i),agg=4); v3,i3=weld(np.asarray(v2,float),np.asarray(i2,int)); v,i=(v3,i3) if len(i3)>12 else (v,i)
    u,j=np.unique(i,return_inverse=True); v=v[u]; i=j.reshape(-1,3)
    # order by first use, so neighbours sit together
    fl=i.ravel(); _,fi=np.unique(fl,return_index=True); od=np.argsort(fi); rk=np.empty(len(od),int); rk[od]=np.arange(len(od)); v=v[od]; i=rk[i]
    fn=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]); N=np.zeros_like(v)
    for k in range(3): np.add.at(N,i[:,k],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-20
    if kind=='l' and sid!='l_duct': v=v+N*.0011
    W=rigid(seg,rn,v,s) if kind=='b' or kind in'ov' and seg in('head','thorax','pelvis') or seg=='head' else muscle(seg,v,i,s)
    if sid in('kidneys','adrenals','spleen','gallbladder','bladder','thyroid','teeth') or kind=='l' and sid!='l_duct' or 'bursa' in n.lower(): W=np.tile(W.mean(0),(len(v),1))
    o=np.argsort(-W,axis=1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); qw=np.floor(w*255).astype(int); qw[:,0]+=255-qw.sum(1); o[qw==0]=0
    c=v-v.mean(0); ax=np.linalg.svd(c[::max(1,len(c)//800)],full_matrices=False)[2][0]
    mt=dict(nm=n,s=sid,k=kind,l=layer,d=s,a=ax.round(2).tolist(),c=((v.min(0)+v.max(0))/2).round(4).tolist(),r=round(float(np.linalg.norm(v.max(0)-v.min(0))/2),4),g=max(SEG,key=lambda g:W[:,SI[g]].sum()))
    if ty: mt['t']=ty
    if made: mt['x']=1
    return mt,v.astype('f4'),N.astype('f4'),o.astype('u1'),qw.astype('u1'),i.astype('i4')
CORE='bmos'; order=sorted(range(len(raw)),key=lambda q:('bmosvjl'.index(raw[q][1]),q)); raw=[raw[q] for q in order]
if __name__=='__main__':
    with Pool(4) as P: res=P.map(job,list(enumerate(raw)),chunksize=16)
    log('meshed'); tot=collections.Counter(); 
    for x in res: tot[x[0]['k']]+=len(x[5]); tot['v'+x[0]['k']]+=len(x[1])
    print(dict(tot),'tris',sum(len(x[5]) for x in res),'verts',sum(len(x[1]) for x in res),'parts',len(res))
    import pickle; pickle.dump((res,{k:np.round(x,4).tolist() for k,x in J.items()},SEG),open('zres.pkl','wb')); log('done')
