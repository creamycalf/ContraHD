// Desktop only. The game keeps its own input handling while no dialog is active.
(()=>{
 const css=document.createElement('style');
 css.textContent=`
 .overlay :focus-visible,.overlay [data-nav150]{outline:3px solid #ffd18b!important;outline-offset:2px}
 @media(max-height:760px){
 #settings-menu .front-dialog{padding:14px 22px;max-height:96vh}
 #settings-menu .settings{gap:8px 16px;margin:8px 0}
 #settings-menu .dialog-head{margin:0 0 6px}
 #settings-menu .key-settings{padding:8px;margin:6px 0}
 #settings-menu :is(button,select){padding-block:5px}
 #settings-menu .key-grid{gap:5px}
 }`;
 window.addEventListener('DOMContentLoaded',()=>document.head.append(css),{once:true});
 const back={'settings-menu':'settings-back','pause-menu':'pause-resume','character-menu':'selection-back','stage-menu':'stage-back','failure-menu':'failure-home',menu:'back109'};
 const visible=e=>e&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 function panel(){return Object.keys(back).map(id=>document.getElementById(id)).find(visible)}
 function move(key){
  const box=panel();
  if(document.readyState==="loading"||!box||Controls073.capturing||booting)return false;
  const items=[...box.querySelectorAll('button,input,select')].filter(visible);
  if(!items.length)return false;
  const active=document.activeElement,i=items.indexOf(active);
  const dir=['ArrowUp','ArrowLeft'].includes(key)?-1:1;
  function focus(el){
   document.querySelector('[data-nav150]')?.removeAttribute('data-nav150');
   el.dataset.nav150='';el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
  }
  if(key==='Escape'){
   const b=document.getElementById(back[box.id]);
   if(visible(b))b.click();
  }else if(key==='Enter'||key==='Space'){
   const el=items[Math.max(0,i)];
   if(el.tagName==='SELECT'){
    el.selectedIndex=(el.selectedIndex+1)%el.options.length;
    el.dispatchEvent(new Event('change',{bubbles:true}));
   }else el.click();
  }else if(i>=0&&['ArrowLeft','ArrowRight'].includes(key)&&(active.tagName==='SELECT'||active.type==='range')){
   if(active.type==='range')dir>0?active.stepUp():active.stepDown();
   else active.selectedIndex=Math.max(0,Math.min(active.options.length-1,active.selectedIndex+dir));
   for(const type of ['input','change'])active.dispatchEvent(new Event(type,{bubbles:true}));
  }else focus(items[i<0?(dir>0?0:items.length-1):(i+dir+items.length)%items.length]);
  return true;
 }
 window.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Space','Escape'].includes(e.code))return;
  if(e.repeat&&!e.code.startsWith('Arrow')&&panel()&&!Controls073.capturing){e.preventDefault();return}
  if(move(e.code)){
   e.preventDefault();
   // Keep the original title-screen sequence listener active for directional keys.
   if(document.body.dataset.front!=='title'||!e.code.startsWith('Arrow'))e.stopImmediatePropagation();
  }
 },true);
 document.addEventListener('focusout',e=>e.target.removeAttribute('data-nav150'));
 let last='';
 function poll(){
  requestAnimationFrame(poll);
  const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
  if(!p){last='';return}
  const down=n=>p.buttons[n]?.pressed;
  const key=down(1)?'Escape':down(0)?'Enter':down(12)||p.axes[1]<-.55?'ArrowUp':down(13)||p.axes[1]>.55?'ArrowDown':down(14)||p.axes[0]<-.55?'ArrowLeft':down(15)||p.axes[0]>.55?'ArrowRight':'';
  if(key&&key!==last)move(key);
  last=key;
 }
 window.addEventListener("load",poll,{once:true});
})();
