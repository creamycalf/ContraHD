/* Equivalent compact metadata only; image, ROM and game state are untouched. */
(function(){
 const paths={"/art/v011-campaign/reference/background-pages.json":"/art/v046-runtime/00-background-pages.json","/art/v011-campaign/reference/animated-tile-pages.json":"/art/v046-runtime/01-animated-tile-pages.json","/art/v011-campaign/reference/background-records.json":"/art/v046-runtime/02-background-records.json","/art/v011-campaign/reference/animated-tile-records.json":"/art/v046-runtime/05-animated-tile-records.json","/art/v018-worlds/reference/base-patches.json":"/art/v046-runtime/04-base-patches.json"},fetchOriginal=window.fetch;window.fastResourceStats={mapped:0,originalFallback:0};
 window.fetch=function(input,options){
  if((typeof input==='string'||input instanceof URL)&&(!options||!options.method||options.method.toUpperCase()==='GET')){
   const u=new URL(input,location.href),replacement=u.origin===location.origin&&paths[u.pathname];
   if(replacement){fastResourceStats.mapped++;return fetchOriginal.call(this,replacement+u.search,options).catch(()=>{fastResourceStats.originalFallback++;return fetchOriginal.call(this,input,options);});}
  }
  return fetchOriginal.call(this,input,options);
 };
})();
