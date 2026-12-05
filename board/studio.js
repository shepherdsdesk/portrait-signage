// Shared by the wall display and its mobile editor.
export const papers = { lemon: '#f3e7aa', sky: '#c9e1ed', sage: '#d3e1be', rose: '#efcfd2' };
export const day = d => [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
export function stamp(date, time) { return new Date(date+'T'+(time || '00:00')).getTime(); }
export function upcoming(events, now) {
  return events.filter(e => e.time && stamp(e.date,e.time) >= Math.floor(now/60000)*60000)
    .sort((a,b) => stamp(a.date,a.time)-stamp(b.date,b.time))[0];
}
export function visibleNotes(notes, now) { return notes.filter(n => !n.wake || n.wake <= now).slice().reverse(); }
export function weekStart(d) {
  const monday = new Date(d);
  monday.setDate(d.getDate() - (d.getDay()+6)%7);
  return day(monday);
}
export function paper(note) {
  const card = document.createElement('article');
  const content=(note.text||'').trim();
  const lines=content.split(/\r?\n/);
  const units=line=>Array.from(line).reduce((sum,ch)=>sum+(/^[\x00-\x7f]$/.test(ch)?.56:1),0);
  const longest=Math.max(...lines.map(units));
  const shape=note.ink?'ink':lines.length>1||longest>30?'list':longest<=5?'square':'strip';
  card.dataset.shape=shape;
  card.dataset.color=note.color || 'lemon';
  card.style.setProperty('--note-width',Math.min(18,Math.max(5,longest+1.7))+'em');
  card.className='paper'; card.style.background=papers[note.color] || papers.lemon;
  const label=document.createElement('span'); label.textContent=note.text || (note.ink ? '' : '메모'); card.append(label);
  if (note.ink && /^data:image\/png;base64,/.test(note.ink)) {
    const img=document.createElement('img'); img.src=note.ink; img.alt='손글씨 메모'; card.append(img);
  }
  return card;
}

