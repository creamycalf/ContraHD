/* Bounded image decoding and per-boot equivalent metadata reuse. No persistent
 * cache, resolution reduction, ROM mutation or gameplay scheduling changes. */
(function(){
 const fetchSource=window.fetch,requests=new Map(),images=new Map(),queue=[];
 let active=0;
 const stats=window.fastAssetsStats={imageRequests:0,imageReuse:0,maxActive:0,jsonReuse:0,reads:0,failures:0};
 function drain(){while(active<6&&queue.length){const job=queue.shift();active++;stats.maxActive=Math.max(stats.maxActive,active);job().finally(()=>{active--;drain();});}}
 function image(src){
  const url=new URL(src,location.href).href;let promise=images.get(url);
  if(promise){
   if(promise.then){stats.imageReuse++;return promise;}
   const decoded=promise.deref();
   if(decoded){stats.imageReuse++;return Promise.resolve(decoded);}
  }
  stats.imageRequests++;
  promise=new Promise((resolve,reject)=>{
   queue.push(async()=>{try{const im=new Image();im.src=url;await im.decode();resolve(im);}catch(e){stats.failures++;images.delete(url);reject(e);}});drain();
  });images.set(url,promise);
  // Share in-flight work. Once decoded, the renderer owns the live images.
  promise.then(im=>{
   if(images.get(url)!==promise)return;
   if(typeof WeakRef==='function')images.set(url,new WeakRef(im));
   else if(url.includes('/v048-runtime/canvas-'))images.delete(url);
  },()=>{});
  return promise;
 }
 window.fetch=function(input,options){
  const valid=(typeof input==='string'||input instanceof URL)&&(!options||!options.method||options.method.toUpperCase()==='GET')&&!options?.signal;
  if(!valid)return fetchSource.call(this,input,options);
  const url=new URL(input,location.href);
  if(url.origin!==location.origin||!/^\/art\/.*\.(json|bin)$/.test(url.pathname)||url.search)return fetchSource.call(this,input,options);
  const key=url.href;let entry=requests.get(key);
  if(entry){stats.jsonReuse++;return entry.then(r=>r.clone());}
  stats.reads++;entry=fetchSource.call(this,input,options).then(r=>{if(!r.ok){requests.delete(key);return r;}return r;},e=>{requests.delete(key);throw e;});requests.set(key,entry);
  // Clone every response. Consumers retain independent body ownership and can
  // mutate their parsed records without sharing application state.
  return entry.then(r=>r.clone());
 };
 window.FastAssets047={image,stats};
})();
