from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import requests,hashlib,zipfile,json,time
root=Path(__file__).resolve().parents[1]/'build-cache/android-runtime-check';root.mkdir(parents=True,exist_ok=True)
items=[('emulator','https://dl.google.com/android/repository/emulator-windows_x64-16916650.zip','2cd8beaf83472f12e99a0554a2db3626db81f4ba'),('system','https://dl.google.com/android/repository/sys-img/android/x86_64-29_r08-windows.zip','e4b798d6fcddff90d528d74ef22ce3dd4a2ca798')]
def get(item):
 name,url,sha=item;dest=root/(name+'.zip')
 if not dest.exists():
  with requests.get(url,headers={'Accept-Encoding':'identity'},stream=True,timeout=(20,60)) as res:
   res.raise_for_status();total=int(res.headers.get('Content-Length',0));done=0
   with dest.with_suffix('.partial').open('wb') as f:
    for data in res.iter_content(1024*1024):f.write(data);done+=len(data);(root/(name+'-progress.json')).write_text(json.dumps({'bytes':done,'total':total}))
  dest.with_suffix('.partial').replace(dest)
 assert hashlib.sha1(dest.read_bytes()).hexdigest()==sha,name+' checksum mismatch'
 with zipfile.ZipFile(dest) as z:z.extractall(root/name)
 return {'name':name,'bytes':dest.stat().st_size,'sha1':sha}
with ThreadPoolExecutor(2) as pool:results=list(pool.map(get,items))
(root/'prepared.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
