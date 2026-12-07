const ENDPOINT = 'https://script.google.com/macros/s/AKfycbyP0IQn87SfO4l2XPtffPVLyOMriWqVIabH-TsDg3ss-QoTGJbJb8YVrRUm7ARyQvfa/exec';
const TEAM = 'Foundations of HCI 기말 프로젝트 팀';
const TIME_LIMIT = 120;

const SC = [
  {
    from: '서강대학교 후문', destName: '잠실역', to: '잠실역 2호선', depart: '08:29', base: 47,
    stopName: '서강대후문.마포아트센터', stopId: '14293', startWalk: 182,
    defaultBus: '173', fastestBus: 'M7731', missBus: '173',
    buses: [
      { no: '173', color: '#3d6ff0', wait: 4, stops: 3, crowd: 1, d: 0 },
      { no: '6716', color: '#3bb54a', wait: 2, stops: 2, crowd: 2, d: 2 },
      { no: 'M7731', color: '#e8443a', wait: 5, stops: 4, crowd: 1, d: -3 },
      { no: '마포10', color: '#79b33c', wait: 7, stops: 5, crowd: 1, d: 5 },
      { no: '921', color: '#14958d', wait: 9, stops: 6, crowd: 3, d: 6 }
    ],
    stations: [
      { name: '이대역', exit: '5번출구', busMin: 3, walk: 127, walkMin: 4, stairs: 34, sd: 0, board: '08:42', subMin: 34, n: 18 },
      { name: '신촌역', exit: '2번출구', busMin: 6, walk: 80, walkMin: 2, stairs: 0, sd: 3, board: '08:45', subMin: 32, n: 17 },
      { name: '아현역', exit: '4번출구', busMin: 8, walk: 210, walkMin: 5, stairs: 41, sd: 5, board: '08:47', subMin: 31, n: 16 }
    ],
    dir: '내선순환 · 아현역 방면',
    exits: [{ label: '1번 출구', car: '4-2' }, { label: '8호선 환승', car: '2-3' }, { label: '엘리베이터', car: '7-1' }],
    exitAsk: '1번 출구'
  },
  {
    from: '서강대학교 정문', destName: '강남역', to: '강남역 2호선', depart: '13:10', base: 44,
    stopName: '서강대정문.신수동', stopId: '14211', startWalk: 150,
    defaultBus: '753', fastestBus: 'M6724', missBus: '753',
    buses: [
      { no: '753', color: '#3d6ff0', wait: 5, stops: 3, crowd: 2, d: 0 },
      { no: '7016', color: '#3bb54a', wait: 1, stops: 1, crowd: 1, d: 2 },
      { no: 'M6724', color: '#e8443a', wait: 6, stops: 4, crowd: 1, d: -3 },
      { no: '마포08', color: '#79b33c', wait: 8, stops: 5, crowd: 1, d: 4 },
      { no: '7611', color: '#14958d', wait: 10, stops: 7, crowd: 3, d: 6 }
    ],
    stations: [
      { name: '신촌역', exit: '7번출구', busMin: 4, walk: 140, walkMin: 4, stairs: 38, sd: 0, board: '13:23', subMin: 31, n: 17 },
      { name: '이대역', exit: '6번출구', busMin: 6, walk: 95, walkMin: 2, stairs: 0, sd: 3, board: '13:26', subMin: 30, n: 16 },
      { name: '홍대입구역', exit: '8번출구', busMin: 9, walk: 230, walkMin: 5, stairs: 29, sd: 6, board: '13:29', subMin: 28, n: 15 }
    ],
    dir: '외선순환 · 강남 방면',
    exits: [{ label: '11번 출구', car: '6-1' }, { label: '신분당선 환승', car: '3-3' }, { label: '엘리베이터', car: '8-4' }],
    exitAsk: '11번 출구'
  }
];

const TASKS = [
  {
    id: 'T1',
    meta: s => [s.depart, s.from + ' 앞', s.destName + ' 가는 길'],
    story: s => `${s.from}에서 ${s.destName}까지 가려고 지도 앱으로 길찾기를 켰어요. 정류장으로 걸어가는데 타려던 ${s.missBus}번 버스가 눈앞에서 떠나버렸어요.`,
    mission: s => `${s.destName}에 가장 빨리 도착하는 다른 버스로 바꾸고 안내를 시작해 주세요.`,
    short: s => `${s.destName}에 <b>가장 빨리 도착하는 다른 버스</b>로 바꾸고 안내 시작`
  },
  {
    id: 'T2',
    meta: s => [s.depart, s.from + ' 앞', '무릎 통증'],
    story: s => `어제 운동하다가 무릎을 다쳐서 계단을 오르내리기가 힘들어요. 버스에서 내려 지하철로 갈아탈 때 계단이 없는 길로 가고 싶어요.`,
    mission: s => `계단 없이 2호선으로 갈아탈 수 있는 역을 골라 안내를 시작해 주세요.`,
    short: s => `<b>계단 없는 역</b>에서 2호선으로 갈아타는 경로로 안내 시작`
  },
  {
    id: 'T3',
    meta: s => [s.depart, '지하철 타기 전', s.destName + ' ' + s.exitAsk],
    story: s => `약속 시간이 빠듯해요. ${s.destName}에 내리자마자 ${s.exitAsk}로 바로 나가고 싶어요. 2호선을 타기 전에 몇 번 칸에 타면 되는지 알아두려고 해요.`,
    mission: s => `${s.stations[0].name}에서 2호선을 탈 때, ${s.destName} ${s.exitAsk}와 가장 가까운 칸을 찾아 주세요.`,
    short: s => `${s.destName} <b>${s.exitAsk}</b>와 가장 가까운 칸 찾기`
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
    <p>안녕하세요! 저희는 서강대학교 <b>Foundations of HCI</b> 수업을 듣는 학생들이에요. 기말 프로젝트로 지도 앱의 대중교통 길찾기 화면을 개선하고 있고, 기존 화면과 저희가 바꾼 화면 중 어느 쪽이 더 쓰기 편한지 확인하려고 해요.</p>
    <div class="infobox"><ul>
      <li>두 가지 화면으로 같은 종류의 작업을 3개씩 해봐요.</li>
      <li>작업마다 상황이 주어져요. 실제로 그 상황이라고 생각하고 평소처럼 써주세요.</li>
      <li>작업 시간과 누른 횟수가 자동으로 기록돼요. 잘하고 못하고를 보는 게 아니라 <b>화면이 얼마나 편한지</b>를 보는 거예요.</li>
      <li>마지막에 간단한 설문이 있어요.</li>
    </ul></div>
    <h2>개인정보 및 동의</h2>
    <p class="muted">응답은 익명으로 저장되고 수업 과제 분석에만 쓰여요. 언제든 중간에 그만둘 수 있고, 그만두면 응답은 저장되지 않아요. 휴대폰으로 참여하는 걸 추천해요.</p>
    <label class="check"><input type="checkbox" id="agree"> 위 내용을 확인했고 테스트 참여에 동의해요.</label>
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
    { k: 'age', t: '나이대가 어떻게 되세요?', o: ['10대', '20대 초반', '20대 후반', '30대', '40대 이상'] },
    { k: 'job', t: '지금 하시는 일은요?', o: ['대학(원)생', '직장인', '기타'] },
    { k: 'mapApp', t: '평소에 가장 많이 쓰는 지도 앱은요?', o: ['네이버 지도', '카카오맵', '구글 지도', 'T맵', '기타'] },
    { k: 'transitFreq', t: '지도 앱으로 대중교통 길찾기를 얼마나 자주 하세요?', o: ['거의 매일', '주 2~3회', '주 1회', '월 1~2회', '거의 안 함'] }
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
    <h1>${first ? '첫 번째 화면으로<br>작업 3개를 해볼게요' : '이번엔 다른 화면으로<br>작업 3개를 해볼게요'}</h1>
    <p>${first ? '작업마다 상황 설명이 먼저 나와요. 읽고 시작을 누르면 화면이 열려요.' : '아까와 비슷한 상황이지만 장소와 버스는 달라요. 화면 구성도 아까와 다를 수 있어요.'}</p>
    <div class="infobox"><ul>
      <li>화면 위 검은 띠에 할 일이 계속 보여요.</li>
      <li>도저히 못 찾겠으면 <b>포기</b>를 눌러도 괜찮아요.</li>
      <li>한 작업에 최대 ${TIME_LIMIT / 60}분이 지나면 자동으로 다음으로 넘어가요.</li>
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
    <p class="muted" style="margin-top:14px">시작을 누르면 시간이 재기 시작해요.</p>
  </div>
  <div class="bottom"><button class="btn" id="next">시작</button></div>`;
  document.getElementById('next').onclick = () => go();
}

function newRun(f) {
  const s = SC[f.r];
  return {
    r: f.r, k: f.k, ver: verOf(f.r), s,
    t0: performance.now(), taps: 0, dead: 0, backs: 0, wrong: 0,
    done: false, timer: null, pushTimer: null
  };
}

function newProtoState(s, k) {
  return {
    scr: 'list', st: s.stations[0].name, bus: s.defaultBus,
    openList: null, openBus: false, walkOpen: false,
    sheet: null, pick: null, infoTab: 'time', missed: k === 0
  };
}

function vTask(f) {
  run = newRun(f);
  P = newProtoState(run.s, f.k);
  const T = TASKS[f.k];
  $app.innerHTML = `
  <div class="taskbar">
    <div class="tt">${T.short(run.s)}</div>
    ${f.k === 2 ? '<button class="found" id="found">찾았어요</button>' : ''}
    <button id="giveup">포기</button>
  </div>
  <div id="proto"></div>`;
  document.getElementById('giveup').onclick = () => {
    if (confirm('이 작업을 포기하고 다음으로 넘어갈까요?')) finishTask(false, true);
  };
  const fb = document.getElementById('found');
  if (fb) fb.onclick = () => askAnswer();
  const proto = document.getElementById('proto');
  proto.addEventListener('pointerdown', () => { if (!run.done) run.taps++; }, true);
  proto.addEventListener('click', onProtoClick);
  renderProto();
  run.timer = setTimeout(() => { if (!run.done) { toast('시간이 지나서 다음으로 넘어가요'); finishTask(false, false, true); } }, TIME_LIMIT * 1000);
  if (f.k === 0) run.pushTimer = setTimeout(showMissPush, 1200);
}

function showMissPush() {
  if (run.done) return;
  const s = run.s;
  const el = document.createElement('div');
  el.className = 'push';
  el.innerHTML = `<div class="pi">버스</div><div class="pt"><b>${esc(s.missBus)}번 버스가 방금 떠났어요</b>${esc(s.stopName)} 정류장</div>`;
  document.getElementById('proto').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function finishTask(ok, gaveUp, timeout, extra = {}) {
  if (run.done) return;
  run.done = true;
  clearTimeout(run.timer); clearTimeout(run.pushTimer);
  const sec = Math.round((performance.now() - run.t0) / 100) / 10;
  const rec = {
    ver: run.ver, task: TASKS[run.k].id, sec, taps: run.taps,
    err: run.dead + run.backs + run.wrong, dead: run.dead, backs: run.backs, wrong: run.wrong,
    ok: ok ? 1 : 0, giveup: gaveUp ? 1 : 0, timeout: timeout ? 1 : 0, ...extra
  };
  D.rounds[run.r] = D.rounds[run.r] || { ver: run.ver, tasks: [], seq: [], survey: {} };
  D.rounds[run.r].tasks[run.k] = rec;
  setTimeout(() => go(), 300);
}

function askAnswer() {
  const s = run.s;
  const opts = [...s.exits.map(e => e.car), '모르겠어요'];
  const proto = document.getElementById('proto');
  const box = document.createElement('div');
  box.innerHTML = `<div class="dim" data-a="ansclose"></div>
    <div class="sheet"><div class="grab"></div>
      <h3>몇 번 칸에 타면 되나요?</h3>
      <div class="sd">${esc(s.destName)} ${esc(s.exitAsk)}와 가장 가까운 칸을 골라주세요.</div>
      ${opts.map(o => `<button class="sopt" data-ans="${esc(o)}"><span class="sn">${esc(o)}</span></button>`).join('')}
      <button class="btn ghost" data-a="ansclose">다시 찾아볼게요</button>
    </div>`;
  box.id = 'ansbox';
  proto.appendChild(box);
  box.onclick = e => {
    e.stopPropagation();
    const a = e.target.closest('[data-ans]');
    if (a) {
      const ans = a.dataset.ans;
      const right = s.exits.find(x => x.label === s.exitAsk).car;
      finishTask(ans === right, false, false, { answer: ans });
      return;
    }
    if (e.target.closest('[data-a="ansclose"]')) box.remove();
  };
}

function busOf(no) { return run.s.buses.find(b => b.no === no); }
function stOf(name) { return run.s.stations.find(x => x.name === name); }
function routeMin(busNo, stName) { return run.s.base + busOf(busNo).d + stOf(stName).sd; }
function routeArr(busNo, stName) { return addMin(run.s.depart, routeMin(busNo, stName)); }
function isMissed(no) { return P.missed && no === run.s.missBus; }

function onProtoClick(e) {
  if (run.done) return;
  const el = e.target.closest('[data-a]');
  if (!el) return;
  e.stopPropagation();
  const a = el.dataset.a, v = el.dataset.v;
  const ver = run.ver;
  switch (a) {
    case 'dead': run.dead++; break;
    case 'card': P.scr = 'detail'; P.st = v; P.walkOpen = false; P.openBus = false; break;
    case 'back': run.backs++; P.scr = 'list'; P.sheet = null; break;
    case 'listMore': P.openList = P.openList === v ? null : v; break;
    case 'openBus': P.openBus = !P.openBus; break;
    case 'selBus':
      if (isMissed(v)) { toast('이미 떠난 버스예요'); run.wrong++; break; }
      if (P.bus !== v) {
        P.bus = v;
        if (run.k === 0 && v !== run.s.fastestBus) run.wrong++;
        if (ver === 'B') toast(`${v}번으로 바꿨어요 · ${routeArr(v, P.st)} 도착`);
      }
      break;
    case 'walkMore': P.walkOpen = !P.walkOpen; break;
    case 'stSheet': P.sheet = 'station'; P.pick = P.st; break;
    case 'pickSt': P.pick = v; break;
    case 'applySt':
      if (P.pick !== P.st) {
        P.st = P.pick;
        if (run.k === 1 && stOf(P.st).stairs > 0) run.wrong++;
        toast(`${P.st}에서 갈아타는 경로로 바꿨어요`);
      }
      P.sheet = null; break;
    case 'infoSheet': P.sheet = 'info'; P.infoTab = 'time'; break;
    case 'infoTab': P.infoTab = v; break;
    case 'closeSheet': P.sheet = null; break;
    case 'start': startGuide(v || P.st); return;
  }
  renderProto();
}

function startGuide(stName) {
  const k = run.k, s = run.s;
  if (k === 2) { toast('지금은 몇 번 칸인지 찾은 뒤 위의 찾았어요를 눌러주세요'); run.dead++; return; }
  const bus = P.bus;
  let ok;
  if (k === 0) ok = bus === s.fastestBus;
  else ok = stOf(stName).stairs === 0 && !isMissed(bus);
  if (k === 0 && isMissed(bus)) ok = false;
  finishTask(ok, false, false, { chosenBus: bus, chosenSt: stName });
}

function crowdTag(c) { return `<span class="crowd c${c}">${['', '여유', '보통', '혼잡'][c]}</span>`; }

function topHTML() {
  const s = run.s;
  const best = Math.min(...s.stations.map(x => routeMin(P.bus, x.name)));
  return `<div class="top">
    <div class="search"><span class="dot"></span>${esc(s.from)}<span class="arrow">→</span><span class="dot red"></span>${esc(s.to)}<span class="x" data-a="dead">✕</span></div>
    <div class="modes">
      <button class="on">🚌 ${best}분</button>
      <button data-a="dead">🚗</button><button data-a="dead">🚶</button><button data-a="dead">🚲</button>
    </div>
    <div class="subtabs"><button class="on">전체</button><button data-a="dead">버스</button><button data-a="dead">지하철</button><button data-a="dead">버스+지하철</button></div>
    <div class="opts-row"><span class="when" data-a="dead">오늘 ${s.depart} 출발 ⌄</span><span class="sort" data-a="dead">최적 경로순 ⌄</span></div>
  </div>`;
}

function barHTML(busNo, st) {
  const S = stOf(st);
  const w1 = 2, bm = S.busMin, w2 = S.walkMin, sub = routeMin(busNo, st) - w1 - bm - w2;
  const tot = w1 + bm + w2 + sub;
  const pc = x => (x / tot * 100).toFixed(1) + '%';
  return `<div class="bar"><span class="w" style="width:${pc(w1)}">${w1}분</span><span class="b" style="width:${pc(bm)}">${bm}분</span><span class="w" style="width:${pc(w2)}">${w2}분</span><span class="s" style="width:${pc(sub)}">${sub}분</span></div>`;
}

function busTableB(st) {
  const s = run.s;
  const sorted = [...s.buses].sort((a, b) => routeMin(a.no, st) - routeMin(b.no, st));
  const fastest = sorted.find(b => !isMissed(b.no)).no;
  return `<div class="btable">
    <div class="bth"><span>버스 ${s.buses.length}대</span><span>정류장 도착까지</span><span style="text-align:right">${esc(s.destName)} 도착</span><span></span></div>
    ${s.buses.map(b => {
      const gone = isMissed(b.no);
      const sel = P.bus === b.no;
      const em = gone ? '<em class="miss">방금 떠남</em>' : b.no === fastest ? '<em>가장 빠름</em>' : sel ? '<em class="cur">현재 경로</em>' : '<em>&nbsp;</em>';
      return `<button class="btr${sel ? ' sel' : ''}${gone ? ' gone' : ''}" data-a="selBus" data-v="${esc(b.no)}">
        <span class="no" style="background:${b.color}">${esc(b.no)}</span>
        <span class="wait">${gone ? '<b>-</b>' : `<b>${b.wait}분</b>`}${b.stops}정류장 전 ${crowdTag(b.crowd)}</span>
        <span class="arr">${routeArr(b.no, st)}${em}</span>
        <span class="radio${sel ? ' on' : ''}"></span>
      </button>`;
    }).join('')}
    <div class="btip"><span>ⓘ 버스를 누르면 이 구간만 바뀌어요</span><span>${esc(s.depart)} 기준</span></div>
  </div>`;
}

function busListA() {
  const s = run.s;
  const sorted = [...s.buses].sort((a, b) => a.wait - b.wait);
  return `<div class="alist">${sorted.map(b => {
    const gone = isMissed(b.no);
    return `<button class="arow${P.bus === b.no ? ' sel' : ''}${gone ? ' gone' : ''}" data-a="selBus" data-v="${esc(b.no)}">
      <span class="no" style="background:${b.color}">${esc(b.no)}</span>
      <span>${b.stops}번째 전</span>
      <span class="r">${gone ? '도착 정보 없음' : b.wait + '분 후'}</span>
    </button>`;
  }).join('')}</div>`;
}

function listHTML() {
  const s = run.s, ver = run.ver;
  const b = busOf(P.bus);
  const routes = s.stations.map(x => x.name).sort((a, c) => routeMin(P.bus, a) - routeMin(P.bus, c));
  const cards = routes.map((st, i) => {
    const S = stOf(st), m = routeMin(P.bus, st);
    const others = s.buses.length - 1;
    let busLine;
    if (ver === 'B') {
      const sorted = [...s.buses].filter(x => !isMissed(x.no)).sort((a, c) => routeMin(a.no, st) - routeMin(c.no, st));
      busLine = `<div><button class="chip" data-a="listMore" data-v="${esc(st)}"><span class="no" style="background:${b.color}">${esc(P.bus)}</span>+${others}대 ›</button>
        <span class="hint">가장 빨리 도착 <b>${esc(sorted[0].no)}</b></span></div>
        ${P.openList === st ? busTableB(st) : ''}`;
    } else {
      busLine = `<div><span class="chip plain"><span class="no" style="background:${b.color};color:#fff;border-radius:10px;padding:1px 7px">${esc(P.bus)}</span> 외 ${others}대</span>
        <span class="hint">${isMissed(P.bus) ? '<b>도착 정보 없음</b>' : `<b>${b.wait}분</b> 후 도착`}</span></div>`;
    }
    const stairTag = ver === 'B' ? `<div><span class="tag">환승 도보 ${S.walk}m</span>${S.stairs ? '<span class="tag warn">계단 있음</span>' : '<span class="tag ok">계단 없음</span>'}</div>` : '';
    return `<div class="rcard" data-a="card" data-v="${esc(st)}">
      <div class="rhead"><span class="rlabel">${i === 0 ? '최적' : ''}</span><span class="ricons">${ver === 'B' && i === 0 ? '<button data-a="dead">의견 남기기</button>' : ''}<span data-a="dead" style="color:#adb5bd">☆</span></span></div>
      <div class="rmin">${m}<small>분</small></div>
      <div class="rtime">${s.depart} - ${routeArr(P.bus, st)}</div>
      ${barHTML(P.bus, st)}
      <div class="legs">
        <div class="leg"><span class="lt bus">버스</span><div>${esc(s.stopName)}${busLine}</div></div>
        <div class="leg"><span class="lt sub">2호선</span><div>${esc(st)} 승차<div class="sub2">${esc(S.board)} · ${esc(s.dir)}</div>${stairTag}</div></div>
        <div class="leg"><span class="lt off">하차</span><div>${esc(s.destName)}</div></div>
      </div>
      <button class="gostart" data-a="start" data-v="${esc(st)}">바로 안내시작</button>
    </div>`;
  }).join('');
  return `<div class="scr">${topHTML()}${cards}<div style="height:30px"></div></div>`;
}

function detailHTML() {
  const s = run.s, ver = run.ver, st = P.st, S = stOf(st), b = busOf(P.bus);
  const m = routeMin(P.bus, st), arr = routeArr(P.bus, st);
  const gone = isMissed(P.bus);
  const exitCar = s.exits.find(x => x.label === s.exitAsk).car;
  let busBox;
  if (ver === 'B') {
    busBox = `<button class="bbox" data-a="openBus"><span class="no" style="background:${b.color}">${esc(P.bus)}</span>
      <span class="w">${gone ? '방금 떠남' : b.wait + '분'}</span><span style="font-size:13px;color:#6b737d">${b.stops}정류장 전</span>${gone ? '' : crowdTag(b.crowd)}
      <span class="more">+${s.buses.length - 1}대 ›</span></button>
      ${P.openBus ? busTableB(st) : ''}`;
  } else {
    busBox = `<div class="bbox" style="cursor:default"><span class="no" style="background:${b.color}">${esc(P.bus)}</span>
      <span class="w">${gone ? '도착 정보 없음' : b.wait + '분 후'}</span><span style="font-size:13px;color:#6b737d">${b.stops}번째 전</span>
      <button class="more" data-a="openBus">다른 버스 ${s.buses.length - 1} ${P.openBus ? '⌃' : '⌄'}</button></div>
      ${P.openBus ? busListA() : ''}`;
  }
  const startTags = ver === 'B' ? `<div><span class="tag">완만한 내리막</span><span class="tag ok">계단 없음</span></div>` : '';
  const walkPart = ver === 'B'
    ? `<div class="ds2">도보 ${S.walk}m · <b>${S.walkMin}분</b></div><div>${S.stairs ? `<span class="tag warn">계단 있음 (약 ${S.stairs}칸)</span>` : '<span class="tag ok">계단 없음 · 엘리베이터</span>'}</div>`
    : `<div class="ds2">도보 ${S.walk}m · ${S.walkMin}분</div>
       <button class="walkmore" data-a="walkMore">도보 길 안내 ${P.walkOpen ? '접기 ⌃' : '보기 ›'}</button>
       ${P.walkOpen ? `<div class="walkinfo">${esc(st)} ${esc(S.exit)} 쪽으로 이동<br>${S.stairs ? `역 입구 계단 약 ${S.stairs}칸` : '엘리베이터로 승강장까지 이동 (계단 없음)'}</div>` : ''}`;
  const subPart = ver === 'B'
    ? `<div class="ds2">${esc(S.board)} ${esc(s.dir)}</div>
       <div class="fastcar">빠른 하차 ${esc(exitCar)} · ${esc(s.destName)} ${esc(s.exitAsk)}</div>
       <div class="minibtns"><button data-a="stSheet">환승역 바꾸기</button><button data-a="dead">실시간</button><button data-a="dead">시간표</button></div>`
    : `<div class="ds2">${esc(S.board)} ${esc(s.dir)}</div>
       <div class="minibtns"><button data-a="infoSheet">역 정보</button><button data-a="dead">실시간 도착</button></div>`;
  let sheet = '';
  if (P.sheet === 'station') {
    sheet = `<div class="dim" data-a="closeSheet"></div><div class="sheet"><div class="grab"></div>
      <h3>어느 역에서 갈아탈까요?</h3><div class="sd">버스에서 내려 2호선으로 갈아타는 역이에요.</div>
      ${s.stations.map(x => `<button class="sopt" data-a="pickSt" data-v="${esc(x.name)}"><span class="ln">2</span>
        <span><div class="sn">${esc(x.name)}</div><div class="sx">버스 ${x.busMin}분 · 도보 ${x.walk}m · ${x.stairs ? '계단 있음' : '계단 없음'}</div></span>
        <span class="sa">${routeArr(P.bus, x.name)} 도착</span><span class="radio${P.pick === x.name ? ' on' : ''}"></span></button>`).join('')}
      <button class="btn" data-a="applySt">이 역으로 바꾸기</button></div>`;
  } else if (P.sheet === 'info') {
    const tabs = [['time', '시간표'], ['exit', '출구'], ['fast', '빠른 하차']];
    let body = '';
    if (P.infoTab === 'time') body = [0, 3, 6, 9].map(x => `<div class="info-row"><span>${esc(s.dir)}</span><b>${addMin(S.board, x)}</b></div>`).join('');
    if (P.infoTab === 'exit') body = ['1번', '2번', '3번', '4번', '5번', '6번'].map((x, i) => `<div class="info-row"><span>${x} 출구</span><span>${i % 2 ? '계단' : '에스컬레이터'}</span></div>`).join('');
    if (P.infoTab === 'fast') body = `<div class="sd" style="margin-top:8px">도착역 ${esc(s.destName)} 기준</div>` + s.exits.map(x => `<div class="info-row"><span>${esc(x.label)}</span><b>${esc(x.car)}</b></div>`).join('');
    sheet = `<div class="dim" data-a="closeSheet"></div><div class="sheet"><div class="grab"></div>
      <h3>${esc(st)} 2호선</h3>
      <div class="tabs">${tabs.map(([k, t]) => `<button class="${P.infoTab === k ? 'on' : ''}" data-a="infoTab" data-v="${k}">${t}</button>`).join('')}</div>
      ${body}<button class="btn ghost" data-a="closeSheet">닫기</button></div>`;
  }
  return `<div class="scr">
    <div class="dhead"><button class="back" data-a="back">‹</button><span class="ds">${esc(P.bus)}번 + 2호선 · ${m}분</span></div>
    <div class="dsum"><div class="rmin">${m}<small>분</small></div><div class="rtime">${s.depart} - ${arr}</div>${barHTML(P.bus, st)}</div>
    <div class="tl">
      <div class="st"><span class="ic g">출발</span><div><div class="nm">${esc(s.from)}</div><div class="ds2">도보 ${s.startWalk}m · 2분</div>${startTags}</div></div>
      <div class="st"><span class="ic b">버스</span><div><div class="nm">${esc(s.stopName)} 승차</div><div class="ds2">${esc(s.stopId)}</div>${busBox}<div class="ds2">${S.busMin}분 이동</div></div></div>
      <div class="st"><span class="ic w">도보</span><div><div class="nm">${esc(st)} ${esc(S.exit)} 하차</div>${walkPart}</div></div>
      <div class="st"><span class="ic s">2</span><div><div class="nm">${esc(st)} 승차</div>${subPart}<div class="ds2">${S.n}개 역 이동</div></div></div>
      <div class="st"><span class="ic r">도착</span><div><div class="nm">${esc(s.destName)} 하차</div><div class="ds2">${arr} 도착 예정</div></div></div>
    </div>
  </div>
  <div class="dfoot"><div class="fm"><b>${m}분</b><span>${arr} 도착</span></div><button class="pv" data-a="dead">미리보기</button><button class="go" data-a="start" data-v="${esc(st)}">안내시작</button></div>
  ${sheet}`;
}

function renderProto() {
  const proto = document.getElementById('proto');
  if (!proto) return;
  const prevScroll = proto.querySelector('.scr')?.scrollTop || 0;
  const prevScr = proto.dataset.scr;
  const keep = [...proto.querySelectorAll('.push, #ansbox')];
  proto.innerHTML = P.scr === 'list' ? listHTML() : detailHTML();
  keep.forEach(k => proto.appendChild(k));
  if (prevScr === P.scr) proto.querySelector('.scr').scrollTop = prevScroll;
  proto.dataset.scr = P.scr;
}

function vSeq(f) {
  const rec = D.rounds[f.r].tasks[f.k];
  let val = null;
  $app.innerHTML = `${progressBar()}
  <div class="page">
    <span class="badge">${rec.ok ? '작업 완료' : '다음으로 넘어가요'}</span>
    <h1>방금 작업은 얼마나 쉬웠나요?</h1>
    <div class="likert opts" data-name="seq">${[1, 2, 3, 4, 5].map(n => `<button class="opt" data-v="${n}">${n}</button>`).join('')}</div>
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
    <h1>마지막 질문이에요</h1>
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
  D.rounds.forEach((r, i) => { byVer[r.ver] = { ...r, scenario: i + 1 }; });
  ['A', 'B'].forEach(v => {
    const r = byVer[v];
    if (!r) return;
    row[`${v}_scenario`] = r.scenario;
    r.tasks.forEach((t, k) => {
      const p = `${v}_T${k + 1}_`;
      row[p + 'sec'] = t.sec; row[p + 'ok'] = t.ok; row[p + 'taps'] = t.taps; row[p + 'err'] = t.err;
      row[p + 'dead'] = t.dead; row[p + 'backs'] = t.backs; row[p + 'wrong'] = t.wrong;
      row[p + 'giveup'] = t.giveup; row[p + 'timeout'] = t.timeout; row[p + 'seq'] = r.seq[k];
      if (t.answer !== undefined) row[p + 'answer'] = t.answer;
      if (t.chosenBus !== undefined) row[p + 'choice'] = `${t.chosenBus}/${t.chosenSt}`;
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
    <h1>참여해 주셔서 감사해요!</h1>
    <p>응답이 저장됐어요. 저희 기말 프로젝트에 큰 도움이 돼요.</p>
    <h2>스타벅스 기프티콘 추첨 (선택)</h2>
    <p>참여해 주신 분 중 추첨을 통해 스타벅스 기프티콘을 드려요. 원하시면 휴대폰 번호를 남겨주세요.</p>
    <p class="muted">번호는 응답 내용과 따로 저장되고, 경품 발송에만 쓰인 뒤 발송이 끝나면 바로 삭제돼요.</p>
    <input type="tel" id="phone" inputmode="numeric" placeholder="010-0000-0000" maxlength="13">
    <label class="check" style="margin-top:10px"><input type="checkbox" id="pagree"> 경품 발송을 위한 휴대폰 번호 수집에 동의해요.</label>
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
    document.getElementById('emsg').textContent = '응모됐어요. 당첨되면 문자로 연락드릴게요.';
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
