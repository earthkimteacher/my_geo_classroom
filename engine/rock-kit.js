/* ═══ rock-kit.js — 땅을 떼어 낸 입체 암석 토막을 그래픽 카드(WebGL2)로 그리는 도구 ═══
   라이브러리 없음. 전역 ROCK 하나. 그림판도 창에 하나(장마다 옮겨 붙임). 처음 쓴 수업: 통합과학1/III.1.2plates.html(4 · 7 · 8쪽)

   ■ 장면 둘
     'plate'  판의 기둥 · 단면: 산과 숲이 있는 대륙, 바다, 대륙 지각(지층) · 해양 지각 · 맨틀의 윗부분 · 연약권. 길이 단위 km, 해수면 y = 0
              지각 약 35 km · 약 5 km, 암석권(판) 약 100 km · 약 70 km는 실제 비율. 산의 높이만 과장(hs)
     'strata' 지층 토막 둘(왼쪽: 끊어지는 단층과 화산 / 오른쪽: 휘어지는 습곡). 길이 단위 = 무대 px 안팎
   ■ 쓰는 법   const G=ROCK.attach(상자);  if(!G) 고정 그림을 그대로 둠(인쇄 · 미리보기 · WebGL2 없음)
              G.draw({sc:'plate',C:ROCK.cam({at:[x,y,z],yaw,pitch,d,f,cx,cy}),U:{셰이더 값},t,cap:겹치는 장 수(빨리 움직이면 2, 천천히 움직이면 5, 멈춰 있으면 14)})
              멈춰 있으면 여러 장을 겹쳐 가장자리를 매끈하게 한다(한 화면에 한 번만 그리므로 가볍다). fade:1 = 앞의 모습에서 부드럽게 넘어감
              한 화면에 토막 여럿: parts:[{C,U,land,land2,box:[왼쪽,위,오른쪽,아래 무대 px]}, …]
   ■ 카메라    ROCK.cam = 비스듬히 본 모습. ROCK.front({x0,y0,k,px,py,d}) = 앞면은 정면 그대로(두께를 자로 잴 수 있음)이고 위 · 옆면이 함께 보이는 모습
   ■ 자리      C.pj([x,y,z]) → [무대 x, 무대 y, 깊이, 길이 1이 몇 px]     x 오른쪽 · y 위 · z 화면 속
   ■ 확인      ROCK.stat = {gpu 한 화면의 ms, bake, lv 화질 0~2, err}. 주소에 ?lv=0(화질 고정) · ?nogl=1(고정 그림)
   모식인 것(각주에 밝힐 것): 산의 높이, 지층의 수와 두께, 암석의 색(재질을 구별하려고 정함) */
window.ROCK=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),CAP=QS.get('cap')==='1',OFF=!CAP&&(['nogl','thumb','print'].some(k=>QS.get(k)==='1')||QS.get('gl')==='0'),stat={gpu:0,bake:0,cpu:0,lv:QS.has('lv')?+QS.get('lv'):0,err:''};
const D2=Math.PI/180,cl=(v,a,b)=>v<a?a:v>b?b:v,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
/* ── 카메라: 오른쪽(+yaw)과 위(+pitch)에서 봄 ── */
function camR(P,X,Y,F,f,cx,cy){return {P,X,Y,F,f,cx,cy,pj:p=>{const v=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],z=dot(v,F);return [cx+f*dot(v,X)/z,cy-f*dot(v,Y)/z,z,f/z];}};}
function cam(o){const y=(o.yaw||0)*D2,p=(o.pitch||0)*D2,at=o.at||[0,0,0],e=[Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)],P=at.map((v,i)=>v+e[i]*o.d),F=e.map(v=>-v),X=nrm([F[2],0,-F[0]]),Y=nrm([-F[0]*F[1],1-F[1]*F[1],-F[2]*F[1]]);return camR(P,X,Y,F,o.f||2000,o.cx??960,o.cy??540);}

/* 앞면(z = 0)의 (0,0)이 무대 (x0,y0)에, 길이 1이 k px. (px,py) = 뒤로 갈수록 모이는 점, d = 눈까지의 거리 */
function front(o){const {x0,y0,k=1,px,py,d}=o;return camR([(px-x0)/k,(y0-py)/k,-d],[1,0,0],[0,1,0],[0,0,1],k*d,px,py);}

const H0=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
const float PI=3.14159265,TAU=6.2831853;
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
`;
const VQ=H0+`void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);gl_Position=vec4(p*2.-1.,0.,1.);}`;
/* 이어 붙는 3D 잡음: r 뭉게 · g 낱알 · b 산줄기 · a 잔 무늬 */
const F_N=H0+`uniform float uZ;out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 gh(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(17,59,101)*uint(n)))/2147483648.-1.;}
float gn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i),u=f*f*f*(f*(f*6.-15.)+10.);float r=0.;for(int k=0;k<8;k++){ivec3 e=ivec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-u,u,vec3(e));r+=w.x*w.y*w.z*dot(gh(i+e,n),f-vec3(e));}return r;}
float wn(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=p-vec3(i);float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 e=ivec3(x,y,z);vec3 q=vec3(e)+gh(i+e,n)*.5+.5-f;d=min(d,dot(q,q));}return 1.-sqrt(d);}
void main(){vec3 p=vec3(gl_FragCoord.xy/64.,uZ);float a=0.,b=0.,w=.5;int n=4;for(int k=0;k<4;k++){float g=gn(p,n);a+=w*g;b+=w*(1.-min(1.,abs(gn(p+.37,n))*2.6));n*=2;w*=.5;}
float c=wn(p,5)*.6+wn(p,11)*.27+wn(p,21)*.13,d=gn(p+.61,14)*.55+gn(p+.23,28)*.35;o=vec4(a*.95+.5,c,b,d*.9+.5);}`;
/* 땅의 모양에 쓰는 잡음(기울기까지) */
const NOI=`uniform sampler3D uN;
vec3 nd(vec2 p){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f-1.)*(f-1.);float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),d=h21(i+vec2(1,1)),k1=b-a,k2=c-a,k4=a-b-c+d;return vec3(a+k1*u.x+k2*u.y+k4*u.x*u.y,du*(vec2(k1,k2)+k4*u.yx));}
float fb(vec2 p,int n){float s=0.,a=.5,t=0.;for(int i=0;i<n;i++){s+=a*nd(p).x;t+=a;p=mat2(.8,.6,-.6,.8)*p*2.03+vec2(5.1,17.3);a*=.5;}return s/t;}
/* 물에 깎인 산줄기: 가파른 곳은 잔 무늬를 줄임 */
float ero(vec2 p,int m){float s=0.,a=1.,t=0.;vec2 d=vec2(0.);for(int i=0;i<m;i++){vec3 n=nd(p);float r=1.-abs(2.*n.x-1.),g=n.x>.5?-2.:2.;d+=n.yz*g*a*.55;s+=a*r/(1.+.9*dot(d,d));t+=a;p=mat2(.8,.6,-.6,.8)*p*2.+vec2(11.9,31.7);a*=.48;}return s/t;}
`;
/* 높이 그림 → 기울기 · 햇빛이 가리는지 · 하늘이 보이는 정도 */
const F_GR=H0+`uniform sampler2D uH;uniform vec2 uS;uniform vec4 uTx;uniform float uHs;uniform vec3 uL;out vec4 o;
float H(vec2 v){return max(texture(uH,v).r,0.)*uHs;}
void main(){vec2 v=gl_FragCoord.xy/uS,e=1./uS,k=vec2(uTx.y,uTx.w);float h=H(v),gx=(H(v+vec2(e.x,0.))-H(v-vec2(e.x,0.)))/(2.*e.x*k.x),gz=(H(v+vec2(0.,e.y))-H(v-vec2(0.,e.y)))/(2.*e.y*k.y);
float sh=1.,cs=k.x*e.x;for(int i=1;i<=56;i++){float t=cs*float(i)*(1.+float(i)*.035);vec2 q=v+vec2(uL.x,uL.z)*t/k;float a=H(q)-(h+t*uL.y);sh=min(sh,1.-clamp(a/(.018*t+cs*.5)+.35,0.,1.));}
float oc=0.;for(int i=0;i<24;i++){float a=float(i)*2.39996,r=cs*2.2*sqrt(float(i)+.6)*(1.+float(i)*.09);oc+=clamp((H(v+vec2(cos(a),sin(a))*r/k)-h)/r,-.2,1.3);}
o=vec4(gx,gz,sh,clamp(1.-oc/24.*1.25,.25,1.08));}`;
/* ── 그림 셰이더의 머리 ── */
const CM=H0+`uniform vec3 uP,uX,uY,uF,uL;uniform vec4 uC;uniform vec2 uWH,uJ;uniform float uT;uniform sampler3D uN;uniform sampler2D uH,uG;out vec4 o;
#define FPX uC.z
vec2 stg(){return vec2(gl_FragCoord.x+uJ.x,uWH.y-gl_FragCoord.y+uJ.y)/uC.w;}
vec3 ray(){vec2 q=(stg()-uC.xy)/uC.z;vec3 d=normalize(uF+uX*q.x-uY*q.y);return mix(d,vec3(1e-5),lessThan(abs(d),vec3(1e-6)));}
vec4 N(vec3 p){return texture(uN,p);}
/* 깨진 면의 울퉁불퉁함: 기울기(가로, 세로). px = 화면 한 점의 길이(이보다 잔 무늬는 뺌) */
vec2 bmp(vec2 p,float px){vec2 g=vec2(0.);float a=1.,f=1./34.;mat2 R=mat2(1.,0.,0.,1.);const mat2 M=mat2(.8,.6,-.6,.8);for(int i=0;i<7;i++){vec2 q=R*p*f+vec2(float(i)*17.3,float(i)*5.9),k=floor(q),r=q-k,u=r*r*r*(r*(r*6.-15.)+10.),du=30.*r*r*(r-1.)*(r-1.);float A=h21(k),B=h21(k+vec2(1,0)),C=h21(k+vec2(0,1)),D=h21(k+vec2(1,1));
 vec2 d=du*(vec2(B-A,C-A)+(A-B-C+D)*u.yx);g+=transpose(R)*d*a*f*34.*(1.-ss(.22,.5,f*px));R=M*R;a*=.50;f*=2.07;}return g/34.;}
vec3 cell(vec2 p){vec2 g=floor(p),f=p-g;float a=9.,b=9.;vec2 id=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 e=vec2(i,j),c=e+.12+.76*h22(g+e)-f;float d=dot(c,c);if(d<a){b=a;a=d;id=g+e;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),h21(id+5.),sqrt(a));}
/* 들쭉날쭉한 겉면: 재질의 높낮이를 화면에서 재어 빛의 세기를 조금 바꿈 */
`;

/* ═══ 'plate' ═══ */
const F_PH=H0+NOI+`uniform vec2 uS;uniform vec4 uTx;out vec4 o;
void main(){vec2 p=uTx.xz+gl_FragCoord.xy/uS*uTx.yw;float co=8.*sin(p.y/29.+.5)+3.5*sin(p.y/11.+2.)+7.*(fb(p.yy/9.+vec2(0.,p.x/60.),3)-.5),X=p.x-co,c=-X,h;
if(c<0.)h=-4.3*pow(ss(0.,34.,X),.75)+.25*(fb(p/7.,3)-.5)*ss(2.,20.,X);
else{h=.5*ss(0.,3.,c)+2.2*ss(2.,46.,c)+7.*max(0.,fb(p/26.+4.,4)-.40)*ss(8.,40.,c);
 float w=9.*(fb(vec2(p.y/44.,3.7),2)-.5),m=exp(-pow((p.x+102.+w)/30.,2.))+.55*exp(-pow((p.x+158.+w*1.5)/34.,2.))+.22*exp(-pow((p.x+66.+w)/22.,2.)),e=ero(p/vec2(52.,60.)+vec2(3.1,7.7),8),al=.74+.55*fb(vec2(p.y/30.+9.,1.3),2);
 h+=m*al*(7.+40.*e*e+3.*(fb(p/5.,3)-.5));}
o=vec4(h,0.,0.,1.);}`;
const F_P=CM+`uniform vec4 uBx,uPl,uMk,uTx;uniform float uFl,uSc;   /* uSc: 무늬의 크기(1 = 기둥, 가까이 볼 때 작게) */
vec2 uvT(vec2 p){return (p-uTx.xz)/uTx.yw;}
float Hr(vec2 p){return texture(uH,uvT(p-vec2(uPl.y,0.))).r;}
float Ht(vec2 p){return max(Hr(p),0.)*uPl.z;}
float lb(float X){return mix(101.,74.3,ss(-42.,34.,X));}
float cb(float X){return mix(35.+10.*exp(-pow((X+100.)/32.,2.)),9.3,ss(-34.,12.,X));}
/* 연약권: 단단해 보이는 알갱이 바탕 + 알갱이 사이의 밝은 막(일부 녹은 부분). 고체인 채로 천천히 흐른다 */
vec2 aT(vec3 q){q/=uSc;float s=q.x+q.z*.93;vec4 n=N(vec3(s/150.,q.y/74.,q.z/150.));vec2 w=(n.ra-.5)*vec2(1.6,1.2);vec2 u=vec2(s/17.,q.y/8.5)+w;vec3 c=cell(u),e=cell(u*2.3+7.);vec4 b=N(vec3(s/64.+w.x*.2,q.y/21.+w.y*.3,q.z/70.));
 return vec2(.82+.22*n.r+.15*(b.r-.5)*2.+.13*(c.y-.5)+.06*(e.y-.5)+.09*ss(.0,.5,c.x)-.045,(1.-ss(.012,.075,c.x))*ss(.47,.62,N(vec3(s/70.+.3,q.y/46.,.7)).r));}
vec3 asth(vec3 q,float X){float k=clamp((-q.y-lb(X))/(400.-lb(X)),0.,1.),v=mix(uMk.y*sin(PI*min(k*1.03,1.)),pow(1.-k,1.25),uMk.z)*uFl,P=8.,a=fract(uT/P),b=fract(uT/P+.5);
 vec2 m=mix(aT(q-vec3(v*(a-.5)*P,0.,0.)),aT(q+vec3(61.-v*(b-.5)*P,33.,0.)),abs(2.*a-1.));
 vec3 c=mix(vec3(.930,.605,.405),vec3(.700,.325,.205),pow(k,.75))*m.x*1.06;return c+vec3(.42,.30,.12)*m.y*(1.-.72*k);}
/* 맨틀의 윗부분: 모래색의 단단한 암석, 굵은 금 */
vec3 mant(vec3 q,float u,float px){q/=uSc;px/=uSc;float s=q.x+q.z*.93;vec4 n=N(vec3(s/88.,q.y/70.,q.z/90.));vec2 w=(n.ra-.5)*vec2(1.3,1.);vec3 c=cell(vec2(s/24.,q.y/17.)+w),g=cell(vec2(s/5.2,q.y/4.4)+w*3.),k=cell(vec2(s/2.1,q.y/1.8)+w*5.);
 vec3 m=mix(vec3(.925,.840,.665),vec3(.850,.720,.525),u);m*=.905+.17*n.r;m*=.95+.10*c.y;m=mix(m,m*vec3(.95,.95,.90),step(.74,g.y));m*=.90+.20*g.y;m*=mix(1.,.93+.14*k.y,ss(1.,.4,px));m*=1.-.34*(1.-ss(.0,.030+px*.016,c.x))*ss(.42,.60,n.b);m*=.955;return mix(vec3(dot(m,vec3(.34,.5,.16))),m,.90);}
/* 대륙 지각: 휘어진 지층 */
vec3 crust(vec3 q,float X,float f,float px,out float ln){float s=q.x+q.z*.93;vec4 n=N(vec3(s/120.,q.y/60.,q.z/120.));float en=exp(-pow((X+100.)/46.,2.));
 float w=f+(.085*en*sin(X*.145+1.4*sin(X*.047+1.)+f*1.6)+.10*(n.r-.5)+.035*(N(vec3(s/33.,q.y/25.,.4)).r-.5))*ss(-.02,.20,f)*ss(1.05,.75,f),l=w*4.7+.42*sin(w*8.3+1.),i=floor(l),g=l-i;
 vec3 a=mix(vec3(.620,.470,.350),vec3(.835,.705,.560),h1(i*3.7+2.));a=mix(a,vec3(.720,.560,.455),h1(i+9.)*.45);a*=.93+.14*N(vec3(s/75.,l*.55,q.z/75.)).r;
 vec4 d=N(vec3(s/21.,q.y/19.,q.z/21.));a*=.88+.22*d.r;a*=.95+.13*(d.a-.5)*2.*ss(1.4,.4,px);
 vec3 c=cell(vec2(s/15.,l*1.15)+(n.gb-.5));a*=1.-.17*(1.-ss(0.,.07,c.x))*step(.35,h1(i+3.));
 float e=min(g,1.-g),wd=.018+px*.085;ln=(1.-ss(wd*.3,wd*1.6,e))*(.25+.75*h1(i+(g>.5?1.:0.)+4.))*ss(.25,.55,n.b+.1);a*=1.-.46*ln;a*=1.+.07*ss(.35,.06,g)-.07*ss(.65,.95,g);return a;}
vec3 ocean(vec3 q,float px){q/=uSc;px/=uSc;float s=q.x+q.z*.93;vec4 n=N(vec3(s/30.,q.y/14.,q.z/30.));vec3 c=cell(vec2(s/2.6,q.y/6.+n.r));vec3 a=mix(vec3(.225,.270,.315),vec3(.345,.400,.450),n.r*.7+c.y*.3);return a*(.92+.16*n.a)*(1.-.22*(1.-ss(0.,.10,c.x))*ss(1.6,.6,px));}
void main(){vec3 ro=uP,rd=ray(),iv=1./rd,lo=vec3(uBx.x,uBx.w,0.),hi=vec3(uBx.y,uPl.w+uPl.x,uBx.z),a=(lo-ro)*iv,b=(hi-ro)*iv,mn=min(a,b),mx=max(a,b);float L=uPl.x,t0=max(max(mn.x,mn.y),mn.z),t1=min(min(mx.x,mx.y),mx.z);
 o=vec4(0.);if(t1<=t0||t1<0.)return;vec3 p=ro+rd*t0,n=t0==mn.z?vec3(0.,0.,-1.):t0==mn.x?vec3(-sign(rd.x),0.,0.):vec3(0.,1.,0.);
 float X=p.x-uPl.y,h=Ht(p.xz)+L,l=-lb(X),t=t0,px;int k=0;
 if(n.y<.5&&p.y<=h){if(p.y>=l+L)k=1;else if(p.y<=l)k=2;else{for(int i=0;i<90;i++){p=ro+rd*t;float f=p.y+lb(p.x-uPl.y);if(f<.06){k=5;break;}t+=max(.35,f*1.15);if(t>t1)break;}}}
 else{float pt=t0;bool hit=false;for(int i=0;i<110;i++){p=ro+rd*t;float f=p.y-Ht(p.xz)-L;if(f<0.){hit=true;break;}pt=t;t+=max(.42,f*.5);if(t>t1)break;}
  if(hit){float a0=pt,b0=t;for(int i=0;i<6;i++){float m=.5*(a0+b0);p=ro+rd*m;if(p.y-Ht(p.xz)-L<0.)b0=m;else a0=m;}t=b0;p=ro+rd*t;k=Hr(p.xz)>0.?3:4;}}
 if(k==0)return;px=t/FPX;X=p.x-uPl.y;float wt=0.;vec3 c=vec3(.5),q=vec3(X,p.y-(k==1?L:0.),p.z);float side=n.x>.5?1.:0.;
 if(k==1){float hr=Hr(p.xz),tp=hr>0.?hr*uPl.z:hr,m=cb(X),y=q.y,ln=0.;
  if(y>tp){wt=1.;float d=-y;c=mix(vec3(.235,.560,.660),vec3(.070,.270,.430),ss(0.,4.6,d));c*=.95+.10*N(vec3((X+p.z)/40.,y/9.,.2)).r;}
  else if(y>-m){float f=(tp-y)/(tp+m),oc=ss(-1.,1.,(X-6.+y*.55-.8*(N(vec3(X/20.,y/20.,.1)).r-.5))/max(px,.35));c=crust(q,X,f,px,ln);c=mix(c,ocean(q,px),oc);
   float g=tp-y;if(hr>0.){float gr=ss(1.7*uPl.z+px,.4*uPl.z,g);c=mix(c,vec3(.30,.36,.17),gr*ss(40.,22.,tp));c=mix(c,vec3(.86,.89,.92),ss(2.6,.8,g)*ss(44.,54.,tp));}
   c*=1.-.45*(1.-ss(.3+px*.5,.8+px*1.1,y+m));}
  else{float u=(-y-m)/(lb(X)-m);c=mant(q,u,px);c*=1.-.40*(1.-ss(.3+px*.5,.9+px*1.1,-m-y));c*=1.-.45*(1.-ss(.3+px*.4,1.+px*1.1,y+lb(X)));c=mix(c,c*vec3(1.05,.93,.82),ss(.55,1.,u)*.7);}
  c=mix(c,c*.40,uMk.x*ss(-.5,.5,(-m-y)/max(px,.3)));}
 else if(k==2){c=asth(q,X);c*=1.-.30*exp(-max(0.,-q.y-lb(X)-L*.0)/5.)*(1.-ss(0.,4.,L));c=mix(c,c*.40,uMk.x);}
 if(k<3){/* 겉면의 들쭉날쭉함 */
  vec2 bq=vec2(q.x+q.z*.93,q.y)/uSc,bg=bmp(k==2?bq*vec2(.5,1.):bq,px/uSc);c*=1.+(1.-wt)*clamp((bg.x*1.1-bg.y*1.4)*(k==2?1.5:2.9),-.27,.27);
  c*=side>.5?.60:1.;c*=k==1?mix(1.,.93,ss(0.,60.,-q.y)):1.;}
 else if(k==3){vec4 g=texture(uG,uvT(vec2(X,p.z)));vec3 nr=normalize(vec3(-g.x,1.,-g.y));float hh=Hr(p.xz),sl=1.-nr.y,n1=N(vec3(X,0.,p.z)/70.).r,n2=N(vec3(X,3.,p.z)/22.).r,n3=N(vec3(X,p.y*.7,p.z)/8.).a;
  vec3 fo=mix(vec3(.130,.235,.095),vec3(.215,.330,.130),n2)*(.70+.62*n3),me=mix(vec3(.420,.510,.235),vec3(.560,.600,.310),n1);float fm=ss(.40,.52,n1*.55+n2*.45+.05*ss(3.,14.,hh));c=mix(me*(.86+.28*n3),fo,fm);
  float rk=ss(.24,.50,sl+(n2-.5)*.45+ss(16.,34.,hh)*.42);vec3 ro2=mix(vec3(.395,.345,.300),vec3(.590,.530,.465),N(vec3(X/40.,p.y/11.,p.z/40.)).r)*(.80+.40*n3);c=mix(c,ro2,rk);
  float sn=ss(33.,43.,hh+(n2-.5)*16.-sl*13.);c=mix(c,vec3(.93,.955,.985),sn);
  c=mix(vec3(.800,.735,.560),c,ss(.35,1.25,hh+(n3-.5)*.5));
  float d=max(dot(nr,uL),0.);c*=vec3(.52,.56,.64)*g.a*(.75+.25*nr.y)*.86+vec3(1.02,.965,.86)*d*.98*mix(.10,1.,g.b);}
 else if(k==4){float d=-Hr(p.xz),w=N(vec3(X/17.+uT*.004,uT*.012,p.z/9.)).a-.5,w2=N(vec3(X/41.,uT*.008,p.z/23.)).r-.5;c=mix(vec3(.250,.600,.640),vec3(.060,.300,.470),ss(.05,2.3,d));c=mix(c,vec3(.022,.150,.300),ss(2.,4.4,d));c*=1.+.40*w+.25*w2;
  vec3 r=reflect(rd,normalize(vec3(w*.35,1.,w2*.35)));c+=vec3(.30,.40,.48)*pow(1.-max(-rd.y,0.),3.)*.55;c+=vec3(1.,.95,.85)*pow(max(dot(r,uL),0.),60.)*.7;float fo=ss(.34,.02,d+(N(vec3(X/6.,uT*.03,p.z/6.)).r-.5)*.35);c=mix(c,vec3(.88,.94,.95),fo*.75);c*=mix(.72,1.,texture(uG,uvT(vec2(X,p.z))).b);}
 else{float f=min(p.z/uBx.z,1.);vec3 q2=vec3(X,p.y*.3,p.z);vec4 n1=N(q2/60.);c=vec3(.985,.735,.520)*(.80+.34*n1.r+.12*(N(q2/17.).a-.5));c*=mix(1.02,.60,ss(0.,.75,f));}
 if(uMk.w>.5)c=mix(c,vec3(1.),.05);
 o=vec4(clamp(c,0.,1.),1.);}`;

/* ═══ 'strata' ═══ */
/*STRATA<*/
const F_SL=H0+NOI+`uniform vec2 uS;uniform vec4 uTx;out vec4 o;
float hc(float r){return 158.*pow(max(0.,1.-r/210.),2.15);}   /* 화산: 아래는 완만하고 위로 갈수록 가파름 */
void main(){vec2 p=uTx.xz+gl_FragCoord.xy/uS*uTx.yw;float h=3.+5.*(fb(p/150.,3)-.4)+3.*fb(p/34.+7.,3);
vec2 q=p-vec2(600.,0.);float r=length(q),a=atan(q.y,q.x),g=.5+.5*sin(a*11.+3.*fb(vec2(a*2.+9.,r/60.),3)+r*.012),c=hc(r+5.*(fb(p/26.,3)-.5));
c-=ss(18.,60.,r)*ss(215.,120.,r)*g*g*9.*(.5+fb(p/18.,2));c-=17.*ss(19.,6.,r);h=max(h,0.)*ss(150.,215.,r)+c+2.5*(fb(p/9.,3)-.5)*ss(12.,40.,r);o=vec4(h,0.,0.,1.);}`;
const F_SP=H0+NOI+`uniform vec2 uS;uniform vec4 uTx;out vec4 o;void main(){vec2 p=uTx.xz+gl_FragCoord.xy/uS*uTx.yw+vec2(900.,0.);o=vec4(max(0.,3.+5.*(fb(p/150.,3)-.4)+3.*fb(p/34.+7.,3)),0.,0.,1.);}`;
/* 깎인 산맥(습곡 뒤): 가로는 휘기 전의 자리 */
const F_SM=H0+NOI+`uniform vec2 uS;uniform vec4 uTx;out vec4 o;
void main(){vec2 p=uTx.xz+gl_FragCoord.xy/uS*uTx.yw;float w=.5+.5*sin((p.x*1.37+p.y*.34)*.0279+.55),e=ero(vec2(p.x/74.,p.y/98.)+vec2(5.3,2.2),8),al=.72+.6*fb(vec2(p.y/90.+3.,p.x/300.),2);
o=vec4(24.+al*mix(.42,1.,w)*(20.+92.*e*e)+4.*(fb(p/12.,3)-.5),0.,0.,1.);}`;
const F_S=CM+`uniform vec4 uBx,uTx,uSd,uFa,uVo,uFo,uWv,uTx2;uniform float uHe,uLt,uTe;uniform sampler2D uH2,uG2;
/* uSd: (휨 0~1, 끊어짐 0~1, 어긋난 길이, 용암이 흘러내린 정도) · uFa: (단층의 x, 기운 정도, 휘는 너비, 진원의 깊이) · uVo: (화산의 x, 마그마방, 올라온 정도, 분출) · uFo: (습곡 0~1, 줄어든 비율, 폭, 두꺼워진 비율) · uWv: (진원에서 퍼진 거리, 진하기, 0, 0) */
const float B=230.;
vec2 uv1(vec2 p){return (p-uTx.xz)/uTx.yw;}vec2 uv2(vec2 p){return (p-uTx2.xz)/uTx2.yw;}
float H1(vec2 p){return texture(uH,uv1(p)).r;}float H2(vec2 p){return texture(uH2,uv2(p)).r;}
float fd(vec3 p){return (p.x-uFa.x-p.y*uFa.y-p.z*.10)/sqrt(1.+uFa.y*uFa.y);}
/* 지금 자리 → 변하기 전의 자리 */
float amt(vec3 p){float d=fd(p);return uSd.z*mix(uSd.x*(.5-atan(d/uFa.z)/PI),d<0.?1.:0.,uSd.y);}
float wave(vec2 q){float a=q.x*.0279+q.y*.0095+.55;return sin(a)+.22*sin(2.*a+.9)+.16*sin(.47*a+2.);}
vec3 und(vec3 p){if(uLt>.5)return p-vec3(uFa.y,1.,0.)/sqrt(1.+uFa.y*uFa.y)*amt(p);float x=p.x/(1.-uFo.y*uFo.x);return vec3(x,(p.y-uFo.x*uFo.z*wave(vec2(x,p.z))+B)/(1.+uFo.w*uFo.x)-B,p.z);}
float Zr(vec2 p){float x=p.x/(1.-uFo.y*uFo.x);return min(H2(p),-B+(H1(vec2(x,p.y))+B)*(1.+uFo.w*uFo.x)+uFo.x*uFo.z*wave(vec2(x,p.y)));}
float F(vec3 p){if(uLt>.5){vec3 u=und(p);return u.y-H1(u.xz);}return p.y-Zr(p.xz);}
/* 지층: v 깊이, s 가로 */
vec3 strat(vec3 u,float px,out float rough){float s=u.x+u.z*.93,v=-u.y;vec4 n=N(vec3(s/300.,.3,u.z/300.)),n2=N(vec3(s/70.,v/60.,u.z/70.)),n3=N(vec3(s/19.,v/17.,u.z/19.));v+=9.*(n.r-.5)+3.*(N(vec3(s/80.,.7,u.z/80.)).r-.5);
 float b[7];b[0]=9.;b[1]=50.;b[2]=76.;b[3]=118.;b[4]=152.;b[5]=174.;b[6]=212.;int i=0;float e=99.,tp=0.;for(int k=0;k<7;k++){e=min(e,abs(v-b[k]));if(v>b[k]){i=k+1;tp=b[k];}}float d=v-tp;rough=1.;vec3 c;
 float gr=(N(vec3(s/7.,v/7.,.5)).a-.5)*ss(1.6,.5,px);
 if(i==0)c=vec3(.250,.200,.130)*(.8+.5*n3.r);
 else if(i==1){float l=sin((d+4.*n2.r+s*.10*step(.5,fract(d/20.)))*1.15);c=mix(vec3(.735,.590,.400),vec3(.825,.690,.490),n2.r)*(1.+.05*l*ss(1.6,.7,px))*(1.+.30*gr);}
 else if(i==2){float l=N(vec3(s/160.,d/5.2,.2)).r;c=mix(vec3(.265,.235,.225),vec3(.400,.350,.320),ss(.35,.65,l));rough=.55;}
 else if(i==3){float q=d+3.*(n2.r-.5),r=q<11.?0.:q<27.?1.:2.,jx=s/58.+r*.37+.9*N(vec3(s/130.,r*.31,.4)).r+.06*sin(d*.35+r),jf=abs(fract(jx)-.5);c=mix(vec3(.800,.755,.640),vec3(.715,.670,.560),h1(r*3.+1.))*(.90+.20*n3.r);c*=1.-.20*ss(.5-.012-px*.007,.5,jf)*step(.45,h1(floor(jx+.5)+r*5.))-.26*ss(1.2+px,.3,min(abs(q-11.),abs(q-27.)));}
 else if(i==4){float l=sin((d+5.*n2.r)*.8);c=mix(vec3(.500,.275,.195),vec3(.620,.375,.265),n2.r*.7+.15*l)*(1.+.24*gr);}
 else if(i==5){float l=N(vec3(s/150.,d/4.6,.8)).r;c=mix(vec3(.325,.330,.335),vec3(.455,.450,.440),ss(.35,.65,l));rough=.55;}
 else if(i==6){vec3 k=cell(vec2(s/13.,v/10.)+n2.ra),k2=cell(vec2(s/5.5,v/4.6)+n2.gb);c=vec3(.520,.430,.325)*(.9+.2*k2.y);vec3 pb=mix(vec3(.690,.625,.540),vec3(.475,.385,.330),k.y);c=mix(c,pb,ss(.10,.24,k.x)*step(.30,k.y));c*=1.-.25*(1.-ss(0.,.12,k.x));}
 else {c=mix(vec3(.300,.250,.235),vec3(.390,.330,.300),n2.r)*(.9+.2*n3.r);vec3 k=cell(vec2(s/34.,v/26.)+n2.ra);c*=1.-.35*(1.-ss(0.,.05,k.x));}
 c*=.86+.26*n2.r;c*=1.-.42*ss(1.6+px,.2,e);return c;}
vec3 hot(float k){return mix(mix(vec3(.42,.035,.01),vec3(1.,.24,.03),ss(0.,.55,k)),vec3(1.,.80,.34),ss(.5,1.,k));}
/* 화산재 기둥: 진하기와 밝기 */
vec4 plume(vec2 w){float h=w.y-138.,te=uTe;if(h<-6.||uVo.w<=0.)return vec4(0.);float Hp=300.*(1.-exp(-te/2.1)),c=uVo.x+.00052*h*h,R=9.+.225*h+22.*ss(60.,240.,h),d=length(vec2((w.x-c)/R,max(0.,h-(Hp-R))/R));if(d>1.75)return vec4(0.);
 float z=26.+.20*h;vec2 q=vec2((w.x-c)/z,log(1.+h/90.)*4.4);vec3 P=vec3(q.x*.24,q.y*.24-te*.062,te*.012+.2);
 #define PF(Q) (N(Q).g*.60+N((Q)*2.17+.31).g*.34+N((Q)*4.6+.7).g*.17+N((Q)*9.1+.1).g*.08)
 float n=PF(P),m=PF(P+vec3(-.034,.040,0.)),D=ss(1.06,.80,d+(.62-n)*1.35);if(D<=0.)return vec4(0.);
 float sh=clamp(.36+(n-m)*3.1-(w.x-c)/R*.28+(n-.62)*1.5,0.,1.);vec3 a=mix(vec3(.155,.140,.145),vec3(.800,.745,.700),sh);a=mix(a,hot(.35+.8*n)*1.05,exp(-max(h,0.)/26.)*.95);a+=vec3(.55,.16,.03)*exp(-max(h,0.)/60.)*ss(.45,.75,n)*.6;
 return vec4(a,D*uVo.w*ss(-6.,3.,h));}
void main(){vec3 ro=uP,rd=ray(),iv=1./rd,lo=vec3(uBx.x,uBx.w,0.),hi=vec3(uBx.y,185.,uBx.z),a=(lo-ro)*iv,b=(hi-ro)*iv,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),mn.z),t1=min(min(mx.x,mx.y),mx.z);
 vec4 O=vec4(0.);vec3 fp=ro+rd*(-ro.z/rd.z);   /* 앞면(z = 0)에서의 자리 */
 if(t1>t0&&t1>0.){vec3 p=ro+rd*t0,n=t0==mn.z?vec3(0.,0.,-1.):t0==mn.x?vec3(-sign(rd.x),0.,0.):vec3(0.,1.,0.);float t=t0,px=1./(uC.z/t0);int k=0;
  if(n.y<.5&&F(p)<0.)k=1;else{float pt=t0;bool hit=false;for(int i=0;i<120;i++){p=ro+rd*t;float f=F(p);if(f<0.){hit=true;break;}pt=t;t+=max(.7,f*.5);if(t>t1)break;}
   if(hit){float a0=pt,b0=t;for(int i=0;i<6;i++){float m=.5*(a0+b0);if(F(ro+rd*m)<0.)b0=m;else a0=m;}t=b0;p=ro+rd*t;k=2;}}
  if(k>0){vec3 u=und(p),c;px=t/FPX;float side=abs(n.x)>.5?1.:0.;
   if(k==1){float rg;c=strat(u,px,rg);float hs=uLt>.5?H1(u.xz):0.,dv=0.;
    if(uLt>.5){/* 화산의 속: 비탈과 나란히 쌓인 용암과 화산재 */
     float r=abs(u.x-uVo.x),cy=hs-u.y,kc=ss(208.,190.,r)*ss(-9.,2.,u.y-3.);if(kc>0.&&side<.5){float w=N(vec3(u.x/90.,u.y/60.,.35)).r,l=(cy+11.*(w-.5)+4.*(N(vec3(u.x/28.,u.y/28.,.8)).r-.5))/10.5+.5*sin(cy*.13+2.),i=floor(l),g=fract(l);vec3 v=mix(vec3(.255,.215,.205),vec3(.390,.330,.300),h1(i*5.1+1.));v=mix(v,vec3(.400,.265,.215),step(.80,h1(i+3.7))*.7);v*=.88+.26*N(vec3(u.x/16.,u.y/16.,.6)).r;v*=1.-.28*ss(.10+px*.05,.0,min(g,1.-g))*ss(.3,.6,w+.1);c=mix(c,v,kc);rg=1.;}
     /* 마그마방 · 화도 */
     vec2 m=vec2(u.x-uVo.x,u.y);float wb=N(vec3(u.x/70.,u.y/70.,uT*.006)).r-.5,ch=length(vec2(m.x/112.,(m.y+196.)/34.))-1.+wb*.55,ax=m.x-7.*sin(m.y/31.+.6)*ss(140.,60.,m.y+60.),pw=5.2+5.*ss(-150.,-172.,m.y)+3.5*ss(112.,142.,m.y)+1.6*(N(vec3(.2,u.y/24.,.5)).r-.5)*4.,yt=mix(-170.,152.,uVo.z),pp=max(abs(ax)-pw,m.y-yt-5.*(1.-ax*ax/60.)),q=min(ch*30.+(1.-uVo.y)*60.,uVo.z>0.?pp:99.);
     if(side<.5){float on=max(uVo.y,uVo.z);c=mix(c,c*.35,ss(4.5,1.2,q)*on*.7);c+=vec3(.75,.16,.03)*exp(-max(q,0.)/11.)*.55*on*ss(0.,1.,q);
      if(q<1.2){float fl=N(vec3(u.x/46.,u.y/46.-uT*(uVo.z>0.?.12:.02),.3)).r,k1=clamp(.50+.22*ss(0.,-14.,q)+(fl-.5)*.85,0.,1.);c=mix(c,hot(k1),ss(1.2,-.4,q)*on);rg=0.;}
      /* 화구에서 비탈로 흘러내린 용암의 단면 */
      float lv=ss(5.,2.5,cy)*step(0.,cy)*step(14.,r)*ss(uSd.w*(u.x<uVo.x?118.:74.)+1.,uSd.w*(u.x<uVo.x?110.:66.),r)*step(.02,uVo.w);c=mix(c,hot(.50+.25*N(vec3(u.x/22.-uT*.1,.2,.4)).r),lv);if(lv>.5)rg=0.;}
     /* 단층 */
     float d=fd(p),cr=ss(1.5+px,.4,abs(d));c*=1.-cr*mix(.45,.80,uSd.y);float br=exp(-abs(d)/10.)*ss(40.,-40.,p.y-30.);c+=vec3(.58,.32,1.)*br*(uSd.x*(1.-uSd.y)*.30+uWv.y*.55*exp(-uWv.x/260.));dv=1.;
     /* 땅의 흔들림이 퍼져 나감 */
     vec2 fc=vec2(uFa.x-uFa.w*uFa.y,-uFa.w);float R=length(p.xy-fc);for(int j=0;j<3;j++){float rr=uWv.x-float(j)*58.;if(rr>0.)c=mix(c,vec3(.80,.62,1.),.72*uWv.y*exp(-pow((R-rr)/7.,2.))*exp(-rr/620.));}}
    vec2 g=bmp(vec2(u.x+u.z*.93,u.y)*.8,px*.8);c*=1.+clamp((g.x*1.1-g.y*1.4)*2.3,-.24,.24)*rg;c*=side>.5?(uLt>.5?.58:.86):1.;
    float top=uLt>.5?-F(p):Zr(p.xz)-p.y;c=mix(c,vec3(.21,.29,.12),ss(7.,3.,top)*ss(70.,40.,p.y)*(1.-ss(.0,.5,uVo.w)*0.)*(uLt>.5?ss(190.,205.,abs(u.x-uVo.x)):1.));c*=1.-.22*ss(-60.,-B,p.y);
    /* 지구 내부 에너지: 아래에서 올라오는 열 */
    if(uHe>0.){float v=clamp((p.y+B)/B,0.,1.3),w=N(vec3((p.x+p.z)/420.,p.y/420.-uT*.02,.15)).r-.5,bd=.5+.5*sin((v*1.55-uT*.16+w*.5)*TAU),hh=ss(1.02+w*.35,-.10,v)*ss(0.,.45,uHe*1.55-v)*(.80+.28*bd);c=mix(c,c*vec3(1.45,.86,.55)+vec3(.80,.270,.050)*hh*.62,clamp(hh,0.,1.)*uHe*.92);}}
   else{/* 땅의 겉면 */
    vec2 e=vec2(1.2,0.);float hx,hz,hh,sh,ao;vec2 q=u.xz;
    if(uLt>.5){vec4 g=texture(uG,uv1(q));hx=g.x;hz=g.y;sh=g.b;ao=g.a;hh=u.y;}
    else{float z0=Zr(p.xz);hx=(Zr(p.xz+e.xy)-z0)/e.x;hz=(Zr(p.xz+e.yx)-z0)/e.x;vec4 g=texture(uG2,uv2(p.xz));float er=ss(6.,0.,-B+(H1(q)+B)*(1.+uFo.w*uFo.x)+uFo.x*uFo.z*wave(q)-H2(p.xz))  ;er=1.-er;sh=mix(1.,g.b,er);ao=mix(1.,g.a,er);hh=p.y;}
    vec3 nr=normalize(vec3(-hx,1.,-hz));float sl=1.-nr.y,n1=N(vec3(q.x,0.,q.y)/170.).r,n2=N(vec3(q.x,9.,q.y)/52.).r,n3=N(vec3(q.x,p.y*.7,q.y)/17.).a,n4=N(vec3(q.x,p.y,q.y)/11.).g;
    vec3 fo=mix(vec3(.130,.215,.095),vec3(.215,.305,.135),n2)*(.62+.70*n4),me=mix(vec3(.275,.355,.165),vec3(.385,.430,.220),n1)*(.82+.36*n3);float dn=n1*.55+n2*.30+N(vec3(q.x,2.,q.y)/27.).r*.15;c=mix(me,fo,ss(.40,.55,dn+.30*(n4-.5)));
    float vr=uLt>.5?ss(208.,168.,length(q-vec2(uVo.x,0.))+30.*(n2-.5)):0.,rk=ss(.20,.42,sl+(n2-.5)*.4+ss(60.,105.,hh)*.4);vec3 rc=mix(vec3(.400,.345,.300),vec3(.600,.535,.465),N(vec3(p.x/60.,p.y/16.,p.z/60.)).r)*(.78+.42*n3);c=mix(c,rc,rk*(1.-vr));
    c=mix(c,ss(.96,.96,0.)+mix(vec3(.205,.170,.165),vec3(.400,.320,.285),n2*.6+n3*.4),vr*ss(12.,60.,hh+20.*(n3-.5)));
    if(uLt<.5)c=mix(c,vec3(.93,.955,.985),ss(88.,106.,hh+(n2-.5)*22.-sl*22.)*ss(.55,.95,uFo.x));
    float df=max(dot(nr,uL),0.);c*=vec3(.50,.54,.62)*ao*(.75+.25*nr.y)*.88+vec3(1.02,.965,.86)*df*mix(.12,1.,sh);
    if(uLt>.5){vec2 m=q-vec2(uVo.x,0.);float r=length(m),an=atan(m.y,m.x);c=mix(c,hot(.75),ss(17.,11.,r)*uVo.w);float w1=abs(an-2.25-.35*sin(r/26.))*r,w2=abs(an-.80+.30*sin(r/22.+1.))*r;float fl=N(vec3(r/30.-uT*.10,an,.4)).r;c=mix(c,hot(.42+.75*(fl-.3)),max(ss(7.+r*.03,4.,w1)*ss(uSd.w*150.+1.,uSd.w*138.,r),ss(6.,3.,w2)*ss(uSd.w*96.+1.,uSd.w*88.,r))*step(9.,r)*step(.02,uVo.w));c+=vec3(.9,.25,.05)*exp(-r/46.)*uVo.w*.30;
     float R=length(p-vec3(uFa.x-uFa.w*uFa.y,-uFa.w,20.));for(int j=0;j<3;j++){float rr=uWv.x-float(j)*58.;if(rr>0.)c=mix(c,vec3(.80,.62,1.),.72*uWv.y*exp(-pow((R-rr)/8.,2.))*exp(-rr/620.));}}}
   O=vec4(clamp(c,0.,1.),1.);}}
 /* 집: 땅과 함께 어긋나고 흔들린다 */
 if(uLt>.5)for(int i=0;i<7;i++){float fi=float(i);vec3 C=vec3(40.+fi*43.+(i>3?22.:0.)+14.*h1(fi+2.),0.,34.+56.*h1(fi*3.+1.)),D=vec3(8.5+3.*h1(fi+8.),6.5+1.5*h1(fi+5.),6.5);float A=amt(C+vec3(0.,4.,0.));C+=vec3(uFa.y,1.,0.)/sqrt(1.+uFa.y*uFa.y)*A;C.y+=H1(C.xz-vec2(uFa.y*A*.894,0.))-1.;
  vec3 oo=ro-C;float ta=-1e9,tb=1e9;int f=0;for(int j=0;j<7;j++){vec3 nn;float w;if(j<2){nn=vec3(j==0?1.:-1.,0.,0.);w=D.x;}else if(j<4){nn=vec3(0.,0.,j==2?1.:-1.);w=D.z;}else if(j==4){nn=vec3(0.,-1.,0.);w=2.;}else{nn=normalize(vec3(0.,1.,j==5?.95:-.95));w=dot(nn,vec3(0.,D.y*1.9,0.));}
   float dn=dot(nn,rd),q=(w-dot(nn,oo))/dn;if(dn<0.){if(q>ta){ta=q;f=j;}}else tb=min(tb,q);}
  if(ta<tb&&ta>0.){vec3 q=oo+rd*ta;vec3 c=f>4?mix(vec3(.70,.255,.17),vec3(.45,.17,.13),f==5?1.:.12)*(.86+.14*sin(q.x*3.2)):vec3(.86,.80,.70)*(f==3?.86:f==0?.55:.8);if(f==3){vec2 w=abs(vec2(mod(q.x+D.x,D.x)-D.x*.5,q.y-D.y*.52));if(w.x<D.x*.19&&w.y<D.y*.24)c=vec3(1.,.80,.42);}O=vec4(c,1.);}}
 if(uLt>.5&&uVo.w>0.){/* 화산재 기둥과 화산 쇄설물 */
  vec4 P=plume(fp.xy);O=vec4(mix(O.rgb,P.rgb,P.a),max(O.a,P.a));
  float gl=exp(-length((fp.xy-vec2(uVo.x,146.))*vec2(1.,.8))/30.)*uVo.w;O.rgb+=vec3(1.,.36,.08)*gl*.55*(1.-O.a*.35);
  if(fp.y>20.&&abs(fp.x-uVo.x)<190.)for(int i=0;i<16;i++){float fi=float(i),Tp=1.5+.9*h1(fi+4.),tt=mod(uTe+Tp*h1(fi*2.7),Tp),cyc=floor((uTe+Tp*h1(fi*2.7))/Tp);if(uTe<tt)continue;float an=(h1(fi*7.+cyc)-.5)*1.5,sp=95.+70.*h1(fi+cyc*3.);vec2 v=vec2(sin(an),cos(an))*sp,c=vec2(uVo.x,146.)+v*tt-vec2(0.,95.*tt*tt),w=v-vec2(0.,190.*tt);vec2 e=fp.xy-c,dr=normalize(w);float al=dot(e,dr),ac=abs(dot(e,vec2(-dr.y,dr.x)));float L=al>0.?length(e):length(vec2(max(0.,-al-9.)*.9,ac)+vec2(-al*.06,0.)*0.);float k=ss(3.3,1.1,L)*ss(Tp,Tp*.72,tt);O=vec4(mix(O.rgb,hot(1.-.55*tt/Tp),k),max(O.a,k));}}
 if(uHe>0.&&O.a<.5){/* 토막 아래에서 올라오는 붉은 빛(글 뒤라 어둡게) */
  float y=stg().y/1080.,w=N(vec3(stg().x/2600.,y*.5+uT*.012,.2)).r-.5,bd=.5+.5*sin((y*3.1+uT*.16+w)*TAU),g=ss(.655,1.04,y+w*.10)*uHe;O.rgb+=vec3(.42,.125,.028)*g*(.80+.30*bd)*(1.-O.a);}
 o=O;}`;
/*>STRATA*/

/* ── 그림판 ── */
function shader(gl,v,f){const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;},a=mk(gl.VERTEX_SHADER,v),b=mk(gl.FRAGMENT_SHADER,f),p=gl.createProgram();gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error((gl.getShaderInfoLog(a)||'')+(gl.getShaderInfoLog(b)||'')+(gl.getProgramInfoLog(p)||''));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const q=gl.getActiveUniform(p,i),k=q.name.replace(/\[0\]$/,'');u[k]={l:gl.getUniformLocation(p,q.name),t:q.type,n:q.size};}return {p,u};}
const SRC={plate:[F_P],strata:[F_S]};
/* 높이 그림: 이름 → [굽는 셰이더, 너비, 높이, uTx, 산의 높이 배율] */
const LT=nrm([-.50,.70,-.50]);
let G=null,dead=false;
function make(){const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;cv.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;display:block';let gl;const t0=performance.now();
  try{gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 없음');if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('그림판 형식을 못 씀');}catch(e){stat.err=String(e.message||e);console.warn('ROCK: '+stat.err);dead=true;return null;}
  const vao=gl.createVertexArray(),fb=gl.createFramebuffer(),PR={},T={},tq=gl.getExtension('EXT_disjoint_timer_query_webgl2'),qs=[];
  const prog=(k,v,f)=>PR[k]||(PR[k]=shader(gl,v,f)),quad=()=>{gl.bindVertexArray(vao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
  const use=(P,U,tx)=>{gl.useProgram(P.p);let n=0;for(const k in tx||{}){const u=P.u[k];if(!u)continue;gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(u.t===gl.SAMPLER_3D?gl.TEXTURE_3D:gl.TEXTURE_2D,tx[k]);gl.uniform1i(u.l,n++);}
    for(const k in U){const u=P.u[k],v=U[k];if(!u)continue;switch(u.t){case gl.FLOAT:gl.uniform1f(u.l,v);break;case gl.FLOAT_VEC2:gl.uniform2fv(u.l,v);break;case gl.FLOAT_VEC3:gl.uniform3fv(u.l,v);break;case gl.FLOAT_VEC4:gl.uniform4fv(u.l,v);break;case gl.INT:gl.uniform1i(u.l,v);}}};
  const tex=(w,h,half,o={})=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,half?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,half?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);[[gl.TEXTURE_MIN_FILTER,o.mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]));return x;};
  const into=(x,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);gl.viewport(0,0,w,h);};
  const bake=(P,w,h,half,U,tx,o={})=>{const x=tex(w,h,half,o);into(x,w,h);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);use(P,Object.assign({uS:[w,h]},U),tx);quad();if(o.mip){gl.bindTexture(gl.TEXTURE_2D,x);gl.generateMipmap(gl.TEXTURE_2D);}return x;};
  try{gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
    {const n=64,x=T.N=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,x);gl.texStorage3D(gl.TEXTURE_3D,7,gl.RGBA8,n,n,n);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_WRAP_R,gl.REPEAT]].forEach(p=>gl.texParameteri(gl.TEXTURE_3D,p[0],p[1]));
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,n,n);const P=shader(gl,VQ,F_N);gl.useProgram(P.p);for(let z=0;z<n;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,x,0,z);gl.uniform1f(P.u.uZ.l,(z+.5)/n);quad();}gl.deleteProgram(P.p);}
  }catch(e){stat.err=String(e.message||e);console.warn('ROCK: '+stat.err);dead=true;return null;}
  /* 땅의 높이는 처음 쓸 때 한 번만 */
  const land=(k,hs)=>{const key=k+hs;if(T[key])return T[key];const b0=performance.now(),q=LAND[k],H=bake(prog('b'+k,VQ,q.f),q.w,q.h,1,{uTx:q.tx},{uN:T.N}),g=bake(prog('gr',VQ,F_GR),q.w,q.h,1,{uTx:q.tx,uHs:hs,uL:LT},{uH:H});stat.bake=Math.round(performance.now()-b0);return T[key]={H,G:g,tx:q.tx};};
  let hist=null,HW=0,HH=0,n=0,last=0,slow=0,fast=0,avg=16,need=6000,up=0,key='',fadeT=0;const J=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
  const stK=()=>{const s=document.getElementById('stage');return s?s.getBoundingClientRect().width/1920:1;};
  const size=()=>{const k=stat.res||[cl(stK()*(window.devicePixelRatio||1),1,1.5),.8,.6][stat.lv],w=Math.round(1920*k),h=Math.round(1080*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}if(HW!==w||HH!==h){if(hist)gl.deleteTexture(hist);hist=tex(w,h,1);HW=w;HH=h;n=0;}};
  let fr=0;
  G={cv,gl,draw(q){if(dead||gl.isContextLost())return false;const c0=performance.now();size();const S=SRC[q.sc],W=HW/1920,PT=(q.parts||[q]).map(r=>({C:r.C,U:r.U,box:r.box,L:land(r.land||q.sc,r.hs??1),M:r.land2?land(r.land2,1):null}));
      let qy=null;if(tq){while(qs.length&&gl.getQueryParameter(qs[0],gl.QUERY_RESULT_AVAILABLE)){const x=qs.shift();if(!gl.getParameter(tq.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6;gl.deleteQuery(x);}if(qs.length<4){qy=gl.createQuery();gl.beginQuery(tq.TIME_ELAPSED_EXT,qy);}}
      const P=prog('s'+q.sc,VQ,S[0]);if(key!==q.sc){key=q.sc;n=0;}if(q.cut)n=0;if(q.fade)fadeT=q.fade;
      const reps=q.still?24:1,cap=q.cap||14;
      for(let i=0;i<reps;i++){fr++;let w;if(fadeT>0){fadeT--;w=1/16;n=6;}else{n=Math.min(n+1,cap);w=q.still?1/(i+1):1/n;}
        into(hist,HW,HH);gl.enable(gl.BLEND);gl.blendColor(0,0,0,w);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
        for(const r of PT){const C=r.C,L=r.L,M=r.M||L;if(r.box){gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.round(r.box[0]*W),HH-Math.round(r.box[3]*W),Math.round((r.box[2]-r.box[0])*W),Math.round((r.box[3]-r.box[1])*W));}
          use(P,Object.assign({uSc:1,uP:C.P,uX:C.X,uY:C.Y,uF:C.F,uC:[C.cx,C.cy,C.f,W],uWH:[HW,HH],uJ:[J(fr%64+1,2)-.5,J(fr%64+1,3)-.5],uT:q.t||0,uL:LT,uTx:L.tx,uTx2:M.tx},r.U),{uN:T.N,uH:L.H,uG:L.G,uH2:M.H,uG2:M.G});quad();}
        gl.disable(gl.SCISSOR_TEST);}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,HW,HH);gl.disable(gl.BLEND);use(prog('out',VQ,F_OUT),{uA:q.a??1},{uI:hist});quad();
      if(q.after)q.after({gl,prog,use,VQ,H0,W});
      if(qy){gl.endQuery(tq.TIME_ELAPSED_EXT);qs.push(qy);}
      if(window.DeckQ)DeckQ.see('rock',stat.lv);
      /* 그리는 간격의 평균이 45 ms를 넘는 일이 3초 이어지면 화질을 한 단계 낮추고, 괜찮아지면 되돌림(다른 그림 도구와 같은 조건) */
      if(!QS.has('lv')){const d=c0-last;last=c0;if(d<400){avg=avg*.92+d*.08;if(avg>45){fast=0;slow+=d;if(slow>3000&&stat.lv<2){if(up){need*=2;up=0;}stat.lv++;slow=0;avg=16;}}else{slow=Math.max(0,slow-d*.5);if(stat.lv>0&&avg<36){fast+=d;if(fast>need){stat.lv--;fast=0;up=1;}}}}}
      stat.cpu=performance.now()-c0;return true;}};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;G=null;cv.remove();});
  stat.boot=Math.round(performance.now()-t0);return G;}
const F_OUT=H0+`uniform sampler2D uI;uniform float uA;out vec4 o;void main(){vec4 c=texelFetch(uI,ivec2(gl_FragCoord.xy),0);o=vec4(c.rgb+(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.*c.a,c.a)*uA;}`;
const LAND={plate:{f:F_PH,w:1600,h:420,tx:[-420,800,-10,210]},plateHi:{f:F_PH,w:2400,h:900,tx:[-240,480,-10,180]},
  volc:{f:F_SL,w:1600,h:400,tx:[-60,860,-8,180]},plain:{f:F_SP,w:900,h:200,tx:[-420,840,-8,180]},fold:{f:F_SM,w:1600,h:400,tx:[-420,840,-8,180]}};
const get=()=>{if(OFF||dead)return null;if(G)return G;try{return make();}catch(e){stat.err=String(e.message||e);console.error('ROCK: '+stat.err);dead=true;return null;}};
function attach(box){const g=get();if(!g)return null;box.appendChild(g.cv);return g;}
return {attach,get,cam,camR,front,stat,OFF,LT};
})();
