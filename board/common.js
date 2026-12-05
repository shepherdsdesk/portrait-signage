// 사무실 보드 공용 코드 — TV 화면(index.html)과 아이패드 메모(pad.html)가 함께 씁니다.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getFirestore, doc, collection, setDoc, updateDoc, deleteDoc, addDoc, getDocs,
  onSnapshot, query, where, writeBatch, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

export const db = getFirestore(initializeApp(window.SIGNAGE_FIREBASE, 'office-board'));
export { doc, collection, setDoc, updateDoc, deleteDoc, addDoc, getDocs, onSnapshot, query, where, writeBatch, serverTimestamp };

export const PAGES = 5;                       // 메모 페이지 수
export const RATIO = 4 / 3;                   // 메모장 비율 (아이패드와 같음)
export const COLORS = { ink: '#1f2a3d', blue: '#2f5fd0', red: '#c8463d' };
export const WIDTHS = { thin: 2.2, mid: 4, thick: 8 };   // 메모장 가로 1000 기준 굵기
const KEY_STORE = 'office-board-key';

/* ---------- 연결 키 ---------- */
export function newKey() {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.getRandomValues(new Uint32Array(24)), x => a[x % a.length]).join('');
}
export function validKey(k) { return typeof k === 'string' && /^[a-z0-9]{20,40}$/.test(k); }
export function loadKey() {
  const fromUrl = new URLSearchParams(location.search).get('k');
  if (validKey(fromUrl)) { try { localStorage.setItem(KEY_STORE, fromUrl); } catch (e) {} return fromUrl; }
  try { const k = localStorage.getItem(KEY_STORE); if (validKey(k)) return k; } catch (e) {}
  return null;
}
export function saveKey(k) { try { localStorage.setItem(KEY_STORE, k); } catch (e) {} }
export function refs(key) {
  return { board: doc(db, 'boards', key), strokes: collection(db, 'boards', key, 'strokes') };
}

/* ---------- 그리기 ---------- */
// 한 획 = { color, width, points: [x, y, 압력, x, y, 압력, ...] } (x·y는 0~1)
export function drawStroke(ctx, s, W, H) {
  const p = s.points || [];
  const n = Math.floor(p.length / 3);
  if (!n) return;
  const base = (s.width || WIDTHS.mid) * W / 1000;
  const lw = i => base * (0.45 + 0.9 * (p[i * 3 + 2] || 0.5));
  ctx.strokeStyle = ctx.fillStyle = s.color || COLORS.ink;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (n === 1) { ctx.beginPath(); ctx.arc(p[0] * W, p[1] * H, lw(0) / 2, 0, Math.PI * 2); ctx.fill(); return; }
  const X = i => p[i * 3] * W, Y = i => p[i * 3 + 1] * H;
  let mx = X(0), my = Y(0);
  for (let i = 1; i < n; i++) {
    const nx = i < n - 1 ? (X(i) + X(i + 1)) / 2 : X(i);
    const ny = i < n - 1 ? (Y(i) + Y(i + 1)) / 2 : Y(i);
    ctx.beginPath();
    ctx.lineWidth = lw(i);
    ctx.moveTo(mx, my);
    ctx.quadraticCurveTo(X(i), Y(i), nx, ny);
    ctx.stroke();
    mx = nx; my = ny;
  }
}

// 메모장 바탕 (옅은 모눈)
export function drawPaper(ctx, W, H) {
  ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#ebe8df'; ctx.lineWidth = Math.max(1, W / 1600);
  const step = W / 32;
  ctx.beginPath();
  for (let x = step; x < W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = step; y < H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
}

// 캔버스를 화면 픽셀 밀도에 맞추고 그리기 함수를 돌려줌
export function fitCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.style.width = cssW + 'px'; canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  return { ctx, W: canvas.width, H: canvas.height };
}

// 지우개: 점(x,y)에서 r 안에 닿는 획인지
export function hits(s, x, y, r) {
  const p = s.points || [];
  for (let i = 0; i < p.length; i += 3) {
    const dx = p[i] - x, dy = (p[i + 1] - y) / RATIO;
    if (dx * dx + dy * dy < r * r) return true;
  }
  return false;
}

/* ---------- 상황판 데이터 (boards/{key}/data/dash 한 문서) ---------- */
export function dashRef(key) { return doc(db, 'boards', key, 'data', 'dash'); }
export const EMPTY_DASH = {
  status: { state: '사무실', back: '' }, notes: [], ddays: [], events: [], tasks: [],
  rotation: 0, theme: 'navy', motto: '', banner: null, focus: null,
  night: { on: false, from: '22:00', to: '06:00' }, calText: '', calAt: ''
};
export const VERSION = '2.0';

/* ---------- 디자인 테마 ---------- */
export const THEMES = {
  navy:   { name: '네이비', bg: '#141a24', panel: '#1e2633', card: '#273142', line: '#2f394a', text: '#e9edf4', sub: '#c4ccda', muted: '#8592a8', faint: '#5d687c', accent: '#f0b45c' },
  paper:  { name: '종이',   bg: '#e7e4dc', panel: '#f7f5f0', card: '#ebe7de', line: '#dcd7cc', text: '#2a2d33', sub: '#4a4f58', muted: '#858a93', faint: '#a9ada3', accent: '#c2622d' },
  forest: { name: '숲',     bg: '#101814', panel: '#18231d', card: '#213028', line: '#2b3b32', text: '#e6efe9', sub: '#bfd0c5', muted: '#7f9a8a', faint: '#58705f', accent: '#e3c26a' },
  mono:   { name: '모노',   bg: '#000000', panel: '#0e0e0e', card: '#1a1a1a', line: '#262626', text: '#f5f5f5', sub: '#cfcfcf', muted: '#8a8a8a', faint: '#5a5a5a', accent: '#ffffff' },
  // 그림 테마 (skins.css·skin.js): 배치와 모양이 함께 바뀜
  diary:  { name: '다이어리', bg: '#efe5d3', panel: '#f7f0e2', card: '#e8dcc6', line: '#cdbf9f', text: '#3a2e28', sub: '#5a4a40', muted: '#8b7d6c', faint: '#b0a28c', accent: '#6a1b26' },
  note:   { name: '종이 노트', bg: '#f1e9dc', panel: '#f8f3ea', card: '#e9dfcf', line: '#2d4a34', text: '#3b302a', sub: '#5a4d44', muted: '#8f8474', faint: '#b3a893', accent: '#7a1c2a' },
  starry: { name: '별밤', bg: '#0f1438', panel: '#18205a', card: '#232b6b', line: '#2e3780', text: '#eef0ff', sub: '#c9cdf5', muted: '#a7aedb', faint: '#6f77b0', accent: '#d4f23f' }
};
export function applyTheme(el, name) {
  const t = THEMES[name] || THEMES.navy;
  for (const k of ['bg', 'panel', 'card', 'line', 'text', 'sub', 'muted', 'faint', 'accent']) el.style.setProperty('--' + k, t[k]);
}

/* ---------- 맥 단축어가 보낸 캘린더 글 해석 ----------
   한 줄 = "날짜|시각|제목|종일"  예) 2026-12-07|10:00|교구 목회자 회의|아니요
   제목이 [D]로 시작하면 D-day로 분류 */
export function parseCalText(text) {
  const events = [], ddays = [];
  (text || '').split(/\r?\n/).forEach(line => {
    const p = line.split('|');
    if (p.length < 3) return;
    const date = (p[0] || '').trim().replace(/\./g, '-').replace(/\//g, '-');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const allDay = /^(예|yes|true|1)$/i.test((p[3] || '').trim());
    const time = allDay ? '' : (p[1] || '').trim().slice(0, 5);
    const raw = p.slice(2, p.length > 3 ? -1 : undefined).join('|').trim();
    if (/^\[D\]/i.test(raw)) ddays.push({ title: raw.replace(/^\[D\]\s*/i, '') || '(제목 없음)', date });
    else events.push({ date, time, title: raw || '(제목 없음)' });
  });
  return { events, ddays };
}
export const STATES = ['사무실', '외근', '심방', '회의', '휴무'];
export function dayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export function weekDays(base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  const mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); return x; });
}
export function ddayText(dateStr) {
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((new Date(dateStr + 'T00:00:00') - t) / 86400000);
  return n === 0 ? 'D-DAY' : n > 0 ? 'D-' + n : 'D+' + (-n);
}
export const uid = () => Math.random().toString(36).slice(2, 10);


/* ---------- 글자 크기·글꼴 (편집 화면에서 고름) ---------- */
// 글자 크기 5~30, 기본 15. 15일 때 지금 크기 그대로, 5는 0.6배, 30은 1.6배
export const FONT_SIZE = { min: 5, max: 30, base: 15 };
export function fontScale(v) {
  const n = Math.min(FONT_SIZE.max, Math.max(FONT_SIZE.min, Number(v) || FONT_SIZE.base));
  return 0.6 + (n - FONT_SIZE.min) * 0.04;
}
// 무료 글꼴 (구글 폰트에서 바로 불러옴). [표시 이름, CSS 글꼴 이름, 불러올 굵기]
export const FONTS = {
  'nanum-gothic':   ['나눔고딕', 'Nanum Gothic', 'wght@400;700;800'],
  'nanum-myeongjo': ['나눔명조', 'Nanum Myeongjo', 'wght@400;700;800'],
  'nanum-pen':      ['나눔손글씨 펜', 'Nanum Pen Script', ''],
  'nanum-brush':    ['나눔손글씨 붓', 'Nanum Brush Script', ''],
  'nanum-coding':   ['나눔고딕코딩', 'Nanum Gothic Coding', 'wght@400;700'],
  'gowun-dodum':    ['고운돋움', 'Gowun Dodum', ''],
  'gowun-batang':   ['고운바탕', 'Gowun Batang', 'wght@400;700'],
  'noto-sans':      ['본고딕 (Noto Sans)', 'Noto Sans KR', 'wght@400;500;700'],
  'noto-serif':     ['본명조 (Noto Serif)', 'Noto Serif KR', 'wght@400;700'],
  'song-myung':     ['송명', 'Song Myung', ''],
  'jua':            ['주아', 'Jua', ''],
  'do-hyeon':       ['도현', 'Do Hyeon', ''],
  'gaegu':          ['개구 (손글씨)', 'Gaegu', 'wght@400;700'],
  'hi-melody':      ['하이멜로디 (손글씨)', 'Hi Melody', '']
};
// 고른 글꼴만 불러오고 --bodyFont / --noteFont 변수를 정함
export function applyFonts(el, body, note) {
  const keys = [body, note].filter(k => FONTS[k]);
  const id = 'userFonts', href = keys.length ? 'https://fonts.googleapis.com/css2?' + [...new Set(keys)].map(k => {
    const [, fam, w] = FONTS[k]; return 'family=' + fam.replace(/ /g, '+') + (w ? ':' + w : '');
  }).join('&') + '&display=swap' : '';
  let link = document.getElementById(id);
  if (href) {
    if (!link) { link = document.createElement('link'); link.id = id; link.rel = 'stylesheet'; document.head.append(link); }
    if (link.href !== href) link.href = href;
  }
  el.classList.toggle('bodyFont', !!FONTS[body]);
  el.classList.toggle('noteFont', !!FONTS[note]);
  if (FONTS[body]) el.style.setProperty('--bodyFont', `"${FONTS[body][1]}", sans-serif`);
  if (FONTS[note]) el.style.setProperty('--noteFont', `"${FONTS[note][1]}", cursive`);
}
