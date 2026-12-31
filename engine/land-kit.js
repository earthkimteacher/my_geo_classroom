/* ═══ 지구시스템 풍경 LAND3 (WebGL2, 라이브러리 없음) — 2026-12-31 ═══
   산 · 강 · 숲 · 바다 · 땅속을 비스듬히 내려다본 입체 풍경. 땅의 높이를 한 번 계산해 산줄기 · 골짜기 · 선상지 · 곡류 · 삼각주를 깎고, 햇빛과 그림자까지 그린 그림을 '구워' 둔 뒤
   물결 · 강물 · 지하수 · 구름 · 비 · 눈만 매 화면 새로 그린다(그래서 가볍다). 같은 풍경을 다른 장(1 · 6 · 24 · 28 · 34쪽)도 상태값만 바꿔 쓴다.

   [자리] 앞면(z = 0)은 무대 px과 같고 z는 뒤로 갈수록 커진다. 높이 y는 해수면 = 0.  LAND3.proj(x,y,z) → [화면 x, 화면 y, 배율],  LAND3.at(화면 x, 화면 y) → 그 자리의 땅 [x, 높이, z]
     LAND3.P = 자리표(증발하는 바다, 구름, 비, 강, 지하수, 나무, 지형 네 곳 …) — 화살표와 이름표는 이 자리에 맞춘다
   [만들기]  const L=LAND3.attach(상자)  → 상자 안에 그림판(1920×1080)을 붙임. 처음 한 번만 만들고 다음부터는 옮겨 붙임. 못 쓰면 null(부르는 쪽이 고정 그림을 그대로 둠).  LAND3.warm() = 수업을 연 뒤 쉬는 시간에 땅의 높이를 계산하고 풍경을 미리 구움(이 장에 들어올 때 멈칫하지 않게)
   [그리기]  L.draw(t, s)   s = 상태값(모두 없어도 됨)
     cl:[{x,y(밑면),w(반너비),h(높이),g(자란 정도 0~1),a(진하기),sd(모양 번호)}, …4개까지]   구름
     rn 비 · 눈 0~1 · rv 강물이 나르는 흙(강과 강어귀가 흐려짐) 0~1 · rf 강물의 흐름이 밝게 0~1 · gw 지하수의 흐름이 밝게 0~1
     sun:[x,y] 해의 자리, su 해의 밝기(1) · hl:[기권,수권,지권,생물권] 그 권역을 밝힌 정도(하나라도 0보다 크면 나머지가 어두워짐)
     ins:[[x,y,반지름,보이는 정도] ×4] 둥근 창: V자곡 · 선상지 · 곡류 · 삼각주를 가까이에서 본 모습
   [상태를 바꾼 풍경 — 2026-12-31]  s.v를 주면 사람 · 물고기 · 노을 · 화산처럼 다른 모습과 카메라를 쓴다(주지 않으면 위의 기본 모습 그대로: 27 · 28쪽)
     만들기  const get=LAND3.hold(상자,['life']); 매 화면 const L=get(); if(L)L.draw(t,s)   — 준비될 때까지 null(그동안 고정 그림), 준비되면 부드럽게 나타남. LAND3.want(['act:비']) = 다음에 볼 것을 쉬는 시간에 미리
             const f=LAND3.fb(상자); f('img/…jpg', 바로)  — 고정 그림 두 겹 바꾸기 ·  LAND3.shot('act:비','act',[왼쪽 x,위 y,너비]) — 그 자리를 가까이에서 따로 구울 이름(확대해도 또렷함)
             const r=LAND3.rig(단계마다의 상태 배열); r.set(k); const g=r.to(k); g(0~1); r.st를 draw에 넘김 — cam · shot · 숫자 · 배열을 이어 줌('l'+숫자는 이름표 진하기)
             LAND3.scr(풍경 x, 풍경 y, cam) → 화면 자리(이름표 · 화살표를 카메라에 맞출 때)
     v  'life' 사람 · 토끼 · 토끼 굴 · 넓은 모래 · 바다 단면 | 'dusk' 노을 쪽 햇빛 | 'act' 화산섬 · 바위 해안과 절벽 · 곶의 나무 | 'dry' 물과 생물이 없는 땅
     cam:[왼쪽 x, 위 y, 너비] 보는 네모(풍경 px, 16:9) · sh:[shot 이름, 0~1] · li 빛 'day' | 'dusk' | 'night' | 'venus' | LAND3.mixLight(a,b,u)
     gl:[기권,수권,지권,생물권] 그 권역이 스스로 밝아짐, dm 나머지의 밝기 · wn 바람 · ea 지구 중심까지 부채꼴로 열림 · wm 바다에 저장된 열
     er 파도에 파인 정도, wv 파도 세기, sp 물보라 · ck 바위틈이 벌어짐 · fa 판의 어긋남 · pl:[x,y,높이,진하기] 화산재, lv 용암 (모두 'act')
     rn 비, rc:[가운데 x, 반너비, 위 y, 아래 y], rz:[앞, 뒤] 비가 내리는 자리 · ov:{v,a,li} 다른 모습을 위에 겹침(금성)
     live:[{k:'fish'|'gull'|'root'|'rock'|'rock2', x,y,z, s 크기, ry,rz,rx 방향, ph 움직임의 위상, p 폭 · 자란 정도, a 진하기, dm 밝기, w 물빛}]  물고기 · 갈매기 · 자라는 뿌리 · 떨어진 돌
   · LAND3.stat = {gpu: 한 화면의 그래픽 카드 시간(ms), bake: 처음 굽는 시간, lv: 화질 단계}.  느리면 lv가 저절로 올라감(0~2), 주소에 ?lv=0~2면 고정 */
const LAND3=(()=>{
'use strict';
const QS=new URLSearchParams(location.search),STILL=()=>QS.get("print")==="1"||QS.get("still")==="1"||!!(window.Deck&&Deck.STILL),stat={gpu:0,bake:0,cpu:0,lv:0,err:''};
/* ── 카메라 ── */
const D=1150,EX=1100,Y0=720,HZ=280,EH=Y0-HZ,ZM=6600,CLB=162;   // Y0 = 앞면의 해수면, HZ = 수평선, CLB = 산 위 구름의 밑면(무대 px)
const proj=(x,y,z)=>{const w=D/(D+z);return [EX+(x-EX)*w,HZ+(EH-y)*w,w];};
const unp=(xs,ys,h)=>{const w=(ys-HZ)/(EH-h);return [EX+(xs-EX)/w,D/w-D];};
const L3=(()=>{const v=[.60,.62,-.36],l=Math.hypot(...v);return v.map(a=>a/l);})();   // 햇빛이 오는 쪽(오른쪽 위, 조금 앞)
/* ── 무늬(늘 같은 모양) ── */
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v);},mix=(a,b,t)=>a+(b-a)*t;
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
const TB=new Float32Array(65536);for(let i=0;i<65536;i++)TB[i]=R();
const nd=[0,0,0];   // 값, 기울기 x, 기울기 y
function noi(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,X=xi&255,Y=yi&255,X1=(X+1)&255,Y1=(Y+1)&255,a=TB[X+Y*256],b=TB[X1+Y*256],c=TB[X+Y1*256],d=TB[X1+Y1*256],
  u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10),du=30*fx*fx*(fx-1)*(fx-1),dv=30*fy*fy*(fy-1)*(fy-1),k1=b-a,k2=c-a,k4=a-b-c+d;nd[0]=a+k1*u+k2*v+k4*u*v;nd[1]=du*(k1+k4*v);nd[2]=dv*(k2+k4*u);return nd[0];}
function fbm(x,y,n){let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*noi(x,y);t+=a;const q=x*.8-y*.6;y=(x*.6+y*.8)*2.03+17.3;x=q*2.03+5.1;a*=.5;}return s/t;}
/* 물에 깎인 산줄기: 가파른 곳에서는 잔 무늬를 줄임 */
function ero(x,y,n){let s=0,a=1,t=0,dx=0,dy=0;for(let i=0;i<n;i++){noi(x,y);const r=1-Math.abs(2*nd[0]-1),g=nd[0]>.5?-2:2;dx+=nd[1]*g*a*.55;dy+=nd[2]*g*a*.55;s+=a*r/(1+.9*(dx*dx+dy*dy));t+=a;const q=x*.8-y*.6;y=(x*.6+y*.8)*2+31.7;x=q*2+11.9;a*=.48;}return s/t;}
/* ── 땅의 모양 ── */
const PK=[[815,2620,900,1000,940],[880,2080,470,470,560],[1345,2010,440,430,470],[1450,2500,590,640,720],[2020,3000,330,760,760],[60,3050,640,1150,1000],[-880,2750,520,1050,900],[-1850,3050,650,1250,1050],[-3000,3300,600,1500,1100],[-60,5600,900,1900,900],[1500,5900,660,1500,800],[-3200,5800,770,2600,900],[-6000,5700,900,2600,900]];
const coastX=z=>1395+.16*z+26*Math.sin(z/210+.6)*ss(0,240,z)+70*Math.sin(z/760+2.1)*ss(300,1200,z);
const plain=(c,z)=>c>0?(9*ss(0,46,c)+53*ss(20,520,c))+z*.031*ss(0,420,c):-235*Math.pow(ss(0,1,-c/780),.8);
function mount(x,z){let m=0;if(z<1250)return 0;for(const p of PK){const dx=(x-p[0])/p[3],dz=(z-p[1])/p[4],r=Math.sqrt(dx*dx+dz*dz);if(r<1){const q=1-r,e=p[2]*(q*q*.55+q*.45);m=m>e?m+e*e/(m+e)*.16:e+m*m/(m+e+1e-3)*.16;}}
  if(m<2)return 0;const far=z>4300,e=ero(x/520+3.1,z/520+1.7,far?5:9),f=ss(0,190,m);return m*mix(1,.42+1.04*e,f)*ss(0,60,m);}
const base=(x,z)=>{const c=coastX(z)-x,p=plain(c,z);if(c<=0)return p+(fbm(x/120,z/120,2)-.5)*10*ss(0,-120,c)*(c<0?1:0);const roll=(fbm(x/310+9,z/310,3)-.5)*34*ss(80,420,c)*ss(60,500,z)*(z<1600?ss(980,420,x):1);return p+roll+mount(x,z)*ss(0,260,c+40);};
/* ── 강: 골짜기 → 선상지 → 곡류 → 삼각주. 앞쪽은 화면의 자리로 정하고 땅의 자리로 되돌림 ── */
const RV=(()=>{const top=[[1010,2420,520],[1052,2300,455],[1008,2180,392],[1078,2040,322],[1040,1910,255],[1092,1790,198],[1080,1680,150]].map(p=>[p[0],p[1],p[2]]);
  const scr=[[1066,419],[1058,433],[1106,445],[1182,450],[1228,462],[1200,478],[1112,483],[1050,494],[1036,513],[1096,530],[1192,528],[1272,534],[1308,552],[1290,572],[1330,588],[1392,596],[1446,602],[1500,614]];
  const P=top.slice();scr.forEach((s,i)=>{let h=60,q;for(let k=0;k<6;k++){q=unp(s[0],s[1],h);const c=coastX(q[1])-q[0];h=Math.max(1,plain(c,q[1])-5);}const fr=Math.hypot(q[0]-1080,q[1]-1680);if(fr<330)h=Math.max(h,152-.2*fr+.00021*fr*fr);P.push([q[0],q[1],h]);});
  for(let i=top.length;i<P.length;i++)P[i][2]=Math.min(P[i][2],P[i-1][2]-.6);
  /* 부드러운 길로 촘촘히 */
  const g=i=>P[cl(i,0,P.length-1)],Q=[];for(let i=0;i<P.length-1;i++){const n=i<6?6:12;for(let k=0;k<n;k++){const t=k/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2),o=[];for(let j=0;j<2;j++)o.push(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t));o.push(mix(b[2],c[2],t));Q.push(o);}}Q.push(P[P.length-1].slice());
  let s=0;Q.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1]);q[3]=s;});Q.forEach(q=>{const u=q[3]/s;q[4]=mix(9,36,ss(.18,.85,u))*(1-.25*ss(.9,1,u));q[5]=u;});return {P,Q,len:s,apex:P[6],mouth:P[P.length-3]};})();
const AP=RV.apex,MO=RV.mouth;
/* 선상지와 삼각주의 갈라진 물길 */
const BR=[];[-.95,-.55,.42,.85].forEach((a,i)=>{const L=[];for(let k=0;k<=10;k++){const u=k/10,r=u*(300+30*(i%2)),an=a*(.35+.65*Math.sqrt(u))+.10*Math.sin(u*7+i*2);L.push([AP[0]+Math.sin(an)*r,AP[1]-Math.cos(an)*r,mix(5.5,3.2,u),0]);}BR.push(L);});
[-1.02,-.52,.50,1.0].forEach((a,i)=>{const L=[];for(let k=0;k<=10;k++){const u=k/10,r=u*268,an=a*Math.pow(u,.45)+.13*Math.sin(u*6+i*1.7)-.10;L.push([MO[0]+Math.cos(an)*r,MO[1]-Math.sin(an)*r*1.15,mix(12,9,u),1]);}BR.push(L);});
const seg=(x,z,a,b)=>{const ux=b[0]-a[0],uz=b[1]-a[1],t=cl(((x-a[0])*ux+(z-a[1])*uz)/(ux*ux+uz*uz+1e-6),0,1),px=x-a[0]-ux*t,pz=z-a[1]-uz*t;return [px*px+pz*pz,t,ux*pz-uz*px];};
/* 한 점의 값: [높이, 강둑까지의 거리(물속은 −), 강을 따라 잰 길이, 물길을 가로지른 자리 −1~1, 모래, 잔 물길] */
const OUT=new Float32Array(6);
const FAN=(r,an)=>AP[2]+9-.205*r+.00021*r*r-13*an*an*Math.min(1,r/330);
function land(x,z){let h=base(x,z),rd=999,rs=0,rt=0,sand=0,ch=0;const sea=x-coastX(z);
  /* 삼각주: 강어귀에서 바다 쪽으로 */
  {const dx=x-MO[0],dz=(MO[1]-z)/1.15,r=Math.hypot(dx,dz);if(r<640&&dx>-110){const an=Math.atan2(dz,dx),R0=Math.max(104,(226+13*Math.sin(an*11+1)+9*Math.sin(an*23)+26*Math.cos(an*1.4))*ss(1.75,1.2,Math.abs(an)));if(r<R0){h=Math.max(h,5.4-3.2*Math.pow(r/R0,2));sand=Math.max(sand,.9);}else{const q=r-R0;h=Math.max(h,2.2-.36*q-9*ss(0,60,q)*fbm(x/70,z/70,2));sand=Math.max(sand,.9*ss(24,0,q));}}}
  /* 강이 만든 골짜기와 들판(가까운 물길들의 높이를 섞어 층이 지지 않게) */
  const Q=RV.Q;let bd=1e9,bi=0,bt=0,bc=0,wS=0,wH=0,wU=0;if(x>560&&x<1960&&z<2850&&(sea<0||sand>.05)){for(let i=0;i<Q.length-1;i++){const a=Q[i];if(Math.abs(a[1]-z)>470||Math.abs(a[0]-x)>470)continue;const q=seg(x,z,a,Q[i+1]),v=1-q[0]/2.21e5,w=v>0?v*v/((q[0]+90)*(q[0]+90)):0;wS+=w;wH+=w*mix(a[2],Q[i+1][2],q[1]);wU+=w*mix(a[5],Q[i+1][5],q[1]);if(q[0]<bd){bd=q[0];bi=i;bt=q[1];bc=q[2];}}}
  let inR=false,u=0;
  if(bd<2e5&&wS>0){const a=Q[bi],b=Q[bi+1],d=Math.sqrt(bd),wr=mix(a[4],b[4],bt);u=mix(a[5],b[5],bt);const e=Math.max(0,d-wr),ua=wU/wS,up_=ss(.42,.24,ua),bb=wH/wS,k=mix(.028,1.0,up_);
    {const v=ss(1660,1880,z)*ss(2560,2360,z),t=e<200?e*.98:196-.75*(e-200);if(v>0)h=Math.max(h,mix(h,bb+Math.max(0,t)+(fbm(x/70,z/70,4)-.5)*70*Math.min(1,e/90),v*ss(420,300,e)));}
    const nz=up_>0?(fbm(x/60,z/60,4)-.5)*Math.min(e*.7,46)*up_:0,lo=bb+k*e*(1-.12*Math.min(1,e/260)*up_)+nz,f=mix(ss(60,430,e),ss(300,440,e),up_);
    if(sand<.05)h=h>lo?mix(lo,h,f):mix(Math.max(h,bb-.5+k*e*.2),h,ss(20,300,e));
    inR=d<wr;rd=d-wr;rs=mix(a[3],b[3],bt);rt=cl((bc>0?1:-1)*d/wr,-1.5,1.5);if(u>.3)sand=Math.max(sand,.75*ss(15,2,rd)*ss(-1,1,rd));}
  /* 선상지: 골짜기 어귀에서 부채꼴로 쌓인 땅(둘레보다 높은 곳만) */
  {const dx=x-AP[0],dz=AP[1]-z,r=Math.hypot(dx,dz);if(r<460&&dz>-50){const an=Math.atan2(dx,dz),e=ss(1.42,1.08,Math.abs(an))*ss(450,380,r+9*Math.sin(an*9)+6*Math.sin(an*21+1));if(e>0){const g=FAN(r,an)-h;if(g>-24){const m=ss(-10,14,g)*e;h=mix(h,g>10?h+g:h+(g+24)*(g+24)/136*ss(-24,10,g)*1.0+0,m);sand=Math.max(sand,ss(-13,-2,g)*e*.95);}}}}
  if(inR)h=Math.max(.35,h-1.1);
  for(const L of BR){const f=L[0],l=L[10];if(Math.abs(x-(f[0]+l[0])/2)>330||Math.abs(z-(f[1]+l[1])/2)>330)continue;for(let i=0;i<10;i++){const q=seg(x,z,L[i],L[i+1]),wr=mix(L[i][2],L[i+1][2],q[1]);if(q[0]<wr*wr*3){const m=ss(1.25,.75,Math.sqrt(q[0])/wr);if(m>ch){ch=m;h=Math.max(Math.min(h,.4),h-1.2*m);}}}}
  OUT[0]=h;OUT[1]=rd;OUT[2]=rs;OUT[3]=rt;OUT[4]=sand;OUT[5]=ch;return h;}
RV.Q.forEach(q=>{q[2]=land(q[0],q[1])+.3;});
/* 둥근 창 'V자곡'에만 쓰는 땅: 강을 따라 곧게 들여다본 골짜기(풍경 속 골짜기는 굽어 있어 V자 단면이 가려짐). 두 비탈이 같은 기울기로 강까지 내려온다 */
const VX=40000,VR=12;function vland(x,z){const lx=x-VX,ax=20*Math.sin(z/190)*ss(20,300,z),d=lx-ax,e=Math.max(0,Math.abs(d)-VR),fl=150+.10*z,sp=(d>0?1:-1)*Math.sin(z/118+(d>0?.6:2.4)),t=e<300?e*1.16:348+.45*(e-300);
  const h=fl+t+(fbm(x/88,z/88,5)-.5)*64*Math.min(1,e/80)+16*sp*ss(24,150,e)-(e<=0?1.1:0);OUT[0]=h;OUT[1]=Math.abs(d)-VR;OUT[2]=z;OUT[3]=cl(d/VR,-1.5,1.5);OUT[4]=.5*ss(9,1,e)*(e>0?1:0);OUT[5]=0;return h;}
/* ── 땅의 그물(카메라에 맞춘 그물: 가까운 곳은 촘촘히) ── */
const NX=1121,NZ=880,XS0=-160,DX=2,W1=D/(D+ZM),DW=(1-W1)/(NZ-1);let A0=null,A1=null,row=0,hTop=null;
function rowsTo(n){if(!A0){A0=new Float32Array(NX*NZ*4);A1=new Float32Array(NX*NZ*4);}
  for(;row<n;row++){const w=1-row*DW,z=D/w-D;for(let i=0,p=row*NX*4;i<NX;i++,p+=4){const x=EX+(XS0+i*DX-EX)/w;land(x,z);A0[p]=x;A0[p+1]=OUT[0];A0[p+2]=z;A0[p+3]=OUT[1];A1[p]=OUT[2];A1[p+1]=OUT[3];A1[p+2]=OUT[4];A1[p+3]=OUT[5];}}}
function warm(){want(['main']);}
const hAt=(x,z)=>{land(x,z);return OUT[0];};
/* 화면의 자리 → 그 자리에 보이는 땅(앞에서 뒤로 가며 찾음) */
function at(xs,ys){for(let j=0;j<700;j++){const w=1-j*.0012;if(w<W1)break;const z=D/w-D,x=EX+(xs-EX)/w,h=hAt(x,z);if(HZ+(EH-h)*w<=ys)return [x,h,z];}return null;}
/* 강을 따라간 자리: 0(골짜기 위) ~ 1(강어귀) → 화면 [x, y, 배율, 강 폭(px)] */
function river(u){const Q=RV.Q,s=u*RV.len;let i=0;while(i<Q.length-2&&Q[i+1][3]<s)i++;const a=Q[i],b=Q[i+1],t=cl((s-a[3])/(b[3]-a[3]),0,1),x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),h=mix(a[2],b[2],t),p=proj(x,h,z);return [p[0],p[1],p[2],mix(a[4],b[4],t),x,h,z];}

/* ═══ 그래픽 카드 ═══ */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;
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
`;
const LIT=`
uniform sampler2DShadow uS0,uS1;uniform mat4 uM0,uM1;uniform vec3 uL;
float shd(vec3 P,vec3 N,float r){vec3 q=P+N*1.2;vec4 a=uM0*vec4(q,1.);vec3 u=a.xyz*.5+.5;float s=0.;float an=h21(gl_FragCoord.xy)*6.283;mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));
 if(all(greaterThan(u.xy,vec2(.01)))&&all(lessThan(u.xy,vec2(.99)))){u.z-=.00012;for(int i=0;i<12;i++){float k=sqrt((float(i)+.5)/12.),b=float(i)*2.39996;s+=texture(uS0,vec3(u.xy+M*vec2(cos(b),sin(b))*k*r*.0011,u.z));}return s/12.;}
 q=P+N*9.;a=uM1*vec4(q,1.);u=a.xyz*.5+.5;if(any(lessThan(u.xy,vec2(.002)))||any(greaterThan(u.xy,vec2(.998))))return 1.;u.z-=.0007;for(int i=0;i<12;i++){float k=sqrt((float(i)+.5)/12.),b=float(i)*2.39996;s+=texture(uS1,vec3(u.xy+M*vec2(cos(b),sin(b))*k*.0009,u.z));}return s/12.;}
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;uniform float uMain;
void put(vec3 alb,vec3 N,float sh,float ao,float wrap,float land,vec4 data){float d=max(0.,(dot(N,uL)+wrap)/(1.+wrap))*sh;vec3 am=mix(vec3(.62,.58,.50),vec3(1.),N.y*.5+.5)*ao;
 o0=vec4(pow(alb*d,vec3(1./2.2)),1.);o1=vec4(pow(alb*am,vec3(1./2.2)),land);o2=data;}
`;
/* 땅 */
const V_T=HEAD+`uniform sampler2D uA0,uA1;uniform mat4 uM;uniform ivec2 uN;out vec3 vP,vN;out vec4 vA;out vec2 vB;
vec3 P(ivec2 c){return texelFetch(uA0,clamp(c,ivec2(0),uN-1),0).xyz;}
void main(){ivec2 c=ivec2(gl_VertexID>>1,gl_InstanceID+(gl_VertexID&1));vec4 a=texelFetch(uA0,c,0),b=texelFetch(uA1,c,0);vP=a.xyz;vA=vec4(a.w,b.xyz);vB=vec2(b.w,0.);
 vec3 X=P(c+ivec2(1,0))-P(c-ivec2(1,0)),Z=P(c+ivec2(0,1))-P(c-ivec2(0,1));vN=normalize(cross(Z,X));if(vN.y<0.)vN=-vN;gl_Position=uM*vec4(a.xyz,1.);}`;
const F_T=HEAD+NOI+LIT+`uniform vec4 uV1;in vec3 vP,vN;in vec4 vA;in vec2 vB;
void main(){vec3 P=vP,N=normalize(vN);float h=P.y,rd=vA.x,sand=vA.w,z=P.z,w=uMain>.5?${D}./(${D}.+z):1.;
 float sl=1.-N.y,nb=fb(P.xz/190.),ns=fb(P.xz/38.),nf=n2(P.xz/5.5)*.5+n2(P.xz/2.3)*.5;
 /* 풀밭 */
 vec3 gr=mix(C(118.,150.,66.),C(158.,182.,88.),smoothstep(.30,.68,nb));gr=mix(gr,C(96.,132.,58.),smoothstep(.48,.72,ns)*.55);gr*=.86+.28*nf;gr=mix(gr,C(176.,176.,104.),smoothstep(.55,.75,fb(P.xz/95.+13.))*.35);
 /* 바위: 기울어진 층과 갈라진 틈 */
 vec3 q=P/vec3(34.,11.,34.);float st=n3(vec3(q.x*.3+q.z*.22,q.y+.6*q.x*.2+2.*n3(P/90.),q.z*.3)),cr=fb3(P/21.),g2=fb3(P/6.);
 vec3 ro=mix(C(112.,104.,98.),C(164.,152.,138.),st);ro=mix(ro,C(134.,118.,102.),smoothstep(.45,.7,cr)*.6);ro*=.72+.56*g2;
 float dt=smoothstep(.10,.30,sl);vec3 bn=vec3(n3(P/9.+3.)-.5,0.,n3(P/9.+17.)-.5)*1.1+vec3(n3(P/3.6)-.5,0.,n3(P/3.6+9.)-.5)*.6;
 float rk=smoothstep(.20,.34,sl+(cr-.5)*.22)*smoothstep(90.,190.,h)+smoothstep(360.,480.,h+ns*90.)*.9;rk=clamp(rk,0.,1.);
 vec3 al=mix(mix(gr,C(92.,122.,62.),smoothstep(120.,260.,h)*.7),ro,rk);
 vec3 Nb=normalize(N+bn*rk*.55);
 /* 눈: 높은 곳, 너무 가파르지 않은 곳 */
 float sn=smoothstep(560.,640.,h+(ns-.5)*170.+N.y*60.)*smoothstep(.62,.38,sl+(cr-.5)*.34)*(1.-step(4300.,z)*.35);
 al=mix(al,vec3(.74,.79,.87),sn);Nb=normalize(mix(Nb,N,sn*.7));
 /* 모래 · 자갈: 바닷가, 선상지, 삼각주, 강가 */
 float be=smoothstep(9.+uV1.y*11.,3.5+uV1.y*8.,h+(ns-.5)*(3.+uV1.y*5.))*step(-400.,-rk);vec3 sa=mix(C(214.,192.,146.),C(232.,214.,172.),nb)*(.88+.20*nf);
 float veg=smoothstep(.50,.66,fb(P.xz/60.+4.))*.75;al=mix(al,mix(sa,gr*1.02,h<16.?veg*.95:veg*.55),clamp(sand*1.15,0.,1.));al=mix(al,sa,be*(1.-sand*.6));
 float mat=1.;vec4 da=vec4(w,0.,0.,1.);
 float wet=0.;
 if(h>-.2){al=mix(al,al*vec3(.62,.60,.56),smoothstep(3.2,.6,h)*.55);          // 젖은 바닷가
  float aa=fwidth(rd)*.9+.6,ri=smoothstep(aa,-aa,rd),b2=vB.x;al=mix(al,al*.72,smoothstep(7.,0.,rd)*.6*step(0.,rd));
  if(ri>.5||b2>.5){mat=2.;vec3 wc=mix(C(112.,172.,196.),C(48.,122.,172.),smoothstep(0.,-15.,rd));al=wc;Nb=vec3(0.,1.,0.);da=vec4(w,vA.y,b2>.5&&ri<.5?2.:vA.z,2.);}
 }else{mat=5.;al=mix(sa,C(150.,140.,112.),smoothstep(-10.,-160.,h))*(.80+.3*nf);da=vec4(w,h,0.,5.);}
 if(mat==1.)da=vec4(w,sn,rk,1.);
 /* 상태를 바꾼 풍경(uV1 = 물과 생물이 없는 땅, 넓은 모래밭, 빙하, 바위 해안 1 · 화산섬 2) */
 if(uV1.z>.5&&mat<3.){float gw=rd+(ns-.5)*30.,gm=smoothstep(60.,50.,gw)*smoothstep(330.,250.,vA.y+abs(gw)*.5);if(gm>.01){float cv=smoothstep(.62,.96,abs(fract(vA.y/19.+gw*gw/2900.+(ns-.5)*.5)*2.-1.));vec3 ic=mix(C(150.,196.,226.),C(232.,243.,250.),smoothstep(.30,.62,nb*.5+ns*.5));ic=mix(ic,C(70.,138.,190.),cv*.72);ic*=.92+.14*nf;
   al=mix(al,ic,gm);Nb=normalize(mix(Nb,normalize(N+vec3(0.,0.,cv*.5)),gm));if(gm>.5){mat=1.;da=vec4(w,1.,0.,1.);}}}
 if(uV1.w>.5&&uV1.w<1.5&&mat<3.&&z<230.&&P.x>1130.&&h>14.){float e=smoothstep(70.,6.,1424.-.1*z-P.x+(ns-.5)*60.)+smoothstep(.12,.34,sl);e=clamp(max(e,smoothstep(.56,.70,fb(P.xz/52.+31.))*.8),0.,1.);vec3 r2=mix(C(150.,142.,132.),C(196.,188.,174.),fb3(P/13.))*(.76+.42*fb3(P/3.4));al=mix(al,r2,e);Nb=normalize(Nb+bn*.6*e);}
 if(uV1.w>1.5&&h<-16.)discard;
 if(uV1.w>1.5&&h>-.2){float lv=vA.y,gu=fb(vec2(atan(P.x-2436.,P.z-3000.)*7.,length(P.xz-vec2(2436.,3000.))/90.));vec3 vb=mix(C(66.,58.,55.),C(112.,98.,90.),smoothstep(.3,.7,gu))*(.66+.6*g2);vb=mix(vb,C(150.,96.,74.),smoothstep(300.,400.,h+ns*60.)*.5);vb=mix(vb,gr*.80,smoothstep(120.,26.,h+(ns-.5)*110.)*smoothstep(.62,.40,sl)*.9);vb=mix(vb,sa*.8,smoothstep(9.,3.,h+(ns-.5)*4.));
   al=vb;Nb=normalize(N+bn*.8);mat=1.;da=vec4(w,0.,0.,1.);float lm=smoothstep(.35,.62,lv+(nf-.5)*.25)*smoothstep(118.,150.,h+20.*(nf-.5));if(lm>.02){al=mix(al,C(40.,28.,26.),lm*.7);da=vec4(w,lm,0.,7.);mat=7.;}}
 if(uV1.x>.5){vec2 vq=P.xz/vec2(58.,46.)+.9*(vec2(fb(P.xz/70.),fb(P.xz/70.+5.))-.5),vi=floor(vq),vf=fract(vq);float d1=9.,d2=9.,vd=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+.5+(h22(vi+g)-.5)*.86-vf;float e=dot(r,r);if(e<d1){d2=d1;d1=e;vd=h21(vi+g+3.3);}else d2=min(d2,e);}float pl=(sqrt(d2)-sqrt(d1))*step(z,1500.)+step(1500.,z);al=mix(C(112.,84.,60.),C(184.,144.,102.),smoothstep(.28,.70,nb*.6+ns*.4))*(.70+.34*nf+.3*(g2-.5));al*=.86+.26*vd;al*=mix(.50,1.,smoothstep(.02,.13,pl+(nf-.5)*.05));al=mix(al,C(96.,72.,56.)*(.7+.6*g2),clamp(rk*.75+smoothstep(.18,.4,sl)*.5,0.,1.));al*=mix(.80,1.,smoothstep(-8.,8.,rd));Nb=normalize(N+bn*(.35+.5*rk));mat=1.;da=vec4(w,0.,1.,1.);}
 float sh=shd(P,N,1.);float ao=mix(1.,.55+.45*smoothstep(.2,.75,cr),rk*.6);
 put(al,Nb,sh,ao,0.,h>-.2||uV1.x>.5?1.:0.,da);}`;
/* 앞에서 자른 땅속 */
const V_S=HEAD+`uniform sampler2D uA0;uniform mat4 uM;uniform float uBu;out vec3 vP;out float vH;void main(){int i=gl_VertexID>>1;vec4 a=texelFetch(uA0,ivec2(i,0),0);float y=(gl_VertexID&1)==0?a.y:-372.;vP=vec3(a.x,y,-.4);vH=a.y;if((gl_VertexID&1)==0)vP.y+=step(.05,uBu)*.8;gl_Position=uM*vec4(vP,1.);}`;
const F_S=HEAD+NOI+LIT+`uniform vec4 uV1;uniform float uBu;in vec3 vP;in float vH;
/* 둥근 알갱이: x 알갱이 속 정도(0 틈 ~ 1 가운데), y 알갱이 번호, zw 가운데에서 본 자리 */
vec4 grain(vec2 p,float jit){vec2 i=floor(p),f=fract(p);float d1=9.,d2=9.,id=0.;vec2 o=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),r=g+.5+(h22(i+g)-.5)*jit-f;float k=.72+.6*h21(i+g+3.7),d=length(r*vec2(.86,1.12))/k;if(d<d1){d2=d1;d1=d;id=h21(i+g+9.1);o=-r/k;}else d2=min(d2,d);}return vec4(clamp((d2-d1)*1.5,0.,1.),id,o);}
void main(){float x=vP.x,y=vP.y,d=vH-y;bool sea=vH<0.&&uV1.x<.5;float wv=(fb(vec2(x/170.,3.))-.5),n=fb(vec2(x,y)/26.),nf=n2(vec2(x,y)/2.4)*.5+n2(vec2(x,y)/1.2)*.5;
 float tp=smoothstep(1.,34.,vH);float t1=(17.+7.*wv*2.+4.*n2(vec2(x/22.,1.)))*tp,t2=mix(3.,44.+16.*wv,tp),yb=-112.+34.*(fb(vec2(x/240.,8.))-.5)+10.*(n2(vec2(x/40.,2.))-.5)-.02*(x-900.);
 float wt=sea?999.:mix(0.,13.,smoothstep(1395.,900.,x))+1.5*(n2(vec2(x/70.,5.))-.5);        // 지하수면: 바다 쪽으로 낮아져 해수면과 만남
 vec3 al;vec3 N=vec3(0.,0.,-1.);float mat=4.,po=0.,ao=1.,wr=.35;vec4 da;
 if(d<t1&&!sea){al=mix(C(62.,42.,28.),C(92.,64.,42.),n)*(.75+.5*nf);float gg=smoothstep(4.5,0.,d+2.5*(n2(vec2(x/3.,0.))-.5));al=mix(al,C(70.,96.,40.),gg*.85);vec4 g=grain(vec2(x,y)/7.,.9);N=normalize(vec3(g.zw*1.1,-1.));al*=.7+.5*g.x;}
 else if(d<t2){float k=smoothstep(t1,t1+16.,d);al=mix(C(104.,70.,44.),C(158.,112.,70.),k)*(.78+.42*nf);vec4 g=grain(vec2(x,y)/vec2(23.,17.),1.);float s=step(.72,g.y);if(s>.5&&g.x>.12){al=mix(C(150.,132.,112.),C(188.,170.,148.),fract(g.y*7.));N=normalize(vec3(g.zw*1.5,-.8));}else{vec4 e=grain(vec2(x,y)/6.,1.);N=normalize(vec3(e.zw*.8,-1.));al*=.82+.3*e.x;}}
 else if(y>yb&&d<150.){float k=smoothstep(t2,t2+10.,d)*smoothstep(yb,yb+8.,y);vec2 p=vec2(x,y)+2.*vec2(n,fb(vec2(y,x)/26.));float bl=y+6.*fb(vec2(x/130.,4.)),cz=bl>-26.?9.:bl>-52.?6.2:bl>-80.?8.:5.6;if(uBu>.05)cz=7.4;vec4 g=grain(p/vec2(cz*1.22,cz)+cz*3.1,.95);float r=smoothstep(.06,.22,g.x);
  vec3 a1=C(196.,170.,128.),a2=C(156.,138.,118.),a3=C(218.,204.,176.);float i3=fract(g.y*13.);vec3 gc=i3<.60?a1:i3<.84?a2:a3;gc=mix(gc,a1,.35)*(.88+.20*nf);
  float sat=smoothstep(wt+1.5,wt-1.5,y);vec3 ga=mix(C(96.,68.,44.),mix(C(44.,128.,196.),C(26.,96.,168.),smoothstep(0.,-100.,y)),sat);
  al=mix(ga,mix(gc,gc*vec3(.66,.82,1.0),sat*.85),r);al=mix(al,mix(gc*.94,C(84.,132.,170.),sat*.42),.40);N=normalize(vec3(g.zw*.85*r,-1.));ao=mix(1.,.74+.26*smoothstep(.1,.5,g.x),r);po=(1.-r)*sat;mat=sat>.5?6.:4.;}
 else {float b=vnoise_dummy(0.);vec2 p=vec2(x,y);float tilt=y*1.0+x*.045+22.*fb(vec2(x/300.,y/200.));float ly=fract(tilt/46.),id=floor(tilt/46.);al=mix(C(118.,108.,100.),C(150.,138.,126.),h11(id*3.7+2.));al*=.86+.24*fb(vec2(x/110.,tilt/3.2));al*=.70+.30*smoothstep(0.,.07,ly);
  float cr=abs(fb(p/vec2(120.,60.)+id*3.)-.5);al*=.86+.14*smoothstep(.0,.012,cr);al*=.9+.2*nf;al*=mix(1.,.80,smoothstep(-110.,-235.,y))*mix(1.,.26,smoothstep(-228.,-288.,y));N=normalize(vec3((fb(p/9.)-.5)*.9,(fb(p/9.+7.)-.5)*.9,-1.));}
 if(uV1.x>.5){float tilt=y+x*.02+20.*fb(vec2(x/280.,y/170.)),id=floor(tilt/38.),ly=fract(tilt/38.);al=mix(C(84.,62.,46.),C(140.,106.,78.),h11(id*2.7+1.))*(.78+.40*fb(vec2(x/90.,tilt/3.)));al*=.70+.30*smoothstep(0.,.08,ly);float cr=abs(fb(vec2(x,y)/vec2(110.,52.)+id*3.)-.5);al*=.80+.20*smoothstep(0.,.014,cr);al=mix(C(176.,134.,92.)*(.7+.5*nf),al,smoothstep(5.,18.,d+6.*wv));al*=mix(1.,.36,smoothstep(-150.,-300.,y));N=normalize(vec3((fb(vec2(x,y)/9.)-.5)*1.1,(fb(vec2(x,y)/9.+7.)-.5)*1.1,-1.));mat=4.;po=0.;}
 else if(uV1.w>.5){float rm=smoothstep(1116.,1214.,x-.62*(y+30.)*step(y,-30.)+84.*(fb(vec2(x,y)/74.)-.5)+30.*(n-.5))*smoothstep(-232.,-150.,y+60.*(n-.5));if(rm>.01){/* 층이 진 단단한 바위: 살짝 기운 지층과 층마다 어긋난 틈 */
   float tl=y+x*.075+9.*(fb(vec2(x/210.,y/160.))-.5)*2.,wr2=21.,li=tl/wr2+.55*sin(tl/47.),id=floor(li),lf=fract(li),hr=h11(id*3.1+4.),jx=(x+.16*y*(hr-.5)*4.+3.*(fb(vec2(y/7.,id))-.5))/mix(62.,118.,hr)+hr*9.,jc=floor(jx),jf=fract(jx);
   float fk=fb(vec2(x,y)/3.1),f2=fb(vec2(x/2.4,tl)/9.),sd3=h21(vec2(jc,id));vec3 rc=mix(C(150.,136.,120.),C(196.,180.,156.),hr*.75+.25*f2);rc=mix(rc,C(128.,108.,92.),step(.78,h11(id*5.7+2.))*.7);rc*=.92+.12*sd3;rc*=.84+.32*fb(vec2(x/34.,tl/1.7));rc=mix(rc,rc*.72,smoothstep(.54,.70,fk)*.6);rc*=.90+.20*n2(vec2(x,y)/1.1);
   float bl=min(lf,1.-lf)*wr2,vl=min(jf,1.-jf)*90.;float ln=smoothstep(1.5,.2,bl+1.6*(fk-.45))*.55+smoothstep(1.3,.1,vl+1.6*(fk-.45))*step(.42,sd3)*.50;rc*=1.-clamp(ln,0.,.72);
   al=mix(al,rc,rm);N=normalize(mix(N,vec3((sd3-.5)*.35+(fk-.5)*.8,(hr-.5)*.5+(lf-.5)*.5+(fb(vec2(x,y)/3.1+5.)-.5)*.8,-1.),rm));ao=mix(ao,1.,rm);if(rm>.5){mat=4.;po=0.;}
   float so=smoothstep(9.+5.*wv,5.,d)*smoothstep(1424.,1392.,x)*(sea?0.:1.);al=mix(al,mix(C(70.,48.,32.),C(82.,104.,46.),smoothstep(4.,0.,d))*(.7+.5*nf),so*rm);}}
 if(uBu>.05&&uV1.w<.5&&uV1.x<.5&&!sea&&x>1290.){float q=15.*smoothstep(1290.,1392.,x);al=mix(C(210.,188.,142.)*(.84+.26*nf),al,smoothstep(q*.25,q+.01,d));}
 /* 굴(uBu): 토끼가 사는 땅속 */
 if(uBu>.5){vec2 q=vec2(x-1048.,y-24.5)+1.6*(vec2(n2(vec2(x,y)/5.),n2(vec2(x,y)/5.+9.))-.5);float b=length(q/vec2(40.,14.5))-1.;vec2 t=vec2(x-(1003.+.20*(y-46.)),y-46.);float tn=max(abs(t.x-.018*t.y*t.y)-6.6,-(y-26.));tn/=9.;float bh=min(b,tn);float sd2=smoothstep(.10,-.05,bh);if(sd2>.01){vec3 in_=mix(C(92.,62.,40.),C(46.,29.,19.),smoothstep(-.1,-.9,b))*(.7+.6*nf);in_=mix(in_,C(186.,150.,88.)*(.6+.7*n2(vec2(x/3.4+y*.8,y/1.1))),smoothstep(17.5,13.5,y+1.5*n2(vec2(x/4.,1.)))*step(b,.1));al=mix(al,in_,sd2);N=normalize(mix(N,vec3(0.,.25,-1.),sd2));ao=mix(ao,.62+.38*smoothstep(-.02,-.5,bh),sd2);if(sd2>.5){mat=4.;po=0.;}}else al*=mix(1.,.82,smoothstep(.45,.10,bh));}
 if(sea&&d<14.)al=mix(C(206.,186.,142.)*(.85+.25*nf),al,smoothstep(3.,14.,d));
 float sh=1.;ao*=.62+.38*smoothstep(0.,26.,d+6.);if(sea)ao*=uBu>.05?mix(1.,.8,smoothstep(1395.,1560.,x)):.8;
 put(al,N,.62,ao,wr,1.,vec4(1.,mat>5.?po:0.,0.,mat));}`.replace('float b=vnoise_dummy(0.);','');
/* 나무 · 풀 · 뿌리 */
const V_O=HEAD+NOI+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aX;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;uniform mat4 uM;out vec3 vP,vN;out vec4 vX;out float vS;out vec3 vO;
void main(){float c=cos(iQ.x),s=sin(iQ.x);vec3 p=aP,n=aN;if(aX.z==2.){vec3 d=n*(n3(p*5.+iQ.y*37.)-.45)*.34;p+=d;}p.xz=mat2(c,-s,s,c)*p.xz;n.xz=mat2(c,-s,s,c)*n.xz;vO=aP;p.y*=iQ.z;vP=iP.xyz+p*iP.w;vN=n;vX=aX;vS=iQ.y;gl_Position=uM*vec4(vP,1.);}`;
const F_O=HEAD+NOI+LIT+`uniform vec4 uV1;in vec3 vP,vN,vO;in vec4 vX;in float vS;
void main(){vec3 N=normalize(vN),P=vP;float k=vX.z,ao=vX.w,wr=.25,sh;vec3 al;float w=uMain>.5?${D}./(${D}.+P.z):1.;
 if(k==1.){vec2 u=vX.xy;float e=u.x*u.x*1.0/(1.-.55*u.y*u.y+.001)+u.y*u.y;if(e>1.)discard;float r=h31(floor(vO*41.));al=mix(C(74.,116.,40.),C(136.,170.,62.),r*.75+.25*ao);al=mix(al,C(104.,140.,50.),fract(vS*7.3)*.5);al*=.80+.35*(1.-abs(u.x));wr=.35;}
 else if(k==2.){float t=fb3(vO*7.+vS*9.);al=mix(C(62.,100.,42.),C(128.,160.,66.),smoothstep(.3,.72,t));al=mix(al,mix(C(58.,104.,48.),C(150.,166.,70.),fract(vS*5.1)),.42);N=normalize(N+(vec3(n3(vO*13.+vS),n3(vO*13.+vS+5.),n3(vO*13.+vS+9.))-.5)*1.1);ao*=.55+.6*t;}
 else if(k==3.){float t=fb3(vO*vec3(16.,9.,16.)+vS*9.);al=mix(C(34.,68.,44.),C(76.,112.,62.),t);al=mix(al,C(52.,92.,58.),fract(vS*3.7)*.6);N=normalize(N+(vec3(n3(vO*22.+vS),n3(vO*22.+vS+5.),n3(vO*22.+vS+9.))-.5)*.9);ao*=.5+.7*t;}
 else if(k==6.){vec3 q=vO;float bl=smoothstep(-.15,-.85,vN.y)*smoothstep(.36,.46,q.y)*smoothstep(.24,.12,q.x)*.8;al=mix(C(122.,76.,42.),C(176.,120.,70.),smoothstep(.45,-.2,N.y)*.5+.5*n3(q*vec3(34.,20.,34.)));al=mix(al,C(226.,206.,176.),bl);al=mix(al,C(236.,224.,204.),smoothstep(-.375,-.40,q.x)*step(.50,q.y));al=mix(al,C(92.,60.,38.),smoothstep(.34,.10,q.y)*.55);al=mix(al,C(40.,30.,26.),max(step(q.y,.035),smoothstep(.548,.560,q.x)));
  float ey=length((q-vec3(.432,.915,.046*sign(q.z)))*vec3(1.,1.1,.8));al=mix(al,C(24.,18.,16.),smoothstep(.019,.013,ey));wr=.4;}
 else if(k==7.){al=mix(C(120.,92.,62.),C(214.,192.,152.),smoothstep(.95,1.18,vO.y));wr=.4;}
 else if(k==5.){al=mix(C(84.,118.,44.),C(160.,182.,84.),vX.y*.8+.2*h11(vS*91.));wr=.6;}
 else if(k==8.){float t=fb3(vO*3.1+vS*7.),t2=fb3(vO*11.+vS*3.);al=mix(C(122.,114.,106.),C(186.,176.,162.),t)*(.72+.5*t2);if(uV1.x>.5)al=mix(C(104.,76.,56.),C(158.,120.,86.),t)*(.66+.6*t2);N=normalize(N+(vec3(n3(vO*9.),n3(vO*9.+5.),n3(vO*9.+9.))-.5)*.9);wr=.1;}
 else if(k==9.||k==10.){int c=int(vX.x+.5);vec3 pc=c==0?C(232.,184.,148.):c==1?C(52.,36.,28.):c==2?C(214.,96.,48.):c==3?C(58.,78.,112.):c==4?C(236.,190.,64.):c==5?C(84.,118.,150.):c==6?C(62.,52.,48.):c==7?C(196.,170.,138.):c==8?C(226.,208.,184.):c==9?C(24.,18.,16.):c==10?C(248.,244.,238.):c==11?C(208.,132.,128.):c==12?C(70.,104.,84.):C(150.,124.,96.);
  float t=n3(vO*(k==10.?70.:46.)+vS*5.);al=pc*(c==7||c==8||c==13?.78+.44*t:.90+.20*t);wr=.45;}
 else {float t=n3(vec3(vO.x*30.,vO.y*7.,vO.z*30.));al=mix(C(70.,50.,36.),C(128.,98.,72.),t);if(k==4.)al=mix(C(104.,72.,46.),C(168.,126.,86.),t);}
 sh=k==4.?.8:k==10.?.42:shd(P,N,k==1.?1.6:1.);put(al,N,sh,ao,wr,1.,vec4(w,0.,0.,k==4.||k==0.?3.:3.));}`;
const F_D=HEAD+`in vec4 vX;void main(){if(vX.z==1.&&dot(vX.xy,vX.xy)>.9)discard;}`,F_DT=HEAD+`in vec3 vP;void main(){if(vP.y<-6.)discard;}`;
/* 구운 그림을 반으로 줄이며 구석의 그늘을 더함 */
const V_Q=HEAD+`out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vU=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const F_R=HEAD+NOI+`uniform sampler2D uB0,uB1,uB2;uniform int uK;uniform float uAO,uZx;in vec2 vU;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
void main(){ivec2 p=ivec2(gl_FragCoord.xy)*uK;vec4 a=vec4(0.),b=vec4(0.);float n=0.;for(int y=0;y<uK;y++)for(int x=0;x<uK;x++){ivec2 q=p+ivec2(x,y);a+=texelFetch(uB0,q,0);b+=texelFetch(uB1,q,0);n++;}a/=n;b/=n;vec4 c=texelFetch(uB2,p,0);
 float oc=0.;if(uAO>0.&&c.w>.5&&c.w<3.5){float z=${D}./c.x-${D}.,an=h21(gl_FragCoord.xy)*6.283,W=0.;for(int i=0;i<28;i++){float r=(float(i)+.6)/28.,k=float(i)*2.4+an;vec2 o=vec2(cos(k),sin(k))*r*r*46.*(1.+uZx)*(.35+.65*c.x)*float(uK);vec4 e=texelFetch(uB2,clamp(p+ivec2(o),ivec2(0),textureSize(uB2,0)-1),0);if(e.w<.5)continue;float ez=${D}./e.x-${D}.,dz=z-ez,R=26.+z*.035;oc+=smoothstep(1.5+z*.004,R*.4,dz)*smoothstep(R*3.2,R,dz);W++;}oc=oc/28.*uAO;}
 float s=clamp(1.-oc*1.25,0.,1.);a.rgb*=mix(1.,s,.35);b.rgb*=s;o0=a;o1=b;o2=c;}`;
/* 이어 붙는 3D 무늬(구름) */
const F_N=HEAD+`uniform float uZ;in vec2 vU;out vec4 o;
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h(ivec3 c,int n){c=((c%n)+n)%n;return vec3(pcg(uvec3(c)+uvec3(n*7)))*(1./4294967296.);}
float vor(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 g=ivec3(x,y,z);vec3 q=vec3(g)+h(i+g,n)-f;d=min(d,dot(q,q));}return 1.-min(1.,sqrt(d));}
float val(vec3 p,int n){p*=float(n);ivec3 i=ivec3(floor(p));vec3 f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){ivec3 g=ivec3(k&1,(k>>1)&1,k>>2);vec3 w=mix(1.-f,f,vec3(g));s+=w.x*w.y*w.z*h(i+g,n).x;}return s;}
void main(){vec3 p=vec3(vU,uZ);float a=vor(p,3),b=vor(p,7),c=vor(p,15);o=vec4(a*.60+b*.28+c*.12,val(p,4)*.5+val(p,8)*.3+val(p,16)*.2,b*.6+c*.4,c);}`;
const BX=[770,8,1150,250];   // 구름을 그리는 곳(무대 px)
/* 구름: 공 여러 개를 합친 덩이에서 3D 무늬를 깎아 내고, 시선을 따라 읽으며 햇빛이 지나온 두께를 잰다 */
const F_C=HEAD+`uniform sampler3D uV;uniform vec4 uCA[4],uCB[4];uniform float uT;uniform vec2 uSun;uniform int uST;in vec2 vU;out vec4 o;
const vec4 B[13]=vec4[13](vec4(-0.050,0.300,0.000,0.360),vec4(-0.420,0.260,0.040,0.310),vec4(0.360,0.260,-0.040,0.330),vec4(-0.200,0.620,0.000,0.300),vec4(0.240,0.560,0.040,0.270),vec4(-0.700,0.170,0.000,0.240),vec4(0.680,0.180,0.040,0.250),vec4(-0.560,0.460,0.080,0.220),vec4(0.560,0.460,-0.080,0.230),vec4(0.030,0.740,0.000,0.200),vec4(-0.900,0.090,0.000,0.160),vec4(0.910,0.090,0.000,0.160),vec4(-0.360,0.740,0.050,0.170));
float dens(vec3 p,int i,bool fine){vec4 a=uCA[i],b=uCB[i];vec3 q=(p-vec3(a.x,a.y,0.))/a.z;q.y=-q.y;float f=-1.;float sx=b.z>4.?-1.:1.;for(int k=0;k<13;k++){float g=smoothstep(float(k)*.046,float(k)*.046+.45,b.x);vec3 c=B[k].xyz;c.x*=sx;c.y*=a.w*(.55+.45*g);c.x*=.72+.28*g;float r=B[k].w*(.35+.65*g)*g;vec3 e=q-c;e.z*=.9;f=max(f,(r-length(e))/.34);}
 f=min(f,(q.y-.0)*7.);if(f<-.42)return 0.;
 vec3 u=p/230.+vec3(b.z*.37,uT*.006,b.z*.21);float n=textureLod(uV,u,0.).r;f+=(n-.50)*.92;if(fine){vec4 m=textureLod(uV,p/88.+vec3(b.z,uT*.013,0.),0.);f+=(m.b-.5)*.36;}
 return clamp(f*3.4,0.,1.)*b.y;}
void main(){vec2 P=vec2(${BX[0]}.,${BX[1]}.)+vec2(vU.x,1.-vU.y)*vec2(${BX[2]}.,${BX[3]}.);vec3 col=vec3(0.);float T=1.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<4;i++){if(uCB[i].x<.01||uCB[i].y<.01)continue;vec4 a=uCA[i];vec2 q=(P-a.xy)/a.z;if(abs(q.x)>1.35||q.y>.35||q.y<-a.w-.75)continue;
  float R=a.z*.62,st=2.*R/float(uST);vec3 L=normalize(vec3((uSun.x-a.x)/620.,-.95,-.16));
  for(int k=0;k<uST;k++){vec3 p=vec3(P,-R+(float(k)+j)*st);float d=dens(p,i,true);if(d<.01)continue;
   float s=0.;for(int m=1;m<=5;m++){float e=float(m)*float(m)*.018*a.z+2.;s+=dens(p+L*e,i,false)*(float(2*m-1)*.018*a.z);}
   float hh=clamp((a.y-p.y)/(a.z*a.w),0.,1.);float li=exp(-s*.050)*.70+exp(-s*.010)*.30;float pw=1.-exp(-d*3.2);li*=mix(1.,.72+.28*pw,.6);
   vec3 am=mix(vec3(.34,.42,.54),vec3(.56,.70,.88),pow(hh,.7));vec3 c=vec3(1.,.97,.92)*li*.96+am*.52*mix(uCB[i].w,1.,smoothstep(0.,.6,hh));float al=1.-exp(-d*st*.085);col+=T*al*c;T*=1.-al;if(T<.02)break;}
  if(T<.02)break;}
 o=vec4(col,1.-T);}`;
/* 매 화면: 하늘 · 바다 · 구운 땅 · 강물 · 지하수 · 구름을 합침 */
const F_X=HEAD+NOI+`uniform sampler2D uB0,uB1,uB2,uI0,uI1,uI2,uW,uCl;uniform vec4 uCA[4],uCB[4],uIn[4],uHl;uniform float uT,uRn,uRv,uRf,uGw,uSu,uDim;uniform vec2 uSun;uniform vec3 uL;in vec2 vU;out vec4 o;
const vec3 SC=vec3(1.,.945,.84)*1.62,AC=vec3(.66,.79,1.)*.62;const vec2 MO=vec2(${MO[0].toFixed(1)},${MO[1].toFixed(1)});
vec3 skyc(float e){e=clamp(e,0.,1.);vec3 a=C(198.,226.,243.),b=C(112.,178.,228.),c=C(34.,98.,176.);vec3 s=mix(a,b,smoothstep(0.,.34,e));return mix(s,c,smoothstep(.25,1.,e));}
float cs(vec2 q){float s=0.;for(int i=0;i<4;i++){vec4 a=uCA[i];float g=uCB[i].x*uCB[i].y;if(g<.02)continue;float f=a.x<1420.?.352:.50;vec2 c=vec2(${EX}.+(a.x-${EX}.)/f-(a.x<1420.?230.:70.),${D}./f-${D}.);vec2 e=(q-c)/(a.z/f*vec2(1.0,1.15));float n=texture(uW,q/900.).z;s=max(s,g*smoothstep(1.12,.45,length(e)+(n-.5)*.7));}return s;}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
void main(){vec2 p=vec2(vU.x*1920.,(1.-vU.y)*1080.);
 float w=max((p.y-${HZ}.)/${EH}.,.0015);vec2 q=vec2(${EX}.+(p.x-${EX}.)/w,${D}./w-${D}.);             // 바다 면의 자리
 float fw=clamp(1.-w*1.15,0.,1.);
 vec4 n1=texture(uW,q/330.+uT*vec2(.010,-.016)),n2_=texture(uW,q/121.+uT*vec2(-.021,-.028)),n3_=texture(uW,q/1270.+uT*vec2(.0035,-.006)),n4=texture(uW,q/58.+uT*vec2(.05,-.06));
 vec4 a=texture(uB0,vU),b=texture(uB1,vU),d=texelFetch(uB2,ivec2(vU*vec2(textureSize(uB2,0))),0);
 vec3 sk=skyc((${HZ}.-p.y)/${HZ}.);{float r=length(p-uSun);sk+=uSu*(vec3(1.,.93,.74)*.40*exp(-r/52.)+vec3(.62,.86,1.)*.20*exp(-r/200.));sk=mix(sk,vec3(1.,.985,.90)*1.25,uSu*smoothstep(46.,43.,r));}
 vec3 col=sk;float cov=a.a,land=b.a,mat=d.w;
 /* 바다 */
 float sw=4.*sin(p.x/61.-uT*1.15)+2.6*sin(p.x/27.+uT*1.7)+1.6*(n2(vec2(p.x/14.+uT*.6,uT*.3))-.5);float ysea=${Y0}.+sw*.72;
 if(p.y>${HZ}.){vec2 s=((n1.xy-.5)*.55+(n2_.xy-.5)*.55*(1.-fw*.7)+(n3_.xy-.5)*.40+(n4.xy-.5)*.42*(1.-smoothstep(0.,.5,fw)))*(1.-.55*fw);vec3 N=normalize(vec3(-s.x*.95,1.,-s.y*.95)),V=normalize(vec3(q.x-${EX}.,-${EH}.,q.y+${D}.)),R=reflect(V,N);R.y=abs(R.y)+.02;
  float fr=.04+.62*pow(1.-max(dot(N,-V),0.),3.),dep=mat==5.?max(0.,-d.y):180.;vec3 deep=mix(C(34.,122.,176.),C(20.,92.,156.),smoothstep(40.,200.,dep)),sh=C(110.,204.,204.);
  float kk=exp(-dep/13.);vec3 bs=mix(deep,sh,exp(-dep/42.)*.9);bs=mix(bs,lin(a.rgb/max(a.a,.01))*SC*.8+vec3(.01,.03,.03),kk*.55*step(4.5,mat)*step(mat,5.5));bs*=.90+.34*(n3_.z-.4)+.22*(n1.z-.5);
  float cl=cs(q);bs*=1.-.34*cl;
  vec3 rf=skyc(clamp(R.y*.85,0.,.42))*(1.-.25*cl);vec3 se=mix(bs,rf,clamp(fr,0.,.40));
  vec3 Ls=normalize(vec3((uSun.x-${EX}.)/${D}.,(${HZ}.-uSun.y)/${D}.,1.));float sp=pow(max(dot(R,Ls),0.),260.);se+=vec3(1.,.95,.84)*sp*.24*uSu*(1.-cl);
  /* 바닷가의 잔물결과 거품 */
  float hs=mat==5.?d.y:-99.,ph=hs/2.6+uT*.42+n1.z*1.6;float fo=smoothstep(.72,.95,sin(ph*3.1416)*.5+.5)*smoothstep(-9.,-1.,hs)*smoothstep(.35,.62,n2_.z+.12)*smoothstep(.62,.80,w)+smoothstep(-1.5,-.1,hs)*.6;se=mix(se,vec3(.92,.96,.97),clamp(fo,0.,.85)*step(4.5,mat));
  /* 강어귀에서 퍼지는 흙탕물 */
  if(uRv>.001){vec2 e=q-MO-vec2(205.,-12.);e.y/=1.25;float r=length(e),pl=smoothstep(300.*uRv+30.,20.,r+(n3_.z-.5)*260.+(n1.z-.5)*70.)*smoothstep(-240.,-90.,e.x)*uRv;se=mix(se,mix(C(150.,164.,140.),C(204.,182.,134.),pl),pl*.66);}
  se=mix(se,C(196.,224.,240.),smoothstep(.10,.0,w)*.8);col=mix(col,se,smoothstep(${HZ}.,${HZ}.+1.5,p.y));}
 /* 앞에서 자른 바닷속: 들여다본 깊이만큼 푸르게 */
 if(p.y>ysea-1.&&(mat<.5||mat==5.)){float z=mat==5.?${D}./d.x-${D}.:900.,dp=p.y-ysea;vec3 fl=lin(a.rgb/max(a.a,.01))*SC*.7+lin(b.rgb/max(a.a,.01))*AC*.8;float ca=pow(texture(uW,vec2(p.x,z*1.+dp)/150.+uT*vec2(.02,.03)).z,3.)*exp(-dp/120.);fl*=1.+1.8*ca;
  vec3 wa=mix(C(70.,170.,206.),C(12.,72.,136.),smoothstep(0.,250.,dp));vec3 v=mix(fl*exp(-dp*vec3(.010,.0042,.0026)),wa,1.-exp(-z*.0062-dp*.0011));
  vec2 r=vec2(p.x+dp*.52,dp);float ry=pow(n2(vec2(r.x/46.+uT*.10,uT*.13)),2.)*.6+pow(n2(vec2(r.x/17.-uT*.16,uT*.2+4.)),3.)*.4;v+=C(150.,220.,240.)*ry*.62*exp(-dp/135.);v*=1.-.12*cs(vec2(p.x,40.));
  v=mix(v,vec3(.86,.96,1.),smoothstep(3.2,.4,abs(dp-.6))*.85);v+=vec3(.10,.18,.2)*smoothstep(16.,0.,dp);col=mix(col,v,smoothstep(-1.,1.,dp));land=0.;}
 /* 구운 땅 */
 float lz=${D}./max(d.x,.12)-${D}.;vec2 lq=vec2(${EX}.+(p.x-${EX}.)/max(d.x,.12),lz);float cl2=(mat==4.||mat==6.)?0.:cs(lq);
 vec3 ld=lin(a.rgb/max(a.a,.004))*SC*(1.-.62*cl2)+lin(b.rgb/max(a.a,.004))*AC*(1.-.12*cl2);
 {ivec2 z=ivec2(vU*vec2(textureSize(uB2,0)));float rr=0.;vec4 dd=d;for(int i=0;i<4;i++){vec4 e=texelFetch(uB2,z+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0),0);if(e.w==2.){rr+=1.;if(mat!=2.)dd=e;}}rr=(rr+(mat==2.?2.:0.))/6.;if(rr>0.&&mat<3.5){vec3 l0=ld;float s=dd.y/${RV.len.toFixed(1)};vec2 u=dd.z>1.7?lq/vec2(60.,60.):vec2(dd.y/230.-uT*.23,dd.z*.62);float f1=texture(uW,u*vec2(.55,.9)).z,f2=texture(uW,u*vec2(1.3,2.1)+.3).z,f=smoothstep(.52,.86,f1*.5+f2*.5);
  vec3 rc=mix(ld*.92,skyc(.35)*.9,.24);rc=mix(rc,C(150.,150.,120.),uRv*.14*smoothstep(.12,.6,s));rc+=vec3(.75,.90,1.)*f*(.20+.55*uRf);ld=mix(rc,C(20.,112.,190.)*1.1+vec3(.5,.7,.8)*f*.6,uRf*.45);ld=mix(l0,ld,rr);}}
 if(mat==6.){float x=p.x,y=p.y-${Y0}.;vec2 u=vec2(x-uT*24.+8.*sin(y/21.),y*1.35+7.*sin(x/90.));float f=smoothstep(.50,.82,n2(u/vec2(62.,15.))*.7+n2(u/vec2(24.,9.)+3.)*.3);ld+=d.y*(vec3(.22,.55,.90)*f*(.16+.62*uGw)+vec3(.02,.14,.28)*uGw);}
 if(uRn>.001&&mat<4.){float u=uRn*smoothstep(1450.,1650.,lz)*cl2;ld*=1.-.10*u;}
 /* 먼 곳은 공기에 묻혀 푸르스름하게 */
 float hz=(1.-exp(-max(lz-500.,0.)/6800.))*step(mat,3.5);ld=mix(ld,C(176.,208.,234.)*1.02,hz*.92);
 /* 권역 밝히기 */
 float any=max(max(uHl.x,uHl.y),max(uHl.z,uHl.w)),hw=(land<.5&&p.y>${HZ}.&&cov<.99)||mat==2.||mat==6.?uHl.y:0.;if(any>.001){float g=mat==3.?uHl.w:mat==2.?uHl.y:mat==6.?mix(uHl.z,uHl.y,d.y):mat==1.?mix(uHl.z,uHl.y,d.y):mat==4.?uHl.z:0.;vec3 gy=vec3(dot(ld,vec3(.3,.6,.1)))*vec3(.30,.36,.46);ld=mix(ld,gy,any*(1.-g));}
 float lc=clamp(land,0.,1.);col=mix(col,ld,lc);if(any>.001&&lc<.5){float g=p.y>${HZ}.?uHl.y:uHl.x;vec3 gy=vec3(dot(col,vec3(.3,.6,.1)))*vec3(.30,.36,.46);col=mix(col,gy,any*(1.-g));}
 /* 비 기둥(멀리서 본 옅은 장막)과 구름 */
 if(uRn>.001){float u=(p.x-1018.+(p.y-${CLB}.)*.05)/150.;float v=exp(-u*u*u*u)*smoothstep(${CLB}.-14.,${CLB}.+26.,p.y)*smoothstep(450.,310.,p.y);v*=.55+.6*n2(vec2(p.x/9.+p.y*.02,p.y/90.-uT*3.));col=mix(col,C(190.,206.,222.),v*.26*uRn);}
 {vec2 u=(p-vec2(${BX[0]}.,${BX[1]}.))/vec2(${BX[2]}.,${BX[3]}.);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec4 c=texture(uCl,vec2(u.x,1.-u.y));col=col*(1.-c.a)+c.rgb;}}
 /* 둥근 창: 같은 땅을 가까이에서 */
 for(int i=0;i<4;i++){vec4 c=uIn[i];if(c.w<.01)continue;vec2 e=(p-c.xy)/(c.z*c.w);float r=length(e);if(r>1.02)continue;vec2 u=(e*vec2(1.,-1.)*.5+.5);vec2 t=vec2((u.x*.98+.01+float(i))/4.,u.y);vec4 A=texture(uI0,t),B=texture(uI1,t);ivec2 z=ivec2(t*vec2(textureSize(uI2,0)));vec4 K=texelFetch(uI2,z,0);
  vec3 k=lin(A.rgb/max(A.a,.004))*SC+lin(B.rgb/max(A.a,.004))*AC;vec2 g=u*vec2(3.2,5.)+float(i);vec4 m=texture(uW,g*.35+uT*vec2(.02,.03)),m2=texture(uW,g*.9-uT*vec2(.03,.02));
  if(K.w==2.){vec2 h=K.z>1.7?u*4.:vec2(K.y/190.-uT*.26,K.z*.62);float f=smoothstep(.50,.84,texture(uW,h*vec2(.55,.9)).z*.5+texture(uW,h*vec2(1.3,2.1)+.3).z*.5);k=mix(k,C(52.,128.,190.),.40)+vec3(.6,.75,.85)*f*.40;}
  float sea=clamp(1.-B.a,0.,1.);if(sea>0.){float dp=K.w==5.?-K.y:200.;vec3 se=mix(C(16.,88.,150.),C(96.,190.,196.),exp(-dp/30.))*(.88+.28*m.z)+vec3(.5,.6,.65)*pow(m2.z,7.)*.5;se=mix(se,C(196.,172.,124.),.34*exp(-dp/30.));k=mix(k,se,sea);}
  if(A.a<.99&&i<1)k=mix(mix(skyc(.10),skyc(.5),u.y),lin(A.rgb/max(A.a,.004))*SC+lin(B.rgb/max(A.a,.004))*AC,clamp(A.a,0.,1.));
  k*=1.-.28*smoothstep(.80,1.,r);col=mix(col,k,smoothstep(1.01,.99,r)*min(1.,c.w*1.5));}
 col=max(col,0.);col=mix(col,.72+.28*(1.-exp(-(col-.72)/.28)),step(.72,col));col=mix(col,col*col*(3.-2.*col),.10);
 o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+(h21(gl_FragCoord.xy+fract(uT))-.5)/255.,1.);}`;
/* 비와 눈: 구름 밑에서 땅까지 떨어지는 줄기 */
const NR=820;
const V_R=HEAD+NOI+`uniform sampler2D uA0;uniform float uT,uRn;out vec2 vC;flat out vec2 vK;out float vW;
void main(){float i=float(gl_InstanceID),a=h11(i+.5),b=h11(i*1.7+3.1),c=h11(i*2.3+7.7),e=h11(i*3.1+1.3);int v=gl_VertexID;vec2 k=vec2(v&1,v>>1);
 float z=mix(1500.,2750.,pow(b,.8)),w=${D}./(${D}.+z),xs=${1014}.+(a*2.-1.)*178.*sqrt(1.-.25*b),x=${EX}.+(xs-${EX}.)/w;
 ivec2 g=ivec2(clamp((xs-(${XS0}.))/${DX}.,0.,${NX-1}.),clamp((1.-w)/${DW.toFixed(8)},0.,${NZ-1}.));float h=texelFetch(uA0,g,0).y,y0=${EH}.+(${HZ}.-${CLB}.)/w;
 bool sn=h>395.+90.*(c-.5);float H=max(40.,y0-h),sp=sn?150.:760.,u=fract(e+uT*sp/H*(.85+.3*c)),y=y0-H*u;
 vec2 s=vec2(${EX}.+(x-${EX}.)*w,${HZ}.+(${EH}.-y)*w);float op=min(1.,u*9.)*min(1.,(1.-u)*12.)*uRn*smoothstep(1.,.62,abs(a*2.-1.));
 vec2 q;if(sn){s.x+=6.*sin(uT*1.2+i);float r=1.5+1.2*c;q=s+(k-.5)*2.*r*1.25;vC=(k-.5)*2.;}else{float l=15.+9.*c;q=s+vec2((k.x-.5)*2.7-(k.y)*1.3,(k.y-.5)*l);vC=vec2((k.x-.5)*2.,k.y);}
 vK=vec2(sn?1.:0.,op*(sn?.95:.72));vW=w;if(float(gl_InstanceID)>uRn*${NR}.)q=vec2(-99.);gl_Position=vec4(q.x/960.-1.,1.-q.y/540.,0.,1.);}`;
const F_RN=HEAD+`uniform sampler2D uB2;uniform vec2 uWH;in vec2 vC;flat in vec2 vK;in float vW;out vec4 o;void main(){vec4 d=texelFetch(uB2,ivec2(gl_FragCoord.xy/uWH*vec2(textureSize(uB2,0))),0);if(d.w>.5&&d.x>vW*1.012)discard;float a=vK.x>.5?smoothstep(1.,.55,length(vC)):(1.-abs(vC.x))*smoothstep(0.,.5,vC.y)*1.25;vec3 c=vK.x>.5?vec3(1.):vec3(.93,.97,1.);o=vec4(c,1.)*clamp(a*vK.y,0.,1.);}`;

/* ── 도형 ── */
const M4=(()=>{const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;};
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const basis=(e,r,u,f)=>new Float32Array([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,e),-dot(u,e),-dot(f,e),1]);
  return {main(){const A=1.3187,B=-2.2584,o=new Float32Array(16);/* 열 우선: x, y, z, 1 */const k=EX/960-1,h=1-HZ/540;o[0]=1/960;o[5]=1/540;o[8]=k/D;o[9]=h/D;o[10]=A/D;o[11]=1/D;o[12]=k-EX/960;o[13]=h-EH/540;o[14]=A+B;o[15]=1;return o;},
    look(e,t,fov){const f=nrm(sub(t,e)),r=nrm(crs([0,1,0],f)),u=crs(f,r),n=20,F=6000,s=1/Math.tan(fov/2);return mul(new Float32Array([s,0,0,0,0,s,0,0,0,0,(F+n)/(F-n),1,0,0,-2*F*n/(F-n),0]),basis(e,r,u,f));},
    sun(c,ex,ez,L=L3){const f=L.map(v=>-v),r=nrm(crs([0,1,0],f)),u=crs(f,r),e=c;return mul(new Float32Array([1/ex,0,0,0,0,1/ex,0,0,0,0,1/ez,0,0,0,0,1]),basis(e,r,u,f));}};})();
function geo(){const a=[];const v=(p,n,x)=>a.push(p[0],p[1],p[2],n[0],n[1],n[2],x[0],x[1],x[2],x[3]);return {a,v};}
const N3=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
/* 관(줄기 · 가지 · 뿌리): 점 [x,y,z,굵기] 목록 */
function tube(g,P,k,ao=1,ns=7){const rings=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],t=N3([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=N3(Math.abs(t[1])<.9?[t[2],0,-t[0]]:[1-t[0]*t[0],-t[0]*t[1],-t[0]*t[2]]),w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],o=[];for(let j=0;j<=ns;j++){const q=j/ns*Math.PI*2,c=Math.cos(q),s=Math.sin(q),n=[u[0]*c+w[0]*s,u[1]*c+w[1]*s,u[2]*c+w[2]*s];o.push([[p[0]+n[0]*p[3],p[1]+n[1]*p[3],p[2]+n[2]*p[3]],n]);}return o;});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<ns;j++){const A=rings[i][j],B=rings[i][j+1],C=rings[i+1][j],E=rings[i+1][j+1];[A,C,B,B,C,E].forEach(q=>g.v(q[0],q[1],[0,0,k,ao]));}}
/* 잎이 달린 나무(높이 1): n = 잎의 수, ls = 잎의 크기 */
function leafy(seed,n,ls,o={}){sd=seed;const g=geo(),W=o.w||.36,cy=o.cy||.62,CL=[],tk=o.tk||1;const nc=o.nc||22;for(let i=0;i<nc;i++){const u=(i+.5)/nc,th=i*2.39996+R()*.5,v=1-1.62*u,r=Math.sqrt(Math.max(0,1-v*v)),q=.62+.42*R();CL.push([Math.cos(th)*r*W*q*(1+.12*Math.cos(th*2+seed)),cy+v*.33*q,Math.sin(th)*r*W*q,.085+.070*R()]);}CL.push([0,cy+.05,0,.17]);
  const tr=[[0,-.02,0,.040*tk],[.004,.05,0,.027*tk],[-.006,.18,.004,.022*tk],[.006,.32,0,.018*tk],[0,.5,0,.012*tk],[0,.7,0,.005]];tube(g,tr,0,.8);
  CL.forEach((c,i)=>{if(i%2||i>nc)return;const y0=.22+.24*R();tube(g,[[0,y0,0,.013*tk],[c[0]*.45,mix(y0,c[1],.55),c[2]*.45,.008*tk],[c[0]*.9,c[1]-.02,c[2]*.9,.003]],0,.6,5);});
  for(let i=0;i<n;i++){const c=CL[Math.floor(R()*CL.length)],u=R()*2-1,a=R()*6.2832,q=Math.sqrt(1-u*u),d=[q*Math.cos(a),u,q*Math.sin(a)],rr=c[3]*(.62+.42*Math.sqrt(R())),p=[c[0]+d[0]*rr,c[1]+d[1]*rr*.86,c[2]+d[2]*rr],o2=N3([p[0]/W,(p[1]-cy)/.36,p[2]/W]),ex=Math.hypot(p[0]/W,(p[1]-cy)/.36,p[2]/W);
    const n0=N3([d[0]*.6+o2[0]*.7+(R()-.5)*.5,d[1]*.6+o2[1]*.7+.25+(R()-.5)*.5,d[2]*.6+o2[2]*.7+(R()-.5)*.5]),t0=N3([R()-.5,R()-.5,R()-.5]),b1=N3([n0[1]*t0[2]-n0[2]*t0[1],n0[2]*t0[0]-n0[0]*t0[2],n0[0]*t0[1]-n0[1]*t0[0]]),b2=[n0[1]*b1[2]-n0[2]*b1[1],n0[2]*b1[0]-n0[0]*b1[2],n0[0]*b1[1]-n0[1]*b1[0]],s=ls*(.7+.6*R()),ao=cl(.28+.75*ss(.35,1.02,ex)*(.72+.28*(d[1]*.5+.5))+.1*(R()-.5),.2,1);
    const co=[[-1,-1],[1,-1],[-1,1],[1,1]].map(k=>[[p[0]+(b1[0]*k[0]*.62+b2[0]*k[1])*s,p[1]+(b1[1]*k[0]*.62+b2[1]*k[1])*s,p[2]+(b1[2]*k[0]*.62+b2[2]*k[1])*s],k]);[0,1,2,2,1,3].forEach(j=>g.v(co[j][0],n0,[co[j][1][0],co[j][1][1],1,ao]));}
  return new Float32Array(g.a);}
/* 멀리 있는 나무: 넓은잎(둥근 덩이 몇 개), 바늘잎(겹친 원뿔) */
function broad(){const g=geo(),t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(N3),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const mid=(a,b)=>N3([a[0]+b[0],a[1]+b[1],a[2]+b[2]]);let T=F.map(f=>f.map(i=>V[i]));T=T.flatMap(q=>{const a=mid(q[0],q[1]),b=mid(q[1],q[2]),c=mid(q[2],q[0]);return [[q[0],a,c],[a,q[1],b],[c,b,q[2]],[a,b,c]];});
  [[0,.62,0,.34],[-.20,.50,.06,.25],[.21,.52,-.05,.26],[.03,.46,-.20,.24],[-.03,.78,.03,.22]].forEach(c=>T.forEach(q=>q.forEach(p=>g.v([c[0]+p[0]*c[3],c[1]+p[1]*c[3]*.92,c[2]+p[2]*c[3]],p,[0,0,2,cl(.42+.62*(c[1]+p[1]*c[3]-.2),.3,1)]))));tube(g,[[0,-.05,0,.05],[0,.4,0,.035]],0,.7,5);return new Float32Array(g.a);}
function conif(){const g=geo();sd=99;for(let t=0;t<6;t++){const y0=.12+t*.135,y1=y0+.27-t*.012,r=.235*(1-t/7.2),n=11;for(let j=0;j<n;j++){const a=j/n*6.2832+t,b=(j+1)/n*6.2832+t,ra=r*(j%2?1.08:.86),rb=r*((j+1)%2?1.08:.86),A=[Math.cos(a)*ra,y0-(j%2?.03:0),Math.sin(a)*ra],B=[Math.cos(b)*rb,y0-((j+1)%2?.03:0),Math.sin(b)*rb],T=[0,Math.min(1,y1),0],n1=N3([Math.cos(a),.45,Math.sin(a)]),n2=N3([Math.cos(b),.45,Math.sin(b)]),n3=N3([Math.cos((a+b)/2),.9,Math.sin((a+b)/2)]);g.v(A,n1,[0,0,3,.78+.05*t]);g.v(B,n2,[0,0,3,.78+.05*t]);g.v(T,n3,[0,0,3,.5+.08*t]);}}tube(g,[[0,-.05,0,.025],[0,.2,0,.02]],0,.6,5);return new Float32Array(g.a);}
/* 풀잎 */
function grass(){const g=geo();sd=5;for(let i=0;i<9;i++){const x=(R()-.5)*.9,z=(R()-.5)*.6,l=(R()-.5)*.5,h=.55+.45*R(),n=N3([l,.8,-.5]);g.v([x-.045,0,z],n,[0,0,5,.55]);g.v([x+.045,0,z],n,[0,0,5,.55]);g.v([x+l,h,z],n,[0,1,5,1]);}return new Float32Array(g.a);}
/* 사슴(어깨까지 약 .7, 뿔까지 약 1.15): 관을 이어 붙인 모양. +x 쪽을 봄 */
function deer(){const g=geo(),T=(P,k=6,n=9)=>tube(g,P,k,.95,n);
  T([[-.395,.60,0,.012],[-.37,.60,0,.085],[-.29,.590,0,.138],[-.16,.575,0,.146],[0,.560,0,.148],[.13,.565,0,.154],[.23,.590,0,.130],[.29,.615,0,.070],[.31,.62,0,.01]],6,12);
  T([[.17,.60,0,.105],[.27,.71,0,.078],[.335,.82,0,.058],[.375,.90,0,.050]],6,10);
  T([[.335,.905,0,.012],[.355,.910,0,.050],[.405,.905,0,.056],[.46,.885,0,.043],[.525,.862,0,.029],[.560,.850,0,.026],[.575,.845,0,.006]],6,10);
  [-1,1].forEach(s=>{T([[.365,.940,s*.035,.010],[.345,.975,s*.085,.026],[.325,.995,s*.125,.020],[.312,1.005,s*.150,.003]],6,6);
    T([[.385,.945,s*.022,.014],[.352,1.03,s*.075,.0125],[.352,1.12,s*.125,.011],[.392,1.20,s*.135,.009],[.440,1.245,s*.110,.003]],7,6);T([[.352,1.03,s*.075,.010],[.415,1.075,s*.085,.007],[.448,1.115,s*.080,.002]],7,5);T([[.352,1.12,s*.125,.009],[.300,1.18,s*.150,.006],[.285,1.225,s*.150,.002]],7,5);
    const f=s*.030,z=s*.066;
    T([[.185+f,.56,z,.062],[.195+f,.44,z,.040],[.200+f,.335,z,.026],[.205+f,.300,z,.027],[.198+f,.17,z,.017],[.200+f,.055,z,.017],[.218+f,.028,z,.022],[.224+f,.0,z,.024]]);
    T([[-.285+f*1.6,.60,z,.098],[-.265+f*1.6,.47,z,.066],[-.300+f*1.6,.365,z,.036],[-.345+f*1.6,.300,z,.028],[-.322+f*1.6,.17,z,.018],[-.308+f*1.6,.055,z,.018],[-.290+f*1.6,.028,z,.022],[-.284+f*1.6,.0,z,.024]]);});
  T([[-.385,.665,0,.016],[-.425,.640,0,.030],[-.450,.575,0,.022],[-.452,.535,0,.004]],6,7);return new Float32Array(g.a);}
/* 앞쪽 큰 나무의 자리와 뿌리(뿌리는 화면의 자리 → 물이 올라가는 길로도 씀) */
const HT={x:902,z:16,h:236};HT.y=hAt(HT.x,HT.z)-1.5;
const DR={x:1092,z:34,s:86,a:.42};DR.y=hAt(DR.x,DR.z)-.8;   // 사슴의 자리(s = 크기: 나무 · 구름처럼 크게 그림, a = 보는 쪽)
const ROOT=(()=>{const x=HT.x,y=HT.y,o=[];const rt=(p,ang,len,r,dep)=>{const P=[[p[0],p[1],p[2],r]];let a=ang,q=p.slice();const n=6;for(let i=1;i<=n;i++){a+=(R()-.5)*.42+(dep?0:(ang>-1.57?-.055:.055));q=[q[0]+Math.cos(a)*len/n,q[1]+Math.sin(a)*len/n,p[2]-.3*i];P.push([q[0],q[1],q[2],r*(1-i/n*.78)]);if(dep<2&&i>1&&i<n)rt(q,a+(i%2?.72:-.72)+(R()-.5)*.3,len*(.40+.12*R()),r*(1-i/n*.7)*.62,dep+1);}o.push(P);};
  sd=41;[[-2.72,96,5.2],[-2.28,92,5.6],[-1.80,86,5.6],[-1.36,88,5.8],[-.90,94,5.6],[-.42,100,5.2]].forEach(r=>rt([x+Math.cos(r[0])*5,y+3,-4],r[0],r[1],r[2],0));return o;})();

/* ── 만들기 ── */
let gl=null,G=null,dead=false;
function prog(v,f){const s=(t,c)=>{const o=gl.createShader(t);gl.shaderSource(o,c);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)+'\n'+c.split('\n').map((l,i)=>(i+1)+': '+l.slice(0,160)).filter((l,i)=>{const m=/0:(\d+)/.exec(gl.getShaderInfoLog(o));return m&&Math.abs(i+1-m[1])<2;}).join('\n'));return o;};const p=gl.createProgram();gl.attachShader(p,s(gl.VERTEX_SHADER,v));gl.attachShader(p,s(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link '+gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return {p,u};}
const tex=(w,h,i,f,t,d,fl)=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d||null);const q=fl||gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,q);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return o;};
function gbuf(w,h,depth){const t=[tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR),tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR),tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT)],f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));let r=null;if(depth){r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);}gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('그림판을 만들지 못함');return {t,f,r,w,h,free(k){gl.deleteFramebuffer(f);if(r)gl.deleteRenderbuffer(r);if(!k)t.forEach(x=>gl.deleteTexture(x));}};}
const bind=(u,t,n,k)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(k||gl.TEXTURE_2D,t);gl.uniform1i(u,n);};
/* 나무를 심음 → [넓은잎, 바늘잎, 잎 달린 나무 셋] */
function plant(){sd=2024;const br=[],co=[],le=[[],[],[]];const add=(x,z,near)=>{const h=hAt(x,z),rd=OUT[1],sa=OUT[4],e=9;if(h<9||rd<15+z*.004||sa>.18)return;const hx=hAt(x+e,z)-h,hz=hAt(x,z+e)-h,sl=Math.hypot(hx,hz)/e;if(sl>.95||h>400+60*R())return;
    const xs=EX+(x-EX)*D/(D+z),f=fbm(x/230+4,z/230+8,3),dens=(xs<850?.80:.40)*ss(.47,.60,f)+ss(1350,1600,z)*.55*ss(.25,.6,sl+f*.4)-(ss(230,40,rd)*.75);if(R()>dens)return;const c=ss(110,230,h)+.25*(fbm(x/120,z/120,2)>.55?1:0)>R(),q=.72+.56*R();
    if(near){const k=Math.floor(R()*3);le[k].push(x,h-1,z,mix(104,44,ss(0,760,z))*q,R()*6.28,R(),.92+.2*R(),0);}else{const s=(z<900?mix(44,34,ss(780,1200,z)):mix(36,33,ss(900,2000,z)))*q*(z>3000?1.25:1);(c?co:br).push(x,h-1,z,s*(c?1.18:1),R()*6.28,R(),.85+.35*R(),0);}};
  for(let i=0;i<30000;i++){const w=mix(D/(D+780),D/(D+4200),Math.pow(R(),.9)),z=D/w-D;add(EX+(mix(-60,1480,R())-EX)/w,z,false);}
  for(let i=0;i<900;i++){const w=mix(1,D/(D+790),Math.pow(R(),.62)),z=D/w-D+14,xs=mix(-60,1400,R());if(xs>760)continue;add(EX+(xs-EX)/w,z,true);}
  [[1262,84,.85],[1316,120,.68]].forEach(q=>le[1].push(EX+(q[0]-EX)*(D+q[1])/D,hAt(EX+(q[0]-EX)*(D+q[1])/D,q[1])-1,q[1],62*q[2],R()*6,R(),1,0));
  const gr=[];for(let i=0;i<5200;i++){const z=Math.pow(R(),2.2)*150,x=EX+(mix(-40,1385,R())-EX)*(D+z)/D,h=hAt(x,z);if(h<10||OUT[1]<8||OUT[4]>.3)continue;gr.push(x,h-.6,z,mix(9.5,6,z/150)*(.6+.8*R()),R()*6.28,R(),.8+.5*R(),0);}
  const vt=[];for(let i=0;i<900&&vt.length<8*130;i++){const z=mix(-20,880,R()),d=(R()<.5?-1:1)*mix(26,330,Math.pow(R(),.8)),x=VX+d,h=vland(x,z);if(OUT[1]<12||R()<.35*ss(120,300,Math.abs(d)))continue;vt.push(x,h-2,z,mix(40,54,R()),R()*6.28,R(),.95+.35*R(),0);}
  return {br,co,le,gr,vt};}
function vao(mesh,inst){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,40,a[2]);});
  const c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);[[3,0],[4,16]].forEach(a=>{gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],4,gl.FLOAT,false,32,a[1]);gl.vertexAttribDivisor(a[0],1);});gl.bindVertexArray(null);return {v,n:mesh.length/10,m:inst.length/8,b:[b,c]};}
const ftex=(d,w,h)=>tex(w,h,gl.RGBA32F,gl.RGBA,gl.FLOAT,d);
/* 땅의 그물과 나무 · 풀 · 사슴(한 번만 만들어 두고 굽을 때마다 씀) */
function kit(){if(G.kit)return G.kit;rowsTo(NZ);const ft=ftex;if(!G.a0){G.a0=ft(A0,NX,NZ);G.a1=ft(A1,NX,NZ);}
  const T=plant(),me=[];const one=(P,s)=>[P[0],P[1],P[2],s,0,.37,1,0];
  me.push(vao(broad(),T.br),vao(conif(),T.co));[[11,1300,.030],[23,1200,.030],[37,1300,.028]].forEach((a,i)=>me.push(vao(leafy(a[0],a[1],a[2],{w:[.34,.38,.30][i],nc:16}),T.le[i])));
  me.push(vao(leafy(77,13500,.0125,{w:.40,cy:.65,nc:38,tk:1.25}),one([HT.x,HT.y,HT.z],HT.h)),vao(grass(),T.gr),vao(deer(),[DR.x,DR.y,DR.z,DR.s,DR.a,.37,1,0]));
  const rg=geo();ROOT.forEach(P=>tube(rg,P,4,.95,8));const roots=vao(new Float32Array(rg.a),one([0,0,0],1));gl.bindVertexArray(null);return G.kit={T,me,roots,one};}
function bake(K){const t0=performance.now(),O=G.O,ft=ftex,{T,me,roots}=kit();
  /* 햇빛에서 본 깊이 두 장 */
  const S=4096,sm=()=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,S,S,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]));return o;};
  const m0=M4.sun([860,40,330],760,2600),m1=M4.sun([500,200,2700],3500,7000),s0=sm(),s1=sm(),fs=gl.createFramebuffer();
  const land_=(pr,A,B,nx,nz,M)=>{gl.useProgram(pr.p);bind(pr.u.uA0,A,0);if(pr.u.uA1)bind(pr.u.uA1,B,1);gl.uniform2i(pr.u.uN,nx,nz);gl.uniformMatrix4fv(pr.u.uM,false,M);gl.bindVertexArray(G.e);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,nx*2,nz-1);},obj=(pr,L,M)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uM,false,M);L.forEach(o=>{if(!o.m)return;gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.m);});};
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthFunc(gl.LEQUAL);
  [[s0,m0],[s1,m1]].forEach(a=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fs);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,a[0],0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.clear(gl.DEPTH_BUFFER_BIT);land_(O.dt,G.a0,G.a1,NX,NZ,a[1]);obj(O.d,me,a[1]);});
  const lit=(pr,main)=>{gl.useProgram(pr.p);if(pr.u.uV1)gl.uniform4f(pr.u.uV1,0,0,0,0);if(pr.u.uBu)gl.uniform1f(pr.u.uBu,0);bind(pr.u.uS0,s0,4);bind(pr.u.uS1,s1,5);gl.uniformMatrix4fv(pr.u.uM0,false,m0);gl.uniformMatrix4fv(pr.u.uM1,false,m1);gl.uniform3fv(pr.u.uL,L3);gl.uniform1f(pr.u.uMain,main);};
  const scene=(B,M,A,A_,nx,nz,main,list)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,B.w,B.h);[0,1,2].forEach(i=>gl.clearBufferfv(gl.COLOR,i,[0,0,0,0]));gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0);lit(O.t,main);land_(O.t,A,A_,nx,nz,M);if(main){lit(O.s,1);bind(O.s.u.uA0,A,0);gl.uniformMatrix4fv(O.s.u.uM,false,M);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,nx*2);}lit(O.o,main);obj(O.o,list,M);};
  const down=(B,Q,k,ao)=>{gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,Q.f);gl.viewport(0,0,Q.w,Q.h);gl.useProgram(O.r.p);bind(O.r.u.uB0,B.t[0],0);bind(O.r.u.uB1,B.t[1],1);bind(O.r.u.uB2,B.t[2],2);gl.uniform1i(O.r.u.uK,k);gl.uniform1f(O.r.u.uAO,ao);gl.uniform1f(O.r.u.uZx,0);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST);};
  let B=gbuf(1920*K,1080*K,true);scene(B,M4.main(),G.a0,G.a1,NX,NZ,1,me.concat([roots]));G.B=gbuf(1920,1080);down(B,G.B,K,1);B.free();
  /* 둥근 창 넷: 같은 땅을 가까이에서(그 둘레만 촘촘히 다시 계산) */
  const I=240,n=280;B=gbuf(I*K,I*K,true);G.I=gbuf(I*4,I);const vt=vao(conif(),T.vt);VIEW.forEach((v,i)=>{const LF=v.f_||land,a=new Float32Array(n*n*4),b=new Float32Array(n*n*4),[x0,x1,z0,z1]=v.r;for(let j=0,p=0;j<n;j++)for(let k=0;k<n;k++,p+=4){const x=mix(x0,x1,k/(n-1)),z=mix(z0,z1,j/(n-1));LF(x,z);a[p]=x;a[p+1]=OUT[0];a[p+2]=z;a[p+3]=OUT[1];b[p]=OUT[2];b[p+1]=OUT[3];b[p+2]=OUT[4];b[p+3]=OUT[5];}
    const ta=ft(a,n,n),tb=ft(b,n,n);scene(B,M4.look(v.e,v.t,v.f),ta,tb,n,n,0,i?me.slice(0,5):[vt]);
    gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,G.I.f);gl.useProgram(O.r2.p);bind(O.r2.u.uB0,B.t[0],0);bind(O.r2.u.uB1,B.t[1],1);bind(O.r2.u.uB2,B.t[2],2);gl.uniform1i(O.r2.u.uK,K);gl.uniform1i(O.r2.u.uX,i*I);gl.viewport(i*I,0,I,I);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.enable(gl.DEPTH_TEST);gl.deleteTexture(ta);gl.deleteTexture(tb);});B.free();
  [vt].forEach(o=>{gl.deleteVertexArray(o.v);o.b.forEach(b=>gl.deleteBuffer(b));});gl.deleteTexture(s0);gl.deleteTexture(s1);gl.deleteFramebuffer(fs);gl.disable(gl.DEPTH_TEST);stat.trees=(T.br.length+T.co.length)/8;G.Bk=true;stat.bake=Math.round(performance.now()-t0);}
const VIEW=[{r:[VX-470,VX+470,-150,900],e:[VX-6,292,-150],t:[VX+4,246,600],f:.76,f_:vland},{r:[560,1620,900,2150],e:[1080,560,770],t:[1080,120,1500],f:.56},{r:[640,1760,330,1500],e:[1120,760,60],t:[1120,40,830],f:.60},{r:[1120,2160,-60,960],e:[1640,720,-200],t:[1628,0,415],f:.60}];
let LND=null;
const OFF=['nogl','thumb','print'].some(k=>QS.get(k)==='1');
function prep(){if(LND||dead||OFF)return LND;const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;return LND=make(cv);}
function attach(box){const l=prep();if(l){if(!G.Bk)bake(stat.lv>1?1:2);place(l.cv,box);l.cv.style.opacity='';}return l;}
function make(cv){
  try{gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});if(!gl)throw Error('WebGL2 없음');if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))throw Error('그림판 형식을 못 씀');
    G={O:{},e:gl.createVertexArray()};const O=G.O;O.t=prog(V_T,F_T);O.dt=prog(V_T,F_DT);O.s=prog(V_S,F_S);O.o=prog(V_O,F_O);O.d=prog(V_O,F_D);O.r=prog(V_Q,F_R);O.r2=prog(V_Q,F_R.replace('uniform int uK;','uniform int uK,uX;').replace('ivec2(gl_FragCoord.xy)*uK','(ivec2(gl_FragCoord.xy)-ivec2(uX,0))*uK'));O.n=prog(V_Q,F_N);O.c=prog(V_Q,F_C);O.x=prog(V_Q,F_X);O.rn=prog(V_R,F_RN);
    /* 물결 무늬(이어 붙음): rg 기울기, b 높이 */
    {const N=256,a=new Uint8Array(N*N*4),H=new Float32Array(N*N),X=new Float32Array(N*N),Y=new Float32Array(N*N);sd=314;for(let k=0;k<34;k++){const m=1+Math.floor(Math.pow(R(),1.6)*15),th=R()*6.2832,kx=Math.round(m*Math.cos(th)),ky=Math.round(m*Math.sin(th));if(!kx&&!ky)continue;const q=Math.hypot(kx,ky),am=1/Math.pow(q,1.15),ph=R()*6.2832,f=6.2832/N;for(let y=0,p=0;y<N;y++)for(let x=0;x<N;x++,p++){const v=f*(kx*x+ky*y)+ph,s=Math.sin(v);H[p]+=am*s;const c=Math.cos(v)*am;X[p]+=c*kx;Y[p]+=c*ky;}}
      let hm=0,sm=0;for(let p=0;p<N*N;p++){hm=Math.max(hm,Math.abs(H[p]));sm=Math.max(sm,Math.abs(X[p]),Math.abs(Y[p]));}for(let p=0;p<N*N;p++){a[p*4]=127.5+127*X[p]/sm;a[p*4+1]=127.5+127*Y[p]/sm;a[p*4+2]=127.5+127*H[p]/hm;a[p*4+3]=255;}
      G.w=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.w);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const af=gl.getExtension('EXT_texture_filter_anisotropic');if(af)gl.texParameterf(gl.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8);}
    /* 구름 무늬 */
    {const N=64;G.v=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,G.v);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,N,N,N);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_WRAP_R,gl.REPEAT]].forEach(p=>gl.texParameteri(gl.TEXTURE_3D,p[0],p[1]));const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.useProgram(O.n.p);gl.bindVertexArray(G.e);gl.viewport(0,0,N,N);for(let z=0;z<N;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,G.v,0,z);gl.uniform1f(O.n.u.uZ,(z+.5)/N);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}gl.deleteFramebuffer(f);}
    stat.lv=QS.has('lv')?+QS.get('lv'):0;G.S={};G.clk=0;
    G.q=gl.getExtension('EXT_disjoint_timer_query_webgl2');G.qs=[];
    if(gl.getError())throw Error('그리기 오류');
  }catch(e){stat.err=String(e.message||e);console.warn('LAND3: '+stat.err);dead=true;gl=null;return null;}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;LND=null;cv.remove();});
  return {cv,draw:(t,s)=>{if(!s.v&&!G.Bk)bake(stat.lv>1?1:2);return draw(cv,t,s);}};}
const Z4=[0,0,0,0];
function size(cv){const k=[1,.75,.55][stat.lv],w=Math.round(1920*k),h=Math.round(1080*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}if(G.cw!==stat.lv){G.cw=stat.lv;if(G.ct){gl.deleteTexture(G.ct);gl.deleteFramebuffer(G.cf);}const q=[.56,.44,.34][stat.lv];G.cW=Math.round(BX[2]*q);G.cH=Math.round(BX[3]*q);G.ct=tex(G.cW,G.cH,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);G.cA=null;G.cf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.cf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,G.ct,0);}}
let last=0,slow=0;
function draw(cv,t,s){if(s.v)return draw2(cv,t,s);if(dead||!gl)return false;const c0=performance.now();size(cv);const O=G.O;
  let qy=null;if(G.q){while(G.qs.length&&gl.getQueryParameter(G.qs[0],gl.QUERY_RESULT_AVAILABLE)){const q=G.qs.shift();if(!gl.getParameter(G.q.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);}if(G.qs.length<4){qy=gl.createQuery();gl.beginQuery(G.q.TIME_ELAPSED_EXT,qy);}}
  const A=new Float32Array(16),B=new Float32Array(16);(s.cl||[]).slice(0,4).forEach((c,i)=>{A.set([c.x,c.y,c.w,c.h/c.w],i*4);B.set([c.g??1,c.a??1,c.sd||1,c.dk??.72],i*4);});const any=(s.cl||[]).some(c=>(c.g??1)>.01&&(c.a??1)>.01);
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(G.e);const sun=s.sun||P.sun;
  /* 구름이 거의 가만히 있으면 두 화면에 한 번만 다시 그림 */
  G.cn=(G.cn||0)+1;const mvd=!G.cA||A.some((v,i)=>Math.abs(v-G.cA[i])>.6)||B.some((v,i)=>Math.abs(v-G.cB[i])>.004),again=any?(mvd||(G.cn&1)||STILL()||!G.cOn):G.cOn!==false;
  if(again){G.cA=A;G.cB=B;gl.bindFramebuffer(gl.FRAMEBUFFER,G.cf);gl.viewport(0,0,G.cW,G.cH);if(any){gl.useProgram(O.c.p);bind(O.c.u.uV,G.v,0,gl.TEXTURE_3D);gl.uniform4fv(O.c.u.uCA,A);gl.uniform4fv(O.c.u.uCB,B);gl.uniform1f(O.c.u.uT,t);gl.uniform2fv(O.c.u.uSun,sun);gl.uniform1i(O.c.u.uST,[32,24,18][stat.lv]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}else gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);G.cOn=any;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);const u=O.x.u;gl.useProgram(O.x.p);G.B.t.forEach((x,i)=>bind(u['uB'+i],x,i));G.I.t.forEach((x,i)=>bind(u['uI'+i],x,3+i));bind(u.uW,G.w,6);bind(u.uCl,G.ct,7);
  gl.uniform4fv(u.uCA,A);gl.uniform4fv(u.uCB,B);const I=new Float32Array(16);(s.ins||[]).forEach((v,i)=>I.set(v,i*4));gl.uniform4fv(u.uIn,I);gl.uniform4fv(u.uHl,s.hl||Z4);gl.uniform1f(u.uT,t);[['uRn','rn'],['uRv','rv'],['uRf','rf'],['uGw','gw']].forEach(a=>gl.uniform1f(u[a[0]],s[a[1]]||0));gl.uniform1f(u.uSu,s.su??1);gl.uniform2fv(u.uSun,sun);if(u.uL)gl.uniform3fv(u.uL,L3);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(s.rn>.01){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(O.rn.p);bind(O.rn.u.uA0,G.a0,0);bind(O.rn.u.uB2,G.B.t[2],2);gl.uniform1f(O.rn.u.uT,t);gl.uniform1f(O.rn.u.uRn,s.rn);gl.uniform2f(O.rn.u.uWH,cv.width,cv.height);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NR);gl.disable(gl.BLEND);}
  if(qy){gl.endQuery(G.q.TIME_ELAPSED_EXT);G.qs.push(qy);}
  /* 느리면 화질을 낮춤: 화면 사이가 1.5초 넘게 30 ms보다 길 때 */
  if(!QS.has('lv')){const d=c0-last;last=c0;if(d>30&&d<400)slow+=d;else slow=Math.max(0,slow-d*2);if(slow>1500&&stat.lv<2){stat.lv++;slow=-1500;}}
  stat.cpu=performance.now()-c0;return true;}
/* ═══ 상태를 바꾼 풍경 — 노을(1쪽) · 사람과 빙하(6 · 24쪽) · 물과 생물이 없는 땅(6쪽 금성) · 화산섬과 바위 해안(34쪽) ═══
   같은 투영(proj)을 그대로 쓰므로 카메라는 '풍경의 어느 네모를 화면 가득 보이는가'(cam)로 움직인다. 넓은 풍경을 한 장, 가까이 볼 자리는 그 네모만 따로 구워(shot) 다가갔을 때 또렷하게 바꿔 보인다. */
const ACT={xf:1427,vol:[2436,3000],fault:[1248,800]};   // 바위 절벽의 자리(앞면 px), 화산섬의 자리(땅), 단층의 자리
const c3=(r,g,b,k=1)=>[r,g,b].map(v=>Math.pow(v/255,2.2)*k);
/* 빛: sc 햇빛 · ac 둘레 빛 · k0~k2 하늘(지평선 → 위) · hz 먼 곳의 공기 · hd 흐려지는 거리 · g1 g2 해 둘레의 빛(색, 반지름) · dc 해(달) · dr 그 반지름 · se 물의 밝기 · cs ca 구름의 햇빛과 그늘 · cl 구름에 닿는 빛의 방향 · st 별 · gt 물에 비친 빛길 */
const LT={day:{sc:[1.62,1.5309,1.3608],ac:[.4092,.4898,.62],k0:c3(198,226,243),k1:c3(112,178,228),k2:c3(34,98,176),hz:c3(176,208,234,1.02),hd:6800,g1:[.40,.372,.296,52],g2:[.124,.172,.20,200],dc:[1.25,1.231,1.125],dr:44.5,se:[1,1,1],cs:[.96,.931,.883],ca:[1,1,1],cl:[-.95,-.16],st:0,gt:0},
  dusk:{sc:[2.5,1.18,.46],ac:[.20,.255,.47],k0:c3(250,176,110),k1:c3(150,102,122),k2:c3(18,32,78),hz:c3(196,132,118),hd:9000,g1:[1.0,.62,.26,120],g2:[.62,.25,.09,430],dc:[2.1,1.75,1.15],dr:42,se:[.46,.44,.56],cs:[1.75,.86,.46],ca:[.62,.56,.84],cl:[.10,.80],st:0,gt:1},
  night:{sc:[.11,.15,.26],ac:[.05,.07,.145],k0:c3(46,66,108),k1:c3(22,36,74),k2:c3(7,13,36),hz:c3(38,54,92),hd:6800,g1:[.10,.13,.20,60],g2:[.04,.06,.11,220],dc:[.95,.97,1.02],dr:30,se:[.13,.17,.27],cs:[.17,.21,.33],ca:[.10,.13,.22],cl:[-.95,-.16],st:1,gt:.2},
  venus:{sc:[.62,.36,.15],ac:[.72,.42,.17],k0:c3(240,190,112),k1:c3(214,146,70),k2:c3(150,90,38),hz:c3(230,172,96),hd:2100,g1:[0,0,0,60],g2:[.10,.06,.02,500],dc:[0,0,0],dr:1,se:[1,1,1],cs:[.6,.4,.2],ca:[.6,.4,.2],cl:[-.95,-.16],st:0,gt:0}};
const mixLight=(a,b,u)=>{const A=typeof a==='string'?LT[a]:a,B=typeof b==='string'?LT[b]:b,o={};if(u<=0)return A;if(u>=1)return B;for(const k in A)o[k]=Array.isArray(A[k])?A[k].map((v,i)=>mix(v,B[k][i],u)):mix(A[k],B[k],u);return o;};
/* 매 화면(카메라 · 빛 · 밝힐 권역이 바뀌는 판). F_X와 같은 그림에 더한 것: uC 카메라, uS* 가까이 구운 그림, 빛의 색, 권역이 스스로 밝아짐(uGl), 바람(uWn), 지구 중심까지(uEa), 파도에 파임(uEr), 틈(uCk), 단층(uIn2) */
const F_Y=HEAD+NOI+`uniform sampler2D uB0,uB1,uB2,uS0,uS1,uS2,uW,uCl;uniform vec4 uRA,uRS,uC,uCA[4],uCB[4],uGl,uG1,uG2,uRc;
uniform float uSm,uT,uRn,uRv,uRf,uGw,uSu,uDm,uWn,uEa,uDry,uSr,uAl,uWv,uEr,uCk,uIn2,uSt,uHd,uDr,uGt,uAct,uLv,uWm;uniform vec3 uSC,uAC,uK0,uK1,uK2,uHz,uSe,uDc;uniform vec2 uSun;in vec2 vU;out vec4 o;
const vec2 MO=vec2(${MO[0].toFixed(1)},${MO[1].toFixed(1)});
vec3 skyc(float e){e=clamp(e,0.,1.);vec3 s=mix(uK0,uK1,smoothstep(0.,.34,e));return mix(s,uK2,smoothstep(.25,1.,e));}
vec3 skyg(vec2 p){float r=length(p-uSun);return uSu*(uG1.rgb*exp(-r/uG1.w)+uG2.rgb*exp(-length((p-uSun)*vec2(.8,1.))/uG2.w));}
float cs(vec2 q){float s=0.;for(int i=0;i<4;i++){vec4 a=uCA[i];float g=uCB[i].x*uCB[i].y;if(g<.02)continue;float f=a.x<1420.?.352:.50;vec2 c=vec2(${EX}.+(a.x-${EX}.)/f-(a.x<1420.?230.:70.),${D}./f-${D}.);vec2 e=(q-c)/(a.z/f*vec2(1.0,1.15));float n=texture(uW,q/900.).z;s=max(s,g*smoothstep(1.12,.45,length(e)+(n-.5)*.7));}return s;}
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
/* 지구의 속: 가운데 (1370, 1330), 반지름 566(풍경 px) */
vec3 deepE(float r,float an,vec2 e){vec2 u=vec2(an*2.6,r*7.);float f=fb(u*1.3+vec2(uT*.010,-uT*.014)),g=fb(u*3.1+f*2.4+vec2(-uT*.02,uT*.012));vec3 c;
 if(r>.984)c=mix(C(112.,84.,60.),C(150.,116.,84.),smoothstep(.984,1.,r));
 else if(r>.546){float t=(r-.546)/.438;c=mix(C(238.,122.,44.),C(150.,52.,28.),smoothstep(0.,1.,t));c*=.72+.56*g;c+=vec3(.16,.05,.01)*smoothstep(.52,.74,f)*(1.-t);c*=mix(1.,.72,smoothstep(.93,.984,r));}
 else if(r>.191){float t=(r-.191)/.355;vec2 w=e*9.;float a2=uT*.05;w=mat2(cos(a2),sin(a2),-sin(a2),cos(a2))*w;float s=fb(w+2.*fb(w*.7+uT*.03));c=mix(C(255.,222.,116.),C(248.,158.,44.),smoothstep(0.,1.,t))*(.80+.44*s);c*=1.12;}
 else {float t=r/.191;c=mix(C(255.,253.,238.),C(255.,236.,176.),t*t)*(1.02+.10*(fb(e*26.)-.5))*1.12;}
 c*=1.-.34*smoothstep(.010,.0,abs(r-.546))-.26*smoothstep(.008,.0,abs(r-.191))-.3*smoothstep(.006,.0,abs(r-.984));return c;}
float mat_(vec4 d){return d.w;}
/* 더 깊은 암석 */
vec3 deepR(vec2 p){float tl=p.y+p.x*.03+26.*(fb(vec2(p.x/330.,p.y/240.))-.5),l=tl/58.,id=floor(l);vec3 c=mix(C(96.,82.,74.),C(120.,102.,90.),h11(id*2.3+1.));c*=.80+.34*fb(vec2(p.x/120.,tl/9.));c*=.78+.22*smoothstep(0.,.08,fract(l));return c*mix(.36,.17,smoothstep(940.,1380.,p.y));}
void main(){vec2 s=vec2(vU.x*1920.,(1.-vU.y)*1080.),p=uC.xy+s*uC.z;float px=uC.z;
 /* 갈라진 틈과 단층: 암석의 무늬를 그만큼 옮겨 읽음 */
 vec2 pm=p;float ck=0.,wdM=0.;
 if(uCk>.001&&p.y>648.&&p.y<790.&&p.x>1200.&&p.x<1390.){const vec4 K[3]=vec4[3](vec4(1258.,-.26,5.6,0.),vec4(1291.,.06,7.6,1.7),vec4(1322.,.34,5.4,3.1));
  for(int i=0;i<3;i++){vec4 k=K[i];float v=(p.y-664.)/(i==1?104.:84.);if(v>1.)continue;float cx=k.x+k.y*(p.y-664.)+4.6*sin(p.y/11.+k.w)+2.2*sin(p.y/4.1+k.w*2.),wd=k.z*uCk*pow(clamp(1.-v,0.,1.),.75)*smoothstep(-.14,.10,v),dx=p.x-cx,e=abs(dx)-wd;ck=max(ck,smoothstep(px*.9,-px*.9,e)*step(.25,wd));pm.x-=sign(dx)*min(abs(dx),wd)*exp(-max(e,0.)/34.);}
  float row=abs(p.y-(692.+6.*sin(p.x/13.)+.10*(p.x-1290.)))-1.0*uCk,row2=abs(p.y-(722.+5.*sin(p.x/9.+2.)-.12*(p.x-1290.)))-.9*uCk;float sp=smoothstep(1240.,1256.,p.x)*smoothstep(1344.,1328.,p.x);ck=max(ck,smoothstep(px*.9,-px*.9,min(row,row2))*sp*smoothstep(.2,.7,uCk));}
 float ft=0.;if(uIn2>.001&&p.y>760.){float fx=${ACT.fault[0]}.+.30*(p.y-800.)+5.*sin(p.y/19.);float dx=p.x-fx;pm.y+=(dx>0.?1.:-1.)*11.*uIn2*smoothstep(770.,840.,p.y);ft=smoothstep(2.6,1.2,abs(dx))*smoothstep(770.,800.,p.y)*min(1.,uIn2);}
 vec2 ua=vec2((pm.x-uRA.x)/uRA.z,1.-(min(pm.y,1088.)-uRA.y)/uRA.w),us=vec2((pm.x-uRS.x)/uRS.z,1.-(min(pm.y,1088.)-uRS.y)/uRS.w);
 float w=max((p.y-${HZ}.)/${EH}.,.0015);vec2 q=vec2(${EX}.+(p.x-${EX}.)/w,${D}./w-${D}.);
 float fw=clamp(1.-w*1.15,0.,1.);
 vec4 n1=texture(uW,q/330.+uT*vec2(.010,-.016)),n2_=texture(uW,q/121.+uT*vec2(-.021,-.028)),n3_=texture(uW,q/1270.+uT*vec2(.0035,-.006)),n4=texture(uW,q/58.+uT*vec2(.05,-.06)),n5=texture(uW,q/21.+uT*vec2(-.06,-.09));
 float ms=uSm>.001?uSm*step(0.,min(min(us.x,us.y),min(1.-us.x,1.-us.y))):0.;
 vec4 a=texture(uB0,ua),b=texture(uB1,ua);ivec2 zz=ivec2(ua*vec2(textureSize(uB2,0)));vec4 d=texelFetch(uB2,zz,0);if(p.y<uRA.y||ua.x<0.||ua.x>1.){a=vec4(0.);b=vec4(0.);d=vec4(0.);}
 if(ms>.001){vec4 a2=texture(uS0,us),b2=texture(uS1,us);a=mix(a,a2,ms);b=mix(b,b2,ms);if(ms>.5)d=texelFetch(uS2,ivec2(us*vec2(textureSize(uS2,0))),0);}
 float ek=0.;vec4 a9=a,b9=b;if(uAct>.5&&mat_(d)==4.&&p.x>1396.&&p.x<${ACT.xf}.+2.&&p.y>640.&&p.y<794.){float li=floor((p.y+p.x*.0)/15.),e=1.5+7.*h11(li*3.7+1.)*smoothstep(790.,770.,p.y)+3.*(fb(vec2(p.y/4.,2.))-.4)+4.*smoothstep(668.,655.,p.y);ek=smoothstep(-px*.8,px*.8,p.x-(${ACT.xf}.-1.-e));if(ek>.004){vec2 m=vec2(max(2.*(${ACT.xf}.-.3)-p.x,p.x),p.y),u1=vec2((m.x-uRA.x)/uRA.z,1.-(m.y-uRA.y)/uRA.w),u2=vec2((m.x-uRS.x)/uRS.z,1.-(m.y-uRS.y)/uRS.w);if(ms>.5&&u2.x<1.){a=texture(uS0,u2);b=texture(uS1,u2);d=texelFetch(uS2,ivec2(u2*vec2(textureSize(uS2,0))),0);}else{a=texture(uB0,u1);b=texture(uB1,u1);d=texelFetch(uB2,ivec2(u1*vec2(textureSize(uB2,0))),0);}}}
 float se_=(${HZ}.-p.y)/${HZ}.;vec3 sk=skyc(se_)+skyg(p);
 if(uSt>.01&&se_>.0){vec2 g=floor(p/7.),f=fract(p/7.)-.5;float h=h21(g);sk+=vec3(.9,.95,1.)*uSt*step(.985,h)*smoothstep(.32,.05,length(f-.5*(h22(g)-.5)))*(.3+.7*h21(g+4.))*smoothstep(.02,.4,se_);}
 if(uDry>.01){float ba=n3(vec3(p.x/420.+uT*.012,p.y/64.,1.))*.6+n3(vec3(p.x/170.+uT*.02,p.y/30.,4.))*.4;sk*=mix(1.,.74+.52*ba,uDry);}
 {float r=length(p-uSun);sk=mix(sk,uDc,uSu*smoothstep(uDr+1.5*min(1.,px),uDr-1.5*min(1.,px),r));}
 vec3 col=sk;float cov=a.a,land=b.a,mat=d.w;if(p.y>1088.){mat=4.;land=1.;a.a=1.;}
 /* 바다 */
 float rk=uAct*smoothstep(${ACT.xf}.+190.,${ACT.xf}.,p.x)*uWv,om=uT*1.4960;
 float sw=4.*sin(p.x/61.-uT*1.15)+2.6*sin(p.x/27.+uT*1.7)+1.6*(n2(vec2(p.x/14.+uT*.6,uT*.3))-.5);sw=mix(sw,sw*.35-9.5*(sin((p.x-${ACT.xf}.)/30.+om)+.32*sin((p.x-${ACT.xf}.)/15.+2.*om+.5)),rk);float ysea=${Y0}.+sw*.72*(uDry>.5?0.:1.);
 /* 파도에 파인 자리 */
 float nt=0.;if(uAct>.5&&uEr>.001&&p.y>676.&&p.y<760.&&p.x<${ACT.xf}.+4.&&p.x>1330.){float dy=p.y-723.,e=uEr*44.*exp(-pow(abs(dy)/(dy<0.?19.:13.),2.2))+(fb(vec2(p.y/7.,3.))-.5)*7.*uEr*smoothstep(38.,20.,abs(dy));nt=smoothstep(-px,px,p.x-(${ACT.xf}.-1.-e));}
 bool wt=uDry<.5;
 if(p.y>${HZ}.&&wt){vec2 sl=((n1.xy-.5)*.55+(n2_.xy-.5)*.55*(1.-fw*.7)+(n3_.xy-.5)*.40+(n4.xy-.5)*.42*(1.-smoothstep(0.,.5,fw)))*(1.-.55*fw)+(n5.xy-.5)*.30*smoothstep(.75,.4,px);vec3 N=normalize(vec3(-sl.x*.95,1.,-sl.y*.95)),V=normalize(vec3(q.x-${EX}.,-${EH}.,q.y+${D}.)),R=reflect(V,N);R.y=abs(R.y)+.02;
  float fr=.04+.62*pow(1.-max(dot(N,-V),0.),3.),dep=180.;{float cd=q.x-(1395.+.16*q.y+26.*sin(q.y/210.+.6)*smoothstep(0.,240.,q.y)+70.*sin(q.y/760.+2.1)*smoothstep(300.,1200.,q.y));dep=235.*pow(smoothstep(0.,780.,cd),.8);vec2 de=vec2(q.x-MO.x,(MO.y-q.y)/1.15);dep=min(dep,max(0.,(length(de)-222.)*.40));if(uAct>.5){dep=min(dep,max(0.,(length(q-vec2(${ACT.vol[0]}.,${ACT.vol[1]}.))-440.)*.5));dep=max(dep,66.*smoothstep(330.,180.,q.y)*smoothstep(1410.,1440.,q.x+.1*q.y));}dep=mix(dep,180.,smoothstep(3200.,5200.,q.y));}vec3 deep=mix(C(34.,122.,176.),C(20.,92.,156.),smoothstep(40.,200.,dep)),sh=C(110.,204.,204.);
  float kk=exp(-dep/13.);vec3 bs=mix(deep,sh,exp(-dep/42.)*.9)*uSe;bs=mix(bs,lin(a.rgb/max(a.a,.01))*uSC*.8+vec3(.01,.03,.03)*uSe,kk*.55*step(4.5,mat)*step(mat,5.5));bs*=.90+.34*(n3_.z-.4)+.22*(n1.z-.5);
  float cl=cs(q);bs*=1.-.34*cl;
  vec2 rp=vec2(p.x+N.x*520.,${HZ}.-clamp(R.y*.85,0.,.42)*${HZ}.);vec3 rf=(skyc(clamp(R.y*.85,0.,.42))+skyg(rp)*.8*uGt)*(1.-.25*cl);vec3 se=mix(bs,rf,clamp(fr+.22*uGt*fw,0.,mix(.40,.72,uGt)));
  vec3 Ls=normalize(vec3((uSun.x-${EX}.)/${D}.,(${HZ}.-uSun.y)/${D}.,1.));float sp=pow(max(dot(R,Ls),0.),260.);se+=vec3(1.,.95,.84)*sp*.24*uSu*(1.-cl)*(1.-uGt);
  if(uGt>.01){float v=(p.y-${HZ}.)/${EH}.,dx=(p.x-uSun.x+(${EX}.-uSun.x)*.06*v)/(30.+v*210.);float gs=(n1.z-.5)*.9+(n2_.z-.5)*1.1+(n4.z-.5)*.8*(1.-fw);float g=smoothstep(.10+abs(dx)*.42,.30+abs(dx)*.55,gs+.16*exp(-v*6.))*exp(-dx*dx*.55);se+=uG1.rgb*(g*1.5+exp(-dx*dx*.8)*.10)*uGt*uSu;}
  float hs=mat==5.?d.y:-99.,ph=hs/2.6+uT*.42+n1.z*1.6;float fo=smoothstep(.72,.95,sin(ph*3.1416)*.5+.5)*smoothstep(-9.,-1.,hs)*smoothstep(.35,.62,n2_.z+.12)*smoothstep(.62,.80,w)+smoothstep(-1.5,-.1,hs)*.6;
  if(rk>.01){float dd=abs(q.x-(1424.-.1*q.y));fo=max(fo,rk*step(q.y,240.)*smoothstep(46.,4.,dd+30.*(n2_.z-.4)-14.*sin(om+1.))*.9*step(1420.,q.x));}
  se=mix(se,vec3(.92,.96,.97)*min(vec3(1.),uSe*1.2),clamp(fo,0.,.85)*step(4.5,mat));
  if(uRv>.001){vec2 e=q-MO-vec2(205.,-12.);e.y/=1.25;float r=length(e),pl=smoothstep(300.*uRv+30.,20.,r+(n3_.z-.5)*260.+(n1.z-.5)*70.)*smoothstep(-240.,-90.,e.x)*uRv;se=mix(se,mix(C(150.,164.,140.),C(204.,182.,134.),pl)*uSe,pl*.66);}
  se=mix(se,uK0*.97+skyg(vec2(p.x,${HZ}.))*uGt,smoothstep(.10,.0,w)*mix(.8,.45,uGt));col=mix(col,se,smoothstep(${HZ}.,${HZ}.+1.5*px,p.y));}
 /* 앞에서 자른 바닷속 */
 if(p.y>ysea-1.&&wt&&(mat<.5||mat==5.||(land<.995&&p.x>1390.))){float z=mat==5.?${D}./d.x-${D}.:mat>.5?6.:900.,dp=p.y-ysea;vec3 fl=lin(a.rgb/max(a.a,.01))*uSC*.7+lin(b.rgb/max(a.a,.01))*uAC*.8;float ca=pow(texture(uW,vec2(p.x,z*1.+dp)/150.+uT*vec2(.02,.03)).z,3.)*exp(-dp/120.);fl*=1.+1.1*ca;
  vec3 wa=mix(C(70.,170.,206.),C(12.,72.,136.),smoothstep(0.,250.,dp))*uSe;wa=mix(wa,C(255.,176.,84.)*.95,uWm*exp(-dp/48.)*.62);fl=mix(fl,C(255.,196.,120.),uWm*exp(-dp/48.)*.45);vec3 v=mix(fl*exp(-dp*vec3(.010,.0042,.0026)),wa,1.-exp(-z*.0062-dp*.0011));
  vec2 r=vec2(p.x+dp*.52,dp);float ry=pow(n2(vec2(r.x/46.+uT*.10,uT*.13)),2.)*.6+pow(n2(vec2(r.x/17.-uT*.16,uT*.2+4.)),3.)*.4;v+=C(150.,220.,240.)*uSe*ry*.40*exp(-dp/135.);v*=1.-.12*cs(vec2(p.x,40.));
  v=mix(v,vec3(.86,.96,1.)*min(vec3(1.),uSe*1.3),smoothstep(3.2,.4,abs(dp-.6))*.85);v+=vec3(.10,.18,.2)*uSe*smoothstep(16.,0.,dp);col=mix(col,v,smoothstep(-px,px,dp));if(mat<.5||mat==5.)land=0.;}
 /* 구운 땅 */
 float lz=${D}./max(d.x,.12)-${D}.;vec2 lq=vec2(${EX}.+(p.x-${EX}.)/max(d.x,.12),lz);float cl2=(mat==4.||mat==6.)?0.:cs(lq);
 vec3 ld=lin(a.rgb/max(a.a,.004))*uSC*(1.-.62*cl2)+lin(b.rgb/max(a.a,.004))*uAC*(1.-.12*cl2);
 if(wt){ivec2 z=ms>.5?ivec2(us*vec2(textureSize(uS2,0))):zz;float rr=0.;vec4 dd=d;for(int i=0;i<4;i++){ivec2 zi=z+ivec2(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0);vec4 e=ms>.5?texelFetch(uS2,zi,0):texelFetch(uB2,zi,0);if(e.w==2.){rr+=1.;if(mat!=2.)dd=e;}}rr=(rr+(mat==2.?2.:0.))/6.;if(rr>0.&&mat<3.5){vec3 l0=ld;float sl=dd.y/${RV.len.toFixed(1)};vec2 u=dd.z>1.7?lq/vec2(60.,60.):vec2(dd.y/230.-uT*.23,dd.z*.62);float f1=texture(uW,u*vec2(.55,.9)).z,f2=texture(uW,u*vec2(1.3,2.1)+.3).z,f=smoothstep(.52,.86,f1*.5+f2*.5);
  vec3 rc=mix(ld*.92,(skyc(.35)+uK0*.35*uGt)*.9,.24+.20*uGt);rc=mix(rc,vec3(.075,.105,.205)+skyc(.14)*.24+uG1.rgb*f*.20,uGt*.88);rc=mix(rc,C(150.,150.,120.)*uSe,uRv*.14*smoothstep(.12,.6,sl));rc+=vec3(.75,.90,1.)*uSe*f*(.20+.55*uRf);ld=mix(rc,(C(20.,112.,190.)*1.1+vec3(.5,.7,.8)*f*.6)*uSe,uRf*.45);ld=mix(l0,ld,rr);}}
 if(mat==6.){float x=p.x,y=p.y-${Y0}.;vec2 u=vec2(x-uT*24.+8.*sin(y/21.),y*1.35+7.*sin(x/90.));float f=smoothstep(.50,.82,n2(u/vec2(62.,15.))*.7+n2(u/vec2(24.,9.)+3.)*.3);ld+=d.y*(vec3(.22,.55,.90)*f*(.16+.62*uGw)+vec3(.02,.14,.28)*uGw)*mix(vec3(1.),uSe,.6);}
 if(mat==7.){float x=lq.x/16.,h=n2(vec2(x,lz/22.+uT*.35))*.6+n2(vec2(x*2.6,lz/9.+uT*.7))*.4;ld=mix(ld,mix(C(190.,40.,16.),C(255.,176.,60.),smoothstep(.35,.72,h))*1.35,smoothstep(.30,.75,d.y)*uLv);}
 if(uRn>.001&&mat<4.){float u=uRn*smoothstep(1450.,1650.,lz)*cl2;ld*=1.-.10*u;}
 float hz=(1.-exp(-max(lz-500.,0.)/uHd))*(1.-step(3.5,mat)*step(mat,6.5));ld=mix(ld,uHz+skyg(vec2(p.x,${HZ}.))*.35,hz*.92);
 if(ck>.001)ld=mix(ld,C(58.,42.,31.)*(.5+.8*n2(p/1.7)),ck*step(3.5,mat)*step(mat,4.5));
 if(ft>.001)ld=mix(ld,C(26.,20.,16.),ft*.9);
 if(p.y>900.&&mat==4.){vec3 dk=deepR(p)*uSC;ld=p.y>1088.?dk:mix(ld,dk,smoothstep(905.,1060.,p.y)*min(1.,uEa*3.));}
 /* 파인 자리: 안쪽은 그늘진 바위, 물이 드나듦 */
 if(nt>.001&&mat==4.){float in_=clamp((${ACT.xf}.-p.x)/44.,0.,1.);vec3 h=ld*mix(.62,.30,in_)*mix(vec3(1.),vec3(.80,.90,1.),.6)*(.75+.5*fb(p/5.+9.));float dp=p.y-ysea;vec3 wa=mix(C(70.,170.,206.),C(18.,84.,146.),smoothstep(0.,60.,dp))*uSe;vec3 v=mix(h*exp(-dp*vec3(.012,.005,.003)),wa,.50+.2*smoothstep(0.,40.,dp));v=mix(v,vec3(.90,.97,1.)*min(vec3(1.),uSe*1.3),smoothstep(3.6,.4,abs(dp-.6))*.9);h=mix(h,v,smoothstep(-px,px,dp));h*=.62+.38*smoothstep(0.,5.,p.x-(${ACT.xf}.-1.-uEr*44.*exp(-pow(abs(p.y-723.)/(p.y<723.?19.:13.),2.2)))) ;ld=mix(ld,h,nt);}
 /* 지구 중심까지 열린 땅 */
 float ea=0.;if(uEa>.001&&p.y>748.){vec2 e=(p-vec2(1370.,1330.))/566.;float r=length(e),an=atan(e.x,-e.y),oa=uEa*.94;ea=smoothstep(0.,.012,oa-abs(an))*smoothstep(1.+.6*px/566.,1.-.6*px/566.,r)*smoothstep(0.,.02,uEa);if(ea>.001){vec3 k=deepE(r,an,e);float ed=(oa-abs(an))*r*566.;k*=.46+.54*smoothstep(0.,30.,ed);k+=vec3(.95,.62,.34)*smoothstep(3.4,1.2,ed)*.55;ld=mix(ld,k,ea);land=max(land,ea);if(p.y>1088.||ea>.5)mat=4.;}
  float sd=max(0.,abs(an)-oa)*r*566.;ld*=1.-.55*exp(-sd/22.)*(1.-ea)*step(r,1.)*min(1.,uEa*4.);ld+=vec3(.42,.15,.04)*exp(-sd/70.)*(1.-ea)*step(r,1.)*uEa*.30*smoothstep(1.,.5,r);}
 /* 스스로 밝아지는 권역: 나머지는 색을 지킨 채 조금 물러남 */
 float any=max(max(uGl.x,uGl.y),max(uGl.z,uGl.w));float lc=clamp(land,0.,1.);
 if(any>.001){float isW=p.y>${HZ}.&&wt?1.:0.,g0=isW>.5?uGl.y:uGl.x,g=mat==3.?max(uGl.w,uGl.z*.45):mat==2.?uGl.y:mat==6.?mix(uGl.z,uGl.y,max(d.y,.55*uGl.y)):mat==1.?mix(uGl.z,uGl.y,d.y):mat==4.||mat==7.?uGl.z:g0;g=max(g,ea);
  vec3 L1=ld*(1.+.16*g);if(mat==2.)L1+=vec3(.10,.34,.55)*uGl.y;if(mat==1.)L1+=vec3(.10,.22,.34)*uGl.y*d.y*(.6+.8*smoothstep(.45,.8,texture(uW,lq/420.+uT*vec2(.02,-.05)).z));if(mat==3.)L1*=1.+.30*uGl.w;if(mat==4.&&ea<.5)L1*=1.+.18*uGl.z;if(mat==1.)L1*=1.+.10*uGl.z*(1.-d.y);
  vec3 W1=col;if(isW>.5){float fl=smoothstep(.50,.80,texture(uW,vec2(q.x/760.-uT*.012,q.y/1500.-uT*.018)).z*.55+texture(uW,q/300.+uT*vec2(-.02,.015)).z*.45);W1+=uGl.y*(vec3(.02,.09,.13)+vec3(.12,.34,.44)*fl*(p.y>${Y0}.?.35:1.));}else W1+=uGl.x*vec3(.06,.10,.12)*smoothstep(0.,.5,1.-se_);
  float k=1.-any*uDm*(1.-g),gy=.26*any*(1.-g);ld=mix(L1,vec3(dot(L1,vec3(.3,.6,.1)))*vec3(.92,.98,1.08),gy)*k;col=mix(W1,vec3(dot(W1,vec3(.3,.6,.1)))*vec3(.92,.98,1.08),lc<.5?gy:0.)*(lc<.5?k:1.);}
 col=mix(col,ld,lc);
 if(ek>.004&&ek<.996)col=mix(lin(a9.rgb/max(a9.a,.004))*uSC+lin(b9.rgb/max(a9.a,.004))*uAC,col,ek);
 /* 비 기둥과 구름(화산재) */
 if(uRn>.001){float u=(p.x-uRc.x+(p.y-uRc.z)*.05)/(uRc.y*.84);float v=exp(-u*u*u*u)*smoothstep(uRc.z-14.,uRc.z+26.,p.y)*smoothstep(uRc.w,uRc.w-140.,p.y);v*=.55+.6*n2(vec2(p.x/9.+p.y*.02,p.y/90.-uT*3.));col=mix(col,C(190.,206.,222.)*uSe,v*.26*uRn);}
 {vec4 c=texture(uCl,vU);col=col*(1.-c.a)+c.rgb*(1.-any*uDm*.8*(1.-uGl.x));}
 /* 바람: 바다에서 땅 쪽으로 흐르는 공기의 길 */
 if(uWn>.001){float wsum=0.;for(int i=0;i<10;i++){float f=float(i),h=h11(f*3.7+1.),y=34.+f*41.+12.*h;y+=13.*sin(p.x/(150.+60.*h)+f*2.1)+6.*sin(p.x/71.+f*4.3)-uWn*0.;y-=52.*exp(-pow((p.x-1010.)/250.,2.))*smoothstep(120.,330.,y);float L=760.+260.*h,u=fract((p.x+uT*(58.+26.*h))/L+h11(f+9.)),e=smoothstep(0.,.02,u)*pow(1.-smoothstep(.0,.62,u),1.3),th=mix(3.6,1.0,smoothstep(0.,.5,u))*(.7+.5*h);wsum+=e*smoothstep(th+1.,th-.6,abs(p.y-y))*(.55+.45*h);}
  col+=vec3(.86,.95,1.)*min(wsum,1.)*uWn*.78;}
 col=max(col,0.);col=mix(col,.72+.28*(1.-exp(-(col-.72)/.28)),step(.72,col));col=mix(col,col*col*(3.-2.*col),.10);
 o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2))+(h21(gl_FragCoord.xy+fract(uT))-.5)/255.,1.)*uAl;}`;
/* 구름과 화산재: 화면의 반 크기로, 보이는 네모만 */
const F_CY=F_C.slice(0,F_C.indexOf('void main(){vec2 P=')).replace('uniform vec2 uSun;','uniform vec2 uSun,uCLt;uniform vec4 uC,uPl;uniform vec3 uCs,uCa;uniform float uPt;')+`
/* 화산재 기둥: 분화구(uPl.xy)에서 솟아 위에서 옆으로 퍼짐. 단위 = uPl.z(기둥의 높이, 풍경 px) */
float pden(vec3 q,float lod){float H=uPl.z,v=q.y/H;if(v<-.03||v>1.42)return 0.;vec2 c=vec2(-.10*v*v*H,0.);float um=smoothstep(.70,1.02,v),r=H*(.075+.15*v)+um*H*.42;vec3 e=vec3(q.x-c.x+um*H*.16,0.,q.z);float ds=length(e.xz)-r;if(v>1.02)ds=max(ds,(v-1.02)*H-H*.16*sqrt(max(0.,1.-dot(e.xz,e.xz)/(r*r))));if(v<.98&&v>.72){float ur=length(e.xz)-H*(.10+.16*v);ds=mix(max(ds,(.86-v)*H*.9),ds,smoothstep(.80,.90,v));ds=min(ds,ur);}
 if(ds>H*.16)return 0.;vec3 u=vec3(q.x,q.y-uPt*H*.30,q.z)/(H*.62);float n=textureLod(uV,u+vec3(0.,0.,uPt*.02),0.).r;float f=-ds/(H*.075)+(n-.46)*2.9;if(lod<.5){vec4 m=textureLod(uV,u*3.1+.3,0.);f+=(m.b-.5)*1.25;}return clamp(f*1.5,0.,1.)*smoothstep(-.03,.03,v);}
void main(){vec2 P=uC.xy+vec2(vU.x*1920.,(1.-vU.y)*1080.)*uC.z;vec3 col=vec3(0.);float T=1.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 if(uPl.w>.01){vec2 q=vec2(P.x-uPl.x,uPl.y-P.y);float H=uPl.z;if(abs(q.x)<H*1.25&&q.y>-H*.05&&q.y<H*1.4){float R=q.y<H*.62?H*.34:H*.85,st=2.*R/34.;for(int k=0;k<34;k++){vec3 p=vec3(q,-R+(float(k)+j)*st);float d=pden(p,0.);if(d<.01)continue;float s=0.;vec3 L=normalize(vec3(.72,.62,-.34));for(int m=1;m<=4;m++){float e=float(m*m)*H*.022;s+=pden(p+L*e,1.)*float(2*m-1)*H*.022;}
   float li=exp(-s*9./H)*.75+exp(-s*2.2/H)*.25,v=q.y/H;vec3 c=mix(C3(92.,80.,74.),C3(150.,140.,134.),li)*(.50+1.05*li);c+=vec3(1.4,.42,.08)*exp(-v*11.)*(.35+.65*d);float al=1.-exp(-d*st*uPl.w*13./H);col+=T*al*c;T*=1.-al;if(T<.02)break;}}}
 for(int i=0;i<4;i++){if(uCB[i].x<.01||uCB[i].y<.01)continue;vec4 a=uCA[i];vec2 q=(P-a.xy)/a.z;if(abs(q.x)>1.35||q.y>.35||q.y<-a.w-.75)continue;
  float R=a.z*.62,st=2.*R/float(uST);vec3 L=normalize(vec3((uSun.x-a.x)/620.,uCLt));
  for(int k=0;k<uST;k++){vec3 p=vec3(P,-R+(float(k)+j)*st);float d=dens(p,i,true);if(d<.01)continue;
   float s=0.;for(int m=1;m<=5;m++){float e=float(m)*float(m)*.018*a.z+2.;s+=dens(p+L*e,i,false)*(float(2*m-1)*.018*a.z);}
   float hh=clamp((a.y-p.y)/(a.z*a.w),0.,1.);float li=exp(-s*.050)*.70+exp(-s*.010)*.30;float pw=1.-exp(-d*3.2);li*=mix(1.,.72+.28*pw,.6);
   vec3 am=mix(vec3(.34,.42,.54),vec3(.56,.70,.88),pow(hh,.7))*uCa;vec3 c=uCs*li+am*.52*mix(uCB[i].w,1.,smoothstep(0.,.6,hh));float al=1.-exp(-d*st*.085);col+=T*al*c;T*=1.-al;if(T<.02)break;}
  if(T<.02)break;}
 o=vec4(col,1.-T);}`.replace(/C3\(/g,'K3(').replace('float pden','vec3 K3(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}\nfloat pden');
/* 비: 어디에나(구름 밑 → 땅이나 바다) */
const V_RY=V_R.replace('uniform sampler2D uA0;uniform float uT,uRn;','uniform sampler2D uA0;uniform float uT,uRn;uniform vec4 uC,uRc;uniform vec2 uRz;').replace('float z=mix(1500.,2750.,pow(b,.8))','float z=mix(uRz.x,uRz.y,pow(b,.8))').replace('xs=1014.+(a*2.-1.)*178.*sqrt(1.-.25*b)','xs=uRc.x+(a*2.-1.)*uRc.y*sqrt(1.-.25*b)').replace(`float h=texelFetch(uA0,g,0).y,y0=${EH}.+(${HZ}.-${CLB}.)/w;`,`float h=max(0.,texelFetch(uA0,g,0).y),y0=${EH}.+(${HZ}.-uRc.z)/w;`).replace('gl_Position=vec4(q.x/960.-1.,1.-q.y/540.,0.,1.);','q=(q-uC.xy)/uC.z;gl_Position=vec4(q.x/960.-1.,1.-q.y/540.,0.,1.);');
const F_RY=HEAD+`uniform sampler2D uB2,uS2;uniform vec4 uC,uRA,uRS;uniform float uSm;uniform vec2 uWH;uniform vec3 uSe;in vec2 vC;flat in vec2 vK;in float vW;out vec4 o;void main(){vec2 u=gl_FragCoord.xy/uWH,p=uC.xy+vec2(u.x*1920.,(1.-u.y)*1080.)*uC.z,a=vec2((p.x-uRA.x)/uRA.z,1.-(p.y-uRA.y)/uRA.w);vec4 d=texelFetch(uB2,ivec2(a*vec2(textureSize(uB2,0))),0);if(d.w>.5&&d.w<4.5&&d.x>vW*1.012)discard;float k=vK.x>.5?smoothstep(1.,.55,length(vC)):(1.-abs(vC.x))*smoothstep(0.,.5,vC.y)*1.25;vec3 c=(vK.x>.5?vec3(1.):vec3(.93,.97,1.))*pow(min(vec3(1.),uSe*1.4),vec3(1./2.2));o=vec4(c,1.)*clamp(k*vK.y,0.,1.);}`;
/* 살아 움직이는 것(물고기 · 새 · 뿌리 · 바위 조각): 앞면의 자리(풍경 px)에 놓고 입체로 그림 */
const V_L=HEAD+NOI+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aX;uniform vec4 uC,uQ,uPr;uniform mat3 uR;uniform int uKd;uniform float uPh;out vec3 vN,vO,vW;out vec4 vX;
void main(){vec3 p=aP,n=aN;vX=aX;vO=aP;
 if(uKd==1){float b=smoothstep(.30,-.62,p.x),a=uPr.x*b*sin(p.x*5.5+uPh);p.z+=a;float g=uPr.x*b*5.5*cos(p.x*5.5+uPh);n=normalize(n+vec3(-g*n.z,0.,0.));if(aX.x==3.)p.y+=.02*sin(uPh*.7);}
 else if(uKd==2&&aX.y>.001){float sd=sign(aP.z),t=aX.y,a=uPr.x*sin(uPh)+.10,b=uPr.x*1.05*sin(uPh-.9)-.10;float r=abs(aP.z),k=.24;vec2 q=r<k?vec2(cos(a),sin(a))*r:vec2(cos(a),sin(a))*k+vec2(cos(a+b*.6),sin(a+b*.6))*(r-k);p.z=sd*q.x;p.y=aP.y+q.y;p.x-=.10*max(0.,r-k)*(1.+.6*sin(uPh-1.4));float an=r<k?a:a+b*.6;n=vec3(0.,cos(an)*sign(aN.y),-sd*sin(an)*sign(aN.y));}
 else if(uKd==3){float g=uPr.x;vec3 c=aP-aN*aX.y;p=c+aN*aX.y*mix(.30,1.,smoothstep(0.,1.,g*1.6-aX.x*.9))*smoothstep(g*1.02,g*1.02-.12,aX.x);}
 vN=uR*n;p=uR*p*uQ.w;vW=vec3(uQ.x+p.x,uQ.y-p.y,p.z);vec2 s=(vW.xy-uC.xy)/uC.z;gl_Position=vec4(s.x/960.-1.,1.-s.y/540.,(uQ.z+p.z)/900.,1.);}`;
const F_L=HEAD+NOI+`uniform vec3 uL,uSC,uAC,uSe,uTn;uniform int uKd;uniform float uAlp,uGw2,uSd,uSy;in vec3 vN,vO,vW;in vec4 vX;out vec4 o;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing&&uKd!=3&&vX.x>.5)N=-N;vec3 al;float ao=1.,wr=.35,sp=0.;vec3 L=vec3(uL.x,uL.y,uL.z);
 if(uKd==1){float y=vO.y,x=vO.x;vec3 bk=C(28.,66.,86.),md=C(132.,164.,170.),be=C(232.,236.,226.);float h=y/.17;al=mix(be,md,smoothstep(-.55,.05,h));al=mix(al,bk,smoothstep(.12,.55,h));vec2 g=vec2(x*46.+floor(y*58.)*.5,y*58.);vec2 f=fract(g)-.5;float sc=smoothstep(.48,.30,length(f*vec2(1.,.9)));al*=.88+.18*sc*step(-.34,x)*step(x,.26);al=mix(al,C(226.,176.,70.),smoothstep(.055,.02,abs(h-.18))*.45*step(-.36,x)*step(x,.24));
  if(vX.x>.5){al=mix(C(78.,112.,122.),C(150.,172.,166.),.5+.5*sin(vX.y*44.))*.95;wr=.8;}
  else{float gil=abs(length((vec2(x,y)-vec2(.17,.0))*vec2(1.,.62))-.115);al*=1.-.42*smoothstep(.010,.002,gil)*step(x,.17)*step(abs(y),.12);float ey=length(vec2(x,y)-vec2(.355,.035));al=mix(al,C(196.,178.,112.),smoothstep(.028,.024,ey));al=mix(al,C(14.,14.,16.),smoothstep(.019,.016,ey));al=mix(al,vec3(1.),smoothstep(.008,.005,length(vec2(x,y)-vec2(.362,.043))));al*=1.-.5*smoothstep(.008,.002,abs(y+.030+.12*(.46-x)))*step(.43,x);}
  sp=.55;ao=.72+.28*smoothstep(-.8,.4,N.y);}
 else if(uKd==2){al=C(246.,248.,250.);if(vX.y>.001)al=mix(mix(C(188.,198.,208.),C(168.,180.,192.),vX.y),C(38.,40.,46.),smoothstep(.84,.90,vX.y));if(N.y<0.)al=mix(al,C(226.,232.,238.),.6);if(vX.x==5.)al=C(240.,176.,52.);if(vX.x==6.)al=C(26.,24.,26.);wr=.5;}
 else if(uKd==3){float t=n3(vec3(vO.x*.55,vO.y*.18,vO.z*.6)),t2=n3(vO*1.7);al=mix(C(104.,72.,46.),C(172.,130.,88.),t)*(.75+.4*t2);wr=.25;}
 else {float t=fb3(vO*2.4+uSd),t2=fb3(vO*9.+uSd);al=mix(C(120.,112.,104.),C(188.,178.,164.),t)*(.7+.55*t2);N=normalize(N+(vec3(n3(vO*8.),n3(vO*8.+5.),n3(vO*8.+9.))-.5)*.8);wr=.1;}
 float df=max(0.,(dot(N,L)+wr)/(1.+wr));vec3 c=al*(df*uSC*.92+mix(vec3(.62,.58,.5),vec3(1.),N.y*.5+.5)*uAC*1.15*ao);if(sp>0.){vec3 H=normalize(L+vec3(0.,0.,-1.));c+=uSC*pow(max(dot(N,H),0.),38.)*sp*.35;}
 /* 물속: 깊을수록 푸르게 */
 if(uGw2>0.){float dp=max(0.,vW.y-uSy);if(uKd==4&&vW.y<uSy)dp=0.;else{vec3 wa=mix(C(70.,170.,206.),C(12.,72.,136.),smoothstep(0.,250.,dp))*uSe;c=mix(c*exp(-dp*vec3(.0065,.0026,.0016)),wa,uGw2);}}
 c*=uTn;c=max(c,0.);c=mix(c,.72+.28*(1.-exp(-(c-.72)/.28)),step(.72,c));c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c,1.)*uAlp;}`;
/* 파도가 부딪혀 튀는 물방울 */
const NS=240;
const V_SP=HEAD+NOI+`uniform vec4 uC;uniform float uT,uWv;out vec2 vC;flat out float vA;void main(){float i=float(gl_InstanceID),a=h11(i+.5),b=h11(i*1.7+3.1),c=h11(i*2.3+7.7),e=h11(i*3.1+1.3);vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float P=4.2,u=(uT*1.4960-1.05)/6.2832-a*.10,n=floor(u),t=fract(u)*P;float sp=.72+.5*h11(i*5.3+n);vec2 v=vec2(mix(2.,58.,b*b)*sp,mix(34.,104.,c)*sp),x0=vec2(${ACT.xf}.-mix(5.,-8.,b),${Y0}.-4.-18.*e);vec2 q=x0+vec2(v.x*t,-v.y*t+62.*t*t);float r=(.8+1.7*e*e)*(1.-.25*t);vC=k;vA=uWv*smoothstep(0.,.06,t)*smoothstep(1.75,.7,t)*(.45+.5*c)*step(q.y,${Y0}.+6.);q+=k*r;q=(q-uC.xy)/uC.z;gl_Position=vec4(q.x/960.-1.,1.-q.y/540.,0.,vA<.01?-1.:1.);}`;
const F_SP=HEAD+`uniform vec3 uSe;in vec2 vC;flat in float vA;out vec4 o;void main(){float a=smoothstep(1.,.35,length(vC))*vA;o=vec4(vec3(.93,.98,1.)*pow(min(vec3(1.),uSe*1.3),vec3(1./2.2)),1.)*a;}`;
/* ── 상태를 바꾼 풍경: 도형 ── */
const paint=(g,i,c)=>{for(;i<g.a.length;i+=10)g.a[i+6]=c;return g.a.length;};
/* 타원 고리를 이은 몸: 점 [x, y, z, 반지름 a(축에 직각인 가로), 반지름 b(위아래)] — 축은 거의 x 방향 */
function loftX(g,P,k,ao=1,ns=14,fx){const Rg=P.map((p,i)=>{const o=[];for(let j=0;j<=ns;j++){const a=j/ns*Math.PI*2,c=Math.cos(a),s=Math.sin(a);o.push([p[0],p[1]+s*p[4],p[2]+c*p[3]]);}return o;}),nn=(i,j)=>{const a=Rg[Math.max(0,i-1)][j],b=Rg[Math.min(P.length-1,i+1)][j],c=Rg[i][(j+ns-1)%ns],d=Rg[i][(j+1)%ns],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const q=[0,Rg[i][j][1]-P[i][1],Rg[i][j][2]-P[i][2]];if(n[1]*q[1]+n[2]*q[2]<0)n=n.map(e=>-e);return N3(n);};
  for(let i=0;i<P.length-1;i++)for(let j=0;j<ns;j++){const A=[Rg[i][j],nn(i,j)],B=[Rg[i][j+1],nn(i,(j+1)%ns)],C=[Rg[i+1][j],nn(i+1,j)],E=[Rg[i+1][j+1],nn(i+1,(j+1)%ns)];[A,C,B,B,C,E].forEach(q=>g.v(q[0],q[1],fx?fx(q[0]):[0,0,k,ao]));}}
/* 세로로 선 몸(사람의 몸통 · 머리): 점 [x, y, z, 반지름 x, 반지름 z] */
function loftY(g,P,k,ao=1,ns=12){const h=geo();loftX(h,P.map(p=>[p[1],-p[0],p[2],p[4],p[3]]),k,ao,ns);for(let i=0;i<h.a.length;i+=10){const a=h.a.slice(i,i+10);g.a.push(-a[1],a[0],a[2],-a[4],a[3],a[5],a[6],a[7],a[8],a[9]);}}
/* 사람(키 1, +x 쪽으로 걸음): c = 색 번호[윗옷, 바지, 머리], ch = 아이 */
function person(o){const g=geo(),K=9,w=o.ch?1.14:1,hd=o.ch?1.26:1;let i=0;const leg=(s,a)=>{const h=[.005,.49,s*.045],kn=[h[0]+Math.sin(a)*.235+.015,.265,s*.047],f=[kn[0]+Math.sin(a-(a<0?.55:.08))*.225,.045+(a<0?.035:0),s*.048];tube(g,[[h[0],h[1]+.03,h[2],.062*w],[(h[0]+kn[0])/2,(h[1]+kn[1])/2,h[2],.052*w],[kn[0],kn[1],kn[2],.040*w],[(kn[0]*.6+f[0]*.4),(kn[1]*.6+f[1]*.4),f[2],.038*w],[f[0],f[1],f[2],.026*w]],K,.9,9);i=paint(g,i,o.c[1]);tube(g,[[f[0]-.028,f[1]-.012,f[2],.010],[f[0]-.012,f[1]-.016,f[2],.029],[f[0]+.045,f[1]-.026,f[2],.024],[f[0]+.080,f[1]-.031,f[2],.010]],K,.8,8);i=paint(g,i,6);};
  leg(1,o.st);leg(-1,-o.st);
  loftY(g,[[0,.455,0,.02,.03],[0,.475,0,.070*w,.092*w],[.002,.545,0,.066*w,.088*w],[.006,.62,0,.064*w,.084*w],[.012,.70,0,.072*w,.098*w],[.010,.765,0,.066*w,.108*w],[.006,.805,0,.044,.074*w],[.006,.822,0,.028,.034]],K,.95,14);i=paint(g,i,o.c[0]);
  const arm=(s,a,b,c)=>{const sh=[.006,.785,s*.112*w],e=[sh[0]+Math.sin(a)*.165,sh[1]-Math.cos(a)*.165,sh[2]+s*.012],h=[e[0]+Math.sin(b)*.150,e[1]-Math.cos(b)*.150,e[2]+(c||0)];tube(g,[[sh[0],sh[1]+.012,sh[2]-s*.02,.030*w],[sh[0],sh[1]-.02,sh[2],.036*w],[e[0],e[1],e[2],.029*w],[(e[0]+h[0])/2,(e[1]+h[1])/2,(e[2]+h[2])/2,.026*w]],K,.92,8);i=paint(g,i,o.c[0]);tube(g,[[(e[0]+h[0])/2,(e[1]+h[1])/2,(e[2]+h[2])/2,.019*w],[h[0],h[1],h[2],.016*w],[h[0]+Math.sin(b)*.035,h[1]-Math.cos(b)*.035,h[2],.019*w],[h[0]+Math.sin(b)*.058,h[1]-Math.cos(b)*.058,h[2],.006]],K,.95,7);i=paint(g,i,0);};
  arm(1,o.a1[0],o.a1[1],o.a1[2]);arm(-1,o.a2[0],o.a2[1],o.a2[2]);
  tube(g,[[.004,.80,0,.030],[.010,.862,0,.027]],K,.8,9);i=paint(g,i,0);
  const hy=.918+(hd-1)*.05,hr=hd;loftY(g,[[.030,hy-.072*hr,0,.006,.006],[.026,hy-.062*hr,0,.030*hr,.030*hr],[.020,hy-.035*hr,0,.049*hr,.043*hr],[.015,hy,0,.056*hr,.047*hr],[.012,hy+.034*hr,0,.054*hr,.046*hr],[.008,hy+.062*hr,0,.034*hr,.030*hr],[.006,hy+.074*hr,0,.006,.006]],K,1,14);i=paint(g,i,0);
  loftY(g,[[-.012,hy-.050*hr,0,.034*hr,.040*hr],[-.012,hy-.020*hr,0,.048*hr,.0505*hr],[-.006,hy+.015*hr,0,.058*hr,.053*hr],[.000,hy+.045*hr,0,.058*hr,.051*hr],[.002,hy+.070*hr,0,.040*hr,.036*hr],[.002,hy+.084*hr,0,.006,.006]],K,1,14);i=paint(g,i,o.c[2]);
  return new Float32Array(g.a);}
/* 토끼(길이 약 1, +x 쪽을 봄) */
function rabbit(k,up){const g=geo();let i=0;loftX(g,[[-.42,.24,0,.02,.02],[-.38,.25,0,.13,.15],[-.24,.27,0,.19,.22],[-.04,.27,0,.19,.22],[.12,.27,0,.155,.185],[.24,.30,0,.11,.13],[.30,.33,0,.06,.07]],k,.95,14);i=paint(g,i,7);
  const hx=.34,hy=up?.50:.42;loftX(g,[[hx-.12,hy-.05,0,.05,.05],[hx-.06,hy,0,.092,.098],[hx+.03,hy+.005,0,.094,.098],[hx+.12,hy-.025,0,.066,.070],[hx+.18,hy-.045,0,.030,.034],[hx+.195,hy-.05,0,.006,.006]],k,1,12);i=paint(g,i,7);tube(g,[[.20,.33,0,.10],[hx-.05,hy-.03,0,.075]],k,.9,10);i=paint(g,i,7);
  [-1,1].forEach(s=>{const e=up?.34:.10;tube(g,[[hx-.05,hy+.075,s*.040,.022],[hx-.09-e*.15,hy+.18,s*.062,.036],[hx-.15-(.34-e)*.35,hy+.20+e*.40,s*.078,.034],[hx-.19-(.34-e)*.5,hy+.24+e*.55,s*.084,.008]],k,.9,8);i=paint(g,i,7);tube(g,[[hx+.045,hy+.030,s*.080,.004],[hx+.050,hy+.030,s*.090,.019],[hx+.055,hy+.030,s*.101,.004]],k,1,7);i=paint(g,i,9);
    tube(g,[[-.22,.20,s*.15,.10],[-.16,.12,s*.17,.085],[-.10,.045,s*.17,.045],[.02,.030,s*.17,.036],[.07,.028,s*.17,.012]],k,.85,9);i=paint(g,i,7);tube(g,[[.17,.24,s*.08,.055],[.20,.12,s*.085,.034],[.21,.035,s*.085,.028],[.27,.024,s*.085,.012]],k,.85,8);i=paint(g,i,7);});
  tube(g,[[-.40,.28,0,.02],[-.45,.31,0,.070],[-.50,.33,0,.055],[-.53,.34,0,.01]],k,1,9);i=paint(g,i,10);return new Float32Array(g.a);}
/* 바위 덩이 */
function rock(seed){const g=geo();sd=seed;const o=[R()*9,R()*9,R()*9],t=(1+Math.sqrt(5))/2,V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(N3),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const pl=[];for(let i=0;i<24;i++)pl.push([N3([R()-.5,R()-.5,R()-.5]),.56+.30*R()]);const mid=(a,b)=>N3([a[0]+b[0],a[1]+b[1],a[2]+b[2]]);let T=F.map(f=>f.map(i=>V[i]));for(let k=0;k<3;k++)T=T.flatMap(q=>{const a=mid(q[0],q[1]),b=mid(q[1],q[2]),c=mid(q[2],q[0]);return [[q[0],a,c],[a,q[1],b],[c,b,q[2]],[a,b,c]];});
  const f=p=>{let r=1;pl.forEach(q=>{const d=p[0]*q[0][0]+p[1]*q[0][1]+p[2]*q[0][2];if(d>0)r=Math.min(r,q[1]/d);});r*=1+.10*(fbm(p[0]*2+o[0],p[1]*2+p[2]*1.7+o[1],3)-.5);return [p[0]*r*1.12,p[1]*r*.86,p[2]*r];};
  T.forEach(q=>{const a=q.map(f),u=[a[1][0]-a[0][0],a[1][1]-a[0][1],a[1][2]-a[0][2]],v=[a[2][0]-a[0][0],a[2][1]-a[0][1],a[2][2]-a[0][2]];let n=N3([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]);if(n[0]*q[0][0]+n[1]*q[0][1]+n[2]*q[0][2]<0)n=n.map(e=>-e);a.forEach((p,i)=>{const m=N3([n[0]*.9+q[i][0]*.1,n[1]*.9+q[i][1]*.1,n[2]*.9+q[i][2]*.1]);g.v(p,m,[0,0,8,cl(.55+.45*(p[1]+.8),.4,1)]);});});return new Float32Array(g.a);}
/* 물고기 · 갈매기 · 틈으로 뻗는 뿌리 */
function fish(){const g=geo(),B=[[.460,-.005,0,.004,.004],[.445,-.004,0,.018,.022],[.405,.002,0,.040,.056],[.345,.006,0,.058,.092],[.26,.008,0,.070,.130],[.14,.006,0,.078,.158],[0,.004,0,.074,.162],[-.12,.002,0,.060,.140],[-.23,0,0,.042,.098],[-.32,0,0,.026,.060],[-.385,0,0,.016,.042],[-.42,0,0,.008,.040]];loftX(g,B,0,1,22);
  const fin=(P,ty,z)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],q=[[a[0],a[1],a[4]||0],[b[0],b[1],b[4]||0],[a[2],a[3],a[5]||0],[b[2],b[3],b[5]||0]],n=N3([0,z?.6:0,-1]);[[0,2,1],[1,2,3]].forEach(t=>t.forEach(j=>g.v(q[j],n,[ty,(i+(j%2))/(P.length-1)*6,0,1])));}};
  fin([[-.40,.040,-.60,.215],[-.41,.030,-.575,.13],[-.415,.012,-.535,.035],[-.415,-.012,-.535,-.035],[-.41,-.030,-.575,-.13],[-.40,-.040,-.60,-.215]],3);
  fin([[.20,.140,.13,.225],[.10,.158,.05,.262],[0,.160,-.06,.245],[-.10,.142,-.155,.200],[-.18,.115,-.235,.150]],1);fin([[-.08,-.140,-.13,-.215],[-.15,-.122,-.205,-.200],[-.22,-.095,-.275,-.140]],1);
  [-1,1].forEach(s=>fin([[.165,-.030,.045,-.085,s*.076,s*.125],[.160,-.055,.030,-.120,s*.076,s*.130],[.150,-.075,.045,-.150,s*.074,s*.120]],2,1));return new Float32Array(g.a);}
function gull(){const g=geo();const xf=p=>[p[0]>.44?5:0,0,0,1];loftX(g,[[-.50,.01,0,.004,.004],[-.46,.01,0,.034,.012],[-.36,.005,0,.050,.026],[-.20,-.005,0,.078,.068],[0,-.012,0,.092,.090],[.16,-.004,0,.080,.080],[.27,.020,0,.056,.058],[.34,.040,0,.054,.056],[.40,.040,0,.044,.045],[.44,.032,0,.020,.022]],0,1,14,xf);
  loftX(g,[[.435,.032,0,.019,.020],[.49,.026,0,.013,.015],[.535,.016,0,.008,.011],[.55,.008,0,.002,.002]],0,1,8,()=>[5,0,0,1]);[-1,1].forEach(s=>tube(g,[[.372,.058,s*.040,.002],[.374,.058,s*.049,.011],[.376,.058,s*.054,.002]],0,1,6));{const n=g.a.length;for(let i=n-2*4*0;i<n;i+=10);}
  /* 꽁지와 날개(위아래 두 겹) */
  const W=t=>{const c=t<.36?mix(.25,.235,t/.36):mix(.235,.015,Math.pow((t-.36)/.64,1.25)),x0=.125+.10*Math.sin(Math.min(1,t/.40)*1.57)-(t>.36?.36*Math.pow((t-.36)/.64,1.35):0);return [x0,x0-c];};
  [-1,1].forEach(s=>{const n=18,m=5,q=(i,j,up)=>{const t=i/n,w=W(t),u=j/m,z=.055+t*.98,th=.024*(1-t*.8)*Math.sin(Math.PI*Math.min(1,u*.93+.05)),y=.030+.030*Math.sin(u*2.2)*(1-t*.5)*(1-u*.6)+(up?th:-th*.4);return [mix(w[0],w[1],u),y,s*z,t];};
    [1,0].forEach(up=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++){const A=q(i,j,up),B=q(i+1,j,up),C=q(i,j+1,up),E=q(i+1,j+1,up);[A,B,C,C,B,E].forEach(p=>g.v([p[0],p[1],p[2]],[0,up?1:-1,0],[0,Math.max(.002,p[3]),0,1]));}});});
  [[1,.018],[-1,-.004]].forEach(a=>{const P=[[-.40,-.05],[-.40,.05],[-.64,-.115],[-.66,0],[-.64,.115]];[[0,1,3],[0,3,2],[1,4,3]].forEach(t=>t.forEach(j=>g.v([P[j][0],a[1]*.4+.012,P[j][1]],[0,a[0],0],[0,0,0,1])));});return new Float32Array(g.a);}
/* 뿌리: 틈 세 줄(F_Y의 K와 같은 자리)을 따라 내려감. 자리는 풍경 px에서 (1291, 660)을 뺀 값, y는 위쪽이 + */
const CK=[[1258,-.26,5.6,0,84],[1291,.06,7.6,1.7,104],[1322,.34,5.4,3.1,84]],ckx=(k,y)=>k[0]+k[1]*(y-664)+4.6*Math.sin(y/11+k[3])+2.2*Math.sin(y/4.1+k[3]*2);
function rootMesh(){const g=geo(),add=(P,u0,u1)=>{const i0=g.a.length;tube(g,P,0,1,8);const ns=8,n=P.length-1;for(let i=0,p=i0;i<n;i++)for(let j=0;j<ns;j++)[i,i+1,i,i,i+1,i+1].forEach(e=>{const t=e/n;g.a[p+6]=mix(u0,u1,t);g.a[p+7]=P[e][3];p+=10;});};
  sd=53;const X0=1291,Y0_=660;CK.forEach((k,m)=>{const L=k[4]*.92,P=[],n=22;for(let i=0;i<=n;i++){const t=i/n,y=mix(661,664+L,t),c=ckx(k,Math.max(664,y)),x=mix(1291+(m-1)*2,c,ss(0,.15,t));P.push([x-X0,Y0_-y,-3-2*Math.sin(t*5),mix(m===1?4.6:3.3,.55,Math.pow(t,.72))*ss(-.06,.03,t)]);}add(P,0,1);
    for(let i=3;i<n-1;i+=2){const p=P[i],s=R()<.5?-1:1,l=9+13*R(),Q=[];let a=(s>0?-.55:-2.6)+(R()-.5)*.5,x=p[0],y=p[1];for(let j=0;j<=5;j++){Q.push([x,y,p[2]-1-j*.35,p[3]*.42*(1-j/5.6)]);a+=(R()-.5)*.7;x+=Math.cos(a)*l/5;y+=Math.sin(a)*l/5;}const u=i/n;add(Q,u,Math.min(1,u+.16));}});
  [[692,6,13,0],[722,5,9,2]].forEach((r,q)=>{[-1,1].forEach(s=>{const P=[],n=9;for(let i=0;i<=n;i++){const x=1291+s*mix(0,q?34:42,i/n)+(q?2:0),y=r[0]+(q?5:6)*Math.sin(x/r[2]+r[3])+(q?-.12:.10)*(x-1290);P.push([x-X0,Y0_-y,-3.4,mix(1.9,.5,i/n)]);}add(P,q?.58:.34,q?.86:.70);});});return new Float32Array(g.a);}
/* ── 상태를 바꾼 풍경: 땅의 모양 ── */
/* 바위 해안(act): 앞면 오른쪽에 바위 곶과 깊은 바다. 높이만 바꾼 값을 돌려줌 */
const capE=z=>1426-.1*z+7*(noi(z/17,3)-.5)*ss(8,40,z);
function capH(x,z,h){const e=capE(z),mz=ss(205,140,z+34*(fbm(x/60,z/60,2)-.5));if(x<e){const m=ss(1112,1206,x+.12*z)*mz;if(m<=0)return h;const t=62+7*(fbm(x/44+7,z/44,3)-.5)-3*ss(1300,1200,x);return mix(h,Math.max(h,t),m);}
  const m=ss(330,150,z),b=-(66+44*ss(0,230,x-e))+9*(fbm(x/40,z/40,2)-.5);return m>0?mix(h,Math.min(h,b),m):h;}
const rowAt=z=>Math.round((1-D/(D+z))/DW);
/* 한 상태의 땅: 바꾼 줄만 [첫 줄, 값] */
function rowsOf(v){if(v==='act'){const n=rowAt(340),a=A0.slice(0,n*NX*4),b=A1.slice(0,n*NX*4);for(let j=0,p=0;j<n;j++)for(let i=0;i<NX;i++,p+=4){const x=a[p],h=capH(x,a[p+2],a[p+1]);if(h!==a[p+1]){a[p+1]=h;a[p+3]=Math.max(a[p+3],40);b[p+2]=0;b[p+3]=0;}}
    for(let j=0;j<n;j++){const o=j*NX*4,z=a[o+2],e=capE(z);if(z>200)break;let i=0;while(i<NX-1&&a[o+(i+1)*4]<e)i++;[[i,-.15],[i+1,.15]].forEach(q=>{const p=o+q[0]*4,x=e+q[1];a[p]=x;a[p+1]=capH(x,z,hAt(x,z));});}return [0,n,a,b];}
  if(v==='life'){const r0=rowAt(1640),r1=rowAt(2520),a=A0.slice(r0*NX*4,r1*NX*4);for(let p=0;p<a.length;p+=4){const rd=a[p+3];if(rd<75){const rs=A1[r0*NX*4+p],q=ss(66,10,rd)*ss(330,215,rs+Math.abs(rd)*.5);a[p+1]+=q*(24+6*noi(a[p]/14,a[p+2]/14));}}return [[r0,r1-r0,a,null],mouthRows()];}return null;}
function mouthRows(){const r0=rowAt(MO[1]-330),r1=rowAt(MO[1]+330),a=A0.slice(r0*NX*4,r1*NX*4),N=16;for(let j=0;j<r1-r0;j++){const o=j*NX*4;for(let i=N;i<NX-N;i++){const x=a[o+i*4]-MO[0],m=ss(-178,-140,x)*ss(-40,-82,x);if(m<=0)continue;let s=0,w=0;for(let k=-N;k<=N;k++){const q=1-Math.abs(k)/(N+1);s+=q*A0[(r0*NX+i+k)*4+o+1];w+=q;}a[o+i*4+1]=mix(a[o+i*4+1],s/w,m);}}return [r0,r1-r0,a,null];}
/* 화산섬의 그물 */
const VN=300;function volGrid(){const a=new Float32Array(VN*VN*4),b=new Float32Array(VN*VN*4),[X,Z]=ACT.vol;for(let j=0,p=0;j<VN;j++)for(let i=0;i<VN;i++,p+=4){const u=i/(VN-1)*2-1,v=j/(VN-1)*2-1,x=X+u*620,z=Z+v*600,dx=x-X,dz=z-Z,r=Math.hypot(dx,dz),an=Math.atan2(dx,-dz),rr=r/(490+34*Math.sin(an*3+1)+26*(fbm(an*1.4+9,2.3,2)-.5)),q=Math.max(0,1-rr);
    let h=-46+ (q>0?(q*.42+q*q*.58)*478:0);const gu=ero(Math.cos(an)*3.4+7+r/900,Math.sin(an)*3.4+r/900,4);h+=(gu-.5)*56*ss(0,.25,q)*ss(1,.72,q)+(fbm(x/42,z/42,4)-.5)*22*ss(0,.1,q);const cr=ss(74,30,r+7*Math.sin(an*2+1));h-=cr*78;h-=ss(1.9,.6,Math.abs(an))*ss(96,44,r)*ss(20,44,r)*16;
    const pa=.34+.30*Math.sin(r/92+.6)+.10*Math.sin(r/31),wd=(8+r*.045)/Math.max(30,r),lv=ss(1.5,.5,Math.abs(an-pa)/wd)*ss(18,40,r)*ss(350,250,r+18*Math.sin(an*30)),l2=ss(36,20,r);h-=lv*6;a[p]=x;a[p+1]=h;a[p+2]=z;a[p+3]=999;b[p]=Math.max(lv,l2);}return [a,b];}
/* ── 상태를 바꾼 풍경: 굽기 ── */
const FULL=[-160,0,2240,1100],Ld=(()=>{const v=[.46,.235,.86],l=Math.hypot(...v);return v.map(a=>a/l);})();
const VAR={life:{u:[0,1,1,0],bu:1},dusk:{u:[0,0,0,0],bu:.1,L:Ld},dry:{u:[1,0,0,0],bu:.1},act:{u:[0,0,0,1],bu:.1}};
const SH={};['life','dusk','dry','act'].forEach(v=>SH[v]={v,r:FULL,full:true});
/* 가까이 볼 자리: r = [왼쪽 x, 위 y, 너비](풍경 px) */
function defShot(name,v,r){SH[name]={v,r:[r[0],r[1],r[2],r[2]*9/16]};return name;}
const isReady=n=>n==='main'?!!(LND&&G.Bk):!!(LND&&G.S[n]);
const crop=(M,r)=>{const o=new Float32Array(M),sx=1920/r[2],tx=(1920-2*r[0])/r[2]-1,sy=1080/r[3],ty=1-(1080-2*r[1])/r[3];for(let c=0;c<4;c++){o[c*4]=M[c*4]*sx+M[c*4+3]*tx;o[c*4+1]=M[c*4+1]*sy+M[c*4+3]*ty;}return o;};
/* 그 상태에만 있는 것(사람 · 토끼 · 곶의 나무 · 바위) */
function extra(v){G.X=G.X||{};if(G.X[v])return G.X[v];const k=kit(),one=k.one,o=[];let base_=k.me;
  if(v==='life'){const px=1226,ph=hAt(px,34),cx=1262,ch=hAt(cx,24);
    o.push(vao(person({st:.34,c:[2,3,1],a1:[-.42,-.10,0],a2:[.34,.46,0]}),[px,ph-1,34,96,.16,.3,1,0]),vao(person({ch:1,st:-.30,c:[4,5,1],a1:[.30,.55,0],a2:[-.34,-.05,0]}),[cx,ch-1,24,62,.10,.7,1,0]));
    o.push(vao(rabbit(9,true),[978,hAt(978,18)-.6,18,30,.30,.4,1,0]),vao(rabbit(10,false),[1036,13.2,-7,27,.25,.6,1,0]),vao(rabbit(10,true),[1066,14.0,-7,20,Math.PI-.35,.2,1,0]));}
  if(v==='dry'){base_=[];sd=71;const L=[[],[]];for(let i=0;i<520;i++){const z=Math.pow(R(),2.0)*900,x=EX+(mix(-120,2060,R())-EX)*(D+z)/D,h=hAt(x,z);{const s=mix(3,17,Math.pow(R(),4))*(1+z/900);L[i%2].push(x,h+s*.12,z,s,R()*6.28,R(),.38+.3*R(),0);}}o.push(vao(rock(5),L[0]),vao(rock(17),L[1]));}
  if(v==='act'){const T=k.T,fix=L=>{const q=[];for(let i=0;i<L.length;i+=8){const x=L[i],z=L[i+2];if(z<340&&x>1100){const h=hAt(x,z),c=capH(x,z,h);if(x>1408-.1*z||Math.abs(c-h)>3&&L[i+3]>30)continue;q.push(x,L[i+1]+c-h);}else q.push(x,L[i+1]);for(let j=2;j<8;j++)q.push(L[i+j]);}return q;};
    base_=k.me.slice();base_[0]=vao(broad(),fix(T.br));base_[1]=vao(conif(),fix(T.co));[[11,1300,.030],[23,1200,.030],[37,1300,.028]].forEach((a,i)=>base_[2+i]=vao(leafy(a[0],a[1],a[2],{w:[.34,.38,.30][i],nc:16}),fix(T.le[i])));base_[6]=vao(grass(),fix(T.gr));base_[7]=vao(deer(),[822,hAt(822,34)-.8,34,86,.42,.37,1,0]);o.push(...[0,1,2,3,4,6,7].map(i=>base_[i]));o.own=7;
    const t=(m,L)=>{const q=[];L.forEach(a=>{const x=EX+(a[0]-EX)*(D+a[1])/D;q.push(x,capH(x,a[1],hAt(x,a[1]))-1.2,a[1],a[2],a[3],a[4],1,0);});o.push(vao(m,q));};
    t(leafy(61,6400,.0165,{w:.42,cy:.66,nc:30,tk:1.5}),[[1291,9,112,.6,.2]]);t(leafy(23,2600,.024,{w:.38,nc:18}),[[1222,72,84,1.2,.5],[1352,66,70,2.2,.8],[1262,112,86,.2,.1],[1318,128,74,4.1,.9]]);
    const q=[],w=[];sd=29;for(let i=0;i<46;i++){const s=Math.pow(R(),1.7),x=1434+s*150,z=-2+R()*200,h=capH(x,z,hAt(x,z)),r=mix(15,4,s)*(.6+.8*R());(i%2?q:w).push(x,h+r*.25,z+r*.7,r,R()*6.28,R(),1,0);}[[1441,8,21],[1462,4,14],[1450,34,24],[1492,10,10]].forEach(a=>q.push(a[0],capH(a[0],a[1],hAt(a[0],a[1]))+a[2]*.3,a[1]+a[2]*.6,a[2],a[0],.3,1,0));o.push(vao(rock(5),q),vao(rock(17),w));}
  return G.X[v]={base:base_,list:base_.concat(o.slice(o.own||0)),own:o};}
function shadow(v){G.Z=G.Z||{};if(G.Z[v])return G.Z[v];const O=G.O,L=VAR[v].L||L3,X=extra(v),S=stat.lv>1?2048:4096,sm=()=>{const o=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,S,S,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p[0],p[1]));return o;};
  const z={m0:M4.sun([860,40,330],760,2600,L),m1:M4.sun([500,200,2700],3500,7000,L),s0:sm(),s1:sm()},f=gl.createFramebuffer();edit(v,true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthFunc(gl.LEQUAL);
  [[z.s0,z.m0],[z.s1,z.m1]].forEach(a=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,a[0],0);gl.drawBuffers([gl.NONE]);gl.viewport(0,0,S,S);gl.clear(gl.DEPTH_BUFFER_BIT);ground(O.dt,G.a0,G.a1,NX,NZ,a[1]);if(v==='act'&&a[0]===z.s1){const q=vol();ground(O.dt,q[0],q[1],VN,VN,a[1]);}things(O.d,X.list,a[1]);});
  gl.deleteFramebuffer(f);gl.disable(gl.DEPTH_TEST);edit(v,false);return G.Z[v]=z;}
const ground=(pr,A,B,nx,nz,M)=>{gl.useProgram(pr.p);bind(pr.u.uA0,A,0);if(pr.u.uA1)bind(pr.u.uA1,B,1);gl.uniform2i(pr.u.uN,nx,nz);gl.uniformMatrix4fv(pr.u.uM,false,M);gl.bindVertexArray(G.e);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,nx*2,nz-1);},things=(pr,L,M)=>{gl.useProgram(pr.p);gl.uniformMatrix4fv(pr.u.uM,false,M);L.forEach(o=>{if(!o.m)return;gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.m);});};
function vol(){if(!G.vg){const q=volGrid();G.vg=q.map(d=>ftex(d,VN,VN));}return G.vg;}
/* 땅의 높이를 그 상태로 잠깐 바꿈(굽고 나서 되돌림) */
function edit(v,on){let e;G.E=G.E||{};if(!(v in G.E))G.E[v]=rowsOf(v);const E=G.E[v];if(!E)return;const up=(t,A,d)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,e[0],NX,e[1],gl.RGBA,gl.FLOAT,on?d:A.subarray(e[0]*NX*4,(e[0]+e[1])*NX*4));};(typeof E[0]==='number'?[E]:E).forEach(q=>{e=q;up(G.a0,A0,e[2]);if(e[3])up(G.a1,A1,e[3]);});}
function bake2(name){const t0=performance.now(),S=SH[name],V=VAR[S.v],O=G.O,X=extra(S.v),z=shadow(S.v),K=stat.lv>1?1:2,r=S.r,q=S.full?1:[1,.8,.6][stat.lv],W=S.full?r[2]:Math.round(1920*q),H=S.full?r[3]:Math.round(1080*q),M=crop(M4.main(),r);edit(S.v,true);
  const B=gbuf(W*K,H*K,true),u4=(pr,a)=>{gl.uniform4fv(pr.u.uV1,a);},lit=pr=>{gl.useProgram(pr.p);bind(pr.u.uS0,z.s0,4);bind(pr.u.uS1,z.s1,5);gl.uniformMatrix4fv(pr.u.uM0,false,z.m0);gl.uniformMatrix4fv(pr.u.uM1,false,z.m1);gl.uniform3fv(pr.u.uL,V.L||L3);gl.uniform1f(pr.u.uMain,1);if(pr.u.uV1)u4(pr,V.u);if(pr.u.uBu)gl.uniform1f(pr.u.uBu,V.bu||0);};
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthFunc(gl.LEQUAL);gl.bindFramebuffer(gl.FRAMEBUFFER,B.f);gl.viewport(0,0,B.w,B.h);[0,1,2].forEach(i=>gl.clearBufferfv(gl.COLOR,i,[0,0,0,0]));gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0);
  lit(O.t);ground(O.t,G.a0,G.a1,NX,NZ,M);if(S.v==='act'){const g=vol();lit(O.t);u4(O.t,[0,0,0,2]);ground(O.t,g[0],g[1],VN,VN,M);}
  lit(O.s);bind(O.s.u.uA0,G.a0,0);gl.uniformMatrix4fv(O.s.u.uM,false,M);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,NX*2);lit(O.o);if(O.o.u.uV1)u4(O.o,V.u);things(O.o,S.v==='dry'?X.list:X.list.concat([kit().roots]),M);
  const Q=gbuf(W,H);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,Q.f);gl.viewport(0,0,W,H);gl.useProgram(O.r.p);bind(O.r.u.uB0,B.t[0],0);bind(O.r.u.uB1,B.t[1],1);bind(O.r.u.uB2,B.t[2],2);gl.uniform1i(O.r.u.uK,K);gl.uniform1f(O.r.u.uAO,1);gl.uniform1f(O.r.u.uZx,1920/r[2]*(S.full?r[2]/1920:q)-1);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);B.free();edit(S.v,false);
  G.S[name]={t:Q.t,q:Q,r,v:S.v,full:!!S.full,use:++G.clk,f:STILL()?1:0,at:performance.now()};
  /* 오래 안 쓴 가까운 그림은 지움(그래픽 카드 기억을 아낌) */
  {const fl=Object.keys(G.S).filter(k=>G.S[k].full).sort((a,b)=>G.S[a].use-G.S[b].use);while(fl.length>2){const k=fl.shift();if(k!==name){G.S[k].q.free();delete G.S[k];}}}
  const lim=stat.lv>1?2:stat.lv?4:6,near=Object.keys(G.S).filter(k=>!G.S[k].full).sort((a,b)=>G.S[a].use-G.S[b].use);while(near.length>lim){const k=near.shift();if(k!==name){G.S[k].q.free();delete G.S[k];}}
  stat.b2=stat.b2||{};stat.b2[name]=Math.round(performance.now()-t0);}
/* 차례로 준비: 쉬는 시간마다 한 걸음씩. 급한 것(hold)은 앞으로 */
let Qe=[],busy=false;const idle=f=>(window.requestIdleCallback?window.requestIdleCallback(f,{timeout:240}):setTimeout(f,16));
function stepOf(){while(Qe.length&&isReady(Qe[0]))Qe.shift();const n=Qe[0];if(!n)return null;if(row<NZ)return ()=>{const t=performance.now();while(row<NZ&&performance.now()-t<9)rowsTo(Math.min(NZ,row+4));};if(!LND)return ()=>{prep();};if(!G.kit)return kit;if(n==='main')return ()=>bake(stat.lv>1?1:2);const v=SH[n].v;if(!G.O.y)return late;if(!(G.X&&G.X[v]))return ()=>extra(v);if(!(G.Z&&G.Z[v]))return ()=>shadow(v);if(!SH[n].full&&!G.S[v])return ()=>bake2(v);return ()=>bake2(n);}
function late(){const O=G.O;O.y=prog(V_Q,F_Y);O.cy=prog(V_Q,F_CY);O.ry=prog(V_RY,F_RY);O.l=prog(V_L,F_L);O.sp=prog(V_SP,F_SP);O.cp=prog(V_Q,HEAD+'uniform sampler2D uB0;in vec2 vU;out vec4 o;void main(){o=texture(uB0,vU);}');}
const tidy=()=>{if(!G||!G.Z)return;for(const v in G.Z){gl.deleteTexture(G.Z[v].s0);gl.deleteTexture(G.Z[v].s1);}G.Z=null;};
function fail(e){stat.err=String(e.message||e);console.warn('LAND3: '+stat.err);dead=true;if(LND)LND.cv.remove();LND=null;Qe=[];}
function run1(){if(dead||OFF)return false;const s=stepOf();if(!s)return false;try{s();if(gl&&gl.getError())throw Error('그리기 오류');}catch(e){fail(e);return false;}return true;}
function pump(){busy=true;idle(()=>{if(run1())pump();else{busy=false;if(!dead)tidy();}});}
function want(names,first){if(OFF||dead)return;names=names.filter(n=>!isReady(n));if(first)Qe=names.concat(Qe.filter(n=>!names.includes(n)));else names.forEach(n=>Qe.includes(n)||Qe.push(n));if(!Qe.length)return;if(STILL()){while(run1());tidy();return;}if(!busy)pump();}
/* 그림판을 다른 장으로 옮길 때 떠나는 장에는 마지막 모습을 남김 */
function place(cv,box){const o=cv.parentNode;if(o===box)return;if(o&&o.isConnected&&!STILL()){const c=document.createElement('canvas');c.width=Math.round(cv.width/2);c.height=Math.round(cv.height/2);c.style.cssText=cv.style.cssText;try{c.getContext('2d').drawImage(cv,0,0,c.width,c.height);o.insertBefore(c,cv);}catch(e){}}box.appendChild(cv);}
/* 고정 그림: 상자 안의 <img>를 두 겹으로 써서 부드럽게 바꿈.  const fb=LAND3.fb(상자);  fb('img/…jpg', 바로 바꿀지) */
function fb(box){box.style.isolation='isolate';const f=box.querySelector('img'),mk=()=>{const e=document.createElement('img');e.alt='';return e;},a=[f||mk(),mk()];a.forEach((e,i)=>{e.style.cssText='position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:'+(i?0:1)+';opacity:'+(i?0:1);if(!e.parentNode)box.appendChild(e);});let k=0,cur=f?f.getAttribute('src'):'';
  return (src,quick)=>{if(src===cur)return;cur=src;const p=a[k],n=a[k^=1];n.style.transition='none';n.style.opacity=0;n.style.zIndex=1;p.style.zIndex=0;n.src=src;const show=()=>{if(cur!==src)return;if(!quick){n.getBoundingClientRect();n.style.transition='opacity .6s ease-out';}n.style.opacity=1;};if(quick)show();else (n.decode?n.decode():Promise.resolve()).then(show,show);};}
/* 단계마다의 모습 사이를 부드럽게: N = [{cam, shot, li, 숫자 · 숫자 배열 …}, …단계 순서].  r.set(k) · const f=r.to(k); f(0~1)  → r.st를 그대로 draw에 넘김
   cam은 확대하며 곧게 옮겨 가고, shot은 떠날 때 먼저 풀리고 도착할 무렵 또렷해짐. 'l'+숫자(이름표)는 지난 것이 먼저 사라지고 새것이 늦게 나타남 */
const camMix=(a,b,p)=>{const w=a[2]*Math.pow(b[2]/a[2],p),s=Math.abs(b[2]-a[2])<1e-3?p:(w-a[2])/(b[2]-a[2]);return [mix(a[0],b[0],s),mix(a[1],b[1],s),w];};
const scr=(x,y,c)=>[(x-c[0])*1920/c[2],(y-c[1])*1920/c[2]];
function rig(N){const D0={cam:[0,0,1920]},r={st:{}},get=k=>Object.assign({},D0,N[k]),cp=v=>Array.isArray(v)?v.slice():v,sg=(p,a,b)=>ss(a,b,p);
  r.set=k=>{const b=get(k);for(const n in r.st)delete r.st[n];for(const n in b)r.st[n]=cp(b[n]);r.st.sh=b.shot?[b.shot,1]:null;return r;};
  r.to=k=>{const a={},b=get(k),K=new Set([...Object.keys(r.st),...Object.keys(b)]);for(const n in r.st)a[n]=cp(r.st[n]);const za=a.sh&&a.sh[1]>.01?a.sh:null;
    return p=>{const s=r.st;K.forEach(n=>{if(n==='sh'||n==='shot')return;const u=a[n],v=b[n];if(n==='cam')s.cam=camMix(u||v,v,p);else if(n==='li')s.li=p>=1?v:mixLight(u||'day',v||'day',p);else if(typeof (u??v)==='string')s[n]=v??u;else if(Array.isArray(u??v)){const z=(u??v).map(()=>0);s[n]=(u||z).map((e,i)=>mix(e,(v||z)[i],p));}
      else if(/^l\d/.test(n)){const x=u||0,y=v||0;s[n]=y>x?mix(x,y,sg(p,.62,1)):mix(x,y,sg(p,0,.4));}else s[n]=mix(u||0,v||0,p);});
      s.sh=b.shot&&(!za||za[0]===b.shot)?[b.shot,za?mix(za[1],1,p):sg(p,.55,.95)]:b.shot?(p<.4?[za[0],za[1]*(1-p/.4)]:[b.shot,sg(p,.55,.95)]):za?[za[0],za[1]*(1-sg(p,0,.5))]:null;if(p>=1)s.sh=b.shot?[b.shot,1]:null;};};return r;}
/* 준비될 때까지 고정 그림을 두었다가 부드럽게 바꿈.  const get=LAND3.hold(상자, ['life', …]);  매 화면 const L=get(); if(L)L.draw(t,s) */
function hold(box,names){if(OFF||dead)return ()=>null;want(names,true);let L=null;const get=()=>{if(L)return dead||L.cv.parentNode!==box?null:L;if(!names.every(isReady)){if(!busy&&!dead)want(names,true);return null;}L=LND;if(!L)return null;const quick=STILL()||get.n===0;place(L.cv,box);L.cv.style.transition='none';L.cv.style.opacity=quick?1:0;if(!quick){L.cv.getBoundingClientRect();requestAnimationFrame(()=>{L.cv.style.transition='opacity .7s ease-out';L.cv.style.opacity=1;});}return L;};get.n=0;const f=()=>{const l=get();get.n++;return l;};return f;}
/* ── 상태를 바꾼 풍경: 그리기 ── */
const su=(u,o)=>{for(const k in o){const l=u[k],v=o[k];if(!l)continue;if(typeof v==='number')gl.uniform1f(l,v);else if(v.length===2)gl.uniform2fv(l,v);else if(v.length===3)gl.uniform3fv(l,v);else gl.uniform4fv(l,v);}};
function mesh(k){G.L=G.L||{};if(G.L[k])return G.L[k];const m={fish,gull,root:rootMesh,rock:()=>rock(5),rock2:()=>rock(17)}[k]();return G.L[k]=vao(m,[0,0,0,1,0,0,1,0]);}
const rot=(ry,rz,rx)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rz),d=Math.sin(rz),e=Math.cos(rx||0),f=Math.sin(rx||0);/* Ry · Rz · Rx (열 우선) */return new Float32Array([a*c,d,-b*c,-a*d*e+b*f,c*e,b*d*e+a*f,a*d*f+b*e,-c*f,-b*d*f+a*e]);};
function size2(cv){const w=cv.width,h=cv.height,q=[.5,.42,.36][stat.lv]/[1,.75,.55][stat.lv];if(G.w2!==w){G.w2=w;if(G.c2){gl.deleteTexture(G.c2.t);gl.deleteFramebuffer(G.c2.f);}const mk=(W,H)=>{const t=tex(W,H,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return {t,f,w:W,h:H};};G.c2=mk(Math.round(w*q),Math.round(h*q));G.cA2=null;if(!G.c0){G.c0=mk(1,1);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);}
    if(G.ms){gl.deleteFramebuffer(G.ms.f);gl.deleteRenderbuffer(G.ms.c);gl.deleteRenderbuffer(G.ms.d);gl.deleteTexture(G.ms.r.t);gl.deleteFramebuffer(G.ms.r.f);G.ms=null;}G.mk=mk;}}
function msaa(w,h){if(G.ms)return G.ms;const n=stat.lv>1?2:4,rb=f=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,f,w,h);return r;},f=gl.createFramebuffer(),c=rb(gl.RGBA8),d=rb(gl.DEPTH_COMPONENT24);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);return G.ms={f,c,d,r:G.mk(w,h)};}
const lightU=l=>({uSC:l.sc,uAC:l.ac,uK0:l.k0,uK1:l.k1,uK2:l.k2,uHz:l.hz,uHd:l.hd,uG1:l.g1,uG2:l.g2,uDc:l.dc,uDr:l.dr,uSe:l.se,uCs:l.cs,uCa:l.ca,uCLt:l.cl,uSt:l.st,uGt:l.gt});
function draw2(cv,t,s){if(dead||!gl)return false;const c0=performance.now(),F=G.S[s.v];if(!F)return false;if(!G.O.y)late();size(cv);size2(cv);const O=G.O,cam=s.cam||[0,0,1920],C=[cam[0],cam[1],cam[2]/1920,0],l=mixLight(s.li||'day',s.li||'day',0),LU=lightU(l),sun=s.sun||P.sun,VL=VAR[s.v].L||L3;
  let qy=null;if(G.q){while(G.qs.length&&gl.getQueryParameter(G.qs[0],gl.QUERY_RESULT_AVAILABLE)){const q=G.qs.shift();if(!gl.getParameter(G.q.GPU_DISJOINT_EXT))stat.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(q);}if(G.qs.length<4){qy=gl.createQuery();gl.beginQuery(G.q.TIME_ELAPSED_EXT,qy);}}
  const A=new Float32Array(16),B=new Float32Array(16),cls=s.cl||[];cls.slice(0,4).forEach((c,i)=>{A.set([c.x,c.y,c.w,c.h/c.w],i*4);B.set([c.g??1,c.a??1,c.sd||1,c.dk??.72],i*4);});const pl=s.pl||Z4,any=cls.some(c=>(c.g??1)>.01&&(c.a??1)>.01)||pl[3]>.01;
  gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(G.e);
  /* 구름: 거의 가만히 있으면 두 화면에 한 번 */
  const key=[...A,...B,...C,...pl,...l.cs];G.cn2=(G.cn2||0)+1;const mv=!G.cA2||key.some((v,i)=>Math.abs(v-G.cA2[i])>(i<16?.6:.004));if(any&&(mv||(G.cn2&1)||STILL())){G.cA2=key;gl.bindFramebuffer(gl.FRAMEBUFFER,G.c2.f);gl.viewport(0,0,G.c2.w,G.c2.h);const u=O.cy.u;gl.useProgram(O.cy.p);bind(u.uV,G.v,0,gl.TEXTURE_3D);gl.uniform4fv(u.uCA,A);gl.uniform4fv(u.uCB,B);gl.uniform1i(u.uST,[32,24,18][stat.lv]);su(u,LU);su(u,{uT:t,uSun:sun,uC:C,uPl:pl,uPt:s.pt??t*.075});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  const pass=(v,a,L_,o)=>{const f=G.S[v];if(!f)return;f.use=++G.clk;const u=O.y.u;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.useProgram(O.y.p);gl.bindVertexArray(G.e);let sh=s.sh&&s.sh[1]>.001&&G.S[s.sh[0]],sm=0;if(sh&&sh.v===v){sh.use=++G.clk;sh.f=STILL()?1:Math.min(1,(c0-(sh.t0||(sh.t0=c0)))/450);sm=s.sh[1]*sh.f;}else sh=f;f.t.forEach((x,i)=>bind(u['uB'+i],x,i));sh.t.forEach((x,i)=>bind(u['uS'+i],x,3+i));bind(u.uW,G.w,6);bind(u.uCl,any&&!o.dry?G.c2.t:G.c0.t,7);gl.uniform4fv(u.uCA,o.dry?new Float32Array(16):A);gl.uniform4fv(u.uCB,o.dry?new Float32Array(16):B);
    su(u,lightU(L_));su(u,{uRA:f.r,uRS:sh.r,uC:C,uSm:sm,uT:t,uRn:s.rn||0,uRv:s.rv||0,uRf:s.rf||0,uGw:s.gw||0,uSu:o.dry?0:s.su??1,uDm:s.dm??.55,uWn:s.wn||0,uEa:s.ea||0,uDry:o.dry?1:0,uAl:a,uWv:s.wv??1,uEr:s.er||0,uCk:s.ck||0,uIn2:s.fa||0,uAct:v==='act'?1:0,uLv:s.lv??1,uWm:s.wm||0,uGl:s.gl||Z4,uRc:s.rc||[1018,178,CLB,450],uSun:sun});
    if(a<1){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);};
  const ov=s.ov&&s.ov.a>.002&&G.S[s.ov.v]?s.ov:null;if(!ov||ov.a<1)pass(s.v,1,l,{});
  const over=()=>{gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);};
  if(s.rn>.01&&!(ov&&ov.a>=1)){over();const u=O.ry.u;gl.useProgram(O.ry.p);bind(u.uA0,G.a0,0);bind(u.uB2,F.t[2],2);su(u,{uT:t,uRn:s.rn,uWH:[cv.width,cv.height],uC:C,uRA:F.r,uRc:s.rc||[1018,178,CLB,450],uRz:s.rz||[1500,2750],uSe:l.se});gl.bindVertexArray(G.e);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NR);gl.disable(gl.BLEND);}
  /* 살아 움직이는 것 */
  const Lv=(s.live||[]).filter(o=>(o.a??1)>.01);if(Lv.length&&!(ov&&ov.a>=1)){const m=msaa(cv.width,cv.height);gl.bindFramebuffer(gl.FRAMEBUFFER,m.f);gl.viewport(0,0,cv.width,cv.height);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfi(gl.DEPTH_STENCIL,0,1,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);const u=O.l.u;gl.useProgram(O.l.p);su(u,{uL:VL,uSC:l.sc,uAC:l.ac,uSe:l.se,uC:C});
    Lv.forEach(o=>{const q=mesh(o.k),kd={fish:1,gull:2,root:3,rock:4,rock2:4}[o.k];gl.uniform1i(u.uKd,kd);gl.uniformMatrix3fv(u.uR,false,rot(o.ry||0,o.rz||0,o.rx||0));const g=o.dm==null?1:o.dm;su(u,{uQ:[o.x,o.y,o.z||0,o.s],uPh:o.ph||0,uPr:[o.p??(kd===1?.045:.5),0,0,0],uAlp:o.a??1,uGw2:kd===1||kd===4?(o.w??.2):0,uSd:o.sd||0,uSy:Y0,uTn:[g,g,g]});gl.bindVertexArray(q.v);gl.drawArrays(gl.TRIANGLES,0,q.n);});
    gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,m.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,m.r.f);gl.blitFramebuffer(0,0,cv.width,cv.height,0,0,cv.width,cv.height,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);over();gl.useProgram(O.cp.p);bind(O.cp.u.uB0,m.r.t,0);gl.bindVertexArray(G.e);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);}
  if(s.sp>.01){over();const u=O.sp.u;gl.useProgram(O.sp.p);su(u,{uC:C,uT:t,uWv:s.sp,uSe:l.se});gl.bindVertexArray(G.e);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,NS);gl.disable(gl.BLEND);}
  if(ov)pass(ov.v,ov.a,mixLight(ov.li||'day',ov.li||'day',0),{dry:ov.v==='dry'});
  if(qy){gl.endQuery(G.q.TIME_ELAPSED_EXT);G.qs.push(qy);}
  if(!QS.has('lv')){const d=c0-last;last=c0;if(d>30&&d<400&&!busy)slow+=d;else slow=Math.max(0,slow-d*2);if(slow>1500&&stat.lv<2){stat.lv++;slow=-1500;}}
  stat.cpu=performance.now()-c0;return true;}
/* ── 자리표 ── */
const P={sun:[1336,122],cloudS:[1728,202],cloudL:[1016,CLB],deer:proj(DR.x,DR.y,DR.z),mouth:proj(MO[0],0,MO[1]),tree:proj(HT.x,HT.y,HT.z),hero:HT,root:ROOT.map(q=>q.map(p=>proj(p[0],p[1],0))),apex:proj(AP[0],AP[2],AP[1])};
return {attach,warm,proj,at,hAt,river,P,stat,RV,BX,hold,want,fb,rig,scr,ready:n=>n.every(isReady),shot:defShot,light:LT,mixLight,A:ACT,D,get G(){return G;}};
})();
