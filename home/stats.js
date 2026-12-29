/* 방문 기록(교사 화면에서만) — publish.js가 교사 계정임을 확인한 뒤에만 불러옵니다.
   - 날짜별 방문자 수: visits/날짜 (누구나 읽음, 학생 화면의 '오늘 방문자'와 같은 값)
   - 기기 · 운영체제 · 접속 경로의 날짜별 합계: visitStats/날짜 (Firebase 규칙상 교사 계정만 읽음)
   한 사람씩의 기록(IP, 시각, 지역)은 남기지 않습니다. */
const STATS=(()=>{
  const ROOT='projects/my-geo-classroom/databases/(default)/documents',API='https://firestore.googleapis.com/v1/',KEY='AIzaSyAj_fY9TfF3u62fjEgrcO6Zx_zvV9EEubM';
  const START='2026-11-25';   // 방문자 수를 세기 시작한 날
  const GROUPS=[['기기',[['m_phone','휴대폰'],['m_tablet','태블릿'],['m_pc','컴퓨터']]],
    ['운영체제',[['os_android','안드로이드'],['os_ios','아이폰 · 아이패드'],['os_windows','윈도우'],['os_mac','맥'],['os_chrome','크롬북'],['os_etc','그 밖']]],
    ['접속 경로',[['f_direct','주소 직접 입력 · 즐겨찾기'],['f_search','검색'],['f_kakao','카카오톡'],['f_lesson','수업 화면에서'],['f_link','다른 곳의 링크']]]];
  const CSS='#stats{width:min(760px,calc(100vw - 24px));max-height:calc(100dvh - 24px);padding:0;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);box-shadow:0 12px 48px var(--shadow);overflow:auto}'+
    '#stats::backdrop{background:rgba(4,12,24,.55)}#stats .in{padding:20px 22px 24px}#stats button{font:inherit;cursor:pointer;color:inherit}#stats button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}'+
    '#stats header{display:flex;justify-content:space-between;align-items:center;gap:12px}#stats h2{margin:0;font-size:21px}#stats .x{border:0;background:none;font-size:24px;line-height:1;color:var(--muted);padding:4px 8px}'+
    '#stats .tabs{display:flex;gap:18px;margin:12px 0 18px;border-bottom:1px solid var(--line)}#stats .tabs button{border:0;background:none;padding:6px 2px 9px;font-size:15px;font-weight:600;color:var(--muted);border-bottom:3px solid transparent}#stats .tabs button[aria-pressed="true"]{color:var(--ink);border-bottom-color:var(--accent)}'+
    '#stats .sum{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin:0}#stats .sum div{border-left:3px solid var(--line);padding-left:10px}#stats .sum dt{font-size:13px;color:var(--muted)}#stats .sum dd{margin:2px 0 0;font-size:24px;font-weight:800;font-variant-numeric:tabular-nums}#stats .sum small{display:block;font-size:12px;color:var(--muted);font-weight:600}'+
    '#stats h3{margin:24px 0 8px;font-size:15px}#stats .read{font-size:14px;color:var(--muted);min-height:21px}#stats .read b{color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums}'+
    '#stats .days{display:flex;align-items:flex-end;gap:2px;height:140px;margin-top:6px;border-bottom:1px solid var(--line)}#stats .days button{flex:1;min-width:0;height:100%;display:flex;align-items:flex-end;justify-content:center;padding:0;border:0;background:none}#stats .days button:hover{background:var(--rowbg)}#stats .days i{display:block;width:100%;max-width:26px;background:var(--accent);opacity:.45;border-radius:4px 4px 0 0}#stats .days button[aria-pressed="true"] i{opacity:1}'+
    '#stats .ax{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-top:5px}'+
    '#stats .cols{display:grid;grid-template-columns:1fr 1fr;column-gap:30px}#stats ul{list-style:none;margin:0;padding:0}#stats li{display:grid;grid-template-columns:var(--lw,7.5em) 1fr 6.2em;align-items:center;gap:8px;font-size:14px;padding:3px 0}#stats li .t{height:10px}#stats li .t i{display:block;height:100%;background:var(--accent);border-radius:0 4px 4px 0}#stats li .v{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}#stats li .v small{font-weight:500;color:var(--muted);margin-left:4px}'+
    '#stats .note{margin:8px 0 0;font-size:13px;color:var(--muted);line-height:1.6}#stats .warn{color:var(--hot);font-weight:600}'+
    '#stats .dl{margin-top:16px;padding:8px 14px;border:1px solid var(--line);border-radius:8px;background:var(--rowbg);font-size:14px;font-weight:700}'+
    '@media (max-width:640px){#stats .in{padding:16px 14px 20px}#stats .sum{grid-template-columns:1fr 1fr}#stats .cols{grid-template-columns:1fr}#stats .days{gap:1px}}';
  const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
  const num=n=>n.toLocaleString('ko-KR'),WD='일월화수목금토';
  const shift=(k,d)=>{const t=new Date(k+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+d);return t.toISOString().slice(0,10);};
  const wd=k=>new Date(k+'T00:00:00Z').getUTCDay();
  const name=k=>Number(k.slice(5,7))+'월 '+Number(k.slice(8))+'일('+WD[wd(k)]+')';
  /* 문서 여러 개를 한 번에 읽음. 없는 날은 결과에 없음 */
  const batch=async(col,days,token)=>{
    const r=await fetch(API+ROOT+':batchGet?key='+KEY,{method:'POST',cache:'no-store',headers:Object.assign({'Content-Type':'application/json'},token?{Authorization:'Bearer '+token}:{}),
      body:JSON.stringify({documents:days.map(d=>ROOT+'/'+col+'/'+d)})});
    if(!r.ok)throw r.status;
    const out={};(await r.json()).forEach(x=>{if(!x.found)return;const o={};for(const [k,v] of Object.entries(x.found.fields||{}))o[k]=Number(v.integerValue||0);out[x.found.name.split('/').pop()]=o;});
    return out;
  };
  let D=null,body=null,period=30,getToken=null,seq=0;

  const list=(title,rows,lw)=>{
    const w=h('div'),ul=h('ul'),total=rows.reduce((a,r)=>a+r[1],0),max=Math.max(1,...rows.map(r=>r[1]));
    w.appendChild(h('h3',null,title));if(lw)ul.style.setProperty('--lw',lw);
    rows.forEach(([label,n,shown])=>{const li=h('li'),t=h('span','t'),f=h('i'),v=h('span','v',shown!=null?shown:num(n)+'명');
      f.style.width=n/max*100+'%';t.appendChild(f);if(shown==null&&total)v.appendChild(h('small',null,Math.round(n/total*100)+'%'));
      li.append(h('span',null,label),t,v);ul.appendChild(li);});
    w.appendChild(ul);return w;
  };

  const render=(days,prevDays,visits,detail,err)=>{
    const n=days.map(k=>(visits[k]||{}).n||0),total=n.reduce((a,b)=>a+b,0),best=n.indexOf(Math.max(...n));
    body.textContent='';
    const sum=h('dl','sum');
    const tile=(label,value,sub)=>{const d=h('div'),dd=h('dd',null,value);if(sub)dd.appendChild(h('small',null,sub));d.append(h('dt',null,label),dd);sum.appendChild(d);};
    tile('방문',num(total)+'명',name(days[0]).replace(/\(.\)/,'')+'부터');
    tile('하루 평균',(total/days.length).toFixed(1)+'명',days.length+'일 기준');
    tile('가장 많은 날',num(n[best])+'명',total?name(days[best]):'');
    if(prevDays){const p=prevDays.reduce((a,k)=>a+((visits[k]||{}).n||0),0),d=total-p;tile('바로 앞 '+days.length+'일보다',(d>0?'+':d<0?'−':'')+num(Math.abs(d))+'명','앞 기간 '+num(p)+'명');}
    else tile('바로 앞 기간보다','—','비교할 기록이 모자람');
    body.appendChild(sum);

    body.appendChild(h('h3',null,'날짜별 방문자'));
    const read=h('div','read'),bars=h('div','days'),max=Math.max(1,...n);let sel=days.length-1;
    const say=i=>{read.textContent=name(days[i])+'  ';read.appendChild(h('b',null,num(n[i])+'명'));};
    const pick=i=>{sel=i;[...bars.children].forEach((c,j)=>c.setAttribute('aria-pressed',j===i));say(i);};
    days.forEach((k,i)=>{const c=h('button'),f=h('i');c.type='button';c.setAttribute('aria-label',name(k)+' '+n[i]+'명');f.style.height=n[i]?Math.max(3,n[i]/max*100)+'%':'0';c.appendChild(f);
      c.onclick=()=>pick(i);c.onmouseenter=()=>say(i);c.onmouseleave=()=>say(sel);bars.appendChild(c);});
    const ax=h('div','ax');ax.append(h('span',null,name(days[0])),h('span',null,name(days[days.length-1])+' · 오늘'));
    body.append(read,bars,ax);pick(sel);

    const cols=h('div','cols');body.appendChild(cols);
    cols.appendChild(list('요일별 하루 평균',[1,2,3,4,5,6,0].map(w=>{const v=n.filter((_,i)=>wd(days[i])===w),a=v.length?v.reduce((x,y)=>x+y,0)/v.length:0;return [WD[w]+'요일',a,a.toFixed(1)+'명'];}),'4em'));
    const sumKey=k=>days.reduce((a,d)=>a+((detail[d]||{})[k]||0),0);
    const first=days.find(d=>detail[d]);
    if(first)GROUPS.forEach(([title,keys])=>cols.appendChild(list(title,keys.map(([k,label])=>[label,sumKey(k)]).filter(r=>r[1]||title==='기기'),title==='접속 경로'?'11em':'')));
    if(err)body.appendChild(h('p','note warn',err===403?'기기 · 접속 경로를 읽을 권한이 없습니다. Firebase 보안 규칙에 visitStats를 추가해야 합니다.':'기기 · 접속 경로를 불러오지 못했습니다('+err+').'));
    else body.appendChild(h('p','note',first?'기기 · 접속 경로는 '+name(first)+'부터의 합계입니다.':'이 기간에는 아직 기기 · 접속 경로 기록이 없습니다.'));
    body.appendChild(h('p','note','첫 화면을 연 것만 셉니다. 같은 브라우저는 하루에 한 번입니다. 수업 주소나 QR로 바로 들어온 것은 세지 않습니다. 사람마다의 기록이나 IP 주소는 남기지 않습니다.'));

    const dl=h('button','dl','표로 내려받기(CSV)');dl.type='button';
    dl.onclick=()=>{const keys=GROUPS.flatMap(g=>g[1]);
      const rows=[['날짜','요일','방문자',...keys.map(k=>k[1])],...days.map((d,i)=>[d,WD[wd(d)],n[i],...keys.map(k=>detail[d]?detail[d][k[0]]||0:'')])];
      const a=h('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download='방문기록_'+days[0]+'_'+days[days.length-1]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
    body.appendChild(dl);
  };

  const load=async()=>{
    const my=++seq,today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul'}).format(new Date());
    const span=k=>{const a=[];for(let d=k;d<=today;d=shift(d,1))a.push(d);return a;};
    let from=shift(today,1-period);if(from<START)from=START;
    const days=span(from),prevFrom=shift(today,1-2*period);
    const prev=prevFrom>=START?span(prevFrom).slice(0,period):null;   // 앞 기간이 통째로 기록 안에 있을 때만 비교
    body.textContent='';body.appendChild(h('p','note','불러오는 중…'));
    try{
      const visits=await batch('visits',(prev||[]).concat(days));
      let detail={},err=null;
      try{detail=await batch('visitStats',days,await getToken());}catch(e){err=e;}
      if(my===seq)render(days,prev,visits,detail,err);
    }catch(e){if(my===seq){body.textContent='';body.appendChild(h('p','note warn','기록을 불러오지 못했습니다('+e+'). 창을 닫고 다시 열어 주세요.'));}}
  };

  const build=()=>{
    document.head.appendChild(h('style',null,CSS));
    D=h('dialog');D.id='stats';D.setAttribute('aria-label','방문 기록');
    const box=h('div','in'),head=h('header'),x=h('button','x','×'),tabs=h('div','tabs');body=h('div');
    x.type='button';x.setAttribute('aria-label','닫기');x.onclick=()=>D.close();head.append(h('h2',null,'방문 기록'),x);
    [[7,'7일'],[30,'30일'],[90,'90일']].forEach(([p,label])=>{const b=h('button',null,'최근 '+label);b.type='button';b.setAttribute('aria-pressed',p===period);
      b.onclick=()=>{period=p;[...tabs.children].forEach(c=>c.setAttribute('aria-pressed',c===b));load();};tabs.appendChild(b);});
    box.append(head,tabs,body);D.appendChild(box);D.addEventListener('click',e=>{if(e.target===D)D.close();});document.body.appendChild(D);
  };
  return {open(token){getToken=token;if(!D)build();D.showModal();load();},close(){if(D)D.close();}};
})();
