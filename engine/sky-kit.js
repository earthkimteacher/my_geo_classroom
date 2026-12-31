/* ═══ 하늘 기둥 SKYK (WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   높이 하나(0 ~ 수백 km)로 이어지는 하늘. 카메라가 있는 높이 h만 바꾸면 들판 → 구름 사이 → 구름 바다 → 검은 하늘과 둥근 지평선 → 오로라가 끊기지 않고 이어진다.
   하늘색은 물감이 아니라 햇빛이 공기(레일리 · 미 산란)와 오존을 지나며 흩어지고 약해지는 것을 계산한 값이다. 지평선이 내려가고 휘는 정도도 지구 반지름 6371 km로 계산한다(실제 비율).
   처음 쓴 수업: 통합과학1/III.1.1earthsystem.html(대류권 · 성층권 · 중간권 · 열권)

   [불러오기] 수업 파일 <head>에 한 줄  <script src="../engine/sky-kit.js"></script>   (모듈이 아니라서 파일로 직접 열어도 됨)

   [쓰는 법]
     const K=SKYK.attach(상자);        // 상자(.scene 안) 맨 앞에 그림판(1920×1080)을 붙임. 창에 하나뿐이라 장이 바뀌면 옮겨 붙는다. 못 쓰면 null → 상자에 둔 고정 그림이 그대로 보임. attach(상자,true) = 붙이자마자 움직일 때(첫 화면부터 가벼운 해상도)
     K.draw(t, s);                     // 화면마다 한 번. s = 상태값(아래). 그렸으면 true
     SKYK.warm();                      // 쉬는 시간에 미리 준비(들어올 때 멈칫하지 않게)

   [상태값 s]  자리는 모두 무대 px, 길이는 km
     h    카메라의 높이(km)
     ye   눈높이의 화면 y (지평선은 여기서 SKYK.dip(h,f)만큼 아래)       cx 가운데 x(960)      f 확대 정도(px, 1400 안팎 — 작을수록 넓게)
     el   해의 높이(°, 0 아래면 밤) · az 해가 있는 쪽(° 62 오른쪽, −62 왼쪽) · disc:[x,y,밝기,반지름] 눈에 보이는 해 · ex 밝기(1)
     star 별 0~1 · nit 밤의 도시 불빛 0~1 · clr:[[x0,y0,x1,y1],…2개] 별을 두지 않을 곳(글 · 제목)
     lit  구름에 닿는 햇빛(1.55)
     cov  구름의 양 0~1 (높이 1.6~9.8 km에 뭉게구름. 0이면 그리지 않음) · hole 카메라 둘레의 빈 곳(km) — 구름 사이를 뚫고 올라갈 때
     heat 달궈진 땅 0~1 · wet:[x0,x1,세기] 구름 그림자와 젖은 땅
     scr:[[x0,x1,세기],[…]] 글 뒤를 어둡게: x0에서 x1로 가며 옅어짐
     oz:[y0,y1,세기,x0,x1] 오존층의 옅은 띠(y0 위 ~ y1 아래, x0~x1에서 옆으로 나타남) · warm:[y0,y1,세기] 데워진 공기의 따뜻한 빛 띠(가운데가 가장 짙음, 옆은 oz의 x0에서 나타남) · tint:[r,g,b] 전체 색 맞춤
     jet:{x,y,s,a,x0} 여객기(가운데 자리, 길이 px, 진하기). 비행운은 x0보다 왼쪽에는 그리지 않음
     met:[{p:[x0,y0,x1,y1],u,s,a}] 유성: 들어온 정도 u(0~1, 1~1.4에서는 꼬리만 남아 사라짐), s 크기. 멀리(처음)에서 가까이(끝)로 다가오게 뒤로 갈수록 굵어짐
     aur:{k,g,ph,mag} 오로라: k 밝기, g 위로 자란 정도 0~1 · orb 0~1 카메라가 물러나 극지방을 두른 고리가 보이는 정도
          (다 물러났을 때의 확대 f1 · 가운데 cx1, cy1) · ax0, ax1 오로라가 x0에서 x1로 가며 옅어짐(글 자리)
     sat · con 색의 진하기와 대비(안 적으면 1.25 · 0.35)
   [돌려주는 값]  SKYK.dip(h,f) 지평선이 눈높이보다 내려간 px · SKYK.stat = {gpu 한 화면의 그래픽 카드 시간(ms), lv 화질 단계, err}
     느리면 lv가 저절로 올라감(0~3). 주소에 ?lv=0~3이면 고정, ?nogl=1 · ?thumb=1 · ?print=1이면 그리지 않음(고정 그림이 보임)
   [가벼운 까닭] 하늘과 땅은 상태가 바뀔 때만 다시 그리고, 가만히 있으면 여러 번 겹쳐 매끈하게 만든 뒤 멈춘다. 구름은 화면의 절반 크기로 그려 앞 화면과 섞는다. */
window.SKYK=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),OFF=['nogl','thumb','print'].some(k=>QS.get(k)==='1')||QS.get('gl')==='0',CALM=()=>QS.get('still')==='1'||!!(window.Deck&&Deck.STILL);
const stat={gpu:0,cpu:0,lv:0,err:'',init:0},R=6371,D2=Math.PI/180;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v);};
const dip=(h,f=1400)=>f*Math.sqrt(h*(2*R+h))/R;

const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;
`,VQ=HEAD+`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vP=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const CAM=`uniform vec3 uP,uX,uY,uZ,uS;uniform vec4 uC;uniform vec2 uWH,uJ;in vec2 vP;
const float RE=6371.;
vec2 px(){return vec2(gl_FragCoord.x+uJ.x,uWH.y-gl_FragCoord.y+uJ.y)*vec2(1920.,1080.)/uWH;}
vec3 ray(vec2 p){vec2 q=(p-uC.xy)/uC.z;return normalize(uX*q.x-uY*q.y+uZ);}
`;
const NOI=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p,int n){float s=0.,a=.5,t=0.;for(int i=0;i<n;i++){s+=a*n2(p);t+=a;p=mat2(1.6,1.2,-1.2,1.6)*p+7.7;a*=.5;}return s/t;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
`;
/* 공기: 파장마다(빨강 · 초록 · 파랑) 흩어지고 흡수되는 정도. 단위 1/km */
const ATM=`
const vec3 BR=vec3(5.802e-3,13.558e-3,33.1e-3),BO=vec3(.650e-3,1.881e-3,.085e-3);const float BM=3.996e-3,BX=4.44e-3,RA=6481.;
vec3 ext(float z){return BR*exp(-z/8.)+BX*exp(-z/1.2)+BO*max(0.,1.-abs(z-25.)/15.);}
`;
/* 햇빛이 높이 z까지 오며 남은 정도(가로: 해의 높이, 세로: 높이) */
const F_T=HEAD+ATM+`in vec2 vP;out vec4 o;void main(){float v=vP.x*2.-1.,mu=sign(v)*v*v,z=vP.y*vP.y*110.,r=6371.+z,b=r*mu,t1=-b+sqrt(max(0.,b*b-(r*r-RA*RA)));vec3 s=vec3(0.);float pt=0.;
 for(int i=0;i<64;i++){float u=(float(i)+1.)/64.,t=t1*u*u,tm=(t+pt)*.5;s+=ext(max(0.,sqrt(r*r+tm*tm+2.*b*tm)-6371.))*(t-pt);pt=t;}
 float zm=r*sqrt(max(0.,1.-mu*mu))-6371.;o=vec4(exp(-s)*(mu<0.?smoothstep(-6.,3.,zm):1.),1.);}`;
/* 이어 붙는 무늬 두 장: 2차원(뭉게구름의 자리 r · 큰 결 g · 구름 띠 b · 잔 결 a), 3차원(뭉게 r · 부드러운 결 g · 잔 뭉게 b) */
const NT=`
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h(ivec3 c,ivec3 n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(n.x*7+n.z)))*(1./4294967296.);}
float vor(vec3 p,ivec3 n){ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 g=ivec3(x,y,z);vec3 q=vec3(g)+h(i+g,n)-f;d=min(d,dot(q,q));}return 1.-min(1.,sqrt(d));}
float val(vec3 p,ivec3 n){ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 g=ivec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,vec3(g));s+=w.x*w.y*w.z*h(i+g,n).x;}return s;}
float V(vec3 p,int n){return vor(p*float(n),ivec3(n));}float N(vec3 p,int n){return val(p*float(n),ivec3(n));}
`;
const F_N3=HEAD+NT+`uniform float uZ;in vec2 vP;out vec4 o;void main(){vec3 p=vec3(vP,uZ);o=vec4(V(p,4)*.6+V(p,8)*.27+V(p,16)*.13,N(p,4)*.5+N(p,8)*.3+N(p,16)*.2,V(p,8)*.6+V(p,16)*.4,1.);}`;
const F_N2=HEAD+NT+`in vec2 vP;out vec4 o;float q(vec2 p,int n){float s=0.,a=.5,t=0.;for(int i=0;i<6;i++){s+=a*N(vec3(p,.137),n);t+=a;n*=2;a*=.55;}return s/t;}
void main(){vec2 p=vP;vec2 w=vec2(q(p,3),q(p+.31,3))-.5;float r=V(vec3(p+w*.05,.21),14)*.62+V(vec3(p,.43),30)*.26+V(vec3(p,.77),64)*.12;
 vec2 e=p+w*.35;float b=0.,a=.5;for(int i=0;i<6;i++){float f=N(vec3(e,.6+float(i)*.07),6<<i);b+=a*(1.-abs(2.*f-1.));a*=.52;}o=vec4(r,q(p+w*.12,5),b/.98,V(vec3(p,.11),90)*.6+V(vec3(p,.9),180)*.4);}`;

/* ── 하늘 · 별 · 땅 · 지구 ── */
const F_A=HEAD+CAM+ATM+NOI+`
uniform sampler2D uT,uW,uM;uniform vec4 uE,uK,uCl0,uCl1;uniform vec4 uPo;uniform float uHg,uHa,uRe;uniform vec4 uAu;out vec4 o;   // uE = (별, 불빛, 땅 0/1, 지구 전체 보기) · uK = (밝기, 낮은 구름의 양, 구름 결의 이동, 걸음 수)
vec3 sunT(float z,float mu){return texture(uT,vec2(sign(mu)*sqrt(abs(mu))*.5+.5,sqrt(clamp(z,0.,110.)/110.))).rgb;}
/* t0~t1 사이의 공기가 흩어 보낸 빛, Tr = 그 뒤의 빛이 남은 정도 */
vec3 scat(vec3 d,float t0,float t1,float j,out vec3 Tr){Tr=vec3(1.);if(t1<=t0)return vec3(0.);int n=int(uK.w);float c=dot(d,uS),pr=.0596831*(1.+c*c),g=.78,pm=.1193662*((1.-g*g)*(1.+c*c))/((2.+g*g)*pow(max(1e-3,1.+g*g-2.*g*c),1.5));vec3 L=vec3(0.);float pt=t0,b=dot(uP,d),pw=mix(2.2,1.,smoothstep(8.,40.,uC.w));
 for(int i=0;i<n;i++){float u=(float(i)+1.)/float(n),t=t0+(t1-t0)*pow(u,pw),dt=t-pt,tm=pt+dt*j;pt=t;float r2=uHg+RE*RE+tm*tm+2.*b*tm,r=sqrt(r2),z=max(0.,r-RE),mu=dot(uP+d*tm,uS)/r;vec3 sr=BR*exp(-z/8.);float sm=BM*exp(-z/1.2);vec3 e=ext(z),st=exp(-e*dt),S=sunT(z,mu);
  vec3 ms=vec3(.085,.095,.115)*smoothstep(-.12,.45,mu)*exp(-z/26.);
  vec3 I=(sr*pr+sm*pm)*S+(sr+sm)*ms+vec3(.10,.62,.30)*uE.y*1.3e-5*exp(-pow((z-95.)/5.,2.));L+=Tr*I*(1.-st)/max(e,vec3(1e-6));Tr*=st;}
 return L*21.;}
/* ── 들판: p = (오른쪽, 앞) km ── */
const mat2 RO=mat2(.94,.34,-.34,.94);
float ridge(vec2 p){float s=0.,a=.5,w=1.;for(int i=0;i<7;i++){float n=1.-abs(2.*n2(p)-1.);n=n*n*w;w=clamp(n*1.8,0.,1.);s+=n*a;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float wood(vec2 p){float r=p.x/max(p.y,.5);return smoothstep(.545,.60,fb(p*.55+3.7,4)+.10*smoothstep(.30,.62,abs(r-.02))*smoothstep(3.,9.,p.y));}
float mount(vec2 p){float y=p.y,r=p.x/max(y,1.),m=smoothstep(40.,56.,y+7.*(n2(p*.07)-.5)),q=smoothstep(.20,.58,abs(r-.05))*smoothstep(9.,17.,y)*smoothstep(44.,32.,y),h=0.;if(m>0.)h+=m*(.32+1.55*ridge(p*.052+4.3)*smoothstep(-.1,1.,.5+.5*sin(p.x*.047+1.)+.5*n2(p*.03)));if(q>0.)h+=q*(.05+.40*ridge(p*.13+1.7));return h;}
float river(vec2 p){float x=1.9*sin(p.y*.42+.6)+.9*sin(p.y*.93+2.)-1.4+p.y*.10;return abs(p.x-x)-(.045+.004*p.y);}
float hgt(vec2 p,out float w){float m=mount(p);w=max(wood(p),smoothstep(.03,.10,m));float rv=river(p);w*=smoothstep(.02,.09,rv);float h=m+.010*n2(p*1.3);
 if(w>.02&&p.y<26.){vec2 q=p*62.,i=floor(q);float b=0.;for(int k=0;k<9;k++){vec2 g=vec2(k%3-1,k/3-1),e=g+.15+.7*h22(i+g)-(q-i);float d=1.-dot(e,e)*1.05;b=max(b,d*(.75+.5*h21(i+g+9.)));}h+=w*(.009+.012*sqrt(max(b,0.)));}
 return h-.004*smoothstep(.03,0.,rv);}
vec3 field(vec2 p,out float line){vec2 q=RO*p+.12*(vec2(n2(p*.8),n2(p*.8+5.))-.5);vec2 S=vec2(.84,.56),B=floor(q/S),l=(fract(q/S))*S;float hb=h21(B+3.);vec2 z=S;if(hb>.5){l=l.yx;z=S.yx;}float n=floor(mix(3.,7.,h21(B+11.)))*(z.x>z.y?1.:1.),i=floor(l.y/z.y*n),f=fract(l.y/z.y*n)*z.y/n,k=h21(B*1.7+i*.37+2.),k2=h21(B+i*3.1+8.);float hf=floor(l.x/z.x*2.),r2=h21(B+i*7.+hf*13.);if(r2>.6)k=fract(k+r2);
 vec3 c=k<.30?mix(C(118.,158.,62.),C(142.,176.,72.),k2):k<.52?mix(C(86.,134.,52.),C(104.,150.,60.),k2):k<.68?mix(C(186.,182.,92.),C(206.,190.,104.),k2):k<.80?mix(C(160.,128.,88.),C(178.,146.,104.),k2):mix(C(128.,168.,84.),C(156.,186.,96.),k2);
 c*=.88+.24*n2(p*9.+k*30.);c*=1.-.13*smoothstep(.25,.75,.5+.5*sin(l.x*6.2832/.022))*smoothstep(6.,2.,p.y);
 float e=min(min(l.x,z.x-l.x),min(l.y,z.y-l.y)),e2=min(f,z.y/n-f);line=smoothstep(.016,.007,e);c=mix(c,C(96.,120.,58.),smoothstep(.008,.002,e2)*.8);c=mix(c,C(206.,198.,176.),line);return c;}
vec3 land(vec3 d,float tt,vec3 sT,float ds){vec2 p=d.xy*tt;float w,w1,w2,h=hgt(p,w),e=max(.0016,tt*.0007),hx=hgt(p+vec2(e,0.),w1),hy=hgt(p+vec2(0.,e),w2);vec3 N=normalize(vec3(h-hx,h-hy,e));float m=mount(p),ln;
 vec3 c=field(p,ln);float far=smoothstep(7.,24.,p.y);c=mix(c,mix(C(120.,156.,72.),C(150.,168.,86.),fb(p*1.1,3)),far*.6);
 vec3 fo=mix(C(38.,74.,34.),C(70.,108.,46.),n2(p*7.)*.6+.4*n2(p*60.));fo=mix(fo,C(74.,96.,62.),smoothstep(.35,.9,m)*.7);fo=mix(fo,C(128.,122.,112.),smoothstep(.75,1.25,m+.5*(1.-N.z)));
 c=mix(c,fo,smoothstep(.25,.6,w));float rv=river(p);c=mix(c,C(196.,184.,150.),smoothstep(.035,.012,rv)*(1.-w));
 float df=max(0.,dot(N,uS));
 /* 산이 드리운 그늘 */
 float sh=1.;if(m>.02||p.y>8.){float a=0.;for(int i=1;i<9;i++){float q=.35*float(i)*(1.+tt*.02);vec3 g=vec3(p,h)+uS*q;a=max(a,(mount(g.xy)-g.z)/(.05+.05*q));}sh=1.-.8*clamp(a,0.,1.);}
 vec3 am=vec3(.34,.42,.56)*(.55+.45*N.z);vec3 L=c*(sT*1.9*df*sh+am);
 if(rv<0.)L=mix(vec3(.20,.42,.72)*.9,vec3(.55,.70,.86),smoothstep(2.,22.,p.y));return L*1.15;}
/* 앞으로 나아가며 땅을 찾음 → 거리(없으면 −1) */
float march(vec3 d,float j){float h=uC.w,t=.4;if(d.z>=0.){float up=1.9;if(h>up)return -1.;}else if(h>1.9)t=max(t,(h-1.9)/-d.z*.96);
 float dt=.02,w;int N=int(uRe);for(int i=0;i<N;i++){vec2 p=d.xy*t;float z=h+d.z*t+dot(p,p)/(2.*RE),g=hgt(p,w),q=z-g;if(q<t*.00022){return t;}dt=max(q*(t>30.?.9:.62),t*.0011);t+=dt*(i==0?.6+.4*j:1.);if(t>150.||z>1.95&&d.z>0.)return -1.;}return t>110.?-1.:t;}
/* ── 높은 곳에서 본 지구: 바다와 구름 ── */
float deck(vec2 q){vec4 a=texture(uW,q/1700.+vec2(.11,.37)),b=texture(uW,q/430.+vec2(uK.z,.2)),c=texture(uW,q/118.);float k=a.g*.62+a.b*.30+(b.g-.5)*.42+(b.r-.45)*.34;return smoothstep(.40,.72,k+(c.r-.42)*.30+(c.g-.5)*.16);}
vec3 globe(vec3 P,vec3 n,vec3 sT,vec3 d){vec2 q=P.xy;float c=deck(q),c2=deck(q+uS.xy*2.6),nd=dot(n,uS);vec3 sea=mix(C(10.,42.,88.),C(20.,82.,128.),texture(uW,q/900.).g);vec3 hl=normalize(uS-d);float sp=pow(max(0.,dot(n,hl)),60.)*.6;
 vec3 L=sea*(sT*max(0.,nd)*1.5+.10)+sT*sp*.10;vec3 cw=vec3(.96,.98,1.)*(sT*max(0.,nd+.08)*clamp(1.12-(c2-c)*1.4,.35,1.5)*1.25+vec3(.10,.13,.18)*smoothstep(-.1,.3,nd));L=mix(L,cw,c*.95);
 /* 밤: 도시 불빛 */
 if(uE.y>0.){vec2 g=q/3.2,i=floor(g);float ct=smoothstep(.56,.70,texture(uW,q/760.+.4).g+(texture(uW,q/210.).r-.4)*.35),s=0.;for(int k=0;k<9;k++){vec2 z=vec2(k%3-1,k/3-1);vec2 r=h22(i+z);vec2 e=z+r-fract(g);s+=exp(-dot(e,e)*18.)*step(.55,h21(i+z+4.));}L+=vec3(1.,.66,.30)*s*ct*uE.y*.42*(1.-c*.8);}
 return L;}
/* ── 멀리서 본 지구 전체 ── 구름과 불빛은 세 방향에서 입혀 극에서 무늬가 모이지 않게 */
vec4 tri(vec3 e,float k){vec3 w=pow(abs(e),vec3(6.));w/=w.x+w.y+w.z;return texture(uW,e.yz*k+.13)*w.x+texture(uW,e.zx*k+.47)*w.y+texture(uW,e.xy*k+.71)*w.z;}
vec3 whole(vec3 n,vec3 sT){float la=asin(clamp(n.z*uPo.x+n.y*uPo.y,-1.,1.)),lo=atan(n.x,-(n.y*uPo.x-n.z*uPo.y))+uPo.z;vec2 uv=vec2(fract(lo/6.2831853),.5-la/3.14159265);float m=textureLod(uM,uv,0.).r;
 vec4 A=tri(n,.42),B=tri(n+.09*(A.g-.5),1.25),D=tri(n,3.6);float c=smoothstep(.44,.78,A.g*.50+B.b*.34+(B.g-.5)*.42+(D.g-.5)*.26+.10),nd=dot(n,uS),night=smoothstep(.06,-.12,nd);
 vec3 ld=mix(C(52.,76.,46.),C(152.,136.,98.),smoothstep(.9,.4,abs(la))*(.4+.6*B.r));ld=mix(ld,C(214.,222.,232.),smoothstep(1.13,1.24,la+(B.g-.5)*.3));vec3 g=mix(C(12.,42.,86.),ld,m);
 vec3 L=g*(sT*max(0.,nd)*1.35+vec3(.030,.042,.068));L=mix(L,vec3(.94,.96,1.)*(sT*max(0.,nd)*1.2+vec3(.030,.041,.064)*(.6+.7*B.g)),c*.86);
 float ct=smoothstep(.55,.74,B.r*.6+D.r*.45)*m*smoothstep(1.14,.98,abs(la));ct*=smoothstep(.50,.86,tri(n,34.).r);L+=vec3(1.,.70,.36)*ct*.55*night*(1.-c*.85)*smoothstep(200.,2600.,uC.w);return L;}
void main(){vec2 p=px();vec3 d=ray(p);float j=fract(ign(gl_FragCoord.xy)+uJ.x*7.13),b=dot(uP,d),dg=b*b-uHg,da=b*b-uHa;vec3 col=vec3(0.),Tr=vec3(1.);float t0=0.,t1=-1.,tg=-1.,al=0.;
 if(da>0.){float s=sqrt(da);t1=-b+s;t0=max(0.,-b-s);}if(b<0.&&dg>0.)tg=-b-sqrt(dg);
 if(uE.z>.5&&(tg>0.||d.z<.06)){float tm=march(d,j);if(tm>0.)tg=tm;else if(tg<0.||tg>150.)tg=tg;}
 float te=tg>0.?tg:t1;vec3 L=scat(d,t0,te,.5+(j-.5)*.8,Tr);if(uE.z>.5&&tg>0.){float q=mix(.42,.86,smoothstep(10.,70.,tg));L*=q;Tr=mix(vec3(1.),Tr,mix(.55,1.,smoothstep(5.,60.,tg)));}else if(tg>0.&&uC.w>15.){float g=clamp(-dot(d,normalize(uP+d*tg)),0.,1.),q=mix(.92,.42,smoothstep(0.,.30,g));L*=q;Tr=mix(vec3(1.),Tr,mix(1.,.6,smoothstep(0.,.30,g)));}
 if(tg>0.){vec3 P=uP+d*tg,n=normalize(P);float z=max(0.,length(P)-RE);vec3 sT=sunT(0.,dot(n,uS));al=1.;if(uE.z>.5&&tg<150.)col=land(d,tg,sT,1.);else if(uE.w>.99)col=whole(n,sT);else if(uE.w>0.)col=mix(globe(P,n,sT,d),whole(n,sT),uE.w);else col=globe(P,n,sT,d);
   if(uAu.x>0.){float th=acos(clamp(dot(n,vec3(0.,uPo.w,sqrt(1.-uPo.w*uPo.w))),-1.,1.))*57.29578;float e=(th-uAu.y)/uAu.z;col+=vec3(.05,.80,.36)*uAu.x*(exp(-e*e)+.30*exp(-abs(e)*.55));}
   al=clamp(tg/200.,.004,1.);}
 else{/* 별: 화면에 고정된 크기 */
  if(uE.x>0.&&t1<0.||uE.x>0.&&Tr.b>.02){vec3 q=d*62.,i=floor(q);float s=0.;vec3 sc=vec3(0.);for(int k=0;k<8;k++){vec3 g=i+vec3(k&1,(k>>1)&1,k>>2)-step(fract(q),vec3(.5));vec3 r=h33(g+17.);if(r.x>uE.x*.17)continue;vec3 c=normalize(g+.2+.6*h33(g+3.));float e=dot(c,d);if(e<.99)continue;float a=length(cross(c,d))*uC.z;if(a>9.)continue;float m=pow(r.y,14.),w=mix(.80,1.75,m);s=exp(-a*a/(w*w))*mix(.10,1.5,pow(r.y,5.))+m*.07*exp(-a*.62);sc+=s*mix(vec3(.78,.88,1.),vec3(1.,.90,.76),r.z);}
   float cl=1.;vec4 R0=uCl0,R1=uCl1;vec2 q0=max(R0.xy-p,p-R0.zw),q1=max(R1.xy-p,p-R1.zw);cl=min(smoothstep(-10.,40.,max(q0.x,q0.y)),smoothstep(-10.,40.,max(q1.x,q1.y)));
   col+=sc*uE.x*2.3*mix(.06,1.,cl)*smoothstep(.030,.004,dot(L,vec3(.33))*uK.x);}}
 o=vec4(col*Tr+L,al);}`;

/* ── 뭉게구름(화면의 절반 크기) ── */
const F_B=HEAD+CAM+NOI+`
uniform sampler2D uW,uA;uniform sampler3D uN;uniform vec4 uV,uHz;uniform vec3 uSc;uniform float uTi,uSt;out vec4 o;   // uV = (구름의 양, 빈 곳 반지름, 바람으로 간 거리, 눈높이의 y)
const float ZB=1.6,ZT=9.9;
float alt(vec3 p){return p.z+dot(p.xy,p.xy)/(2.*RE);}
float top(vec2 p,float l){vec4 a=textureLod(uW,(p+vec2(uV.z,0.))/68.,l),b=textureLod(uW,(p+vec2(uV.z*.8,3.))/260.,l);float v=mix(-.55,.30,uV.x);float m=a.r*.98+(b.g-.5)*.9+v;float x=max(0.,m*1.18-.06);x=x<.62?x:.62+.40*(1.-exp(-(x-.62)/.40));return mix(ZB,ZT-.7,x);}
float den(vec3 p,float l,bool fine){float z=alt(p);if(z<ZB||z>ZT)return 0.;float r=length(p.xy);float T=top(p.xy,l),f=(T-z)/1.5;if(uV.y>0.)f-=2.4*smoothstep(uV.y,uV.y*.55,r)*smoothstep(ZT+2.,ZT-1.,uC.w);{float u=smoothstep(ZT-2.2,ZT,z);f-=1.5*u*u;}if(f<-.7)return 0.;   // 층의 천장에서 칼같이 잘리지 않고 둥글게
 vec3 q=vec3(p.xy+vec2(uV.z,0.),z*1.15);float n=textureLod(uN,q/7.5,max(0.,l-1.)).r;f+=(n-.52)*1.75;if(fine)f+=(textureLod(uN,q/1.9+.3,max(0.,l)).b-.5)*.55;return clamp(f*1.7,0.,1.)*smoothstep(ZB,ZB+.7,z);}
void main(){vec2 p=px();vec3 d=ray(p);o=vec4(0.);float h=uC.w;if(uV.x<.01)return;
 /* 층의 위아래와 만나는 곳(지구가 둥근 것을 넣어) */
 float a=dot(d.xy,d.xy)/(2.*RE),t0=0.,t1=260.;
 {float c=h-ZT,D=d.z*d.z-4.*a*c;if(h>ZT){if(D<0.||d.z>0.)return;t0=(-d.z-sqrt(D))/(2.*a);}else{if(D>0.)t1=min(t1,(-d.z+sqrt(D))/(2.*a));}}
 {float c=h-ZB,D=d.z*d.z-4.*a*c;if(h>ZB){if(D>0.&&d.z<0.)t1=min(t1,(-d.z-sqrt(D))/(2.*a));}else{if(d.z<=0.&&D<0.)return;float q=(-d.z+sqrt(max(D,0.)))/(2.*a);t0=max(t0,q);}}
 t0=max(t0,uV.y*.45);if(h>ZT)t1=min(t1,t0+90.);else t1=min(t1,t0+mix(260.,34.,smoothstep(ZB-1.3,ZB+.6,h)));if(t1<=t0||t0>420.)return;
 float j=fract(ign(gl_FragCoord.xy)+uJ.x*5.7+uTi*0.),t=t0,T=1.,tc=0.,ws=0.;vec3 L=vec3(0.);int N=int(uSt);float c=dot(d,uS),ph=.55+.75*pow(max(0.,.5+.5*c),6.);float g0=max(.10,(t1-t0)/float(N)*.55);
 for(int i=0;i<N;i++){float st=max(g0*.55,t*.012)*(1.+float(i)*.012);float tt=t+st*(i==0?j:1.);if(i==0)tt=t0+st*j;t=tt;if(t>t1||T<.02)break;vec3 q=vec3(0.,0.,h)+d*t;float lo=clamp(log2(t*.75/uC.z*2./(68./1024.)),0.,6.),D=den(q,lo,t<60.);
  if(D>.01){float tu=0.,sh=0.;for(int k=0;k<5;k++){float s=.16*pow(2.05,float(k));sh+=den(q+uS*s,lo+1.,false)*s*1.05;}
   float z=alt(q),e=clamp((z-ZB)/(ZT-ZB),0.,1.);vec3 dl=uSc*(exp(-sh*1.05)*.80+exp(-sh*.26)*.30)*ph*(1.-exp(-D*3.4)*.45);vec3 am=mix(vec3(.23,.30,.42),vec3(.50,.62,.80),e*e)*.92;float al=1.-exp(-D*st*4.4);vec3 S=dl+am;L+=T*al*S;tc+=T*al*t;ws+=T*al;T*=1.-al;}}
 float A=1.-T;if(A<.004)return;tc/=max(ws,1e-4);vec3 hz=texture(uA,vec2(clamp(p.x/1920.,.0,1.),1.-uHz.w/1080.)).rgb;float F=1.-exp(-pow(tc/uHz.x,1.25));L=mix(L,hz*A,F);A*=smoothstep(420.,300.,t0);L*=smoothstep(420.,300.,t0);o=vec4(L,A);}`;
/* 앞 화면과 섞기 */
const F_H=HEAD+`uniform sampler2D uA,uB;uniform float uM;in vec2 vP;out vec4 o;void main(){o=mix(texture(uB,vP),texture(uA,vP),uM);}`;

/* ── 합치기 ── */
const F_C=HEAD+NOI+`uniform sampler2D uA,uB,uW;uniform vec4 uD,uOz,uK,uSr0,uSr1,uWt,uWm;uniform float uTi,uCb,uDg;uniform vec3 uTn;uniform vec2 uWH;in vec2 vP;out vec4 o;
void main(){vec2 p=vec2(vP.x,1.-vP.y)*vec2(1920.,1080.);vec4 a=texture(uA,vP);vec3 c=a.rgb;float gd=a.a*200.;
 if(a.a>.001&&uK.y>0.){float g=smoothstep(2.,14.,gd)*smoothstep(95.,48.,gd)*exp(-pow((p.x-1130.)/620.,2.));c=mix(c,c*vec3(1.42,1.02,.60)+vec3(.20,.085,.0),g*uK.y*.55);}
 if(a.a>.001&&uWt.z>0.){float g=smoothstep(7.,20.,gd)*smoothstep(64.,44.,gd)*smoothstep(uWt.x-90.,uWt.x+60.,p.x)*smoothstep(uWt.y+90.,uWt.y-60.,p.x);c*=1.-.62*g*uWt.z;}
 if(uCb>0.){vec4 b=texture(uB,vP);c=c*(1.-b.a*uCb)+b.rgb*uCb;}
 if(uD.z>0.){float r=distance(p,uD.xy),R=uD.w;c+=vec3(1.,.90,.62)*uD.z*(.60*exp(-r/(R*mix(.55,1.5,uDg)))+.12*uDg*exp(-r/(R*5.)));c=mix(c,vec3(9.,8.6,7.4),uD.z*smoothstep(R+1.,R-1.,r));}
 if(uOz.z>0.){float m=(uOz.x+uOz.y)*.5,hh=(uOz.y-uOz.x)*.5,w=6.*sin(p.x*.0042+uTi*.05)+4.*sin(p.x*.011-uTi*.04),y=(p.y-m-w)/hh,g=exp(-y*y*1.9);float n=texture(uW,vec2(p.x*.00016+uTi*.0006,p.y*.0011)).g-.5;g*=1.+n*.7;g*=smoothstep(uWm.w>0.?uWm.w:-1.,uWm.w>0.?uWm.w+260.:0.,p.x);c+=vec3(.20,.62,.86)*g*uOz.z*.62;}
 if(uWm.z>0.){float y=(p.y-(uWm.x+uWm.y)*.5-5.*sin(p.x*.005-uTi*.06))/((uWm.y-uWm.x)*.5),g=exp(-y*y*2.1)*(1.+(texture(uW,vec2(p.x*.00021-uTi*.0008,p.y*.0013)).g-.5)*.8)*smoothstep(uWm.w>0.?uWm.w:-1.,uWm.w>0.?uWm.w+260.:0.,p.x);c=mix(c,vec3(1.75,.80,.27),clamp(g*uWm.z,0.,1.));}
 c*=uTn;{float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,uK.z));}c=1.-exp(-c*uK.x);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),uK.w);
 float s=1.;{vec4 q=uSr0;if(q.z>0.)s*=1.-q.z*(1.-smoothstep(0.,1.,(p.x-q.x)/(q.y-q.x)));q=uSr1;if(q.z>0.)s*=1.-q.z*(1.-smoothstep(0.,1.,(p.x-q.x)/(q.y-q.x)));}c*=mix(vec3(.16,.27,.62),vec3(1.),s)*mix(1.,s,.35);
 o=vec4(c+(h21(gl_FragCoord.xy)-.5)/255.,1.);}`;

/* ── 오로라: 극을 두른 얇은 막. 아래 끝 100 km, 초록 100~200 km, 붉은빛 200~320 km ── */
const V_U=HEAD+`uniform vec3 uP,uX,uY,uZ;uniform vec4 uC,uPo,uQ;uniform float uTi,uSg;out vec4 vA;out vec3 vB;
const float RE=6371.;
/* 막이 지나가는 길: s = 고리를 따라 잰 각(라디안). 주름이 접히게 앞뒤로도 되돌아간다 */
vec2 path(float s,float t){float a=s+.030*sin(s*23.+t*.10)+.0165*sin(s*61.-t*.16+1.)+.0052*sin(s*173.+t*.27+2.),c=uPo.y+uPo.z*(1.05*sin(s*9.+.6+t*.05)+uPo.w*(.72*sin(s*31.+t*.12+cos(s*13.))+.34*sin(s*83.-t*.21)+.13*sin(s*211.+t*.33)));return vec2(a,c*.01745329);}
vec3 pos(vec2 q,float r){vec3 M=vec3(0.,uPo.x,sqrt(1.-uPo.x*uPo.x)),E=vec3(1.,0.,0.),F=cross(M,E);vec3 n=M*cos(q.y)+(E*sin(q.x)-F*cos(q.x))*sin(q.y);return n*r;}
void main(){int i=gl_VertexID/2,k=gl_VertexID&1;float u=float(i)/uSg*2.-1.,s=uQ.z*(u*u*u*(1.-uQ.w)+u*uQ.w);vec2 q=path(s,uTi),q2=path(s+.0004,uTi);float v=float(k),H=mix(100.,340.,v);vec3 P=pos(q,RE+H),W=pos(q2,RE+100.)-pos(q,RE+100.);vec3 D=P-uP;vec3 n=normalize(cross(W,P));float nd=abs(dot(n,normalize(D)));
 float x=dot(D,uX),y=dot(D,uY),z=dot(D,uZ);
 /* 지구에 가려지는지 */
 vec3 d=normalize(D);float b=dot(uP,d),g=b*b-(dot(uP,uP)-(RE+40.)*(RE+40.)),hid=(b<0.&&g>0.&&-b-sqrt(g)<length(D)-60.)?0.:1.;
 vA=vec4(s*RE*sin(uPo.y*.01745),v,nd,hid);vB=vec3(length(D),s,0.);
 vec2 e=vec2(uC.x+x/z*uC.z,uC.y-y/z*uC.z);gl_Position=vec4((e/vec2(960.,540.)-1.)*vec2(1.,-1.)*z,0.,z);if(z<5.)gl_Position=vec4(2.,2.,2.,1.);}`;
const F_U=HEAD+NOI+`uniform vec4 uAk,uQ;uniform float uTi;in vec4 vA;in vec3 vB;out vec4 o;   // uAk = (밝기, 자란 정도, 옆으로 옅어지는 x0, x1)
void main(){float s=vA.x,v=vA.y,z=100.+240.*v,far=uQ.w;
 float a=n2(vec2(s*.42,uTi*.22)),b=n2(vec2(s*.13+7.,uTi*.13)),c=n2(vec2(s*1.5+3.,uTi*.5)),w=fwidth(s);float ry=mix(a,.5,clamp(w*.42*.8,0.,1.))*.62+mix(c,.5,clamp(w*1.5*.8,0.,1.))*.38;ry=smoothstep(.22,.86,ry);
 float big=.62+.55*smoothstep(.25,.72,b),tall=mix(.55,1.25,ry)*(.7+.6*n2(vec2(s*.05+2.,uTi*.09)));
 float hh=(z-100.)/tall,lo=smoothstep(0.,5.,z-100.-3.*n2(vec2(s*.9,uTi*.4)));
 float gr=lo*exp(-pow(max(0.,hh-8.)/54.,1.25)),rd=lo*smoothstep(60.,130.,hh)*exp(-pow(max(0.,hh-135.)/62.,2.));
 float gw=mix(0.,1.,uAk.y);gr*=smoothstep(gw*260.+1.,gw*260.-60.,z-100.);rd*=smoothstep(gw*260.+1.,gw*260.-60.,z-100.);
 float ed=mix(1./max(.16,vA.z),1./max(.42,vA.z),.35);float k=uAk.x*vA.w*big*(.34+.95*ry)*ed*mix(.30,.62,far);
 vec3 col=vec3(.07,1.,.40)*gr*1.35+vec3(1.,.09,.24)*rd*.60;col+=vec3(.55,1.,.72)*pow(gr,4.)*(.25+ry)*.62;
 float x=gl_FragCoord.x;k*=mix(1.,smoothstep(uAk.w,uAk.z,x),mix(1.,.72,far));o=vec4(1.-exp(-col*k),1.);}`;

/* ── 유성: 타면서 떨어져 나온 불티와 꼬리 ── */
const V_M=HEAD+NOI+`uniform vec4 uMp,uMu;uniform vec2 uWH;uniform float uTi;out vec2 vQ;out vec4 vC;   // uMp 처음 · 끝(px), uMu = (u, 크기, 진하기, 번호)
vec2 at(float u){return mix(uMp.xy,uMp.zw,u);}float near(float e){return mix(.34,1.22,e*e*.6+e*.4);}
void main(){float u=min(uMu.x,1.),s=uMu.y,L=distance(uMp.xy,uMp.zw);vec2 dr=(uMp.zw-uMp.xy)/L,nr=vec2(-dr.y,dr.x);int c=gl_VertexID%6;vec2 q=vec2(c==1||c==2||c==4?1.:-1.,c==2||c==4||c==5?1.:-1.);if(c==3)q=vec2(-1.,-1.);if(c==0)q=vec2(-1.,-1.);
 if(c==0)q=vec2(-1,-1);else if(c==1)q=vec2(1,-1);else if(c==2)q=vec2(1,1);else if(c==3)q=vec2(-1,-1);else if(c==4)q=vec2(1,1);else q=vec2(-1,1);
 float i=float(gl_InstanceID),r=sqrt(h11(i+uMu.w*131.+1.)),r2=h11(i*1.7+5.+uMu.w),r3=h11(i*2.3+9.);float e=r,age=(uMu.x-e)*2.6;s*=near(e);vec2 P=vec2(-99.);vC=vec4(0.);vQ=q;
 if(e<=u&&age<1.){float br=pow(sin(3.14159*clamp(e*.80+.10,0.,1.)),.9),f=1.-age;vec2 dv=nr*(r2-.5)*(8.+70.*age)*s*(.4+r3)+vec2((r3-.5)*20.,18.*age*age)*s;P=at(e)-dr*age*26.*s*r2+dv*age;float sz=mix(3.4,1.0,age)*s*(.6+1.1*r2*r2);vec3 col=mix(vec3(1.,.95,.82),mix(vec3(1.,.62,.24),vec3(.85,.22,.08),smoothstep(.45,1.,age)),smoothstep(.0,.35,age));vC=vec4(col,uMu.z*br*f*f*(.45+.75*r3));P+=(dr*q.x*(1.+2.6*(1.-age))+nr*q.y)*sz;}
 gl_Position=vec4((P/vec2(960.,540.)-1.)*vec2(1.,-1.),0.,1.);}`;
const F_M=HEAD+`in vec2 vQ;in vec4 vC;out vec4 o;void main(){float d=dot(vQ,vQ);float a=exp(-d*2.6)-.075;if(a<=0.)discard;o=vec4(vC.rgb*vC.a*a*1.25,1.);}`;
/* 꼬리와 머리의 빛 */
const F_MT=HEAD+NOI+`uniform vec4 uMp,uMu;uniform float uTi;in vec2 vP;out vec4 o;void main(){vec2 p=vec2(vP.x,1.-vP.y)*vec2(1920.,1080.),a=uMp.xy,b=uMp.zw;float L=distance(a,b);vec2 d=(b-a)/L,q=p-a;float u=min(uMu.x,1.),s=uMu.y,hd=u*L,x=dot(q,d),y=q.x*-d.y+q.y*d.x;float e=clamp(x/L,0.,1.),age=(uMu.x-x/L);if(age<-.4)discard;float s0=s;s*=mix(.34,1.22,e*e*.6+e*.4);
 float br=pow(sin(3.14159*clamp(e*.80+.10,0.,1.)),.9),al=step(0.,x)*exp(-max(0.,age)*4.6)*br,w=(2.6+15.*max(0.,age)*(.6+.8*n2(vec2(x*.018,3.+uTi*.6))))*s;float wy=(n2(vec2(x*.012+4.,uTi*.7))-.5)*46.*max(0.,age)*s;float core=exp(-pow((y-wy)/w,2.));float gl=exp(-length(vec2(max(0.,x-hd+16.*s)*1.5,y))/(20.*s))*.30;
 vec3 c=mix(vec3(1.,.93,.78),mix(vec3(1.,.58,.22),vec3(.62,.20,.14),smoothstep(.30,.8,age)),smoothstep(.02,.22,age))*(core*1.05*smoothstep(0.,7.*s,hd-x)+gl*exp(-max(0.,age)*5.))*al;
 /* 머리: 앞쪽이 눌린 밝은 빛 */
 float hb=pow(sin(3.14159*clamp(u*.80+.10,0.,1.)),.9)*smoothstep(1.12,.97,uMu.x);vec2 h=vec2(x-hd,y)/(s0*mix(.34,1.22,u*u*.6+u*.4));h.x*=h.x>0.?1.9:.62;float r=length(h);c+=hb*(vec3(1.,.97,.9)*exp(-r*r/70.)*1.6+vec3(1.,.72,.38)*exp(-r/15.)*.72+vec3(1.,.45,.18)*exp(-r/52.)*.20);
 o=vec4(1.-exp(-c*uMu.z*1.5),1.);}`;
/* ── 여객기 ── */
const V_J=HEAD+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;uniform vec4 uJt;uniform mat3 uRo;out vec3 vN,vC,vO;void main(){vec3 p=uRo*aP;vN=uRo*aN;vC=aC;vO=aP;float z=1.+p.z*.10;vec2 e=uJt.xy+vec2(p.x,-p.y)*uJt.z*z;gl_Position=vec4((e/vec2(960.,540.)-1.)*vec2(1.,-1.),-p.z*.3,1.);}`;
const F_J=HEAD+`in vec3 vN,vC,vO;uniform vec4 uJt;uniform vec3 uS;out vec4 o;void main(){vec3 n=normalize(vN),c=pow(vC,vec3(2.2));if(vC.r>.94&&abs(vO.y-.012)<.0072&&abs(vO.x)<.36&&abs(n.z)>.5){float f=abs(fract(vO.x*46.)-.5);if(f<.27)c=vec3(.03,.05,.09);}
 float df=max(0.,dot(n,uS)),sk=.5+.5*n.y;vec3 h=normalize(uS+vec3(0,0,1));float sp=pow(max(0.,dot(n,h)),42.);vec3 L=c*(vec3(1.,.97,.90)*df*1.05+mix(vec3(.62,.70,.82),vec3(.22,.36,.62),sk)*.62)+sp*.35;L=pow(1.-exp(-L*1.45),vec3(1./2.2));o=vec4(L*uJt.w,uJt.w);}`;
/* 비행운 */
const F_K=HEAD+NOI+`uniform vec4 uJt;uniform float uTi,uX0;in vec2 vP;out vec4 o;void main(){vec2 p=vec2(vP.x,1.-vP.y)*vec2(1920.,1080.);float s=uJt.z,x=(uJt.x-.30*s-p.x)/s,a=0.;if(x<0.)discard;for(int i=0;i<2;i++){float y0=uJt.y+(i==0?.085:.045)*s+x*s*.012,w=(.010+.012*x)*s,n=(n2(vec2(p.x*.02+uTi*.5,float(i)*9.))-.5)*w*.9;a+=exp(-pow((p.y-y0-n)/w,2.));}a=min(a,1.)*smoothstep(0.,.16,x)*exp(-x*.62)*.72*uJt.w*smoothstep(uX0,uX0+160.,p.x);o=vec4(vec3(.97,.985,1.)*a,a);}`;

let gl=null,G=null,dead=false,cv=null;
function prog(v,f){const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(o),m=/0:(\d+)/.exec(e),L=c.split('\n');throw Error(e+(m?' » '+L[m[1]-1].slice(0,300):''));}return o;};
  const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link '+gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return {p,u};}
const tex=(w,h,i,f,t,d,mip,wrap)=>{const o=gl.createTexture(),T=gl.TEXTURE_2D;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(T,o);gl.texStorage2D(T,mip?1+Math.floor(Math.log2(Math.max(w,h))):1,i,w,h);if(d)gl.texSubImage2D(T,0,0,0,w,h,f,t,d);gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_WRAP_S,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);return o;};
const board=(w,h)=>{const t=tex(w,h,gl.RGBA16F),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('그림판을 만들지 못함');return {t,f,w,h,free(){gl.deleteTexture(t);gl.deleteFramebuffer(f);}};};
const use=o=>{gl.useProgram(o.p);return (k,v)=>{const l=o.u[k];if(l==null)return;if(typeof v==='number')gl.uniform1f(l,v);else gl['uniform'+v.length+'fv'](l,v);};};
const bind=(o,k,t,n,d3)=>{const l=o.u[k];if(l==null)return;gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(d3?gl.TEXTURE_3D:gl.TEXTURE_2D,t);gl.uniform1i(l,n);};
const quad=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
/* 여객기의 모양: 몸통(돌림) · 날개 · 꼬리 · 엔진. 길이 1, x 앞쪽이 + */
function plane(){const a=[],tri=(p,q,r,n,c)=>{[[p,n[0]],[q,n[1]],[r,n[2]]].forEach(v=>a.push(...v[0],...v[1],...c));};const W=[.955,.965,.975],B=[.10,.24,.46],Gy=[.70,.74,.79];
  const lathe=(P,n,o,col,sq=1)=>{for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const f=(j,q)=>{const t=q/n*Math.PI*2,r=P[j][1],y0=P[j][2]||0;return [P[j][0]+o[0],Math.cos(t)*r*sq+y0+o[1],Math.sin(t)*r+o[2]];},g=(j,q)=>{const t=q/n*Math.PI*2,A=P[Math.max(0,j-1)],Z=P[Math.min(P.length-1,j+1)],dx=Z[0]-A[0],dr=Z[1]-A[1],l=Math.hypot(dx,dr)||1,s=dx<0?-1:1;return [-dr/l*s,Math.cos(t)*Math.abs(dx)/l,Math.sin(t)*Math.abs(dx)/l];};
      const p=f(i,k),q=f(i+1,k),r=f(i+1,k+1),s=f(i,k+1),np=g(i,k),nq=g(i+1,k),nr=g(i+1,k+1),ns=g(i,k+1),c=typeof col==='function'?col((P[i][0]+P[i+1][0])/2,(k+.5)/n):col;tri(p,q,r,[np,nq,nr],c);tri(p,r,s,[np,nr,ns],c);}};
  lathe([[-.5,.002,.030],[-.44,.013,.024],[-.36,.030,.013],[-.27,.044,.003],[-.18,.050,0],[.30,.050,0],[.38,.047,-.001],[.44,.037,-.004],[.475,.024,-.008],[.493,.011,-.011],[.5,.001,-.012]],28,[0,0,0],(x,q)=>x>.41&&x<.462&&(q<.13||q>.87)&&!(q<.02||q>.98)?[.05,.08,.13]:(Math.abs(q-.5)<.17?Gy:W));
  /* 날개: 뿌리와 끝의 [앞전 x, 시위, y, z, 두께] */
  const wing=(r,t,c,up)=>{const n=8,pr=k=>{const u=k/n;return [u,Math.sqrt(u)*(1-u)*2.1];};for(let s=0;s<2;s++)for(let k=0;k<n;k++){const sg=s?-1:1,pt=(w,q)=>{const e=pr(q);return up?[w[0]-w[1]*e[0],w[2],w[3]+sg*w[4]*e[1]]:[w[0]-w[1]*e[0],w[2]+sg*w[4]*e[1],w[3]];};const p=pt(r,k),q=pt(r,k+1),a1=pt(t,k),a2=pt(t,k+1);const e1=q.map((v,i)=>v-p[i]),e2=a1.map((v,i)=>v-p[i]);let N=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(...N)||1;N=N.map(v=>v/l);const d=up?2:1;if(N[d]*sg<0)N=N.map(v=>-v);tri(p,q,a2,[N,N,N],c);tri(p,a2,a1,[N,N,N],c);}};
  [1,-1].forEach(z=>{wing([.105,.215,-.026,.03*z,.020],[-.115,.062,.022,.50*z,.006],Gy);wing([-.385,.105,.030,.012*z,.008],[-.470,.042,.046,.175*z,.003],Gy);wing([-.115,.062,.022,.50*z,.006],[-.155,.030,.058,.525*z,.002],B);
    lathe([[-.055,.012],[-.02,.021],[.03,.027],[.075,.027],[.088,.023],[.084,.018]],16,[.055,-.060,.165*z],x=>x>.07?[.32,.35,.40]:W);});
  wing([-.325,.155,.040,0,.007],[-.462,.066,.190,0,.003],B,true);return new Float32Array(a);}
function init(){const T0=performance.now();cv=document.createElement('canvas');cv.width=1920;cv.height=1080;cv.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;display:block';cv.className='skyk';
  gl=cv.getContext('webgl2',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 없음');if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('그림판 형식을 못 씀');gl.getExtension('EXT_float_blend');
  G={e:gl.createVertexArray(),O:{T:prog(VQ,F_T),N3:prog(VQ,F_N3),N2:prog(VQ,F_N2),A:prog(VQ,F_A),B:prog(VQ,F_B),H:prog(VQ,F_H),C:prog(VQ,F_C),U:prog(V_U,F_U),M:prog(V_M,F_M),MT:prog(VQ,F_MT),J:prog(V_J,F_J),K:prog(VQ,F_K)}};
  gl.bindVertexArray(G.e);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  const to=(o,t,w,h,f)=>{gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.viewport(0,0,w,h);const S=use(o);if(f)f(S);quad();};
  G.T=tex(256,64,gl.RGBA16F);to(G.O.T,G.T,256,64);
  G.W=tex(1024,1024,gl.RGBA8,0,0,null,true,true);to(G.O.N2,G.W,1024,1024);gl.bindTexture(gl.TEXTURE_2D,G.W);gl.generateMipmap(gl.TEXTURE_2D);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);
  {const N=64,T=gl.TEXTURE_3D;G.N=gl.createTexture();gl.bindTexture(T,G.N);gl.texStorage3D(T,5,gl.RGBA8,N,N,N);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_WRAP_R,gl.REPEAT]].forEach(p=>gl.texParameteri(T,p[0],p[1]));const S=use(G.O.N3);gl.viewport(0,0,N,N);for(let z=0;z<N;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,G.N,0,z);S('uZ',(z+.5)/N);quad();}gl.bindTexture(T,G.N);gl.generateMipmap(T);}
  gl.deleteFramebuffer(fb);
  /* 육지 지도(수업 파일의 glMask가 있으면) */
  {let m=null;try{m=typeof glMask==='function'?glMask():null;}catch(e){}gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);const d=new Uint8Array(1440*720);if(m)for(let i=0;i<d.length;i++)d[i]=m[i]*255;G.M=tex(1440,720,gl.R8,gl.RED,gl.UNSIGNED_BYTE,d,true,true);gl.bindTexture(gl.TEXTURE_2D,G.M);gl.generateMipmap(gl.TEXTURE_2D);}
  {const d=plane();G.J=gl.createVertexArray();G.jn=d.length/9;gl.bindVertexArray(G.J);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);[0,1,2].forEach(i=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);});gl.bindVertexArray(G.e);}
  G.q=gl.getExtension('EXT_disjoint_timer_query_webgl2');G.qs=[];stat.lv=QS.has('lv')?cl(+QS.get('lv'),0,3):0;
  if(gl.getError())throw Error('그리기 오류');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;cv.remove();});stat.init=Math.round(performance.now()-T0);}
function prep(){if(dead||OFF)return false;if(G)return true;try{init();}catch(e){stat.err=String(e.message||e);console.warn('SKYK: '+stat.err);dead=true;gl=null;return false;}return true;}
const LV=[{a:1,b:.5,sa:30,rm:130,sb:52},{a:.8,b:.42,sa:24,rm:100,sb:42},{a:.62,b:.34,sa:20,rm:80,sb:34},{a:.48,b:.27,sa:16,rm:64,sb:28}];
function size(){const q=LV[stat.lv],w=Math.round(1920*q.a),h=Math.round(1080*q.a);if(G.lv===stat.lv)return;G.lv=stat.lv;['A','S','B','B2'].forEach(k=>G[k]&&G[k].free());G.A=board(w,h);G.S=board(Math.round(w*.44),Math.round(h*.44));const bw=Math.round(1920*q.b),bh=Math.round(1080*q.b);G.B=board(bw,bh);G.B2=board(bw,bh);G.key='';G.bk='';cv.width=w<1300?1344:1920;cv.height=w<1300?756:1080;}
const HAL=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
/* 해의 방향: 오른쪽 위, 조금 앞쪽(보는 사람 쪽) */
const sunv=(el,az=62)=>{const e=el*D2,a=az*D2,v=[Math.cos(e)*Math.sin(a),-Math.cos(e)*Math.cos(a)*.45,Math.sin(e)],l=Math.hypot(...v);return v.map(x=>x/l);};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* 오로라 고리: 극은 앞쪽으로 COL°, 고리의 반지름 OVA° */
const COL=26.6,OVA=22.6;
function camera(s){const h=s.h,q=s.orb||0;if(q<=0)return {P:[0,0,R+h],X:[1,0,0],Y:[0,0,1],Z:[0,1,0],h,f:s.f||1400,cx:s.cx??960,cy:s.ye};
  const e=ss(0,1,q),D=Math.exp(mix(Math.log(h),Math.log(15500),Math.pow(e,.86))),th=mix(0,-9,ss(.15,1,q))*D2,P=[0,Math.sin(th)*(R+D),Math.cos(th)*(R+D)];
  const T0=[0,900,R+h],T1=[0,R*.40,R*.52],k=ss(0,.80,q),T=T0.map((v,i)=>mix(v,T1[i],k)),Z=nrm(T.map((v,i)=>v-P[i])),up=nrm([0,mix(0,1,k),mix(1,.55,k)]),X=nrm(crs(Z,up)),Y=crs(X,Z);
  return {P,X,Y,Z,h:D,f:mix(s.f||1400,s.f1||1180,e),cx:mix(s.cx??960,s.cx1??640,ss(.1,1,q)),cy:mix(s.ye,s.cy1??560,ss(0,.9,q))};}
let last=0,slow=0;
/* 그리다 문제가 생기면 그만두고 고정 그림이 보이게 */
const draw=(t,s)=>{try{return paint(t,s);}catch(e){stat.err=String(e.message||e);console.warn('SKYK: '+stat.err);dead=true;cv.remove();return false;}};
function paint(t,s){if(dead||!gl)return false;const c0=performance.now(),O=G.O,calm=CALM();size();
  let qy=null;if(G.q&&!calm){while(G.qs.length&&gl.getQueryParameter(G.qs[0],gl.QUERY_RESULT_AVAILABLE)){const q=G.qs.shift();if(!gl.getParameter(G.q.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);}if(G.qs.length<4){qy=gl.createQuery();gl.beginQuery(G.q.TIME_ELAPSED_EXT,qy);}}
  const c=camera(s),S=sunv(s.el??46,s.az??62),q=LV[stat.lv],h=c.h,ex=s.ex??1,orb=s.orb||0,au=s.aur&&s.aur.k>.003?s.aur:null,cv_=s.cov||0;
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(G.e);
  const cam=(set,B,J)=>{set('uP',c.P);set('uX',c.X);set('uY',c.Y);set('uZ',c.Z);set('uS',S);set('uC',[c.cx,c.cy,c.f,h]);if(B){set('uWH',[B.w,B.h]);set('uJ',J);}};
  /* 1. 하늘 · 땅 · 지구: 상태가 바뀔 때만 */
  const L=s.clr||[],key=[h.toFixed(4),c.cx.toFixed(2),c.cy.toFixed(2),c.f.toFixed(2),(s.el??46).toFixed(2),(s.az??62).toFixed(1),(s.star||0).toFixed(2),(s.nit||0).toFixed(2),orb.toFixed(4),au?(au.k*(au.g??1)).toFixed(2):0,JSON.stringify(L)].join();
  if(key!==G.key){G.mv=!!G.key;G.key=key;G.n=0;}else if(G.mv){G.mv=false;G.n=0;}const MX=calm?28:20,rep=calm?MX:1,AB=G.mv&&!calm&&(h<20||orb>0)?G.S:G.A;
  for(let r=0;r<rep&&G.n<MX;r++){const n=G.n++,A=AB,J=[HAL(n+1,2)-.5,HAL(n+1,3)-.5],set=use(O.A);gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,0,A.w,A.h);cam(set,A,J);bind(O.A,'uT',G.T,0);bind(O.A,'uW',G.W,1);bind(O.A,'uM',G.M,2);
    set('uHg',h*(2*R+h));set('uHa',h*(2*R+h)+R*R-6481*6481);set('uE',[s.star||0,s.nit||0,h<14.5&&!orb?1:0,ss(0,.12,orb)]);set('uK',[ex*1.0,cv_,.13,n?q.sa+8:q.sa]);set('uRe',n?q.rm*1.7:q.rm);set('uCl0',L[0]||[-9e3,-9e3,-9e3,-9e3]);set('uCl1',L[1]||[-9e3,-9e3,-9e3,-9e3]);
    const pn=(90-80.7)*D2+COL*D2;set('uPo',[Math.cos(pn),Math.sin(pn),(180-72.7)*D2,Math.sin(COL*D2)]);set('uAu',au?[mix(.020,.050,ss(0,.6,orb))*au.k*(au.g??1),OVA,1.15,0]:[0,0,1,0]);
    if(n){gl.enable(gl.BLEND);gl.blendColor(0,0,0,1/(n+1));gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);}quad();gl.disable(gl.BLEND);}
  /* 2. 구름 */
  let cb=0;if(cv_>.01&&h<46){cb=ss(46,26,h);const k2=[h.toFixed(3),cv_.toFixed(3),(s.hole||0).toFixed(2),c.cy.toFixed(1),c.f.toFixed(1),(s.el??46).toFixed(1)].join(),mv=k2!==G.bk;G.bk=k2;G.bn=mv?0:(G.bn||0)+1;const m=calm?18:1;
    for(let r=0;r<m;r++){const n=G.fr=(G.fr||0)+1,J=[HAL(n%64+1,2)-.5,HAL(n%64+1,3)-.5],set=use(O.B);gl.bindFramebuffer(gl.FRAMEBUFFER,G.B2.f);gl.viewport(0,0,G.B2.w,G.B2.h);cam(set,G.B2,mv&&!calm?[0,0]:J);bind(O.B,'uW',G.W,0);bind(O.B,'uN',G.N,1,true);bind(O.B,'uA',AB.t,2);const lit=[1,.965,.90].map(v=>v*(s.lit||1.55));set('uV',[cv_,s.hole||0,(s.wind??t*.012),c.cy]);set('uHz',[mix(70,230,ss(2,14,h)),0,0,cl(c.cy+dip(h,c.f)-10,4,1076)]);set('uSc',lit);set('uTi',t);set('uSt',q.sb);quad();
      const mm=calm?1/(r+1):mv?1:Math.max(.07,1/(G.bn+1));gl.bindFramebuffer(gl.FRAMEBUFFER,G.B.f);const H=use(O.H);bind(O.H,'uA',G.B2.t,0);H('uM',1);if(mm<1){gl.enable(gl.BLEND);gl.blendColor(0,0,0,mm);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);}bind(O.H,'uB',G.B2.t,1);quad();gl.disable(gl.BLEND);}}else G.bk='';
  /* 3. 합치기 */
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);{const set=use(O.C),Z=[0,0,0,0];bind(O.C,'uA',AB.t,0);bind(O.C,'uB',G.B.t,1);bind(O.C,'uW',G.W,2);set('uCb',cb);set('uTi',t);set('uD',s.disc||Z);set('uDg',1-ss(16,50,h));set('uTn',s.tint||[1,1,1]);set('uOz',s.oz?s.oz.slice(0,4):Z);const w=s.warm||Z;set('uWm',[w[0],w[1],w[2]||0,s.oz?s.oz[3]||0:s.wx||0]);set('uK',[ex,s.heat||0,s.sat??1.25,s.con??.35]);set('uWt',s.wet?[...s.wet,0]:Z);const r=s.scr||[];set('uSr0',r[0]?[...r[0],0]:Z);set('uSr1',r[1]?[...r[1],0]:Z);quad();}
  const KX=cv.width/1920;
  /* 4. 오로라 */
  if(au){const set=use(O.U),far=ss(0,.6,orb),N=calm||stat.lv<2?9000:5000;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);cam(set);set('uPo',[Math.sin(COL*D2),OVA,1.05,mix(1,.42,ss(.3,.68,orb))]);set('uQ',[0,0,Math.PI,mix(.012,1,ss(0,.9,orb))]);set('uTi',au.ph??t);set('uSg',N);set('uAk',[au.k,au.g??1,(s.ax0??5000)*KX,(s.ax1??6000)*KX]);gl.drawArrays(gl.TRIANGLE_STRIP,0,(N+1)*2);gl.disable(gl.BLEND);}
  /* 5. 유성 */
  if(s.met&&s.met.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);s.met.forEach((m,i)=>{if(m.u<=0||m.u>1.6||m.a<.01)return;const v=[m.u,m.s,m.a,i];let set=use(O.MT);set('uMp',m.p);set('uMu',v);set('uTi',t);const x0=Math.min(m.p[0],m.p[2])-220,x1=Math.max(m.p[0],m.p[2])+220,y0=Math.min(m.p[1],m.p[3])-220,y1=Math.max(m.p[1],m.p[3])+220;gl.enable(gl.SCISSOR_TEST);gl.scissor(x0*KX,(1080-y1)*KX,(x1-x0)*KX,(y1-y0)*KX);quad();gl.disable(gl.SCISSOR_TEST);set=use(O.M);set('uMp',m.p);set('uMu',v);gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.round(900*Math.min(1,m.s)));});gl.disable(gl.BLEND);}
  /* 6. 여객기 */
  if(s.jet&&s.jet.a>.01){const j=s.jet,v=[j.x,j.y,j.s,j.a];gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);let set=use(O.K);set('uJt',v);set('uTi',t);set('uX0',j.x0??-400);quad();gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.depthFunc(gl.LEQUAL);set=use(O.J);set('uJt',v);set('uS',nrm([.42,.80,.42]));const y=(j.yaw??-20)*D2,p=(j.pit??11)*D2,r=0,cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p);gl.uniformMatrix3fv(O.J.u.uRo,false,[cy,sp*sy,cp*sy*-1,0,cp,sp,sy,-sp*cy,cp*cy]);gl.bindVertexArray(G.J);gl.drawArrays(gl.TRIANGLES,0,G.jn);gl.bindVertexArray(G.e);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);}
  if(qy){gl.endQuery(G.q.TIME_ELAPSED_EXT);G.qs.push(qy);}
  if(!QS.has('lv')&&!calm){const d=c0-last;last=c0;if(d>30&&d<400)slow+=d;else slow=Math.max(0,slow-d*2);if(slow>1200&&stat.lv<3){stat.lv++;slow=-1500;}}
  stat.cpu=performance.now()-c0;return true;}
function attach(box,mv){if(!prep())return null;if(cv.parentNode!==box)box.insertBefore(cv,box.firstElementChild&&box.firstElementChild.matches('img')?box.firstElementChild.nextSibling:box.firstChild);G.key=mv?'-':'';G.bk='';return {cv,draw};}
function warm(){if(OFF)return;(window.requestIdleCallback||setTimeout)(()=>prep());}
return {attach,warm,dip,stat,get cv(){return cv;}};
})();
