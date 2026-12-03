from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/check-heart-v072.cjs').read_text('utf8').replace('v072','v073').replace('auditHeart072','auditControls073')
start=s.index("  await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/fixture-heart-v073.js')")
end=s.index('\n }\n }catch',start)
s=s[:start]+'''  await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-controls-v073.js'),'utf8')+';true');
  const report=await win.webContents.executeJavaScript('window.auditControls073()');
  await win.webContents.executeJavaScript("document.getElementById('open-settings').click()");
  fs.writeFileSync(path.join(Q,mode+'-settings.png'),(await win.webContents.capturePage()).toPNG());
  await win.reload();await new Promise(r=>win.webContents.once('did-finish-load',r));
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-controls-v073.js'),'utf8')+';true');
  report.restart=await win.webContents.executeJavaScript('window.auditControls073(true)');
  report.consoleErrors=errors;report.passed&&=report.restart.passed&&!errors.length&&!missing.length;
  fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)throw Error('Controls audit failed');'''+s[end:]
(R/'tools/check-controls-v073.cjs').write_text(s,encoding='utf8')
