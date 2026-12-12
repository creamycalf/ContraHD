(()=>{
 const c=campaign059, actions=document.querySelector('#menu .menu-actions');
 const css=document.createElement('style');
 css.textContent='#menu [hidden],#character-menu .mode-grid,.settings label:has(input[type=checkbox]),.settings label:has(#widescreen-aspect){display:none!important}#character-menu canvas{height:min(39vh,380px);width:min(29.25vh,26vw,285px);object-fit:contain;margin-bottom:12px}#character-menu .character-choice{overflow:hidden}';
 document.head.append(css);
 actions.insertAdjacentHTML('afterbegin','<button class="primary" id="story109">剧情模式</button><button id="challenge109">闯关模式</button>');
 actions.append($('open-settings'),$('resume'),$('practice'),$('new-game'));
 $('open-settings').after(Object.assign(document.createElement('button'),{id:'back109',textContent:'返回'}));
 const back=$('back109');document.querySelector('#menu .menu-bottom').prepend(back);
 let mode=null;
 const saved=m=>c.profile.run?.mode===m?{run:c.profile.run,snapshot:c.snapshot}:c.profile.reserve109?.run?.mode===m?c.profile.reserve109:null;
 function activate(m){
  if(c.profile.run?.mode===m)return;
  const slot=saved(m);
  if(c.profile.run)c.profile.reserve109={run:c.profile.run,snapshot:c.snapshot};
  c.profile.run=slot?.run||null;c.snapshot=slot?.snapshot||null;
 }
 const sync=c.sync;
 c.sync=()=>{
  sync();
  for(const id of ['story109','challenge109','open-settings'])$(id).hidden=!!mode;
  for(const id of ['resume','new-game','back109'])$(id).hidden=!mode;
  $('practice').hidden=mode!=='campaign';
  $('new-game').textContent='重新开始';
  const run=saved(mode)?.run;
  $('resume').disabled=$('new-game').disabled||!run||run.completed;
  if(mode&&!c.saveError)$('campaign-status').textContent=(mode==='campaign'?'剧情模式':'闯关模式')+(run&&!run.completed?' · '+(run.character==='red'?'兰斯':'比尔')+' · 第 '+(run.stage+1)+' 关 · 余命 '+run.remaining:' · 暂无存档');
 };
 function open(m){mode=m;c.sync();}
 $('story109').onclick=()=>open('campaign');
 $('challenge109').onclick=()=>open('challenge');
 back.onclick=()=>open(null);
 const home=c.home;c.home=()=>{mode=null;home();};
 const resume=$('resume').onclick;
 $('resume').onclick=()=>{activate(mode);resume();};
 const launch=$('launch-run').onclick;
 $('launch-run').onclick=()=>{
  const target=c.selection.replay?'campaign':mode||'campaign';
  activate(target);$('mode-'+target).checked=true;launch();
 };
 $('selection-back').onclick=()=>{
  $('character-menu').hidden=true;
  if(c.selection.replay)$('practice').click();
  else{$('menu').hidden=false;document.body.dataset.front='title';c.sync();}
 };
 document.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&mode&&!$('menu').hidden){e.preventDefault();e.stopImmediatePropagation();open(null);}
 },true);
 campaignReady059.then(()=>{
  const fit=$('display-fit');
  fit.innerHTML='<option value="stretch">宽屏拉伸</option><option value="original">原比例</option>';
  fit.value=c.profile.settings.sceneDisplayMode==='original'?'original':'stretch';
  document.body.dataset.display=fit.value;
  const settings=document.querySelector('.settings');
  if(/Android/i.test(navigator.userAgent)){
   settings.insertAdjacentHTML('afterend','<p>触屏操作　左侧方向键移动和瞄准，右侧 A 跳跃、B 射击。</p>');
  }else{
   settings.insertAdjacentHTML('beforeend','<label>手柄设置 <select id="pad109"><option value="0">A 跳跃 · B 射击</option><option value="1">A 射击 · B 跳跃</option></select></label>');
   const padSelect=$('pad109');padSelect.value=c.profile.settings.swapPad109?'1':'0';
   padSelect.onchange=()=>{c.profile.settings.swapPad109=padSelect.value==='1';c.persist(false);};
  }
  c.sync();
 });
 c.sync();
})();
