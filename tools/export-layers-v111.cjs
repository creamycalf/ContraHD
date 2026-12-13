const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder})=>{
 const run=s=>win.webContents.executeJavaScript(s),dest=path.resolve(__dirname,'../art/stage1-layered-redraw/canopy-layers/r2');
 try{
 for(let n=0;!await run("window.campaign059?.ready&&renderAssetsReady");n++){if(n>900)throw Error('timeout');await new Promise(r=>setTimeout(r,100))}
 const index=await run(`(async()=>{
   setNewArtTrial(true);
   const a=await renderer.trialScenes.load(1);
   const c=window.plate111=document.createElement('canvas');c.width=3328*4;c.height=960;
   const x=c.getContext('2d'),src=document.createElement('canvas');src.width=a.width;src.height=a.height;
   renderer.trialScenes.copy(a,src.getContext('2d'),[0,0,a.width,a.height],0,0);
   const corrected=registerR6111(src);
   for(let r=0;r<4;r++)x.drawImage(corrected,256,960*r,3328,960,3328*r,0,3328,960);
   const crowns=window.parts111=await layerSource111();
   for(const part of crowns)x.drawImage(part.background,part.box[0],part.box[1]);
   return {scale:4,width:c.width,height:c.height,base:'plate.png',crowns:crowns.map(({id,pivot,box})=>({id,pivot,box,file:'crown-'+id+'.png'})),bands:[]}
 })()`);
 if(index.crowns.length!==37)throw Error('unexpected crown count');
 fs.mkdirSync(path.dirname(dest),{recursive:true});fs.mkdirSync(dest);
 const save=async(f,expression)=>{const data=await run(expression+'.toDataURL()');fs.writeFileSync(path.join(dest,f),Buffer.from(data.split(',')[1],'base64'),{flag:'wx'})};
 await save(index.base,'plate111');
 for(const c of index.crowns)await save(c.file,'parts111['+c.id+'].leaf');
 for(const ids of [[11,12,13,14,15],[16,17,18],[19,20,21],[22,23,24],[25,26,27],[28,29,30],[31,32],[33,34,35,36]]){
  const b=await run(`(()=>{const group=${JSON.stringify(ids)}.map(i=>parts111[i]),l=Math.min(...group.map(c=>c.box[0])),t=Math.min(...group.map(c=>c.box[1]));
  const sheet=window.band111=document.createElement('canvas');sheet.width=Math.max(...group.map(c=>c.box[0]+c.box[2]))-l;sheet.height=Math.max(...group.map(c=>c.box[1]+c.box[3]))-t;
  for(const c of group)sheet.getContext('2d').drawImage(c.leaf,c.box[0]-l,c.box[1]-t);
  return {box:[l,t,sheet.width,sheet.height],attachments:group.map(c=>c.pivot)}
  })()`);
  b.file='band-'+index.bands.length+'.png';b.ids=ids;await save(b.file,'band111');index.bands.push(b);
 }
 fs.writeFileSync(path.join(dest,'index.json'),JSON.stringify(index,null,2));app.exit(0);
 }catch(e){fs.writeFileSync(path.join(folder,'error.txt'),String(e.stack));app.exit(1)}
};
