/* ═══ 수업용 그래픽 카드 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   은하(별 하나하나 + 티끌 띠), 전파 은하의 로브와 제트, 도는 성운, 빛의 물결을 그래픽 카드로 그린다. 처음 쓴 수업: 지구과학/III.2.01galaxies.html

   [불러오기] 수업 파일 <head>에 한 줄(모듈이 아니라서 파일로 직접 열어도 불러와진다)
     script 태그의 src에 ../engine/gl-kit.js (deck.css 줄 바로 뒤)

   [쓰는 법 1 — three.js(three-kit.js)와 함께]  WebGL 컨텍스트를 새로 만들지 않고 three.js의 것을 같이 쓴다(창마다 하나 그대로)
     const K=GLKit.make({gl:V.R.getContext()});              // WebGL2나 HDR 그림판을 못 쓰는 PC면 null → 원래 three.js 그림을 그릴 것
     const g=K.galaxy({kind:'S',t:.5,bar:1,seed:7});         // 물체는 한 번만 만들고
     g.set({p:[0,0,0],R:2,el:50,spin:t*.1});                 // 프레임마다 자리·크기·기울기를 넣는다
     K.attach(V,()=>[g]);                                    // V.render()가 부를 때마다 g를 먼저 그리고 그 위에 three.js 장면을 겹친다. 그릴 것이 없으면([]) 아무 일도 하지 않음
   [쓰는 법 2 — 이 도구만]  컨텍스트는 창마다 하나(GLKit.own). 장에 들어올 때 상자에 붙인다
     enter(c){const K=GLKit.own();if(!K||!K.mount(c.$('#s05-v'))){상자에 고정 그림;return;} c.loop(t=>{g.set({…});K.frame({cam:GLKit.cam({at:[0,0,0],az:0,el:20,w:8}),items:[g],time:t});});}

   [물체]  모두 만든 뒤 .set({…})으로 값을 넣는다. 자리 p와 반지름 R은 세계 길이, k = 밝기(0이면 그리지 않음)
     K.galaxy({kind:'S'|'E'|'I', t:0~1(a→c형: 감긴 정도와 은하핵의 크기), bar:0~1(막대 구조), arm:0~1(나선팔, 0이면 S0형), q:타원 은하의 짧은 쪽/긴 쪽, seed, res:무늬의 크기, n:별의 수})
        .set({p,R, el:기울기, az, roll:화면에서 기울인 각, spin:원반이 돈 각, k, t·bar·arm·q도 바꿀 수 있음(무늬를 다시 구움), star:별의 밝기, dust:티끌의 양})
     K.jet().set({p, d:축, L, w0,w1:밑과 끝의 너비, g:0~1 뻗은 정도, k, v:흐르는 빠르기, r0})      축의 양쪽으로 뻗는 물질의 흐름
     K.lobe({seed}).set(자리, 반지름, 축, 밝기)                                                   전파를 내보내는 둥근 영역
     K.clouds(성운 목록 [{r 궤도 반지름, a 처음 각, v 빠르기, t 더하는 속도, ci,si,cn,sn 궤도면, z 크기}]).set({p, ph:돈 정도, D:보는 방향, la,lr:다가오는·멀어지는 쪽의 밝기, tint, k,
        ph1:{k, x:기준 파장의 무대 x, dx:속도 1만큼의 이동(px), y:그래프 바닥, y1:내려오기 시작하는 높이, a·b:다가오는·멀어지는 쪽의 밝기, hide:[x0,y0,x1,y1] 글자가 있어 비워 둘 자리}})                           중심을 도는 성운들, ph1을 주면 성운마다 빛이 제 파장 자리로 날아감
     K.wave().set({a:[x,y],b:[x,y](무대 px), A0,A1:진폭, w0,w1:굵기, n:마루의 수, s:늘어난 배율, l0,l1:파장(nm, 색), ph:나아간 정도, k})   떠난 뒤 공간이 늘어난 만큼 길어지는 빛의 물결
     K.stars({P:[x,y,z,…],col:[색…],z:[크기…],a:[투명도…]}).set({p,S:배율,ry:돈 각(라디안),k,min,max:점의 크기 한계(px)})   자리를 정해 둔 별들(가운데가 밝고 둘레가 번짐). 별마다의 밝기는 s.L[i](0~1)를 고친 뒤 s.touch()
     새 물체: {on(), vol(D)|add(D), z(cam)}를 가진 것을 items에 넣으면 된다(D = 그리기 함수 모음)

   [알아 둘 것]
   · 빛은 HDR로 더한 뒤 빛 번짐 → 색조 맞춤을 거쳐, 바탕이 비치는 그림(미리 곱한 투명도)으로 낸다 → 장의 CSS 배경이 그대로 보인다
   · 별의 자리는 정점 셰이더가 번호로 계산한다(CPU에서 보내는 자료가 없음)
   · 화질 단계 K.lv 0~3: three-kit과 함께 쓰면 V.q를 따라가고, 혼자 쓰면 그리는 간격을 재서 저절로 바꾼다. 주소에 ?lv=2처럼 주면 고정(확인용)
   · 보이지 않는 장은 그리지 않는다(부르는 쪽의 c.loop가 장을 떠나면 멈춤). 미리보기 창(?thumb=1)은 무늬를 작게 굽는다
   · 인쇄(?print=1)는 흰 바탕이라 이 도구를 쓰지 않고 원래 그림으로 그릴 것
   · K.stat = {gpu: K.tic()과 K.toc() 사이의 그래픽 카드 시간(ms), w, h, stars}. three-kit과 함께 쓸 때는 V.render()를 이 둘로 감싸면 three.js 몫까지 재진다(혼자 쓰면 저절로) — 교사 맥에서 8 ms를 넘지 않게 */
window.GLKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),THUMB=QS.get('thumb')==='1',D2R=Math.PI/180;
const LV=[{px:1,vol:.72,st:1,n:1},{px:.8,vol:.56,st:.8,n:.6},{px:.62,vol:.46,st:.62,n:.35},{px:.5,vol:.4,st:.5,n:.2}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

/* ── 공통 GLSL ── 무대는 1920×1080 */
const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
uniform vec3 uP,uR,uU,uF;uniform vec2 uK,uC,uRes;uniform float uT,uPx;uniform sampler3D uN;
const float TAU=6.2831853;
vec3 ray(vec2 n){vec2 q=(n-uC)/uK;return normalize(uF+uR*q.x+uU*q.y);}
vec3 toCam(vec3 w){vec3 v=w-uP;return vec3(dot(v,uR),dot(v,uU),dot(v,uF));}
vec4 proj(vec3 w){vec3 c=toCam(w);return c.z<=0.?vec4(9.,9.,0.,1.):vec4(uK*c.xy+uC*c.z,0.,c.z);}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(uint i,uint s){return clamp(vec3(pcg(uvec3(i,s,77u)))*(1./4294967296.),0.,.999999);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 bb(float K){float t=K/100.;vec3 c;c.r=t<=66.?1.:clamp(1.2929*pow(t-60.,-.1332),0.,1.);c.g=t<=66.?clamp(.39008*log(t)-.63184,0.,1.):clamp(1.1299*pow(t-60.,-.0755),0.,1.);c.b=t>=66.?1.:t<=19.?0.:clamp(.54321*log(t-10.)-1.1963,0.,1.);c=pow(c,vec3(2.2));float l=dot(c,vec3(.3,.55,.15));return max(mix(vec3(l),c,1.35),0.);}
vec3 wl(float l){float x=1.065*exp(-.5*pow((l-595.8)/33.33,2.))+.366*exp(-.5*pow((l-446.8)/19.44,2.)),y=1.014*exp(-.5*pow((log(l)-log(556.3))/.075,2.)),z=1.839*exp(-.5*pow((log(l)-log(449.8))/.051,2.));vec3 c=max(mat3(3.2406,-.9689,.0557,-1.5372,1.8758,-.2040,-.4986,.0415,1.0570)*vec3(x,y,z),0.);return c/max(max(c.r,max(c.g,c.b)),.08);}
`;
const VFULL=COM+`out vec2 vN;uniform vec4 uBox;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vN=mix(uBox.xy,uBox.zw,p);gl_Position=vec4(vN,0.,1.);}`;
const FPT=`in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;o=vec4(vC.rgb*exp(-d*d*3.2)*smoothstep(1.,.75,d),0.);}`;
/* 원반의 층: 나이 많은 별 · 젊은 별 · 티끌의 두께(반지름 = 1) */
const LAY='const vec3 HH=vec3(.030,.012,.0088);const vec3 EXT=vec3(.70,1.,1.42);';
const MUV='vec2 muv(vec2 q){return vec2(q.x,-q.y)/2.2+.5;}';

const SRC={
/* 3D 잡음(이어 붙여도 이음매가 없음): r 구름 · g 뭉게 · b 실 · a 잔 구름 */
noise:[`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);gl_Position=vec4(p*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;precision highp int;uniform float uZ,uSz;out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 gh(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(17,59,101)*uint(n)))/2147483648.-1.;}
float gn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-u,u,vec3(e));r+=w.x*w.y*w.z*dot(gh(i+e,n),f-vec3(e));}return r;}
float wn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 e=ivec3(x,y,z);vec3 q=vec3(e)+gh(i+e,n)*.5+.5-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy/uSz,uZ);float a=0.,b=0.,c=0.,d=0.,w=.5;int n=4;for(int k=0;k<4;k++){float g=gn(p,n);a+=w*g;b+=w*(1.-abs(gn(p+.37,n))*2.2);n*=2;w*=.5;}
c=wn(p,5)*.6+wn(p,10)*.27+wn(p,20)*.13;d=gn(p+.61,14)*.55+gn(p+.23,28)*.35;o=vec4(a*.95+.5,c,b,d*.9+.5);}`],

/* 은하의 무늬(위에서 본 모습, 반지름 1.1까지): r 나이 많은 별 · g 젊은 별 · b 티끌 · a 별이 태어나는 붉은 성운.
   두 나선팔은 로그 나선, 막대 구조가 있으면 막대의 양 끝에서 시작한다. 티끌 띠는 팔의 안쪽 */
map:[`#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;v=p*1.1;gl_Position=vec4(p,0.,1.);}`,`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;in vec2 v;out vec4 o;uniform sampler3D uN;uniform float t,bar,arm,seed,irr,hand,knot;const float PI=3.14159265;
float h1(vec3 q){q=fract(q*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 q){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(q);q=q*2.03+vec3(7.1,3.3,5.7);a*=.5;}return s;}
float cn(float v,float a,float b){return smoothstep(a,b,v);}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
/* 흩뿌린 둥근 덩어리(성단·붉은 성운): G 촘촘함, cut 비어 있는 비율 */
float dots(vec2 p,float G,float cut,uint s){float k=0.;vec2 g=floor(p*G);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 c=g+vec2(i,j);vec3 h=vec3(pcg(uvec3(ivec3(c,int(s))+4096)))*(1./4294967296.);if(h.z<cut)continue;float u=(h.z-cut)/(1.-cut);vec2 q=(c+.1+.8*h.xy)/G-p;float r=mix(.10,.36,u*u*u)/G;k+=exp(-dot(q,q)/(r*r))*mix(.45,1.5,fract(h.z*37.));}return k;}
vec4 N(vec3 p){return texture(uN,p);}
void main(){vec2 q=v;q.y*=hand;float r=length(q);
  if(irr>.5){vec2 w=vec2(fb(vec3(q*1.6,seed)),fb(vec3(q*1.6,seed+5.)))-.5;vec2 u=q+w*1.0+(N(vec3(q*.7,seed*.1)).ra-.5)*.30;float a=.55,s;vec2 d1=mat2(cos(a),sin(a),-sin(a),cos(a))*(u-vec2(.05,-.03));float br=exp(-(d1.x*d1.x/.13+d1.y*d1.y/.030));s=br;
    vec2 d2=u-vec2(-.34,.24);s+=.55*exp(-dot(d2,d2)/.045);vec2 d3=u-vec2(.36,.30);s+=.42*exp(-dot(d3,d3)/.030);vec2 d4=u-vec2(.18,-.42);s+=.38*exp(-dot(d4,d4)/.036);
    float n=N(vec3(q*.62,seed*.13)).r,m=N(vec3(q*1.4,seed*.21)).g,f=N(vec3(q*2.4,seed*.17)).b,e=1.-smoothstep(.72,1.02,r+(n-.5)*.5),cl=smoothstep(.40,.66,n*.70+m*.36)*s;
    o=vec4((s*.24+br*.40)*e,(cl*(.22+1.9*f*f)+(dots(q,18.,.60,3u)*1.1+dots(q,44.,.58,4u)*1.0)*cl*1.25)*e,(smoothstep(.55,.80,f*.6+n*.45)*s*1.15+.10*s*m)*e,(dots(q,10.,.55,7u)*1.3+dots(q,23.,.68,8u)*1.0)*smoothstep(.08,.45,cl)*e*1.5);return;}
  float pit=radians(mix(8.5,25.,t)),k=1./tan(pit),r0=mix(.15,.115,t),bl=mix(.40,.30,t);r0=mix(r0,bl*.96,bar);
  vec2 w=vec2(fb(vec3(q*3.1,seed)),fb(vec3(q*3.1,seed+5.)))-.5,qq=q+w*(.05+.10*t)*smoothstep(.1,.5,r);qq+=(N(vec3(q*1.15,seed*.11)).ra-.5)*(.030+.05*t)*smoothstep(.12,.5,r);float R=max(length(qq),.02),th=atan(qq.y,qq.x);
  float ph=th-k*log(R/r0),A=0.,B=0.,D=0.,H=0.,sg=.012+R*(.046+.155*sin(pit));
  float st=cn(fb(vec3(cos(ph)*2.6,sin(ph)*2.6,log(R)*6.+seed)),.28,.70),cl=cn(fb(vec3(q*5.2,seed+3.)),.30,.68),fi=cn(fb(vec3(q*17.,seed+8.)),.34,.66);
  /* 팔을 따라 늘어진 실 무늬(티끌의 가닥)와 잔 덩어리 */
  vec3 sc=vec3(cos(ph),sin(ph),0.)*.34+vec3(0.,0.,log(R)*.62+seed*.1);float s1=N(sc*1.9).b,s2=N(sc*4.3+.31).b,g1=N(vec3(q*1.7,seed*.07)).g,g2=N(vec3(q*4.1,seed*.19)).g,g3=N(vec3(q*6.7,seed*.23)).b;
  for(int i=0;i<2;i++){float a=mod(ph+float(i)*PI+PI,2.*PI)-PI,s0=smoothstep(r0*.62,r0*1.25,R),d=a*R*sin(pit);A+=s0*exp(-d*d/(2.*sg*sg*.86));B+=s0*exp(-d*d/(2.*sg*sg*7.5));float v=d+sg*(.98+.9*(s1-.55)+.35*(fi-.5));D+=s0*exp(-v*v/(2.*sg*sg*.085))+.42*s0*exp(-v*v/(2.*sg*sg*1.6))*smoothstep(.56,.84,s2);H+=s0*exp(-(d-sg*.1)*(d-sg*.1)/(sg*sg*.6));}
  /* 두 팔 사이로 갈라져 나온 짧은 팔(b·c형일수록 뚜렷) */
  float a2=mod(2.*ph+PI*.9+PI,2.*PI)-PI,d2=a2*.5*R*sin(pit);A+=.40*t*smoothstep(.34,.62,R)*exp(-d2*d2/(2.*sg*sg*.5));D+=.35*t*smoothstep(.30,.55,R)*exp(-pow(d2+sg*.7,2.)/(2.*sg*sg*.07));
  float ed=mix(pow(1.-smoothstep(.10,1.,r),1.35),pow(1.-smoothstep(.62,.985,r+(cl-.5)*.09),1.2),arm),fa=exp(-r/.56),bs=.62*exp(-r/.20)+.25*exp(-r/.44);
  float c1=dots(q,30.,.55,5u),c2=dots(q,64.,.60,6u),c3=dots(q,120.,.62,9u),gr=(.42+1.25*g2*g2+.55*smoothstep(.45,.8,g3));
  float yg=arm*((A*(.36+.80*st)*gr*1.15+B*(.05+.15*st)*(.2+1.1*g1*g1))*(.45+.70*cl)*fa*1.30+A*knot*fa*(.60+.85*t)*(c1*.70+c2*.80+c3*.55)*(.30+1.0*cl));
  float ol=bs*mix(1.,.72,t)*(1.-.25*bar)*(.84+.24*st*arm)*mix(2.1,1.,arm)+arm*B*.16*fa;
  /* 막대 구조: 양 끝에서 나선팔이 시작된다. 막대를 따라 뻗은 티끌 띠 */
  float bx=abs(q.x)/bl,by=abs(q.y)/(bl*.225),be=pow(bx,3.6)+pow(by,2.),bv=exp(-be*1.1)*bar;ol*=1.-.74*bar*smoothstep(bl*1.6,bl*.7,r)*(1.-bv);ol+=bv*2.5;yg*=1.-.88*bar*smoothstep(bl*.95,bl*.55,r)*(1.-exp(-be*.5));
  float dl=exp(-pow((q.y-sign(q.x)*(bl*.075+.02*abs(q.x))-(fi-.5)*.024-(s2-.55)*.016)/.0125,2.))*smoothstep(.10,.30,bx)*(1.-smoothstep(.80,1.05,bx))*bar;
  float dk=arm*(D*(.42+.45*fi+.30*st)*(1.-smoothstep(.58,.98,r))+(cn(fb(vec3(q*8.,seed+14.)),.55,.72)*.26+smoothstep(.58,.84,s1*.55+s2*.3+g3*.2)*.60*(1.-.6*A))*smoothstep(.16,.3,r)*fa)+dl*.95;
  float hi=arm*knot*(dots(q,17.,.62,11u)*1.05+dots(q,38.,.70,12u)*.85)*H*(1.-smoothstep(.70,.96,r))*(.40+.75*t)*(.4+.8*cl);
  o=vec4(ol*ed*.8,yg*ed*.62,dk*ed,hi*ed*.8);}`],

/* 원반 은하(부피). 층이 얇아 원반면 가까이에서 촘촘하게 나누어 더하고, 티끌이 뒤쪽 빛을 가린다 */
disk:[VFULL,COM+LAY+MUV+`in vec2 vN;out vec4 o;uniform sampler2D uMap;uniform vec3 uO;uniform mat3 uM;uniform float uS,uGn,uLod,uTh;uniform vec4 uA,uBg;uniform int uNs;
vec3 ro,rd,Tr,Ac,H3;
void add(float t,float ds){vec3 p=ro+rd*t;float r=length(p.xz);vec4 m=textureLod(uMap,muv(p.xz),uLod);vec3 nz=texture(uN,vec3(p.xz*.85,p.y*1.7+.37)).rgb;float ay=abs(p.y),fd=smoothstep(1.09,.98,r)*smoothstep(.40,.24,ay);
 float wy=(nz.x-.5)*.036*smoothstep(.1,.6,r),yd=p.y-wy,hd=H3.z*(.45+1.2*nz.y);
 vec3 e=vec3(1.,.70,.41)*m.r*uA.x*exp(-ay/H3.x)+vec3(.31,.55,1.34)*m.g*uA.y*exp(-ay/H3.y)+vec3(1.,.17,.34)*m.a*uA.z*exp(-ay/H3.y);
 vec3 b=vec3(p.x,p.y/uBg.y,p.z)/uBg.x;float b2=dot(b,b);e+=mix(vec3(1.,.74,.38),vec3(1.,.57,.25),smoothstep(0.,1.2,b2))*uBg.z*exp(-5.4*pow(b2+.0010,uBg.w));
 float k=m.b*uA.w*exp(-yd*yd/(hd*hd))*(.55+.9*nz.z);
 Tr*=exp(-k*ds*EXT);Ac+=Tr*e*ds*fd;}
void main(){o=vec4(0.,0.,0.,1.);H3=HH*uTh;rd=ray(vN)*uM;ro=(uP-uO)*uM/uS;
 if(abs(rd.y)<1e-4)rd.y=1e-4;float iy=1./rd.y,ta=(-.40-ro.y)*iy,tb=(.40-ro.y)*iy,A=dot(rd.xz,rd.xz),B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-1.19,D=B*B-A*C;if(D<0.)return;D=sqrt(D);
 float t0=max(max(min(ta,tb),(-B-D)/A),0.),t1=min(max(ta,tb),(-B+D)/A);if(t1<=t0)return;
 float tc=clamp(-ro.y*iy,t0,t1),L=.016/max(abs(rd.y),.035),j=ign(gl_FragCoord.xy),n=float(uNs);Tr=vec3(1.);Ac=vec3(0.);
 float a=tc-t0;if(a>1e-4){float k=asinh(a/L);for(int i=0;i<uNs;i++){float u=1.-(float(i)+j)/n;add(tc-L*sinh(u*k),L*cosh(u*k)*k/n);}}
 a=t1-tc;if(a>1e-4){float k=asinh(a/L);for(int i=0;i<uNs;i++){float u=(float(i)+j)/n;add(tc+L*sinh(u*k),L*cosh(u*k)*k/n);}}
 o=vec4(Ac*uGn,dot(Tr,vec3(.33)));}`],
/* 원반 은하의 별: 나이 많은 별은 원반·중심부에, 젊은 별은 무늬의 나선팔에. 별과 관측자 사이의 티끌만큼 어두워지고 붉어짐 */
dstar:[COM+LAY+MUV+`uniform sampler2D uMap;uniform vec3 uO;uniform mat3 uM;uniform float uS,uGn,uSz,uTh,uDu,uZ0;uniform vec4 uBg,uMx;out vec4 vC;
void main(){vec3 H3=HH*uTh;uint id=uint(gl_VertexID);vec3 a=h3(id,1u),b=h3(id,2u),c=h3(id,3u);vec2 q;float y;vec3 col;float L=.22+3.2*pow(c.x,14.);
 if(a.x<uMx.x){vec2 best=vec2(0.);float S=0.;for(uint k=0u;k<4u;k++){vec3 e=h3(id,20u+k);float r=.03+1.02*pow(e.x,.72);vec2 t=r*vec2(cos(TAU*e.y),sin(TAU*e.y));float w=textureLod(uMap,muv(t),2.).r*pow(e.x,.44)+1e-5;S+=w;if(e.z*S<w)best=t;}q=best;float e=-log(1.-.98*b.z);y=H3.x*e*sign(c.z-.5);col=bb(mix(3700.,6000.,c.y));L=(.26+.9*pow(c.x,10.))*.78*exp(-2.3*dot(q,q))*(1.-smoothstep(1.2,3.8,e));}
 else if(a.x<uMx.y){float r=uBg.x*(.05+1.05*pow(a.y,1.9));vec3 d=vec3(b.x*2.-1.,b.y*2.-1.,b.z*2.-1.);d/=max(length(d),.05);q=d.xz*r;y=d.y*r*uBg.y;col=bb(mix(3200.,4700.,c.y));L*=.7*(1.-smoothstep(.35,1.08,r/uBg.x));}
 else{vec2 best=vec2(0.);float S=0.,g=0.;for(uint k=0u;k<5u;k++){vec3 e=h3(id,10u+k);float r=.06+.98*sqrt(e.x);vec2 t=r*vec2(cos(TAU*e.y),sin(TAU*e.y));vec4 m=textureLod(uMap,muv(t),0.);float w=m.g+m.a*.5+.0004;S+=w;if(e.z*S<w){best=t;g=m.g+m.a;}}
  q=best;float e=-log(1.-.98*b.z);y=H3.y*e*sign(c.z-.5);col=bb(mix(8000.,24000.,c.y));L*=1.-smoothstep(1.5,3.8,e);L*=1.75*clamp(g*2.8,0.,1.6)*(1.+6.*pow(b.x,60.));}
 vec3 p=vec3(q.x,y,q.y),w=uO+uM*p*uS;gl_Position=proj(w);
 vec3 d=normalize(uP-w)*uM;float tau=0.,st=.012/max(abs(d.y),.06),s=0.;for(int i=0;i<6;i++){float ds=st*pow(1.75,float(i));s+=ds*.5;vec3 e=p+d*s;tau+=textureLod(uMap,muv(e.xz),1.).b*exp(-e.y*e.y/(H3.z*H3.z))*ds;s+=ds*.5;}
 col*=exp(-tau*uDu*EXT);float zz=uZ0/max(toCam(w).z,1e-5);
 float z=clamp(uSz*(1.+1.2*pow(c.x,14.))*clamp(zz,1.,3.),1.1,9.);gl_PointSize=z;vC=vec4(col*L*uGn*min(zz*zz,30.)*3.6/(z*z),1.);}`,COM+FPT],
/* 타원 은하: 납작한 회전 타원체를 보는 방향으로 겹쳐 더한 밝기 + 별 */
ell:[VFULL,COM+`in vec2 vN;out vec4 o;uniform vec3 uO;uniform mat3 uM;uniform float uS,uQ,uGn;
void main(){vec3 rd=ray(vN)*uM,ro=(uP-uO)*uM/uS;rd.y/=uQ;ro.y/=uQ;float k=dot(ro,rd)/dot(rd,rd);vec3 c=ro-rd*k;float r=sqrt(dot(c,c)+.00006);float I=exp(-4.6*(pow(r/.34,.42)-1.))*smoothstep(1.30,.35,r);
 vec3 col=mix(vec3(1.,.74,.44),vec3(1.,.58,.30),smoothstep(0.,.55,r));o=vec4(col*I*uGn*(k<0.?1.:0.),1.);}`],
estar:[COM+`uniform vec3 uO;uniform mat3 uM;uniform float uS,uQ,uGn,uSz,uZ0;out vec4 vC;
void main(){uint id=uint(gl_VertexID);vec3 a=h3(id,1u),b=h3(id,2u),c=h3(id,3u);float s=sqrt(a.x*.90),r=.17*s/(1.-s);float z=a.y*2.-1.,q=sqrt(1.-z*z);vec3 p=r*vec3(q*cos(TAU*a.z),z*uQ,q*sin(TAU*a.z)),w=uO+uM*p*uS;float gc=step(.9965,b.x);
 gl_Position=proj(w);float zz=uZ0/max(toCam(w).z,1e-5),L=(.30+1.9*pow(c.x,9.))*(1.+4.*gc)*smoothstep(1.25,.45,r)*min(zz*zz,30.);vec3 col=bb(mix(3100.,4900.,c.y));float g=clamp(uSz*(1.+1.0*pow(c.x,7.)+.8*gc)*clamp(zz,1.,3.),1.1,9.);gl_PointSize=g;vC=vec4(col*L*uGn*3.6/(g*g),1.);}`,COM+FPT],

/* 전파 로브(둥근 부피, 빛을 더하기만 함). y축 = 은하에서 멀어지는 쪽 */
lobe:[VFULL,COM+`in vec2 vN;out vec4 o;uniform vec3 uO;uniform mat3 uM;uniform float uS,uGn,uSd;uniform int uNs;
void main(){o=vec4(0.,0.,0.,1.);vec3 rd=ray(vN)*uM,ro=(uP-uO)*uM/uS;float b=dot(ro,rd),D=b*b-dot(ro,ro)+1.;if(D<=0.)return;D=sqrt(D);float t0=max(-b-D,0.),t1=-b+D;if(t1<=t0)return;float n=float(uNs),ds=(t1-t0)/n,t=t0+ds*(.28+.44*ign(gl_FragCoord.xy));vec3 A=vec3(0.);
 for(int i=0;i<uNs;i++){vec3 p=ro+rd*t;t+=ds;float r=length(p);if(r>1.)continue;vec3 k=vec3(uSd,uSd*1.7,uSd*2.3);float w=texture(uN,p*.36+k).r-.5,w2=texture(uN,p*.80+k*2.1).r-.5,R=length(p*vec3(1.12,1.,1.12))+w*1.05+w2*.50,ed=smoothstep(1.,.80,r);
  float bd=smoothstep(.94,.25,R)*.50+exp(-pow((R-.62)/.20,2.))*.80;if(bd*ed<.004)continue;
  vec3 v=vec3(w,w2,w-w2);float f1=texture(uN,p*.55+v*.55+k*3.3+vec3(0.,uT*.0009,0.)).b,f2=texture(uN,p*1.25+v*.60+k-vec3(0.,uT*.0015,0.)).b,f3=texture(uN,p*2.9+v*.70+k*1.3).b;f1=smoothstep(.54,.90,f1);f2=smoothstep(.55,.92,f2);f3=smoothstep(.56,.95,f3);
  float fi=f1*f1*1.9+f2*f2*1.8+f3*f3*1.1+f1*f2*2.2,a=bd*(.045+fi)*ed;   /* 실처럼 늘어진 가닥 */
  vec3 h=p-vec3(0.,.52,0.);float hot=exp(-dot(h,h*vec3(1.,1.6,1.))/.016)*3.4+exp(-dot(h,h*vec3(1.,1.3,1.))/.07)*.28;
  A+=(mix(vec3(.015,.30,.40),vec3(.16,.95,.84),clamp(fi*.75,0.,1.))*a+vec3(.34,1.,.92)*hot)*ds;}
 o=vec4(A*uGn,1.);}`],
/* 제트: 축을 따라 놓은 띠. 밝은 매듭이 바깥으로 흐른다 */
jet:[COM+`uniform vec3 uO,uD;uniform float uL,uW0,uW1,uR0;out float vS,vU,vQ;void main(){int i=gl_VertexID/2;float sg=i>60?-1.:1.,u=float(i>60?i-61:i)/60.,s=float(gl_VertexID&1)*2.-1.;vS=s;vU=u;vQ=sg;vec3 w=uO+uD*sg*(uR0+(uL-uR0)*u),c=toCam(w),a=vec3(dot(uD,uR),dot(uD,uU),dot(uD,uF));vec3 n=cross(a,c);c+=n/max(length(n),1e-6)*s*mix(uW0,uW1,pow(u,.8))*2.2;gl_Position=c.z<=0.?vec4(9.,9.,0.,1.):vec4(uK*c.xy+uC*c.z,0.,c.z);}`,
 COM+`in float vS,vU,vQ;out vec4 o;uniform float uG,uGn,uPh;void main(){if(vU>uG)discard;vec2 b=(texture(uN,vec3(vU*.30-uPh*.02,vQ*.31+.5,.37)).ra-.5)*.55*smoothstep(.1,.9,vU);float s=vS+b.x;float n=texture(uN,vec3(vU*.62-uPh*.055,s*.05+vQ*.31+.5,.17)).b,f=texture(uN,vec3(vU*1.35-uPh*.095,s*.10+.2,vQ*.21+.6)).g;
 float co=exp(-s*s*46.),e=exp(-s*s*(6.5+3.*n)),kn=smoothstep(.55,.92,n*.62+f*.42);float B=(e*(.10+.55*n*n+.75*kn)+co*(.75+1.9*kn))*(1.-.50*vU)*smoothstep(1.,.86,vU)*smoothstep(0.,.02,vU)*smoothstep(uG,uG-.05,vU);o=vec4(mix(vec3(.07,.80,.78),vec3(.62,1.,.95),clamp(co*.8+.2*kn,0.,1.))*B*uGn,0.);}`],

/* 중심을 도는 성운들. 다가오는 쪽은 파랗게, 멀어지는 쪽은 붉게 */
cloud:[COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;uniform vec3 uO,uD;uniform float uGn,uPh,uTi,uSz,uS;uniform vec2 uLR;out vec4 vC,vR;
void main(){float r=a0.x,t=a0.y+uPh*a0.z/r;vec2 cs=vec2(cos(t),sin(t));vec3 e=vec3(cs.x,cs.y*a1.y,-cs.y*a1.x),w=vec3(-cs.y,cs.x*a1.y,-cs.x*a1.x);vec3 p=r*vec3(e.x*a1.z+e.z*a1.w,e.y,-e.x*a1.w+e.z*a1.z),q=a0.z*vec3(w.x*a1.z+w.z*a1.w,w.y,-w.x*a1.w+w.z*a1.z);
 vec3 P=uO+p*uS;gl_Position=proj(P);float z=max(toCam(P).z,1e-4),u=dot(q,uD)+a0.w;float k=min(1.,abs(u)*1.7)*uTi;vec3 c=mix(vec3(1.,.52,.64),u>0.?vec3(.16,.46,1.25):vec3(1.25,.30,.12),k);
 float s=clamp(a2.x*uSz*uS*uK.y*uRes.y*.5/z,3.,220.);gl_PointSize=s;vC=vec4(c*uGn*(u>0.?uLR.x:uLR.y),s);vec4 g=proj(P+q*uS*.02);vec2 dv=(g.xy/g.w-gl_Position.xy/gl_Position.w)*vec2(16.,9.);vR=vec4(a2.yzw,atan(-dv.y,dv.x));}`,
 COM+`in vec4 vC,vR;out vec4 o;void main(){vec2 q=(gl_PointCoord-.5)*2.;float cs=cos(vR.w),sn=sin(vR.w);q=vec2(q.x*cs+q.y*sn,(-q.x*sn+q.y*cs)*1.4);vec2 w=texture(uN,vec3(q*.11+vR.xy,vR.z)).ra-.5;q+=w*.55;float r=length(q);if(r>1.)discard;float n=texture(uN,vec3(q.x*.10,q.y*.17,0.)+vR.xyz+vec3(0.,0.,uT*.006)).r*.55+texture(uN,vec3(q.x*.22,q.y*.40,0.)+vR.yzx).b*.34;float d=smoothstep(.40,1.05,n+.75*(1.-r)-.06)*smoothstep(1.,.35,r);float li=.40+1.15*smoothstep(.40,.72,n);o=vec4(vC.rgb*(d*li+.05*exp(-r*r*3.)),0.);}`],
/* 성운이 낸 빛이 그래프의 제 파장 자리로 가는 길 */
photon:[COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;uniform vec3 uO,uD;uniform float uGn,uPh,uS,uY,uY1;uniform vec2 uLR,uAx;uniform vec4 uHd;uniform int uTr;out vec4 vC;
void main(){float r=a0.x,t=a0.y+uPh*a0.z/r;vec2 cs=vec2(cos(t),sin(t));vec3 e=vec3(cs.x,cs.y*a1.y,-cs.y*a1.x),w=vec3(-cs.y,cs.x*a1.y,-cs.x*a1.x);vec3 p=r*vec3(e.x*a1.z+e.z*a1.w,e.y,-e.x*a1.w+e.z*a1.z),q=a0.z*vec3(w.x*a1.z+w.z*a1.w,w.y,-w.x*a1.w+w.z*a1.z);vec4 c=proj(uO+p*uS);float u=dot(q,uD)+a0.w;
 float x1=(uAx.x-u*uAx.y),f=fract(uT*.16+a2.y*7.)-float(gl_InstanceID)*.0065;vec2 s=(c.xy/c.w*vec2(.5,-.5)+.5)*vec2(1920.,1080.),m;float al=0.;
 if(f>0.){vec2 P1=vec2(mix(s.x,x1,.55),min(s.y,uY1)-85.),P2=vec2(x1,uY1),P3=vec2(x1,uY);float g=f/.92,h=1.-g;m=h*h*h*s+3.*h*h*g*P1+3.*h*g*g*P2+g*g*g*P3;al=smoothstep(0.,.08,f)*step(g,1.)*(1.-float(gl_InstanceID)/float(uTr));vec2 hd=max(uHd.xy-m,m-uHd.zw);al*=smoothstep(0.,14.,max(hd.x,hd.y));}
 gl_Position=al>0.?vec4(m.x/960.-1.,1.-m.y/540.,0.,1.):vec4(9.,9.,0.,1.);gl_PointSize=(gl_InstanceID==0?6.5:4.6)*uPx;vC=vec4(mix(vec3(1.),u>0.?vec3(.25,.55,1.3):vec3(1.3,.36,.14),gl_InstanceID==0?.72:.95)*al*al*uGn*(u>0.?uLR.x:uLR.y),1.);}`,COM+FPT],

/* 빛의 물결: 떠난 뒤 공간이 늘어난 만큼 파장이 길어지고 색도 바뀜 */
wave:[COM+`uniform vec4 uW,uAw;uniform vec3 uH;uniform vec2 uLa;out vec4 vC;out float vS;
/* uH = (n 마루의 수, s 늘어난 배율, 나아간 정도). 파장 ∝ s^f */
vec2 at(float f){float h=log(max(uH.y,1.0001)),z=(1.-exp(-h*f))/(1.-exp(-h));float ph=TAU*(uH.x*z-uH.z);vec2 a=uW.xy,b=uW.zw,d=normalize(b-a),n=vec2(-d.y,d.x);return mix(a,b,f)+n*mix(uAw.x,uAw.y,f)*sin(ph)*smoothstep(0.,.06,f)*smoothstep(1.,.95,f);}
void main(){int i=gl_VertexID/2;float sd=float(gl_VertexID&1)*2.-1.,f=float(i)/1399.;vec2 a=at(f),b=at(f+.0006),d=normalize(b-a),n=vec2(-d.y,d.x),p=a+n*sd*mix(uAw.z,uAw.w,f)*1.9;vS=sd;gl_Position=vec4(p.x/960.-1.,1.-p.y/540.,0.,1.);vC=vec4(wl(uLa.x*pow(uLa.y/uLa.x,f)),smoothstep(0.,.05,f)*smoothstep(1.,.97,f));}`,
 COM+`in vec4 vC;in float vS;out vec4 o;uniform float uGn;void main(){float d=abs(vS);vec3 c=mix(vC.rgb,vec3(1.),.22);o=vec4((c*exp(-d*d*5.)*.95+(c*.4+.6)*exp(-d*d*26.)*.8)*vC.a*uGn,0.);}`],

/* 자리를 정해 둔 별들 */
stars:[COM+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in float a2;uniform vec3 uO;uniform vec2 uRy,uMm;uniform float uGn,uS;out vec4 vC;void main(){vec3 p=vec3(uRy.x*a0.x+uRy.y*a0.z,a0.y,-uRy.y*a0.x+uRy.x*a0.z),w=uO+p*uS;gl_Position=proj(w);float z=max(toCam(w).z,1e-5),s=a0.w*uS*uK.y*uRes.y*.5/z;float f=min(1.,s/(uMm.x*uPx));s=clamp(s,uMm.x*uPx,uMm.y*uPx);gl_PointSize=s;vC=vec4(a1.rgb*a1.a*a2*uGn*f*f,s/uPx);if(a2*a1.a<.003)gl_Position=vec4(9.,9.,0.,1.);}`,
 COM+`in vec4 vC;out vec4 o;void main(){float d=length(gl_PointCoord-.5)*2.;float k=clamp(vC.a/22.,0.,1.);float a=mix(exp(-d*d*3.2)*1.45,exp(-d*d*9.)*2.3+exp(-d*d*40.)*1.6+.22*exp(-d*3.),k)*smoothstep(1.,.72,d);o=vec4(vC.rgb*a,0.);}`],

/* ── 화면으로 내보내기 ── */
comp:[VFULL,COM+`in vec2 vN;out vec4 o;uniform sampler2D uTx;void main(){vec2 u=vN*.5+.5,t=.5/vec2(textureSize(uTx,0));o=(texture(uTx,u+t)+texture(uTx,u-t)+texture(uTx,u+vec2(t.x,-t.y))+texture(uTx,u+vec2(-t.x,t.y)))*.25;}`],
down:[VFULL,COM+`in vec2 vN;out vec4 o;uniform sampler2D uTx;uniform float uKn;void main(){vec2 u=vN*.5+.5,t=1./vec2(textureSize(uTx,0));
#define S(x,y) min(textureLod(uTx,u+t*vec2(x,y),0.).rgb,vec3(60.))
 vec3 c=S(0,0)*.125+(S(-1,-1)+S(1,-1)+S(-1,1)+S(1,1))*.125+(S(-2,0)+S(2,0)+S(0,-2)+S(0,2))*.0625+(S(-2,-2)+S(2,-2)+S(-2,2)+S(2,2))*.03125;if(uKn>0.){float l=max(c.r,max(c.g,c.b));c*=l/(l+uKn);}o=vec4(c,1.);}`],
up:[VFULL,COM+`in vec2 vN;out vec4 o;uniform sampler2D uTx;uniform float uGn;void main(){vec2 u=vN*.5+.5,t=1./vec2(textureSize(uTx,0));
#define S(x,y) textureLod(uTx,u+t*vec2(x,y),0.).rgb
 o=vec4((S(0,0)*4.+(S(-1,0)+S(1,0)+S(0,-1)+S(0,1))*2.+S(-1,-1)+S(1,-1)+S(-1,1)+S(1,1))/16.*uGn,1.);}`],
tone:[VFULL,COM+`in vec2 vN;out vec4 o;uniform sampler2D uTx,uBt;uniform float uEx,uBl,uSa;void main(){vec2 u=vN*.5+.5;vec3 c=texture(uTx,u).rgb+texture(uBt,u).rgb*uBl;c*=uEx;float m=max(c.r,max(c.g,c.b))+1e-5;vec3 a=1.-exp(-c),b=c/m*(1.-exp(-m));c=mix(a,b,.42);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,uSa),0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));float A=max(c.r,max(c.g,c.b));c=max(c+(ign(gl_FragCoord.xy)-.5)/255.*step(.002,A),0.);o=vec4(c,clamp(A,0.,1.));}`]
};

function make(o={}){
  let gl=o.gl||null,cv=gl?gl.canvas:null,own=!gl;
  if(own){cv=document.createElement('canvas');cv.className='gx';gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});}
  if(!gl||typeof WebGL2RenderingContext==='undefined'||!(gl instanceof WebGL2RenderingContext)||!gl.getExtension('EXT_color_buffer_float'))return null;
  gl.getExtension('OES_texture_float_linear');const TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  let P={},T={},FB={},W=0,H=0,cam=null,cur=null,vp=[1,1],time=0,lost=false;
  const stat={gpu:0,w:0,h:0,stars:0,frames:0},K={gl,cv,stat,lv:+(QS.get('lv')||0),fix:QS.has('lv'),THUMB,TQ};
  cv.addEventListener('webglcontextlost',e=>{if(own)e.preventDefault();lost=true;});cv.addEventListener('webglcontextrestored',()=>{P={};T={};FB={};W=H=0;gen++;lost=false;});
  let gen=0;   // 컨텍스트가 되살아날 때마다 1씩 → 무늬를 다시 굽는다

  /* ── 자원 ── */
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;};
  function prog(n){if(P[n])return P[n];const [v,f]=SRC[n],p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())console.error('[gl-kit] '+n+': '+(gl.getShaderInfoLog(a)||'')+(gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||''));
    const u={},N=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<N;i++){const q=gl.getActiveUniform(p,i);u[q.name]=[gl.getUniformLocation(p,q.name),q.type];}return P[n]={p,u};}
  function tex2(w,h,lv=1){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,lv,gl.RGBA16F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,lv>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
  function target(w,h){const t=tex2(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w,h};}
  function noise(){if(T.n)return;const S=THUMB?64:128,t=T.n=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,Math.log2(S)+1,gl.RGBA16F,S,S,S);['S','T','R'].forEach(k=>gl.texParameteri(gl.TEXTURE_3D,gl['TEXTURE_WRAP_'+k],gl.REPEAT));gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const p=prog('noise'),f=gl.createFramebuffer();gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,S,S);gl.disable(gl.BLEND);gl.uniform1f(p.u.uSz[0],S);for(let z=0;z<S;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,z);gl.uniform1f(p.u.uZ[0],(z+.5)/S);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    gl.deleteFramebuffer(f);gl.generateMipmap(gl.TEXTURE_3D);}
  /* 은하의 무늬: 같은 값이면 함께 쓰고(maps), 값이 바뀌는 은하는 제 그림판에 다시 굽는다 */
  function bake(s,t){const S=THUMB?Math.min(384,s.res):s.res,lv=Math.floor(Math.log2(S))+1;if(!t){t=tex2(S,S,lv);t.S=S;}const f=gl.createFramebuffer(),p=prog('map');gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,S,S);gl.disable(gl.BLEND);gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,T.n);gl.uniform1i(p.u.uN[0],0);const V={t:s.t,bar:s.bar,arm:s.arm,seed:s.seed,irr:s.kind==='I'?1:0,hand:s.hand,knot:s.knot};for(const n in V)if(p.u[n])gl.uniform1f(p.u[n][0],V[n]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.deleteFramebuffer(f);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);return t;}
  const maps={};

  /* ── 크기 ── */
  function size(w,h){if(w===W&&h===H&&FB.hdr&&FB.lv===K.lv)return;W=w;H=h;for(const k in FB){const f=FB[k];(Array.isArray(f)?f:[f]).forEach(x=>{if(x&&x.t){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f);}});}
    const v=LV[K.lv].vol;FB={lv:K.lv,hdr:target(w,h),vol:target(Math.max(2,Math.round(w*v)),Math.max(2,Math.round(h*v))),b:[]};let a=w,b=h;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);FB.b.push(target(a,b));}stat.w=w;stat.h=h;}

  /* ── 그리기 ── */
  function use(n){const q=prog(n);gl.useProgram(q.p);cur=q;const u=q.u,V=(k,v)=>{if(u[k])gl.uniform3fv(u[k][0],v);};if(cam){V('uP',cam.P);V('uR',cam.R);V('uU',cam.U);V('uF',cam.F);if(u.uK)gl.uniform2fv(u.uK[0],cam.K);if(u.uC)gl.uniform2fv(u.uC[0],cam.C);}
    if(u.uRes)gl.uniform2f(u.uRes[0],vp[0],vp[1]);if(u.uT)gl.uniform1f(u.uT[0],time);if(u.uPx)gl.uniform1f(u.uPx[0],vp[0]/1920);if(u.uN){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,T.n);gl.uniform1i(u.uN[0],0);}if(u.uBox)gl.uniform4f(u.uBox[0],-1,-1,1,1);}
  function set(o){const u=cur.u;for(const k in o){const q=u[k];if(!q)continue;const v=o[k];switch(q[1]){case gl.FLOAT:gl.uniform1f(q[0],v);break;case gl.INT:gl.uniform1i(q[0],v);break;case gl.FLOAT_VEC2:gl.uniform2fv(q[0],v);break;case gl.FLOAT_VEC3:gl.uniform3fv(q[0],v);break;case gl.FLOAT_VEC4:gl.uniform4fv(q[0],v);break;case gl.FLOAT_MAT3:gl.uniformMatrix3fv(q[0],false,v);break;}}}
  function bindT(name,t,unit){const q=cur.u[name];if(!q)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(q[0],unit);}
  const quad=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4),to=f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f?f.f:null);vp=f?[f.w,f.h]:[gl.drawingBufferWidth,gl.drawingBufferHeight];gl.viewport(0,0,vp[0],vp[1]);},addB=()=>{gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);};
  /* 자리 → [무대 x, y, 깊이, 길이 1의 px] */
  const pj=p=>{const v=[p[0]-cam.P[0],p[1]-cam.P[1],p[2]-cam.P[2]],z=dot(v,cam.F);return [(cam.K[0]*dot(v,cam.R)/z+cam.C[0]+1)*960,(1-(cam.K[1]*dot(v,cam.U)/z+cam.C[1]))*540,z,cam.K[1]*540/Math.max(z,1e-6)];};
  /* 공이 화면에서 차지하는 네모(−1~1). 화면 밖이면 null */
  const rect=(p,r)=>{const q=pj(p);if(q[2]<r*1.15)return q[2]<-r?null:[-1,-1,1,1];const R=q[3]*r*1.12,x=q[0]/960-1,y=1-q[1]/540,a=[x-R/960,y-R/540,x+R/960,y+R/540];return a[0]>1||a[1]>1||a[2]<-1||a[3]<-1?null:a.map(v=>clamp(v,-1,1));};
  const vao=(o,arrs)=>{if(o.gen!==gen){o.gen=gen;o.vao=null;}if(o.vao)return o.vao;const v=o.vao=gl.createVertexArray();gl.bindVertexArray(v);o.buf=arrs.map(([a,n,dyn],i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0);return b;});gl.bindVertexArray(null);return v;};
  const D=K.D={use,set,bindT,quad,addB,rect,pj,vao,get time(){return time;},get lv(){return LV[K.lv];},get vp(){return vp;},gl};

  /* ── 물체 ── */
  /* 기울기: 회전축을 el만큼 앞으로 눕히고 az로 돌린 뒤 화면에서 roll(three.js의 Rz·Ry·Rx·Ry와 같음). 열 = 은하의 x·y·z축 */
  const pose=(el=0,az=0,roll=0,spin=0)=>{const S=Math.sin,C=Math.cos,e=el*D2R,a=az*D2R,r=roll*D2R,ry=(v,t)=>[v[0]*C(t)+v[2]*S(t),v[1],-v[0]*S(t)+v[2]*C(t)],rx=v=>[v[0],v[1]*C(e)-v[2]*S(e),v[1]*S(e)+v[2]*C(e)],rz=v=>[v[0]*C(r)-v[1]*S(r),v[0]*S(r)+v[1]*C(r),v[2]];return [[1,0,0],[0,1,0],[0,0,1]].flatMap(v=>rz(ry(rx(ry(v,spin)),a)));};
  const upTo=d=>{const l=Math.hypot(...d)||1,y=d.map(v=>v/l),h=Math.abs(y[1])>.9?[1,0,0]:[0,1,0],x=[h[1]*y[2]-h[2]*y[1],h[2]*y[0]-h[0]*y[2],h[0]*y[1]-h[1]*y[0]],m=Math.hypot(...x),X=x.map(v=>v/m),z=[X[1]*y[2]-X[2]*y[1],X[2]*y[0]-X[0]*y[2],X[0]*y[1]-X[1]*y[0]];return [...X,...y,...z];};
  K.pose=pose;
  K.galaxy=(o={})=>{const E=o.kind==='E',I=o.kind==='I',s=Object.assign({kind:'S',t:.5,bar:0,arm:1,seed:3,hand:1,knot:1,q:.72,res:1024,n:260000},o),c={p:[0,0,0],R:1,k:1,b:1,star:1,dust:1},key=['kind','t','bar','arm','seed','hand','knot','res'];let map=null,mine=false,dirty=true,mg=-1;const kf=()=>key.map(n=>s[n]).join();s.q=o.q??(E?1:.72);
    const M0=()=>pose(c.el,c.az,c.roll,c.spin),tx=()=>{if(mg!==gen){mg=gen;map=null;mine=false;dirty=true;}if(!dirty)return map;dirty=false;if(!map&&!G.moved){const k=kf();if(!maps[k]||maps[k].gen!==gen)maps[k]={gen,t:bake(s)};return map=maps[k].t;}map=bake(s,mine?map:null);mine=true;return map;};
    const G={s,c,moved:false,set(v={}){for(const n of ['t','bar','arm','seed','hand','knot'])if(v[n]!=null&&Math.abs(v[n]-s[n])>1e-4){s[n]=v[n];dirty=true;G.moved=true;}if(v.q!=null)s.q=v.q;Object.assign(c,v);G.M=null;return G;},on:()=>c.k>.004,z:()=>pj(c.p)[2],
      prep(){if(!E)tx();},
      vol:E?null:()=>{const b=rect(c.p,c.R*1.16);if(!b)return;G.M=M0();const m=tx(),R=pj(c.p)[3]*c.R*vp[1]/1080,t=s.t,B=s.bar,S0=1-s.arm;use('disk');const bg=I?[.01,1,0,.3]:[lerp(lerp(lerp(.36,.13,t),lerp(.27,.10,t),B),.32,S0),lerp(.62,.68,t),lerp(lerp(lerp(13,9,t),lerp(9,6,t),B),13,S0),lerp(.38,.42,t)];
        set({uBox:b,uO:c.p,uM:G.M,uS:c.R,uGn:c.k*c.b,uTh:I?1.7:1,uLod:Math.max(0,Math.log2(m.S/2.2/Math.max(R,1)))-.5,uA:[I?2.4:2.7,I?10:36,I?20:60,(I?120:190)*c.dust],uBg:[bg[0]*(1-.42*B),bg[1],bg[2]*3.2,bg[3]],uNs:Math.max(8,Math.round((R>330?28:R>140?21:15)*LV[K.lv].st))});bindT('uMap',m,1);quad();},
      add:()=>{const b=rect(c.p,c.R*(E?1.75:1.15));if(!b)return;G.M=M0();const q=pj(c.p),R=q[3]*c.R*vp[1]/1080,L=LV[K.lv],sz=Math.max(1.2,Math.min(2.3,1.32*vp[1]/1080*(1+R/1800)));
        if(E){const S=c.R*.84;use('ell');addB();set({uBox:b,uO:c.p,uM:G.M,uS:S,uQ:s.q,uGn:c.k*c.b*.085});quad();const n=Math.round(Math.min(s.n*.6,R*R*2.2)*L.n);if(n<200||!c.star)return;use('estar');addB();set({uO:c.p,uM:G.M,uS:S,uQ:s.q,uGn:c.k*c.b*c.star*R*R/n*.10,uSz:sz,uZ0:Math.max(q[2],1e-4)});gl.drawArrays(gl.POINTS,0,n);stat.stars+=n;return;}
        const n=Math.round(Math.min(s.n,R*R*2.6)*L.n);if(n<200||!c.star)return;use('dstar');addB();const t=s.t,ob=lerp(.44,.36,t)+.05*s.bar,mx=I?[.34,.34]:s.arm<.05?[.70,1]:[ob,ob+lerp(.16,.09,t)*(1-.7*s.bar)];
        set({uO:c.p,uM:G.M,uS:c.R,uGn:c.k*c.b*c.star*(1-.45*(1-s.arm)*(I?0:1))*R*R*.62/n,uSz:sz,uTh:I?1.7:1,uDu:120*c.dust,uZ0:Math.max(q[2],1e-4),uBg:[lerp(.36,.13,t)*(1-.45*s.bar)*1.1,.62,0,0],uMx:[...mx,0,0]});bindT('uMap',tx(),1);gl.drawArrays(gl.POINTS,0,n);stat.stars+=n;}};return G;};
  K.lobe=(o={})=>{const sd=(o.seed||1)*.317,c={k:0};return {c,on:()=>c.k>.004&&c.R>0,z:()=>pj(c.p)[2],set(p,R,d,k){c.p=p;c.R=R;c.d=d;c.k=k;},vol:()=>{const b=rect(c.p,c.R*1.08);if(!b)return;use('lobe');set({uBox:b,uO:c.p,uM:upTo(c.d),uS:c.R,uGn:c.k*.92,uSd:sd,uNs:Math.round(32*LV[K.lv].st)});quad();}};};
  K.jet=()=>{const c={p:[0,0,0],d:[0,1,0],L:1,w0:.01,w1:.05,g:1,k:1,v:1,r0:0};let ph=3,last=null;return {c,on:()=>c.k>.004&&c.g>.004,set(v){Object.assign(c,v);},add:()=>{const dt=last==null?0:clamp(time-last,0,.1);last=time;ph+=dt*c.v;use('jet');addB();const l=Math.hypot(...c.d);set({uO:c.p,uD:c.d.map(x=>x/l),uL:c.L,uW0:c.w0,uW1:c.w1,uR0:c.r0,uG:c.g*1.06,uGn:c.k*1.55,uPh:ph});gl.drawArrays(gl.TRIANGLE_STRIP,0,122);gl.drawArrays(gl.TRIANGLE_STRIP,122,122);}};};
  K.clouds=Q=>{const n=Q.length,A=new Float32Array(n*4),B=new Float32Array(n*4),C=new Float32Array(n*4),o={},c={p:[0,0,0],S:1,k:1,la:1,lr:1,tint:1,ph:0,D:[0,0,1],sz:1.92};Q.forEach((q,i)=>{A.set([q.r,q.a,q.v,q.t],i*4);B.set([q.ci,q.si,q.cn,q.sn],i*4);const r=j=>{const v=Math.sin(i*78.233+j*12.9898)*43758.5453;return v-Math.floor(v);};C.set([q.z,r(1),r(2),r(3)],i*4);});
    return {c,on:()=>c.k>.004,set(v){Object.assign(c,v);},add:()=>{const v=vao(o,[[A,4],[B,4],[C,4]]);use('cloud');addB();set({uO:c.p,uD:c.D,uS:c.S,uGn:c.k*.62,uPh:c.ph,uTi:c.tint,uSz:c.sz,uLR:[c.la,c.lr]});gl.bindVertexArray(v);gl.drawArrays(gl.POINTS,0,n);
      const p=c.ph1;if(p&&p.k>.004){use('photon');addB();const tr=14;set({uO:c.p,uD:c.D,uS:c.S,uGn:p.k*1.5,uPh:c.ph,uLR:[p.a??1,p.b??1],uAx:[p.x,p.dx],uY:p.y,uY1:p.y1,uHd:p.hide||[-9,-9,-9,-9],uTr:tr});gl.uniform1f(cur.u.uT[0],p.t??time);gl.drawArraysInstanced(gl.POINTS,0,n,tr);}gl.bindVertexArray(null);}};};
  K.wave=()=>{const c={k:0};return {c,on:()=>c.k>.004,set(v){Object.assign(c,v);},add:()=>{use('wave');addB();set({uW:[...c.a,...c.b],uAw:[c.A0,c.A1,c.w0,c.w1],uH:[c.n,c.s,c.ph],uLa:[c.l0,c.l1],uGn:c.k});gl.drawArrays(gl.TRIANGLE_STRIP,0,2800);}};};
  K.stars=o=>{const n=o.P.length/3,A=new Float32Array(n*4),B=new Float32Array(n*4),L=new Float32Array(n).fill(1),q={},c={p:[0,0,0],S:1,ry:0,k:1,min:1.4,max:90},lin=v=>Math.pow(v,2.2),hx={},hex=h=>hx[h]||(hx[h]=[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255)));let up=false;
    for(let i=0;i<n;i++){const at=(v,d)=>v==null?d:v.length&&typeof v!=='string'?v[i]:v;A.set([o.P[i*3],o.P[i*3+1],o.P[i*3+2],at(o.z,.02)],i*4);B.set([...hex(at(o.col,'#ffffff')),at(o.a,1)],i*4);}
    return {c,L,on:()=>c.k>.004,set(v){Object.assign(c,v);},touch(){up=true;},add:()=>{const v=vao(q,[[A,4],[B,4],[L,1,1]]);if(up){up=false;gl.bindBuffer(gl.ARRAY_BUFFER,q.buf[2]);gl.bufferSubData(gl.ARRAY_BUFFER,0,L);}use('stars');addB();set({uO:c.p,uS:c.S,uRy:[Math.cos(c.ry),Math.sin(c.ry)],uMm:[c.min,c.max],uGn:c.k*(c.b??1)});gl.bindVertexArray(v);gl.drawArrays(gl.POINTS,0,n);gl.bindVertexArray(null);stat.stars+=n;}};};

  /* ── 한 프레임 ── f = {cam, items, time, w,h(그림판 px, 없으면 화면 크기), ex 노출, bl 빛 번짐, sa 색의 진하기} */
  K.frame=f=>{if(lost)return false;const L=f.items.filter(i=>i&&i.on());cam=f.cam;time=f.time||0;stat.stars=0;stat.frames++;
    const bw=gl.drawingBufferWidth,cap=THUMB?640:2560,s=Math.min(1,cap/bw);size(Math.max(16,Math.round(bw*s)),Math.max(9,Math.round(gl.drawingBufferHeight*s)));
    gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.colorMask(true,true,true,true);noise();L.forEach(i=>i.prep&&i.prep());
    /* 부피: 뒤에서 앞으로 겹쳐 작은 그림판에 그린 뒤 합친다 */
    const V=L.filter(i=>i.vol).sort((a,b)=>b.z()-a.z());to(FB.hdr);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
    if(V.length){to(FB.vol);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);V.forEach(i=>{gl.blendFuncSeparate(gl.ONE,gl.SRC_ALPHA,gl.ZERO,gl.SRC_ALPHA);i.vol(D);});to(FB.hdr);use('comp');bindT('uTx',FB.vol.t,2);gl.disable(gl.BLEND);quad();}
    L.forEach(i=>{if(i.add)i.add(D);});
    gl.disable(gl.BLEND);let src=FB.hdr.t;use('down');FB.b.forEach((b,i)=>{to(b);bindT('uTx',src,2);set({uKn:i?0:.35});quad();src=b.t;});
    use('up');addB();for(let i=FB.b.length-1;i>0;i--){to(FB.b[i-1]);bindT('uTx',FB.b[i].t,2);set({uGn:[1,1,.95,.9,.85,.8][i]});quad();}
    gl.disable(gl.BLEND);to(null);if(!own){gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);}use('tone');bindT('uTx',FB.hdr.t,2);bindT('uBt',FB.b[0].t,3);set({uEx:f.ex??1,uBl:(f.bl??1)*.060,uSa:f.sa??1.24});quad();return true;};

  /* 그래픽 카드 시간 재기: tic()과 toc() 사이. 결과는 몇 프레임 뒤 stat.gpu에 */
  let qr=null,run=false;K.tic=()=>{if(!TQ||THUMB||lost||run)return;if(qr){if(gl.getQueryParameter(qr,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(TQ.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(qr,gl.QUERY_RESULT)/1e6;gl.deleteQuery(qr);qr=null;}else return;}qr=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,qr);run=true;};
  K.toc=()=>{if(run){gl.endQuery(TQ.TIME_ELAPSED_EXT);run=false;}};

  /* three-kit의 보기 V에 끼우기: list()가 돌려준 물체를 three.js 장면보다 먼저 그린다. look() = {time, ex, bl, sa} */
  K.attach=(V,list,look)=>{const R=V.R;V.scene.onBeforeRender=(r,s,camera,rt)=>{if(rt)return;const L=list();if(!L.length||lost){R.autoClear=true;return;}if(!K.fix)K.lv=V.q>.8?0:V.q>.6?1:2;R.autoClear=false;K.frame(Object.assign({cam:camOf(camera),items:L},look?look():{}));R.resetState();};};

  /* 혼자 쓸 때 */
  if(own){let slow=0,fast=0,last=0,avg=16,skip=0,need=6000,up=0;   // 1초 30번으로 묶인 화면(배터리 부족 · 저전력 모드)은 느린 것으로 보지 않음: 평균 45 ms를 넘는 일이 3초 이어질 때만 낮추고, 되돌린 뒤 또 느려지면 기다리는 시간을 두 배로
    const stK=()=>{const s=document.getElementById('stage');return s?s.getBoundingClientRect().width/1920:1;};
    K.mount=b=>{if(lost)return false;b.append(cv);skip=12;return true;};const f0=K.frame;
    K.frame=f=>{const q=(THUMB?.36:clamp(stK()*(devicePixelRatio||1),.6,1.34))*LV[K.lv].px,w=Math.round(1920*q),h=Math.round(1080*q);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}K.tic();const r=f0(f);K.toc();
      const now=performance.now(),dt=last?now-last:16;last=now;if(window.DeckQ)DeckQ.see('gl',K.lv);if(K.fix||THUMB||dt>400)return r;if(skip>0){skip--;avg=16;return r;}avg=avg*.92+dt*.08;if(avg>45){slow+=dt;fast=0;if(slow>3000&&K.lv<3){if(up){need*=2;up=0;}K.lv++;slow=0;skip=20;}}else{slow=Math.max(0,slow-dt*.5);if(K.lv>0&&stat.gpu<8&&avg<36){fast+=dt;if(fast>need){K.lv--;fast=0;up=1;skip=20;}}}return r;};}
  return K;}

/* three.js 카메라 → 이 도구의 카메라(setViewOffset으로 옮긴 것도 맞음) */
function camOf(c){const m=c.matrixWorld.elements,p=c.projectionMatrix.elements;return {P:[m[12],m[13],m[14]],R:[m[0],m[1],m[2]],U:[m[4],m[5],m[6]],F:[-m[8],-m[9],-m[10]],K:[p[0],p[5]],C:[-p[8],-p[9]]};}
/* 혼자 쓸 때의 카메라: at 보는 곳, az 방위각, el 내려다보는 각(°), w 화면 폭에 들어오는 길이, sx·sy at이 놓일 무대 자리(px), fov 세로 화각(°) */
function cam(o={}){const at=o.at||[0,0,0],a=(o.az||0)*D2R,e=(o.el||0)*D2R,kt=1/Math.tan((o.fov||24)*D2R/2),d=(o.w||8)/2*9/16*kt,B=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];return {P:at.map((v,i)=>v+B[i]*d),R:[Math.cos(a),0,-Math.sin(a)],U:[-Math.sin(a)*Math.sin(e),Math.cos(e),-Math.cos(a)*Math.sin(e)],F:B.map(v=>-v),K:[kt*9/16,kt],C:[(o.sx??960)/960-1,1-(o.sy??540)/540]};}
let one;const own=()=>one===undefined?(one=make()):one;
return {make,own,cam,camOf};
})();
