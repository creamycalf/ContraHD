from pathlib import Path
import argparse,subprocess,json,hashlib,zipfile,os,gzip
R=Path(__file__).resolve().parents[1];Q=R/'verification-v076-mobile';ap=argparse.ArgumentParser();ap.add_argument('--sdk',required=True);args=ap.parse_args();sdk=Path(args.sdk)/'build-tools/35.0.0';apk=R/'dist/ContraHD-Android-v076.apk'
def run(tool,*args):
 p=subprocess.run([str(sdk/tool),*map(str,args)],capture_output=True);text=p.stdout.decode('utf8','replace')+p.stderr.decode('utf8','replace');assert p.returncode==0,text;return text
badging=run('aapt.exe','dump','badging',apk);(Q/'apk-badging.txt').write_text(badging,encoding='utf8');assert "versionCode='76'" in badging and "application-label:'魂斗罗HD'" in badging,badging
signature=run('apksigner.bat','verify','--verbose','--print-certs',apk);(Q/'apk-signature.txt').write_text(signature,encoding='utf8')
records=json.loads((Q/'asset-manifest.json').read_text('utf8'))['files'];checked=0;gzipEquivalent=[]
with zipfile.ZipFile(apk) as z:
 assert z.testzip() is None
 # AAPT uses UTF-8 names without ZIP bit 11. Python otherwise decodes CP437.
 names={(i.filename if i.flag_bits&0x800 else i.filename.encode('cp437').decode('utf8')):i for i in z.infolist()}
 for record in records:
  name='assets/www/'+record['path']
  if name not in names and name.endswith('.gz'):
   source=R/'build-cache/mobile-v076-assets/www'/record['path'];assert hashlib.sha256(source.read_bytes()).hexdigest()==record['sha256'];assert gzip.decompress(source.read_bytes())==z.read(names[name[:-3]]),name;gzipEquivalent.append(record['path']);continue
  b=z.read(names[name]);assert len(b)==record['bytes'] and hashlib.sha256(b).hexdigest()==record['sha256'],record['path'];checked+=1
with apk.open('rb') as f:digest=hashlib.file_digest(f,'sha256').hexdigest()
(Q/'android-release.json').write_text(json.dumps({'file':apk.name,'bytes':apk.stat().st_size,'sha256':digest,'assetFilesVerified':checked,'aaptGzipEquivalent':gzipEquivalent,'gzipNote':'AAPT omits .gz when equivalent raw JSON is present. Runtime JS uses raw JSON; all eight decompressed files match.','zipCRC':True,'signatureVerified':True,'lint':'mobile/android-v076/app/build/reports/lint-results-release.html','physicalDeviceTested':False},indent=2),encoding='utf8');print('Verified APK',checked,'literal assets +',len(gzipEquivalent),'gzip equivalents',digest,flush=True)
