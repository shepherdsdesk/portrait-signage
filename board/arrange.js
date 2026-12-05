export const tiles = {
  clock: '시계와 날씨', tasks: '오늘 할 일', ink: '펜슬 메모',
  notes: '포스트잇', agenda: '사역 시간표', events: '다가오는 행사'
};
const initial = Object.keys(tiles);
export function orderOf(value) {
  const ids = Array.isArray(value) ? value.filter(id => initial.includes(id)) : [];
  return [...new Set([...ids, ...initial])];
}
export function swap(value, from, to) {
  const order = orderOf(value), a = order.indexOf(from), b = order.indexOf(to);
  if (a >= 0 && b >= 0) [order[a], order[b]] = [order[b], order[a]];
  return order;
}
// Pointer coordinates are in viewport space, even on a rotated TV.
export function arrange({grid, toolbar, editButton, notice, change, always=false}) {
  let active=always, selected=null, gesture=null, saving=false;
  const cards=[...grid.querySelectorAll('[data-tile]')];
  function message(text){notice.textContent=text;}
  function select(id){selected=id;cards.forEach(c=>c.classList.toggle('picked',c.dataset.tile===id));}
  function hover(id){cards.forEach(c=>c.classList.toggle('dropHere',c.dataset.tile===id));}
  function mode(on){
    active=on;grid.classList.toggle('arranging',on);toolbar.hidden=!on;
    if(editButton){editButton.textContent=on?'배치 완료':'배치 편집';editButton.setAttribute('aria-pressed',String(on));}
    select(null);hover(null);message(on?'카드를 끌거나 두 칸을 차례로 선택하세요.':'');
    cards.forEach(c=>{c.tabIndex=on?0:-1;if(on){c.setAttribute('role','button');c.setAttribute('aria-label',tiles[c.dataset.tile]+' 위치 변경');}else{c.removeAttribute('role');c.removeAttribute('aria-label');}});
  }
  async function save(fn){
    if(saving)return;saving=true;
    try{await change(fn);message('배치를 저장했습니다.');}catch{message('저장하지 못했습니다. 연결을 확인하고 다시 시도하세요.');}finally{saving=false;select(null);hover(null);}
  }
  function choose(id){
    if(saving)return;
    if(selected && selected!==id){const from=selected;return save(d=>{d.tileOrder=swap(d.tileOrder,from,id);});}
    select(selected===id?null:id);message(selected?tiles[id]+'와 자리를 바꿀 카드를 선택하세요.':'카드를 선택하세요.');
  }
  function at(e){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]');return target&&grid.contains(target)?target.dataset.tile:null;}
  grid.addEventListener('pointerdown',e=>{
    if(!active||saving||gesture||e.button!==0)return;
    const card=e.target.closest('[data-tile]');if(!card)return;
    gesture={id:e.pointerId,from:card.dataset.tile,x:e.clientX,y:e.clientY,moved:false};
    card.focus({preventScroll:true});grid.setPointerCapture(e.pointerId);e.preventDefault();
  });
  grid.addEventListener('pointermove',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>5)gesture.moved=true;
    if(gesture.moved){select(gesture.from);hover(at(e));}
  });
  grid.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return;
    const {from,moved}=gesture;gesture=null;const dest=at(e);hover(null);
    if(moved){if(dest&&dest!==from)save(d=>{d.tileOrder=swap(d.tileOrder,from,dest);});else select(null);}
    else if(dest===from)choose(from);
  });
  grid.addEventListener('lostpointercapture',()=>{if(gesture){gesture=null;select(null);hover(null);}});
  grid.addEventListener('keydown',e=>{
    if(!active)return;const card=e.target.closest('[data-tile]');
    if(card && ['Enter',' '].includes(e.key)){e.preventDefault();choose(card.dataset.tile);}
    if(e.key==='Escape'){if(always)select(null);else mode(false);}
  });
  editButton?.addEventListener('click',()=>mode(!active));
  toolbar.querySelector('[data-reset]').onclick=()=>save(d=>{d.tileOrder=initial.slice();d.tileStyle='mosaic';});
  toolbar.querySelector('[data-style]').onclick=()=>save(d=>{d.tileStyle=d.tileStyle==='equal'?'mosaic':'equal';});
  const editions=['journal','diary','sky','atlas'];
  const selector=toolbar.querySelector('[data-edition]');
  const surface=grid.closest('#stage') || grid;
  const url=new URL(location.href);
  let preview=editions.includes(url.searchParams.get('design')) ? url.searchParams.get('design') : null;
  selector.onchange=()=>{
    preview=null;url.searchParams.delete('design');history.replaceState(null,'',url);
    const edition=selector.value;
    save(d=>{d.edition=edition;});
  };
  mode(always);
  return function render(d){
    const edition=preview || (editions.includes(d.edition)?d.edition:(d.theme==='starry'?'sky':d.theme==='diary'?'diary':d.theme==='note'?'journal':'atlas'));
    selector.value=surface.dataset.sheet=edition;
    surface.dataset.edition=edition==='diary'?'journal':edition;
    const order=orderOf(d.tileOrder);cards.forEach(c=>{
      const reading=order.filter(id=>id!=='clock' && id!=='events');
      c.dataset.sheetSlot='j'+reading.indexOf(c.dataset.tile);
      const pos=order.indexOf(c.dataset.tile);c.style.gridArea='s'+pos;c.style.order=String(pos);
    });
    grid.classList.toggle('equalTiles',d.tileStyle==='equal');
    toolbar.querySelector('[data-style]').textContent=d.tileStyle==='equal'?'비대칭 배치로':'균등 배치로';
  };
}

