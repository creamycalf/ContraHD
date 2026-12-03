from pathlib import Path
import subprocess,time,sys
R=Path(__file__).resolve().parents[1];log=R/'build-cache/v036-checks.log'
for _ in range(500):
 if 'All final v036 checks passed.' in log.read_text(encoding='utf-8'):break
 time.sleep(3)
else:raise RuntimeError('Final v036 checks did not pass')
for script in ['finalize-v036.py','review-v036.py']:subprocess.run([sys.executable,'tools/'+script],cwd=R,check=True,creationflags=subprocess.CREATE_NO_WINDOW)
print('v036 delivery complete.',flush=True)
