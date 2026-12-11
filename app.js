const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyP0IQn87SfO4l2XPtffPVLyOMriWqVIabH-TsDg3ss-QoTGJbJb8YVrRUm7ARyQvfa/exec';
const TIME_LIMIT = 120;

// 언어: 첫 화면에서 바꿀 수 있고, ?lang=en 으로 시작할 수도 있다. 기록되는 값(답, 기본정보)은 언어와 상관없이 한국어로 저장한다.
let LANG = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'ko';
const L = (ko, en) => (LANG === 'en' ? en : ko);
const EN_NAME = {
  '서강대학교 후문': 'Sogang Univ. Back Gate',
  '서강대후문.마포아트센터': 'Sogang Univ. Back Gate.Mapo Art Center',
  '잠실역': 'Jamsil Station',
  '이대역': 'Ewha Womans Univ.', '신촌역': 'Sinchon', '아현역': 'Ahyeon',
  '마포10': 'Mapo10',
  '계단 있음': 'Stairs', '계단 없음': 'No stairs', '모르겠어요': "I don't know",
  '10대': 'Teens', '20대 초반': 'Early 20s', '20대 후반': 'Late 20s', '30대': '30s', '40대 이상': '40s or older',
  '대학(원)생': 'Student', '직장인': 'Employed', '기타': 'Other',
  '네이버 지도': 'Naver Map', '카카오맵': 'Kakao Map', '구글 지도': 'Google Maps', 'T맵': 'TMAP',
  '거의 매일': 'Almost daily', '주 2~3회': '2-3 times a week', '주 1회': 'Once a week', '월 1~2회': '1-2 times a month', '거의 안 함': 'Rarely',
  '첫 번째 화면': 'First screen', '두 번째 화면': 'Second screen', '비슷했다': 'About the same'
};
const N = x => (LANG === 'en' && EN_NAME[x]) || x;

// 시나리오는 잠실 하나만 쓴다. 두 라운드 모두 같은 상황으로 A/B 화면만 바뀐다
const SC = [
  {
    id: 1, page: { A: 'a.html', B: 'b.html' },
    from: '서강대학교 후문', destName: '잠실역', depart: '08:29',
    stopName: '서강대후문.마포아트센터', topBus: '173', fastBus: 'M7731',
    firstSt: '이대역', stairFree: '신촌역',
    busChoices: ['M7731', '6716', '마포10'], stChoices: ['이대역', '신촌역', '아현역']
  }
];
const scenarioOf = r => SC[0];

const TASKS = [
  {
    id: 'T1',
    meta: s => L([s.depart, s.from + ' 앞', s.destName + ' 가는 길'], [s.depart, 'At ' + N(s.from), 'To ' + N(s.destName)]),
    story: s => L(`${s.from}에서 ${s.destName}까지 가려고 지도 앱으로 길찾기를 켰어요. 정류장으로 걸어가는데 타려던 ${s.topBus}번 버스가 눈앞에서 떠나버렸어요.`,
      `You opened the map app to get from ${N(s.from)} to ${N(s.destName)}. On your way to the bus stop, the bus ${s.topBus} you were going to take just left in front of you.`),
    mission: s => L(`${s.destName}에 <b>가장 빨리 도착하는 다른 버스</b>로 바꿔 주세요.`,
      `Switch to the <b>other bus that arrives earliest</b> at ${N(s.destName)}.`),
    done: (st, s) => st.screen === 'detail' && st.bus === s.fastBus,
    ask: s => L('어느 버스로 바꿨나요?', 'Which bus did you change to?'),
    choices: s => s.busChoices,
    correct: s => s.fastBus,
    first: s => ({ A: ['card-' + s.fastBus], B: ['plus4', 'card-main'] }),
    push: true
  },
  {
    id: 'T2',
    meta: s => L([s.depart, s.from + ' 앞', '무릎 통증'], [s.depart, 'At ' + N(s.from), 'Knee pain']),
    story: s => L(`어제 운동하다가 무릎을 다쳐서 계단을 오르내리기가 힘들어요. 버스에서 내려 지하철로 갈아탈 때 계단이 없는 길로 가고 싶어요.`,
      `You hurt your knee while exercising yesterday, so stairs are hard for you. When you get off the bus and transfer to the subway, you want a way without stairs.`),
    mission: s => L(`환승역을 <b>계단 없이 갈아탈 수 있는 역</b>으로 바꿔 주세요.`,
      `Change the transfer to a <b>station with no stairs</b>.`),
    done: (st) => st.screen === 'detail' && st.xfer === 1,
    ask: s => L('어느 역에서 갈아타는 걸로 바꿨나요?', 'Which station did you change the transfer to?'),
    choices: s => s.stChoices,
    correct: s => s.stairFree,
    first: s => ({ A: ['card-Sinchon'], B: ['card-main'] })
  },
  {
    id: 'T3',
    meta: s => L([s.depart, s.from + ' 앞', '캐리어'], [s.depart, 'At ' + N(s.from), 'Suitcase']),
    story: s => L(`큰 캐리어를 끌고 있어서 계단이 있으면 힘들어요. 가장 위에 있는 ${s.topBus}번 경로로 가려고 하는데, 버스에서 내려 지하철역까지 걸어가는 길에 계단이 있는지 미리 확인하고 싶어요.`,
      `You are pulling a big suitcase, so stairs are a problem. You plan to take the top route (bus ${s.topBus}), and you want to check in advance whether there are stairs on the walk from the bus stop to the subway station.`),
    mission: s => L(`가장 위 경로에서 <b>${s.firstSt}까지 걷는 길에 계단이 있는지</b> 확인해 주세요.`,
      `On the top route, check <b>if there are stairs on the walk to ${N(s.firstSt)}</b>.`),
    ask: s => L(`버스에서 내린 뒤 ${s.firstSt}까지 걸어가는 길에 계단이 있나요?`, `Are there stairs on the walk from the bus to ${N(s.firstSt)} station?`),
    choices: s => ['계단 있음', '계단 없음'],
    correct: s => '계단 있음',
    first: s => ({ A: ['card-main'], B: ['card-main'] })
  }
];

const SURVEY = [
  { k: 'eff1', t: '원하는 작업을 문제없이 끝낼 수 있었다.', en: 'I could complete the tasks without problems.' },
  { k: 'eff2', t: '필요한 정보를 쉽게 찾을 수 있었다.', en: 'I could easily find the information I needed.' },
  { k: 'efc1', t: '작업을 빠르게 끝낼 수 있었다.', en: 'I could complete the tasks quickly.' },
  { k: 'efc2', t: '작업을 끝내는 데 불필요한 단계가 많았다.', en: 'There were too many unnecessary steps to complete the tasks.' },
  { k: 'sat1', t: '화면 구성이 이해하기 쉬웠다.', en: 'The screen layout was easy to understand.' },
  { k: 'sat2', t: '실제로 길찾기를 할 때도 이 화면을 쓰고 싶다.', en: 'I would like to use this screen when I actually look up routes.' }
];

const D = {
  pid: '', order: '', mode: '', device: '', startedAt: '', lang: '',
  demo: {}, rounds: [], prefer: '', comment: ''
};
let flow = [];
let step = 0;
let run = null;
let P = null;

const $app = document.getElementById('app');
const qs = new URLSearchParams(location.search);

function hm2m(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }
function m2hm(m) { return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function addMin(t, m) { return m2hm(hm2m(t) + m); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function toast(msg, ms = 2200) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms);
}

function detectDevice() {
  const ua = navigator.userAgent;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (/iPhone|Android.+Mobile/.test(ua)) return 'mobile';
  if (/iPad|Android/.test(ua) || (touch && /Macintosh/.test(ua))) return 'tablet';
  return 'pc';
}

async function assignOrder() {
  const o = (qs.get('order') || '').toUpperCase();
  if (o === 'AB' || o === 'BA') return o;
  if (ENDPOINT) {
    try {
      const ctl = new AbortController();
      setTimeout(() => ctl.abort(), 3500);
      const r = await fetch(ENDPOINT + '?action=count', { signal: ctl.signal });
      const j = await r.json();
      return j.count % 2 === 0 ? 'AB' : 'BA';
    } catch (e) {}
  }
  return Math.random() < 0.5 ? 'AB' : 'BA';
}

function buildFlow() {
  flow = [{ t: 'intro' }, { t: 'demo' }, { t: 'tutorial' }];
  for (let r = 0; r < 2; r++) {
    flow.push({ t: 'roundIntro', r });
    for (let k = 0; k < 3; k++) {
      flow.push({ t: 'situation', r, k });
      flow.push({ t: 'task', r, k });
      flow.push({ t: 'seq', r, k });
    }
    flow.push({ t: 'survey', r });
  }
  flow.push({ t: 'final' }, { t: 'done' });
}

function go(n) {
  step = n === undefined ? step + 1 : n;
  const f = flow[step];
  window.scrollTo(0, 0);
  document.getElementById('toast').classList.remove('on');
  const cz = document.getElementById('coach'); if (cz) cz.remove();
  ({ intro: vIntro, demo: vDemo, tutorial: vTutorial, roundIntro: vRoundIntro, situation: vSituation, task: vTask, seq: vSeq, survey: vSurvey, final: vFinal, done: vDone })[f.t](f);
}

function progressBar() {
  const pct = Math.round(step / (flow.length - 1) * 100);
  return `<div class="progress"><i style="width:${pct}%"></i></div>`;
}

function setLang(l) {
  LANG = l; D.lang = l;
  document.documentElement.lang = l;
  document.title = L('길찾기 사용성 테스트', 'Route Search Usability Test');
}

function vIntro() {
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <div class="toprow"><span class="badge">${L('사용성 테스트 · 약 10분', 'Usability test · about 10 min')}</span><button class="langbtn" id="lang">${L('English', '한국어')}</button></div>
    <h1>${L('지도 앱 대중교통 길찾기<br>사용성 테스트에 참여해 주세요', 'Please join our usability test<br>on transit route search in a map app')}</h1>
    <p>${L('안녕하세요! 저희는 서강대학교 <b>Foundations of HCI</b> 수업을 듣는 학생들입니다. 기말 프로젝트로 네이버 지도 앱의 대중교통 길찾기 화면을 개선하고 있고, 기존 화면과 저희가 바꾼 화면 중 어느 쪽이 더 쓰기 편한지 확인하려고 합니다.',
      'Hello! We are students in the <b>Foundations of HCI</b> course at Sogang University. For our final project, we are improving the transit route search screens of the Naver Map app, and we want to find out which is easier to use: the current screens or the ones we redesigned.')}</p>
    <div class="infobox"><ul>
      ${L(`<li>두 가지 화면으로 같은 종류의 작업을 3개씩 해보세요.</li>
      <li>작업마다 상황이 주어집니다. 실제로 그 상황이라고 생각하고 평소처럼 써주세요.</li>
      <li>작업 시간과 누른 횟수가 자동으로 기록됩니다. 잘하고 못하고를 보는 게 아니라 <b>화면이 얼마나 편한지</b>를 보는 겁니다.</li>
      <li>마지막에 간단한 설문이 있습니다.</li>`,
      `<li>You will do the same kinds of tasks, 3 on each of two screen designs.</li>
      <li>Each task comes with a situation. Imagine you are really in it and use the app as you normally would.</li>
      <li>Task time and taps are recorded automatically. We are not testing you, we are testing <b>how easy the screens are</b>.</li>
      <li>There is a short survey at the end.</li>
      <li>The map screens are shown in English, like the English mode of the Naver Map app.</li>`)}
    </ul></div>
    <h2>${L('개인정보 및 동의', 'Privacy and consent')}</h2>
    <p class="muted">${L('응답은 익명으로 저장되고 수업 과제 분석에만 쓰입니다. 언제든 중간에 그만둘 수 있고, 그만두면 응답은 저장되지 않습니다. 휴대폰으로 참여하는 걸 추천합니다.',
      'Your responses are stored anonymously and used only for analysis in this course project. You can stop at any time, and if you stop, nothing is saved. We recommend taking part on a phone.')}</p>
    <label class="check"><input type="checkbox" id="agree"> ${L('위 내용을 확인했고 테스트 참여에 동의합니다.', 'I have read the above and agree to take part in this test.')}</label>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>${L('시작하기', 'Start')}</button></div>`;
  const a = document.getElementById('agree'), n = document.getElementById('next');
  a.onchange = () => n.disabled = !a.checked;
  n.onclick = () => go();
  document.getElementById('lang').onclick = () => { setLang(LANG === 'en' ? 'ko' : 'en'); vIntro(); };
}

// items: 저장값 문자열 배열. 화면에는 N()으로 바꾼 이름을 보여주고, 저장은 원래 값으로 한다
function optGroup(name, items, val) {
  return `<div class="opts" data-name="${name}">${items.map(i => `<button class="opt${val === i ? ' on' : ''}" data-v="${esc(i)}">${esc(N(i))}</button>`).join('')}</div>`;
}

function bindOpts(onChange) {
  $app.querySelectorAll('.opts').forEach(g => {
    g.onclick = e => {
      const b = e.target.closest('.opt'); if (!b) return;
      g.querySelectorAll('.opt').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
      onChange(g.dataset.name, b.dataset.v);
    };
  });
}

function vDemo() {
  const qsList = [
    { k: 'age', t: L('나이대가 어떻게 되십니까?', 'What is your age group?'), o: ['10대', '20대 초반', '20대 후반', '30대', '40대 이상'] },
    { k: 'job', t: L('지금 하시는 일은 무엇입니까?', 'What do you currently do?'), o: ['대학(원)생', '직장인', '기타'] },
    { k: 'mapApp', t: L('평소에 가장 많이 쓰는 지도 앱은 무엇입니까?', 'Which map app do you use most often?'), o: ['네이버 지도', '카카오맵', '구글 지도', 'T맵', '기타'] },
    { k: 'transitFreq', t: L('지도 앱으로 대중교통 길찾기를 얼마나 자주 하십니까?', 'How often do you search for transit routes in a map app?'), o: ['거의 매일', '주 2~3회', '주 1회', '월 1~2회', '거의 안 함'] }
  ];
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <h1>${L('먼저 간단히 알려주세요', 'First, a few quick questions')}</h1>
    ${qsList.map(q => `<div class="q"><div class="qt">${q.t}</div>${optGroup(q.k, q.o, D.demo[q.k])}</div>`).join('')}
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>${L('다음', 'Next')}</button></div>`;
  const n = document.getElementById('next');
  const chk = () => n.disabled = !qsList.every(q => D.demo[q.k]);
  bindOpts((k, v) => { D.demo[k] = v; chk(); });
  chk();
  n.onclick = () => go();
}

function verOf(r) { return D.order[r]; }

function vRoundIntro(f) {
  const first = f.r === 0;
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${first ? L('첫 번째 화면', 'First screen') : L('두 번째 화면', 'Second screen')}</span>
    <h1>${first ? L('첫 번째 화면으로<br>작업 3개를 해보겠습니다', 'Let’s do 3 tasks<br>on the first screen') : L('이번엔 다른 화면으로<br>작업 3개를 해보겠습니다', 'Now 3 tasks<br>on a different screen')}</h1>
    <p>${first ? L('작업마다 상황 설명이 먼저 나옵니다. 읽고 시작을 누르면 화면이 열립니다.', 'Each task starts with a short situation. Read it and tap Start to open the screen.')
      : L('아까와 같은 상황으로 한 번 더 해봅니다. 이번에는 화면 구성이 다를 수 있습니다.', 'You will do the same situations once more. This time the screen layout may be different.')}</p>
    <div class="infobox"><ul>
      ${L(`<li>화면 위 검은 띠에 할 일이 계속 보입니다.</li>
      <li>다 했으면 화면 아래 파란 <b>답하기</b> 버튼을 눌러 주세요.</li>
      <li>도저히 못 찾겠으면 답하기에서 <b>모르겠어요</b>를 골라도 괜찮습니다.</li>
      <li>한 작업에 최대 ${TIME_LIMIT / 60}분이 지나면 자동으로 다음으로 넘어갑니다.</li>`,
      `<li>The black bar at the top always shows your task.</li>
      <li>When you are done, tap the blue <b>Answer</b> button at the bottom.</li>
      <li>If you really can’t find it, it’s okay to choose <b>I don’t know</b>.</li>
      <li>After ${TIME_LIMIT / 60} minutes, the task moves on automatically.</li>`)}
    </ul></div>
  </div>
  <div class="bottom"><button class="btn" id="next">${L('확인', 'OK')}</button></div>`;
  document.getElementById('next').onclick = () => go();
}

function vSituation(f) {
  const s = scenarioOf(f.r), T = TASKS[f.k];
  $app.innerHTML = `${progressBar()}
  <div class="sit">
    <p class="muted" style="margin:0 0 10px">${f.r === 0 ? L('첫 번째 화면', 'First screen') : L('두 번째 화면', 'Second screen')} · ${L('작업', 'Task')} ${f.k + 1} / 3</p>
    <div class="card">
      <div class="meta">${T.meta(s).map(m => `<span>${esc(m)}</span>`).join('')}</div>
      <p class="story">${esc(T.story(s))}</p>
      <div class="mission">${T.mission(s)}</div>
      <p class="hint">${L("찾았으면 화면 아래 '답하기'를 눌러 주세요.", "When you find it, tap 'Answer' at the bottom.")}</p>
    </div>
    <p class="muted" style="margin-top:14px">${L('시작을 누르면 시간이 재기 시작합니다.', 'The timer starts when you tap Start.')}</p>
  </div>
  <div class="bottom"><button class="btn" id="next">${L('시작', 'Start')}</button></div>`;
  document.getElementById('next').onclick = () => go();
}

// ===== 튜토리얼: 게임처럼 화면을 어둡게 하고 한 곳만 밝혀서 직접 눌러보게 한다 (기록 안 함) =====
const wait = ms => new Promise(r => setTimeout(r, ms));

function coachRect(el) {
  const r = el.getBoundingClientRect();
  const fe = el.ownerDocument.defaultView.frameElement;
  if (!fe) return r;
  const f = fe.getBoundingClientRect();
  return { left: r.left + f.left, top: r.top + f.top, right: r.right + f.left, bottom: r.bottom + f.top, width: r.width, height: r.height };
}

// o: { n, el, text, tap, btn, delay }  tap이면 그 자리를 눌러야, 아니면 버튼을 눌러야 넘어간다
function coachStep(o) {
  return new Promise(async resolve => {
    if (o.delay) await wait(o.delay);
    let cz = document.getElementById('coach');
    if (!cz) { cz = document.createElement('div'); cz.id = 'coach'; document.body.appendChild(cz); }
    const el = o.el || null;
    if (el && el.ownerDocument !== document) el.scrollIntoView({ block: 'nearest' });
    await wait(60);
    const app = $app.getBoundingClientRect();
    const P = 6;
    let html = '';
    let r = null;
    if (el) {
      const b = coachRect(el);
      r = { l: b.left - P, t: b.top - P, w: b.width + P * 2, h: b.height + P * 2 };
      r.b = r.t + r.h; r.r = r.l + r.w;
      html += `<div class="c-hole${o.tap ? ' tap' : ''}" style="left:${r.l}px;top:${r.t}px;width:${r.w}px;height:${r.h}px"></div>`;
      if (o.tap) {
        // 구멍 바깥만 막는다: 표시된 곳은 실제로 눌린다
        const W = innerWidth, H = innerHeight;
        html += `<div class="c-block" style="left:0;top:0;width:${W}px;height:${Math.max(0, r.t)}px"></div>
          <div class="c-block" style="left:0;top:${r.b}px;width:${W}px;height:${Math.max(0, H - r.b)}px"></div>
          <div class="c-block" style="left:0;top:${r.t}px;width:${Math.max(0, r.l)}px;height:${r.h}px"></div>
          <div class="c-block" style="left:${r.r}px;top:${r.t}px;width:${Math.max(0, W - r.r)}px;height:${r.h}px"></div>`;
      } else html += '<div class="c-block" style="inset:0"></div>';
    } else html += '<div class="c-dim"></div>';
    html += `<div class="c-bub" style="left:${app.left + 16}px;width:${app.width - 32}px">
      <div class="c-step">${L('연습', 'Practice')} ${o.n} / 10</div>
      <div class="c-txt">${o.text}</div>
      ${o.tap ? `<div class="c-tapnote">${L('👆 밝게 표시된 곳을 눌러 보세요', '👆 Tap the highlighted spot')}</div>` : `<button class="c-go">${o.btn || L('다음', 'Next')}</button>`}
    </div>`;
    cz.innerHTML = html;
    const bub = cz.querySelector('.c-bub');
    const bh = bub.offsetHeight;
    let top;
    if (!r) top = app.top + (app.height - bh) / 2;
    else if (r.b + 14 + bh < innerHeight - 8) top = r.b + 14;
    else if (r.t - 14 - bh > 8) top = r.t - 14 - bh;
    else top = Math.max(8, innerHeight - bh - 8);
    bub.style.top = top + 'px';
    const end = () => { cz.innerHTML = ''; resolve(); };
    if (o.tap) {
      const h = () => { el.removeEventListener('click', h); setTimeout(end, 250); };
      el.addEventListener('click', h);
    } else cz.querySelector('.c-go').onclick = end;
  });
}

async function vTutorial() {
  const story = L('친구와 저녁 늦게 카페에서 만나기로 했어요. 늦게까지 여는 곳이면 좋겠어요.', 'You are meeting a friend at a cafe late in the evening. You want a place that stays open late.');
  const mission = L('<b>가장 늦게까지 여는 카페</b>를 찾아 주세요.', 'Find the <b>cafe that stays open the latest</b>.');
  $app.innerHTML = `${progressBar()}
  <div class="sit">
    <p class="muted" style="margin:0 0 10px">${L('연습', 'Practice')}</p>
    <div class="card">
      <div class="meta"><span>${L('연습', 'Practice')}</span><span>${L('기록되지 않음', 'Not recorded')}</span></div>
      <p class="story">${story}</p>
      <div class="mission">${mission}</div>
      <p class="hint">${L("찾았으면 화면 아래 '답하기'를 눌러 주세요.", "When you find it, tap 'Answer' at the bottom.")}</p>
    </div>
  </div>
  <div class="bottom"><button class="btn" id="next">${L('시작', 'Start')}</button></div>`;
  const q = s => document.querySelector(s);
  await coachStep({ n: 1, text: L('본 테스트 전에 <b>연습</b>을 한 번 해 보겠습니다.<br>연습은 기록되지 않으니 편하게 해 보세요.', 'Let’s do one <b>practice</b> round before the real test.<br>Nothing is recorded, so relax.'), btn: L('좋아요', 'OK') });
  await coachStep({ n: 2, el: q('.story'), text: L('작업마다 먼저 <b>상황</b>이 나옵니다.', 'Each task starts with a <b>situation</b>.') });
  await coachStep({ n: 3, el: q('.mission'), text: L('<b>할 일</b>은 여기에 있습니다.<br>파란 굵은 글씨가 핵심입니다.', 'Your <b>task</b> is here.<br>The bold blue words are the key.') });
  await coachStep({ n: 4, el: q('#next'), tap: true, text: L('다 읽었으면 <b>시작</b>을 누릅니다.', 'When you’re ready, tap <b>Start</b>.') });

  $app.innerHTML = `
  <div class="taskbar"><div class="tt">${mission}</div></div>
  <div id="proto"><iframe id="pframe" title="${L('연습 화면', 'Practice screen')}"></iframe><button class="answer-fab" id="found">${L('답하기', 'Answer')}</button></div>`;
  const frame = q('#pframe');
  // 답하기는 안내와 상관없이 처음부터 작동한다
  let sheetCoached = false;
  q('#found').onclick = async () => {
    const cafes = [['ongi', L('카페 온기', 'Cafe Ongi')], ['sodam', L('소담 커피', 'Sodam Coffee')], ['bam', L('밤편지', 'Bampyeonji')]];
    const opts = cafes.sort(() => Math.random() - 0.5);
    opts.push(['?', L('모르겠어요', 'I don’t know')]);
    const box = document.createElement('div');
    box.id = 'ansbox';
    box.innerHTML = `<div class="dim" data-a="ansclose"></div>
      <div class="sheet"><div class="grab"></div>
        <h3>${L('가장 늦게까지 여는 카페는 어디인가요?', 'Which cafe stays open the latest?')}</h3>
        ${opts.map(([id, nm]) => `<button class="sopt" data-ans="${id}"><span class="sn">${esc(nm)}</span></button>`).join('')}
        <button class="btn ghost" data-a="ansclose">${L('다시 찾아볼게요', 'Keep looking')}</button>
      </div>`;
    box.onclick = e => {
      const a = e.target.closest('[data-ans]');
      if (a) { tutorialEnd(a.dataset.ans === 'sodam'); return; }
      if (e.target.closest('[data-a="ansclose"]')) box.remove();
    };
    q('#proto').appendChild(box);
    if (!sheetCoached) {
      sheetCoached = true;
      await coachStep({ n: 10, el: box.querySelector('.sheet'), delay: 650, text: L('알맞은 답을 고릅니다.<br>정말 모르겠으면 <b>모르겠어요</b>를 골라도 괜찮습니다.', 'Pick the right answer.<br>If you really can’t tell, <b>I don’t know</b> is okay.'), btn: L('알겠어요', 'Got it') });
    }
  };
  await new Promise(r => { frame.onload = r; frame.src = 'practice.html?' + (LANG === 'en' ? 'lang=en&' : '') + 'r=' + Date.now(); });
  await wait(200);
  await coachStep({ n: 5, el: q('.taskbar'), text: L('작업하는 동안 할 일은 <b>화면 맨 위</b>에 계속 보입니다.', 'While you work, the task stays at the <b>top of the screen</b>.') });
  // 연습 화면 안을 가리키는 단계: 화면 안에 접근할 수 없으면 건너뛴다
  let fd = null;
  try { fd = frame.contentDocument; if (!fd.querySelector('[data-id="ongi"]')) fd = null; } catch (e) { fd = null; }
  if (fd) {
    await coachStep({ n: 6, el: fd.querySelector('[data-id="ongi"]'), tap: true, text: L('자세한 정보를 보려면 <b>카드</b>를 누릅니다.', 'Tap a <b>card</b> to see details.') });
    await coachStep({ n: 7, el: fd.getElementById('row-hours'), delay: 150, text: L('여기에 <b>영업시간</b>이 나옵니다.<br>카페 온기는 21시까지네요.', 'The <b>hours</b> are shown here.<br>Cafe Ongi is open until 21:00.') });
    await coachStep({ n: 8, el: fd.getElementById('back'), tap: true, text: L('다른 카페를 보려면 <b>뒤로</b> 갑니다.', 'Go <b>back</b> to see other cafes.') });
  }
  await coachStep({ n: 9, text: L('이제 <b>직접</b> 해 보세요!<br>나머지 카페도 열어 보고, 답을 찾으면 아래 <b>답하기</b>를 누릅니다.', 'Now try it <b>yourself</b>!<br>Open the other cafes, and when you find the answer, tap <b>Answer</b> at the bottom.'), btn: L('직접 해 볼게요', 'I’ll try') });
}

function tutorialEnd(ok) {
  const cz = document.getElementById('coach'); if (cz) cz.remove();
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${L('연습 완료', 'Practice done')}</span>
    <h1>${ok ? L('정답입니다! 🎉', 'Correct! 🎉') : L('아쉬워요!', 'Not quite!')}</h1>
    ${ok ? '' : `<p>${L('정답은 <b>소담 커피</b>입니다. 23시까지 엽니다.', 'The answer is <b>Sodam Coffee</b>. It is open until 23:00.')}</p>`}
    <h2>${L('본 테스트도 똑같이 하면 됩니다', 'The real test works the same way')}</h2>
    <div class="infobox"><ul>
      ${L(`<li>상황과 할 일을 읽고 <b>시작</b>을 누릅니다.</li>
      <li>화면을 직접 눌러 보며 정보를 찾습니다.</li>
      <li>찾았으면 <b>답하기</b>를 누르고 답을 고릅니다.</li>
      <li>테스트에서 쓰지 않는 버튼은 눌러도 안내만 뜹니다.</li>`,
      `<li>Read the situation and task, then tap <b>Start</b>.</li>
      <li>Tap around the screen to find the information.</li>
      <li>When you find it, tap <b>Answer</b> and pick your answer.</li>
      <li>Buttons not used in this test only show a short notice.</li>`)}
    </ul></div>
    <p class="muted">${L('이제부터는 시간과 누른 횟수가 기록됩니다. 평소처럼 편하게 해 주세요.', 'From now on, time and taps are recorded. Just use it as you normally would.')}</p>
  </div>
  <div class="bottom"><button class="btn" id="next">${L('본 테스트 시작', 'Start the test')}</button></div>`;
  document.getElementById('next').onclick = () => go();
}

const FRAME_CSS = `
.nm-textbtn{display:none !important}
.drag-scrolling, .drag-scrolling *{cursor:grabbing !important;user-select:none !important}
`;
const MOBILE_CSS = `
:root{--frame-width:100vw !important;--frame-height:100vh !important;--bezel-width:0px !important;--screen-radius:0px !important;--device-radius:0px !important;--proto-scale:1 !important}
.nm-device{box-shadow:none !important;background:transparent !important;border-radius:0 !important}
.nm-device::before,.nm-device::after{display:none !important}
.nm-island{display:none !important}
`;

function isNarrow(doc) { return (doc.defaultView ? doc.defaultView.innerWidth : window.innerWidth) < 600; }

function newRun(f) {
  const s = scenarioOf(f.r);
  return {
    r: f.r, k: f.k, ver: verOf(f.r), s, T: TASKS[f.k],
    t0: 0, taps: 0, irr: 0, backs: 0, first: '', firstMs: '', firstOk: '',
    screens: 0, path: '', scr: null, scroll: 0, sc: new Map(), log: [],
    done: false, timer: null, pushTimer: null, paused: 0, answer: undefined
  };
}

function tapLabel(t) {
  const k = t.closest('[data-k]');
  const el = t.closest('button,[role=button],a,.rx-grab,.rx-dragzone');
  if (k && (!el || k.contains(el)) && (!el || el === k)) return k.dataset.k;
  if (!el) return '(빈 곳)';
  if (el.dataset && el.dataset.k) return el.dataset.k;
  const txt = (el.getAttribute('aria-label') || el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 18);
  return (el.classList.contains('proto-dead') ? '[무반응]' : '') + (txt || el.className.split(' ')[0]);
}

function screenOf(st) {
  if (st.sheet) return '환승역시트';
  if (st.arr) return '도착정보시트';
  if (st.screen === 'detail') return st.expanded ? '상세(버스비교)' : '상세';
  return '목록';
}

function wireFrame(doc) {
  const st = doc.createElement('style');
  st.textContent = FRAME_CSS + (isNarrow(doc) ? MOBILE_CSS : '');
  doc.head.appendChild(st);

  let down = null, drag = null, swallow = false;
  doc.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY, t: e.target };
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('.rx-grab,.rx-dragzone,input,textarea')) return;
    const sc = e.target.closest('.nm-scroll');
    if (sc && sc.scrollHeight > sc.clientHeight) drag = { el: sc, y: e.clientY, top: sc.scrollTop, moved: false };
  }, true);
  doc.addEventListener('pointermove', e => {
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dy) > 6) { drag.moved = true; doc.documentElement.classList.add('drag-scrolling'); }
    if (drag.moved) { drag.el.scrollTop = drag.top - dy; e.preventDefault(); }
  }, true);
  doc.addEventListener('pointerup', e => {
    const wasDrag = drag && drag.moved;
    if (drag) { doc.documentElement.classList.remove('drag-scrolling'); drag = null; }
    if (wasDrag) { swallow = true; setTimeout(() => { swallow = false; }, 50); down = null; return; }
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const target = down.t; down = null;
    if (moved > 10) return;
    onTap(target);
  }, true);
  doc.addEventListener('pointercancel', () => { down = null; if (drag) { doc.documentElement.classList.remove('drag-scrolling'); drag = null; } }, true);
  doc.addEventListener('click', e => { if (swallow) { e.preventDefault(); e.stopPropagation(); } }, true);
  doc.addEventListener('scroll', e => {
    if (!run || run.done) return;
    const el = e.target; if (!el || el.scrollTop === undefined) return;
    const prev = run.sc.has(el) ? run.sc.get(el) : 0;
    run.scroll += Math.abs(el.scrollTop - prev); run.sc.set(el, el.scrollTop);
  }, true);
}

function onTap(target) {
  if (!run || run.done || run.paused) return;
  const now = Math.round(performance.now() - run.t0);
  run.taps++;
  const el = target.closest('button,[role=button],a,.rx-grab,.rx-dragzone,[data-k]');
  if (!el || el.classList.contains('proto-dead')) run.irr++;
  if (el && el.classList.contains('proto-dead')) toast(L('이 테스트에서는 쓰지 않는 기능입니다', 'This feature is not used in this test'), 1600);
  if (el && ['뒤로', 'Back'].includes(el.getAttribute('aria-label'))) run.backs++;
  const lab = tapLabel(target);
  if (run.taps === 1) {
    run.first = lab; run.firstMs = now;
    run.firstOk = (run.T.first(run.s)[run.ver] || []).includes(lab) ? 1 : 0;
  }
  run.log.push((now / 1000).toFixed(1) + 's ' + lab);
}

function vTask(f) {
  run = newRun(f);
  const T = run.T, s = run.s;
  $app.innerHTML = `
  <div class="taskbar">
    <div class="tt">${T.mission(s)}</div>
  </div>
  <div id="proto"><iframe id="pframe" title="${L('길찾기 화면', 'Route screen')}"></iframe><button class="answer-fab" id="found">${L('답하기', 'Answer')}</button></div>`;
  const fb = document.getElementById('found');
  if (fb) fb.onclick = () => askAnswer();
  const frame = document.getElementById('pframe');
  frame.onload = () => {
    try { wireFrame(frame.contentDocument); } catch (e) {}
    run.t0 = performance.now();
    run.timer = setTimeout(() => { if (!run.done) { toast(L('시간이 지나서 다음으로 넘어갑니다', 'Time is up. Moving on.')); finishTask(false, false, true); } }, TIME_LIMIT * 1000);
    if (T.push) run.pushTimer = setTimeout(showMissPush, 1000);
  };
  frame.src = (LANG === 'en' ? s.page[run.ver].replace('.html', '_en.html') : s.page[run.ver]) + '?r=' + Date.now();
}

window.addEventListener('message', e => {
  if (!run || run.done || !e.data || !e.data.proto) return;
  const frame = document.getElementById('pframe');
  if (!frame || e.source !== frame.contentWindow || !run.t0) return;
  const st = e.data.state;
  const sc = screenOf(st);
  if (sc !== run.scr) { if (run.scr !== null) run.screens++; run.scr = sc; run.path += (run.path ? '>' : '') + sc; }
  run.last = st;
});

function showMissPush() {
  if (!run || run.done) return;
  const s = run.s;
  const el = document.createElement('div');
  el.className = 'push';
  el.innerHTML = `<div class="pi">${L('버스', 'Bus')}</div><div class="pt"><b>${L(esc(s.topBus) + '번 버스가 방금 떠났어요', 'Bus ' + esc(s.topBus) + ' just left')}</b>${L(esc(s.stopName) + ' 정류장', esc(N(s.stopName)) + ' stop')}</div>`;
  document.getElementById('proto').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function finishTask(ok, gaveUp, timeout, extra = {}) {
  if (run.done) return;
  run.done = true;
  clearTimeout(run.timer); clearTimeout(run.pushTimer);
  const end = extra.at || performance.now();
  delete extra.at;
  const sec = Math.round((end - run.t0) / 100) / 10;
  const rec = {
    ver: run.ver, task: run.T.id, sec, ok: ok ? 1 : 0, taps: run.taps,
    err: run.irr + run.backs, irr: run.irr, backs: run.backs,
    first: run.first, firstMs: run.firstMs, firstOk: run.firstOk,
    screens: run.screens, path: run.path, scroll: Math.round(run.scroll),
    giveup: gaveUp ? 1 : 0, timeout: timeout ? 1 : 0, log: run.log.join(' | ')
  };
  if (extra.answer !== undefined) rec.answer = extra.answer;
  if (extra.stateOk !== undefined) rec.stateOk = extra.stateOk;
  if (extra.atAnswer !== undefined) rec.atAnswer = extra.atAnswer;
  D.rounds[run.r] = D.rounds[run.r] || { ver: run.ver, scenario: run.s.id, tasks: [], seq: [], survey: {} };
  D.rounds[run.r].tasks[run.k] = rec;
  setTimeout(() => go(), 250);
}

function askAnswer() {
  const T = run.T, s = run.s;
  run.paused = 1;
  const opts = [...T.choices(s)].sort(() => Math.random() - 0.5);
  opts.push('모르겠어요');
  const box = document.createElement('div');
  box.id = 'ansbox';
  box.innerHTML = `<div class="dim" data-a="ansclose"></div>
    <div class="sheet"><div class="grab"></div>
      <h3>${esc(T.ask(s))}</h3>
      ${opts.map(o => `<button class="sopt" data-ans="${esc(o)}"><span class="sn">${esc(N(o))}</span></button>`).join('')}
      <button class="btn ghost" data-a="ansclose">${L('다시 찾아볼게요', 'Keep looking')}</button>
    </div>`;
  document.getElementById('proto').appendChild(box);
  box.onclick = e => {
    const a = e.target.closest('[data-ans]');
    if (a) {
      run.paused = 0;
      const ansOk = a.dataset.ans === T.correct(s);
      const stateOk = T.done ? (run.last && T.done(run.last, s) ? 1 : 0) : '';
      const last = run.last;
      const atAnswer = last ? [screenOf(last), last.bus, s.stChoices[last.xfer || 0]].join(' · ') : '';
      finishTask(ansOk, a.dataset.ans === '모르겠어요', false, { answer: a.dataset.ans, stateOk, atAnswer });
      return;
    }
    if (e.target.closest('[data-a="ansclose"]')) { run.paused = 0; box.remove(); }
  };
}

function vSeq(f) {
  const rec = D.rounds[f.r].tasks[f.k];
  let val = null;
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${rec.ok ? L('작업 완료', 'Task done') : L('다음으로 넘어갑니다', 'Moving on')}</span>
    <h1>${L('방금 작업은 얼마나 쉬웠나요?', 'How easy was that task?')}</h1>
    <div class="likert seven opts" data-name="seq">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="opt" data-v="${n}">${n}</button>`).join('')}</div>
    <div class="lk-lab"><span>${L('매우 어려움', 'Very difficult')}</span><span>${L('매우 쉬움', 'Very easy')}</span></div>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>${L('다음', 'Next')}</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { val = Number(v); n.disabled = false; });
  n.onclick = () => { D.rounds[f.r].seq[f.k] = val; go(); };
}

function vSurvey(f) {
  const ans = {};
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${f.r === 0 ? L('첫 번째 화면 설문', 'First screen survey') : L('두 번째 화면 설문', 'Second screen survey')}</span>
    <h1>${L('방금 쓴 화면은 어땠나요?', 'How was the screen you just used?')}</h1>
    <p class="muted">${L('1 = 전혀 아니다, 5 = 매우 그렇다', '1 = Strongly disagree, 5 = Strongly agree')}</p>
    ${SURVEY.map((q, i) => `<div class="q"><div class="qt">${i + 1}. ${L(q.t, q.en)}</div>
      <div class="likert opts" data-name="${q.k}">${[1, 2, 3, 4, 5].map(n => `<button class="opt" data-v="${n}">${n}</button>`).join('')}</div>
      <div class="lk-lab"><span>${L('전혀 아니다', 'Strongly disagree')}</span><span>${L('매우 그렇다', 'Strongly agree')}</span></div></div>`).join('')}
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>${L('다음', 'Next')}</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { ans[k] = Number(v); n.disabled = SURVEY.some(q => !ans[q.k]); });
  n.onclick = () => { D.rounds[f.r].survey = ans; go(); };
}

function vFinal() {
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <h1>${L('마지막 질문입니다', 'Last questions')}</h1>
    <div class="q"><div class="qt">${L('두 화면 중 어느 쪽이 더 쓰기 편했나요?', 'Which of the two screens was easier to use?')}</div>${optGroup('prefer', ['첫 번째 화면', '두 번째 화면', '비슷했다'], D.prefer)}</div>
    <div class="q"><div class="qt">${L('불편했던 점이나 좋았던 점이 있으면 자유롭게 적어주세요. (선택)', 'Feel free to write anything you found inconvenient or liked. (optional)')}</div><textarea id="cmt" placeholder="${L('예) 버스 바꾸는 버튼을 찾기 어려웠어요', 'e.g. It was hard to find the button to change buses')}"></textarea></div>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>${L('제출하기', 'Submit')}</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { D.prefer = v; n.disabled = false; });
  n.onclick = async () => {
    n.disabled = true; n.textContent = L('제출 중...', 'Submitting...');
    D.comment = document.getElementById('cmt').value.trim();
    await submit();
    go();
  };
}

function flatRow() {
  const row = {
    submittedAt: new Date().toISOString(), pid: D.pid, lang: D.lang || LANG, order: D.order, mode: D.mode, device: D.device,
    screen: `${screen.width}x${screen.height}`, ...D.demo
  };
  const byVer = {};
  D.rounds.forEach(r => { byVer[r.ver] = r; });
  ['A', 'B'].forEach(v => {
    const r = byVer[v];
    if (!r) return;
    row[`${v}_scenario`] = r.scenario;
    r.tasks.forEach((t, k) => {
      const p = `${v}_T${k + 1}_`;
      ['sec', 'ok', 'taps', 'err', 'irr', 'backs', 'firstOk', 'firstMs', 'first', 'screens', 'path', 'scroll', 'giveup', 'timeout'].forEach(x => { row[p + x] = t[x]; });
      row[p + 'seq'] = r.seq[k];
      if (t.answer !== undefined) row[p + 'answer'] = t.answer;
      if (t.stateOk !== undefined && t.stateOk !== '') row[p + 'stateOk'] = t.stateOk;
      if (t.atAnswer !== undefined) row[p + 'atAnswer'] = t.atAnswer;
      row[p + 'log'] = t.log;
    });
    SURVEY.forEach(q => { row[`${v}_${q.k}`] = r.survey[q.k]; });
  });
  row.preferRaw = D.prefer;
  row.prefer = D.prefer === '비슷했다' ? 'same' : D.prefer === '첫 번째 화면' ? D.order[0] : D.order[1];
  row.comment = D.comment;
  return row;
}

async function post(obj) {
  if (!ENDPOINT) return false;
  try {
    await fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj) });
    return true;
  } catch (e) { return false; }
}

async function submit() {
  const row = flatRow();
  try {
    const all = JSON.parse(localStorage.getItem('hci_rows') || '[]');
    all.push(row); localStorage.setItem('hci_rows', JSON.stringify(all));
  } catch (e) {}
  const ok = await post({ type: 'response', row });
  if (!ok && ENDPOINT) {
    await new Promise(r => setTimeout(r, 1200));
    await post({ type: 'response', row });
  }
  if (qs.get('debug')) console.log(row);
}

function vDone() {
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${L('완료', 'Done')}</span>
    <h1>${L('참여해 주셔서 감사합니다!', 'Thank you for taking part!')}</h1>
    <p>${L('응답이 저장되었습니다. 저희 기말 프로젝트에 큰 도움이 됩니다.', 'Your responses have been saved. This helps our final project a lot.')}</p>
    <h2>${L('스타벅스 기프티콘 추첨 (선택)', 'Starbucks gift card draw (optional)')}</h2>
    <p>${L('참여해 주신 분 중 추첨을 통해 스타벅스 기프티콘을 드립니다. 원하시면 휴대폰 번호를 남겨주세요.', 'We will give Starbucks mobile gift cards to randomly selected participants. If you would like to enter, leave your Korean mobile number.')}</p>
    <p class="muted">${L('번호는 응답 내용과 따로 저장되고, 경품 발송에만 쓰인 뒤 발송이 끝나면 바로 삭제됩니다.', 'Your number is stored separately from your responses, used only to send the gift, and deleted right after sending.')}</p>
    <input type="tel" id="phone" inputmode="numeric" placeholder="010-0000-0000" maxlength="13">
    <label class="check" style="margin-top:10px"><input type="checkbox" id="pagree"> ${L('경품 발송을 위한 휴대폰 번호 수집에 동의합니다.', 'I agree to the collection of my phone number for sending the gift.')}</label>
    <button class="btn" id="enter" style="margin-top:14px" disabled>${L('응모하기', 'Enter')}</button>
    <p class="muted" id="emsg" style="margin-top:10px"></p>
  </div>`;
  const ph = document.getElementById('phone'), ag = document.getElementById('pagree'), en = document.getElementById('enter');
  const valid = () => /^01[0-9]-?\d{3,4}-?\d{4}$/.test(ph.value.trim());
  const chk = () => en.disabled = !(valid() && ag.checked);
  ph.oninput = () => {
    const d = ph.value.replace(/\D/g, '').slice(0, 11);
    ph.value = d.length > 7 ? `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}` : d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d;
    chk();
  };
  ag.onchange = chk;
  en.onclick = async () => {
    en.disabled = true; en.textContent = L('응모 중...', 'Entering...');
    await post({ type: 'contact', phone: ph.value.trim(), at: new Date().toISOString() });
    en.textContent = L('응모 완료', 'Entered');
    ph.disabled = true; ag.disabled = true;
    document.getElementById('emsg').textContent = L('응모되었습니다. 당첨되면 문자로 연락드리겠습니다.', 'You are entered. We will text you if you win.');
  };
}

async function init() {
  setLang(LANG);
  $app.innerHTML = '<div class="page"><p class="muted">' + L('불러오는 중...', 'Loading...') + '</p></div>';
  D.mode = qs.get('mode') || 'remote';
  D.device = detectDevice();
  D.startedAt = new Date().toISOString();
  D.pid = 'P' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
  D.order = await assignOrder();
  buildFlow();
  go(0);
}

window.addEventListener('beforeunload', e => {
  if (step > 0 && flow[step] && flow[step].t !== 'done') { e.preventDefault(); e.returnValue = ''; }
});

init();
