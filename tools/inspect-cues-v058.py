from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
for p in list((R/'verification-v013/source').glob('boss-*-0.json'))+list((R/'verification-v048').glob('state-ending-native-*.json'))[::6]:
 d=json.loads(p.read_text(encoding='utf8'));m=d['cpu']['mem']
 print(p.relative_to(R),{hex(i):m[i] for i in [0x18,0x19,0x2c,0x30]},m[0x106:0x10c])
