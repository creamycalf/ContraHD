from pathlib import Path
R=Path(__file__).resolve().parents[1];Q=R/'verification-v045';Q.mkdir(exist_ok=True)
s=(R/'tools/run-surface-detail-v044.cjs').read_text(encoding='utf8').replace("O=path.join(R,'verification-v044')","O=path.join(R,'verification-v045')").replace('build-cache/v044-','build-cache/v045-')
s=s.replace("if(u.pathname==='/progress')", "if(/^\\/state-[a-z0-9-]+$/.test(u.pathname)){fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.json'),body);res.end('ok');return;}\n    if(u.pathname==='/progress')")
s=s.replace("const check=mode==='inspect'?", "const check=mode==='diagnostics'?'diagnose-corrections-v045.js':mode==='inspect'?")
(R/'tools/run-corrections-v045.cjs').write_text(s,encoding='utf8')
print('Prepared baseline v045 diagnostic runner; loads untouched v044')
