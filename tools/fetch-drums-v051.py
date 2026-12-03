from pathlib import Path
import concurrent.futures,hashlib,json,re,subprocess,urllib.request
R=Path(__file__).resolve().parents[1];D=R/'build-cache/music-v051/BigRustyDrums'
commit=subprocess.check_output(['git','-C',str(D),'rev-parse','HEAD'],text=True).strip()
tree=subprocess.check_output(['git','-C',str(D),'ls-tree','-r','HEAD'],text=True)
blobs={line.split('\t',1)[1]:line.split()[2] for line in tree.splitlines()}
prefixes=['kick_24/kick/kick','snare_14/center/top','snare_14/center/btm','snare_14/rimshot/top','hihat_14/cl/cl','hihat_14/open/cl','crash_17/cr/oh','tom_14/center/cl','tom_15/center/cl','tom_18/center/cl']
selected=['LICENSE'];mapping={}
for prefix in prefixes:
 matches=[p for p in blobs if p.startswith('Samples/'+prefix+'/') and re.search(r'_vl\d+_rr[123]\.flac$',p)]
 assert matches,prefix
 levels=sorted({int(re.search(r'_vl(\d+)',p)[1]) for p in matches});levels=[levels[-1],levels[max(0,len(levels)//2-1)]]
 picked=[p for p in matches if int(re.search(r'_vl(\d+)',p)[1]) in levels]
 selected.extend(picked);mapping[prefix]=picked
def fetch(p):
 dest=D/p;dest.parent.mkdir(parents=True,exist_ok=True)
 if dest.exists():data=dest.read_bytes()
 else:
  with urllib.request.urlopen('https://raw.githubusercontent.com/sfzinstruments/karoryfer.big-rusty-drums/'+commit+'/'+p,timeout=60) as r:data=r.read()
  dest.write_bytes(data)
 assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==blobs[p],p
 if p.endswith('.flac'):assert data[:4]==b'fLaC',p
 return dict(file=p,bytes=len(data),sha256=hashlib.sha256(data).hexdigest())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:rows=list(pool.map(fetch,selected))
(D.parent/'drum-provenance.json').write_text(json.dumps(dict(repository='https://github.com/sfzinstruments/karoryfer.big-rusty-drums',commit=commit,files=rows,mapping=mapping),indent=2),encoding='utf8')
print(json.dumps(dict(files=len(rows),bytes=sum(x['bytes'] for x in rows),commit=commit)),flush=True)
