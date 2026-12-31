/* ═══ 수업용 입체 구름 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   옆에서 본 단면 그림 속에 적운 · 적란운(모루구름) · 층운 · 안개와 비를 그래픽 카드로 그린다. 구름의 모양을 3D 무늬로 만들고, 시선을 따라 읽어 햇빛과 그늘을 계산한다.
   처음 쓴 수업: 지구과학/I.2.02typhoon.html(뇌우 · 집중 호우 · 우박 · 폭설) · 지구시스템과학/III.03stability.html(구름과 안개)

   [불러오기] 수업 파일 <head>에 한 줄(모듈이 아니라서 파일로 직접 열어도 불러와진다)
     <script src="../engine/cloud-kit.js"></script>      (deck.css 줄 바로 뒤)

   [쓰는 법]  CloudKit.draw(x, o) → 그렸으면 true, 못 쓰면 false(부르는 쪽이 원래 그림을 그림).  x = 2D 캔버스 맥락(좌표는 그 캔버스의 px)
     o = {t: 시각(초),
       c:[구름 목록(16개까지) {x: 가운데, y: 밑면의 높이, w: 너비, h: 밑면에서 꼭대기까지, sd: 모양 번호(같으면 늘 같은 모양),
          ty: 0 적운 · 적란운 | 1 층운(넓게 퍼진 층) | 2 안개(흐릿한 층, y = 땅),
          an: 모루구름이 퍼진 정도(0 없음 ~ 1), as: 모루가 치우친 정도(-1 왼쪽 ~ 1 오른쪽), lean: 꼭대기가 오른쪽으로 밀린 거리(px) — 층운·안개는 오른쪽 끝이 왼쪽 끝보다 높은 정도(산 사면을 따라 누운 안개), nk: 위쪽의 너비 비율(.62), fl: 밑이 넓은 정도(0~1)
          a: 진하기(0~1, 옅어지면 비쳐 보임), er: 아래부터 흩어진 정도(0~1), up: 무늬가 올라가는 빠르기(px/초), dn: 오른쪽 절반이 내려가는 빠르기(px/초), vx: 옆으로 가는 빠르기(안개 · 층운), z: 앞뒤 자리(+ 앞), dz: 앞뒤 두께의 비율(1)}],
       rain:[비 목록(6개까지) [x0,x1,y0(구름 밑),y1(땅), 세기 0~1, 기울기(아래로 가며 옆으로 밀리는 비율), 빠르기 배율]],
       fl:[x,y,밝기 0~1,반지름] 구름 속에서 번쩍이는 번개의 빛,
       sun:[x,y(위),z(앞)] 햇빛이 오는 쪽, sc:[r,g,b] 햇빛의 색, sk:[r,g,b] 위쪽 하늘빛, gd:[r,g,b] 아래쪽(그늘)의 빛, dk: 밑면을 어둡게 하는 정도(기본 1),
       tilt: 올려다보는 각(라디안, 기본 .10), clip:[x0,y0,x1,y1] 그릴 곳, a: 전체 투명도, id: 한 화면에서 여러 번 부를 때 부르는 곳마다 다른 이름(기본은 캔버스), res: 구름 그림판의 배율(기본 화질표), cell: 뭉게뭉게한 덩이의 크기(px, 기본 너비에 맞춤), ox: 구름들이 옆으로 옮겨 간 거리(px — 잔무늬가 구름과 함께 가게)}
   · 구름 하나의 up · dn은 그림 속 상승 · 하강 기류 화살표와 같은 방향으로 줄 것(무늬가 실제로 그쪽으로 움직임)
   · 느리면 CloudKit.lv를 저절로 올려(0~3) 작게 그리고, 가장 낮은 화질로도 느리면 false를 돌려준다. 주소에 ?lv=0~3이면 고정(확인용)
   · CloudKit.stat.gpu = 한 화면의 그래픽 카드 시간(ms, 그 화면에서 부른 것을 모두 더함). 미리보기 창(?thumb=1)에서는 그린 뒤 그래픽 카드를 놓아준다 */
window.CloudKit=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),TH=QS.get('thumb')==='1',CALM=TH||QS.get('still')==='1'||QS.get('print')==='1',FIX=QS.has('lv');
const LV=[{px:1,vol:.70,n:72,nx:256,ny:128,nz:48},{px:.85,vol:.52,n:54,nx:192,ny:96,nz:40},{px:.7,vol:.40,n:42,nx:160,ny:80,nz:32},{px:.55,vol:.28,n:30,nx:128,ny:64,nz:24}];
const stat={gpu:0,init:0,err:''},MAXC=16,MAXR=6;let G=null,dead=false,lv=Math.min(3,Math.max(0,+(QS.get('lv')||(TH?2:0)))),rel=0;
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
`,VS=HEAD+`out vec2 vP;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vP=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
/* 이어 붙는 3D 무늬: r 뭉게(둥근 덩이) · g 부드러운 구름 · b 잔 덩이 */
const F_N=HEAD+`uniform float uZ;in vec2 vP;out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(n*7)))*(1./4294967296.);}
float vor(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 g=ivec3(x,y,z);vec3 q=vec3(g)+h(i+g,n)-f;d=min(d,dot(q,q));}return 1.-min(1.,sqrt(d));}
float val(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 g=ivec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,vec3(g));s+=w.x*w.y*w.z*h(i+g,n).x;}return s;}
void main(){vec3 p=vec3(vP,uZ);float a=vor(p,4),b=vor(p,8),c=vor(p,16),v=val(p,4)*.5+val(p,8)*.3+val(p,16)*.2;o=vec4(a*.62+b*.26+c*.12,v,b*.6+c*.4,a);}`;
const COM=HEAD+`uniform sampler3D uN,uV,uL;uniform sampler2D uC;uniform vec3 uB0,uB1,uS;uniform float uT,uCell;in vec2 vP;
const float TAU=6.2831853;
/* 흐르는 무늬: 자리마다 빠르기가 다르면(왼쪽은 오르고 오른쪽은 내려감) 두 무늬를 번갈아 섞어 찢어지지 않게 */
vec4 flow3(vec3 p,vec3 v,float k){const float P=6.;float a=fract(uT/P),b=fract(uT/P+.5),w=abs(1.-2.*a);vec4 m=textureLod(uN,p-v*(a-.5)*P*k,0.),n=textureLod(uN,p-v*(b-.5)*P*k+vec3(.37,.19,.53),0.);return .5+((m-.5)*(1.-w)+(n-.5)*w)/sqrt((1.-w)*(1.-w)+w*w);}
`;
/* 구름의 모양: r 표면까지의 정도(0.5보다 크면 구름 속), g 진하기, b 무늬의 위아래 빠르기, a 부드러운 정도 */
const F4=`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;uniform float uZ,uDz;
`,END4=`void main(){o0=one(uZ);o1=one(uZ+uDz);o2=one(uZ+2.*uDz);o3=one(uZ+3.*uDz);}`;   // 한 번에 네 층씩 그림
const F_V=COM+F4+`uniform int uNc;uniform vec4 uA[${MAXC}],uD[${MAXC}],uE[${MAXC}],uG[${MAXC}],uH[${MAXC}];
vec4 one(float zz){vec3 p=mix(uB0,uB1,vec3(vP,zz));float F=-1.,De=0.,Ve=0.,So=0.;
 for(int i=0;i<uNc;i++){vec4 A=uA[i],D=uD[i],E=uE[i],Q=uG[i],H=uH[i];   // A x,밑면,반지름,높이 · D an,as,lean,nk · E a,er,up,dn · Q sd,ty,z,dz · H fl,vx
  vec3 q=p-vec3(A.x,A.y,Q.z);float R=A.z,sh=Q.y>.5?D.z*.5*clamp(q.x/R,-1.3,1.3):0.;q.y-=sh;float v=q.y/A.w;if(v<-.35||v>1.5)continue;q.z/=Q.w;vec3 sd=vec3(Q.x*.137,Q.x*.291,Q.x*.413);float f,so=0.,ve=0.;
  if(Q.y<.5){
   q.x-=D.z*pow(max(v,0.),1.15);if(abs(q.x)>R*(1.7+D.x*2.8))continue;float r=length(q.xz)/R,s=q.x/R;
   ve=E.w>0.?mix(E.z,-E.w,smoothstep(-.12,.30,s)):E.z;ve*=smoothstep(-.05,.2,v);
   float k=1./(R*3.1);vec4 n=E.w>0.?flow3(q*k+sd,vec3(0.,ve,0.),k):textureLod(uN,(q-vec3(0.,ve*uT,0.))*k+sd,0.);
   float vd=mix(.42,.90,step(.02,D.x)*smoothstep(0.,.35,D.x)),pr=mix(1.,D.w,smoothstep(.02,.70,v))+H.x*.30*smoothstep(.42,.02,v),z=clamp((v-vd)/(1.-vd),0.,1.);
   f=pr*sqrt(max(0.,1.-z*z))*.98-r;f+=((n.r-.50)*1.02+(n.b-.5)*.22)*smoothstep(-.02,.16,v);
   f-=smoothstep(pr+.06,pr+.50,r)*1.3;f=min(f,(v+(n.g-.5)*.05)*A.w/R*2.6);f-=smoothstep(.98,1.16,v)*1.5;
   f-=E.y*(1.0*smoothstep(.75,.0,v)+.10)*(.35+1.1*(1.-n.g));so=.62*E.y;
   if(D.x>.01){vec2 e=vec2(q.x-D.y*R*D.x*1.5,q.z);float ra=length(e*vec2(1.,1.25))/R,RA=.55+D.x*2.05,u=ra/RA,w=textureLod(uN,vec3(q.x*.45,q.y*1.6,q.z*.45)*k*1.35+sd.zxy+vec3(-uT*.0035*sign(q.x)*0.,0.,0.),0.).g-.5,w2=textureLod(uN,vec3(q.x*.8,q.y*2.2,q.z*.8)*k*2.6+sd.yzx,0.).g-.5;
    float vc=.925+.030*u,ta=mix(.115,.030,smoothstep(.1,1.,u)),g=(1.-abs(v-vc)/ta)*.42;g=min(g,(1.-u)*1.7);g+=w*.80+w2*.55*smoothstep(.2,.8,u);g-=smoothstep(.9,1.05,v)*.9;
    if(g>f){so=mix(so,.55,smoothstep(.15,.6,u));ve*=.25;}f=max(f,g);}
  }else if(Q.y<1.5){
   float e=(R-abs(q.x))/A.w;if(e<-1.)continue;vec3 c=vec3(q.x-H.y*uT,q.y+sh,q.z);float k=1./(A.w*7.);vec4 n=textureLod(uN,vec3(c.x*.62,c.y,c.z*.8)*k+sd,0.);float m=textureLod(uN,vec3(c.x*.35,.3,c.z*.5)*k*.6+sd.zxy,0.).g-.5;
   f=.62-abs(v-.46)*1.25;f=min(f,e*.55);f+=(n.r-.52)*.85*mix(.35,1.,smoothstep(.1,.6,v))+m*.75;f=min(f,(v+.04+(n.g-.5)*.16)*2.6);f-=E.y*(1.-n.g)*1.2;so=.30;
  }else{
   float e=(R-abs(q.x))/A.w;if(e<-1.)continue;vec3 c=vec3(q.x-H.y*uT,q.y+sh-E.z*uT*.4,q.z);float k=1./(A.w*4.2);float n=textureLod(uN,vec3(c.x*.42,c.y*1.1,c.z*.6)*k+sd,0.).g-.5,m=textureLod(uN,vec3(c.x*1.1,c.y*2.1,c.z)*k+sd.yzx,0.).g-.5;
   f=(1.-max(v,0.))*.85-.12;f=min(f,e*.5);f+=n*1.15+m*.5;f=min(f,(v+.18)*3.);so=1.;
  }
  if(f>F){F=f;De=E.x;Ve=ve;So=so;}}
 return vec4(clamp(F*.5+.5,0.,1.),clamp(De,0.,1.),clamp(Ve/160.+.5,0.,1.),So);}
`+END4;
/* 햇빛: 칸마다 해 쪽으로 걸어가며 가로막는 구름을 더함(r), 위쪽 하늘이 가려진 정도(g) */
const F_L=COM+F4+`float den(vec3 p,float l){vec3 u=(p-uB0)/(uB1-uB0);if(any(lessThan(u,vec3(0.)))||any(greaterThan(u,vec3(1.))))return 0.;vec4 c=textureLod(uV,u,l);return smoothstep(.48,.66,c.r)*c.g*mix(1.,.35,c.a);}
vec4 one(float zz){vec3 p=mix(uB0,uB1,vec3(vP,zz));float s=0.,d=uCell*.16;vec3 q=p;for(int i=0;i<11;i++){q+=uS*d;s+=den(q,1.)*d;d*=1.18;}
 float a=0.;d=uCell*.30;q=p;for(int i=0;i<6;i++){q+=vec3(0.,1.,.18)*d;a+=den(q,1.)*d;d*=1.35;}
 float e=s/uCell;return vec4(exp(-e*3.1)*.76+exp(-e*.75)*.24,exp(-a/uCell*.85),0.,1.);}
`+END4;
/* 구름: 시선을 따라 걸으며 쌓음 */
const F_M=COM+`out vec4 o;uniform vec4 uR0,uFl;uniform vec3 uSc,uSk,uGd;uniform float uNs,uTi,uDk,uOx;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 s=mix(uR0.xy,uR0.zw,vec2(vP.x,vP.y));float ds=(uB1.z-uB0.z)/uNs,T=1.,j=ign(gl_FragCoord.xy);vec3 c=vec3(0.),iv=1./(uB1-uB0);
 for(int i=0;i<96;i++){if(float(i)>=uNs||T<.015)break;float z=uB1.z-(float(i)+j)*ds;vec3 p=vec3(s.x,s.y-z*uTi,z),u=(p-uB0)*iv;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)continue;
  vec4 V=textureLod(uV,u,0.);if(V.r<.36||V.g<.004)continue;float f=V.r*2.-1.,ve=(V.b-.5)*160.,so=V.a,k=1./(uCell*4.6);p.x-=uOx;
  vec4 n=flow3(p*k,vec3(0.,ve,0.),k);float g=f-(.60-n.r)*mix(.62,.30,so);if(g>-.16&&g<.34)g-=(.55-textureLod(uN,p*k*3.4-vec3(0.,ve*k*3.4*uT*.25,0.),0.).r)*mix(.34,.10,so);
  g-=(.5-n.g)*so*.55;float d=smoothstep(0.,mix(.13,.95,so),g);if(d<.004)continue;
  float al=1.-exp(-d*V.g*V.g*ds*mix(.16,.020,sqrt(so))*mix(1.,.6,1.-V.g));vec2 L=textureLod(uL,u,0.).rg;float up=clamp((p.y-uB0.y)*iv.y,0.,1.),cr=.74+.42*smoothstep(.25,.72,n.r);
  vec3 l=uSc*L.r*(.20+.46*n.r+.14*n.b)+mix(uGd,uSk,smoothstep(0.,1.,L.g))*mix(1.,mix(.62,1.,L.g),uDk)*cr;p.x+=uOx;l+=vec3(.95,.97,1.15)*uFl.z*exp(-dot(p-vec3(uFl.xy,0.),p-vec3(uFl.xy,0.))/(uFl.w*uFl.w));
  c+=T*al*l;T*=1.-al;}
 o=vec4(c,1.-T);}`;
/* 합치기: 비 → 구름 */
const F_C=COM+`out vec4 o;uniform vec4 uR0;uniform vec2 uPx;uniform int uNr;uniform vec4 uW[${MAXR}],uX[${MAXR}];uniform float uAl;
float hsh(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
void main(){vec2 s=mix(uR0.xy,uR0.zw,vP);vec4 r=vec4(0.);
 for(int i=0;i<uNr;i++){vec4 W=uW[i],X=uX[i];float v=(W.z-s.y)/(W.z-W.w);if(v<-.06||v>1.)continue;float x=s.x-X.y*(W.z-s.y),u=(x-W.x)/(W.y-W.x);if(u<-.1||u>1.1)continue;
  float w=textureLod(uN,vec3(x/420.,s.y/2600.+uT*.05*X.z,float(i)*.21+.1),0.).g-.5,e=smoothstep(0.,.17,u+w*.10)*smoothstep(1.,.83,u+w*.10),en=e*smoothstep(-.06,.03,v)*smoothstep(1.,.985,v)*X.x;
  float ve=X.x*smoothstep(0.,.36,u+w*.10)*smoothstep(1.,.64,u+w*.10)*smoothstep(-.06,.20,v)*smoothstep(1.,.985,v)*(.16+.14*smoothstep(.6,.0,v)+.20*w);r=vec4(vec3(.60,.72,.83)*ve,ve)+r*(1.-ve);
  for(int l=0;l<3;l++){float L=float(l),cw=mix(9.,15.,L*.5),gx=x/cw+L*7.3,id=floor(gx),hs=hsh(id+L*31.),hl=hsh(id*1.7+L*11.),ln=mix(34.,62.,hl)*(.7+.3*L),pe=ln*mix(4.2,2.0,X.x),fy=fract((s.y+uT*X.z*mix(520.,780.,hl)*(.75+.25*L))/pe+hs*9.),fx=abs(fract(gx)-mix(.3,.7,hl))*cw;
   float a=step(hsh(id*3.1+L*5.+floor((s.y+uT*X.z*mix(520.,780.,hl)*(.75+.25*L))/pe+hs*9.)*.37),mix(.35,.95,X.x))*smoothstep(ln/pe,ln/pe-.05,fy)*smoothstep(-.02,.10,fy)*smoothstep(1.2+.45*L,.35+.45*L,fx)*en*mix(.50,.92,L*.5);r=vec4(vec3(.88,.96,1.)*a,a)+r*(1.-a);}}
 vec4 c=(texture(uC,vP)*2.+texture(uC,vP+uPx*vec2(.7,.45))+texture(uC,vP+uPx*vec2(-.45,.7))+texture(uC,vP+uPx*vec2(-.7,-.45))+texture(uC,vP+uPx*vec2(.45,-.7)))/6.;
 o=(c+r*(1.-c.a))*uAl;}`;
function init(){const T0=performance.now(),cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl){dead=true;return null;}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(G&&G.cv===cv){G=null;dead=!TH;}});
  const mk=(t,s)=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);return q;},vs=mk(gl.VERTEX_SHADER,VS),pr=s=>{const p=gl.createProgram(),f=mk(gl.FRAGMENT_SHADER,s);gl.attachShader(p,vs);gl.attachShader(p,f);gl.linkProgram(p);return {p,f,u:{}};},P={N:pr(F_N),V:pr(F_V),L:pr(F_L),M:pr(F_M),C:pr(F_C)};
  for(const k in P)if(!gl.getProgramParameter(P[k].p,gl.LINK_STATUS)){stat.err=k+': '+(gl.getShaderInfoLog(P[k].f)||gl.getProgramInfoLog(P[k].p));console.warn('구름 도구 '+stat.err);dead=true;return null;}
  const g={cv,gl,TQ:gl.getExtension('EXT_disjoint_timer_query_webgl2'),fb:gl.createFramebuffer(),f4:gl.createFramebuffer(),lv:-1,qs:[]};let cur;
  g.use=k=>{cur=P[k];gl.useProgram(cur.p);};const loc=k=>{let l=cur.u[k];if(l===undefined)l=cur.u[k]=gl.getUniformLocation(cur.p,k);return l;};
  g.set=q=>{for(const k in q){const l=loc(k);if(!l)continue;const v=q[k];if(typeof v==='number')gl.uniform1f(l,v);else gl['uniform'+v.length+'fv'](l,v);}};g.seti=(k,v)=>{const l=loc(k);if(l)gl.uniform1i(l,v);};g.arr=(k,v)=>{const l=loc(k);if(l)gl.uniform4fv(l,v);};
  g.tex=(k,t,i,d3)=>{const l=loc(k);if(!l)return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(d3?gl.TEXTURE_3D:gl.TEXTURE_2D,t);gl.uniform1i(l,i);};g.quad=()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  g.t3=(f,w,h,d,wrap,mip)=>{const t=gl.createTexture(),I=(a,b)=>gl.texParameteri(gl.TEXTURE_3D,a,b),W=wrap?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,mip||1,f,w,h,d);I(gl.TEXTURE_MIN_FILTER,mip>1?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR);I(gl.TEXTURE_MAG_FILTER,gl.LINEAR);I(gl.TEXTURE_WRAP_S,W);I(gl.TEXTURE_WRAP_T,W);I(gl.TEXTURE_WRAP_R,W);return t;};
  g.slices=(t,w,h,d)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb);gl.viewport(0,0,w,h);for(let q=0;q<d;q++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,q);g.set({uZ:(q+.5)/d});g.quad();}gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);};
  g.slices4=(t,w,h,d)=>{const A=[0,1,2,3].map(i=>gl.COLOR_ATTACHMENT0+i);gl.bindFramebuffer(gl.FRAMEBUFFER,g.f4);gl.viewport(0,0,w,h);gl.drawBuffers(A);g.set({uDz:1/d});for(let q=0;q<d;q+=4){A.forEach((a,i)=>gl.framebufferTextureLayer(gl.FRAMEBUFFER,a,t,0,q+i));g.set({uZ:(q+.5)/d});g.quad();}A.forEach(a=>gl.framebufferTexture2D(gl.FRAMEBUFFER,a,gl.TEXTURE_2D,null,0));gl.bindFramebuffer(gl.FRAMEBUFFER,null);};
  g.mip=t=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,t);gl.generateMipmap(gl.TEXTURE_3D);};
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);g.N=g.t3(gl.RGBA8,64,64,64,true,1);g.use('N');g.slices(g.N,64,64,64);
  stat.init=performance.now()-T0;return g;}
/* 화질에 맞춘 그림판 */
function level(g){if(g.lv===lv)return;const gl=g.gl,q=LV[lv];[g.V,g.L].forEach(t=>t&&gl.deleteTexture(t));g.V=g.t3(gl.RGBA8,q.nx,q.ny,q.nz,false,3);g.L=g.t3(gl.RG8,q.nx>>1,q.ny>>1,q.nz>>1,false,1);g.lv=lv;}
function board(g,w,h,vw,vh){const gl=g.gl,q=LV[lv],up=v=>Math.ceil(v/64)*64;if(g.cv.width<w||g.cv.height<h||g.big>40){g.cv.width=up(g.big>40?w:Math.max(w,g.cv.width));g.cv.height=up(g.big>40?h:Math.max(h,g.cv.height));g.big=0;}g.big=(g.cv.width*g.cv.height>4*w*h)?(g.big||0)+(CALM?0:0):0;
  if(!g.C||g.cw<vw||g.ch<vh){if(g.C)gl.deleteTexture(g.C);g.cw=up(Math.max(vw,g.cw||0));g.ch=up(Math.max(vh,g.ch||0));g.C=null;}
  if(!g.Cs)g.Cs={};const k=vw+'x'+vh;if(!g.Cs[k]){const ks=Object.keys(g.Cs);if(ks.length>5){ks.forEach(e=>gl.deleteTexture(g.Cs[e]));g.Cs={};}const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,vw,vh);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,a[0],a[1]));g.Cs[k]=t;}g.C=g.Cs[k];}
/* 그리는 간격이 길면(평균 45 ms를 넘는 일이 3초 이어지면) 한 단계씩 낮춤. 1초 30번으로 묶인 화면은 느린 것으로 보지 않음. 괜찮아지면 되돌리고, 되돌린 뒤 또 느려지면 기다리는 시간을 두 배로 */
let last=0,avg=16,slow=0,fast=0,need=6000,up=0,big=0,fr=-1,sum=0;const down=()=>{slow=0;big=0;avg=16;fast=0;if(up){need*=2;up=0;}if(lv<3)lv++;else dead=true;};
function pace(){if(window.DeckQ)DeckQ.see('cloud',lv);if(FIX||CALM)return;const now=performance.now(),dt=now-last;if(dt<4)return;last=now;if(dt>400){avg=16;if(dt<4000&&++big>3)down();return;}big=0;avg=avg*.92+dt*.08;if(avg>(lv<3?45:70)){fast=0;slow+=dt;if(slow>(lv<3?3000:4000))down();}else{slow=Math.max(0,slow-dt*.5);if(lv>0&&avg<36){fast+=dt;if(fast>need){lv--;fast=0;up=1;}}}}
function on(){if(dead)return false;if(!G)try{G=init();}catch(e){dead=true;stat.err=String(e);console.warn(e);}return !!G;}
const num=(v,d)=>v==null?d:v;
function draw(x,o){const list=(o.c||[]).filter(c=>num(c.a,1)>.01&&c.w>1&&c.h>1).slice(0,MAXC),rn=(o.rain||[]).filter(r=>r[4]>.01&&r[3]>r[2]).slice(0,MAXR);if(!on())return false;if(!list.length&&!rn.length)return true;
  const g=G,gl=g.gl,W=x.canvas.width,H=x.canvas.height,ti=Math.tan(num(o.tilt,.10)),q=LV[lv];pace();level(g);
  /* 구름을 담는 상자와 그릴 곳 */
  let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9,Dz=20,mw=0;list.forEach(c=>{const ty=c.ty||0,R=c.w/2,an=c.an||0,dz=c.dz||1,l=ty?0:c.lean||0,sl=ty?Math.abs(c.lean||0)*.6:0,fr=ty?R+c.h*.75:Math.max(R*1.34*(1+.12*(c.fl||0)),an>.01?R*(.55+an*2.05)*1.05:0),as=(c.as||0)*R*an*1.5;bx0=Math.min(bx0,c.x-fr+Math.min(0,as)+Math.min(0,l));bx1=Math.max(bx1,c.x+fr+Math.max(0,as)+Math.max(0,l));by0=Math.min(by0,c.y-c.h*(ty?1.35:1.20)-sl);by1=Math.max(by1,c.y+(ty?c.h*.2:6)+sl);Dz=Math.max(Dz,Math.abs(c.z||0)+(ty?Math.min(R,c.h*2.2)*dz:R*(an>.01?Math.min(1.9,.5+an*1.5):1.18)*dz));mw=Math.max(mw,ty?Math.min(c.w*.8,c.h*4):c.w);});
  if(!list.length){bx0=0;bx1=1;by0=0;by1=1;}const cell=o.cell||(mw<300?mw*.24:72+(mw-300)*.07),py=Dz*ti;let x0=list.length?bx0:1e9,y0=list.length?by0-py:1e9,x1=list.length?bx1:-1e9,y1=list.length?by1+py:-1e9;rn.forEach(r=>{const s=(r[5]||0)*(r[3]-r[2]);x0=Math.min(x0,r[0]-20+Math.min(0,s));x1=Math.max(x1,r[1]+20+Math.max(0,s));y0=Math.min(y0,r[2]-10);y1=Math.max(y1,r[3]);});
  const cl=o.clip||[0,0,W,H];x0=Math.floor(Math.max(x0,cl[0],0));y0=Math.floor(Math.max(y0,cl[1],0));x1=Math.ceil(Math.min(x1,cl[2],W));y1=Math.ceil(Math.min(y1,cl[3],H));if(x1-x0<2||y1-y0<2)return true;
  if(cl[0]>bx0-400&&bx0<x0-60)bx0=x0-60;if(bx1>x1+60)bx1=x1+60;   // 화면 밖으로 멀리 나간 부분은 담지 않음(무늬 칸을 아낌)
  const el=x.canvas.getBoundingClientRect?x.canvas.getBoundingClientRect().width/(x.canvas.offsetWidth||W)*((x.canvas.offsetWidth||W)/W)*(window.devicePixelRatio||1):1,sc=(CALM?1:Math.min(1,Math.max(.45,el||1)))*q.px,w=Math.max(2,Math.round((x1-x0)*sc)),h=Math.max(2,Math.round((y1-y0)*sc)),vr=(o.res||q.vol)*(CALM&&!TH?1.25:1),vw=Math.max(2,Math.ceil((x1-x0)*vr/16)*16),vh=Math.max(2,Math.ceil((y1-y0)*vr/16)*16);board(g,w,h,vw,vh);
  if(!CALM){const f=performance.now();g.qs=g.qs.filter(e=>{if(!gl.getQueryParameter(e.q,gl.QUERY_RESULT_AVAILABLE))return true;if(!gl.getParameter(g.TQ.GPU_DISJOINT_EXT)){if(e.f!==fr){if(fr>=0)stat.gpu=sum;fr=e.f;sum=0;}sum+=gl.getQueryParameter(e.q,gl.QUERY_RESULT)/1e6;}gl.deleteQuery(e.q);return false;});if(f-(g.ft||0)>5){g.ft=f;g.fn=(g.fn||0)+1;}}
  let tq=null;if(!CALM&&g.TQ&&g.qs.length<24){tq=gl.createQuery();gl.beginQuery(g.TQ.TIME_ELAPSED_EXT,tq);}
  /* 모양과 햇빛은 한 화면씩 번갈아 다시 만듦(구름은 천천히 바뀌므로 표가 나지 않음). 모양을 만들 때의 상자를 그대로 씀 */
  const id=o.id!=null?o.id:x.canvas,keep=!CALM&&g.bk&&g.bk.id===id&&g.bk.lv===lv&&g.bk.n===list.length&&performance.now()-g.bk.at<200,ph=keep?(g.bk.ph=1-g.bk.ph):2;if(!keep)g.bk={id,lv,n:list.length,ph:1};g.bk.at=performance.now();
  if(ph!==1)g.bk.b=[[bx0,-by1,-Dz],[bx1,-by0,Dz],cell];
  const s=o.sun||[-.52,.66,.54],sl=Math.hypot(...s),U={uB0:g.bk.b[0],uB1:g.bk.b[1],uS:s.map(v=>v/sl),uT:o.t||0,uCell:g.bk.b[2]},R0=[x0,-y1,x1,-y0],F=o.fl||[0,0,0,1];
  gl.disable(gl.SCISSOR_TEST);
  if(list.length){const A=[],D=[],E=[],Q=[],K=[];list.forEach(c=>{A.push(c.x,-c.y,c.w/2,c.h);D.push(c.an||0,c.as||0,c.lean||0,num(c.nk,.62));E.push(num(c.a,1),c.er||0,num(c.up,0),c.dn||0);Q.push(num(c.sd,1),c.ty||0,c.z||0,c.dz||1);K.push(c.fl||0,c.vx||0,0,0);});
    if(ph!==1){g.use('V');g.tex('uN',g.N,0,1);g.set(U);g.seti('uNc',list.length);[['uA',A],['uD',D],['uE',E],['uG',Q],['uH',K]].forEach(e=>g.arr(e[0],e[1]));g.slices4(g.V,q.nx,q.ny,q.nz);g.mip(g.V);}
    if(ph!==0){g.use('L');g.tex('uN',g.N,0,1);g.tex('uV',g.V,1,1);g.set(U);g.slices4(g.L,q.nx>>1,q.ny>>1,q.nz>>1);}}
  gl.bindFramebuffer(gl.FRAMEBUFFER,g.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,g.C,0);gl.viewport(0,0,vw,vh);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(list.length){g.use('M');g.tex('uN',g.N,0,1);g.tex('uV',g.V,1,1);g.tex('uL',g.L,2,1);g.set(U);g.set({uR0:R0,uFl:[F[0],-F[1],F[2]||0,F[3]||200],uSc:o.sc||[1.0,.985,.95],uSk:o.sk||[.45,.51,.59],uGd:o.gd||[.35,.42,.53],uNs:q.n,uTi:ti,uDk:num(o.dk,1),uOx:o.ox||0});g.quad();}
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
  g.use('C');g.tex('uN',g.N,0,1);g.tex('uC',g.C,3);g.set(U);g.set({uR0:R0,uPx:[1/vw,1/vh],uAl:num(o.a,1)});g.seti('uNr',rn.length);if(rn.length){g.arr('uW',rn.flatMap(r=>[r[0],r[1],-r[2],-r[3]]));g.arr('uX',rn.flatMap(r=>[r[4],r[5]||0,r[6]||1,0]));}g.quad();gl.disable(gl.SCISSOR_TEST);
  if(tq){gl.endQuery(g.TQ.TIME_ELAPSED_EXT);g.qs.push({q:tq,f:g.fn||0});}
  x.drawImage(g.cv,0,g.cv.height-h,w,h,x0,y0,x1-x0,y1-y0);
  if(TH){clearTimeout(rel);rel=setTimeout(()=>{if(G){const e=G.gl.getExtension('WEBGL_lose_context');G=null;if(e)e.loseContext();}},1500);}
  return true;}
return {draw,on,stat,LV,get lv(){return lv;},set lv(v){lv=v;}};
})();
