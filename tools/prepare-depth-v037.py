from pathlib import Path
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8')
s=s.replace('v0.36 · 地图扭曲修正 · 99 条生命','v0.37 · 第一关 2.5D 观感预览 · 99 条生命')
s=s.replace('<label><input id="effects"','<label><input id="depth-preview" type="checkbox" checked> 第一关 2.5D 材质与纵深预览</label><label><input id="effects"')
s=s.replace('<script src="audio.js">','<script src="depth-preview-v037.js"></script><script src="audio.js">')
s=s.replace('<script src="game.js">','<script src="game-depth-v037.js">')
s=s.replace('八关整图已接入，画面仍在复核','仅第一关试验新材质与后景纵深，其余关卡保持 v036；画面仍在复核')
(R/'pc-app/preview-v037.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game.js').read_text(encoding='utf-8').replace('renderer=new WholeCampaignRenderer()','renderer=new DepthPreviewRenderer()')
(R/'pc-app/game-depth-v037.js').write_text(s,encoding='utf-8')
print('Independent first-stage preview page prepared; stable index/game untouched')
