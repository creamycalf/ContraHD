from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/run-unified-v038.cjs').read_text(encoding='utf-8')
s=s.replace("'verification-v038'","'verification-v039'").replace("build-cache/v038-","build-cache/v039-")
s=s.replace("'qa-unified-v038.js'","'audit-continuation-v039.js'")
(R/'tools/run-continuation-v039.cjs').write_text(s,encoding='utf-8')
print('v039 read-only inspection runner prepared')
