"""Fetch only public model/IR files from exact Git revisions; verify Git blobs."""
from pathlib import Path
import concurrent.futures,hashlib,json,subprocess,urllib.request
R=Path(__file__).resolve().parents[1];D=R/'build-cache/music-v052'
jobs=[('Chameleon','GuitarML/Chameleon',['LICENSE.txt','README.md','models/red.json','Source/RTNeuralLSTM.cpp','Source/PluginProcessor.cpp']),('0xFX','averagenative/0xFX',['LICENSE','README.md','resources/ir/bundled/README.md','resources/ir/bundled/4x12_straight.wav','resources/ir/bundled/4x12_slant.wav'])]
report=[]
for folder,repo,paths in jobs:
 dest=D/folder;commit=subprocess.check_output(['git','-C',str(dest),'rev-parse','HEAD'],text=True).strip()
 tree=subprocess.check_output(['git','-C',str(dest),'ls-tree','-r','HEAD'],text=True)
 blobs={line.split('\t',1)[1]:line.split()[2] for line in tree.splitlines()}
 def fetch(p):
  url=f'https://raw.githubusercontent.com/{repo}/{commit}/{p}'
  out=dest/p;out.parent.mkdir(parents=True,exist_ok=True)
  if out.exists():raw=out.read_bytes()
  else:
   with urllib.request.urlopen(url,timeout=45) as response:raw=response.read()
   out.write_bytes(raw)
  assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==blobs[p],p
  return dict(file=p,bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),url=url)
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:files=list(pool.map(fetch,paths))
 report.append(dict(repository='https://github.com/'+repo,commit=commit,files=files))
(D/'provenance.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps([dict(repository=r['repository'],commit=r['commit'],files=len(r['files'])) for r in report]))
