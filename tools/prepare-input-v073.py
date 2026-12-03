from pathlib import Path
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/preview-v073.html'
s=p.read_text('utf8').replace('v0.72','v0.73').replace('game-modern-v072.js','game-modern-v073.js').replace('campaign-v072-test99.js','campaign-v073-test99.js')
s=s.replace('</head>','<link rel="stylesheet" href="controls-v073.css"></head>')
s=s.replace('<script src="game-modern-v073.js">','<script src="controls-core-v073.js"></script><script src="game-modern-v073.js">')
s=s.replace('</body>','<script src="controls-ui-v073.js"></script></body>')
p.write_text(s,encoding='utf8')
p=R/'pc-app/game-modern-v073.js';s=p.read_text('utf8')
start=s.index('const bindings=');end=s.index('\n',start)
s=s[:start]+'const bindings=Controls073.bindings;'+s[end:]
s=s.replace("keydown',e=>{if(e.code", "keydown',e=>{if(e.defaultPrevented||Controls073.capturing)return;if(e.code")
s=s.replace("keyup',e=>{if(bindings", "keyup',e=>{if(e.defaultPrevented||Controls073.capturing)return;if(bindings")
p.write_text(s,encoding='utf8')
p=R/'pc-app/campaign-v073-test99.js';s=p.read_text('utf8').replace('0.72','0.73')
s=s.replace("c.canSelectStage=i=>", "c.initialLives=mode=>mode==='challenge'?3:(Controls073.cheatEnabled?30:99);\n c.retryLives=r=>r.mode==='challenge'?3:(r.startingLives===30?30:99);\n c.canSelectStage=i=>")
s=s.replace("remaining=(mode==='challenge'?3:99)","remaining=c.initialLives(mode)")
s=s.replace('mode,character,stage,remaining,restartRequired:false','mode,character,stage,remaining,startingLives:c.initialLives(mode),restartRequired:false')
s=s.replace("(r?.mode==='challenge'?3:99)","c.initialLives(r?.mode)")
s=s.replace("r.restartRequired?(r.mode==='challenge'?3:99):r.remaining","r.restartRequired?c.retryLives(r):r.remaining")
s=s.replace("r.character,r.mode==='challenge'?3:99,true","r.character,c.retryLives(r),true")
s=s.replace('const s={volume:Number', 'const s={...c.profile.settings,volume:Number')
s=s.replace("if(!started)$('lives-count').textContent='99'","if(!started)$('lives-count').textContent=String(c.initialLives('campaign'))")
p.write_text(s,encoding='utf8')
