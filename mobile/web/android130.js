// Start audio inside the touch gesture, before asynchronous level loading.
(()=>{
 function wake(){
  if(!audio.context)audio.init().then(()=>music048.update());
  else if(audio.context.state!=='running')audio.context.resume().catch(()=>{});
 }
 for(const event of ['pointerdown','touchend','keydown'])document.addEventListener(event,wake,{capture:true,passive:true});
 const settings=document.querySelector('#settings-menu .settings');
 const label=document.createElement('label');
 label.innerHTML='背景精度 <select id="quality130"><option value="540">流畅</option><option value="720">均衡</option><option value="960">精细</option></select>';
 settings.append(label);
 const q=$('quality130');
 q.value=localStorage.getItem(q.id)||'540';
 q.onchange=()=>{window.mobileHeight130=Number(q.value)||540;localStorage.setItem(q.id,q.value)};
 window.mobileHeight130=Number(q.value)||540;
})();
