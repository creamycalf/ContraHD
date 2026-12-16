/* Copy native JSON snapshots without structuredClone's per-number overhead.
 * Primitive arrays stay ordinary arrays; the existing save format is unchanged. */
window.copyNativeSnapshot106=function(value,seen=new WeakMap()){
 if(value===null||typeof value!=='object')return value;
 if(seen.has(value))return seen.get(value);
 if(Array.isArray(value)){
  const result=value.slice();seen.set(value,result);
  for(let i=0;i<result.length;i++)if(result[i]!==null&&typeof result[i]==='object')result[i]=copyNativeSnapshot106(result[i],seen);
  return result;
 }
 if(ArrayBuffer.isView(value)||value instanceof ArrayBuffer||value instanceof Date){const result=structuredClone(value);seen.set(value,result);return result;}
 if(Object.getPrototypeOf(value)!==Object.prototype&&Object.getPrototypeOf(value)!==null){const result=structuredClone(value);seen.set(value,result);return result;}
 const result=Object.create(Object.getPrototypeOf(value));seen.set(value,result);
 for(const key of Object.keys(value))result[key]=copyNativeSnapshot106(value[key],seen);
 return result;
};
