/* ═══ 수업용 물 · 공기 흐름 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   단면(세로로 자른 모습) 속의 물이나 공기가 밀도 차 · 바람 · 비탈을 따라 흐르고 섞이는 모습을 그래픽 카드로 계산해 그린다.
   처음 쓴 수업: 지구과학/I.1.02circulation.html(수조 실험) · I.1.01seawater.html(혼합층) · II.1.02sedimentary.html(저탁류) · 지구시스템과학/III.03stability.html(역전층의 연기)

   [불러오기] 수업 파일 <head>에 한 줄(모듈이 아니라서 파일로 직접 열어도 불러와진다)
     <script src="../engine/flow-kit.js"></script>      (deck.css 줄 바로 뒤)

   [무엇을 계산하나]
   · 부피가 변하지 않는 흐름(비압축)의 식을 2차원 격자에서 푼다: ① 흐름을 따라 옮기기 ② 힘(부력 · 바람) 더하기 ③ 압력으로 부피가 변하지 않게 맞추기(다중 격자)
   · 밀도 차는 힘에만 넣는다(부시네스크 어림). 길이는 무대 px, 시간은 초, y는 아래로 갈수록 큼 → 속도는 px/초, 가속도는 px/초²
   · 2차원이라 실제의 3차원 난류보다 소용돌이가 크고 오래 남는다. 좁은 수조처럼 잔잔히 퍼져야 하는 곳은 visc · drag를 준다 → 화면에는 '모형'이라고 밝힐 것

   [쓰는 법]
     const F=FlowKit.make({key:'s07', w:1532, h:320, cell:3,     // key = 장 id(다른 장의 것은 저절로 지움), w·h = 계산하는 칸의 크기(px), cell = 속도 격자 한 칸(px)
       uni:'uniform float uG;',                                  // 이 장의 값들(F.set({uG:200})으로 넣음)
       init:'d=vec4(p.x<766.?1.:0.,0.,0.,0.);',                  // 처음 모습: 자리 p에서 물감 d(네 가지 값), 속도 v를 정함
       force:'v.y+=DT*uG*d.r;',                                  // 한 걸음(DT초)의 힘: 속도 v를 고침
       src:'d.g*=exp(-DT);',                                     // 물감을 더하거나 바꿈
       shade:'c=vec4(mix(A,B,d.r),1.);',                         // 자리 p의 색 c(미리 곱한 투명도)
       solid:g=>{…},                                             // 흐름을 막는 곳: 2D 캔버스 g에 px 좌표로 칠한 곳(비탈 · 벽)
       visc:40, drag:1,                                          // 끈끈함(px²/초)과 벽의 저항(1/초). 2차원 계산에서 소용돌이가 실제보다 오래 남는 것을 누를 때. 생략하면 0
       open:'t',                                                 // 열린 쪽(t 위 · l 왼쪽 · r 오른쪽). 없으면 네 쪽 모두 벽
       dye:1,                                                    // 물감 격자의 촘촘함(1 = 1 px에 하나)
       parts:{n:900,life:3,len:.12,w:3,col:'c=vec4(1.)*.5;'}})   // 흐름을 따라 떠가는 알갱이(짧은 줄). col에서 seed(0~1), L0(빠르기), ln(길이 = 몇 초 동안 간 거리), w(굵기)도 쓸 수 있음
     if(!F){…원래 그림…}                                          // WebGL2가 없으면 null
     F.tick(dt)            화면 한 번마다 부름. dt초만큼 나아감(1/60초 걸음, 느린 PC에서는 큰 걸음)
     F.to(T)               시각 T까지 나아감(단계의 진행에 맞출 때). 많이 밀렸으면 여러 화면에 나누어 따라잡음. F.to(T,true)는 한꺼번에(정지 화면), F.to(T,1/20)은 한 걸음의 크기를 정해 한꺼번에
     F.draw(g,x,y,[x0,y0,x1,y1])   2D 캔버스 맥락 g의 (x,y)에 그림. 넷째 값은 보여 줄 곳(계산하는 칸 기준 px, 생략하면 전체)
     F.reset()             처음 모습으로 · F.t 지난 시간 · F.ok 쓸 수 있는지(그래픽 카드를 잃으면 false → 원래 그림을 그릴 것) · F.wall(solid) 막는 곳을 바꿈
   · 코드 조각에서 쓸 수 있는 것: p(px) v(속도) d(물감) T(시각) DT SZ(w,h) · dye(q) 자리 q의 물감(또렷하게) · dyl(q) 같은 것(빠르게) · vel(q) 자리 q의 속도 · lut(u) F.lut(함수)로 넣은 색표 · h2(vec2) 난수 · ns(vec2) 부드러운 난수
   · 미리보기 창(?thumb=1)과 정지 화면(?still=1)에서는 F.to(T,true)로 한 번 그린다. 그린 뒤에는 그래픽 카드를 저절로 놓아준다(창이 여럿 떠도 모자라지 않게)
   · 화질 FlowKit.lv 0~2: 그리는 간격을 재서 느리면 저절로 낮춘다. 주소에 ?lv=1처럼 주면 고정(확인용)
   · FlowKit.stat.gpu = 한 화면에 쓴 그래픽 카드 시간(ms). 교사 맥에서 8 ms를 넘지 않게 */
window.FlowKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),THUMB=QS.get('thumb')==='1',CALM=THUMB||QS.get('still')==='1',FIX=QS.has('lv');
const LV=[{dye:1,R:2,dt:1/60,n:1},{dye:.75,R:1.25,dt:1/40,n:.7},{dye:.5,R:1,dt:1/30,n:.4}];
const stat={gpu:0,steps:0,err:''};let gl=null,cv=null,TQ=null,dead=false,FL=false,sims=[],progs={},lv=Math.min(2,Math.max(0,+(QS.get('lv')||0)));

/* ── 공통 GLSL ── 속도는 엇갈린 격자: x = 칸의 왼쪽 면, y = 칸의 위쪽 면에서의 빠르기 */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D V,D,W,LT;uniform vec2 NV,SZ;uniform float H,DT,T;
float h2(vec2 p){uvec2 q=uvec2(ivec2(floor(p)))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15u;n*=2246822519u;n^=n>>13u;return float(n)*(1./4294967296.);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec4 lut(float u){return texture(LT,vec2(clamp(u,0.,1.)*(255./256.)+.5/256.,.5));}
vec2 vel(vec2 p){float e=.5*H;return vec2(texture(V,vec2(clamp(p.x,0.,SZ.x)/H+.5,clamp(p.y,e,SZ.y-e)/H)/NV).x,texture(V,vec2(clamp(p.x,e,SZ.x-e)/H,clamp(p.y,0.,SZ.y)/H+.5)/NV).y);}
/* 날카로움을 지키며 읽기(Catmull-Rom, 9번) — 둘레 네 칸의 최소 · 최대를 넘지 않게 */
vec4 cub(sampler2D s,vec2 x,vec2 n){vec2 c=floor(x-.5)+.5,f=x-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),g=w1+w2,o=w2/g;vec2 a=(c-1.)/n,b=(c+o)/n,e=(c+2.)/n;
 vec4 r=texture(s,vec2(b.x,b.y))*g.x*g.y+texture(s,vec2(a.x,b.y))*w0.x*g.y+texture(s,vec2(e.x,b.y))*w3.x*g.y+texture(s,vec2(b.x,a.y))*g.x*w0.y+texture(s,vec2(b.x,e.y))*g.x*w3.y+texture(s,a)*w0.x*w0.y+texture(s,vec2(e.x,a.y))*w3.x*w0.y+texture(s,vec2(a.x,e.y))*w0.x*w3.y+texture(s,e)*w3.x*w3.y;
 ivec2 m=ivec2(n)-1,i=ivec2(floor(x-.5));vec4 p=texelFetch(s,clamp(i,ivec2(0),m),0),q=texelFetch(s,clamp(i+ivec2(1,0),ivec2(0),m),0),t=texelFetch(s,clamp(i+ivec2(0,1),ivec2(0),m),0),u=texelFetch(s,clamp(i+1,ivec2(0),m),0);return clamp(r,min(min(p,q),min(t,u)),max(max(p,q),max(t,u)));}
vec4 dye(vec2 p){vec2 n=vec2(textureSize(D,0));return cub(D,clamp(p/SZ,0.,1.)*n,n);}
vec4 dyl(vec2 p){return texture(D,p/SZ);}
`;
const VS=`#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
const MG=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;uniform sampler2D P,B,W,C;uniform float Z,O;out vec4 o;
float pf(sampler2D s,ivec2 c,ivec2 n){return any(lessThan(c,ivec2(0)))||any(greaterThanEqual(c,n))?0.:texelFetch(s,c,0).r;}
/* 네 면의 열린 정도: 왼 · 오 · 위 · 아래 */
vec4 wf(ivec2 c,ivec2 n){vec2 a=texelFetch(W,c,0).xy;return vec4(a.x,c.x+1<n.x?texelFetch(W,c+ivec2(1,0),0).x:0.,a.y,c.y+1<n.y?texelFetch(W,c+ivec2(0,1),0).y:0.);}
vec4 nb(ivec2 c,ivec2 n){return vec4(pf(P,c-ivec2(1,0),n),pf(P,c+ivec2(1,0),n),pf(P,c-ivec2(0,1),n),pf(P,c+ivec2(0,1),n));}
`;
const SRC={
wall:HEAD+`uniform sampler2D S;uniform vec2 ND;uniform vec4 OP;out vec4 o;
float sol(vec2 p){return texture(S,p/SZ).r;}
void main(){vec2 c=floor(gl_FragCoord.xy);bool in_=c.x<ND.x&&c.y<ND.y;float a=0.,b=0.;for(int k=0;k<4;k++){float t=(float(k)+.5)*.25;a+=1.-step(.5,sol(vec2(c.x*H,(c.y+t)*H)));b+=1.-step(.5,sol(vec2((c.x+t)*H,c.y*H)));}a*=.25;b*=.25;
 if(c.y>=ND.y)a=0.;if(c.x>=ND.x)b=0.;if(c.x<.5)a=OP.y;if(c.x==ND.x)a=c.y<ND.y?OP.z:0.;if(c.x>ND.x)a=0.;if(c.y<.5)b=OP.x;if(c.y==ND.y)b=c.x<ND.x?OP.w:0.;if(c.y>ND.y)b=0.;
 a=a<.12?0.:a;b=b<.12?0.:b;o=vec4(a,b,in_?1.:0.,in_&&sol((c+.5)*H)>.5?1.:0.);}`,
wdown:MG+`void main(){ivec2 c=ivec2(gl_FragCoord.xy)*2;vec4 a=texelFetch(W,c,0),b=texelFetch(W,c+ivec2(1,0),0),d=texelFetch(W,c+ivec2(0,1),0),e=texelFetch(W,c+1,0);o=vec4((a.x+d.x)*.5,(a.y+b.y)*.5,max(max(a.z,b.z),max(d.z,e.z)),0.);}`,
/* z = 물이 있는 칸(열린 면이 하나라도 있음). 바깥으로 열린 면은 거친 격자로 갈수록 압력 0인 곳까지의 거리가 (칸 크기에 견주어) 가까워지므로 그만큼 K배 */
wact:MG+`uniform float K;float az(ivec2 c){return any(lessThan(c,ivec2(0)))?0.:texelFetch(W,c,0).z;}void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(W,c,0);if(abs(az(c)-az(c-ivec2(1,0)))>.5)a.x*=K;if(abs(az(c)-az(c-ivec2(0,1)))>.5)a.y*=K;o=vec4(a.xy,a.z>.5&&dot(wf(c,textureSize(W,0)),vec4(1.))>0.?1.:0.,a.w);}`,
div:MG+`uniform sampler2D V;void main(){ivec2 c=ivec2(gl_FragCoord.xy),n=textureSize(W,0);if(texelFetch(W,c,0).z<.5){o=vec4(0.);return;}vec4 w=wf(c,n);vec2 a=texelFetch(V,c,0).xy;float r=c.x+1<n.x?texelFetch(V,c+ivec2(1,0),0).x:0.,b=c.y+1<n.y?texelFetch(V,c+ivec2(0,1),0).y:0.;o=vec4(w.y*r-w.x*a.x+w.w*b-w.z*a.y);}`,
relax:MG+`void main(){ivec2 c=ivec2(gl_FragCoord.xy),n=textureSize(W,0);vec4 w=wf(c,n);float s=dot(w,vec4(1.));if(s<=0.||texelFetch(W,c,0).z<.5){o=vec4(0.);return;}float b=texelFetch(B,c,0).r;if(Z>.5){o=vec4(-O*b/s);return;}o=vec4(mix(texelFetch(P,c,0).r,(dot(w,nb(c,n))-b)/s,O));}`,
down:MG+`void main(){ivec2 q=ivec2(gl_FragCoord.xy)*2,n=textureSize(W,0);float r=0.;for(int k=0;k<4;k++){ivec2 c=q+ivec2(k&1,k>>1);if(texelFetch(W,c,0).z<.5)continue;vec4 w=wf(c,n);r+=texelFetch(B,c,0).r-(dot(w,nb(c,n))-dot(w,vec4(1.))*texelFetch(P,c,0).r);}o=vec4(r);}`,
up:MG+`uniform sampler2D W2;ivec2 n;vec2 at(ivec2 q){return any(lessThan(q,ivec2(0)))||any(greaterThanEqual(q,n))||texelFetch(W2,q,0).z<.5?vec2(0.):vec2(texelFetch(C,q,0).r,1.);}
/* 칸 q에서 d쪽 면이 열린 정도 */
float fc(ivec2 q,ivec2 d){ivec2 k=q+max(d,ivec2(0));if(any(greaterThanEqual(k,n)))return 0.;vec2 w=texelFetch(W2,k,0).xy;return d.x!=0?w.x:w.y;}
/* 바깥으로 열린 쪽은 압력 0인 곳을 지나는 직선으로 이어 줌 */
vec2 nx(vec2 a,ivec2 q,ivec2 d){vec2 v=at(q+d);if(v.y<.5&&a.y>.5){float f=fc(q,d);if(f>0.)v=vec2(a.x*(1.-f),1.);}return v;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy),m=c>>1,X=ivec2((c.x&1)*2-1,0),Y=ivec2(0,(c.y&1)*2-1);n=textureSize(C,0);float p=texelFetch(P,c,0).r;if(texelFetch(W,c,0).z<.5){o=vec4(0.);return;}
 vec2 a=at(m),x=nx(a,m,X),y=nx(a,m,Y),d=nx(at(m+X),m+X,Y);if(d.y<.5)d=nx(at(m+Y),m+Y,X);float k=9.*a.y+3.*(x.y+y.y)+d.y;o=vec4(p+(k>0.?(9.*a.x*a.y+3.*(x.x*x.y+y.x*y.y)+d.x*d.y)/k:0.));}`,
/* 끈끈함: 이웃과의 빠르기 차이를 줄임(벽에서는 미끄러짐) */
visc:MG+`uniform sampler2D V;uniform float K;uniform vec2 ND;void main(){ivec2 q=ivec2(gl_FragCoord.xy),m=ivec2(ND)-1,X=ivec2(1,0),Y=ivec2(0,1);vec2 a=texelFetch(V,q,0).xy,l=texelFetch(V,max(q-X,ivec2(0)),0).xy+texelFetch(V,min(q+X,m+X),0).xy+texelFetch(V,max(q-Y,ivec2(0)),0).xy+texelFetch(V,min(q+Y,m+Y),0).xy-4.*a;o=vec4(a+K*l*step(1e-6,texelFetch(W,q,0).xy),0.,1.);}`,
proj:MG+`uniform sampler2D V;void main(){ivec2 c=ivec2(gl_FragCoord.xy),n=textureSize(W,0);vec4 w=texelFetch(W,c,0);vec2 v=texelFetch(V,c,0).xy;float p=pf(P,c,n);o=vec4(w.x>0.?v.x-(p-pf(P,c-ivec2(1,0),n)):0.,w.y>0.?v.y-(p-pf(P,c-ivec2(0,1),n)):0.,0.,1.);}`
};
/* 장마다 달라지는 프로그램 */
const mk={
initD:o=>HEAD+o.uni+`out vec4 o;void main(){vec2 p=gl_FragCoord.xy/vec2(textureSize(D,0))*SZ,v=vec2(0.);vec4 d=vec4(0.);{${o.init}}o=d;}`,
initV:o=>HEAD+o.uni+`out vec4 o;vec2 at(vec2 p){vec2 v=vec2(0.);vec4 d=vec4(0.);{${o.init}}return v;}void main(){vec2 c=floor(gl_FragCoord.xy);vec3 w=texelFetch(W,ivec2(c),0).xyz;o=vec4(w.x>0.?at(vec2(c.x,c.y+.5)*H).x:0.,w.y>0.?at(vec2(c.x+.5,c.y)*H).y:0.,0.,1.);}`,
advV:o=>HEAD+o.uni+`uniform float DRAG;out vec4 o;void frc(inout vec2 v,vec2 p,vec4 d){${o.force}}
vec2 bk(vec2 p){vec2 a=vel(p),m=vel(p-.5*DT*a);return clamp(p-DT*m,vec2(0.),SZ);}
void main(){vec2 c=floor(gl_FragCoord.xy);vec3 w=texelFetch(W,ivec2(c),0).xyz;vec2 r=vec2(0.),e=vec2(.5*H),z=SZ-e;
 if(w.x>0.){vec2 p=vec2(c.x,c.y+.5)*H,q=bk(p);q.y=clamp(q.y,e.y,z.y);vec2 v=vec2(cub(V,vec2(q.x/H+.5,q.y/H),NV).x,vel(q).y);frc(v,p,dyl(p));r.x=v.x;}
 if(w.y>0.){vec2 p=vec2(c.x+.5,c.y)*H,q=bk(p);q.x=clamp(q.x,e.x,z.x);vec2 v=vec2(vel(q).x,cub(V,vec2(q.x/H,q.y/H+.5),NV).y);frc(v,p,dyl(p));r.y=v.y;}
 o=vec4(r*exp(-DRAG*DT),0.,1.);}`,
advD:o=>HEAD+o.uni+`uniform float SOL;out vec4 o;void main(){vec2 n=vec2(textureSize(D,0)),p=gl_FragCoord.xy/n*SZ;
 /* 막힌 곳은 둘레의 값을 번져 넣어 비탈 가까이가 옅어지지 않게 */
 if(SOL>.5&&texelFetch(W,ivec2(p/H),0).w>.5){vec2 e=2.5*SZ/n;vec4 s=vec4(0.);for(int k=0;k<8;k++){float a=float(k)*.7853982;s+=dyl(p+e*vec2(cos(a),sin(a)));}vec2 v=vec2(0.);vec4 d=s/8.;{${o.src}}o=d;return;}
 vec2 a=vel(p),v=vel(p-.5*DT*a);vec4 d=dye(p-DT*v);{${o.src}}o=d;}`,
draw:o=>HEAD+o.uni+`uniform vec4 BX;uniform vec2 RS;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/RS;u.y=1.-u.y;vec2 p=mix(BX.xy,BX.zw,u),v=vel(p);vec4 d=dye(p),c=vec4(0.);{${o.shade}}o=c;}`,
pst:o=>HEAD+o.uni+`uniform sampler2D Q;uniform float LF;out vec4 o;void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec4 s=texelFetch(Q,c,0);vec2 p=s.xy,a=vel(p),v=vel(p+.5*DT*a);p+=DT*v;float g=s.z+DT/LF;vec2 q=vec2(c)*17.+floor(T*61.)*vec2(3.,7.);
 bool out_=any(lessThan(p,vec2(0.)))||any(greaterThan(p,SZ))||texelFetch(W,ivec2(clamp(p,vec2(0.),SZ-.01)/H),0).w>.5;if(g>=1.||out_){p=vec2(h2(q+1.),h2(q+40.))*SZ;g=0.;{${(o.parts&&o.parts.spawn)||''}}}o=vec4(p,g,s.w);}`,
pvs:o=>HEAD+o.uni+`uniform sampler2D Q;uniform vec4 BX;uniform float LN,WD;uniform int PW;out vec4 vc;out float vx;void main(){int i=gl_InstanceID,k=gl_VertexID;vec4 s=texelFetch(Q,ivec2(i%PW,i/PW),0);vec2 p=s.xy,v=vel(p),e=p;vec4 d=dyl(p),c=vec4(0.);float a=smoothstep(0.,.15,s.z)*smoothstep(1.,.75,s.z),w=WD,ln=LN,seed=s.w,L0=length(v);{${(o.parts&&o.parts.col)||''}}c*=a;
 vec2 t=v*ln;float L=length(t);vec2 dr=L>.01?t/L:vec2(1,0),nr=vec2(-dr.y,dr.x);e=p-dr*max(L,.01);bool hd=(k&1)==1;float sd=(k&2)==2?1.:-1.;vec2 q=(hd?p+dr*w*.5:e-dr*w*.5)+nr*sd*w*.5;vec2 u=(q-BX.xy)/(BX.zw-BX.xy);vx=sd;vc=c*(hd?1.:.15);gl_Position=vec4(u.x*2.-1.,1.-u.y*2.,0.,1.);if(c.a<=.004)gl_Position=vec4(9.);}`
};
const PFS=`#version 300 es
precision highp float;in vec4 vc;in float vx;out vec4 o;void main(){o=vc*smoothstep(1.,.35,abs(vx));}`;

function boot(){
  if(gl||dead)return !!gl&&!dead;
  try{cv=document.createElement('canvas');cv.width=cv.height=16;gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});}catch(e){gl=null;}
  if(!gl||!gl.getExtension('EXT_color_buffer_float')){gl=null;dead=true;return false;}
  FL=!!gl.getExtension('OES_texture_float_linear');TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  {const c=cv;c.addEventListener('webglcontextlost',e=>{if(c.__off)return;dead=true;sims.forEach(s=>s.ok=false);});}
  gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(gl.createVertexArray());return true;}
function prog(fs,vs=VS){const k=vs+fs;if(progs[k])return progs[k];const p=gl.createProgram();
  [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]].forEach(a=>{const s=gl.createShader(a[0]);gl.shaderSource(s,a[1]);gl.compileShader(s);gl.attachShader(p,s);p['s'+a[0]]=s;});gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){stat.err=(gl.getShaderInfoLog(p['s'+gl.VERTEX_SHADER])||'')+(gl.getShaderInfoLog(p['s'+gl.FRAGMENT_SHADER])||'')+(gl.getProgramInfoLog(p)||'');if(!gl.isContextLost())console.error('flow-kit: '+stat.err);return null;}
  const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]={l:gl.getUniformLocation(p,a.name),t:a.type,n:a.size};}
  return progs[k]={p,u};}
function tex(w,h,ifm,lin,data,fmt,ty){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);if(data!==undefined)gl.texImage2D(gl.TEXTURE_2D,0,ifm,w,h,0,fmt,ty,data);else gl.texStorage2D(gl.TEXTURE_2D,1,ifm,w,h);
  const f=lin?gl.LINEAR:gl.NEAREST;[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));return {t,w,h};}
const tgt=(w,h,ifm,lin)=>{const x=tex(w,h,ifm,lin);x.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,x.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x.t,0);return x;};
const pair=(w,h,i,l)=>{const p={a:tgt(w,h,i,l),b:tgt(w,h,i,l),sw(){const q=p.a;p.a=p.b;p.b=q;}};return p;};
const kill=x=>{if(!x)return;if(x.a){kill(x.a);kill(x.b);return;}gl.deleteTexture(x.t);if(x.f)gl.deleteFramebuffer(x.f);};
/* 한 번 그리기: 값의 종류는 셰이더에서 읽어 맞춰 넣는다 */
function use(pr,U){gl.useProgram(pr.p);let n=0;for(const k in pr.u){const a=pr.u[k],v=U[k];if(v==null)continue;
    if(a.t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,(v.a||v).t);gl.uniform1i(a.l,n++);}
    else if(a.t===gl.FLOAT)a.n>1?gl.uniform1fv(a.l,v):gl.uniform1f(a.l,v);else if(a.t===gl.FLOAT_VEC2)gl.uniform2fv(a.l,v);else if(a.t===gl.FLOAT_VEC3)gl.uniform3fv(a.l,v);else if(a.t===gl.FLOAT_VEC4)gl.uniform4fv(a.l,v);else gl.uniform1i(a.l,v);}}
function pass(pr,out,U){use(pr,U);if(out){gl.bindFramebuffer(gl.FRAMEBUFFER,out.f);gl.viewport(0,0,out.w,out.h);}gl.drawArrays(gl.TRIANGLES,0,3);}

/* 그래픽 카드 시간 재기 */
let q0=null,qt=false;const tic=()=>{if(!TQ||qt||THUMB)return;if(q0){if(!gl.getQueryParameter(q0,gl.QUERY_RESULT_AVAILABLE))return;if(!gl.getParameter(TQ.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(q0,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q0);}q0=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,q0);qt=true;},toc=()=>{if(qt){gl.endQuery(TQ.TIME_ELAPSED_EXT);qt=false;}};
/* 느리면 화질을 낮춤: 그리는 간격의 평균이 45 ms를 넘는 일이 3초 이어지면 한 단계(1초 30번으로 묶인 화면은 느린 것으로 보지 않음). 괜찮아지면 6초 뒤 되돌리고, 되돌린 뒤 또 느려지면 기다리는 시간을 두 배로 */
let last=0,avg=16,slow=0,fast=0,need=6000,up=0;const relv=d=>{lv+=d;slow=fast=0;avg=16;sims.forEach(s=>s.ok&&s.fit());};
const pace=()=>{const n=performance.now(),d=n-last;if(d<2)return;last=n;if(window.DeckQ)DeckQ.see('flow',lv);if(FIX||THUMB||d>400)return;avg=avg*.92+d*.08;if(avg>45){fast=0;slow+=d;if(slow>3000&&lv<2){if(up){need*=2;up=0;}relv(1);}}else{slow=0;if(lv>0&&avg<36&&stat.gpu<8){fast+=d;if(fast>need){up=1;relv(-1);}}}};

function make(o){
  if(!boot())return null;
  o=Object.assign({uni:'',init:'',force:'',src:'',shade:'c=vec4(d.r);',cell:3,dye:1,open:'',cyc:1},o);
  const k=THUMB?1.5:1,nx=o.open.includes('r')?Math.max(1,Math.round(o.w/o.cell/k/32))*32:Math.round(o.w/(o.cell*k)),h=o.w/nx,ny=Math.round(o.h/h),up=(n,m)=>Math.ceil(n/m)*m,NX=up(nx+1,32),NY=up(ny+1,32),val=Object.assign({},o.val);
  const F={key:o.key,id:o.id||0,ok:true,t:0,o};let P,V,D,Q,LT,S,L,QW=0,live=false,lutf=o.lut,acc=0;
  sims.slice().forEach(s=>{if(s.key!==F.key||s.id===F.id)s.free();});
  const base=()=>Object.assign({V,D,W:L[0].W,LT:LT||L[0].W,NV:[NX,NY],SZ:[o.w,o.h],H:h,DT:F.dt||1/60,T:F.t,SOL:o.solid?1:0,DRAG:o.drag||0},val);
  /* 그래픽 카드에 자리 잡기(놓아준 뒤에 다시 쓰면 저절로) */
  function on(){if(live)return true;if(!boot()){F.ok=false;return false;}P={};for(const a of ['initD','initV','advV','advD','draw'])P[a]=prog(mk[a](o));for(const a in SRC)P[a]=prog(SRC[a]);if(o.parts){P.pst=prog(mk.pst(o));P.pdr=prog(PFS,mk.pvs(o));}
    if(Object.values(P).some(p=>!p)){F.ok=false;return false;}
    V=pair(NX,NY,FL?gl.RG32F:gl.RG16F,true);L=[];for(let a=NX,b=NY;;a>>=1,b>>=1){L.push({W:tgt(a,b,gl.RGBA16F,false),P:pair(a,b,gl.R32F,false),B:tgt(a,b,gl.R32F,false)});if((a>>1)<8||(b>>1)<2||(a|b)&1||o.open.includes('r')&&nx/2**(L.length-1)&1)break;}
    live=true;sims.push(F);F.fit();walls();if(lutf)F.lut(lutf);F.reset();return true;}
  F.set=u=>{Object.assign(val,u);return F;};
  F.lut=fn=>{lutf=fn;if(!live)return F;const c=document.createElement('canvas');c.width=256;c.height=1;const g=c.getContext('2d');for(let i=0;i<256;i++){g.fillStyle=fn(i/255);g.fillRect(i,0,1,1);}kill(LT);LT=tex(256,1,gl.RGBA8,true,new Uint8Array(g.getImageData(0,0,256,1).data.buffer),gl.RGBA,gl.UNSIGNED_BYTE);return F;};
  function walls(){const c=document.createElement('canvas'),q=4/h;c.width=Math.round(o.w*q);c.height=Math.round(o.h*q);const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.scale(q,q);g.fillStyle=g.strokeStyle='#fff';if(o.solid)o.solid(g);kill(S);S=tex(c.width,c.height,gl.RGBA8,true,new Uint8Array(g.getImageData(0,0,c.width,c.height).data.buffer),gl.RGBA,gl.UNSIGNED_BYTE);
    const w=e=>o.open.includes(e)?1:0;gl.disable(gl.BLEND);L.forEach((l,i)=>{const m=tgt(l.W.w,l.W.h,gl.RGBA16F,false);if(i)pass(P.wdown,m,{W:L[i-1].W});else pass(P.wall,m,Object.assign(base(),{S,W:null,ND:[nx,ny],OP:[w('t'),w('l'),w('r'),0]}));pass(P.wact,l.W,{W:m,K:i?(.5+1/(1<<i))/(.5+.5/(1<<i)):1});kill(m);});}
  F.wall=fn=>{o.solid=fn;if(live)walls();return F;};
  /* 물감 격자 만들기(화질이 바뀌면 옮겨 담음) */
  F.fit=()=>{const s=o.dye*LV[lv].dye*(THUMB?.6:1),w=Math.max(16,Math.round(o.w*s)),H2=Math.max(16,Math.round(o.h*s));if(D&&D.a.w===w)return;const n=pair(w,H2,gl.RGBA16F,true);
    if(D){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,D.a.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,n.a.f);gl.blitFramebuffer(0,0,D.a.w,D.a.h,0,0,w,H2,gl.COLOR_BUFFER_BIT,gl.LINEAR);kill(D);}D=n;};
  F.reset=()=>{F.t=0;acc=0;if(!live){on();return F;}gl.disable(gl.BLEND);pass(P.initD,D.b,base());D.sw();pass(P.initV,V.b,base());V.sw();L.forEach(l=>[l.P.a,l.P.b].forEach(x=>{gl.bindFramebuffer(gl.FRAMEBUFFER,x.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}));project(3);
    if(o.parts){QW=Math.ceil(Math.sqrt(o.parts.n));const a=new Float32Array(QW*QW*4),r=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v);};for(let i=0;i<QW*QW;i++){a[i*4]=r(i*3)*o.w;a[i*4+1]=r(i*3+1)*o.h;a[i*4+2]=r(i*3+2)*.98;a[i*4+3]=r(i*7+5);}
      if(!Q)Q=pair(QW,QW,gl.RGBA32F,false);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,Q.a.t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,QW,QW,gl.RGBA,gl.FLOAT,a);}return F;};
  /* 압력: 거친 격자까지 내려갔다 올라오기(V 순환) */
  const rx=(l,n,z)=>{for(let i=0;i<n;i++){pass(P.relax,l.P.b,{P:l.P,B:l.B,W:l.W,Z:z&&!i?1:0,O:n-i&1?.72:.9});l.P.sw();}};
  function cycle(i,z){const l=L[i];if(i===L.length-1){rx(l,24,z);return;}const m=L[i+1];rx(l,2,z);pass(P.down,m.B,{P:l.P,B:l.B,W:l.W});cycle(i+1,true);pass(P.up,l.P.b,{P:l.P,C:m.P,W:l.W,W2:m.W});l.P.sw();rx(l,2,false);}
  function project(n){pass(P.div,L[0].B,{V,W:L[0].W});for(let i=0;i<n;i++)cycle(0,false);pass(P.proj,V.b,{V,P:L[0].P,W:L[0].W});V.sw();}
  F.step=dt=>{if(!on())return F;F.dt=dt;gl.disable(gl.BLEND);if(o.visc){const k=o.visc*dt/(h*h),n=Math.min(6,Math.ceil(k/.2));for(let i=0;i<n;i++){pass(P.visc,V.b,{V,W:L[0].W,ND:[nx,ny],K:Math.min(.2,k/n)});V.sw();}}const u=base();pass(P.advV,V.b,u);V.sw();project(o.cyc);pass(P.advD,D.b,u);D.sw();if(o.parts){pass(P.pst,Q.b,Object.assign(base(),{Q,LF:o.parts.life||3}));Q.sw();}F.t+=dt;stat.steps++;return F;};
  F.tick=dt=>{if(!on())return F;tic();const s=o.dt||LV[lv].dt;acc=Math.min(acc+dt,s*3);while(acc>=s-1e-4){F.step(s);acc-=s;}return F;};
  F.to=(T,all)=>{if(!on())return F;if(!all)tic();const s=o.dt||LV[lv].dt,late=T-F.t>.3,b=all>0&&all<1?all:all?(THUMB?1/20:1/40):late?1/30:s;let n=all?4000:late?10:4;while(F.t<T-1e-3&&n-->0){const r=T-F.t;if(!all&&r<s*.7)break;F.step(Math.min(b,r));}return F;};
  F.draw=(g,x,y,bx)=>{if(!on())return F;pace();bx=bx||[0,0,o.w,o.h];const st=document.getElementById('stage'),z=st?st.getBoundingClientRect().width/1920*(window.devicePixelRatio||1):1,R=THUMB?.6:Math.min(LV[lv].R,Math.max(.75,Math.ceil(z*4)/4),g.getTransform().a||1),w=Math.round((bx[2]-bx[0])*R),H2=Math.round((bx[3]-bx[1])*R);
    if(cv.width<w||cv.height<H2){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,H2);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,H2);gl.disable(gl.BLEND);const u=Object.assign(base(),{BX:bx,RS:[w,H2]});pass(P.draw,null,u);
    if(o.parts){Object.assign(u,{Q,LN:o.parts.len||.1,WD:o.parts.w||3,PW:QW});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);use(P.pdr,u);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Math.round(o.parts.n*LV[lv].n));gl.disable(gl.BLEND);}
    toc();g.drawImage(cv,0,cv.height-H2,w,H2,x,y,bx[2]-bx[0],bx[3]-bx[1]);if(CALM)rest();return F;};
  F.free=()=>{sims=sims.filter(s=>s!==F);if(!live)return;live=false;F.t=0;if(!dead&&gl){[V,D,Q,LT,S].forEach(kill);L.forEach(l=>{kill(l.W);kill(l.P);kill(l.B);});}V=D=Q=LT=S=null;};
  try{return on()?F:null;}catch(e){console.error('flow-kit: '+e);return null;}
}
/* 정지 화면 · 미리보기 창: 그림을 옮겨 담은 뒤 그래픽 카드를 놓아줌(창이 여럿 떠도 모자라지 않게). 다시 쓰면 새로 켠다 */
let rt=0;const rest=()=>{clearTimeout(rt);rt=setTimeout(()=>{sims.slice().forEach(s=>s.free());if(!gl||dead)return;const e=gl.getExtension('WEBGL_lose_context');cv.__off=true;gl=cv=q0=null;qt=false;progs={};if(e)e.loseContext();},600);};
return {make,stat,THUMB,get lv(){return lv;},get gl(){return gl;}};
})();
