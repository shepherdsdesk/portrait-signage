import { day, papers, paper, weekStart } from './studio.js?v=b1205';
import { uid } from './common.js?v=b1205';
const $=id=>document.getElementById(id);
const clone=v=>JSON.parse(JSON.stringify(v));
export function initEditor({key,getDash,change,msg}) {
  const localKey='office-private-notes-'+key;
  let local=[], inked=false, drawing=null, tab='오늘';
  try{local=JSON.parse(localStorage.getItem(localKey)||'[]')}catch{}
  const canvas=$('stickyInk'), ctx=canvas.getContext('2d');
  function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];}
  canvas.onpointerdown=e=>{if(drawing!==null)return;drawing=e.pointerId;canvas.setPointerCapture(drawing);const [x,y]=point(e);ctx.fillStyle=ctx.strokeStyle='#243329';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y,1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x,y);inked=true;};
  canvas.onpointermove=e=>{if(e.pointerId===drawing){ctx.lineTo(...point(e));ctx.stroke();ctx.beginPath();ctx.moveTo(...point(e));}};
  canvas.onpointerup=canvas.onpointercancel=()=>drawing=null;
  $('eraseInk').onclick=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);inked=false;};
  function localSave(next){localStorage.setItem(localKey,JSON.stringify(next));local=next;render();}
  function button(label,action){const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await action()}catch(e){msg(e.message)}finally{b.disabled=false}};return b;}
  async function pin(){
    const text=$('stickyText').value.trim(), ink=inked?canvas.toDataURL('image/png'):'';
    if(!text&&!ink)throw Error('글이나 손글씨를 넣어 주세요.');
    const note={id:uid(),text,color:$('paperColor').value,ink};
    if($('scope').value==='local')localSave([...local,note]);
    else await change(d=>{if(d.notes.length>=30)throw Error('메모 30장이 찼습니다. 먼저 한 장을 정리해 주세요.');d.notes.push(note)});
    $('stickyText').value='';$('eraseInk').click();
  }
  function bind(id,fn){const b=$(id);b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){msg(e.message)}finally{b.disabled=false}};}
  bind('pinNote',pin);
  bind('wallMode',()=>change(d=>{d.wall=!d.wall;if(d.wall)d.status={state:'사무실',back:''}}));
  bind('meetingStart',()=>change(d=>{d.agenda=$('agendaInput').value.trim();d.status={state:'회의',back:''};d.wall=false;}));
  bind('officeReturn',()=>change(d=>{d.status={state:'사무실',back:''};d.wall=false;}));
  [...'일월화수목금토'].forEach((v,i)=>$('routineDay').add(new Option(v+'요일',i)));$('routineDay').value=new Date().getDay();
  bind('routineAdd',async()=>{const title=$('routineTitle').value.trim();if(!title)throw Error('준비할 일을 적어 주세요.');const item={id:uid(),title,weekday:Number($('routineDay').value)};await change(d=>{(d.routines||=[]).push(item)});$('routineTitle').value='';});
  const groups={'TV 화면':'설정','알림 배너':'설정','집중 타이머':'오늘','오늘의 한 줄':'설정','내 상태':'오늘','일정':'일정','D-day':'일정','업무 보드':'오늘'};
  const cards=[...document.querySelectorAll('main > section')];cards.forEach(c=>c.dataset.tab||=groups[c.querySelector('h2').textContent]);
  function tabs(){cards.forEach(c=>c.hidden=c.dataset.tab!==tab);$('tabs').replaceChildren(...['오늘','일정','메모','설정'].map(n=>{const b=button(n,()=>{tab=n;tabs()});b.classList.toggle('on',n===tab);return b}));}
  tabs();
  function row(n,privateNote){
    const wrap=document.createElement('div');wrap.className='noteRow';
    wrap.append(paper(n));const box=document.createElement('div');box.className='controls';
    const tag=document.createElement('small');tag.textContent=(privateNote?'이 기기 전용':'TV 공개')+(n.wake>Date.now()?' · '+new Date(n.wake).toLocaleString('ko-KR')+' 다시 표시':'');box.append(tag);
    async function modify(fn){if(privateNote){const next=clone(local);fn(next);localSave(next)}else await change(d=>fn(d.notes));}
    const remove=arr=>{const i=arr.findIndex(v=>v.id===n.id);if(i>=0)arr.splice(i,1);};
    box.append(button(n.wake>Date.now()?'지금 표시':'내일 아침',()=>modify(arr=>{const item=arr.find(v=>v.id===n.id);if(item){const t=new Date();t.setDate(t.getDate()+1);t.setHours(8,0,0,0);item.wake=item.wake>Date.now()?0:t.getTime()}})));
    if(!privateNote){
      const date=document.createElement('input'),time=document.createElement('input');date.type='date';date.value=day(new Date());time.type='time';date.setAttribute('aria-label','전환할 일정 날짜');time.setAttribute('aria-label','전환할 일정 시간');
      async function convert(field){if(field==='events'&&!date.value)throw Error('날짜를 선택해 주세요.');await change(d=>{const live=d.notes.find(v=>v.id===n.id);if(!live)return;const item={id:n.id,title:live.text||'손글씨 메모',ink:live.ink||''};d[field].push(Object.assign(item,field==='tasks'?{state:'todo'}:{date:date.value,time:time.value}));remove(d.notes);});}
      box.append(button('할 일로',()=>convert('tasks')),date,time,button('일정으로',()=>convert('events')));
    }
    box.append(button('떼기',()=>modify(remove)));wrap.append(box);return wrap;
  }
  bind('pairShow',()=>change(d=>{d.pairUntil=Date.now()+120000}));
  bind('pairHide',()=>change(d=>{d.pairUntil=0}));
  bind('frameClear',()=>change(d=>{d.frame='';d.slot='dday'}));
  $('slotChoice').onchange=()=>change(d=>{d.slot=$('slotChoice').value}).catch(e=>msg(e.message));
  $('frameUpload').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;await img.decode();
      const scale=Math.min(1,800/Math.max(img.width,img.height)),surface=document.createElement('canvas');
      surface.width=Math.max(1,Math.round(img.width*scale));surface.height=Math.max(1,Math.round(img.height*scale));
      surface.getContext('2d').drawImage(img,0,0,surface.width,surface.height);
      const frame=surface.toDataURL('image/jpeg',.65);await change(d=>{d.frame=frame;d.slot='photo'});
    }catch(e){msg('사진 저장 실패 · '+e.message)}finally{URL.revokeObjectURL(url);$('frameUpload').value=''}
  };
  function render(){
    const d=getDash();$('slotChoice').value=d.slot||'dday';
    $('reviewJobs').replaceChildren(...d.tasks.filter(t=>t.state!=='done').map(t=>{
      const entry=document.createElement('div');entry.className='controls';const name=document.createElement('small');name.style.width='100%';name.textContent=t.title+(t.review?' · '+(t.waiting?'회신 확인 ':'다시 보기 ')+t.review:'');
      const date=document.createElement('input');date.type='date';date.setAttribute('aria-label','다시 확인할 날짜');const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);date.value=t.review||day(tomorrow);
      function move(waiting){if(!date.value)throw Error('확인할 날짜를 정해 주세요.');return change(d=>{const live=d.tasks.find(x=>x.id===t.id);if(live){live.review=date.value;live.waiting=waiting;}});}
      entry.append(name,date,button('미루기',()=>move(false)),button('회신 기다림',()=>move(true)),button('완료',()=>change(d=>{const live=d.tasks.find(x=>x.id===t.id);if(live)live.state='done';})));return entry;
    }));
    $('wallMode').textContent=d.wall?'메모 벽 닫기':'메모 벽 열기';
    if(document.activeElement!==$('agendaInput'))$('agendaInput').value=d.agenda||'';
    $('stickyList').replaceChildren(...[...local].reverse().map(n=>row(n,true)),...[...d.notes].reverse().map(n=>row(n,false)));
    $('routineList').replaceChildren(...(d.routines||[]).map(r=>{const li=document.createElement('li'),label=document.createElement('span');label.className='t';label.textContent='일월화수목금토'[r.weekday]+' · '+r.title;
      li.append(label,button(r.doneWeek===weekStart(new Date())?'완료 취소':'이번 주 완료',()=>change(d=>{const item=d.routines.find(v=>v.id===r.id);if(item)item.doneWeek=item.doneWeek===weekStart(new Date())?'':weekStart(new Date());})),button('삭제',()=>change(d=>{d.routines=d.routines.filter(v=>v.id!==r.id)})));return li;}));
  }
  return render;
}
