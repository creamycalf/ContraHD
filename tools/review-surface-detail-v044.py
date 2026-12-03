from pathlib import Path
import hashlib,json,datetime,shutil
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1];Q=R/'verification-v044';P=R/'dist/ContraHD-PC-v044'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
names=['features','targets','inspect','ui','package-ui','fallback']
reports={n:json.loads((Q/(n+'-report.json')).read_text(encoding='utf-8')) for n in names}
assert all(r['passed'] for r in reports.values())
executable=json.loads((Q/'executable-final/pc-verification.json').read_text(encoding='utf-8'));assert executable['passed']
source=R/'pc-app/surface-detail-v044.js'
for n in names:assert (Q/(n+'-report.json')).stat().st_mtime>=source.stat().st_mtime,n+' stale'
assert (Q/'executable-final/pc-verification.json').stat().st_mtime>=source.stat().st_mtime
old=R/'dist/ContraHD-PC-v043/resources/app/game';new=P/'resources/app/game'
pcCount=artCount=0
for p in (old/'pc-app').rglob('*'):
 if not p.is_file() or p.name=='index.html':continue
 assert sha(p)==sha(new/p.relative_to(old)),str(p);pcCount+=1
for p in (old/'art').rglob('*'):
 if not p.is_file():continue
 assert sha(p)==sha(new/p.relative_to(old)),str(p);artCount+=1
for n in ['surface-detail-v044.js','game-surfaces-v044.js','preview-v044.html']:assert sha(R/'pc-app'/n)==sha(new/'pc-app'/n)
assert sha(R/'pc-app/preview-v044.html')==sha(new/'pc-app/index.html')
assert (R/'pc-app/game-atmosphere-v043.js').read_text(encoding='utf-8').replace('new CinematicCampaignRenderer()','new DetailedCampaignRenderer()')==(R/'pc-app/game-surfaces-v044.js').read_text(encoding='utf-8')
for f in ['jp-core.js','vendor/jsnes.js']:assert sha(old/'playtest'/f)==sha(new/'playtest'/f)
for f in ['main.cjs','preload.cjs','private/local-game.nes']:
 assert sha(R/'dist/ContraHD-PC-v043/resources/app'/f)==sha(P/'resources/app'/f)
production=json.loads((R/'art/v044-surfaces/production.json').read_text(encoding='utf-8'))
art=R/production['workspace'];assert sha(art)==production['sha256']==sha(Path(production['original']))
assert sha(art)==sha(new/production['workspace'])
assert list(Image.open(art).size)==production['dimensions']
# Contact sheets are QA compositions only; the generated original is unedited.
sheet=Image.new('RGB',(2048,8*520),'#0b141b');d=ImageDraw.Draw(sheet)
for stage in range(1,9):
 y=(stage-1)*520;d.text((20,y+10),f'STAGE {stage}  v043 (left) / v044 (right)',fill='#e8d2b0')
 for col,state in enumerate(['off','on']):
  im=Image.open(Q/f'capture-features-{stage}-{state}.png').convert('RGB');im.thumbnail((1024,480));sheet.paste(im,(col*1024+(1024-im.width)//2,y+36))
sheet.save(Q/'eight-stage-materials.jpg',quality=92)
f=reports['features'];t=reports['targets'];i=reports['inspect']
delivery=dict(version='v044',passed=True,checkedAt=datetime.datetime.now().isoformat(),newRasterArt=True,artDimensions=production['dimensions'],artSHA256=production['sha256'],oldArtFilesUnchanged=artCount,oldProgramFilesUnchanged=pcCount,sourceUVDisplacement=0,nativeFrames=f['nativeFrames']+t['nativeFrames'],pairedCheckpoints=t['pairedCheckpoints'],entryEveryFrameComparisonFrames=f['nativeFrames'],inspectPreparationFrames=i['nativeFrames'],nativeMismatch=f['nativeMismatch']+t['nativeMismatch'],paintMutations=f['paintMutations']+t['paintMutations']+i['paintMutations'],glErrors=f['glErrors']+t['glErrors'],protectedPixels=sum(s['protectedPixels'] for s in f['stages']),offRestoredPixels=sum(s['predecessor']['pixels']+s['restored']['pixels'] for s in f['stages']),androidBuilt=False,physicalAndroidTested=False,fullCampaignClear=False,userArtAccepted=False,visualReviewPending=True,knownIssues=['Alien mouth/eye-column state-art joins still need work; native mask and original artwork do not align perfectly in all poses.','Original scanline actor slicing retained.','Map source paintings, especially vegetation, remain soft; this is not a completed next-generation 3D art replacement.'],reports={n:dict(passed=True,time=datetime.datetime.fromtimestamp((Q/(n+'-report.json')).stat().st_mtime).isoformat()) for n in names})
delivery['executable']={'passed':executable['passed'],'nativeStagesChecked':len(executable['stages']),'isolatedProfile':True,'saveLoadChecked':True,'legacyHarnessVersionLabel':executable['version'],'actualBuild':'0.44.0','time':datetime.datetime.fromtimestamp((Q/'executable-final/pc-verification.json').stat().st_mtime).isoformat(),'note':'Existing harness reports its legacy 0.10.0 label; actual index and package version verified separately. This is the real packaged executable, not only its resource page.'}
(Q/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf-8')
gallery=''.join(f'<h2>Stage {stage}</h2><div><img src="capture-features-{stage}-off.png"><img src="capture-features-{stage}-on.png"></div>' for stage in range(1,9))
(Q/'review.html').write_text('<!doctype html><meta charset="utf-8"><title>v044 material review</title><style>body{background:#10191f;color:#ddd;font:16px sans-serif;margin:24px}div{display:flex;gap:10px}img{width:48%;object-fit:contain}h2{margin-top:36px}</style><h1>v043 / v044 · native input captures</h1><p>Eight stage excerpts, not a full campaign clear. No new Android build. See HANDOFF.md.</p>'+gallery,encoding='utf-8')
print(json.dumps(delivery,ensure_ascii=False,indent=2))
