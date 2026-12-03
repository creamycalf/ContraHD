from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/record-stage1-video.cjs').read_text(encoding='utf-8')
s=s.replace('stage-one','stage-two').replace('video/day01/source','video/day02/source').replace('video-day01-profile','video-day02-profile').replace('stage1-','stage2-')
s=s.replace("executeJavaScript('window.pcReady');", "executeJavaScript('(async()=>{await window.pcReady;if(!await window.hdReady)throw Error(\"HD assets failed\");return true})()');")
s=s.replace("'/tools/stage-1.json'", "'/video/day02/source/stage2-practice-entry.json'").replace("'/verification-v013/source/final-replay.json'", "'/video/day02/source/replay.json'")
s=s.replace('started=true;lastLevel', 'started=true;compatibleSession=false;lastLevel')
s=s.replace('nes.cpu.mem[0x30]===1','nes.cpu.mem[0x30]===2').replace('reach stage 2','reach stage 3')
s=s.replace('original lives; not mobile footage', '99 initial lives test build; controller-only stage 2 practice playback; not mobile footage')
s=s.replace("'-f','image2pipe','-framerate','30','-c:v','png'", "'-f','rawvideo','-pixel_format','rgba','-video_size','1024x960','-framerate','30'")
s=s.replace("const body=Buffer.concat(chunks).toString(),buffer=Buffer.from(body.split(',')[1],'base64');", "const buffer=Buffer.concat(chunks);if(buffer.length!==1024*960*4)throw Error('Incomplete RGBA frame');")
s=s.replace("body:screen.toDataURL()", "body:new Blob([ctx.getImageData(0,0,1024,960).data],{type:'application/octet-stream'})")
s=s.replace('const marks=[];let outputFrames=0;', 'const marks=[],missingBossFrames=[];let outputFrames=0,bossPlayerFrames=0,bossPlayerMissing=0;const missingBossCodes=new Set();')
s=s.replace('paint();await fetch', "paint();if(nes.cpu.mem[0x40]===128&&ContraJP.getPlayer(nes.ppu)){bossPlayerFrames++;if(actors.lastDraw.label==='original-frame'){bossPlayerMissing++;missingBossFrames.push({f,code:nes.cpu.mem[0x300]});missingBossCodes.add(nes.cpu.mem[0x300]);}}await fetch")
s=s.replace('return{inputFrames:', 'return{bossPlayerFrames,bossPlayerMissing,missingBossFrames,missingBossCodes:[...missingBossCodes],inputFrames:')
(R/'tools/record-stage2-video.cjs').write_text(s,encoding='utf-8')
export=s[:s.index(' const result=await win.webContents.executeJavaScript')]+''' const state=await win.webContents.executeJavaScript('(async()=>{verifying=true;await begin(1,true);paused=true;return nes.toJSON()})()');
 fs.writeFileSync(path.join(out,'stage2-practice-entry.json'),JSON.stringify(state));
 fs.writeFileSync(path.join(out,'practice-entry.json'),JSON.stringify({practice:true,initialTotalLives:99,source:'Unmodified v025 begin(1,true); authorized once-only grantPlaytestLives; no other writes',nativeStage:state.cpu.mem[0x30],reserveLives:state.cpu.mem[0x32]},null,2));
 encoder.stdin.end();await new Promise(resolve=>encoder.on('exit',resolve));
}catch(error){fs.writeFileSync(path.join(out,'seed-error.txt'),error.stack||String(error));process.exitCode=1;encoder?.kill();}finally{win?.destroy();server?.close();app.quit();}});
'''
export=export.replace("'stage2-hd-silent.mp4'","'empty-seed-export.mp4'")
(R/'tools/export-day02-seed.cjs').write_text(export,encoding='utf-8')
check=s[:s.index(' const result=await win.webContents.executeJavaScript')]+''' const result=await win.webContents.executeJavaScript(`(async()=>{
 verifying=true;paused=true;booting=false;const rows=[];
 for(const f of [3114,3600,4200,4800,5400]){
  createCore();ContraJP.restoreState(nes,await fetch('/video/day02/source/probe-'+f+'.json').then(r=>r.json()));
  actors.reset();started=true;compatibleSession=false;lastLevel=-1;camera={x:0,y:0};if(f!==3114)nes.frame();frame++;updateLevel();
  const before=JSON.stringify(nes.toJSON());paint();const unchanged=before===JSON.stringify(nes.toJSON());
  rows.push({f,unchanged,draw:actors.lastDraw,hd:hdAvailable(),image:screen.toDataURL()});
 }
 return rows;
 })()`);
 for(const row of result){fs.writeFileSync(path.join(out,'fixed-player-'+row.f+'.png'),Buffer.from(row.image.split(',')[1],'base64'));delete row.image;}
 fs.writeFileSync(path.join(out,'player-fix-check.json'),JSON.stringify(result,null,2));
 encoder.stdin.end();await new Promise(resolve=>encoder.on('exit',resolve));
}catch(error){fs.writeFileSync(path.join(out,'player-fix-error.txt'),error.stack||String(error));process.exitCode=1;encoder?.kill();}finally{win?.destroy();server?.close();app.quit();}});
'''
check=check.replace("'stage2-hd-silent.mp4'","'empty-player-check.mp4'")
check=check.replace('video-day02-profile','video-day02-check-profile')
(R/'tools/check-day02-player.cjs').write_text(check,encoding='utf-8')
