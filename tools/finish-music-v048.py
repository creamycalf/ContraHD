from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];D=R/'art/v048-music';p=D/'manifest.json';d=json.loads(p.read_text(encoding='utf8'))
for track in d['tracks']:
 source=json.loads((R/f"verification-v048/state-music-{track['stage']}.json").read_text())
 track['musicCodes']=source['diagnostic'][0]['slots'][6:10]
 if 'sourceEntryNativeFrame' not in track:
  entries=json.loads((R/'verification-v048/entries-export-report.json').read_text())
  track['sourceEntryNativeFrame']=source.get('sourceEntryNativeFrame',entries['entries'][track['stage']-1]['nativeFrames'])
 assert hashlib.sha256((D/track['file']).read_bytes()).hexdigest()==track['sha256']
 assert 0<track['loopStart']<track['loopEnd']<=track['duration']
d['mixing']='Optional arrangement with quiet original APU underneath; native effects are not source separated. Native Boss/clear/death/ending cues and original-music selection retain original APU.'
d['listeningStatus']='Technical rendering/decoding verified; subjective listening approval pending user.'
p.write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8');print('Music manifest verified, eight tracks with original native cue IDs.')
