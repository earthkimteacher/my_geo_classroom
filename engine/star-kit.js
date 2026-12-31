/* ═══ 수업용 '잘라 본 별' 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   표면이 끓는 별을 공으로 그리고, 앞쪽을 도려내 속의 층을 보인다. 도려낸 각을 바꾸면 입체 단면 ↔ 동심원 단면 ↔ 4분의 1만 도려낸 모습이 끊기지 않고 이어진다.
   neb-kit.js(그림판)에 끼워 쓰는 묶음. 처음 쓴 수업: 통합과학1/II.1.2stars.html

   [불러오기] 수업 파일 <head>에서 gl-kit.js · neb-kit.js 다음 줄

   [쓰는 법]  자리와 크기는 모두 무대 px(1920×1080, y는 아래로). 입자(atom-kit.js)와 같은 방식
     const S=StarKit(()=>N);                       // N = NebKit(K)
     프레임마다: S.clear(); S.star({x,y,r,T:3400,open:48,lay:[…]}); …      넣은 순서대로 그려짐(나중 것이 위)
     N.frame({cam,items:[바탕, S, A],time:t});     // S 자신이 그릴 물체
   [별 하나]  S.star(o)
     x,y,r  자리와 반지름        a 불투명도(기본 1)
     T 표면 색을 정하는 온도(K). 화면에서 1500 주황빛 붉은 거성 · 2000 주황 · 2700 노란 별 · 3200 살구빛 흰 별 · 12000 푸른 별로 보임, br 1.7쯤이 알맞음(화면 색에 맞춘 값이라 실제 표면 온도로 쓰지 말 것)   br 표면 밝기(1)   cv 쌀알 무늬의 촘촘함(기본 2.2, 거성은 .8)   spin 표면이 돈 각(라디안)
     glow 둘레의 빛(기본 .5, 0이면 없음)   gr 둘레 빛이 퍼지는 거리(기본 1 = 반지름만큼)
     open 도려낸 각(°): 0 자르지 않음 · 45쯤 입체 단면 · 90 앞쪽 절반을 잘라 동심원으로 보임
     yaw 도려낸 곳이 향하는 쪽(°, + 오른쪽)   el 위에서 내려다본 각(°, 기본 14, open 90이면 0을 권함)   top:1 위쪽 절반만 도려냄(yaw 45·open 45와 함께면 오른쪽 위 4분의 1)
     lay [{r:바깥 반지름(0~1, 안쪽 층부터), c:'#색', m:0 그냥 | 1 핵융합이 일어나 빛남, k:밝기(1)}…]  8개까지, 마지막 r은 1
     burn [[반지름 0~1, 굵기 0~1, 세기], …]  층의 경계에서 일어나는 핵융합(빛나는 껍질) 6개까지
     ball 이 반지름(0~1) 안쪽은 자르지 않고 공으로 남김(0 = 없음). 가운데 층의 반지름을 넣으면 중심부가 공으로 보이고, 줄이면 속이 열린다
     li 단면의 밝기(기본 1)   pl 두꺼운 층에 안팎으로 오르내리는 기체의 결과 중심부에서 번지는 빛(0~1)   box [x0,y0,x1,y1] 이 네모 안에만 그림(무대 px)
     m은 0~1 사이의 값도 됨(핵융합이 켜지고 꺼지는 중간). 위쪽 앞을 모두 도려낸 모습은 open 90 · top 1 · yaw 0 · el 24쯤(뒤의 반원 면 + 아래의 판)
   [이름표 자리]  S.at(o, d, 각도, 면) → [x,y] : 단면 위 중심에서 d(0~1)만큼, 각도(° 0 옆 · 90 위), 면(1 오른쪽 · -1 왼쪽)
   [고정 그림]  S.svg(그룹, 도우미)  그래픽 카드를 못 쓰거나 인쇄일 때 지금 담긴 별을 SVG로. 도우미 = (태그,속성,부모)→요소
   [같은 색 쓰기]  StarKit.tone('#색') → 다른 셰이더에서 단면과 같은 색으로 보이게 할 때 넣을 빛의 세기 [r,g,b]
   [알아 둘 것]  단면은 빛을 받는 돌이 아니라 스스로 빛나는 기체라 그늘을 약하게 둔다. 층의 두께는 부르는 쪽이 정하므로 과장했으면 각주에 밝힌다 */
window.StarKit=(()=>{
'use strict';
const D=Math.PI/180,memo={},lin=c=>memo[c]||(memo[c]=[1,3,5].map(i=>Math.pow(parseInt(c.slice(i,i+2),16)/255,2.2)));
/* 층의 색 맞춤: 그림판이 밝기를 화면에 맞출 때(gl-kit의 tone — 1-exp(-빛) + 채도 1.24) 밝은 빨강이 눌려 금색이 초록빛 노랑으로 기울던 것을, 그 식을 거꾸로 풀어 밝기 1에서 지정한 #색에 가깝게 나오게 함(어두운 빨강은 넓은 면에서 탁해 보이지 않게 채도를 조금 더함) */
const memo2={},tone=c=>memo2[c]||(memo2[c]=(()=>{const q=lin(c),k=Math.min(1,.88/Math.max(...q)),L=(q[0]*.2126+q[1]*.7152+q[2]*.0722)*k,T=q.map(v=>Math.max(.004,L+(v*k-L)*(1+.55*Math.max(0,.45-L)))),f=c=>{const m=Math.max(...c)+1e-5,o=c.map(v=>.58*(1-Math.exp(-v))+.42*v/m*(1-Math.exp(-m))),l=o[0]*.2126+o[1]*.7152+o[2]*.0722;return o.map(v=>Math.max(0,l+(v-l)*1.24));};
  let v=T.map(x=>-Math.log(1-x));for(let i=0;i<60;i++){const g=f(v);v=v.map((x,j)=>Math.max(1e-4,Math.min(6,x+.6*(T[j]-g[j])*Math.min(8,Math.exp(x)))));}return v;})());
const VS=`uniform vec4 uB;out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;q=p*uB.w;vec2 w=uB.xy+vec2(q.x,-q.y)*uB.z;gl_Position=vec4(w.x/960.-1.,1.-w.y/540.,0.,1.);}`;
const FS=`in vec2 q;out vec4 o;uniform sampler3D uN;uniform mat3 uM;uniform vec4 uS,uG,uR[8],uH[6],uBl;uniform vec3 uC[8],uW;uniform float uT;uniform int uL,uHn;
vec4 N(vec3 p){return textureLod(uN,p,0.);}
float cell(vec3 n){float cv=uS.z;vec3 w=vec3(N(n*.30+uT*.004).x,N(n*.30+.4-uT*.003).x,N(n*.30+.7).x)-.5;vec3 k=n+w*.5;float a=N(k*cv+vec3(0.,uT*.010,0.)).y,b=N(k*cv*2.6-vec3(uT*.012,0.,0.)).y,c=N(k*cv*.45+.3).x;return clamp(1.-(a*.62+b*.38),0.,1.)*1.35+(c-.5)*.9;}
vec3 skin(vec3 s,float mu){float ca=uS.w;vec3 n=vec3(s.x*cos(ca)-s.z*sin(ca),s.y,s.x*sin(ca)+s.z*cos(ca));float K=uS.x*(.87+.22*cell(n));return bb(K)*pow(K/uS.x,3.4)*(.26+.74*mu)*uS.y;}
vec3 cut(vec3 s,float sh){float d=length(s),r0=0.;vec3 c=uC[0];vec4 L=uR[0];for(int i=0;i<uL;i++){L=uR[i];c=uC[i];if(d<=L.x||i==uL-1)break;r0=L.x;}
 float u=clamp((d-r0)/max(L.x-r0,1e-4),0.,1.);float g=N(s*.55+vec3(uT*.006,-uT*.008,0.)).x*.6+N(s*1.5-vec3(uT*.012,0.,uT*.010)).y*.4;
 vec3 k=c*(1.16-.40*u)*(.70+.60*g)*L.z*uBl.y;
 if(L.y>.004){float f=N(s*1.3+vec3(0.,uT*.035,uT*.02)).x*.65+N(s*3.1-vec3(uT*.05,0.,uT*.03)).x*.35;k=mix(k,vec3(1.15,1.,.66),L.y*clamp((1.-u*u*.85)*(.62+.9*(f-.5)),0.,1.))+vec3(.5,.34,.1)*pow(1.-u,2.)*.35*L.y;}
 if(uBl.w>0.){float th=smoothstep(.10,.34,L.x-r0);vec3 n=s/max(d,1e-3);float a=N(n*.85+vec3(d*.22-uT*.010)).x,b=N(n*2.1+vec3(d*.55-uT*.016)+a*.25).y,q=smoothstep(.30,.80,a*.45+b*.62);k*=mix(1.,mix(.58,1.42,q)*(1.22-.52*u),th*uBl.w);k+=(c*vec3(1.1,1.05,.9)+vec3(0.,.08*c.r,0.))*exp(-(d-r0)*7.)*.55*th*uBl.w;}
 float e=min(abs(d-L.x)+(L.x>.995?9.:0.),r0>0.?abs(d-r0):9.);k*=mix(.70,1.,smoothstep(0.,.011,e));k*=mix(.55,1.,smoothstep(1.,.965,d));
 for(int i=0;i<uHn;i++){float w=abs(d-uH[i].x)/uH[i].y,f=N(s*3.2+vec3(uT*.03)).y;k=mix(k,vec3(1.25,1.12,.72)*(.75+.5*f),exp(-w*w)*min(1.,uH[i].z));k+=(vec3(.55,.36,.10)*exp(-w*.9)*.22+vec3(.62,.20,.03)*exp(-abs(d-uH[i].x)*9.)*.55*uBl.w)*uH[i].z;}
 return k*sh;}
/* 자르지 않고 공으로 남긴 가운데: 그 자리의 층의 색. 핵융합이 일어나면 끓는 빛, 아니면 둘레의 빛을 받는 공 */
vec3 core(vec3 n,float mu,float rb){vec3 c=uC[0];vec4 L=uR[0];for(int i=0;i<uL;i++){L=uR[i];c=uC[i];if(rb<=L.x+.002)break;}
 vec3 w=vec3(N(n*.42+uT*.006).x,N(n*.42+.4-uT*.005).x,N(n*.42+.7).x)-.5,p=n+w*.45;float a=N(p*.95+vec3(0.,uT*.014,0.)).y,b=N(p*2.3-vec3(uT*.016,0.,0.)).y,g=clamp(1.-(a*.6+b*.4),0.,1.);
 vec3 cold=c*(.34+.86*pow(mu,.8))*(.74+.52*g)*L.z*uBl.y*1.12,hot=mix(vec3(1.5,.78,.20),vec3(2.5,2.05,1.25),clamp(g*1.25-.12+.35*mu,0.,1.))*(.62+.5*mu)*L.z;
 vec3 k=mix(cold,hot,L.y);for(int i=0;i<uHn;i++){float e=abs(rb-uH[i].x);k+=vec3(1.5,1.05,.42)*uH[i].z*smoothstep(.07,0.,e)*(pow(1.-mu,2.2)*1.15+.05);}return k;}
void main(){float r=length(q),px=max(fwidth(r),1e-4);vec3 c=vec3(0.);float cv=0.;
 if(r<1.+px){vec2 dx=dFdx(q),dy=dFdy(q);float al=uW.x,sa=sin(al),ca=cos(al);vec3 nA=vec3(-ca,0.,sa),nB=vec3(ca,0.,sa);
  for(int i=0;i<4;i++){vec2 j=vec2(i&1,(i>>1)&1)*.5-.25;vec2 p=q+dx*(j.x+j.y*.5)+dy*(j.y-j.x*.5);float l=length(p);if(l>.9995)p*=.9995/l;float z=sqrt(1.-dot(p,p));
   vec3 s=uM*vec3(p,z),d=uM*vec3(0.,0.,-1.);
   if(al>.01&&dot(s,nA)>0.&&dot(s,nB)>0.&&(uW.y<.5||s.y>0.)){float t=9.,sh=1.;float a=dot(d,nA),b=dot(d,nB);if(a<0.){float v=-dot(s,nA)/a;if(v<t){t=v;sh=1.;}}if(b<0.){float v=-dot(s,nB)/b;if(v<t){t=v;sh=mix(.86,1.,smoothstep(1.2,1.57,al));}}if(uW.y>.5&&d.y<0.){float v=-s.y/d.y;if(v<t){t=v;sh=.85;}}
    if(uBl.x>0.){float B=dot(s,d),Q=B*B-1.+uBl.x*uBl.x,dm=sqrt(max(0.,1.-B*B));if(Q>0.&&-B-sqrt(Q)<t&&-B-sqrt(Q)<2.*z){float tb=-B-sqrt(Q);vec3 n=(s+d*tb)/uBl.x;c+=core(n,max(0.,-dot(n,d)),uBl.x);cv+=1.;continue;}
      if(t<2.*z){vec3 h=s+d*t,k=cut(h,sh);float e=max(0.,(-B<t?dm:length(h))-uBl.x),hb=0.;for(int i=0;i<uHn;i++)hb+=uH[i].z*smoothstep(.05,0.,abs(uBl.x-uH[i].x))*exp(-pow(e/max(uH[i].y*1.5,.004),2.));k=mix(k,vec3(1.35,1.16,.70),min(1.,hb));k*=mix(1.,.62+.38*smoothstep(0.,.10,e),(1.-min(1.,hb*3.))*uBl.z);c+=k;cv+=1.;}}
     else if(t<2.*z){c+=cut(s+d*t,sh);cv+=1.;}}
   else{c+=skin(s,z);cv+=1.;}}
  float m=1.-smoothstep(1.-px,1.+px,r);c*=.25*m;cv*=.25*m;}
 float g=max(r-1.,0.)/uG.y,an=N(vec3(normalize(q+1e-5)*.55,uT*.012)).x*.7+N(vec3(normalize(q+1e-5)*1.7,g*.25-uT*.02)).y*.5;
 vec3 w=bb(uS.x*1.04)*uG.x*(exp(-g*9.)*.80*(.35+1.1*an)+exp(-g*3.2)*.13*(.6+.7*an))*smoothstep(uB2,1.,r)*(1.-cv);
 o=vec4((c+w)*uG.z,cv*uG.z);}`;
const Kit=getN=>{const L=[];
  const def={r:200,T:5800,a:1,br:1,cv:2.2,spin:0,glow:.5,gr:1,open:0,yaw:0,el:14,top:0,ball:0,li:1,pl:0,lay:[{r:1,c:'#B5322A'}],burn:[]};
  /* 별의 자리 → 보는 쪽: 세로축으로 yaw, 그다음 앞으로 el만큼 숙임 */
  const fw=(o,s)=>{const a=o.yaw*D,e=o.el*D,x=s[0]*Math.cos(a)+s[2]*Math.sin(a),z=-s[0]*Math.sin(a)+s[2]*Math.cos(a);return [x,s[1]*Math.cos(e)-z*Math.sin(e),s[1]*Math.sin(e)+z*Math.cos(e)];};
  const S={clear(){L.length=0;return S;},star(o){const q=Object.assign({},def,o);if(q.a>.004&&q.r>.5)L.push(q);return q;},get list(){return L;},
    at(o,d,deg,f=1){o=Object.assign({},def,o);const t=deg*D,a=o.open*D,p=fw(o,[Math.cos(t)*Math.sin(a)*d*f,Math.sin(t)*d,Math.cos(t)*Math.cos(a)*d]);return [o.x+p[0]*o.r,o.y-p[1]*o.r];},
    on:()=>L.length>0,z:()=>0,prep(){},
    add(){const N=getN();if(!N||!L.length)return;const l=N.lib,gl=l.gl;if(!l.SRC.starkit)l.SRC.starkit=[l.GL.H+VS,l.GL.H+l.GL.EXT+FS.replace('uB2','(1.+4.*uG.y)')];const n=l.noise();gl.bindVertexArray(null);
      for(const o of L){const M=[0,1,2].map(i=>fw(o,[+(i===0),+(i===1),+(i===2)])),m=new Float32Array(9);   // 보는 쪽 → 별 자리(돌린 행렬의 전치)
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[j*3+i]=M[i][j];
        const R=new Float32Array(32),C=new Float32Array(24),H=new Float32Array(24);o.lay.slice(0,8).forEach((q,i)=>{R.set([q.r,q.m||0,q.k??1,0],i*4);C.set(tone(q.c),i*3);});o.burn.slice(0,6).forEach((q,i)=>H.set([q[0],Math.max(q[1],.002),q[2]??1,0],i*4));
        l.use('starkit',{uB:[o.x,o.y,o.r,o.glow>0?1+4*o.gr:1.03],uM:m,uS:[o.T,o.br,o.cv,o.spin],uG:[o.glow,o.gr,o.a,0],uR:R,uC:C,uH:H,uW:[o.open*D,o.top?1:0,0],uT:N.time||0,uL:Math.min(8,o.lay.length),uHn:Math.min(6,o.burn.length),uBl:[o.ball||0,o.li,.8,o.pl]});if(o.box){const w=l.vpW()/1920,b=o.box;gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.round(b[0]*w),Math.round((1080-b[3])*w),Math.round((b[2]-b[0])*w),Math.round((b[3]-b[1])*w));}
        l.tx('uN',n,0,l.T3());gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);l.quad();if(o.box)gl.disable(gl.SCISSOR_TEST);}},
    svg(g,el){const f=v=>(+v).toFixed(1),id='sk'+Math.random().toString(36).slice(2,8),d=el('defs',{},g),bb=T=>T<2600?'#E0482A':T<3700?'#F0703A':T<5000?'#FFB05A':T<6500?'#FFE09A':T<9000?'#F6F4FF':'#BFD4FF';
      L.forEach((o,i)=>{const c=bb(o.T),k=id+i,q=el('radialGradient',{id:k},d);[[0,c,1],[.82,c,1],[1,c,.72]].forEach(s=>el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]},q));
        const G=el('g',{opacity:o.a.toFixed(2)},g);if(o.glow>0){const h=el('radialGradient',{id:k+'h'},d);[[.55,.5],[1,0]].forEach(s=>el('stop',{offset:s[0],'stop-color':c,'stop-opacity':Math.min(1,s[1]*o.glow)},h));el('circle',{cx:f(o.x),cy:f(o.y),r:f(o.r*(1+.7*o.gr)),fill:'url(#'+k+'h)'},G);}
        el('circle',{cx:f(o.x),cy:f(o.y),r:f(o.r),fill:'#fff'},G);el('circle',{cx:f(o.x),cy:f(o.y),r:f(o.r),fill:'url(#'+k+')'},G);if(o.open<1)return;
        if(o.top&&o.open>=80){const ce=Math.cos(o.el*D),se=Math.sin(o.el*D),pa=(R,u)=>'M'+f(o.x-R)+' '+f(o.y)+'A'+f(R)+' '+f(R*u)+' 0 0 1 '+f(o.x+R)+' '+f(o.y)+'A'+f(R)+' '+f(Math.max(.1,R*se))+' 0 0 1 '+f(o.x-R)+' '+f(o.y)+'Z';
          o.lay.slice().reverse().forEach(y=>el('path',{d:pa(o.r*y.r,ce),fill:y.m>.5?'#FFF2B4':y.c,stroke:'rgba(0,0,0,.28)','stroke-width':1.5},G));o.burn.forEach(b=>el('path',{d:pa(o.r*b[0],ce),fill:'none',stroke:'#FFF3A0','stroke-width':f(Math.max(2.5,o.r*b[1]*1.6)),opacity:Math.min(1,b[2]??1).toFixed(2)},G));
          if(o.ball>0){const y=o.lay.find(q=>o.ball<=q.r+.002)||o.lay[0],m=el('radialGradient',{id:k+'b',cx:.5,cy:.32,r:.75},d);[[0,y.m>.5?'#FFFDF0':y.c,1],[.6,y.m>.5?'#FFF2B4':y.c,1],[1,'#000',.35]].forEach(s=>el('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]},m));el('path',{d:pa(o.r*o.ball,1),fill:y.m>.5?'#FFE27A':y.c},G);el('path',{d:pa(o.r*o.ball,1),fill:'url(#'+k+'b)'},G);}return;}
        const s=Math.sin(o.open*D),P=el('clipPath',{id:k+'c'},d);el('rect',o.top?(o.yaw>10?{x:f(o.x),y:f(o.y-o.r),width:f(o.r),height:f(o.r)}:o.yaw<-10?{x:f(o.x-o.r),y:f(o.y-o.r),width:f(o.r),height:f(o.r)}:{x:f(o.x-o.r),y:f(o.y-o.r),width:f(2*o.r),height:f(o.r)}):{x:f(o.x-o.r),y:f(o.y-o.r),width:f(2*o.r),height:f(2*o.r)},P);
        const F=el('g',{'clip-path':'url(#'+k+'c)'},G),w=o.top&&Math.abs(o.yaw)>10?1:s;o.lay.slice().reverse().forEach(y=>el('ellipse',{cx:f(o.x),cy:f(o.y),rx:f(o.r*y.r*w),ry:f(o.r*y.r),fill:y.m?'#FFF2B4':y.c,stroke:'rgba(0,0,0,.25)','stroke-width':1.5},F));
        o.burn.forEach(b=>el('ellipse',{cx:f(o.x),cy:f(o.y),rx:f(o.r*b[0]*w),ry:f(o.r*b[0]),fill:'none',stroke:'#FFF3A0','stroke-width':f(o.r*b[1]*1.4),opacity:Math.min(1,b[2]??1)},F));});}};
  return S;};
Kit.tone=tone;return Kit;
})();
