/* ═══ 지구 토막 BlockKit (WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   지구시스템을 네모나게 떼어 낸 입체 토막: 유리 상자 속의 공기 · 숲과 사슴 · 공장 · 반으로 잘린 화산 · 바다와 산호 · 땅속의 화석 연료와 석회암.
   풍경 도구(land-kit.js)와 같은 땅 · 나무 · 바위의 그림체를 쓰되, 카메라가 움직이는 진짜 입체다. 카메라가 멈추면 그림을 한 번 매끈하게 모아 두고 바다 · 연기만 매 화면 새로 그린다(그래서 가볍다).
   처음 쓴 수업: 통합과학1/III.1.1earthsystem.html(탄소의 순환)

   [불러오기]  <script src="../engine/block-kit.js"></script>   (모듈이 아니라서 파일로 직접 열어도 됨)
   [자리]  x 왼쪽 0 ~ 오른쪽 W, y 높이(해수면 0, 위가 +), z 앞면 0 ~ 뒤 DP.  BlockKit.W · DP · TP(공기 상자의 윗면) · BT(토막의 바닥)
           BlockKit.P = 자리표(나무 · 사슴 · 굴뚝 · 분화구 · 화석 연료 · 석회암 · 산호 …) → 화살표와 이름표는 이 자리에 맞춘다.  BlockKit.hAt(x,z) = 땅의 높이
   [카메라]  cam = {t:[x,y,z] 바라보는 자리, d 거리, yaw(오른쪽에서 봄 +) · pitch(위에서 봄 +) 각(도), x · y 그 자리가 놓일 무대 px}
           BlockKit.proj(cam) → 함수 p(x,y,z) = [무대 x, 무대 y, 배율]      SVG 화살표 · 이름표를 같은 카메라에 맞출 때
   [만들기]  const B=BlockKit.attach(상자) → 상자 안에 그림판(1920×1080)을 붙임. 못 쓰면 null(부르는 쪽이 고정 그림을 둠).  BlockKit.warm() = 쉬는 시간에 미리 만들어 둠
   [그리기]  B.draw(t, {cam, sm 연기 0~1(기본 1), sf 굴뚝 연기 0~1, sv 화산 연기 0~1, bg:'white' 인쇄용 흰 바탕})
   · 느리면 화질을 저절로 낮춤(주소에 ?lv=0~2면 고정). BlockKit.stat = {gpu 한 화면의 그래픽 카드 시간(ms), bake 만드는 시간, lv}.  ?nogl=1 · ?thumb=1 · ?print=1이면 쓰지 않음(고정 그림) */
window.BlockKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),stat={gpu:0,bake:0,cpu:0,lv:0,err:''},CAP=QS.get('cap')==='1';
const OFF=!CAP&&(['nogl','thumb','print'].some(k=>QS.get(k)==='1')||QS.get('gl')==='0'),STILL=()=>QS.get('still')==='1'||!!(window.Deck&&Deck.STILL);
const W=1400,DP=470,TP=620,BT=-350,F=1700;
/* ── 무늬(늘 같은 모양) ── */
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t;
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
const TB=new Float32Array(65536);for(let i=0;i<65536;i++)TB[i]=R();
function noi(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X=xi&255,Y=yi&255,X1=(X+1)&255,Y1=(Y+1)&255,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return mix(mix(TB[X+Y*256],TB[X1+Y*256],u),mix(TB[X+Y1*256],TB[X1+Y1*256],u),v);}
function fbm(x,y,n){let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*noi(x,y);t+=a;const q=x*.8-y*.6;y=(x*.6+y*.8)*2.03+17.3;x=q*2.03+5.1;a*=.5;}return s/t;}
/* ── 땅의 모양 ── */
const VC={x:612,r:172,h:205},coast=z=>806+17*Math.sin(z/88+.5)+9*Math.sin(z/37+2);
const OUT=new Float32Array(3);   // 높이, 화산 정도, 모래
function land(x,z){const c=coast(z)-x;let h,v=0,sa=0;
  if(c<0){const d=-c;h=-122*Math.pow(ss(0,170,d),.85)-84*ss(205,370,d)+(fbm(x/42,z/42,3)-.5)*14*ss(20,90,d);sa=1;}
  else{h=9*ss(0,40,c)+15*ss(20,260,c)+(fbm(x/150+3,z/150,3)-.5)*26*ss(60,240,c)+ss(210,470,z)*ss(60,300,c)*(38+118*fbm(x/170+9,z/170,4));sa=ss(34,10,c);
    const dx=x-VC.x,r=Math.hypot(dx,z*.96);if(r<VC.r+30){const t=Math.max(0,1-r/VC.r),an=Math.atan2(z,dx),rg=1+.10*Math.sin(an*11+2*fbm(x/40,z/40,2)*6)*ss(0,.25,t)*ss(1,.7,t);let q=VC.h*(.42*t+.58*Math.pow(t,1.9))*rg/.94+(fbm(x/26,z/26,4)-.5)*24*ss(0,.2,t);
      if(r<30)q=Math.min(q,VC.h*.955-26*ss(26,5,r));h=h+q;v=ss(.02,.16,t+(fbm(x/22,z/22,3)-.5)*.14);}}
  OUT[0]=h;OUT[1]=v;OUT[2]=sa;return h;}
const hAt=(x,z)=>land(x,z);
/* ── 카메라 ── */
const RAD=Math.PI/180;
function camera(c){const y=c.yaw*RAD,p=c.pitch*RAD,o=[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)],C=[0,1,2].map(i=>c.t[i]+o[i]*c.d),f=o.map(v=>-v),l=Math.hypot(f[2],f[0]),r=[f[2]/l,0,-f[0]/l],u=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];return {C,f,r,u,x:c.x??960,y:c.y??540};}
const dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function proj(c){const k=camera(c);return (x,y,z)=>{const p=[x-k.C[0],y-k.C[1],z-k.C[2]],w=dt(p,k.f);return [k.x+F*dt(p,k.r)/w,k.y-F*dt(p,k.u)/w,F/w];};}
function matrix(k,jx=0,jy=0){const n=300,f=7000,A=(f+n)/(f-n),B=-2*f*n/(f-n),sx=(k.x+jx)/960-1,sy=1-(k.y+jy)/540,m=new Float32Array(16),e=k.C;for(let i=0;i<4;i++){const q=i<3?[k.r[i],k.u[i],k.f[i]]:[-dt(k.r,e),-dt(k.u,e),-dt(k.f,e)];m[i*4]=F/960*q[0]+sx*q[2];m[i*4+1]=F/540*q[1]+sy*q[2];m[i*4+2]=A*q[2]+(i===3?B:0);m[i*4+3]=q[2];}return m;}
const L3=(()=>{const v=[-.50,.70,-.52],l=Math.hypot(...v);return v.map(a=>a/l);})();   // 햇빛이 오는 쪽(왼쪽 앞 위)
function ortho(dir,c,ex,ez){const f=dir.map(v=>-v),up=Math.abs(f[1])>.98?[0,0,1]:[0,1,0],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nr=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);},r=nr(cr(up,f)),u=cr(f,r),m=new Float32Array(16);[r,u,f].forEach((a,i)=>{const s=1/(i<2?ex:ez);for(let j=0;j<3;j++)m[j*4+i]=a[j]*s;m[12+i]=-dt(a,c)*s;});m[15]=1;return m;}

/* ═══ 셰이더 ═══ */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
`;
const NOI=`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.7;a*=.5;}return s;}
float fb3(vec3 p){return n3(p)*.5+n3(p*2.03+5.)*.27+n3(p*4.1+9.)*.15+n3(p*8.2+3.)*.08;}
vec3 C(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
float ss(float a,float b,float v){return smoothstep(a,b,v);}
vec3 skyc(float e){e=clamp(e,0.,1.);vec3 a=C(204.,229.,244.),b=C(118.,182.,230.),c=C(40.,106.,184.);vec3 s=mix(a,b,smoothstep(0.,.42,e));return mix(s,c,smoothstep(.32,1.,e));}
vec3 tone(vec3 col){col=max(col,0.);col=mix(col,.72+.28*(1.-exp(-(col-.72)/.28)),step(.72,col));col=mix(col,col*col*(3.-2.*col),.10);return pow(clamp(col,0.,1.),vec3(1./2.2));}
`;
/* 물속: 물을 지나온 길이만큼 푸르게(앞면 z=0 · 해수면 y=0 · 오른쪽 면으로 들어간 자리부터 잼) */
const WAT=`uniform vec3 uC;
vec3 wcol(float dp){return mix(C(74.,174.,208.),C(14.,78.,142.),ss(0.,250.,dp));}
vec3 under(vec3 c,vec3 P){if(P.y>0.||P.x<770.)return c;vec3 d=P-uC;float t=-uC.z/d.z;if(uC.y>0.)t=max(t,-uC.y/min(d.y,-1e-3));if(uC.x>${W}.)t=max(t,(${W}.-uC.x)/min(d.x,-1e-3));float L=max(0.,1.-t)*length(d),dp=-P.y;return mix(c*exp(-dp*vec3(.0060,.0024,.0015)),wcol(dp),1.-exp(-L*.0043-dp*.0003));}
`;
const LIT=`
uniform sampler2DShadow uS0,uS1;uniform mat4 uM0,uM1;uniform vec3 uL;uniform vec2 uJ;uniform sampler2D uW;
float shd(vec3 P,vec3 N,float r){vec3 q=P+N*1.6;vec3 u=(uM0*vec4(q,1.)).xyz*.5+.5;if(any(lessThan(u.xy,vec2(.002)))||any(greaterThan(u.xy,vec2(.998))))return 1.;u.z-=.0009;float s=0.,an=h21(gl_FragCoord.xy+uJ*91.)*6.283;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));for(int i=0;i<10;i++){float k=sqrt((float(i)+.5)/10.),b=float(i)*2.39996;s+=texture(uS0,vec3(u.xy+M*vec2(cos(b),sin(b))*k*r*.0011,u.z));}return s/10.;}
/* 하늘이 얼마나 보이는가(위에서 본 깊이를 넓게 읽음) → 나무 밑 · 건물 곁이 은은하게 어두움 */
float occ(vec3 P,float up){vec3 q=P+vec3(0.,up,0.);vec3 u=(uM1*vec4(q,1.)).xyz*.5+.5;if(any(lessThan(u.xy,vec2(.002)))||any(greaterThan(u.xy,vec2(.998))))return 1.;u.z-=.004;float s=0.,an=h21(gl_FragCoord.yx+uJ*57.)*6.283;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));for(int i=0;i<10;i++){float k=sqrt((float(i)+.5)/10.),b=float(i)*2.39996;s+=texture(uS1,vec3(u.xy+M*vec2(cos(b),sin(b))*k*.019,u.z));}return s/10.;}
out vec4 o;const vec3 SC=vec3(1.,.945,.84)*1.70,AC=vec3(.66,.79,1.)*.66;
void put(vec3 al,vec3 P,vec3 N,float sh,float ao,float wr){float d=max(0.,(dot(N,uL)+wr)/(1.+wr))*sh;vec3 am=mix(vec3(.62,.58,.50),vec3(1.),N.y*.5+.5)*ao;vec3 c=al*(SC*d+AC*am);
 if(P.y<0.&&P.x>770.){float ca=pow(texture(uW,vec2(P.x+P.y*.4,P.z)/118.).z,3.)*exp(P.y/170.)*sh;c*=1.+1.9*ca;c=under(c,P);}o=vec4(tone(c),1.);}
`;
const NX=701,NZ=189;
const V_T=HEAD+`uniform sampler2D uA0;uniform mat4 uM;out vec3 vP,vN;out vec2 vA;
vec4 T(ivec2 c){return texelFetch(uA0,clamp(c,ivec2(0),ivec2(${NX-1},${NZ-1})),0);}
void main(){ivec2 c=ivec2(gl_VertexID>>1,gl_InstanceID+(gl_VertexID&1));vec4 a=T(c);vP=vec3(float(c.x)*${(W/(NX-1)).toFixed(6)},a.x,float(c.y)*${(DP/(NZ-1)).toFixed(6)});vA=a.yz;float dx=T(c+ivec2(1,0)).x-T(c-ivec2(1,0)).x,dz=T(c+ivec2(0,1)).x-T(c-ivec2(0,1)).x;vN=normalize(vec3(-dx/${(2*W/(NX-1)).toFixed(6)},1.,-dz/${(2*DP/(NZ-1)).toFixed(6)}));gl_Position=uM*vec4(vP,1.);}`;
const F_T=HEAD+NOI+WAT+LIT+`in vec3 vP,vN;in vec2 vA;
void main(){vec3 P=vP,N=normalize(vN);float h=P.y,sl=1.-N.y,nb=fb(P.xz/120.),ns=fb(P.xz/26.),nf=n2(P.xz/3.6)*.5+n2(P.xz/1.6)*.5;
 vec3 gr=mix(C(118.,150.,66.),C(158.,182.,88.),ss(.30,.68,nb));gr=mix(gr,C(96.,132.,58.),ss(.48,.72,ns)*.55);gr*=.84+.32*nf;gr=mix(gr,C(176.,176.,104.),ss(.55,.75,fb(P.xz/64.+13.))*.35);
 float cr=fb3(P/12.),g2=fb3(P/3.6);vec3 q=P/vec3(26.,8.,26.);float st=n3(vec3(q.x*.3,q.y+2.*n3(P/60.),q.z*.3));
 vec3 ro=mix(C(96.,84.,78.),C(146.,128.,114.),st);ro=mix(ro,C(118.,84.,70.),ss(.45,.7,cr)*.6);ro*=.66+.66*g2;vec3 bn=vec3(n3(P/6.+3.)-.5,0.,n3(P/6.+17.)-.5)*1.2+vec3(n3(P/2.4)-.5,0.,n3(P/2.4+9.)-.5)*.7;
 float v=vA.x,rk=clamp(max(v*1.05-ss(.5,.2,h/60.)*.25,ss(.34,.5,sl+(cr-.5)*.2)*step(20.,h)),0.,1.);
 vec3 al=mix(gr,ro,rk);vec3 Nb=normalize(N+bn*rk*.6);
 float hot=ss(26.,8.,length(P.xz-vec2(${VC.x}.,0.)))*step(100.,h);al=mix(al,C(70.,40.,34.),hot*.7);
 float be=vA.y*ss(13.,5.,h+(ns-.5)*4.);vec3 sa=mix(C(214.,192.,146.),C(232.,214.,172.),nb)*(.86+.24*nf);al=mix(al,sa,be);
 if(h>-.5)al*=1.-.34*ss(3.4,.4,h)*vA.y;else{al=mix(sa,C(176.,164.,132.),ss(-20.,-200.,h))*(.84+.26*nf);float rp=sin(P.x/3.4+2.6*n2(P.xz/22.)+P.z*.10);al*=1.+.07*rp;}
 float sh=shd(P,N,1.);put(al,P,Nb,sh,mix(.42,1.,occ(P,3.))*mix(1.,.55+.45*ss(.2,.75,cr),rk*.6),0.);}`;
/* 자른 면(앞 · 왼쪽 · 오른쪽): 흙 → 지층, 화석 연료, 마그마, 화산의 속, 석회암 */
const V_S=HEAD+`uniform sampler2D uA0;uniform mat4 uM;uniform int uK;out vec3 vP;out float vH,vU;flat out vec3 vN;void main(){int i=gl_VertexID>>1;ivec2 c=uK==0?ivec2(i,0):ivec2(uK==1?0:${NX-1},i);float h=texelFetch(uA0,c,0).x,y=(gl_VertexID&1)==0?h:${BT}.;float a=uK==0?float(i)*${(W/(NX-1)).toFixed(6)}:float(i)*${(DP/(NZ-1)).toFixed(6)};vP=uK==0?vec3(a,y,0.):vec3(uK==1?0.:${W}.,y,a);vU=uK==0?a:uK==1?-a:${W}.+a;vN=uK==0?vec3(0.,0.,-1.):vec3(uK==1?-1.:1.,0.,0.);vH=h;gl_Position=uM*vec4(vP,1.);}`;
const F_S=HEAD+NOI+WAT+LIT+`in vec3 vP;in float vH,vU;flat in vec3 vN;
vec4 grain(vec2 p,float jit){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.,id=0.;vec2 o=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.5+(h22(i+g)-.5)*jit-f;float k=.72+.6*h21(i+g+3.7),d=length(r*vec2(.86,1.12))/k;if(d<d1){d2=d1;d1=d;id=h21(i+g+9.1);o=-r/k;}else d2=min(d2,d);}return vec4(clamp((d2-d1)*1.5,0.,1.),id,o);}
/* 조개 화석: 부챗살 무늬 */
float shell(vec2 p,float s){vec2 i=floor(p/s),f=(fract(p/s)-.5);float k=h21(i+3.);if(k<.42)return 0.;f-=(h22(i)-.5)*.36;float a=(h21(i+8.)-.5)*2.4;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f/(.20+.12*h21(i+5.));f.y+=.35;float r=length(f),an=atan(f.x,f.y);if(r>1.||abs(an)>1.25)return 0.;float rb=.5+.5*cos(an*17.),gl=.5+.5*cos(r*26.);return ss(1.,.93,r)*ss(1.25,1.15,abs(an))*(.35+.45*rb+.25*gl);}
void main(){float x=vU,y=vP.y,d=vH-y;vec2 p=vec2(x,y);bool sea=vH<-1.;float n=fb(p/18.),nf=n2(p/1.7)*.5+n2(p/.8)*.5;vec3 al,em=vec3(0.),N=vec3(0.,0.,-1.);float ao=1.;
 float t1=13.+5.*n2(vec2(x/16.,1.)),t2=t1+20.+9.*fb(vec2(x/90.,3.));bool cone=!sea&&vN.z<0.&&abs(x-${VC.x}.)<${VC.r+10}.&&vH>40.;
 float fo=13.*sin(x/205.+1.)+7.*sin(x/83.+2.4)+16.*(fb(vec2(x/170.,y/200.))-.5),q=y+fo;
 /* 지층 */
 {float e=-q/52.+.35*sin(floor(-q/52.)*7.),id=floor(e),l=fract(e);float k=h11(id*5.7+1.3);al=k<.22?C(196.,166.,122.):k<.42?C(158.,124.,90.):k<.62?C(180.,150.,116.):k<.82?C(134.,108.,88.):C(168.,140.,102.);al*=.84+.30*fb(vec2(x/80.,q/2.6));if(k>.62){vec4 g=grain(p/vec2(8.,6.),.95);al*=.72+.42*ss(.05,.3,g.x);N=normalize(vec3(g.zw*.6,-1.));}else if(k<.22)al*=.9+.2*n2(vec2(x/3.,q/3.));al*=.62+.38*ss(0.,.055,l);al*=.93+.14*nf;float ck=abs(fb(p/vec2(60.,34.)+id*3.)-.5);al*=.82+.18*ss(.0,.012,ck);}
 if(!sea){float tp=ss(.5,26.,vH);t1*=tp;t2*=tp;
  if(d<t1){al=mix(C(62.,42.,28.),C(96.,66.,42.),n)*(.72+.56*nf);float gg=ss(3.6,0.,d+2.*(n2(vec2(x/2.,0.))-.5));al=mix(al,C(74.,102.,42.),gg*.9*(cone?0.:1.));vec4 g=grain(p/5.,.9);N=normalize(vec3(g.zw*1.1,-1.));al*=.7+.5*g.x;}
  else if(d<t2){float k=ss(t1,t1+10.,d);vec3 s=mix(C(104.,70.,44.),C(164.,118.,74.),k)*(.78+.42*nf);vec4 g=grain(p/vec2(17.,12.),1.);if(g.y>.66&&g.x>.12){s=mix(C(150.,132.,112.),C(192.,174.,150.),fract(g.y*7.));N=normalize(vec3(g.zw*1.5,-.8));}else{vec4 e=grain(p/4.4,1.);N=normalize(vec3(e.zw*.8,-1.));s*=.82+.3*e.x;}float a2=ss(t2-3.,t2,d);al=mix(s,al,a2);N=mix(N,vec3(0.,0.,-1.),a2);}}
 /* 화산의 속: 비탈과 나란히 쌓인 층 */
 if(cone){float b=ss(14.,30.,y)*ss(22.,40.,vH);float id=floor(d/11.+.6*n2(vec2(x/30.,y/30.))),l=fract(d/11.+.6*n2(vec2(x/30.,y/30.)));float k=h11(id*3.3+.7);vec3 s=k<.4?C(94.,82.,78.):k<.7?C(150.,126.,106.):C(124.,84.,70.);vec4 g=grain(p/vec2(5.,4.),1.);s*=(.68+.44*ss(.04,.3,g.x))*(.7+.3*ss(0.,.12,l))*(.9+.2*nf);if(d<3.5)s*=.72;N=normalize(mix(N,vec3(g.zw*.7,-1.),b));al=mix(al,s,b);}
 /* 화석 연료(석탄): 층 사이에 낀 검은 띠 */
 if(vN.z<0.){vec2 e=(p-vec2(236.,-226.+6.*sin(x/60.)))/vec2(204.,37.+9.*(n2(vec2(x/46.,2.))-.5)+5.*(n2(vec2(x/13.,y/13.))-.5));float r=length(e*vec2(1.,1.)),m=ss(1.02,.985,pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.2),.42));vec4 g=grain(p/vec2(13.,7.),.95),g3=grain(p/vec2(5.,3.4),1.);vec3 c=mix(C(20.,20.,24.),C(52.,52.,60.),g.y*.8)*(.6+.5*ss(.03,.2,g.x));c+=C(150.,160.,180.)*pow(clamp(dot(normalize(vec3(g.zw,1.)),normalize(vec3(-.5,.6,.7))),0.,1.),14.)*.42*ss(.1,.3,g.x);c+=C(120.,128.,150.)*step(.86,g3.y)*.16;c*=.86+.14*sin(e.y*26.+3.*n2(p/30.));al=mix(al,al*.55,ss(1.12,1.0,r)*(1.-m));al=mix(al,c,m);N=mix(N,vec3(0.,0.,-1.),m);}
 /* 마그마 방과 길 */
 if(vN.z<0.){vec2 c=p-vec2(${VC.x}.,-278.);float w=.5*(n2(p/21.)-.5)+.25*(n2(p/8.)-.5),e=(length(c/vec2(112.,46.))-1.)*46.+w*13.;float cw=9.+4.*sin(y/37.)+8.*ss(-150.,-235.,y)+3.*ss(${(VC.h*.6).toFixed(1)},${(VC.h*.95).toFixed(1)},y),pp=abs(c.x+5.*sin(y/44.)*ss(150.,40.,y))-cw+w*5.;float s=min(e,y>-262.?pp:99.);{float h2=clamp((e-pp)/26.+.5,0.,1.);s=y>-262.?mix(e,pp,h2)-26.*h2*(1.-h2)*.5:e;}
  float m=ss(.9,-.9,s);float fl=fb(vec2(c.x/17.+2.*n2(vec2(y/40.,3.)),y/34.));float cr2=ss(.10,.0,abs(fb(p/vec2(30.,15.)+2.*n2(p/26.))-.47));vec3 hc=mix(C(240.,104.,34.),C(255.,168.,62.),ss(-3.,-26.,s)*(.55+.45*fl));hc=mix(hc,C(255.,216.,122.),cr2*.55*ss(-3.,-14.,s));hc=mix(hc,C(178.,40.,20.),ss(-7.,-.3,s)*.85);al=mix(al,al*C(150.,92.,78.)*2.2,ss(26.,0.,s)*.7);em+=C(255.,96.,30.)*exp(-max(s,0.)/6.)*.30*(1.-m);em=mix(em,hc*1.02,m);al*=1.-m;}
 /* 석회암: 바다 밑에 두껍게 쌓인 밝은 층 */
 if(sea){float th=78.*ss(870.,960.,x),a0=9.+3.*n2(vec2(x/20.,7.)),k=ss(a0-1.,a0+1.,d)*ss(a0+th+1.,a0+th-1.,d+4.*(n2(vec2(x/28.,9.))-.5));float ly=fract((d-a0)/20.+.18*sin(x/60.)+.2*n2(vec2(x/50.,1.)));vec3 s=mix(C(226.,216.,188.),C(206.,192.,158.),h11(floor((d-a0)/20.+.18*sin(x/60.)+.2*n2(vec2(x/50.,1.)))+4.));s*=.90+.16*n;s*=.80+.20*ss(0.,.09,ly);float jt=abs(fract(x/54.+.5*h11(floor((d-a0)/20.))+.02*n)-.5);s*=.86+.14*ss(0.,.018,jt);float f=max(shell(p,17.),shell(p+vec2(7.,31.),12.));s=mix(s,s*C(176.,150.,112.)*2.1,f*.62);s*=.95+.1*nf;al=mix(al,s,k);N=mix(N,vec3(0.,0.,-1.),k);
  if(d<a0)al=mix(C(214.,196.,154.),C(196.,176.,132.),nf)*(.84+.2*n);float f2=shell(p+3.,8.)*step(d,a0)*step(2.,d);al=mix(al,C(240.,230.,206.),f2*.8);}
 ao*=.70+.30*ss(0.,22.,d+4.);ao*=mix(1.,.74,ss(-240.,${BT}.,y));
 vec3 Nw=vN.z<0.?N:normalize(vec3(-N.z*vN.x,N.y,N.x));float dl=max(0.,(dot(Nw,uL)+.35)/1.35);vec3 c=al*(SC*dl*.92+AC*.72*ao)+em;o=vec4(tone(c),1.);}`;
/* 공기 상자의 안쪽 벽(하늘)과 물의 뒷벽 */
const V_B=HEAD+`uniform mat4 uM;in vec3 aP;out vec3 vP;void main(){vP=aP;gl_Position=uM*vec4(aP,1.);}`.replace('in vec3 aP','layout(location=0)in vec3 aP');
const F_B=HEAD+NOI+WAT+`in vec3 vP;out vec4 o;uniform float uWh;
float cd(vec2 p){float s=-9.;const vec4 B[9]=vec4[9](vec4(270.,502.,62.,21.),vec4(306.,514.,34.,22.),vec4(234.,508.,32.,17.),vec4(1080.,480.,74.,22.),vec4(1122.,494.,40.,27.),vec4(1036.,488.,38.,20.),vec4(1162.,478.,36.,14.),vec4(720.,542.,46.,13.),vec4(744.,549.,24.,14.));for(int i=0;i<9;i++){vec2 e=(p-B[i].xy)/B[i].zw;e.y=e.y<0.?e.y*2.2:e.y;s=max(s,1.-dot(e,e));}return s<=0.?0.:s+(fb(p/19.)-.5)*1.35*ss(0.,.35,s);}
void main(){vec3 P=vP;if(P.y<0.&&P.x>770.){o=vec4(tone(under(wcol(-P.y)*.8,P)),1.);return;}
 float e=P.y/${TP}.;vec3 c=skyc(e*1.02+.02);vec2 q=vec2(P.x+P.z*.0,P.y);if(P.z>${DP-1}.){float a=ss(.02,.5,cd(q));if(a>.001){float b=cd(q+vec2(-7.,12.));vec3 w=mix(vec3(1.02),C(176.,200.,224.),clamp(b*.9,0.,1.));c=mix(c,w,a*.92);}c*=.985+.03*n2(q/3.);}else c*=.93;
 float al=mix(.96,.80,ss(.72,1.,e));o=vec4(tone(c)*al,al);}`;
/* 나무 · 풀 · 사슴 · 공장 · 산호 · 조개 */
const V_O=HEAD+NOI+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aX;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;uniform mat4 uM;out vec3 vP,vN;out vec4 vX;out float vS;out vec3 vO;
void main(){float c=cos(iQ.x),s=sin(iQ.x);vec3 p=aP,n=aN;if(aX.z==2.){vec3 d=n*(n3(p*5.+iQ.y*37.)-.45)*.34;p+=d;}p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;vO=aP;p.y*=iQ.z;vP=iP.xyz+p*iP.w;vN=n;vX=aX;vS=iQ.y;gl_Position=uM*vec4(vP,1.);}`;
const F_O=HEAD+NOI+WAT+LIT+`in vec3 vP,vN,vO;in vec4 vX;in float vS;
void main(){vec3 N=normalize(vN),P=vP;float k=vX.z,ao=vX.w,wr=.25,sh;vec3 al;
 if(k==10.){o=vec4(tone(vec3(1.02)),1.);return;}
 if(k==1.){vec2 u=vX.xy;float e=u.x*u.x/(1.-.55*u.y*u.y+.001)+u.y*u.y;if(e>1.)discard;float r=h31(floor(vO*41.));al=mix(C(74.,116.,40.),C(136.,170.,62.),r*.75+.25*ao);al=mix(al,C(104.,140.,50.),fract(vS*7.3)*.5);al*=.80+.35*(1.-abs(u.x));wr=.35;}
 else if(k==2.){float t=fb3(vO*7.+vS*9.);al=mix(C(54.,92.,42.),C(116.,148.,64.),ss(.3,.72,t));al=mix(al,mix(C(52.,98.,50.),C(134.,152.,70.),fract(vS*5.1)),.42);N=normalize(N+(vec3(n3(vO*13.+vS),n3(vO*13.+vS+5.),n3(vO*13.+vS+9.))-.5)*1.1);ao*=.55+.6*t;}
 else if(k==3.){float t=fb3(vO*vec3(16.,9.,16.)+vS*9.);al=mix(C(34.,68.,44.),C(76.,112.,62.),t);al=mix(al,C(52.,92.,58.),fract(vS*3.7)*.6);N=normalize(N+(vec3(n3(vO*22.+vS),n3(vO*22.+vS+5.),n3(vO*22.+vS+9.))-.5)*.9);ao*=.5+.7*t;}
 else if(k==6.){vec3 q=vO;float bl=ss(-.15,-.85,vN.y)*ss(.36,.46,q.y)*ss(.24,.12,q.x)*.8;al=mix(C(122.,76.,42.),C(176.,120.,70.),ss(.45,-.2,N.y)*.5+.5*n3(q*vec3(34.,20.,34.)));al=mix(al,C(226.,206.,176.),bl);al=mix(al,C(236.,224.,204.),ss(-.375,-.40,q.x)*step(.50,q.y));al=mix(al,C(92.,60.,38.),ss(.34,.10,q.y)*.55);al=mix(al,C(40.,30.,26.),max(step(q.y,.035),ss(.548,.560,q.x)));float ey=length((q-vec3(.432,.915,.046*sign(q.z)))*vec3(1.,1.1,.8));al=mix(al,C(24.,18.,16.),ss(.019,.013,ey));wr=.4;}
 else if(k==7.){al=mix(C(120.,92.,62.),C(214.,192.,152.),ss(.95,1.18,vO.y));wr=.4;}
 else if(k==5.){al=mix(C(84.,118.,44.),C(160.,182.,84.),vX.y*.8+.2*h11(vS*91.));wr=.6;}
 else if(k==8.){float id=vX.x;vec3 q=vO;float g=.92+.12*n3(q*.6);al=id<.5?C(214.,208.,196.):id<1.5?C(120.,138.,150.):id<2.5?C(186.,150.,126.):id<3.5?C(150.,176.,192.):C(96.,104.,112.);al*=g;
  if(id<.5&&abs(N.y)<.3){float a=abs(N.x)>.5?q.z:q.x;vec2 w=vec2(fract(a/11.),(q.y-9.)/15.);float in_=ss(.16,.20,w.x)*ss(.84,.80,w.x)*ss(0.,.06,w.y)*ss(1.,.94,w.y);al=mix(al,C(64.,92.,116.)*(1.+.5*h11(floor(a/11.))),in_);al*=.86+.14*ss(0.,5.,q.y);}
  if(id>1.5&&id<2.5){vec2 b=vec2(atan(N.z,N.x)*3.2+step(.5,fract(q.y/5.2))*.5,q.y/2.6);al*=.84+.16*ss(0.,.12,fract(b.y))*ss(0.,.08,fract(b.x));float bd=step(112.,q.y)*step(q.y,122.)+step(130.,q.y);al=mix(al,C(206.,62.,50.),bd);}wr=.1;}
 else if(k==9.){float t=fb3(vO*9.+vS*5.);if(vX.x<0.){float m=abs(sin(8.*fb3(vO*3.6+vS)+vO.x*9.+vO.z*7.+3.*n3(vO*5.)));al=mix(C(150.,132.,58.),C(226.,206.,112.),ss(.1,.8,m));al=mix(al,al*C(120.,206.,150.)*1.6,step(.6,vS)*.6);ao*=.6+.4*m;}else{vec3 a=vS<.34?C(232.,112.,96.):vS<.67?C(240.,164.,70.):C(200.,110.,176.);al=mix(a*.72,mix(a,vec3(1.),.22),vX.x);al*=.8+.4*t;}wr=.35;}
 else if(k==11.){float rb=.5+.5*cos(vX.x*15.),gl=.5+.5*cos(vX.y*30.);al=mix(C(244.,232.,208.),C(206.,160.,126.),(.45*(1.-rb)+.35*gl)*(.4+.6*h11(vS*17.)));if(dot(N,uC-P)<0.)N=-N;wr=.4;}
 else {float t=n3(vec3(vO.x*30.,vO.y*7.,vO.z*30.));al=mix(C(70.,50.,36.),C(128.,98.,72.),t);if(k==4.)al=mix(C(108.,76.,50.),C(178.,136.,96.),n3(P*vec3(.3,.12,.3)));}
 if(k==4.){vec3 c=al*(SC*max(0.,(dot(N,uL)+.4)/1.4)*.85+AC*.8);o=vec4(tone(c),1.);return;}
 sh=shd(P,N,k==1.?1.5:1.);put(al,P,N,sh,ao*mix(.5,1.,occ(P,k==1.||k==2.||k==3.?9.:3.)),wr);}`;
const F_D=HEAD+`in vec4 vX;void main(){if(vX.z==10.)discard;if(vX.z==1.&&dot(vX.xy,vX.xy)>.9)discard;}`,F_DT=HEAD+`void main(){}`;
const V_Q=HEAD+`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const F_CP=HEAD+`uniform sampler2D uT0;uniform float uA;in vec2 vU;out vec4 o;void main(){o=texture(uT0,vU)*uA;}`;
/* 매 화면: 바탕 + 모아 둔 그림 */
const F_X=HEAD+NOI+`uniform sampler2D uT0;uniform float uWh;uniform vec4 uBx;in vec2 vU;out vec4 o;void main(){vec2 p=vec2(vU.x*1920.,(1.-vU.y)*1080.);vec4 a=texture(uT0,vU);vec2 q=(p-uBx.xy)/uBx.zw;float r=length(q*vec2(.62,.80));
 vec3 bg=mix(C(38.,84.,134.),C(9.,24.,48.),ss(.0,1.25,r));bg=mix(bg,C(70.,130.,186.),.30*exp(-r*r*2.6));{vec2 e=vec2(q.x*.92,(q.y-1.02)*7.);bg*=1.-.55*exp(-dot(e,e)*1.4);}bg=pow(bg,vec3(1./2.2));if(uWh>.5)bg=vec3(1.);
 o=vec4(a.rgb+bg*(1.-a.a)+(h21(gl_FragCoord.xy)-.5)/255.,1.);}`;
/* 해수면과 앞에서 본 물 */
const V_W=HEAD+`uniform mat4 uM;uniform int uK;out vec3 vP;void main(){float a=float(gl_VertexID&1),b=float(gl_VertexID>>1);vP=uK==0?vec3(mix(772.,${W}.,a),0.,b*${DP}.):uK==1?vec3(mix(772.,${W}.,a),mix(-232.,5.,b),0.):vec3(${W}.,mix(-232.,5.,b),a*${DP}.);gl_Position=uM*vec4(vP,1.);}`;
const F_W=HEAD+NOI+WAT+`uniform sampler2D uH,uW,uD;uniform vec3 uL;uniform float uT;uniform int uK;in vec3 vP;out vec4 o;
void main(){if(texelFetch(uD,ivec2(gl_FragCoord.xy*vec2(textureSize(uD,0))/uC2()),0).r<gl_FragCoord.z-(uK==0?.00002:-.00001))discard;vec3 P=vP;float h=texture(uH,vec2((P.x/${W}.*${NX-1}.+.5)/${NX}.,(P.z/${DP}.*${NZ-1}.+.5)/${NZ}.)).r;
 float a=uK==2?P.z:P.x,wv=2.0*sin(a/33.-uT*1.15)+1.3*sin(a/14.+uT*1.7);
 if(uK==0){if(h>.6)discard;vec2 q=P.xz;vec4 n1=texture(uW,q/170.+uT*vec2(.012,-.020)),n2_=texture(uW,q/64.+uT*vec2(-.028,-.036)),n4=texture(uW,q/31.+uT*vec2(.05,-.06));vec2 s=(n1.xy-.5)*.5+(n2_.xy-.5)*.6+(n4.xy-.5)*.4;vec3 N=normalize(vec3(-s.x*.8,1.,-s.y*.8)),V=normalize(P-uC),Rr=reflect(V,N);Rr.y=abs(Rr.y)+.02;
  float fr=.05+.75*pow(1.-max(dot(N,-V),0.),3.);vec3 rf=skyc(clamp(Rr.y*.9,0.,.55));float dep=-h;vec3 bs=mix(C(96.,196.,204.),C(28.,112.,176.),ss(4.,120.,dep))*(.92+.34*(n1.z-.4));float al=mix(.26,.88,ss(2.,62.,dep));
  vec3 c=bs*al;float A=al;c=c*(1.-fr)+rf*fr;A=A+(1.-A)*fr;float sp=pow(max(dot(Rr,uL),0.),90.)*.5;c+=vec3(1.,.95,.84)*sp;
  float ph=h/2.4+uT*.42+n1.z*1.6,fo=ss(.70,.95,sin(ph*3.1416)*.5+.5)*ss(-9.,-1.5,h)*ss(.36,.62,n2_.z+.12)+ss(-1.8,-.2,h)*.75;fo=clamp(fo,0.,.9);c=mix(c,vec3(.93,.97,.98)*1.,fo);A=mix(A,1.,fo);o=vec4(pow(clamp(c/max(A,.001),0.,1.),vec3(1./2.2))*A,A);return;}
 if(P.y>wv||P.y<h-1.)discard;float dp=wv-P.y;vec2 r=vec2(a-dp*.42,dp);float ry=pow(n2(vec2(r.x/38.+uT*.10,uT*.13)),2.)*.6+pow(n2(vec2(r.x/13.-uT*.16,uT*.2+4.)),3.)*.4;vec3 c=C(170.,232.,246.)*ry*.60*exp(-dp/105.);float A=.05;vec3 k=pow(c,vec3(1./2.2))*.55;float up=ss(12.,0.,dp);k+=vec3(.55,.80,.92)*up*.35;A+=up*.35;float ln=ss(2.6,.6,abs(dp-.8));k=mix(k,vec3(.92,.98,1.),ln*.9);A=mix(A,1.,ln*.9);if(P.y>0.){k=mix(k,vec3(.45,.78,.90),.6*(1.-ln));A=max(A,.6);}o=vec4(k,A);}`.replace('void main(){if(texel','uniform vec2 uWH;vec2 uC2(){return uWH;}\nvoid main(){if(texel');
/* 연기: 굴뚝(0)과 화산(1). 부드러운 덩이가 등속으로 올라가며 커지고 옅어짐 */
const NS=64,V_K=HEAD+NOI+`uniform mat4 uM;uniform vec3 uE[3];uniform float uT;uniform vec2 uQ,uS;out vec2 vC;flat out vec4 vK;out float vL;
void main(){int i=gl_InstanceID;bool f=i<24;int e=f?(i<12?0:1):2;float n=f?12.:40.,j=float(f?i%12:i-24),u=fract(j/n+uT*(f?.10:.055)),r1=h11(float(i)*1.7+.3),r2=h11(float(i)*2.9+4.);float H=f?86.:176.;vec3 p=uE[e]+vec3((f?34.:-46.)*u*u+(r1-.5)*(f?6.:16.)*(1.+u*(f?2.:3.)),H*(1.-pow(1.-u,1.5)),(r2-.5)*(f?6.:26.)*(1.+u));float R=mix(f?5.:9.,f?17.:44.,pow(u,.7))*(.8+.4*r1);
 vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vC=q;vec4 c=uM*vec4(p,1.);c.xy+=q*R*uS*vec2(1.,1.);vK=vec4(r1,r2,ss(0.,.10,u)*pow(1.-u,1.25)*(f?uQ.x:uQ.y),f?0.:1.);vL=u;gl_Position=c;}`;
const F_K=HEAD+NOI+`uniform sampler2D uD;uniform vec2 uWH;uniform float uT;in vec2 vC;flat in vec4 vK;in float vL;out vec4 o;void main(){if(texelFetch(uD,ivec2(gl_FragCoord.xy*vec2(textureSize(uD,0))/uWH),0).r<gl_FragCoord.z)discard;float r=length(vC);if(r>1.)discard;vec2 q=vC*1.5+vK.xy*31.;float n=fb(q+vec2(0.,-uT*.12)),d=ss(0.,.55,1.-r+(n-.5)*.9);vec3 nn=vec3(vC,sqrt(max(0.,1.-r*r)));float li=clamp(dot(normalize(nn+vec3(n-.5)),normalize(vec3(-.5,.7,.5)))*.5+.55,0.,1.);vec3 c=mix(vK.w>.5?vec3(.42,.40,.42):vec3(.60,.62,.66),vK.w>.5?vec3(.86,.84,.84):vec3(.97),li);float a=d*vK.z*(vK.w>.5?.62:.50);o=vec4(c*a,a);}`;

/* ── 도형 ── */
function geo(){const a=[];return {a,v:(p,n,x)=>a.push(p[0],p[1],p[2],n[0],n[1],n[2],x[0],x[1],x[2],x[3])};}
const N3=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
function tube(g,P,k,ao=1,ns=7,cx){const rings=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],t=N3([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=N3(Math.abs(t[1])<.9?[t[2],0,-t[0]]:[1-t[0]*t[0],-t[0]*t[1],-t[0]*t[2]]),w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],o=[];for(let j=0;j<=ns;j++){const q=j/ns*Math.PI*2,c=Math.cos(q),s=Math.sin(q),n=[u[0]*c+w[0]*s,u[1]*c+w[1]*s,u[2]*c+w[2]*s];o.push([[p[0]+n[0]*p[3],p[1]+n[1]*p[3],p[2]+n[2]*p[3]],n,p[4]||0]);}return o;});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<ns;j++){const A=rings[i][j],B=rings[i][j+1],C=rings[i+1][j],E=rings[i+1][j+1];[A,C,B,B,C,E].forEach(q=>g.v(q[0],q[1],[cx??q[2],0,k,ao]));}}
function leafy(seed,n,ls,o={}){sd=seed;const g=geo(),Wd=o.w||.36,cy=o.cy||.62,CL=[],tk=o.tk||1,nc=o.nc||22;for(let i=0;i<nc;i++){const u=(i+.5)/nc,th=i*2.39996+R()*.5,v=1-1.62*u,r=Math.sqrt(Math.max(0,1-v*v)),q=.62+.42*R();CL.push([Math.cos(th)*r*Wd*q*(1+.12*Math.cos(th*2+seed)),cy+v*.33*q,Math.sin(th)*r*Wd*q,.085+.070*R()]);}CL.push([0,cy+.05,0,.17]);
  tube(g,[[0,-.02,0,.040*tk],[.004,.05,0,.027*tk],[-.006,.18,.004,.022*tk],[.006,.32,0,.018*tk],[0,.5,0,.012*tk],[0,.7,0,.005]],0,.8);
  CL.forEach((c,i)=>{if(i%2||i>nc)return;const y0=.22+.24*R();tube(g,[[0,y0,0,.013*tk],[c[0]*.45,mix(y0,c[1],.55),c[2]*.45,.008*tk],[c[0]*.9,c[1]-.02,c[2]*.9,.003]],0,.6,5);});
  for(let i=0;i<n;i++){const c=CL[Math.floor(R()*CL.length)],u=R()*2-1,a=R()*6.2832,q=Math.sqrt(1-u*u),d=[q*Math.cos(a),u,q*Math.sin(a)],rr=c[3]*(.62+.42*Math.sqrt(R())),p=[c[0]+d[0]*rr,c[1]+d[1]*rr*.86,c[2]+d[2]*rr],o2=N3([p[0]/Wd,(p[1]-cy)/.36,p[2]/Wd]),ex=Math.hypot(p[0]/Wd,(p[1]-cy)/.36,p[2]/Wd);
    const n0=N3([d[0]*.6+o2[0]*.7+(R()-.5)*.5,d[1]*.6+o2[1]*.7+.25+(R()-.5)*.5,d[2]*.6+o2[2]*.7+(R()-.5)*.5]),t0=N3([R()-.5,R()-.5,R()-.5]),b1=N3([n0[1]*t0[2]-n0[2]*t0[1],n0[2]*t0[0]-n0[0]*t0[2],n0[0]*t0[1]-n0[1]*t0[0]]),b2=[n0[1]*b1[2]-n0[2]*b1[1],n0[2]*b1[0]-n0[0]*b1[2],n0[0]*b1[1]-n0[1]*b1[0]],s=ls*(.7+.6*R()),ao=cl(.28+.75*ss(.35,1.02,ex)*(.72+.28*(d[1]*.5+.5))+.1*(R()-.5),.2,1);
    const co=[[-1,-1],[1,-1],[-1,1],[1,1]].map(k=>[[p[0]+(b1[0]*k[0]*.62+b2[0]*k[1])*s,p[1]+(b1[1]*k[0]*.62+b2[1]*k[1])*s,p[2]+(b1[2]*k[0]*.62+b2[2]*k[1])*s],k]);[0,1,2,2,1,3].forEach(j=>g.v(co[j][0],n0,[co[j][1][0],co[j][1][1],1,ao]));}
  return new Float32Array(g.a);}
const ICO=(()=>{const t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(N3),Fc=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],mid=(a,b)=>N3([a[0]+b[0],a[1]+b[1],a[2]+b[2]]),dv=T=>T.flatMap(q=>{const a=mid(q[0],q[1]),b=mid(q[1],q[2]),c=mid(q[2],q[0]);return [[q[0],a,c],[a,q[1],b],[c,b,q[2]],[a,b,c]];});const T1=dv(Fc.map(f=>f.map(i=>V[i])));return [T1,dv(T1)];})();
function broad(){const g=geo();[[0,.62,0,.34],[-.20,.50,.06,.25],[.21,.52,-.05,.26],[.03,.46,-.20,.24],[-.03,.78,.03,.22]].forEach(c=>ICO[1].forEach(q=>q.forEach(p=>g.v([c[0]+p[0]*c[3],c[1]+p[1]*c[3]*.92,c[2]+p[2]*c[3]],p,[0,0,2,cl(.42+.62*(c[1]+p[1]*c[3]-.2),.3,1)]))));tube(g,[[0,-.05,0,.05],[0,.4,0,.035]],0,.7,5);return new Float32Array(g.a);}
function conif(){const g=geo();sd=99;for(let t=0;t<6;t++){const y0=.12+t*.135,y1=y0+.27-t*.012,r=.235*(1-t/7.2),n=11;for(let j=0;j<n;j++){const a=j/n*6.2832+t,b=(j+1)/n*6.2832+t,ra=r*(j%2?1.08:.86),rb=r*((j+1)%2?1.08:.86),A=[Math.cos(a)*ra,y0-(j%2?.03:0),Math.sin(a)*ra],B=[Math.cos(b)*rb,y0-((j+1)%2?.03:0),Math.sin(b)*rb],T=[0,Math.min(1,y1),0],n1=N3([Math.cos(a),.45,Math.sin(a)]),n2=N3([Math.cos(b),.45,Math.sin(b)]),n3=N3([Math.cos((a+b)/2),.9,Math.sin((a+b)/2)]);g.v(A,n1,[0,0,3,.78+.05*t]);g.v(B,n2,[0,0,3,.78+.05*t]);g.v(T,n3,[0,0,3,.5+.08*t]);}}tube(g,[[0,-.05,0,.025],[0,.2,0,.02]],0,.6,5);return new Float32Array(g.a);}
function grass(){const g=geo();sd=5;for(let i=0;i<9;i++){const x=(R()-.5)*.9,z=(R()-.5)*.6,l=(R()-.5)*.5,h=.55+.45*R(),n=N3([l,.8,-.5]);g.v([x-.045,0,z],n,[0,0,5,.55]);g.v([x+.045,0,z],n,[0,0,5,.55]);g.v([x+l,h,z],n,[0,1,5,1]);}return new Float32Array(g.a);}
function deer(){const g=geo(),T=(P,k=6,n=9)=>tube(g,P,k,.95,n);
  T([[-.395,.60,0,.012],[-.37,.60,0,.085],[-.29,.590,0,.138],[-.16,.575,0,.146],[0,.560,0,.148],[.13,.565,0,.154],[.23,.590,0,.130],[.29,.615,0,.070],[.31,.62,0,.01]],6,12);T([[.17,.60,0,.105],[.27,.71,0,.078],[.335,.82,0,.058],[.375,.90,0,.050]],6,10);T([[.335,.905,0,.012],[.355,.910,0,.050],[.405,.905,0,.056],[.46,.885,0,.043],[.525,.862,0,.029],[.560,.850,0,.026],[.575,.845,0,.006]],6,10);
  [-1,1].forEach(s=>{T([[.365,.940,s*.035,.010],[.345,.975,s*.085,.026],[.325,.995,s*.125,.020],[.312,1.005,s*.150,.003]],6,6);T([[.385,.945,s*.022,.014],[.352,1.03,s*.075,.0125],[.352,1.12,s*.125,.011],[.392,1.20,s*.135,.009],[.440,1.245,s*.110,.003]],7,6);T([[.352,1.03,s*.075,.010],[.415,1.075,s*.085,.007],[.448,1.115,s*.080,.002]],7,5);T([[.352,1.12,s*.125,.009],[.300,1.18,s*.150,.006],[.285,1.225,s*.150,.002]],7,5);
    const f=s*.030,z=s*.066;T([[.185+f,.56,z,.062],[.195+f,.44,z,.040],[.200+f,.335,z,.026],[.205+f,.300,z,.027],[.198+f,.17,z,.017],[.200+f,.055,z,.017],[.218+f,.028,z,.022],[.224+f,.0,z,.024]]);T([[-.285+f*1.6,.60,z,.098],[-.265+f*1.6,.47,z,.066],[-.300+f*1.6,.365,z,.036],[-.345+f*1.6,.300,z,.028],[-.322+f*1.6,.17,z,.018],[-.308+f*1.6,.055,z,.018],[-.290+f*1.6,.028,z,.022],[-.284+f*1.6,.0,z,.024]]);});
  T([[-.385,.665,0,.016],[-.425,.640,0,.030],[-.450,.575,0,.022],[-.452,.535,0,.004]],6,7);return new Float32Array(g.a);}
/* 공장: 톱니 지붕 건물 + 낮은 건물 + 굴뚝 둘. id 0 벽 · 1 지붕 · 2 벽돌 굴뚝 · 3 유리 지붕 · 4 어두운 곳 */
const FC={x:368,z:92,ch:[[34,58],[56,58]],H:138};
function factory(){const g=geo(),q=(a,b,c,d,n,i,ao=1)=>[a,b,c,c,b,d].forEach(p=>g.v(p,n,[i,0,8,ao]));
  const box=(x0,x1,y0,y1,z0,z1,i,t=i)=>{q([x0,y0,z0],[x1,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],i);q([x0,y0,z1],[x1,y0,z1],[x0,y1,z1],[x1,y1,z1],[0,0,1],i);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z0],[x0,y1,z1],[-1,0,0],i);q([x1,y0,z0],[x1,y0,z1],[x1,y1,z0],[x1,y1,z1],[1,0,0],i);q([x0,y1,z0],[x1,y1,z0],[x0,y1,z1],[x1,y1,z1],[0,1,0],t);};
  box(-62,22,-12,34,0,54,0,1);box(22,70,-12,24,6,46,0,1);box(-64,24,33,35.5,-1.5,55.5,4);box(20.5,71.5,23,25.5,4.5,47.5,4);
  for(let k=0;k<3;k++){const a=-62+k*28,b=a+28,y=35.5,h=17;q([a,y,0],[a,y,54],[a,y+h,0],[a,y+h,54],[-1,0,0],3);q([a,y+h,0],[a,y+h,54],[b,y,0],[b,y,54],N3([h,28,0]),1);[[0,-1],[54,1]].forEach(z=>[[a,y,z[0]],[b,y,z[0]],[a,y+h,z[0]]].forEach(p=>g.v(p,[0,0,z[1]],[0,0,8,1])));}
  FC.ch.forEach(c=>{tube(g,[[c[0],-12,c[1],8.6],[c[0],60,c[1],7.2],[c[0],FC.H-4,c[1],5.8],[c[0],FC.H-4,c[1],6.8],[c[0],FC.H,c[1],6.8],[c[0],FC.H,c[1],4.6],[c[0],FC.H-10,c[1],4.2]],8,1,18,2);});return new Float32Array(g.a);}
/* 산호 둘과 조개 */
function stag(seed){sd=seed;const g=geo();const br=(p,d,r,l,n)=>{const P=[[p[0],p[1],p[2],r,.1*(4-n)]];let q=p.slice(),e=d.slice();for(let i=1;i<=3;i++){e=N3([e[0]+(R()-.5)*.35,e[1]+.13,e[2]+(R()-.5)*.35]);q=q.map((v,j)=>v+e[j]*l/3);P.push([q[0],q[1],q[2],r*(1-.17*i),cl(.1*(4-n)+i*.08+(n?0:.24*i),0,1)]);}if(!n)P.push([q[0]+e[0]*.012,q[1]+e[1]*.012,q[2]+e[2]*.012,.003,1]);tube(g,P,9,cl(.5+.6*q[1],.5,1),6);if(n){const m=2+(R()<.55?1:0);for(let k=0;k<m;k++){const a=R()*6.28;br(q,N3([e[0]+Math.cos(a)*.75,e[1]*.9,e[2]+Math.sin(a)*.75]),r*.72,l*(.72+.2*R()),n-1);}}};
  for(let k=0;k<5;k++){const a=k/5*6.28+R();br([Math.cos(a)*.07,-.04,Math.sin(a)*.07],N3([Math.cos(a)*.62,1,Math.sin(a)*.62]),.052,.30,3);}return new Float32Array(g.a);}
function brain(){const g=geo();const d=p=>{const r=1+.06*Math.sin(p[0]*7+p[2]*5)+.05*Math.sin(p[1]*9+p[0]*4);return [p[0]*r*.5,p[1]*r*.36,p[2]*r*.5];};ICO[1].concat().forEach(q=>q.forEach(p=>g.v(d(p),p,[-1,0,9,cl(.55+.5*p[1],.35,1)])));return new Float32Array(g.a);}
function clam(){const g=geo(),A=9,B=5;[[1,.42],[-1,.02]].forEach(([s,op])=>{const P=(i,j)=>{const a=(i/A-.5)*2.5,v=j/B,r=(1+.035*Math.cos(a*15))*v*(1-.10*a*a),d=.30*(1-v*v)*Math.pow(v+.02,.35)*(1-.2*a*a),y0=s*d,z0=Math.cos(a)*r,x0=Math.sin(a)*r*.98;return [[x0*.5,(y0*Math.cos(op)+z0*Math.sin(op))*.5+.03,(z0*Math.cos(op)-y0*Math.sin(op))*.5-.25],[a,v]];};
  for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=P(i,j),b=P(i+1,j),c=P(i,j+1),d=P(i+1,j+1);[[a,c,b],[b,c,d]].forEach(t=>{const u=t[1][0].map((v,k)=>v-t[0][0][k]),w=t[2][0].map((v,k)=>v-t[0][0][k]);let n=N3([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]]);if(n[1]*s<0)n=n.map(v=>-v);t.forEach(q=>g.v(q[0],n,[q[1][0],q[1][1],11,.9]));});}});return new Float32Array(g.a);}
/* 유리 상자의 모서리 */
function edges(){const g=geo(),L=(a,b,r=1.25)=>tube(g,[[...a,r],[...b,r]],10,1,6),y1=TP,H=(x,z)=>Math.max(0,hAt(x,z));[[0,0],[W,0],[0,DP],[W,DP]].forEach(c=>L([c[0],H(c[0],c[1]),c[1]],[c[0],y1,c[1]]));L([0,y1,0],[W,y1,0]);L([0,y1,DP],[W,y1,DP]);L([0,y1,0],[0,y1,DP]);L([W,y1,0],[W,y1,DP]);return new Float32Array(g.a);}
/* 자리 */
const HT={x:118,z:34,h:196},DR={x:262,z:30,s:66,a:.30};
const ROOT=(()=>{const x=HT.x,y=hAt(HT.x,HT.z)-1.5,o=[];const rt=(p,ang,len,r,dep)=>{const P=[[p[0],p[1],p[2],r]];let a=ang,q=p.slice();const n=6;for(let i=1;i<=n;i++){a+=(R()-.5)*.42+(dep?0:(ang>-1.57?-.055:.055));q=[q[0]+Math.cos(a)*len/n,q[1]+Math.sin(a)*len/n,-1.4-.2*i];P.push([q[0],q[1],q[2],r*(1-i/n*.78)]);if(dep<2&&i>1&&i<n)rt(q,a+(i%2?.72:-.72)+(R()-.5)*.3,len*(.40+.12*R()),r*(1-i/n*.7)*.62,dep+1);}o.push(P);};
  sd=41;[[-2.72,74,4.2],[-2.28,70,4.6],[-1.80,66,4.6],[-1.36,68,4.8],[-.90,72,4.6],[-.42,76,4.2]].forEach(r=>rt([x+Math.cos(r[0])*4,y+2,-1.6],r[0],r[1],r[2],0));return o;})();
const CORAL=[[958,46,62,0],[1006,30,54,1],[1046,58,58,2],[985,92,66,1],[926,78,48,2],[1072,24,40,0],[1030,128,60,0],[940,140,56,1]],BRAIN=[[978,20,42],[1032,18,30],[1094,52,46],[912,34,32],[1010,74,40],[1064,102,48]],CLAM=[[1050,14,24,.3],[1004,10,19,2.6],[1108,18,25,-.4],[944,14,20,.9],[1086,14,17,1.9]];
/* ── 만들기 ── */
let gl=null,G=null,dead=false,KT=null;
function prog(v,f){const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+'\n'+c.split('\n').map((l,i)=>(i+1)+': '+l.slice(0,200)).filter((l,i)=>{const m=/0:(\d+)/.exec(gl.getShaderInfoLog(o));return m&&Math.abs(i+1-m[1])<2;}).join('\n'));return o;};const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link '+gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(p,i),n=a.name.replace('[0]','');u[n]=gl.getUniformLocation(p,a.name);}return {p,u};}
const tex=(w,h,i,f,t,d,fl)=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d||null);const q=fl||gl.NEAREST;[[gl.TEXTURE_MIN_FILTER,q],[gl.TEXTURE_MAG_FILTER,q],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]));return o;};
const bind=(u,t,n)=>{if(!u)return;gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(u,n);};
function vao(mesh,inst){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,40,a[2]);});
  const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);[[3,0],[4,16]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],4,gl.FLOAT,false,32,a[1]);gl.vertexAttribDivisor(a[0],1);});gl.bindVertexArray(null);return {v,n:mesh.length/10,m:inst.length/8};}
let A0=null,row=0;
function rows(n){if(!A0)A0=new Float32Array(NX*NZ*4);for(;row<n;row++)for(let i=0,p=row*NX*4;i<NX;i++,p+=4){land(i*W/(NX-1),row*DP/(NZ-1));A0[p]=OUT[0];A0[p+1]=OUT[1];A0[p+2]=OUT[2];}}
/* 나무를 심음: 앞쪽 왼편은 넓은잎나무, 뒤 언덕은 바늘잎나무. 사슴 · 공장 · 큰 나무 · 화살표가 지나는 자리는 비움 */
function plant(){sd=2024;const br=[],co=[],le=[[],[]],gr=[];const free=(x,z)=>{if(Math.hypot(x-HT.x,(z-HT.z)*1.2)<66||(Math.abs(x-DR.x)<62&&z<92))return false;if(x>FC.x-88&&x<FC.x+92&&z<FC.z+84)return false;return true;};
  for(let i=0;i<5200;i++){const x=R()*800,z=12+R()*(DP-20),h=hAt(x,z);if(OUT[1]>.05||OUT[2]>.02||h<14||!free(x,z))continue;const back=ss(150,330,z),f=fbm(x/90+4,z/90+8,3),de=(.10+.55*back)*ss(.38,.56,f)+(x<330?.10*ss(70,140,z):0);if(R()>de)continue;const q=.78+.46*R(),c=R()<.25+.5*back;(c?co:br).push(x,h-1,z,(c?64:50)*q,R()*6.28,R(),.9+.3*R(),0);}
  [[30,58,86,0],[52,150,98,1],[196,128,92,0],[222,196,96,1],[330,24,58,0],[312,170,84,1],[8,20,70,1],[488,150,74,0],[772,196,60,1]].forEach(q=>le[q[3]].push(q[0],hAt(q[0],q[1])-1,q[1],q[2],R()*6.28,R(),.95+.15*R(),0));
  for(let i=0;i<3600;i++){const x=R()*790,z=Math.pow(R(),1.7)*260+2,h=hAt(x,z);if(OUT[1]>.1||OUT[2]>.1||h<12||(x>FC.x-66&&x<FC.x+72&&z>FC.z&&z<FC.z+56))continue;gr.push(x,h-.5,z,mix(7,4.6,z/260)*(.6+.8*R()),R()*6.28,R(),.8+.5*R(),0);}
  return {br,co,le,gr};}
function build(cv){const t0=performance.now();rows(NZ);const O=G.O,T=plant(),one=(x,y,z,s,a=0,k=.37)=>[x,y,z,s,a,k,1,0];
  G.a0=tex(NX,NZ,gl.RGBA32F,gl.RGBA,gl.FLOAT,A0);{const h=new Float32Array(NX*NZ);for(let i=0;i<h.length;i++)h[i]=A0[i*4];G.h=tex(NX,NZ,gl.R16F,gl.RED,gl.FLOAT,h,gl.LINEAR);}
  const st=[[],[],[]];CORAL.forEach((c,i)=>st[c[3]].push(c[0],hAt(c[0],c[1])-1,c[1],c[2],i*1.7,((i*.37+.1)%1),1,0));const bn=[];BRAIN.forEach((c,i)=>bn.push(c[0],hAt(c[0],c[1])+c[2]*.10,c[1],c[2],i*2.1,(i*.41)%1,1,0));
  const cm=[];CLAM.forEach((c,i)=>cm.push(c[0],hAt(c[0],c[1])+1,c[1],c[2],c[3],(i*.29+.2)%1,1,0));sd=77;for(let i=0;i<150;i++){const x=900+R()*(W-904),z=4+R()*300,h=hAt(x,z);cm.push(x,h+.4,z,5+7*R(),R()*6.28,R(),.7,0);}
  const fy=hAt(FC.x,FC.z)-1;KT={ch:FC.ch.map(c=>[FC.x+c[0],fy+FC.H,FC.z+c[1]])};
  const rg=geo();ROOT.forEach(P=>tube(rg,P,4,.95,7));
  G.me=[vao(broad(),T.br),vao(conif(),T.co),vao(leafy(11,1500,.030,{w:.34,nc:16}),T.le[0]),vao(leafy(23,1500,.030,{w:.38,nc:16}),T.le[1]),vao(leafy(77,9500,.0150,{w:.40,cy:.65,nc:38,tk:1.25}),one(HT.x,hAt(HT.x,HT.z)-1.5,HT.z,HT.h)),vao(grass(),T.gr),vao(deer(),one(DR.x,hAt(DR.x,DR.z)-.8,DR.z,DR.s,DR.a)),vao(factory(),one(FC.x,fy,FC.z,1)),...[5,8,13].map((s,i)=>vao(stag(s),st[i])),vao(brain(),bn),vao(clam(),cm)];
  G.ex=[vao(new Float32Array(rg.a),one(0,0,0,1)),vao(edges(),one(0,0,0,1))];
  /* 안쪽 벽: 뒤 · 왼쪽 · 오른쪽 · (물의) 뒤 · 오른쪽 */
  {const q=(a,b,c,d)=>[...a,...b,...c,...c,...b,...d],y0=-215,y1=TP,P=new Float32Array([...q([0,y0,DP],[W,y0,DP],[0,y1,DP],[W,y1,DP]),...q([0,0,0],[0,0,DP],[0,y1,0],[0,y1,DP]),...q([W,y0,0],[W,y0,DP],[W,y1,0],[W,y1,DP])]);G.bx=gl.createVertexArray();gl.bindVertexArray(G.bx);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);}
  /* 햇빛에서 본 깊이 · 위에서 본 깊이 */
  const S=4096,S1=1024,fs=gl.createFramebuffer(),dm=s=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,s,s,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]));return o;};
  G.m0=ortho(L3,[W/2,20,DP/2],760,960);G.m1=ortho([0,1,0],[W/2,20,DP/2],730,460);G.s0=dm(S);G.s1=dm(S1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);
  [[G.s0,G.m0,S],[G.s1,G.m1,S1]].forEach(a=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,a[0],0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,a[2],a[2]);gl.clear(gl.DEPTH_BUFFER_BIT);depth(a[1]);});gl.deleteFramebuffer(fs);
  stat.bake=Math.round(performance.now()-t0);}
function obj(pr,L,M){gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uM,false,M);L.forEach(o=>{if(!o.m)return;gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.m);});}
function ground(pr,M){gl.useProgram(pr.p);bind(pr.u.uA0,G.a0,0);gl.uniformMatrix4fv(pr.u.uM,false,M);gl.bindVertexArray(G.e);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,NX*2,NZ-1);}
function depth(M,ex){ground(G.O.dt,M);if(ex){const p=G.O.ds;gl.useProgram(p.p);bind(p.u.uA0,G.a0,0);gl.uniformMatrix4fv(p.u.uM,false,M);gl.bindVertexArray(G.e);[0,1,2].forEach(k=>{gl.uniform1i(p.u.uK,k);gl.drawArrays(gl.TRIANGLE_STRIP,0,(k?NZ:NX)*2);});}obj(G.O.d,G.me,M);}
function waves(){const N=128,a=new Uint8Array(N*N*4),H=new Float32Array(N*N),X=new Float32Array(N*N),Y=new Float32Array(N*N);sd=314;for(let k=0;k<30;k++){const m=1+Math.floor(Math.pow(R(),1.6)*13),th=R()*6.2832,kx=Math.round(m*Math.cos(th)),ky=Math.round(m*Math.sin(th));if(!kx&&!ky)continue;const q=Math.hypot(kx,ky),am=1/Math.pow(q,1.15),ph=R()*6.2832,f=6.2832/N;for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){const v=f*(kx*x+ky*y)+ph,c=Math.cos(v)*am;H[p]+=am*Math.sin(v);X[p]+=c*kx;Y[p]+=c*ky;}}
  let hm=0,sm=0;for(let p=0;p<N*N;p++){hm=Math.max(hm,Math.abs(H[p]));sm=Math.max(sm,Math.abs(X[p]),Math.abs(Y[p]));}for(let p=0;p<N*N;p++){a[p*4]=127.5+127*X[p]/sm;a[p*4+1]=127.5+127*Y[p]/sm;a[p*4+2]=127.5+127*H[p]/hm;a[p*4+3]=255;}
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t;}
let BLK=null;
function warm(){if(OFF)return;const go=()=>{const t=performance.now();while(row<NZ&&performance.now()-t<9)rows(Math.min(NZ,row+3));(window.requestIdleCallback||setTimeout)(row<NZ?go:prep);};(window.requestIdleCallback||setTimeout)(go);}
function prep(){if(BLK||dead||OFF)return BLK;const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;return BLK=make(cv);}
function attach(box){const b=prep();if(b){box.appendChild(b.cv);G.n=0;}return b;}
function make(cv){
  try{gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 없음');if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('그림판 형식을 못 씀');
    G={O:{},e:gl.createVertexArray(),n:0,qs:[]};const O=G.O;O.t=prog(V_T,F_T);O.s=prog(V_S,F_S);O.o=prog(V_O,F_O);O.b=prog(V_B,F_B);O.dt=prog(V_T,F_DT);O.ds=prog(V_S,F_DT);O.d=prog(V_O,F_D);O.cp=prog(V_Q,F_CP);O.x=prog(V_Q,F_X);O.w=prog(V_W,F_W);O.k=prog(V_K,F_K);
    G.w=waves();build();stat.lv=QS.has('lv')?+QS.get('lv'):0;G.q=gl.getExtension('EXT_disjoint_timer_query_webgl2');const e=gl.getError();if(e)throw Error('그리기 오류 '+e);
  }catch(e){stat.err=String(e.message||e);console.warn('BlockKit: '+stat.err);dead=true;gl=null;return null;}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;BLK=null;cv.remove();});
  return {cv,draw:(t,s)=>draw(cv,t,s)};}
function size(cv){const w=Math.round(1920*[1,.75,.55][stat.lv]),h=Math.round(w*9/16);if(G.sz===w)return;G.sz=w;cv.width=w;cv.height=h;(G.old||[]).forEach(f=>f());const S=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),rb=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,stat.lv>1?2:S,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);return r;};
  G.fm=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fm);const r1=rb(gl.RGBA8,gl.COLOR_ATTACHMENT0),r2=rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
  G.ts=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);G.fs=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,G.ts,0);
  G.ta=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,gl.LINEAR);G.fa=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fa);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,G.ta,0);
  G.td=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.td);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST));G.fd=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fd);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.td,0);gl.drawBuffers([gl.NONE]);
  const o=[G.ts,G.ta,G.td],fb=[G.fm,G.fs,G.fa,G.fd];G.old=[()=>{o.forEach(t=>gl.deleteTexture(t));fb.forEach(f=>gl.deleteFramebuffer(f));[r1,r2].forEach(r=>gl.deleteRenderbuffer(r));}];G.n=0;}
const JIT=[[0,0],[.25,-.38],[-.38,.12],[.12,.38],[-.12,-.25],[.44,.19],[-.31,-.44],[.38,-.06],[-.19,.31],[.06,-.12],[-.44,-.19],[.19,.06]],NJ=JIT.length;
function scene(k,j){const O=G.O,M=matrix(k,j[0]*1920/G.sz,j[1]*1920/G.sz),lit=p=>{gl.useProgram(p.p);const u=p.u;[[u.uS0,G.s0,4],[u.uS1,G.s1,5],[u.uW,G.w,6]].forEach(a=>bind(...a));gl.uniformMatrix4fv(u.uM0,false,G.m0);gl.uniformMatrix4fv(u.uM1,false,G.m1);gl.uniform3fv(u.uL,L3);gl.uniform3fv(u.uC,k.C);if(u.uJ)gl.uniform2fv(u.uJ,j);};
  gl.bindFramebuffer(gl.FRAMEBUFFER,G.fm);gl.viewport(0,0,G.sz,Math.round(G.sz*9/16));gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(O.b.p);gl.uniformMatrix4fv(O.b.u.uM,false,M);gl.uniform3fv(O.b.u.uC,k.C);gl.bindVertexArray(G.bx);[[0,true],[6,k.C[0]>0],[12,k.C[0]<W]].forEach(a=>{if(a[1])gl.drawArrays(gl.TRIANGLES,a[0],6);});
  lit(O.t);ground(O.t,M);lit(O.o);obj(O.o,G.me,M);obj(O.o,G.ex,M);lit(O.s);bind(O.s.u.uA0,G.a0,0);gl.uniformMatrix4fv(O.s.u.uM,false,M);gl.bindVertexArray(G.e);[0,1,2].forEach(i=>{gl.uniform1i(O.s.u.uK,i);gl.drawArrays(gl.TRIANGLE_STRIP,0,(i?NZ:NX)*2);});
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,G.fm);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,G.fs);const h=Math.round(G.sz*9/16);gl.blitFramebuffer(0,0,G.sz,h,0,0,G.sz,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,G.fm);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);}
let last=0,slow=0;
function draw(cv,t,s){if(dead||!gl)return false;const c0=performance.now();size(cv);const O=G.O,k=camera(s.cam),w=G.sz,h=Math.round(w*9/16),key=[...k.C,...k.f,k.x,k.y].map(v=>v.toFixed(3)).join();
  let qy=null;if(G.q){while(G.qs.length&&gl.getQueryParameter(G.qs[0],gl.QUERY_RESULT_AVAILABLE)){const q=G.qs.shift();if(!gl.getParameter(G.q.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);}if(G.qs.length<4){qy=gl.createQuery();gl.beginQuery(G.q.TIME_ELAPSED_EXT,qy);}}
  if(key!==G.key){G.key=key;G.n=0;}
  const M=matrix(k),all=STILL()||CAP;
  if(!G.n){gl.bindFramebuffer(gl.FRAMEBUFFER,G.fd);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);depth(M,true);}
  while(G.n<NJ){scene(k,JIT[G.n]);gl.bindFramebuffer(gl.FRAMEBUFFER,G.fa);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);const a=1/(G.n+1);gl.enable(gl.BLEND);gl.blendColor(a,a,a,a);gl.blendFunc(gl.CONSTANT_COLOR,gl.ONE_MINUS_CONSTANT_COLOR);gl.useProgram(O.cp.p);bind(O.cp.u.uT0,G.ts,0);gl.uniform1f(O.cp.u.uA,1);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);G.n++;if(!all)break;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(G.e);
  {const u=O.x.u;gl.useProgram(O.x.p);bind(u.uT0,G.ta,0);gl.uniform1f(u.uWh,s.bg==='white'?1:0);const p=proj(s.cam),a=p(W/2,TP,DP/2),b=p(W/2,BT,0),c=p(0,0,0),e=p(W,0,0);gl.uniform4f(u.uBx,(c[0]+e[0])/2,(a[1]+b[1])/2,(e[0]-c[0])/2,(b[1]-a[1])/2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  {const u=O.w.u;gl.useProgram(O.w.p);gl.uniformMatrix4fv(u.uM,false,M);bind(u.uH,G.h,0);bind(u.uW,G.w,1);bind(u.uD,G.td,2);gl.uniform3fv(u.uL,L3);gl.uniform3fv(u.uC,k.C);gl.uniform1f(u.uT,t);gl.uniform2f(u.uWH,w,h);[0,1,2].forEach(i=>{if(i===2&&k.C[0]<W)return;gl.uniform1i(u.uK,i);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);});}
  const sm=s.sm??1,qx=sm*(s.sf??1),qv=sm*(s.sv??1);if(qx+qv>.01){const u=O.k.u;gl.useProgram(O.k.p);gl.uniformMatrix4fv(u.uM,false,M);bind(u.uD,G.td,2);gl.uniform1f(u.uT,t);gl.uniform2f(u.uWH,w,h);gl.uniform2f(u.uQ,qx,qv);gl.uniform2f(u.uS,F/960,F/540);gl.uniform3fv(u.uE,[...KT.ch[0],...KT.ch[1],VC.x,VC.h*.93+20,10]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NS);}
  gl.disable(gl.BLEND);if(qy){gl.endQuery(G.q.TIME_ELAPSED_EXT);G.qs.push(qy);}
  if(!QS.has('lv')){const d=c0-last;last=c0;if(d>30&&d<400)slow+=d;else slow=Math.max(0,slow-d*2);if(slow>1500&&stat.lv<2){stat.lv++;slow=-1500;}}
  stat.cpu=performance.now()-c0;return true;}
/* ── 자리표 ── */
const fy=hAt(FC.x,FC.z)-1,P={tree:[HT.x,hAt(HT.x,HT.z),HT.z,HT.h],deer:[DR.x,hAt(DR.x,DR.z),DR.z,DR.s],factory:[FC.x,fy,FC.z],stack:[FC.x+45,fy+FC.H,FC.z+58],vent:[VC.x,VC.h*.955+20,0],magma:[VC.x,-278,0],coal:[236,-226,0],coral:[1006,hAt(1006,40),40],lime:[1180,hAt(1180,0)-48,0],coast};
return {attach,warm,proj,hAt,P,stat,W,DP,TP,BT,get off(){return OFF||dead;}};
})();
