from pathlib import Path
import json,subprocess,sys
import numpy as np
R=Path(__file__).resolve().parents[1];Q=R/'verification-v050'
sys.path.insert(0,str(R/'build-cache/video-python'))
import imageio_ffmpeg
ff=imageio_ffmpeg.get_ffmpeg_exe();rows=[]
for version in ['049','050']:
 D=R/f'art/v{version}-music';manifest=json.loads((D/'manifest.json').read_text(encoding='utf8'))
 for tr in manifest['tracks']:
  b=subprocess.check_output([ff,'-hide_banner','-loglevel','error','-i',str(D/tr['file']),'-f','f32le','-ar','32000','-ac','2','-'])
  a=np.frombuffer(b,'<f4').reshape(-1,2);seam=round(tr['loopStart']*32000)
  row=dict(version=version,stage=tr['stage'],samples=len(a),peak=float(np.abs(a).max()),rms=float(np.sqrt(np.mean(a*a))),clipped=int((np.abs(a)>=1).sum()),nonfinite=int((~np.isfinite(a)).sum()),loopBoundaryJump=float(np.abs(a[-1]-a[seam]).max()),adjacentSampleJump99=float(np.quantile(np.abs(np.diff(a,axis=0)),.99)))
  rows.append(row)
report=dict(rows=rows,passed=all(not x['clipped'] and not x['nonfinite'] for x in rows))
(Q/'audio-measurements.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(report,indent=2))
