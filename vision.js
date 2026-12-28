// Camera tracking: MediaPipe pose and hand landmarks, smoothed and converted into rig joints.
class Euro{constructor(min=1.2,beta=.02){this.min=min;this.beta=beta;this.x=null;this.d=null}
 push(v,t){if(!this.x||t-this.t>.6){this.x=v.slice();this.d=v.map(()=>0);this.t=t;return this.x.slice()}const dt=Math.max(.001,t-this.t);this.t=t;const al=c=>{const r=2*Math.PI*c*dt;return r/(r+1)};const ad=al(1);
  for(let i=0;i<v.length;i++){const dx=(v[i]-this.x[i])/dt;this.d[i]+=ad*(dx-this.d[i]);this.x[i]+=al(this.min+this.beta*Math.abs(this.d[i]))*(v[i]-this.x[i])}return this.x.slice()}}
class Tracker{
 constructor(rig){this.rig=rig;this.f={};this.hands={};this.tick=0;this.cal={};this.poseAge=9;this.ready=false}
 async load(onp){if(this.ready)return;const prog={};const show=()=>onp(Object.values(prog).reduce((a,b)=>a+b,0));
  const get=u=>loadBinary(u,n=>{prog[u]=n;show()});
  const [mod,pm,hm]=await Promise.all([import('./vendor/vision_bundle.mjs'),get('models/pose.json'),get('models/hand.json')]);
  onp(-1);const base=new URL('vendor/',document.baseURI).href,fs={wasmLoaderPath:base+'vision_wasm_internal.js',wasmBinaryPath:base+'vision_wasm_internal.wasm'};
  const make=async d=>{this.pose=await mod.PoseLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:pm.slice(),delegate:d},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.5,minTrackingConfidence:.5});
   this.hand=await mod.HandLandmarker.createFromOptions(fs,{baseOptions:{modelAssetBuffer:hm.slice(),delegate:d},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.4,minTrackingConfidence:.45})};
  const d=/[?&]cpu/.test(location.search)?'CPU':'GPU';try{await make(d)}catch(e){console.warn('GPU tracking unavailable, using CPU',e);await make('CPU')}
  this.running='VIDEO';this.ready=true}
 reset(){this.f={};this.hands={};this.lm=null;this.wl=null;this.cal={};this.poseAge=9;this.tick=0;this.rig.snap=true}
 async still(img){if(this.running!='IMAGE'){await this.pose.setOptions({runningMode:'IMAGE'});await this.hand.setOptions({runningMode:'IMAGE'});this.running='IMAGE'}
  this.reset();const p=this.pose.detect(img),h=this.hand.detect(img);this.takePose(p,0);this.takeHands(h,0,img.width,img.height);p.close?.()}
 async video(){if(this.running!='VIDEO'){await this.pose.setOptions({runningMode:'VIDEO'});await this.hand.setOptions({runningMode:'VIDEO'});this.running='VIDEO'}this.reset()}
 frame(cv,ms){ms=Math.max(ms,(this.last||0)+1);this.last=ms;const t=ms/1000;
  // pose and hands take turns so that phones keep up
  if(this.tick%2==0||!this.lm){const r=this.pose.detectForVideo(cv,ms);this.takePose(r,t);r.close?.()}
  if(this.tick%2==1||!this.lm){this.takeHands(this.hand.detectForVideo(cv,ms),t,cv.width,cv.height)}this.tick++}
 sm(k,v,t,a,b){return(this.f[k]||(this.f[k]=new Euro(a,b))).push(v,t)}
 takePose(r,t){const l=r.landmarks?.[0],w=r.worldLandmarks?.[0];if(!l){this.poseAge++;if(this.poseAge>6){this.lm=null;this.wl=null}return}this.poseAge=0;
  const xy=this.sm('xy',l.flatMap(p=>[p.x,p.y]),t,1.6,6),z=this.sm('z',l.map(p=>p.z),t,.7,1.2),v=this.sm('v',l.map(p=>p.visibility??1),t,1.2,0);
  this.lm=l.map((p,i)=>({x:xy[i*2],y:xy[i*2+1],z:z[i],v:v[i]}));const ww=this.sm('w',w.flatMap(p=>[p.x,-p.y,-p.z]),t,1.5,1);this.wl=w.map((p,i)=>ww.slice(i*3,i*3+3))}
 takeHands(r,t,W,H){const ls=r.landmarks||[],hd=r.handedness||r.handednesses||[];const seen={};
  const cand=ls.map((l,i)=>{const lab=hd[i]?.[0]?.categoryName;let side=lab=='Left'?'R':'L',best=null; // labels assume a mirrored image
   if(this.lm){const d=k=>{const p=this.lm[k];return Math.hypot((p.x-l[0].x)*W,(p.y-l[0].y)*H)};const size=Math.hypot((l[0].x-l[9].x)*W,(l[0].y-l[9].y)*H);const a=d(15),b=d(16);if(Math.min(a,b)<size*2.2)side=a<b?'L':'R';best=Math.min(a,b)}return{l,side,best}});
  if(cand.length==2&&cand[0].side==cand[1].side){const k=(cand[0].best??0)<=(cand[1].best??0)?1:0;cand[k].side=cand[k].side=='L'?'R':'L'}
  for(const c of cand){seen[c.side]=1;const v=this.sm('h'+c.side,c.l.flatMap(p=>[p.x,p.y,p.z]),t,2.6,5);this.hands[c.side]={p:c.l.map((_,i)=>v.slice(i*3,i*3+3)),age:0}}
  for(const s of['L','R'])if(!seen[s]&&this.hands[s]&&++this.hands[s].age>4){delete this.hands[s];delete this.f['h'+s]}}
 // joints for the rig, in image pixels (y up), plus segment visibility
 joints(W,H){const rig=this.rig,J=rig.J,L=this.lm,vis={};let P;
  const px=(q,k=1)=>[q.x*W,-q.y*H,-q.z*W*k];
  if(L){const g=i=>px(L[i]);P={shoulderL:g(11),shoulderR:g(12),hipL:g(23),hipR:g(24),nose:g(0),eyeL:g(2),eyeR:g(5),earL:g(7),earR:g(8),mouthL:g(9),mouthR:g(10)};const fz=(P.earL[2]+P.earR[2])/2;for(const k of FACE)P[k][2]=fz+(P[k][2]-fz)*.75;
   // shoulder landmarks sit slightly above the joint centre
   const hv=(L[23].v+L[24].v)/2,sw=V.len(V.sub(P.shoulderL,P.shoulderR)),ms=V.mid(P.shoulderL,P.shoulderR);
   const guess=clamp((.55-hv)/.25,0,1);if(guess>0){const x=V.norm(V.sub(P.shoulderL,P.shoulderR)),dn=V.norm([x[1]*.6,-1,0]),spine=sw/.31*rig.refSpine*.93;const hw=.074/.155*sw/2;const m=V.add(ms,V.mul(dn,spine));P.hipL=V.lerp(P.hipL,V.add(m,V.mul(x,hw)),guess);P.hipR=V.lerp(P.hipR,V.sub(m,V.mul(x,hw)),guess)}
   const mh=V.mid(P.hipL,P.hipR),S=(V.len(V.sub(ms,mh))/rig.refSpine)*.6+.4*clamp(V.len(V.sub(P.shoulderL,P.shoulderR))/.3097,.75*V.len(V.sub(ms,mh))/rig.refSpine,1.35*V.len(V.sub(ms,mh))/rig.refSpine);
   const chain=(a,A,b,B,i)=>{const q=px(L[i]),l0=px(L[{13:11,14:12,15:13,16:14,25:23,26:24,27:25,28:26}[i]]);const d=[q[0]-a[0],q[1]-a[1],q[2]-l0[2]],want=V.len(V.sub(J[A],J[B]))*S*.9,xy=Math.hypot(d[0],d[1]);let dz=d[2];if(V.len(d)<want)dz=(dz<0?-1:1)*Math.sqrt(Math.max(0,want*want-xy*xy));dz=clamp(dz,-want*1.1,want*1.1);return[q[0],q[1],a[2]+dz]};
   for(const [s,o] of[['L',0],['R',1]]){
    P['elbow'+s]=chain(P['shoulder'+s],'shoulder'+s,0,'elbow'+s,13+o);const h=this.hands[s];P['wrist'+s]=chain(P['elbow'+s],'elbow'+s,0,'wrist'+s,15+o);const wr=P['wrist'+s];
    if(h){const b=h.p[0];P['hand'+s]=h.p.map(p=>[p[0]*W,-p[1]*H,wr[2]-(p[2]-b[2])*W]);const n=P['hand'+s][0];P['wrist'+s]=[n[0],n[1],wr[2]]}
    else{const rh=J['hand'+s],kn=[17+o,19+o].map(i=>{const q=px(L[i]);return[q[0],q[1],wr[2]+(q[2]-px(L[15+o])[2])]});const fd=V.norm(V.sub(wr,P['elbow'+s])),rf=V.norm(V.sub(J['wrist'+s],J['elbow'+s]));const T=fit([rh[0],rh[17],rh[5],V.sub(rh[0],V.mul(rf,.08))],[wr,kn[0],kn[1],V.sub(wr,V.mul(fd,.08*S))],[1,.8,.8,.8]);
      const k=S/T.s;P['hand'+s]=rh.map(p=>{const q=xf(T.m,p);return V.add(wr,V.mul(V.sub(q,wr),clamp(k,.7,1.4)))})}
    P['knee'+s]=chain(P['hip'+s],'hip'+s,0,'knee'+s,25+o);P['ankle'+s]=chain(P['knee'+s],'knee'+s,0,'ankle'+s,27+o);const az=P['ankle'+s][2]-px(L[27+o])[2];
    for(const [k,i] of[['heel',29+o],['toe',31+o]]){const q=px(L[i]);P[k+s]=[q[0],q[1],q[2]+az]}
    const v=i=>L[i+o].v,m=x=>clamp((x-.35)/.3,0,1);
    vis['gi'+s]=1;vis['ua'+s]=m(Math.min(v(11),v(13)));vis['fa'+s]=m(Math.min(v(13),h?1:v(15)));vis['ha'+s]=h?1:m(v(15));vis['th'+s]=m(Math.min(v(23),v(25)));vis['sh'+s]=m(Math.min(v(25),v(27)));vis['fo'+s]=m(Math.min(v(27),v(31)))}
   vis.head=vis.thorax=vis.pelvis=1}
  else{const k=W/.9;P=rig.refPose();for(const q in P)P[q]=q.startsWith('hand')?P[q].map(p=>[W/2+p[0]*k,-H*.9+(p[1]-.8)*k,0]):[W/2+P[q][0]*k,-H*.9+(P[q][1]-.8)*k,0];
   for(const s of['L','R']){const h=this.hands[s];for(const g of['gi','ua','fa','th','sh','fo'])vis[g+s]=0;vis['ha'+s]=h?1:0;if(h){const b=h.p[0];P['hand'+s]=h.p.map(p=>[p[0]*W,-p[1]*H,-(p[2]-b[2])*W]);const H0=P['hand'+s],dir=V.norm(V.sub(H0[0],H0[9]));P['wrist'+s]=H0[0];const l=V.len(V.sub(H0[0],H0[9]));P['elbow'+s]=V.add(H0[0],V.mul(dir,l*2.4))}}vis.head=vis.thorax=vis.pelvis=0}
  rig.seg.forEach((n,i)=>{const g=n.startsWith('fa')||n.startsWith('fi')?(n.startsWith('fi')?'ha':'fa')+n[2]:n;rig.vis[i]+=((vis[g]??0)-rig.vis[i])*(rig.snap?1:.3)});
  this.any=!!L||!!this.hands.L||!!this.hands.R;return P}
 // fingertip the person is pointing with
 pointer(W,H){let best=null;for(const s of['L','R']){const h=this.hands[s];if(!h||h.age>2)continue;const p=h.p,d=(a,b)=>Math.hypot((p[a][0]-p[b][0])*W,(p[a][1]-p[b][1])*H,(p[a][2]-p[b][2])*W);
   const ext=(tip,pip)=>d(tip,0)/(d(pip,0)||1);const ix=ext(8,6),ot=(ext(12,10)+ext(16,14)+ext(20,18))/3;if(ix<1.08)continue;const sc=ix-ot*.8+(this.ps==s?.18:0);if(!best||sc>best.sc)best={sc,s,x:p[8][0]+(p[8][0]-p[7][0])*.15,y:p[8][1]+(p[8][1]-p[7][1])*.15}}
  if(!best&&this.lm){const L=this.lm,W_=this.wl;for(const[s,o]of[['L',0],['R',1]]){if(this.hands[s])continue;if(L[19+o].v<.7||L[15+o].v<.7)continue;const a=V.sub(W_[11+o],W_[13+o]),b=V.sub(W_[15+o],W_[13+o]),an=Math.acos(clamp(V.dot(V.norm(a),V.norm(b)),-1,1));if(an>2.1)continue;const sc=2.1-an+(this.ps==s?.3:0);if(!best||sc>best.sc)best={sc,s,rough:true,x:L[19+o].x+(L[19+o].x-L[15+o].x)*.35,y:L[19+o].y+(L[19+o].y-L[15+o].y)*.35}}}
  this.ps=best?.s;return best}
}
// Movement recognition from joint angles. Values run 0..1 per side.
class Moves{
 constructor(){this.reset()}
 reset(){this.h={};this.base={};this.v={};this.ang={}}
 update(tr,rig,t){const v={},L=tr.lm,w=tr.wl,dt=Math.min(.2,t-(this.t||t));this.t=t;const ramp=(x,a,b)=>clamp((x-a)/(b-a),0,1),deg=180/Math.PI;
  const angle=(a,b,c)=>Math.acos(clamp(V.dot(V.norm(V.sub(a,b)),V.norm(V.sub(c,b))),-1,1))*deg;this.ang={};
  const slow=(k,x,on)=>{const b=this.base[k];if(b==null)this.base[k]=x;else if(!on)this.base[k]+=(x-b)*Math.min(1,dt*.5);return this.base[k]};
  const after=(k,was,now)=>{const h=this.h;if(was)h[k]=t;const ok=now&&h[k]!=null&&t-h[k]<3;if(ok)h[k+'x']=t;return h[k+'x']!=null&&t-h[k+'x']<.8?1:0};
  if(L){const F=frame(V.sub(V.mid(w[11],w[12]),V.mid(w[23],w[24])),V.sub(w[11],w[12])),loc=a=>[V.dot(a,F[0]),V.dot(a,F[1]),V.dot(a,F[2])];
   const arm=[],leg=[];for(const[s,o,sg]of[['L',0,1],['R',1,-1]]){const see=(...i)=>i.every(k=>L[k+o].v>.55);
    if(see(11,13)){const u=V.norm(loc(V.sub(w[13+o],w[11+o])));u[0]*=sg;const el=Math.acos(clamp(-u[1],-1,1))*deg;this.ang['shoulder'+s]=el;
     v['shAbd'+s]=ramp(el,28,70)*ramp(u[0],.25,.6)*(Math.abs(u[0])>Math.abs(u[2])*.8?1:.2);v['shFlex'+s]=ramp(el,30,70)*ramp(u[2],.35,.65)*(u[2]>u[0]?1:.2);
     v['shExt'+s]=ramp(-u[2],.28,.5)*(el<100?1:0);
     if(see(15)){const e=angle(w[11+o],w[13+o],w[15+o]);this.ang['elbow'+s]=e;v['elbowFlex'+s]=ramp(150-e,15,70);v['elbowExt'+s]=after('ee'+s,e<105,e>148);const wr=loc(V.sub(w[15+o],V.mid(w[11],w[12])));v['hug'+s]=ramp(-wr[0]*sg,-.02,.07)*ramp(el,18,40)*(wr[1]>-.32&&wr[1]<.12?1:0)}}
    if(see(23,25)){const th=V.norm(V.sub(w[25+o],w[23+o])),up=Math.acos(clamp(-th[1],-1,1))*deg,x=V.dot(th,F[0])*sg;let k=null;if(see(27)){k=angle(w[23+o],w[25+o],w[27+o]);this.ang['knee'+s]=k}leg.push({s,up,x,k})}}
   for(const a of leg){const b=leg.find(q=>q!=a),other=b?b.up:0;const both=b&&a.k!=null&&b.k!=null;v['squat'+a.s]=both?ramp(165-Math.max(a.k,b.k),18,50):0;v['hipFlex'+a.s]=ramp(a.up,38,62)*(other<35?1:0)*(Math.abs(a.x)<.6?1:.3);
    if(a.k!=null){v['kneeExt'+a.s]=ramp(a.up,25,45)*ramp(a.k,140,158)*(other<35?1:0)*(Math.abs(a.x)<.35?1:0);v['kneeFlex'+a.s]=ramp(140-a.k,15,40)*(a.up<32?1:0)*(both&&b.k>145?1:0);v['hipAbd'+a.s]=ramp(a.x,.24,.42)*(a.k>145?1:0)*(b&&b.x<.22?1:0)}}
   if(leg.length==2&&L[29].v>.5&&L[30].v>.5){const sh=Math.max(Math.abs(L[27].y-L[25].y),Math.abs(L[28].y-L[26].y))+.01,on=this.v.heelRaiseL>.3;const r=[0,1].map(o=>{const q=(L[31+o].y-L[29+o].y)/sh;return q-slow('heel'+o,q,on)});v.heelRaiseL=v.heelRaiseR=ramp(Math.min(...r),.08,.18)*(leg.every(a=>a.k>145)?1:0)}
   const swx=Math.hypot(L[11].x-L[12].x,(L[11].y-L[12].y))+.001,gap=((L[11].y+L[12].y)-(L[7].y+L[8].y))/2/swx,sb=slow('shrug',gap,(this.v.shrugL||0)>.25),sv=ramp((sb-gap)/Math.max(.1,sb),.12,.28);v.shrugL=v.shrugR=sv;
   const hd=rig.get('head'),T=rig.F,z=V.norm([hd[2],hd[6],hd[10]]),x=V.norm([hd[0],hd[4],hd[8]]);const yaw=Math.atan2(V.dot(z,T[0]),V.dot(z,T[2]))*deg,roll=Math.asin(clamp(V.dot(x,T[1]),-1,1))*deg;this.ang.headTurn=Math.abs(yaw);
   v.headTurnR=ramp(yaw,22,42);v.headTurnL=ramp(-yaw,22,42);const tl=Math.abs(yaw)<30?1:0;v.headTiltL=ramp(-roll,13,24)*tl;v.headTiltR=ramp(roll,13,24)*tl;
   const up=V.sub(V.mid(rig.P?.shoulderL||[0,1,0],rig.P?.shoulderR||[0,1,0]),V.mid(rig.P?.hipL||[0,0,0],rig.P?.hipR||[0,0,0])),ln=Math.atan2(up[0],up[1])*deg;const hv=L[23].v>.5&&L[24].v>.5?1:0;v.sideBendL=ramp(ln,10,20)*hv;v.sideBendR=ramp(-ln,10,20)*hv;
  }
  for(const s of['L','R']){const h=tr.hands[s];if(!h)continue;const p=h.p,d=(a,b)=>Math.hypot(p[a][0]-p[b][0],(p[a][1]-p[b][1])*(this.asp||1),p[a][2]-p[b][2]);const r=[[8,5],[12,9],[16,13],[20,17]].reduce((q,[a,b])=>q+d(a,0)/(d(b,0)||1),0)/4;v['fist'+s]=ramp(1.45-r,.1,.35);v['openHand'+s]=ramp(r,1.62,1.8)*(d(0,9)>.1?1:0)}
  for(const k in{...this.v,...v}){const a=this.v[k]||0,b=v[k]||0;this.v[k]=a+(b-a)*.35}return this.v}
 get(k){return Math.max(this.v[k+'L']||0,this.v[k+'R']||0)}
}
