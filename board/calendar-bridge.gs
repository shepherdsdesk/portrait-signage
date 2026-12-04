/**
 * 사무실 보드 ← 애플 캘린더 연결용 구글 앱스 스크립트
 *
 * 하는 일: 애플 캘린더의 "공개 캘린더" 주소(.ics)를 읽어서
 *          오늘부터의 일정과 D-day를 사무실 보드가 읽을 수 있는 형태(JSON)로 돌려줍니다.
 *
 * 설정: 아래 ICS_URL에 애플 캘린더 공개 주소(webcal://… 그대로 붙여 넣어도 됨)를 넣고
 *       배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자) 로 배포하세요.
 *
 * D-day: 일정 제목을 "[D] 성탄 행사"처럼 [D]로 시작하면 D-day 칸에 나옵니다.
 */
const ICS_URL = '여기에_애플_캘린더_공개_주소를_붙여_넣으세요';
const DAYS_AHEAD = 60;      // 일정은 오늘부터 60일까지
const DDAY_AHEAD = 400;     // D-day는 400일까지
const CACHE_SEC = 300;      // 5분마다 새로 읽음

function doGet() {
  const cache = CacheService.getScriptCache();
  let body = cache.get('board');
  if (!body) {
    try {
      const url = ICS_URL.trim().replace(/^webcal:\/\//i, 'https://');
      const ics = UrlFetchApp.fetch(url, { muteHttpExceptions: false }).getContentText();
      body = JSON.stringify(buildBoard(ics, Date.now()));
      cache.put('board', body, CACHE_SEC);
    } catch (e) {
      body = JSON.stringify({ ok: false, error: String(e) });
    }
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

/* ================= 아래는 계산 코드 (고칠 필요 없음) ================= */
// 모든 시각은 "한국 시각을 UTC 숫자로 담은 값"으로 계산합니다.
const DAY = 86400000, KST = 9 * 3600000;

function buildBoard(ics, nowMs) {
  const today = Math.floor((nowMs + KST) / DAY) * DAY;
  const evs = parseIcs(ics);
  // 바뀐 반복 일정(RECURRENCE-ID)은 원래 날짜를 지우고 바뀐 것만 남김
  const moved = {};
  evs.forEach(e => { if (e.recurrenceId != null) (moved[e.uid] = moved[e.uid] || []).push(e.recurrenceId); });
  const events = [], ddays = [];
  evs.forEach(e => {
    const skip = e.recurrenceId == null ? (moved[e.uid] || []) : [];
    expand(e, today, today + DDAY_AHEAD * DAY).forEach(t => {
      if (e.exdates.indexOf(t) >= 0 || skip.indexOf(t) >= 0) return;
      const isD = /^\s*\[D\]/i.test(e.summary);
      const title = e.summary.replace(/^\s*\[D\]\s*/i, '').trim() || '(제목 없음)';
      if (isD) { ddays.push({ title: title, date: ymd(t) }); return; }
      const span = e.allDay && e.end ? Math.max(1, Math.round((e.end - e.start) / DAY)) : 1;
      for (let i = 0; i < Math.min(span, 14); i++) {
        const d = t + i * DAY;
        if (d >= today && d < today + DAYS_AHEAD * DAY) events.push({ date: ymd(d), time: e.allDay ? '' : hm(t), title: title });
      }
    });
  });
  events.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  ddays.sort((a, b) => a.date.localeCompare(b.date));
  return { ok: true, updated: new Date(nowMs).toISOString(), events: events.slice(0, 300), ddays: ddays.slice(0, 30) };
}

function parseIcs(text) {
  const lines = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const out = []; let cur = null;
  lines.forEach(line => {
    if (line === 'BEGIN:VEVENT') { cur = { summary: '', exdates: [], rrule: null, recurrenceId: null, uid: '' }; return; }
    if (line === 'END:VEVENT') { if (cur && cur.start != null) out.push(cur); cur = null; return; }
    if (!cur) return;
    const i = line.indexOf(':'); if (i < 0) return;
    const head = line.slice(0, i), value = line.slice(i + 1);
    const name = head.split(';')[0].toUpperCase();
    if (name === 'SUMMARY') cur.summary = value.replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\n/gi, ' ').replace(/\\\\/g, '\\');
    else if (name === 'UID') cur.uid = value;
    else if (name === 'DTSTART') { const d = parseDt(value); cur.start = d.t; cur.allDay = d.allDay; }
    else if (name === 'DTEND') cur.end = parseDt(value).t;
    else if (name === 'RRULE') cur.rrule = parseRule(value);
    else if (name === 'EXDATE') value.split(',').forEach(v => cur.exdates.push(parseDt(v).t));
    else if (name === 'RECURRENCE-ID') cur.recurrenceId = parseDt(value).t;
    else if (name === 'STATUS' && value === 'CANCELLED') cur.cancelled = true;
  });
  return out.filter(e => !e.cancelled);
}

function parseDt(v) {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/.exec(v.trim());
  if (!m) return { t: null, allDay: false };
  const base = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  if (!m[4]) return { t: base, allDay: true };
  return { t: m[7] ? base + KST : base, allDay: false };   // Z(UTC)는 한국 시각으로, 나머지는 한국 시각으로 간주
}

function parseRule(v) {
  const r = {};
  v.split(';').forEach(p => { const kv = p.split('='); r[kv[0].toUpperCase()] = kv[1]; });
  return {
    freq: r.FREQ, interval: Math.max(1, +(r.INTERVAL || 1)),
    until: r.UNTIL ? parseDt(r.UNTIL).t : null, count: r.COUNT ? +r.COUNT : null,
    byday: r.BYDAY ? r.BYDAY.split(',') : null, bymonthday: r.BYMONTHDAY ? r.BYMONTHDAY.split(',').map(Number) : null
  };
}

const WD = { SU: 0, MO: 1, TU: 2, WE: 3, TH: 4, FR: 5, SA: 6 };

function expand(e, from, to) {
  const s = e.start, r = e.rrule;
  const span = e.end && e.end > s ? e.end - s : 0;
  if (!r) return (s + span >= from && s < to) ? [s] : [];
  const tod = s - Math.floor(s / DAY) * DAY;           // 하루 중 시각
  const sd = new Date(s);
  const out = []; let n = 0;
  const push = t => {
    if (t < s) return true;
    if (r.until != null && t > r.until + (e.allDay ? DAY - 1 : 0)) return false;
    if (r.count != null && n >= r.count) return false;
    n++;
    if (t + span >= from && t < to) out.push(t);
    return t < to;
  };
  for (let k = 0; k < 3000; k++) {
    let cands = [];
    if (r.freq === 'DAILY') cands = [s + k * r.interval * DAY];
    else if (r.freq === 'WEEKLY') {
      const mon = Math.floor(s / DAY) * DAY - ((sd.getUTCDay() + 6) % 7) * DAY + k * r.interval * 7 * DAY;
      const days = r.byday ? r.byday.map(b => WD[b.slice(-2)]) : [sd.getUTCDay()];
      cands = days.map(w => mon + ((w + 6) % 7) * DAY + tod).sort((a, b) => a - b);
    } else if (r.freq === 'MONTHLY') {
      const y = sd.getUTCFullYear(), m = sd.getUTCMonth() + k * r.interval;
      if (r.byday) cands = r.byday.map(b => nthWeekday(y, m, b)).filter(x => x != null).map(x => x + tod);
      else (r.bymonthday || [sd.getUTCDate()]).forEach(d => { const t = Date.UTC(y, m, d); if (new Date(t).getUTCDate() === d) cands.push(t + tod); });
      cands.sort((a, b) => a - b);
    } else if (r.freq === 'YEARLY') {
      const t = Date.UTC(sd.getUTCFullYear() + k * r.interval, sd.getUTCMonth(), sd.getUTCDate());
      if (new Date(t).getUTCDate() === sd.getUTCDate()) cands = [t + tod];
    } else return out;
    for (const t of cands) if (!push(t)) return out;
  }
  return out;
}

function nthWeekday(y, m, code) {          // 예: 2SU = 둘째 주일, -1FR = 마지막 금요일
  const w = WD[code.slice(-2)], nth = parseInt(code.slice(0, -2), 10) || 1;
  if (nth > 0) {
    const first = Date.UTC(y, m, 1), fw = new Date(first).getUTCDay();
    const t = first + (((w - fw + 7) % 7) + (nth - 1) * 7) * DAY;
    return new Date(t).getUTCMonth() === new Date(first).getUTCMonth() ? t : null;
  }
  const last = Date.UTC(y, m + 1, 0), lw = new Date(last).getUTCDay();
  return last - (((lw - w + 7) % 7) + (-nth - 1) * 7) * DAY;
}

function ymd(t) { const d = new Date(t); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
function hm(t) { const d = new Date(t); return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2); }
