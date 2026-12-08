/* Shared world-space masks. No gameplay writes during rendering. */
window.CONTRA_WORLD_CONTINUITY_DEFAULT=true;
window.buildWideEnvironment083=(renderer,s,origin,left,width,meta)=>{
 const n=width*240,env=new Uint8Array(n*4),solid=new Uint8Array(n),water=new Uint8Array(n);
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){
  const i=y*width+x,o=i*4,wx=Math.floor(left+x),nativeX=wx-origin.x,code=renderer.wideWorld.terrain(s.stage-1,wx,y)??0;
  solid[i]=y<24||code===1||code===3||meta[o+2]>=3?1:0;water[i]=!solid[i]&&meta[o+2]===1?1:0;
 }
 const distance=seed=>{const d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=seed[i]?0:16;for(let y=0;y<240;y++)for(let x=0;x<width;x++){const i=y*width+x;d[i]=Math.min(d[i],x?d[i-1]+1:16,y?d[i-width]+1:16);}for(let y=239;y>=0;y--)for(let x=width-1;x>=0;x--){const i=y*width+x;d[i]=Math.min(d[i],x<width-1?d[i+1]+1:16,y<239?d[i+width]+1:16);}return d;};
 const near=distance(solid),outside=Uint8Array.from(water,v=>v?0:1),inside=distance(outside);
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){
  const i=y*width+x,o=i*4,nativeX=Math.floor(left+x-origin.x);
  if(nativeX>=0&&nativeX<256){env.set(renderer.environmentData.subarray((y*256+nativeX)*4,(y*256+nativeX)*4+4),o);continue;}
  if(water[i])env[o]=Math.round(Math.max(0,Math.min(inside[i]-1,near[i]-2,7))/7*255);
  env[o+3]=Math.round(near[i]/16*255);
 }
 for(let y=0;y<240;y++)for(let x=0;x<width;x++){const o=(y*width+x)*4;if(!env[o]||left+x>=origin.x&&left+x<origin.x+256)continue;let down=16;for(let k=1;k<16&&y+k<240;k++)if(!env[((y+k)*width+x)*4]){down=k;break;}env[o+1]=Math.round(Math.max(0,(12-down)/12)*env[o]);}
 return env;
};
