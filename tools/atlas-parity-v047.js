/* Read-only snapshot before the world renderer installs later state artwork. */
(function(){
 const original=UnifiedStageOneRenderer.prototype.init;
 UnifiedStageOneRenderer.prototype.init=async function(...args){
  await original.apply(this,args);
  const fields=['patterns','recipes','samples','stageAtlases','stageOneUpdated','fixedGunSlots','fixedGunIds','semanticTiles','slotRecipes','categoryPalette','metalSlots','metalHashes','metalTileSlots'];
  const seen=new Map(),nodes=[],canvases=[],pending=[];
  const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  function encode(v){
   if(v===undefined)return {$undefined:1};if(v===null||typeof v!=='object')return v;
   if(seen.has(v))return {$ref:seen.get(v)};
   const id=nodes.length;seen.set(v,id);nodes.push(null);let node;
   if(v instanceof HTMLCanvasElement){
    node={type:'canvas',width:v.width,height:v.height};canvases.push(node);
    pending.push(digest(v.getContext('2d').getImageData(0,0,v.width,v.height).data).then(hash=>node.rgbaSHA256=hash));
   }else if(v instanceof Map)node={type:'map',items:[...v].map(([k,a])=>[encode(k),encode(a)])};
   else if(v instanceof Set)node={type:'set',items:[...v].map(encode)};
   else if(ArrayBuffer.isView(v))node={type:v.constructor.name,items:Array.from(v)};
   else if(Array.isArray(v))node={type:'array',items:v.map(encode)};
   else node={type:'object',items:Object.entries(v).map(([k,a])=>[k,encode(a)])};
   nodes[id]=node;return {$ref:id};
  }
  const root=encode(Object.fromEntries(fields.map(k=>[k,this[k]])));
  await Promise.all(pending);
  window.atlasParity047={fields,nodes:nodes.length,canvases,graphSHA256:await digest(new TextEncoder().encode(JSON.stringify({root,nodes}))),prepared:this.preparedAtlas??null};
 };
})();
