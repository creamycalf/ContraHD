'use strict';
(()=>{
 const control=Controls073,c=campaign059,labels={up:'向上 / 向上瞄准',down:'向下 / 卧倒',left:'向左',right:'向右',fire:'射击（B）',jump:'跳跃（A）',jumpAlt:'跳跃备用键',start:'暂停 / 继续',select:'选择（Select）'};
 let waiting=null;
 Object.defineProperty(control,'capturing',{get:()=>waiting!==null});
 const section=document.createElement('section');section.className='key-settings';section.innerHTML='<div class="key-heading"><h3>自定义按键</h3><button id="keys-defaults" type="button">恢复默认</button></div><p class="small">点击要修改的动作，再按一个键。重复的按键会自动交换。</p><div id="key-grid"></div><p id="key-message" role="status" aria-live="polite">Esc 打开菜单，F11 全屏。</p>';
 document.querySelector('#settings-menu .controls-note').replaceWith(section);
 const grid=$('key-grid'),message=$('key-message');
 const badge=document.createElement('p');badge.id='cheat-status';badge.setAttribute('role','status');badge.hidden=true;document.querySelector('#menu .menu-bottom').before(badge);
 const lifeNote=document.querySelector('#mode-campaign + span small');
 function render(){
  for(const button of grid.querySelectorAll('button')){button.textContent=waiting===button.dataset.action?'请按键…':control.label(control.map[button.dataset.action]);button.classList.toggle('waiting',waiting===button.dataset.action);button.setAttribute('aria-label',labels[button.dataset.action]+'：'+button.textContent);}
  document.querySelector('footer > span').textContent=`${['up','down','left','right'].map(a=>control.label(control.map[a])).join(' ')} 移动 / 瞄准 · ${control.label(control.map.fire)} 射击 · ${control.label(control.map.jump)} 跳跃 · ${control.label(control.map.start)} 暂停`;
  badge.hidden=!control.cheatEnabled;badge.textContent='30命秘籍已启用 · 新开闯关30条命';
  lifeNote.innerHTML=`${control.cheatEnabled?'秘籍已启用，初始30条命':'测试版初始99条命'}，保留原版分数加命。<br>生命用完，从当前关起点重来，可无限续关。`;
  if(!started)$('lives-count').textContent=control.cheatEnabled?'30':'99';
 }
 function persist(){c.profile.settings.controls={...control.map};return c.persist(false);}
 function cancel(text='已取消修改。'){waiting=null;message.textContent=text;render();}
 for(const [action,label]of Object.entries(labels)){const row=document.createElement('div'),name=document.createElement('span'),button=document.createElement('button');name.textContent=label;button.type='button';button.dataset.action=action;button.onclick=()=>{releaseKeys();waiting=action;message.textContent='按下新按键；Esc 取消。';render();};row.append(name,button);grid.append(row);}
 $('keys-defaults').onclick=()=>{releaseKeys();control.reset();waiting=null;message.textContent='已恢复默认按键。';render();persist();};
 window.addEventListener('keydown',e=>{
  if(waiting){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'){cancel();return;}if((e.ctrlKey&&!e.code.startsWith('Control'))||e.metaKey||(e.altKey&&!e.code.startsWith('Alt'))){message.textContent='请按单个按键，不使用组合键。';return;}const action=waiting;releaseKeys();const result=control.assign(action,e.code);if(!result){message.textContent='这个按键保留给系统或菜单，请换一个。Esc 可取消。';return;}waiting=null;message.textContent=`${labels[action]} → ${control.label(e.code)}${result.other?'；已与“'+labels[result.other]+'”交换':''}。`;render();persist();return;}
  if(document.body.dataset.front!=='title'||booting||!c.ready||!gameBootState.hdReady){control.resetSequence();return;}
  if(e.repeat)return;
  const relevant=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyB','KeyA',...Object.values(control.map)].includes(e.code);
  if(relevant&&e.code!=='Enter'){e.preventDefault();e.stopImmediatePropagation();}
  if(control.feed(e.code)){render();toast('30命秘籍已启用！开始游戏后生效。');}
 },true);
 window.addEventListener('keyup',e=>{if(waiting){e.preventDefault();e.stopImmediatePropagation();}},true);
 window.addEventListener('blur',()=>{control.resetSequence();if(waiting)cancel();});
 new MutationObserver(()=>{if(document.body.dataset.front!=='title')control.resetSequence();if(document.body.dataset.front!=='settings'&&waiting)cancel();}).observe(document.body,{attributes:true,attributeFilter:['data-front']});
 window.controlsReady073=campaignReady059.then(()=>{control.load(c.profile.settings.controls);render();});
 render();
})();
