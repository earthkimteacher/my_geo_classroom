/* ═══ 수업 슬라이드 공용 엔진 ═══
   2026-11-05 수업 파일 여섯 개에 똑같이 들어 있던 엔진(도구 줄·노트·도움말 마크업 + 엔진 스크립트)을 떼어 냄(engine-split).
   이 파일을 고치면 모든 수업에 적용됨. 수업 파일은 무대(#viewport > #stage > section.slide) 바로 뒤에
   <script src="../engine/deck.js"> 태그(닫는 태그까지)를 두고, 그다음 <script>에서 Deck.scene(…)을 등록한 뒤 Deck.start()를 부른다. */
/* 도구 줄(HUD)·발표자 노트·도움말·화면 끄기 마크업 — 예전에는 수업 파일마다 무대 뒤에 있었음 */
document.body.insertAdjacentHTML('beforeend',"<div id=\"hud\">\n  <button id=\"b-pause\" aria-label=\"애니메이션 일시정지 (P)\"><svg class=\"i-pause\" viewBox=\"0 0 20 20\"><path d=\"M7 4.5v11M13 4.5v11\"/></svg><svg class=\"i-play\" viewBox=\"0 0 20 20\"><path d=\"M7 4.5l9 5.5-9 5.5z\"/></svg></button>\n  <button id=\"b-speed\" aria-label=\"움직임 빠르기(배속) 고르기\"><b>1</b><small>배속</small></button>\n  <button id=\"b-mark\" aria-label=\"책갈피 (M)\"><svg viewBox=\"0 0 20 20\"><path d=\"M5.5 3h9v14l-4.5-3.5L5.5 17z\"/></svg></button>\n  <button id=\"b-notes\" aria-label=\"발표자 노트 (N)\"><svg viewBox=\"0 0 20 20\"><path d=\"M4 5h12M4 10h12M4 15h7\"/></svg></button>\n  <button id=\"b-laser\" aria-label=\"레이저 포인터 (L)\"><svg viewBox=\"0 0 20 20\"><circle cx=\"10\" cy=\"10\" r=\"2.6\"/><path d=\"M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3\"/></svg></button>\n  <button id=\"b-lens\" aria-label=\"돋보기 (Z)\"><svg viewBox=\"0 0 20 20\"><circle cx=\"8.5\" cy=\"8.5\" r=\"5\"/><path d=\"M12.3 12.3 17 17\"/></svg></button>\n  <button id=\"b-ov\" aria-label=\"목차 (O)\"><svg viewBox=\"0 0 20 20\"><rect x=\"3\" y=\"3\" width=\"5.5\" height=\"5.5\" rx=\"1\"/><rect x=\"11.5\" y=\"3\" width=\"5.5\" height=\"5.5\" rx=\"1\"/><rect x=\"3\" y=\"11.5\" width=\"5.5\" height=\"5.5\" rx=\"1\"/><rect x=\"11.5\" y=\"11.5\" width=\"5.5\" height=\"5.5\" rx=\"1\"/></svg></button>\n  <button id=\"b-pv\" aria-label=\"발표자 보기 · 프로젝터 창 연결 (V)\"><svg viewBox=\"0 0 20 20\"><rect x=\"2.5\" y=\"3.5\" width=\"15\" height=\"10\" rx=\"1.5\"/><path d=\"M7 17h6M10 13.5V17\"/></svg></button>\n  <button id=\"b-fs\" aria-label=\"전체 화면 (F)\"><svg viewBox=\"0 0 20 20\"><path d=\"M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4\"/></svg></button>\n  <button id=\"b-prev\" aria-label=\"이전 장 (Shift+←)\"><svg viewBox=\"0 0 20 20\"><path d=\"M12.5 4 6.5 10l6 6\"/></svg></button>\n  <div class=\"count\" id=\"count\">1 / 1</div>\n  <button id=\"b-next\" aria-label=\"다음 장 (남은 단계 건너뜀, Shift+→)\"><svg viewBox=\"0 0 20 20\"><path d=\"M7.5 4l6 6-6 6\"/></svg></button>\n  <i id=\"hud-tail\"></i><div id=\"hud-tip\" role=\"tooltip\"></div>\n</div>\n<div id=\"notes\"><button id=\"notes-x\" aria-label=\"노트 닫기 (N 또는 Esc)\">✕</button><div class=\"nh\"><b id=\"notes-t\"></b>발표자 노트</div><p id=\"notes-p\"></p></div>\n<div class=\"overlay\" id=\"help\"><div class=\"box\"><h3>단축키</h3><table>\n  <tr><td><kbd>→</kbd> <kbd>Space</kbd></td><td>다음 (클릭도 가능)</td></tr>\n  <tr><td><kbd>←</kbd></td><td>이전</td></tr>\n  <tr><td><kbd>↓</kbd> · <kbd>Shift</kbd>+<kbd>→</kbd> · 휠 아래로 · 아래 ▶ 버튼</td><td>다음 장 (남은 단계 건너뜀)</td></tr>\n  <tr><td><kbd>↑</kbd> · <kbd>Shift</kbd>+<kbd>←</kbd> · 휠 위로 · 아래 ◀ 버튼</td><td>이전 장</td></tr>\n  <tr><td><kbd>N</kbd></td><td>발표자 노트 (발표자 보기에서는 아래 칸의 단계 ↔ 노트 전환)</td></tr>\n  <tr><td><kbd>O</kbd></td><td>목차 (장에 마우스를 올리거나 방향키로 고르면 미리보기, 누르면 그 장으로, <kbd>A</kbd> 빈칸 답 보이기)</td></tr>\n  <tr><td><kbd>B</kbd> <kbd>W</kbd></td><td>검은 화면 / 흰 화면</td></tr>\n  <tr><td><kbd>F</kbd></td><td>전체 화면</td></tr>\n  <tr><td><kbd>V</kbd></td><td>발표자 보기 — 이 창에서 조작 (단계·노트·이전/다음 장 미리보기). 위 ‘프로젝터 창 열기’로 연 창을 프로젝터 화면으로 옮겨 크게 (아이패드는 길게 눌러 ‘새 창에서 열기’)</td></tr>\n  <tr><td><kbd>M</kbd></td><td>책갈피 목록 (반마다 저장 · 눌러서 이동)</td></tr>\n  <tr><td><kbd>P</kbd></td><td>애니메이션 일시정지 · 이어서 재생 (멈춘 상태에서 → 도 재생)</td></tr>\n  <tr><td>아래 ‘배속’ 버튼</td><td>글과 그림이 나타나는 움직임을 1~2배로 (다음 장부터, 모든 수업에 기억)</td></tr>\n  <tr><td><kbd>L</kbd></td><td>레이저 포인터 켜기·끄기 (누른 채 움직이면 선, 떼면 사라짐)</td></tr>\n  <tr><td><kbd>Z</kbd></td><td>돋보기 켜기·끄기 (마우스를 따라 1.7배, 누르고 있으면 2.4배)</td></tr>\n  <tr><td>두 손가락 벌리기<br>트랙패드 핀치 · Ctrl+휠</td><td>부분 확대 (확대 중 끌어서 옮기기 · 두 번 톡이나 Esc로 원래대로)</td></tr>\n  <tr><td><kbd>Esc</kbd></td><td>덮개 닫기</td></tr></table></div></div>\n<div id=\"blank\"></div>\n\n");
/* ═══════════════════════════════════════════════════════════════
   엔진: 1920×1080 무대 · 장면(enter + 클릭 단계 go) · 선언형 등장 · 복원 후 순간 재생
   ═══════════════════════════════════════════════════════════════ */
(function(){
'use strict';
const SW=1920,SH=1080;
const Q=new URLSearchParams(location.search);
const ENG_DIR=((document.currentScript&&document.currentScript.src)||'').replace(/[^\/]*$/,'');   // 이 엔진 파일이 있는 폴더 주소(인쇄용 QR 생성 코드를 불러올 때만 씀)
const STILL=Q.get('still')==='1', STUDENT=Q.get('s')==='1';
/* 움직임 배속(2026-12-30 교사 요청): 클릭·등장 움직임(data-in·data-step, c.a·c.tween·c.count·c.wait, 장 안의 CSS transition)만 1~2배로 빠르게. 계속 도는 것(c.loop의 t, 무한 반복)은 그대로.
   고른 값(SPEED)은 이 브라우저에 기억해 모든 수업에 쓰고(주소 ?speed= 가 있으면 그것이 먼저), 다음 장에 들어갈 때부터 적용한다(장 중간에는 그대로).
   장면 코드는 지금 단계의 배속을 c.speed(장 밖의 함수는 Deck.speed)로 읽는다. 화면에 시간 배율을 적은 단계는 장면에 real:true(장 전체)나 real:[단계,…]를 주면 늘 1배 */
const SPEEDS=[1,1.1,1.2,1.3,1.5,1.75,2],SPK='deck-speed';
let SPEED=1;
if(!STILL&&Q.get('thumb')!=='1'){let v=Q.get('speed');if(v==null)try{v=localStorage.getItem(SPK);}catch(e){}SPEED=Math.min(2,Math.max(1,+v||1));}
const rootEl=document.documentElement;
if(STILL)rootEl.classList.add('still');
/* 값 조절 막대 = 스크러버 — 2026-11-17 교사 질문('해 보기 장의 수치 조절에 Scrubber를 쓰면 보기 좋지 않을까?')으로 ?alt=scrub 시안을 만든 뒤,
   같은 날 교사 결정('수치를 조절하는 바는 새로운 것을 쓰자고 정한게 있지 않나?')으로 기본으로 켬. 주소에 ?scrub=0이면 예전 막대(비교용).
   SmoothUI 'Scrubber'를 바꿔 씀: 막대 전체가 손잡이(어디를 눌러도·끌어도 그 값), 이름은 왼쪽·값은 오른쪽에 막대 안에, 눈금, 채워진 부분,
   가는 세로 손잡이(평소 흐리고 작게 → 마우스를 올리거나 끌면 진하게, 0.25초 살짝 튀는 스프링). 원래 막대(input)는 그대로 두고 투명하게 위에 덮어
   장면 코드·프로젝터 창 맞추기는 그대로 동작. 꾸밈 요소는 label 맨 뒤에 붙여 다른 요소의 순서(프로젝터 창이 쓰는 경로)를 바꾸지 않음 */
const SCRUB=Q.get('scrub')!=='0';
if(SCRUB)rootEl.classList.add('scrub');
function scrubUp(sec){
  sec.querySelectorAll('.ia-panel label').forEach(lb=>{
    const inp=lb.querySelector('input[type=range]');if(!inp||inp.hidden||lb.classList.contains('scrub'))return;
    const w=lb.offsetWidth;lb.classList.add('scrub');lb.style.width=w+'px';   // 원래 차지하던 폭 그대로(줄 배치가 바뀌지 않게)
    const mn=+inp.min||0,mx=+(inp.max||100),stp=+inp.step||1,n=Math.round((mx-mn)/stp);
    const fl=document.createElement('i');fl.className='sc-fill';
    const tk=document.createElement('i');tk.className='sc-tk';
    const cnt=n>=2&&n<=12?n-1:9;   // 칸이 적으면 칸마다, 많으면 9개
    for(let j=1;j<=cnt;j++){const b=document.createElement('b');b.style.left=(j/(cnt+1)*100).toFixed(3)+'%';tk.appendChild(b);}
    const th=document.createElement('i');th.className='sc-th';
    lb.append(fl,tk,th);
    const upd=()=>{const v=+inp.value;lb.style.setProperty('--p',(mx>mn?(v-mn)/(mx-mn)*100:0).toFixed(3)+'%');};
    const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');   // 장면 코드가 값을 바로 넣어도(초기화 단추 등) 따라가게
    Object.defineProperty(inp,'value',{configurable:true,get(){return d.get.call(this);},set(v){d.set.call(this,v);upd();}});
    inp.addEventListener('input',upd);inp.addEventListener('change',upd);
    inp.addEventListener('pointerdown',()=>{lb.classList.add('drag');const f=()=>{lb.classList.remove('drag');removeEventListener('pointerup',f,true);removeEventListener('pointercancel',f,true);};addEventListener('pointerup',f,true);addEventListener('pointercancel',f,true);});
    upd();
  });
}
if(STUDENT)rootEl.classList.add('student');
if(Q.get('ans')==='0')rootEl.classList.add('noans');
if(Q.get('print')==='1')rootEl.classList.add('print');
const ROLE=Q.get('screen')==='1'?'screen':(Q.get('thumb')==='1'?'thumb':'main'),THUMB=ROLE==='thumb';   // screen = 프로젝터 창, thumb = 발표자 보기의 미리보기
if(ROLE!=='main')rootEl.classList.add(ROLE);
/* 그림 나눠 받기(2026-12-28 교사 요청 '첫 로딩이 느리다'): 브라우저는 수업 파일을 읽는 동안 모든 장의 그림을 한꺼번에 받기 시작한다.
   엔진이 읽히자마자 장 속 그림의 주소를 data-pk-… 칸으로 옮겨 받기를 멈추고(pkHold), 지금 장의 그림부터 받은 뒤 다음 장, 그다음 장… 순서로
   한 번에 PK_MAX개씩 끝까지 미리 받는다(pkRun). 다 받은 그림은 제자리로 돌려놓으므로(pkBack) 결국 예전과 같은 상태가 된다.
   장 원본(__pristine)에는 늘 원래 주소가 들어 있어 뒤로 가기·&k= 이동·장면 코드는 그대로. 목차를 열면 남은 그림을 모두 돌려놓는다.
   정지 화면·인쇄(?still=1·?print=1)는 그림이 빠지면 안 되므로 예전처럼 한꺼번에 받는다. 파일 안에 든 그림(data:)과 loading="lazy"는 건드리지 않음 */
const PK_ON=THUMB||!(STILL||rootEl.classList.contains('print')),PK_MAX=4,PK={run:new Map(),done:new Set()};   // run: 받는 중(주소 → Image) · done: 받은(또는 실패한) 주소
function pkHold(){
  if(!PK_ON)return;
  document.querySelectorAll('#stage>.slide img[src]:not([loading="lazy"]),#stage>.slide image[href]').forEach(e=>{
    const a=e.localName==='img'?'src':'href',v=e.getAttribute(a);
    if(!v||/^(data|blob):|^#/.test(v)||(a==='src'&&e.complete&&e.naturalWidth))return;
    e.setAttribute('data-pk-'+a,v);e.removeAttribute(a);
  });
}
const pkUrl=e=>e.getAttribute('data-pk-src')||e.getAttribute('data-pk-href');
const pkHeld=el=>Array.from(el.querySelectorAll('[data-pk-src],[data-pk-href]'));
function pkBack(e){['src','href'].forEach(a=>{const v=e.getAttribute('data-pk-'+a);if(v!=null){e.removeAttribute('data-pk-'+a);e.setAttribute(a,v);}});}
function pkRun(){   // 지금 장 → 뒤 장들 → 앞 장들(가까운 것부터)
  if(!PK_ON||Deck.i<0)return;
  const n=Deck.list.length,i=Deck.i,go=u=>{
    const im=new Image(),end=()=>{PK.run.delete(u);PK.done.add(u);pkHeld(stage).forEach(e=>{if(pkUrl(e)===u)pkBack(e);});pkRun();};
    PK.run.set(u,im);im.onload=im.onerror=end;im.src=u;
  };
  const cur=Deck.list[i].__pics;cur.forEach(u=>{if(!PK.done.has(u)&&!PK.run.has(u))go(u);});
  if(cur.some(u=>PK.run.has(u)))return;   // 지금 장의 그림을 다 받기 전에는 다른 장의 것을 새로 받지 않음
  for(let d=1;d<n;d++)for(const u of Deck.list[d<n-i?i+d:n-1-d].__pics){if(PK.run.size>=PK_MAX)return;if(!PK.done.has(u)&&!PK.run.has(u))go(u);}
}
pkHold();
let REMOTE=false,QUIET=0,PV=false;   // REMOTE: 다른 창의 명령을 따라 하는 중(다시 보내지 않음) · QUIET: 보내지 않는 내부 동작 · PV: 발표자 보기
const LINK={on:false,id:Math.random().toString(36).slice(2,10),n:0,last:{},peers:{},ch:null,ls:true,at:0,was:false,key:'deck-link:'+location.pathname};

const EASE={out:'cubic-bezier(.2,.8,.2,1)',inOut:'cubic-bezier(.65,0,.35,1)',in:'cubic-bezier(.55,0,.75,.1)',spring:'cubic-bezier(.34,1.56,.64,1)',linear:'linear'};
const JE={linear:t=>t,out:t=>1-Math.pow(1-t,3),inOut:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,in:t=>t*t*t,quad:t=>t*t};
const FX={
  rise:{k:[{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0px)'}],dur:800},
  fade:{k:[{opacity:0},{opacity:1}],dur:600},
  scale:{k:[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],dur:800},
  pop:{k:[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],dur:700,ease:'spring'},
  left:{k:[{opacity:0,transform:'translateX(-64px)'},{opacity:1,transform:'translateX(0px)'}],dur:800},
  up:{k:[{opacity:0,transform:'translateY(72px)'},{opacity:1,transform:'translateY(0px)'}],dur:900},
  draw:{k:[{opacity:1,strokeDashoffset:1},{opacity:1,strokeDashoffset:0}],dur:1100,ease:'inOut'},
  wipe:{k:[{opacity:1,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0% 0 0)'}],dur:900,ease:'inOut'}
};
const GEOM='path,line,polyline,polygon,circle,ellipse,rect';
const STUB={finished:Promise.resolve(),cancel(){},finish(){}};
const NS='http://www.w3.org/2000/svg';
const U={el(tag,attrs={},parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}};

/* 일시정지(P, HUD 버튼): 루프·tween·wait는 PAUSED를 보고 시간을 멈추고, WAAPI 애니메이션은 pause/play.
   다음(→·클릭)을 누르면 이어서 재생하고, 장·단계가 바뀌면 자동으로 풀린다 */
let PAUSED=false,pausedAnims=[];
function setPause(v){
  if(v===PAUSED)return;PAUSED=v;
  if(v){
    pausedAnims=document.getAnimations().filter(a=>{
      if(a.playState!=='running')return false;
      const t=a.effect&&a.effect.target;return !(t&&t.closest&&t.closest('#hud,#notes,#kwbar,#ovl'));
    });
    pausedAnims.forEach(a=>{try{a.pause();}catch(e){}});
  }else{pausedAnims.forEach(a=>{try{a.play();}catch(e){}});pausedAnims=[];}
  rootEl.classList.toggle('paused',v);
  const b=document.getElementById('b-pause');if(b){b.classList.toggle('on',v);b.setAttribute('aria-label',v?'이어서 재생 (P)':'애니메이션 일시정지 (P)');}
  lkTx({t:'pause',v});pvSync();
}

/* 장면 도구 상자: 장면을 떠나면 dispose 로 타이머·루프·애니메이션이 한꺼번에 정리된다 */
class Ctx{
  constructor(root,speed){this.root=root;this.speed0=this.speed=speed||1;this.instant=false;this.alive=true;this._anims=[];this._loops=[];this._timers=[];this._waits=[];this._tweens=[];}
  $(s){return this.root.querySelector(s);}
  $$(s){return Array.from(this.root.querySelectorAll(s));}
  _els(x){if(typeof x==='string')return this.$$(x);if(!x)return [];if(x instanceof Element)return [x];return Array.from(x);}
  a(el,kf,o={}){
    if(typeof el==='string')el=this.$(el);
    if(!el||!this.alive)return STUB;
    const inst=this.instant&&o.iter!==Infinity,sp=o.iter===Infinity?1:this.speed;
    const an=el.animate(kf,{duration:inst?0:(o.dur??700)/sp,delay:inst?0:(o.delay??0)/sp,easing:EASE[o.ease]||o.ease||EASE.out,fill:o.fill||'both',iterations:o.iter??1,direction:o.dir||'normal'});
    if(inst){try{an.finish();}catch(e){}}
    this._anims.push(an);return an;
  }
  reveal(el,fx='rise',o={}){
    let last=STUB;
    this._els(el).forEach((e,i)=>{
      const P=FX[fx]||FX.rise;
      const d=Object.assign({dur:P.dur,ease:P.ease||'out'},o);
      if(o.stagger)d.delay=(o.delay||0)+i*o.stagger;
      if(fx==='draw'){
        const geo=(e.matches&&e.matches(GEOM))?[e]:Array.from(e.querySelectorAll(GEOM));
        geo.forEach(g=>{g.setAttribute('pathLength','1');g.style.strokeDasharray='1 1';last=this.a(g,P.k,d);});
      }else last=this.a(e,P.k,d);
    });
    return last;
  }
  wait(ms){
    if(this.instant||!this.alive)return Promise.resolve();
    return this.tween(ms,()=>{},{noInit:true,ease:'linear'});   // 일시정지 중에는 기다리는 시간도 멈춘다
  }
  tween(dur,fn,o={}){
    const ease=typeof o.ease==='function'?o.ease:(JE[o.ease]||JE.out);
    if(this.instant||!this.alive){if(this.alive)fn(1,1);return Promise.resolve();}
    return new Promise(res=>{
      let start=null,done=false,id=0;const tw={};
      const rm=()=>{const i=this._tweens.indexOf(tw);if(i>=0)this._tweens.splice(i,1);};
      tw.finish=()=>{if(done)return;done=true;cancelAnimationFrame(id);rm();try{fn(1,1);}catch(e){console.error(e);}res();};
      tw.kill=()=>{if(done)return;done=true;cancelAnimationFrame(id);rm();res();};
      this._tweens.push(tw);
      if(!o.noInit){try{fn(0,0);}catch(e){console.error(e);}}
      const delay=(o.delay||0)/this.speed,len=dur/this.speed;let last=null;
      const tick=now=>{
        if(done)return;
        if(PAUSED){if(start!==null&&last!==null)start+=now-last;last=now;id=requestAnimationFrame(tick);return;}   // 멈춘 시간만큼 뒤로 민다
        last=now;
        if(start===null)start=now+delay;
        const t=(now-start)/len;
        if(t<0){id=requestAnimationFrame(tick);return;}
        if(t>=1){tw.finish();return;}
        try{fn(ease(t),t);}catch(e){console.error(e);tw.kill();return;}
        id=requestAnimationFrame(tick);
      };
      id=requestAnimationFrame(tick);
    });
  }
  count(el,from,to,o={}){
    if(typeof el==='string')el=this.$(el);
    if(!el)return Promise.resolve();
    const fmt=o.fmt||(v=>String(Math.round(v)));
    return this.tween(o.dur??1000,p=>{el.textContent=fmt(from+(to-from)*p);},{ease:o.ease||'out',delay:o.delay});
  }
  loop(fn){
    const L={on:true,t:0,last:null,id:0};
    const tick=now=>{
      if(!L.on||!this.alive)return;
      if(PAUSED){L.last=now;L.id=requestAnimationFrame(tick);return;}
      const dt=L.last===null?0:Math.min(.05,(now-L.last)/1000);L.last=now;L.t+=dt;
      try{fn(L.t,dt);}catch(e){console.error(e);L.on=false;return;}
      L.id=requestAnimationFrame(tick);
    };
    L.stop=()=>{L.on=false;cancelAnimationFrame(L.id);};
    L.id=requestAnimationFrame(tick);this._loops.push(L);return L;
  }
  isBusy(){
    if(this._waits.length||this._tweens.length)return true;
    return this._anims.some(a=>{try{if(a.playState!=='running')return false;return a.effect.getComputedTiming().iterations!==Infinity;}catch(e){return false;}});
  }
  hurry(){
    this.instant=true;
    this._anims.forEach(a=>{try{if(a.effect.getComputedTiming().iterations!==Infinity&&a.playState==='running')a.finish();}catch(e){}});
    this._tweens.slice().forEach(t=>t.finish());
    this._waits.splice(0).forEach(w=>{clearTimeout(w.t);w.res();});
  }
  dispose(){
    this.alive=false;
    this._loops.forEach(l=>l.stop());
    this._timers.forEach(id=>clearTimeout(id));
    this._tweens.slice().forEach(t=>t.kill());
    this._waits.splice(0).forEach(w=>{clearTimeout(w.t);w.res();});
  }
}

const scenes={};
const Deck={scene(id,def){scenes[id]=def;},list:[],i:-1,k:0,ctx:null,token:0,U,STILL,get speed(){return this.ctx?this.ctx.speed:SPEED;}};
window.Deck=Deck;

let stage,viewport,hud,progI,dotsEl,countEl,notesEl,notesT,notesP,ovl,helpEl,blankEl,kwbar,hudTimer;

function stepsOf(sec){
  if(sec.__steps!=null)return sec.__steps;
  let m=+((scenes[sec.id]||{}).steps||0);
  const tmp=document.createElement('div');tmp.innerHTML=sec.__pristine;
  tmp.querySelectorAll('[data-step]').forEach(e=>{m=Math.max(m,+e.getAttribute('data-step')||0);});
  return (sec.__steps=m);
}
const safe=async(fn,c)=>{try{await fn();}catch(e){if(c&&c.alive)console.error('[scene '+c.root.id+']',e);}};

function runDecl(c,k){
  const r=(scenes[c.root.id]||{}).real;c.speed=r===true||(r&&r.includes(k))?1:c.speed0;   // 이 단계의 배속(시간 배율을 적은 단계는 1)
  if(k===0){
    c.$$('[data-in]').forEach(el=>{
      const v=el.getAttribute('data-in');
      const delay=+(el.dataset.delay||(v&&!isNaN(+v)?v:0));
      c.reveal(el,el.dataset.fx||'rise',{delay,dur:el.dataset.dur?+el.dataset.dur:undefined});
    });
  }else{
    c.$$('[data-step="'+k+'"]').forEach(el=>{
      c.reveal(el,el.dataset.fx||'rise',{delay:+(el.dataset.delay||0),dur:el.dataset.dur?+el.dataset.dur:undefined});
    });
  }
}

async function show(i,k=0,o={}){
  const n=Deck.list.length;if(!n)return;
  QUIET++;try{if(ZM)zoomClose(true);if(i!==Deck.i)zvReset();if(PAUSED)setPause(false);}finally{QUIET--;}   // 다른 창도 show에서 같은 일을 하므로 따로 보내지 않음
  i=Math.max(0,Math.min(n-1,i));
  const to=Deck.list[i],from=Deck.i>=0?Deck.list[Deck.i]:null;
  k=Math.max(0,Math.min(stepsOf(to),k));
  lkTx({t:'show',i,k,o:{instant:!!o.instant,noFade:!!o.noFade}});
  const instant=!!o.instant||STILL, fade=!instant&&!o.noFade;   // noFade: 목차에서 확대해 들어갈 때(장면 등장은 그대로)
  const speed=from===to?Deck.ctx.speed0:SPEED;   // 바꾼 배속은 다른 장에 들어갈 때부터
  if(Deck.ctx){Deck.ctx.hurry();Deck.ctx.dispose();}
  const token=++Deck.token;
  if(from&&from!==to){
    from.classList.remove('is-on');
    if(!fade)from.classList.remove('is-out');
    else{
      from.classList.add('is-out');
      const an=from.animate([{opacity:1},{opacity:0}],{duration:450,easing:'ease'});
      from.__fade=an;an.onfinish=()=>{from.classList.remove('is-out');};
    }
  }
  if(to.__fade){try{to.__fade.cancel();}catch(e){}to.__fade=null;}
  to.innerHTML=to.__pristine;
  to.classList.remove('is-out');to.classList.add('is-on');
  if(from!==to&&fade)to.__fade=to.animate([{opacity:0},{opacity:1}],{duration:450,easing:'ease'});
  const c=new Ctx(to,speed);Deck.ctx=c;Deck.i=i;Deck.k=k;
  document.body.classList.toggle('on-light',/light|parchment/.test(to.dataset.tile));
  updateChrome();
  pkRun();
  const def=scenes[to.id]||{};
  c.instant=instant||k>0;
  await safe(async()=>{runDecl(c,0);if(def.enter)await def.enter(c);},c);
  if(SCRUB)scrubUp(to);
  for(let j=1;j<=k;j++){
    if(token!==Deck.token)return;
    await safe(async()=>{runDecl(c,j);if(def.go)await def.go(c,j);},c);
  }
  if(token!==Deck.token)return;
  c.instant=instant;
  if(THUMB)setTimeout(()=>{if(token===Deck.token)setPause(true);},250);   // 미리보기는 다 그린 뒤 멈춤(움직이는 장면도 힘을 쓰지 않게)
}
function stepTo(k){
  const c=Deck.ctx,sec=Deck.list[Deck.i],def=scenes[sec.id]||{};
  QUIET++;try{if(PAUSED)setPause(false);}finally{QUIET--;}
  lkTx({t:'step',i:Deck.i,k});
  c.instant=false;Deck.k=k;updateChrome();
  safe(async()=>{runDecl(c,k);if(def.go)await def.go(c,k);},c);
}
function next(){
  if(OV)return;
  if(PAUSED){setPause(false);return;}   // 멈춘 상태에서 다음(→·클릭) = 이어서 재생
  const c=Deck.ctx;
  if(c&&c.isBusy()){c.hurry();lkTx({t:'hurry'});return;}
  const sec=Deck.list[Deck.i];
  if(Deck.k<stepsOf(sec))stepTo(Deck.k+1);
  else if(Deck.i<Deck.list.length-1)show(Deck.i+1,0);
}
function prev(){
  if(OV)return;
  if(Deck.k>0)show(Deck.i,Deck.k-1,{instant:true});
  else if(Deck.i>0){const p=Deck.list[Deck.i-1];show(Deck.i-1,stepsOf(p),{instant:true});}
}
/* 장 단위 넘기기(2026-10-29 교사 요청): 아래 메뉴 ◀ ▶ 버튼과 휠은 단계를 건너뛰고 장을 넘긴다(화면 누르기·방향키는 단계씩).
   다음 장은 처음부터, 이전 장은 다 나온 상태로(← 키로 앞 장에 갈 때와 같음) */
function nextPage(){if(OV)return;if(Deck.i<Deck.list.length-1)show(Deck.i+1,0);}
function prevPage(){if(OV)return;if(Deck.i>0){const p=Deck.list[Deck.i-1];show(Deck.i-1,stepsOf(p),{instant:true});}else if(Deck.k>0)show(0,0,{instant:true});}
/* 휠: 아래로 굴리면 다음 장, 위로 굴리면 이전 장. 트랙패드처럼 휠 신호가 길게 이어져도 한 번만 넘기고, 휠이 0.25초 멈춘 뒤에 다시 받는다.
   노트·책갈피 창처럼 스스로 스크롤되는 곳 위, 도움말·화면 끄기 중에는 넘기지 않음. 옆으로 미는 휠은 무시 */
const WH={sum:0,lock:false,t:0};
function whScrolls(el,dy){for(let n=el;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n).overflowY;if((s==='auto'||s==='scroll')&&n.scrollHeight>n.clientHeight+1&&(dy>0?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>0))return true;}return false;}
function whNav(e){
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  if((e.target.closest&&e.target.closest('#markbox,#resume,#spbox,#help,#notes'))||helpEl.classList.contains('show')||blankEl.className||whScrolls(e.target,e.deltaY))return;
  e.preventDefault();
  clearTimeout(WH.t);WH.t=setTimeout(()=>{WH.lock=false;WH.sum=0;},250);
  if(WH.lock)return;
  WH.sum+=e.deltaY*(e.deltaMode?40:1);
  if(Math.abs(WH.sum)<30)return;
  WH.lock=true;if(WH.sum>0)nextPage();else prevPage();
}

/* 크롬(컨트롤) */
function updateChrome(){
  if(LZ.cv)lzClear();   // 장·단계가 바뀌면 레이저로 그린 선을 지운다
  const n=Deck.list.length,i=Deck.i,sec=Deck.list[i];
  countEl.textContent=(i+1)+' / '+n;
  progI.style.width=((i+1)/n*100)+'%';
  const st=stepsOf(sec);
  dotsEl.innerHTML='<span class="pg">'+(i+1)+'<small> / '+n+'</small></span>';   // 쪽 번호(늘 보임) + 이 장의 단계 점
  for(let j=0;j<st;j++){const d=document.createElement('i');if(j<Deck.k)d.className='on';dotsEl.appendChild(d);}
  turtle();
  notesT.textContent=(i+1)+'. '+(sec.dataset.title||'');
  notesP.textContent=sec.dataset.notes||'(이 장면에는 노트가 없어요)';
  syncKw();
  try{history.replaceState(null,'','#'+(i+1));}catch(e){}
  const mb=document.getElementById('b-mark');if(mb)mb.classList.toggle('on',readMarks().some(p=>p.i===i));   // 이 장에 책갈피가 있으면 노란 버튼
  pvSync();
}
/* 책갈피(여러 개): 반마다 이름을 붙여 지금 장·단계를 저장해 두고, 목록에서 눌러 이동한다(직접 누를 때만 저장).
   이 브라우저(localStorage)에만 저장되므로 기기·브라우저가 다르면 따로 저장된다. 다음에 열 때 이어 보기를 제안 */
const MARK_KEY='deck-marks:'+location.pathname,MARK_OLD='deck-mark:'+location.pathname;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function readMarks(){   // 최근에 저장한 것이 위로
  let a=[];
  try{a=JSON.parse(localStorage.getItem(MARK_KEY)||'[]');if(!Array.isArray(a))a=[];}catch(e){a=[];}
  try{const o=JSON.parse(localStorage.getItem(MARK_OLD)||'null');   // 예전 형식(책갈피 하나·메모)이 남아 있으면 목록으로 옮긴다
    if(o&&o.i>=0){a.push({name:o.memo||'책갈피',i:o.i,k:o.k||0,t:o.t||Date.now()});localStorage.setItem(MARK_KEY,JSON.stringify(a));localStorage.removeItem(MARK_OLD);}}catch(e){}
  return a.filter(p=>p&&p.i>=0&&p.i<Deck.list.length).sort((x,y)=>(y.t||0)-(x.t||0));
}
function writeMarks(a){try{a.length?localStorage.setItem(MARK_KEY,JSON.stringify(a)):localStorage.removeItem(MARK_KEY);}catch(e){}updateChrome();}
const fmtWhen=t=>{const d=new Date(t);return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
const slideName=i=>(i+1)+'번 ‘'+(Deck.list[i].dataset.title||'')+'’';
const posName=p=>slideName(p.i)+(p.k?' · '+p.k+'단계':'');
function popup(id,html){  // 화면 위쪽 작은 창; 바깥을 누르거나 Esc로 닫힌다
  document.querySelectorAll('#resume,#markbox,#spbox').forEach(e=>e.remove());
  const box=document.createElement('div');box.id=id;box.innerHTML=html;document.body.appendChild(box);
  const outside=e=>{if(!box.contains(e.target))close();};
  const key=e=>{if(e.key==='Escape'||!box.contains(e.target))close();};
  function close(){box.remove();removeEventListener('pointerdown',outside,true);removeEventListener('keydown',key,true);}
  addEventListener('pointerdown',outside,true);addEventListener('keydown',key,true);
  return {box,close};
}
function openMark(){
  const {box,close}=popup('markbox','<div class="t"><b>책갈피</b><span>이 브라우저에만 저장됩니다</span></div>'+
    '<div class="add"><input maxlength="40" placeholder="이름 (예: 1-3반)"><button class="go">지금 위치 저장</button></div>'+
    '<div class="now">지금 위치: '+esc(posName({i:Deck.i,k:Deck.k}))+' · 같은 이름으로 저장하면 그 책갈피를 바꿉니다</div><ul></ul>'+
    '<div class="foot"><button class="no">닫기</button></div>');
  const inp=box.querySelector('input'),ul=box.querySelector('ul');
  const render=()=>{
    const a=readMarks();
    ul.innerHTML=a.length?a.map((p,n)=>'<li data-n="'+n+'"><button class="jump'+(p.i===Deck.i&&(p.k||0)===Deck.k?' here':'')+'"><b>'+esc(p.name||'책갈피')+'</b><span>'+esc(posName(p))+'</span><small>'+fmtWhen(p.t)+'에 저장</small></button>'+
      '<button class="upd" title="이 책갈피를 지금 위치로 바꾸기">여기로</button><button class="x" title="지우기">✕</button></li>').join('')
      :'<li class="empty">저장된 책갈피가 없습니다.<br>반 이름을 쓰고 ‘지금 위치 저장’을 누르세요.</li>';
    ul.querySelectorAll('li[data-n]').forEach(li=>{
      const n=+li.dataset.n,p=a[n],save=()=>{writeMarks(a);render();};
      li.querySelector('.jump').onclick=()=>{close();show(p.i,p.k||0,{instant:true});};
      li.querySelector('.upd').onclick=()=>{p.i=Deck.i;p.k=Deck.k;p.t=Date.now();save();};
      const x=li.querySelector('.x');x.onclick=()=>{if(!x.classList.contains('sure')){x.classList.add('sure');x.textContent='지우기';return;}a.splice(n,1);save();};   // 두 번 눌러야 지운다
    });
  };
  const add=()=>{
    const a=readMarks(),name=inp.value.trim()||('책갈피 '+(a.length+1)),p={name,i:Deck.i,k:Deck.k,t:Date.now()},same=a.find(q=>q.name===name);
    if(same)Object.assign(same,p);else a.push(p);
    writeMarks(a);inp.value='';render();
  };
  box.querySelector('.go').onclick=add;
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add();}});
  box.querySelector('.no').onclick=close;
  render();setTimeout(()=>inp.focus(),0);
}
function offerResume(a){
  const p=a[0];
  const {box,close}=popup('resume','<span>책갈피 '+a.length+'개 · 최근: <b>'+esc(p.name||'책갈피')+'</b> '+esc(posName(p))+'<small>'+fmtWhen(p.t)+'에 저장</small></span>'+
    '<button class="go">이어서 보기</button><button class="ls">목록</button><button class="no">닫기</button>');
  box.querySelector('.go').onclick=()=>{close();show(p.i,p.k||0,{instant:true});};
  box.querySelector('.ls').onclick=()=>{close();openMark();};
  box.querySelector('.no').onclick=close;
}
/* 배속 고르기: 아래 도구 줄·발표자 보기의 배속 단추를 누르면 단추 옆에 목록이 뜬다(수업 중 실수로 바뀌지 않게 한 번 더 골라야 바뀜) */
function setSpeed(v){
  SPEED=v;try{if(v===1)localStorage.removeItem(SPK);else localStorage.setItem(SPK,v);}catch(e){}
  if(Q.has('speed')){Q.delete('speed');try{history.replaceState(null,'',location.pathname+(Q.toString()?'?'+Q:'')+location.hash);}catch(e){}}   // 주소에 적힌 값보다 방금 고른 값이 먼저
  lkTx({t:'speed',v});spShow();
}
function spShow(){const b=document.getElementById('b-speed');b.firstElementChild.textContent=SPEED;b.classList.toggle('on',SPEED!==1);pvSync();}
/* 그림 화질을 낮춘 동안의 표시(2026-12-31): 그림 도구(gl · three · flow · sea · cloud · crystal-kit)는 심하게 끊길 때만(평균 45 ms를 넘는 일이 3초) 화질을 낮추고
   괜찮아지면 되돌린다. 그릴 때마다 DeckQ.see(이름, 낮춘 단계)로 알려 주고, 낮춘 동안 쪽 번호 옆(발표자 보기에서는 위 도구 줄)에 노란 거북이가 뜬다.
   프로젝터 창에는 띄우지 않고 발표자 창에 알린다 */
let TURTLE=null,scrSlow=false,sentSlow=false;
window.DeckQ={seen:{},see(n,lv){this.seen[n]=[lv,performance.now()];}};
function turtle(){
  if(!dotsEl)return;const now=performance.now();let on=Object.values(DeckQ.seen).some(s=>s[0]>0&&(PAUSED||now-s[1]<1500));
  if(ROLE==='screen'){if(on!==sentSlow&&lkLinked()){sentSlow=on;Deck.link.send('slowq',on);}return;}
  if(scrSlow&&lkLinked())on=true;
  if(!on){if(TURTLE)TURTLE.remove();return;}
  if(!TURTLE){TURTLE=document.createElement('span');TURTLE.setAttribute('role','img');TURTLE.className='slowq';TURTLE.title='화면이 끊겨서 그림 화질을 낮췄습니다. 괜찮아지면 저절로 돌아옵니다';TURTLE.setAttribute('aria-label',TURTLE.title);
    TURTLE.innerHTML='<svg viewBox="0 0 34 22"><g fill="#B98900"><ellipse cx="9.5" cy="18.6" rx="3" ry="2.6"/><ellipse cx="21.5" cy="18.6" rx="3" ry="2.6"/><path d="M4.5 16.5L1 18.6 5 18.6z"/></g><path d="M24 15.5c1.4-.4 1.8-2.6 2.4-4.6.7-2.2 6.4-2 6.4 1.4 0 2.6-2.6 3.4-4.4 4.2-1.4.7-2.6 1-4.4 1z" fill="#FFE27A"/><circle cx="30.2" cy="11.8" r="1" fill="#3a2c00"/><path d="M3.6 16.8C3.6 8.6 8.6 3 15.2 3s11.4 5.6 11.4 13.8z" fill="#FFC400"/><path d="M11.2 7.2h7.6l2.6 4.6-2.6 4.8h-7.6l-2.6-4.8z" fill="none" stroke="#B98900" stroke-width="1.6" stroke-linejoin="round"/></svg>';}
  const at=PV&&pvEl?pvEl.querySelector('.pv-link'):dotsEl;if(TURTLE.parentNode!==at)at.appendChild(TURTLE);
}
function openSpeed(a){
  const {box,close}=popup('spbox','<div class="t">움직임 빠르기</div>'+SPEEDS.map(v=>'<button data-v="'+v+'"'+(v===SPEED?' class="cur"':'')+'>'+v+'배'+(v===1?'<span>원래 빠르기</span>':'')+'</button>').join('')+'<div class="f">다음 장부터 적용되고,<br>모든 수업에 기억됩니다</div>');
  const r=a.getBoundingClientRect();box.style.left=Math.max(12,Math.min(innerWidth-box.offsetWidth-12,r.left+r.width/2-box.offsetWidth/2))+'px';
  if(r.top>innerHeight/2)box.style.bottom=(innerHeight-r.top+10)+'px';else box.style.top=(r.bottom+8)+'px';
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(b){close();setSpeed(+b.dataset.v);}});
}
function buildKw(){
  const K=window.KW;if(!K)return;
  kwbar=document.createElement('div');kwbar.id='kwbar';stage.appendChild(kwbar);
  K.items.forEach((name,idx)=>{
    const b=document.createElement('button');b.className='kw';
    const bb=document.createElement('b');bb.textContent=idx+1;
    const sp=document.createElement('span');sp.textContent=name;
    b.appendChild(bb);b.appendChild(sp);
    b.onclick=e=>{e.stopPropagation();const first=K.at.indexOf(idx);if(first>=0)show(first,0);};
    kwbar.appendChild(b);
  });
}
function syncKw(){
  const K=window.KW;if(!K||!kwbar)return;
  const cur=K.at[Deck.i]!=null?K.at[Deck.i]:-1;
  kwbar.classList.toggle('show',cur>=0);
  Array.from(kwbar.children).forEach((b,idx)=>{b.classList.toggle('cur',idx===cur);b.classList.toggle('done',idx<cur);});
}
function closeOverlays(){helpEl.classList.remove('show');}

/* 그림 크게 보기(2026-10-26 교사 요청): 장 안의 .pic 그림을 누르면 그 자리에서 무대 가운데로 커지며 떠오름(Push-in).
   다시 누르거나 아무 키나 누르면 제자리로 돌아가며 닫힘. 여는 동안 장·단계는 넘어가지 않음. 정지 화면·인쇄에서는 쓰지 않음 */
let ZM=null;
const zoomEl=document.createElement('div');zoomEl.id='zoom';   // 무대에는 처음 열 때 붙임(stage는 Deck.start에서 정해짐)
function zoomRect(el){const sr=stage.getBoundingClientRect(),sc=sr.width/SW,r=el.getBoundingClientRect();return {x:(r.left-sr.left)/sc,y:(r.top-sr.top)/sc,w:r.width/sc,h:r.height/sc};}
function zoomOpen(fig){
  const img=fig.querySelector('img');if(!img||ZM)return;
  const a=zoomRect(fig),nw=img.naturalWidth||a.w,nh=img.naturalHeight||a.h,k=Math.min(1760/nw,960/nh);
  const b={w:nw*k,h:nh*k};b.x=(SW-b.w)/2;b.y=(SH-b.h)/2;
  const z=document.createElement('img');z.src=img.currentSrc||img.src;z.alt=img.alt||'';
  Object.assign(z.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
  if(zoomEl.parentNode!==stage)stage.appendChild(zoomEl);
  zoomEl.innerHTML='';zoomEl.appendChild(z);zoomEl.classList.add('on');
  const from='translate('+(a.x-b.x)+'px,'+(a.y-b.y)+'px) scale('+(a.w/b.w)+','+(a.h/b.h)+')';
  ZM={fig,from,z};
  requestAnimationFrame(()=>zoomEl.classList.add('show'));
  z.animate([{transform:from},{transform:'none'}],{duration:420,easing:EASE.out});
  lkTx({t:'pic',i:Deck.i,n:Array.from(Deck.list[Deck.i].querySelectorAll('.pic')).indexOf(fig)});
}
function zoomClose(now){
  if(!ZM)return;const {from,z}=ZM;ZM=null;lkTx({t:'picx',now:!!now});
  const done=()=>{zoomEl.classList.remove('on','show');zoomEl.innerHTML='';};
  if(now){done();return;}
  zoomEl.classList.remove('show');
  z.animate([{transform:'none'},{transform:from}],{duration:300,easing:EASE.inOut,fill:'forwards'}).onfinish=done;
}

/* ═══ 목차(O) — 흐름 지도 ═══ 2026-12-30 교사 결정(시안 네 가지 가운데 4번, 시안은 보관함/목차_시안): 키워드 → 묶음 → 장이 가지처럼 이어지는 한 장.
   제목 · 키워드 · 종류(직접 해 보기, 탐구, 문제)는 수업 파일에서 저절로 뽑고, 묶음 이름만 수업 파일의 window.KW.grp에 적는다:
     grp:[['장 id','묶음 이름'],…]  — 그 장부터 다음 묶음 앞까지. 이름이 '*'이면 거기부터 아래 '확인과 정리' 줄. 첫 묶음보다 앞의 장은 맨 위 줄.
     셋째 칸에 키워드 번호(0부터)를 적으면 그 키워드 아래에 놓고, 안 적으면 묶음에 가장 많은 키워드 아래에 놓는다. grp가 없으면 키워드 → 장만 보인다.
   글만 보인다(작은 그림은 교사 결정으로 뺌: 장을 고르면 미리보기가 나오므로). 글자는 21px(교사 '전체적으로 좀 너무 커' — 화면 도구라서 슬라이드의 24px 기준보다 작게), 장이 많으면 조금 줄임(OC_M).
   장을 고르면 큰 미리보기: 먼저 줄인 슬라이드, 장면 코드가 있는 장은 미리보기 창(?thumb=1)이 다 그리면 그것으로 바꿈(아직 안 연 장은 계산으로 그리는 그림이 비어 있으므로).
   빈칸 답: 지금 장부터는 가리고 지나온 장만 보임, 학생 화면은 모두 가림. A로 바꿈. 좁은 화면(배율 .55 미만: 휴대폰, 세로로 든 아이패드)은 그림이 든 목록 */
let OV=0;   // 0 닫힘 · 1 열림 · 2 닫히는 중
const OC={d:null,sel:0,ans:false,nr:false,had:false,run:[],q:0,hv:0,mv:0,want:-1,hd:0,touch:false,spot:{},big:-1,mem:{},txt:{},map:null,pop:null,fr:null,frT:0,off:false,u:1,tok:0};
const OC_M=[[1,.4],[1,.28],[1,.18],[1,.1],[1,.04],[.95,.06],[.95,.02],[.9,.04],[.9,0],[.85,0],[.8,0],[.75,0]];   // 글자 크기(21px × OC.u의 배수) · 장 사이 간격(글자의 배수). 앞에서부터 들어가는 것을 고름
const ocUnit=()=>Math.max(1,Math.min(1.35,(matchMedia('(pointer:coarse)').matches?15.5:13)/21/FS));   // 목차 전체 크기: 창이 작으면 조금 키움(손가락으로 쓰는 기기는 더)
const OC_K={play:['직접 해 보기','M3 6h6M13 6h4M3 14h2M9 14h8M11 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 14m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],lab:['탐구 · 해 보기','M8 3h4M8.6 3v5L4 15.4A1.2 1.2 0 0 0 5 17h10a1.2 1.2 0 0 0 1-1.6L11.4 8V3M6.4 12.5h7.2'],quiz:['확인 문제','M4 4h12v12H4zM7 10l2.3 2.4L13.4 7.6'],mix:['정리','']};
const ocE=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),ocKey=s=>s.replace(/[\s·()]/g,''),ocT=e=>e?e.textContent.replace(/\s+/g,' ').trim():'';
const ocIco=k=>OC_K[k]&&OC_K[k][1]?'<svg class="o-k" viewBox="0 0 20 20"><path d="'+OC_K[k][1]+'"/></svg>':'';
const ocSeen=i=>OC.ans||(!STUDENT&&i<Deck.i),ocCalm=()=>STILL||matchMedia('(prefers-reduced-motion:reduce)').matches;
function ocData(){   // 장마다 제목 · 종류 · 표시, 키워드 칸과 묶음(수업을 여는 동안 바뀌지 않으므로 한 번만)
  if(OC.d)return OC.d;
  const K=window.KW||{},at=K.at||[],n=Deck.list.length,ix=id=>Deck.list.findIndex(s=>s.id===id);
  const L=Deck.list.map(s=>{const t=s.dataset.title||'';
    return {k:/직접 해 보기/.test(t)?'play':/^(탐구|해 보기)/.test(t)?'lab':/^(스스로 확인|확인|물음|학평)/.test(t)?'quiz':/^헷갈리는/.test(t)?'mix':'',
      t:ocE(t.replace(/^(직접 해 보기|탐구|해 보기|물음|확인 문제|스스로 확인하기|확인) [–—-] /,'').replace(/ [–—-] 직접 해 보기$/,'')).replace(/-/g,'\u2060-\u2060'),   // 붙임표에서 줄이 나뉘지 않게
      tag:(ocT(s.querySelector('.hd .eb :is(.bs,.rv)')).match(/복습|기초|심화/)||[''])[0]};});
  let a=at.findIndex(k=>k>=0),b=n,G=[];if(a<0)a=0;
  if(K.grp){
    const g=K.grp.map(x=>({a:ix(x[0]),n:x[1],k:x[2]})).filter(x=>x.a>=0).sort((p,q)=>p.a-q.a),e=g.find(x=>x.n==='*');
    if(e)b=e.a;G=g.filter(x=>x.a<b&&x.n!=='*');if(G.length)a=G[0].a;
  }else while(b>a+1&&(L[b-1].k==='quiz'||L[b-1].k==='mix'))b--;
  if(!G.length)for(let i=a;i<b;i++)if(i===a||at[i]!==at[i-1])G.push({a:i,n:''});
  const S=[];
  G.forEach((g,j)=>{g.b=j<G.length-1?G[j+1].a-1:b-1;
    if(g.k==null){const c={};let m=at[g.a];for(let i=g.a;i<=g.b;i++){c[at[i]]=(c[at[i]]||0)+1;if(c[at[i]]>c[m])m=at[i];}g.k=m==null?-1:m;}
    const l=S[S.length-1];if(l&&l.k===g.k&&g.k>=0){l.g.push(g);l.b=g.b;}else S.push({k:g.k,a:g.a,b:g.b,g:[g]});});
  const nm=document.title.split(' - ');
  return OC.d={L,S,a,b,n,kw:(K.items||[]).map(x=>ocE(x).replace(/-/g,'\u2060-\u2060')),nm:ocE(nm.length>2?nm.slice(1,-1).join(' - '):nm[0]),bk:!!stage.querySelector('.bk .a'),ans:Deck.list.map(s=>[...s.querySelectorAll('.bk .a')].map(e=>ocKey(ocT(e))))};
}
const ocSeq=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,j)=>a+j),ocTh=i=>'<span class="o-th'+(i===Deck.i?' cur':'')+'" data-o="'+i+'"></span>';
const ocIt=i=>{const s=OC.d.L[i];return '<div class="o-it'+(i===Deck.i?' cur':'')+(i===OC.sel?' sel':'')+'" data-o="'+i+'">'+'<span class="o-no">'+(i+1)+'</span>'+ocIco(s.k)+'<span class="o-tt">'+s.t+(s.tag?'<span class="o-tg">'+s.tag+'</span>':'')+'</span></div>';};
const ocHd=lg=>{const D=OC.d;return '<div class="o-hd"><b>'+D.nm+'</b><span>지금 '+(Deck.i+1)+' / '+D.n+'쪽</span>'+(lg?'<div class="o-lg">'+['play','lab','quiz'].map(k=>'<span>'+ocIco(k)+OC_K[k][0]+'</span>').join('')+'</div>':'')+
  '<div class="o-c">'+(D.bk?'<span data-od="ans">'+(OC.ans?'빈칸 답 가리기':'빈칸 답 보기')+'<kbd>A</kbd></span>':'')+'<span data-od="x">돌아가기<kbd>O</kbd></span></div></div>';};
const ocHead=c=>(c.k>=0?'<b>'+(c.k+1)+'</b>'+(OC.d.kw[c.k]||''):ocE(c.g[0].n)||'전체');
const OC_W=[150,172,196,212,232,256,286,322,366,420,480,550,640,750,880,1040,1240];   // 칸 폭으로 시험해 보는 값
function ocMap(){   // 지도: 그림이 들어가는 가장 큰 크기를 찾음. 크기마다 칸을 여러 폭으로 재어, 높이에 들어가는 가장 좁은 폭의 합이 화면 폭을 넘지 않으면 들어가는 것
  const D=OC.d,S=D.S,map=OC.map;
  const cols=S.map(c=>'<div class="o-cl"><div class="o-kh">'+ocHead(c)+'</div><div class="o-in">'+c.g.map(g=>'<div class="o-gr">'+(c.k>=0&&g.n?'<div class="o-gh">'+ocE(g.n)+'</div>':'')+ocSeq(g.a,g.b).map(ocIt).join('')+'</div>').join('')+'</div></div>').join('');
  map.className='o-map';
  map.innerHTML=ocHd(true)+(D.a?'<div class="o-top">'+ocSeq(0,D.a-1).map(ocIt).join('')+'</div>':'')+'<div class="o-cs">'+cols+'</div>'+(D.b<D.n?'<div class="o-end"><b>확인과 정리</b><div>'+ocSeq(D.b,D.n-1).map(ocIt).join('')+'</div></div>':'');
  const hd=map.firstChild;if(hd.scrollWidth>hd.clientWidth+1)map.classList.add('tight');   // 수업 이름이 길면 그림 설명을 뺌
  const cs=map.querySelector('.o-cs'),h=cs.clientHeight,W=cs.clientWidth-26*(S.length-1);const C=[...cs.children],cu=cs.querySelector('.cur');if(cu)cu.classList.remove('cur');   // 굵은 글씨(지금 장) 없이 잼: 어느 장에서 열어도 같은 배치
  const two=(j,w)=>w>=480&&S[j].b-S[j].a>7;   // 넓은 칸은 두 줄로
  const mode=m=>{cs.style.setProperty('--fs',(21*OC.u*m[0]).toFixed(1)+'px');cs.style.setProperty('--gp',m[1]+'em');};
  const bot=c=>c.lastChild.offsetTop+c.lastChild.offsetHeight,fits=c=>{const x=c.lastChild;return bot(c)<=h&&x.scrollWidth<=x.clientWidth+1&&c.firstChild.scrollWidth<=c.firstChild.clientWidth+1&&![...x.querySelectorAll('.o-gh,.o-tt')].some(e=>e.scrollWidth>e.clientWidth+3);};
  const at=(c,j,w)=>{c.style.width=w+'px';c.lastChild.classList.toggle('two',two(j,w));},sum=g=>g.reduce((p,x)=>p+x,0);
  const solve=m=>{mode(m);const g=C.map(()=>0),lo=C.map(()=>0);
    for(const w of OC_W){if(g.every(x=>x))break;C.forEach((c,j)=>{if(!g[j])at(c,j,w);});C.forEach((c,j)=>{if(!g[j]){if(fits(c))g[j]=w;else lo[j]=w;}});}
    if(!g.every(x=>x)||sum(g)>W*1.15)return null;
    for(let n=0;n<4&&sum(g)>W;n++){const t=g.map((x,j)=>lo[j]?Math.round((x+lo[j])/2):0);C.forEach((c,j)=>{if(t[j])at(c,j,t[j]);});C.forEach((c,j)=>{if(t[j]){if(fits(c))g[j]=t[j];else lo[j]=t[j];}});}   // 조금 모자라면 폭을 더 잘게 나눠 봄
    return sum(g)<=W?g:null;};
  const key=h+'/'+OC.u.toFixed(2)+'/'+(document.fonts?[...document.fonts].filter(f=>f.status==='loaded').length:0);let mem=OC.mem[key];   // 한 번 찾은 배치는 기억
  if(!mem){let lo=0,hi=OC_M.length-1;while(lo<=hi){const k=lo+hi>>1,g=solve(OC_M[k]);if(g){mem={m:OC_M[k],g};hi=k-1;}else lo=k+1;}if(mem)OC.mem[key]=mem;}
  cs.classList.toggle('over',!mem);if(!mem)mem={m:OC_M[OC_M.length-1],g:S.map(()=>W/S.length)};
  mode(mem.m);
  if(!mem.ok&&OC.mem[key]){   // 정한 크기에서 칸마다 폭 → 높이를 재어, 가장 높은 칸이 가장 낮아지는 폭을 고름
    const H=C.map(()=>[]),need=T=>H.map((q,j)=>{const x=q.filter(v=>v[1]<=T).map(v=>v[0]);return x.length?Math.min(...x):1e6;});
    for(const w of OC_W){C.forEach((c,j)=>at(c,j,w));C.forEach((c,j)=>{if(fits(c))H[j].push([w,bot(c)]);});}
    H.forEach((q,j)=>q.push([mem.g[j],h]));
    for(const T of [...new Set(H.flat().map(v=>v[1]))].sort((a,b)=>a-b)){const g=need(T);if(sum(g)<=W){mem.g=g;break;}}
    mem.ok=true;
  }
  if(!mem.w){   // 남는 폭은 줄이 꺾인 칸에 나눠 줌. 글이 모두 한 줄로 들어가는 폭보다 넓히지는 않음
    const nat=C.map((c,j)=>{if(two(j,mem.g[j]))return 1e6;c.lastChild.classList.remove('two');c.style.width='max-content';return c.offsetWidth+2;}),w=mem.g.map((x,j)=>Math.min(x,nat[j]));
    for(let n=0;n<5;n++){const left=W-sum(w),o=w.map((x,j)=>x<nat[j]?x:0),t=sum(o);if(left<1||!t)break;w.forEach((x,j)=>{if(o[j])w[j]=Math.min(nat[j],x+left*x/t);});}
    mem.w=w;
  }
  C.forEach((c,j)=>{c.style.width=mem.w[j].toFixed(1)+'px';c.lastChild.classList.toggle('two',two(j,mem.g[j]));});
  cs.style.flex='none';cs.style.height=Math.min(h,Math.max(...C.map(bot))+6)+'px';   // 맨 아래 줄은 지도 바로 밑에
  if(!OC.mem[key])cs.classList.add('over');
  if(cu)cu.classList.add('cur');
  const lc=C[C.length-1];if(lc)cs.style.setProperty('--rt',(cs.clientWidth-lc.offsetLeft-20)+'px');
}
function ocList(){   // 좁은 화면: 그림 + 제목 목록(무대가 화면 크기의 스크롤 칸이 됨)
  const D=OC.d,row=i=>{const s=D.L[i],p=[s.k?OC_K[s.k][0]:'',s.tag].filter(Boolean).join(', ');return '<div class="o-li'+(i===Deck.i?' cur':'')+(i===OC.sel?' sel':'')+'" data-o="'+i+'">'+ocTh(i)+'<div><b><i>'+(i+1)+'</i>'+s.t+'</b>'+(p?'<span>'+p+'</span>':'')+'</div></div>';};
  const sec=(h,q)=>'<div class="o-sec"><div class="o-h">'+h+'</div>'+q+'</div>',rs=(a,b)=>'<div class="o-rs">'+ocSeq(a,b).map(row).join('')+'</div>';
  OC.map.className='o-list';
  OC.map.innerHTML=ocHd(false)+(D.a?sec('여는 장',rs(0,D.a-1)):'')+D.S.map(c=>sec(ocHead(c),c.g.map(g=>(c.k>=0&&g.n?'<div class="o-g">'+ocE(g.n)+'</div>':'')+rs(g.a,g.b)).join(''))).join('')+(D.b<D.n?sec('확인과 정리',rs(D.b,D.n-1)):'');
}
const ocRect=e=>{const r=e.getBoundingClientRect(),s=stage.getBoundingClientRect(),z=OC.nr?1:FS;return {x:(r.left-s.left)/z,y:(r.top-s.top)/z+(OC.nr?stage.scrollTop:0),w:r.width/z,h:r.height/z};};   // 무대 좌표
function ocPut(i,r,big){   // i장을 자리 r에 줄여 놓음
  const s=Deck.list[i],k=r.w/SW;pkHeld(s).forEach(pkBack);
  s.style.setProperty('--ovw',((big?0:i===Deck.i?4:2)/k).toFixed(1)+'px');s.style.setProperty('--ovr',((big?12:6)/k).toFixed(1)+'px');
  s.style.transform='translate('+r.x.toFixed(2)+'px,'+r.y.toFixed(2)+'px) scale('+k+')';s.classList.toggle('big',!!big);s.classList.remove('fade');s.classList.add('oc-on');
}
const ocBack=i=>{const r=OC.spot[i];if(r)ocPut(i,r);else Deck.list[i].classList.remove('oc-on','big','fade');};   // 큰 자리에 있던 장을 제자리로
function ocFill(){   // 목록의 그림: 보이는 곳 가까이만
  if(!OC.nr)return;const q=++OC.q,go=()=>{const t=stage.scrollTop-300,b=t+stage.clientHeight+900;for(const i in OC.spot){const r=OC.spot[i];if(r.y>t&&r.y<b&&!Deck.list[i].classList.contains('oc-on'))ocPut(+i,r);}};
  go();stage.onscroll=()=>{if(OV===1&&q===OC.q)go();};
}
const ocNest=i=>{const r=ocRect(OC.map.querySelector('.o-it[data-o="'+i+'"]')),w=Math.min(r.w,180);return {x:r.x,y:r.y+r.h/2-w*9/32,w,h:w*9/16};};   // 지도에서 그 장의 이름 자리(들어가고 나올 때)
function ocDraw(){
  ocData();OC.u=ocUnit();stage.style.setProperty('--u',OC.u.toFixed(3));const p=OC.pop.classList.contains('on')&&!OC.nr;
  if(OC.nr)ocList();else ocMap();
  OC.spot={};OC.map.querySelectorAll('.o-th').forEach(e=>{OC.spot[+e.dataset.o]=ocRect(e);});
  Deck.list.forEach((s,i)=>{s.classList.toggle('seen',ocSeen(i));if(s.classList.contains('oc-on')&&i!==OC.big)ocBack(i);});
  if(p)ocPop();
}
function ocNoans(){rootEl.classList.toggle('noans',OC.had||!OC.ans);}   // 빈칸 가리기는 학생용 인쇄(?ans=0)와 같은 규칙을 빌려 씀(지나온 장은 .seen이 풀어 줌)
function openToc(){
  if(OV)return;
  zvReset(false);OV=1;closeOverlays();if(LZ.on)lzSet(false);if(LS.on)lsSet(false);
  if(!OC.map){OC.map=document.createElement('div');OC.pop=document.createElement('div');OC.pop.className='o-pop';OC.pop.innerHTML='<div class="o-pic"></div><div class="o-tx"></div>';ovl.append(OC.map);stage.append(OC.pop);}
  OC.sel=Deck.i;OC.nr=FS<.55;OC.ans=false;OC.had=rootEl.classList.contains('noans');ocNoans();
  rootEl.classList.add('oc');stage.classList.add('ov');stage.classList.toggle('ov-nr',OC.nr);
  ocDraw();
  const cur=Deck.list[Deck.i],r=OC.spot[Deck.i];
  if(OC.nr){if(r){stage.scrollTop=r.y-stage.clientHeight/2;ocPut(Deck.i,r);}}
  else if(!ocCalm()){stage.classList.add('oc-fly');void cur.offsetWidth;ocPut(Deck.i,ocNest(Deck.i));setTimeout(ocLand,320);ocGrow();}   // 지금 장이 작아지며 제 이름 자리로 들어감
  ocFill();setTimeout(ocWarm,600);
}
/* 열릴 때: 글이 키워드 → 묶음 차례로 나타남(모두 0.3초 안). 아무 키나 누르면 바로 끝 모습 */
function ocSettle(){OC.run.forEach(a=>{try{a.finish();}catch(e){}});OC.run=[];ocLand();}
function ocLand(){if(!stage.classList.contains('oc-fly'))return;stage.classList.remove('oc-fly');if(OC.big!==Deck.i)ocBack(Deck.i);}
function ocGrow(){
  const A=(e,k,delay,duration,x)=>{if(e)OC.run.push(e.animate(k,Object.assign({delay,duration,easing:EASE.out,fill:'backwards'},x)));},m=OC.map,$=q=>m.querySelector(q);
  const up=[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],fade=[{opacity:0},{opacity:1}],X=[{transform:'scaleX(0)'},{transform:'none'}],Y=[{transform:'scaleY(0)'},{transform:'none'}],bf={pseudoElement:'::before'};
  A($('.o-hd'),fade,0,120);A($('.o-top'),fade,0,120);A($('.o-cs'),X,0,260,bf);A($('.o-end'),fade,60,150);
  m.querySelectorAll('.o-cl').forEach((c,j)=>{const d=j*18;A(c,Y,d,100,bf);A(c.firstChild,up,d,150);c.querySelectorAll('.o-gr').forEach((g,n)=>{const q=d+20+n*16;A(g,up,q,150);A(g,Y,q,160,bf);});});
}
function ocText(i){   // 장의 핵심 문장 하나와 용어. 문제 · 탐구 장은 틀린 보기나 결과가 섞이므로 문장을 쓰지 않음. 빈칸 자리는 \u0001답\u0002로 표시
  if(OC.txt[i])return OC.txt[i];
  const s=Deck.list[i],d=document.createElement('div'),B='div,p,li,td,th,tr,table,ul,ol,h3,h4,figure,section,dl,dt,dd',out=[],k=OC.d.L[i].k;
  if(!k)for(const c of s.children)if(!c.matches('style,script,svg,.scene,.hd,.fine,.ia-box,.ia-panel,.qrbox')){
    const q=c.cloneNode(true),A=c.querySelectorAll('b,span,i,em,small,strong'),Z=q.querySelectorAll('b,span,i,em,small,strong');d.appendChild(q);
    A.forEach((e,j)=>{if(!e.closest('.katex')&&getComputedStyle(e).display!=='inline'&&!e.closest('.bk')){Z[j].before(' ');Z[j].after(' ');}});   // 따로 놓인 칸의 글이 앞뒤 글에 달라붙지 않게
  }
  d.querySelectorAll('style,script,svg,canvas,button,.fine,.n,.ia-box,.ia-panel,.qz-why,.sc-a,.qz-mark,.lab,.tag,.cap,.hj').forEach(e=>e.remove());
  const N=/^[.\s]*(\d{1,2}\.(?!\d)\s*|\d{1,2}\s+(?=[가-힣\u0001])|\d(?=[가-힣](?<![개년월일배번차억만천백도시분초세권층단학위])))?/,E=/(?<=[가-힣])\s?[A-Z][a-z]{3,}$/;   // 용어 옆의 영어 이름은 뺌
  const terms=[...new Set([...d.querySelectorAll('.tm.term,.t.tm,.tt.tm')].filter(e=>!e.querySelector('.katex')).map(e=>ocT(e).replace(E,'')))].filter(w=>w&&w.length<15&&ocKey(w)!==ocKey(s.dataset.title||''));
  d.querySelectorAll('.katex').forEach(e=>{e.textContent='\u0003';});d.querySelectorAll('br,small').forEach(e=>e.before(' '));
  d.querySelectorAll('.ansg').forEach(e=>{if(e.textContent.length>14)e.remove();});
  d.querySelectorAll('.bk .a,.h5,.ansg').forEach(e=>{e.textContent='\u0001'+e.textContent.trim()+'\u0002';});
  for(const e of d.querySelectorAll(B)){
    if(out.length>3)break;if(e.querySelector(B)||e.closest('.opt'))continue;
    const m=e.querySelector(':scope>.tm'),h=ocT(m).replace(N,'').replace(E,'');if(m)m.remove();const t=ocT(e).replace(/ ([.,])/g,'$1').split(/\s왜\?/)[0];
    if(/^왜/.test(t)||/^왜/.test(h)||/\u0003/.test(t+h))continue;
    if(m){if(t.length>5&&h.length<14)out.push(h+': '+t);}
    else t.split(/(?<=[가-힣]다\.)\s*/).forEach(q=>{q=q.trim().replace(N,'');if(ocKey(q).length>8&&q.length<110&&/다\.$/.test(q)&&!/[니시]다\.$/.test(q))out.push(q);});
  }
  return OC.txt[i]={say:out[0]||'',terms};
}
const ocBox=w=>'<span class="o-bx" style="width:'+Math.max(1.6,ocKey(w).length*.92).toFixed(2)+'em"></span>';
function ocPop(){   // 큰 미리보기: 고른 장 옆에
  const i=OC.sel,s=OC.d.L[i],T=ocText(i),see=ocSeen(i),P=OC.pop,later=new Set(OC.d.ans.flatMap((a,j)=>ocSeen(j)?[]:a));
  const say=ocE(T.say).replace(/\u0001(.*?)\u0002/g,(m,w)=>see?w:ocBox(w)),tm=T.terms.slice(0,4).map(w=>later.has(ocKey(w))?ocBox(w):'<b>'+ocE(w)+'</b>');
  P.lastChild.innerHTML='<div class="o-t">'+s.t+'</div>'+(say?'<div class="o-say">'+say+'</div>':s.k?'<div class="o-say o-kd">'+ocIco(s.k)+OC_K[s.k][0]+'</div>':'')+(tm.length?'<div class="o-tm">용어: '+tm.join(', ')+(T.terms.length>4?' 외 '+(T.terms.length-4)+'개':'')+'</div>':'');
  P.classList.add('on');P.classList.remove('shot');
  const b=OC.map.querySelector('.o-it[data-o="'+i+'"]'),c=b.closest('.o-cl'),y=ocRect(b),x=ocRect(c||b),W=P.offsetWidth,H=P.offsetHeight,cl=(v,m)=>Math.max(20,Math.min(m,v));
  if(c){P.style.left=cl(x.x+x.w+16+W<SW-20?x.x+x.w+16:x.x-16-W,SW-W-20)+'px';P.style.top=cl(y.y-110,SH-H-20)+'px';}
  else{P.style.left=cl(y.x,SW-W-20)+'px';P.style.top=cl(b.closest('.o-end')?y.y-H-16:y.y+y.h+16,SH-H-20)+'px';}
  if(OC.big>=0&&OC.big!==i)ocBack(OC.big);
  OC.big=i;ocPut(i,ocRect(P.firstChild),true);
  OC.tok++;ocRest();
}
function ocRest(){   // 다 그린 그림은 마우스가 멈춘 다음에(그리는 동안 화면이 잠깐 멈추므로 움직이는 중에는 그리지 않음)
  clearTimeout(OC.frT);if(STILL||OC.off||!scenes[Deck.list[OC.sel].id])return;
  OC.frT=setTimeout(()=>{if(performance.now()-OC.mv<240)ocRest();else ocShot(OC.sel);},250);
}
/* 미리보기 창(?thumb=1, 발표자 보기의 것과 같음): 장면 코드까지 다 그린 모습. 처음 쓸 때 만들고 목차를 닫아도 남겨 둠 */
function ocFrame(){
  const f=OC.fr=document.createElement('iframe');f.tabIndex=-1;f.title='장 미리보기';f.src=location.pathname+'?thumb=1&still=1&s=1&ans=0&k=99#'+(OC.sel+1);OC.pop.firstChild.appendChild(f);
  f.onload=()=>{const t0=Date.now(),w=()=>{let ok=true;try{ok=f.contentWindow.Deck.i>=0;}catch(e){}if(!ok&&Date.now()-t0<8000){setTimeout(w,80);return;}f.__on=true;if(OV===1)ocRest();};w();};
}
/* 미리보기 창을 만들면 수업 파일을 한 번 더 읽느라 화면이 잠깐 멈춤(수업을 열 때의 가장 긴 멈춤과 거의 같음, 이 맥에서 0~1.1초) → 목차가 열린 뒤 마우스가 가만히 있을 때 미리 만들고,
   0.7초 넘게 멈출 수업 · PC에서는 만들지 않고 줄인 슬라이드만 보임(OC.off) */
function ocWarm(){if(OV!==1||OC.nr||OC.off||OC.fr||STILL)return;if(performance.now()-OC.mv<140)setTimeout(ocWarm,150);else ocFrame();}
function ocShot(i){
  if(OV!==1||OC.sel!==i)return;
  const f=OC.fr;if(!f){ocFrame();return;}
  if(!f.__on||!scenes[Deck.list[i].id])return;
  const tok=++OC.tok,na=!ocSeen(i),done=ms=>setTimeout(()=>{if(tok!==OC.tok||OV!==1||OC.sel!==i)return;OC.pop.classList.add('shot');if(OC.big!==i)return;
    const end=()=>{if(tok===OC.tok&&OC.big===i){ocBack(i);OC.big=-1;}};if(ocCalm()){end();return;}
    Deck.list[i].classList.add('fade');setTimeout(end,380);},ms);   // 줄인 슬라이드가 서서히 걷히며 밑의 다 그린 그림이 드러남
  let p=null;const t0=performance.now();try{const D=f.contentWindow.Deck;f.contentWindow.document.documentElement.classList.toggle('noans',na);p=D.go(i,99,{instant:true});}catch(e){pvCall(f,i,99,na);}
  if(p&&p.then)p.then(()=>{if(performance.now()-t0>700)OC.off=true;done(60);});else done(400);
}
const ocOn=()=>OC.pop.classList.contains('on');
function ocMark(i){OC.sel=i;OC.map.querySelectorAll('.sel').forEach(e=>e.classList.remove('sel'));OC.map.querySelectorAll('[data-o="'+i+'"]').forEach(e=>e.classList.add('sel'));}
function ocHide(){   // 미리보기를 거두고 표시는 지금 장으로
  clearTimeout(OC.frT);OC.tok++;OC.pop.classList.remove('on','shot');if(OC.big>=0){ocBack(OC.big);OC.big=-1;}ocMark(Deck.i);
}
function ocLeave(){if(ocOn()&&!OC.hd)OC.hd=setTimeout(()=>{OC.hd=0;if(OV===1&&OC.want<0&&ocOn())ocHide();},80);}   // 마우스가 항목을 벗어남(묶음 사이의 좁은 틈을 지날 때 깜빡이지 않을 만큼만 기다림)
function ocPick(i){   // 고른 장 표시와 미리보기
  if(i<0||i>=Deck.list.length||(i===OC.sel&&(OC.nr||ocOn())))return;ocMark(i);
  if(OC.nr){const e=OC.map.querySelector('.sel');if(e)e.scrollIntoView({block:'nearest'});}else ocPop();
}
function ocEnd(){   // 목차를 걷고 평소 모습으로
  OC.q++;OC.tok++;cancelAnimationFrame(OC.hv);OC.hv=0;clearTimeout(OC.frT);ocSettle();stage.onscroll=null;stage.scrollTop=0;
  stage.classList.remove('ov','ov-out','ov-nr');rootEl.classList.remove('oc');rootEl.classList.toggle('noans',OC.had);
  Deck.list.forEach(s=>{s.style.transform='';s.style.removeProperty('--ovw');s.style.removeProperty('--ovr');s.classList.remove('oc-on','big','fade','pick','seen');});
  OC.pop.classList.remove('on','shot');OC.map.innerHTML='';OC.big=-1;OV=0;
}
function closeToc(i){
  if(OV!==1)return;if(i==null||i<0)i=Deck.i;
  OV=2;OC.q++;OC.tok++;cancelAnimationFrame(OC.hv);OC.hv=0;ocSettle();
  const p=Deck.list[i];
  if(OC.sel===i&&OC.pop.classList.contains('on'))ocPut(i,ocRect(OC.pop.firstChild),true);   // 큰 미리보기 자리에서 커지게
  else if(!OC.nr&&!ocCalm())ocPut(i,ocNest(i));                                                       // 미리보기가 없으면 제 이름 자리에서
  if(OC.nr||ocCalm()||!p.classList.contains('oc-on')){ocEnd();if(i!==Deck.i)show(i,0);return;}
  Deck.list.forEach(s=>{if(s!==p)s.classList.remove('oc-on','big');});
  rootEl.classList.toggle('noans',OC.had);p.classList.add('pick');void p.offsetWidth;stage.classList.add('ov-out');
  p.style.transform='';                                   // 고른 장이 제자리로 커진다
  if(i!==Deck.i)show(i,0,{noFade:true});                  // 다른 장이면 처음부터(등장 효과는 확대되는 동안 재생)
  setTimeout(ocEnd,300);
}
function ocAns(){OC.ans=!OC.ans;ocNoans();ocDraw();}
function ocNear(d){   // ←→ : 지도에서는 바로 옆 칸의 가장 가까운 높이, 맨 위 · 아래 줄과 목록에서는 앞뒤 장
  const E=[...OC.map.querySelectorAll('.o-cs .o-it')],me=E.find(e=>+e.dataset.o===OC.sel);if(!me){ocPick(OC.sel+d);return;}
  const mid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width];},[x,y,w]=mid(me);let g=null;
  E.forEach(e=>{const q=mid(e),p=(q[0]-x)*d;if(p<w*.4)return;const c=Math.round(p/(w*.3))*1e4+Math.abs(q[1]-y);if(!g||c<g.c)g={c,i:+e.dataset.o};});
  if(g)ocPick(g.i);
}
function tocKey(e){
  const k=e.key;ocSettle();
  if(k==='Escape'||k==='o'||k==='O'){closeToc();return;}
  if(k==='a'||k==='A'){if(OC.d.bk)ocAns();return;}
  if(k==='Enter'||k===' '){e.preventDefault();closeToc(OC.sel);return;}
  if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();ocPick(OC.sel+(k==='ArrowDown'?1:-1));}   // ↑↓ 차례대로, ←→ 옆 칸
  else if(k==='ArrowRight'||k==='ArrowLeft'){e.preventDefault();ocNear(k==='ArrowRight'?1:-1);}
}
const ocAt=e=>{const t=e.target.closest('[data-o]');if(t)return +t.dataset.o;const s=e.target.closest('#stage.ov>.slide.oc-on');return s?Deck.list.indexOf(s):-1;};
function ocClick(e){   // 마우스는 한 번 = 이동, 손가락은 한 번 = 미리보기 · 한 번 더 = 이동(목록에서는 바로 이동)
  if(OV!==1)return;const b=e.target.closest('[data-od]');
  if(b){if(b.dataset.od==='ans')ocAns();else closeToc();return;}
  if(OC.touch&&!OC.nr&&ocOn()){const q=OC.pop.getBoundingClientRect();if(e.clientX>q.left&&e.clientX<q.right&&e.clientY>q.top&&e.clientY<q.bottom){closeToc(OC.sel);return;}}   // 미리보기를 누르면 그 장으로
  const i=ocAt(e);if(i<0){if(OC.touch&&!OC.nr&&ocOn())ocHide();return;}   // 손가락은 빈 곳을 누르면 미리보기가 사라짐
  if(OC.nr||!OC.touch||i===OC.sel)closeToc(i);else ocPick(i);
}
function ocInit(){
  Deck.toc=OC;OC.text=ocText;   // 확인용(콘솔에서 Deck.toc)
  try{const t=performance.now();new PerformanceObserver(q=>{if(q.getEntries().some(e=>e.startTime<t&&e.duration>700))OC.off=true;}).observe({type:'longtask',buffered:true});}catch(e){}   // 수업을 여는 동안의 긴 멈춤
  viewport.addEventListener('pointerdown',e=>{OC.touch=e.pointerType!=='mouse';},true);
  viewport.addEventListener('pointermove',e=>{if(OV!==1||OC.nr||e.pointerType!=='mouse'||(!e.movementX&&!e.movementY))return;OC.mv=performance.now();OC.want=ocAt(e);
    if(!OC.hv&&(OC.want!==OC.sel||!ocOn()))OC.hv=requestAnimationFrame(()=>{OC.hv=0;if(OV!==1)return;if(OC.want>=0)ocPick(OC.want);else ocLeave();});});   // 기다리지 않고 바로 따라감(한 화면에 한 번만)
  viewport.addEventListener('pointerleave',e=>{if(OV===1&&!OC.nr&&e.pointerType==='mouse'){OC.want=-1;ocLeave();}});
  if(document.fonts&&document.fonts.addEventListener){let t=0;document.fonts.addEventListener('loadingdone',()=>{clearTimeout(t);t=setTimeout(()=>{if(OV===1)ocDraw();},120);});}   // 글꼴이 늦게 오면 자리를 다시 잡음
}
function ocFit(){   // 창 크기가 바뀌면
  if(OV!==1)return;const nr=FS<.55;if(nr!==OC.nr){const s=OC.sel;ocEnd();openToc();ocPick(s);return;}
  if(nr||Math.abs(ocUnit()-OC.u)>.02)ocDraw(),ocFill();
}
function setBlank(c){if(blankEl.className===c)return;blankEl.className=c;lkTx({t:'blank',c});pvSync();}
function toggleBlank(kind){setBlank(blankEl.className===kind?'':kind);}
const vpR=()=>viewport.getBoundingClientRect();   // 무대가 들어가는 칸(평소 = 창 전체, 발표자 보기 = 지금 장 칸)
function fit(){
  const r=vpR();if(!r.width||!r.height)return;   // 크기가 0인 칸(뒤쪽 탭, 아직 크기를 못 받은 창)은 건너뜀: 배율 0으로 나눈 값이 프로젝터 창으로 가면 그 창이 멈춤
  FS=Math.min(r.width/SW,r.height/SH);
  QUIET++;try{zvClamp();stApply(false);}finally{QUIET--;}
  if(LZ.cv&&LZ.on)lzSize();
  if(LS.catch&&LS.on)lsSize();
}
/* 부분 확대(2026-10-26 교사 요청): 아이패드는 두 손가락 벌리기·오므리기, 맥은 트랙패드 핀치(사파리 gesture, 크롬 등 ctrl+휠),
   마우스는 Ctrl+휠로 손가락(포인터) 자리를 중심으로 1~4배 확대. 확대 중에는 한 손가락 끌기·두 손가락 스크롤로 옮기고,
   눌러도 장이 넘어가지 않음. 두 번 톡·두 번 클릭·Esc·위쪽 [원래대로]로 되돌리고, 장을 옮기거나 목차를 열면 저절로 원래대로.
   브라우저 자체 확대는 막음: 엔진이 창 크기에 맞춰 무대를 다시 줄이기 때문에 브라우저 확대는 바로 되돌려졌음 */
let FS=1,zbadge=null;
const ZV={z:1,x:0,y:0},ZMAX=4,PZ={p:null,d0:1,z0:1,pan:null,mv:0,used:false,tap:0,tx:0,ty:0,g:null,eat:0};
function stApply(anim){
  if(!stage)return;
  stage.style.transition=anim?'transform .35s cubic-bezier(.2,.8,.2,1)':'';
  stage.style.transform='translate(-50%,-50%) translate('+ZV.x.toFixed(1)+'px,'+ZV.y.toFixed(1)+'px) scale('+(FS*ZV.z)+')';
  const on=ZV.z>1.01;rootEl.classList.toggle('zoomed',on);
  if(zbadge){zbadge.classList.toggle('show',on);zbadge.querySelector('b').textContent=Math.round(ZV.z*100)+'%';}
  if(LZ.on)lzPaint();   // 레이저 선은 무대 좌표라 확대가 바뀌면 다시 그림
  zvTx(anim);
}
let zvLast='1,0,0';
function zvTx(a){const z=+ZV.z.toFixed(3),x=+(ZV.x/FS).toFixed(1),y=+(ZV.y/FS).toFixed(1),k=z+','+x+','+y;if(k===zvLast)return;zvLast=k;lkTx({t:'zv',z,x,y,a:!!a});}   // 확대·이동은 무대 단위로 보냄(창 크기가 달라도 같은 곳)
function zvClamp(){const mx=SW*FS*(ZV.z-1)/2,my=SH*FS*(ZV.z-1)/2;ZV.x=Math.max(-mx,Math.min(mx,ZV.x));ZV.y=Math.max(-my,Math.min(my,ZV.y));}
function zvPoint(sx,sy){const r=vpR(),S=FS*ZV.z;return {x:(sx-r.left-r.width/2-ZV.x)/S,y:(sy-r.top-r.height/2-ZV.y)/S};}   // 화면 점 아래의 무대 점(무대 가운데 기준)
function zvSet(z,p,sx,sy){   // 무대 점 p가 화면 (sx,sy)에 오도록 z배 확대
  ZV.z=Math.max(1,Math.min(ZMAX,z));
  if(ZV.z<1.001){ZV.z=1;ZV.x=0;ZV.y=0;}
  else{const r=vpR(),S=FS*ZV.z;ZV.x=sx-r.left-r.width/2-p.x*S;ZV.y=sy-r.top-r.height/2-p.y*S;zvClamp();}
  stApply(false);
}
function zvReset(anim=true){if(ZV.z===1&&!ZV.x&&!ZV.y)return;ZV.z=1;ZV.x=0;ZV.y=0;stApply(anim);}
const zvOK=()=>!STILL&&!OV&&!ZM&&!rootEl.classList.contains('print');
const inVp=e=>!PV||!!(e.target&&e.target.closest&&e.target.closest('#viewport,#laser'));   // 발표자 보기에서는 지금 장 칸(과 그 위 레이저 캔버스) 안의 손동작만
function zoomInit(){
  Deck.zoom=ZV;   // 확인용(콘솔에서 Deck.zoom)
  zbadge=document.createElement('div');zbadge.id='zbadge';
  zbadge.innerHTML='<span>확대 <b>100%</b></span><button type="button">원래대로</button>';
  document.body.appendChild(zbadge);
  zbadge.addEventListener('click',e=>{e.stopPropagation();zvReset();});
  ['touchstart','touchend','pointerdown'].forEach(ev=>zbadge.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  // 아이패드: 두 손가락 = 확대, 확대 중 한 손가락 = 옮기기
  addEventListener('touchstart',e=>{
    if(!zvOK()||LZ.on||!inVp(e))return;
    const t=e.touches;
    if(t.length===2){const a=t[0],b=t[1];PZ.used=true;PZ.d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;PZ.z0=ZV.z;
      PZ.p=zvPoint((a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);PZ.pan=null;e.preventDefault();}
    else if(t.length===1&&ZV.z>1.01){PZ.pan={x:t[0].clientX,y:t[0].clientY,ox:ZV.x,oy:ZV.y};PZ.mv=0;}
  },{passive:false});
  addEventListener('touchmove',e=>{
    if(!zvOK()||LZ.on)return;
    const t=e.touches;
    if(t.length===2&&PZ.p){const a=t[0],b=t[1];zvSet(PZ.z0*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/PZ.d0,PZ.p,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);e.preventDefault();}
    else if(t.length===1&&PZ.pan){const dx=t[0].clientX-PZ.pan.x,dy=t[0].clientY-PZ.pan.y;PZ.mv=Math.max(PZ.mv,Math.hypot(dx,dy));
      ZV.x=PZ.pan.ox+dx;ZV.y=PZ.pan.oy+dy;zvClamp();stApply(false);e.preventDefault();}
  },{passive:false});
  addEventListener('touchend',e=>{
    if(e.touches.length===1&&PZ.p){PZ.p=null;if(ZV.z>1.01){const t=e.touches[0];PZ.pan={x:t.clientX,y:t.clientY,ox:ZV.x,oy:ZV.y};PZ.mv=99;}return;}   // 두 손가락 중 하나를 떼면 남은 손가락으로 옮기기
    if(e.touches.length)return;
    if(PZ.pan&&!PZ.used&&PZ.mv<10){   // 확대 중 톡 두 번 = 원래대로
      const c=e.changedTouches[0],now=performance.now();
      if(now-PZ.tap<350&&Math.hypot(c.clientX-PZ.tx,c.clientY-PZ.ty)<40){PZ.tap=0;PZ.eat=now;zvReset();}else{PZ.tap=now;PZ.tx=c.clientX;PZ.ty=c.clientY;}   // 두 번째 톡이면 원래대로, 뒤따르는 클릭은 버림(장이 넘어가지 않게)
    }
    PZ.pan=null;PZ.p=null;setTimeout(()=>{PZ.used=false;},0);   // 이 손동작이 끝날 때까지는 밀기(장 넘기기)로 보지 않음
  },{passive:true});
  // 맥 사파리 트랙패드 핀치(아이패드는 위 터치로 처리)
  const touchDev=navigator.maxTouchPoints>0;
  addEventListener('gesturestart',e=>{e.preventDefault();if(touchDev||!zvOK())return;PZ.g={z0:ZV.z,p:zvPoint(e.clientX,e.clientY)};},{passive:false});
  addEventListener('gesturechange',e=>{e.preventDefault();if(touchDev||!PZ.g||!zvOK())return;zvSet(PZ.g.z0*e.scale,PZ.g.p,e.clientX,e.clientY);},{passive:false});
  addEventListener('gestureend',e=>{e.preventDefault();PZ.g=null;},{passive:false});
  // 크롬·엣지·파이어폭스: 트랙패드 핀치와 Ctrl+휠 = 확대, 확대 중 두 손가락 스크롤·휠 = 옮기기, 그 밖의 휠 = 장 넘기기(whNav)
  addEventListener('wheel',e=>{
    if(!zvOK()||!inVp(e))return;
    if(e.ctrlKey){e.preventDefault();if(PZ.g)return;const d=Math.max(-50,Math.min(50,e.deltaY*(e.deltaMode?20:1)));zvSet(ZV.z*Math.exp(-d*0.01),zvPoint(e.clientX,e.clientY),e.clientX,e.clientY);}
    else if(ZV.z>1.01){e.preventDefault();ZV.x-=e.deltaX;ZV.y-=e.deltaY;zvClamp();stApply(false);}
    else whNav(e);
  },{passive:false});
  addEventListener('dblclick',e=>{if(ZV.z>1.01&&!e.target.closest('#hud,#zbadge,.ia-panel,#pv'))zvReset();});
}
function pokeHud(){
  hud.classList.add('show');clearTimeout(hudTimer);
  hudTimer=setTimeout(function hide(){
    if(hud.matches(':hover')||document.getElementById('spbox')){hudTimer=setTimeout(hide,800);return;}   // 버튼 위에 마우스가 있거나 배속 목록이 떠 있는 동안은 숨기지 않음
    hud.classList.remove('show');if(HF.hide)HF.hide();
  },2500);
}
/* 아래 도구 줄 툴팁(2026-11-17 교사 요청, designbookmark.com의 Morph tooltip을 바꿔 씀)
   툴팁 하나가 버튼 사이를 늘어나며 옮겨 다님: 가는 쪽 끝은 단단한 스프링(620/36), 반대쪽 끝은 무른 스프링(190/19), 꼬리 300/22 — 원본 값 그대로.
   (2026-11-17에 넣었던 도구 접기·펴기(+ 단추)는 2026-11-24 교사 결정으로 뺌 — 도구는 늘 펼쳐 둠)
   스프링: x'' = −k(x − 목표) − c·x', 움직이는 동안만 requestAnimationFrame을 돌림(일시정지 P와 무관). 손가락 터치에서는 툴팁을 띄우지 않음 */
const HF={};
function hudFx(){
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S=(x,k=400,c=30)=>({x,v:0,t:x,k,c:RM?2*Math.sqrt(k):c}),tune=(s,k,c)=>{s.k=k;s.c=RM?2*Math.sqrt(k):c;};
  const step=(s,dt)=>{const a=-s.k*(s.x-s.t)-s.c*s.v;s.v+=a*dt;s.x+=s.v*dt;},cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  const LEAD=[620,36],TRAIL=[190,19];
  const $=id=>document.getElementById(id),tip=$('hud-tip'),tail=$('hud-tail');
  // 버튼(지금 순서 그대로) — 이름, 단축키
  const tg=[['b-pause',()=>PAUSED?'이어서 재생':'일시정지','P'],['b-speed',()=>'움직임 빠르기 '+SPEED+'배',''],['b-mark','책갈피','M'],['b-notes','발표자 노트','N'],['b-laser','레이저 포인터','L'],['b-lens','돋보기','Z'],
    ['b-ov','목차','O'],['b-pv','발표자 보기','V'],['b-fs','전체 화면','F'],['b-prev','이전 장','↑ · Shift ←'],['b-next','다음 장','↓ · Shift →']].map(([id,name,key])=>({el:$(id),name,key}));
  tg.forEach(t=>{t.lab=document.createElement('span');t.lab.className='hlab';tip.appendChild(t.lab);t.o=S(0,420,32);t.dir=0;t.w=96;});
  const EL=S(0,...LEAD),ER=S(0,...LEAD),TX=S(0,300,22),A=S(0,420,24);
  let cur=-1,hideT=0,raf=0,last=0;
  const cx=t=>t.el.offsetLeft+t.el.offsetWidth/2;
  function fill(t){const n=typeof t.name==='function'?t.name():t.name;t.lab.innerHTML=n+(t.key?'<kbd>'+t.key+'</kbd>':'');t.lab.classList.toggle('nokey',!t.key);t.w=t.lab.offsetWidth||t.w;}
  function place(i,snap){const c=cx(tg[i]),h=tg[i].w/2;[[EL,c-h],[ER,c+h],[TX,c]].forEach(([s,v])=>{s.t=v;if(snap){s.x=v;s.v=0;}});}
  function point(i){
    clearTimeout(hideT);hideT=0;fill(tg[i]);
    if(i===cur){place(i,false);A.t=1;kick();return;}
    const dir=cur<0?0:Math.sign(cx(tg[i])-cx(tg[cur]));
    if(A.x<.3){place(i,true);tg.forEach((t,k)=>{t.o.x=t.o.t=k===i?1:0;t.o.v=0;t.dir=0;});}
    else{const r=dir>=0;tune(ER,...(r?LEAD:TRAIL));tune(EL,...(r?TRAIL:LEAD));place(i,false);
      tg.forEach((t,k)=>{if(k===i){t.dir=dir;t.o.t=1;}else if(t.o.t===1){t.dir=-dir;t.o.t=0;}});}
    cur=i;A.t=1;kick();
  }
  function leave(){clearTimeout(hideT);hideT=setTimeout(()=>{hideT=0;A.t=0;cur=-1;kick();},140);}
  HF.hide=()=>{clearTimeout(hideT);hideT=0;A.t=0;A.x=0;A.v=0;cur=-1;kick();};
  tg.forEach((t,i)=>{
    t.el.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;point(i);});
    t.el.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave();});
    t.el.addEventListener('click',()=>{if(cur===i)setTimeout(()=>{if(cur===i)point(i);},30);});   // '일시정지 ↔ 이어서 재생'처럼 이름이 바뀌면 다시 씀
  });
  function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop);}}
  function loop(now){
    const dt=Math.min((now-last)/1000,1/30)/4;last=now;
    const all=[EL,ER,TX,A,...tg.map(t=>t.o)];
    for(let k=0;k<4;k++)all.forEach(s=>step(s,dt));
    render();
    raf=all.some(s=>Math.abs(s.x-s.t)>.001||Math.abs(s.v)>.001)?requestAnimationFrame(loop):0;
  }
  function render(){
    const a=cl(A.x,0,1.15),op=cl(A.x,0,1),W=hud.clientWidth;
    const l0=Math.min(EL.x,ER.x-30),w=ER.x-l0,l=cl(l0,0,Math.max(0,W-w));   // 오른쪽 끝(▶)에서도 화면 밖으로 나가지 않게
    tip.style.width=w.toFixed(2)+'px';tip.style.opacity=op.toFixed(3);
    tip.style.transform='translate('+l.toFixed(2)+'px,'+((1-a)*6).toFixed(2)+'px) scale('+(.72+.28*a).toFixed(4)+')';
    const tx=cl(TX.x,l+12,l+w-12);
    tail.style.opacity=op.toFixed(3);
    tail.style.transform='translate('+(tx-6).toFixed(2)+'px,'+((1-a)*8).toFixed(2)+'px) rotate(45deg) scale('+a.toFixed(3)+')';
    tg.forEach(t=>{const o=cl(t.o.x,0,1);t.lab.style.opacity=o.toFixed(3);
      t.lab.style.transform='translateX(calc(-50% + '+(t.dir*(1-o)*14).toFixed(2)+'px))';
      t.lab.style.filter=o>.02&&o<.98?'blur('+((1-o)*3).toFixed(2)+'px)':'none';});
  }
  render();
}
function setNotes(v){
  notesEl.classList.toggle('show',v);
  document.body.classList.toggle('notes-open',notesEl.classList.contains('show')&&!rootEl.classList.contains('student'));
}

/* 레이저 포인터(L): 켜면 빨간 점이 마우스를 따라가고, 누른 채 움직이면 선이 그려졌다가 떼면 서서히 사라진다.
   켜져 있어도 방향키로 넘길 수 있고, 장·단계가 바뀌면 그려 둔 선은 지운다. Esc로 끈다. */
const LZ={on:false,cv:null,g:null,pt:null,pts:[],down:null,seq:0,raf:0,r:null,q:[],qr:0,tip:null,tgt:null,acc:0,lt:0},LZ_FADE=1100,LZ_ALPHA=.7;   // 선의 기본 투명도
/* 2026-11-17 교사 요청('끊기거나 각지는 거 없이 부드럽게'): Kokonut UI Signature pad의 펜 끝 방식 —
   선은 마우스 위치를 바로 잇지 않고, 마우스를 단단한 스프링(2600/78, 1/240초 고정 간격)으로 쫓아가는 펜 끝이 0.6px 움직일 때마다 점을 찍는다.
   손떨림·띄엄띄엄 오는 마우스 신호가 걸러지고, 그릴 때는 점 사이를 중간점 곡선(quadraticCurveTo)으로 이어 꺾임이 없다. 움직임 줄이기 설정이면 스프링 없이 그대로 */
const LZ_K=2600,LZ_C=78,LZ_DT=1/240,LZ_RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function lzStep(now){   // 펜 끝을 스프링으로 움직이며 점을 찍는다. 아직 따라가는 중이면 true
  const T=LZ.tip,G=LZ.tgt;if(!T||!G)return false;
  const S=FS*ZV.z,gap=.6/S;   // 무대 좌표에서 화면 0.6px
  if(LZ_RM){T.x=G.x;T.y=G.y;T.vx=T.vy=0;}
  else{
    LZ.acc+=LZ.lt?Math.min((now-LZ.lt)/1000,.05):LZ_DT;LZ.lt=now;
    while(LZ.acc>=LZ_DT){
      T.vx+=((G.x-T.x)*LZ_K-T.vx*LZ_C)*LZ_DT;T.vy+=((G.y-T.y)*LZ_K-T.vy*LZ_C)*LZ_DT;
      T.x+=T.vx*LZ_DT;T.y+=T.vy*LZ_DT;LZ.acc-=LZ_DT;
      const l=LZ.pts[LZ.pts.length-1];
      if(!l||l.s!==LZ.seq||Math.hypot(T.x-l.x,T.y-l.y)>=gap)LZ.pts.push({x:T.x,y:T.y,t:null,s:LZ.seq});
    }
  }
  const l=LZ.pts[LZ.pts.length-1];
  if(LZ_RM&&(!l||l.s!==LZ.seq||Math.hypot(T.x-l.x,T.y-l.y)>=gap))LZ.pts.push({x:T.x,y:T.y,t:null,s:LZ.seq});
  return Math.hypot(G.x-T.x,G.y-T.y)*S>=.3||Math.hypot(T.vx,T.vy)*S>=5;
}
/* 점은 무대 좌표(무대 가운데 기준)로 저장한다 → 부분 확대·발표자 보기·프로젝터 창에서도 슬라이드의 같은 자리에 그려짐 */
function lzPaint(){if(!LZ.raf)LZ.raf=requestAnimationFrame(lzDraw);}
function lzClear(){if(LZ.pts.length){LZ.pts=[];lzPaint();}}
function lzSize(){
  const r=LZ.r=vpR(),d=Math.min(devicePixelRatio||1,2);
  Object.assign(LZ.cv.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});   // 캔버스 = 무대 칸
  LZ.cv.width=Math.round(r.width*d);LZ.cv.height=Math.round(r.height*d);
  LZ.g.setTransform(d,0,0,d,0,0);lzPaint();
}
function lzSet(v){
  if(LZ.on!==v)lkTx({t:'lzon',v});
  if(v&&LS.on)lsSet(false);   // 돋보기와 함께 켜지지 않음
  LZ.on=v;LZ.pts=[];LZ.pt=null;LZ.down=null;LZ.tip=null;
  LZ.cv.classList.toggle('on',v);document.getElementById('b-laser').classList.toggle('on',v);
  if(v)lzSize();else lzPaint();
  pvSync();
}
function lzDraw(now){
  const g=LZ.g,r=LZ.r||vpR();LZ.raf=0;g.clearRect(0,0,r.width,r.height);
  if(!LZ.on)return;
  const chasing=lzStep(now);
  LZ.pts=LZ.pts.filter(p=>p.t==null||now-p.t<LZ_FADE);
  const S=FS*ZV.z,cx=r.width/2+ZV.x,cy=r.height/2+ZV.y,X=p=>cx+p.x*S,Y=p=>cy+p.y*S;
  g.lineCap=g.lineJoin='round';
  // 획마다 하나의 경로로 그린다(반투명 선분이 겹치는 이음매가 진해지지 않게). 점과 점 사이는 중간점을 지나는 곡선으로(꺾이지 않게)
  for(let i=0;i<LZ.pts.length;){
    const s=LZ.pts[i].s,t=LZ.pts[i].t;let j=i;
    while(j+1<LZ.pts.length&&LZ.pts[j+1].s===s)j++;
    const P=LZ.pts;g.beginPath();g.moveTo(X(P[i]),Y(P[i]));
    for(let k=i+1;k<j;k++)g.quadraticCurveTo(X(P[k]),Y(P[k]),(X(P[k])+X(P[k+1]))/2,(Y(P[k])+Y(P[k+1]))/2);
    if(j>i)g.lineTo(X(P[j]),Y(P[j]));
    if(j>i){
      g.globalAlpha=LZ_ALPHA*(t==null?1:Math.max(0,1-(now-t)/LZ_FADE));
      g.lineWidth=6;g.strokeStyle='rgba(255,45,85,.22)';g.stroke();
      g.lineWidth=2.5;g.strokeStyle='#ff2d55';g.stroke();
    }
    i=j+1;
  }
  g.globalAlpha=1;
  if(LZ.pt){
    const x=X(LZ.pt),y=Y(LZ.pt),gl=g.createRadialGradient(x,y,2,x,y,22);
    gl.addColorStop(0,'rgba(255,45,85,.75)');gl.addColorStop(1,'rgba(255,45,85,0)');
    g.fillStyle=gl;g.beginPath();g.arc(x,y,22,0,Math.PI*2);g.fill();
    g.fillStyle='#ff2d55';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,6.5,0,Math.PI*2);g.fill();g.stroke();
  }
  if(chasing||LZ.pts.some(p=>p.t!=null))lzPaint();   // 펜 끝이 따라가는 중이거나 사라지는 중인 선이 있으면 계속 그린다
  else LZ.lt=0;
}
function lzAt(p,draw){   // p: 무대 좌표
  LZ.pt=p;
  if(draw){
    if(!LZ.tip){LZ.tip={x:p.x,y:p.y,vx:0,vy:0};LZ.acc=0;LZ.lt=0;LZ.pts.push({x:p.x,y:p.y,t:null,s:LZ.seq});}   // 새 획: 펜 끝을 누른 자리에
    LZ.tgt={x:p.x,y:p.y};
  }
  lzPaint();
}
function lzUp(touch){
  // 손을 떼면 펜 끝을 마지막 자리까지 마저 보내고(최대 0.3초분) 획을 닫는다
  if(LZ.tip){for(let n=0,now=performance.now();n<72&&lzStep(now+(n+1)*LZ_DT*1000);n++){}LZ.tip=null;}
  const t=performance.now();LZ.pts.forEach(p=>{if(p.t==null)p.t=t;});LZ.down=null;if(touch)LZ.pt=null;lzPaint();}
function lzTx(a,p){   // 레이저 움직임은 한 프레임씩 모아 다른 창에 보냄
  if(REMOTE||!LINK.on)return;
  LZ.q.push(p?[a,Math.round(p.x),Math.round(p.y)]:[a]);
  if(!LZ.qr)LZ.qr=requestAnimationFrame(()=>{LZ.qr=0;const q=LZ.q;LZ.q=[];lkTx({t:'lz',q});});
}
function lzRx(q){
  q.forEach(([a,x,y])=>{const p={x,y};
    if(a==='d'){LZ.seq++;LZ.tip=null;LZ.down='r';lzAt(p,true);}
    else if(a==='m')lzAt(p,LZ.down!=null);
    else if(a==='u'||a==='U')lzUp(a==='U');
    else if(a==='l'){LZ.pt=null;lzPaint();}
  });
}
function lzMount(){
  const cv=LZ.cv=document.createElement('canvas');cv.id='laser';document.body.appendChild(cv);
  LZ.g=cv.getContext('2d');
  const pt=e=>zvPoint(e.clientX,e.clientY);
  cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();LZ.down=e.pointerId;LZ.seq++;LZ.tip=null;cv.setPointerCapture(e.pointerId);const p=pt(e);lzAt(p,true);lzTx('d',p);});
  cv.addEventListener('pointermove',e=>{const p=pt(e);lzAt(p,LZ.down!=null);lzTx('m',p);});   // 펜 끝이 스프링으로 쫓아가므로 마지막 위치만 있으면 됨
  const up=e=>{
    if(e.pointerId!==LZ.down)return;
    const p=pt(e),touch=e.pointerType!=='mouse';lzAt(p,true);lzTx('m',p);lzUp(touch);lzTx(touch?'U':'u');
  };
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('pointerleave',()=>{if(LZ.down==null){LZ.pt=null;lzPaint();lzTx('l');}});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',()=>{if(LZ.on)lzSize();});
}

/* ═══ 돋보기(Z, 아래 도구 줄 버튼, 2026-11-17 교사 요청: 사진·시뮬레이션을 더 자세히 — designbookmark.com 'Glass lens'를 바꿔 씀) ═══
   둥근 유리 돋보기가 마우스(손가락)를 따라다니며 그 아래를 1.7배로 보여 주고, 누르고 있으면 2.4배. 원본 값 그대로: 따라가기 스프링 180/17, 배율 스프링 260/26,
   움직이는 쪽으로 살짝 기울기(최대 6°), 가장자리로 갈수록 조금 더 휘어 보이게 같은 그림 세 겹(1·1.05·1.12배). 테두리·그림자 없이 굴절 띠·빛 테두리·반사로만 유리처럼.
   돋보기 안 = 지금 장의 복사본: 장 안이 바뀌거나(MutationObserver) 움직이는 동안 최대 초당 30번 다시 복사하고, 등장 효과(WAAPI)로 보이게 된 상태(투명도·위치 등)·
   막대 값·캔버스 그림도 옮겨 넣는다. 켜져 있는 동안 화면을 눌러도 장이 넘어가지 않음(방향키·휠은 그대로). 손가락이면 손가락에 가리지 않게 조금 위에.
   레이저와 함께 켜지지 않음. 발표자 보기·프로젝터 창에서는 같은 자리에 보임(무대 좌표로 주고받음). Esc로 끔 */
const LS={on:false,el:null,view:null,boxes:[],catch:null,X:null,Y:null,Z:null,O:null,L:150,raf:0,lt:0,src:null,mo:null,dirty:true,ct:0,pairs:null,down:null,q:null,qr:0};
const LS_BEND=[1,1.05,1.12],LS_ZOOM=1.7,LS_PRESS=2.4;
function lsSize(){
  const r=vpR();Object.assign(LS.catch.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const sr=stage.getBoundingClientRect(),L=LS.L=Math.round(Math.max(120,Math.min(250,sr.width*.18)));   // 250px(교사 요청, 원본 150px). 발표자 보기처럼 무대가 작으면 무대 폭의 18%까지 줄임
  LS.el.style.width=LS.el.style.height=L+'px';
}
function lsSet(v){
  if(LS.on===v)return;
  lkTx({t:'lson',v});   // 받은 신호로 켤 때는 lkTx가 스스로 보내지 않음(REMOTE)
  if(v&&LZ.on)lzSet(false);
  LS.on=v;LS.catch.classList.toggle('on',v);LS.el.classList.toggle('on',v);
  const b=document.getElementById('b-lens');if(b)b.classList.toggle('on',v);
  if(v){lsSize();LS.dirty=true;LS.O.x=LS.O.t=0;lsKick();}
  else{LS.O.t=0;LS.boxes.forEach(b=>b.replaceChildren());LS.src=null;if(LS.mo){LS.mo.disconnect();LS.mo=null;}}
}
/* 지금 장을 복사해 세 겹에 넣는다. 등장 효과로 보이게 된 상태는 원본의 계산된 스타일을 옮겨 적음 */
function lsCopy(force){
  const sec=Deck.list[Deck.i];if(!sec)return;
  if(LS.src!==sec){if(LS.mo)LS.mo.disconnect();LS.src=sec;LS.mo=new MutationObserver(()=>{LS.dirty=true;});
    LS.mo.observe(sec,{subtree:true,childList:true,attributes:true,characterData:true});force=true;}
  const now=performance.now();
  const anims=document.getAnimations().filter(a=>{const t=a.effect&&a.effect.target;return t&&(t===sec||sec.contains(t));});
  const moving=anims.some(a=>a.playState==='running');
  if(force||((LS.dirty||moving)&&now-LS.ct>=33)){
    LS.dirty=false;LS.ct=now;
    const c=sec.cloneNode(true),path=el=>{const p=[];for(let e=el;e&&e!==sec;e=e.parentElement)p.unshift(Array.prototype.indexOf.call(e.parentElement.children,e));return p;};
    const at=p=>p.reduce((e,i)=>e&&e.children[i],c);
    new Set(anims.map(a=>a.effect.target)).forEach(t=>{const d=at(path(t));if(!d)return;const cs=getComputedStyle(t);
      ['opacity','transform','clipPath','filter','strokeDashoffset','visibility','translate','scale','rotate'].forEach(k=>{d.style[k]=cs[k];});});
    const fo=sec.querySelectorAll('input,select,textarea'),fc=c.querySelectorAll('input,select,textarea');
    fo.forEach((e,i)=>{if(fc[i]){fc[i].value=e.value;fc[i].checked=e.checked;}});
    // 복사본의 id는 그대로 둠: 수업 스타일(#s08 …)이 먹게. 엔진·장면 코드의 getElementById는 문서에서 먼저 나오는 원본을 찾음(돋보기는 body 맨 뒤)
    LS.boxes.forEach((b,i)=>b.replaceChildren(i?c.cloneNode(true):c));
    LS.pairs=[...sec.querySelectorAll('canvas')].map((cv,i)=>[cv,LS.boxes.map(b=>b.querySelectorAll('canvas')[i])]);
  }
  if(LS.pairs)LS.pairs.forEach(([cv,cs])=>cs.forEach(d=>{if(!d)return;try{const g=d.getContext('2d');g.clearRect(0,0,d.width,d.height);g.drawImage(cv,0,0);}catch(e){}}));
}
function lsKick(){if(!LS.raf){LS.lt=performance.now();LS.raf=requestAnimationFrame(lsLoop);}}
function lsLoop(now){
  LS.raf=0;const dt=Math.min((now-LS.lt)/1000,1/30)/4;LS.lt=now;
  const st=(s,k,c)=>{const a=-k*(s.x-s.t)-c*s.v;s.v+=a*dt;s.x+=s.v*dt;};
  for(let n=0;n<4;n++){st(LS.X,180,17);st(LS.Y,180,17);st(LS.Z,260,26);st(LS.O,420,32);}
  if(LS.on&&LS.O.x>.01)lsCopy(false);
  const L=LS.L,x=LS.X.x,y=LS.Y.x,sr=stage.getBoundingClientRect(),S=sr.width/SW,tilt=Math.max(-6,Math.min(6,LS.X.v/220));
  LS.el.style.opacity=Math.max(0,Math.min(1,LS.O.x)).toFixed(3);
  LS.el.style.transform='translate('+(x-L/2).toFixed(2)+'px,'+(y-L/2).toFixed(2)+'px) rotate('+tilt.toFixed(2)+'deg)';
  LS.view.style.transform='rotate('+(-tilt).toFixed(2)+'deg)';
  const ox=sr.left-(x-L/2),oy=sr.top-(y-L/2);
  LS.boxes.forEach((b,i)=>{b.style.transform='translate('+L/2+'px,'+L/2+'px) scale('+(LS.Z.x*LS_BEND[i]).toFixed(4)+') translate('+(ox-L/2).toFixed(2)+'px,'+(oy-L/2).toFixed(2)+'px) scale('+S.toFixed(5)+')';});
  if(LS.on||LS.O.x>.005)LS.raf=requestAnimationFrame(lsLoop);   // 켜져 있는 동안은 계속(시뮬레이션이 움직이면 따라감)
}
/* 화면 점 ↔ 무대 점 */
function lsGo(sx,sy,snap){LS.X.t=sx;LS.Y.t=sy;if(snap){LS.X.x=sx;LS.Y.x=sy;LS.X.v=LS.Y.v=0;}LS.O.t=1;lsKick();}
function lsTx(m){if(REMOTE||!LINK.on)return;LS.q=m;if(!LS.qr)LS.qr=requestAnimationFrame(()=>{LS.qr=0;lkTx(LS.q);});}
function lsRx(m){
  if(!LS.on)return;
  if(m.h){LS.O.t=0;lsKick();return;}
  const r=vpR(),S=FS*ZV.z,sx=r.left+r.width/2+ZV.x+m.x*S,sy=r.top+r.height/2+ZV.y+m.y*S;
  LS.Z.t=m.p?LS_PRESS:LS_ZOOM;lsGo(sx,sy,LS.O.x<.05);
}
function lsMount(){
  const el=LS.el=document.createElement('div');el.id='lens';el.setAttribute('aria-hidden','true');
  el.innerHTML='<div class="ls-view">'+LS_BEND.map((b,i)=>'<div class="ls-layer l'+i+'"><div class="ls-stage"></div></div>').join('')+'</div><div class="ls-glass"></div>';
  document.body.appendChild(el);LS.view=el.firstElementChild;LS.boxes=[...el.querySelectorAll('.ls-stage')];
  const cat=LS.catch=document.createElement('div');cat.id='lens-catch';document.body.appendChild(cat);
  const S0=(x,k)=>({x,v:0,t:x});LS.X=S0(innerWidth/2);LS.Y=S0(innerHeight/2);LS.Z=S0(LS_ZOOM);LS.O=S0(0);
  const aim=e=>{const up=e.pointerType==='touch'?LS.L*.75:0;return [e.clientX,e.clientY-up];};
  const send=(sx,sy,p)=>{const q=zvPoint(sx,sy);lsTx({t:'ls',x:Math.round(q.x),y:Math.round(q.y),p:!!p});};
  cat.addEventListener('pointermove',e=>{const [x,y]=aim(e);lsGo(x,y,LS.O.x<.05);send(x,y,LS.down!=null);});
  cat.addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();LS.down=e.pointerId;try{cat.setPointerCapture(e.pointerId);}catch(_){}
    LS.Z.t=LS_PRESS;const [x,y]=aim(e);lsGo(x,y,LS.O.x<.05);send(x,y,true);});
  const up=e=>{if(e.pointerId!==LS.down)return;LS.down=null;LS.Z.t=LS_ZOOM;const [x,y]=aim(e);send(x,y,false);lsKick();};
  cat.addEventListener('pointerup',up);cat.addEventListener('pointercancel',up);
  cat.addEventListener('pointerleave',()=>{if(LS.down==null){LS.O.t=0;lsKick();lsTx({t:'ls',h:1});}});
  cat.addEventListener('click',e=>e.stopPropagation());
  cat.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('resize',()=>{if(LS.on)lsSize();});
}

/* ═══ 프로젝터 창 연결(2026-10-27 교사 요청) ═══
   아이패드를 HDMI로 프로젝터에 이으면 아이패드 화면이 그대로 미러링되어(아이패드 화면 비율) 16:9 슬라이드가 작게 나온다.
   아이패드의 Safari·Chrome(둘 다 WebKit) 웹페이지는 외부 화면에만 따로 그릴 수 없으므로(Presentation API 없음),
   스테이지 매니저로 창 두 개를 쓴다: 프로젝터 창(?screen=1) = 슬라이드만, 이 창 = 발표자 보기.
   한 창에서 한 일(장·단계 넘기기, 장 안의 단추·막대·체크, 레이저, 그림 크게 보기, 부분 확대, 일시정지, 검은 화면)을
   다른 창이 그대로 따라 한다. 같은 브라우저의 같은 수업 창끼리 BroadcastChannel로 주고받고(서버 없음),
   그것이 안 되는 브라우저를 위해 localStorage 'storage' 이벤트를 예비 길로 함께 쓴다(BroadcastChannel로 받으면 예비 길은 끔). */
const ENG_CLS=['still','student','noans','print','paused','zoomed','pv','screen','thumb','oc'];
function lkPost(m){
  if(!LINK.on)return;
  m.$f=LINK.id;m.$n=++LINK.n;m.$r=ROLE;   // 봉투(보낸 창·순번·역할)는 $ 이름으로 — 내용 칸과 겹치지 않게
  if(LINK.ch)try{LINK.ch.postMessage(m);}catch(e){}
  if(LINK.ls)try{localStorage.setItem(LINK.key,JSON.stringify(m));}catch(e){}
}
function lkTx(m){if(REMOTE||QUIET||!LINK.on)return;LINK.at=performance.now();lkPost(m);}
/* 장면 코드용 연결 통로(2026-11-17, 3D 카메라 각도를 프로젝터 창에도): Deck.link.send(이름, 값) → 다른 창의 Deck.link.on(이름, 함수)가 받음.
   받는 동안(REMOTE)에는 다시 보내지 않으므로 서로 주고받으며 끝없이 도는 일이 없음. 연결된 창이 없으면 아무것도 하지 않음 */
const XH={};
Deck.link={send(k,d){lkTx({t:'x',k,d});},on(k,f){XH[k]=f;},get linked(){return !!LINK.on;},get remote(){return REMOTE;}};
function lkLinked(){const want=ROLE==='screen'?'main':'screen',now=Date.now();return Object.keys(LINK.peers).some(id=>{const p=LINK.peers[id];return p.r===want&&now-p.t<6500;});}
function lkCheck(){const on=lkLinked();if(on===LINK.was)return;LINK.was=on;
  if(ROLE==='main'&&on&&!PV)pvSet(true);   // 프로젝터 창이 연결되면 이 창은 발표자 보기로
  if(ROLE==='screen')scrSync(on);
  pvSync();
}
function uiPath(el){const sec=el.closest('.slide');if(!sec)return null;const p=[];for(let n=el;n&&n!==sec;n=n.parentElement)p.unshift(Array.prototype.indexOf.call(n.parentElement.children,n));return {i:Deck.list.indexOf(sec),p};}
function uiEl(i,p){let n=Deck.list[i];for(const j of p){if(!n)return null;n=n.children[j];}return n||null;}
function uiTx(el,ev){   // 장 안의 단추·막대·체크(직접 해 보기 등)를 다른 창에서도 똑같이
  if(REMOTE||QUIET||!LINK.on||!el||!el.closest||!el.closest('#stage > .slide'))return;
  if(ev!=='click'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))return;
  const P=uiPath(el);if(!P||P.i!==Deck.i)return;
  const m={t:'ui',i:P.i,p:P.p,e:ev};
  if(ev!=='click')m.v=(el.type==='checkbox'||el.type==='radio')?el.checked:el.value;
  lkTx(m);
}
function uiRx(m){
  if(m.i!==Deck.i)return;const el=uiEl(m.i,m.p);if(!el)return;
  if(m.e==='click'){el.click();return;}
  if(typeof m.v==='boolean')el.checked=m.v;else if(m.v!=null)el.value=m.v;
  el.dispatchEvent(new Event(m.e,{bubbles:true}));
}
function lkState(to){   // 새로 연 프로젝터 창이 지금 상태를 한 번에 맞추도록
  const sec=Deck.list[Deck.i];
  const ui=Array.from(sec.querySelectorAll('input,select,textarea')).map(el=>{const ck=el.type==='checkbox'||el.type==='radio';return {p:uiPath(el).p,e:(ck||el.tagName==='SELECT')?'change':'input',v:ck?el.checked:el.value};});
  return {t:'state',to,i:Deck.i,k:Deck.k,sp:[Deck.ctx.speed0,SPEED],ps:PAUSED,bk:blankEl.className,lz:LZ.on,zv:[ZV.z,ZV.x/FS,ZV.y/FS],
    pic:ZM?Array.from(sec.querySelectorAll('.pic')).indexOf(ZM.fig):-1,hc:Array.from(rootEl.classList).filter(c=>!ENG_CLS.includes(c)),ui};
}
async function lkApplyState(m){
  let pr;if(m.sp)SPEED=m.sp[0];REMOTE=true;try{pr=show(m.i,m.k,{instant:true});if(m.sp){Deck.ctx.speed0=m.sp[0];setSpeed(m.sp[1]);}}finally{REMOTE=false;}
  await pr;
  REMOTE=true;
  try{
    Array.from(rootEl.classList).forEach(c=>{if(!ENG_CLS.includes(c)&&!m.hc.includes(c))rootEl.classList.remove(c);});   // 수업 전용 상태(예: 조석 [실제 바다])
    m.hc.forEach(c=>rootEl.classList.add(c));
    (m.ui||[]).forEach(u=>uiRx({i:m.i,p:u.p,e:u.e,v:u.v}));
    setPause(!!m.ps);setBlank(m.bk||'');if(LZ.on!==!!m.lz)lzSet(!!m.lz);
    if(m.zv){ZV.z=m.zv[0];ZV.x=m.zv[1]*FS;ZV.y=m.zv[2]*FS;zvClamp();stApply(false);}
    if(m.pic>=0){const f=Deck.list[Deck.i].querySelectorAll('.pic')[m.pic];if(f)zoomOpen(f);}
  }finally{REMOTE=false;}
}
function lkDo(m){
  if(OV===1&&(m.t==='show'||m.t==='step'))ocEnd();   // 목차를 펼친 채 다른 창이 장을 넘기면 목차를 걷고 따라감
  switch(m.t){
    case 'show':show(m.i,m.k,m.o||{});break;
    case 'step':if(m.i===Deck.i&&m.k===Deck.k+1)stepTo(m.k);else if(m.i!==Deck.i||m.k!==Deck.k)show(m.i,m.k,{instant:true});break;
    case 'hurry':if(Deck.ctx&&Deck.ctx.isBusy())Deck.ctx.hurry();break;
    case 'pause':setPause(!!m.v);break;
    case 'speed':setSpeed(m.v);break;
    case 'blank':setBlank(m.c||'');break;
    case 'lzon':if(LZ.on!==!!m.v)lzSet(!!m.v);break;
    case 'lz':lzRx(m.q||[]);break;
    case 'lson':if(LS.on!==!!m.v)lsSet(!!m.v);break;
    case 'x':{const f=XH[m.k];if(f)try{f(m.d);}catch(e){console.error(e);}break;}   // 장면 코드가 보낸 값(Deck.link) — 예: 3D 카메라 각도
    case 'ls':lsRx(m);break;
    case 'zv':ZV.z=m.z;ZV.x=m.x*FS;ZV.y=m.y*FS;zvClamp();stApply(m.a);break;
    case 'pic':if(m.i===Deck.i&&!ZM){const f=Deck.list[Deck.i].querySelectorAll('.pic')[m.n];if(f)zoomOpen(f);}break;
    case 'picx':zoomClose(m.now);break;
    case 'ui':uiRx(m);break;
  }
}
function lkRx(m,bc){
  if(!m||typeof m!=='object'||m.$f===LINK.id||!LINK.on)return;
  if(bc)LINK.ls=false;   // BroadcastChannel로 받았으면 예비 길(localStorage)은 그만 씀
  if(m.$n<=(LINK.last[m.$f]||0))return;LINK.last[m.$f]=m.$n;   // 두 길로 온 같은 메시지는 한 번만
  if(m.t==='bye')delete LINK.peers[m.$f];else LINK.peers[m.$f]={r:m.$r,t:Date.now()};
  if(m.t==='hello'){if(ROLE==='main'&&m.$r==='screen')lkPost(lkState(m.$f));}
  else if(m.t==='state'){if(m.to===LINK.id)lkApplyState(m);}
  else if(m.t==='beat'){   // 혹시 놓친 명령이 있으면 발표자 창의 장·단계로 맞춤
    if(ROLE==='screen'&&m.$r==='main'&&(m.i!==Deck.i||m.k!==Deck.k)&&performance.now()-LINK.at>2500&&!OV){REMOTE=true;try{show(m.i,m.k,{instant:true});}finally{REMOTE=false;}}
  }
  else if(m.t!=='bye'){LINK.at=performance.now();REMOTE=true;try{lkDo(m);}catch(e){console.error(e);}finally{REMOTE=false;}}
  lkCheck();
}
let scrEl=null,scrT=0;
function scrSync(on){
  if(!scrEl)return;
  scrEl.classList.toggle('on',on);
  scrEl.querySelector('span').textContent=on?'발표자 창과 연결됨 · 이 창은 발표자 창을 따라 움직입니다':'발표자 창을 찾는 중…';
  scrShow();
}
/* 프로젝터 창 알림(전체 화면 단추가 들어 있음): 연결되면 4초 뒤 숨고, 이 창 위에서 포인터를 움직이거나 누르면 다시 나옴.
   연결 전이거나 포인터가 전체 화면 단추가 있는 알림 위에 있으면 숨지 않음. 이미 전체 화면이면 단추는 숨김 */
function scrShow(){
  if(!scrEl)return;
  const fsb=scrEl.querySelector('button'),fs=!!(document.fullscreenElement||document.webkitFullscreenElement);fsb.style.display=fs?'none':'';
  scrEl.classList.remove('hide');clearTimeout(scrT);
  if(scrEl.classList.contains('on')&&(fs||!scrEl.matches(':hover')))scrT=setTimeout(()=>scrEl.classList.add('hide'),4000);
}
function lkInit(){
  if(THUMB||STILL||STUDENT||rootEl.classList.contains('print'))return;
  LINK.on=true;
  try{LINK.ch=new BroadcastChannel(LINK.key);LINK.ch.onmessage=e=>lkRx(e.data,true);}catch(e){LINK.ch=null;}
  addEventListener('storage',e=>{if(e.key!==LINK.key||!e.newValue)return;let m=null;try{m=JSON.parse(e.newValue);}catch(_){}lkRx(m,false);});
  document.addEventListener('input',e=>uiTx(e.target,'input'),true);
  document.addEventListener('change',e=>uiTx(e.target,'change'),true);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)uiTx(b,'click');},true);
  setInterval(()=>{lkPost({t:'beat',i:Deck.i,k:Deck.k});lkCheck();},2000);
  addEventListener('pagehide',()=>lkPost({t:'bye'}));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)lkPost({t:'hello'});});   // 숨어 있던 창이 다시 보이면 상태를 다시 맞춤
  if(ROLE==='screen'){
    scrEl=document.createElement('div');scrEl.id='scr';
    scrEl.innerHTML='<i></i><span></span><button type="button">전체 화면</button>';
    const fsb=scrEl.querySelector('button'),rq=rootEl.requestFullscreen||rootEl.webkitRequestFullscreen;
    if(!rq){fsb.disabled=true;fsb.textContent='이 브라우저는 전체 화면 안 됨';}   // 전체 화면 기능이 없는 브라우저: 단추를 빼지 않고 안 된다고 보여 줌
    else fsb.onclick=e=>{e.stopPropagation();try{rq.call(rootEl);}catch(_){}clearTimeout(scrT);scrEl.classList.add('hide');};
    ['click','pointerdown','touchstart','touchend'].forEach(ev=>scrEl.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
    scrEl.addEventListener('pointerleave',()=>{if(!scrEl.classList.contains('hide'))scrShow();});   // 숨으면서 생긴 '나감'에는 다시 띄우지 않음(깜빡임 방지)
    ['pointermove','pointerdown'].forEach(ev=>addEventListener(ev,scrShow,{passive:true}));   // 포인터를 움직이거나 누르면 알림이 다시 나옴
    document.body.appendChild(scrEl);scrSync(false);
  }
  lkPost({t:'hello'});
}

/* ═══ 발표자 보기(V, 2026-10-27 교사 요청 · 2026-11-03 배치 바꿈) ═══
   이 창(노트북·아이패드)에 위 도구 줄, 지금 장(그대로 누르고 조작), 다음·이전 장 미리보기, 넘기기 단추 넷, 아래 칸(단계 · 발표자 노트 탭)을 놓는다.
   지금 장은 무대 칸(#viewport)을 그 자리로 옮겨 그리고, 미리보기(다음·이전 장, 단계 칸)는 같은 수업을 ?thumb=1(정지 화면, 다 그린 뒤 멈춤)로 띄운 작은 창.
   가로 창: 지금 장 | 이전·다음 장(오른쪽 위 = 이전 장, 아래 = 다음 장) · 아래 칸 | 단추 넷(2×2). 세로 창: 지금 장 → 이전 장 | 다음 장 → 단계 단추 → 장 단추 → 아래 칸.
   단계 칸은 칸 높이를 꽉 채우되 지금·다음 두 칸은 다 보이게 하고, 넘치면 옆으로 밀어 보며 단계를 넘기면 지금 단계가 왼쪽에 오게 따라감.
   프로젝터 창이 연결되면 저절로 켜지고, V·도구 모음 단추로 켜고 끈다 */
let pvEl=null,pvT0=0,pvIv=0,pvLastI=-1,pvNT=false,pvSI=-1,pvFK='',pvSX=null,pvSY=null,pvFrame=null,pvRaf=0;   // pvSX·pvSY: 경계선으로 바꾼 비율(없으면 원본) · pvFrame: 끌 때 쓰는 배치 값
let pvFS=1,pvFB=22;const PVF='deck-pv-notefont';try{const v=+localStorage.getItem(PVF);if(v>=.7&&v<=2)pvFS=v;}catch(e){}   // 노트 글자 크기 배율(1 = 기본)·기본 크기 — 이 브라우저에 기억
const PVK='deck-pv-split';try{const o=JSON.parse(localStorage.getItem(PVK)||'null');if(o&&o.x>0&&o.y>0){pvSX=o.x;pvSY=o.y;}}catch(e){}   // 바꾼 비율은 이 브라우저에 기억(다른 수업·새로 고침에도)
//   // pvNT: 노트 탭이 열림 · pvSI: 단계 칸이 그리는 장 · pvFK: 단계 칸이 마지막으로 따라간 '장:단계'
const PVI={
  scr:'<svg viewBox="0 0 20 20"><rect x="2.5" y="3.5" width="15" height="10" rx="1.5"/><path d="M7 17h6M10 13.5V17"/></svg>',
  mk:'<svg viewBox="0 0 20 20"><path d="M5.5 3h9v14l-4.5-3.5L5.5 17z"/></svg>',
  ov:'<svg viewBox="0 0 20 20"><rect x="3" y="3" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1"/></svg>',
  lz:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3"/></svg>',
  ps:'<svg viewBox="0 0 20 20"><path d="M7 4.5v11M13 4.5v11"/></svg>',
  sd:'<svg viewBox="0 0 20 20"><path d="M4.6 15.5a7 7 0 1 1 10.8 0M10 11.2l3.2-4"/></svg>',
  bk:'<svg viewBox="0 0 20 20"><rect x="3" y="4.5" width="14" height="11" rx="1.5"/><path d="M6 8l8 4M14 8l-8 4"/></svg>',
  x:'<svg viewBox="0 0 20 20"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
  pp:'<svg viewBox="0 0 20 20"><path d="M10 5l-5 5 5 5M16 5l-5 5 5 5"/></svg>',
  np:'<svg viewBox="0 0 20 20"><path d="M4 5l5 5-5 5M10 5l5 5-5 5"/></svg>',
  rs:'<svg viewBox="0 0 20 20"><path d="M4.5 10a5.5 5.5 0 1 0 1.6-3.9M4.5 3.8v3.3h3.3"/></svg>'
};
function pvBuild(){
  pvEl=document.createElement('div');pvEl.id='pv';
  const tool=(c,t,ic)=>'<button type="button" class="'+c+'" title="'+t+'">'+PVI[ic]+'<span>'+t+'</span></button>';
  const touch=navigator.maxTouchPoints>0;
  pvEl.innerHTML=
    '<div class="pv-top"><div class="pv-link"><i></i><span></span></div>'+
    '<a class="pv-open" target="_blank">'+PVI.scr+'<span>프로젝터 창 열기</span></a><span class="pv-sp"></span>'+
    '<div class="pv-time"><span>경과</span><button type="button" class="pv-el" title="누르면 0부터 다시">0:00</button><span class="pv-clock"></span></div>'+
    '<div class="pv-tools">'+tool('pv-ov','목차','ov')+tool('pv-mk','책갈피','mk')+tool('pv-lz','레이저','lz')+tool('pv-ps','멈춤','ps')+tool('pv-sd','움직임 빠르기','sd')+tool('pv-bk','화면 끄기','bk')+tool('pv-rs','비율 원래대로','rs')+tool('pv-x','닫기','x')+'</div></div>'+
    '<div class="pv-lab pv-lc"><span class="k">지금</span><b class="pv-pos"></b><em class="pv-t"></em><span class="pv-badge ps">멈춤</span><span class="pv-badge bk">프로젝터 화면 꺼짐</span><span class="pv-dots"></span></div>'+
    '<div class="pv-lab pv-ln"><span class="k">다음 장</span><em></em></div>'+
    '<div class="pv-fr pv-fn"><iframe title="다음 장 미리보기" tabindex="-1" aria-hidden="true"></iframe><div class="none">마지막 장입니다</div></div>'+
    '<div class="pv-lab pv-lp"><span class="k">이전 장</span><em></em></div>'+
    '<div class="pv-fr pv-fp"><iframe title="이전 장 미리보기" tabindex="-1" aria-hidden="true"></iframe><div class="none">첫 장입니다</div></div>'+
    '<button type="button" class="pv-b pv-pr"><span>◀ 이전</span><span class="ks"><kbd>←</kbd></span></button>'+
    '<button type="button" class="pv-b pv-nx"><span>다음 ▶</span><small></small><span class="ks"><kbd>→</kbd></span></button>'+
    '<button type="button" class="pv-b pg pv-pp"><span class="t">'+PVI.pp+'이전 장</span><span class="ks"><kbd>↑</kbd><kbd>Shift ←</kbd><kbd>휠 ▲</kbd></span></button>'+
    '<button type="button" class="pv-b pg pv-np"><span class="t">다음 장'+PVI.np+'</span><span class="ks"><kbd>↓</kbd><kbd>Shift →</kbd><kbd>휠 ▼</kbd></span></button>'+
    '<div class="pv-notes"><div class="pv-tabs"><button type="button" class="pv-tst"><span>단계</span><b></b></button><button type="button" class="pv-tnt"><span>발표자<br>노트</span><kbd>N</kbd></button></div>'+
    '<div class="pv-steps"><div class="pv-none">이 장은 단계가 없습니다</div></div><div class="pv-nt"></div>'+
    '<div class="pv-fs" title="발표자 노트 글자 크기"><span class="s">가</span><input type="range" min="0.7" max="2" step="0.05" aria-label="발표자 노트 글자 크기"><span class="l">가</span><b></b><button type="button">기본</button></div></div>'+
    '<div class="pv-split pv-sv" title="끌어서 왼쪽·오른쪽 비율 바꾸기"></div><div class="pv-split pv-sh" title="끌어서 위·아래 비율 바꾸기"></div>';
  document.body.appendChild(pvEl);
  const $=q=>pvEl.querySelector(q);
  $('.pv-open').addEventListener('click',e=>{   // 컴퓨터: 따로 떨어진 창으로 열기 · 아이패드: 길게 눌러 ‘새 창에서 열기’(그냥 누르면 새 탭)
    if(touch)return;
    e.preventDefault();window.open(e.currentTarget.href,'deck-screen','popup=yes,width=1280,height=720');
  });
  $('.pv-el').onclick=()=>{pvT0=Date.now();pvTick();};
  $('.pv-ov').onclick=()=>{OV?closeToc():openToc();};
  $('.pv-mk').onclick=()=>openMark();   // 책갈피(2026-10-29: 아이패드에는 M 키가 없어 발표자 보기에서도 버튼으로)
  $('.pv-lz').onclick=()=>lzSet(!LZ.on);
  $('.pv-ps').onclick=()=>setPause(!PAUSED);
  $('.pv-sd').onclick=e=>openSpeed(e.currentTarget);
  $('.pv-bk').onclick=()=>setBlank(blankEl.className?'':'black');
  $('.pv-x').onclick=()=>pvSet(false);
  $('.pv-pr').onclick=()=>prev();
  $('.pv-nx').onclick=()=>next();
  $('.pv-pp').onclick=()=>prevPage();
  $('.pv-np').onclick=()=>nextPage();
  $('.pv-tst').onclick=()=>pvTab(false);
  $('.pv-tnt').onclick=()=>pvTab(true);
  $('.pv-rs').onclick=()=>pvSplitReset();
  const fsr=$('.pv-fs input');fsr.value=pvFS;fsr.addEventListener('input',()=>pvFontSet(+fsr.value));fsr.addEventListener('change',()=>fsr.blur());   // 놓으면 초점을 빼서 방향키가 장을 넘기게
  $('.pv-fs button').onclick=()=>pvFontSet(1);
  $('.pv-steps').addEventListener('click',e=>{   // 단계 칸을 누르면 그 단계로(바로 다음 단계는 → 키처럼 움직이며 넘어감)
    const d=e.target.closest('.pv-st');if(!d||OV)return;const k=+d.dataset.k;
    if(k===Deck.k+1)next();else if(k!==Deck.k)show(Deck.i,k,{instant:true});
  });
  pvEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b)b.blur();});   // 누른 단추에 초점이 남아 Space가 단추를 다시 누르지 않게
  [['.pv-fn',1],['.pv-fp',-1]].forEach(([q,d])=>{
    const box=$(q),fr=box.querySelector('iframe');
    fr.addEventListener('load',()=>{if(!fr.getAttribute('src'))return;box.__ready=true;box.__busy=false;box.classList.add('ready');
      const j=box.__want;box.__want=null;if(j!=null&&j!==box.__at)pvThumb(box,j);});
    box.onclick=()=>{const j=+box.dataset.j;if(!(j>=0))return;if(d>0)show(j,0);else show(j,stepsOf(Deck.list[j]),{instant:true});};   // 다음 장은 처음부터, 이전 장은 다 나온 상태로
  });
  pvSI=-1;pvFK='';pvTab(pvNT);pvSplitInit();
}
function pvSplitInit(){   // 경계선 끌기(2026-11-05 교사 요청): 마우스·손가락으로 끌면 비율이 바뀌고, 놓으면 이 브라우저에 기억
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
  pvEl.querySelectorAll('.pv-split').forEach(h=>{
    const vx=h.classList.contains('pv-sv');
    h.addEventListener('pointerdown',e=>{
      if(!pvFrame)return;e.preventDefault();e.stopPropagation();try{h.setPointerCapture(e.pointerId);}catch(_){}
      h.classList.add('on');rootEl.classList.add(vx?'pv-dragx':'pv-dragy');
      if(pvSX==null||pvSY==null){pvSX=pvFrame.sx0;pvSY=pvFrame.sy0;}   // 처음 끌 때는 원본 비율에서 시작
      const mv=ev=>{const F=pvFrame;
        if(vx)pvSX=cl((ev.clientX-F.x0-F.G/2)/F.FW,.4,1-Math.max(220,F.FW*.15)/F.FW);   // 왼쪽 40% 이상, 오른쪽 220px·15% 이상
        else pvSY=cl((ev.clientY-F.TB-F.G/2)/F.AH,(F.L+150)/F.AH,(F.AH-140)/F.AH);   // 지금 장 150px 이상, 아래 칸 140px 이상
        if(!pvRaf)pvRaf=requestAnimationFrame(()=>{pvRaf=0;pvLayout();fit();});};
      const up=()=>{h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);
        h.classList.remove('on');rootEl.classList.remove('pv-dragx','pv-dragy');try{localStorage.setItem(PVK,JSON.stringify({x:pvSX,y:pvSY}));}catch(_){}};
      h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
    });
  });
}
function pvFontApply(){   // 노트 글자 크기 적용 + 슬라이더 표시(px, '기본' 단추)
  if(!pvEl)return;const px=Math.round(pvFB*pvFS),f=pvEl.querySelector('.pv-fs'),i=f.querySelector('input');
  pvEl.style.setProperty('--pvf',px+'px');f.classList.toggle('chg',Math.abs(pvFS-1)>.001);f.querySelector('b').textContent=px+'px';if(+i.value!==pvFS)i.value=pvFS;
}
function pvFontSet(v){pvFS=Math.max(.7,Math.min(2,v));try{if(Math.abs(pvFS-1)<.001)localStorage.removeItem(PVF);else localStorage.setItem(PVF,String(pvFS));}catch(e){}pvFontApply();}   // 노트 글자 크기 슬라이더(기본 = ×1)
function pvSplitReset(){pvSX=pvSY=null;try{localStorage.removeItem(PVK);}catch(e){}pvLayout();fit();}   // 비율 원래대로
/* 미리보기 창을 i장 k단계로: 같은 출처면 바로 Deck.go를 부르고, HTML 파일을 직접 연 경우(file://)처럼
   Chrome이 창 사이 접근을 막으면 postMessage로 보낸다(미리보기 창은 아래 'message'를 받아 Deck.go). */
function pvCall(fr,i,k,na){   // na: 빈칸 답 가리기(목차의 미리보기만 줌)
  const w=fr.contentWindow;if(!w)return false;
  let ok=false,blocked=false;try{ok=!!(w.Deck&&w.Deck.go);}catch(e){blocked=true;}   // 출처가 다르면 w.Deck을 읽는 순간 막힘
  if(ok){try{w.Deck.go(i,k,{instant:true});}catch(e){}return true;}                 // 웹사이트(같은 출처): 예전과 똑같이
  if(blocked){try{w.postMessage({deckPv:1,i,k,na},'*');return true;}catch(e){}}         // 파일로 연 경우만 메시지로
  return false;                                                                      // 그 밖에는 예전처럼 주소로 다시 불러옴
}
if(THUMB)addEventListener('message',e=>{const d=e.data;if(e.source===parent&&d&&d.deckPv===1&&Deck.go){if(d.na!=null)rootEl.classList.toggle('noans',d.na);Deck.go(d.i,d.k,{instant:true});}});
function pvThumb(box,j){
  const ok=j>=0&&j<Deck.list.length;
  box.classList.toggle('empty',!ok);box.dataset.j=ok?j:-1;
  if(!ok)return;
  if(box.__busy){box.__want=j;return;}
  if(box.__at===j)return;
  const fr=box.querySelector('iframe');
  if(box.__ready&&pvCall(fr,j,99))box.__at=j;
  else{box.__busy=true;box.__at=j;fr.src=location.pathname+'?thumb=1&still=1&s=1&k=99#'+(j+1);}
}
function pvTick(){
  if(!pvEl)return;
  const s=Math.floor((Date.now()-pvT0)/1000),hh=Math.floor(s/3600),mm=Math.floor(s/60)%60,ss=s%60,d=new Date(),p2=v=>String(v).padStart(2,'0');
  pvEl.querySelector('.pv-el').textContent=(hh?hh+':'+p2(mm):mm)+':'+p2(ss);
  pvEl.querySelector('.pv-clock').textContent=p2(d.getHours())+':'+p2(d.getMinutes());
}
function pvTab(v){   // 아래 칸 탭: 단계 ↔ 발표자 노트(N). 고른 탭은 장을 넘겨도 그대로
  pvNT=!!v;if(!pvEl)return;
  pvEl.querySelector('.pv-notes').classList.toggle('tn',pvNT);
  pvEl.querySelector('.pv-tst').classList.toggle('on',!pvNT);pvEl.querySelector('.pv-tnt').classList.toggle('on',pvNT);
  if(!pvNT){pvStepsFit();pvFollow(false);}
}
function pvSlot(box){   // 단계 칸 하나(미리보기 창 하나). 장이 바뀌어도 지우지 않고 다시 씀
  const d=document.createElement('div');d.className='pv-st';
  d.innerHTML='<iframe title="단계 미리보기" tabindex="-1" aria-hidden="true"></iframe>';
  const fr=d.firstChild;
  fr.addEventListener('load',()=>{if(!fr.getAttribute('src'))return;d.__ready=true;d.__busy=false;d.classList.add('ready');
    const w=d.__want;d.__want=null;if(w)pvGo(d,w[0],w[1]);});
  box.appendChild(d);return d;
}
function pvGo(d,i,k){   // 단계 칸 d를 i장 k단계로(이미 열린 미리보기 창이면 Deck.go로 바꾸고, 아니면 주소로 연다)
  if(d.__busy){d.__want=[i,k];return;}
  if(d.__i===i&&d.__k===k)return;
  d.__i=i;d.__k=k;
  const fr=d.firstChild;
  if(!(d.__ready&&pvCall(fr,i,k))){d.__busy=true;fr.src=location.pathname+'?thumb=1&still=1&s=1&k='+k+'#'+(i+1);}
}
function pvSteps(){   // 장이 바뀌면 칸 수를 맞추고 각 칸을 그 장의 k단계로, 단계가 바뀌면 표시만 바꾼다
  const box=pvEl.querySelector('.pv-steps'),i=Deck.i,st=stepsOf(Deck.list[i]),n=st?st+1:0,slots=[...box.querySelectorAll('.pv-st')];
  if(i!==pvSI){
    pvSI=i;
    while(slots.length<n)slots.push(pvSlot(box));
    slots.forEach((d,k)=>{d.hidden=k>=n;if(k<n){d.dataset.k=k;pvGo(d,i,k);}});
    box.querySelector('.pv-none').hidden=n>0;
    pvStepsFit();
  }
  slots.forEach((d,k)=>{d.classList.toggle('done',k<Deck.k);d.classList.toggle('now',k===Deck.k);d.classList.toggle('nx',k===Deck.k+1);});
  const fk=i+':'+Deck.k;if(fk!==pvFK){const same=pvFK.split(':')[0]===String(i);pvFK=fk;pvFollow(same);}
}
function pvStepsFit(){   // 단계 칸 크기: 다 들어가면 가운데로, 아니면 높이를 꽉 채우되 지금·다음 두 칸은 다 보이게
  if(!pvEl||pvNT)return;
  const box=pvEl.querySelector('.pv-steps'),slots=[...box.querySelectorAll('.pv-st:not([hidden])')],n=slots.length;if(!n)return;
  const cs=getComputedStyle(box),r=box.getBoundingClientRect(),g=8,iw=r.width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  let ih=r.height-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const size=()=>Math.max(60,Math.floor(Math.max(Math.min((iw-(n-1)*g)/n,ih*16/9),Math.min(ih*16/9,(iw-g)/2)))-1);
  const set=w=>{box.classList.toggle('fit',w*n+g*(n-1)<=iw+1);slots.forEach(d=>{d.style.width=w+'px';d.style.height=(w*9/16).toFixed(1)+'px';});};
  set(size());
  const sb=box.offsetHeight-box.clientHeight;if(sb>0){ih-=sb;set(size());}   // 옆 스크롤 막대가 자리를 차지하는 브라우저
}
function pvFollow(sm){   // 지금 단계가 왼쪽에 오게 옆으로 민다(지금·다음 두 칸이 다 보일 자리가 남으면 앞 단계도 조금 보이게)
  if(!pvEl||pvNT)return;
  const box=pvEl.querySelector('.pv-steps'),c=box.querySelector('.pv-st.now');if(!c||box.classList.contains('fit'))return;
  const w=c.offsetWidth,peek=+c.dataset.k>0?Math.max(0,Math.min(w*.3,box.clientWidth-8-2*w-16)):0;
  box.scrollTo({left:Math.max(0,c.offsetLeft-4-peek),behavior:sm?'smooth':'auto'});
}
function pvSync(){
  if(!pvEl||Deck.i<0)return;
  const $=q=>pvEl.querySelector(q),n=Deck.list.length,i=Deck.i,sec=Deck.list[i],st=stepsOf(sec),T=j=>(j+1)+'. '+(Deck.list[j].dataset.title||''),on=lkLinked();
  pvEl.classList.toggle('linked',on);
  $('.pv-link').classList.toggle('on',on);$('.pv-link span').textContent=on?'프로젝터 연결됨':'프로젝터 창 없음';
  $('.pv-open').href=location.pathname+'?screen=1#'+(i+1);
  $('.pv-pos').textContent=(i+1)+' / '+n;$('.pv-t').textContent=sec.dataset.title||'';
  $('.pv-mk').classList.toggle('on',readMarks().some(p=>p.i===i));   // 이 장에 책갈피가 있으면 노랗게(아래 메뉴와 같음)
  let d='';for(let j=0;j<st;j++)d+='<i'+(j<Deck.k?' class="on"':'')+'></i>';
  $('.pv-dots').innerHTML=st?d+'<span>단계 '+Deck.k+' / '+st+'</span>':'';
  $('.pv-badge.ps').classList.toggle('show',PAUSED);$('.pv-badge.bk').classList.toggle('show',!!blankEl.className);
  $('.pv-ln em').textContent=i<n-1?T(i+1):'';$('.pv-lp em').textContent=i>0?T(i-1):'';
  pvThumb($('.pv-fn'),i+1);pvThumb($('.pv-fp'),i-1);
  if(i!==pvLastI){pvLastI=i;const t=sec.dataset.notes||'',nt=$('.pv-nt');nt.textContent=t||'이 장에는 노트가 없습니다.';nt.classList.toggle('empty',!t);nt.scrollTop=0;}
  const last=i===n-1&&Deck.k>=st,first=i===0&&Deck.k===0;
  $('.pv-pr').disabled=first;$('.pv-nx').disabled=last;$('.pv-pp').disabled=first;$('.pv-np').disabled=i===n-1;
  $('.pv-nx small').textContent=Deck.k<st?'단계 '+(Deck.k+1)+' / '+st:(last?'마지막 장':'다음 장으로');
  $('.pv-tst b').textContent=st?Deck.k+' / '+st:'';
  $('.pv-lz').classList.toggle('on',LZ.on);$('.pv-ps').classList.toggle('on',PAUSED);$('.pv-sd').classList.toggle('on',SPEED!==1);$('.pv-sd span').textContent=SPEED+'배속';$('.pv-bk').classList.toggle('on',!!blankEl.className);
  pvSteps();
}
function pvLayout(){
  if(!PV||!pvEl)return;
  const W=innerWidth,H=innerHeight,P=Math.round(Math.min(16,Math.max(8,W*.008))),G=P,TB=56,L=32,f=v=>v.toFixed(1)+'px';
  const put=(q,x,y,w,h)=>{const e=pvEl.querySelector(q);e.style.left=f(x);e.style.top=f(y);e.style.width=f(w);e.style.height=f(h);};
  const row=v=>pvEl.querySelectorAll('.pv-b').forEach(e=>e.classList.toggle('row',v));
  let cur;
  if(W/H>=1.15){   // 가로 창: 지금 장 | 이전·다음 장(오른쪽 위아래) · 아래 칸 | 단추 넷(2×2). 경계선 두 개를 끌어 비율을 바꿈(2026-11-05)
    const U=W-2*P-G,PM=Math.max(190,H*.22);   // PM: 아래 칸 최소 높이
    let R=(U-(L+G)*16/9)/3,C=U-R;   // 원본 비율: 두 미리보기 높이 합 = 지금 장 높이
    const av=H-TB-L-G-PM-P;if(C*9/16>av){C=av*16/9;R=(C-(L+G)*16/9)/2;}
    const x0=(W-C-G-R)/2,FW=C+R,AH=H-P-TB-G;   // FW: 왼쪽+오른쪽 너비 · AH: 위 칸+아래 칸 높이
    let top=L+C*9/16;pvFrame={x0,FW,AH,TB,G,L,sx0:C/FW,sy0:top/AH};
    const custom=pvSX!=null&&pvSY!=null;if(custom){C=FW*pvSX;R=FW-C;top=AH*pvSY;}   // 경계선으로 바꾼 비율
    const ch=Math.min(top-L,C*9/16),cw=ch*16/9,rh=Math.min(R*9/16,(top-2*L-G)/2),rw=rh*16/9,xr=x0+C+G,xp=xr+(R-rw)/2,yb=TB+top+G,bh=H-P-yb,bw=(R-G)/2,b1=(bh-G)*.58,b2=bh-G-b1;
    cur={x:x0+(C-cw)/2,y:TB+L,w:cw,h:ch};   // 칸이 16:9보다 넓으면 지금 장은 가운데로
    put('.pv-top',x0,0,C+G+R,TB);put('.pv-lc',cur.x,TB,cw,L);   // 이름표는 그림에 맞춰
    put('.pv-lp',xp,TB,rw,L);put('.pv-fp',xp,TB+L,rw,rh);put('.pv-ln',xp,TB+L+rh+G,rw,L);put('.pv-fn',xp,TB+2*L+rh+G,rw,rh);   // 위 = 이전 장, 아래 = 다음 장(2026-11-03 교사 요청)
    put('.pv-pr',xr,yb,bw,b1);put('.pv-nx',xr+bw+G,yb,bw,b1);put('.pv-pp',xr,yb+b1+G,bw,b2);put('.pv-np',xr+bw+G,yb+b1+G,bw,b2);
    put('.pv-notes',x0,yb,C,bh);row(false);
    const hs=Math.max(G,14);put('.pv-sv',x0+C+G/2-hs/2,TB,hs,H-P-TB);put('.pv-sh',x0,TB+top+G/2-hs/2,FW+G,hs);   // 경계선 손잡이(잡기 쉽게 14px 이상)
    pvEl.classList.toggle('custom',custom);pvEl.classList.remove('pt');
  }else{   // 세로 창: 지금 장 → 이전 장 | 다음 장 → [◀ 이전][다음 ▶] → [이전 장][다음 장] → 아래 칸. 높이가 모자라면 미리보기부터, 그래도 모자라면 지금 장도 줄임
    const N1=60,N2=50,av=H-(TB+2*L+5*G+N1+N2+Math.max(160,H*.18)+P),tf=c=>(c-G)/2*9/16;
    let C=W-2*P,k=1;
    if(C*9/16+tf(C)>av){k=Math.max(.55,(av-C*9/16)/tf(C));if(C*9/16+k*tf(C)>av)C=(av+k*G/2*9/16)/(9/16*(1+k/2));}
    const ch=C*9/16,x0=(W-C)/2,hw=(C-G)/2,tw=k*hw,th=tw*9/16;
    let y=TB;put('.pv-top',P,0,W-2*P,TB);put('.pv-lc',x0,y,C,L);y+=L;cur={x:x0,y,w:C,h:ch};y+=ch+G;
    put('.pv-lp',x0,y,hw,L);put('.pv-ln',x0+hw+G,y,hw,L);y+=L;
    put('.pv-fp',x0,y,tw,th);put('.pv-fn',x0+hw+G,y,tw,th);y+=th+G;
    put('.pv-pr',x0,y,hw,N1);put('.pv-nx',x0+hw+G,y,hw,N1);y+=N1+G;
    put('.pv-pp',x0,y,hw,N2);put('.pv-np',x0+hw+G,y,hw,N2);y+=N2+G;
    put('.pv-notes',x0,y,C,H-P-y);row(true);
    pvEl.classList.add('pt');pvEl.classList.remove('custom');pvFrame=null;
  }
  Object.assign(viewport.style,{left:f(cur.x),top:f(cur.y),width:f(cur.w),height:f(cur.h),right:'auto',bottom:'auto'});
  if(zbadge){zbadge.style.left=f(cur.x+cur.w/2);zbadge.style.top=f(cur.y+10);}
  pvFB=Math.max(16,Math.min(22,W/60));pvFontApply();   // 노트 글자 크기 = 창 너비에 맞춘 기본 크기(16~22px) × 글자 크기 막대 배율. 경계선을 움직여도 바뀌지 않게 창 크기에만 맞춤(2026-11-05: 지금 장·노트 칸 너비에 맞췄을 때는 가로줄·세로줄을 움직이면 글자가 작아졌음)
  pvStepsFit();pvFollow(false);
}
function pvSet(v){
  if(v===PV)return;
  if(v&&(ROLE!=='main'||STUDENT||STILL))return;
  if(OV===1)closeToc();
  PV=v;rootEl.classList.toggle('pv',v);
  if(v){pvBuild();pvLastI=-1;pvT0=Date.now();pvIv=setInterval(pvTick,1000);pvTick();}
  else{clearInterval(pvIv);pvEl.remove();pvEl=null;viewport.style.cssText='';if(zbadge){zbadge.style.left='';zbadge.style.top='';}}
  pvLayout();fit();if(LZ.on)lzSize();pvSync();
  const b=document.getElementById('b-pv');if(b)b.classList.toggle('on',v);
}

// ── 학생용 인쇄의 QR 상자: 같은 폴더의 vendor/qrcodegen/qrcodegen.js(MIT)를 불러와 SVG 로 그림 ──
const QR_ORIGIN='https://earth.esbest.net';
function qrLib(){
  if(window.qrcodegen)return window.qrcodegen;
  try{const x=new XMLHttpRequest();x.open('GET',ENG_DIR+'vendor/qrcodegen/qrcodegen.js',false);x.send();
    if(x.status===200||(x.status===0&&x.responseText))(0,eval)(x.responseText+'\n;window.qrcodegen=qrcodegen;');}catch(e){}
  return window.qrcodegen||null;
}
function qrMount(){
  const marked=Array.from(stage.querySelectorAll(':scope > .slide[data-qr]'));if(!marked.length)return;
  const mu=document.querySelector('meta[name="qr-unit"]'),unit=mu&&mu.content.trim(),lib=qrLib();
  if(!unit||!lib){console.warn('QR 상자를 만들 수 없음: '+(!unit?'<meta name="qr-unit"> 없음':'QR 생성 코드를 못 불러옴'));return;}
  marked.forEach(sec=>{
    const target=sec.dataset.qr||sec.id,url=QR_ORIGIN+'/qr/#'+unit+'.'+target;
    const q=lib.QrCode.encodeText(url,lib.QrCode.Ecc.LOW),n=q.size;let d='';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.getModule(x,y))d+='M'+x+' '+y+'h1v1h-1z';
    const note=sec.dataset.qrText||(target===sec.id?'이 장을 직접 해 볼 수 있어요':'다음 장에 있어요');
    const box=document.createElement('div');box.className='qrbox';
    box.innerHTML='<div class="qt"><b>직접 해 보기</b><span class="qn"></span><span class="qh">QR을 찍어 보세요</span></div>'
      +'<svg viewBox="0 0 '+n+' '+n+'" aria-hidden="true"><path d="'+d+'" fill="#000"/></svg>';
    box.querySelector('.qn').textContent=note;
    sec.appendChild(box);
  });
}
Deck.start=function(){
  stage=document.getElementById('stage');viewport=document.getElementById('viewport');
  /* 배속일 때는 장 안의 CSS transition(지난 문장이 흐려지거나 자리를 옮기는 것)도 같은 배속으로 — 새 글이 먼저 나와 겹치지 않게 */
  stage.addEventListener('transitionrun',e=>{const c=Deck.ctx,t=e.target;if(c&&c.speed!==1&&t!==c.root&&c.root.contains(t))t.getAnimations().forEach(a=>{if(a.transitionProperty)a.playbackRate=c.speed;});});
  hud=document.getElementById('hud');progI=document.querySelector('#progress i');dotsEl=document.getElementById('stepdots');if(!THUMB&&!STILL){setInterval(turtle,700);Deck.link.on('slowq',v=>{scrSlow=!!v;turtle();});}
  countEl=document.getElementById('count');notesEl=document.getElementById('notes');notesT=document.getElementById('notes-t');notesP=document.getElementById('notes-p');
  helpEl=document.getElementById('help');blankEl=document.getElementById('blank');
  // ?print=1: 레이저 인쇄용 — 어두운 장도 흰 배경(light)으로 바꾼다
  if(rootEl.classList.contains('print'))stage.querySelectorAll(':scope > .slide').forEach(sec=>{
    if(/black|dark|graphite/.test(sec.dataset.tile)){sec.dataset.tile='light';sec.classList.add('was-dark');}
  });
  Deck.list=Array.from(stage.querySelectorAll(':scope > .slide'));
  // ?print=1 학생용 인쇄: data-qr 가 있는 장에 '이 장(또는 data-qr 가 가리키는 장)을 휴대폰으로 열어 보는' QR 상자를 넣는다(2026-12-13 교사 요청 — 직접 해 보기·움직이는 장).
  // QR 주소 = https://earth.esbest.net/qr/#단원키.장id → qr/index.html 이 그 수업의 그 장(?s=1 학생 모드)으로 보냄. 단원키는 <meta name="qr-unit" content="c">.
  if(rootEl.classList.contains('print'))qrMount();
  pkHold();   // 수업 코드가 미리 그려 둔 그림까지
  Deck.list.forEach(sec=>{
    sec.__pics=[...new Set(pkHeld(sec).map(pkUrl))];
    sec.querySelectorAll('[data-fx="draw"]').forEach(el=>{
      (el.matches(GEOM)?[el]:Array.from(el.querySelectorAll(GEOM))).forEach(g=>g.setAttribute('pathLength','1'));
    });
    sec.__pristine=sec.innerHTML.replace(/ data-pk-(src|href)="/g,' $1="');
  });
  buildKw();
  ovl=document.createElement('div');ovl.id='ovl';stage.appendChild(ovl);
  fit();addEventListener('resize',()=>{pvLayout();fit();ocFit();});zoomInit();ocInit();
  document.getElementById('b-prev').onclick=prevPage;   // 아래 메뉴 ◀ ▶ = 장 단위(단계 건너뜀)
  document.getElementById('b-next').onclick=nextPage;
  document.getElementById('b-mark').onclick=openMark;
  document.getElementById('b-pause').onclick=e=>{e.stopPropagation();setPause(!PAUSED);e.currentTarget.blur();};
  document.getElementById('b-speed').onclick=e=>{e.stopPropagation();openSpeed(e.currentTarget);e.currentTarget.blur();};
  document.getElementById('b-notes').onclick=()=>setNotes(!notesEl.classList.contains('show'));
  document.getElementById('notes-x').onclick=()=>setNotes(false);
  lzMount();document.getElementById('b-laser').onclick=e=>{e.stopPropagation();lzSet(!LZ.on);e.currentTarget.blur();};
  lsMount();document.getElementById('b-lens').onclick=e=>{e.stopPropagation();lsSet(!LS.on);e.currentTarget.blur();};
  document.getElementById('b-ov').onclick=e=>{e.stopPropagation();OV?closeToc():openToc();};
  document.getElementById('b-pv').onclick=e=>{e.stopPropagation();pvSet(!PV);e.currentTarget.blur();};
  document.getElementById('b-fs').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else rootEl.requestFullscreen&&rootEl.requestFullscreen();};
  spShow();hudFx();   // 배속 단추의 값 · 툴팁
  helpEl.addEventListener('click',e=>{if(e.target===helpEl)closeOverlays();});
  viewport.addEventListener('click',e=>{
    if(REMOTE)return;   // 프로젝터 창에서 따라 누른 단추의 클릭이 올라온 것
    if(ZM){zoomClose();return;}
    if(ZV.z>1.01||performance.now()-PZ.eat<600)return;   // 부분 확대 중(또는 두 번 톡으로 막 되돌린 직후)에는 눌러도 넘어가지 않음
    if(OV){ocClick(e);return;}
    if(e.target.closest('#kwbar'))return;
    const zp=e.target.closest('.slide .pic');if(zp&&!STILL&&!LZ.on){zoomOpen(zp);return;}   // 그림을 누르면 크게 보기
    const r=vpR();((e.clientX-r.left)/r.width<.28)?prev():next();
  });
  addEventListener('mousemove',pokeHud);addEventListener('touchstart',pokeHud,{passive:true});
  let tx=null;
  addEventListener('touchstart',e=>{tx=(LZ.on||!inVp(e))?null:e.touches[0].clientX;},{passive:true});   // 레이저로 긋는 동안·발표자 보기의 지금 장 밖에서는 밀기(장 넘기기)로 보지 않는다
  addEventListener('touchend',e=>{if(tx===null||OV||LZ.on||ZM||PZ.used||ZV.z>1.01){tx=null;return;}const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>60){dx<0?next():prev();}},{passive:true});
  addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(ZM){e.preventDefault();zoomClose();return;}   // 크게 보기 중에는 아무 키나 닫기만
    if(e.target.closest&&e.target.closest('#markbox,#resume,#spbox,.pv-fs'))return;
    if(OV){if(OV===1)tocKey(e);return;}
    const key=e.key;
    if(key==='Escape'){if(LZ.on){lzSet(false);return;}if(LS.on){lsSet(false);return;}if(ZV.z>1.01){zvReset();return;}closeOverlays();setNotes(false);setBlank('');return;}
    if(blankEl.className){setBlank('');return;}
    if(helpEl.classList.contains('show'))return;
    if(e.shiftKey&&(key==='ArrowLeft'||key==='ArrowRight')){e.preventDefault();if(key==='ArrowLeft')prevPage();else nextPage();return;}   // Shift+←/→ = 장 넘기기(2026-11-03 교사 요청, 아래 메뉴 ◀ ▶·휠과 같음)
    switch(key){
      case 'ArrowDown':e.preventDefault();nextPage();break;   // ↓ = 다음 장, ↑ = 이전 장(2026-11-26 교사 요청 — ←/→는 단계 단위 그대로)
      case 'ArrowUp':e.preventDefault();prevPage();break;
      case 'ArrowRight':case ' ':case 'PageDown':case 'Enter':e.preventDefault();next();break;
      case 'ArrowLeft':case 'PageUp':case 'Backspace':e.preventDefault();prev();break;
      case 'Home':show(0,0);break;
      case 'End':show(Deck.list.length-1,0);break;
      case 'n':case 'N':if(PV)pvTab(!pvNT);else setNotes(!notesEl.classList.contains('show'));break;   // 발표자 보기에서는 아래 칸 탭(단계 ↔ 노트) 전환
      case 'v':case 'V':pvSet(!PV);break;
      case 'l':case 'L':if(!e.repeat)lzSet(!LZ.on);break;
    case 'z':case 'Z':if(!e.repeat&&!e.ctrlKey&&!e.metaKey)lsSet(!LS.on);break;   // 돋보기
      case 'p':case 'P':if(!e.repeat)setPause(!PAUSED);break;
      case 'o':case 'O':openToc();break;
      case 'b':case 'B':toggleBlank('black');break;
      case 'w':case 'W':toggleBlank('white');break;
      case 'f':case 'F':document.getElementById('b-fs').click();break;
      case 'm':case 'M':openMark();break;
      case '?':helpEl.classList.add('show');break;
    }
  });
  try{localStorage.removeItem('deck-pos:'+location.pathname);}catch(e){}   // 예전 자동 저장 값 정리
  Deck.go=(i,k,o)=>show(i,k||0,o||{});Deck.pause=setPause;Deck.laser=LZ;   // 발표자 보기의 미리보기 창이 부름 · 확인용
  const hv=decodeURIComponent(location.hash.slice(1));let h=parseInt(hv)||1;   // #3 = 3번 장, #s11 = id 가 s11 인 장(없는 id 면 1번 장). 장을 넣고 빼도 QR 이 안 틀어짐
  if(hv&&!/^\d+$/.test(hv)){const j=Deck.list.findIndex(sec=>sec.id===hv);if(j>=0)h=j+1;}
  const marks=readMarks(),kk=parseInt(Q.get('k'))||0;
  QUIET++;try{show(h-1,kk,{instant:kk>0||STILL});}finally{QUIET--;}   // 처음 여는 것은 다른 창에 보내지 않음
  if(ROLE==='main'&&!STILL&&!Q.has('k')&&h===1&&marks.length)offerResume(marks);
  lkInit();
  pokeHud();
};
})();
