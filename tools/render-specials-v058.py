from pathlib import Path
import json,subprocess,sys
R=Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,str(R/'tools/prepare-cue-renderer-v058.py')],check=True)
for tr in json.loads((R/'verification-v058/cue-score.json').read_text())['tracks']:
 if len(sys.argv)>1 and tr['id'] not in sys.argv[1:]:continue
 subprocess.run([sys.executable,str(R/'tools/render-cue-v058.py'),'--cue',tr['id']],check=True)
