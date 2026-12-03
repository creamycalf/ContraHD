"""Byte-compact large JSON metadata, without changing a single parsed value."""
from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];O=R/'art/v046-runtime';O.mkdir(exist_ok=True)
d=json.loads((R/'verification-v046/boot-baseline.json').read_text(encoding='utf8'));mapping={};rows=[]
for entry in d['resources']:
    name=entry['url'].lstrip('/');p=R/name
    if p.suffix!='.json' or not p.exists() or p.stat().st_size<200000:continue
    original=p.read_bytes();value=json.loads(original);blob=json.dumps(value,ensure_ascii=False,separators=(',',':')).encode('utf8')
    if len(blob)>len(original)*.88:continue
    out=O/(str(len(rows)).zfill(2)+'-'+p.name);out.write_bytes(blob)
    assert json.loads(out.read_bytes())==value
    mapping['/'+name]='/'+out.relative_to(R).as_posix()
    rows.append(dict(source=name,target=out.relative_to(R).as_posix(),before=len(original),after=len(blob),sourceSHA256=hashlib.sha256(original).hexdigest(),targetSHA256=hashlib.sha256(blob).hexdigest(),parsedValuesIdentical=True))
(O/'manifest.json').write_text(json.dumps({'files':rows,'before':sum(r['before'] for r in rows),'after':sum(r['after'] for r in rows)},ensure_ascii=False,indent=2),encoding='utf8')
script='''/* Equivalent compact metadata only; image, ROM and game state are untouched. */
(function(){
 const paths=MAPPING,fetchOriginal=window.fetch;window.fastResourceStats={mapped:0,originalFallback:0};
 window.fetch=function(input,options){
  if((typeof input==='string'||input instanceof URL)&&(!options||!options.method||options.method.toUpperCase()==='GET')){
   const u=new URL(input,location.href),replacement=u.origin===location.origin&&paths[u.pathname];
   if(replacement){fastResourceStats.mapped++;return fetchOriginal.call(this,replacement+u.search,options).catch(()=>{fastResourceStats.originalFallback++;return fetchOriginal.call(this,input,options);});}
  }
  return fetchOriginal.call(this,input,options);
 };
})();
'''.replace('MAPPING',json.dumps(mapping,separators=(',',':')))
(R/'pc-app/runtime-fast-v046.js').write_text(script,encoding='utf8')
print(json.dumps({'metadataFiles':len(rows),'bytesBefore':sum(r['before'] for r in rows),'bytesAfter':sum(r['after'] for r in rows)}))
