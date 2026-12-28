# Draws the picture sheets used by the buttons and cards, from the app's own model.
import sys,base64,json,io
from PIL import Image
from shot import run
JS=r'''
async()=>{const S=VE.S,A=VE.A,P=VE.parts,by=VE.bySid,T=VE.target;while(!A.have.v)await new Promise(r=>setTimeout(r,200));
window.requestAnimationFrame=()=>0;VE.go('explore');document.getElementById('start').style.display='none';const st=document.getElementById('stage');
VE.reelTo(0);VE.S.idle=false;st.style.cssText='position:fixed;inset:0;width:400px;height:400px;margin:0';window.__noreel=1;
const gl=document.getElementById('gl');
const snap=(ctx,x,y,c)=>{S.thumb=S.thumb||new Set();S.offX=T.offX=0;S.offY=0;T.offY=0;for(const k of['yaw','pitch','cx','cy','cz','h'])S[k]=T[k];S.zoom=1;for(const p of P){p.vis=null;p.hi=0;p.ac=null}
 for(let i=0;i<(S.settle||2);i++){VE.step();if(S.ctr){const q=S.ctr();T.cx=S.cx=q[0];T.cy=S.cy=q[1];T.cz=S.cz=q[2]}S.yaw=T.yaw;S.pitch=T.pitch;S.offX=0;S.offY=0}
 const a=document.getElementById('gl');ctx.clearRect(x,y,c,c);ctx.drawImage(a,0,0,a.width,a.height,x,y,c,c)};
const C=192,cols=8,keys=[];const shots=[];const add=(k,f)=>{keys.push(k);shots.push(f)};
const base=v=>{S.iso=false;S.demo=null;S.noGhost=false;S.lab.e=0;S.thumb=new Set();S.settle=2;A.fat=0;S.ctr=null;VE.focus(null);VE.setView_(v);S.view=v;T.offY=0;T.offX=0};
const bust=()=>Object.assign(T,{yaw:.35,pitch:.05,cx:0,cy:1.40,cz:0,h:.92});
for(const[k]of VE.REEL)add('r_'+k,()=>{if(k=='burst'){base('muscles');Object.assign(T,{yaw:.35,pitch:.05,cx:0,cy:1.2,cz:0,h:1.75});S.lab.e=.5;S.settle=40}else{base(k);bust();if(k=='flow')A.fat=.003}});
for(const v of['bones','muscles','deep','organs','endocrine','vessels','nerves','lymph','joints'])add('v_'+v,()=>{base(v);bust();A.fat={vessels:.0035,nerves:.004,lymph:.007}[v]||0;if(v=='endocrine')S.thumb=new Set(GLANDS);if(v=='organs')Object.assign(T,{cy:1.2,h:.78});if(v=='endocrine')Object.assign(T,{cy:1.3,h:1.0});if(v=='joints')Object.assign(T,{cy:.48,cx:.1,h:.34,yaw:-.3})});
for(const v of Object.keys(SYS))add('y_'+v,()=>{base(v);if(v=='endocrine')S.thumb=new Set(GLANDS);S.mode='explore';const app=document.getElementById('app');VE.aim(null);T.h*=.72;if(v=='digestive'||v=='breathing')T.h*=.95});
for(const l of LESSONS)add('l_'+l.id,()=>{base(l.view);S.thumb=new Set(l.steps.map(s=>s[0]));const F={arm:[.45,1.28,.2,.62],trunk:[.3,1.2,0,.75],back:[Math.PI-.3,1.25,0,.8],legs:[.4,.55,0,1.25],skeleton:[.35,.9,0,1.9],hand:[.1,.78,.3,.3],face:[-.7,1.62,0,.36],organs:[.3,1.15,0,.72],glands:[.3,1.32,0,1.0],meal:[.3,1.2,0,.9],breath:[.35,1.4,0,.75]}[l.id];if(/organs|glands|meal|breath|skeleton/.test(l.id))S.thumb=new Set();if(l.id=='hand'){VE.aim('capitate','L');T.h=.27;S.ctr=()=>VE.rig.P.handL[9];S.thumb=new Set()}else Object.assign(T,{yaw:F[0],cy:F[1],cx:F[2],h:F[3],pitch:.05,cz:0})});
for(const z of PUZZLES)add('z_'+z[0],()=>{base(z[2]);if(z[0]=='wrist'){VE.aim('capitate','L');T.h=.13;S.lab.e=.12;S.ctr=()=>VE.lab.at(by.capitate.find(p=>p.d=='L'))}else{Object.assign(T,{yaw:.35,pitch:.05,cx:0,cy:1.2,cz:0,h:1.5});S.lab.e=.55;if(z[2]=='organs')Object.assign(T,{h:1.0,cy:1.25})}S.settle=40});
for(const m in MOVES)add('m_'+m,()=>{base('muscles');VE.aimMove(m);S.demo={m,t0:performance.now()/1000-1.7,dur:3.4};S.noGhost=true;S.settle=16;if(m!='fist'&&m!='openHand')T.h*=/shAbd|shFlex/.test(m)?1.12:1.0;else T.h=.4,S.ctr=()=>VE.rig.P.wristL});
add('x_front',()=>{base('bones');S.view='endocrine';Object.assign(T,{yaw:0,pitch:0,cx:0,cy:.88,cz:0,h:1.95})});
const only=window.__only;S.thumb=new Set();
const sa=document.createElement('canvas'),rowsA=Math.ceil(keys.length/cols);sa.width=C*cols;sa.height=C*rowsA;const ca=sa.getContext('2d');
if(only!=2)for(let i=0;i<keys.length;i++){shots[i]();const d=S.demo;if(d)d.t0=performance.now()/1000-1.7;snap(ca,i%cols*C,Math.floor(i/cols)*C,C)}
let sp=null,pk=[],colsP=20,rowsP=1;const D=112;
if(only!=1){pk=Object.keys(INFO);rowsP=Math.ceil(pk.length/colsP);sp=document.createElement('canvas');sp.width=D*colsP;sp.height=D*rowsP;const cp=sp.getContext('2d');
 pk.forEach((s,i)=>{base(VE.vf(s));S.thumb=new Set();const L=by[s].some(p=>p.d=='L')?'L':null;S.keep=0;VE.focus(s,L);S.iso=true;S.lab.tool='look';T.h=Math.max(.006,T.h/1.62);const ps=by[s].filter(p=>(!L||p.d==L||p.d=='M'));const lo=[9,9,9],hi=[-9,-9,-9];for(const p of ps)for(let k=0,w=VE.lab.at(p);k<3;k++){lo[k]=Math.min(lo[k],w[k]-p.r*.85);hi[k]=Math.max(hi[k],w[k]+p.r*.85)}T.cx=(lo[0]+hi[0])/2;T.cy=(lo[1]+hi[1])/2;T.cz=(lo[2]+hi[2])/2;T.h=Math.max(hi[0]-lo[0],hi[1]-lo[1],.01)*1.12;A.fat=/[vlj]/.test(INFO[s].kind)?Math.min(.004,T.h*.007):0;S.settle=1;snap(cp,i%colsP*D,Math.floor(i/colsP)*D,D)})}
return{a:sa.toDataURL(),p:sp&&sp.toDataURL(),keys,pk,cols,rowsA,colsP,rowsP}}'''
def f(pg):
    pg.set_default_timeout(560000)
    m=int(sys.argv[1]); pg.evaluate(f"window.__only={m}")
    r=pg.evaluate(JS); O='../'
    im=lambda d:Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA'); G=[min(255,int(255*(i/255)**.74*1.04)) for i in range(256)]; im=lambda d,f=im:f(d).point(G*3+list(range(256)))
    if m==1: im(r['a']).save(O+'thumbs-a.webp',quality=82,method=6)
    if r['p']: im(r['p']).save(O+'thumbs-p.webp',quality=80,method=6); json.dump(r['pk'],open('pk.json','w'))
    if m==2: return
    pk=json.load(open('pk.json')); import math
    open(O+'thumbs.js','w').write('window.THUMBS='+json.dumps({'cols':r['cols'],'rowsA':r['rowsA'],'colsP':20,'rowsP':math.ceil(len(pk)/20),'a':{k:i for i,k in enumerate(r['keys'])},'p':{k:i for i,k in enumerate(pk)}},separators=(',',':'))+';\n')
run(f,900,900)
