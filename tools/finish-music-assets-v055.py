"""Finalize provenance; discard inherited v050 instrument statistics."""
from pathlib import Path
import hashlib,json
R=Path(__file__).resolve().parents[1];D=R/'art/v055-music'
manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'))
for row in manifest['tracks']:
 for key in ['instrumentPrograms','noteAttacks','peakBeforeMaster']:row.pop(key,None)
 row['instrumentSources']={'leadAndRhythm':'Karoryfer Emilyguitar DI recordings / GuitarML Chameleon Red / 4x12 IR','bass':'GeneralUser GS pick bass 34','drums':'Karoryfer Big Rusty Drums recorded acoustic kit'}
 assert hashlib.sha256((D/row['file']).read_bytes()).hexdigest()==row['sha256']
 (D/f"stage-{row['stage']}.json").write_text(json.dumps(row,ensure_ascii=False,indent=2),encoding='utf8')
manifest['provenance']={'amp':'amp-provenance.json','guitar':'Emilyguitar-CC0-LICENSE.txt','drums':'BigRustyDrums-CC0-LICENSE.txt','bass':'Bass-GeneralUser-GS-LICENSE.txt','cabinet':'Cabinet-IR-SOURCE.md','model':'Chameleon-GPL-3-LICENSE.txt'}
manifest['sourceTools']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in [R/'tools/render-music-stage-v055.py',R/'tools/neural_amp_v052.py']}
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
print('Finalized eight track provenance and instrument descriptions.')
