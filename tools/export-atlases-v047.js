/* Build-time artifact export from the unchanged v046 material initializer. */
(function(){
 const original=UnifiedStageOneRenderer.prototype.init;
 UnifiedStageOneRenderer.prototype.init=async function(...args){
  await original.apply(this,args);
  const fields=['patterns','recipes','samples','atlas','stageAtlases','stageOneUpdated','continuousArt','fixedGunSlots','fixedGunIds','semanticTiles','slotRecipes','categoryPalette','metalSlots','metalHashes','metalTileSlots'];
  const nodes=[],seen=new Map(),images=[],pending=[];
  function encode(v){
   if(v===undefined)return {$undefined:1};if(v===null||typeof v!=='object')return v;
   if(seen.has(v))return {$ref:seen.get(v)};
   const id=nodes.length;seen.set(v,id);nodes.push(null);let node;
   if(v instanceof HTMLCanvasElement){
    const name='canvas-'+images.length+'.png',data=v.toDataURL('image/png');images.push({name,width:v.width,height:v.height});node={type:'canvas',name,width:v.width,height:v.height};
    pending.push(fetch('/export-v047/'+name,{method:'POST',body:data}).then(r=>{if(!r.ok)throw Error('Export failed '+name)}));
   }else if(v instanceof HTMLImageElement)node={type:'image',url:new URL(v.src).pathname};
   else if(v instanceof Map)node={type:'map',items:[...v].map(([k,a])=>[encode(k),encode(a)])};
   else if(v instanceof Set)node={type:'set',items:[...v].map(encode)};
   else if(ArrayBuffer.isView(v))node={type:v.constructor.name,items:Array.from(v)};
   else if(Array.isArray(v))node={type:'array',items:v.map(encode)};
   else node={type:'object',items:Object.entries(v).map(([k,a])=>[k,encode(a)])};
   nodes[id]=node;return {$ref:id};
  }
  const root=encode(Object.fromEntries(fields.map(k=>[k,this[k]])));
  await Promise.all(pending);const graph={format:1,source:'unchanged v046 UnifiedStageOneRenderer.init',fields,root,nodes,images};
  const res=await fetch('/export-v047/atlas-state.json',{method:'POST',body:JSON.stringify(graph)});if(!res.ok)throw Error('Graph export failed');
  window.atlasExport047={nodes:nodes.length,canvases:images.length};
 };
})();
