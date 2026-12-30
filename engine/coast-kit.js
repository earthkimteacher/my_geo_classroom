/* ═══ 수업용 해안 장면 도구(WebGL2, 라이브러리 없음) — 2026-12-30 ═══
   바닷가를 앞에서 잘라 본 단면(물 · 땅속)과 그 뒤로 지평선까지 이어지는 바다 · 갯벌 · 마을을 그래픽 카드로 그린다. 밀려오는 해일, 오르내리는 해수면처럼 물 높이가 바뀌는 장면에 쓴다.
   처음 쓴 수업: 지구시스템과학/II.04surge.html(표지 · 폭풍 해일 직접 해 보기 — 지진 해일 장은 바탕 GX만 씀) · II.05tide.html(표지 · 갯벌 · 조석의 용어)

   [불러오기] <head>의 deck.css 줄 뒤에  <script src="../engine/coast-kit.js"></script>   (모듈이 아니라서 파일로 직접 열어도 됨)

   [자리] 앞면(z = 0)은 장면의 px 자리와 같고, z는 뒤로 갈수록 커진다. 높이 y는 기준 해수면 = 0, 위가 +.  V = [눈의 가로 자리, 기준 해수면에서 잰 눈의 높이, 앞면까지의 거리, 기준 해수면의 화면 y] → 지평선의 화면 y = V[3] − V[1]
   [만들기]
     const S=CoastKit.scene({key:'s01', W:1920,H:1080, V:[800,250,1400,840],
       light:{LS:[-.25,.5,.83], LC:[…], AM:[…], HZ:[…], fog:[250,3800], wa:[…], wb:[…], wd:150, gl:0},   // 빛의 방향 · 색, 둘레 빛, 지평선의 색, 흐려지는 거리, 얕은 · 깊은 물의 색, 깊어지는 정도, 달(해)빛 길의 세기, rp 잔물결, sl 물결의 기울기를 키우는 정도, sh 물속 빛줄기 — 그릴 때 같은 이름으로 바꿀 수 있음
       row:{X0:-200,DX:2,N:1200},                 // 자리 X마다의 값 한 줄(물 높이 · 거품 따위). 그릴 때 row: Float32Array(N*4)
       sec:true,                                  // 앞 단면을 그릴지
       glsl:`float bed(vec2 q){…}                 // 땅의 높이(q = 가로, 뒤로 간 거리)
             float wat(vec2 q){…}                 // 물의 높이
             float foam(vec2 q,float d){…}        // 거품 0~1(d = 물의 깊이)
             vec3 sky(vec3 d){…}                  // 하늘의 색(d = 보는 방향). 물에 비치는 색에도 쓰임
             vec4 ground(vec2 q,float h,vec3 N){…}// 땅의 색, 젖은 정도 0~1
             vec3 soil(vec2 p,float d,float h){…}`,// 단면 땅속의 색(p = 가로 · 높이, d = 땅 위에서 잰 깊이)
       uni:'uniform float uQ1;',                  // 이 장의 값
       town:M=>{M.house({…});M.tree({…});…},      // 집 · 나무 · 등대(한 번만 만듦). M.part('배')로 나누면 그릴 때 parts:{배:[x,y,z,기운 각]}로 옮길 수 있음
       spill:1})                                  // 땅 위로 밀려든 물을 흙탕물로 그리는 정도
   [그리기] S.mount(상자) → 쓸 수 있으면 true.  S.draw({t, row, val:{uQ1:.3}, light:{…}, parts:{…}}) → 그렸으면 true, 못 쓰면 false(부르는 쪽이 원래 그림을 보임)
   · GLSL에서 쓸 수 있는 것: uT 시각 · nz(vec2) 부드러운 무늬 · nb(vec2) 뭉게뭉게한 무늬 · nf(vec2) 둘을 섞은 무늬(모두 0~1) · row(X) 한 줄 자료 · uLS uLC uAM uHZ · strata(p,d,색1,색2,두께,기울기) 지층 무늬
   · CoastKit.noise3() = 이음매 없는 3차원 무늬 텍스처(r 뭉게 · g 부드러움 · b 잔 뭉게), CoastKit.VQ = 화면 한 장을 덮는 꼭짓점 셰이더(vP 0~1) — 해안이 아닌 장면을 직접 짤 때
   · CoastKit.GX = 캔버스 · 셰이더 · 화질을 맡는 바탕(창에 하나). 느리면 화질을 저절로 낮추고, 그래도 느리면 원래 그림으로 돌아간다. 주소에 ?gl=0이면 쓰지 않음(확인용). CoastKit.GX.stat.gpu = 한 화면의 그래픽 카드 시간(ms) */
window.CoastKit=(()=>{
'use strict';
/* ═══ 바탕 ═══
   GX.mount(상자,너비,높이) : 장에 들어올 때 캔버스를 상자에 붙인다. 쓸 수 없는 PC·인쇄면 false → 원래 SVG 그림을 그대로 쓴다
   GX.begin() … GX.end()    : 한 프레임. 화면에 보이는 크기에 맞춰 캔버스 크기를 정하고, 느리면 화질(GX.q)을 저절로 낮추고, 그래도 느리면 원래 SVG 그림으로 돌아간다. 그래픽 카드 시간은 GX.stat.gpu(ms)
   GX.ready() : 그릴 수 있는가. GX.gen 이 바뀌면 만들어 둔 셰이더·텍스처를 다시 만들어야 한다
   발표자 보기의 작은 미리보기 창(?thumb=1)은 그린 뒤 그림만 남기고 그래픽 카드를 놓아준다(창이 여럿이라 다 잡고 있으면 브라우저가 앞의 것을 끊음)
   캔버스는 창에 하나이고 장이 바뀌면 옮겨 붙인다. 부르는 쪽의 c.loop가 장을 떠나면 멈추므로 보이지 않는 장은 그리지 않는다 */
const GX=(()=>{
  const QS=new URLSearchParams(location.search),THUMB=QS.get('thumb')==='1',stat={gpu:0,w:0,h:0,list:[]};
  let gl=null,cv=null,st=0,W=1,H=1,TQ=null,qr=null,run=false,last=0,slow=0,skip=0,prog={},box0=null,rt=0;
  const G={stat,q:1,gen:0,get gl(){return gl;},get ok(){return st>0;}};
  G.init=()=>{if(st)return st>0;st=-1;if(QS.get('print')==='1'||document.documentElement.classList.contains('print')||QS.get('gl')==='0')return false;
    cv=document.createElement('canvas');cv.className='gx';try{gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});}catch(e){}
    if(!gl)return false;TQ=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const me=cv;cv.addEventListener('webglcontextlost',()=>{if(me===cv){st=-1;cv.remove();}});st=1;G.gen++;return true;};
  const copy=()=>{const k=document.createElement('canvas');k.className='gx';k.width=cv.width;k.height=cv.height;try{k.getContext('2d').drawImage(cv,0,0);}catch(e){}cv.replaceWith(k);};
  const free=()=>{if(st<1)return;copy();const e=gl.getExtension('WEBGL_lose_context');cv=gl=qr=null;run=false;prog={};st=0;if(e)e.loseContext();};
  G.ready=()=>st>0||(st===0&&!!box0&&G.mount(box0,W,H));
  G.mount=(box,w,h)=>{if(!box||!G.init())return false;W=w;H=h;
    if(cv.parentNode&&cv.parentNode!==box)copy();   // 떠나는 장에는 마지막 모습을 남김(장이 겹쳐 바뀌는 동안 그림이 사라지지 않게)
    box.querySelectorAll(':scope>canvas.gx').forEach(e=>e.remove());box0=box;box.prepend(cv);skip=20;slow=0;return true;};
  /* 셰이더: G.prog('이름',꼭짓점,조각) — 처음 쓸 때 한 번만 만든다. 못 만들면 null */
  G.prog=(n,vs,fs)=>{if(n in prog)return prog[n];const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;\n'+s);gl.compileShader(o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){if(!gl.isContextLost())console.error(n+': '+gl.getShaderInfoLog(o));return prog[n]=null;}gl.attachShader(p,o);}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){if(!gl.isContextLost())console.error(n+': '+gl.getProgramInfoLog(p));return prog[n]=null;}
    const u={};for(let i=0,k=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<k;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace('[0]','');u[nm]=[gl.getUniformLocation(p,a.name),a.type];}return prog[n]={p,u};};
  G.use=(P,v)=>{gl.useProgram(P.p);let tu=0;for(const k in P.u){const [l,t]=P.u[k],x=v[k];if(x==null)continue;
      if(t===gl.SAMPLER_2D||t===gl.SAMPLER_3D){gl.activeTexture(gl.TEXTURE0+tu);gl.bindTexture(t===gl.SAMPLER_3D?gl.TEXTURE_3D:gl.TEXTURE_2D,x);gl.uniform1i(l,tu++);}
      else if(t===gl.FLOAT)x.length?gl.uniform1fv(l,x):gl.uniform1f(l,x);else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,x);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,x);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,x);else if(t===gl.INT)gl.uniform1i(l,x);}};
  G.tex=(w,h,ifm,fm,ty,data,lin,wrap)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,ifm,w,h,0,fm,ty,data);const f=lin?gl.LINEAR:gl.NEAREST,e=wrap?gl.REPEAT:gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,e);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
  G.begin=()=>{const s=document.getElementById('stage'),k=s?s.getBoundingClientRect().width/1920:1,q=THUMB?.5:Math.max(.5,Math.min(2,k*(devicePixelRatio||1)))*G.q,w=Math.round(W*q),h=Math.round(H*q);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}stat.w=w;stat.h=h;
    const now=performance.now(),d=now-last;last=now;if(skip>0)skip--;else if(d<1500&&!THUMB){slow=d>50?slow+5:d>26?slow+1:Math.max(0,slow-.5);if(slow>40){if(G.q>.45)G.q*=.78;else if(d>70){st=-1;cv.remove();}slow=0;skip=20;}}   // 1초쯤 계속 느리면 화질을 한 단계 낮춤. 가장 낮춰도 1초에 14번을 못 그리면 원래 그림으로
    if(TQ&&!run){if(qr){if(gl.getQueryParameter(qr,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(TQ.GPU_DISJOINT_EXT)){stat.gpu=gl.getQueryParameter(qr,gl.QUERY_RESULT)/1e6;stat.list.push(stat.gpu);if(stat.list.length>300)stat.list.shift();}gl.deleteQuery(qr);qr=null;}}
      if(!qr){qr=gl.createQuery();gl.beginQuery(TQ.TIME_ELAPSED_EXT,qr);run=true;}}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);return q;};
  G.end=()=>{if(run){gl.endQuery(TQ.TIME_ELAPSED_EXT);run=false;}if(THUMB){clearTimeout(rt);rt=setTimeout(free,500);}};
  return G;
})();

/* ── 이어 붙여도 이음매가 없는 3차원 무늬(96칸): r 뭉게(둥근 덩어리) · g 부드러운 구름 · b 잔 뭉게 ── */
const VQ=`out vec2 vP;void main(){vP=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);gl_Position=vec4(vP*2.-1.,0.,1.);}`;
const GEN=`in vec2 vP;out vec4 o;uniform float uZ;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 hh(vec3 p,float n,uint s){return vec3(pcg(uvec3(mod(p,n))+uvec3(s,s*7u,s*13u)))/4294967296.;}
float wo(vec3 p,float n,uint s){p*=n;vec3 i=floor(p),f=p-i;float d=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),q=g+hh(i+g+n,n,s)-f;d=min(d,dot(q,q));}return 1.-min(sqrt(d),1.);}
float va(vec3 p,float n,uint s){p*=n;vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,g);r+=w.x*w.y*w.z*hh(i+g+n,n,s).x;}return r;}
void main(){vec3 p=vec3(vP,uZ);o=vec4(wo(p,4.,1u)*.60+wo(p,8.,2u)*.28+wo(p,16.,3u)*.12,va(p,4.,4u)*.5+va(p,8.,5u)*.28+va(p,16.,6u)*.15+va(p,32.,7u)*.07,wo(p,8.,8u)*.55+wo(p,16.,9u)*.3+wo(p,24.,10u)*.15,1.);}`;
const N3={gen:-1,t:null};
function noise3(){const gl=GX.gl;if(N3.gen!==GX.gen){N3.gen=GX.gen;N3.t=null;}if(N3.t)return N3.t;const P=GX.prog('해안 무늬',VQ,GEN),M=96;if(!P)return null;const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,6,gl.RGBA8,M,M,M);
  const f=gl.createFramebuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,M,M);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);for(let i=0;i<M;i++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,i);GX.use(P,{uZ:(i+.5)/M});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.bindTexture(gl.TEXTURE_3D,t);gl.generateMipmap(gl.TEXTURE_3D);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R].forEach(e=>gl.texParameteri(gl.TEXTURE_3D,e,gl.REPEAT));return N3.t=t;}

/* ── 함께 쓰는 GLSL ── */
const COM=`uniform sampler3D uN;uniform sampler2D uB,uS;uniform vec4 uV,uSx;uniform vec3 uR;uniform vec2 uW,uFg;uniform float uT,uPx,uNr,uWd,uGl,uRp,uSl,uSh;uniform vec3 uLS,uLC,uAM,uHZ,uWa,uWb;
vec4 n3(vec3 p){return texture(uN,p);}float nz(vec2 p){return n3(vec3(p,.37)).g;}float nb(vec2 p){return n3(vec3(p,.61)).b;}float nf(vec2 p){return nz(p)*.6+nb(p*1.7+.3)*.4;}
vec4 row(float X){float u=clamp((X-uR.x)/uR.y,0.,uR.z-1.001);int i=int(u);return mix(texelFetch(uB,ivec2(i,0),0),texelFetch(uB,ivec2(i+1,0),0),u-float(i));}
vec4 pj(vec3 p){float w=(uV.z+p.z)/uV.z;const float wn=.70,wm=160.;float b=-2.*wm*wn/(wm-wn),a=(wm+wn)/(wm-wn);return vec4((uV.x*w+p.x-uV.x)/(uW.x*.5)-w,w-((uV.w-uV.y)*w-(p.y-uV.y))/(uW.y*.5),a*w+b,w);}
vec3 eye(){return vec3(uV.x,uV.y,-uV.z);}
vec3 gm(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 fog(vec3 c,float z){return mix(c,uHZ,(1.-exp(-max(z-uFg.x,0.)/uFg.y))*.97);}
vec4 shd(vec2 q){vec2 u=(q-uSx.xy)/uSx.zw;return any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.)))?vec4(0.):texture(uS,u);}
vec3 strata(vec2 p,float d,vec3 a,vec3 b,float th,float tl){float n=textureLod(uN,vec3(p.x/1500.,p.y/900.,.37),1.5).g-.5,ly=(d+p.x*tl+n*th*3.4)/th,id=floor(ly),f=fract(ly);vec3 g=mix(a,b,nz(vec2(id*2.9,.2)));g*=.86+.24*nb(p/110.);g*=1.-.20*smoothstep(.09,0.,min(f,1.-f));return g*(.90+.18*nb(p/38.));}
`;
const VSKY=VQ,FSKY=`in vec2 vP;out vec4 o;void main(){vec2 p=vec2(vP.x*uW.x,(1.-vP.y)*uW.y);vec3 d=normalize(vec3(p.x,uV.w-p.y,0.)-eye());o=vec4(gm(sky(d)),1.);}`;
/* 격자: 화면의 가로 · 뒤로 간 거리(가까운 곳을 촘촘히) */
const GRID=`in vec2 aP;void at(out float x,out float z){float s=mix(uNr,.012,pow(aP.y,.86));z=uV.z/s-uV.z;x=uV.x+(mix(-40.,uW.x+40.,aP.x)-uV.x)/s;}`;
const VG=GRID+`out vec3 vW;void main(){float x,z;at(x,z);vW=vec3(x,bed(vec2(x,z)),z);gl_Position=pj(vW);}`;
const FG=`in vec3 vW;out vec4 o;void main(){vec2 q=vW.xz;float z=q.y,e=2.4+z*.004;vec3 N=normalize(vec3(bed(q-vec2(e,0))-bed(q+vec2(e,0)),2.*e,bed(q-vec2(0,e))-bed(q+vec2(0,e))));
  vec4 g=ground(q,vW.y,N);vec3 D=normalize(vW-eye());vec4 S=shd(q);vec3 c=g.rgb*(uLC*max(dot(N,uLS),0.)*(1.-.75*S.r)+uAM*(.5+.5*N.y)*(1.-.35*S.r));
  /* 젖은 땅에 하늘이 비침 */
  if(g.a>.01){float far=smoothstep(200.,3000.,z);vec2 a=q/90.;const float k=.02;vec2 r=vec2(nb(a+vec2(k,0))-nb(a-vec2(k,0)),nb(a+vec2(0,k))-nb(a-vec2(0,k)))*mix(.55,.12,far);vec3 M=normalize(vec3(N.x*.35+r.x,1.,N.z*.35+r.y));float f=.03+.75*pow(1.-max(dot(M,-D),0.),4.);vec3 R=reflect(D,M);R.y=abs(R.y);c=mix(c*(1.-.35*g.a),sky(R),f*g.a);
    float az=D.x/max(D.z,.01)-uLS.x/max(uLS.z,.01);c+=uLC*uGl*g.a*.5*exp(-az*az/(.012+.02*(1.-far)))*smoothstep(.40,.64,nf(q/vec2(210.,120.)+.1))*step(.01,uLS.z);}
  o=vec4(gm(fog(c,z)),1.);}`;
/* 집 · 나무 · 배: 색의 넷째 값 = 스스로 내는 빛 */
const VM=`in vec3 aP,aN;in vec4 aC;uniform vec4 uP;out vec4 vC;void main(){vec3 p=aP,n=aN;float s=sin(uP.w),c=cos(uP.w);p=vec3(p.x*c-p.y*s,p.x*s+p.y*c,p.z)+uP.xyz;n=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);
  vec3 l=uLC*max(dot(n,uLS),0.)+uAM*(.55+.45*n.y);vC=vec4(mix(aC.rgb*l,aC.rgb*1.6,aC.a),1.);vC.rgb=fog(vC.rgb,p.z*(1.-.7*aC.a));gl_Position=pj(p);}`;
const FM=`in vec4 vC;out vec4 o;void main(){o=vec4(gm(vC.rgb),1.);}`;
/* 해수면 */
const VWT=GRID+`out vec3 vW;void main(){float x,z;at(x,z);vW=vec3(x,wat(vec2(x,z)),z);gl_Position=pj(vW);}`;
const FWT=`uniform float uSp;in vec3 vW;out vec4 o;void main(){vec2 q=vW.xz;float z=q.y,h=bed(q),d=vW.y-h;if(d<=0.)discard;vec3 D=normalize(vW-eye()),V=-D;float far=smoothstep(150.,3600.,z),e=4.+z*.006;
  vec2 sl=vec2(wat(q+vec2(e,0))-wat(q-vec2(e,0)),wat(q+vec2(0,e))-wat(q-vec2(0,e)))/(2.*e);sl*=uSl/(1.+.6*uSl*length(sl));
  vec2 a=q/310.+vec2(-uT*.030,uT*.012),b=q/118.+vec2(-uT*.052,-uT*.024);const float k=.012;vec2 r=vec2(nz(a+vec2(k,0))-nz(a-vec2(k,0)),nz(a+vec2(0,k))-nz(a-vec2(0,k)))*2.6+vec2(nb(b+vec2(k,0))-nb(b-vec2(k,0)),nb(b+vec2(0,k))-nb(b-vec2(0,k)))*.55;
  r*=uRp*mix(1.,.10,far)*smoothstep(0.,14.,d+3.);vec3 N=normalize(vec3(r.x-sl.x,1.,r.y-sl.y));
  float path=d/max(V.y,.30);vec3 T=exp(-path*vec3(.040,.0125,.0085));vec3 body=mix(uWa,uWb,smoothstep(4.,uWd,d)),bc=ground(q,h,vec3(0,1,0)).rgb;
  vec3 lt=uLC*max(dot(N,uLS),0.)+uAM*(.5+.5*N.y),l0=uLC*uLS.y+uAM;vec3 c=bc*T*.75*l0+body*(1.-T)*mix(vec3(1.),clamp(lt/max(l0,vec3(.001)),0.,1.9),.75);
  float mud=uSp*smoothstep(-6.,26.,h)*exp(-d/42.);c=mix(c,vec3(.20,.155,.095)*l0*(.7+.5*nf(q/160.)),mud*.8);
  float f=.03+.62*pow(1.-max(dot(N,V),0.),3.4);vec3 R=reflect(D,N);R.y=abs(R.y);c=mix(c,sky(R)*mix(1.,clamp(dot(N,uLS)/uLS.y,.25,2.2),.8),f*(1.-.5*mud));
  vec3 hv=normalize(uLS+V);c+=uLC*pow(max(dot(N,hv),0.),220.)*.55*(1.-far)*(1.-mud);
  float az=D.x/max(D.z,.01)-uLS.x/max(uLS.z,.01);c+=uLC*uGl*exp(-az*az/(.010+.03*(1.-far)))*(.10+smoothstep(.42,.72,nb(q/vec2(150.,70.)+vec2(uT*.02,-uT*.05))))*step(.01,uLS.z);   /* 달빛(햇빛)의 길 */
  float n=nb(q/62.+vec2(uT*.035,0.)),n2=nb(q/23.-vec2(uT*.05,uT*.02)),ed=smoothstep(9.,0.,d+(n-.5)*10.+2.*sin(uT*1.1+q.y/90.)),fo=clamp(foam(q,d)+shd(q).g*.45*uSp,0.,1.);
  float w=max(ed*(.30+.55*smoothstep(.34,.66,n2)),smoothstep(.98-fo*.92,1.34-fo*.88,n*.62+n2*.42+.30*fo)*clamp(fo*1.6,0.,1.));c=mix(c,vec3(.88,.93,.96)*(uLC*uLS.y*.62+uAM*.72),w*(1.-.8*far));
  o=vec4(gm(fog(c,z)),1.);o*=smoothstep(0.,2.,d);}`;
/* 앞 단면 */
const FQ=`in vec2 vP;out vec4 o;uniform float uQ,uSp;void main(){float x=vP.x*uW.x,py=(1.-vP.y)*uW.y,y=uV.w-py,aa=.8/uPx;vec2 q=vec2(x,0.);float h=bed(q),l=wat(q);
  float dr=smoothstep(0.,30.,l-h);l+=(1.6*sin(x/34.-uT*1.4)+1.1*sin(x/18.+uT*1.1))*dr*min(uRp,1.6);float sg=(bed(q+vec2(2,0))-bed(q-vec2(2,0)))/4.,sw=(wat(q+vec2(2,0))-wat(q-vec2(2,0)))/4.;
  float G=smoothstep(-aa,aa,(h-y)/sqrt(1.+sg*sg)),W=l>h?smoothstep(-aa,aa,(l-y)/sqrt(1.+sw*sw)):0.,A=max(G,W);if(A<(uQ<0.?.995:.004))discard;if(uQ<0.){o=vec4(0.);return;}
  vec3 l0=uLC*uLS.y+uAM;float dp=max(l-y,0.),sh=nz(vec2((x+dp*.30)/330.+uT*.010,.3+uT*.012))*.62+nb(vec2((x+dp*.30)/210.-uT*.012,.7+uT*.01))*.38;
  vec3 c=mix(uWa*1.35,uWb*.9,pow(clamp(dp/(uWd*2.4),0.,1.),.62));c+=(uWa+.06)*pow(smoothstep(.36,.78,sh),1.6)*exp(-dp/140.)*.8*uSh;c=mix(c,vec3(.32,.235,.135)*l0,uSp*smoothstep(-4.,22.,h)*exp(-max(y-h,0.)/36.)*.8);float fo=foam(q,l-h);c=mix(c,vec3(.80,.90,.95)*l0*.75,smoothstep(3.+9.*fo,1.+2.*fo,l-y)*(.55+.45*fo));
  if(G>0.)c=mix(c,soil(vec2(x,y),h-y,h)*l0,G);o=vec4(gm(c)*A,A);}`;

/* ── 집 · 나무 · 등대 · 배(면으로 된 것) ── gy(X,z) = 땅의 높이, cx(X,z) = 화면 가로 자리(해안선이 굽은 만큼) */
function mesh(gy,cx,sx){const P=[],N=[],C=[],parts=[{n:'',a:0}],T2=Math.PI*2,rn=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647;})(11);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighter';
  const blob=(x,z,rx,rz,a,col)=>{g.save();g.translate((x-sx[0])/sx[2]*1024,(z-sx[1])/sx[3]*1024);g.scale(1024/sx[2],1024/sx[3]);g.rotate(a);g.scale(rx,rz);const r=g.createRadialGradient(0,0,.35,0,0,1);r.addColorStop(0,col);r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(-1,-1,2,2);g.restore();};
  const tri=(a,b,c,col)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);[a,b,c].forEach(p=>{P.push(...p);N.push(...n);C.push(col[0],col[1],col[2],col[3]||0);});},quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
  const RF=[[.62,.13,.085],[.50,.20,.10],[.17,.27,.42],[.45,.17,.09],[.30,.31,.35]],WL=[[.90,.87,.80],[.88,.80,.66],[.82,.85,.88]],put=[];
  const M={rn,tri,quad,blob,free:(X,z,r)=>put.every(p=>Math.hypot(p[0]-X,p[1]-z)>p[2]+r),part(n){parts[parts.length-1].b=P.length/3;parts.push({n,a:P.length/3});},
    /* 집: X 바닷가에서 잰 자리, z 뒤로 간 거리, w · d · h 크기, r 지붕 높이, a 돌린 각, lit 불 켜진 창의 색 */
    house({X,z,w=56,d=48,h=40,r=24,a=0,i=0,lit}){put.push([X,z,Math.hypot(w,d)*.52]);const x=cx(X,z),y=gy(X,z)-3,ca=Math.cos(a),sa=Math.sin(a),q=(u,v,t)=>[x+u*ca-v*sa,y+t,z+u*sa+v*ca],W=w/2,D=d/2,o=4,wall=WL[i%3],roof=RF[i%5];
      [[-W,-D,W,-D],[W,-D,W,D],[W,D,-W,D],[-W,D,-W,-D]].forEach(e=>quad(q(e[0],e[1],h),q(e[2],e[3],h),q(e[2],e[3],-30),q(e[0],e[1],-30),wall));tri(q(-W,-D,h),q(0,-D,h+r),q(W,-D,h),wall);tri(q(W,D,h),q(0,D,h+r),q(-W,D,h),wall);
      const k=o*r/W;quad(q(0,-D-o,h+r+2),q(0,D+o,h+r+2),q(W+o,D+o,h-k+2),q(W+o,-D-o,h-k+2),roof);quad(q(-W-o,-D-o,h-k+2),q(-W-o,D+o,h-k+2),q(0,D+o,h+r+2),q(0,-D-o,h+r+2),roof);
      const dk=[.13,.20,.27],on=()=>lit&&rn()<.62?[...lit,1]:dk,e=-D-.5;[[-W*.70,-W*.34],[W*.34,W*.70]].forEach(([u0,u1])=>quad(q(u0,e,h*.80),q(u1,e,h*.80),q(u1,e,h*.46),q(u0,e,h*.46),on()));quad(q(-W*.16,e,h*.66),q(W*.16,e,h*.66),q(W*.16,e,0),q(-W*.16,e,0),[.30,.17,.09]);
      [[-D*.55,-D*.15],[D*.15,D*.55]].forEach(([v0,v1])=>quad(q(-W-.5,v1,h*.80),q(-W-.5,v0,h*.80),q(-W-.5,v0,h*.46),q(-W-.5,v1,h*.46),on()));
      blob(x+w*.30,z-d*.05,w*.86,d*.92,a,'#c00000');blob(x,z,w*.80,d*.84,a,'#00ff00');},
    tree({X,z,s=40}){put.push([X,z,s*.30]);const x=cx(X,z),y=gy(X,z)-2,K=9,c1=.8+.5*rn(),col=[.10*c1,.27*c1,.085*c1];for(let l=0;l<3;l++){const r=s*(.36-.08*l),y0=y+s*(.18+.27*l),y1=y0+s*.46;for(let i=0;i<K;i++){const a=i/K*T2,b=(i+1)/K*T2;tri([x+r*Math.cos(b),y0,z+r*Math.sin(b)],[x,y1,z],[x+r*Math.cos(a),y0,z+r*Math.sin(a)],col);}}
      for(let i=0;i<4;i++){const a=i/4*T2,b=(i+1)/4*T2,r=s*.05;quad([x+r*Math.cos(b),y+s*.2,z+r*Math.sin(b)],[x+r*Math.cos(a),y+s*.2,z+r*Math.sin(a)],[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[.22,.14,.08]);}blob(x+s*.16,z,s*.42,s*.36,0,'#900000');},
    /* 둥근 기둥(아래 · 위 반지름) */
    tube(x,z,y0,y1,r0,r1,col,K=20){for(let i=0;i<K;i++){const a=i/K*T2,b=(i+1)/K*T2,p=(t,y,r)=>[x+r*Math.cos(t),y,z+r*Math.sin(t)];quad(p(b,y1,r1),p(a,y1,r1),p(a,y0,r0),p(b,y0,r0),col);if(r1>0)tri([x,y1,z],p(a,y1,r1),p(b,y1,r1),col);}},
    lighthouse({X,z,h=150}){put.push([X,z,26]);const x=cx(X,z),y=gy(X,z)-4,k=h/150,w=[.86,.86,.84];M.tube(x,z,y-20,y+50*k,20*k,17*k,w);M.tube(x,z,y+50*k,y+92*k,17*k,15*k,[.62,.12,.08]);M.tube(x,z,y+92*k,y+138*k,15*k,13*k,w);M.tube(x,z,y+138*k,y+146*k,21*k,21*k,[.34,.36,.40]);M.tube(x,z,y+146*k,y+168*k,10*k,10*k,[1,.86,.46,1]);M.tube(x,z,y+168*k,y+186*k,16*k,0,[.40,.10,.07]);blob(x+14,z,30,24,0,'#a00000');return [x,y+157*k,z];},
    /* 바위(둘레가 울퉁불퉁한 덩어리): x,y,z 가운데 자리, rx·ry·rz 크기 */
    rock({x,y,z,rx,ry,rz,col=[.115,.108,.100]}){const A=12,B=6,p=[];for(let j=0;j<=B;j++){p.push([]);for(let i=0;i<A;i++){const f=j/B*Math.PI*.62,a=(i+.5*(j%2))/A*T2,q=j?.78+.40*rn():1;p[j].push([x+rx*q*Math.sin(f)*Math.cos(a),y+ry*(.9*Math.cos(f)+.10*rn()),z+rz*q*Math.sin(f)*Math.sin(a)]);}}
      const out=(a,b,c)=>{const g=.8+.4*rn(),n=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),m=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),l=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),q=n*(a[0]-x)+m*(a[1]-y+ry)+l*(a[2]-z),C=col.map(v=>v*g);q>0?tri(a,b,c,C):tri(a,c,b,C);};
      for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=(i+1)%A;if(j%2){out(p[j][i],p[j][k],p[j+1][k]);out(p[j+1][i],p[j][i],p[j+1][k]);}else{if(j)out(p[j][i],p[j][k],p[j+1][i]);out(p[j+1][i],p[j][k],p[j+1][k]);}}blob(x,z,rx*1.15,rz*1.15,0,'#a00000');},
    /* 작은 배(원점 = 배 밑 가운데) */
    boat({L=120,col=[.62,.13,.09]}){const K=14,B=L*.17,sec=u=>{const t=u*2-1,w=B*Math.pow(Math.max(0,1-Math.pow(Math.abs(t),t>0?2.2:4)),.6)*(t>0?1:.82),k=L*(.02+.09*Math.pow(Math.max(0,t),2.4)),s=L*(.15+.075*t*t+(t>0?.05*t*t:0));return {x:t*L/2,w,k,s};};
      for(let i=0;i<K;i++){const a=sec(i/K),b=sec((i+1)/K);for(const s of [1,-1]){const f=(A,Z,B2,E,c)=>s>0?quad(A,Z,B2,E,c):quad(E,B2,Z,A,c);f([a.x,a.s,-a.w*s],[b.x,b.s,-b.w*s],[b.x,b.k+(b.s-b.k)*.45,-b.w*.86*s],[a.x,a.k+(a.s-a.k)*.45,-a.w*.86*s],[.86,.86,.83]);f([a.x,a.k+(a.s-a.k)*.45,-a.w*.86*s],[b.x,b.k+(b.s-b.k)*.45,-b.w*.86*s],[b.x,b.k,0],[a.x,a.k,0],col);}
        quad([a.x,a.s-L*.035,a.w*.95],[b.x,b.s-L*.035,b.w*.95],[b.x,b.s-L*.035,-b.w*.95],[a.x,a.s-L*.035,-a.w*.95],[.42,.30,.18]);}
      const x0=-L*.30,x1=-L*.04,y0=L*.12,y1=L*.36,w=B*.62,c=[.80,.82,.82];[[x0,-w,x1,-w],[x1,-w,x1,w],[x1,w,x0,w],[x0,w,x0,-w]].forEach(e=>quad([e[0],y1,e[1]],[e[2],y1,e[3]],[e[2],y0,e[3]],[e[0],y0,e[1]],c));quad([x0-4,y1+3,w+4],[x1+6,y1+3,w+4],[x1+6,y1+3,-w-4],[x0-4,y1+3,-w-4],[.25,.33,.42]);
      quad([x0+8,y1-6,-w-.6],[x1-6,y1-6,-w-.6],[x1-6,y1-L*.12,-w-.6],[x0+8,y1-L*.12,-w-.6],[.12,.17,.22]);quad([x1+.6,y1-6,w-4],[x1+.6,y1-6,-w+4],[x1+.6,y1-L*.12,-w+4],[x1+.6,y1-L*.12,w-4],[.12,.17,.22]);M.tube(x0+(x1-x0)*.4,0,y1,y1+L*.24,1.6,1.2,[.30,.30,.30],8);},
    done(){parts[parts.length-1].b=P.length/3;return {P:new Float32Array(P),N:new Float32Array(N),C:new Float32Array(C),cv,parts};}};
  return M;}

const DEF={LS:[-.42,.70,-.52],LC:[1.02,.97,.88],AM:[.34,.42,.52],HZ:[.60,.78,.90],fog:[250,3800],wa:[.050,.330,.420],wb:[.010,.110,.255],wd:150,gl:0,rp:1,sl:2.6,sh:1};
const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
/* ── 장면 하나 ── */
function scene(def){const S={def},hd=COM+(def.uni||'')+'\n'+def.glsl+'\n',sx=def.shadow||[0,0,2400,2400],R0=def.row||{X0:0,DX:1,N:2};let r,gen=-1;
  const init=()=>{if(gen!==GX.gen){gen=GX.gen;r=undefined;}if(r!==undefined)return r;const gl=GX.gl,n=def.key+' ',R=r={N:noise3(),s:GX.prog(n+'하늘',VSKY,hd+FSKY),g:GX.prog(n+'땅',hd+VG,hd+FG),w:GX.prog(n+'해수면',hd+VWT,hd+FWT)};if(def.sec!==false)R.q=GX.prog(n+'단면',VQ,hd+FQ);if(def.town)R.m=GX.prog(n+'마을',COM+VM,COM+FM);
    if(!R.N||!R.s||!R.g||!R.w||(def.sec!==false&&!R.q)||(def.town&&!R.m))return r=null;
    const buf=(p,name,data,k)=>{const l=gl.getAttribLocation(p.p,name),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,0,0);}};
    const [NX,NZ]=def.grid||[380,220],g=new Float32Array((NX+1)*(NZ+1)*2),ix=new Uint32Array(NX*NZ*6);let k=0;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){g[k++]=i/NX;g[k++]=j/NZ;}k=0;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i;ix[k++]=a;ix[k++]=a+1;ix[k++]=a+NX+1;ix[k++]=a+1;ix[k++]=a+NX+2;ix[k++]=a+NX+1;}
    const grid=p=>{const v=gl.createVertexArray();gl.bindVertexArray(v);buf(p,'aP',g,2);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);return v;};R.vg=grid(R.g);R.vw=grid(R.w);R.n=ix.length;R.v0=gl.createVertexArray();
    let sh=null;if(def.town){const M=mesh(def.gy||(()=>0),def.cx||(X=>X),sx);def.town(M);const T=M.done();R.vm=gl.createVertexArray();gl.bindVertexArray(R.vm);buf(R.m,'aP',T.P,3);buf(R.m,'aN',T.N,3);buf(R.m,'aC',T.C,4);R.parts=T.parts;sh=T.cv;}gl.bindVertexArray(null);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);R.S=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,R.S);if(sh)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sh);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(e=>gl.texParameteri(gl.TEXTURE_2D,e,gl.CLAMP_TO_EDGE));
    R.B=GX.tex(R0.N,1,gl.RGBA32F,gl.RGBA,gl.FLOAT,new Float32Array(R0.N*4));return R;};
  S.mount=box=>GX.mount(box,def.W,def.H);
  S.draw=({t=0,row,val,light,parts}={})=>{const R=GX.ready()&&init();if(!R)return false;const gl=GX.gl,q=GX.begin(),L=Object.assign({},DEF,def.light,light);
    if(row){gl.bindTexture(gl.TEXTURE_2D,R.B);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,R0.N,1,gl.RGBA,gl.FLOAT,row);}
    const U=Object.assign({uN:R.N,uB:R.B,uS:R.S,uV:def.V,uW:[def.W,def.H],uR:[R0.X0,R0.DX,R0.N],uSx:sx,uT:t,uPx:q,uNr:def.sec===false?1.24:1.012,uLS:unit(L.LS),uLC:L.LC,uAM:L.AM,uHZ:L.HZ,uFg:L.fog,uWa:L.wa,uWb:L.wb,uWd:L.wd,uGl:L.gl,uRp:L.rp,uSl:L.sl,uSh:L.sh,uSp:def.spill||0,uQ:-1,uP:[0,0,0,0]},val);
    gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(R.v0);GX.use(R.s,U);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    if(R.q){gl.colorMask(false,false,false,false);gl.depthRange(0,0);GX.use(R.q,U);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthRange(0,1);gl.colorMask(true,true,true,true);U.uQ=1;}   // 앞면이 가리는 자리를 먼저 적어 두어 그 뒤는 계산하지 않음
    GX.use(R.g,U);gl.bindVertexArray(R.vg);gl.drawElements(gl.TRIANGLES,R.n,gl.UNSIGNED_INT,0);
    if(R.m){gl.bindVertexArray(R.vm);R.parts.forEach(p=>{if(p.b<=p.a)return;const o=p.n?(parts||{})[p.n]:[0,0,0,0];if(!o)return;U.uP=o;GX.use(R.m,U);gl.drawArrays(gl.TRIANGLES,p.a,p.b-p.a);});}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);GX.use(R.w,U);gl.bindVertexArray(R.vw);gl.drawElements(gl.TRIANGLES,R.n,gl.UNSIGNED_INT,0);
    if(R.q){gl.disable(gl.DEPTH_TEST);GX.use(R.q,U);gl.bindVertexArray(R.v0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);GX.end();return true;};
  return S;}
return {GX,scene,noise3,VQ};
})();
