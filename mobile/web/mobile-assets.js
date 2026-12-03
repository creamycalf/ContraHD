/* Bounded WebView loading, decoded-image compatibility, and visible progress.
 * Installed before the game scripts. It never reads or changes game RAM. */
(function(){
 var active=0,completed=0,nativeFetch=window.fetch,nativeImage=window.Image;
 function progress(name){window.mobileAssetStatus=name+'（已完成 '+completed+'，处理中 '+active+'）';if(window.mobileBoot&&window.mobileBoot.heartbeat)window.mobileBoot.heartbeat(window.mobileAssetStatus);}
 window.fetch=function(input,options){var name=String(input),timer;active++;progress(name);return new Promise(function(resolve,reject){timer=setTimeout(function(){reject(Error('资源读取超时：'+name));},20000);nativeFetch.call(window,input,options).then(function(response){clearTimeout(timer);if(!response.ok){reject(Error('资源读取失败 '+response.status+'：'+name));return;}completed++;active--;progress(name);resolve(response);},function(error){clearTimeout(timer);active--;reject(Error('资源读取失败：'+name+'，'+error.message));});});};
 // Several OEM WebViews expose decode() but fail to settle it. load/error is
 // sufficient for synchronous Canvas use and has an explicit timeout.
 HTMLImageElement.prototype.decode=function(){var image=this;return new Promise(function(resolve,reject){var timer;function end(error){clearTimeout(timer);image.removeEventListener('load',loaded);image.removeEventListener('error',failed);error?reject(error):resolve();}function loaded(){end();}function failed(){end(Error('图片读取失败：'+image.src));}if(image.complete){image.naturalWidth?resolve():failed();return;}image.addEventListener('load',loaded);image.addEventListener('error',failed);timer=setTimeout(function(){end(Error('图片读取超时：'+image.src));},20000);});};
})();
