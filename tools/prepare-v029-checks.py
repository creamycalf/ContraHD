from pathlib import Path
R=Path(__file__).resolve().parents[1]
t=(R/'tools/preview-v027-depth.cjs').read_text(encoding='utf-8').replace("'verification-v027'","'verification-v029'").replace('v027-preview-profile','v029-preview-profile')
(R/'tools/preview-v029-depth.cjs').write_text(t,encoding='utf-8')
t=(R/'tools/test-v027-recovery.cjs').read_text(encoding='utf-8').replace('ContraHD-PC-v027','ContraHD-PC-v029').replace("'verification-v027'","'verification-v029'").replace('v027-profile-','v029-profile-')
t=t.replace("if(fault==='depth-art-missing'", "if(fault==='stage-one-missing'&&pathname.endsWith('/v028-stage-identity/stage-1-background.png')){res.writeHead(404);res.end();return;}\n  if(fault==='depth-art-missing'",1)
t=t.replace("['normal','depth-fail','depth-art-missing','depth-tree-missing']","['normal','depth-fail','depth-art-missing','depth-tree-missing','stage-one-missing']")
t=t.replace("if(fault==='normal')check(await js(\"!!renderer.distantScenery.image", "if(fault==='normal')check(await js(\"!!renderer.distantScenery.image",1)
anchor="  if(fault.startsWith('hd-')){"
extra='''  if(fault==='normal')check(await js("renderer.distantScenery.stageOneImage?.naturalWidth===1536&&renderer.distantScenery.stageOneImage?.naturalHeight===1024&&renderer.distantScenery.hasEnvironment(1)"),'stage-specific first-level background really loaded');
  if(fault==='stage-one-missing')check(await js("paint();!renderer.distantScenery.stageOneImage&&!!renderer.distantScenery.stageOneError&&!renderer.distantScenery.hasEnvironment(1)&&hdAvailable()&&!renderer.depthError"),'missing first-level artwork uses existing HD fallback and does not block Start');
'''
t=t.replace(anchor,extra+anchor)
(R/'tools/test-v029-recovery.cjs').write_text(t,encoding='utf-8')
print('v029 checks prepared')
