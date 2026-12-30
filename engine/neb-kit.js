/* ═══ 수업용 성운 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   성운을 솜 그림이 아니라 '짙은 정도가 자리마다 다른 기체와 티끌'로 두고, 별빛이 지나가며 약해지고 흩어지는 것을 계산해 그린다.
   gl-kit.js(그림판·빛 번짐·색조·화질 조절)에 끼워 쓰는 물체 모음이라, 수업 파일 <head>에 gl-kit.js 다음 줄로 함께 넣는다.
   처음 쓴 수업: 통합과학1/II.1.2stars.html, 통합과학1/II.1.1bigbang.html

   [쓰는 법]
     const K=GLKit.own();  (three.js와 함께면 GLKit.make({gl:V.R.getContext()}))
     const N=NebKit(K,{cam:()=>GLKit.camOf(V.camera)});      // cam: 지금 카메라를 돌려주는 함수. 혼자 쓰면 빼고 N.frame으로 그린다
     const sh=N.shape({hb:[1.5,1.2,1], e:[[x,y,z,rx,ry,rz,세기],…], L:[[x,y,z,'#색',밝기,자외선,둘레의 빈 곳 반지름],…], …});   // 성운의 모양과 별(빛)의 자리 → 자리마다 받는 빛의 양까지 한 번만 구움
     const c=N.cloud(sh); c.set({p:[0,0,0],S:1,k:1,…});       // 프레임마다 자리·크기·상태
     N.frame({cam:GLKit.cam({…}),items:[별들,c,…],time:t});   // three.js와 함께면 K.attach(V,()=>[…])

     N.shape에 rich:[비트는 정도, 결의 잔 정도, 티끌 띠가 시작되는 값(작을수록 띠가 많음), 띠의 짙은 정도]를 주면 실 같은 결과 어두운 티끌 띠까지 촘촘히 구움(크게 보이는 성운에 씀. 예 [.34,.66,.59,2.9])

   [물체]
     N.cloud(shape).set({p 자리, S 크기, az·el·roll 돌린 각(°), k 짙은 정도 0~1,
        fall 중심으로 떨어진 정도(0부터. r0^1.5 = r^1.5 + fall : 한 점에 끌려 떨어지는 물질의 식), spread 모이기 전 퍼진 배율(1 = 다 모임),
        sink 중심의 별 반지름(그 뒤쪽은 가려짐), ha 붉은 수소 빛, o3 청록 빛, re 티끌이 흩은 별빛, kd 티끌이 가리는 정도, am 스스로 내는 옅은 빛 [r,g,b], drift 결이 흐르는 빠르기})
     N.back({n, seed, box:[x0,x1,y0,y1,z0,z1], by:성운}) 먼 별들: 앞의 성운이 지나는 만큼 어두워지고 붉어짐(파장마다 따로 계산)
     N.grains(shape,{n}) 성운을 이루게 될 알갱이: set({p,S,e 모인 정도 0~1,k})
     N.star().set({p,R,T 표면 온도(K),k,glow 둘레 빛,by:성운(앞의 티끌에 가려짐)}) 대류 무늬가 있는 별의 표면
     NebKit.lay(K,상자) 장의 .scene 맨 아래에 그림판을 깖(상자에 클래스 nb가 붙음 — 대신 그리는 SVG는 .nb 아래에서 숨기면 됨)
   [알아 둘 것]  성운은 화면보다 작은 그림판에 그리고 앞 프레임과 섞어 고르게 한다(그래서 적은 걸음으로도 매끈함). 움직임이 크면 저절로 새 그림의 몫을 늘린다. 정지 화면은 여러 번 겹쳐 그린 뒤 낸다 */
window.NebKit=(K,O)=>{
'use strict';O=O||{};
const gl=K.gl,THUMB=K.THUMB,D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const STILL=()=>document.documentElement.classList.contains('still')||document.documentElement.classList.contains('print')||(window.Deck&&Deck.STILL);
const lin=v=>Math.pow(v,2.2),hex=h=>Array.isArray(h)?h:[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
const LQ=[{r:.53,st:40,n:1},{r:.50,st:34,n:.6},{r:.40,st:28,n:.35},{r:.32,st:22,n:.2}];
let P={},T={},cam=null,fr=0,gen=0;
const vpW=()=>(gl.getParameter(gl.VIEWPORT)||[0,0,1920,1080])[2],vpH=()=>(gl.getParameter(gl.VIEWPORT)||[0,0,1920,1080])[3];   // 그래픽 카드가 끊긴 순간에는 빈 값이 온다
gl.canvas.addEventListener('webglcontextrestored',()=>{P={};T={};gen++;});

/* ── GLSL ── */
const H=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
`,FULL=H+`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
BOX=H+`uniform vec4 uBox;out vec2 vN;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vN=mix(uBox.xy,uBox.zw,p);gl_Position=vec4(vN,0.,1.);}`,
CAM=`uniform vec3 uP,uR,uU,uF;uniform vec2 uK,uC;
vec3 ray(vec2 n){vec2 q=(n-uC)/uK;return normalize(uF+uR*q.x+uU*q.y);}
vec4 proj(vec3 w){vec3 v=w-uP;vec3 c=vec3(dot(v,uR),dot(v,uU),dot(v,uF));return c.z<=0.?vec4(9.,9.,0.,1.):vec4(uK*c.xy+uC*c.z,0.,c.z);}
`,
HASH=`uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(uint i,uint s){return clamp(vec3(pcg(uvec3(i,s,77u)))*(1./4294967296.),0.,.999999);}
`,
EXT=`const vec3 EX=vec3(.62,1.,1.42);
vec3 bb(float K){float t=K/100.;vec3 c;c.r=t<=66.?1.:clamp(1.2929*pow(t-60.,-.1332),0.,1.);c.g=t<=66.?clamp(.39008*log(t)-.63184,0.,1.):clamp(1.1299*pow(t-60.,-.0755),0.,1.);c.b=t>=66.?1.:t<=19.?0.:clamp(.54321*log(t-10.)-1.1963,0.,1.);return pow(c,vec3(2.2));}
`,
/* 성운의 한 자리: 구워 둔 모양 + 잔결. q = 모양 안의 자리, 돌려줌 (기체, 티끌). lod는 잔결의 흐린 정도 */
SAMP=`uniform sampler3D uN,uV,uJ;uniform vec3 uHb;uniform vec4 uG,uDt;uniform float uDr,uLd,uRi;
vec3 uv3(vec3 q){return q/uHb*.5+.5;}
vec2 dens(vec3 q,vec3 s){vec3 u=uv3(q);if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))return vec2(0.);vec4 b=textureLod(uV,u,0.);if(uRi>.5){vec2 h=b.xy*b.xy*2.5;if(h.x+h.y<.003)return vec2(0.);float j=textureLod(uN,s*2.9+vec3(0.,uDr*.5,uDr),uLd).w;return h*max(0.,1.+(j-.5)*1.1);}float f=(b.x-.5)*4.,d=b.y*2.;
 if(f<-1.1&&d<.004)return vec2(0.);
 vec4 a=textureLod(uN,s*uG.y+vec3(0.,uDr*.6,uDr),uLd),c=textureLod(uN,s*uG.y*2.7+a.xyz*.10-vec3(uDr,0.,uDr*.5),uLd+1.);
 float e=f+(a.x-.5)*uG.z+(c.w-.5)*uG.z*.42,g=smoothstep(0.,uG.x,e);g*=.30+.70*smoothstep(0.,1.1,e);g*=mix(1.,.16+2.1*pow(a.y*.62+c.y*.38,2.6)*2.2,uG.w);
 float k=d+(a.y-.55)*uDt.x+(c.y-.55)*uDt.x*.6;k=d>.004?max(0.,k)*smoothstep(0.,.12,d):0.;
 return vec2(g,k);}
`,
/* 별 쪽으로 떨어진 물질과 모이기 전의 물질: 지금 자리 p → 처음 자리 */
MAP=`uniform vec4 uMv;/* fall, 1/spread, sink, · */
vec4 back(vec3 p){float r=max(length(p),1e-4),r0=pow(pow(r,1.5)+uMv.x,.66667),g=min(pow(r0/r,1.5),14.);return vec4(p*(r0/r)*uMv.y,uMv.x>0.?g:1.);}
`;
const SRC={
noise:[FULL,H+`uniform float uZ,uSz;out vec4 o;`+HASH+`
vec3 gh(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(17,59,101)*uint(n)))/2147483648.-1.;}
float gn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-u,u,vec3(e));r+=w.x*w.y*w.z*dot(gh(i+e,n),f-vec3(e));}return r;}
float wn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 e=ivec3(x,y,z);vec3 q=vec3(e)+gh(i+e,n)*.5+.5-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy/uSz,uZ);float a=0.,b=0.,w=.5,d=0.;int n=4;for(int k=0;k<4;k++){a+=w*gn(p,n);b+=w*(1.-min(1.,abs(gn(p+.37,n))*2.5));n*=2;w*=.5;}
 d=gn(p+.61,12)*.5+gn(p+.23,24)*.3+gn(p+.83,48)*.2;o=vec4(a*.95+.5,b*1.06,wn(p,5)*.6+wn(p,10)*.27+wn(p,20)*.13,d*1.1+.5);}`],
/* 모양 굽기: 타원 덩어리들을 큰 결로 비틀고 깎음. r 기체의 바탕(0.5 = 가장자리) · g 티끌 */
field:[FULL,H+`in vec2 vU;out vec4 o;uniform float uZ,uSd;uniform vec3 uHb;uniform sampler3D uN;uniform int uEn,uDn;uniform vec4 uE[8],uD[8];uniform vec3 uEr[8],uDe[8];uniform vec4 uW,uQ,uCv[6];uniform vec2 uSh;uniform int uLn;
vec4 N(vec3 p){return texture(uN,p);}
float un(vec3 p,int n,vec4 c[8],vec3 r[8]){float s=0.;for(int i=0;i<n;i++){vec3 q=(p-c[i].xyz)/r[i];float l=length(q);s+=exp(6.*(c[i].w*(uSh.x>0.?1.-abs(l-1.+uSh.x)/uSh.x:1.-l)));}return n>0?log(s)/6.:-3.;}
void main(){vec3 p=(vec3(vU,uZ)*2.-1.)*uHb;float s=uSd;vec3 w=vec3(N(p*.21+s).x,N(p*.21+s+.33).x,N(p*.21+s+.67).x)-.5;vec3 w2=vec3(N(p*.63+s+.2).x,N(p*.63+s+.5).x,N(p*.63+s+.8).x)-.5;
 vec3 q=p+w*uW.x+w2*uW.x*.45;float B=un(q,uEn,uE,uEr);float cv=0.;for(int l=0;l<uLn;l++){float d=length(p+w*uW.x*.55+w2*uW.x*.45-uCv[l].xyz)/max(uCv[l].w,1e-3);cv+=exp(-d*d*1.4);}cv=min(cv,1.2);float f=B*1.6-cv*2.2+(N(p*uW.y+w*.5+s*1.7).x-.5)*uW.z+(N(p*uW.y*2.3+w2*.5+s).z-.45)*uW.z*.35+uW.w;
 vec3 v=p+w*uW.x*1.7+w2*uW.x*.6;float r=N(v*uQ.x*vec3(1.,1.25,1.)+.13+s).y,r2=N(v*uQ.x*2.1+w2*.3+.57+s).y;
 float du=smoothstep(uQ.y,uQ.y+.24,r*.68+r2*.32)*uQ.z*smoothstep(-.12,.45,B);float C=un(q,uDn,uD,uDe);du=max(du,uDn>0?smoothstep(-.02,.42,C*1.5+(N(p*uW.y+w*.6+s*2.3).x-.5)*uW.z+(N(p*uW.y*2.3+s).z-.45)*uW.z*.35)*uQ.w:0.);du*=1.-.9*min(1.,cv);
 vec3 e=smoothstep(vec3(1.),vec3(.9),abs(p)/uHb);float ed=e.x*e.y*e.z;o=vec4(clamp(mix(-2.,f,ed)*.25+.5,0.,1.),clamp(du*ed*.5,0.,1.),0.,1.);}`],
/* 결까지 촘촘히 굽기(rich): 바탕 모양을 비틀고, 실 같은 결을 세 크기로 겹쳐 짙은 줄기와 어두운 티끌 띠를 만듦. r·g = 기체·티끌(제곱근) */
rich:[FULL,H+`in vec2 vU;out vec4 o;uniform float uZ,uSd;uniform vec3 uHb;uniform vec4 uRc;uniform sampler3D uN,uV;
vec4 N(vec3 p){return texture(uN,p);}
void main(){vec3 u=vec3(vU,uZ),p=(u*2.-1.)*uHb;float s=uSd+.37;vec3 w=(vec3(N(p*.23+s).x,N(p*.23+s+.33).x,N(p*.23+s+.67).x)-.5)*2.,w2=(vec3(N(p*.71+s+.2).x,N(p*.71+s+.5).x,N(p*.71+s+.8).x)-.5)*2.;
 vec3 q=p+(w+w2*.5)*uRc.x,g=p+w*.52+w2*.20;vec4 b=texture(uV,q/uHb*.5+.5);float f=(b.x-.5)*4.,d=b.y*2.;
 float r=N(g*uRc.y*vec3(1.,1.3,1.)+.13+s).y,r2=N(g*uRc.y*2.2+w2*.10+.57+s).y,r3=N(g*uRc.y*5.1+w2*.2+.21).y,l=clamp(r*.48+r2*.32+r3*.20,0.,1.);
 float en=smoothstep(-.10,1.05,f-.55*(1.-smoothstep(.30,.72,l))),ga=en*(.10+3.9*pow(smoothstep(.30,.92,l),1.8));
 vec3 h=p+w*.62+w2*.16;float a=N(h*uRc.y*.62*vec3(1.2,.8,1.)+.71+s).y,a2=N(h*uRc.y*1.7+.29+s).y,a3=N(h*uRc.y*4.3+w2*.2+.9).y,m=a*.55+a2*.29+a3*.16;
 float du=smoothstep(uRc.z,uRc.z+.22,m)*uRc.w*smoothstep(-.25,.45,f)+d*(.35+1.1*r2)*.8;
 vec3 e=smoothstep(vec3(1.),vec3(.93),abs(p)/uHb);float ed=e.x*e.y*e.z;o=vec4(sqrt(clamp(vec2(ga,du)*ed*.4,0.,1.)),0.,1.);}`],
/* 자리마다 받는 별빛(티끌을 지나며 파장마다 다르게 약해짐) rgb · 수소를 이온화하는 자외선 a */
light:[FULL,H+`in vec2 vU;out vec4 o;uniform float uZ;uniform sampler3D uV;uniform vec3 uHb;uniform int uLn;uniform vec4 uL[6],uLc[6];uniform vec2 uKk;uniform float uRi;`+EXT+`
void main(){vec3 p=(vec3(vU,uZ)*2.-1.)*uHb;vec3 J=vec3(0.);float I=0.;for(int l=0;l<uLn;l++){vec3 d=uL[l].xyz-p;float D=length(d),ds=D/22.;d/=max(D,1e-4);float td=0.,tg=0.;
  for(int i=0;i<22;i++){vec3 u=(p+d*(float(i)+.5)*ds)/uHb*.5+.5;if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))continue;vec4 b=textureLod(uV,u,0.);if(uRi>.5){td+=b.y*b.y*2.5*ds;tg+=min(1.,b.x*b.x*2.5)*ds;continue;}td+=b.y*2.*ds;tg+=smoothstep(0.,.6,(b.x-.5)*4.)*ds;}
  float f=1./(D*D+.05);J+=uLc[l].rgb*uL[l].w*f*(exp(-td*uKk.x*EX)+.22*exp(-td*uKk.x*.28*EX));I+=uLc[l].a*f*exp(-td*uKk.x*1.5-tg*uKk.y);}o=vec4(J,I);}`],
/* 성운을 지나는 시선을 따라 더하기. 앞 프레임과 섞음 */
march:[BOX,H+CAM+HASH+EXT+SAMP+MAP+`in vec2 vN;out vec4 o;uniform sampler2D uH;uniform vec2 uRs;uniform vec3 uO,uAm,uCh,uCo;uniform mat3 uM;uniform float uS,uFr,uAl,uDn,uKd,uKg,uRe,uSu;uniform int uSt;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 fc=gl_FragCoord.xy;float j=ign(fc+5.588238*uFr);vec2 jt=(vec2(ign(fc.yx+3.1*uFr),ign(fc+17.+2.7*uFr))-.5)*2./uRs;vec3 rd=ray(vN+jt)*uM,ro=(uP-uO)*uM/uS;
 vec3 hb=uHb/max(uMv.y,1e-3),iv=1./rd,a=(-hb-ro)*iv,b=(hb-ro)*iv,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,max(mn.y,mn.z)),0.),t1=min(mx.x,min(mx.y,mx.z));vec3 Tr=vec3(1.),A=vec3(0.);
 if(uMv.z>0.){float B=dot(ro,rd),D=B*B-dot(ro,ro)+uMv.z*uMv.z;if(D>0.){float th=-B-sqrt(D);if(th>0.)t1=min(t1,th);}}
 if(t1>t0){float n=float(uSt),ds=(t1-t0)/n,t=t0+ds*j;for(int i=0;i<uSt;i++,t+=ds){vec3 p=ro+rd*t;vec4 q=back(p);vec2 d=dens(q.xyz,q.xyz)*uDn*vec2(q.w,min(q.w,5.));if(d.x+d.y<.002)continue;
   vec4 J=textureLod(uJ,uv3(q.xyz),0.);if(uSu>0.){float r2=dot(p,p);J.rgb+=vec3(1.,.52,.24)*uSu*.10/(r2+.03);}
   float io=J.a/(J.a+.55),hot=smoothstep(1.2,5.,J.a);vec3 e=uAm*d.x+d.x*mix(.35+.65*d.x,.10+1.25*d.x,uRi)*(uCh*io*(1.-mix(.55,.90,uRi)*hot)+uCo*hot*io)+(d.y*1.0+d.x*.10)*uRe*J.rgb;
   vec3 k=(d.y*uKd+d.x*uKg)*EX;vec3 Ti=exp(-k*ds);A+=Tr*e*(1.-Ti)/max(k,vec3(1e-3));Tr*=Ti;if(Tr.r<.012)break;}}
 vec4 c=vec4(A,dot(Tr,vec3(.33,.34,.33)));o=mix(texelFetch(uH,ivec2(fc),0),c,uAl);}`],
put:[BOX,H+`in vec2 vN;out vec4 o;uniform sampler2D uT;void main(){vec2 u=vN*.5+.5,t=.5/vec2(textureSize(uT,0));o=(texture(uT,u+t)+texture(uT,u-t)+texture(uT,u+vec2(t.x,-t.y))+texture(uT,u+vec2(-t.x,t.y)))*.25;}`],
/* 회전하는 성운 → 원반. 결은 함께 도는 자리에서 읽되, 안쪽이 먼저 앞서 가 감기므로 두 벌을 번갈아 새로 시작해 이음 */
disk:[BOX,H+CAM+EXT+`in vec2 vN;out vec4 o;uniform sampler3D uN;uniform sampler2D uH;uniform vec2 uRs,uPh;uniform vec3 uO,uHb,uRg,uGs,uWm;uniform mat3 uM;uniform float uS,uFr,uAl;uniform vec4 uSt4,uLt;uniform int uSt;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float wk(float R){return min(2.2,.30*pow(max(R,.3),-1.5));}
vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
vec3 dn(vec3 p,out float R){R=length(p.xz);float c=uSt4.x,f=uSt4.y,Rm=mix(uRg.x,uRg.z,c),x=R/Rm;if(x>1.12)return vec3(0.);
 float Yc=uRg.y*mix(1.,.62,c)*sqrt(max(.02,1.-x*x*.86)),Yd=.030+.050*R,Y=exp(mix(log(Yc),log(Yd),f)),v=p.y/Y;if(abs(v)>2.6)return vec3(0.);
 float P=9.,sp=mix(.10,wk(R),smoothstep(0.,1.,c)),a=fract(uPh.y/P),b=fract(a+.5),w=1.-abs(a*2.-1.),yy=mix(p.y*.34,v*.10,f);
 vec2 qa=rot(p.xz,uPh.x*.10+(sp-.10)*(a-.5)*P),qb=rot(p.xz,uPh.x*.10+(sp-.10)*(b-.5)*P);float s=mix(.115,.23,f);
 vec4 A=textureLod(uN,vec3(qa.x,yy,qa.y)*s+.2,0.),B=textureLod(uN,vec3(qb.x,yy,qb.y)*s+.63,0.);vec4 n=mix(B,A,w);vec2 ea=qa/max(R,.05),eb=qb/max(R,.05);
 vec4 A2=textureLod(uN,mix(vec3(qa.x,yy*2.,qa.y)*.36+.4,vec3(ea*(.10+.05*R),R*.62+v*.05)+.4,step(.5,f)),0.),B2=textureLod(uN,mix(vec3(qb.x,yy*2.,qb.y)*.36+.1,vec3(eb*(.10+.05*R),R*.62+v*.05+.37)+.1,step(.5,f)),0.);vec4 m=mix(B2,A2,w);
 float ed=1.02-x+(n.x-.5)*mix(1.7,.30,f),body=smoothstep(0.,mix(.55,.42,f),ed);
 float cl=mix(exp(-v*v*1.5)*(.22+1.1*exp(-x*x*3.6)),exp(-v*v*1.3)*pow(max(R,.16),-1.05)*1.15,f);cl+=(1.-f)*c*1.6*exp(-R*R*2.2-p.y*p.y*2.2);
 float sw=abs(f*2.-1.),lum=mix(.03+4.4*pow(n.y*.62+m.y*.38,3.8)*2.2,.10+2.1*pow(n.y*.38+m.y*.62,2.6)*2.,f);lum=mix(.8,lum,smoothstep(0.,.25,sw));
 float g=body*cl*lum;if(uSt4.z>0.)g*=smoothstep(uSt4.z-.25,uSt4.z+.25,R);float d=g*exp(-v*v*mix(.2,2.2,f))*(.45+m.w);return vec3(g,d,m.y);}
void main(){vec2 fc=gl_FragCoord.xy;float j=ign(fc+5.588238*uFr);vec2 jt=(vec2(ign(fc.yx+3.1*uFr),ign(fc+17.+2.7*uFr))-.5)*2./uRs;vec3 rd=ray(vN+jt)*uM,ro=(uP-uO)*uM/uS;
 vec3 iv=1./(rd+vec3(1e-6)),a=(-uHb-ro)*iv,b=(uHb-ro)*iv,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,max(mn.y,mn.z)),0.),t1=min(mx.x,min(mx.y,mx.z));vec3 Tr=vec3(1.),A=vec3(0.);
 if(t1>t0){float n=float(uSt);/* 납작할수록 가운데 면 가까이를 촘촘히 */float tm=abs(rd.y)>1e-4?clamp(-ro.y/rd.y,t0,t1):.5*(t0+t1),hw=mix(9.,.42/max(abs(rd.y),.05),uSt4.y),e0=max(t0,tm-hw),e1=min(t1,tm+hw),ds=(e1-e0)/n,t=e0+ds*j;
  for(int i=0;i<uSt;i++,t+=ds){vec3 p=ro+rd*t;float R;vec3 d=dn(p,R);if(d.x<.002)continue;float r2=dot(p,p);vec3 L=uLt.x*(uWm*1.05/(r2+.05)+vec3(1.,.80,.58)*.10/(r2*r2+.02));
   vec3 e=(d.x*uLt.w*(uGs*(.62+.55*uSt4.y)+L*.34)+d.y*uLt.y*(uWm*.10+L*.34))*mix(.16+.5*uSt4.x,1.,uSt4.y);vec3 k=(d.x*.10+d.y*uLt.y*.9)*uLt.z*mix(.55,3.2,uSt4.y)*EX;vec3 Ti=exp(-k*ds*uSt4.w);A+=Tr*e*uSt4.w*(1.-Ti)/max(k*uSt4.w,vec3(1e-3));Tr*=Ti;if(Tr.r<.012)break;}}
 vec4 c=vec4(A,dot(Tr,vec3(.33,.34,.33)));o=mix(texelFetch(uH,ivec2(fc),0),c,uAl);}`],
/* 먼 별: 시선이 지나는 성운의 티끌을 더해 파장마다 다르게 약해짐 */
back:[H+CAM+HASH+EXT+SAMP+MAP+`uniform vec3 uO,uB0,uB1;uniform mat3 uM;uniform float uS,uGn,uSz,uDn,uKd,uKg,uSe,uTw,uHas;out vec4 vC;
void main(){uint id=uint(gl_VertexID);vec3 a=h3(id,uint(uSe)),b=h3(id,uint(uSe)+1u),w=mix(uB0,uB1,a);gl_Position=proj(w);float L=.10+.55*b.x*b.x+5.*pow(b.x,40.);vec3 c=bb(mix(3300.,15000.,b.y*b.y));L*=1.+.25*sin(uTw*(1.+3.*b.z)+b.y*60.);
 if(uHas>.5){vec3 ro=(uP-uO)*uM/uS,e=(w-uO)*uM/uS,rd=e-ro;float D=length(rd);rd/=D;vec3 hb=uHb/max(uMv.y,1e-3),iv=1./rd,x=(-hb-ro)*iv,y=(hb-ro)*iv,mn=min(x,y),mx=max(x,y);float t0=max(max(mn.x,max(mn.y,mn.z)),0.),t1=min(min(mx.x,min(mx.y,mx.z)),D);
  if(t1>t0){float ds=(t1-t0)/18.;float tau=0.;for(int i=0;i<18;i++){vec4 q=back(ro+rd*(t0+ds*(float(i)+.5)));vec2 d=dens(q.xyz,q.xyz)*uDn*vec2(q.w,min(q.w,5.));tau+=(d.y*uKd+d.x*uKg)*ds;}c*=exp(-tau*EX);}}
 float s=uSz*(1.+1.6*pow(b.x,18.));gl_PointSize=s;vC=vec4(c*L*uGn*3./(s*s)*uSz*uSz,1.);}`,
 H+`in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vC.rgb*(exp(-d*d*3.2)*1.3+exp(-d*d*14.))*smoothstep(1.,.7,d),0.);}`],
/* 알갱이의 끝자리: 아무 자리나 골라 성운의 짙은 정도에 맞으면 그 자리를 씀 */
place:[FULL,H+HASH+EXT+SAMP+`layout(location=0) out vec4 oP;layout(location=1) out vec4 oC;uniform float uSe;uniform vec3 uCh,uCo;uniform float uRe;
void main(){uint I=uint(gl_FragCoord.x)+uint(gl_FragCoord.y)*4096u;vec3 p=vec3(0.);float k=0.;vec3 r;for(int i=0;i<36;i++){r=h3(I,uint(uSe)+uint(i)*2u);vec3 q=(r*2.-1.)*uHb;float w=h3(I,uint(uSe)+uint(i)*2u+1u).x;vec2 d=dens(q,q);if(d.x+d.y*.6>w*1.3+.02){p=q;k=1.;break;}}
 vec4 J=textureLod(uJ,uv3(p),0.);float io=J.a/(J.a+.55),hot=smoothstep(1.2,5.,J.a);vec3 c=uCh*io*(1.-.55*hot)+uCo*hot*io+J.rgb*uRe*.4;oP=vec4(p,k);oC=vec4(c/max(max(c.r,max(c.g,c.b)),.02),clamp(.25+max(c.r,max(c.g,c.b))*.5,.25,1.4));}`],
grain:[H+CAM+HASH+`uniform sampler2D uX,uY;uniform sampler3D uN;uniform vec3 uO,uW0;uniform mat3 uM;uniform float uS,uE,uGn,uPx,uT,uW;uniform vec3 uC0;out vec3 vC;
void main(){ivec2 I=ivec2(gl_VertexID%int(uW),gl_VertexID/int(uW));vec4 p=texelFetch(uX,I,0),c=texelFetch(uY,I,0);uint id=uint(gl_VertexID);vec3 r=h3(id,5u),s=h3(id,6u);vec3 a=(r*2.-1.)*uW0;
 float dl=.50*pow(s.x,.8)+.05*length(p.xyz),e=clamp((uE-dl*.86)/.48,0.,1.);e=1.-pow(1.-e,3.);e=mix(e,1.,step(.9999,uE));vec3 f=vec3(sin(uT*.21+s.x*40.),cos(uT*.18+s.y*40.),sin(uT*.16+s.z*40.));
 vec3 q=mix(a+f*.06,p.xyz+f*.010,e);gl_Position=p.w<.5?vec4(9.,9.,0.,1.):proj(uO+uM*q*uS);float big=smoothstep(.985,1.,s.y),z=max(1.3,uPx*(1.7+.9*big));gl_PointSize=z;float nn=textureLod(uN,a*.10+.3,0.).y;vC=mix(uC0*(.10+2.2*pow(nn*1.62,5.)),c.rgb*c.a,e)*(1.+2.2*big)*uGn*(uPx*uPx*2.9/(z*z));}`,
 H+`in vec3 vC;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;o=vec4(vC*max(0.,1.-dot(p,p)),0.);}`],
/* 별의 표면: 끓어오르는 대류 무늬(무늬를 두 겹 엇갈리게 바꿔 끝없이 흐르게), 가장자리는 어둡게 */
star:[BOX,H+CAM+EXT+`in vec2 vN;out vec4 o;uniform sampler3D uN;uniform sampler2D uH;uniform vec3 uO;uniform float uS,uGn,uT,uTk,uGl,uCv,uBr,uHas;uniform vec2 uVp;
vec4 N(vec3 p){return textureLod(uN,p,0.);}
float cell(vec3 n,float t){vec3 w=vec3(N(n*.30+t*.004).x,N(n*.30+.4-t*.003).x,N(n*.30+.7).x)-.5;vec3 q=n+w*.55;float a=N(q*uCv+vec3(0.,t*.010,0.)).y,b=N(q*uCv*2.6-vec3(t*.012,0.,0.)).y,c=N(q*uCv*.45+.3).x;return clamp(1.-(a*.62+b*.38),0.,1.)*1.35+(c-.5)*.9;}
void main(){vec3 rd=ray(vN),ro=(uP-uO)/uS;float B=dot(ro,rd),r2=dot(ro,ro)-B*B,r=sqrt(max(r2,0.)),px=max(fwidth(r),1e-4);vec3 c=vec3(0.);float Tr=uHas>.5?texelFetch(uH,ivec2(gl_FragCoord.xy/uVp*vec2(textureSize(uH,0))),0).a:1.;
 float cov=1.-smoothstep(1.-px,1.+px,r);if(cov>0.){float z=sqrt(max(0.,1.-r2));vec3 h=ro+rd*(-B-z);float ca=uT*.03,mu=z;vec3 n=vec3(h.x*cos(ca)-h.z*sin(ca),h.y,h.x*sin(ca)+h.z*cos(ca));float g=cell(n,uT);float K=uTk*(.80+.34*g);vec3 s=bb(K)*pow(K/uTk,4.);c+=s*(.30+.70*mu)*uBr*cov;}
 float g=max(r-1.,0.);c+=bb(uTk*1.05)*uGl*(exp(-g*6.)*.42+exp(-g*1.7)*.085)*smoothstep(uGl>0.?5.2:1.,1.2,r)*mix(1.,.25,cov);
 o=vec4(c*uGn*mix(1.,Tr,.92),0.);}`]
};

/* ── 자원 ── */
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;};
function prog(n){if(P[n])return P[n];const [v,f]=SRC[n],p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())console.error('[neb-kit] '+n+': '+(gl.getShaderInfoLog(a)||'')+(gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||''));
  const u={},m=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<m;i++){const q=gl.getActiveUniform(p,i);u[q.name.replace('[0]','')]=[gl.getUniformLocation(p,q.name),q.type,q.size];}return P[n]={p,u};}
let cur=null;
function use(n,o={}){cur=prog(n);gl.useProgram(cur.p);if(cam)set({uP:cam.P,uR:cam.R,uU:cam.U,uF:cam.F,uK:cam.K,uC:cam.C});set(o);}
function set(o){for(const k in o){const q=cur.u[k];if(!q)continue;const v=o[k];switch(q[1]){case gl.FLOAT:gl.uniform1f(q[0],v);break;case gl.INT:gl.uniform1i(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(q[0],false,v);break;}}}
function tx(name,t,unit,k){const q=cur.u[name];if(!q)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(k||gl.TEXTURE_2D,t);gl.uniform1i(q[0],unit);}
const quad=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4),addB=()=>{gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);};
const T3=()=>gl.TEXTURE_3D;
function tex3(w,h,d,f,wrap,lv=1){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,lv,f,w,h,d);['S','T','R'].forEach(k=>gl.texParameteri(gl.TEXTURE_3D,gl['TEXTURE_WRAP_'+k],wrap));gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,lv>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t;}
function slices(t,w,h,d,go){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.bindVertexArray(null);for(let z=0;z<d;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,z);go((z+.5)/d);quad();}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);}
function noise(){if(T.n)return T.n;const S=THUMB?64:128,t=tex3(S,S,S,gl.RGBA8,gl.REPEAT,Math.log2(S)+1);use('noise',{uSz:S});slices(t,S,S,S,z=>set({uZ:z}));gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_3D,t);gl.generateMipmap(gl.TEXTURE_3D);return T.n=t;}
function target(w,h){const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,w,h);['MIN_FILTER','MAG_FILTER'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.LINEAR));['S','T'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_WRAP_'+k],gl.CLAMP_TO_EDGE));gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w,h};}

/* ── 모양 ── (좌표: x 오른쪽 · y 위 · z 보는 쪽. 크기 1 = cloud의 S) */
function shape(o={}){
  const s=Object.assign({rich:null,hb:[1.5,1.2,1],e:[],de:[],L:[],seed:0,warp:.9,f:.42,amp:2.4,bias:0,df:.36,dc:.60,da:1,dk:1.2,res:THUMB?.5:1,shell:0,kd:9,kg:1.4},o);let g=-1,V=null,J=null;
  const L4=(a,n,m)=>{const v=new Float32Array(n*m);a.forEach((x,i)=>v.set(x.slice(0,m),i*m));return v;};
  s.tex=()=>{if(g===gen&&V)return [V,J];g=gen;noise();const m=Math.max(...s.hb),q=(n)=>s.hb.map(v=>Math.max(16,Math.round(n*v/m*s.res/8)*8)),A=q(144),B=q(88);
    V=tex3(...A,gl.RGBA8,gl.CLAMP_TO_EDGE);use('field',{uSd:s.seed*.173,uHb:s.hb,uEn:s.e.length,uDn:s.de.length,uE:L4(s.e.map(e=>[e[0],e[1],e[2],e[6]??1]),8,4),uEr:L4(s.e.map(e=>e.slice(3,6)),8,3),uD:L4(s.de.map(e=>[e[0],e[1],e[2],e[6]??1]),8,4),uDe:L4(s.de.map(e=>e.slice(3,6)),8,3),uW:[s.warp,s.f,s.amp,s.bias],uQ:[s.df,s.dc,s.da,s.dk],uSh:[s.shell,0],uLn:s.L.length,uCv:L4(s.L.map(l=>[l[0],l[1],l[2],l[6]??0]),6,4)});tx('uN',T.n,0,T3());slices(V,...A,z=>set({uZ:z}));
    if(s.rich){const C=q(THUMB?144:K.lv>1?192:272),V2=tex3(...C,gl.RG8,gl.CLAMP_TO_EDGE);use('rich',{uSd:s.seed*.173,uHb:s.hb,uRc:s.rich});tx('uN',T.n,0,T3());tx('uV',V,1,T3());slices(V2,...C,z=>set({uZ:z}));gl.deleteTexture(V);V=V2;}
    J=tex3(...B,gl.RGBA16F,gl.CLAMP_TO_EDGE);use('light',{uHb:s.hb,uLn:s.L.length,uL:L4(s.L.map(l=>[l[0],l[1],l[2],l[4]]),6,4),uLc:L4(s.L.map(l=>[...hex(l[3]),l[5]??0]),6,4),uKk:[s.kd,s.kg],uRi:s.rich?1:0});tx('uV',V,1,T3());slices(J,...B,z=>set({uZ:z}));return [V,J];};
  return s;}

/* ── 물체 ── */
const N={shape,get time(){return time;}};let time=0;
const pose=(...a)=>new Float32Array(K.pose(...a));
function common(sh,c){tx('uN',noise(),0,T3());const [V,J]=sh.tex();tx('uV',V,1,T3());tx('uJ',J,2,T3());set({uHb:sh.hb,uG:[c.w,c.gf,c.ga,c.gs],uDt:[c.da,0,0,0],uDr:c.dr0||0,uRi:sh.rich?1:0,uMv:[c.fall,1/c.spread,c.sink,0]});}
/* 공이 화면에서 차지하는 네모 */
function rect(p,r){const v=p.map((x,i)=>x-cam.P[i]),d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=d(v,cam.F);if(z<r*1.05)return z<-r?null:[-1,-1,1,1];const x=cam.K[0]*d(v,cam.R)/z+cam.C[0],y=cam.K[1]*d(v,cam.U)/z+cam.C[1],e=1.12*r/z,a=[x-cam.K[0]*e,y-cam.K[1]*e,x+cam.K[0]*e,y+cam.K[1]*e];return a[0]>1||a[1]>1||a[2]<-1||a[3]<-1?null:a.map(q=>clamp(q,-1,1));}
/* 기운 상자가 화면에서 차지하는 네모 */
function boxRect(p,S,M,hb){let a=[9,9,-9,-9];for(let i=0;i<8;i++){const q=[i&1?1:-1,i&2?1:-1,i&4?1:-1].map((s,j)=>s*hb[j]*S),w=[0,1,2].map(j=>p[j]+M[j]*q[0]+M[3+j]*q[1]+M[6+j]*q[2]),v=w.map((x,j)=>x-cam.P[j]),d=b=>v[0]*b[0]+v[1]*b[1]+v[2]*b[2],z=d(cam.F);if(z<.02)return [-1,-1,1,1];const x=cam.K[0]*d(cam.R)/z+cam.C[0],y=cam.K[1]*d(cam.U)/z+cam.C[1];a=[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)];}return a[0]>1||a[1]>1||a[2]<-1||a[3]<-1?null:a.map(q=>clamp(q,-1,1));}
const camz=p=>(p[0]-cam.P[0])*cam.F[0]+(p[1]-cam.P[1])*cam.F[1]+(p[2]-cam.P[2])*cam.F[2];
const tick=()=>{if(O.cam)cam=O.cam();};

const blank=()=>{if(!T.b){T.b=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,T.b);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,1,1);}return T.b;};
/* 시선을 따라 더하는 그림판: 앞 프레임과 섞어 고르게. now = 이번 상태 숫자들(얼마나 움직였는지), go(그릴 네모, 앞 그림, 섞는 몫, 해상도, 걸음 수) */
const pane=()=>{let A=null,B=null,last=null,g0=-1;const V={box:null,get tex(){return A&&A.t;},put(){if(!A||!V.box)return;use('put',{uBox:V.box});tx('uT',A.t,3);quad();},
  run(box,now,st,go){if(g0!==gen){g0=gen;A=B=null;}const vw=gl.drawingBufferWidth,vh=gl.drawingBufferHeight,q=LQ[K.lv]||LQ[0],sc=THUMB?Math.min(1,420/vw):Math.min(1,1920/vw)*q.r,W=Math.max(8,Math.round(vw*sc)),Hh=Math.max(8,Math.round(vh*sc));
    if(!A||A.w!==W||A.h!==Hh){[A,B].forEach(x=>{if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f);}});A=target(W,Hh);B=target(W,Hh);last=null;}
    V.box=box;if(!box){last=null;return;}now=[...cam.P,...cam.F,cam.C[0]*2,cam.C[1]*2,cam.K[1]*.2,...now];const mv=last&&last.length===now.length?now.reduce((s,v,i)=>s+Math.abs(v-last[i]),0):9;last=now;
    const jump=mv>=2,n=jump?(STILL()||THUMB?20:6):STILL()?10:1;
    for(let i=0;i<n;i++){const al=jump?1/(i+1):clamp(.10+mv*14,.10,.55);[A,B]=[B,A];gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,0,W,Hh);gl.disable(gl.BLEND);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);fr=(fr+1)%4096;go({uBox:box,uRs:[W,Hh],uFr:fr%64,uAl:al,uSt:Math.round(q.st*st)},sc);tx('uH',B.t,3);quad();}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);}};return V;};

N.cloud=(sh,o={})=>{const c=Object.assign({p:[0,0,0],S:1,az:0,el:0,roll:0,k:1,fall:0,spread:1,sink:0,ha:[3,.30,.75],o3:[.15,1.2,1.9],re:.6,am:[.004,.006,.02],kd:30,kg:.15,su:0,w:1.8,gf:1.2,ga:3,gs:1,da:1.4,drift:1,st:1},o),V=pane();let lt=null;
  const C={c,sh,set(v){Object.assign(c,v);return C;},on:()=>c.k>.003,z:()=>camz(c.p),get tex(){return V.tex;},get M(){return C._M;},
    uni:()=>({uO:c.p,uM:C._M,uS:c.S,uDn:c.k,uKd:c.kd,uKg:c.kg}),bind:()=>common(sh,c),
    prep(){tick();if(c.k<=.003)return;C._M=pose(c.el,c.az,c.roll,0);sh.tex();if(lt!=null)c.dr0=(c.dr0||0)+clamp(time-lt,0,.1)*.006*c.drift;lt=time;
      V.run(boxRect(c.p,c.S,C._M,sh.hb.map(v=>v*c.spread)),[...c.p,c.S*2,c.az*.02,c.el*.02,c.roll*.02,c.k,c.fall*2,c.spread,c.sink,c.su*.3],c.st,(u,sc)=>{
        use('march',Object.assign(C.uni(),u,{uAm:c.am,uCh:c.ha,uCo:c.o3,uRe:c.re,uSu:c.su,uLd:clamp(Math.log2(128*c.gf/(c.S*540*cam.K[1]/Math.max(camz(c.p),.01)*sc)),0,5)}));common(sh,c);});},
    vol:()=>V.put()};
  return C;};

/* 회전하며 수축해 납작한 원반이 되는 성운(태양계의 형성). y = 회전축. 상태: col 수축 0~1 · flat 납작해짐 0~1 · hole 안쪽에서 바깥으로 기체가 밀려난 반지름 · k 기체의 양 · lit 가운데 별빛 · w(R) 회전 빠르기 */
N.disk=(o={})=>{const c=Object.assign({p:[0,0,0],S:1,el:0,az:0,roll:0,col:1,flat:1,hole:0,k:1,lit:1,dust:1,R:[4.4,3.1,3.15],ph0:0,tm:0,gas:[.13,.46,1],warm:[1,.56,.22],kd:1.5,g:1,st:1},o),V=pane();
  const C={c,set(v){Object.assign(c,v);return C;},on:()=>c.k>.003,z:()=>camz(c.p),get tex(){return V.tex;},get M(){return C._M;},
    prep(){tick();if(c.k<=.003)return;noise();C._M=pose(c.el,c.az,c.roll,0);const Rm=lerp(c.R[0],c.R[2],c.col)*1.12,Y=lerp(lerp(c.R[1],c.R[1]*.62,c.col)*1.12,.75,c.flat);
      V.run(boxRect(c.p,c.S,C._M,[Rm,Y,Rm]),[...c.p,c.S,c.az*.02,c.el*.02,c.roll*.02,c.col,c.flat,c.hole*.5,c.k,c.lit*.3,.004],c.st,(u,sc)=>{
        use('disk',Object.assign(u,{uO:c.p,uM:C._M,uS:c.S,uHb:[Rm,Y,Rm],uSt4:[c.col,c.flat,c.hole,c.k],uLt:[c.lit,c.dust,c.kd,c.g],uRg:c.R,uPh:[c.ph0,c.tm],uGs:c.gas,uWm:c.warm}));tx('uN',T.n,0,T3());});},
    vol:()=>V.put()};
  return C;};

/* 성운이 지나간 자리까지 셈한 먼 별 */
N.back=(o={})=>{const c=Object.assign({n:2600,seed:11,box:[-6,6,-4,4,-6,-3],k:1,by:null,sz:2.1,tw:0},o);return {c,set(v){Object.assign(c,v);return this;},on:()=>c.k>.003,z:()=>1e3,
  add(){tick();const b=c.by,q=LQ[K.lv]||LQ[0],px=vpW()/1920;addB();use('back',Object.assign({uB0:[c.box[0],c.box[2],c.box[4]],uB1:[c.box[1],c.box[3],c.box[5]],uGn:c.k*1.5,uSz:Math.max(1.6,c.sz*px),uSe:c.seed,uTw:time,uHas:b&&b.on()&&b.M?1:0,uLd:0},b&&b.M?b.uni():{uO:[0,0,0],uM:[1,0,0,0,1,0,0,0,1],uS:1,uDn:0}));if(b&&b.M)b.bind();else{tx('uN',noise(),0,T3());tx('uV',T.n,1,T3());set({uHb:[1,1,1],uMv:[0,1,0,0]});}gl.drawArrays(gl.POINTS,0,Math.round(c.n*(THUMB?.5:1)));}};};

/* 성운을 이루게 될 알갱이 */
N.grains=(sh,o={})=>{const c=Object.assign({n:160000,p:[0,0,0],S:1,az:0,el:0,roll:0,e:1,k:1,wide:[4.5,3.4,1.4],c0:[.10,.17,.34],w:.55,gf:.62,ga:1.5,gs:.8,da:.7,ha:[1.5,.30,.52],o3:[.20,.95,1.05],re:1,fall:0,spread:1,sink:0,seed:900,sz:1},o),W=512;let X=null,Y=null,g0=-1;
  const bake=()=>{if(g0===gen&&X)return;g0=gen;sh.tex();const H2=Math.ceil(c.n/W),mk=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,W,H2);['MIN_FILTER','MAG_FILTER'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.NEAREST));return t;};X=mk();Y=mk();const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,X,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,Y,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,W,H2);gl.disable(gl.BLEND);use('place',{uSe:c.seed,uCh:c.ha,uCo:c.o3,uRe:c.re,uLd:0});common(sh,c);quad();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);};
  return {c,set(v){Object.assign(c,v);return this;},on:()=>c.k>.003,z:()=>camz(c.p),prep(){tick();bake();},
    add(){const q=LQ[K.lv]||LQ[0],px=vpW()/1920;addB();use('grain',{uO:c.p,uM:pose(c.el,c.az,c.roll,0),uS:c.S,uE:c.e,uGn:c.k/q.n,uPx:px*c.sz,uT:time,uW:W,uW0:c.wide,uC0:c.c0});tx('uN',T.n,0,T3());tx('uX',X,3);tx('uY',Y,4);gl.drawArrays(gl.POINTS,0,Math.round(c.n*q.n*(THUMB?.3:1)));}};};

N.star=(o={})=>{const c=Object.assign({p:[0,0,0],R:.2,T:3600,k:1,glow:1,cv:.55,br:1.15,by:null},o);return {c,set(v){Object.assign(c,v);return this;},on:()=>c.k>.003&&c.R>1e-4,z:()=>camz(c.p),
  add(){tick();noise();const b=rect(c.p,c.R*(c.glow>0?5.2:1.1));if(!b)return;const vp=[0,0,vpW(),vpH()];addB();use('star',{uBox:b,uO:c.p,uS:c.R,uGn:c.k,uT:time,uTk:c.T,uGl:c.glow,uCv:c.cv,uBr:c.br,uHas:c.by&&c.by.tex&&c.by.on()?1:0,uVp:[vp[2],vp[3]]});tx('uN',T.n,0,T3());tx('uH',c.by&&c.by.tex||blank(),3);quad();}};};

/* 새 물체를 이 도구의 부품으로 만들 때(수업 파일에서): N.lib */
N.lib={SRC,gl,vpW,vpH,GL:{H,FULL,BOX,CAM,HASH,EXT},use,set,tx,quad,addB,noise,pose,rect,camz,tick,target,LQ,T3,get cam(){return cam;},get time(){return time;},get gen(){return gen;}};
/* 그리기: 카메라와 시각을 기억해 두고 gl-kit으로 넘긴다. three-kit과 함께면 look()에서 N.at(시각)만 부르면 된다 */
N.at=t=>{if(!gl.isContextLost())noise();time=t;return t;};
N.frame=f=>{if(gl.isContextLost())return false;noise();cam=f.cam;time=f.time||0;return K.frame(f);};   // 무늬는 그리기 전에 미리 구워 둔다(그리는 중에 구우면 그 물체가 빠진다)
return N;};
/* 장의 그림 상자(.scene 등) 맨 아래에 그림판을 깐다. 앞 장에 있던 그림판이면 그 자리에 마지막 모습을 남겨 장이 바뀌는 동안 비지 않게 한다. 못 쓰면 false */
NebKit.lay=(K,sc)=>{const F='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none',v=document.querySelector('canvas.gx'),b=document.createElement('div');
  if(v&&v.parentNode&&v.width){const q=document.createElement('canvas');q.width=960;q.height=540;q.style.cssText=F;try{q.getContext('2d').drawImage(v,0,0,960,540);v.parentNode.append(q);}catch(e){}}
  b.style.cssText=F;sc.prepend(b);if(!K.mount(b)){b.remove();return false;}b.querySelector('canvas.gx').style.cssText=F;sc.classList.add('nb');return true;};
