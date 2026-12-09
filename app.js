const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyP0IQn87SfO4l2XPtffPVLyOMriWqVIabH-TsDg3ss-QoTGJbJb8YVrRUm7ARyQvfa/exec';
const TIME_LIMIT = 120;

const SC = [
  {
    id: 1, page: { A: 'a.html', B: 'b.html' },
    from: '서강대학교 후문', destName: '잠실역', depart: '08:29',
    stopName: '서강대후문.마포아트센터', topBus: '173', fastBus: 'M7731',
    firstSt: '이대역', stairFree: '신촌역',
    busChoices: ['M7731', '6716', '마포10'], stChoices: ['이대역', '신촌역', '아현역']
  },
  {
    id: 2, page: { A: 'a2.html', B: 'b2.html' },
    from: '서강대학교 정문', destName: '강남역', depart: '13:29',
    stopName: '서강대정문.신수동', topBus: '753', fastBus: 'M6724',
    firstSt: '신촌역', stairFree: '이대역',
    busChoices: ['M6724', '7016', '마포08'], stChoices: ['신촌역', '이대역', '아현역']
  }
];

const TASKS = [
  {
    id: 'T1',
    meta: s => [s.depart, s.from + ' 앞', s.destName + ' 가는 길'],
    story: s => `${s.from}에서 ${s.destName}까지 가려고 지도 앱으로 길찾기를 켰어요. 정류장으로 걸어가는데 타려던 ${s.topBus}번 버스가 눈앞에서 떠나버렸어요.`,
    mission: s => `${s.destName}에 가장 빨리 도착하는 다른 버스로 경로를 바꾼 다음, 아래 '답하기'를 눌러 주세요.`,
    short: s => `${s.destName}에 <b>가장 빨리 도착하는 다른 버스</b>로 경로 바꾸기`,
    done: (st, s) => st.screen === 'detail' && st.bus === s.fastBus,
    ask: s => '어느 버스로 바꿨나요?',
    choices: s => s.busChoices,
    correct: s => s.fastBus,
    first: s => ({ A: ['card-' + s.fastBus], B: ['plus4', 'card-main'] }),
    push: true
  },
  {
    id: 'T2',
    meta: s => [s.depart, s.from + ' 앞', '무릎 통증'],
    story: s => `어제 운동하다가 무릎을 다쳐서 계단을 오르내리기가 힘들어요. 버스에서 내려 지하철로 갈아탈 때 계단이 없는 길로 가고 싶어요.`,
    mission: s => `계단 없이 2호선으로 갈아탈 수 있는 역으로 환승역을 바꾼 다음, 아래 '답하기'를 눌러 주세요.`,
    short: s => `<b>계단 없는 역</b>으로 환승역 바꾸기`,
    done: (st) => st.screen === 'detail' && st.xfer === 1,
    ask: s => '어느 역에서 갈아타는 걸로 바꿨나요?',
    choices: s => s.stChoices,
    correct: s => s.stairFree,
    first: s => ({ A: ['card-Sinchon'], B: ['card-main'] })
  },
  {
    id: 'T3',
    meta: s => [s.depart, s.from + ' 앞', '캐리어'],
    story: s => `큰 캐리어를 끌고 있어서 계단이 있으면 힘들어요. 가장 위에 있는 ${s.topBus}번 경로로 가려고 하는데, 버스에서 내려 지하철역까지 걸어가는 길에 계단이 있는지 미리 확인하고 싶어요.`,
    mission: s => `가장 위 경로에서 버스에서 내린 뒤 ${s.firstSt}까지 걸어가는 길에 계단이 있는지 확인한 다음, 아래 '답하기'를 눌러 주세요.`,
    short: s => `가장 위 경로, <b>${s.firstSt}까지 걷는 길에 계단</b>이 있는지 확인`,
    ask: s => `버스에서 내린 뒤 ${s.firstSt}까지 걸어가는 길에 계단이 있나요?`,
    choices: s => ['계단 있음', '계단 없음'],
    correct: s => '계단 있음',
    first: s => ({ A: ['card-main'], B: ['card-main'] })
  }
];

const SURVEY = [
  { k: 'eff1', t: '원하는 작업을 문제없이 끝낼 수 있었다.' },
  { k: 'eff2', t: '필요한 정보를 쉽게 찾을 수 있었다.' },
  { k: 'efc1', t: '작업을 빠르게 끝낼 수 있었다.' },
  { k: 'efc2', t: '작업을 끝내는 데 불필요한 단계가 많았다.' },
  { k: 'sat1', t: '화면 구성이 이해하기 쉬웠다.' },
  { k: 'sat2', t: '실제로 길찾기를 할 때도 이 화면을 쓰고 싶다.' }
];

const D = {
  pid: '', order: '', mode: '', device: '', startedAt: '',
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
  flow = [{ t: 'intro' }, { t: 'demo' }];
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
  ({ intro: vIntro, demo: vDemo, roundIntro: vRoundIntro, situation: vSituation, task: vTask, seq: vSeq, survey: vSurvey, final: vFinal, done: vDone })[f.t](f);
}

function progressBar() {
  const pct = Math.round(step / (flow.length - 1) * 100);
  return `<div class="progress"><i style="width:${pct}%"></i></div>`;
}

function vIntro() {
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">사용성 테스트 · 약 10분</span>
    <h1>지도 앱 대중교통 길찾기<br>사용성 테스트에 참여해 주세요</h1>
    <p>안녕하세요! 저희는 서강대학교 <b>Foundations of HCI</b> 수업을 듣는 학생들입니다. 기말 프로젝트로 네이버 지도 앱의 대중교통 길찾기 화면을 개선하고 있고, 기존 화면과 저희가 바꾼 화면 중 어느 쪽이 더 쓰기 편한지 확인하려고 합니다.</p>
    <div class="infobox"><ul>
      <li>두 가지 화면으로 같은 종류의 작업을 3개씩 해보세요.</li>
      <li>작업마다 상황이 주어집니다. 실제로 그 상황이라고 생각하고 평소처럼 써주세요.</li>
      <li>작업 시간과 누른 횟수가 자동으로 기록됩니다. 잘하고 못하고를 보는 게 아니라 <b>화면이 얼마나 편한지</b>를 보는 겁니다.</li>
      <li>마지막에 간단한 설문이 있습니다.</li>
    </ul></div>
    <h2>개인정보 및 동의</h2>
    <p class="muted">응답은 익명으로 저장되고 수업 과제 분석에만 쓰입니다. 언제든 중간에 그만둘 수 있고, 그만두면 응답은 저장되지 않습니다. 휴대폰으로 참여하는 걸 추천합니다.</p>
    <label class="check"><input type="checkbox" id="agree"> 위 내용을 확인했고 테스트 참여에 동의합니다.</label>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>시작하기</button></div>`;
  const a = document.getElementById('agree'), n = document.getElementById('next');
  a.onchange = () => n.disabled = !a.checked;
  n.onclick = () => go();
}

function optGroup(name, items, val) {
  return `<div class="opts" data-name="${name}">${items.map(i => `<button class="opt${val === i ? ' on' : ''}" data-v="${esc(i)}">${esc(i)}</button>`).join('')}</div>`;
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
    { k: 'age', t: '나이대가 어떻게 되십니까?', o: ['10대', '20대 초반', '20대 후반', '30대', '40대 이상'] },
    { k: 'job', t: '지금 하시는 일은 무엇입니까?', o: ['대학(원)생', '직장인', '기타'] },
    { k: 'mapApp', t: '평소에 가장 많이 쓰는 지도 앱은 무엇입니까?', o: ['네이버 지도', '카카오맵', '구글 지도', 'T맵', '기타'] },
    { k: 'transitFreq', t: '지도 앱으로 대중교통 길찾기를 얼마나 자주 하십니까?', o: ['거의 매일', '주 2~3회', '주 1회', '월 1~2회', '거의 안 함'] }
  ];
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <h1>먼저 간단히 알려주세요</h1>
    ${qsList.map(q => `<div class="q"><div class="qt">${q.t}</div>${optGroup(q.k, q.o, D.demo[q.k])}</div>`).join('')}
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>다음</button></div>`;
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
    <span class="badge">${first ? '첫 번째' : '두 번째'} 화면</span>
    <h1>${first ? '첫 번째 화면으로<br>작업 3개를 해보겠습니다' : '이번엔 다른 화면으로<br>작업 3개를 해보겠습니다'}</h1>
    <p>${first ? '작업마다 상황 설명이 먼저 나옵니다. 읽고 시작을 누르면 화면이 열립니다.' : '아까와 비슷한 상황이지만 장소와 버스는 다릅니다. 화면 구성도 아까와 다를 수 있습니다.'}</p>
    <div class="infobox"><ul>
      <li>화면 위 검은 띠에 할 일이 계속 보입니다.</li>
      <li>다 했으면 화면 아래 파란 <b>답하기</b> 버튼을 눌러 주세요.</li>
      <li>도저히 못 찾겠으면 답하기에서 <b>모르겠어요</b>를 골라도 괜찮습니다.</li>
      <li>한 작업에 최대 ${TIME_LIMIT / 60}분이 지나면 자동으로 다음으로 넘어갑니다.</li>
    </ul></div>
  </div>
  <div class="bottom"><button class="btn" id="next">확인</button></div>`;
  document.getElementById('next').onclick = () => go();
}

function vSituation(f) {
  const s = SC[f.r], T = TASKS[f.k];
  $app.innerHTML = `${progressBar()}
  <div class="sit">
    <p class="muted" style="margin:0 0 10px">${f.r === 0 ? '첫 번째' : '두 번째'} 화면 · 작업 ${f.k + 1} / 3</p>
    <div class="card">
      <div class="meta">${T.meta(s).map(m => `<span>${esc(m)}</span>`).join('')}</div>
      <p class="story">${esc(T.story(s))}</p>
      <div class="mission">${esc(T.mission(s))}</div>
    </div>
    <p class="muted" style="margin-top:14px">시작을 누르면 시간이 재기 시작합니다.</p>
  </div>
  <div class="bottom"><button class="btn" id="next">시작</button></div>`;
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
  const s = SC[f.r];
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
  if (el && el.getAttribute('aria-label') === '뒤로') run.backs++;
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
    <div class="tt">${T.short(s)}</div>
  </div>
  <div id="proto"><iframe id="pframe" title="길찾기 화면"></iframe><button class="answer-fab" id="found">답하기</button></div>`;
  const fb = document.getElementById('found');
  if (fb) fb.onclick = () => askAnswer();
  const frame = document.getElementById('pframe');
  frame.onload = () => {
    try { wireFrame(frame.contentDocument); } catch (e) {}
    run.t0 = performance.now();
    run.timer = setTimeout(() => { if (!run.done) { toast('시간이 지나서 다음으로 넘어갑니다'); finishTask(false, false, true); } }, TIME_LIMIT * 1000);
    if (T.push) run.pushTimer = setTimeout(showMissPush, 1000);
  };
  frame.src = s.page[run.ver] + '?r=' + Date.now();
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
  el.innerHTML = `<div class="pi">버스</div><div class="pt"><b>${esc(s.topBus)}번 버스가 방금 떠났어요</b>${esc(s.stopName)} 정류장</div>`;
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
      ${opts.map(o => `<button class="sopt" data-ans="${esc(o)}"><span class="sn">${esc(o)}</span></button>`).join('')}
      <button class="btn ghost" data-a="ansclose">다시 찾아볼게요</button>
    </div>`;
  document.getElementById('proto').appendChild(box);
  box.onclick = e => {
    const a = e.target.closest('[data-ans]');
    if (a) {
      run.paused = 0;
      const ansOk = a.dataset.ans === T.correct(s);
      const stateOk = T.done ? (run.last && T.done(run.last, s) ? 1 : 0) : '';
      const L = run.last;
      const atAnswer = L ? [screenOf(L), L.bus, s.stChoices[L.xfer || 0]].join(' · ') : '';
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
    <span class="badge">${rec.ok ? '작업 완료' : '다음으로 넘어갑니다'}</span>
    <h1>방금 작업은 얼마나 쉬웠나요?</h1>
    <div class="likert seven opts" data-name="seq">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="opt" data-v="${n}">${n}</button>`).join('')}</div>
    <div class="lk-lab"><span>매우 어려움</span><span>매우 쉬움</span></div>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>다음</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { val = Number(v); n.disabled = false; });
  n.onclick = () => { D.rounds[f.r].seq[f.k] = val; go(); };
}

function vSurvey(f) {
  const ans = {};
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${f.r === 0 ? '첫 번째' : '두 번째'} 화면 설문</span>
    <h1>방금 쓴 화면은 어땠나요?</h1>
    <p class="muted">1 = 전혀 아니다, 5 = 매우 그렇다</p>
    ${SURVEY.map((q, i) => `<div class="q"><div class="qt">${i + 1}. ${q.t}</div>
      <div class="likert opts" data-name="${q.k}">${[1, 2, 3, 4, 5].map(n => `<button class="opt" data-v="${n}">${n}</button>`).join('')}</div>
      <div class="lk-lab"><span>전혀 아니다</span><span>매우 그렇다</span></div></div>`).join('')}
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>다음</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { ans[k] = Number(v); n.disabled = SURVEY.some(q => !ans[q.k]); });
  n.onclick = () => { D.rounds[f.r].survey = ans; go(); };
}

function vFinal() {
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <h1>마지막 질문입니다</h1>
    <div class="q"><div class="qt">두 화면 중 어느 쪽이 더 쓰기 편했나요?</div>${optGroup('prefer', ['첫 번째 화면', '두 번째 화면', '비슷했다'], D.prefer)}</div>
    <div class="q"><div class="qt">불편했던 점이나 좋았던 점이 있으면 자유롭게 적어주세요. (선택)</div><textarea id="cmt" placeholder="예) 버스 바꾸는 버튼을 찾기 어려웠어요"></textarea></div>
  </div>
  <div class="bottom"><button class="btn" id="next" disabled>제출하기</button></div>`;
  const n = document.getElementById('next');
  bindOpts((k, v) => { D.prefer = v; n.disabled = false; });
  n.onclick = async () => {
    n.disabled = true; n.textContent = '제출 중...';
    D.comment = document.getElementById('cmt').value.trim();
    await submit();
    go();
  };
}

function flatRow() {
  const row = {
    submittedAt: new Date().toISOString(), pid: D.pid, order: D.order, mode: D.mode, device: D.device,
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
    <span class="badge">완료</span>
    <h1>참여해 주셔서 감사합니다!</h1>
    <p>응답이 저장되었습니다. 저희 기말 프로젝트에 큰 도움이 됩니다.</p>
    <h2>스타벅스 기프티콘 추첨 (선택)</h2>
    <p>참여해 주신 분 중 추첨을 통해 스타벅스 기프티콘을 드립니다. 원하시면 휴대폰 번호를 남겨주세요.</p>
    <p class="muted">번호는 응답 내용과 따로 저장되고, 경품 발송에만 쓰인 뒤 발송이 끝나면 바로 삭제됩니다.</p>
    <input type="tel" id="phone" inputmode="numeric" placeholder="010-0000-0000" maxlength="13">
    <label class="check" style="margin-top:10px"><input type="checkbox" id="pagree"> 경품 발송을 위한 휴대폰 번호 수집에 동의합니다.</label>
    <button class="btn" id="enter" style="margin-top:14px" disabled>응모하기</button>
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
    en.disabled = true; en.textContent = '응모 중...';
    await post({ type: 'contact', phone: ph.value.trim(), at: new Date().toISOString() });
    en.textContent = '응모 완료';
    ph.disabled = true; ag.disabled = true;
    document.getElementById('emsg').textContent = '응모되었습니다. 당첨되면 문자로 연락드리겠습니다.';
  };
}

async function init() {
  $app.innerHTML = '<div class="page"><p class="muted">불러오는 중...</p></div>';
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
