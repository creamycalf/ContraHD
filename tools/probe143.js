(()=>{
 const gl=renderer.gl,data=window.events143=[],ids=new WeakMap();let next=1;
 const id=o=>{if(!o)return 0;if(!ids.has(o))ids.set(o,next++);return ids.get(o)};
 for(const name of ['texImage2D','texSubImage2D']){
  const orig=gl[name];
  gl[name]=function(...a){
   const sub=name==='texSubImage2D',src=a[a.length-1],w=src?.width||a[sub?4:3],h=src?.height||a[sub?5:4];
   const start=performance.now(),out=orig.apply(this,a),ms=performance.now()-start;
   if(w*h>=500000||ms>=5)data.push([level+1,frame,name,w,h,id(src),+ms.toFixed(2),new Error().stack.split('\n')[2].trim().slice(0,110)]);
   return out
  }
 }
 const original=paint;
 window.draws143=[];
 paint=function(){
  const t=performance.now();const v=original.apply(this,arguments),ms=performance.now()-t;
  const o=renderer.wholeStats?.origin;
  draws143.push([level+1,frame,o?.x,o?.y,+ms.toFixed(2),nes.cpu.mem[0x2c],id(renderer.worldStages[level]?.image),performance.now()]);
  return v
 };
})()