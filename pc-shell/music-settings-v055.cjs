'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=function registerMusicSettings(app,ipcMain){
 const file=()=>path.join(app.getPath('userData'),'music-settings.json');
 ipcMain.handle('music-mode-read',()=>{
  try{const mode=JSON.parse(fs.readFileSync(file(),'utf8')).mode;return mode==='original'?'original':'rock';}catch{return 'rock';}
 });
 ipcMain.handle('music-mode-write',(_event,mode)=>{
  if(mode!=='rock'&&mode!=='original')throw Error('Invalid music mode');
  const dest=file();fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest+'.tmp',JSON.stringify({version:1,mode}),'utf8');fs.renameSync(dest+'.tmp',dest);return mode;
 });
};
