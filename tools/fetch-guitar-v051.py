from pathlib import Path
import concurrent.futures,hashlib,json,subprocess,urllib.request
R=Path(__file__).resolve().parents[1];D=R/'build-cache/music-v051/Emilyguitar';D.mkdir(parents=True,exist_ok=True)
commit=subprocess.check_output(['git','-C',str(D),'rev-parse','HEAD'],text=True).strip()
tree=subprocess.check_output(['git','-C',str(D),'ls-tree','-r','HEAD'],text=True)
blobs={line.split('\t',1)[1]:line.split()[2] for line in tree.splitlines()}
selected=[p for p in blobs if p in ['LICENSE','readme.txt','emily_basic.sfz','emily_clean.sfz'] or p.startswith('notes/') and '_f_rr' in p]
def fetch(p):
 dest=D/p;dest.parent.mkdir(parents=True,exist_ok=True)
 if dest.exists():data=dest.read_bytes()
 else:
  with urllib.request.urlopen('https://raw.githubusercontent.com/sfzinstruments/karoryfer.emilyguitar/'+commit+'/'+p,timeout=60) as r:data=r.read()
  dest.write_bytes(data)
 assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==blobs[p],p
 if p.endswith('.wav'):assert data[:4]==b'RIFF',p
 return dict(file=p,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(fetch,selected))
(D.parent/'sample-provenance.json').write_text(json.dumps(dict(repository='https://github.com/sfzinstruments/karoryfer.emilyguitar',commit=commit,files=rows),indent=2),encoding='utf8')
print(json.dumps(dict(files=len(rows),bytes=sum(x['bytes'] for x in rows),commit=commit)),flush=True)
