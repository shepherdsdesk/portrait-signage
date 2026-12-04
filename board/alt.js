// 사무실 보드 — 배치가 다른 테마(다이어리·종이 노트·별밤) 화면 그리기
// index.html이 불러 씁니다. 그림(나뭇잎·별·천문대·날씨 아이콘)은 모두 코드로 직접 그립니다.

export const ALT_THEMES = ['diary', 'note', 'starry'];
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const pad2 = n => String(n).padStart(2, '0');
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

/* ---------- 포스트잇 색 (테마마다 어울리는 색으로 바꿔 칠함) ---------- */
const NOTE_COLORS = {
  diary:  { yellow: '#f1c46e', green: '#bccb9d', pink: '#f0b4a4', blue: '#bdd3df' },
  note:   { yellow: '#f6e3a1', green: '#cfdcbc', pink: '#f2c3bc', blue: '#cbdbe4' },
  starry: { yellow: '#f6b97f', green: '#cfe9d6', pink: '#e4d3f8', blue: '#c9d6fb' }
};
export const NOTE_KEYS = [['yellow', '노랑'], ['green', '연두'], ['pink', '분홍'], ['blue', '하늘']];

/* ---------- 선 그림 ---------- */
const SVG = (w, h, body, cls) => `<svg class="${cls || ''}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
export function weatherIcon(code) {
  const sun = '<circle cx="34" cy="14" r="6"/><path d="M34 3v3M34 22v3M23 14h3M42 14h3M26 6l2 2M40 20l2 2M42 6l-2 2"/>';
  const cloud = '<path d="M10 34h22a7 7 0 0 0 0-14 10 10 0 0 0-19 3 6 6 0 0 0-3 11z"/>';
  let body;
  if (code == null) body = cloud;
  else if (code === 0) body = '<circle cx="24" cy="22" r="8"/><path d="M24 6v4M24 34v4M8 22h4M36 22h4M12 10l3 3M33 31l3 3M36 10l-3 3M15 31l-3 3"/>';
  else if (code <= 2) body = sun + cloud;
  else if (code <= 48) body = cloud + '<path d="M8 40h28"/>';
  else if (code <= 67 || (code >= 80 && code <= 82)) body = cloud + '<path d="M14 38l-2 4M22 38l-2 4M30 38l-2 4"/>';
  else if (code <= 86) body = cloud + '<circle cx="14" cy="40" r="1"/><circle cx="22" cy="42" r="1"/><circle cx="30" cy="40" r="1"/>';
  else body = cloud + '<path d="M22 36l-4 6h5l-3 5"/>';
  return SVG(48, 48, `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</g>`, 'wicon');
}
const ICON = {
  todo: SVG(24, 24, '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 12l3.5 3.5L17 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', 'ico'),
  sched: SVG(24, 24, '<rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 'ico'),
  memo: SVG(24, 24, '<path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 6l4 4" stroke="currentColor" stroke-width="1.8"/>', 'ico'),
  notes: SVG(24, 24, '<path d="M5 4h14v11l-5 5H5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 20v-5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>', 'ico')
};
const LEAF = SVG(200, 200, `<g fill="none" stroke="#5f6d55" stroke-width="2" stroke-linecap="round"><path d="M20 190C60 150 90 110 120 60"/><path d="M70 130c30 0 60 10 90 30"/></g>
  <g fill="#7d8a6d" opacity=".75">
    <path d="M60 150c-25-5-40-25-38-45 22 4 38 22 38 45z"/><path d="M85 115c-22-12-30-35-22-55 20 12 28 33 22 55z"/>
    <path d="M108 80c-15-18-14-42 0-58 14 18 13 40 0 58z"/><path d="M100 132c18-15 42-17 60-5-17 16-41 18-60 5z"/>
    <path d="M130 145c20-8 43-2 55 14-20 8-42 2-55-14z"/><path d="M45 170c-22 2-38-10-44-28 21-2 37 10 44 28z"/>
  </g><g fill="#8c3b3b"><circle cx="122" cy="58" r="4"/><circle cx="131" cy="64" r="3.5"/><circle cx="126" cy="70" r="3"/><circle cx="160" cy="158" r="3.5"/></g>`, 'leaf');
const CLIP = SVG(60, 70, '<path d="M14 30h32l-4 18H18z" fill="#2f4a35"/><path d="M20 32c-6-14 2-26 10-26s16 12 10 26" fill="none" stroke="#b99a4a" stroke-width="3"/><path d="M24 32c-4-10 1-19 6-19s10 9 6 19" fill="none" stroke="#b99a4a" stroke-width="3"/>', 'clip');
const LOGO = SVG(120, 60, '<path d="M8 52C30 34 90 34 112 52" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/><path d="M60 6v40M50 18h20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="currentColor"><circle cx="30" cy="16" r="1.4"/><circle cx="92" cy="12" r="1.8"/><circle cx="100" cy="30" r="1.1"/><circle cx="20" cy="34" r="1"/></g>', 'logo');
// 별밤 시계 칸 풍경: 은하수·노을·산·천문대 (직접 그린 단순한 그림)
const SCENE = SVG(800, 300, `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101a4d"/><stop offset=".6" stop-color="#3b2f7a"/><stop offset=".82" stop-color="#9a5fb0"/><stop offset="1" stop-color="#e9a37f"/></linearGradient>
    <radialGradient id="glow" cx=".62" cy=".86" r=".35"><stop offset="0" stop-color="#ffd9a8" stop-opacity=".85"/><stop offset="1" stop-color="#ffd9a8" stop-opacity="0"/></radialGradient>
    <linearGradient id="mw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#d9d4ff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="800" height="300" fill="url(#sky)"/>
  <path d="M380 0L800 170L800 90L470 0z" fill="url(#mw)"/>
  <rect width="800" height="300" fill="url(#glow)"/>
  <path d="M0 250L90 205L170 232L260 190L350 228L430 200L520 236L600 214L700 240L800 222V300H0z" fill="#3d3a7a" opacity=".75"/>
  <path d="M0 270L120 236L220 258L330 228L440 262L560 240L640 258L800 246V300H0z" fill="#262357"/>
  <path d="M560 300L600 222L640 214L690 180L740 176L800 196V300z" fill="#1a1838"/>
  <g transform="translate(660 120)">
    <rect x="-12" y="40" width="104" height="44" fill="#d9dbe6"/><rect x="-12" y="60" width="104" height="4" fill="#b9bccd"/>
    <path d="M-16 42a56 56 0 0 1 112 0z" fill="#e7e9f2"/><path d="M28 -14h18l6 56H22z" fill="#2b2d4a"/><path d="M33 -8h8l3 44H30z" fill="#ffcf7a"/>
    <rect x="8" y="66" width="10" height="12" fill="#ffcf7a"/><rect x="60" y="66" width="10" height="12" fill="#ffcf7a"/>
  </g>`, 'scene').replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');

/* ---------- 틀 만들기 (한 번) ---------- */
export function buildAlt(root) {
  root.innerHTML = `
  <header class="ah">
    <div class="ttl">${LOGO}<span id="aTitle">사역 보드</span></div>
    <div class="rule r1"></div><div class="rule r2"></div>
    <div class="hcell hstate" id="aState"></div>
    <div class="hcell htime" id="aTime"></div>
    <div class="hcell hweather"><span id="aCity">분당</span> <span id="aTemp">-°</span><span id="aIcon"></span></div>
    <div class="hcell hdate" id="aDate"></div>
    <div class="hcell hfocus" id="aFocus"></div>
  </header>
  <section class="sec a-clock"><div class="scenebox">${SCENE}</div><div class="bigtime" id="aBigTime"></div><div class="bigw"><span id="aIcon2"></span><span>분당 <b id="aTemp2">-°</b></span></div></section>
  <section class="sec a-todo"><h3>${ICON.todo}<span>오늘 할 일</span></h3><div class="list" id="aTodo"></div></section>
  <section class="sec a-sched"><h3>${ICON.sched}<span>사역 시간표</span></h3><div class="table" id="aSched"></div></section>
  <section class="sec a-notes"><h3>${ICON.notes}<span>포스트잇</span></h3><div class="board" id="aNotes"></div></section>
  <section class="sec a-deco">${LEAF}</section>
  <section class="sec a-memo"><h3>${ICON.memo}<span>펜슬 메모</span></h3><div class="memobox" id="aMemo"><canvas id="aPaper"></canvas><canvas id="aInk"></canvas></div></section>
  <canvas id="aStars"></canvas>`;
}

/* ---------- 내용 채우기 ---------- */
// ctx: { theme, dash, cal, now, weather }
export function renderAlt(ctx) {
  const { theme, dash } = ctx, $ = id => document.getElementById(id);
  $('aTitle').textContent = dash.boardTitle || '사역 보드';
  const st = dash.status || {};
  $('aState').textContent = st.state ? '● ' + st.state + (st.back ? ' · ' + st.back + ' 복귀' : '') : '';
  // 오늘 할 일: 할 일·진행 먼저, 완료는 줄 긋기 (최대 6개)
  const tasks = (dash.tasks || []);
  const todo = [...tasks.filter(t => t.state !== 'done'), ...tasks.filter(t => t.state === 'done')].slice(0, 6);
  $('aTodo').replaceChildren(...(todo.length ? todo.map((t, i) => {
    const r = el('div', 'todo' + (t.state === 'done' ? ' done' : '') + (i === 0 && t.state !== 'done' ? ' first' : ''));
    r.append(el('i', 'box'), el('span', '', t.title)); return r;
  }) : [el('div', 'empty', '할 일이 없습니다')]));
  renderSched(ctx);
  // 포스트잇
  const notes = (dash.stickies || []).slice(0, 6), colors = NOTE_COLORS[theme] || NOTE_COLORS.diary;
  const decos = theme === 'diary' ? ['tape', 'clip', 'pin'] : theme === 'starry' ? ['tape'] : ['curl'];
  const tilt = [-1.6, 1.2, -0.6, 1.8, -1.2, 0.8];
  $('aNotes').replaceChildren(...notes.map((n, i) => {
    const lines = String(n.text || '').split('\n').map(s => s.trim()).filter(Boolean);
    const d = el('div', 'note');
    const wide = lines.length === 1 && lines[0].length >= 8, tall = lines.length > 2;
    if (wide) d.classList.add('wide'); if (tall) d.classList.add('tall');
    d.style.background = colors[n.color] || colors.yellow;
    d.style.setProperty('--tilt', tilt[i % tilt.length] + 'deg');
    const deco = decos[i % decos.length];
    if (deco === 'clip') d.insertAdjacentHTML('beforeend', CLIP); else d.append(el('i', deco));
    if (lines.length) d.append(el('div', 'nt', lines[0]));
    if (lines.length > 1) {
      const ul = el('ul');
      lines.slice(1, 6).forEach(l => ul.append(el('li', '', l.replace(/^[-•□☐*]\s*/, ''))));
      d.append(ul);
    }
    return d;
  }));
  if (!notes.length) $('aNotes').append(el('div', 'empty', '편집 화면에서 포스트잇을 붙여 보세요'));
  tickAlt(ctx);
}

function minutes(t) { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; }
function renderSched(ctx) {
  const { dash, cal, now } = ctx;
  const k = now.getFullYear() + '-' + pad2(now.getMonth() + 1) + '-' + pad2(now.getDate());
  const evs = [...(dash.events || []), ...(cal.events || [])].filter(e => e.date === k)
    .sort((a, b) => (a.time || '').localeCompare(b.time || '')).slice(0, 8);
  const nowM = now.getHours() * 60 + now.getMinutes();
  // 지금 진행 중인 일정(끝 시간이 없으면 다음 일정 전까지)을 강조
  let cur = -1;
  evs.forEach((e, i) => {
    const s = minutes(e.time); if (s == null) return;
    const end = minutes(e.end) ?? (evs[i + 1] && minutes(evs[i + 1].time)) ?? s + 60;
    if (nowM >= s && nowM < end) cur = i;
  });
  const box = document.getElementById('aSched');
  box.replaceChildren(...(evs.length ? evs.map((e, i) => {
    const r = el('div', 'row' + (i === cur ? ' now' : '') + (minutes(e.end || e.time) != null && minutes(e.end || e.time) < nowM && i !== cur ? ' past' : ''));
    r.append(el('div', 'tm', e.time ? e.time + (e.end ? ' – ' + e.end : '') : '종일'), el('div', 'tx', e.title));
    return r;
  }) : [el('div', 'empty', '오늘 일정이 없습니다')]));
}

// 매초: 시계·날짜·집중 타이머
export function tickAlt(ctx) {
  const { now, weather, dash } = ctx, $ = id => document.getElementById(id);
  const hm = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
  $('aTime').textContent = hm; $('aBigTime').textContent = hm;
  $('aDate').textContent = `${now.getMonth() + 1}월 ${now.getDate()}일 (${DAYS[now.getDay()]})`;
  if (weather) {
    const t = Math.round(weather.temp) + '°';
    $('aTemp').textContent = t; $('aTemp2').textContent = t;
    if ($('aIcon').dataset.code !== String(weather.code)) {
      $('aIcon').innerHTML = weatherIcon(weather.code); $('aIcon2').innerHTML = weatherIcon(weather.code);
      $('aIcon').dataset.code = String(weather.code);
    }
  }
  const f = dash.focus;
  if (f && f.until && Date.parse(f.until) > Date.now()) {
    const left = Math.ceil((Date.parse(f.until) - Date.now()) / 1000);
    $('aFocus').textContent = '집중 ' + Math.floor(left / 60) + ':' + pad2(left % 60);
  } else $('aFocus').textContent = '';
  if (now.getSeconds() === 0) renderSched(ctx);       // 1분마다 "지금" 강조 갱신
}

/* ---------- 펜슬 메모 종이 ---------- */
export function drawAltPaper(ctx, W, H, theme) {
  if (theme === 'starry') {
    ctx.fillStyle = '#ede7fb'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c9bfe6'; const s = W / 28;
    for (let x = s; x < W; x += s) for (let y = s; y < H; y += s) { ctx.beginPath(); ctx.arc(x, y, Math.max(1, W / 900), 0, 7); ctx.fill(); }
  } else if (theme === 'note') {
    ctx.fillStyle = '#f3ece0'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#b9ab95'; const s = W / 36;
    for (let x = s; x < W; x += s) for (let y = s; y < H; y += s) { ctx.beginPath(); ctx.arc(x, y, Math.max(1, W / 1100), 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = '#f7f0e2'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#ddcfb6'; ctx.lineWidth = Math.max(1, W / 1400);
    ctx.beginPath(); for (let y = H / 6; y < H; y += H / 6) { ctx.moveTo(0, y); ctx.lineTo(W, y); } ctx.stroke();
  }
}

/* ---------- 별밤 별 ---------- */
export function drawStars(canvas, W, H) {
  canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, W, H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const x = rnd() * W, y = rnd() * H, r = rnd() < 0.08 ? 1.6 : rnd() * 0.9 + 0.3;
    c.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
}
