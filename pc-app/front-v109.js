(()=>{
 const c=campaign059, actions=document.querySelector('#menu .menu-actions');
 const css=document.createElement('style');
 css.textContent='#menu [hidden],#character-menu .mode-grid,.settings label:has(input[type=checkbox]),.settings label:has(#widescreen-aspect){display:none!important}#character-menu canvas{height:min(39vh,380px);width:min(29.25vh,26vw,285px);object-fit:contain;margin-bottom:12px}#character-menu .character-choice{overflow:hidden}';
 document.head.append(css);
 actions.insertAdjacentHTML('afterbegin','<button class="primary" id="story109">剧情模式</button><button id="challenge109">闯关模式</button>');
 actions.append($('open-settings'),$('resume'),$('practice'),$('new-game'));
 $('open-settings').after(Object.assign(document.createElement('button'),{id:'back109',textContent:'返回'}));
 document.querySelector('#menu .menu-bottom .small')?.remove();
 const note125=document.createElement('div');
 note125.id='notice125';
 note125.innerHTML='个人爱好，非商用。原版归 Konami 所有。<br>项目反馈　<a target="_blank" rel="noopener noreferrer" href="https://github.com/creamycalf/ContraHD/issues">github.com/creamycalf/ContraHD/issues</a>';
 document.querySelector('#menu .menu-content').append(note125);
 css.textContent+='@media(max-height:620px){#menu .menu-actions button{padding:6px 22px;font-size:18px}#menu #campaign-status{margin:5px auto}}#notice125{margin-top:clamp(4px,1vh,12px);font:clamp(11px,1.45vh,15px)/1.5 system-ui;color:#ced8dc;text-shadow:0 1px 3px #000}#notice125 a{color:#ecc38a;text-decoration:underline;text-underline-offset:3px}#notice125 a:hover{color:white}';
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
  note125.hidden=!!mode;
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
  fit.innerHTML='<option value="wide">等比宽屏</option><option value="stretch">宽屏拉伸</option><option value="original">原比例</option>';
  fit.value=c.profile.settings.sceneDisplayMode==='original'?'original':c.profile.settings.fit133==='stretch'?'stretch':'wide';
  fit.addEventListener('change',()=>{c.profile.settings.fit133=fit.value},true);
  document.body.dataset.display=fit.value;
  const settings=document.querySelector('.settings');
  for(const [id,title] of [['life116','30 条命'],['spread116','默认散弹枪']]){
   settings.insertAdjacentHTML('beforeend',`<label>金手指 · ${title} <select id="${id}"><option value="0">关</option><option value="1">开</option></select></label>`);
   const field=$(id);field.value=c.profile.settings[id]?'1':'0';
   field.onchange=()=>{c.profile.settings[id]=field.value==='1';c.persist(false)};
  }
  settings.insertAdjacentHTML('afterend','<small style="display:block;margin:0 0 12px;color:#b5c9ca">金手指仅限剧情新开局。散弹枪在开局和复活时配备。</small>');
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

 // Constrain only this overlay's crown rotation and snow sprites. The river,
 // mist and world masks keep their own coordinates and clocks.
 (()=>{
  const ctx=document.getElementById('fx-claude')?.getContext('2d');
  if(!ctx)return;
  const draw=ctx.drawImage,rotate=ctx.rotate,clear=ctx.clearRect;
  let i=0;
  ctx.clearRect=function(...a){i=0;return clear.apply(this,a)};
  ctx.rotate=function(angle){return rotate.call(this,level===0?angle*1.18:angle)};
  ctx.drawImage=function(image,...a){
   if(level===4&&image.width===16&&image.height===16&&a.length===4){
    const n=i++,t=fxClaude.audit.phase/30,depth= n<140?.35:n<210?.7:1.15;
    const drift=(13+depth*12)*t+Math.sin(n*7+t*.75)*2;
    a[0]=((n*439.31+drift)%1150)-60-a[2]/2;
    if(!n)window.snow116={x:a[0],t};
   }
   return draw.call(this,image,...a);
  };
 })();

// The original renderer owns its own frame. Keep pause/settings above it.
(()=>{
 const label=document.createElement('label');
 label.innerHTML='游戏画面 <select id="graphics122"><option value="hd">高清版</option><option value="native">原版</option></select>';
 document.querySelector('.settings').prepend(label);
 const select=label.querySelector('select'),layer=document.createElement('canvas');
 layer.width=256;layer.height=240;layer.id='native122';layer.hidden=true;
 layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;background:#000;object-fit:contain;z-index:3';
 screen.after(layer);
 const output=layer.getContext('2d'),previous=paint;
 function choose(){
  window.native122=select.value==='native';
  if(!native122)layer.hidden=true;
 }
 campaignReady059.then(()=>{select.value=(campaign059.profile.settings.graphics122??localStorage.getItem('graphics122'))==='native'?'native':'hd';choose()});
 select.onchange=()=>{choose();localStorage.setItem('graphics122',select.value);campaign059.profile.settings.graphics122=select.value;campaign059.persist(false);if(nes&&started&&paused)paint()};
 paint=function(...args){
  if(native122&&nes&&started&&!booting&&gameplayPresentationActive()){
   output.drawImage(raw,0,0);layer.hidden=false;music048.update();return;
  }
  layer.hidden=true;return previous.apply(this,args);
 };
})();
