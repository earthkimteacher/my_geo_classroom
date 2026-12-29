/* 수업 공개 · 비공개 (첫 화면 index.html에서만 씀)
   - 닫은 수업의 목록은 Firebase Firestore의 site/lessons 문서(closed 배열)에 둡니다. 문서가 없으면 모두 공개입니다.
   - 누구나 읽고, 쓰는 것은 Firebase 규칙에 적은 교사 계정만 할 수 있습니다(계정 주소는 이 파일이 아니라 Firebase 규칙에만 있음).
   - 교사 화면은 earth.esbest.net/t/ (주소에 ?teacher). 구글로 로그인해 교사 계정임이 확인되면 닫은 수업까지 보이고 [공개]/[비공개] 단추가 생깁니다.
   - '숨기기'이지 '잠그기'가 아닙니다. 수업 주소를 알면 닫은 수업도 열립니다. */
const PUB=(()=>{
  const PROJECT='my-geo-classroom',KEY='AIzaSyAj_fY9TfF3u62fjEgrcO6Zx_zvV9EEubM';
  const ROOT='projects/'+PROJECT+'/databases/(default)/documents',API='https://firestore.googleapis.com/v1/';
  const teacher=new URLSearchParams(location.search).has('teacher');
  let closed=new Set(),admin=false,token=null;const subs=[];
  try{closed=new Set(JSON.parse(localStorage.getItem('closed-lessons')||'[]'));}catch(e){}   // 지난번에 본 목록부터 적용(닫은 수업이 잠깐 보였다 사라지지 않게)
  const emit=()=>subs.forEach(f=>f());
  const keep=list=>{closed=new Set(list);try{localStorage.setItem('closed-lessons',JSON.stringify(list));}catch(e){}emit();};
  const read=()=>fetch(API+ROOT+'/site/lessons?key='+KEY,{cache:'no-store'})
    .then(r=>r.status===404?{}:r.ok?r.json():Promise.reject(r.status))
    .then(d=>keep((((d.fields||{}).closed||{}).arrayValue||{}).values?.map(v=>v.stringValue)||[]))
    .catch(()=>{});   // 못 읽으면 지난번에 본 목록 그대로

  /* ── 교사 화면 ── */
  let bar=null,msg=null,btn=null,auth=null;
  const say=(text,label,fn)=>{msg.textContent=text;btn.hidden=!label;if(label){btn.textContent=label;btn.onclick=fn;}};
  const loadJS=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});
  /* 수업 여러 개를 한 번에 열거나 닫음 */
  const set=async(hrefs,open)=>{
    if(!admin||!hrefs.length)return;
    say('저장하는 중…');
    try{
      token=await auth.currentUser.getIdToken();
      const values=hrefs.map(h=>({stringValue:h}));
      const r=await fetch(API+ROOT+':commit?key='+KEY,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
        body:JSON.stringify({writes:[{transform:{document:ROOT+'/site/lessons',fieldTransforms:[Object.assign({fieldPath:'closed'},open?{removeAllFromArray:{values}}:{appendMissingElements:{values}})]}}]})});
      if(!r.ok)throw r.status;
      await read();signedIn(hrefs.length+'개를 '+(open?'공개':'비공개')+'로 바꿨습니다.');
    }catch(e){say('저장하지 못했습니다('+e+'). 다시 눌러 주세요.','로그아웃',()=>auth.signOut());}
  };
  const signedIn=text=>{say(text||'교사 화면 · 학생에게도 바로 반영됩니다.','로그아웃',()=>auth.signOut());log.hidden=false;};
  /* 방문 기록(home/stats.js)은 교사 계정일 때만 불러옴 */
  let log=null,stats=null;
  const openStats=()=>{(stats=stats||loadJS('home/stats.js')).then(()=>STATS.open(()=>auth.currentUser.getIdToken())).catch(()=>{stats=null;say('방문 기록을 불러오지 못했습니다.','로그아웃',()=>auth.signOut());});};
  const login=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>say('로그인하지 못했습니다('+(e.code||e)+').','다시 로그인',login));
  const startTeacher=async()=>{
    const css=document.createElement('style');
    css.textContent='#pubbar{position:fixed;left:12px;bottom:12px;z-index:60;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 24px);padding:10px 14px;border-radius:12px;background:#1d1d1f;color:#fff;font-size:14px;box-shadow:0 6px 24px rgba(0,0,0,.35)}'+
      '#pubbar button,.pubb,.puball button{font:inherit;font-weight:700;border:0;border-radius:8px;cursor:pointer}#pubbar button{padding:6px 12px;background:#fff;color:#1d1d1f;white-space:nowrap}'+
      '.pubb{position:relative;z-index:3;padding:6px 12px;font-size:13px;background:#1f8f4e;color:#fff;white-space:nowrap}.pubb.off{background:#6e6e73}'+
      '.row .side:has(.pubb){display:flex!important}'+
      'li.row.shut .ico,li.row.shut .note,li.row.shut .tt,li.row.shut .unit{opacity:.45}'+
      '.puball{display:inline-flex;gap:6px;margin-left:12px;vertical-align:middle}.puball button{padding:5px 10px;font-size:13px;background:rgba(127,127,127,.22);color:inherit}';
    document.head.appendChild(css);
    bar=document.createElement('div');bar.id='pubbar';msg=document.createElement('span');msg.setAttribute('role','status');btn=document.createElement('button');btn.type='button';log=document.createElement('button');log.type='button';log.textContent='방문 기록';log.hidden=true;log.onclick=openStats;bar.append(msg,log,btn);document.body.appendChild(bar);
    say('불러오는 중…');
    try{
      const V='https://www.gstatic.com/firebasejs/10.12.2/';
      await loadJS(V+'firebase-app-compat.js');await loadJS(V+'firebase-auth-compat.js');
      firebase.initializeApp({apiKey:KEY,authDomain:PROJECT+'.firebaseapp.com',projectId:PROJECT});auth=firebase.auth();
    }catch(e){say('로그인 도구를 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.');return;}
    auth.onAuthStateChanged(async user=>{
      if(!user){admin=false;log.hidden=true;if(typeof STATS!=='undefined')STATS.close();emit();say('교사 화면','구글로 로그인',login);return;}
      say('계정을 확인하는 중…');
      try{
        token=await user.getIdToken();
        const r=await fetch(API+ROOT+'/site/teacher?key='+KEY,{headers:{Authorization:'Bearer '+token}});
        admin=r.ok||r.status===404;   // 규칙이 교사 계정에만 읽기를 허락함(문서는 없어도 됨)
      }catch(e){admin=false;}
      if(admin){await read();emit();signedIn();}else{emit();say('이 계정은 교사 계정이 아닙니다.','로그아웃',()=>auth.signOut());}
    });
  };

  return {
    teacher,
    get admin(){return admin;},
    isOpen:h=>!closed.has(h),
    shows:h=>admin||!closed.has(h),     // 이 화면에 보일 자료인가
    set,
    onChange:f=>{subs.push(f);},
    start(){read();if(teacher)startTeacher();addEventListener('pageshow',e=>{if(e.persisted)read();});}
  };
})();
