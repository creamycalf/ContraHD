/* Presentation and shell pause only. No native RAM, timing, map or combat edits. */
(()=>{
 const panel=document.createElement('section');panel.id='pause-menu';panel.className='overlay';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','pause-title');
 panel.innerHTML='<div class="pause-card"><p class="eyebrow">MISSION PAUSED</p><h2 id="pause-title">游戏已暂停</h2><p>休息一下，随时继续战斗</p><div class="pause-actions"><button id="pause-resume" class="primary">继续游戏</button><button id="pause-settings">设置</button><button id="pause-save">保存进度</button><button id="pause-home">返回主菜单</button></div><p id="pause-status" role="status"></p></div>';document.body.append(panel);
 let settingsFromPause=false,lastFocus;
 const hasSession=()=>started&&!booting&&!campaign059.failed;
 function touchSync(){window.mobileTouch076?.sync();}
 function openPause(){
  if(!hasSession())return;
  if(panel.hidden)lastFocus=document.activeElement;
  paused=true;releaseKeys();audio.clear();music048.stop();
  for(const id of ['menu','stage-menu','character-menu','settings-menu'])$(id).hidden=true;
  settingsFromPause=false;panel.hidden=false;document.body.dataset.front='pause';$('pause-status').textContent='';
  campaign059.persist(true);touchSync();$('pause-resume').focus();
 }
 const previousMenu=menu;
 menu=function(open){
  if(open&&hasSession()){openPause();return;}
  panel.hidden=true;settingsFromPause=false;const result=previousMenu(open);touchSync();return result;
 };
 function resume(){if(!hasSession())return;panel.hidden=true;$('settings-menu').hidden=true;menu(false);if(lastFocus?.isConnected)lastFocus.focus();screen.focus();}
 $('pause-resume').onclick=resume;
 $('pause-settings').onclick=()=>{settingsFromPause=true;panel.hidden=true;$('settings-menu').hidden=false;document.body.dataset.front='settings';$('settings-back').focus();};
 $('pause-save').onclick=async()=>{try{await campaign059.persist(true);$('pause-status').textContent=campaign059.saveError?'保存失败：'+campaign059.saveError:'进度已保存';}catch(e){$('pause-status').textContent='保存失败：'+e.message;}};
 $('pause-home').onclick=async()=>{const button=$('pause-home');button.disabled=true;try{await campaign059.persist(true);if(campaign059.saveError)throw Error(campaign059.saveError);panel.hidden=true;settingsFromPause=false;campaign059.home();touchSync();}catch(e){$('pause-status').textContent='保存失败：'+e.message;}finally{button.disabled=false;}};
 const previousBack=$('settings-back').onclick;
 $('settings-back').onclick=()=>{if(settingsFromPause){campaign059.persist(false);openPause();}else previousBack();};
 $('menu-button').textContent='暂停';$('menu-button').setAttribute('aria-label','暂停游戏');
 window.addEventListener('keydown',e=>{
  if(Controls073.capturing||booting)return;
  const front=document.body.dataset.front;
  if(e.code==='Escape'&&front==='settings'&&settingsFromPause){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)$('settings-back').click();return;}
  if(hasSession()&&['game','pause'].includes(front)&&(e.code==='Escape'||e.code===Controls073.map.start)){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(panel.hidden)openPause();else resume();}return;
  }
  if(!panel.hidden&&e.code==='Tab'){const buttons=[...panel.querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
 },true);
 const label=document.createElement('label');label.innerHTML='画面显示 <select id="display-fit"><option value="fill">铺满窗口</option><option value="original">保持原始比例</option></select>';document.querySelector('.settings').append(label);
 const display=$('display-fit');
 display.onchange=()=>{document.body.dataset.display=display.value;campaign059.profile.settings.displayFit=display.value;campaign059.persist(false);};
 campaignReady059.then(()=>{display.value=campaign059.profile.settings.displayFit==='original'?'original':'fill';document.body.dataset.display=display.value;});
 if(window.mobileBack){const back=window.mobileBack;window.mobileBack=()=>{if(!panel.hidden){resume();return true;}if(settingsFromPause){$('settings-back').click();return true;}return back();};}
 window.interface077={openPause,resume};
})();
