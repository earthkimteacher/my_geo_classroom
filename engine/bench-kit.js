/* ═══ 프리즘 실험대 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   광원(백열등·유리공 속 기체·방전관·햇빛) → 틈 → 유리 프리즘 → 갈라진 빛 → 흰 판의 띠, 그리고 간이 분광기. 비스듬히 본 입체 실험대 하나를 상태값으로 바꿔 가며 씀.
   gl-kit.js와 neb-kit.js의 그림판에 끼워 씀(새 그림판을 만들지 않음). 쓰는 수업: 통합과학1 II.1.1(스펙트럼, 분광기로 관찰하기, 빛의 파장)

   [만들기]   const B = BenchKit(() => N, {고칠 치수});          N = NebKit 그림판(못 쓰면 null). 치수는 아래 GEO(h 빛의 높이, xp 프리즘, x0~x1 흰 판의 400~700 nm 자리, wb 빛 폭의 반 …)
   [상태]     B.set({ … })                                      넣은 값만 바뀜. 전체 목록과 처음 값은 make 안의 c
     자리     O:[무대 x, y] 실험대 원점 · S 배율 · fade:[y0,y1,y2,y3] 아래(y0→y1)와 위(y3→y2)를 어둡게(무대 px)
     광원     bx 백열등 x, lit 켬 · hx 뜨거운 기체(또는 방전관) x, heat 빛남, hot 빛의 색 · sun 햇빛 · cold 저온의 기체(자리는 치수 xc) — 없애려면 x를 -600으로
     빛       bm 세기 · bx0 시작 x · bf 앞 끝 0~1(1 = 프리즘) · ps 프리즘 안 · fn 부채꼴 · on 흰 판의 띠 (모두 0~1, 차례로 올리면 빛이 나아감) · pink 1이면 빛줄기를 hot 색으로
     띠       w:[연속, 방출, 흡수] · lines:[[파장 nm, 방출 세기, 흡수 세기], …](열 개까지)
     기구     slit 틈 판 · prism · plate 흰 판 (0이면 없앰) · card 가리개, cs 가리개를 뒤로 민 거리 · tube:[아래, 위, 굵기] 뜨거운 기체를 방전관으로 · scope:[왼쪽 x, 오른쪽 x, 반지름] 분광기
   [그리기]   N.frame({cam, items:[B, 입자…], time:t})           B는 화면 전체를 덮으므로 items의 맨 앞에. 교사 맥에서 1920×1080 한 번에 약 4 ms
   [입자]     A = AtomKit(…); A.clear(); B.gas(A,'hot'|'cold',t,보임,heat); B.scatter(A,t,보임,[nm,…],색함수)   유리공 속 알갱이 / 차가운 기체가 그 색의 빛만 붙잡았다가 사방으로 내보냄
   [자리]     B.at(x,y,z) · B.nmAt(nm,z)                        실험대의 자리 · 흰 판 위 파장의 자리 → 무대 px (이름표와 띠를 맞출 때)
   [고정 그림] B.svg(그룹, 요소 함수, 인쇄인지)                   그래픽 카드를 못 쓰거나 인쇄일 때 같은 상태를 SVG로(무대 좌표). 상태가 그대로면 다시 그리지 않고 false
   [작은 그림] BenchKit.tube(부모, 요소 함수, {x,y,w,h,col,lit,dark}) 방전관 · BenchKit.lamp(…) 백열등   띠 옆에 두는 표시

   [과학] 유리 프리즘에서는 파장이 짧은 빛(보라)이 더 많이 꺾임. 꺾이는 길은 스넬 법칙으로 계산하되, 흰 판에 파장이 고른 간격으로 놓이도록 굴절률을 정했으므로
          색마다 꺾이는 차이가 실제보다 큼(굴절률 1.23~1.52, 실제 유리는 약 1.51~1.53) → 쓰는 장의 각주에 밝힐 것. 선은 넣은 파장의 자리에 그대로 놓임 */
window.BenchKit=(()=>{
'use strict';
const D2R=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,sin=x=>Math.sin(x*D2R),asin=v=>Math.asin(clamp(v,-1,1))/D2R;
const SG=.30,CE=Math.cos(30*D2R),SE=.5;
const GEO={h:237,xb:215,xs:430,xc:700,xp:1050,yb:122,a:230,zp:112,wb:88,x0:1266.4,x1:1826.4,yp:6};
/* 파장마다 프리즘에서 꺾이는 길: 스넬 법칙으로 계산하되, 굴절률은 스크린의 정해 둔 자리(파장에 고르게 놓인 자리)에 닿도록 정함 */
function optics(g){const A=[g.xp-g.a/2+(g.h-g.yb)/Math.sqrt(3),g.h];
  const ray=n=>{const r1=asin(.5/n),d=[Math.cos((r1-30)*D2R),Math.sin((r1-30)*D2R)],t=(()=>{const bx=g.xp+g.a/2-A[0],by=g.yb-A[1];return (bx*.8660254+by*.5)/(d[0]*.8660254+d[1]*.5);})(),E=[A[0]+d[0]*t,A[1]+d[1]*t],q=n*sin(60-r1);if(q>=1)return {E,X:-1e9};const th=(30-asin(q))*D2R;return {E,X:E[0]+(g.yp-E[1])/Math.tan(th)};};
  const at=u=>{const X=lerp(g.x0,g.x1,u);let a=1.02,b=1.6;for(let i=0;i<40;i++){const m=(a+b)/2;ray(m).X>X?a=m:b=m;}return Object.assign(ray((a+b)/2),{n:(a+b)/2});};
  return {A,at,E0:at(0).E,E1:at(1).E};}

const FS=`in vec2 vU;out vec4 o;uniform sampler3D uN;uniform vec3 uO;uniform float uT;uniform vec4 uX,uQ,uL,uR,uG,uPr,uE,uFd,uLn[10],uK2;uniform vec3 uW,uBc,uHc;uniform vec2 uA;uniform int uNl;uniform vec4 uTb,uSc;
const float SG=.30,CE=.8660254,SE=.5,TE=.5773503;
struct H{float t;vec3 n;int m;};vec3 env(vec3 d);
/* 파장(0 = 400 nm, 1 = 700 nm) → 빛의 색 */
vec3 sp0(float u){float w=400.+300.*clamp(u,0.,1.);vec3 c=vec3(0.);if(w<440.)c=vec3((440.-w)/60.,0.,1.);else if(w<490.)c=vec3(0.,(w-440.)/50.,1.);else if(w<510.)c=vec3(0.,1.,(510.-w)/20.);else if(w<580.)c=vec3((w-510.)/70.,1.,0.);else if(w<645.)c=vec3(1.,(645.-w)/65.,0.);else c=vec3(1.,0.,0.);
 float k=w<420.?.5+.5*(w-380.)/40.:w>680.?.55+.45*(780.-w)/100.:1.;return pow(clamp(c*k,0.,1.),vec3(1.76))+vec3(.006);}
vec3 spec(float u,float w){float e=smoothstep(-.004,.004,u)*smoothstep(1.004,.996,u);vec3 c=sp0(u)*e,r=c*uW.x;float ab=1.;for(int i=0;i<uNl;i++){float d=(u-uLn[i].x)/w,g=exp(-d*d);r+=(sp0(uLn[i].x)+.10)*g*uLn[i].y*uW.y*1.25;float g2=exp(-d*d*.36);ab*=1.-.985*g2*uLn[i].z;}return r+c*ab*uW.z;}
void box(vec3 ro,vec3 rd,vec3 c,vec3 h,int m,inout H r){vec3 k=1./rd,a=(c-h-ro)*k,b=(c+h-ro)*k,mn=min(a,b),mx=max(a,b);float t0=max(mn.x,max(mn.y,mn.z)),t1=min(mx.x,min(mx.y,mx.z));if(t0<t1&&t0>0.&&t0<r.t){r.t=t0;r.m=m;r.n=-sign(rd)*step(mn.yzx,mn.xyz)*step(mn.zxy,mn.xyz);}}
void cyl(vec3 ro,vec3 rd,vec2 c,float R,float y0,float y1,int m,inout H r){vec2 q=ro.xz-c;float A=dot(rd.xz,rd.xz),b=dot(q,rd.xz),C=dot(q,q)-R*R,D=b*b-A*C;if(D>0.){float t=(-b-sqrt(D))/A,y=ro.y+rd.y*t;if(t>0.&&t<r.t&&y>y0&&y<y1){r.t=t;r.m=m;vec2 n=(q+rd.xz*t)/R;r.n=vec3(n.x,0.,n.y);}}
 float t=(y1-ro.y)/rd.y;q+=rd.xz*t;if(t>0.&&t<r.t&&dot(q,q)<R*R){r.t=t;r.m=m;r.n=vec3(0.,1.,0.);}}
void cylx(vec3 ro,vec3 rd,float R,float x0,float x1,int m,inout H r){vec2 q=ro.yz-vec2(uG.x,0.);float A=dot(rd.yz,rd.yz),b=dot(q,rd.yz),C=dot(q,q)-R*R,D=b*b-A*C;if(D>0.){float t=(-b-sqrt(D))/A,x=ro.x+rd.x*t;if(t>0.&&t<r.t&&x>x0&&x<x1){r.t=t;r.m=m;vec2 n=(q+rd.yz*t)/R;r.n=vec3(0.,n);}}
 float t=(x1-ro.x)/rd.x;q+=rd.yz*t;if(t>0.&&t<r.t&&dot(q,q)<R*R){r.t=t;r.m=m==8?9:m;r.n=vec3(1.,0.,0.);}}
float ns(vec2 p){return textureLod(uN,vec3(p,.37),0.).x;}
/* ── 놓인 빛(전구, 뜨거운 기체)이 비추는 정도. 틈 판의 그림자까지 ── */
float shd(vec3 p,vec3 S){if(uQ.y<.01||p.x<uX.w)return 1.;float t=(uX.w-p.x)/(S.x-p.x);vec3 q=p+(S-p)*t;float d=max(abs(q.z)-130.,q.y-330.);return mix(1.,smoothstep(-34.,40.,d),uQ.y);}
vec3 pl(vec3 p,vec3 n,vec3 S,vec3 c){vec3 l=S-p;float d2=dot(l,l);return c*max(dot(n,l)/sqrt(d2)+.08,0.)*9000./(d2+2600.)*shd(p,S);}
vec3 lit(vec3 p,vec3 n){vec3 c=vec3(.066,.076,.098)*(.55+.45*n.y)+vec3(.115,.128,.155)*max(dot(n,vec3(-.30,.86,.41)),0.);
 if(uL.x>.003)c+=pl(p,n,vec3(uX.x,uG.x,0.),vec3(1.,.72,.40)*uL.x*2.6);if(uL.y>.003)c+=pl(p,n,vec3(uX.y,uG.x,0.),uHc*uL.y*1.7);
 if(uR.w>.003&&uK2.y>.5){float u=(p.x-uG.y)/(uG.z-uG.y);vec2 d=max(vec2(max(-u,u-1.)*(uG.z-uG.y),abs(p.z)-uG.w),0.);float D=length(vec3(d,p.y-6.));vec3 h=(spec(u,.10)+spec(u-.06,.10)+spec(u+.06,.10))*.33;c+=h*uR.w*(uW.y>.5?.5:.8)*exp(-D/62.)*step(.001,D);}
 return c;}
float foot(vec2 p,vec2 c,vec2 h,float s){vec2 d=abs(p-c)-h;return exp(-max(length(max(d,0.))+min(max(d.x,d.y),0.),0.)/s);}
/* ── 물체의 겉면 색 ── */
vec3 surf(int m,vec3 p,vec3 n,vec3 rd){vec3 L=lit(p,n);
 if(m==1){float g=ns(p.xz*vec2(.0012,.011)),g2=ns(p.xz*vec2(.004,.05)+.3);vec3 a=vec3(.150,.160,.185)*(.72+.34*g+.22*g2);
  float ao=1.;ao*=1.-.75*foot(p.xz,vec2((uG.y+uG.z)*.5,0.),vec2((uG.z-uG.y)*.5+24.,116.),20.)*uK2.y;ao*=1.-.8*foot(p.xz,vec2(uX.w,0.),vec2(30.,128.),18.)*uQ.y;ao*=1.-.7*foot(p.xz,vec2(uPr.x,0.),vec2(66.,70.),34.)*uK2.x;
  ao*=1.-.7*foot(p.xz,vec2((uSc.x+uSc.y)*.5,0.),vec2(34.),26.)*uSc.w;ao*=1.-.7*foot(p.xz,vec2(uX.x,0.),vec2(34.),22.);ao*=1.-.7*foot(p.xz,vec2(uX.y,0.),vec2(34.),22.);ao*=1.-.7*foot(p.xz,vec2(uX.z,0.),vec2(34.),22.)*uQ.x;return a*L*ao;}
 if(m==2)return vec3(.085,.092,.115)*L*(.55+.45*smoothstep(0.,60.,p.y));
 if(m==3){vec3 c=vec3(.80,.82,.86)*(L+.05);if(n.y>.5){float u=(p.x-uG.y)/(uG.z-uG.y);float z=smoothstep(uG.w+1.4,uG.w-1.4,abs(p.z));c=mix(c,c*.08,z*uR.w)+spec(u,.0050)*z*uR.w*2.5;}return c;}
 vec3 h=normalize(vec3(-.30,.86,.41)-rd);float s=pow(max(dot(n,h),0.),40.);
 if(m==4)return vec3(.11,.12,.14)*L+vec3(.05)*s;
 if(m==5){vec3 c=vec3(.10,.11,.135)*L+vec3(.02)*s;c+=vec3(.05,.055,.07)*smoothstep(3.,0.,min(min(130.-abs(p.z),330.-p.y),99.))*step(.5,abs(n.x));float g=smoothstep(4.6,3.4,abs(p.y-uG.x))*smoothstep(uG.w+3.,uG.w,abs(p.z))*step(.5,n.x);c=mix(c,uBc*3.2*uL.w+vec3(.004),g);c+=uBc*uL.w*.30*exp(-abs(p.y-uG.x)/16.)*smoothstep(uG.w+20.,uG.w,abs(p.z))*step(.5,n.x);return c;}
 if(m==6)return vec3(.34,.36,.40)*L*1.2+vec3(.30)*s;
 if(m==7)return vec3(.050,.052,.058)*L+vec3(.010)*s+vec3(.05,.055,.07)*smoothstep(3.,0.,min(108.-abs(p.z-uQ.w),318.-p.y))*step(.5,abs(n.x));
 if(m==8||m==9||m==10){float v=pow(max(dot(n,normalize(vec3(-.05,.80,.60)-rd*.0)),0.),14.),w=pow(max(dot(n,normalize(vec3(0.,.25,.97))),0.),30.);vec3 c=(m==10?vec3(.30,.32,.37):vec3(.105,.115,.145))*L*1.15+vec3(.30,.34,.42)*(m==10?.55:.34)*v+vec3(.10,.12,.16)*w*.5;
  if(m==9){c=vec3(.05,.055,.07)*L*1.3;float d=length(vec2(p.y-uG.x,p.z));c+=vec3(.30,.34,.42)*smoothstep(1.8,.4,abs(d-17.))*.55;if(d<15.){float u=.5-p.z/24.;c=vec3(.004)+spec(u,.035)*smoothstep(6.4,4.6,abs(p.y-uG.x))*uL.w*1.5*smoothstep(15.,13.,d)+env(vec3(.3,.8,.5))*.05;}}return c;}
 return vec3(0.);}
/* ── 물체(불투명) ── */
void world(vec3 ro,vec3 rd,inout H r){float t=-ro.y/rd.y;if(rd.y<0.&&t>0.&&t<r.t&&ro.z+rd.z*t>-280.){r=H(t,vec3(0.,1.,0.),1);}t=(-280.-ro.z)/rd.z;if(rd.z<0.&&t>0.&&t<r.t&&ro.y+rd.y*t>=0.)r=H(t,vec3(0.,0.,1.),2);
 if(uK2.y>.5)box(ro,rd,vec3((uG.y+uG.z)*.5,3.,0.),vec3((uG.z-uG.y)*.5+26.,3.,118.),3,r);
 if(uQ.y>.5){box(ro,rd,vec3(uX.w,165.,0.),vec3(5.,165.,130.),5,r);box(ro,rd,vec3(uX.w,5.,0.),vec3(30.,5.,128.),4,r);}
 if(uK2.x>.5){box(ro,rd,vec3(uPr.x,uPr.y*.5,0.),vec3(46.,uPr.y*.5,52.),4,r);box(ro,rd,vec3(uPr.x,uPr.y-5.,0.),vec3(uPr.z*.5-10.,4.5,uPr.w-8.),4,r);}}
void stand(vec3 ro,vec3 rd,float x,float y,float R,inout H r){cyl(ro,rd,vec2(x,0.),46.,0.,9.,4,r);cyl(ro,rd,vec2(x,0.),6.5,0.,y-R-6.,6,r);cyl(ro,rd,vec2(x,0.),R*.42,y-R-10.,y-R+R*.16,4,r);}
/* 방전관 받침(uTb = 아래 끝, 위 끝, 굵기, 켬)과 분광기(uSc = 왼쪽 끝, 오른쪽 끝, 반지름, 켬) */
void tubeS(vec3 ro,vec3 rd,float x,inout H r){cyl(ro,rd,vec2(x,0.),46.,0.,9.,4,r);cyl(ro,rd,vec2(x,0.),24.,9.,uTb.x+4.,4,r);cyl(ro,rd,vec2(x,0.),19.,uTb.x+4.,uTb.x+16.,6,r);cyl(ro,rd,vec2(x,0.),19.,uTb.y-16.,uTb.y-4.,6,r);cyl(ro,rd,vec2(x,0.),24.,uTb.y-4.,uTb.y+20.,4,r);cyl(ro,rd,vec2(x-38.,-26.),5.,9.,uTb.y+10.,6,r);box(ro,rd,vec3(x-19.,uTb.y+8.,-13.),vec3(24.,6.,18.),4,r);}
void scope(vec3 ro,vec3 rd,inout H r){float a=uSc.x,b=uSc.y,R=uSc.z,m=(a+b)*.5;cyl(ro,rd,vec2(m,0.),46.,0.,9.,4,r);cyl(ro,rd,vec2(m,0.),7.5,0.,uG.x,6,r);cylx(ro,rd,R,a,b,8,r);cylx(ro,rd,R+4.,a-6.,a+12.,10,r);cylx(ro,rd,R+4.,b-14.,b+2.,10,r);cylx(ro,rd,21.,b,b+30.,8,r);}
/* 방전관: 가운데가 가는 유리관 속의 기체가 스스로 빛을 냄(기울임을 뺀 시선) */
vec3 tube(vec2 P,vec3 d0,float x,vec3 bg){float dx=P.x-x,mid=(uTb.x+uTb.y)*.5,hl=(uTb.y-uTb.x)*.5,v=abs(P.y-mid)/hl,R=uTb.z*mix(.56,1.,smoothstep(.44,.60,v)),e=max(v-1.,0.)*hl*CE,r=length(vec2(dx,e)),px=1.2/uO.z;vec3 em=uHc*uL.y,c=bg;
 float cov=smoothstep(R+px,R-px,abs(dx))*step(v,1.),br=mix(1.6,.80,smoothstep(.40,.66,v));
 if(cov>0.){float nx=clamp(dx/R,-1.,1.);vec3 n=vec3(nx,0.,sqrt(1.-nx*nx));n=normalize(n);float fr=pow(1.-n.z,2.2),q=dx/(R*.66),g=exp(-q*q*1.6),k=ns(vec2(P.y*.004+uT*.07,.2));
  vec3 a=bg*(1.-.35*fr)+env(reflect(d0,n))*(.07+.5*fr)+vec3(.55,.68,.95)*(.03+.22*fr);a+=em*g*br*(1.35+.5*k)+mix(vec3(1.),uHc/max(max(uHc.x,uHc.y),uHc.z),.42)*uL.y*exp(-q*q*7.)*br*1.15;c=mix(c,a,cov);}
 float o=max(r-R,0.);c+=em*(exp(-o/16.)*.24+exp(-o/85.)*.13)*(1.-cov)*smoothstep(330.,170.,r);return c;}
/* ── 유리에 비치는 방의 불빛 ── */
vec3 env(vec3 d){vec3 c=mix(vec3(.010,.012,.018),vec3(.050,.060,.082),smoothstep(-.3,1.,d.y));vec2 q=vec2(dot(d,normalize(vec3(.92,0.,.39))),dot(d,vec3(0.,1.,0.)));
 float a=smoothstep(.10,.0,abs(d.x+.42)-.20)*smoothstep(.62,.72,d.y);float b=smoothstep(.05,0.,abs(d.x-.62)-.07)*smoothstep(-.15,.1,d.y)*smoothstep(.85,.6,d.y);return c+vec3(.95,1.05,1.25)*a*1.25+vec3(.80,.92,1.2)*b*.85;}
vec3 bgd(vec3 ro,vec3 rd){H r=H(1e9,vec3(0.),0);world(ro,rd,r);if(r.m==0||rd.y>0.&&r.m!=5)return env(rd)*.5+(r.m==2?surf(2,ro+rd*r.t,r.n,rd)*.6:vec3(0.));return surf(r.m,ro+rd*r.t,r.n,rd);}
/* ── 부채꼴로 갈라진 빛: 한 자리(x,y)가 어느 파장의 길 위에 있는지 ── */
float cr(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
bool fan(vec2 P,out float u,out float s){vec2 E0=uE.xy,e=uE.zw-uE.xy,D0=vec2(uG.y,6.)-E0,D1=vec2(uG.z-uG.y,0.)-e,Q=P-E0;float a=-cr(D1,e),b=cr(D1,Q)-cr(D0,e),c=cr(D0,Q),d=b*b-4.*a*c;if(d<0.)return false;d=sqrt(d);float q=-.5*(b+(b<0.?-d:d)),u1=q/a,u2=c/q;u=abs(u1-.5)<abs(u2-.5)?u1:u2;if(u<-.01||u>1.01)return false;vec2 D=D0+D1*u;s=dot(P-E0-e*u,D)/dot(D,D);return s>0.&&s<1.02;}
bool ins(vec2 P,out float u,out float s){vec2 A=uA,E0=uE.xy,e=uE.zw-uE.xy,d=P-A;float k=cr(d,e);if(abs(k)<1e-5)return false;float t=cr(E0-A,e)/k;u=cr(E0-A,d)/k;s=1./t;return t>=.985&&u>-.02&&u<1.02&&d.x>0.;}
vec3 sheets(vec3 ro,vec3 rd,float ta,float tb,float kf){vec3 c=vec3(0.);float bm=uL.w,t,z,wb=uG.w;
 if(bm>.003){float nn;t=(uG.x-ro.y)/rd.y;if(t>ta&&t<tb){vec3 p=ro+rd*t;float e=smoothstep(wb,wb-5.,abs(p.z))*smoothstep(uR.x,uR.x-14.,p.x)*step(uK2.z,p.x)*step(p.x,uA.x);nn=ns(vec2(p.x*.0007-uT*.016,p.z*.030));c+=uBc*bm*e*(.13+.12*nn);}
  t=(wb-ro.z)/rd.z;if(t>ta&&t<tb){vec3 p=ro+rd*t;float d=abs(p.y-uG.x),e=smoothstep(uR.x,uR.x-14.,p.x)*step(uK2.z,p.x)*step(p.x,uA.x+2.);c+=uBc*bm*e*(smoothstep(4.6,2.8,d)*1.15+.10*exp(-d*d/160.));
   float u,s;if(uR.z>.0&&ins(p.xy,u,s)&&s<uR.z){vec3 k=spec(u,.05);k=uW.y>.5?k*1.3+uBc*.05*(1.-s):mix(vec3(1.),k*1.5,.25+.45*s);c+=k*bm*.55;}
   if(uR.y>.0&&fan(p.xy,u,s)&&s<uR.y){vec3 k=spec(u,.0058);float l=smoothstep(.0,.16,s);k=mix(vec3(max(k.x,max(k.y,k.z)))*.9,k,uW.y>.5?1.:l);c+=kf*k*bm*(uW.y>.5?1.05:.74)*(1.+.5*(1.-l))*smoothstep(uR.y,uR.y-.05,s);}}
  if(uR.y>0.){if(uW.y>.5){for(int i=0;i<uNl;i++){float u=uLn[i].x;vec2 E=uE.xy+(uE.zw-uE.xy)*u,D=vec2(mix(uG.y,uG.z,u),6.)-E,n=vec2(-D.y,D.x);t=-dot(n,ro.xy-E)/dot(n,rd.xy);if(t>ta&&t<tb){vec3 p=ro+rd*t;float s=dot(p.xy-E,D)/dot(D,D);float e=smoothstep(wb,wb-4.,abs(p.z))*step(0.,s)*smoothstep(uR.y,uR.y-.05,s)*step(s,1.);c+=kf*(sp0(u)+.02)*uLn[i].y*e*bm*(.13-.05*s);}
    for(int j=0;j<2;j++){float zz=j==0?wb:-wb;t=(zz-ro.z)/rd.z;if(t<ta||t>tb)continue;vec2 P=(ro+rd*t).xy;float s=dot(P-E,D)/dot(D,D),d=abs(dot(P-E,n))/length(n);if(s>0.&&s<min(1.,uR.y))c+=min(kf*2.,1.)*(sp0(u)+.10)*uLn[i].y*bm*smoothstep(2.6,1.1,d)*(j==0?1.1:.35);}}}
   else if(kf>.0){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<16;i++){z=wb-(float(i)+j)/16.*2.*wb;t=(z-ro.z)/rd.z;if(t<ta||t>tb)continue;vec3 p=ro+rd*t;float u,s;if(fan(p.xy,u,s)&&s<uR.y)c+=kf*spec(u,.012)*bm*.030*(1.-.35*s);}}}}
 /* 햇빛: 멀리서 나란히 와서 판을 비추는 넓은 빛 */
 if(uL.z>.003)for(int i=-3;i<4;i++){float y=uG.x+float(i)*31.,k=uL.z*(i==0?1.:.62);t=(y-ro.y)/rd.y;if(t>ta&&t<tb){vec3 p=ro+rd*t;float e=smoothstep(wb,wb-5.,abs(p.z))*step(p.x,uX.w-5.);c+=vec3(1.,.93,.80)*k*e*(.07+.07*ns(vec2(p.x*.0007-uT*.016,p.z*.03+float(i))));}
  t=(wb-ro.z)/rd.z;if(t>ta&&t<tb){vec3 p=ro+rd*t;float d=abs(p.y-y);c+=vec3(1.,.93,.80)*k*step(p.x,uX.w-5.)*(smoothstep(3.6,2.,d)*.85+.05*exp(-d*d/120.));}}
 return c;}
/* ── 유리공 속의 기체 ── */
vec3 globe(vec3 ro,vec3 rd,vec3 C,float R,vec3 em,float den,float al,float to,vec3 bg){vec3 q=ro-C;float b=dot(q,rd),D=b*b-dot(q,q)+R*R;if(D<-R*8.)return bg;float r=sqrt(max(dot(q,q)-b*b,0.));vec3 c=bg;if(-b>to)return bg;
 float px=1.5/uO.z,cov=smoothstep(R+px,R-px,r)*al;if(cov>0.){float s=sqrt(max(D,0.)),A=0.;for(int i=0;i<12;i++){float t=-b-s+(float(i)+.5)/12.*2.*s;vec3 p=(q+rd*t)/R;float n=textureLod(uN,p*.22+vec3(uT*.012,-uT*.009,.2),0.).x,m=textureLod(uN,p*.55-vec3(uT*.02,0.,uT*.013),0.).y;A+=(.35+1.3*smoothstep(.40,.72,n)+.5*m)*(1.-dot(p,p)*.55);}A*=s/R/12.;
   vec3 n=normalize(q+rd*(-b-s));float fr=pow(1.-max(dot(n,-rd),0.),3.);vec3 rf=reflect(rd,n);vec3 g=c*(1.-.10*den)*(1.-.35*fr)+em*A+env(rf)*(.06+.55*fr)+vec3(.55,.68,.95)*(.018+.16*fr);
   vec3 n2=-normalize(q+rd*(-b+s));g+=env(reflect(rd,n2))*.05;c=mix(c,g,cov);}
 c+=em*al*exp(-max(r-R,0.)/(R*.42))*.22*(1.-cov);return c;}
float rc(vec3 p){p.y=-p.y;float r1=66.,r2=24.,h=88.,b=(r1-r2)/h,a=sqrt(1.-b*b);vec2 q=vec2(length(p.xz),p.y);float k=dot(q,vec2(-b,a));if(k<0.)return length(q)-r1;if(k>a*h)return length(q-vec2(0.,h))-r2;return dot(q,vec2(a,b))-r1;}
vec3 bulb(vec3 ro,vec3 rd,vec3 C,float to,vec3 bg){vec3 q=ro-C;float b=dot(q,rd);vec3 c=bg;float r=sqrt(max(dot(q,q)-b*b,0.));vec3 e=vec3(1.,.74,.42)*uL.x;c+=e*(exp(-max(r-60.,0.)/34.)*.34+exp(-max(r-60.,0.)/130.)*.13)*smoothstep(420.,260.,r);
 if(r>125.)return c;float t=-b-130.,d=1e9,mn=1e9;for(int i=0;i<48;i++){d=rc(q+rd*t);mn=min(mn,d);if(d<.25||t>-b+130.)break;t+=d;}if(t>to)return c;float px=1.2/uO.z;float cov=smoothstep(px,0.,mn);if(cov<=0.)return c;if(d>.3){t=-b;}
 vec3 p=q+rd*t;vec2 h=vec2(.6,0.);vec3 n=normalize(vec3(rc(p+h.xyy)-rc(p-h.xyy),rc(p+h.yxy)-rc(p-h.yxy),rc(p+h.yyx)-rc(p-h.yyx)));float m=max(dot(n,-rd),0.),fr=pow(1.-m,3.);vec3 g=bg*(1.-.4*fr)+env(reflect(rd,n))*(.07+.6*fr)+vec3(.5,.62,.9)*(.02+.18*fr);
 vec3 L=mix(vec3(1.,.60,.24)*.95,vec3(1.,.84,.58)*1.25,smoothstep(.05,.8,m))*smoothstep(-92.,-30.,p.y);g=mix(g,L+env(reflect(rd,n))*.06,uL.x*.92*smoothstep(-96.,-50.,p.y));
 /* 필라멘트 */float tz=-q.z/rd.z;vec3 f=q+rd*tz;float fy=f.y+7.*sin(f.x*.72),df=abs(fy)/sqrt(1.+25.*pow(cos(f.x*.72),2.))+max(abs(f.x)-23.,0.);float wi=min(abs(f.x-mix(9.,24.,smoothstep(-70.,-2.,f.y))),abs(f.x+mix(9.,24.,smoothstep(-70.,-2.,f.y))))+max(f.y+0.,0.)+max(-92.-f.y,0.);
 g=mix(g,mix(vec3(.30,.32,.36),vec3(.55,.30,.12),uL.x),smoothstep(2.1,.9,wi)*.8);vec3 hc=mix(vec3(.32,.22,.14),vec3(5.2,3.9,2.4),uL.x);g=mix(g,hc,smoothstep(3.4,1.6,df));g+=vec3(1.,.55,.2)*uL.x*exp(-df*df/60.)*.9;
 return mix(c,g,cov);}
vec3 prism(vec3 ro,vec3 rd,float to,vec3 bg){vec3 N[5]=vec3[5](vec3(-.8660254,.5,0.),vec3(.8660254,.5,0.),vec3(0.,-1.,0.),vec3(0.,0.,1.),vec3(0.,0.,-1.));float ri=uPr.z*.2886751;vec3 C=vec3(uPr.x,uPr.y+ri,0.),q=ro-C;float D[5]=float[5](ri,ri,ri,uPr.w,uPr.w);
 float t0=-1e9,t1=1e9;int i0=0,i1=0;for(int i=0;i<5;i++){float nd=dot(N[i],rd),s=(D[i]-dot(N[i],q))/nd;if(nd<0.){if(s>t0){t0=s;i0=i;}}else if(s<t1){t1=s;i1=i;}}if(t0>=t1||t0>to)return bg;
 vec3 p=q+rd*t0,n=N[i0];float e0=1e9,e1=1e9;vec3 bn=n;for(int i=0;i<5;i++)if(i!=i0){float d=D[i]-dot(N[i],p);if(d<e0){e0=d;bn=N[i];}}vec3 pb=q+rd*t1;for(int i=0;i<5;i++)if(i!=i1)e1=min(e1,D[i]-dot(N[i],pb));
 float w=1.35/uO.z,ed=smoothstep(4.2+w,2.2,e0),eb=smoothstep(2.4+w,.9,e1);vec3 nn=normalize(mix(n,normalize(n+bn),ed));float cs=max(dot(-rd,nn),0.),F=.04+.96*pow(1.-cs,5.);
 vec3 d=refract(rd,nn,1./1.5),x=p;vec3 c=vec3(0.);float k=1.;bool out1=false;for(int j=0;j<3;j++){float t=1e9;int ii=0;for(int i=0;i<5;i++){float nd=dot(N[i],d);if(nd<=1e-5)continue;float s=(D[i]-dot(N[i],x))/nd;if(s<t){t=s;ii=i;}}x+=d*max(t,0.);vec3 g=refract(d,-N[ii],1.5);if(dot(g,g)>.1){c=bgd(x+C+g*.5,g);out1=true;break;}d=reflect(d,-N[ii]);}
 if(!out1)c=env(d)*.25;c=c*vec3(.86,.92,.95)*.92+env(reflect(rd,nn))*F*1.3+vec3(.040,.058,.085)*(.35+.65*(i0==3?smoothstep(-ri,2.*ri,p.y):.8));
 c+=vec3(.55,.72,1.)*(ed*(i0==3?.62:.50)+eb*.16);return mix(bg,c,smoothstep(0.,5.*w,t1-t0));}
void main(){vec2 P=vec2(vU.x*1920.,(1.-vU.y)*1080.),q=(P-uO.xy)/uO.z;vec3 b=vec3(SG,TE,1.),ro=vec3(q.x,-q.y/CE,0.)+b*900.,rd=-normalize(b);H r=H(1e9,vec3(0.),0);world(ro,rd,r);
 stand(ro,rd,uX.x,uG.x-34.,66.,r);cyl(ro,rd,vec2(uX.x,0.),25.,uG.x-128.,uG.x-98.,6,r);cyl(ro,rd,vec2(uX.x,0.),33.,uG.x-150.,uG.x-122.,4,r);if(uTb.w>.5){if(uX.y>-300.)tubeS(ro,rd,uX.y,r);}else stand(ro,rd,uX.y,uG.x,uK2.w,r);if(uSc.w>.5)scope(ro,rd,r);
 vec3 b0=vec3(0.,TE,1.),r0=vec3(q.x,-q.y/CE,0.)+b0*900.,d0=-normalize(b0);float k0=length(b)/length(b0);/* 공 모양을 볼 때의 시선(기울임을 빼 둥글게) */
 vec3 p=ro+rd*r.t,c=surf(r.m,p,r.n,rd);
 if(r.m==1){vec3 rr=reflect(rd,vec3(0.,1.,0.));float rg=(ns(p.xz*vec2(.003,.03))-.5);rr=normalize(rr+vec3(rg*.03,0.,0.));
  if(uL.x>.01){vec3 qq=p-vec3(uX.x,uG.x-20.,0.);float bb=dot(qq,rr),rr2=sqrt(max(dot(qq,qq)-bb*bb,0.));c+=vec3(1.,.78,.48)*uL.x*smoothstep(78.,46.,rr2)*.20*step(bb,0.);}
  if(uL.y>.01){vec3 qq=p-vec3(uX.y,uG.x,0.);float bb=dot(qq,rr),rr2=sqrt(max(dot(qq,qq)-bb*bb,0.));c+=uHc*uL.y*smoothstep(uK2.w*1.1,uK2.w*.7,rr2)*.14*(1.-uTb.w)*step(bb,0.);}}
 /* 나타났다 사라지는 물체: 저온의 기체 받침, 가리개 */
 if(uQ.x>.01){H s=H(1e9,vec3(0.),0);stand(ro,rd,uX.z,uG.x,uK2.w,s);if(s.t<r.t){c=mix(c,surf(s.m,ro+rd*s.t,s.n,rd),uQ.x);if(uQ.x>.5)r.t=s.t;}}
 if(uQ.z>.01){H s=H(1e9,vec3(0.),0);box(ro,rd,vec3(uPr.x-uPr.z*.5-18.,159.,uQ.w),vec3(3.,159.,108.),7,s);box(ro,rd,vec3(uPr.x-uPr.z*.5-18.,4.,uQ.w),vec3(22.,4.,100.),4,s);if(s.t<r.t){c=mix(c,surf(s.m,ro+rd*s.t,s.n,rd),uQ.z);if(uQ.z>.5)r.t=s.t;}}
 if(uX.x>-300.)c=bulb(r0,d0,vec3(uX.x,uG.x,0.),r.t/k0,c);
 if(uTb.w>.5&&uX.y>-300.)c=tube(vec2(q.x,-q.y/CE),d0,uX.y,c);else if(uX.y>-300.)c=globe(r0,d0,vec3(uX.y,uG.x,0.),uK2.w,uHc*mix(.05,1.5,uL.y),.2,1.,r.t/k0,c);
 if(uQ.x>.01)c=globe(r0,d0,vec3(uX.z,uG.x,0.),uK2.w,vec3(.10,.20,.42)*.42,1.,uQ.x,r.t/k0,c);
 if(uK2.x>.5)c=prism(ro,rd,r.t,c);
 c+=sheets(ro,rd,0.,r.t,r.m==3?.05:1.);
 float f=smoothstep(uFd.y,uFd.x,P.y);f*=smoothstep(uFd.z,uFd.w,P.y);vec2 v=(P-vec2(960.,540.))/vec2(1180.,900.);f*=1.-.55*smoothstep(.45,1.1,dot(v,v));o=vec4(c*f,1.);}`;

const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const make=(getN,o={})=>{
  const g=Object.assign({},GEO,o),op=optics(g);
  const c={O:[0,580],S:1,bx:g.xb,hx:-600,lit:0,heat:0,sun:0,cold:0,slit:1,card:0,cs:0,bm:0,bf:0,ps:0,fn:0,on:0,w:[1,0,0],pink:0,hot:'#FF4F96',lines:[],fade:[1080,1400,-200,-100],prism:1,plate:1,tube:null,scope:null,bx0:g.xs,RG:o.RG||90};
  const B={c,g,op,k:1,set(v){Object.assign(c,v);return B;},on:()=>B.k>0,z:()=>50,prep(){},
    /* 실험대의 자리 → 무대 px */
    at:(x,y,z=0)=>[c.O[0]+c.S*(x-SG*z),c.O[1]+c.S*(-y*CE+z*SE)],
    nmAt:(nm,z=g.wb)=>B.at(lerp(g.x0,g.x1,(nm-400)/300),g.yp,z),
    /* 유리공 속 기체 알갱이: 뜨거우면 빠르게(heat 1), 차가우면 느리게 */
    gas(A,w,t,k,heat=0){const x=w==='hot'?c.hx:g.xc,R=c.RG*.74,n=w==='hot'?26:22;for(let i=0;i<n;i++){const v=w==='hot'?lerp(.55,5.2,heat):.42,a=i*2.39996,f=j=>.7+.6*Math.abs(Math.sin(i*12.9+j*4.7)),y=Math.sin(t*v*f(1)+a*1.7),z=Math.sin(t*v*f(2)*.83+a*3.1),q=Math.sqrt(Math.max(0,1-y*y*.62-z*z*.3)),X=Math.sin(t*v*f(3)*1.07+a)*q,p=B.at(x+X*R,g.h+y*R*.82,z*R*.75);
      A.ball(w==='hot'?(heat>.5?'#FFE3EF':'#D9C4D0'):'#A9C4F2',p[0],p[1],(w==='hot'?4.4:4.8)*c.S,{a:.9*k,k:w==='hot'?1+heat*1.2:1});}},
    /* 차가운 기체가 특정한 색의 빛만 붙잡았다가 사방으로 내보냄. nms = 그 색들, css(nm) = 색. 다른 색의 빛은 지나감 */
    scatter(A,t,k,nms,css){const H=n=>{const m=css(n).match(/\d+/g);return '#'+m.slice(0,3).map(v=>Math.round(+v+(255-v)*.28).toString(16).padStart(2,'0')).join('');},T=3.4,x0=g.xs+14,V=300;
      const N=13;for(let i=0;i<N;i++){const nm=nms[(i*3+1)%nms.length],ph=(t/T+i/N)%1,r=j=>{const v=Math.sin((i+Math.floor(t/T+i/N)*N)*78.233+j*12.9898)*43758.5453;return v-Math.floor(v);},z=(r(1)*2-1)*g.wb*.62,mx=g.xc+(r(2)*2-1)*46,v=(i*137.5+r(3)*50)%200,an=(v<182?38+v:322+v-182)*D2R;/* 빛이 가던 앞쪽과 이름표가 있는 위쪽은 비워 둠 */
        const pm=B.at(mx,g.h,z),d=ph*T*V,L=mx-x0-36;if(d<L){const p=B.at(x0+36+d,g.h,z);A.ray(H(nm),p[0],p[1],0,{s:.42*c.S,a:k*clamp(d/60,0,1)});}
        else{const e=d-L,q=e/150;if(q<1)A.ring(H(nm),pm[0],pm[1],(6+16*q)*c.S,3,{a:k*(1-q)});A.ball(H(nm),pm[0],pm[1],7*c.S,{a:k*clamp(1.4-q,0,1)});const D=36+e*.62;if(e>20){const a=k*clamp((e-20)/50,0,1)*clamp((215-D)/60,0,1);A.ray(H(nm),pm[0]+Math.cos(an)*D*c.S,pm[1]+Math.sin(an)*D*c.S,an,{s:.46*c.S,a});}}}},
    add(){const N=getN();if(!N)return;const L=N.lib,gl=L.gl;if(!L.SRC.bench)L.SRC.bench=[L.GL.FULL,L.GL.H+FS];gl.disable(gl.BLEND);const hc=hex(c.hot),ln=new Float32Array(40);c.lines.slice(0,10).forEach((l,i)=>ln.set([(l[0]-400)/300,l[1]??1,l[2]??1,0],i*4));
      L.use('bench',{uO:[c.O[0],c.O[1],c.S],uT:L.time,uX:[c.bx,c.hx,g.xc,g.xs],uQ:[c.cold,c.slit,c.card,c.cs],uL:[c.lit,c.heat,c.sun,c.bm],uR:[lerp(c.bx0,op.A[0],c.bf),c.fn,c.ps,c.on],uG:[g.h,g.x0,g.x1,g.wb],uPr:[g.xp,g.yb,g.a,g.zp],uE:[...op.E0,...op.E1],uA:op.A,uFd:c.fade,uLn:ln,uNl:Math.min(10,c.lines.length),uTb:c.tube?[c.tube[0],c.tube[1],c.tube[2],1]:[0,1,1,0],uSc:c.scope?[c.scope[0],c.scope[1],c.scope[2],1]:[0,1,1,0],uK2:[c.prism,c.plate,c.bx0,c.RG],uW:c.w,uBc:[lerp(1,hc[0]*1.05+.12,c.pink),lerp(.93,hc[1]+.12,c.pink),lerp(.80,hc[2]+.12,c.pink)],uHc:hc});
      L.tx('uN',L.noise(),0,L.T3());L.quad();}};
  /* ── 그래픽 카드를 못 쓰거나 인쇄일 때: 같은 상태를 SVG로. 상태가 그대로면 다시 그리지 않음 ── */
  let key='';B.svg=(G,el,print)=>{const k=JSON.stringify([c,print,B.scope]);if(k===key&&G.firstChild)return false;key=k;while(G.firstChild)G.firstChild.remove();const id='bk'+(++uid)+'-',d=el('defs',{},G),f=v=>(+v).toFixed(1),S=c.S,P=(x,y,z=0)=>B.at(x,y,z).map(f).join(','),poly=(a,o)=>el('polygon',Object.assign({points:a.map(p=>P(...p)).join(' '),'stroke-linejoin':'round'},o),G),W=print?'#1d1d1f':'#C9D8F5';
    const rad=(n,st)=>{const q=el('radialGradient',{id:id+n,cx:.5,cy:.5,r:.5},d);st.forEach(a=>el('stop',{offset:a[0],'stop-color':a[1],'stop-opacity':a[2]??1},q));return 'url(#'+id+n+')';},line=(a,b,o)=>{const p=B.at(...a),q=B.at(...b);return el('line',Object.assign({x1:f(p[0]),y1:f(p[1]),x2:f(q[0]),y2:f(q[1]),'stroke-linecap':'round'},o),G);},circ=(x,y,r,o)=>{const p=B.at(x,y,0);return el('circle',Object.assign({cx:f(p[0]),cy:f(p[1]),r:f(r*S)},o),G);};
    const wb=g.wb,h=g.h,[Ax]=op.A,BM=c.pink>.5?c.hot:print?'#E9B93A':'#FFF3D6',D=print?'#8e8e93':'#2B303C',D2=print?'#B9BDC6':'#1B1F29',ty=B.at(0,0,-280)[1];
    if(!print&&c.bg!==0){el('rect',{x:0,y:0,width:1920,height:1080,fill:'#0E1118'},G);el('rect',{x:0,y:f(ty),width:1920,height:f(1080-ty),fill:'#1A1E28'},G);const lg=el('linearGradient',{id:id+'fd',x1:0,y1:c.fade[0],x2:0,y2:c.fade[1],gradientUnits:'userSpaceOnUse'},d);el('stop',{offset:0,'stop-color':'#000','stop-opacity':0},lg);el('stop',{offset:1,'stop-color':'#000'},lg);el('rect',{x:0,y:0,width:1920,height:1080,fill:'url(#'+id+'fd)'},G);}
    const stand=(x,y)=>{const p=B.at(x,0),q=B.at(x,y);el('ellipse',{cx:f(p[0]),cy:f(p[1]),rx:f(46*S),ry:f(24*S),fill:D},G);el('line',{x1:f(p[0]),y1:f(p[1]),x2:f(q[0]),y2:f(q[1]),stroke:D,'stroke-width':f(12*S)},G);};
    if(c.sun>.01)for(let i=3;i>-4;i--){const y=h+i*31;poly([[g.xs-900,y,-wb],[g.xs-6,y,-wb],[g.xs-6,y,wb],[g.xs-900,y,wb]],{fill:BM,'fill-opacity':.10*c.sun});line([g.xs-900,y,wb],[g.xs-6,y,wb],{stroke:BM,'stroke-width':f(4*S),opacity:f(i?.55*c.sun:c.sun)});}
    const src=(x,R,a,gc)=>{const p=B.at(x,h);if(a>.01)el('circle',{cx:f(p[0]),cy:f(p[1]),r:f(R*2.4*S),fill:rad('g'+gc,[[0,gc?c.hot:'#FFD48A',.6],[1,gc?c.hot:'#FFD48A',0]]),opacity:f(a)},G);};
    if(c.bx>-300){stand(c.bx,h-60);src(c.bx,66,c.lit,0);poly([[c.bx-26,h-128],[c.bx+26,h-128],[c.bx+26,h-84],[c.bx-26,h-84]],{fill:print?'#8e8e93':'#5C6270'});const p=B.at(c.bx,h),r=66*S;el('path',{d:'M'+f(p[0]-r*.40)+' '+f(p[1]+r*1.32)+'C'+f(p[0]-r*.42)+' '+f(p[1]+r*.95)+' '+f(p[0]-r)+' '+f(p[1]+r*.72)+' '+f(p[0]-r)+' '+f(p[1])+'A'+f(r)+' '+f(r)+' 0 1 1 '+f(p[0]+r)+' '+f(p[1])+'C'+f(p[0]+r)+' '+f(p[1]+r*.72)+' '+f(p[0]+r*.42)+' '+f(p[1]+r*.95)+' '+f(p[0]+r*.40)+' '+f(p[1]+r*1.32)+'Z',fill:c.lit>.5?'#FFF0CF':'#8FA3C4','fill-opacity':c.lit>.5?1:.18,stroke:W,'stroke-opacity':.7,'stroke-width':2.4},G);
      el('path',{d:'M'+[...Array(25)].map((_,i)=>f(p[0]+(i-12)*2*S)+' '+f(p[1]-7*S*Math.sin(i*1.44))).join('L'),fill:'none',stroke:c.lit>.5?'#FF8A00':'#8A8F9C','stroke-width':3},G);}
    const globe=(x,col,a,al)=>{circ(x,h,c.RG,{fill:col,'fill-opacity':f(a*al),stroke:W,'stroke-opacity':f(.75*al),'stroke-width':2.6});};
    if(c.hx>-300&&c.tube){const [y0,y1,r]=c.tube,x=c.hx,p=B.at(x,(y0+y1)/2),v=q=>B.at(x,q)[1],rs=(a,b,w,f0)=>el('rect',{x:f(p[0]-w*S),y:f(v(b)),width:f(2*w*S),height:f(v(a)-v(b)),rx:4,fill:f0},G),b0=B.at(x,0);
      el('ellipse',{cx:f(b0[0]),cy:f(b0[1]),rx:f(46*S),ry:f(24*S),fill:D},G);if(c.heat>.01)el('ellipse',{cx:f(p[0]),cy:f(p[1]),rx:f(120*S),ry:f((v(y0)-v(y1))*.62),fill:rad('gt',[[0,c.hot,.62],[1,c.hot,0]]),opacity:f(c.heat)},G);
      const m0=lerp(y0,y1,.24),m1=lerp(y0,y1,.76),n=r*.56,P2=(dx,y)=>f(p[0]+dx*S)+' '+f(v(y)),pa=k=>'M'+P2(-r*k,y0)+'L'+P2(-r*k,m0-16)+'L'+P2(-n*k,m0+10)+'L'+P2(-n*k,m1-10)+'L'+P2(-r*k,m1+16)+'L'+P2(-r*k,y1)+'L'+P2(r*k,y1)+'L'+P2(r*k,m1+16)+'L'+P2(n*k,m1-10)+'L'+P2(n*k,m0+10)+'L'+P2(r*k,m0-16)+'L'+P2(r*k,y0)+'Z';
      el('path',{d:pa(1),fill:c.heat>.3?c.hot:'#A9C4F2','fill-opacity':c.heat>.3?.85:.2,stroke:W,'stroke-opacity':.7,'stroke-width':2.4,'stroke-linejoin':'round'},G);if(c.heat>.3)el('path',{d:pa(.42),fill:'#fff','fill-opacity':.85},G);rs(9,y0+8,22,D);rs(y1-8,y1+20,22,D);}
    else if(c.hx>-300){stand(c.hx,h-c.RG);src(c.hx,c.RG,c.heat*.8,1);globe(c.hx,c.hot,.12+.62*c.heat,1);}
    if(c.slit>.5){poly([[g.xs,0,-130],[g.xs,330,-130],[g.xs,330,130],[g.xs,0,130]],{fill:D2,stroke:W,'stroke-opacity':.5,'stroke-width':1.6});line([g.xs,h,-wb],[g.xs,h,wb],{stroke:c.bm>.02?BM:'#000','stroke-width':f(7*S),'stroke-linecap':'butt'});}
    const x0=c.bx0,xf=lerp(x0,Ax,c.bf);
    if(!c.scope&&c.bm>.01&&c.bf>.01){poly([[x0,h,-wb],[xf,h,-wb],[xf,h,wb],[x0,h,wb]],{fill:BM,'fill-opacity':f((print?.42:.30)*c.bm)});}
    if(c.scope){const [a,b,r]=c.scope;stand((a+b)/2,h);const pr=(x0,x1,q,o)=>{const u=B.at(x0,h),w=B.at(x1,h);el('rect',Object.assign({x:f(u[0]),y:f(u[1]-q*S),width:f(w[0]-u[0]),height:f(2*q*S),rx:5,stroke:W,'stroke-opacity':.6,'stroke-width':2.2},o),G);};
      if(c.bm>.01)line([c.bx0,h],[a,h],{stroke:BM,'stroke-width':f(9*S),'stroke-opacity':f(.8*c.bm),'stroke-linecap':'butt'});pr(b,b+30,21,{fill:D});pr(a,b,r,{fill:print?'#8e8e93':'#3A4050'});pr(a-6,a+12,r+4,{fill:print?'#6e6e73':'#596073'});pr(b-14,b+2,r+4,{fill:print?'#6e6e73':'#596073'});}
    if(c.cold>.01){stand(g.xc,h-c.RG);globe(g.xc,print?'#A9C4F2':'#6D92D8',.24,c.cold);}
    if(!c.scope&&c.bm>.01&&c.bf>.01)line([x0,h,wb],[xf,h,wb],{stroke:BM,'stroke-width':f(6.5*S),opacity:f(c.bm)});
    if(c.prism){const a=g.a/2,yb=g.yb,yt=yb+g.a*.8660254,z=g.zp,tri=q=>[[g.xp-a,yb,q],[g.xp,yt,q],[g.xp+a,yb,q]];poly([[g.xp-46,0,52],[g.xp+46,0,52],[g.xp+46,yb,52],[g.xp-46,yb,52]],{fill:D});
      if(c.card>.01&&c.cs>-200){const X=g.xp-a-18,q=c.cs;poly([[X,0,q-108],[X,318,q-108],[X,318,q+108],[X,0,q+108]],{fill:print?'#5c5c61':'#0B0D12',stroke:W,'stroke-opacity':.6,'stroke-width':1.8,opacity:f(c.card)});}
      const lg=el('linearGradient',{id:id+'pg',x1:0,y1:0,x2:1,y2:1},d);el('stop',{offset:0,'stop-color':print?'#BFD6F5':'#CFE4FF','stop-opacity':.42},lg);el('stop',{offset:1,'stop-color':'#fff','stop-opacity':.10},lg);
      const pl={fill:'url(#'+id+'pg)',stroke:W,'stroke-opacity':.8,'stroke-width':2.4};poly([[g.xp,yt,-z],[g.xp+a,yb,-z],[g.xp+a,yb,z],[g.xp,yt,z]],pl);poly([[g.xp,yt,-z],[g.xp-a,yb,-z],[g.xp-a,yb,z],[g.xp,yt,z]],{fill:'none',stroke:W,'stroke-opacity':.35,'stroke-width':1.6});poly(tri(z),pl);}
    const u2=nm=>(nm-400)/300,E=u=>[lerp(op.E0[0],op.E1[0],u),lerp(op.E0[1],op.E1[1],u)],em=c.w[1]>.5,ab=c.w[2]>.5;
    if(c.plate){poly([[g.x0-26,g.yp,-118],[g.x1+26,g.yp,-118],[g.x1+26,g.yp,118],[g.x0-26,g.yp,118]],{fill:print?'#EDEEF2':'#6B7280',stroke:W,'stroke-opacity':.7,'stroke-width':1.8});const w=g.x1-g.x0,sl=(a,b,col,o={})=>poly([[g.x0+w*a,g.yp,-wb],[g.x0+w*b,g.yp,-wb],[g.x0+w*b,g.yp,wb],[g.x0+w*a,g.yp,wb]],Object.assign({fill:col},o));
      if(c.on>.5){if(em){sl(0,1,'#0B0D12');c.lines.forEach(l=>sl(u2(l[0])-.005,u2(l[0])+.005,css(l[0])));}else{for(let i=0;i<60;i++)sl(i/60,(i+1.05)/60,css(400+5*(i+.5)),{stroke:'none'});if(ab)c.lines.forEach(l=>sl(u2(l[0])-.005,u2(l[0])+.005,'#000'));}}}
    if(c.fn>.01){const q=(u,s)=>{const e=E(u),x=lerp(g.x0,g.x1,u);return [lerp(e[0],x,s),lerp(e[1],g.yp,s),wb];},s=c.fn;if(em)c.lines.forEach(l=>{const u=u2(l[0]);line(q(u,0),q(u,s),{stroke:css(l[0]),'stroke-width':f(3*S)});});else{for(let i=0;i<30;i++)poly([q(i/30,0),q((i+1)/30,0),q((i+1.04)/30,s),q(i/30,s)],{fill:css(400+10*(i+.5)),'fill-opacity':.82});if(ab)c.lines.forEach(l=>{const u=u2(l[0]);line(q(u,.1),q(u,s),{stroke:'#000','stroke-width':f(2.2*S)});});}
      const p0=E(.5);line([Ax,h,wb],[p0[0],p0[1],wb],{stroke:BM,'stroke-width':f(4*S),opacity:.9});}
    return true;};
  return B;};
let uid=0;
/* 파장(nm) → 그 빛의 색(가시광선 어림, 양 끝은 어둡게) */
const rgb=n=>{let r=0,g=0,b=0;if(n<440){r=(440-n)/60;b=1;}else if(n<490){g=(n-440)/50;b=1;}else if(n<510){g=1;b=(510-n)/20;}else if(n<580){r=(n-510)/70;g=1;}else if(n<645){r=1;g=(645-n)/65;}else r=1;const k=n<420?.5+.5*(n-380)/40:n>680?.55+.45*(780-n)/100:1;return [r,g,b].map(v=>Math.round(255*Math.pow(clamp(v*k,0,1),.8)));},css=n=>'rgb('+rgb(n).join(',')+')';
make.css=css;make.rgb=rgb;make.GEO=GEO;
/* 작은 그림(SVG): 방전관과 백열등. (부모, 요소 만드는 함수, {x,y 왼쪽 위, w,h 크기, col 빛의 색, lit 켬 0~1, dark 어두운 바탕인지}) → 그룹 */
make.tube=(par,el,{x=0,y=0,w=26,h=60,col='#FF5CB0',lit=1,dark=0}={})=>{const id='bt'+(++uid),G=el('g',{transform:'translate('+x+' '+y+')'},par),d=el('defs',{},G),f=v=>(+v).toFixed(1),c=w/2,W=dark?'#E6EDFA':'#6e6e73';
  const g=el('radialGradient',{id,cx:.5,cy:.5,r:.5},d);[[0,.75],[.5,.28],[1,0]].forEach(a=>el('stop',{offset:a[0],'stop-color':col,'stop-opacity':a[1]},g));
  if(lit>0)el('ellipse',{cx:f(c),cy:f(h/2),rx:f(w*1.05),ry:f(h*.60),fill:'url(#'+id+')',opacity:lit},G);
  const cap=h*.10,R=w*.33,n=w*.19,y0=cap*.8,y1=h-cap*.8,a=h*.27,b=h*.73,q=h*.045,P=(k)=>'M'+[[c-R*k,y0],[c-R*k,a-q],[c-n*k,a+q],[c-n*k,b-q],[c-R*k,b+q],[c-R*k,y1],[c+R*k,y1],[c+R*k,b+q],[c+n*k,b-q],[c+n*k,a+q],[c+R*k,a-q],[c+R*k,y0]].map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';
  el('path',{d:P(1),fill:lit>.3?col:'#A9C4F2','fill-opacity':lit>.3?.9:.35,stroke:W,'stroke-width':1.6,'stroke-linejoin':'round'},G);if(lit>.3)el('path',{d:P(.44),fill:'#fff','fill-opacity':.9},G);
  [0,h-cap].forEach(v=>el('rect',{x:f(c-w*.40),y:f(v),width:f(w*.80),height:f(cap),rx:2.5,fill:dark?'#8A92A6':'#48484a'},G));return G;};
make.lamp=(par,el,{x=0,y=0,w=36,h=50,lit=1,dark=0}={})=>{const id='bl'+(++uid),G=el('g',{transform:'translate('+x+' '+y+')'},par),d=el('defs',{},G),f=v=>(+v).toFixed(1),c=w/2,r=w*.44,cy=r+1,W=dark?'#E6EDFA':'#6e6e73';
  const g=el('radialGradient',{id,cx:.5,cy:.5,r:.5},d);[[0,.8],[.5,.30],[1,0]].forEach(a=>el('stop',{offset:a[0],'stop-color':'#FFC76A','stop-opacity':a[1]},g));if(lit>0)el('circle',{cx:f(c),cy:f(cy),r:f(r*2),fill:'url(#'+id+')',opacity:lit},G);
  const by=h*.74;el('path',{d:'M'+f(c-r*.42)+' '+f(by)+'C'+f(c-r*.44)+' '+f(cy+r*.95)+' '+f(c-r)+' '+f(cy+r*.72)+' '+f(c-r)+' '+f(cy)+'A'+f(r)+' '+f(r)+' 0 1 1 '+f(c+r)+' '+f(cy)+'C'+f(c+r)+' '+f(cy+r*.72)+' '+f(c+r*.44)+' '+f(cy+r*.95)+' '+f(c+r*.42)+' '+f(by)+'Z',fill:lit>.3?'#FFF0CF':'#DDE3EE',stroke:W,'stroke-width':1.6},G);
  el('path',{d:'M'+f(c-r*.42)+' '+f(cy+2)+'l'+f(r*.21)+' '+f(-r*.34)+'l'+f(r*.21)+' '+f(r*.34)+'l'+f(r*.21)+' '+f(-r*.34)+'l'+f(r*.21)+' '+f(r*.34),fill:'none',stroke:'#FF8A00','stroke-width':2.2,'stroke-linejoin':'round'},G);
  el('rect',{x:f(c-r*.46),y:f(by),width:f(r*.92),height:f(h-by),rx:3,fill:dark?'#8A92A6':'#48484a'},G);return G;};make.optics=optics;return make;
})();
