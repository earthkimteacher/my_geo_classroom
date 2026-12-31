/* ═══ 수업용 결정 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   원자(공) · 결합 막대 · 사면체 면 · 광물과 암석 덩어리를 입체로 그린다. 공과 막대 수천 개까지. 처음 쓴 수업: 통합과학1/II.2.1silicate.html
   그래픽 카드를 못 쓰거나 인쇄(?print=1)일 때는 같은 코드가 같은 자리에 SVG 그림을 그린다(장면 코드를 두 벌 쓰지 않는다).

   [불러오기] 수업 파일 <head>의 deck.css 줄 다음에 script src="../engine/crystal-kit.js" (모듈이 아니라서 파일로 직접 열어도 된다)

   [쓰는 법]
     CrystalKit.still($id('s07').querySelector('.scene'),R=>s07draw(R,상태));   // Deck.start() 전: 원본에 고정 그림(목차 썸네일)
     enter(c){c.R=CrystalKit.on(c,'.scene'); … c.loop(t=>s07draw(c.R,…));}      // 장에 들어올 때 그림판(창에 하나)을 상자 맨 아래에 깖. 상자는 무대 전체(1920×1080)
     function s07draw(R,st){
       R.begin(CrystalKit.cam({at:[0,0,0],az:20,el:15,w:12,sx:700,sy:560}));     // w = 화면 폭(1920px)에 들어오는 길이, sx·sy = at이 놓일 무대 자리, fov 세로 화각(기본 20), roll
       R.push(CrystalKit.M.mul(CrystalKit.M.T(1,0,0),CrystalKit.M.R('y',.3)));   // 자리·돌림·크기(행렬). R.pop()으로 되돌림
       R.ball(p,r,색,{a,ring,em}); …  R.pop();
       R.end();
     }
   [그릴 것] p = [x,y,z](y가 위). a = 불투명도 0~1(1보다 작으면 비치는 것으로 나중에 그려짐)
     R.ball(p,r,색,{a, ring 0~1(노란 테 = 공유하는 산소), rcol 테 색, em 스스로 밝은 정도 0~1})
     R.stick(p,q,r,색,{a,em,dash 점선 토막 수})        R.tri(p1,p2,p3,색,a) 비치는 삼각형
     R.tet([네 점],색,a,{edge 모서리 굵기, ecol, ea})  사면체의 면 넷과 모서리
     R.shell(p,r,색,a) 가장자리만 밝은 큰 공(음전하 표시)   R.halo(p,r,색,a) 뒤에 깔리는 둥근 빛
     R.mesh(덩어리,'재질',{a,col,s 알갱이 크기,seed,w 값 하나(재질마다 뜻이 다름)})
     R.at(p) → [무대 x, 무대 y, 깊이]  이름표(HTML · SVG)를 붙일 자리. 지금의 push까지 반영됨
   [덩어리] CrystalKit.geo(삼각형 점 [[p,p,p],…], {smooth}) 면마다 각진 덩어리 · CrystalKit.prism(윗면 다각형 [[x,z],…],y0,y1) 기둥
   [재질] 'plain' 단색 · 'granite' 화강암(석영 · 장석 · 흑운모 알갱이, CrystalKit.grain과 같은 배치) · 'biotite' 검은 판(옆면에 층) · 'quartz' 비치는 석영 · 'feldspar' 장석
     새 재질: CrystalKit.mat('이름',`GLSL`) — 본문에서 고칠 수 있는 것: vec3 alb(색), vec3 n(카메라 쪽 법선), float gl(윤기 0~1), float a, float em. 읽을 것: vec3 p(덩어리 안의 자리), vec3 N0(덩어리 안의 법선), uS, uW, uSeed, uTm(초), 함수 noi(vec3) fbm(vec3) voro(vec3,out …)
     CrystalKit.grain(p,s,seed) → {k 0 석영 · 1 장석 · 2 흑운모, c 알갱이 가운데, d}  화강암 재질과 같은 알갱이를 셈
   [구조] CrystalKit.struct('ind'|'single'|'double'|'sheet'|'frame',{n 사슬 길이,rows,seed}) → {O 산소 자리, S 규소 자리, T 사면체마다 산소 번호 4개(마지막이 꼭대기), sh 산소마다 공유하는가, C 양이온 자리}
     산소 사이 거리 = 1. 사슬과 판은 x–z 면에 눕고 꼭대기 산소가 위(y). 'frame'은 석영의 실제 원자 자리
     R.struct(구조,{style:'tet'|'ball'|'both', ro,rs,rb, a, face, edge, ring, ox,si,ca 색, on(사면체 번호)→0~1 나타난 정도, off(번호)→[x,y,z] 옮길 양})
   [끌어서 돌리기] CrystalKit.orbit(c,요소,v,{key:'s07',minW,maxW,tilt}) — v = {az,el,w}를 바꾼다. 그냥 누르면 다음 단계, 프로젝터 창도 따라 돈다. v.user = 사람이 돌렸는가
   [알아 둘 것] 화질 단계 R.lv 0~3은 느리면(평균 45 ms를 넘는 일이 3초 이어짐) 저절로 낮아지고 괜찮아지면 되돌아온다(?lv=2로 고정). R.stat.gpu = 그래픽 카드 시간(ms), 교사 맥에서 8 ms를 넘지 않게 */
window.CrystalKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),HT=document.documentElement,PRINT=HT.classList.contains('print')||QS.has('print'),THUMB=QS.get('thumb')==='1';
const D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mulS=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const memo={},rgb=h=>Array.isArray(h)?h:memo[h]||(memo[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));

/* ── 행렬(열 우선 4×4) ── */
const M={I:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],T:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S:(s)=>[s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1],
  R(ax,t){const c=Math.cos(t),s=Math.sin(t);if(ax==='x')return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];if(ax==='y')return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];if(ax==='z')return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];
    const [x,y,z]=nrm(ax),k=1-c;return [x*x*k+c,x*y*k+z*s,x*z*k-y*s,0,x*y*k-z*s,y*y*k+c,y*z*k+x*s,0,x*z*k+y*s,y*z*k-x*s,z*z*k+c,0,0,0,0,1];},
  mul(...L){return L.reduce((a,b)=>{const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o;});},
  p(m,v){return [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];},
  k:m=>Math.hypot(m[0],m[1],m[2])};

/* ── 카메라 ── */
function cam(o={}){const at=o.at||[0,0,0],a=(o.az||0)*D2R,e=(o.el||0)*D2R,r=(o.roll||0)*D2R,kt=1/Math.tan((o.fov||20)*D2R/2),d=(o.w||8)/2*9/16*kt,B=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
  let R=[Math.cos(a),0,-Math.sin(a)],U=[-Math.sin(a)*Math.sin(e),Math.cos(e),-Math.cos(a)*Math.sin(e)];if(r){const c=Math.cos(r),s=Math.sin(r);[R,U]=[R.map((v,i)=>v*c+U[i]*s),U.map((v,i)=>v*c-R[i]*s)];}
  return {P:at.map((v,i)=>v+B[i]*d),R,U,F:B.map(v=>-v),K:[kt*9/16,kt],C:[(o.sx??960)/960-1,1-(o.sy??540)/540],d,near:o.near||d*.04,far:o.far||d*12};}
const toCam=(c,p)=>{const v=sub(p,c.P);return [dot(v,c.R),dot(v,c.U),dot(v,c.F)];};
const toStage=(c,q)=>[960*(1+c.C[0]+c.K[0]*q[0]/q[2]),540*(1-c.C[1]-c.K[1]*q[1]/q[2]),q[2]];

/* ── 화강암 알갱이: GLSL의 voro와 같은 셈 ── */
const u32=v=>v>>>0;
function pcg(x,y,z){x=u32(Math.imul(x,1664525)+1013904223);y=u32(Math.imul(y,1664525)+1013904223);z=u32(Math.imul(z,1664525)+1013904223);x=u32(x+Math.imul(y,z));y=u32(y+Math.imul(z,x));z=u32(z+Math.imul(x,y));x=u32(x^x>>>16);y=u32(y^y>>>16);z=u32(z^z>>>16);x=u32(x+Math.imul(y,z));y=u32(y+Math.imul(z,x));z=u32(z+Math.imul(x,y));return [x,y,z];}
const h33=(i,j,k,sd)=>pcg(u32(i+1000+sd*17),u32(j+1000),u32(k+1000)).map(v=>v/4294967296);
const KIND=h=>h<.3?0:h<.8?1:2;
function grain(p,s=1,seed=0){const q=p.map(v=>v/s),b=q.map(Math.floor);let d=1e9,o=null;
  for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const I=[b[0]+x,b[1]+y,b[2]+z],h=h33(...I,seed),c=I.map((v,i)=>v+.1+.8*h[i]),e=Math.hypot(...sub(c,q));if(e<d){d=e;o={id:I,c:mulS(c,s)};}}
  const g=h33(o.id[0]+71,o.id[1],o.id[2],seed);o.k=KIND(g[0]);o.v=g[1];o.d=d*s;return o;}

/* ── GLSL ── */
const HD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform vec3 uP,uR,uU,uF;uniform vec2 uK,uC,uNF;uniform float uLt;
vec3 tc(vec3 w){vec3 v=w-uP;return vec3(dot(v,uR),dot(v,uU),dot(v,uF));}
float dz(float z){return (uNF.y/(uNF.y-uNF.x))*(1.-uNF.x/z);}
vec4 pj(vec3 c){return vec4(uK*c.xy+uC*c.z,(2.*dz(c.z)-1.)*c.z,c.z);}
`,LIT=`
uniform vec4 uFog;uniform vec2 uFz;
vec3 lit(vec3 alb,vec3 n,vec3 c,float gl,float em){vec3 v=normalize(-c),l=normalize(vec3(-.46,.70,-.62)),l2=normalize(vec3(.75,-.12,-.55));alb=pow(alb,vec3(2.2));
 float nl=dot(n,l),k=clamp(nl*.72+.28,0.,1.);k*=k;float f=pow(1.-clamp(dot(n,v),0.,1.),3.);
 vec3 am=mix(mix(vec3(.10,.115,.15),vec3(.34,.33,.33),uLt),mix(vec3(.34,.40,.50),vec3(.62,.64,.68),uLt),n.y*.5+.5);
 vec3 o=alb*(am+vec3(1.42,1.36,1.28)*k+vec3(.16,.20,.28)*max(dot(n,l2),0.));
 vec3 h=normalize(l+v);float sp=pow(max(dot(n,h),0.),mix(18.,110.,gl));vec3 r=reflect(-v,n);float bx=smoothstep(.62,.90,dot(r,normalize(vec3(-.35,.82,-.45))));
 o+=vec3(1.)*(sp*.75+bx*.22)*gl+mix(vec3(.30,.38,.52),vec3(.5),uLt)*f*(.10+.42*gl);o+=alb*em*1.6+vec3(1.,.55,.4)*em*em*.12;
 o=mix(o,pow(uFog.rgb,vec3(2.2)),uFog.a*smoothstep(uFz.x,uFz.y,c.z));o=o*(1.+o*.10)/(1.+o*.42);return pow(max(o,0.)*1.12,vec3(1./2.2));}
`,NOI=`
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h33(ivec3 i,int sd){return vec3(pcg(uvec3(i+ivec3(1000+sd*17,1000,1000))))/4294967296.;}
float noi(vec3 p){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,vec3(e));r+=w.x*w.y*w.z*h33(i+e,5).x;}return r;}
float fbm(vec3 p){return noi(p)*.5+noi(p*2.03+7.)*.27+noi(p*4.1+3.)*.15+noi(p*8.3)*.08;}
/* 알갱이: p에서 가장 가까운 씨앗의 번호·가운데, 경계까지의 거리 e */
void voro(vec3 p,int sd,out ivec3 id,out vec3 ct,out float e){ivec3 b=ivec3(floor(p));float d=1e9;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 i=b+ivec3(x,y,z);vec3 c=vec3(i)+.1+.8*h33(i,sd);float q=dot(c-p,c-p);if(q<d){d=q;id=i;ct=c;}}
 e=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 i=b+ivec3(x,y,z);if(i==id)continue;vec3 c=vec3(i)+.1+.8*h33(i,sd),g=c-ct;e=min(e,dot((ct+c)*.5-p,normalize(g)));}}
`;
const SPH=[HD+`layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 C;layout(location=3) in vec4 E;out vec2 q;flat out vec4 vB,vC,vE;flat out vec3 vc;flat out float vr;out vec2 vn;
void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;vec3 c=tc(A.xyz);float x=C.z>.5?1.02:(C.x>.01?1.55:1.12);q=p*x;vB=B;vC=C;vE=E;vc=c;vr=A.w;gl_Position=c.z<uNF.x?vec4(9.,9.,9.,1.):pj(c+vec3(q*A.w,0.));vn=gl_Position.xy/gl_Position.w;}`,
HD+LIT+`in vec2 q,vn;flat in vec4 vB,vC,vE;flat in vec3 vc;flat in float vr;out vec4 o;
void main(){float ty=vC.z;if(ty>1.5){float d=length(q),a=exp(-d*d*3.4)*smoothstep(1.,.7,d)*vB.a;o=vec4(vB.rgb*a,a);gl_FragDepth=dz(vc.z);if(a<.004)discard;return;}
 vec3 d=normalize(vec3((vn-uC)/uK,1.));float b=dot(d,vc),h=b*b-dot(vc,vc)+vr*vr;
 if(h<0.){if(vC.x>.01){float u=length(q);if(u>1.17&&u<1.47){gl_FragDepth=dz(vc.z);o=vec4(vE.rgb,1.)*vC.x*vB.a;if(vC.x*vB.a<.02)discard;return;}}discard;}
 vec3 c=d*(b-sqrt(h)),n=(c-vc)/vr;gl_FragDepth=dz(c.z);
 if(ty>.5){float f=pow(1.-abs(dot(n,normalize(-c))),2.4),a=clamp((f*.9+.06)*vB.a,0.,1.);o=vec4(vB.rgb*a,a*.8);return;}
 vec3 k=lit(vB.rgb,n,c,.85,vC.y);o=vec4(k*vB.a,vB.a);}`];
const STK=[HD+`layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 C;layout(location=3) in vec4 E;out vec3 vN,vP;out float vt;flat out vec4 vC;flat out vec2 vE;
void main(){int i=gl_VertexID;float t=float(i&1),a=float(i>>1)/14.*6.2831853;vec3 d=B.xyz-A.xyz,u=normalize(d),s=normalize(cross(u,abs(u.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(u,s),n=cos(a)*s+sin(a)*v;vec3 w=mix(A.xyz,B.xyz,t)+n*A.w;vP=tc(w);vN=vec3(dot(n,uR),dot(n,uU),dot(n,uF));vt=t*B.w;vC=C;vE=E.xy;gl_Position=pj(vP);}`,
HD+LIT+`in vec3 vN,vP;in float vt;flat in vec4 vC;flat in vec2 vE;out vec4 o;void main(){if(vE.y>.5&&fract(vt+.2)>.62)discard;vec3 k=vE.x>1.5?vC.rgb:lit(vC.rgb,normalize(vN),vP,.4,vE.x);o=vec4(k*vC.a,vC.a);}`];
const TRI=[HD+`layout(location=0) in vec3 A;layout(location=1) in vec3 N;layout(location=2) in vec4 C;out vec3 vN,vP;out vec4 vC;void main(){vP=tc(A);vN=vec3(dot(N,uR),dot(N,uU),dot(N,uF));vC=C;gl_Position=pj(vP);}`,
HD+LIT+`in vec3 vN,vP;in vec4 vC;out vec4 o;void main(){vec3 n=normalize(vN);if(dot(n,vP)>0.)n=-n;vec3 k=lit(vC.rgb,n,vP,.35,.12);o=vec4(k*vC.a,vC.a);}`];
const MSV=HD+`layout(location=0) in vec3 A;layout(location=1) in vec3 N;uniform mat4 uM;out vec3 vN,vP,vO,vA;void main(){vO=A;vA=N;vec3 w=(uM*vec4(A,1.)).xyz,n=normalize(mat3(uM)*N);vP=tc(w);vN=vec3(dot(n,uR),dot(n,uU),dot(n,uF));gl_Position=pj(vP);}`;
const MSF=b=>HD+LIT+NOI+`in vec3 vN,vP,vO,vA;out vec4 o;uniform mat4 uM;uniform vec4 uCol;uniform float uS,uW,uSeed,uTm;
vec3 V3(vec3 n){n=normalize(mat3(uM)*n);return vec3(dot(n,uR),dot(n,uU),dot(n,uF));}
void main(){vec3 p=vO,N0=normalize(vA),n=normalize(vN),alb=uCol.rgb;float gl=.25,a=uCol.a,em=0.;if(dot(n,vP)>0.)n=-n;vec3 v=normalize(-vP);
`+b+`
o=vec4(lit(alb,normalize(n),vP,clamp(gl,0.,1.),em)*a,a);}`;
const MAT={plain:'',
granite:`ivec3 id;vec3 ct;float e;vec3 q=p/uS;q+=(vec3(noi(q*2.3),noi(q*2.3+5.),noi(q*2.3+11.))-.5)*.42+(vec3(noi(q*7.),noi(q*7.+5.),noi(q*7.+11.))-.5)*.13;voro(q,int(uSeed),id,ct,e);vec3 g=h33(id+ivec3(71,0,0),int(uSeed));float px=length(fwidth(p/uS));float far=smoothstep(.35,1.1,px);
 int k=g.x<.3?0:g.x<.8?1:2;float f=fbm(q*4.+g*30.),f2=noi(q*26.),f3=noi(q*61.);
 vec3 c0=mix(vec3(.56,.56,.56),vec3(.76,.755,.74),f*1.2)*(.92+.16*f2),c1=(g.y<.4?mix(vec3(.84,.79,.74),vec3(.95,.91,.87),f):mix(vec3(.78,.55,.47),vec3(.90,.72,.64),f))*(.93+.10*f3),c2=mix(vec3(.055,.05,.047),vec3(.17,.14,.12),f*f2*1.7);
 alb=k==0?c0:k==1?c1:c2;gl=k==0?.70:k==1?.30:.72;
 vec3 pl=normalize(g-.5);if(k==1){float w=smoothstep(.80,.95,sin(dot(q,pl)*30.+f*2.)*.5+.5);alb*=1.-.07*w*(1.-far);}
 if(k==2){float w=noi(vec3(dot(q,pl)*24.,g.yz*9.));alb*=.7+.7*w;alb+=.16*step(.90,f3)*(1.-far);}
 n=normalize(n+V3(g*2.-1.)*(k==2?.30:.13)*(1.-far)+(vec3(f2,f3,noi(q*26.+4.))-.5)*(k==0?.34:.16)*(1.-far));
 alb*=mix(.74,1.,smoothstep(0.,.030+px,e));alb=mix(alb,vec3(.66,.61,.585)*(.80+.40*fbm(p*.28/uS)),far);gl=mix(gl,.08,far);`,
biotite:`float sd=1.-smoothstep(.55,.85,abs(N0.y));float y=p.y*uS,ly=noi(vec3(p.x*.7,y*16.,p.z*.7)+uSeed),l2=noi(vec3(p.x*1.6,y*52.,p.z*1.6)+uSeed),l3=noi(vec3(p.x*3.,y*120.,p.z*3.));vec3 tp=mix(vec3(.115,.092,.074),vec3(.070,.058,.050),noi(p*1.7+uSeed));
 alb=mix(tp,mix(vec3(.040,.033,.028),vec3(.42,.32,.22),pow(ly*.45+l2*.35+l3*.2,3.)*1.5),sd);gl=mix(.62,.16,sd);n=normalize(n+V3(vec3(noi(p*1.9+uSeed)-.5,0.,noi(p*1.9+9.+uSeed)-.5))*.05*(1.-sd)+V3(vec3(0.,l2-.5,0.))*.35*sd);alb+=vec3(.16,.12,.08)*pow(clamp(1.-abs(dot(n,normalize(vec3(-.2,.55,-.8)))-.62)*3.2,0.,1.),2.)*(1.-sd);`,
feldspar:`float f=fbm(p*uS*2.+uSeed),g=noi(p*uS*17.);alb=mix(vec3(.80,.58,.50),vec3(.93,.76,.69),f)*(.95+.09*g);gl=.36;float w=smoothstep(.86,.97,sin((p.y+p.x*.12)*uS*17.+f*3.)*.5+.5);alb*=1.-.10*w;n=normalize(n+(vec3(noi(p*uS*8.),noi(p*uS*8.+4.),.5)-.5)*.08);`,
quartz:`float f=pow(1.-clamp(dot(n,v),0.,1.),2.6);vec3 r=reflect(-v,n),t=refract(-v,n,.66);float e1=smoothstep(.55,.62,r.y+.25*r.x)*.9+smoothstep(-.1,.8,r.y)*.35,i=fbm(p*uS*1.3+uSeed+t*.8),w=noi(t*3.1+N0*4.+uSeed),k=smoothstep(.56,.72,noi(vec3(p.x*2.,p.y*7.,p.z*2.)*uS*.6+uSeed+t))*.35;
 alb=mix(vec3(.50,.60,.68),vec3(.96,.98,1.),clamp(w*.75+i*.45+k,0.,1.));gl=1.;em=.10+.25*k;a*=clamp(.24+.62*f+.34*w*i+.45*k+.30*e1,0.,.97);`};
const PST=[`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);u=p;gl_Position=vec4(p*2.-1.,0.,1.);}`];
const AOF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform sampler2D uD;uniform vec2 uNF,uK,uC;uniform float uRa;
float lz(vec2 t){float d=textureLod(uD,t,0.).r;return d>=.99999?1e6:uNF.x/(1.-d*(uNF.y-uNF.x)/uNF.y);}
vec3 ps(vec2 t,float z){return vec3(((t*2.-1.)-uC)/uK*z,z);}
void main(){float z=lz(u);if(z>1e5){o=vec4(1.);return;}vec3 c=ps(u,z);vec2 e=1./vec2(textureSize(uD,0));vec3 r=ps(u+vec2(e.x,0.)*2.,lz(u+vec2(e.x,0.)*2.))-c,l=c-ps(u-vec2(e.x,0.)*2.,lz(u-vec2(e.x,0.)*2.)),t=ps(u+vec2(0.,e.y)*2.,lz(u+vec2(0.,e.y)*2.))-c,b=c-ps(u-vec2(0.,e.y)*2.,lz(u-vec2(0.,e.y)*2.));
 vec3 n=normalize(cross(abs(t.z)<abs(b.z)?t:b,abs(r.z)<abs(l.z)?r:l));if(n.z>0.)n=-n;float ph=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,s=0.;
 for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=float(i)*2.39996+ph;vec2 q=u+vec2(cos(a),sin(a))*uK*.5*uRa*sqrt(k)/z;vec3 d=ps(q,min(lz(q),z+uRa*4.))-c;float L=length(d);s+=max(dot(d/max(L,1e-5),n)-.12,0.)*smoothstep(uRa*1.5,uRa*.25,L);}
 o=vec4(vec3(clamp(1.-s/14.*2.1,0.,1.)),1.);}`;
const OUT=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 u;out vec4 o;uniform sampler2D uT,uA;uniform float uAo;
void main(){vec2 e=1./vec2(textureSize(uA,0));float a=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)a+=textureLod(uA,u+(vec2(x,y)-.5)*e,0.).r;a/=16.;
 vec2 t=.25/(vec2(textureSize(uT,0)))*1.;vec4 c=(textureLod(uT,u+t*vec2(1.,1.),0.)+textureLod(uT,u+t*vec2(-1.,1.),0.)+textureLod(uT,u+t*vec2(1.,-1.),0.)+textureLod(uT,u+t*vec2(-1.,-1.),0.))*.25;o=vec4(c.rgb*mix(1.,a,uAo),c.a);}`;

/* ── 묶음(한 프레임에 그릴 것) ── 그래픽 카드와 SVG가 함께 쓴다 */
function batch(){
  const st=[M.I()];let m=st[0],mk=1;
  const B={cam:null,o:{},balls:[],soft:[],halos:[],sticks:[],ssoft:[],tris:[],meshes:[],
    begin(c,o){B.cam=c;B.o=o||{};B.balls.length=B.soft.length=B.halos.length=B.sticks.length=B.ssoft.length=B.tris.length=B.meshes.length=0;st.length=1;m=st[0]=M.I();mk=1;return B;},
    push(x){m=M.mul(m,x);mk=M.k(m);st.push(m);return B;},pop(){if(st.length>1)st.pop();m=st[st.length-1];mk=M.k(m);return B;},
    get m(){return m;},w:p=>M.p(m,p),at(p){return toStage(B.cam,toCam(B.cam,M.p(m,p)));},
    ball(p,r,c,o={}){const a=o.a??1;if(a<.01||r<=0)return;(a<.99?B.soft:B.balls).push([M.p(m,p),r*mk,rgb(c),a,o.ring||0,o.em||0,0,rgb(o.rcol||'#FFD60A')]);},
    shell(p,r,c,a=1){if(a>.01)B.soft.push([M.p(m,p),r*mk,rgb(c),a,0,0,1,[0,0,0]]);},
    halo(p,r,c,a=1){if(a>.01)B.halos.push([M.p(m,p),r*mk,rgb(c),a,0,0,2,[0,0,0]]);},
    stick(p,q,r,c,o={}){const a=o.a??1;if(a<.01)return;(a<.99?B.ssoft:B.sticks).push([M.p(m,p),r*mk,M.p(m,q),o.dash||1,rgb(c),a,o.flat?2:o.em||0,o.dash?1:0]);},
    tri(p,q,r,c,a=1){if(a<.01)return;const P=M.p(m,p),Q=M.p(m,q),T=M.p(m,r);B.tris.push([P,Q,T,nrm(cross(sub(Q,P),sub(T,P))),rgb(c),a]);},
    tet(P,c,a=.3,o={}){[[0,1,2],[0,1,3],[0,2,3],[1,2,3]].forEach(f=>B.tri(P[f[0]],P[f[1]],P[f[2]],c,a));if(o.edge)for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)B.stick(P[i],P[j],o.edge,o.ecol||c,{a:o.ea??1,flat:o.flat});},
    mesh(g,mat,o={}){if((o.a??1)>.01)B.meshes.push({g,mat,m:m.slice(),o});},
    struct(X,o={}){const sy=o.style||'both',ro=o.ro??.2,rs=o.rs??.14,rb=o.rb??.034,al=o.a??1,ox=o.ox||'#F2453A',si=o.si||'#C9D1DC',seen=new Map(),on=o.on||(()=>1),off=o.off||(()=>null);
      X.T.forEach((t,i)=>{const u=on(i)*al;if(u<.01)return;const d=off(i),P=t.map(n=>d?add(X.O[n],d):X.O[n]),s=d?add(X.S[i],d):X.S[i];
        t.forEach((n,j)=>{const v=seen.get(n);if(!v||u>v.u||d)seen.set(d?n+'_'+i:n,{u,p:P[j],n});});
        if(sy!=='tet')B.ball(s,rs,si,{a:u});if(sy!=='tet'||o.bond)P.forEach(p=>B.stick(s,p,rb,o.bcol||'#DDE3EA',{a:u}));
        if(sy!=='ball')B.tet(P,o.fcol||'#9FD8FF',(o.face??.2)*u,{edge:o.edge??.012,ecol:o.ecol||'#A9DEFF',ea:(o.ea??.6)*u,flat:1});});
      seen.forEach(v=>B.ball(v.p,ro,ox,{a:v.u,ring:X.sh[v.n]?(o.ring??1):0}));(X.C||[]).forEach(p=>B.ball(p,o.rc??.15,o.ca||'#30D158',{a:al*(o.cat??1)}));}};
  return B;}

/* ── SVG로 그리기 ── */
const NS='http://www.w3.org/2000/svg',mkS=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e;};
const hx=c=>'#'+c.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join(''),mixC=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t)),f1=v=>(+v).toFixed(1);let sid=0;
const BASE={granite:null,biotite:[.13,.11,.10],quartz:[.86,.91,.95],feldspar:[.92,.73,.66]};
function drawS(svg,B){while(svg.firstChild)svg.firstChild.remove();const c=B.cam,id='xk'+(++sid)+'_',D=mkS('defs',{},svg),G={},L=[];
  const gr=(col,k)=>{const h=hx(col),n=h+k;if(!G[n]){G[n]=id+Object.keys(G).length;const g=mkS('radialGradient',k==='h'?{id:G[n]}:{id:G[n],cx:.35,cy:.3,r:.8},D);(k==='h'?[[0,h,.8],[.5,h,.4],[1,h,0]]:[[0,hx(mixC(col,[1,1,1],.68))],[.5,h],[1,hx(mixC(col,[0,0,0],.38))]]).forEach(s=>mkS('stop',Object.assign({offset:s[0],'stop-color':s[1]},s[2]!=null?{'stop-opacity':s[2]}:{}),g));}return 'url(#'+G[n]+')';};
  const pr=p=>{const q=toCam(c,p);return toStage(c,q);},ps=(r,z)=>r*960*c.K[0]/z,lt=nrm([-.46,.7,-.62]);
  B.halos.forEach(b=>{const q=pr(b[0]);if(q[2]>0)L.push([1e8,()=>mkS('circle',{cx:f1(q[0]),cy:f1(q[1]),r:f1(ps(b[1],q[2])),fill:gr(b[2],'h'),opacity:b[3].toFixed(2)},svg)]);});
  B.balls.concat(B.soft).forEach(b=>{const q=pr(b[0]);if(q[2]<=0)return;const r=ps(b[1],q[2]);if(q[0]<-r*2||q[0]>1920+r*2||q[1]<-r*2||q[1]>1080+r*2)return;if(b[6]===1){L.push([q[2]-b[1]*1.01,()=>mkS('circle',{cx:f1(q[0]),cy:f1(q[1]),r:f1(r),fill:hx(b[2]),'fill-opacity':(.10*b[3]).toFixed(2),stroke:hx(b[2]),'stroke-opacity':(.7*b[3]).toFixed(2),'stroke-width':3},svg)]);return;}
    L.push([q[2],()=>{mkS('circle',{cx:f1(q[0]),cy:f1(q[1]),r:f1(r),fill:gr(b[2],'b'),opacity:b[3].toFixed(2)},svg);if(b[4]>.02)mkS('circle',{cx:f1(q[0]),cy:f1(q[1]),r:f1(r*1.31),fill:'none',stroke:hx(b[7]),'stroke-width':f1(r*.28),opacity:(b[4]*b[3]).toFixed(2)},svg);}]);});
  B.sticks.concat(B.ssoft).forEach(s=>{const a=pr(s[0]),b=pr(s[2]);if(a[2]<=0||b[2]<=0)return;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);L.push([Math.max(a[2],b[2])+s[1]*.1,()=>mkS('line',Object.assign({x1:f1(a[0]),y1:f1(a[1]),x2:f1(b[0]),y2:f1(b[1]),stroke:hx(PRINT?mixC(s[4],[.1,.25,.35],.45):s[4]),'stroke-width':f1(Math.max(1,ps(s[1]*2,(a[2]+b[2])/2))),opacity:s[5].toFixed(2)},s[7]?{'stroke-dasharray':f1(l/s[3]*.62)+' '+f1(l/s[3]*.38)}:{}),svg)]);});
  const tri=(P,n,col,a)=>{const q=P.map(pr);if(q.some(v=>v[2]<=0))return;let e=[dot(n,c.R),dot(n,c.U),dot(n,c.F)];if(e[2]>0)e=mulS(e,-1);const k=.58+.5*clamp(dot(e,lt),0,1);L.push([(q[0][2]+q[1][2]+q[2][2])/3,()=>{const h=hx(col.map(v=>v*k));mkS('polygon',{points:q.map(v=>f1(v[0])+','+f1(v[1])).join(' '),fill:h,'fill-opacity':a.toFixed(2),stroke:h,'stroke-width':a>.95?1:0,'stroke-linejoin':'round'},svg);}]);};
  B.tris.forEach(t=>tri(t.slice(0,3),t[3],t[4],t[5]));
  B.meshes.forEach(h=>{const g=h.g;if(g.n>4000)return;for(let i=0;i<g.n;i+=3){const P=[0,1,2].map(j=>[g.v[(i+j)*6],g.v[(i+j)*6+1],g.v[(i+j)*6+2]]),W=P.map(p=>M.p(h.m,p)),n=nrm(cross(sub(W[1],W[0]),sub(W[2],W[0]))),m=mulS(add(add(P[0],P[1]),P[2]),1/3);
      const on=nrm([dot(n,c.R),dot(n,c.U),dot(n,c.F)]);if(h.mat!=='quartz'&&dot(n,sub(W[0],c.P))>0)continue;let col=h.o.col?rgb(h.o.col):BASE[h.mat]||[.8,.78,.76];if(h.mat==='granite'){const q=grain(m,h.o.s||1,h.o.seed||0);col=[[.85,.84,.82],[.92,.73,.67],[.15,.13,.12]][q.k];}tri(W,n,col,(h.o.a??1)*(h.mat==='quartz'?.5:1));}});
  L.sort((a,b)=>b[0]-a[0]).forEach(l=>l[1]());}
function svgIn(sc){let s=sc.querySelector(':scope > svg.xks');if(!s){s=mkS('svg',{class:'xks',viewBox:'0 0 1920 1080',style:'position:absolute;left:0;top:0;width:1920px;height:1080px;display:block'});sc.prepend(s);}return s;}
const svgR=sc=>{const B=batch(),s=svgIn(sc);B.gl=false;B.stat={gpu:0};B.end=()=>{drawS(s,B);return B;};return B;};

/* ── 그래픽 카드 ── 창에 하나 */
let one;
function make(){
  if(PRINT||QS.has('nogl'))return null;
  const cv=document.createElement('canvas');cv.className='xkc';const gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)return null;
  const TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2'),B=batch(),stat={gpu:0,w:0,h:0};let P={},V={},T={},GM=new Map(),lost=false,W=0,H=0,CW=0,CH=0,slow=0,fast=0,last=0,avg=16,skip=12,need=6000,up=0;
  B.gl=true;B.stat=stat;B.cv=cv;B.lv=+(QS.get('lv')||0);const FIX=QS.has('lv');
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});cv.addEventListener('webglcontextrestored',()=>{P={};V={};T={};GM=new Map();W=H=0;lost=false;if(B.redo)B.redo();});
  const prog=(k,vs,fs)=>{if(P[k])return P[k];const p=gl.createProgram(),S=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(([t,s])=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);return x;});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())console.error('[crystal-kit] '+k+': '+S.map(x=>gl.getShaderInfoLog(x)).join(' ')+gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i);u[q.name]=[gl.getUniformLocation(p,q.name),q.type];}return P[k]={p,u};};
  const set=(q,o)=>{for(const k in o){const u=q.u[k];if(!u)continue;const v=o[k],t=u[1];if(t===gl.FLOAT)gl.uniform1f(u[0],v);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(u[0],v);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(u[0],v);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(u[0],v);else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u[0],false,v);else gl.uniform1i(u[0],v);}};
  const use=(k,vs,fs)=>{const q=prog(k,vs,fs),c=B.cam,o=B.o;gl.useProgram(q.p);set(q,{uP:c.P,uR:c.R,uU:c.U,uF:c.F,uK:c.K,uC:c.C,uNF:[c.near,c.far],uLt:o.lt??0,uFog:o.fog?[...rgb(o.fog[0]),o.fog[3]??1]:[0,0,0,0],uFz:o.fog?[o.fog[1],o.fog[2]]:[1,2]});return q;};
  const inst=(k,data,sz,div)=>{let v=V[k];if(!v){v=V[k]={a:gl.createVertexArray(),b:gl.createBuffer(),cap:0};gl.bindVertexArray(v.a);gl.bindBuffer(gl.ARRAY_BUFFER,v.b);let o=0;const st=sz.reduce((a,b)=>a+b)*4;sz.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st,o);gl.vertexAttribDivisor(i,div);o+=n*4;});}
    gl.bindVertexArray(v.a);gl.bindBuffer(gl.ARRAY_BUFFER,v.b);if(data.length>v.cap){v.cap=data.length*1.5|0;gl.bufferData(gl.ARRAY_BUFFER,v.cap*4,gl.DYNAMIC_DRAW);}gl.bufferSubData(gl.ARRAY_BUFFER,0,data);};
  const balls=L=>{if(!L.length)return;const d=new Float32Array(L.length*16);L.forEach((b,i)=>{d.set(b[0],i*16);d[i*16+3]=b[1];d.set(b[2],i*16+4);d[i*16+7]=b[3];d[i*16+8]=b[4];d[i*16+9]=b[5];d[i*16+10]=b[6];d.set(b[7],i*16+12);});use('sph',...SPH);inst('sph',d,[4,4,4,4],1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length);};
  const sticks=L=>{if(!L.length)return;const d=new Float32Array(L.length*16);L.forEach((s,i)=>{const j=i*16;d.set(s[0],j);d[j+3]=s[1];d.set(s[2],j+4);d[j+7]=s[3];d.set(s[4],j+8);d[j+11]=s[5];d[j+12]=s[6];d[j+13]=s[7];});use('stk',...STK);inst('stk',d,[4,4,4,4],1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,30,L.length);};
  const tris=()=>{const L=B.tris;if(!L.length)return;const c=B.cam;L.forEach(t=>t.z=dot(sub(t[0],c.P),c.F)+dot(sub(t[1],c.P),c.F)+dot(sub(t[2],c.P),c.F));L.sort((a,b)=>b.z-a.z);const d=new Float32Array(L.length*30);L.forEach((t,i)=>{for(let k=0;k<3;k++){const j=i*30+k*10;d.set(t[k],j);d.set(t[3],j+3);d.set(t[4],j+6);d[j+9]=t[5];}});use('tri',...TRI);inst('tri',d,[3,3,4],0);gl.drawArrays(gl.TRIANGLES,0,L.length*3);};
  const mesh=h=>{let g=GM.get(h.g);if(!g){g={a:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(g.a);gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferData(gl.ARRAY_BUFFER,h.g.v,gl.STATIC_DRAW);[0,1].forEach(i=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12);});GM.set(h.g,g);}
    const q=use('m_'+h.mat,MSV,MSF(MAT[h.mat]));set(q,Object.assign({uM:h.m,uCol:[...rgb(h.o.col||'#cccccc'),h.o.a??1],uS:h.o.s||1,uW:h.o.w||0,uSeed:h.o.seed||0,uTm:B.o.time||0},h.o.u||{}));gl.bindVertexArray(g.a);gl.drawArrays(gl.TRIANGLES,0,h.g.n);};
  const tex=(w,h,f,F,ty,lin)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);const q=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,q);['S','T'].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_WRAP_'+k],gl.CLAMP_TO_EDGE));return t;};
  const SS=[2,1.5,1.15,.8];
  const size=()=>{const s=document.getElementById('stage'),k=(s?s.getBoundingClientRect().width/1920:1)*(devicePixelRatio||1),q=THUMB?.34:clamp(k,.5,1.34)*(B.lv>2?.8:1),cw=Math.round(1920*q),ch=Math.round(1080*q);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
    const w=Math.min(3840,Math.round(cw*(THUMB?1.4:SS[B.lv]))),h=Math.round(w*9/16);if(w===W&&h===H)return;W=w;H=h;[T.c,T.d,T.a].forEach(t=>t&&gl.deleteTexture(t));[T.f,T.g].forEach(f=>f&&gl.deleteFramebuffer(f));
    T.c=tex(w,h,gl.RGBA8,0,0,true);T.d=tex(w,h,gl.DEPTH_COMPONENT24,0,0,false);T.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.c,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,T.d,0);
    T.aw=Math.round(cw*.6);T.ah=Math.round(ch*.6);T.a=tex(T.aw,T.ah,gl.R8,0,0,true);T.g=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.g);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T.a,0);stat.w=w;stat.h=h;};
  let q0=null,qr=null;
  B.end=()=>{if(lost)return B;const now=performance.now(),dt=last?now-last:16;last=now;
    if(window.DeckQ)DeckQ.see('crystal',B.lv);if(!FIX&&!THUMB&&dt<400){if(skip>0){skip--;avg=16;}else{avg=avg*.92+dt*.08;if(avg>45){slow+=dt;fast=0;if(slow>3000&&B.lv<3){if(up){need*=2;up=0;}B.lv++;slow=0;skip=20;}}else{slow=Math.max(0,slow-dt*.5);if(B.lv>0&&stat.gpu<8&&avg<36){fast+=dt;if(fast>need){B.lv--;fast=0;up=1;skip=20;}}}}}
    if(TQ){if(qr&&gl.getQueryParameter(qr,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(TQ.GPU_DISJOINT_EXT)){const v=gl.getQueryParameter(qr,gl.QUERY_RESULT)/1e6;stat.gpu=stat.gpu?stat.gpu*.8+v*.2:v;}gl.deleteQuery(qr);qr=null;}if(!qr){q0=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,q0);}}
    size();gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.depthMask(true);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    const clear=h=>h.mat==='quartz'||(h.o.a??1)<.99||h.o.soft;
    B.meshes.filter(h=>!clear(h)).forEach(mesh);sticks(B.sticks);balls(B.balls);
    /* 구석의 그늘: 비치는 것을 그리기 전의 깊이로 */
    const ao=B.o.ao??.85;gl.bindFramebuffer(gl.FRAMEBUFFER,T.g);gl.viewport(0,0,T.aw,T.ah);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);let q=prog('ao',PST[0],AOF);gl.useProgram(q.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.d);set(q,{uD:0,uNF:[B.cam.near,B.cam.far],uK:B.cam.K,uC:B.cam.C,uRa:B.o.aoR||.5});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,W,H);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    balls(B.halos);const far=(a,b)=>dot(sub(b[0],a[0]),B.cam.F);sticks(B.ssoft);
    B.meshes.filter(clear).sort((a,b)=>dot(sub([b.m[12],b.m[13],b.m[14]],[a.m[12],a.m[13],a.m[14]]),B.cam.F)).forEach(h=>{gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);mesh(h);gl.cullFace(gl.BACK);mesh(h);gl.disable(gl.CULL_FACE);});
    tris();balls(B.soft.sort(far));gl.depthMask(true);
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.bindVertexArray(null);q=prog('out',PST[0],OUT);gl.useProgram(q.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T.a);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T.c);set(q,{uT:0,uA:1,uAo:ao});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(gl.TEXTURE_2D,null);
    if(q0){gl.endQuery(TQ.TIME_ELAPSED_EXT);qr=q0;q0=null;}return B;};
  return B;}

/* 장의 상자에 깔기. 앞 장에 있던 그림판이면 그 자리에 마지막 모습을 남긴다 */
function on(c,sel){const sc=typeof sel==='object'?sel:c.$(sel||'.scene');if(one===undefined)one=make();if(!one)return svgR(sc);
  const cv=one.cv,F='position:absolute;left:0;top:0;width:1920px;height:1080px;display:block;pointer-events:none';
  if(cv.parentNode&&cv.width&&cv.parentNode!==sc){const q=document.createElement('canvas');q.width=960;q.height=540;q.style.cssText=F;q.className='xkq';try{q.getContext('2d').drawImage(cv,0,0,960,540);cv.after(q);}catch(e){}}
  cv.style.cssText=F;const s=sc.querySelector(':scope > svg.xks');if(s)s.remove();sc.prepend(cv);one.redo=null;return one;}

/* ── 덩어리 ── */
function geo(F,o={}){const v=new Float32Array(F.length*18);const key=p=>p.map(x=>Math.round(x*1e3)).join(),acc=new Map();
  if(o.smooth)F.forEach(f=>{const n=cross(sub(f[1],f[0]),sub(f[2],f[0]));f.forEach(p=>{const k=key(p);acc.set(k,add(acc.get(k)||[0,0,0],n));});});
  F.forEach((f,i)=>{const n=nrm(cross(sub(f[1],f[0]),sub(f[2],f[0])));f.forEach((p,j)=>{v.set(p,i*18+j*6);v.set(o.smooth?nrm(acc.get(key(p))):n,i*18+j*6+3);});});return {v,n:F.length*3,F};}
function prism(P,y0,y1){let A=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];});if(A>0)P=P.slice().reverse();const F=[],n=P.length,t=y=>P.map(p=>[p[0],y,p[1]]),a=t(y1),b=t(y0);
  for(let i=1;i<n-1;i++){F.push([a[0],a[i],a[i+1]]);F.push([b[0],b[i+1],b[i]]);}for(let i=0;i<n;i++){const j=(i+1)%n;F.push([b[i],b[j],a[j]],[b[i],a[j],a[i]]);}return geo(F);}

/* ── 결합 구조(산소 사이 거리 = 1) ── */
const rnd=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v);},HTT=Math.sqrt(2/3),TAU=Math.PI*2;
function quartz(R,nz){const a=4.9965,c=5.457,x=.2072,r3=Math.sqrt(3),C=f=>[a*(f[0]-f[1]/2),a*f[1]*r3/2,c*f[2]],SI=[[.5,0,0],[0,.5,2/3],[.5,.5,1/3]],OX=[[x,2*x,.5],[-2*x,-x,1/6],[x,-x,5/6],[-x,-2*x,.5],[2*x,x,1/6],[-x,x,5/6]],si=[],A=[],m=Math.ceil(R/a)+2;
  for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++)for(let k=-2;k<=nz/3+2;k++){SI.forEach(f=>{const q=C([f[0]+i,f[1]+j,f[2]+k]),l=Math.round(q[2]/(c/3));if(Math.hypot(q[0],q[1])<=R&&l>=0&&l<nz)si.push(q);});OX.forEach(f=>{const q=C([f[0]+i,f[1]+j,f[2]+k]);if(Math.hypot(q[0],q[1])<=R+2)A.push(q);});}
  const O=[],id=new Map(),T=si.map(q=>{const t=[];A.forEach((o,n)=>{if(Math.abs(o[2]-q[2])<1.9&&Math.hypot(...sub(o,q))<1.9){if(!id.has(n)){id.set(n,O.length);O.push(o);}t.push(id.get(n));}});return t;}),zc=(nz-1)*c/6,k=1/2.606,f=p=>[p[0]*k,(p[2]-zc)*k,-p[1]*k];return {O:O.map(f),S:si.map(f),T,sh:O.map(()=>true),C:[]};}
function tetra(c,rot){const R=Math.sqrt(3/8),B=[90,210,330].map(a=>[Math.cos(a*D2R)/Math.sqrt(3),-R/3,Math.sin(a*D2R)/Math.sqrt(3)]).concat([[0,R,0]]);return B.map(p=>add(c,rot?M.p(rot,p):p));}
function struct(type,o={}){if(type==='frame')return quartz(o.R||4.5,o.nz||5);const O=[],S=[],T=[],sh=[],C=[],h3=Math.sqrt(3)/2;
  if(type==='ind'){(o.at||[[-2.6,.25,-1],[-.5,-.3,-1.15],[1.6,.2,-.85],[-1.65,-.15,1.05],[.5,.35,1.1],[2.55,-.25,.85]]).forEach((c,i)=>{const r=M.mul(M.R('y',rnd(i*5+3)*TAU),M.R('x',(rnd(i*5+4)-.5)*2.2),M.R('z',(rnd(i*5+5)-.5)*2.2)),t=[];tetra(c,r).forEach(p=>{t.push(O.length);O.push(p);sh.push(false);});S.push(c);T.push(t);});
    (o.cat||[[-1.55,.1,-1.15],[.55,.05,-1.1],[-2.2,-.1,.25],[-.6,.2,0],[.75,-.2,.05],[2.05,.1,.2],[-.35,-.1,1.45],[1.75,.05,1.3]]).forEach(p=>C.push(p));return {O,S,T,sh,C};}
  const N=o.n||7,rows=o.rows||(type==='single'?1:type==='double'?2:3),ly=o.layers||1,gap=o.gap||2.5,tri=(m,j)=>{const up=((m-j)%2+2)%2===0,x=m+.5,z=-(j*2*h3+(up?h3/3:-h3/3)),r=1/Math.sqrt(3),a0=(up?-90:90)*D2R;return {x,z,V:[0,1,2].map(i=>[x+r*Math.cos(a0+i*TAU/3),z+r*Math.sin(a0+i*TAU/3)])};},key=q=>Math.round(q[0]*50)+','+Math.round(q[1]*50),cnt=new Map(),e=type==='sheet'?1:0;
  for(let j=-e;j<rows+e;j++)for(let m=-2;m<N+2;m++)tri(m,j).V.forEach(q=>cnt.set(key(q),(cnt.get(key(q))||0)+1));
  const cx=N/2,cz=-(rows-1)*h3;for(let l=0;l<ly;l++){const y=(l-(ly-1)/2)*gap,id=new Map();for(let j=0;j<rows;j++)for(let m=0;m<N;m++){const t=tri(m,j),q4=[];t.V.forEach(q=>{const k=key(q);if(!id.has(k)){id.set(k,O.length);O.push([q[0]-cx,y-HTT*.25,q[1]-cz]);sh.push(cnt.get(k)>=2);}q4.push(id.get(k));});q4.push(O.length);O.push([t.x-cx,y+HTT*.75,t.z-cz]);sh.push(false);S.push([t.x-cx,y,t.z-cz]);T.push(q4);}}
  return {O,S,T,sh,C};}

/* ── 끌어서 돌리기 ── */
function orbit(c,el,v,o={}){let d=null,mv=false,sent=0;const P=new Map(),K=o.key?'xk:'+o.key:null,mn=o.minW||v.w*.4,mx=o.maxW||v.w*2.2,tilt=o.tilt||[-89,89],ch=u=>{v.user=true;if(o.on)o.on(v);if(u!==0&&K&&window.Deck&&Deck.link&&!Deck.link.remote){const n=performance.now();if(u===2||n-sent>30){sent=n;Deck.link.send(K,{az:+v.az.toFixed(2),el:+v.el.toFixed(2),w:+v.w.toFixed(3)});}}},sk=()=>{const s=document.getElementById('stage');return s?s.getBoundingClientRect().width/1920:1;};
  el.style.touchAction='none';el.style.cursor='grab';const skip=e=>e.target.closest('button,input,label,select,a');
  el.addEventListener('pointerdown',e=>{if(skip(e)||e.button)return;e.stopPropagation();P.set(e.pointerId,[e.clientX,e.clientY]);d=[e.clientX,e.clientY];mv=false;try{el.setPointerCapture(e.pointerId);}catch(_){}});
  el.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;e.stopPropagation();const q=P.get(e.pointerId),x=e.clientX,y=e.clientY;if(P.size>1){const a=[...P.values()],l=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);P.set(e.pointerId,[x,y]);const b=[...P.values()],m=Math.hypot(b[0][0]-b[1][0],b[0][1]-b[1][1]);if(l>5&&m>5){v.w=clamp(v.w*l/m,mn,mx);mv=true;ch(1);}return;}
    if(!mv&&Math.hypot(x-d[0],y-d[1])<6)return;mv=true;const s=.28/sk();v.az-=(x-q[0])*s;v.el=clamp(v.el+(y-q[1])*s,tilt[0],tilt[1]);P.set(e.pointerId,[x,y]);el.style.cursor='grabbing';ch(1);});
  const up=e=>{if(!P.has(e.pointerId))return;P.delete(e.pointerId);el.style.cursor='grab';if(mv)ch(2);};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('click',e=>{if(mv&&!skip(e))e.stopPropagation();mv=false;});el.addEventListener('wheel',e=>{e.stopPropagation();e.preventDefault();v.w=clamp(v.w*Math.exp(e.deltaY*.0012),mn,mx);ch(1);},{passive:false});
  ['touchstart','touchmove','touchend','dblclick'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}));
  if(K&&window.Deck&&Deck.link)Deck.link.on(K,q=>{if(!c.alive)return;Object.assign(v,q);v.user=true;if(o.on)o.on(v);});return v;}

return {on,still(sc,f){if(!sc)return;const R=svgR(sc);f(R);return R;},cam,M,geo,prism,struct,tetra,grain,orbit,mat(n,s){MAT[n]=s;},PRINT,THUMB,get R(){return one;},v:{add,sub,mul:mulS,dot,cross,nrm}};
})();
