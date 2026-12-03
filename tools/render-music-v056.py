from pathlib import Path
import hashlib,json,shutil,subprocess,sys
R=Path(__file__).resolve().parents[1];D=R/'art/v056-music';D.mkdir(exist_ok=True)
old=json.loads((R/'art/v055-music/manifest.json').read_text(encoding='utf8'));first=old['tracks'][0]
shutil.copy2(R/'art/v055-music'/first['file'],D/first['file']);assert hashlib.sha256((D/first['file']).read_bytes()).hexdigest()==first['sha256']
(D/'stage-1.json').write_text(json.dumps(first,ensure_ascii=False,indent=2),encoding='utf8')
for stage in range(2,9):subprocess.run([sys.executable,str(R/'tools/render-music-stage-v056.py'),'--stage',str(stage)],check=True)
manifest={**old,'version':5,'style':'v054 rock timbre, restored native square voice balance, calibrated sample tuning, bass-derived unison rhythm without guessed chords','tracks':[json.loads((D/f'stage-{i}.json').read_text(encoding='utf8')) for i in range(1,9)],'styleApproved':'Stage 1 retained exactly; v055 stages 2-8 rejected as out of tune, corrected seven tracks pending user audition'}
manifest.pop('sourceTools',None)
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
for p in (R/'art/v055-music').iterdir():
 if p.suffix=='.txt' or p.name in ['Cabinet-IR-SOURCE.md','amp-provenance.json']:shutil.copy2(p,D/p.name)
print('Seven corrected full tracks complete. Stage 1 kept byte-identical.',flush=True)
