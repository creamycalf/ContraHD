from pathlib import Path
import subprocess,os,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v035';V.mkdir(exist_ok=True)
s=(R/'tools/run-v034-audit.cjs').read_text(encoding='utf-8').replace('verification-v034','verification-v035').replace('v034-profile','v035-profile')
s=s.replace("servedRoot=process.env.AUDIT_LEGACY?", "servedRoot=process.env.AUDIT_ASSETS?path.resolve(root,process.env.AUDIT_ASSETS):process.env.AUDIT_LEGACY?")
s=s.replace("url.pathname.startsWith('/verification-v020/')?root:servedRoot", "/^\\/(tools|verification-[^/]+)\\//.test(url.pathname)?root:servedRoot")
s=s.replace("await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v033-survey.js')", "await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v035-inspection.js'),'utf8')+';void 0;');await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v033-survey.js')")
s=s.replace("result.survey=await", "result.inspection=await win.webContents.executeJavaScript('window.deepInspection');result.survey=await")
(R/'tools/run-v035-audit.cjs').write_text(s,encoding='utf-8')
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env.update(AUDIT_TAG='baseline',AUDIT_ASSETS='build-cache/mobile-v034-assets/www')
for mode in ['routes','mechanisms','snapshots','actions','two-player']:
 with (V/(mode+'.log')).open('w') as out,(V/(mode+'.err')).open('w') as err:p=subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v035-audit.cjs','--mode='+mode],cwd=R,env=env,stdout=out,stderr=err,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((V/'baseline'/mode/(mode+'-report.json')).read_text(encoding='utf-8'));assert p.returncode==0 and d['nativeParityPassed'],d
 print(json.dumps({'mode':mode,'frames':d['nativeFrames'],'missingActors':len(d['missingActors']),'missingBackground':len(d['missingBackground']),'fallbacks':len(d['inspection']['fallbacks']),'bounds':len(d['inspection']['bounds'])}),flush=True)
print('Baseline audit finished.',flush=True)
