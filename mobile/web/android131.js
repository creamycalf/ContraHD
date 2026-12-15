(()=>{
 const group=$('touch-options'),root=$('mobile-controls');
 group.insertAdjacentHTML('afterbegin','<label>左右顺序<select id="order131"><option value="ba">B 射击 · A 跳跃</option><option value="ab">A 跳跃 · B 射击</option></select></label><label>A 键高度<input type="range" id="rise131" min="-50" max="50" value="0" step="5"></label><label>按键离底<input id="bottom131" type="range" min="3" max="32" value="9"></label><button id="sample131">试听音乐</button>');
 function position(){
  const h=Number($('rise131').value);
  root.querySelector('.touch-actions').style.flexDirection=$('order131').value==='ba'?'row':'row-reverse';
  root.querySelector('.touch-actions').style.bottom='max('+Number($('bottom131').value)+'vh,env(safe-area-inset-bottom))';
  for(const b of root.querySelectorAll('.touch-action'))
   b.style.marginBottom='calc(var(--d) * '+Math.max(0,(b.dataset.action==='jump'?h:-h)/100)+')';
 }
 const defaults={order131:'ba',rise131:'0',bottom131:'9'};
 for(const id in defaults){
  const e=$(id);e.value=localStorage.getItem(id)||defaults[id];
  e.oninput=()=>{releaseKeys();localStorage.setItem(id,e.value);position()};
 }
 $('reset129').addEventListener('click',()=>{for(const id in defaults){$(id).value=defaults[id];$(id).oninput()}});
 position();
 const q=$('quality130');
 q.insertAdjacentHTML('afterbegin','<option value="420">省电</option>');
 if(!localStorage.getItem('quality131'))q.value='420';
 q.addEventListener('change',()=>localStorage.setItem('quality131','1'));
 window.mobileHeight130=+q.value;
 const bridge=window.Sound131;
 const test=$('sample131');
 test.onclick=async()=>{
  if(!audio.volume){test.textContent='请调高游戏音量';return}
  if(bridge){
   bridge.play('title',0,-1,audio.volume);
   setTimeout(()=>test.textContent=bridge.status()+' · 再试听',600);
  }else{
   await audio.init();const src=audio.context.createBufferSource();
   src.buffer=(await music048.get('title')).buffer;src.connect(audio.gain);src.start();
  }
 };
 if(!bridge)return;
 // Use the native game sound output even when Web Audio is suspended.
 const music=music048;
 let pcm=new Int16Array(4096),n=0,token=null;
 audio.init=async()=>{audio.enabled=true;audio.backend='android'};
 audio.clear=()=>{n=0};
 audio.sample=(l,r)=>{
  if(!audio.enabled)return;
  const gain=music.stats.playing?(nes.cpu.mem[0x10a]||nes.cpu.mem[0x10b]?0.72:0.24):1;
  pcm[n++]=Math.max(-32768,Math.min(32767,(l+r)*16383*audio.volume*gain));
  if(n===pcm.length)audio.flush();
 };
 audio.flush=()=>{
  if(!n)return;
  bridge.samples(btoa(String.fromCharCode(...new Uint8Array(pcm.buffer,0,n*2))),48000);n=0;
 };
 music.get=async function(key){
  const bank=typeof key==='number'?this.buffers:this.cueBuffers;
  if(!bank.has(key)){
   const d=await this.manifest();
   bank.set(key,{track:typeof key==='number'?d.tracks[key]:d.cues[key]});
  }
  return bank.get(key);
 };
 music.stop=function(){
  if(token!==null)bridge.stop();
  token=null;this.playingKey=null;this.stats.playing=false;
 };
 music.play=function(key,{track},cursor,id){
  if(token===id||this.finished===id)return;
  const loop=track.loop!==false,end=track.loopEnd,start=track.loopStart||0;
  if(!loop&&cursor>=end){this.stop();this.finished=id;return}
  if(loop&&cursor>=end)cursor=start+(cursor-start)%(end-start);
  token=id;this.playingKey=key;this.stats.playing=true;this.stats.track=key;
  bridge.play(track.file.split('/').pop().slice(0,-4),Math.round(cursor*1000),loop?Math.round(start*1000):-1,audio.volume*(key==='title'?.48:.70));
 };
 music.title=function(){
  const key=this.mode==='original'?'title-original':'title';
  if(this.titleToken!==key){this.titleToken=key;this.finished=null}
  if(!this.cueBuffers.has(key)){this.request(key);return}
  this.play(key,this.cueBuffers.get(key),0,'menu:'+key);
 };
 $('settings-back').addEventListener('click',()=>{if(!music.stats.playing)bridge.stop()});
})();
