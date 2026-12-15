(()=>{
 const root=$('mobile-controls'),settings=document.querySelector('#settings-menu .settings');
 $('menu-button').textContent='暂停';
 $('mobile-cheat').hidden=true;
 const nativeBack=window.mobileBack;
 window.mobileBack=()=>{
  if(document.body.dataset.front==='pause'){$('pause-resume').click();return true}
  if(!$('back109').hidden&&document.body.dataset.front==='title'){$('back109').click();return true}
  return nativeBack();
 };
 window.mobilePause=()=>{
  releaseKeys();
  if(document.body.dataset.front==='game'&&started&&!booting&&!paused)$('menu-button').click();
  if(campaign059.ready)campaign059.persist(true);
  audio.context?.suspend()?.catch(()=>{});
  mobileTouch076.sync();
 };
 const group=document.createElement('div');
 group.id='touch-options';
 group.innerHTML='<label>虚拟按键<select id="layout129"><option value="right">右手操作</option><option value="left">左手操作</option><option value="off">隐藏按键</option></select></label><label>按键大小<select id="size129"><option value="0.85">小</option><option value="1" selected>标准</option><option value="1.18">大</option></select></label><label>按键透明度<input id="fade129" type="range" min="0" max="75" step="5" value="25"></label><button id="reset129">恢复按键默认值</button>';
 settings.after(group);
 function apply(){
  root.dataset.layout=$('layout129').value;
  root.style.setProperty('--size',$('size129').value);
  root.style.opacity=1-$('fade129').value/100;
 }
 for(const e of group.querySelectorAll('input,select')){
  const value=localStorage.getItem(e.id);
  if(value!==null)e.value=value;
  e.oninput=()=>{releaseKeys();localStorage.setItem(e.id,e.value);apply()};
 }
 $('reset129').onclick=()=>{for(const [id,v] of [['layout129','right'],['size129','1'],['fade129','25']]){$(id).value=v;$(id).oninput()}};
 apply();
})();

campaignReady059.then(()=>{
 for(const [id,title] of [['life116','30 条命'],['spread116','默认散弹枪']]){
  const label=$(id)?.closest('label');
  if(label?.firstChild.nodeType===3)label.firstChild.textContent=title;
 }
});
document.querySelector('#notice125 a')?.removeAttribute('target');
