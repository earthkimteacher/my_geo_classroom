/* ═══ 수업용 바다 토막 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   바다를 네모나게 잘라 낸 입체 그림(윗면 = 해수면과 땅, 앞면 · 옆면 = 자른 단면)과 그 위의 흐름 띠(바람 · 용승 · 대기의 순환) · 해수면을 따라 흐르는 화살표 · 구름과 비를 그래픽 카드로 그린다.
   처음 쓴 수업: 지구과학/I.3.01enso.html(열대 태평양 · 연안 용승 · 적도 용승) · 통합과학2/II.1.3change.html(적도 부근 태평양)

   [불러오기] <head>의 deck.css 줄 뒤에  <script src="../engine/sea-kit.js"></script>   (모듈이 아니라서 파일로 직접 열어도 됨)

   [토막] 화면(무대 px) = (x,y) + sc·( u·W + v·X , −s/2 + s·u − v·Y − h )      u 왼쪽 0 ~ 오른쪽 1, v 앞 0 ~ 뒤 1, h 해수면 위 높이(아래는 −), s 오른쪽 끝이 낮은 정도(해수면의 경사, px)
     const B=SeaKit.block({W,D,X,Y,              // 앞면의 폭 · 깊이, 뒤로 갈 때 오른쪽 · 위로 밀리는 길이
       land:(g)=>{…},                            // 땅: 2D 캔버스 g에 (u, 1−v)를 0~1로 보고 흰색으로 칠함(이미 배율이 맞춰져 있음)
       hgt:'h=…;',                               // 땅의 높이(px). m 땅이면 1 · m1~m4 차츰 넓게 흐린 땅 · n 울퉁불퉁 · uv
       lnd:'g*=…;',                              // 땅의 색 g를 고칠 때(가뭄 등). uv
       uni:'uniform float uQ;',                  // 이 토막의 값(그릴 때 val로 넣음)
       fn:'…',                                   // 함께 쓰는 GLSL 함수
       top:'c=…;',                               // 해수면의 색: uv, e 상태
       sea:'c=…;',                               // 단면의 물색: a(앞면이면 u, 옆면이면 v), z(해수면 아래 px), side(옆면이면 1)
       gr:7,                                     // 단면에 보이는 풀밭의 두께(px)
       rock:'r=…;'});                            // 단면의 땅: r > 0이면 땅(px). a, z, side(0 앞 · 1 오른쪽, 3D에서는 −1 뒤 · 2 왼쪽도)
   [그리기] 한 화면에 한 번
     const S=SeaKit.mount(상자,[x,y,w,h]);        // 상자 = 무대의 (x,y)에 놓인 w×h div. 못 쓰면 null → 원래 그림
     if(S&&S.begin(t)){ S.block(B,{x,y,sc,s,mir,val:{…},tex:{이름:캔버스}}); S.tube(점들,굵기,색,{…}); … S.end(); } else {…원래 그림…}
     S.tube(P,w,col,{a,ph,head,cols,arr})  둥근 흐름 띠(흰 테두리). ph = 흰 화살표가 나아간 거리(px), cols = [[0~1,색],…]로 길이를 따라 색을 바꿈, head:false면 화살촉 없음
     S.shade(P,w,a)  해수면에 드리운 그림자 · S.flat(f,u,v,L,w,col,a)  해수면에 누운 화살표(f(u,v,h)=>[x,y]) · S.line(P,w,col,a,tail)  가는 줄
     S.cloud({x,y,k,g,a,an:[왼,오],id})  뭉게구름(밑면 가운데 x,y · 크기 k · 자란 정도 g · 위에서 흘러 나가는 쪽) · S.rain({x0,x1,y0,y1,n,t,a})
   · GLSL에서 쓸 수 있는 것: uT 시각 · nz(vec3) 이음매 없는 무늬(r 부드러운 결, g·b·a 점점 잔 뭉치) · pal(온도) SeaKit.pal의 수온 색 · sm(t) · gs(x,가운데,폭) · PX 화면 한 점의 크기(px)
   · 미리보기 창(?thumb=1)과 정지 화면(?still=1)은 그린 그림을 남기고 그래픽 카드를 놓아준다. 화질은 느리면 저절로 낮춘다(주소에 ?lv=2면 고정). SeaKit.stat.gpu = 한 화면의 그래픽 카드 시간(ms) */
window.SeaKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),THUMB=QS.get('thumb')==='1',CALM=THUMB||QS.get('still')==='1',LV=[1,.8,.62,.48];
const stat={gpu:0,w:0,h:0,err:''},K={stat,lv:Math.min(3,Math.max(0,+(QS.get('lv')||0)))};let G=null,dead=false,gen=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v);};
const RGB={},rgb=c=>typeof c!=='string'?c:RGB[c]||(RGB[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
/* 수온의 색(℃) */
K.pal=[[9,'#0E1D58'],[13,'#152A74'],[17,'#1F3C9C'],[20,'#2F57C2'],[22,'#4C86DC'],[24,'#8FC3EE'],[25.5,'#DCE9E4'],[26.6,'#FFE3A6'],[27.6,'#FFBE5C'],[28.6,'#FF9430'],[29.6,'#F26A14'],[31,'#D9480F']];
const NP=K.pal.length;
const HD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
uniform vec4 uV;uniform float uT,uPx;uniform sampler3D uN;const float PI=3.14159265;
float sm(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}float gs(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
vec4 nz(vec3 p){return texture(uN,p);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec4 ndc(vec2 p,float z){vec2 n=(p-uV.xy)/uV.zw*2.-1.;return vec4(n.x,-n.y,z,1.);}
`;
const SRC={
noise:[`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);gl_Position=vec4(p*2.-1.,0.,1.);}`,`#version 300 es
precision highp float;precision highp int;uniform float uZ;out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 gh(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(17,59,101)*uint(n)))/2147483648.-1.;}
float gn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-u,u,vec3(e));r+=w.x*w.y*w.z*dot(gh(i+e,n),f-vec3(e));}return r;}
float wn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 e=ivec3(x,y,z);vec3 q=vec3(e)+gh(i+e,n)*.5+.5-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy/64.,uZ);float a=0.,w=.5;int n=4;for(int k=0;k<4;k++){a+=w*gn(p,n);n*=2;w*=.5;}o=vec4(a*.95+.5,wn(p,4),wn(p,9),wn(p,19));}`],
/* 띠 · 가는 줄 · 그림자: a = 자리(xy), 가로 자리 s(−1~1), 반폭(px) / b = 색, 투명도 */
rib:[HD+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 vS;out vec4 vC;void main(){gl_Position=ndc(a.xy,0.);vS=a.zw;vC=b;}`,
HD+`in vec2 vS;in vec4 vC;out vec4 o;void main(){float d=abs(vS.x),w=max(fwidth(vS.x),1e-4),a=vC.a*smoothstep(1.,1.-1.6*w,d);o=vec4(vC.rgb*a,a);}`],
tub:[HD+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 vS;out vec4 vC;void main(){gl_Position=ndc(a.xy,0.);vS=a.zw;vC=b;}`,
HD+`in vec2 vS;in vec4 vC;out vec4 o;void main(){float d=abs(vS.x),w=max(fwidth(vS.x),1e-4);vec2 g=vec2(dFdx(vS.x),dFdy(vS.x));float t=1.-d*d,sd=dot(g/max(length(g),1e-5),vec2(-.35,.94))*vS.x;vec3 c=vC.rgb*(.92+.11*sqrt(max(t,0.))+.14*sd);c+=.10*pow(max(1.-abs(sd-.45)*2.4,0.),2.);float a=vC.a*smoothstep(1.,1.-1.5*w,d);o=vec4(c*a,a);}`],
shd:[HD+`layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 vS;out vec4 vC;void main(){gl_Position=ndc(a.xy,0.);vS=a.zw;vC=b;}`,
HD+`in vec2 vS;in vec4 vC;out vec4 o;void main(){float t=max(1.-vS.x*vS.x,0.),a=vC.a*t*t;o=vec4(vC.rgb*a,a);}`],
/* 구름: 둥근 덩어리 여럿을 이어 붙인 모양에 잔 결을 새긴 부피. 해는 왼쪽 앞 위 */
cloud:[HD+`uniform vec4 uR;out vec2 vP;void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vP=mix(uR.xy,uR.zw,q);gl_Position=ndc(vP,0.);}`,HD+`in vec2 vP;out vec4 o;uniform vec4 uC;uniform vec4 uD;uniform vec2 uAn;uniform vec3 uCx,uCy,uCz;
const vec4 LB[10]=vec4[10](vec4(-4,0,30,54),vec4(-66,4,26,38),vec4(60,-4,28,42),vec4(-36,0,66,50),vec4(34,-8,70,50),vec4(-4,4,106,50),vec4(46,8,112,34),vec4(-48,6,100,34),vec4(4,-2,140,38),vec4(10,-24,46,42));
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float den(vec3 p,bool hi){float d=1e3,G=uD.x;for(int i=0;i<10;i++){vec4 l=LB[i];vec3 c=vec3(l.x,l.y,l.z*mix(.35,1.,G));d=smn(d,length((p-c)*vec3(1.,1.12,1.))-l.w*mix(.45,1.,G),16.);}
 vec3 q=p-vec3((uAn.y-uAn.x)*56.,0.,150.*G);float an=(length(q/vec3(62.+44.*(uAn.x+uAn.y),44.,15.))-1.)*15.+34.*(1.-G)+60.*(1.-min(1.,uAn.x+uAn.y));if(min(d,an)>30.)return 0.;
 vec3 s=p/250.+vec3(uD.z,uD.z*.7,-uT*.007);vec4 n=texture(uN,s);float w=(n.g-.52)*44.+(n.b-.5)*15.;if(hi)w+=(n.a-.5)*7.;d-=w*smoothstep(-2.,34.,p.z);an-=((n.g-.5)*13.+(n.b-.5)*13.);
 d=max(smn(d,an,14.),2.-p.z);return smoothstep(2.5,-8.5,d);}
void main(){float s0=ign(gl_FragCoord.xy);const int N=64;vec3 L=normalize(vec3(-.55,-.42,.72));float T=1.;vec3 C=vec3(0.);float ds=196./float(N);vec2 g=(vP-uC.xy)/uC.z;float y=-98.+ds*s0;
 for(int i=0;i<N;i++,y+=ds){vec3 p=vec3(0.,0.,uC.w)+uCx*g.x-uCy*g.y+uCz*y;if(p.z<0.||abs(p.x)>210.)continue;float d=den(p,true);if(d<.01)continue;
  float l=0.;for(int j=0;j<5;j++){float q=5.+float(j*j)*3.4;l+=den(p+L*q,j<2)*(1.+float(j)*.35);}
  float sh=exp(-l*.50),am=smoothstep(-5.,120.,p.z);vec3 c=mix(vec3(.44,.51,.62),vec3(.70,.77,.87),am)*.84+vec3(1.,.985,.95)*(.30*sh+.12*sqrt(sh))*mix(.75,1.,am);float k=1.-exp(-d*.17*ds);C+=T*k*c;T*=1.-k;if(T<.02)break;}
 float A=(1.-T)*uD.y;o=vec4(min(C,vec3(1.-T))*uD.y,A);}`],
blit:[HD+`uniform vec4 uR,uQ;out vec2 vP;void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);vP=mix(uQ.xy,uQ.zw,q);gl_Position=ndc(mix(uR.xy,uR.zw,q),0.);}`,HD+`in vec2 vP;out vec4 o;uniform sampler2D uX;void main(){o=texture(uX,vP);}`]
};
/* ── 토막 셰이더 ── */
const BHD=(o,fr)=>HD+`uniform vec4 uO,uB;uniform float uS,uA,uE1;uniform sampler2D uH;uniform int uM;uniform vec3 uPC[${NP}];uniform float uPK[${NP}];const vec2 LY=vec2(${o.W.toFixed(1)},${Math.hypot(o.X,o.Y).toFixed(1)});
vec3 pal(float v){vec3 c=uPC[0];for(int i=1;i<${NP};i++)c=mix(c,uPC[i],clamp((v-uPK[i-1])/(uPK[i]-uPK[i-1]),0.,1.));return c;}
#define PX (uPx/uO.z)
`+(o.uni||'')+(fr?o.fn||'':'');
const bakeF=o=>BHD(o,1)+`uniform sampler2D uL;out vec4 o;void main(){vec2 uv=gl_FragCoord.xy/vec2(textureSize(uH,0));float m=texture(uL,uv).r,m1=textureLod(uL,uv,2.).r,m2=textureLod(uL,uv,3.5).r,m3=textureLod(uL,uv,5.).r,m4=textureLod(uL,uv,6.2).r,h=0.;vec2 q=uv*LY/300.;float n=texture(uN,vec3(q*1.1,.37)).r*.6+texture(uN,vec3(q*2.7,.11)).r*.4;{${o.hgt||'h=m*8.;'}}o=vec4(h,m1,m3,n);}`;
const blkV=o=>BHD(o)+`layout(location=0)in vec2 q;out vec3 vP;float hT(vec2 p){return max(textureLod(uH,p,0.).r,0.);}
void main(){float s0=-uS*.5,D=uB.y;vec3 p;float z;if(uM==0){p=vec3(q,hT(q));z=mix(-.9,.9,q.y);}else if(uM==1){p=vec3(q.x,0.,mix(-D+s0+uS*q.x,hT(vec2(q.x,0.)),q.y));z=-.95;}else{p=vec3(1.,q.x,mix(-D-s0,hT(vec2(1.,q.x)),q.y));z=mix(-.92,.88,q.x);}
 vP=p;vec2 g=vec2(p.x*uB.x+p.y*uB.z,s0+uS*p.x-p.y*uB.w-p.z);if(uO.w>.5)g.x=uB.x+uB.z-g.x;gl_Position=ndc(uO.xy+uO.z*g,z);}`;
/* 3D 화면(three.js)에 놓는 토막: 가로 −L~L, 앞뒤 +Z~−Z, 위아래는 VS px이 1 */
const blkV3=o=>BHD(o)+`layout(location=0)in vec2 q;out vec3 vP;uniform mat4 uVP;uniform vec3 uW;float hT(vec2 p){return max(textureLod(uH,p,0.).r,0.);}
void main(){float s0=-uS*.5,D=uB.y;vec3 p;if(uM==0)p=vec3(q,hT(q));else if(uM==1)p=vec3(q.x,uE1,mix(-D+s0+uS*q.x,hT(vec2(q.x,uE1)),q.y));else p=vec3(uE1,q.x,mix(-D+s0+uS*uE1,hT(vec2(uE1,q.x)),q.y));
 vP=p;gl_Position=uVP*vec4(uW.x*(2.*p.x-1.),(p.z-s0-uS*p.x)/uW.z,uW.y*(1.-2.*p.y),1.);}`;
const blkF=o=>BHD(o,1)+`in vec3 vP;out vec4 o;
float rk(float a,float z,float side){float r=-1e3;{${o.rock||''}}return r;}
vec3 sea(float a,float z,float side){vec3 c=vec3(.1,.2,.5);{${o.sea||''}}return c;}
vec3 land(vec2 uv,vec4 H){vec2 t=vec2(1.)/vec2(textureSize(uH,0)),k=LY*t*2.;float hx=(texture(uH,uv+vec2(t.x,0.)).r-texture(uH,uv-vec2(t.x,0.)).r)/k.x,hy=(texture(uH,uv+vec2(0.,t.y)).r-texture(uH,uv-vec2(0.,t.y)).r)/k.y;vec3 N=normalize(vec3(-hx*1.5,-hy*1.5,1.)),L=normalize(vec3(-.60,-.38,.70));
 float d=max(dot(N,L),0.)/.70,h=H.r;vec2 q=uv*LY/300.;float g1=texture(uN,vec3(q*3.1,.5)).r,g2=texture(uN,vec3(q*9.,.8)).r;
 vec3 c=mix(vec3(.40,.50,.25),vec3(.60,.63,.36),smoothstep(.38,.62,g1));c=mix(c,vec3(.71,.64,.44),smoothstep(9.,24.,h+(g1-.5)*16.));c=mix(c,vec3(.93,.92,.90),smoothstep(40.,52.,h+(g2-.5)*10.));c*=.90+.24*g2;
 c=mix(vec3(.93,.86,.66),c,smoothstep(.4,2.6,h));return c*(.46+.60*min(d,1.35));}
void main(){vec2 uv=vP.xy;float u=uv.x,v=uv.y,h=vP.z,e=0.;vec3 c;
 if(uM==0){vec4 H=texture(uH,uv);float w=max(fwidth(H.r),1e-3),ld=smoothstep(-.6*w,.6*w,H.r-.15);c=vec3(.2,.5,.8);{${o.top||''}}
  vec2 q=uv*LY/300.;float a1=texture(uN,vec3(q.x*1.9+uT*.010,q.y*1.9,uT*.02)).r,b1=texture(uN,vec3(q.x*5.+uT*.022,q.y*5.,.3-uT*.03)).r,b2=texture(uN,vec3(q.x*5.+uT*.022+.012,q.y*5.-.012,.3-uT*.03)).r;c*=1.+(a1-.5)*.12+(b1-.5)*.10;c+=vec3(1.)*smoothstep(.035,.11,b2-b1)*.16;
  float nr=H.g,fo=smoothstep(.02,.45,nr)*(1.-ld);c=mix(c,vec3(.80,.94,.92),.42*fo);float sf=smoothstep(.30,.46,nr+.05*sin(uT*1.1+b1*14.))*(1.-ld);c=mix(c,vec3(1.),.55*sf);
  vec3 g=land(uv,H);{${o.lnd||''}}c=mix(c,g,ld);}
 else{bool sd=uM==2;float a=sd?v:u,z=-h,side=sd?2.-uE1:-uE1,r=rk(a,z,side),w=max(fwidth(r),1e-3),k=smoothstep(-.6*w,.6*w,r);if(z<-1.6*PX)k=1.;
  c=sea(a,z,side);c*=1.-.35*exp(min(r,0.)/7.);if(sd)c*=.72;else if(uE1>.5)c*=.82;
  if(k>0.){vec2 q=vec2(a*(sd?LY.y:LY.x),z);float n1=texture(uN,vec3(q/520.,.2+side*.4)).r,n2=texture(uN,vec3(q/90.,.7)).r,st=(q.y+34.*(n1-.5)*2.)/17.,f=fract(st),b=rnd1(floor(st)),ls=smoothstep(0.,.12,f)*smoothstep(1.,.86,f);vec3 g=mix(vec3(.52,.40,.27),vec3(.72,.58,.41),b*.75+.25*n2);g*=.90+.10*ls;g*=.88+.26*n2;g*=1.-.20*smoothstep(0.,300.,z);
   float hT=texture(uH,sd?vec2(uE1,v):vec2(u,uE1)).r;g=mix(g,vec3(.42,.47,.24),smoothstep(${(o.gr||7).toFixed(1)},${((o.gr||7)*.43).toFixed(1)},z+hT)*step(.2,hT));if(sd)g*=.70;c=mix(c,g,k);}
  if(!sd){float ew=smoothstep(3.4,1.4,abs(z)/max(1.,PX*.8));c=mix(c,vec3(1.),.8*ew*(1.-k));}else c=mix(c,vec3(1.),.5*smoothstep(2.6,1.,abs(z))*(1.-k));}
 o=vec4(c*uA,uA);}`.replace('float rk(','float rnd1(float i){return fract(sin(i*12.9898+78.233)*43758.5453);}\nfloat rk(');

/* ── 켜기 ── */
function init(){
  const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  const gl=cv.getContext('webgl2',{alpha:true,antialias:true,depth:true,stencil:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});return gl&&build(cv,gl);}
function build(cv,gl){
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
  const g={cv,gl,id:++gen,P:{},lost:false,off:false,tq:gl.getExtension('EXT_disjoint_timer_query_webgl2'),q:null,B:new Map(),X:new Map()};
  g.mk=(k,vs,fs)=>{const p=gl.createProgram();const sh=[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].map(a=>{const s=gl.createShader(a[0]);gl.shaderSource(s,a[1]);gl.compileShader(s);gl.attachShader(p,s);return s;});gl.linkProgram(p);return g.P[k]={p,u:{},sh};};
  g.ok=k=>{const q=g.P[k];if(q.ok!=null)return q.ok;q.ok=gl.getProgramParameter(q.p,gl.LINK_STATUS);if(!q.ok&&!gl.isContextLost()){stat.err=k+': '+q.sh.map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(q.p);console.error('sea-kit '+stat.err);}return q.ok;};
  g.use=n=>{const q=g.P[n];gl.useProgram(q.p);return (k,...v)=>{const l=k in q.u?q.u[k]:q.u[k]=gl.getUniformLocation(q.p,k);if(l&&v.length)gl['uniform'+v.length+'f'](l,...v);return l;};};
  for(const k in SRC)g.mk(k,...SRC[k]);
  g.va=gl.createVertexArray();g.vb=gl.createVertexArray();gl.bindVertexArray(g.vb);g.bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.bf);[0,1].forEach(i=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);});
  /* 격자: 윗면 · 앞면 · 옆면 */
  g.grid=(n,m)=>{const a=new Float32Array((n+1)*(m+1)*2),x=new Uint32Array(n*m*6);let k=0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){a[k++]=i/n;a[k++]=j/m;}k=0;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=j*(n+1)+i;x.set([p,p+1,p+n+1,p+n+1,p+1,p+n+2],k);k+=6;}const va=gl.createVertexArray();gl.bindVertexArray(va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,x,gl.STATIC_DRAW);return {va,n:x.length};};
  g.gr=[g.grid(360,80),g.grid(600,1),g.grid(120,1)];gl.bindVertexArray(g.va);
  g.fb=gl.createFramebuffer();g.no=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,g.no);gl.texStorage3D(gl.TEXTURE_3D,7,gl.RGBA8,64,64,64);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(a=>gl.texParameteri(gl.TEXTURE_3D,...a));
  if(!g.ok('noise'))return null;{const u=g.use('noise');gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb);gl.viewport(0,0,64,64);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);for(let z=0;z<64;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,g.no,0,z);u('uZ',(z+.5)/64);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_3D,g.no);gl.generateMipmap(gl.TEXTURE_3D);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();g.lost=true;if(!g.off)dead=true;});
  return g;}
const boot=()=>{if(dead||typeof WebGL2RenderingContext==='undefined')return null;if(G&&!G.lost)return G;try{G=init();}catch(e){console.error('sea-kit: '+e);G=null;}if(!G)dead=true;return G;};
const tex2=(gl,w,h,ifm,lin)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);if(w)gl.texStorage2D(gl.TEXTURE_2D,1,ifm,w,h);[[gl.TEXTURE_MIN_FILTER,lin],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));return t;};
/* 토막 하나의 그래픽 카드 자료(땅의 높이 그림 · 셰이더) */
let bn=0;K.block=o=>{o=Object.assign({W:1200,D:300,X:230,Y:190},o);o.key='b'+(++bn);return o;};
function ready(g,o){let r=g.B.get(o);if(r)return r;const {gl}=g;r={};g.B.set(o,r);
  if(!g.v3)g.mk(o.key,blkV(o),blkF(o));g.mk(o.key+'h',SRC.noise[0],bakeF(o));if(g.v3)g.mk(o.key+'v',blkV3(o),blkF(o));if(!g.ok(g.v3?o.key+'v':o.key)||!g.ok(o.key+'h')){r.bad=true;return r;}
  const LW=2048,LH=512,v=document.createElement('canvas');v.width=LW;v.height=LH;const x=v.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,LW,LH);x.fillStyle=x.strokeStyle='#fff';x.scale(LW,LH);if(o.land)o.land(x);
  const lt=tex2(gl,0,0,0,gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,v);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
  r.w=1024;r.h=256;const h0=tex2(gl,r.w,r.h,gl.RGBA16F,gl.LINEAR);r.H=h0;
  const dm=tex2(gl,r.w,r.h,gl.RGBA8,gl.LINEAR),u=g.use(o.key+'h');gl.bindVertexArray(g.va);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,g.no);gl.uniform1i(u('uN'),0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dm);gl.uniform1i(u('uH'),1);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,lt);gl.uniform1i(u('uL'),2);
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,h0,0);gl.viewport(0,0,r.w,r.h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteTexture(dm);gl.deleteTexture(lt);return r;}

/* ── 모양(세모) 모으기 ── */
let VX=new Float32Array(1<<17),vn=0,OPS=[],cur=null;
const pv=(x,y,s,w,c,a)=>{if(vn+8>VX.length){const b=new Float32Array(VX.length*2);b.set(VX);VX=b;}VX[vn++]=x;VX[vn++]=y;VX[vn++]=s;VX[vn++]=w;VX[vn++]=c[0];VX[vn++]=c[1];VX[vn++]=c[2];VX[vn++]=a;};
const kind=k=>{const l=OPS[OPS.length-1];if(l&&l.k===k)return;OPS.push({k,a:vn/8});};
const quad=(A,B,C,D,c,a,d)=>{pv(...A,c,a);pv(...B,c,a);pv(...C,d,a);pv(...C,d,a);pv(...B,c,a);pv(...D,d,a);};
/* 점들을 부드럽게 지나는 곡선을 같은 간격으로 다시 나눔 */
function path(P,ds=7){const Q=[],g=i=>P[clamp(i,0,P.length-1)];if(P.length<3)Q.push(...P);else{for(let i=0;i<P.length-1;i++)for(let j=0;j<14;j++){const t=j/14,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),f=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t);Q.push([f(0),f(1)]);}Q.push(P[P.length-1]);}
  const S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=S[S.length-1],n=Math.max(2,Math.ceil(L/ds)),R=[];let j=1;
  for(let i=0;i<=n;i++){const s=L*i/n;while(j<S.length-1&&S[j]<s)j++;const k=clamp((s-S[j-1])/((S[j]-S[j-1])||1),0,1);R.push([lerp(Q[j-1][0],Q[j][0],k),lerp(Q[j-1][1],Q[j][1],k)]);}
  R.forEach((p,i)=>{const a=R[Math.max(0,i-1)],b=R[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;p[2]=(b[0]-a[0])/l;p[3]=(b[1]-a[1])/l;});
  return {R,L,at(s){const f=clamp(s/L,0,1)*n,i=Math.min(n-1,Math.floor(f)),k=f-i,a=R[i],b=R[i+1];return [lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k),lerp(a[3],b[3],k)];}};}
K.path=path;
/* 길이를 따라 폭 wf(s)인 띠 */
function strip(R,L,wf,cf,af){const n=R.length-1;let pr=null;for(let i=0;i<=n;i++){const p=R[i],s=L*i/n,w=wf(s),c=cf(s),a=af(s),A=[p[0]-p[3]*w,p[1]+p[2]*w,1,w],B=[p[0]+p[3]*w,p[1]-p[2]*w,-1,w];if(pr){pv(...pr[0],pr[2],pr[3]);pv(...pr[1],pr[2],pr[3]);pv(...A,c,a);pv(...A,c,a);pv(...pr[1],pr[2],pr[3]);pv(...B,c,a);}pr=[A,B,c,a];}}
const tri=(T,ux,uy,H,W,c,a)=>{const bx=T[0]-ux*H,by=T[1]-uy*H;/* 두 쪽으로 나눠 옆면의 밝기가 이어지게 */pv(T[0],T[1],0,W,c,a);pv(bx-uy*W,by+ux*W,1,W,c,a);pv(bx,by,0,W,c,a);pv(T[0],T[1],0,W,c,a);pv(bx,by,0,W,c,a);pv(bx+uy*W,by-ux*W,-1,W,c,a);};
/* ── 그리기 묶음 ── */
const S={
  /* 둥근 흐름 띠 */
  tube(P,w,col,o={}){if(!P||P.length<2||w<.6)return;const a=o.a??1;if(a<.01)return;const q=path(P),{R,L}=q,hd=o.head===false?0:Math.min(L*.6,w*(o.hl??2.5)+7),hw=w*(o.hw??1.62)+2.5,E=o.edge??3,cs=o.cols&&o.cols.map(c=>[c[0],rgb(c[1])]),C=rgb(col),cf=cs?s=>{const u=s/L;for(let i=1;i<cs.length;i++)if(u<=cs[i][0]){const k=clamp((u-cs[i-1][0])/((cs[i][0]-cs[i-1][0])||1),0,1);return cs[i-1][1].map((v,j)=>lerp(v,cs[i][1][j],k));}return cs[cs.length-1][1];}:()=>C;
    const f0=o.fade0||0,af=k=>s=>a*k*(f0?clamp(s/f0,0,1):1),n=R.length-1,cut=L-hd,iB=Math.min(n,Math.max(1,Math.round(cut/L*n))),body=R.slice(0,iB+1),bl=L*iB/n,T=R[n],B=R[iB],tx=T[0],ty=T[1],hx=tx-B[0],hy=ty-B[1],hl=Math.hypot(hx,hy)||1,ux=hx/hl,uy=hy/hl;
    /* 흰 테두리 */if(E>0){kind('rib');const W=[1,1,1],b0=body[0];if(!f0){const X=[[b0[0]-b0[2]*E,b0[1]-b0[3]*E,b0[2],b0[3]],...body];strip(X,bl+E,()=>w+E,()=>W,af(.95));}else strip(body,bl,()=>w+E,()=>W,af(.95));if(hd){const k=hd/hw,m=Math.hypot(1,k),d=E*m;tri([tx+ux*d,ty+uy*d],ux,uy,hl+d+E,(hl+d+E)/hd*hw,W,af(.95)(L));}}
    kind('tub');strip(body,bl,()=>w,cf,af(1));if(hd)tri([tx,ty],ux,uy,hl,hw*hl/hd,cf(L),af(1)(L));
    /* 안쪽의 흰 화살표: 흐르는 쪽으로 옮겨 감 */if(o.arr!==false&&w>4){kind('rib');const W=[1,1,1],gap=o.gap??Math.max(74,w*7),ph=(((o.ph||0)%gap)+gap)%gap,aw=Math.max(1.5,w*.20),H=w*1.0,HW=w*.54,tl=gap*.52;for(let s=ph;s<bl+hd*.2;s+=gap){const k=clamp(s/(gap*.5),0,1)*clamp((bl+hd*.2-s)/(gap*.3),0,1)*a*(f0?clamp(s/f0,0,1):1);if(k<.02||s<8)continue;const p=q.at(s),s0=Math.max(2,s-tl),m=Math.max(2,Math.round((s-s0)/8)),X=[];for(let i=0;i<=m;i++)X.push(q.at(lerp(s0,s-H*.6,i/m)));strip(X,1,()=>aw,()=>W,v=>k*v*.95);tri([p[0]+p[2]*H*.4,p[1]+p[3]*H*.4],p[2],p[3],H,HW,W,k*.97);}}},
  /* 그림자: 부드러운 어두운 띠 */
  shade(P,w,a,col='#0A1E3C'){if(a<.01)return;const {R,L}=path(P,14);kind('shd');const C=rgb(col);strip(R,L,()=>w,()=>C,s=>a*clamp(s/40,0,1)*clamp((L-s)/40,0,1));},
  /* 가는 줄: tail이면 뒤로 갈수록 옅어짐(P는 꼬리 → 머리) */
  line(P,w,col,a=1,tail){if(a<.01||P.length<2)return;kind('rib');const C=rgb(col),R=P.map(p=>[p[0],p[1]]),n=R.length-1;R.forEach((p,i)=>{const x=R[Math.max(0,i-1)],y=R[Math.min(n,i+1)],l=Math.hypot(y[0]-x[0],y[1]-x[1])||1;p[2]=(y[0]-x[0])/l;p[3]=(y[1]-x[1])/l;});strip(R,1,()=>w/2,()=>C,s=>a*(tail?s:1));},
  /* 해수면에 누운 화살표: f(u,v)는 화면의 자리. (u,v)를 가운데로 u 방향 길이 L(u 단위, 부호 = 방향), 폭 w(v 단위). dir:'v'면 v 방향으로 누움(L은 v, w는 u 단위) */
  flat(f,u,v,L,w,col,a=1,o={}){if(a<.01||Math.abs(L)<1e-4)return;const C=rgb(col),d=Math.sign(L),l=Math.abs(L),D=o.dir==='v',g=(s,t)=>D?f(u+t*w*(o.k??1),v+d*s):f(u+d*s,v+t*w*(o.k??1)),hl=Math.min(l*.55,o.hl??l*.42),b=.42;
    const poly=(E,c,al)=>{const x0=-l/2-E*.7,x1=l/2-hl-E*.35,x2=l/2+E*1.5,b1=b+E*(o.ek??9),h1=1+E*(o.ek??9)*1.25,q=(s,t)=>{const p=g(s,t);return [p[0],p[1],0,1];};quad(q(x0,-b1),q(x0,b1),q(x1,-b1),q(x1,b1),c,al,c);pv(...q(x2,0),c,al);pv(...q(x1,-h1),c,al);pv(...q(x1,h1),c,al);};kind('rib');poly(o.e??.006,[1,1,1],a*.92);poly(0,C,a);},
  cloud(o){OPS.push({k:'cloud',o});},
  rain(o){if(o.a<.02)return;kind('rib');const C=rgb(o.col||'#2187C2');for(let i=0;i<o.n;i++){const x=lerp(o.x0,o.x1,rnd(i*5+(o.id||0)*31)),y0=o.y0+(o.j||0)*(rnd(i*3+7)-.5),y1=o.y1+(o.j||0)*(rnd(i*3+7)-.5)*2,r=(rnd(i*3+(o.id||0))+o.t*(o.v||.95))%1,y=lerp(y0,y1,r),e=Math.min(1,r*6,(1-r)*7);S.line([[x+1.5,y-(o.len||24)],[x,y]],o.w||3.6,C,.9*e*o.a);}},
  block(B,o){OPS.push({k:'block',B,o});}
};
let last=0,avg=16,sn=0,rt=0,fast=0,need=6000,up=0;   // 평균 45 ms를 넘는 일이 3초 이어질 때만 화질을 낮춤(1초 30번으로 묶인 화면은 느린 것으로 보지 않음). 되돌린 뒤 또 느려지면 기다리는 시간을 두 배로
K.mount=(box,R)=>{if(!box||document.documentElement.classList.contains('print')||!boot())return null;const m=Object.create(S);
  const put=()=>{const g=boot();if(!g)return null;const h=g.cv.parentNode;if(h!==box){if(h)keep(g,h);box.replaceChildren(g.cv);g.box=box;}return g;};if(!put())return null;
  let D=null;
  m.begin=t=>{const g=put();if(!g||g.lost||!box.isConnected)return false;OPS=[];vn=0;D={t,g};cur=D;return true;};
  m.end=()=>{const {g,t}=D;try{render(g,R,t);}catch(e){console.error('sea-kit: '+e);dead=true;return false;}if(CALM)rest(g,box);return !dead;};
  return m;};
/* ── three.js 화면에 얹기 ── R = THREE.WebGLRenderer, B = 토막, W = [가로의 반, 앞뒤의 반, 1에 해당하는 px], size = 무대의 [폭, 높이]
   const T=SeaKit.three(R,B,W,size); → 못 쓰면 null.  장면을 그리는 동안(onBeforeRender) T.block(카메라,t,{s,val}) → … → T.over(t,S=>{S.tube(…);…})
   T.px(x,y,z) = [화면 x, 화면 y, 그 자리에서 1이 몇 px인지].  구름은 S.cloud({…,ax:T.ax})로 보는 방향에 맞춤(x,y = 구름 가운데) */
K.three=(R,B,W,size)=>{const gl=R.getContext();let g=null;if(!(gl instanceof WebGL2RenderingContext)||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return null;
  try{g=build(R.domElement,gl);if(g){g.v3=true;if(ready(g,B).bad)g=null;}}catch(e){console.error('sea-kit: '+e);g=null;}gl.bindVertexArray(null);R.resetState();if(!g)return null;
  const V=[0,0,...size],m=Object.create(S),vp=new Float32Array(16);let tq=null;
  const T={ax:null,S:m,lost:()=>g.lost,
    px(x,y,z){const f=i=>vp[i]*x+vp[i+4]*y+vp[i+8]*z+vp[i+12],w=f(3);return [(f(0)/w*.5+.5)*size[0],(.5-f(1)/w*.5)*size[1],T.k/w];},
    block(cam,t,o){const a=cam.projectionMatrix.elements,b=cam.matrixWorldInverse.elements;for(let i=0;i<4;i++)for(let j=0;j<4;j++)vp[i*4+j]=a[j]*b[i*4]+a[j+4]*b[i*4+1]+a[j+8]*b[i*4+2]+a[j+12]*b[i*4+3];
      T.k=a[5]*size[1]/2;const e=cam.matrixWorld.elements,c=(i,s)=>[s*e[i],-s*e[i+2],s*e[i+1]];T.ax=[c(0,1),c(4,1),c(8,-1)];
      OPS=[];vn=0;m.block(B,Object.assign({x:0,y:0},o));tq=clock(g);T.go(t);},
    over(t,f){OPS=[];vn=0;f(m);T.go(t);if(tq){gl.endQuery(g.tq.TIME_ELAPSED_EXT);tq=null;}},
    go(t){const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;stat.w=w;stat.h=h;[gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST].forEach(x=>gl.disable(x));gl.colorMask(true,true,true,true);gl.blendEquation(gl.FUNC_ADD);paint(g,V,t,w/size[0],w,h,{vp,W});gl.bindVertexArray(null);R.resetState();}};
  return T;};
K.ok=()=>!dead;
/* 다른 장으로 옮길 때 지난 장에는 그림을 남겨 둠(장이 넘어가는 동안 비지 않게) */
function keep(g,box){const c=document.createElement('canvas');c.width=g.cv.width;c.height=g.cv.height;c.style.cssText=g.cv.style.cssText;try{c.getContext('2d').drawImage(g.cv,0,0);}catch(e){}box.replaceChildren(c);}
/* 정지 화면 · 미리보기: 그림만 남기고 그래픽 카드를 놓아줌 */
function rest(g,box){clearTimeout(rt);rt=setTimeout(()=>{if(G!==g||g.cv.parentNode!==box)return;keep(g,box);g.off=true;G=null;const x=g.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();},500);}
function render(g,V,t){const {cv}=g,now=performance.now(),gap=now-last;last=now;if(window.DeckQ)DeckQ.see('sea',K.lv);if(!CALM&&!QS.has('lv')&&gap<250){avg=avg*.95+gap*.05;if(avg>45){fast=0;sn+=gap;if(sn>3000&&K.lv<3){if(up){need*=2;up=0;}K.lv++;sn=0;avg=16;}}else if(sn=0,K.lv>0&&avg<36&&K.stat.gpu<8){fast+=gap;if(fast>need){K.lv--;sn=0;fast=0;up=1;}}}
  const r=cv.getBoundingClientRect(),px=clamp((r.width||V[2]/2)/V[2]*Math.min(devicePixelRatio||1,2),THUMB?.25:.5,1.5)*LV[K.lv],w=Math.round(V[2]*px),h=Math.round(V[3]*px);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}stat.w=w;stat.h=h;
  const tq=clock(g);paint(g,V,t,px,w,h);if(tq)g.gl.endQuery(g.tq.TIME_ELAPSED_EXT);}
function clock(g){const {gl}=g;let tq=null;if(g.tq){if(g.q&&gl.getQueryParameter(g.q,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(g.tq.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(g.q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(g.q);g.q=null;}if(!g.q){tq=gl.createQuery();gl.beginQuery(g.tq.TIME_ELAPSED_EXT,tq);g.q=tq;}}return tq;}
/* ops를 차례로 그림. v3 = three.js 화면 위(지우지 않고 덧그림) */
function paint(g,V,t,px,w,h,v3){const {gl}=g;OPS.forEach(o=>{if(o.k==='block')ready(g,o.B);});   // 처음 한 번 만드는 것은 그리기 전에(그리는 중에 만들면 첫 화면의 크기가 틀어짐)
  const com=(n,v=V)=>{const u=g.use(n);u('uV',...v);u('uT',t);u('uPx',1/px);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,g.no);const l=u('uN');if(l)gl.uniform1i(l,0);return u;};
  gl.bindVertexArray(g.vb);gl.bindBuffer(gl.ARRAY_BUFFER,g.bf);gl.bufferData(gl.ARRAY_BUFFER,VX.subarray(0,vn),gl.DYNAMIC_DRAW);
  /* 구름은 작은 그림판에 먼저 */
  const CL=OPS.filter(o=>o.k==='cloud'&&o.o.a>.01),cq=Math.min(px*.62,.8);if(CL.length&&g.ok('cloud')){const mw=Math.max(...CL.map(c=>Math.ceil(420*c.o.k*cq))),mh=Math.max(...CL.map(c=>Math.ceil(330*c.o.k*cq))),TW=mw*CL.length;if(!g.ct||g.cw!==TW||g.ch!==mh){if(!g.ct)g.ct=tex2(gl,0,0,0,gl.LINEAR);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.ct);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,TW,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);g.cw=TW;g.ch=mh;}
    gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g.ct,0);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,TW,mh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindVertexArray(g.va);
    CL.forEach((c,i)=>{const o=c.o,k=o.k,W=420*k,H=330*k;const X=o.ax||[[1,0,0],[0,0,1],[-.10,1,-.34]];c.r=o.ax?[o.x-W/2,o.y-H/2,o.x+W/2,o.y+H/2]:[o.x-W/2,o.y-H+50*k,o.x+W/2,o.y+50*k];gl.viewport(i*mw,0,mw,mh);const u=com('cloud',[c.r[0],c.r[1],W,H]);u('uR',...c.r);u('uC',o.x,o.y,k,o.ax?80:0);['uCx','uCy','uCz'].forEach((n,j)=>u(n,...X[j]));u('uD',o.g??1,Math.min(1,o.a),(o.id||0)*.37,0);u('uAn',...(o.an||[0,0]));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);c.q=[i/CL.length,1,(i+1)/CL.length,0];});gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
  gl.viewport(0,0,w,h);if(!v3){gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  OPS.forEach((o,i)=>{
    if(o.k==='block'){const B=o.B,q=o.o,R=ready(g,B);if(R.bad){dead=true;return;}gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);if(!v3)gl.clear(gl.DEPTH_BUFFER_BIT);const u=com(v3?B.key+'v':B.key);if(v3){gl.depthMask(true);gl.uniformMatrix4fv(u('uVP'),false,v3.vp);u('uW',...v3.W);}
      u('uO',q.x,q.y,q.sc??1,q.mir?1:0);u('uB',B.W,B.D,B.X,B.Y);u('uS',q.s||0);u('uA',q.a??1);gl.uniform3fv(u('uPC[0]'),new Float32Array(K.pal.flatMap(p=>rgb(p[1]))));gl.uniform1fv(u('uPK[0]'),new Float32Array(K.pal.map(p=>p[0])));
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,R.H);gl.uniform1i(u('uH'),1);let n=2;for(const k in q.val||{}){const v=q.val[k];Array.isArray(v)?u(k,...v):u(k,v);}
      for(const k in q.tex||{}){const c=q.tex[k];let T=g.X.get(c);gl.activeTexture(gl.TEXTURE0+n);if(!T){T=gl.createTexture();g.X.set(c,T);gl.bindTexture(gl.TEXTURE_2D,T);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));}gl.bindTexture(gl.TEXTURE_2D,T);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);const l=u(k);if(l)gl.uniform1i(l,n);n++;}
      const m=u('uM');(v3?[[0,0],[1,0],[1,1],[2,1],[2,0]]:[[0,0],[1,0],[2,1]]).forEach(([j,e])=>{const x=g.gr[j];gl.uniform1i(m,j);u('uE1',e);gl.bindVertexArray(x.va);gl.drawElements(gl.TRIANGLES,x.n,gl.UNSIGNED_INT,0);});gl.disable(gl.DEPTH_TEST);return;}
    gl.disable(gl.DEPTH_TEST);
    if(o.k==='cloud'){if(!o.r)return;const u=com('blit');gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.ct);gl.uniform1i(u('uX'),1);u('uR',...o.r);u('uQ',...o.q);gl.bindVertexArray(g.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return;}
    let e=vn/8;for(let j=i+1;j<OPS.length;j++)if(OPS[j].a!=null){e=OPS[j].a;break;}if(e>o.a){com(o.k);gl.bindVertexArray(g.vb);gl.drawArrays(gl.TRIANGLES,o.a,e-o.a);}});}
return K;
})();
