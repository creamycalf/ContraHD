/* Intentionally ES5: report load/parse failures even on an old system WebView. */
(function () {
  var boot = window.mobileBoot = { ready: false, failed: false, loaded: 0 };
  var list = window.mobileScripts || [];
  function status(text) {
    var node = document.getElementById('loading');
    if (node) { node.textContent = text; node.setAttribute('role', 'status'); }
    var top = document.getElementById('mobile-start-status');
    if (top) top.textContent = text;
  }
  function buttons(disabled) {
    var nodes = document.querySelectorAll('.menu-actions button,.mission');
    for (var i = 0; i < nodes.length; i++) nodes[i].disabled = disabled;
  }
  boot.fail = function (message) {
    if (boot.failed) return;
    boot.failed = true; buttons(true);
    status('启动失败：' + message + '。请点“重新加载”；若仍失败，请把这行提示发给我。');
    document.getElementById('mobile-reload').hidden = false;
  };
  window.addEventListener('error', function (event) {
    if (event.target && event.target.tagName === 'IMG') return;
    if (boot.ready) return;
    var src = event.filename || (event.target && event.target.src) || '';
    boot.fail((event.message || '无法读取程序') + (src ? ' [' + src.split('/').pop() + ']' : ''));
  }, true);
  window.addEventListener('unhandledrejection', function (event) {
    if (!boot.ready) boot.fail(String(event.reason && event.reason.message || event.reason || '资源准备失败'));
  });
  document.getElementById('mobile-reload').onclick = function () { location.reload(); };
  buttons(true);
  var lastProgress=Date.now();
  boot.heartbeat=function(text){lastProgress=Date.now();if(!boot.ready&&!boot.failed)status('正在准备高清资源：'+text);};
  var watchdog=setInterval(function(){if(boot.ready||boot.failed){clearInterval(watchdog);return;}if(Date.now()-lastProgress>45000)boot.fail('加载超时：'+(window.mobileAssetStatus||('程序 '+(boot.loaded+1)+' / '+list.length)));},1000);
  function next() {
    if (boot.failed) return;
    if (boot.loaded === list.length) {
      status('正在准备八关高清资源，首次打开请稍候…');
      if (!window.pcReady) { boot.fail('游戏程序未启动'); return; }
      window.pcReady.then(function () {
        if (boot.failed) return;
        boot.ready = true; buttons(false);
        if (window.refreshBootUI) window.refreshBootUI();
        var state=window.gameBootState||{};
        status(state.hdError?'高清资源未就绪：'+state.hdError+'。可兼容启动（原版画面），或重新加载。':state.hdReady?'高清已就绪 · 点击开始战役 · 99 条生命':'游戏已就绪，高清资源准备中；可先兼容启动（原版画面）。');
      }, function (error) { boot.fail(error.message || String(error)); });
      return;
    }
    status('正在载入游戏程序 ' + (boot.loaded + 1) + ' / ' + list.length + '…');
    var script = document.createElement('script'); script.src = list[boot.loaded];
    script.onload = function () { boot.loaded++; lastProgress=Date.now(); buttons(true); next(); };
    script.onerror = function () { boot.fail('无法读取 ' + script.src.split('/').pop()); };
    document.body.appendChild(script);
  }
  next();
})();
