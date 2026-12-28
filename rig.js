// Rig: turns joint positions (live or synthetic) into one matrix per body segment.
// Space: x to the person's left, y up, z toward the viewer, as in the reference anatomy.
const V={
 add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1e-9;return[a[0]/l,a[1]/l,a[2]/l]},
 mid:(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
 rot:(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=V.dot(k,v)*(1-c),x=V.cross(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]},
};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// columns x,y,z of an orthonormal frame with exact y and approximate x
function frame(y,x){y=V.norm(y);x=V.sub(x,V.mul(y,V.dot(x,y)));if(V.len(x)<1e-6)x=Math.abs(y[1])<.9?V.cross(y,[0,1,0]):V.cross(y,[0,0,1]);x=V.norm(x);return[x,y,V.cross(x,y)]}
// matrix (12 floats, rows) mapping reference to live: T(p) R diag(s) Rr^T T(-pr)
function seg(Fr,pr,F,p,s){const m=new Float32Array(12);for(let r=0;r<3;r++){let t=p[r];for(let c=0;c<3;c++){let v=0;for(let k=0;k<3;k++)v+=F[k][r]*s[k]*Fr[k][c];m[r*4+c]=v;t-=v*pr[c]}m[r*4+3]=t}return m}
const xf=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3],m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
// best similarity transform between point sets (Horn's quaternion method)
function fit(A,B,w){let ca=[0,0,0],cb=[0,0,0],W=0;A.forEach((a,i)=>{const k=w?w[i]:1;W+=k;ca=V.add(ca,V.mul(a,k));cb=V.add(cb,V.mul(B[i],k))});ca=V.mul(ca,1/W);cb=V.mul(cb,1/W);
 const S=[[0,0,0],[0,0,0],[0,0,0]];let na=0,nb=0;A.forEach((a,i)=>{const k=w?w[i]:1,p=V.sub(a,ca),q=V.sub(B[i],cb);na+=k*V.dot(p,p);nb+=k*V.dot(q,q);for(let r=0;r<3;r++)for(let c=0;c<3;c++)S[r][c]+=k*p[r]*q[c]});
 const [[xx,xy,xz],[yx,yy,yz],[zx,zy,zz]]=S,n=Math.sqrt(na*nb)||1;
 const N=[[xx+yy+zz,yz-zy,zx-xz,xy-yx],[yz-zy,xx-yy-zz,xy+yx,zx+xz],[zx-xz,xy+yx,-xx+yy-zz,yz+zy],[xy-yx,zx+xz,yz+zy,-xx-yy+zz]].map((r,i)=>r.map((v,j)=>v/n+(i==j?1.05:0)));
 let q=[.9,.2,.3,.15];for(let it=0;it<60;it++){const r=N.map(z=>z[0]*q[0]+z[1]*q[1]+z[2]*q[2]+z[3]*q[3]),l=Math.hypot(...r)||1;q=r.map(v=>v/l)}
 const [a,b,c,d]=q,R=[[a*a+b*b-c*c-d*d,2*(b*c-a*d),2*(b*d+a*c)],[2*(b*c+a*d),a*a-b*b+c*c-d*d,2*(c*d-a*b)],[2*(b*d-a*c),2*(c*d+a*b),a*a-b*b-c*c+d*d]],s=Math.sqrt(nb/(na||1));
 const m=new Float32Array(12);for(let r=0;r<3;r++){for(let k=0;k<3;k++)m[r*4+k]=R[r][k]*s;m[r*4+3]=cb[r]-s*V.dot(R[r],ca)}return{m,s}}
const FACE=['nose','eyeL','eyeR','earL','earR','mouthL','mouthR'];
class Rig{
 constructor(meta){this.J=meta.joints;this.seg=meta.seg;this.ix={};meta.seg.forEach((s,i)=>this.ix[s]=i);this.n=meta.seg.length;this.M=new Float32Array(this.n*12);this.vis=new Float32Array(this.n).fill(1);this.hinge={};
  const J=this.J;this.refSpine=V.len(V.sub(V.mid(J.shoulderL,J.shoulderR),V.mid(J.hipL,J.hipR)));this.S=1;this.cal={};this.build(this.refPose(),true)}
 refPose(){const P={};for(const k in this.J)P[k]=k.startsWith('hand')?this.J[k].map(p=>[...p]):[...this.J[k]];return P}
 set(name,m){this.M.set(m,this.ix[name]*12)}
 get(name){const i=this.ix[name]*12;return this.M.subarray(i,i+12)}
 at(name,p){return xf(this.get(name),p)}
 // P: joints; opt.live lengthens foreshortened limbs in depth
 build(P,ref=false){const J=this.J,mix=(a,b)=>V.mid(a,b);
  const ms=mix(P.shoulderL,P.shoulderR),mh=mix(P.hipL,P.hipR),rms=mix(J.shoulderL,J.shoulderR),rmh=mix(J.hipL,J.hipR);
  const up=V.sub(ms,mh),rup=V.sub(rms,rmh),sy=V.len(up)/V.len(rup),dS=V.sub(P.shoulderL,P.shoulderR),dH=V.sub(P.hipL,P.hipR);
  const wS=V.len(dS)/V.len(V.sub(J.shoulderL,J.shoulderR)),wH=V.len(dH)/V.len(V.sub(J.hipL,J.hipR));
  const S=this.S=sy*.6+clamp(wS,sy*.75,sy*1.35)*.4,sxT=clamp(wS,S*.8,S*1.2),sxH=clamp(wH,S*.8,S*1.25);
  const FT=frame(up,dS),FrT=frame(rup,[1,0,0]),FH=frame(up,V.lerp(V.norm(dH),V.norm(dS),.25)),FrH=FrT;
  this.set('thorax',seg(FrT,rms,FT,ms,[sxT,sy,S]));this.set('pelvis',seg(FrH,rmh,FH,mh,[sxH,sy,S]));this.F=FT;this.FH=FH;
  // head
  const A=FACE.map(k=>J[k]),B=FACE.map(k=>P[k]);const hw=[1,1.2,1.2,1,1,.8,.8];let h=fit(A,B,hw);
  // depth of face landmarks is exaggerated, so size the head from the picture plane only
  if(!ref&&!this.flat){let ca=[0,0,0],cb=[0,0,0],W=0,n=0,d=0;A.forEach((a,i)=>{W+=hw[i];ca=V.add(ca,V.mul(a,hw[i]));cb=V.add(cb,V.mul(B[i],hw[i]))});ca=V.mul(ca,1/W);cb=V.mul(cb,1/W);const R=h.m.map(v=>v/h.s),r=(k,v)=>R[k]*v[0]+R[k+1]*v[1]+R[k+2]*v[2];
   A.forEach((a,i)=>{const p=V.sub(a,ca),q=V.sub(B[i],cb),x=r(0,p),y=r(4,p);n+=hw[i]*(x*q[0]+y*q[1]);d+=hw[i]*(x*x+y*y)});const k=clamp(n/d*1.05,S*.78,S*1.3),m=R.map(v=>v*k);for(let j=0;j<3;j++)m[j*4+3]=cb[j]-k*r(j*4,ca);h={m,s:k}}
  this.set('head',h.m);this.headScale=h.s/S;
  for(const s of ['L','R']){const sg=s=='L'?1:-1;
   // shoulder girdle swings from the sternoclavicular joint
   const rsc=J['sc'+s],sc=this.at('thorax',rsc),sh=P['shoulder'+s];
   const rg=V.sub(J['shoulder'+s],rsc),g=V.sub(sh,sc),k=clamp(V.len(g)/V.len(rg),S*.8,S*1.25);
   this.set('gi'+s,seg(frame(rg,[0,1,0]),J['shoulder'+s],frame(g,FT[1]),sh,[S,k,S]));
   // arm
   const el=P['elbow'+s],wr=P['wrist'+s],ru=V.sub(J['elbow'+s],J['shoulder'+s]),rf=V.sub(J['wrist'+s],J['elbow'+s]),u=V.sub(el,sh),f=V.sub(wr,el);
   const un=V.norm(u),fn=V.norm(f),cr=V.cross(fn,un),bend=V.len(cr);
   const w=clamp((bend-.15)/.35,0,1),run=V.norm(ru);
   // fallback: carry the trunk's sideways axis along the shortest swing of the upper arm
   const restDir=V.add(V.add(V.mul(FT[0],run[0]),V.mul(FT[1],run[1])),V.mul(FT[2],run[2]));let ax=V.cross(restDir,un);const an=Math.atan2(V.len(ax),V.dot(restDir,un));const fb=V.len(ax)<1e-6?FT[0]:V.rot(FT[0],V.norm(ax),an);
   let hg=V.norm(V.add(V.mul(V.norm(cr),w),V.mul(fb,1-w+.001)));const prev=this.hinge[s];if(prev&&!ref&&!this.snap)hg=V.norm(V.lerp(prev,hg,.35));this.hinge[s]=hg;
   const ra=V.len(u)/V.len(ru),rb=V.len(f)/V.len(rf),gm=ref?1:this.build_||1,rad=a=>(S*.75+a*.25)*gm;
   this.set('ua'+s,seg(frame(V.mul(ru,-1),[1,0,0]),J['shoulder'+s],frame(V.mul(u,-1),hg),sh,[rad(ra),ra,rad(ra)]));
   // hand
   const rh=J['hand'+s],hd=P['hand'+s];const across=H=>V.mul(V.sub(H[5],H[17]),sg);
   const Fe=frame(V.mul(f,-1),hg),Fre=frame(V.mul(rf,-1),[1,0,0]);
   const ac=V.norm(across(hd)),Fw=frame(V.mul(f,-1),ac),rac=frame(V.mul(rf,-1),V.norm(across(rh)));
   const angle=(F0,x)=>Math.atan2(V.dot(V.cross(F0[0],x),F0[1]),V.dot(F0[0],x));
   let tw=angle(Fe,Fw[0])-angle(Fre,rac[0]);while(tw>Math.PI)tw-=2*Math.PI;while(tw<-Math.PI)tw+=2*Math.PI;
   if(s=='L'&&tw>1.4)tw-=2*Math.PI;if(s=='R'&&tw<-1.4)tw+=2*Math.PI;tw=clamp(tw,-3.3,3.3);this['twist'+s]=tw*-sg;
   for(let k=0;k<4;k++){const x=V.rot(Fe[0],Fe[1],tw*k/3),F=[x,Fe[1],V.cross(x,Fe[1])];this.set('fa'+s+k,seg(Fre,J['elbow'+s],F,el,[rad(rb),rb,rad(rb)]))}
   const pi=[0,1,5,9,13,17],hf=fit(pi.map(i=>rh[i]),pi.map(i=>hd[i]),[2,.6,1,1,1,1]);this.set('ha'+s,hf.m);const hs=hf.s;
   const rn=V.norm(V.cross(V.sub(rh[5],rh[0]),V.sub(rh[17],rh[0]))),n=V.norm(V.cross(V.sub(hd[5],hd[0]),V.sub(hd[17],hd[0])));
   for(let fg=0;fg<5;fg++)for(let k=0;k<3;k++){const a=fg*4+1+k,b=a+1,ra_=V.sub(rh[b],rh[a]),la=V.sub(hd[b],hd[a]);const l=clamp(V.len(la)/V.len(ra_),hs*.35,hs*1.5);
    this.set(`fi${s}${fg}${k}`,seg(frame(ra_,fg?across(rh):rn),rh[a],frame(la,fg?across(hd):n),hd[a],[hs,l,hs]))}
   // leg
   const hp=P['hip'+s],kn=P['knee'+s],ak=P['ankle'+s],rt=V.sub(J['knee'+s],J['hip'+s]),rs=V.sub(J['ankle'+s],J['knee'+s]),t=V.sub(kn,hp),c=V.sub(ak,kn);
   const ff=V.sub(P['toe'+s],P['heel'+s]),kb=V.cross(V.norm(t),V.norm(c)),kw=clamp((V.len(kb)-.12)/.3,0,1);
   const toward=(d,base)=>{const y=V.mul(V.norm(d),-1);let x=V.norm(V.add(V.mul(V.norm(V.cross(y,V.norm(ff))),.5),V.mul(base,.6)));return V.norm(V.add(V.mul(x,1-kw),V.mul(V.norm(kb),kw)))};
   const kx=toward(t,FH[0]);if(ref)(this.rk=this.rk||{})[s]=kx;const rk=this.rk[s],st=V.len(t)/V.len(rt),ss=V.len(c)/V.len(rs);
   this.set('th'+s,seg(frame(V.mul(rt,-1),rk),J['hip'+s],frame(V.mul(t,-1),kx),hp,[rad(st),st,rad(st)]));
   this.set('sh'+s,seg(frame(V.mul(rs,-1),rk),J['knee'+s],frame(V.mul(c,-1),kx),kn,[rad(ss),ss,rad(ss)]));
   const rff=V.sub(J['toe'+s],J['heel'+s]),sf=clamp(V.len(ff)/V.len(rff),S*.8,S*1.2);
   this.set('fo'+s,seg(frame(rff,V.cross([0,1,0],rff)),J['ankle'+s],frame(ff,V.cross(V.mul(V.norm(c),-1),ff)),ak,[S,sf,S]));
  }
  return this}
 // Synthetic pose for the 3D model: rotate chains of the reference pose
 pose(move,t){const P=this.refPose(),e=Math.sin(Math.PI*clamp(t,0,1))**1.0,rad=d=>d*Math.PI/180;
  const HAND=s=>['hand'+s],rot=(keys,pv,ax,a)=>{const c=[...pv];const f=p=>V.add(c,V.rot(V.sub(p,c),ax,a));for(const k of keys)P[k]=k.startsWith('hand')?P[k].map(f):f(P[k])};
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],arm=s=>['elbow'+s,'wrist'+s,'hand'+s],leg=s=>['knee'+s,'ankle'+s,'heel'+s,'toe'+s],shank=s=>['ankle'+s,'heel'+s,'toe'+s];
  const upper=['shoulderL','shoulderR',...arm('L'),...arm('R'),...FACE];
  const both=f=>{f('L',1);f('R',-1)};
  both((s,g)=>{rot(arm(s),P['shoulder'+s],Z,g*rad(6))});
  const curl=(s,a)=>{for(let f=0;f<5;f++)for(let k=0;k<3;k++){const H=P['hand'+s],i=f*4+1+k;const axx=f?V.norm(V.mul(V.sub(H[5],H[17]),s=='L'?-1:1)):V.norm(V.sub(H[0],H[9]));const an=f?a:a*.35*(s=='L'?-1:1);for(let q=i+1;q<=f*4+4;q++)H[q]=V.add(H[i],V.rot(V.sub(H[q],H[i]),axx,f?an:an))}};
  const G={
   elbowFlex:()=>both(s=>rot(['wrist'+s,'hand'+s],P['elbow'+s],X,-rad(125*e))),
   elbowExt:()=>both(s=>{rot(arm(s),P['shoulder'+s],X,-rad(60));rot(['wrist'+s,'hand'+s],P['elbow'+s],X,-rad(110*(1-e)))}),
   shAbd:()=>both((s,g)=>rot(arm(s),P['shoulder'+s],Z,g*rad(80*e))),
   shFlex:()=>both(s=>rot(arm(s),P['shoulder'+s],X,-rad(90*e))),
   shExt:()=>both(s=>{rot(arm(s),P['shoulder'+s],X,-rad(50*(1-e))+rad(35*e));rot(['wrist'+s,'hand'+s],P['elbow'+s],X,-rad(20+80*e))}),
   hug:()=>both((s,g)=>{rot(arm(s),P['shoulder'+s],Z,g*rad(76));rot(arm(s),P['shoulder'+s],Y,-g*rad(105*e));rot(['wrist'+s,'hand'+s],P['elbow'+s],Y,-g*rad(40*e))}),
   shrug:()=>both(s=>{for(const k of['shoulder'+s,'elbow'+s,'wrist'+s])P[k]=V.add(P[k],[0,.05*e,0]);P['hand'+s]=P['hand'+s].map(p=>V.add(p,[0,.05*e,0]))}),
   headTurn:()=>rot(FACE,[0,1.5,-.02],Y,rad(60)*Math.sin(2*Math.PI*t)),
   headTilt:()=>rot(FACE,[0,1.47,-.02],Z,rad(30)*Math.sin(2*Math.PI*t)),
   sideBend:()=>rot(upper,[0,1.0,-.03],Z,rad(24)*Math.sin(2*Math.PI*t)),
   squat:()=>{const a=rad(80*e),L=.427,L2=.38;const dy=L*(1-Math.cos(a*.95))+L2*(1-Math.cos(a*.6)),dz=L2*Math.sin(a*.6)-L*Math.sin(a*.95);for(const k in P)if(!/ankle|heel|toe|knee/.test(k)){const f=p=>V.add(p,[0,-dy,dz]);P[k]=k.startsWith('hand')?P[k].map(f):f(P[k])}both(s=>{P['knee'+s]=V.add(P['knee'+s],[0,-L2*(1-Math.cos(a*.6)),L2*Math.sin(a*.6)])});rot(upper,V.mid(P.hipL,P.hipR),X,rad(35*e));both(s=>rot(arm(s),P['shoulder'+s],X,-rad(95*e)))},
   hipFlex:()=>{rot(leg('L'),P.hipL,X,-rad(95*e));rot(shank('L'),P.kneeL,X,rad(90*e))},
   kneeExt:()=>{rot(leg('L'),P.hipL,X,-rad(75));rot(shank('L'),P.kneeL,X,rad(80*(1-e)))},
   kneeFlex:()=>rot(shank('L'),P.kneeL,X,rad(105*e)),
   hipAbd:()=>rot(leg('L'),P.hipL,Z,rad(35*e)),
   heelRaise:()=>{const d=.075*e;for(const k in P)if(!/toe/.test(k)){const f=p=>V.add(p,[0,d,k.startsWith('heel')?d*.2:d*.25]);P[k]=k.startsWith('hand')?P[k].map(f):f(P[k])}},
   fist:()=>both(s=>{rot(['wrist'+s,'hand'+s],P['elbow'+s],X,-rad(80));curl(s,rad(80*e))}),
   openHand:()=>both(s=>{rot(['wrist'+s,'hand'+s],P['elbow'+s],X,-rad(80));curl(s,rad(60*(1-e)))}),
  };
  if(G[move])G[move]();return P}
}
