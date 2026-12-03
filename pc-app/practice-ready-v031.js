/* Practice waits for requested HD presentation instead of silently entering
 * compatibility mode. This controller never changes native game state. */
(function(){
 const panel=document.createElement('div');panel.id='practice-ready';panel.hidden=true;
 panel.innerHTML='<p id="practice-ready-text" role="status" aria-live="polite"></p><div class="practice-ready-actions"><button id="practice-compatible" type="button">不等高清，兼容进入</button><button id="practice-reload" type="button" hidden>重新加载高清</button></div>';
 const grid=document.getElementById('stage-grid');grid.parentElement.insertBefore(panel,grid);
 const text=document.getElementById('practice-ready-text'),fallback=document.getElementById('practice-compatible'),retry=document.getElementById('practice-reload');
 const state=window.practiceReadyState={ticket:0,stage:null,pending:false,mode:null,error:null};let timer;
 function cancel(){state.ticket++;state.stage=null;state.pending=false;state.mode=null;state.error=null;clearTimeout(timer);panel.hidden=true;}
 const previousMenu=menu;
 menu=function(open){if(open)cancel();return previousMenu(open);};
 function valid(ticket){return ticket===state.ticket&&!document.getElementById('stage-menu').hidden;}
 function failure(message){state.pending=false;state.error=message;state.mode='hd-error';retry.hidden=false;text.textContent='高清资源未就绪：'+message+'。尚未进入关卡，可重新加载，或手动兼容进入。';}
 async function launch(stage,ticket){if(!valid(ticket))return;clearTimeout(timer);state.pending=false;state.mode=renderAssetsReady?'hd':'compatible';text.textContent='正在进入第 '+(stage+1)+' 关…';await begin(stage,true);}
 async function request(stage,allowCompatible){
  clearTimeout(timer);const ticket=++state.ticket;state.stage=stage;state.pending=false;state.error=null;panel.hidden=false;retry.hidden=true;
  if(renderAssetsReady||allowCompatible||!showHD&&!materials){await launch(stage,ticket);return;}
  state.pending=true;state.mode='waiting-hd';text.textContent='正在准备第 '+(stage+1)+' 关的高清地图与人物…';panel.scrollIntoView({block:'nearest'});
  if(window.gameBootState.hdError){failure(window.gameBootState.hdError);return;}
  timer=setTimeout(function(){if(valid(ticket)&&state.pending){retry.hidden=false;text.textContent='高清资源仍在准备，可以继续等待、返回，或手动兼容进入。';}},20000);
  try{const ready=await window.hdReady;if(!valid(ticket))return;clearTimeout(timer);if(!ready||!renderAssetsReady){failure(window.gameBootState.hdError||'高清绘图尚未完成');return;}await launch(stage,ticket);}
  catch(error){if(valid(ticket)){clearTimeout(timer);failure(error.message||String(error));}}
 }
 const labels=[];
 function updateLabels(){for(const label of labels){label.textContent=renderAssetsReady?'高清已就绪':window.gameBootState.hdError?'高清加载失败':'高清准备中';label.dataset.ready=renderAssetsReady?'true':'false';}}
 Array.from(grid.querySelectorAll('.mission')).forEach(function(button,stage){const label=document.createElement('small');label.className='practice-quality';button.querySelector('.caption').appendChild(label);labels.push(label);button.onclick=function(){handle(request(stage,false));};});
 updateLabels();Promise.resolve(window.hdReady).then(updateLabels,updateLabels);
 fallback.onclick=function(){if(state.stage!==null)handle(request(state.stage,true));};
 retry.onclick=function(){location.reload();};
})();
