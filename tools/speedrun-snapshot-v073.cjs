// Planner-only native snapshots. Typed numeric buffers avoid converting every
// framebuffer pixel into boxed JS numbers for every search branch.
function props(obj){const out={},keys=obj.constructor.JSON_PROPERTIES||Object.keys(obj.toJSON());for(const k of keys){const v=obj[k];out[k]=ArrayBuffer.isView(v)?v.slice():Array.isArray(v)&&v.every(x=>typeof x==='number')?Float64Array.from(v):structuredClone(v);}return out;}
module.exports=function snapshot(n){const p=props(n.ppu);p.nameTable=n.ppu.nameTable.map(props);p.ptTile=n.ppu.ptTile.map(props);return {cpu:props(n.cpu),ppu:p,mmap:structuredClone(n.mmap.toJSON()),papu:structuredClone(n.papu.toJSON()),controllers:{1:structuredClone(n.controllers[1].toJSON()),2:structuredClone(n.controllers[2].toJSON())}};};
