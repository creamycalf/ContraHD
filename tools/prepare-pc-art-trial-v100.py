"""PC-only candidate based on v099, with separate saves and no Android build."""
from pathlib import Path
import json,shutil
R=Path(__file__).resolve().parents[1];old=R/'dist/ContraHD-PC-v099-NewArt-Test';P=R/'dist/ContraHD-PC-v100-NewArt-Test'
shutil.copytree(old,P,dirs_exist_ok=True)
shell=P/'resources/app';game=shell/'game'
for file in (R/'pc-app').iterdir():
 if file.is_file() and file.suffix in ['.js','.css']:shutil.copy2(file,game/'pc-app'/file.name)
shutil.copytree(R/'art/new-art-trial',game/'art/new-art-trial',dirs_exist_ok=True)
actor_manifest=R/'art/actor-density-candidate/player-manifest.json'
shutil.copy2(actor_manifest,game/'art/actor-density-candidate/player-manifest.json')
for item in json.loads(actor_manifest.read_text(encoding='utf8')):
 source=(R/'pc-app'/item['image']).resolve();target=(game/'pc-app'/item['image']).resolve();target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,target)
html=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;</script><script src="boot-v063.js">').replace('v0.75 · 99命通关测试版','v100 新美术PC测试版')
for name in ['index.html','preview.html']:(game/'pc-app'/name).write_text(html,encoding='utf8')
main=(old/'resources/app/main.cjs').read_text(encoding='utf8').replace('v099','v100')
main=main.replace('paused=true;await renderer.trialScenes.apply(', 'paused=true;await window.trialBossArtPending;await renderer.trialScenes.apply(')
main=main.replace('firstFire:window.CONTRA_FIRST_FIRE_CANDIDATE}', 'firstFire:window.CONTRA_FIRST_FIRE_CANDIDATE,bossTrialEnabled:window.actorDensityAudit?.trialBossEnabled,bossTrialPoses:window.actorDensityAudit?.items.filter(r=>r.index.startsWith("energy-boss-0/")).length,actorError:window.newArtTrialActorError||null}')
main=main.replace('s.firstFire===false)', 's.firstFire===false&&s.bossTrialEnabled&&s.bossTrialPoses===4&&!s.actorError)')
main=main.replace("const artSmoke=", "const campaignCheck=process.argv.find(a=>a.startsWith('--campaign-art-check='));if(campaignCheck){app.setPath('userData',path.resolve(campaignCheck.slice(21),'profile'));}const artSmoke=")
main=main.replace('show:!diagnostic&&!artSmoke,','show:!diagnostic&&!artSmoke&&!campaignCheck,').replace('if(!diagnostic&&!artSmoke)win.maximize();','if(!diagnostic&&!artSmoke&&!campaignCheck)win.maximize();')
main=main.replace(' if(artSmoke){\n'," if(campaignCheck){await require('./campaign-art-check.cjs')({app,win,folder:path.resolve(campaignCheck.slice(21)),routes:path.join(__dirname,'campaign-inputs')});return;}\n if(artSmoke){\n")
(shell/'main.cjs').write_text(main,encoding='utf8')
shutil.copy2(R/'tools/pc-campaign-art-check.cjs',shell/'campaign-art-check.cjs')
D=shell/'campaign-inputs';D.mkdir(exist_ok=True)
shutil.copy2(R/'video/eight-speedrun-v074/source/clear1-seed.json',D/'initial-seed.json')
for stage in range(1,9):
 p=R/f'video/eight-speedrun-v074/source/clear{stage}.json';r=json.loads(p.read_text(encoding='utf8'));(D/f'{stage}.json').write_text(json.dumps(dict(inputs=r['inputs'])),encoding='utf8')
package=json.loads((shell/'package.json').read_text(encoding='utf8'));package['version']='0.100.0-art-test';(shell/'package.json').write_text(json.dumps(package,indent=2),encoding='utf8')
counts={n:json.loads((R/f'art/composition-upscale/stage-{n}/v100-composition.json').read_text(encoding='utf8'))['count'] for n in [1,8]}
(P/'先读我.txt').write_text(f'魂斗罗HD v100 PC新美术测试版\n运行ContraHD.exe，独立存档，不覆盖v099。第1关{counts[1]}块、第8关{counts[8]}块新A图，其余保留；第2～7关整屏候选，第6关Boss四个高清姿态随新版美术开启，其他Boss保持原状态素材。水流保留，树叶关闭。普通新战役99命。连续战役验证结果见工程REVIEW_SUMMARY；此包仍为候选。手机版暂停。\n',encoding='utf8')
(R/'docs/PC_ART_TRIAL_V100.json').write_text(json.dumps(dict(status='候选',path=str(P),entry=str(P/'ContraHD.exe'),independentUserData='ContraHD-NewArt-PC-v100',newArtDefault=True,stage1NewBlocks=counts[1],stage8NewBlocks=counts[8],androidBuilt=False),ensure_ascii=False,indent=2),encoding='utf8')
print(str(P/'ContraHD.exe'))
