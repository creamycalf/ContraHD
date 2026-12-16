/* Aspect framing only. Native simulation and world projection remain unchanged. */
(()=>{
 const frameElement=document.querySelector('.stage-frame'),choices=['auto','16:9','16:10'];
 let requested='auto',settingsReady=false;
 const valid=value=>choices.includes(value)?value:'auto';
 function fit(){
  const parent=frameElement.parentElement,width=parent.clientWidth,height=parent.clientHeight;
  if(!width||!height)return;
  const wide=['wide','stretch'].includes(document.body.dataset.display);
  const resolved=requested==='auto'?'device':requested;
  const ratio=resolved==='device'?width/height:resolved==='16:9'?16/9:16/10;
  const fittedWidth=wide?Math.min(width,height*ratio):width,fittedHeight=wide?fittedWidth/ratio:height;
  const changed=Math.abs(frameElement.getBoundingClientRect().width-fittedWidth)>.02||Math.abs(frameElement.getBoundingClientRect().height-fittedHeight)>.02;
  frameElement.style.width=fittedWidth+'px';frameElement.style.setProperty('height',fittedHeight+'px','important');
  frameElement.style.flex='none';
  document.body.dataset.widescreenAspect=resolved;
  window.widescreenLayoutAudit={requested,resolved,ratio,wide,viewport:{width,height},frame:{width:fittedWidth,height:fittedHeight},nativeScaleUniform:true};
  if(changed&&typeof paint==='function'&&nes)paint();
 }
 window.setWidescreenAspect=(value,persist=true)=>{
  requested=valid(value);const select=document.getElementById('widescreen-aspect');if(select)select.value=requested;
  if(settingsReady){campaign059.profile.settings.widescreenAspect=requested;if(persist)campaign059.persist(false);}
  fit();
 };
 campaignReady059.then(()=>{
  settingsReady=true;requested=valid(campaign059.profile.settings.widescreenAspect);
  const label=document.createElement('label');label.append(document.createTextNode('宽屏比例 '));
  const select=document.createElement('select');select.id='widescreen-aspect';select.setAttribute('aria-label','宽屏比例');
  select.innerHTML='<option value="auto">自动适配设备比例</option><option value="16:9">16:9</option><option value="16:10">16:10</option>';
  select.value=requested;select.onchange=()=>setWidescreenAspect(select.value);label.append(select);
  document.querySelector('#settings-menu .settings').append(label);fit();
 });
 new MutationObserver(fit).observe(document.body,{attributes:true,attributeFilter:['data-display']});
 new ResizeObserver(fit).observe(frameElement.parentElement);
 window.addEventListener('resize',fit);window.addEventListener('fullscreenchange',fit);fit();
})();
