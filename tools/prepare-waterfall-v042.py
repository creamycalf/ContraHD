from pathlib import Path
R=Path(__file__).resolve().parents[1]
(R/'verification-v042').mkdir(exist_ok=True)
s=(R/'pc-app/preview-v041.html').read_text(encoding='utf-8')
s=s.replace('<script src="atmosphere-v041.js"></script>','<script src="atmosphere-v041.js"></script><script src="waterfall-v042.js"></script>').replace('game-atmosphere-v041.js','game-waterfall-v042.js').replace('v0.41','v0.42').replace('水流树冠动态与远景','流动水体与固定地形').replace('水流、瀑布与树冠加入环境动态；丛林和雪原加入远山纵深。','瀑布采用向下流动的水丝、碎水与泡沫；岩壁、平台与树体固定。')
(R/'pc-app/preview-v042.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game-atmosphere-v041.js').read_text(encoding='utf-8').replace('new LivingCampaignRenderer()','new FlowingWaterRenderer()')
s=s.replace('function tick(){nes.frame();frame++;','function tick(){nes.frame();frame++;clock=frame/60;')
s=s.replace('clock+=elapsed/1000;','')
(R/'pc-app/game-waterfall-v042.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-atmosphere-v041.cjs').read_text(encoding='utf-8').replace('v041','v042').replace('audit-atmosphere-features-v042.js','audit-waterfall-features-v042.js').replace('record-atmosphere-v042.js','record-waterfall-v042.js').replace('audit-atmosphere-v042.js','audit-waterfall-v042.js').replace('ui-atmosphere-v042.cjs','ui-waterfall-v042.cjs').replace("'/art/v042-atmosphere/'","'/art/v041-atmosphere/'").replace('environment-comparison-v042.mp4','waterfall-flow-v042.mp4')
s=s.replace("const check=mode==='record'?","const check=mode==='direction'?'audit-waterfall-direction-v042.js':mode==='record'?")
(R/'tools/run-waterfall-v042.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/ui-atmosphere-v041.cjs').read_text(encoding='utf-8').replace('v0.41','v0.42')
s=s.replace(' result.settings=checks;', ''' checks.pauseFreezesClock=await win.webContents.executeJavaScript('(async()=>{paused=true;const t=clock,f=frame;await new Promise(r=>setTimeout(r,200));const ok=clock===t&&frame===f;paused=false;return ok})()');
 result.settings=checks;''')
(R/'tools/ui-waterfall-v042.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/audit-atmosphere-v041.js').read_text(encoding='utf-8').replace('v041 living environment','v042 fixed geometry / flowing water')
s=s.replace('1:6035,2:220,3:5200,4:980,5:4000,6:650,7:2700,8:2200','1:6035,2:96,3:5200,4:96,5:600,6:96,7:1152,8:96')
(R/'tools/audit-waterfall-v042.js').write_text(s,encoding='utf-8')
s=(R/'tools/audit-atmosphere-features-v041.js').read_text(encoding='utf-8').replace("build:'v041'","build:'v042'")
s=s.replace('const reference=new CampaignReliefRenderer();', '''class StaticReference extends CampaignReliefRenderer {
  decorateWholeFragment(s){return super.decorateWholeFragment(s).replace('if(effects>.5&&cat==1.)motion=','if(false)motion=').replace('if(effects>.5&&cat==2.)motion=','if(false)motion=').replace('if(effects>.5&&cat==1.)art*=','if(false)art*=');}
 }
 const reference=new StaticReference();''')
s=s.replace('!mask[i*4]&&!mask[i*4+1]','!mask[i*4]')
s=s.replace("if([0,4].includes(stage)){","if([0,2,4].includes(stage)){")
s=s.replace('s.motion.changed.pixels>100','(s.stage===5?s.motion.changed.pixels===0:s.motion.changed.pixels>100)')
(R/'tools/audit-waterfall-features-v042.js').write_text(s,encoding='utf-8')
print('Prepared v042 entry and isolated runners')
