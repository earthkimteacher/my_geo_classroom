/* ═══ 수업용 '원시 지구' 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   미행성체가 부딪혀 달아오른 원시 지구 → 마그마 바다 → 핵과 맨틀 → 검은 원시 지각 → 낮은 곳부터 물이 찬 원시 바다를 공 하나로 그린다. 앞쪽 위를 도려내 속을 보인다.
   실제 지구의 대륙 모양은 쓰지 않는다(땅의 높낮이는 무늬로 만든 가상의 것). neb-kit.js(그림판)에 끼워 쓰는 묶음. 처음 쓴 수업: 통합과학1/II.1.2stars.html

   [불러오기] 수업 파일 <head>에서 gl-kit.js · neb-kit.js 다음 줄

   [쓰는 법]  자리와 크기는 모두 무대 px(1920×1080, y는 아래로). 입자(atom-kit.js) · 별(star-kit.js)과 같은 방식
     const P=ProtoKit(()=>N);                      // N = NebKit(K)
     프레임마다: P.clear(); P.rock({…}); P.earth({x,y,r,melt:1,…}); P.lens({…});      넣은 순서대로 그려짐(나중 것이 위)
     N.frame({cam,items:[바탕, P, A],time:t});     // P 자신이 그릴 물체
   [지구]  P.earth(o)
     x,y,r 자리와 반지름   a 불투명도(1)   sun 해가 있는 쪽 [오른쪽, 위, 보는 쪽]
     hot [[방향 [x,y,z](지구 자리), 뜨거운 정도 0~1, 크기(반지름의 배)], …]  충돌해 달아오른 곳 10개까지. 방향은 P.dir(o,화면x,화면y)로 구함
     melt 녹은 정도 0~1 (0 돌덩이 · 1 전체가 녹음, 겉에서 속으로)      sep 무거운 물질과 가벼운 물질이 나뉜 정도 0~1 (0이면 속이 고르게 섞여 있음)
     rc 핵의 반지름(0~1, 0이면 핵이 없음)      cool 지표면이 식어 지각이 된 정도 0~1      sea 물이 찬 높이 0~1 (.5면 낮은 곳 절반쯤)      cloud · rain 구름과 비 0~1
     open 도려낸 각(°, 반너비)   yaw 도려낸 곳이 향하는 쪽(°, + 오른쪽)   el 위에서 내려다본 각(°)      * 위쪽 절반만 도려냄. open 0이면 자르지 않음. 핵은 자르지 않고 공으로 남음
   [이름표 · 알갱이의 자리]  P.at(o,면,d,각도) → [x, y, 보임 0|1] : 면 1 오른쪽 세로 단면 · -1 왼쪽 세로 단면(각도 0 옆 · 90 위) · 0 바닥 단면(각도 0 가운데, + 오른쪽)
   [미행성체]  P.rock({x,y,r,seed,spin,a,warm:0~1 지구의 붉은 빛을 받는 정도,wx,wy 지구가 있는 쪽, sun})
   [돋보기]  P.lens({x,y,r,a, kind:0 마그마 속 | 1 비가 내려 물이 고이는 땅 → 바닷속, wl 물의 높이 0~1, dive 물속으로 들어간 정도 0~1, life 생명체 0~1})  테두리는 부르는 쪽에서 그림
   [고정 그림]  P.svg(그룹, 도우미)  그래픽 카드를 못 쓰거나 인쇄일 때 지금 담긴 것을 같은 자리에 SVG로. 도우미 = (태그,속성,부모)→요소
   [알아 둘 것]  지각의 두께 · 땅의 높낮이 · 물의 깊이는 크게 과장되어 있다(각주에 밝힐 것) */
window.ProtoKit=(()=>{
'use strict';
const D=Math.PI/180;
const VS=`uniform vec4 uB;out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;q=p*uB.w;vec2 w=uB.xy+vec2(q.x,-q.y)*uB.z;gl_Position=vec4(w.x/960.-1.,1.-w.y/540.,0.,1.);}`;
/* 공용: 무늬, 용암의 색 */
const COM=`in vec2 q;out vec4 o;uniform sampler3D uN;uniform float uT;
vec4 N(vec3 p){return textureLod(uN,p,0.);}
vec3 lava(float t){vec3 c=mix(vec3(.018,.004,.003),vec3(.20,.018,.006),smoothstep(0.,.30,t));c=mix(c,vec3(.74,.095,.012),smoothstep(.26,.56,t));c=mix(c,vec3(1.20,.30,.030),smoothstep(.52,.82,t));return mix(c,vec3(1.75,.86,.20),smoothstep(.80,1.14,t));}
float h1(float n){return fract(sin(n*127.1+31.7)*43758.5453);}
`;
const FE=COM+`uniform mat3 uM;uniform vec3 uL;uniform vec4 uA,uC,uW,uH[10];uniform int uHn,uQ;
float raw(vec3 n){return N(n*.185+.31).x*.62+N(n*.45+.77).x*.30+N(n*1.05+.13).x*.08;}
float ht(vec3 n){return clamp((raw(n)-.345)/.31,0.,1.);}
/* 충돌한 곳의 열(겉과 속이 같은 식) */
float heat(vec3 s){float h=0.;for(int i=0;i<uHn;i++){float z=length(uH[i].xyz);vec3 d=s-uH[i].xyz/z*.985;h+=uH[i].w*exp(-dot(d,d)/(z*z)*(1.+1.1*(N(s*.9+float(i)*.3).x-.5)));}return h;}
/* 구덩이: 높이의 기울기와 높이 */
vec4 crat(vec3 n,float F,float cut){vec3 p=n*F,b=floor(p);vec4 r=vec4(0.);for(int i=0;i<27;i++){vec3 c=b+vec3(i%3-1,(i/3)%3-1,i/9-1);vec3 h=fract(sin(vec3(dot(c,vec3(127.1,311.7,74.7)),dot(c,vec3(269.5,183.3,246.1)),dot(c,vec3(113.5,271.9,124.6))))*43758.5453);if(h.x<cut)continue;vec3 k=c+.5+(h-.5)*.9;float kl=length(k);if(abs(kl-F)>.62)continue;k*=F/kl;vec3 d=p-k;float R=.14+.40*h.y*h.y*h.y,l=length(d)/R;l*=1.+.16*(N(n*1.7+h).x-.5)*2.;if(l>1.75)continue;
  float bowl=l<1.?(smoothstep(.25,1.,l)-1.)*.75:0.,rim=exp(-pow((l-1.)/.22,2.))*.38;float g=(l<1.&&l>.25?2.1*sin((l-.25)*4.19):0.)-rim*2.*(l-1.)/.0484;r+=vec4(d/max(length(d),1e-3)*g,bowl+rim);}return r;}
vec3 nrm(vec3 n,float am){float e=.010,h=raw(n);vec3 g=vec3(raw(n+vec3(e,0,0))-h,raw(n+vec3(0,e,0))-h,raw(n+vec3(0,0,e))-h)/e;g-=n*dot(g,n);return normalize(n-g*am);}
float molten(vec3 n){float t=uT;vec3 w=vec3(N(n*.34+t*.0045).x,N(n*.34+.41-t*.0035).x,N(n*.34+.73).x)-.5;vec3 k=n+w*.62;float a=N(k*.62+vec3(0.,t*.0075,0.)).y,b=N(k*1.65-vec3(t*.009,0.,t*.004)).y,c=N(k*.30+.2).x,pl=N(k*.95+vec3(t*.006,0.,.5)).z;return .10+.66*a+.30*b+(c-.5)*.80-.42*smoothstep(.50,.80,pl);}
float cloudD(vec3 n){vec3 w=vec3(N(n*.23+vec3(uT*.0022,0.,0.)).x,N(n*.23+.4).x,N(n*.23+.8).x)-.5;vec3 k=n*vec3(1.,1.5,1.)+w*1.0+vec3(uT*.0035,0.,0.);return clamp((N(k*.42+.2).x*.62+N(k*1.05).x*.25+N(k*2.6).w*.13-.575+.085*uC.y)*5.,0.,1.);}
/* 겉모습. n = 지구 자리의 방향, mu = 보는 쪽으로 향한 정도, V = 보는 쪽 */
vec3 skin(vec3 n,float mu,vec3 V){float dl=dot(n,uL),day=smoothstep(-.12,.75,dl),amb=.055;vec3 c;
 float ho=uA.z<.98?heat(n):0.,m=smoothstep(.0,.30,uA.x*(1.62+ho*.5)-.32+(N(n*.55+.6).x-.5)*1.1*uA.x*(1.-uA.x)*2.);
 vec3 rock=vec3(0.);if(m<.99||uA.z>.01){
  if(uA.z<.01){vec4 k=crat(n,3.0,.25);vec3 g=k.xyz,g2=crat(n,7.0,.25).xyz*.60;g+=g2;g-=n*dot(g,n);vec3 nn=normalize(nrm(n,1.25)-g*.52+(vec3(N(n*3.1).w,N(n*3.1+.37).w,N(n*3.1+.71).w)-.5)*.42);float d=max(dot(nn,uL),0.);float al=.135+.12*(N(n*.6).x-.5)+.07*(N(n*2.4).w-.5)+k.w*.045;rock=vec3(1.05,.88,.74)*al*(d*2.1+amb+.10*mu);}
  else{float hh=ht(n);vec3 nn=nrm(n,2.6);float d=max(dot(nn,uL),0.),hv=max(dot(nn,normalize(uL+V)),0.);float al=max(.007+.019*hh+.016*(N(n*1.9+.3).w-.5),.003);vec3 bas=vec3(.98,.95,.96)*al*(d*2.5+amb*1.3)+vec3(.8,.85,1.)*pow(hv,22.)*.055*d;
   /* 아직 식지 않은 틈 */
   vec3 w=vec3(N(n*.5).x,N(n*.5+.3).x,N(n*.5+.6).x)-.5;float cr=N(n*.85+w*.35).y*.7+N(n*2.1+w*.5).y*.3;float gl=smoothstep(.62,.95,cr+(1.-uA.z)*.55-.10)*(1.-smoothstep(.55,.98,uA.z));
   rock=bas+lava(.45+.6*gl)*gl*1.1;
   /* 낮은 곳을 채운 물 */
   float dp=uA.w-hh;if(uA.w>0.&&dp>-.02){float e=smoothstep(0.,.018,dp);vec3 wn=normalize(n+(vec3(N(n*5.+uT*.010).w,N(n*5.+.3-uT*.012).w,N(n*5.+.6).w)-.5)*.055+(vec3(N(n*13.+uT*.02).w,N(n*13.+.3).w,N(n*13.+.6-uT*.02).w)-.5)*.03);float dw=max(dot(n,uL),0.),sp=pow(max(dot(wn,normalize(uL+V)),0.),170.)*3.2+pow(max(dot(wn,normalize(uL+V)),0.),20.)*.24,fr=pow(1.-max(dot(n,V),0.),4.);
    vec3 wa=mix(vec3(.030,.095,.110),vec3(.0050,.026,.056),1.-exp(-dp*13.))*(dw*1.9+amb)+vec3(.20,.30,.42)*fr*day*.55+vec3(1.,.95,.86)*sp*smoothstep(0.,.2,dw);
    wa+=vec3(.40,.50,.52)*smoothstep(.018,.003,dp)*(dw*.40+.02);rock=mix(rock,wa,e);}}}
 vec3 mg=vec3(0.);if(uA.z<.99)mg=lava(molten(n)+ho*.75*uA.x)*(.36+.64*mu);if(uA.x<.99){float hs=clamp(ho*1.05+(N(n*1.1+.4).y-.45)*.50*smoothstep(.0,.3,ho),0.,1.05);rock=rock*(1.-.75*smoothstep(.06,.5,hs))+lava(hs)*smoothstep(.10,.34,hs)*(.55+.45*mu);}
 float mm=m*(1.-smoothstep(.30,.62,uA.z*1.15+(N(n*.9+w3(n)).z-.55)*1.1*(1.-uA.z)));if(uA.z<.01)mm=m;
 c=mix(rock,mg,mm);
 if(uC.y>.003){float k=cloudD(n)*uC.y,sh=cloudD(normalize(n+uL*.045))*uC.y;c*=1.-.62*sh*(1.-k);float d2=max(dot(normalize(n+(vec3(N(n*1.05+.2).x,N(n*1.05+.5).x,N(n*1.05+.8).x)-.5)*.8),uL),0.);vec3 cl=vec3(.80,.82,.86)*(d2*.95+.10)*(1.-.30*uC.z);c=mix(c,cl,clamp(k*1.15,0.,.94));}
 /* 대기: 녹았을 때 붉고, 식은 뒤 뿌연 푸른빛 */
 float rim=pow(1.-mu,3.2);c+=mix(vec3(.85,.20,.04)*uA.x*(1.-uA.z),vec3(.20,.31,.46)*day,uA.z)*rim*.62;return c;}
/* 단면. s = 자리, fn = 단면의 향한 쪽, sh = 면마다의 밝기 */
vec3 cut(vec3 s,float sh,vec3 V){float r=length(s);vec3 n=s/max(r,1e-4);float hh=ht(n),DP=.066*uA.z,top=1.-DP*(1.-hh),wt=1.-DP*(1.-uA.w);
 if(uA.z>.02&&r>top){if(r<wt&&uA.w>0.){float d=(wt-r)/DP;vec3 w=mix(vec3(.085,.36,.50),vec3(.020,.135,.27),clamp(d*1.5,0.,1.));w+=vec3(.42,.62,.70)*smoothstep(.0045,.0012,wt-r);return w*(.75+.25*sh);}return skin(n,.8,V)*.9;}
 float cb=.895+.020*(N(n*.8+.4).x-.5)*2.,g1=N(s*.55+vec3(uT*.005,-uT*.007,0.)).x,g2=N(s*1.4-vec3(uT*.010,0.,uT*.008)).y,g3=N(s*3.4+.2).w;
 /* 섞여 있는 돌: 겉이 먼저 달아오름 */
 float ho=uA.x<.99?heat(s):0.,m=smoothstep(.05,.34,uA.x*1.62-.62*(1.-smoothstep(.10,1.,r))+(g1-.5)*.8*(1.-uA.x)+ho*.95-.14);
 float g4=N(s*1.15+.6).z;vec3 rk=mix(vec3(.128,.094,.074),vec3(.082,.066,.060),smoothstep(.35,.7,g4))*(.55+.95*g3)*(.75+.7*g1)*(.72+.5*smoothstep(.10,.32,g4))+vec3(.085,.014,.004)*(.6+.8*g2)*(1.-r*.45);
 float f=.52+.44*(g1-.5)*2.+.30*(g2-.42)+.10*(1.-r);vec3 mg=lava(clamp(f,.30,.98))*.92;if(uA.x<.99)mg=mix(lava(.26+.62*min(ho,1.2)+.2*(g2-.5)),mg,smoothstep(.45,1.,uA.x));
 vec3 c=mix(rk,mg,m);
 /* 나뉜 뒤의 맨틀: 고르고 조금 어두움. 식으면 더 어두운 붉은 갈색 */
 vec3 mt=lava(.50+.20*(g1-.5)*2.+.15*(g2-.42)-.10*smoothstep(.55,1.,r))*.80,m2=mix(vec3(.36,.066,.017),vec3(.185,.030,.013),smoothstep(.5,.95,r))*(.45+.75*g1+.55*g2);
 c=mix(c,mix(mt,m2,smoothstep(.15,.9,uA.z)),uA.y);
 /* 마그마 바다: 겉의 녹은 층이 더 밝음 */
 float ol=smoothstep(.84,.90,r)*uA.x*uA.y*(1.-smoothstep(0.,.45,uA.z));c=mix(c,lava(.80+.22*(g2-.4))*.95,ol*.85);
 if(uA.z>.02){cb=mix(1.01,cb,smoothstep(.12,.92,uA.z));float k=smoothstep(cb-.006,cb+.006,r);vec3 kr=vec3(.012,.011,.012)*(.75+.8*g3)*(1.+1.4*smoothstep(top-.012,top,r));kr+=vec3(.55,.10,.015)*exp(-(r-cb)*70.)*.35;c=mix(c,kr,k);}
 float rc=uC.x;if(rc>.01)c*=mix(1.,.62,exp(-max(r-rc,0.)*26.));
 if(uA.z<.02)c*=mix(.62,1.,smoothstep(0.,.012,1.-r));
 return c*sh;}
/* 핵: 녹은 철(회색 금속), 둘레의 마그마 빛을 비춤 */
vec3 core(vec3 p,vec3 V){vec3 n=normalize(p);vec3 w=vec3(N(n*.4+uT*.006).x,N(n*.4+.4).x,N(n*.4+.7-uT*.005).x)-.5;float s=N(n*vec3(.55,1.3,.55)+w*.9+vec3(uT*.008,0.,0.)).y,b=N(n*1.7+w).w;vec3 nn=normalize(n+w*.35);vec3 L=normalize(uM*vec3(-.35,.62,.70)),hv=normalize(L+V);float d=max(dot(nn,L),0.),fr=pow(1.-max(dot(n,V),0.),2.4);
 vec3 st=vec3(.262,.275,.305);return st*(.13+1.0*d)*(.55+.85*s+.25*(b-.5))+vec3(1.,.98,.93)*pow(max(dot(nn,hv),0.),30.)*.55+vec3(1.05,.30,.05)*(fr*1.05+.035);}
void main(){float r=length(q),px=max(fwidth(r),1e-4);vec3 c=vec3(0.);float cv=0.;vec3 V=uM*vec3(0.,0.,1.);
 float al=uW.x,sa=sin(al),ca=cos(al);vec3 nA=vec3(-ca,0.,sa),nB=vec3(ca,0.,sa);
 if(r<1.+px){vec2 dx=dFdx(q),dy=dFdy(q);vec3 d=uM*vec3(0.,0.,-1.);
  for(int i=0;i<uQ;i++){vec2 j=uQ==1?vec2(0.):vec2(i&1,(i>>1)&1)*.5-.25;vec2 p=q+dx*(j.x+j.y*.5)+dy*(j.y-j.x*.5);float l=length(p);if(l>.9995)p*=.9995/l;float z=sqrt(1.-dot(p,p));vec3 s=uM*vec3(p,z);
   if(al>.01&&dot(s,nA)>0.&&dot(s,nB)>0.&&s.y>0.){float t=9.,sh=1.;float a=dot(d,nA),b=dot(d,nB);if(a<0.){float v=-dot(s,nA)/a;if(v<t){t=v;sh=.86;}}if(b<0.){float v=-dot(s,nB)/b;if(v<t){t=v;sh=1.;}}if(d.y<0.){float v=-s.y/d.y;if(v<t){t=v;sh=.72;}}
    float B=dot(s,d),C=B*B-(1.-uC.x*uC.x);if(uC.x>.004&&C>0.&&-B-sqrt(C)<t){c+=core(s+d*(-B-sqrt(C)),V);cv+=1.;}
    else if(t<2.*z){vec3 h=s+d*t;c+=cut(h,sh,V);cv+=1.;}else cv+=0.;}
   else{c+=skin(s,z,V);cv+=1.;}}
  float m=1.-smoothstep(1.-px,1.+px,r),k=1./float(uQ);c*=k*m;cv*=k*m;}
 /* 둘레: 대기의 빛 */
 vec3 w=vec3(0.);float wa=0.;if(r>1.-px){float g=max(r-1.,0.);vec3 e=uM*vec3(q/r,0.);float gone=al>.01&&dot(e,nA)>0.&&dot(e,nB)>0.&&e.y>0.?1.:0.,day=smoothstep(-.35,.6,dot(e,uL));
  w=(vec3(1.05,.24,.045)*uA.x*(1.-uA.z)*(exp(-g*30.)*.60+exp(-g*11.)*.055)+vec3(.22,.36,.56)*uA.z*day*(exp(-g*40.)*.42+exp(-g*14.)*.03))*(1.-.85*gone)*uW.z;
  float f=smoothstep(1.-px,1.+px,r);w*=f;wa*=f;}
 o=vec4((c+w*(1.-cv))*uC.w,clamp(cv+wa*(1.-cv),0.,1.)*uC.w);}`.replace('w3(n)','vec3(.2)');
/* 미행성체: 울퉁불퉁한 돌덩이 */
const FR=COM+`uniform vec4 uS;uniform vec3 uG,uSu;
vec3 R(vec3 p){float a=uS.y,b=uS.y*.7+uS.x;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy;return p;}
float f(vec3 p){vec3 n=normalize(R(p));return length(p*vec3(1.,1.18,1.))-(.80+.62*(N(n*.16+uS.x*.37).x-.5)+.20*(N(n*.5+uS.x*.21).z-.55)+.05*(N(n*1.4+uS.x).w-.5));}
void main(){float z=1.15,d=0.;bool hit=false;vec3 p;for(int i=0;i<22;i++){p=vec3(q,z);d=f(p);if(d<.012){hit=true;break;}z-=max(d*.75,.012);if(z<-1.)break;}if(!hit){o=vec4(0.);return;}
 float e=.03;vec3 n=normalize(vec3(f(p+vec3(e,0,0))-d,f(p+vec3(0,e,0))-d,f(p+vec3(0,0,e))-d));vec3 L=normalize(uSu);float al=.20+.16*(N(R(p)*.9+uS.x).w-.5)+.07*(N(R(p)*.3).x-.5);
 vec3 c=vec3(1.06,.90,.76)*al*(max(dot(n,L),0.)*1.75+.045)+vec3(1.,.34,.07)*uS.z*(max(dot(n,normalize(vec3(uG.xy,.25))),0.)*.55*al*3.);o=vec4(c,1.)*uS.w;}`;
/* 돋보기 속: 0 마그마 · 1 비가 내려 물이 고이는 땅 → 바닷속의 생명체 */
const FL=COM+`uniform vec4 uA;uniform float uK;
float land(float x){float a=abs(x+.04);return -.60+.80*smoothstep(.20,.78,a)+.26*smoothstep(.55,1.05,a)+.30*(N(vec3(x*.50,.3,.2)).x-.5)+.20*(N(vec3(x*1.5,.6,.2)).x-.5)+.05*(N(vec3(x*5.,.1,.4)).w-.5);}
float cap(vec2 p,vec2 c,float a,float L,float r){p-=c;float ca=cos(a),sa=sin(a);p=vec2(p.x*ca+p.y*sa,-p.x*sa+p.y*ca);p.y+=.18*p.x*p.x/L*(ca>0.?1.:-1.);p.x-=clamp(p.x,-L,L);return length(p)-r;}
void main(){float r=length(q),px=max(fwidth(r),1e-4),m=1.-smoothstep(1.-px*1.5,1.,r);if(m<=0.){o=vec4(0.);return;}vec3 c;
 if(uK<.5){vec3 k=vec3(q*.42,.2);vec3 w=vec3(N(k*.7+vec3(0.,-uT*.010,0.)).x,N(k*.7+.4+uT*.006).x,0.)-.5;float g=N(k*1.1+w*.45).x*.6+N(k*2.6+w*.8-vec3(0.,uT*.016,0.)).y*.4;c=lava(.40+.50*(g-.30))*.72;c*=.70+.30*smoothstep(1.,.3,r);}
 else{float dv=uA.y,zo=mix(1.,.34,dv);vec2 p=q*zo+vec2(-.06*dv,mix(.02,-.30,dv));float h=land(p.x),W=mix(-.70,.10,uA.x);W+=.004*sin(p.x*40.+uT*3.)*(1.-dv);
  /* 하늘과 비 */
  float cl=smoothstep(.40,.80,p.y+.55*(N(vec3(p*.45+vec2(uT*.006,0.),.2)).x-.5)+.25*(N(vec3(p*1.2,.5)).z-.5));c=mix(mix(vec3(.34,.29,.28),vec3(.13,.145,.18),smoothstep(-.3,.6,p.y)),mix(vec3(.10,.11,.13),vec3(.30,.32,.36),N(vec3(p*.9+vec2(uT*.006,0.),.7)).x*1.2-.1),cl);
  if(dv<.95&&uA.w>0.){for(int k=0;k<3;k++){float s=34.+15.*float(k),id=floor(p.x*s+float(k)*7.3),x=fract(p.x*s+float(k)*7.3)-.5,v=1.5+.5*h1(id+float(k)*31.),y=fract(p.y*1.25+uT*v+h1(id*1.7+float(k)));c+=vec3(.42,.55,.68)*smoothstep(.30,.05,abs(x))*smoothstep(0.,.05,y)*smoothstep(.17,.09,y)*(.75-.18*float(k))*(1.-cl*.8)*uA.w*step(h1(id+9.*float(k)),.62);}}
  /* 물: 깊을수록 어두움, 위에서 드는 빛 */
  if(p.y<W){float d=W-p.y;vec3 w=mix(vec3(.070,.330,.420),vec3(.006,.040,.080),1.-exp(-d*mix(2.6,3.2,dv)));float ry=N(vec3(p.x*1.3+p.y*.35,uT*.012,.3)).y;w+=vec3(.12,.34,.40)*pow(ry,3.)*exp(-d*2.4)*1.1*dv;w+=vec3(.50,.68,.74)*smoothstep(.016*zo+.006,.002,d)*(1.-.5*dv);c=w;}
  /* 검은 땅 */
  if(p.y<h){float g=N(vec3(p*1.5,.2)).w,g2=N(vec3(p*.6,.7)).x;vec3 b=vec3(.012,.011,.012)*(.4+1.3*g+.8*g2);b+=vec3(.085,.082,.086)*smoothstep(.045,.0,h-p.y)*(p.y>W?1.:.35);if(p.y<W)b=mix(b,vec3(.008,.045,.070),.60*smoothstep(.10,.0,h-p.y)+.10*dv);c=b;}
  /* 생명체: 얇은 막에 싸인 알갱이 */
  if(uA.z>.003){for(int i=0;i<8;i++){float f=float(i),a0=h1(f*3.1),b0=h1(f*5.7+1.),c0=h1(f*7.3+2.);vec2 C=vec2(mix(-.62,.62,fract(f*.7549+.10)),mix(-.40,.66,fract(f*.5698+.21)))+.045*vec2(sin(uT*.42+f*1.9),cos(uT*.36+f*2.3));float A=(a0-.5)*2.6+.22*sin(uT*.30+f*1.3),L=.080+.070*b0,R=.056+.026*c0;
    float s=cap(q,C,A,L,R),in_=smoothstep(px,-px,s);if(s>.12)continue;float n=N(vec3((q-C)*1.6,f*.17)).w,mb=smoothstep(.016,.004,abs(s+.010)),nu=smoothstep(.013,.004,abs(cap(q,C,A,L*.72,0.)-.012-.012*sin(q.x*55.+f)));
    vec3 k=mix(vec3(.20,.42,.20),vec3(.52,.72,.30),b0)*(.55+.6*n);k+=vec3(.42,.50,.22)*nu*.55;k=mix(k,vec3(1.05,1.12,.66),mb);c=mix(c,k,in_*uA.z*mix(.80,1.,mb));c+=vec3(.20,.34,.20)*exp(-max(s,0.)*42.)*(1.-in_)*.28*uA.z;}}}
 c*=mix(1.,.72,smoothstep(.72,1.,r));o=vec4(c*m,m)*uB_a;}`.replace('uB_a','uAl').replace('uniform float uK;','uniform float uK,uAl;');
return getN=>{const L=[];
  const def={r:300,a:1,sun:[-.62,.42,.66],hot:[],melt:0,sep:0,rc:0,cool:0,sea:0,cloud:0,rain:0,open:0,yaw:0,el:16,glow:1};
  const fw=(o,s)=>{const a=o.yaw*D,e=o.el*D,x=s[0]*Math.cos(a)+s[2]*Math.sin(a),z=-s[0]*Math.sin(a)+s[2]*Math.cos(a);return [x,s[1]*Math.cos(e)-z*Math.sin(e),s[1]*Math.sin(e)+z*Math.cos(e)];};
  const mat=o=>{const M=[0,1,2].map(i=>fw(o,[+(i===0),+(i===1),+(i===2)])),m=new Float32Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[j*3+i]=M[i][j];return m;};   // 보는 쪽 → 지구 자리
  const mul=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[3+i]*v[1]+m[6+i]*v[2]),nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
  const fp=(o,f,d,deg)=>{const t=deg*D,a=o.open*D;return f?[Math.cos(t)*Math.sin(a)*d*f,Math.sin(t)*d,Math.cos(t)*Math.cos(a)*d]:[Math.sin(t)*d,0,Math.cos(t)*d];};
  const vis=(o,p)=>{if(!(o.rc>.004))return 1;const h=Math.hypot(p[0],p[1]);return h<o.rc&&p[2]<Math.sqrt(o.rc*o.rc-h*h)-.002?0:1;};   // 핵에 가려지면 0
  const S={clear(){L.length=0;return S;},on:()=>L.length>0,z:()=>0,prep(){},get list(){return L;},
    earth(o){const q=Object.assign({},def,o,{k:'e'});if(q.a>.004&&q.r>1)L.push(q);return q;},rock(o){const q=Object.assign({seed:1,spin:0,a:1,warm:0,wx:0,wy:0,sun:[-.75,.10,.62]},o,{k:'r'});if(q.a>.004&&q.r>.6)L.push(q);return q;},lens(o){const q=Object.assign({a:1,kind:1,wl:0,dive:0,life:0,rain:1},o,{k:'l'});if(q.a>.004)L.push(q);return q;},
    at(o,f,d,deg){o=Object.assign({},def,o);const p=fw(o,fp(o,f,d,deg));return [o.x+p[0]*o.r,o.y-p[1]*o.r,vis(o,p)];},
    /* 화면의 한 자리(지구 앞면) → 지구 자리의 방향. gone = 도려낸 곳 */
    dir(o,x,y){o=Object.assign({},def,o);let a=(x-o.x)/o.r,b=(o.y-y)/o.r;const l=Math.hypot(a,b);if(l>.985){a*=.985/l;b*=.985/l;}return mul(mat(o),[a,b,Math.sqrt(Math.max(0,1-a*a-b*b))]);},
    gone(o,n){const a=o.open*D;return o.open>0&&n[1]>0&&-n[0]*Math.cos(a)+n[2]*Math.sin(a)>0&&n[0]*Math.cos(a)+n[2]*Math.sin(a)>0;},
    pt(o,n){o=Object.assign({},def,o);const p=fw(o,n);return [o.x+p[0]*o.r,o.y-p[1]*o.r,p[2]];},
    add(){const N=getN();if(!N||!L.length)return;const l=N.lib,gl=l.gl,Q=l.SRC;if(!Q.protoE){Q.protoE=[l.GL.H+VS,l.GL.H+FE];Q.protoR=[l.GL.H+VS,l.GL.H+FR];Q.protoL=[l.GL.H+VS,l.GL.H+FL];}const n=l.noise();gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const T=N.time||0;
      for(const o of L){
        if(o.k==='e'){const M=mat(o),H=new Float32Array(40),hs=o.hot.filter(h=>h[1]>.01).slice(0,10);hs.forEach((h,i)=>{const d=nor(h[0]);H.set([...d.map(v=>v*h[2]),h[1]],i*4);});
          l.use('protoE',{uB:[o.x,o.y,o.r,1.5],uM:M,uL:mul(M,nor(o.sun)),uA:[o.melt,o.sep,o.cool,o.sea],uC:[o.rc,o.cloud,o.rain,o.a],uW:[o.open*D,0,o.glow,0],uH:H,uT:T,uHn:hs.length,uQ:N.lib.gl.canvas.width>900||o.r<120?4:1});}
        else if(o.k==='r')l.use('protoR',{uB:[o.x,o.y,o.r,1.25],uS:[o.seed,o.spin,o.warm,o.a],uG:[o.wx,o.wy,0],uSu:o.sun,uT:T});
        else l.use('protoL',{uB:[o.x,o.y,o.r,1.02],uA:[o.wl,o.dive,o.life,o.rain],uK:o.kind,uAl:o.a,uT:T});
        l.tx('uN',n,0,l.T3());l.quad();}},
    svg(g,el){const f=v=>(+v).toFixed(1),id='pk'+Math.random().toString(36).slice(2,8),d=el('defs',{},g);let n=0;const mix=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
      const rg=(st,at)=>{const k=id+n++,q=el('radialGradient',Object.assign({id:k},at||{cx:.36,cy:.32,r:.78}),d);st.forEach(s=>el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]??1},q));return 'url(#'+k+')';};
      L.forEach(o=>{const G=el('g',{opacity:(+o.a).toFixed(2)},g);
        if(o.k==='r'){const P=[];for(let i=0;i<9;i++){const a=i/9*2*Math.PI+o.spin,v=Math.sin((o.seed*7+i)*12.99)*43758.5,r=o.r*(.68+.34*(v-Math.floor(v)));P.push(f(o.x+r*Math.cos(a))+','+f(o.y+r*Math.sin(a)));}el('polygon',{points:P.join(' '),fill:'#8F8072',stroke:'#5F5349','stroke-width':2,'stroke-linejoin':'round'},G);return;}
        if(o.k==='l'){const c=el('clipPath',{id:id+n},d);el('circle',{cx:f(o.x),cy:f(o.y),r:f(o.r)},c);const Q=el('g',{'clip-path':'url(#'+id+n+++')'},G),R=o.r;if(o.kind<.5){el('circle',{cx:f(o.x),cy:f(o.y),r:f(R),fill:rg([[0,'#F58A2E'],[1,'#B5421A']])},Q);return;}
          const dv=o.dive>.5;el('circle',{cx:f(o.x),cy:f(o.y),r:f(R),fill:dv?rg([[0,'#4FA3BD'],[1,'#0E3E58']],{cx:.5,cy:.1,r:1}):'#6C7280'},Q);if(!dv){const w=o.y-R*(-.62+.72*o.wl);el('rect',{x:f(o.x-R),y:f(w),width:f(2*R),height:f(2*R),fill:'#2C6E8C'},Q);el('path',{d:'M'+f(o.x-R)+' '+f(o.y-R*.3)+'Q'+f(o.x-R*.6)+' '+f(o.y-R*.25)+' '+f(o.x-R*.3)+' '+f(o.y+R*.55)+'Q'+f(o.x)+' '+f(o.y+R*.75)+' '+f(o.x+R*.3)+' '+f(o.y+R*.5)+'Q'+f(o.x+R*.6)+' '+f(o.y-R*.2)+' '+f(o.x+R)+' '+f(o.y-R*.35)+'V'+f(o.y+R)+'H'+f(o.x-R)+'Z',fill:'#2A2728'},Q);for(let i=0;i<14;i++)el('line',{x1:f(o.x-R*.8+R*.12*i),x2:f(o.x-R*.8+R*.12*i),y1:f(o.y-R*(.55-.09*(i%4))),y2:f(o.y-R*(.42-.09*(i%4))),stroke:'#BFD6EA','stroke-width':3,'stroke-linecap':'round'},Q);}
          if(o.life>.01)[[-.42,-.3,-20],[.2,-.42,30],[.05,.05,8],[-.5,.32,-40],[.5,.2,60],[.18,.52,-12]].forEach(c=>el('rect',{x:f(-R*.2),y:f(-R*.075),width:f(R*.4),height:f(R*.15),rx:f(R*.075),fill:'#BFDc8A',stroke:'#F1F6C8','stroke-width':2.5,transform:'translate('+f(o.x+c[0]*R)+' '+f(o.y+c[1]*R)+') rotate('+c[2]+')'},Q));return;}
        const R=o.r,rock=[['#A28E7D','#6A594D','#2C2320'],['#4A4644','#2E2B2B','#141213']],mg=['#FFB04A','#EE6A22','#8E2412'],cs=[0,1,2].map(i=>mix(mix(rock[0][i],mg[i],o.melt),rock[1][i],o.cool));
        if(o.glow>0)el('circle',{cx:f(o.x),cy:f(o.y),r:f(R*1.08),fill:rg([[0,mix('#FF7A30','#9DB8D8',o.cool),0],[.9,mix('#FF7A30','#9DB8D8',o.cool),0],[.93,mix('#FF7A30','#9DB8D8',o.cool),.55*Math.max(o.melt,o.cool)],[1,'#ffffff',0]],{r:.5})},G);
        el('circle',{cx:f(o.x),cy:f(o.y),r:f(R),fill:rg([[0,cs[0]],[.55,cs[1]],[1,cs[2]]])},G);
        const cl=el('clipPath',{id:id+'c'+n},d);el('circle',{cx:f(o.x),cy:f(o.y),r:f(R)},cl);const E=el('g',{'clip-path':'url(#'+id+'c'+n+++')'},G);
        /* 겉의 한 곳을 두른 울퉁불퉁한 고리 */
        const blob=(lon,lat,s,fill,op,k)=>{const c=[Math.sin(lon*D)*Math.cos(lat*D),Math.sin(lat*D),Math.cos(lon*D)*Math.cos(lat*D)];if(c[2]<-.05)return;const u=nor([c[2],0,-c[0]]),v=[c[1]*u[2]-c[2]*u[1],c[2]*u[0]-c[0]*u[2],c[0]*u[1]-c[1]*u[0]],P=[];for(let i=0;i<22;i++){const a=i/22*2*Math.PI,r=s*(1+.22*Math.sin(a*3+k)+.13*Math.sin(a*5+k*2.1)),w=nor(c.map((x,j)=>x+r*(u[j]*Math.cos(a)+v[j]*Math.sin(a))));P.push(f(o.x+w[0]*R)+' '+f(o.y-w[1]*R));}el('path',{d:'M'+P.join('L')+'Z',fill,'fill-opacity':op},E);};
        if(o.melt<.5&&o.cool<.5)o.hot.forEach((h,i)=>{const p=S.pt(o,nor(h[0]));if(p[2]>0)el('circle',{cx:f(p[0]),cy:f(p[1]),r:f(R*h[2]*1.1),fill:rg([[0,'#FFF0B0',1],[.4,'#FF9A2E',.85],[1,'#FF5A1F',0]],{r:.5}),opacity:Math.min(1,h[1]).toFixed(2)},E);});
        if(o.melt>.5&&o.cool<.5)[[-50,20,.16],[-20,-35,.2],[-65,-20,.14],[25,-50,.18],[50,-25,.13],[-35,55,.13]].forEach((b,i)=>blob(b[0],b[1],b[2],i%2?'#8E2412':'#FFD27A',.45,i));
        if(o.sea>.02)[[-48,12,.30],[-14,-30,.34],[-72,-22,.22],[34,-44,.30],[62,-14,.20],[-40,58,.20],[-20,-62,.18]].forEach((b,i)=>blob(b[0],b[1],b[2]*Math.min(1,o.sea*2),'#2A5F86',.95,i*1.3));
        if(o.cloud>.05)[[-58,34,.16],[-26,-10,.14],[10,-58,.15],[52,-38,.12]].forEach((b,i)=>blob(b[0],b[1],b[2],'#F2F4F7',.7*o.cloud,i*2.2));
        if(!(o.open>1))return;
        /* 단면 */
        const arc=(fc,r)=>{const P=[[o.x,o.y]];const a0=fc?0:-o.open,a1=fc?90:o.open;for(let i=0;i<=24;i++){const p=fw(o,fp(o,fc,r,a0+(a1-a0)*i/24));P.push([o.x+p[0]*R,o.y-p[1]*R]);}return 'M'+P.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';};
        const ly=[[1,mix(mix('#8A5A3C','#F28A34',o.melt),'#322C2B',o.cool)]];if(o.cool>.3)ly.push([.915,'#C4552C']);ly.push([o.cool>.3?.8:.93,mix(mix('#7A4C34','#EE7A2C',o.melt),'#B9482A',o.cool)]);
        [[0,.80],[-1,1],[1,.9]].forEach(([fc,sh])=>ly.forEach(y=>el('path',{d:arc(fc,y[0]),fill:mix('#000000',y[1],sh),stroke:'rgba(0,0,0,.3)','stroke-width':1.5},G)));
        if(o.sea>.1)[[-1,20,44],[1,30,62]].forEach(w=>{const P=[];for(let i=0;i<=10;i++){const p=S.at(o,w[0],.985,w[1]+(w[2]-w[1])*i/10);P.push(f(p[0])+' '+f(p[1]));}el('path',{d:'M'+P.join('L'),fill:'none',stroke:'#4C9CC8','stroke-width':f(R*.03),'stroke-linecap':'round'},G);});
        if(o.rc>.01){const P=[],kc=id+'k'+n++,w=(fc,a0,a1)=>{for(let i=0;i<=24;i++){const p=S.at(o,fc,1,a0+(a1-a0)*i/24);P.push(f(p[0])+' '+f(p[1]));}};w(1,0,90);w(-1,90,0);w(0,-o.open,o.open);el('path',{d:'M'+P.join('L')+'Z'},el('clipPath',{id:kc},d));el('circle',{cx:f(o.x),cy:f(o.y),r:f(R*o.rc),fill:rg([[0,'#EEF1F6'],[.45,'#9AA5B8'],[1,'#4E586B']])},el('g',{'clip-path':'url(#'+kc+')'},G));}});}};
  return S;};
})();
