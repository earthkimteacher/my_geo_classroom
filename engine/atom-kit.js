/* ═══ 수업용 입자 그리기 도구(WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   쿼크 · 양성자 · 중성자 · 전자 · 원자를 빛을 받는 공으로 그린다. 한 번에 수천 개까지. neb-kit.js(그림판·바탕)에 끼워 쓰는 묶음.
   처음 쓴 수업: 통합과학1/II.1.1bigbang.html

   [불러오기] 수업 파일 <head>에서 gl-kit.js · neb-kit.js 다음 줄

   [쓰는 법]  자리와 크기는 모두 무대 px(1920×1080, y는 아래로)
     const A=AtomKit(()=>N);                       // N = NebKit(K). 장마다 하나씩 만들어도 셰이더는 함께 쓴다
     프레임마다: A.clear(); A.ball('pr',x,y,30); A.glass('el',x,y,90); …   넣은 순서대로 그려짐(나중 것이 위)
     N.frame({cam,items:[바탕, …, A],time:t});     // A 자신이 그릴 물체
   [그릴 것]  마지막 인수 o는 비워도 됨: {a 불투명도 0~1, bl 흐린 정도 px(멀리 있는 것), an 각(라디안)}
     A.ball(색,x,y,r,o)      빛을 받는 공(쿼크 · 전자 · 핵자)
     A.shell(색,x,y,r,o)     속이 비치는 공. o.fill 0(테만) ~ 1(꽉 참): 양성자 속 쿼크를 보일 때 .3쯤
     A.glass(색,x,y,r,o)     얇은 테만 보이는 공(원자의 전자 영역)
     A.nuc(종류들,x,y,r,o)   핵자를 뭉친 원자핵. 종류 예 ['pr','nt','pr','nt'], r = 핵자의 반지름, o.spin 돈 각. 앞뒤 순서까지 맞춰 그림
     A.trail(색,x,y,r,len,an,o)  지나온 자국(an = 나아가는 방향)
     A.ring(색,x,y,r,w,o)    퍼지는 고리(굵기 w)       A.glow(색,x,y,r,o)  둥근 빛(많이 쓰면 대상이 묻힘 — 합쳐지는 순간에만)
     A.ray(색,x,y,an,o)      길이 약 180 px의 빛의 물결과 화살촉(x,y = 가운데, o.s 크기)
     색 = 'qk 쿼크 보라 | el 전자 파랑 | pr 양성자 빨강 | nt 중성자 회색 | he 헬륨 주황 | lt 빛 연노랑' 또는 '#RRGGBB'
     A.env=[r,g,b]  둘레의 빛이 공 가장자리에 비치는 색(0~1.4)     A.at=[x,y]  그 빛이 있는 자리
   [고정 그림]  A.svg(그룹, 도우미)  그래픽 카드를 못 쓰거나 인쇄일 때: 지금 담긴 것을 같은 자리에 SVG로. 도우미 = (태그,속성,부모)→요소
   [알아 둘 것]  빛을 더하지 않고 덮어 그리므로 공의 윤곽이 빛 번짐에 묻히지 않는다. 입자의 색은 교과서(미래엔 통합과학1) 그림 II-7의 색 */
window.AtomKit=(()=>{
'use strict';
const ST=12,HEX={qk:'#B450F0',el:'#2F8FFF',pr:'#FF3B30',nt:'#B9B9C0',he:'#FF8C14',lt:'#FFE28A'},memo={};
const css=c=>HEX[c]||c,lin=c=>memo[c]||(memo[c]=[1,3,5].map(i=>Math.pow(parseInt(css(c).slice(i,i+2),16)/255,2.2)));
const VS=`layout(location=0) in vec4 A;layout(location=1) in vec4 B;layout(location=2) in vec4 C;out vec2 q;flat out vec4 vA,vB,vC;
void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.,e;float t=C.x;
 if(t<1.5){q=p*(1.16+(C.y+2.)/A.z);e=q*A.z;}else if(t<2.5){q=p;e=vec2(-C.z*(p.x*.5+.5),p.y*A.z);}else if(t<4.5){q=p*(1.1+(t<3.5?C.z/A.z:0.));e=q*A.z;}else{q=p*vec2(1.,.26);e=q*A.z;}
 float c=cos(A.w),s=sin(A.w);if(t<1.5||t>2.5&&t<4.5){c=1.;s=0.;}vec2 w=A.xy+vec2(e.x*c-e.y*s,e.x*s+e.y*c);vA=A;vB=B;vC=C;gl_Position=vec4(w.x/960.-1.,1.-w.y/540.,0.,1.);}`;
const FS=`in vec2 q;flat in vec4 vA,vB,vC;out vec4 o;uniform vec3 uEnv;uniform vec2 uCn;
void main(){float t=vC.x,al=vB.a,d=length(q);vec3 c=vB.rgb;
 if(t<1.5){float w=(vC.y+1.1)/vA.z,m=smoothstep(1.+w*.5,1.-w,d),dk=exp(-pow(max(d-1.,0.)*7.,2.))*.34*(1.-m)*step(vC.y,1.);
  float z=sqrt(max(0.,1.-min(d*d,1.)));vec3 n=vec3(q.x,-q.y,z),l=normalize(vec3(-.48,.62,.66));float nl=dot(n,l),wr=clamp(nl*.56+.44,0.,1.),fr=pow(1.-z,2.6);
  vec3 h=normalize(l+vec3(0.,0.,1.));float sp=pow(clamp(dot(n,h),0.,1.),70.)*smoothstep(1.2,3.,vA.z)*(1.-smoothstep(1.,4.,vC.y));vec2 tc=normalize(uCn-vA.xy+vec2(.1));float bk=max(dot(normalize(q+1e-4),tc),0.)*fr;
  vec3 s=c*(.085+1.18*wr*wr)+c*c*.10*fr+vec3(1.)*sp*.85+uEnv*(bk*.9+fr*.22);
  if(t<.5){o=vec4(s*m*al,(m+dk)*al);return;}
  float bd=vC.z,a=mix(bd,min(1.,bd+.86),pow(1.-z,mix(3.2,1.7,smoothstep(.0,.5,bd))));
  if(bd<.2){a=bd+.62*pow(1.-z,3.4);s=c*(.55+.75*wr)+vec3(1.)*sp*.25;sp*=.4;}
  a=clamp(a+sp*.6,0.,1.);o=vec4(s*a*m*al,(a*m+dk*step(.2,bd))*al);return;}
 if(t<2.5){float u=q.x*.5+.5,a=pow(1.-u,1.6)*exp(-q.y*q.y*3.4/(.25+.75*(1.-u)))*al;o=vec4(c*a*1.1,a*.45);return;}
 if(t<3.5){float w=vC.z/vA.z,a=exp(-pow((d-1.)/w,2.))*al;o=vec4(c*a*1.6,0.);return;}
 if(t<4.5){float a=exp(-d*d*4.2)*smoothstep(1.1,.8,d)*al;o=vec4(c*a*1.5,0.);return;}
 {float k=92./vA.z,X=q.x*92.,Y=q.y*92.,ev=smoothstep(-92.,-30.,X)*smoothstep(66.,30.,X),dd=99.;for(int i=-6;i<=6;i++){float dx=float(i)*1.7,x=X+dx,e=smoothstep(-92.,-30.,x)*smoothstep(66.,30.,x);dd=min(dd,length(vec2(dx,Y-12.5*e*sin(.185*x))));}float ln=smoothstep(3.4+k*.4,1.7,dd)*smoothstep(-92.,-70.,X)*step(X,64.);
  float hd=smoothstep(1.,-1.,abs(Y)-(88.-X)*.52)*step(62.,X)*step(X,88.),gl=exp(-dd*dd/70.)*.13*ev*step(X,64.),a=max(ln,hd);o=vec4(c*(a*2.1+gl*1.6)*al,a*al*.92);}
}`;
/* 뭉친 핵자의 자리(반지름 1인 공이 서로 닿을 만큼) */
const TETRA=[[.62,.62,.62],[.62,-.62,-.62],[-.62,.62,-.62],[-.62,-.62,.62]],PACK=n=>n===1?[[0,0,0]]:n===2?[[-.9,0,0],[.9,0,0]]:n===4?TETRA:Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y),R=.62*Math.cbrt(n)+.12;return [R*r*Math.cos(a),R*y,R*r*Math.sin(a)];});
return getN=>{
  let buf=new Float32Array(1024*ST),n=0,ob={},L=null;
  const put=(ty,c,x,y,r,o={},v=0,an=0)=>{const a=o.a??1;if(a<.012||!(r>.1)||x<-400||x>2320||y<-400||y>1480)return;if((n+1)*ST>buf.length){const b=new Float32Array(buf.length*2);b.set(buf);buf=b;ob={};}
    const i=n++*ST,q=lin(c);src[n-1]=c;buf[i]=x;buf[i+1]=y;buf[i+2]=r;buf[i+3]=an;buf[i+4]=q[0]*(o.k??1);buf[i+5]=q[1]*(o.k??1);buf[i+6]=q[2]*(o.k??1);buf[i+7]=a;buf[i+8]=ty;buf[i+9]=o.bl||0;buf[i+10]=v;buf[i+11]=0;},src=[];
  const A={env:[.12,.10,.10],at:[960,540],get n(){return n;},clear(){n=0;return A;},
    ball(c,x,y,r,o){put(0,c,x,y,r,o);},shell(c,x,y,r,o={}){put(1,c,x,y,r,o,o.fill??.35);},glass(c,x,y,r,o){put(1,c,x,y,r,o,.035);},
    trail(c,x,y,r,len,an,o){put(2,c,x,y,r,o,len,an);},ring(c,x,y,r,w,o){put(3,c,x,y,r,o,w);},glow(c,x,y,r,o){put(4,c,x,y,r,o);},ray(c,x,y,an,o={}){put(5,c,x,y,92*(o.s||1),o,0,an);},
    nuc(kinds,x,y,r,o={}){const s=o.spin||0,t=o.tilt??.5,C=Math.cos,S=Math.sin;PACK(kinds.length).map((p,i)=>{const X=p[0]*C(s)+p[2]*S(s),Z=-p[0]*S(s)+p[2]*C(s);return [X,p[1]*C(t)-Z*S(t),p[1]*S(t)+Z*C(t),kinds[i]];}).sort((a,b)=>a[2]-b[2]).forEach(p=>put(0,p[3],x+p[0]*r,y+p[1]*r,r*(1+.05*p[2]),o));},
    on:()=>n>0,z:()=>0,prep(){},
    add(){const N=getN();if(!N||!n)return;L=N.lib;const gl=L.gl;if(!L.SRC.atomkit)L.SRC.atomkit=[L.GL.H+VS,L.GL.H+FS];
      if(ob.gen!==L.gen||!ob.v){ob={gen:L.gen,v:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(ob.v);gl.bindBuffer(gl.ARRAY_BUFFER,ob.b);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);}
      L.use('atomkit',{uEnv:A.env,uCn:A.at});gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,ob.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,n*ST);gl.bindVertexArray(ob.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);},
    svg(g,el){const f=v=>(+v).toFixed(1),id='ak'+Math.random().toString(36).slice(2,8),d=el('defs',{},g),G={},mix=(h,w,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-u)+w*u).toString(16).padStart(2,'0')).join('');
      const fill=c=>{if(!G[c]){G[c]=id+'-'+Object.keys(G).length;const q=el('radialGradient',{id:G[c],cx:.35,cy:.3,r:.8},d),h=css(c);[[0,mix(h,255,.65)],[.5,h],[1,mix(h,0,.42)]].forEach(s=>el('stop',{offset:s[0],'stop-color':s[1]},q));}return 'url(#'+G[c]+')';};
      for(let i=0;i<n;i++){const j=i*ST,t=buf[j+8],x=buf[j],y=buf[j+1],r=buf[j+2],a=buf[j+7].toFixed(2),c=src[i],v=buf[j+10];
        if(t===0)el('circle',{cx:f(x),cy:f(y),r:f(r),fill:fill(c),opacity:a},g);
        else if(t===1)el('circle',{cx:f(x),cy:f(y),r:f(r),fill:v<.2?css(c):fill(c),'fill-opacity':(v<.2?.10:Math.min(1,v+.15)).toFixed(2),stroke:css(c),'stroke-width':2.5,opacity:a},g);
        else if(t===3)el('circle',{cx:f(x),cy:f(y),r:f(r),fill:'none',stroke:css(c),'stroke-width':f(v),opacity:a},g);
        else if(t===5){const k=r/92,P=[];for(let X=-84;X<=62;X+=3){const e=Math.max(0,Math.min(1,(X+92)/62))*Math.max(0,Math.min(1,(66-X)/36));P.push(f(X*k)+' '+f(12.5*k*e*Math.sin(.185*X)));}const q=el('g',{transform:'translate('+f(x)+' '+f(y)+') rotate('+f(buf[j+3]*180/Math.PI)+')',opacity:a},g),col=document.documentElement.classList.contains('print')&&c==='lt'?'#B8860B':css(c);el('path',{d:'M'+P.join('L'),fill:'none',stroke:col,'stroke-width':f(4.5*k),'stroke-linecap':'round'},q);el('path',{d:'M'+f(62*k)+' '+f(-13*k)+'L'+f(88*k)+' 0L'+f(62*k)+' '+f(13*k)+'Z',fill:col},q);}}}};
  return A;};
})();
