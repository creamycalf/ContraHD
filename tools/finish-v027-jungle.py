from pathlib import Path
import json,shutil,subprocess,cv2
R=Path(__file__).resolve().parents[1]
s=(R/'tools/record-v027-depth.cjs').read_text(encoding='utf-8').replace('for(const stage of [1,5,7,8])','for(const stage of [1])').replace("'depth-before-after.mp4'","'jungle-fixed.mp4'").replace("'scroll-preview.json'","'jungle-fixed-report.json'").replace('v027-record-profile','v027-jungle-profile')
(R/'tools/record-v027-jungle.cjs').write_text(s,encoding='utf-8')
if not (R/'verification-v027/jungle-fixed-report.json').exists():print('jungle recorder prepared');raise SystemExit()
report=json.loads((R/'verification-v027/jungle-fixed-report.json').read_text());assert report[0]['presentationStateUnchanged'] and report[0]['protectedPixelChanges']==0
main=R/'dist/v027-previews/depth-before-after.mp4';old=R/'verification-v027/rejected-cliff-preview.mp4'
if not old.exists():shutil.copy2(main,old)
ff=Path(r'C:\Users\Administrator\AppData\Local\hermes\hermes-agent\venv\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-win-x86_64-v7.1.exe')
subprocess.run([str(ff),'-y','-i',str(main.parent/'jungle-fixed.mp4'),'-i',str(old),'-filter_complex','[1:v]trim=start=8,setpts=PTS-STARTPTS[rest];[0:v][rest]concat=n=2:v=1:a=0[out]','-map','[out]','-an','-r','15','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',str(main)],check=True,stdout=subprocess.DEVNULL,stderr=(R/'verification-v027/final-concat.log').open('w'),creationflags=subprocess.CREATE_NO_WINDOW)
v=cv2.VideoCapture(str(main));assert int(v.get(7))==480 and v.get(5)==15;v.release()
p=R/'verification-v027/scroll-preview.json';combined=json.loads(p.read_text());combined[0]=report[0];p.write_text(json.dumps(combined,indent=2));print('Final video: four genuine independent stage segments, refreshed jungle only')
