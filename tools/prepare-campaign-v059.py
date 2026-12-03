from pathlib import Path
import json,re
R=Path(__file__).resolve().parents[1];D=R/'art/v059-ui';D.mkdir(exist_ok=True)
s=(R/'pc-app/game-modern-v058.js').read_text(encoding='utf8').replace("version:'0.58.0'","version:'0.59.0'")
s=s.replace(":'99';ctx.imageSmoothingEnabled",":'3';ctx.imageSmoothingEnabled")
(R/'pc-app/game-modern-v059.js').write_text(s,encoding='utf8')
s=(R/'pc-app/preview-v058.html').read_text(encoding='utf8');scripts=s[s.index('<script src="runtime-assets.js"'):s.index('</body>')]
scripts=scripts.replace('game-modern-v058.js','boot-phases-v059.js"></script><script src="game-modern-v059.js').replace('<script src="practice-ready-v031.js"></script>','<script src="campaign-v059.js"></script>')
settings=s[s.index('<div class="settings">'):s.index('</div><p class="small">',s.index('<div class="settings">'))+6]
html='''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>魂斗罗 HD</title><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="modern-v048.css"><link rel="stylesheet" href="campaign-v059.css"></head><body data-front="loading">
<section id="boot-screen" aria-label="加载游戏"><div class="boot-card"><h1>CONTRA HD</h1><p class="eyebrow">魂斗罗 · 正在准备出发</p><div class="progress-line"><span>资源准备</span><strong id="boot-percent">0%</strong></div><progress id="boot-progress" max="100" value="0" aria-label="加载进度"></progress><p id="boot-detail" role="status">读取游戏与高清资源…</p><div class="boot-actions"><button id="boot-compatible" hidden>使用兼容画面进入</button><button id="boot-reload" hidden>重新加载</button></div></div></section>
<header><div class="brand">CONTRA <b>HD</b><small>v0.59 · 闯关 / 挑战</small></div><div><span>生命 <b id="lives-count">3</b></span><small id="render-status"></small><span id="level-name">红隼行动</span><button id="menu-button">菜单 <kbd>Esc</kbd></button><button id="fullscreen">全屏 <kbd>F11</kbd></button></div></header>
<main><div class="stage-frame"><canvas id="screen" width="1024" height="960" tabindex="0" aria-label="游戏画面"></canvas><div id="toast" role="status"></div></div></main>
<footer><span>方向键 移动 / 瞄准 · Z 射击 · X 跳跃 · Enter 暂停</span><span id="pad-status">支持标准手柄</span></footer>
<section id="menu" class="overlay"><div class="menu-card"><div class="title-art"></div><div class="menu-content"><div class="menu-actions"><button class="primary" id="new-game" disabled>开始游戏</button><button id="resume" disabled>继续游戏</button><button id="practice" disabled>选择关卡</button></div><p id="campaign-status" role="status">正在读取进度…</p><div class="menu-bottom"><button id="open-settings">设置</button><span class="small">与 AI 并肩 · 魔杰</span></div><div hidden><button id="load">读取存档</button><button id="save">保存进度</button><p id="mobile-start-status"></p><p id="loading"></p><button id="mobile-reload" onclick="location.reload()">重新加载</button></div></div></div></section>
<section id="character-menu" class="overlay" hidden><div class="front-dialog"><div class="dialog-head"><div><p class="eyebrow">SELECT YOUR FIGHTER</p><h2 id="selection-heading">选择你的战士</h2></div><button id="selection-back">返回</button></div><div class="character-grid"><button class="character-choice" data-character="blue" aria-pressed="true"><canvas id="portrait-blue" width="200" height="270" aria-hidden="true"></canvas><strong>蓝色主角</strong><small>经典蓝色战装</small></button><button class="character-choice" data-character="red" aria-pressed="false"><canvas id="portrait-red" width="200" height="270" aria-hidden="true"></canvas><strong>红色主角</strong><small>经典红色战装</small></button></div><fieldset class="mode-grid"><legend>选择模式</legend><label class="mode-option"><input id="mode-campaign" name="game-mode" type="radio" value="campaign" checked><span><strong>闯关模式</strong><small>初始三条命，保留原版分数加命。<br>生命用完，从当前关起点重来，可无限续关。</small></span></label><label class="mode-option"><input id="mode-challenge" name="game-mode" type="radio" value="challenge"><span><strong>挑战模式</strong><small>固定三条命，不通过分数加命。<br>生命用完，从第一关重新开始。</small></span></label></fieldset><div class="dialog-actions"><button class="primary" id="launch-run">出发</button></div></div></section>
<section id="stage-menu" class="overlay" hidden><div class="stage-dialog"><div class="dialog-head"><div><p class="eyebrow">MISSION SELECT</p><h2>选择关卡</h2></div><button id="stage-back">返回</button></div><p id="stage-unlock-summary"></p><div id="stage-grid"></div><button id="verify" hidden>运行验证</button></div></section>
<section id="settings-menu" class="overlay" hidden><div class="front-dialog"><div class="dialog-head"><div><p class="eyebrow">OPTIONS</p><h2>设置</h2></div><button id="settings-back">返回</button></div>SETTINGS<div class="controls-note">方向键：移动 / 瞄准　Z：射击　X / 空格：跳跃<br>Enter：暂停　Esc：菜单　F11：全屏<br>支持手柄。游玩进度自动保存，主菜单「继续游戏」读取最近存档点。</div><div class="dialog-actions"><button id="settings-fullscreen">切换全屏</button></div></div></section>
<section id="failure-menu" class="overlay" hidden><div class="front-dialog failure-card"><p class="eyebrow">MISSION REPORT</p><h2 id="failure-title"></h2><p id="failure-detail"></p><div class="dialog-actions"><button id="failure-home">返回主菜单</button><button id="retry-run" class="primary">重新开始</button></div></div></section>
<script src="boot-v059.js"></script>SCRIPTS</body></html>'''.replace('SETTINGS',settings).replace('SCRIPTS',scripts)
(R/'pc-app/preview-v059.html').write_text(html,encoding='utf8')
# Resource list recorded from the existing successful boot. Optional music and
# checkpoint caches do not gate the loading percentage or initial menu.
files={}
for row in json.loads((R/'verification-v059/boot-resources.json').read_text(encoding='utf8')):
 p=row['url']
 if '/v058-music/' in p or '/v048-entries/' in p or p.endswith('practice-ready-v031.js'):continue
 p=p.replace('game-modern-v058.js','game-modern-v059.js')
 f=R/p.lstrip('/') if p!='/local-game.nes' else R/'../contra80s/local-roms/Contra-Japan-source.nes'
 if f.is_file():files[p]=f.stat().st_size
for p in ['/pc-app/boot-v059.js','/pc-app/boot-phases-v059.js','/pc-app/campaign-v059.js','/pc-app/campaign-v059.css']:
 files[p]=(R/p.lstrip('/')).stat().st_size
(D/'boot-plan.json').write_text(json.dumps(dict(version=1,definition='80% completed resource bytes plus five completed preparation phases',files=[dict(path=k,bytes=v) for k,v in sorted(files.items())]),ensure_ascii=False),encoding='utf8')
preload=(R/'pc-shell/preload-v055.cjs').read_text(encoding='utf8').replace("{musicModeRead:","{campaignRead:()=>ipcRenderer.invoke('campaign-read'),campaignWrite:text=>ipcRenderer.invoke('campaign-write',text),musicModeRead:")
(R/'pc-shell/preload-v059.cjs').write_text(preload,encoding='utf8')
main=(R/'pc-shell/main-v058.cjs').read_text(encoding='utf8').replace("require('./music-settings-v055.cjs')(app,ipcMain);","require('./music-settings-v055.cjs')(app,ipcMain);\nrequire('./campaign-store-v059.cjs')(app,ipcMain);")
marker=" await win.loadURL(`http://127.0.0.1:${port}/pc-app/`);"
main=main.replace(marker,""" if(!diagnostic){let closing=false;win.on('close',event=>{if(closing)return;event.preventDefault();Promise.race([win.webContents.executeJavaScript('window.campaign059?.flushBeforeClose?.()'),new Promise(resolve=>setTimeout(resolve,3000))]).catch(()=>{}).finally(()=>{closing=true;win.close();});});}
"""+marker)
(R/'pc-shell/main-v059.cjs').write_text(main,encoding='utf8')
print('Prepared v059 menu, boot plan and separate campaign store.')
