/* 첫 화면(index.html)의 '찾기' 자료 만들기 — 수업 파일에서 장 제목 · 카드 제목 · 용어와 그 설명을 뽑아 home/search.js에 씁니다.
   수업을 새로 올리거나, 장을 넣고 빼고 옮기거나, 제목 · 용어 · 설명을 고친 뒤에 한 번 돌립니다(1초).

     node tools/build_search.js               home/search.js를 다시 만듦
     node tools/build_search.js --check       만들지 않고, 지금 파일이 최신인지 확인만(다르면 끝낼 때 오류 코드 1)
     node tools/build_search.js --list 밀도   뽑은 이름표와 설명을 글로 보여 줌(뒤에 쓴 글이 든 줄만)
     node tools/build_search.js --look       단계가 넘어가며 글이 사라지는 장이 있을 때만: 설명이 보이는 단계를 재서 tools/search_steps.json에 적음
                                             (미리보기 서버가 켜져 있어야 함. 주소가 http://localhost:8080이 아니면 뒤에 적음. 그다음 위의 첫 명령을 다시)

   찾기의 뜻(2026-12-23 교사 결정): 낱말이 '제목'에 있거나 그 낱말을 설명(정의)하는 곳만 나오게 합니다. 본문에 스쳐 나오는 말은 넣지 않습니다.
   장마다 뽑는 것(1쪽 표지와 2쪽 오늘의 키워드는 빼고, 문제 장은 제목만):
     ① 장 제목(data-title)
     ② 이름표와 설명 — 카드 줄의 이름표(.tm · .tm.term), 카드 · 상자의 머리글(h3, 상자 맨 앞에 따로 놓인 짧은 이름), 표의 머리 칸, 그림 이름(.cap · .tag)
     ③ 제목은 아니어도 낱말을 정의하는 문장 — '…을 ○○(이)라고 한다' · '○○이란 …' · '○○: …' · '○○은 …하는 것(현상 · 값 …)이다' · '…은 A와 B로 구분한다'
   발표자 노트, 그림(SVG) 속 글자, 스크립트가 만드는 글, 사진 속 글은 넣지 않습니다.
   함께 읽는 것: index.html의 SUBJECTS(자료 목록과 순서) · qr/index.html의 UNITS(QR 단원 키)
   첫 화면은 이 자료로 ① 찾기 ② '이어서 수업'의 장 제목 ③ QR의 짧은 주소를 만듭니다.
   이 파일이 없거나 낡아도 목록과 링크는 그대로 동작합니다(찾기는 단원 이름과 핵심 개념에서만).
   날짜 같은 것을 넣지 않으므로 수업이 그대로면 몇 번을 돌려도 같은 파일이 나옵니다. 설치할 것은 없습니다(Node만). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(ROOT,'home','search.js'),ARG=process.argv.slice(2),CHECK=ARG.includes('--check'),LIST=ARG[0]==='--list',STEPS=path.join(__dirname,'search_steps.json');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8'),bad=[],warn=[];
/* 파일 속 표(배열·객체 글)를 그대로 읽음 */
const literal=(file,name,open,close)=>{const s=read(file),i=s.indexOf('const '+name+'='+open),j=s.indexOf('\n'+close+';',i);if(i<0||j<0)throw new Error(file+'에서 '+name+'을(를) 찾지 못했습니다.');return vm.runInNewContext('('+s.slice(i+name.length+7,j+2)+')');};
const ENT={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',middot:'·',ndash:'–',mdash:'—',rarr:'→',minus:'−',times:'×'};
const dec=s=>s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(m,k)=>k[0]==='#'?String.fromCodePoint(k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):+k.slice(1)):ENT[k]??m),one=s=>s.replace(/\s+/g,' ').trim();

/* ── HTML을 나무로 ── */
const VOID=new Set(['br','img','hr','input','meta','link','source','wbr']);
const tree=s=>{const root={t:'root',c:[],at:{},k:[]},st=[root],re=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|[^<]+|</g;let m;
  while((m=re.exec(s))){const top=st[st.length-1];if(m[0].startsWith('<!--'))continue;if(!m[2]){top.k.push(dec(m[0]));continue;}
    const t=m[2].toLowerCase();if(m[1]){for(let i=st.length-1;i>0;i--)if(st[i].t===t){st.length=i;break;}continue;}
    const at={};for(const a of m[3].matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g))at[a[1].toLowerCase()]=dec(a[2]??a[3]??a[4]??'');
    const n={t,at,c:(at.class||'').split(/\s+/).filter(Boolean),k:[],p:top};top.k.push(n);
    if(t==='style'||t==='script'){const e=s.indexOf('</'+t,re.lastIndex);re.lastIndex=e<0?s.length:s.indexOf('>',e)+1;continue;}
    if(!VOID.has(t)&&!/\/\s*$/.test(m[3]))st.push(n);}
  return root;};
const E=n=>typeof n!=='string',has=(n,...c)=>c.some(x=>n.c.includes(x)),INLINE=new Set(['b','i','em','u','span','small','sub','sup','a','strong','br','mark','wbr']);
const flat=n=>E(n)?n.k.map(flat).join(''):n;
/* 글로 읽지 않는 것: 그림 · 조작 단추 · 빈칸 번호 · 장 머리의 키워드 줄 · 각주 · 출처, 그리고 헷갈리는 개념 장의 틀린 문장(찾기 결과에 틀린 말만 떼어 보이지 않게) */
const off=n=>['style','script','svg','canvas','button','label','input','select','title','img','iframe'].includes(n.t)||(has(n,'n','num','nb')&&n.k.every(k=>!E(k)&&/^\s*\d*\s*$/.test(k)))||(has(n,'src')&&!n.k.some(k=>E(k)&&/^h\d$/.test(k.t)))||(has(n,'no')&&(find(n,'strk')||/^[\s\d]*(추가 정리 문제|더 연습하기)?\s*$/.test(flat(n))))||has(n,'eb','fine','ia-panel','ia-stat','ia-btn','strk','wr','tg','mk')||(has(n,'x')&&find(n,'strk','tg'));
/* 문장 끝에 붙여 둔 작은 덧붙임 글: 가운데점으로 나눔 */
const extra=n=>(n.t==='span'&&has(n,'sub','nt','cz','ex','kd','mn','df','gls'))||has(n,'fm');
const find=(n,...c)=>n.k.some(k=>E(k)&&(has(k,...c)||find(k,...c)));
/* 눈에 보이는 대로 이은 글. 이름표와 설명처럼 붙어 있는 칸은 띄우고, 쌓은 분수는 '질량 ÷ 부피'로, 줄바꿈은 \n으로 */
const txt=n=>{if(!E(n))return n.replace(/\s+/g,' ');if(off(n))return '';if(n.t==='br')return '\n';
  if(has(n,'wfr','fr','frac')){const [a,b]=n.k.filter(E).map(x=>one(txt(x)));if(a&&b)return /^\d+$/.test(a+b)?a+'/'+b:' '+a+' ÷ '+b+' ';}
  const own=n.k.some(k=>!E(k)&&k.trim()),gap=!own&&!has(n,'bk')&&n.k.filter(k=>E(k)&&!off(k)).length>1;return n.k.map(k=>{const s=txt(k);if(E(k)&&k.t==='small'&&/^\s*[가-힣 ]{1,12}:/.test(s))return '\n'+s;   // 줄 아래 작은 글로 단 풀이('겉씨식물: …')는 새 줄로
    return E(k)&&extra(k)&&s.trim()?' · '+s+' ':E(k)&&(gap||has(k,'tm')||k.t==='small'||!INLINE.has(k.t))?' '+s+' ':s;}).join('');};
const fix=s=>one(s).replace(/^· | ·$/g,'').replace(/(· )+/g,'· ').replace(/ ([.,)])/g,'$1').replace(/\( /g,'('),T=n=>fix(txt(n)),kids=n=>n.k.filter(k=>E(k)?!off(k)&&(k.t==='br'||T(k)):k.trim()),leaf=n=>n.k.every(k=>!E(k)||off(k)||(INLINE.has(k.t)&&leaf(k)));
const HAN=/[가-힣A-Za-z]/,hangul=s=>(s.match(/[가-힣]/g)||[]).length,key=s=>s.toLowerCase().replace(/[\s·()‘’'"\-–—,.]/g,'');

/* 이름표로 치지 않는 말(찾는 사람이 없고 어느 장에나 있는 말) */
const NOT=/^(왜.*|예|예시|예시 답안.*|질문|정답.*|풀이.*|해설|참고|보기|정의|뜻|정리|그래서|해 보기|경과 시간|시각|하루 중|추가 정리 문제|더 연습하기|한자 풀이|끌어서.*|눌러서.*|[ㄱ-ㅎ]\.?|[가-힣] [가-힣]|[①-⑳㉠-㉻].*|\(?[가나다라마바사아자차카타파하]\)?|\d.*|[?✓✕◯→=].*)$/;
/* 문장이나 말토막으로 끝나는 글은 이름이 아님 */
const SENT=/(다|요|게|까|자|고|며|서|면|는|은|을|를|에|의|로|와|과)[.?!]?$/,NOUNEND=/(바다|까닭|결과|효과|사과|무늬|경로|회로|도로|통로|수로|경고|예고|광고|보고|사고|창고|최고|강의|정의|주의|합의|파도서|너비|종자|분자|원자|양성자|중성자|전자|입자|포자|호수면|해수면|수면|지표면|등압면|경계면|단면|표면|평면|얼음은|암석의)$/;
const label=s=>one(s).replace(/^[●•·‘'"]\s*/,'').replace(/^[\d①-⑳]+[.)]\s*/,'').replace(/^[A-D](\.\s+|\s?(?=(절대|조건부)))/,'').replace(/[:：’'"]$/,'').replace(/^(\d+)(?=[가-힣]{3})/,'');
const okLabel=s=>s.length>0&&s.length<=30&&HAN.test(s)&&!NOT.test(s);
const nameLike=s=>okLabel(s)&&s.length<=26&&(hangul(s)>1||/^(핵|판|별|물|강|비|눈|달|층|금|철|힘)$|^[A-Z]{2,}|PM/.test(s))&&(!SENT.test(s)||NOUNEND.test(s));
/* 이름표를 뺀 나머지 글(원래 붙어 있던 글은 붙여서) */
const rest=(n,L)=>L.map(k=>(E(k)&&extra(k)?' · ':'')+txt(k)).join(n.k.some(k=>!E(k)&&k.trim())?'':' ');
/* 이름표 하나를 [이름, 딸린 작은 글]로 나눔: 암석권<small>깊이 약 100 km까지</small> */
const split=a=>{const K=kids(a).filter(k=>!E(k)||k.t!=='br'),own=K.some(k=>!E(k))||/^(em|i)$/.test(K[0].t)||T(K[0]).length<2,side=(k,i)=>E(k)&&i>0&&(k.t==='small'||(k.t==='i'&&K[0].t!=='i')||has(k,'en','eg','sub','mu','mute','chip')||(!own&&(k.t!==K[0].t||k.c.join()!==K[0].c.join()))),A=K.filter(side);if(!A.length)return [T(a),''];
  const skip=new Set(A);return [fix(a.k.filter(k=>!skip.has(k)).map(txt).join('')),fix(A.map(T).join(' '))];};

/* 문장에서 정의를 찾음: [낱말, 문장]. V는 그 수업에서 이름으로 쓰인 말(굵은 글 · 빈칸 답 · 용어 · 제목), ans는 그 줄의 빈칸 답 */
const KIND='것|값|양|현상|힘|곳|층|시기|시대|기간|물질|정도|때|바람|조석|부분|지역|상태|비율|변화율|변화|과정|에너지|운동|경계|생물|화석|암석|광물|구조|집합|거리|띠|산맥|골짜기|높이|기온|온도|시간|파동|해파|빛|입자|원소|원자|천체|별|선|각|면|이론|차이|평형|순환|흐름|기체|구름|안개|비|대륙|판|법칙|단위|반응|작용|조각';
const answers=n=>{const S=new Set();(function w(m){if(!E(m))return;if(has(m,'bk'))S.add(key(T(m)));else m.k.forEach(w);})(n);return S;};
const DO=/(증가|감소|상승|하강|강화|약화|팽창|압축|생성|소멸|가능|안정|높음|낮음|응결|냉각|충돌|병합|일정|온난)$/;
const defs=(raw,V,prev,ans)=>{const out=[],named=w=>V.has(key(w)),both=w=>{const A=w.split(/(?<=[가-힣])[와과]\s|,\s/);return A.length>1&&A.every(named)?A:named(w)?[w]:[];};
  /* 이름이 될 말을 문장 조각의 끝에서 찾음: '액체 상태의 외핵' → '외핵' */
  const last=x=>{const W=x.trim().split(' ');for(let i=0;i<W.length;i++){const w=W.slice(i).join(' ');if(named(w)&&nameLike(w))return w;}return '';};
  fix(raw).split(/(?<=[다요]\.|[다요]\?)\s+/).forEach((x,i,A)=>{let m;
    /* …을(를) ○○(이)라고 한다 */
    for(const q of x.matchAll(/(.{2,}?)\s*(?:\(이\)|이)?라고(?:도)?\s*(?:한다|하고|하며|부른다|부르고|부르며|불린다)/g)){const pre=q[1].replace(/^[,\s]+/,'').replace(/\s또는\s/g,'／');
      const w0=pre.split(/(?<=[가-힣](?:을|를|은|는|에는|에서는)|이를|[.,:;])\s+/);if(w0.length<2)continue;
      w0.pop().split('／').forEach(w=>{w=label(w.replace(/^따서\s+/,''));if(w&&w.length<=20&&okLabel(w)&&!/(것|있다|없다|했다|한다|는)$/.test(w))out.push([w,/^(이(를|것을)|이러한 [가-힣]+을)\s/.test(x)?fix((i?A[i-1]:prev||'')+' '+x):x]);});}   // '이를 …라고 한다'는 앞 문장까지 있어야 뜻이 됨
    /* ○○(이)란 … */
    if((m=/^(.{2,20}?)(?:이란|란)\??\s+(.{8,})$/.exec(x))&&named(m[1]))out.push([label(m[1]),m[2]]);
    /* ○○은(는) …하는 것이다 / …(으)로 이루어져 있다 — 문장이 그 낱말로 시작할 때만 */
    if((m=new RegExp('^([가-힣A-Za-z0-9 ·,]{1,20}?)(은|는)\\s+((?:.{8,}(?:'+KIND+')(?:\\([^)]*\\))?이다|.{2,}(?:으로|로) 이루어져 있다))\\.?$').exec(x))&&!/때문이다|이유이다/.test(x))both(m[1]).forEach(w=>{if(nameLike(w))out.push([label(w),x]);});
    /* …하는 정도(○○) · …하는 입자(○○)이다 · …하는 빛(○○)은 … */
    for(const q of x.matchAll(new RegExp('^(.{6,}?(?:'+KIND+'))\\(([가-힣 ]{2,8})\\)(?:이다\\.?$|\\.?$|[은는]\\s)','g')))if(named(q[2])&&nameLike(q[2])&&x.split('(').length===2)out.push([q[2],x]);
    /* …은 A와 B로 구분한다 */
    if((m=/^.{1,14}?(?:은|는)\s+(.+?)(?:으로|로)\s+(?:구분한다|나눈다|나눌 수 있다|구분할 수 있다)\.?$/.exec(x)))m[1].split(/(?<=[가-힣])[와과]\s+|,\s*/).map(last).filter(Boolean).forEach(w=>out.push([w,x]));});
  const L=raw.split('\n').map(fix);
  /* 줄 맨 앞의 '○○: …' · '○○ — …' · '○○ = …' */
  const NAME=/^[가-힣][가-힣 ]{0,13}(?:\([^)]*\))?(?::| —| =)\s/;L.forEach((l,i)=>{if(NAME.test(l))for(let j=i+1;j<L.length&&!/[.다]$/.test(l)&&L[j]&&!NAME.test(L[j]);j++)l+=' '+L[j];   // 설명이 다음 줄로 이어지면 함께
    const m=/^([가-힣][가-힣 ]{0,13})(?:\([^)]*\))?(?::| —| =)\s+(.{6,})$/.exec(l);if(m&&named(m[1])&&nameLike(label(m[1]))&&hangul(m[2])>5)out.push([label(m[1]),(/^[^:—]*=/.test(l)?'= ':'')+m[2]]);});
  /* '… → ○○' — 빈칸 답이 그 이름인 줄(예: '… 기온이 이슬점까지 → 복사 안개', '→ 두께가 얇은 층운형 구름') */
  {const m=/^(.{12,})\s*→\s*([^→]+?)\.?$/.exec(fix(raw)),w=m&&[m[2],m[2].replace(/ [가-힣]+$/,'')].map(last).find(w=>w&&ans.has(key(w))&&!DO.test(w));if(w)out.push([w,w===m[2]&&!/→/.test(m[1])?m[1].trim():fix(raw)]);}
  return out;};

/* 한 장에서 [이름표, 설명]을 뽑음 */
const cut=(s,n)=>s.length>n?s.slice(0,s.lastIndexOf(' ',n-5))+' …':s;
const QUIZ=/^(스스로 확인하기|학평 ?· ?수능|확인 문제|해 보기)/;
const scan=(sec,title,V)=>{const L=[],D=[],first=[];let prev='';
  const put=(w,d,side)=>{w=label(w);d=one(d||'');side=one(side||'');if(side&&side.length>12){d=side+(d?' · '+d:'');side='';}if(okLabel(w))L.push([side&&!key(w).includes(key(side))?w+' ('+side.replace(/^\((.*)\)$/,'$1')+')':w,d===w?'':cut(d,175)]);};
  const table=n=>{const rows=[];(function w(m){m.k.filter(E).forEach(k=>{if(k.t==='tr')rows.push(k.k.filter(c=>E(c)&&/^t[hd]$/.test(c.t)).map(c=>({s:T(c),h:c.t==='th'})));else if(k.t!=='table')w(k);});})(n);if(!rows.length)return;
    const head=rows[0].length>1&&rows[0].every(c=>c.h||!c.s)?rows[0]:null,body=head?rows.slice(1):rows,say=c=>/[가-힣\w]/.test(c.s);
    if(head)head.slice(1).forEach((c,j)=>{if(nameLike(c.s))put(c.s,body.map(r=>r.length===head.length&&say(r[j+1])?r[0].s+' — '+r[j+1].s:'').filter(Boolean).join(' · '));});
    body.forEach(r=>{if(r.length>1&&nameLike(r[0].s))put(r[0].s,r.slice(1).map((c,j)=>!say(c)?'':(head&&r.length===head.length&&head[j+1].s?head[j+1].s+' — ':'')+c.s).filter(Boolean).join(' · '));});};
  const eg=n=>{const K=kids(n);if(K.length===2&&K.every(E)&&has(K[0],'bk')&&has(K[1],'mu')&&nameLike(T(K[0])))put(T(K[0]),T(K[1]));};   // '호상열도 — 예: 일본 열도'
  const say=n=>{eg(n);const r=txt(n),s=fix(r);let at=null;(function w(m){m.k.forEach(k=>{if(!E(k)||off(k))return;if(has(k,'df')&&at)put(T(at),T(k));else if(has(k,'gls')&&kids(k).length===2&&kids(k).every(E))put(T(kids(k)[0]),T(kids(k)[1]));else if(has(k,'bk')||k.t==='b')at=k;else w(k);});})(n);   // 낱말 바로 뒤에 붙인 풀이
    if(s.length>8&&!/불러오지 못/.test(s)){D.push(...defs(r,V,prev,answers(n)));if(hangul(s)>7)first.push(s);prev=s;}};
  const H=/^h[3-5]$/,cls=k=>k.t+'.'+(k.c[0]||'');
  (function walk(n,top){if(!E(n)||off(n)||has(n,'hd'))return;
    if(n.t==='table'){table(n);return;}
    if(has(n,'cap','tag')){put(T(n),'');return;}
    const K=kids(n);
    if(has(n,'ws-row')||(K[1]&&E(K[0])&&has(K[0],'tm'))){const a=K[0];   /* 이름표(.tm)가 없어도 짧은 이름과 설명이 두 칸으로 놓인 줄은 이름표로 봄 */
      if(a&&E(a)&&(has(a,'tm')||(K.length>1&&K.every(E)&&K[1].t!=='br'&&a.t!=='i'&&leaf(a)&&nameLike(label(split(a)[0]))))){const [w,side]=split(a),r=rest(n,K.slice(1)),d=fix(r);put(w,d,side);K.slice(1).filter(k=>E(k)&&has(k,'mn')&&nameLike(T(k))).forEach(k=>put(T(k),label(w)+' — '+d));if(hangul(d)>5){first.push(okLabel(label(w))?label(w)+' — '+d:d);prev=d;}D.push(...defs(r,V,prev,answers(n)));}
      else say(n);
      return;}
    let used=null;
    if(!top&&!INLINE.has(n.t)&&!['ol','ul'].includes(n.t)&&!has(n,'flow')){
      if(K.some(k=>E(k)&&H.test(k.t)))K.forEach((k,i)=>{if(E(k)&&H.test(k.t)){const d=[];for(let j=i+1;j<K.length&&!(E(K[j])&&H.test(K[j].t));j++)d.push(K[j]);const [w,side]=split(k);put(w,fix(rest(n,d)),side);}});
      else{   /* 상자 맨 앞에 따로 놓인 짧은 이름 = 머리글. 같은 모양이 줄지어 있으면(알약 · 선택지 · 범례) 머리글이 아님 */
        const a=K[0],R=K.slice(1).filter(k=>!E(k)||k.t!=='br');
        if(a&&E(a)&&a.t!=='br'&&K[1]&&(E(K[1])||!INLINE.has(a.t)||(a.t==='b'&&V.has(key(T(a)))&&/^[가-힣]/.test(K[1])&&!/^(은|는|이|가|을|를|의|과|와|에|로|으로|도|만|까지|보다|마다|처럼|부터|하|되|한|할|라|일|인|적|성)/.test(K[1])))&&leaf(a)&&!has(a,'bk','a','opt','lead','chip','ch')&&!find(a,'tm')){const [w,side]=split(a),d=fix(rest(n,K.slice(1)));
          const twin=has(a,'ws-row')&&kids(a).length>1;
          if(!twin&&(has(a,'ws-row')||!R.some(k=>E(k)&&cls(k)===cls(a)))&&nameLike(label(w))&&label(w).length<=18&&hangul(d)>3&&(R.length===1||/다[.)]*( |$)|것$/.test(d)||hangul(d)>=24)){put(w,d,side);used=a;}}}}
    if(!top&&leaf(n)){say(n);return;}
    n.k.forEach(k=>{if(k!==used)walk(k,false);});})(sec,true);
  const got=new Map(),kk=w=>key(w.replace(/ \([^)]*\)$/,''));
  L.concat(D.filter(([w])=>!L.some(([x])=>/ · /.test(x)&&x.split(' · ').some(y=>key(y)===key(w)))).map(([w,d])=>[w,cut(d,175)])).forEach(([w,d])=>{const o=got.get(kk(w));if(!o)got.set(kk(w),[w,d]);else if(!o[1]&&d)o[1]=d;});
  const lead=first.find(s=>!NOT.test(s)&&!/[?]$/.test(s)&&(/ — /.test(s)||/다[.)]*( |$)/.test(s)))||'',h2=sec.k.filter(E).flatMap(k=>has(k,'hd')?k.k.filter(x=>E(x)&&x.t==='h2'):k.t==='h2'?[k]:[])[0];
  const h=h2?fix(h2.k.filter(k=>!E(k)||k.t!=='span'||!k.c.length).map(txt).join('')):'';
  return {list:[...got.values()].map(([w,d])=>[w,/^직접 해 보기/.test(w)?'':d]),lead:cut(lead,120),h:h&&!key(title).includes(key(h))?h:''};};

const SUBJECTS=literal('index.html','SUBJECTS','[',']'),UNITS=literal('qr/index.html','UNITS','{','}');
const SHOW=fs.existsSync(STEPS)?JSON.parse(fs.readFileSync(STEPS,'utf8')):{};
const items=SUBJECTS.flatMap(s=>s.items),qr={},slides={};
items.forEach(it=>{
  [it.soon?null:it.href,it.pdf,it.ws].filter(Boolean).forEach(f=>{if(!fs.existsSync(path.join(ROOT,f)))bad.push('파일이 없음: '+f);});
  if(it.type!=='슬라이드'||!fs.existsSync(path.join(ROOT,it.href)))return;
  const unit=Object.keys(UNITS).find(k=>UNITS[k]===it.href);
  if(unit)qr[it.href]=unit;else warn.push('qr/index.html에 단원 키가 없음(QR은 긴 주소로 만들어짐): '+it.href);
  const secs=[],seen=new Set();(function w(n){if(!E(n))return;if(n.t==='section'&&has(n,'slide'))secs.push(n);else n.k.forEach(w);})(tree(read(it.href)));
  const V=new Set(),known=new Set(),quiz=[];secs.forEach(n=>{V.add(key(n.at['data-title']||''));(n.at['data-title']||'').split(/\s[–—]\s|\s·\s/).forEach(w=>{V.add(key(w));const m=/^([가-힣]+)(?:의|을|를|과|와) /.exec(w);if(m)V.add(key(m[1]));});(function w(m){if(!E(m)||off(m))return;if(['b','strong','th','u','h2','h3'].includes(m.t)||has(m,'a','tm','nm','chip','cap','tag'))V.add(key(T(m)));m.k.forEach(w);})(n);});
  slides[it.href]=secs.map((n,i)=>{const id=n.at.id,title=one(n.at['data-title']||''),where=it.href+' '+(i+1)+'쪽';
    if(!id)bad.push('id가 없음: '+where);else if(seen.has(id))bad.push('id가 겹침: '+where+' '+id);
    if(!title)bad.push('data-title이 없음: '+where);
    seen.add(id);if(i<2||title==='맺음')return [id,title];
    const {list,lead,h}=scan(n,title,V);if(QUIZ.test(title)){quiz.push([i,list.filter(([,d])=>/라고 (한다|부른다)/.test(d))]);return [id,title,'',[],h];}
    list.forEach(([w])=>known.add(key(w)));return [id,title,lead,list,h];});
  slides[it.href].forEach(x=>{const k=SHOW[it.href+'#'+x[0]];if(k)(x[3]||[]).forEach(e=>{if(e[0] in k)e.push(k[e[0]]);});});   // 마지막 단계에서는 사라지는 설명은 그 설명이 보이는 단계를 함께 적음
  quiz.forEach(([i,L])=>slides[it.href][i][3]=L.filter(([w])=>!known.has(key(w))));   // 문제 장에서는 다른 장에 설명이 없는 낱말의 '…라고 한다'만
  if(!secs.length)bad.push('장을 하나도 찾지 못함: '+it.href);
});
if(LIST){const q=(ARG[1]||'').replace(/\s/g,'');Object.entries(slides).forEach(([h,L])=>L.forEach(([id,t,lead,list,h2],i)=>[['',lead||'']].concat(h2?[['(큰 제목) '+h2,'']]:[],list||[]).forEach(([w,d])=>{const s=path.basename(h,'.html')+' '+(i+1)+'쪽 '+t+' | '+w+' | '+d;if(s.replace(/\s/g,'').includes(q))console.log(s);})));process.exit(0);}
/* --look: 이름표와 설명이 어느 단계에서 다 보이는지 헤드리스 크롬으로 재서 tools/search_steps.json에 적음. 마지막 단계에서 다 보이는 것(대부분)은 적지 않음 */
const LOOK=`(async L=>{const sl=ms=>new Promise(r=>setTimeout(r,ms)),N=s=>s.toLowerCase().replace(/[\\s·()‘’'"\\-–—,.:?/]/g,''),st=()=>document.getElementById('stage').getBoundingClientRect();
const seen=()=>{const b=st(),sec=Deck.list[Deck.i],w=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT);let o='',n;while(n=w.nextNode()){const e=n.parentElement;if(!n.data.trim()||e.closest('style,script,.katex,.bk>.n'))continue;let op=1,ok=getComputedStyle(e).visibility!=='hidden';
  for(let x=e;x&&x!==sec.parentElement&&ok;x=x.parentElement){const c=getComputedStyle(x),m=/opacity\\(([\\d.]+)\\)/.exec(c.filter);op*=+c.opacity*(m?+m[1]:1);if(c.display==='none')ok=false;}
  const r=document.createRange();r.selectNodeContents(n);const q=r.getBoundingClientRect();if(ok&&op>.3&&q.width>=1&&q.right>b.left&&q.left<b.right&&q.bottom>b.top&&q.top<b.bottom)o+=n.data;}return N(o);};
const out=[];for(const [i,E] of L){const W=E.map(([w,d])=>[N(w.replace(/ \\([^)]*\\)$/,'')),d.replace(/ …$/,'').split(/\\s+/).filter(x=>/[가-힣]/.test(x)&&!/[=√∝÷]/.test(x)).map(N).filter(x=>x.length>1)]);
  const miss=()=>{const v=seen();return W.map(([w,D])=>{const m=D.filter(x=>!v.includes(x)).length;return m<=(D.length<7?0:Math.max(1,D.length*.12))?m+(v.includes(w)?0:.5):99;});};
  const at=async k=>{Deck.go(i,k,{instant:true});await sl(k===99?1200:400);let m=miss();if(m.some(x=>x>0)){await sl(1300);m=miss();}return m;};
  const last=await at(99),n=Deck.list[Deck.i].__steps||0,best=last.map(m=>[m,99]);bad=last.map(m=>m>=99||m%1>0);if(!bad.some(x=>x))continue;   // m%1: 이름표 글자가 안 보임
  for(let k=n-1;k>=0&&best.some((b,j)=>bad[j]&&(b[0]>=99||b[0]%1>0));k--)(await at(k)).forEach((m,j)=>{if(bad[j]&&m<best[j][0])best[j]=[m,k];});
  E.forEach(([w],j)=>{if(best[j][0]>=99)out.push([i,w,-1]);else if(best[j][1]<99)out.push([i,w,best[j][1]]);});}
return out;})`;
if(ARG[0]==='--look'){(async()=>{const base=(ARG[1]||'http://localhost:8080').replace(/\/$/,''),{run}=require('./probe.js'),res={},none=[];
  await Promise.all(Object.entries(slides).map(async([h,L])=>{const A=L.map((x,i)=>[i,x[3]||[]]).filter(x=>x[1].length),r=(await run([{url:base+'/'+encodeURI(h)+'?s=1#3',wait:1500,eval:LOOK+'('+JSON.stringify(A)+')'}],()=>{}))[0];
    if(!Array.isArray(r.eval)){console.error('재지 못함 '+h+' '+JSON.stringify(r).slice(0,300));process.exitCode=1;return;}
    r.eval.forEach(([i,w,k])=>{if(k<0)none.push(h+' '+(i+1)+'쪽 '+w);else (res[h+'#'+L[i][0]]=res[h+'#'+L[i][0]]||{})[w]=k;});}));
  if(process.exitCode)return;
  const keys=Object.keys(res).sort();fs.writeFileSync(STEPS,'{\n'+keys.map(k=>JSON.stringify(k)+':'+JSON.stringify(res[k])).join(',\n')+'\n}\n');
  console.log('tools/search_steps.json에 '+keys.length+'장을 적었습니다. 이어서 node tools/build_search.js 를 돌리세요.');none.sort().forEach(m=>console.log('어느 단계에서도 설명이 다 보이지 않음(마지막 단계로 엶): '+m));})();return;}
warn.forEach(m=>console.log('알림 '+m));
if(bad.length){bad.forEach(m=>console.error('문제 '+m));console.error('문제를 고친 뒤 다시 돌리세요. home/search.js는 그대로 두었습니다.');process.exit(1);}

const J=JSON.stringify,out='/* 자동으로 만든 파일 — 손으로 고치지 않습니다. 수업을 고친 뒤 저장소 폴더에서 node tools/build_search.js 로 다시 만듭니다.\n   slides: 수업마다 장 순서대로 [장 id, 장 제목, 첫 설명, [[이름표, 설명, 설명이 보이는 단계(마지막 단계가 아닐 때만)]], 화면의 큰 제목(장 제목과 다를 때만)] · qr: qr/index.html의 단원 키 */\nwindow.HOME_SEARCH={qr:'+J(qr)+',\nslides:{\n'+
  Object.entries(slides).map(([h,L])=>J(h)+':[\n'+L.map(x=>{x=x.slice();while(x.length>2&&!x[x.length-1].length)x.pop();return J(x);}).join(',\n')+']').join(',\n')+'\n}};\n';
const old=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8'):'',n=Object.values(slides).flat();
const say='수업 '+Object.keys(slides).length+'개 · 장 '+n.length+'개 · 이름표와 정의 '+n.reduce((a,x)=>a+(x[3]||[]).length,0)+'개 · '+(Buffer.byteLength(out)/1024).toFixed(1)+' KB';
if(old===out)console.log('이미 최신입니다. '+say);
else if(CHECK){console.error('home/search.js가 낡았습니다. node tools/build_search.js 를 돌려 주세요. '+say);process.exit(1);}
else{fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,out);console.log('home/search.js를 만들었습니다. '+say);}
