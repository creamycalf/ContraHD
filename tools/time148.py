from pathlib import Path
import statistics as st,json
for f in sorted(Path('verification-current').glob('time148*.json')):
 a=json.loads(f.read_text())
 rows=[x for x in a['rows'] if x[5] and x[3]==4]
 if not rows:continue
 print(f.stem, [round(st.mean(x[i] for x in rows),2) for i in (4,7,9)],{k:round(st.mean(x[8].get(k,0) for x in rows),2) for k in rows[0][8]})
