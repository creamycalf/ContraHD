/* Percentage means completed preparation work, not a simulated countdown. */
window.boot059={files:new Map(),done:new Set(),phases:new Set(),percent:0,failed:false};
(()=>{
 const state=boot059;
 const style=document.createElement('style');
 style.textContent='body[data-front="loading"] #menu,body.wait142 #menu{visibility:hidden!important}#boot-screen:not([hidden]){z-index:9999!important}#failure-menu{background:#05090e!important;z-index:100!important}';
 document.head.append(style);
 document.body.classList.add('wait142');
 function render(){
  const total=[...state.files.values()].reduce((a,b)=>a+b,0),loaded=[...state.done].reduce((a,p)=>a+(state.files.get(p)||0),0);
  const network=total?Math.min(1,loaded/total):0;
  let value=total?Math.floor(network*80+state.phases.size*4):state.phases.size*20;
  if(state.complete)value=100;else value=Math.min(99,value);
  state.percent=Math.max(state.percent,value);
  const bar=document.getElementById('boot-progress'),label=document.getElementById('boot-percent');if(bar){bar.value=state.percent;bar.setAttribute('aria-valuenow',state.percent);}if(label)label.textContent=state.percent+'%';
  const text=document.getElementById('boot-detail');if(text)text.textContent=state.failed?'部分高清资源未准备好，请重新加载。':state.percent<80?'读取游戏与高清资源…':state.percent<100?'合成高清画面与界面…':'准备完成';
 }
 const record=e=>{if(state.complete)return;try{state.done.add(new URL(e.name).pathname);}catch{}};
 new PerformanceObserver(list=>{if(!state.complete){list.getEntries().forEach(record);render()}}).observe({type:'resource',buffered:true});
 fetch('../art/v063-ui/boot-plan.json').then(r=>r.json()).then(d=>{for(const f of d.files)state.files.set(f.path,f.bytes);performance.getEntriesByType('resource').forEach(record);render();}).catch(()=>render());
 state.phase=name=>{state.phases.add(name);render();};
 state.finish=()=>{state.complete=true;render();document.body.classList.remove('wait142');document.getElementById('boot-screen').hidden=true;};
 document.addEventListener('DOMContentLoaded',render);
})();
