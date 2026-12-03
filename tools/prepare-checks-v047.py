from pathlib import Path
R=Path(__file__).resolve().parents[1]
if (R/'tools/run-loading-v047.cjs').exists():
 print('Finalized v047 runner already exists; keep its atlas export, parity and fallback checks.')
 raise SystemExit(0)
s=(R/'tools/run-refinements-v046.cjs').read_text(encoding='utf8')
s=s.replace('verification-v046','verification-v047').replace("'v046-'","'v047-'").replace('ContraHD-PC-v046/resources/app/game','ContraHD-PC-v047/resources/app/game')
s=s.replace("mode==='baseline'?'preview-v045.html'","mode==='baseline'?'preview-v046.html'").replace("'preview-v046.html'))","'preview-v047.html'))")
s=s.replace('metrics:window.resourceBootMetrics,','metrics:window.resourceBootMetrics,fast:window.fastAssetsStats,')
s=s.replace("require('./ui-refinements-v046.cjs')","require('./ui-loading-v047.cjs')")
(R/'tools/run-loading-v047.cjs').write_text(s,encoding='utf8')
s=(R/'tools/ui-refinements-v046.cjs').read_text(encoding='utf8').replace('v0.46','v0.47')
(R/'tools/ui-loading-v047.cjs').write_text(s,encoding='utf8')
print('Prepared isolated v047 checks.')
