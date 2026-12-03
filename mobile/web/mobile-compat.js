/* API compatibility only. Game state and original controller rules are unchanged. */
(function () {
 if (!window.globalThis) window.globalThis=window;
 if (!Array.prototype.flat) Array.prototype.flat = function (depth) { var output=[],limit=depth===undefined?1:Number(depth);function add(list,n){for(var i=0;i<list.length;i++){if(!(i in list))continue;if(Array.isArray(list[i])&&n>0)add(list[i],n-1);else output.push(list[i]);}}add(this,limit);return output; };
 if (!Array.prototype.flatMap) Array.prototype.flatMap = function (fn, self) { return Array.prototype.concat.apply([], this.map(fn, self)); };
 if (!HTMLImageElement.prototype.decode) HTMLImageElement.prototype.decode = function () {
  var image=this;return new Promise(function(resolve,reject){if(image.complete){image.naturalWidth?resolve():reject(Error('图片读取失败'));return;}image.addEventListener('load',resolve,{once:true});image.addEventListener('error',function(){reject(Error('图片读取失败'));},{once:true});});
 };
 if (!navigator.getGamepads) navigator.getGamepads=function(){return [];};
})();
