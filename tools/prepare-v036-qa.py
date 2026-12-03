from pathlib import Path
R=Path(__file__).resolve().parents[1]
q=(R/'tools/qa-v035-layouts.js').read_text(encoding='utf-8')
q=q.replace('alphaCases:[],missing:', 'alphaCases:[],lineCases:[],missing:')
q=q.replace("   if(report.cases.length%12===0)","   report.lineCases.push(await window.checkV036Lines(p,s,boss,origin,canvas,surface,name));\n   if(report.cases.length%12===0)")
q=q.replace('report.passed=report.coreUnchanged&&!report.glErrors', 'report.passed=report.lineCases.length===96&&report.lineCases.every(r=>r.passed)&&report.coreUnchanged&&!report.glErrors')
(R/'tools/qa-v036-layouts.js').write_text(q,encoding='utf-8')
for src in ['run-v035-layouts.cjs','run-v035-audit.cjs','run-v035-deep.cjs','run-v035-focused.cjs']:
    s=(R/'tools'/src).read_text(encoding='utf-8').replace('verification-v035/', 'verification-v036/').replace("verification-v035'", "verification-v036'").replace('v035-profile','v036-profile')
    if src=='run-v035-layouts.cjs':
        s=s.replace("await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v035-layouts.js')", "await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v036-lines.js'),'utf8')+';void 0;');await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v036-layouts.js')")
    (R/'tools'/src.replace('v035','v036')).write_text(s,encoding='utf-8')
print('Prepared v036 visual calibration and original-state audit harnesses.')
