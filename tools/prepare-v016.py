from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1]
B=R/'build-cache/before-v016'
if not B.exists():
 B.mkdir(parents=True)
 for name in ['pc-app','pc-shell','tools/build_pc.py','HANDOFF.md','README.md','PC-README.txt','AGENTS.md','launch-playtest.cmd','playtest/jp-core.js']:
  p=R/name;t=B/name;t.parent.mkdir(parents=True,exist_ok=True)
  if p.is_dir():shutil.copytree(p,t)
  else:shutil.copy2(p,t)
out=R/'verification-v016';out.mkdir(exist_ok=True)
runner=(R/'tools/run-v015-stage1.cjs').read_text(encoding='utf-8').replace('v015','v016')
# Existing mechanism suite remains versioned by its own source version.
runner=runner.replace('qa-v016-continuity.js','qa-v015-continuity.js').replace('window.v016Capture','window.v015Capture')
(R/'tools/run-v016-stage1.cjs').write_text(runner,encoding='utf-8')
print('Backup and isolated v016 runner ready')
