// 링크를 카카오톡 등으로 보낼 때 뜨는 미리보기 그림(1200×630)과 메타 태그를 만든다.
// 미리보기 서버가 켜져 있어야 한다(tools/serve.js 또는 launch.json의 classroom, 기본 http://localhost:8080). 맥의 sips를 쓴다.
// 사용법(저장소 폴더에서):
//   node tools/og.js 지구과학/II.1.01strata.html [다른 수업.html …]
// 하는 일: 표지(1장)를 찍어 위아래를 조금 잘라 <과목폴더>/img/og/<파일이름>.jpg로 저장하고,
//          수업 파일 <title> 뒤의 <!-- og:start --> … <!-- og:end --> 부분을 새로 씀(여러 번 돌려도 됨).
// 설명 글은 index.html의 그 자료 note(핵심 개념)를 씀. 표지를 바꾸거나 조각에서 다시 합쳤으면 다시 돌린다.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), os = require('os');
const { execFileSync } = require('child_process');
const { run } = require('./probe.js');

const BASE = process.env.OG_BASE || 'http://localhost:8080';
const SITE = 'https://earth.esbest.net';
const files = process.argv.slice(2);
if (!files.length) { console.log('사용법: node tools/og.js 과목폴더/수업.html [...]'); process.exit(1); }

const index = fs.readFileSync('index.html', 'utf8').split('\n');
const note = f => { const l = index.find(x => x.includes("href:'" + f + "'")); const m = l && l.match(/note:'([^']*)'/); return m && m[1]; };
const esc = s => s.replace(/&(?!amp;|lt;|gt;|quot;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
  for (const file of files) {
    const rel = path.relative(process.cwd(), path.resolve(file)).split(path.sep).join('/').normalize('NFC');
    const name = path.basename(rel, '.html'), png = path.join(tmp, name + '.png');
    const r = await run([{ url: BASE + '/' + encodeURI(rel) + '?still=1&s=1&k=99#1', out: png, wait: 9000 }], () => {});
    if (!fs.existsSync(png)) { console.log('실패(표지를 찍지 못함): ' + rel + ' ' + JSON.stringify(r[0])); process.exitCode = 1; continue; }
    const imgRel = path.posix.join(path.posix.dirname(rel), 'img', 'og', name + '.jpg');
    fs.mkdirSync(path.dirname(imgRel), { recursive: true });
    execFileSync('sips', ['-c', '1008', '1920', png], { stdio: 'ignore' });
    execFileSync('sips', ['-z', '630', '1200', '-s', 'format', 'jpeg', '-s', 'formatOptions', '85', png, '--out', imgRel], { stdio: 'ignore' });
    const v = crypto.createHash('md5').update(fs.readFileSync(imgRel)).digest('hex').slice(0, 8);   // 그림이 바뀌면 주소도 바뀌게(카카오톡 캐시)

    let html = fs.readFileSync(rel, 'utf8').replace(/\n<!-- og:start -->[\s\S]*?<!-- og:end -->/, '');
    const title = html.match(/<title>([\s\S]*?)<\/title>/)[1].trim();
    const short = title.replace(/\s*-\s*진광고등학교 교사 김덕영$/, '');
    const desc = note(rel) || '진광고등학교 교사 김덕영의 수업 슬라이드';
    const url = SITE + '/' + encodeURI(rel), img = SITE + '/' + encodeURI(imgRel) + '?v=' + v;
    const meta = ['<!-- og:start -->',
      '<meta name="description" content="' + esc(desc) + '">',
      '<meta property="og:title" content="' + esc(short) + '">',
      '<meta property="og:description" content="' + esc(desc) + '">',
      '<meta property="og:type" content="website">',
      '<meta property="og:url" content="' + url + '">',
      '<meta property="og:image" content="' + img + '">',
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      '<meta property="og:locale" content="ko_KR">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<!-- og:end -->'].join('\n');
    fs.writeFileSync(rel, html.replace('</title>', () => '</title>\n' + meta));
    console.log('ok ' + rel + ' → ' + imgRel);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
})();
