/* Reports critical script errors before the game entry point exists. */
(function(){
 function critical(event){
  var target=event.target;
  if(target&&target.tagName==='IMG')return;
  if(window.gameBootState&&window.gameBootState.coreReady)return;
  var text='启动失败：'+(event.message||(target&&target.src?'无法读取 '+target.src.split('/').pop():'游戏程序未加载'));
  var status=document.getElementById('mobile-start-status');if(status)status.textContent=text;
  var reload=document.getElementById('mobile-reload');if(reload)reload.hidden=false;
 }
 window.addEventListener('error',critical,true);
 window.addEventListener('unhandledrejection',function(event){if(!window.gameBootState||!window.gameBootState.coreReady)critical({message:String(event.reason&&event.reason.message||event.reason)});});
})();
