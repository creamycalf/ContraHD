from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/check-campaign-v059.cjs').read_text(encoding='utf8')
for old,new in [("Q=path.join(R,'verification-v059')","Q=path.join(R,'verification-v060')"),('ContraHD-PC-v059','ContraHD-PC-v060'),('preview-v059.html','preview-v060.html')]:s=s.replace(old,new)
needle=" await click('open-settings');const settingsVisible="
insert=''' const idleBefore=await win.webContents.executeJavaScript(`(async()=>{
  await musicPreferenceReady055;await audio.init();music048.mode='rock';await music048.get('title');music048.stop();music048.titleToken=null;music048.update();
  const before={frame,nes:!!nes,started,front:document.body.dataset.front};
  const title={playing:music048.playingKey==='title'&&music048.stats.playing,loop:music048.source.loop,duration:music048.source.buffer.duration};
  for(let i=0;i<10800;i++)tick();
  return {before,title,blockedTicks:frame===before.frame&&!nes,policy:window.menuPolicy060};
 })()`);
 // Real idle time, through the normal requestAnimationFrame loop, beyond the
 // original title-to-demonstration delay. No fake clock or emulated gameplay.
 await new Promise(r=>setTimeout(r,90000));
 const idleAfter=await win.webContents.executeJavaScript(`({frame,nes:!!nes,started,front:document.body.dataset.front,menuVisible:!document.getElementById('menu').hidden,titleFinished:music048.finished==='menu:title',playing:music048.stats.playing})`);
 const idlePassed=idleBefore.title.playing&&!idleBefore.title.loop&&Math.abs(idleBefore.title.duration-305/60)<.001&&idleBefore.blockedTicks&&!idleAfter.nes&&!idleAfter.started&&idleAfter.frame===idleBefore.before.frame&&idleAfter.front==='title'&&idleAfter.menuVisible&&idleAfter.titleFinished&&!idleAfter.playing;
 const originalTitle=await win.webContents.executeJavaScript(`(async()=>{music048.mode='original';await music048.get('title-original');music048.update();const ok=music048.playingKey==='title-original'&&!music048.source.loop;music048.mode='rock';music048.update();return ok})()`);
 fs.writeFileSync(path.join(Q,mode+'-idle.json'),JSON.stringify({passed:idlePassed&&originalTitle,realIdleSeconds:90,artificialBlockedTicks:10800,idleBefore,idleAfter,originalTitle},null,2));
 if(!idlePassed||!originalTitle)throw Error('Title music or idle policy check failed');
 await click('open-settings');const settingsVisible='''
assert needle in s;s=s.replace(needle,insert,1)
(R/'tools/check-menu-v060.cjs').write_text(s,encoding='utf8')
