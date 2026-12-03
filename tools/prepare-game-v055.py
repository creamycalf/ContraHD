from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1];(R/'verification-v055').mkdir(exist_ok=True)
def sibling(src,dest,replacements):
 text=(R/src).read_text(encoding='utf8')
 for old,new in replacements:
  assert old in text,old;text=text.replace(old,new)
 (R/dest).write_text(text,encoding='utf8')
sibling('pc-app/music-v050.js','pc-app/music-v055.js',[('v050-music','v055-music'),('Original-score sampled guitar rock.','Original-score v054-style recorded guitar and drum rock.')])
sibling('pc-app/game-modern-v050.js','pc-app/game-modern-v055.js',[("version:'0.50.0'","version:'0.55.0'")])
sibling('pc-app/preview-v050.html','pc-app/preview-v055.html',[('v0.50 · 热血吉他摇滚','v0.55 · 热血摇滚与原版音乐'),('music-v050.js','music-v055.js'),('game-modern-v050.js','game-modern-v055.js'),('flow-v050.js','flow-v055.js')])
flow=(R/'pc-app/flow-v050.js').read_text(encoding='utf8')
flow=flow.replace('热血摇滚改编','新版摇滚（架子鼓）')
old="musicSelect.onchange=()=>{music048.mode=musicSelect.value;music048.stop();music048.update();};"
assert old in flow
flow=flow.replace(old,"""// Desktop settings use a stable profile file: the local HTTP port changes at
// every launch. Browser previews fall back to origin-local storage.
let musicPreferenceRevision055=0;
window.musicPreferenceReady055=(async()=>{
 const revision=musicPreferenceRevision055;let mode='rock';
 try{mode=window.desktop?.musicModeRead?await desktop.musicModeRead():localStorage.getItem('contra-hd-music-mode')||'rock';}catch{}
 if(revision!==musicPreferenceRevision055)return;
 music048.mode=mode==='original'?'original':'rock';musicSelect.value=music048.mode;music048.stop();music048.update();
})();
musicSelect.onchange=()=>{
 musicPreferenceRevision055++;music048.mode=musicSelect.value==='original'?'original':'rock';music048.stop();music048.update();
 const mode=music048.mode;
 window.musicPreferenceWrite055=(async()=>{
  try{if(window.desktop?.musicModeWrite)await desktop.musicModeWrite(mode);else localStorage.setItem('contra-hd-music-mode',mode);return true;}catch(e){console.warn('Music preference could not be saved',e);return false;}
 })();
};""")
(R/'pc-app/flow-v055.js').write_text(flow,encoding='utf8')
sibling('tools/ui-modern-v050.cjs','tools/ui-modern-v055.cjs',[('v0.50','v0.55')])
sibling('tools/check-music-v050.cjs','tools/check-music-v055.cjs',[('v050','v055'),('music050','music055')])
sibling('dist/ContraHD-PC-v050/resources/app/main.cjs','pc-shell/main-v055.cjs',[("let win,server;","let win,server;\nrequire('./music-settings-v055.cjs')(app,ipcMain);")])
sibling('dist/ContraHD-PC-v050/resources/app/preload.cjs','pc-shell/preload-v055.cjs',[("{fullscreen:","{musicModeRead:()=>ipcRenderer.invoke('music-mode-read'),musicModeWrite:mode=>ipcRenderer.invoke('music-mode-write',mode),fullscreen:")])
print('Prepared v055 entry, persistent music choice, and original-mode switch.')
