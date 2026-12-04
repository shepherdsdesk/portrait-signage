// 사무실 보드 — 그림이 들어간 테마(다이어리·종이 노트·별밤)용 그림과 도구
// 나뭇잎·클립·천문대·날씨 아이콘은 모두 코드로 직접 그린 것입니다.
export const SKINS = ['diary', 'note', 'starry'];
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
export const ICON = {
  todo: SVG(24, 24, '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 12l3.5 3.5L17 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', 'ico'),
  sched: SVG(24, 24, '<rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', 'ico'),
  memo: SVG(24, 24, '<path d="M4 20l1-5L16 4l4 4L9 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 6l4 4" stroke="currentColor" stroke-width="1.8"/>', 'ico'),
  notes: SVG(24, 24, '<path d="M5 4h14v11l-5 5H5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 20v-5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>', 'ico')
};
export const LEAF = SVG(200, 200, `<g fill="none" stroke="#5f6d55" stroke-width="2" stroke-linecap="round"><path d="M20 190C60 150 90 110 120 60"/><path d="M70 130c30 0 60 10 90 30"/></g>
  <g fill="#7d8a6d" opacity=".75">
    <path d="M60 150c-25-5-40-25-38-45 22 4 38 22 38 45z"/><path d="M85 115c-22-12-30-35-22-55 20 12 28 33 22 55z"/>
    <path d="M108 80c-15-18-14-42 0-58 14 18 13 40 0 58z"/><path d="M100 132c18-15 42-17 60-5-17 16-41 18-60 5z"/>
    <path d="M130 145c20-8 43-2 55 14-20 8-42 2-55-14z"/><path d="M45 170c-22 2-38-10-44-28 21-2 37 10 44 28z"/>
  </g><g fill="#8c3b3b"><circle cx="122" cy="58" r="4"/><circle cx="131" cy="64" r="3.5"/><circle cx="126" cy="70" r="3"/><circle cx="160" cy="158" r="3.5"/></g>`, 'leaf');
export const CLIP = SVG(60, 70, '<path d="M14 30h32l-4 18H18z" fill="#2f4a35"/><path d="M20 32c-6-14 2-26 10-26s16 12 10 26" fill="none" stroke="#b99a4a" stroke-width="3"/><path d="M24 32c-4-10 1-19 6-19s10 9 6 19" fill="none" stroke="#b99a4a" stroke-width="3"/>', 'clip');
export const LOGO = SVG(120, 60, '<path d="M8 52C30 34 90 34 112 52" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8"/><path d="M60 6v40M50 18h20" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="currentColor"><circle cx="30" cy="16" r="1.4"/><circle cx="92" cy="12" r="1.8"/><circle cx="100" cy="30" r="1.1"/><circle cx="20" cy="34" r="1"/></g>', 'logo');
// 별밤 시계 칸 풍경: 은하수·노을·산·천문대 (직접 그린 단순한 그림)
export const SCENE = SVG(800, 300, `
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


export const svgUrl = svg => 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/class="[^"]*"/, 'xmlns:xlink="http://www.w3.org/1999/xlink"')) + '")';
export function drawSkinPaper(ctx, W, H, theme) {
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
