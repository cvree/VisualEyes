// Hands-on tools for the 3D model: pull, peel, pose, explode, slice and the puzzles.
// Every part has an offset in reference space, so a moved part still follows its limb.
function makeLab(E){
const {S,$,esc,parts,bySid,rig,A,proj,isLive,now,target}=E,add=V.add,sub=V.sub,mul=V.mul,J=rig.J;
const TOOLS={look:'Turn',pull:'Pull',peel:'Peel',pose:'Pose'},AX={front:[[0,0,1],.17,-.17,{yaw:.3,pitch:0}],side:[[1,0,0],.46,-.46,{yaw:-1.15,pitch:0}],top:[[0,1,0],1.78,.02,{yaw:.35,pitch:.8}]};
const L=S.lab={tool:'look',e:0,panel:null,axis:'front',cut:0,one:false,P:null,undo:[],msg:''};
let grab=null,pm=new Moves(),puz=null,back=null,layerNo=0;
const zero=[0,0,0],dirty=()=>L.undo.length||L.e>.01||L.cut>0||L.P;
parts.forEach((p,i)=>{p.id=i;p.off=[0,0,0];p.drag=zero;p.gone=0;p.sc=1;p.ex=explode(p);p.name=p.nm||''});

// where a part travels when the body is pulled apart
function explode(p){const c=p.c,g=p.g,s=g.match(/^(?:ua|fa|ha|fi|th|sh|fo|gi)([LR])/)?.[1],sg=s=='L'?1:s=='R'?-1:0,k=g.slice(0,2),m=p.k=='m',depth=m?[.16,.10,.05][Math.min(2,p.l)]:p.k=='v'||p.k=='l'?.03:p.k=='j'?.045:0;let o=[0,(c[1]-.95)*.3,0];
 const from=(a,q)=>mul(sub(c,a),q),axis=(a,b)=>{const d=V.norm(sub(b,a)),r=sub(sub(c,a),mul(d,V.dot(sub(c,a),d)));return V.len(r)<.006?[0,0,1]:V.norm(r)};
 if(k=='ha'||k=='fi')return add(add(o,[sg*.36,-.08,0]),add(from(J['wrist'+s],.95),mul([0,0,1],m?.05:0)));
 if(k=='fo')return add(add(o,[sg*.13,-.02,0]),add(from(J['ankle'+s],.8),mul([0,-1,.4],m?.05:0)));
 if(k=='ua'||k=='fa'){const[a,b]=k=='ua'?['shoulder','elbow']:['elbow','wrist'];return add(add(o,[sg*(k=='ua'?.24:.32),k=='ua'?0:-.03,0]),mul(axis(J[a+s],J[b+s]),depth||(k=='fa'?.025:0)))}
 if(s&&(k=='th'||k=='sh')){const[a,b]=k=='th'?['hip','knee']:['knee','ankle'];return add(add(o,[sg*.12,0,0]),mul(axis(J[a+s],J[b+s]),depth||(k=='sh'?.02:0)))}
 if(g=='head')return add(add(o,[0,.05,0]),from([0,1.6,-.01],p.k=='o'?.25:m?1.25:.85));
 if(p.k=='o')return add(o,add(from([0,1.12,.02],.75),[0,0,.16]));
 if(p.k=='b'&&/thoracic|lumbar|discs|cervical|sacrum/.test(p.s))return add(o,[0,0,-.05]);
 const r=axis([0,1,-.03],[0,2,-.03]),q=m?depth*1.25:p.k=='b'?.09:.03;return add(add(o,mul(r,q)),[sg*.09,0,0])}

// ---- screen to world to reference space
const wpp=()=>S.h/S.zoom/E.dim()[1],rowOf=r=>[E.nview[r],E.nview[3+r],E.nview[6+r]];
const drift=(dx,dy)=>add(mul(rowOf(0),dx*wpp()),mul(rowOf(1),-dy*wpp()));
function inv(g,v){const m=rig.get(g),a=[m[0],m[4],m[8]],b=[m[1],m[5],m[9]],c=[m[2],m[6],m[10]],d=V.dot(a,V.cross(b,c));return[V.dot(v,V.cross(b,c))/d,V.dot(v,V.cross(c,a))/d,V.dot(v,V.cross(a,b))/d]}
const toRef=(g,w)=>{const m=rig.get(g);return inv(g,[w[0]-m[3],w[1]-m[7],w[2]-m[11]])};
const at=p=>rig.at(p.g,add(p.c,p.off)),home=p=>rig.at(p.g,p.c);
const group=p=>parts.filter(q=>q.s==p.s&&q.d==p.d&&(!L.one||q.nm==p.nm));
const keep=f=>{L.undo.push(f);if(L.undo.length>60)L.undo.shift();draw()};
const label=(p,one)=>one&&p.name?p.name:INFO[p.s].name;

// ---- body posing
const jointsOf={wrist:s=>['wrist'+s,'hand'+s],ankle:s=>['ankle'+s,'heel'+s,'toe'+s]};
const copy=P=>{const o={};for(const k in P)o[k]=k.startsWith('hand')?P[k].map(p=>[...p]):[...P[k]];return o};
const mapJ=(P,ks,f)=>{for(const k of ks)P[k]=k.startsWith('hand')?P[k].map(f):f(P[k])};
function swing(P,ks,pv,a,b){const ax=V.cross(V.norm(a),V.norm(b)),l=V.len(ax);if(l<1e-6)return;const an=Math.atan2(l,V.dot(V.norm(a),V.norm(b))),k=V.norm(ax);mapJ(P,ks,p=>add(pv,V.rot(sub(p,pv),k,an)))}
const pole={};
function bend(P,s,arm,t,fixEnd){const[a,m,e]=arm?['shoulder','elbow','wrist']:['hip','knee','ankle'],A0=P[a+s],l1=V.len(sub(J[m+s],J[a+s])),l2=V.len(sub(J[e+s],J[m+s])),d=sub(t,A0),n=V.norm(d);
 const lo=Math.sqrt(l1*l1+l2*l2-2*l1*l2*Math.cos(.62)),len=clamp(V.len(d),lo,l1+l2-.0015),x=(l1*l1-l2*l2+len*len)/(2*len),h=Math.sqrt(Math.max(0,l1*l1-x*x));
 let q=pole[a+s]||(arm?[0,-1,-.4]:[0,.1,1]);q=sub(q,mul(n,V.dot(q,n)));if(V.len(q)<.12)q=sub(arm?[0,0,-1]:[0,1,.2],mul(n,V.dot(arm?[0,0,-1]:[0,1,.2],n)));q=V.norm(q);pole[a+s]=add(mul(q,.9),mul(arm?[0,-1,-.4]:[0,.1,1],.1));
 const M=add(A0,add(mul(n,x),mul(q,h))),X=add(A0,mul(n,len)),old=sub(P[e+s],P[m+s]),dm=sub(X,P[e+s]);P[m+s]=M;mapJ(P,jointsOf[e](s),p=>add(p,dm));if(!fixEnd)swing(P,jointsOf[e](s),P[e+s],old,sub(X,M))}
const FC=['nose','eyeL','eyeR','earL','earR','mouthL','mouthR'],UP=['shoulderL','shoulderR','elbowL','elbowR','wristL','wristR','handL','handR',...FC];
const HANDLE={head:P=>V.mid(P.earL,P.earR),chest:P=>V.mid(P.shoulderL,P.shoulderR),hips:P=>V.mid(P.hipL,P.hipR)};for(const j of['elbow','wrist','knee','ankle'])for(const s of['L','R'])HANDLE[j+s]=P=>P[j+s];
function poseBy(h,d,dx,dy){const P=L.P,s=h.slice(-1),j=h.slice(0,-1),T=rowOf(2);
 if(h=='head'){const c=[0,0,0].map((_,i)=>(P.shoulderL[i]+P.shoulderR[i])/2+(i==1?.09:0)),z=V.norm(sub(P.nose,V.mid(P.earL,P.earR)));const yw=Math.atan2(z[0],z[2]),pt=Math.asin(clamp(z[1],-1,1)),sg=T[2]<-.2?-1:1;const a=clamp(yw+dx*.012*sg,-1.2,1.2)-yw,b=clamp(pt-dy*.008,-.7,.6)-pt;mapJ(P,FC,p=>add(c,V.rot(V.rot(sub(p,c),[0,1,0],a),V.norm(V.cross([0,1,0],z)),-b)))}
 else if(h=='chest'){const c=V.mid(P.hipL,P.hipR),v=sub(HANDLE.chest(P),c),n=add(v,d),u=V.norm(n);if(u[1]<.45)return;swing(P,UP,c,v,n)}
 else if(h=='hips'){const q=[d[0]*.6,d[1],d[2]*.6],y=V.mid(P.hipL,P.hipR)[1]+q[1];if(y>.9||y<.42)q[1]=0;const ank={L:P.ankleL,R:P.ankleR};mapJ(P,[...UP,'hipL','hipR'],p=>add(p,q));for(const k of['L','R'])bend(P,k,false,ank[k],true)}
 else if(j=='wrist'||j=='ankle')bend(P,s,j=='wrist',add(P[h],d));
 else{const a=j=='elbow'?'shoulder':'hip',e=j=='elbow'?'wrist':'ankle',v=sub(P[h],P[a+s]),n=mul(V.norm(add(v,d)),V.len(v)),old=P[h];pole[a+s]=null;swing(P,[h,...jointsOf[e](s)],P[a+s],v,n)}}
// the same movement detector that watches the camera watches the posed model
function modelLm(P){const h=s=>P['hand'+s],lm=p=>({x:.5+p[0]*.4,y:(1.9-p[1])*.5,z:-p[2]*.4,v:.95});const j=[P.nose,P.eyeL,P.eyeL,P.eyeL,P.eyeR,P.eyeR,P.eyeR,P.earL,P.earR,P.mouthL,P.mouthR,P.shoulderL,P.shoulderR,P.elbowL,P.elbowR,P.wristL,P.wristR,h('L')[17],h('R')[17],h('L')[5],h('R')[5],h('L')[2],h('R')[2],P.hipL,P.hipR,P.kneeL,P.kneeR,P.ankleL,P.ankleR,P.heelL,P.heelR,P.toeL,P.toeR],o=V.mid(P.hipL,P.hipR);return{lm:j.map(lm),wl:j.map(p=>sub(p,o)),hands:{}}}
function pose(){if(back){const k=Math.min(1,(now()-back.t)/.45);const P={},e=k*k*(3-2*k);for(const q in back.a)P[q]=q.startsWith('hand')?back.a[q].map((p,i)=>V.lerp(p,back.b[q][i],e)):V.lerp(back.a[q],back.b[q],e);if(k>=1)back=null;return P}return L.P}
function working(t){if(!L.P||S.demo)return;pm.update(modelLm(L.P),rig,t);E.activation(pm);let b=null;for(const m in MOVES){const v=pm.get(m);if(v>.4&&(!b||v>b[1]))b=[m,v]}const n=b?MOVES[b[0]].name:'';if(n!=L.move){L.move=n;hint()}}

// ---- pointer: returns true when a tool takes the drag
const hitAt=(x,y,r)=>{const[u,v]=E.toFrac(x,y);return A.pick(rig,E.view,E.nview,u,v,r||.012)[0]};
function down(x,y,touch){endDemo();grab=null;if(isLive())return false;
 if(puz){const[W,H]=E.dim();if(puz.done)return false;if(y>H-puz.tray){const i=Math.floor(x/W*puz.slots.length),g=puz.slots[i];if(g){grab={kind:'puz',g,x,y,lift:touch?46:0};E.tick();E.speak(g.name);return true}}return false}
 if(S.mode!='explore')return false;
 if(L.tool=='pose'){const P=L.P||rig.P;let b=null;for(const h in HANDLE){const q=proj(HANDLE[h](P)),d=Math.hypot(q[0]-x,q[1]-y);if(d<34&&(!b||d<b.d))b={h,d}}if(b){const was=L.P;if(!L.P){L.P=copy(rig.P);pm=new Moves()}back=null;const old=copy(L.P);grab={kind:'pose',h:b.h,x,y,save:()=>keep(()=>{L.P=was?old:null})};S.demo=null;return true}return false}
 if(L.tool=='pull'){const h=hitAt(x,y);if(h){const p=parts[h.id],g=group(p),old=g.map(q=>q.drag);grab={kind:'pull',p,g,x,y,save:()=>keep(()=>g.forEach((q,i)=>q.drag=old[i]))};return true}}
 return false}
function move(x,y,dx,dy,moved){if(!grab)return false;if(grab.kind!='puz'&&moved<5&&!grab.on){return true}const d=drift(dx,dy);
 if(!grab.on){grab.on=true;if(grab.kind=='pull'){const p=grab.p;if(S.focus?.s!=p.s||S.focus.d!=p.d){E.focus(p.s,p.d=='M'?null:p.d,true);store(p.s);E.panel();E.speak(label(p,L.one))}S.focus.nm=L.one?p.nm||null:null;S.noGhost=true;S.iso=false}}
 grab.x=x;grab.y=y;if(grab.kind=='pull')for(const q of grab.g)q.drag=add(q.drag,inv(q.g,d));else if(grab.kind=='pose')poseBy(grab.h,d,dx,dy);return true}
const store=s=>E.seen(s);
function up(moved){const g=grab;grab=null;if(!g)return false;if(g.kind=='puz'){dropPiece(g);return true}if(!g.on)return false;
 if(g.kind=='pull'){g.save();if(V.len(g.p.drag)<.035&&V.len(g.p.drag)>0){g.g.forEach(q=>q.drag=zero);E.tick()}S.noGhost=true}else g.save();return true}
function tapPart(h){if(L.tool!='peel'||!h)return false;remove(group(parts[h.id]),label(parts[h.id],L.one));return true}
function remove(g,n){g.forEach(q=>q.gone=1);E.tick();L.msg='Removed '+n;S.focus=null;S.iso=false;keep(()=>{g.forEach(q=>q.gone=0);L.msg=''});E.panel()}
const LAY=[['the surface muscles',p=>p.k=='m'&&p.l==0],['the middle muscles',p=>p.k=='m'&&p.l==1],['the deep muscles',p=>p.k=='m'&&p.l>1],['the rib cage',p=>p.s=='ribs'||p.s=='sternum'],['the organs',p=>p.k=='o'],['the blood vessels and nerves',p=>/[vjl]/.test(p.k)]];
function nextLayer(){for(const[n,f]of LAY){const g=parts.filter(p=>f(p)&&!p.gone&&E.baseVis(p)>.5);if(g.length)return remove(g,n)}L.msg='Only bones are left';draw()}
function undo(){const f=L.undo.pop();if(f)f();draw()}
function putBack(){for(const p of parts){p.drag=zero;p.gone=0}if(L.P){back={a:L.P,b:rig.pose(null,0),t:now()};L.P=null}for(const k in pole)delete pole[k];L.undo=[];L.e=0;L.cut=0;L.panel=null;L.msg='';L.move='';S.act={};A.cut=[0,0,0,1];S.iso=false;camera_(true);draw()}
function reset(){if(puz)endPuzzle(true);const d=dirty();L.tool='look';L.one=false;if(d)putBack();else{L.panel=null;L.msg='';draw()}}

// ---- each frame
const inside=()=>!isLive()&&!puz&&(L.e>.02||L.cut>0||L.tool=='peel'||parts.some(p=>p.gone));
let inT=false,vAll=false;function frame(t,dt){inT=inside();vAll=inT&&L.e<.02;const q=Math.min(1,dt*9),fast=Math.min(1,dt*22);working(t);if(puz)puzzleFrame(t,dt,fast);
 const held=grab?.kind=='pull'?new Set(grab.g):null,alive=!isLive()&&!puz&&t>0&&!matchMedia('(prefers-reduced-motion:reduce)').matches,hb=alive?beat(t):0,br=alive?.5+.5*Math.sin(t*1.5):0;parts.forEach((p,i)=>{if(!p.pz){let w=p.drag;if(L.e>0)w=add(w,mul(p.ex,L.e));if(p.gone)w=add(w,mul(V.len(p.ex)>.02?V.norm(p.ex):[0,0,1],.3));const k=held?.has(p)?1:q;for(let c=0;c<3;c++){const d=w[c]-p.off[c];p.off[c]=Math.abs(d)<1e-5?w[c]:p.off[c]+d*k}p.sc+=(1-p.sc)*q}
  A.val(i,4,0,p.off[0]);A.val(i,4,1,p.off[1]);A.val(i,4,2,p.off[2]);A.val(i,4,3,p.sc-1+(p.s=='heart'||p.s=='a_coronary'?hb*.045:p.s=='lungs'?br*.022:0))})}
// the heart beats and the lungs breathe
const beat=t=>{const k=t*1.15%1;return Math.exp(-(((k-.12)/.06)**2))+.55*Math.exp(-(((k-.34)/.07)**2))};
const visOf=(p,v)=>{if(puz)return p.pz?(p.pz.on?1:0):puz.hide(p)?0:v;if(p.gone)return 0;if(inT){if(p.k=='o'&&!E.hid(p)&&!PRIVATE.has(p.s)&&(S.view=='muscles'||S.view=='deep'))return 1;if(p.k=='v'&&vAll&&(S.view=='muscles'||S.view=='deep'))return 1;if(p.k=='s')return 0}return v};
function overlay(fc,t){if(isLive())return endDemo();const W=E.dim()[0];
 if(puz)return puzzleOverlay(fc,t);if(dm)demoStep(fc,t);
 fc.lineWidth=2;fc.setLineDash([5,6]);fc.strokeStyle='#ffffffb0';const seen=new Set();for(const p of parts){if(p.gone||p.drag===zero||V.len(p.drag)<.05)continue;const k=p.s+p.d+(p.nm||'');if(seen.has(k)||seen.size>14)continue;seen.add(k);const a=proj(home(p)),b=proj(at(p));fc.beginPath();fc.moveTo(a[0],a[1]);fc.lineTo(b[0],b[1]);fc.stroke()}fc.setLineDash([]);
 if(L.tool=='pose'&&S.mode=='explore'&&!S.demo&&rig.P)for(const h in HANDLE){const q=proj(HANDLE[h](rig.P)),on=grab?.h==h;fc.beginPath();fc.arc(q[0],q[1],on?17:12,0,7);fc.fillStyle=on?'#ffdf3d':'#ffffff40';fc.fill();fc.lineWidth=3;fc.strokeStyle=on?'#1f1a00':'#ffffff';fc.stroke()}}

// ---- a finger on the body shows what each tool does, once, until the first touch
let dm=null;const shown={},HAND=new Path2D('M9 11V5a2 2 0 0 1 4 0v5l5 1.200a2.500 2.500 0 0 1 2 2.800l-.8 5a3 3 0 0 1-3 2.500h-4a3 3 0 0 1-2.300-1L5 15.500a1.600 1.600 0 0 1 2.300-2.200z');
function demo(k,force){endDemo();if(!force&&(E.quiet||shown[k])||isLive()||puz||matchMedia('(prefers-reduced-motion:reduce)').matches)return;shown[k]=1;dm={k,t0:now()+(k=='tap'?1.5:.35),ps:parts.filter(p=>p.s==(k=='peel'?'pec_major':'deltoid')&&p.d=='L'),yaw:S.yaw}}
function endDemo(){if(!dm)return;const d=dm;dm=null;if(d.on){if(d.k=='pull')d.ps.forEach(p=>p.drag=zero);if(d.k=='peel')d.ps.forEach(p=>p.gone=0)}}
function demoStep(fc,t){const T=t-dm.t0;if(S.focus||S.mode!='explore'||$('app').classList.contains('intro')||dm.k!='tap'&&T>3.4||T>14)return endDemo();if(T<0)return;const big=dm.ps.reduce((a,p)=>a.r>b_(p).r?a:p,dm.ps[0]);if(!big||E.baseVis0(big)<.5&&dm.k!='peel')return endDemo();const q=proj(home(big)),k=T/3.4,e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};let x=q[0],y=q[1],press=0,al=Math.min(1,T*4);
 if(dm.k=='tap'){const c=T%2;press=e((c-.5)*5)*e((1.2-c)*5);if(c>.7&&c<1.7){const f=(c-.7);fc.lineWidth=3*(1-f)+.5;fc.strokeStyle=`rgba(255,223,61,${1-f})`;fc.beginPath();fc.arc(x,y,8+f*46,0,7);fc.stroke()}}
 else if(dm.k=='pull'){dm.on=true;const g=e((k-.15)*2.6)*e((1-k)*3.5);dm.ps.forEach(p=>p.drag=mul([.17,.06,.05],g));x+=.17/wpp()*g*nx();y-=.06/wpp()*g;press=k<.85?1:0}
 else if(dm.k=='peel'){dm.on=true;const g=k>.3&&k<.78?1:0;dm.ps.forEach(p=>p.gone=g);press=k>.2&&k<.42?1:0}
 else if(dm.k=='look'){const g=Math.sin(k*Math.PI*2);x+=g*70;S.yaw=dm.yaw+g*.55;target.yaw=S.yaw;press=1}
 else if(dm.k=='pose'){const h=proj(HANDLE[Object.keys(HANDLE).find(h=>/wristL|handL/.test(h))||Object.keys(HANDLE)[0]](rig.P)),g=e((k-.1)*1.6);x=h[0]+g*30;y=h[1]-g*90;press=1;fc.lineWidth=3;fc.setLineDash([4,7]);fc.strokeStyle='#ffdf3d';fc.beginPath();fc.moveTo(h[0],h[1]);fc.lineTo(h[0]+30,h[1]-90);fc.stroke();fc.setLineDash([])}
 if(k>.88&&dm.k!='tap')al*=(1-k)/.12;fc.save();fc.globalAlpha=Math.max(0,al);if(press>.4){fc.fillStyle='#ffdf3d66';fc.beginPath();fc.arc(x,y,17,0,7);fc.fill()}const z=1.75-.18*press;fc.translate(x-11*z,y-3.500*z);fc.scale(z,z);fc.shadowColor='#000a';fc.shadowBlur=10;fc.fillStyle='#fff';fc.fill(HAND);fc.shadowBlur=0;fc.lineWidth=1;fc.strokeStyle='#04262a';fc.stroke(HAND);fc.restore()}
const b_=p=>p,nx=()=>E.nview[0]>=0?1:-1;

// ---- step through the parts: rows from head to foot, each row from the left of the screen to the right
const KIND={bones:'bone',muscles:'muscle',deep:'muscle',organs:'organ',vessels:'vessel',nerves:'nerve',lymph:'node',joints:'ligament'},ROWS=[1.52,1.36,1.18,1.0,.8,.5,.2];
// one stop per named piece and side; pieces of the same structure follow each other from top to bottom
const tours={};function tour(){const v=S.view,ck=v+(isLive()?1:0);if(tours[ck])return tours[ck];const g={};for(const p of parts){if(!E.shows(p,v)||isLive()&&PRIVATE.has(p.s))continue;const k=p.s+'|'+p.d,o=g[k]||(g[k]={s:p.s,d:p.d,ps:new Map()});const q=o.ps.get(p.nm)||{s:p.s,d:p.d,nm:p.nm,c:zero,n:0};q.c=add(q.c,p.c);q.n++;o.ps.set(p.nm,q)}
 const L_=Object.values(g).map(o=>{o.l=[...o.ps.values()].map(q=>({...q,c:mul(q.c,1/q.n)})).sort((a,b)=>b.c[1]-a.c[1]);o.c=mul(o.l.reduce((a,q)=>add(a,q.c),zero),1/o.l.length);o.row=ROWS.findIndex(r=>o.c[1]>r)+1||99;return o});
 return tours[ck]=L_.sort((a,b)=>a.row-b.row||a.c[0]-b.c[0]||b.c[1]-a.c[1]).flatMap(o=>o.l)}
const spot=()=>{const f=S.focus;if(!f)return-1;const T=tour(),d=f.d||'M',n=q=>q.s==f.s&&(!f.nm||q.nm==f.nm);let i=T.findIndex(q=>n(q)&&q.d==d);if(i<0)i=T.findIndex(n);if(i<0)i=T.findIndex(q=>q.s==f.s&&q.d==d);return i<0?T.findIndex(q=>q.s==f.s):i};
function step(dir){const T=tour(),f=S.focus;let i=spot();if(i<0&&dir<0)i=0;if(f&&!f.nm&&i>=0&&dir>0&&T[i+1]?.s==f.s&&T[i+1].d==T[i].d)i--;for(let n=0;n<T.length;n++){i=(i+dir+T.length)%T.length;const q=T[i];if(bySid[q.s].every(p=>p.gone||p.nm!=q.nm||p.d!=q.d))continue;if(isLive()&&!E.inFrame(q.s,q.d,q.nm))continue;E.visit(q.s,q.d,bySid[q.s].some(p=>p.nm!=q.nm)?q.nm:null);return}}
function nav(){const n=KIND[S.view]||SYS[S.view].noun,i=spot(),t=tour().length;return`<div class="nv"><button id="bPrev" class="air" aria-label="Previous ${n}">${ARROW(1)}</button><span>${i<0?`${t} parts`:`${i+1} of ${t}`}</span><button id="bNext" class="air">Next ${n}${ARROW(0)}</button></div>`}
const ARROW=b=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${b?'M15 5l-7 7 7 7':'M9 5l7 7-7 7'}"/></svg>`;

// ---- controls
function camera_(home_){if(isLive()||puz)return;if(home_){E.aim(null);return}const y=S.yaw;if(!S.focus){E.aim(null);target.yaw=y}else E.aim(S.focus.s,S.focus.d)}
function setCut(){const a=AX[L.axis],k=L.cut/100;A.cut=L.cut>0?[...a[0],a[1]+(a[2]-a[1])*k]:[0,0,0,1]}
function hint(){const el=$('labMsg');if(!el)return;const n=L.move;el.textContent=L.tool=='pull'?(L.msg&&L.msg.startsWith('Rem')?L.msg:'Drag any part out'):L.tool=='peel'?(L.msg||'Tap to remove'):L.tool=='pose'?(L.P?(n?n+': the muscles doing it glow':'Muscles glow when you make a movement'):'Drag a circle to move the body'):''}
function draw(){const app=$('app'),show=!puz&&S.mode=='explore'&&!app.classList.contains('intro'),m=!isLive();$('dock').hidden=!show;$('labChips').hidden=!show;if(!show)return;
 $('bUndo').hidden=!L.undo.length;$('bBack').hidden=!dirty();
 let h='';if(L.panel=='exp')h+=`<div class="sl"><label for="rE">Pull apart</label><input type="range" id="rE" min="0" max="100" value="${Math.round(L.e*100)}"></div>`;
 if(L.panel=='cut')h+=`<div class="sl"><div class="ax" role="group" aria-label="Cut direction">${Object.keys(AX).map(a=>`<button data-ax="${a}" aria-pressed="${L.axis==a}">${a[0].toUpperCase()+a.slice(1)}</button>`).join('')}</div><input type="range" id="rC" min="0" max="100" value="${L.cut}" aria-label="Depth of the cut"></div>`;
 if(m&&L.tool!='look')h+=`<div class="hn"><span id="labMsg"></span>${L.tool=='peel'?'<button id="bLay">Next layer</button>':''}${L.tool=='pull'||L.tool=='peel'?`<button id="bOne" aria-label="Grab single pieces" aria-pressed="${L.one}">${L.one?'Pieces':'Whole'}</button>`:''}</div>`;
 if(!m||L.tool=='look')h+=nav();
 const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${E.icon[k]}</svg>`;h+=`<div class="tl" role="group" aria-label="Tool">${m?Object.entries(TOOLS).map(([k,n])=>`<button data-tool="${k}" aria-pressed="${L.tool==k}">${ic(k=='look'?'turn':k)}<span>${n}</span></button>`).join(''):''}<button id="bExp" aria-pressed="${L.panel=='exp'}">${ic('explode')}<span>Explode</span></button><button id="bCut" aria-pressed="${L.panel=='cut'}">${ic('slice')}<span>Slice</span></button></div>`;
 const had=document.activeElement?.id;$('dock').innerHTML=h;$('bExp').onclick=()=>{L.panel=L.panel=='exp'?null:'exp';if(L.panel&&L.e<.02){L.e=isLive()?.3:.7;camera_()}draw()};$('bCut').onclick=()=>{L.panel=L.panel=='cut'?null:'cut';if(L.panel&&!L.cut){L.cut=50;setCut();cutView()}draw()};if(/^b(Prev|Next|Exp|Cut)$/.test(had))$(had)?.focus();hint();const on=(i,f)=>{if($(i))$(i).onclick=f};on('bLay',nextLayer);on('bPrev',()=>step(-1));on('bNext',()=>step(1));on('bOne',()=>{L.one=!L.one;draw()});
 if($('rE'))$('rE').oninput=e=>{L.e=e.target.value/100;camera_();$('bBack').hidden=!dirty()};if($('rC'))$('rC').oninput=e=>{L.cut=+e.target.value;setCut();$('bBack').hidden=!dirty()};
 $('dock').querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{L.axis=b.dataset.ax;setCut();cutView();draw()});$('dock').querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{L.tool=b.dataset.tool;L.msg='';S.demo=null;L.panel=null;if(!S.focus||L.tool!='look')demo(L.tool);if(L.tool=='pose'){E.focus(null);if(S.view!='muscles'&&S.view!='deep')E.setView_('muscles');E.panel()}draw()})}
function cutView(){if(isLive())return;E.aim(S.focus?.s||null,S.focus?.d);Object.assign(target,AX[L.axis][3])}
function start(){$('bUndo').onclick=undo;$('bBack').onclick=putBack;draw()}

// ---- puzzles
function startPuzzle(id){const z=PUZZLES.find(p=>p[0]==id);if(isLive())E.useModel(true);reset();const kind=z[2]=='muscles'?'m':null;
 const inP=new Set(z[4].flatMap(x=>x.replace(/^[^:]+:|\|.$/g,'').split(' ')));puz={id,name:z[1],tray:112,miss:0,t0:now(),done:false,hide:p=>p.k=='s'&&!!z[3]||p.k=='m'&&!kind||p.k=='b'&&/^(teeth|larynx_c|hyoid)$/.test(p.s)&&!inP.has(p.s)&&!z[3]||p.k=='o'&&!inP.has(p.s)||p.k=='o'&&z[2]!='organs'||kind&&p.k=='m'&&(p.d=='L'||p.l>0),slots:[null,null,null,null],n:0};
 puz.groups=z[4].map(x=>{const m=x.match(/^(?:([^:]+):)?([^|]+)(?:\|(.))?$/),ids=m[2].split(' '),ps=parts.filter(p=>ids.includes(p.s)&&(!m[3]||p.d==m[3]));const lo=[9,9,9],hi=[-9,-9,-9];for(const p of ps)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p.c[k]-p.r*.85);hi[k]=Math.max(hi[k],p.c[k]+p.r*.85)}const c=V.mid(lo,hi),g={ps,ids,name:m[1]||INFO[ids[0]].name,c,seg:ps.reduce((a,b)=>a.r>b.r?a:b).g,r:Math.max(hi[0]-lo[0],hi[1]-lo[1],.012)/2,on:false,placed:false,miss:0,pos:[...c],s:1};ps.forEach(p=>p.pz=g);return g});
 puz.queue=E.shuffle(puz.groups);S.focus=null;S.keep=0;E.setView_(z[2],true);if(z[3])E.aim(z[3],'L');else E.aim(null);if(z[3]){target.h=.34;target.yaw=-.1}else{target.h=2.8;target.yaw=0;target.cy=.89}target.offY=.13;for(let i=0;i<4;i++)deal(i);E.panel();E.speak('Drag each piece to where it belongs.')}
function deal(i){const g=puz.queue.shift()||null;puz.slots[i]=g;if(g){g.on=true;g.fresh=true}}
const slotAt=i=>{const[W,H]=E.dim();return[(i+.5)*W/4,H-62]};
function worldAt(x,y,front){const[W,H]=E.dim(),c=proj([S.cx,S.cy,S.cz||0]),w=add([S.cx,S.cy,S.cz||0],drift(x-c[0],y-c[1]));return add(w,mul(rowOf(2),front))}
function puzzleFrame(t,dt,q){for(const g of puz.groups){let w,s=1,held=grab?.g===g;if(g.placed)w=g.c;else if(!g.on)continue;else if(held){w=toRef(g.seg,worldAt(grab.x,grab.y-grab.lift,.8))}else{const i=puz.slots.indexOf(g),[x,y]=slotAt(i);s=Math.min(1.7,44*wpp()/g.r);w=toRef(g.seg,worldAt(x,y,.8))}
  if(g.fresh){g.pos=w;g.s=s;g.fresh=false}else{const k=held?1:g.placed?q:Math.max(q,g.back?.0:1);g.pos=g.placed||g.back?V.lerp(g.pos,w,q):w;if(g.back&&V.len(sub(g.pos,w))<.01)g.back=false;g.s+=(s-g.s)*q}
  for(const p of g.ps){p.sc=g.s;p.off=sub(add(g.pos,mul(sub(p.c,g.c),g.s)),p.c)}}
 const s=Math.floor((puz.done||t)-puz.t0);if(s!=puz.sec&&$('pzT')){puz.sec=s;$('pzT').textContent=clock(s)}}
const clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function dropPiece(m){const g=m.g,h=proj(rig.at(g.seg,g.c)),d=Math.hypot(m.x-h[0],m.y-m.lift-h[1]),near=clamp(g.r/wpp()*.8,17,38);if(m.y>E.dim()[1]-puz.tray+10&&d>near){g.back=true;return}
 if(d<near){g.placed=true;puz.n++;g.ids.forEach(s=>store(s));E.good();E.toast(g.name);const i=puz.slots.indexOf(g);deal(i);if(puz.n==puz.groups.length)finish();else E.panel()}else{g.miss++;puz.miss++;g.back=true;E.bad();E.panel()}}
function finish(){puz.done=now();const s=Math.round(puz.done-puz.t0),b=E.best(puz.id,s);puz.best=b;Object.assign(target,{h:2.2,cy:.9,offY:.03,yaw:puz.id=='wrist'?-.1:S.yaw+Math.PI*2});if(puz.id=='wrist')target.h=.34;else target.spin=true;E.panel();E.speak('Done. Every piece is in place.')}
function endPuzzle(quiet){if(!puz)return;for(const g of puz.groups)for(const p of g.ps){p.pz=null;p.sc=1;p.off=[...p.off]}puz=null;grab=null;target.offY=null;target.spin=false;E.aim(null);if(!quiet)E.panel()}
function puzzleOverlay(fc,t){if(puz.done)return;const[W,H]=E.dim();puz.slots.forEach((g,i)=>{const x=i*W/4+5,w=W/4-10,y=H-puz.tray+4,h=puz.tray-10;fc.lineWidth=2;fc.strokeStyle=g?'#ffffff90':'#ffffff30';fc.beginPath();fc.roundRect(x,y,w,h,14);fc.stroke();if(!g||grab?.g===g)return;let f=14,n=g.name;fc.textAlign='center';fc.textBaseline='middle';do fc.font=`600 ${f}px "Schibsted Grotesk",system-ui,sans-serif`;while(fc.measureText(n).width>w-6&&--f>10);fc.lineWidth=4;fc.strokeStyle='#042226d0';fc.strokeText(n,x+w/2,H-18);fc.fillStyle='#fff';fc.fillText(n,x+w/2,H-18)});
 const g=grab?.g;if(g){E.tag(g.name,grab.x,Math.max(100,grab.y-grab.lift-60),true)}for(const z of g?[g]:[]){if(z.miss<2)continue;const q=proj(rig.at(z.seg,z.c)),r=20+5*Math.sin(t*6);fc.lineWidth=4;fc.strokeStyle='#ffdf3d';fc.beginPath();fc.arc(q[0],q[1],r,0,7);fc.stroke()}}
function puzzlePanel(){const z=puz;return z.done?`<div class="top"><div><h2>${esc(z.name)}: done</h2><p>${clock(Math.round(z.done-z.t0))}, ${z.miss?`${z.miss} wrong ${z.miss==1?'drop':'drops'}`:'no wrong drops'}. ${z.best.isNew?'That is your best time.':`Your best is ${clock(z.best.t)}.`}</p></div></div><div class="row" style="justify-content:start"><button class="sb go" id="pzA">Play again</button><button class="sb" id="pzQ">More games</button></div>`
 :`<div class="top"><div><h2>${esc(z.name)}</h2><p class="mut">Drag each piece to where it belongs. Drag the empty space to turn the body.</p></div><button class="sb" id="pzQ">Quit</button></div><div class="stat"><div><b>${z.n}/${z.groups.length}</b> <span>placed</span></div><div><b id="pzT">${clock(Math.max(0,z.sec||0))}</b></div><div><b>${z.miss}</b> <span>wrong</span></div></div>`}
function wirePuzzle(){$('pzQ').onclick=()=>endPuzzle();if($('pzA'))$('pzA').onclick=()=>{const i=puz.id;endPuzzle(true);startPuzzle(i)}}
return{demo,step,tour,start,down,move,up,tapPart,frame,overlay,pose,reset,putBack,undo,draw,visOf,at,remove,startPuzzle,endPuzzle,puzzlePanel,wirePuzzle,nextLayer,handles:()=>Object.fromEntries(Object.keys(HANDLE).map(h=>[h,proj(HANDLE[h](rig.P))])),slotAt,get puz(){return puz},get grab(){return grab},homeOf:g=>proj(rig.at(g.seg,g.c)),group,L}}
