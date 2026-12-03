from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'pc-app/game.js';s=p.read_text(encoding='utf-8')
s=s.replace('actors.hiddenEntities(nes,showHD)','actors.hiddenEntities(nes,showHD&&hdAvailable())').replace('hdSpriteIndices=()=>presentation.hiddenIndices(nes)','hdSpriteIndices=()=>showHD&&hdAvailable()?presentation.hiddenIndices(nes):new Set()').replace('()=>showHD&&gameplayPresentationActive()','()=>showHD&&hdAvailable()&&gameplayPresentationActive()')
s=s.replace('try{await audio.init();started=false;','try{await window.pcReady;compatibleSession=!renderAssetsReady;await audio.init();started=false;')
s=s.replace('await audio.init();booting=true;','await window.pcReady;compatibleSession=!renderAssetsReady;await audio.init();booting=true;')
s=s.replace('verifying=true;await window.pcReady;const report','verifying=true;await window.pcReady;await window.hdReady;const report')
p.write_text(s,encoding='utf-8')
p=ROOT/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.21 · 99 条生命通关测试版','v0.25 · 启动修正与环境动态 · 99 条生命')
s=s.replace('<span id="level-name">','<small id="render-status"></small><span id="level-name">')
s=s.replace('<div class="menu-actions">','<p id="mobile-start-status" class="small" role="status">正在准备游戏核心…</p><div class="menu-actions">')
s=s.replace('<p class="small" id="loading">','<button id="mobile-reload" hidden onclick="location.reload()">重新加载</button><p class="small" id="loading">')
s=s.replace('<script src="../playtest/vendor/jsnes.js">','<script src="runtime-assets.js"></script><script src="startup-ui-v025.js"></script><script src="../playtest/vendor/jsnes.js">')
for n in ['new-game','practice','load']:
    s=s.replace('id="'+n+'"','id="'+n+'" disabled')
s=s.replace('<script src="particles.js"></script>','<script src="particles.js"></script><script src="environment-v025.js"></script>')
p.write_text(s,encoding='utf-8')
