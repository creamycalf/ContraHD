from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
s=(R/'pc-app/game-modern-v057.js').read_text(encoding='utf8').replace("version:'0.57.0'","version:'0.58.0'")
(R/'pc-app/game-modern-v058.js').write_text(s,encoding='utf8')
s=(R/'pc-app/preview-v057.html').read_text(encoding='utf8')
for a,b in [('v0.57','v0.58'),('music-v057.js','music-v058.js'),('game-modern-v057.js','game-modern-v058.js'),('flow-v057.js','flow-v058.js')]:s=s.replace(a,b)
(R/'pc-app/preview-v058.html').write_text(s,encoding='utf8')
s=(R/'pc-app/flow-v057.js').read_text(encoding='utf8')
s=s.replace("if(open)music048.original();else music048.update();", "music048.update();")
s+='''
// Observe music changes after actual native frames. No CPU/APU/RAM mutation.
const originalCreateCore058=createCore;
createCore=function(...args){const result=originalCreateCore058(...args);music048.bindCore(nes);return result;};
const originalBegin058=begin;
begin=function(...args){music048.stop();return originalBegin058(...args);};
const unlockMusic058=()=>{audio.init().then(()=>{audio.unlock();music048.update();}).catch(()=>{});};
document.addEventListener('pointerdown',unlockMusic058,{passive:true});
document.addEventListener('keydown',unlockMusic058);
document.addEventListener('visibilitychange',()=>music048.update());
window.pcReady.then(()=>{if(!document.hidden)unlockMusic058();}).catch(()=>{});
'''
(R/'pc-app/flow-v058.js').write_text(s,encoding='utf8')
s=(R/'pc-shell/main-v055.cjs').read_text(encoding='utf8').replace("if(diagnostic)app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');", "app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');")
(R/'pc-shell/main-v058.cjs').write_text(s,encoding='utf8')
for name in ['check-music','ui-modern']:
 s=(R/f'tools/{name}-v057.cjs').read_text(encoding='utf8').replace('v057','v058').replace('v0.57','v0.58').replace('music057','music058')
 (R/f'tools/{name}-v058.cjs').write_text(s,encoding='utf8')
