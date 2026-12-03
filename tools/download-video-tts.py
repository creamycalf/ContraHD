import requests,concurrent.futures,hashlib,json
from pathlib import Path
r=Path(__file__).resolve().parents[1]/'build-cache/video-tts-model';r.mkdir(exist_ok=True)
items=[('kokoro-v1.1-zh.onnx','859f9ded9f53be16c24857cdab3254a45da53c3afd5ba6ef134c7de3f822e326'),('voices-v1.1-zh.bin',None)]
def get(row):
 name,sha=row;p=r/name
 if not p.exists():
  with requests.get('https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/'+name,stream=True,timeout=(20,60)) as response:
   response.raise_for_status()
   with p.open('wb') as f:
    for chunk in response.iter_content(1048576):f.write(chunk)
 actual=hashlib.sha256(p.read_bytes()).hexdigest()
 if sha:assert actual==sha
 return {'file':name,'sha256':actual,'bytes':p.stat().st_size}
with concurrent.futures.ThreadPoolExecutor(2) as ex:results=list(ex.map(get,items))
(r/'source.json').write_text(json.dumps(results,indent=2));print(json.dumps(results))
