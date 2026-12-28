// Binary files travel as base64 inside JSON, because artifact pages serve text formats.
async function loadBinary(url,onBytes){const r=await fetch(url);if(!r.ok)throw Error('Could not load '+url);const rd=r.body.getReader(),dec=new TextDecoder();let s='',n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;s+=dec.decode(value,{stream:true});onBytes?.(n)}
 const j=JSON.parse(s);s='';loadBinary.info=j;if(Uint8Array.fromBase64)return Uint8Array.fromBase64(j.data);const o=new Uint8Array(j.bytes),step=1<<20;for(let i=0,k=0;i<j.data.length;i+=step){const b=atob(j.data.substr(i,step));for(let q=0;q<b.length;q++)o[k++]=b.charCodeAt(q)}return o}
// One packed mesh file: gzip of delta-coded positions, bone weights and triangle indices. Normals are worked out here.
async function loadMesh(url,meta,first,onBytes){const raw=await loadBinary(url,onBytes),{nv,ni}=loadBinary.info,b=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const verts=new ArrayBuffer(nv*20),P=new Uint16Array(verts),U=new Uint8Array(verts),I8=new Int8Array(verts),idx=new Uint32Array(ni),v0=first?0:meta.core[0],i0=first?0:meta.core[1],J=nv*6,X=J+nv*8,N=new Float32Array(nv*3),jw=new Uint8Array(8);
 meta.parts.forEach((p,id)=>{if(p.v<v0||p.v>=v0+nv)return;const a=p.v-v0,q=[0,0,0];for(let i=a;i<a+p.m;i++){for(let k=0;k<3;k++){const z=b[k*2*nv+i]|b[(k*2+1)*nv+i]<<8;q[k]=q[k]+((z>>>1)^-(z&1))&65535;P[i*10+k]=q[k]}P[i*10+3]=id;for(let k=0;k<8;k++)U[i*20+12+k]=jw[k]=jw[k]+b[J+k*nv+i]}
  let h=0;for(let i=p.i-i0,e=i+p.n;i<e;i++){const c=b[X+i]|b[X+ni+i]<<8,t=h-c;if(!c)h++;idx[i]=t+a}
  for(let i=p.i-i0,e=i+p.n;i<e;i+=3){const A=idx[i],B=idx[i+1],C=idx[i+2],x=P[A*10],y=P[A*10+1],z=P[A*10+2],ux=P[B*10]-x,uy=P[B*10+1]-y,uz=P[B*10+2]-z,vx=P[C*10]-x,vy=P[C*10+1]-y,vz=P[C*10+2]-z,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const t of[A,B,C]){N[t*3]+=nx;N[t*3+1]+=ny;N[t*3+2]+=nz}}
  for(let i=p.i-i0,e=i+p.n;i<e;i++)idx[i]+=v0});
 for(let i=0;i<nv;i++){const x=N[i*3],y=N[i*3+1],z=N[i*3+2],l=127/(Math.hypot(x,y,z)||1);I8[i*20+8]=Math.round(x*l);I8[i*20+9]=Math.round(y*l);I8[i*20+10]=Math.round(z*l)}
 return{verts,idx,v0,i0}}
// WebGL2 renderer: one skinned mesh, with per-part state kept in a texture.
const VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
layout(location=0) in vec3 p;layout(location=1) in uint id;layout(location=2) in vec3 n;layout(location=3) in uvec4 j;layout(location=4) in vec4 w;
uniform vec3 lo,hi;uniform vec4 B[159];uniform vec4 SA[14];uniform mat4 view;uniform mat3 nview;uniform sampler2D st;uniform float time,unit;uniform int pass;uniform vec4 scan;
out vec3 vN,vR,vW;flat out vec4 col,ax,cn,fx;out float sa;flat out uint vid;
void main(){ivec2 q=ivec2(int(id)%256,int(id)/256*5);col=texelFetch(st,q,0);ax=texelFetch(st,q+ivec2(0,1),0);cn=texelFetch(st,q+ivec2(0,2),0);fx=texelFetch(st,q+ivec2(0,3),0);vid=id;
 bool two=scan.z>.5;float a0=two?min(col.a,fx.w):col.a,a1=two?max(col.a,fx.w):col.a;bool skip=a1<.01||(pass==0&&a1<.985)||(pass==1&&a0>=.985)||(pass==3&&fx.z<.5)||(pass==4&&fx.x<.01);
 if(skip){gl_Position=vec4(2.,2.,2.,1.);vN=vR=vW=vec3(0);sa=0.;return;}
 vec3 r=mix(lo,hi,p);vR=r;float act=fx.y;vec3 nn=normalize(n);
 float t=clamp(abs(dot(r-cn.xyz,ax.xyz))/ax.w,0.,1.);r+=nn*act*(1.-t*t)*(.006+.0025*sin(time*9.));r+=nn*unit;
 vec4 mv=texelFetch(st,q+ivec2(0,4),0);r=cn.xyz+(r-cn.xyz)*(1.+mv.w)+mv.xyz;vec4 h=vec4(r,1.);vec3 P=vec3(0),N=vec3(0);sa=0.;
 for(int k=0;k<4;k++){float ww=w[k];if(ww<=0.)continue;int b=int(j[k]);vec4 a=B[b*3],c=B[b*3+1],d=B[b*3+2];P+=ww*vec3(dot(a,h),dot(c,h),dot(d,h));N+=ww*vec3(dot(a.xyz,nn),dot(c.xyz,nn),dot(d.xyz,nn));sa+=ww*SA[b/4][b%4];}
 vN=nview*N;gl_Position=view*vec4(P,1.);vW=P;}`;
const FS=`#version 300 es
precision highp float;precision highp int;
in vec3 vN,vR,vW;flat in vec4 col,ax,cn,fx;in float sa;flat in uint vid;uniform int pass;uniform float time;uniform vec4 cut,scan;out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 film(vec3 x){x*=.92;return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
 if(sa<.06||dot(vR,cut.xyz)>cut.w)discard;
 if(pass==3){o=vec4(float(vid&255u)/255.,float(vid>>8)/255.,1.,1.);return;}
 float a=col.a,edge=0.;
 if(scan.z>.5){float e=vW.y-scan.x;if(e<0.)a=fx.w;if(a<.01||(pass==0&&a<.985)||(pass==1&&a>=.985))discard;edge=col.a!=fx.w?exp(-abs(e)*70.)+.35*exp(-abs(e)*16.):0.;}
 vec3 N=normalize(vN);if(N.z<0.)N=-N;float kind=cn.w;vec3 c=col.rgb;bool skin=kind>2.5;
 vec3 glow=vec3(.25,.95,1.)*edge;
 if(skin&&a<.985){float f=pow(1.-N.z,2.4);o=vec4(vec3(.42,.86,.95)*f*.62+glow*.5,f*.42)*min(sa,1.);return;}
 vec3 d=vR-cn.xyz;float al=dot(d,ax.xyz),spec=.3,gl=26.,wet=0.,sss=0.;
 if(kind>.5&&kind<1.5){vec3 q=d-ax.xyz*al*.955;float s=ns(q*900.)*.6+ns(q*2300.)*.4,b=ns(q*260.+3.);float t=abs(al)/ax.w;float ten=smoothstep(.66,.98,t)*.82;c=mix(c*(.60+.62*s)*(.82+.32*b),vec3(.95,.88,.78)*(.82+.24*s),ten);spec=.42;gl=26.;wet=.30;sss=.30*(1.-ten);N=normalize(N+(s-.5)*.42*vec3(.75,.25,0.));}
 else if(kind<.5){float s=ns(vR*420.)*.5+ns(vR*90.)*.5;c*=.84+.26*s;c=mix(c,c*vec3(.90,.74,.56),.30*ns(vR*38.));spec=.17;gl=16.;sss=.12;N=normalize(N+(ns(vR*700.)-.5)*.10);}
 else if(kind<2.1){float s=ns(vR*260.),s2=ns(vR*60.);c*=.80+.24*s+.14*s2;spec=.60;gl=46.;wet=.55;sss=.22;N=normalize(N+(s-.5)*.16);}
 else if(kind<2.5){float s=ns(vR*260.);c*=.9+.2*s;spec=.55;gl=36.;wet=.3;float r=length(vR-vec3(.01,1.27,.02));bool nerve=c.g>.6&&c.r>.6;
  float w=nerve?fract(length(vR-vec3(0.,1.62,0.))*2.2-time*.9):fract((c.b>c.r?r:-r)*2.6+time*.75+1.);float k=time>0.?pow(w,9.):0.;glow+=(nerve?vec3(1.,.86,.30):c.b>c.r?vec3(.30,.50,1.):vec3(1.,.22,.14))*k*(nerve?.75:.55);}
 else{c=vec3(.60,.66,.68)*(.93+.10*ns(vR*300.));spec=.30;gl=20.;sss=.10;}
 vec3 L=normalize(vec3(-.50,.62,.62)),L2=normalize(vec3(.85,.05,.35));float nl=dot(N,L),df=clamp((nl+.22)/1.22,0.,1.);df*=df*.35+.65;float d2=max(dot(N,L2),0.);
 float fr=1.-N.z,f2=fr*fr,f3=f2*fr;vec3 H=normalize(L+vec3(0,0,1)),H2=normalize(L2+vec3(0,0,1));
 float sp=pow(max(dot(N,H),0.),gl)*spec+pow(max(dot(N,H),0.),gl*7.)*wet+pow(max(dot(N,H2),0.),gl*2.)*spec*.35;
 vec3 amb=mix(vec3(.12,.13,.17),vec3(.34,.40,.43),N.y*.5+.5);
 vec3 rgb=c*(amb+vec3(1.12,1.04,.94)*df+vec3(.10,.22,.26)*d2)+c*c*sss*vec3(1.,.42,.30)*smoothstep(-.4,.5,nl)*(1.-df)*1.6;
 rgb+=vec3(1.,.97,.92)*sp;rgb*=1.-.55*f2;
 rgb+=(c*.55+.45)*f3*(vec3(.30,.95,1.08)*smoothstep(0.,.8,N.x)*.85+vec3(1.1,.72,.46)*smoothstep(0.,.9,-N.x)*.36+vec3(.5,.8,.9)*max(N.y,0.)*.30);
 rgb=film(rgb)*1.02;
 if(kind<2.5&&dot(cut.xyz,cut.xyz)>.5&&!gl_FrontFacing){float s=ns(vR*700.);vec3 k=kind<.5?mix(vec3(.80,.62,.46),vec3(.93,.84,.70),s):kind<1.5?mix(vec3(.50,.10,.09),vec3(.68,.20,.17),s):c*(.62+.22*s);if(fx.x>.01)k=mix(k,vec3(1.,.85,.2),.45*fx.x);a*=clamp(sa*1.15,0.,1.);o=vec4(k*a,a);return;}
 float ac=fx.y;if(ac>.01)rgb+=vec3(1.,.40,.10)*ac*(.26+.14*sin(time*9.));
 float hi=fx.x;if(pass==4){o=vec4(1.,.87,.18,1.)*hi;return;}
 if(hi>.01){float e=.5+.5*sin(time*4.);rgb=mix(rgb,rgb*vec3(1.18,1.05,.50)+vec3(.26,.20,.0),hi*.6)+vec3(1.,.82,.18)*f2*hi*(.8+.5*e);}
 rgb+=glow;
 if(a<.985){a=a*(.42+1.35*f2);}
 a*=clamp(sa*1.15,0.,1.);o=vec4(rgb*a,a);}`;
// Finishing passes for the 3D model: contact shading from depth, glow, the lit stage and its floor.
const PV=`#version 300 es
out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const P_AO=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D tc,td;uniform vec4 k;out vec4 o;
float z(vec2 p){return (texture(td,p).r*2.-1.)/-.3;}
void main(){vec4 c=texture(tc,uv);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));vec3 br=c.rgb*smoothstep(.72,1.,mx)*smoothstep(.30,.75,(mx-mn)/max(mx,.01));
 vec2 sz=vec2(textureSize(td,0)),c0=(floor(uv*sz)+.5)/sz;float r0=texture(td,c0).r;if(r0>.9999){o=vec4(br,1.);return;}
 float d=z(c0),n=(mod((mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))*7.,16.)+.5)/16.,oc=0.;
 for(int i=0;i<8;i++){float f=(float(i)+.35+.65*n)/8.,R=k.z*f*f+k.w,an=(float(i)*2.399963+n*3.14159);vec2 q=floor(vec2(cos(an),sin(an))*R*k.xy*sz+.5)/sz;float a=clamp(z(c0+q)-d,-R*2.5,R*2.),b=clamp(z(c0-q)-d,-R*2.5,R*2.);oc+=clamp((a+b-.16*abs(a-b))/(R*1.5)-.05,0.,1.);}
 o=vec4(br,1.-oc/8.);}`;
const P_BL=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D tc;uniform vec2 k;out vec4 o;
void main(){vec3 s=texture(tc,uv).rgb*.227;s+=(texture(tc,uv+k*1.385).rgb+texture(tc,uv-k*1.385).rgb)*.316+(texture(tc,uv+k*3.23).rgb+texture(tc,uv-k*3.23).rgb)*.0703;o=vec4(s,1.);}`;
const P_OUT=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 uv;uniform sampler2D tc,ta,tb;uniform vec4 k,C,sc;uniform mat3 R;uniform vec2 px,off,mid;uniform float bg,time;out vec4 o;
void main(){vec4 c=texture(tc,uv);float ao=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++)ao+=texture(ta,uv+(vec2(float(x),float(y))-1.5)*px).a;ao/=16.;ao=pow(ao,1.45);
 vec3 rgb=c.rgb*mix(vec3(.10,.035,.045),vec3(1.),ao);vec3 bl=texture(tb,uv).rgb;float a=c.a;
 if(bg>.5){vec2 q=(uv*2.-1.-mid)*vec2(k.x,1.);float g=exp(-dot(q*vec2(1.05,.72),q*vec2(1.05,.72))*1.5);vec3 b=mix(vec3(.008,.040,.050),vec3(.040,.200,.220),g)+vec3(.05,.13,.13)*exp(-dot(q*vec2(2.6,1.5),q*vec2(2.6,1.5)));
  vec2 s=(uv*2.-1.-off)/k.yz;float ty=R[2][1];
  if(ty>.03){float t=(C.w-C.y-R[1][1]*s.y)/ty;vec3 w=C.xyz+R[0]*s.x+R[1]*s.y+R[2]*t;float r=length(w.xz),aw=fwidth(r)*1.2,an=atan(w.z,w.x);float l=0.;
   for(int i=0;i<3;i++){float rr=.42+.17*float(i);l+=(1.-smoothstep(0.,aw+.0012,abs(r-rr)))*(.75-.2*float(i));}
   float tk=step(.93,fract(an*11.459+time*.03))*step(.59,r)*step(r,.63);float sw=pow(fract(an/6.28318-time*.07),6.)*step(r,.76);
   float fl=exp(-r*r*5.);b=mix(b,b*.6+vec3(.07,.30,.32)*fl*.8,smoothstep(1.3,.2,r));b+=vec3(.35,.95,1.)*(l*.34+tk*.4+sw*.10*step(.42,r));b*=1.-.75*exp(-pow(length(w.xz*vec2(1.,1.25))/.17,2.));}
  if(sc.z>.5){float e=abs(uv.y*2.-1.-sc.y);b+=vec3(.2,.85,.95)*(exp(-e*e*30000.)*.55+exp(-e*34.)*.16)*exp(-q.x*q.x*4.5);}
  rgb+=b*(1.-a);a=1.;float v=length((uv-.5)*vec2(1.,.85));rgb*=1.-.42*smoothstep(.42,.86,v);}
 if(bg<-.5)rgb=min(rgb*1.24,vec3(a));rgb+=bl*1.15;rgb+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;o=vec4(rgb,a);}`;
const KINDS='bmovjl',PIECE_COLOR=[[/^(Coronary|Great cardiac)/,'#4a66b0'],[/^Renal (pyramids|papillae)/,'#7c2a2b'],[/^Renal cortex/,'#a8463c'],[/^Renal columns/,'#b4574a'],[/^(Third|Fourth|Lateral) ventricle|^Aqueduct|^Vitreous|chamber/,'#7fb4d6'],[/^Corpus callosum|^Fornix|commissure|^Stria/,'#f0e6d2'],[/atrium$/,'#a63a44'],[/leaflet|papillary/,'#e6cfae'],[/^Cornea|^Lens/,'#bfe0ea'],[/^Iris/,'#4f86a8'],[/^Retina|^Choroid$/,'#c96f4a'],[/taenia$/,'#e9c7a8'],[/^Gingiva/,'#d9777c'],[/^Accessory pancreatic|^Pancreatic duct/,'#8a9b4a']];
class Anatomy{
 constructor(cv,meta,core){this.cv=cv;this.meta=meta;const gl=this.gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:false});if(!gl)throw Error('webgl2');
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const pr=this.pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
  const mk=(f,u)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,PV));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const o={p};for(const n of u)o[n]=gl.getUniformLocation(p,n);gl.useProgram(p);['tc','td','ta','tb'].forEach((n,i)=>{const l=gl.getUniformLocation(p,n);if(l)gl.uniform1i(l,i+1)});return o};
  this.pp={ao:mk(P_AO,['k']),bl:mk(P_BL,['k']),out:mk(P_OUT,['k','C','sc','R','px','off','mid','bg','time'])};this.scan=[0,0,0,0];this.stage=null;this.hq=2;this.samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.useProgram(pr);
  this.u={};for(const n of['lo','hi','B','SA','view','nview','st','time','unit','pass','cut','scan'])this.u[n]=gl.getUniformLocation(pr,n);
  gl.bindVertexArray(gl.createVertexArray());gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,meta.nv*20,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,meta.ni*4,gl.STATIC_DRAW);this.have={};this.add(core,'bmos');
  gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,20,0);gl.vertexAttribIPointer(1,1,gl.UNSIGNED_SHORT,20,6);gl.vertexAttribPointer(2,3,gl.BYTE,true,20,8);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,20,12);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,20,16);for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
  gl.uniform3fv(this.u.lo,meta.lo);gl.uniform3fv(this.u.hi,meta.hi);
  this.parts=meta.parts;this.rows=Math.ceil(meta.parts.length/256)*5;this.state=new Float32Array(256*this.rows*4);
  const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);const jt=p=>{let h=7;for(const c of p.s+p.nm)h=(h*31+c.charCodeAt(0))%9973;return h},jit=i=>((i*7919)%97)/97-.5;
  const K={b:0,m:1,o:2,v:2.3,s:3,j:2,l:2},VC={a:[.80,.13,.10],v:[.20,.34,.72],n:[.95,.79,.25]};
  meta.parts.forEach((p,i)=>{let c=p.k=='b'?(p.s=='discs'?[.62,.74,.78]:p.s=='teeth'?[.98,.97,.92]:[.93,.87,.74]):p.k=='m'?(p.s=='achilles'||/aponeurosis|alba|tract$|^Tendon |^Trochlea|tarsus$|ring$|arch of|Intermediate tendon/.test(p.nm)?[.92,.86,.74]:(q=>[.70+jit(q)*.12,.125+jit(q+3)*.05,.115+jit(q+5)*.035])(jt(p))):p.k=='o'?hex(PIECE_COLOR.find(c=>c[0].test(p.nm))?.[1]||ORGAN_COLOR[p.s]||'#cc8877').map(c=>/brain|cereb|lungs|trachea|ear$/.test(p.s)?c*(1+jit(jt(p))*.16):c):p.k=='j'?(/bursa|sheath/i.test(p.nm)?[.93,.70,.30]:/disc|menisc|labrum|cartilage|pulposus/.test(p.nm)?[.45,.80,.62]:/fat pad/.test(p.nm)?[.93,.80,.45]:[.36,.70,.84]):p.k=='l'?[.60,.96,.38]:p.k=='v'?VC[p.t]:[.6,.85,.9];
   p.col=c;let half=p.r*.98;this.put(i,0,[...c,0]);this.put(i,1,[...p.a,Math.max(half,.004)]);this.put(i,2,[...p.c,K[p.k]]);this.put(i,3,[0,0,1,0])});
  this.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,256,this.rows,0,gl.RGBA,gl.FLOAT,this.state);for(const k of['MIN','MAG'])gl.texParameteri(gl.TEXTURE_2D,gl[`TEXTURE_${k}_FILTER`],gl.NEAREST);for(const k of['S','T'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_WRAP_'+k],gl.CLAMP_TO_EDGE);
  this.fbo=gl.createFramebuffer();this.ft=gl.createTexture();this.fd=gl.createRenderbuffer();
  const rg={};meta.parts.forEach(p=>{const r=rg[p.k]||(rg[p.k]=[p.i,p.i+p.n]);r[0]=Math.min(r[0],p.i);r[1]=Math.max(r[1],p.i+p.n)});this.range=rg;this.use={b:1,m:1,o:0,v:0,s:0,j:0,l:0};this.cut=[0,0,0,1];this.anyGhost=false}
 add(c,kinds){const gl=this.gl;gl.bufferSubData(gl.ARRAY_BUFFER,c.v0*20,new Uint8Array(c.verts));gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,c.i0*4,c.idx);for(const k of kinds)this.have[k]=1}
 put(i,row,v){this.state.set(v,((Math.floor(i/256)*5+row)*256+i%256)*4)}
 val(i,row,k,v){this.state[((Math.floor(i/256)*5+row)*256+i%256)*4+k]=v}
 resize(w,h){if(this.cv.width!=w||this.cv.height!=h){this.cv.width=w;this.cv.height=h;this.pickSize=null}}
 uniforms(rig,view,nview,time){const gl=this.gl,u=this.u;gl.uniform4fv(u.B,rig.M);const sa=new Float32Array(56);sa.set(rig.vis);gl.uniform4fv(u.SA,sa);gl.uniformMatrix4fv(u.view,false,view);gl.uniformMatrix3fv(u.nview,false,nview);gl.uniform1f(u.time,time);gl.uniform4fv(u.cut,this.cut);gl.uniform4fv(u.scan,this.scan);gl.uniform1f(u.unit,this.fat||0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,this.rows,gl.RGBA,gl.FLOAT,this.state)}
 draw(pass,kinds){const gl=this.gl;gl.uniform1i(this.u.pass,pass);for(const k of kinds)if(this.use[k]&&this.have[k]){const[a,b]=this.range[k];gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4)}}
 // off-screen targets for the finished 3D view: a smooth-edged picture, its depth, and small ones for shading and glow
 targets(){const gl=this.gl,w=this.cv.width,h=this.cv.height,key=w+'x'+h;if(this.tk==key)return this.T;const T=this.T||(this.T={ms:gl.createFramebuffer(),mc:gl.createRenderbuffer(),md:gl.createRenderbuffer(),f:{}});this.tk=key;
  gl.bindFramebuffer(gl.FRAMEBUFFER,T.ms);gl.bindRenderbuffer(gl.RENDERBUFFER,T.mc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.samples,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,T.mc);gl.bindRenderbuffer(gl.RENDERBUFFER,T.md);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.samples,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,T.md);
  gl.activeTexture(gl.TEXTURE7);const tex=(n,W,H,depth)=>{const t=T[n]||(T[n]=gl.createTexture());gl.bindTexture(gl.TEXTURE_2D,t);if(depth)gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,W,H,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const q=depth?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
  const fb=(n,t,W,H,d)=>{const f=T.f[n]||(T.f[n]=gl.createFramebuffer());f.w=W;f.h=H;gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(d)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0);return f};
  const hw=Math.max(1,w>>1),hh=Math.max(1,h>>1),qw=Math.max(1,w>>3),qh=Math.max(1,h>>3);const d=tex('depth',w,h,true);fb('main',tex('color',w,h),w,h,d);fb('ao',tex('aot',hw,hh),hw,hh);fb('b1',tex('bt1',qw,qh),qw,qh);fb('b2',tex('bt2',qw,qh),qw,qh);return T}
 render(rig,view,nview,time,ghost){const gl=this.gl,st=this.stage,T=st?this.targets():null;gl.bindFramebuffer(gl.FRAMEBUFFER,T?T.ms:null);gl.viewport(0,0,this.cv.width,this.cv.height);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  this.uniforms(rig,view,nview,time);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  this.draw(0,KINDS+'s');
  if(ghost){gl.colorMask(false,false,false,false);this.draw(1,KINDS);gl.colorMask(true,true,true,true);this.draw(1,KINDS)}
  if(this.use.s){gl.depthMask(false);this.draw(1,'s');gl.depthMask(true)}
  if(T)this.finish(T,st,nview,time)}
 finish(T,st,nview,time){const gl=this.gl,w=this.cv.width,h=this.cv.height,pp=this.pp,F=T.f;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.main);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)},go=(f,p)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,f?f.w:w,f?f.h:h);gl.useProgram(p.p)},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);for(let u=1;u<5;u++)bind(u,null);
  const m=st.span;go(F.ao,pp.ao);bind(1,T.color);bind(2,T.depth);gl.uniform4f(pp.ao.k,h/w/m,1/m,Math.min(.075,m*.055),2.6*m/h);if(this.hq>0&&!st.clear)tri();else if(st.clear&&this.hq>0){gl.uniform4f(pp.ao.k,1,1,0,1e-6);tri()}else{gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}bind(2,null);
  go(F.b1,pp.bl);bind(1,T.aot);gl.uniform2f(pp.bl.k,1/F.b1.w,0);tri();for(let i=0;i<2;i++){go(F.b2,pp.bl);bind(1,T.bt1);gl.uniform2f(pp.bl.k,0,(1+i)/F.b1.h);tri();go(F.b1,pp.bl);bind(1,T.bt2);gl.uniform2f(pp.bl.k,(1.6+i)/F.b1.w,0);tri()}
  const o=pp.out;go(null,o);bind(1,T.color);bind(3,T.aot);bind(4,T.bt1);gl.uniform4f(o.k,w/h,2/m*h/w,2/m,0);gl.uniform4f(o.C,st.c[0],st.c[1],st.c[2],st.floor);gl.uniformMatrix3fv(o.R,true,nview);gl.uniform2f(o.px,2/w,2/h);gl.uniform2f(o.off,st.off[0],st.off[1]);gl.uniform2f(o.mid,st.off[0],st.off[1]+.05);gl.uniform4fv(o.sc,this.scan);gl.uniform1f(o.bg,st.clear?st.lift?-1:0:1);gl.uniform1f(o.time,time);tri();
  bind(1,null);bind(3,null);bind(4,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(this.pr);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND)}
 clear(){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 // ids of the parts drawn around canvas point (fractions 0..1), nearest first
 pick(rig,view,nview,fx,fy,rad){const gl=this.gl,k=Math.min(1,480/Math.max(this.cv.width,this.cv.height)),W=Math.round(this.cv.width*k),H=Math.round(this.cv.height*k);
  if(this.pickSize!=W+'x'+H){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.ft);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.bindRenderbuffer(gl.RENDERBUFFER,this.fd);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.ft,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.fd);this.pickSize=W+'x'+H}
  const cx=Math.round(fx*W),cy=Math.round((1-fy)*H),r=Math.max(2,Math.round(rad*Math.max(W,H))),n=2*r+1;if(cx+r<0||cy+r<0||cx-r>W||cy-r>H)return[];
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);gl.viewport(0,0,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(cx-r,cy-r,n,n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);this.uniforms(rig,view,nview,0);this.draw(3,KINDS);
  const px=new Uint8Array(n*n*4);gl.readPixels(cx-r,cy-r,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.disable(gl.SCISSOR_TEST);gl.enable(gl.BLEND);
  const hit={};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4;if(px[o+2]<200)continue;const id=px[o]+px[o+1]*256,d=Math.hypot(x-r,y-r)/r;if(d>1)continue;const p=this.parts[id];if(!p)continue;const key=p.s+'|'+p.d,z=hit[key]||(hit[key]={s:p.s,d:p.d,w:0,near:9,ids:{}});const ww=Math.exp(-d*d*4);z.w+=ww;z.ids[id]=(z.ids[id]||0)+ww;z.near=Math.min(z.near,d)}
  return Object.values(hit).sort((a,b)=>b.w-a.w).map(z=>(z.id=+Object.keys(z.ids).reduce((a,b)=>z.ids[a]>z.ids[b]?a:b),z))}
}
