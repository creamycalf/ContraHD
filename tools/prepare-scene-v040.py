from pathlib import Path
R=Path(__file__).resolve().parents[1]
(R/'verification-v040').mkdir(exist_ok=True)
s=(R/'pc-app/preview-v039.html').read_text(encoding='utf-8')
s=s.replace('<script src="unified-preview-v038.js"></script>','<script src="unified-preview-v038.js"></script><script src="scene-materials-v040.js"></script>')
s=s.replace('game-combat-v039.js','game-scene-v040.js').replace('第一关统一场景材质','八关场景立体材质')
s=s.replace('v0.39 · 爆炸扩散与边缘修整','v0.40 · 八关场景立体材质')
s=s.replace('保留原版动作与地图布局。第一关连续场景与 Boss 材质修整，其余关卡保持 v036；画面仍在复核；支持原版战役与各关练习。','八关分别强化岩壁、冰雪、金属与有机组织的受光和表面起伏。支持战役与关卡练习；可关闭立体材质对照画面。')
(R/'pc-app/preview-v040.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game-combat-v039.js').read_text(encoding='utf-8').replace('new UnifiedPreviewRenderer()','new CampaignReliefRenderer()')
(R/'pc-app/game-scene-v040.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-combat-v039.cjs').read_text(encoding='utf-8').replace('v039','v040').replace('audit-continuation-v040.js','audit-scene-v040.js').replace('qa-depth-v037-features.js','audit-scene-features-v040.js')
(R/'tools/run-scene-v040.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/audit-continuation-v039.js').read_text(encoding='utf-8').replace("build:'v038 inspection for v039'","build:'v040 scene relief'")
# All routes retain original input and native checkpoints. Capture the exact
# predecessor presentation by disabling only this version's material lighting.
s=s.replace("    paint();if(before!==JSON.stringify(nes.toJSON()))", "    if(mode==='routes'){renderer.reliefEnabled=false;paint();await post('previous-'+job.name+'-'+f);renderer.reliefEnabled=true;}\n    paint();if(before!==JSON.stringify(nes.toJSON()))")
(R/'tools/audit-scene-v040.js').write_text(s,encoding='utf-8')
print('Prepared versioned v040 entry and audit runners')
