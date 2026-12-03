'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),zlib=require('node:zlib'),{promisify}=require('node:util');
const gzip=promisify(zlib.gzip),gunzip=promisify(zlib.gunzip);
function validate(text){
 if(typeof text!=='string'||Buffer.byteLength(text)>16*1024*1024)throw Error('Invalid campaign save size');
 const d=JSON.parse(text);if(d.format!=='contra-hd-campaign-v059'||d.romSHA1!=='376836361f404c815d404e1d5903d5d11f4eff0e')throw Error('Invalid campaign save');
 if(!Array.isArray(d.cleared)||d.cleared.some(x=>!Number.isInteger(x)||x<0||x>7))throw Error('Invalid unlocked stages');
 if(d.run&&(!['campaign','challenge'].includes(d.run.mode)||!['blue','red'].includes(d.run.character)||!Number.isInteger(d.run.stage)||d.run.stage<0||d.run.stage>7||!Number.isInteger(d.run.remaining)||d.run.remaining<0||d.run.remaining>255))throw Error('Invalid campaign rules');
 if(d.snapshot&&(!Array.isArray(d.snapshot.state?.cpu?.mem)||d.snapshot.state.cpu.mem.length<2048||!Number.isFinite(d.snapshot.frame)||!Number.isFinite(d.snapshot.camera?.x)||!Number.isFinite(d.snapshot.camera?.y)))throw Error('Invalid checkpoint');
 return d;
}
module.exports=function registerCampaignStore(app,ipcMain){
 let queue=Promise.resolve(),primaryValid=false;
 const file=()=>path.join(app.getPath('userData'),'campaign-v059.json.gz');
 ipcMain.handle('campaign-read',async()=>{
  await queue.catch(()=>{});
  for(const suffix of ['', '.bak'])try{const text=(await gunzip(await fs.readFile(file()+suffix),{maxOutputLength:16*1024*1024})).toString('utf8');validate(text);primaryValid=!suffix;return {text,backup:!!suffix};}catch{}
  return null;
 });
 ipcMain.handle('campaign-write',(_e,text)=>{
  validate(text);
  queue=queue.catch(()=>{}).then(async()=>{
   const dest=file();await fs.mkdir(path.dirname(dest),{recursive:true});const bytes=await gzip(text,{level:3});
   await fs.writeFile(dest+'.tmp',bytes);if(primaryValid)await fs.copyFile(dest,dest+'.bak');await fs.rename(dest+'.tmp',dest);primaryValid=true;return true;
  });return queue;
 });
};
module.exports.validate=validate;
