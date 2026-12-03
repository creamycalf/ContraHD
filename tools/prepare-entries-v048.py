from pathlib import Path
import json,gzip,hashlib
R=Path(__file__).resolve().parents[1];Q=R/'verification-v048';D=R/'art/v048-entries';D.mkdir(exist_ok=True)
d=json.loads((Q/'entries-export-report.json').read_text());assert d['passed']
for record in d['entries']:
 source=Q/f"state-entry-{record['stage']}.json";state=json.loads(source.read_text());m=state['cpu']['mem']
 assert m[0x18]==5 and m[0x2c]==4 and m[0x30]==record['stage']-1 and m[0x32]<=5
 raw=source.read_bytes();compressed=gzip.compress(raw,compresslevel=9,mtime=0);p=D/record['file'];p.write_bytes(compressed)
 assert gzip.decompress(compressed)==raw
 record['sha256']=hashlib.sha256(compressed).hexdigest();record['bytes']=len(compressed)
d.update(version=1,romSHA256=hashlib.sha256((R/'../contra80s/local-roms/Contra-Japan-source.nes').read_bytes()).hexdigest(),source='Original ROM Start input, native arrival physics complete and player settled before capture; captured before 99-life grant; no position, collision, health or routine writes')
(D/'manifest.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8');print([(r['stage'],r['nativeFrames'],r['bytes']) for r in d['entries']])
