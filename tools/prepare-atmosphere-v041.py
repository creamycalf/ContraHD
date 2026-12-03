from pathlib import Path
R=Path(__file__).resolve().parents[1];(R/'verification-v041').mkdir(exist_ok=True)
s=(R/'pc-app/preview-v040.html').read_text(encoding='utf-8')
s=s.replace('<script src="scene-materials-v040.js"></script>','<script src="scene-materials-v040.js"></script><script src="atmosphere-v041.js"></script>')
s=s.replace('game-scene-v040.js','game-atmosphere-v041.js').replace('v0.40 · 八关场景立体材质','v0.41 · 水流树冠动态与远景')
s=s.replace('<label><input id="effects"','<label><input id="far-scenery" type="checkbox" checked> 丛林与雪原远景纵深</label><label><input id="effects"')
s=s.replace('八关分别强化岩壁、冰雪、金属与有机组织的受光和表面起伏。支持战役与关卡练习；可关闭立体材质对照画面。','水流、瀑布与树冠加入环境动态；丛林和雪原加入远山纵深。环境动态与远景可分别关闭，支持各关练习。')
(R/'pc-app/preview-v041.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game-scene-v040.js').read_text(encoding='utf-8').replace('new CampaignReliefRenderer()','new LivingCampaignRenderer()')
(R/'pc-app/game-atmosphere-v041.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-scene-v040.cjs').read_text(encoding='utf-8').replace('v040','v041').replace('audit-scene-features-v041.js','audit-atmosphere-features-v041.js').replace('audit-scene-v041.js','audit-atmosphere-v041.js')
s=s.replace("if(mode==='fallback'&&u.pathname.startsWith('/art/v038-unified/'))", "if(mode==='fallback'&&u.pathname.startsWith('/art/v041-atmosphere/'))")
s=s.replace('stage1-depth-comparison.mp4','environment-comparison-v041.mp4')
s=s.replace("const check=mode==='features'?", "const check=mode==='record'?'record-atmosphere-v041.js':mode==='features'?")
start=s.index(" if(mode==='ui'||mode==='package-ui'){");end=s.index(" if(mode==='record'){",start)
s=s[:start]+''' if(['ui','package-ui','fallback'].includes(mode)){
  const result=await require(path.join(R,'tools/ui-atmosphere-v041.cjs'))(win,mode);
  fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(result,null,2));if(!result.passed)throw Error('UI start or settings failed');return;
 }
'''+s[end:]
(R/'tools/run-atmosphere-v041.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/audit-scene-v040.js').read_text(encoding='utf-8').replace("build:'v040 scene relief'","build:'v041 living environment'")
s=s.replace("mode==='targets'?2:1","1")
s=s.replace("const limits={2:220,3:400,4:980,5:2200,6:650,7:2700,8:2200}","const limits={1:6035,2:220,3:5200,4:980,5:4000,6:650,7:2700,8:2200}")
s=s.replace("renderer.reliefEnabled=false;paint();await post('previous-'+job.name+'-'+f);renderer.reliefEnabled=true;", "renderer.atmosphereEnabled=false;paint();await post('previous-'+job.name+'-'+f);renderer.atmosphereEnabled=true;")
s=s.replace("if(mode==='routes'){renderer.atmosphereEnabled", "if(mode==='targets'||mode==='routes'){renderer.atmosphereEnabled")
(R/'tools/audit-atmosphere-v041.js').write_text(s,encoding='utf-8')
print('Prepared independent v041 entry and runners')
