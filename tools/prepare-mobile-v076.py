from pathlib import Path
import argparse,hashlib,json,shutil,subprocess,os,re,sys
R=Path(__file__).resolve().parents[1];Q=R/'verification-v076-mobile';Q.mkdir(exist_ok=True)
ap=argparse.ArgumentParser();ap.add_argument('--lives',type=int,choices=[3,99],default=3);ap.add_argument('--ios',action='store_true');args=ap.parse_args()
G=R/'dist/ContraHD-PC-v075-99Lives/resources/app/game';T=R/'build-cache/mobile-v076-assets/www';T.mkdir(parents=True,exist_ok=True)
lock=R/'mobile/runtime-files-v076.json'
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
if G.exists():
 records=[{'path':p.relative_to(G).as_posix(),'bytes':p.stat().st_size,'sha256':sha(p)} for d in ['pc-app','playtest','art'] for p in (G/d).rglob('*') if p.is_file()]
 lock.write_text(json.dumps(records,indent=2),encoding='utf8')
else:records=json.loads(lock.read_text('utf8'))
for r in records:
 src=(G/r['path']) if G.exists() else (R/r['path']);dst=T/r['path'];dst.parent.mkdir(parents=True,exist_ok=True)
 if src.name=='index.html' and r['path']=='pc-app/index.html' and not G.exists():src=R/'pc-app/preview-v075.html'
 override=R/'mobile/runtime-overrides-v075'/r['path']
 if not G.exists() and override.is_file():src=override
 if not src.exists():raise FileNotFoundError('Missing runtime source '+str(src))
 shutil.copy2(src,dst)
vendor=R/'tools/vendor';vendor.mkdir(exist_ok=True)
for name in ['babel-standalone.cjs','babel-source.json']:
 if not (vendor/name).exists():shutil.copy2(R/'build-cache'/name,vendor/name)
for name in ['mobile-compat.js','compat-v076.js','mobile-v076.js','mobile-v076.css']:
 shutil.copy2(R/'mobile/web'/name,T/'pc-app'/name)
rom=R/'private/local-game.nes'
if not rom.exists():rom=G.parent/'private/local-game.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
shutil.copy2(rom,T/'local-game.nes')
campaign=(T/'pc-app/campaign-v073-test99.js').read_text('utf8')
campaign=campaign.replace('(Controls073.cheatEnabled?30:99)',f'(Controls073.cheatEnabled?30:{args.lives})').replace('(r.startingLives===30?30:99)',f'(r.startingLives===30?30:{args.lives})')
campaign=campaign.replace('contra-hd-campaign-v064-test99','contra-hd-mobile-campaign-v076').replace('contra-hd-save-test99-v064','contra-hd-save')
campaign=campaign.replace('old.state.cpu.mem[0x32]=98;old.state.cpu.mem[0x38]=0;','const legacyRemaining=old.state.cpu.mem[0x38]?0:old.state.cpu.mem[0x32]+1;').replace('remaining:99,restartRequired:false,completed:false','remaining:legacyRemaining,startingLives:'+str(args.lives)+',restartRequired:legacyRemaining===0,completed:false')
campaign=campaign.replace('v0.73 TEST99','v0.76 手机版').replace('测试版全部 8 关已开放','全部 8 关已开放').replace('测试开放','自由选关')
(T/'pc-app/campaign-mobile-v076.js').write_text(campaign,encoding='utf8')
ui=(T/'pc-app/controls-ui-v073.js').read_text('utf8').replace('测试版初始99条命',f'普通闯关初始{args.lives}条命').replace("control.cheatEnabled?'30':'99'",f"control.cheatEnabled?'30':'{args.lives}'")
(T/'pc-app/controls-mobile-v076.js').write_text(ui,encoding='utf8')
index=(T/'pc-app/index.html').read_text('utf8').replace('initial-scale=1','initial-scale=1,maximum-scale=1,viewport-fit=cover')
index=index.replace('<script src="boot-v063.js">','<script src="mobile-compat.js"></script><script src="compat-v076.js"></script><script src="boot-v063.js">').replace('</head>','<link rel="stylesheet" href="mobile-v076.css"></head>')
index=index.replace('campaign-v073-test99.js','campaign-mobile-v076.js').replace('controls-ui-v073.js','controls-mobile-v076.js').replace('</body>','<script src="mobile-v076.js"></script></body>')
index=index.replace('v0.75 · 99命通关测试版','手机 v0.76').replace('测试版初始99条命',f'初始{args.lives}条命').replace('id="lives-count">99','id="lives-count">'+str(args.lives))
(T/'pc-app/index.html').write_text(index,encoding='utf8')
# AAC is bundled for iOS WebAudio as well as Android; original source music stays intact.
music=T/'art/v060-music';meta=json.loads((music/'manifest.json').read_text('utf8'));cache=R/'mobile/audio-v076';cache.mkdir(exist_ok=True);converted=[]
ff=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not ff:
 sys.path.insert(0,str(R/'build-cache/video-python'))
 try:
  import imageio_ffmpeg
  ff=imageio_ffmpeg.get_ffmpeg_exe()
 except ImportError:pass
for tr in list(meta['tracks'])+list(meta['cues'].values()):
 src=music/tr['file'];name=Path(tr['file']).stem+'.m4a';out=cache/name;stamp=cache/(name+'.source-sha256')
 if not out.exists() or not stamp.exists() or stamp.read_text()!=sha(src):
  if not ff:raise RuntimeError('FFMPEG required to update mobile AAC music; cached AAC assets can build without it.')
  subprocess.run([ff,'-y','-v','error','-i',str(src),'-vn','-c:a','aac','-b:a','192k','-ar','48000',str(out)],check=True);stamp.write_text(sha(src))
 shutil.copy2(out,music/name);tr['file']=name;converted.append(name)
(music/'manifest.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf8')
if args.ios:shutil.copytree(T,R/'mobile/ios-v076/Resources/www',dirs_exist_ok=True)
(Q/'prepared.json').write_text(json.dumps({'base':'PC v075','defaultLives':args.lives,'challengeLives':3,'titleCheatLives':30,'allStagesOpen':True,'runtimeFiles':len(records),'aacTracks':sorted(set(converted)),'romSHA1':hashlib.sha1(rom.read_bytes()).hexdigest(),'sourceUnchanged':True,'staging':str(T)},indent=2),encoding='utf8')
print('Prepared',T,'default lives',args.lives,'runtime files',len(records),flush=True)
