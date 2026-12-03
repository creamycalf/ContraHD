from pathlib import Path
from collections import Counter
import json
R=Path(__file__).resolve().parents[1]
for t in json.loads((R/'verification-v058/cue-score.json').read_text())['tracks']:
 ev=json.loads((R/f"verification-v058/{t['id']}/melody-events.json").read_text())
 print(t['id'],'unit',t['subdivisionFrames'],Counter(e['endFrame']-e['beginFrame'] for e in ev if e['endFrame']-e['beginFrame']>=3).most_common(10))
 for ch in [0]:
  starts=[e['beginFrame'] for e in ev if e['channel']==ch]
  print(' starts',starts[:22],'intervals',Counter(b-a for a,b in zip(starts,starts[1:])).most_common(6))
