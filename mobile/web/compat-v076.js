/* Platform APIs used by the app; clones preserve typed native state arrays. */
(()=>{
 if(!window.structuredClone)window.structuredClone=function clone(v){if(v===null||typeof v!=='object')return v;if(ArrayBuffer.isView(v))return new v.constructor(v);if(v instanceof ArrayBuffer)return v.slice(0);if(v instanceof Date)return new Date(v);if(v instanceof Map)return new Map([...v].map(([k,x])=>[clone(k),clone(x)]));if(v instanceof Set)return new Set([...v].map(clone));if(Array.isArray(v))return v.map(clone);const out={};for(const k of Object.keys(v))out[k]=clone(v[k]);return out;};
 if(!window.queueMicrotask)window.queueMicrotask=fn=>Promise.resolve().then(fn);
 if(!Object.fromEntries)Object.fromEntries=entries=>{const out={};for(const [k,v]of entries)out[k]=v;return out;};
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i];},configurable:true});
 if(!String.prototype.replaceAll)Object.defineProperty(String.prototype,'replaceAll',{value:function(from,to){return this.split(from).join(to);},configurable:true});
})();
