/* Touch only supplies original controller buttons. No auto-fire, movement,
 * animation, damage, collision, or mechanism state is synthesized here. */
(() => {
 const controls=document.createElement('div');controls.id='mobile-controls';controls.hidden=true;
 controls.innerHTML='<div class="touch-pad" role="application" aria-label="八方向移动与瞄准"><span class="up">▲</span><span class="down">▼</span><span class="left">◀</span><span class="right">▶</span><span class="stick"></span></div><div class="touch-actions"><button class="touch-action" data-key="KeyZ" aria-label="射击">射击</button><button class="touch-action" data-key="KeyX" aria-label="跳跃">跳跃</button><span class="touch-caption">支持边移动边跳跃、射击</span></div>';
 document.body.append(controls);
 const pointers=new Map(),held=new Set(),dpad=controls.querySelector('.touch-pad');
 function refresh(){
  const next=new Set([...pointers.values()].flatMap(p=>p.keys));
  for(const key of held)if(!next.has(key))setKey(key,false);
  for(const key of next)if(!held.has(key))setKey(key,true);
  held.clear();for(const key of next)held.add(key);
  controls.querySelectorAll('[data-key]').forEach(button=>button.classList.toggle('active',held.has(button.dataset.key)));
 }
 const nativeRelease=releaseKeys;
 releaseKeys=function(){pointers.clear();held.clear();dpad.classList.remove('active');dpad.style.setProperty('--dx','0px');dpad.style.setProperty('--dy','0px');controls.querySelectorAll('.active').forEach(b=>b.classList.remove('active'));nativeRelease();};
 const nativeMenu=menu;
 menu=function(open){nativeMenu(open);controls.hidden=open||!started;};
 function padKeys(event){
  const r=dpad.getBoundingClientRect(),x=(event.clientX-r.left-r.width/2)/(r.width/2),y=(event.clientY-r.top-r.height/2)/(r.height/2),distance=Math.hypot(x,y),result=[];
  if(distance>.2){const angle=Math.atan2(y,x),sector=(Math.round(angle/(Math.PI/4))+8)%8;
   if([7,0,1].includes(sector))result.push('ArrowRight');if([1,2,3].includes(sector))result.push('ArrowDown');
   if([3,4,5].includes(sector))result.push('ArrowLeft');if([5,6,7].includes(sector))result.push('ArrowUp');}
  const scale=Math.min(1,.65/Math.max(distance,.001));dpad.style.setProperty('--dx',`${x*scale*r.width*.25}px`);dpad.style.setProperty('--dy',`${y*scale*r.height*.25}px`);
  dpad.classList.toggle('active',result.length>0);return result;
 }
 for(const target of [dpad,...controls.querySelectorAll('[data-key]')]){
  target.addEventListener('pointerdown',event=>{event.preventDefault();if(paused||booting||!started)return;target.setPointerCapture(event.pointerId);pointers.set(event.pointerId,{target,keys:target===dpad?padKeys(event):[target.dataset.key]});refresh();});
  target.addEventListener('pointermove',event=>{const p=pointers.get(event.pointerId);if(!p||target!==dpad)return;event.preventDefault();p.keys=padKeys(event);refresh();});
  const end=event=>{if(!pointers.has(event.pointerId))return;event.preventDefault();pointers.delete(event.pointerId);if(target===dpad){dpad.classList.remove('active');dpad.style.setProperty('--dx','0px');dpad.style.setProperty('--dy','0px');}refresh();};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(name,end);
 }
 window.mobilePause=()=>{if(started&&!booting)menu(true);else releaseKeys();if(!booting)audio.context?.suspend()?.catch(()=>{});return true;};
 window.mobileBack=()=>{if(!$('stage-menu').hidden){menu(true);return true;}if(started&&$('menu').hidden){menu(true);return true;}return false;};
 window.addEventListener('pagehide',()=>window.mobilePause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)window.mobilePause();});
 $('menu-button').textContent='菜单';
 document.addEventListener('pointerdown',()=>audio.unlock(),{passive:true});
 window.pcReady.then(()=>{$('loading').textContent='点击开始战役 · 99 条生命 · 建议横屏';}).catch(()=>{});
})();
