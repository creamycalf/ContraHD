/* Touch maps to the existing configurable native buttons, never auto-fire. */
(()=>{
 const root=document.createElement('div');root.id='mobile-controls';root.hidden=true;root.innerHTML='<div class="touch-pad" aria-label="八方向移动与瞄准"><span class="up">▲</span><span class="down">▼</span><span class="left">◀</span><span class="right">▶</span></div><div class="touch-actions"><button class="touch-action" data-action="fire">射击 B</button><button class="touch-action" data-action="jump">跳跃 A</button></div>';document.body.append(root);
 const padEl=root.querySelector('.touch-pad'),pointers=new Map(),held=new Set(),nativeRelease=releaseKeys;
 function refresh(){const dirs=[...pointers.values()].find(p=>p.target===padEl)?.actions||[];
 padEl.classList.toggle('active',dirs.length>0);
 for(const name of ['up','down','left','right'])padEl.querySelector('.'+name).classList.toggle('active',dirs.includes(name));
 const next=new Set([...pointers.values()].flatMap(p=>p.actions.map(a=>Controls073.map[a])));for(const k of held)if(!next.has(k))setKey(k,false);for(const k of next)if(!held.has(k))setKey(k,true);held.clear();for(const k of next)held.add(k);for(const b of root.querySelectorAll('[data-action]'))b.classList.toggle('active',held.has(Controls073.map[b.dataset.action]));}
 releaseKeys=function(){pointers.clear();held.clear();padEl.classList.remove('active');root.querySelectorAll('.active').forEach(n=>n.classList.remove('active'));nativeRelease();};
 function direction(e){
  const r=padEl.getBoundingClientRect();
  const x=2*(e.clientX-r.left)/r.width-1,y=2*(e.clientY-r.top)/r.height-1;
  const prev=pointers.get(e.pointerId)?.actions||[],next=[];
  // Favour cardinal directions. Hysteresis avoids oscillation near a diagonal.
  if(Math.hypot(x,y)>(prev.length?.11:.16)){
   const h=x<0?'left':'right',v=y<0?'up':'down';
   if(Math.abs(x)>Math.abs(y)*(prev.includes(h)?.45:.56))next.push(h);
   if(Math.abs(y)>Math.abs(x)*(prev.includes(v)?.45:.56))next.push(v);
  }
  return next;
 }
 for(const target of [padEl,...root.querySelectorAll('[data-action]')]){
  target.addEventListener('pointerdown',e=>{e.preventDefault();if(paused||booting||!started)return;if(target===padEl&&[...pointers.values()].some(p=>p.target===padEl))return;audio.unlock();target.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{target,actions:target===padEl?direction(e):[target.dataset.action]});refresh();});
  target.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p||target!==padEl)return;e.preventDefault();p.actions=direction(e);refresh();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(name,e=>{if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(target===padEl){padEl.classList.remove('active');}refresh();});
 }
 const sync=()=>{root.hidden=document.body.dataset.front!=='game'||paused||booting||!started;};new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-front']});const nativeMenu=menu;menu=function(open){nativeMenu(open);sync();};
 const oldPaint=paint;paint=function(){const v=oldPaint();sync();return v;};
 window.mobileFlush076=()=>{const c=campaign059;if(c.ready){c.capture();try{localStorage.setItem('contra-hd-mobile-campaign-v076',JSON.stringify({...c.profile,snapshot:c.snapshot,updatedAt:new Date().toISOString()}));return true;}catch(e){c.saveError=e.message;}}return false;};
 window.mobilePause=()=>{releaseKeys();mobileFlush076();if(started&&!booting){paused=true;menu(true);}audio.clear();audio.context?.suspend()?.catch(()=>{});music048.stop();sync();return true;};
 window.mobileBack=()=>{const front=document.body.dataset.front;if(front==='game'){mobilePause();return true;}if(front==='settings'){$('settings-back').click();return true;}if(front==='character'){$('selection-back').click();return true;}if(front==='stages'||!$('stage-menu').hidden){$('stage-back').click();return true;}return false;};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)mobilePause();});window.addEventListener('pagehide',()=>mobilePause());window.addEventListener('blur',()=>{if(started&&!booting)mobilePause();});document.addEventListener('pointerdown',()=>audio.unlock(),{passive:true});
 $('menu-button').textContent='菜单';$('fullscreen').hidden=true;$('settings-fullscreen').hidden=true;
 const cheats=document.createElement('details');cheats.id='mobile-cheat';cheats.innerHTML='<summary>秘籍按键</summary><div><button data-code="ArrowUp">↑</button><button data-code="ArrowDown">↓</button><button data-code="ArrowLeft">←</button><button data-code="ArrowRight">→</button><button data-code="KeyB">B</button><button data-code="KeyA">A</button></div><small>输入经典秘籍后，新开闯关为30命。</small>';document.querySelector('#menu .menu-bottom').before(cheats);
 cheats.querySelectorAll('button').forEach(b=>b.onclick=()=>{audio.unlock();window.dispatchEvent(new KeyboardEvent('keydown',{code:b.dataset.code,bubbles:true}));window.dispatchEvent(new KeyboardEvent('keyup',{code:b.dataset.code,bubbles:true}));});
 Promise.all([campaignReady059,hdReady,controlsReady073]).then(()=>{window.mobileBoot={ready:!!gameBootState.hdReady};sync();});
 window.mobileTouch076={release:releaseKeys,sync};
})();
