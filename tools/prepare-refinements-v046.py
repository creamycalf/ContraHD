from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-v046';Q.mkdir(exist_ok=True)
s=(R/'pc-app/game-corrections-v045.js').read_text(encoding='utf8')
s=s.replace('new CorrectedCampaignRenderer()','new RefinedCampaignRenderer()').replace('new StateVisibleCampaignActors()','new RefinedCampaignActors()').replace('new DreadCampaignParticles()','new RefinedCampaignParticles()')
s=s.replace("version:'0.10.0'","version:'0.46.0'")
s=s.replace('let verifying=false;','let verifying=false,deferFramePaint=false;window.framePacingStats={steps:0,presents:0};')
s=s.replace('if(!booting)paint()}','if(!booting&&!deferFramePaint)paint()}')
old='function loop(time){requestAnimationFrame(loop);const elapsed=previous?Math.min(100,time-previous):0;previous=time;if(paused||booting||!started){lag=0;return}lag+=elapsed;pollPad();let count=0;while(lag>=1000/60&&count++<5){tick();lag-=1000/60}audio.flush();if(effects&&count===1)paint()}'
new='function loop(time){requestAnimationFrame(loop);const elapsed=previous?Math.min(100,time-previous):0;previous=time;if(paused||booting||!started){lag=0;return}lag+=elapsed;pollPad();let count=0;deferFramePaint=true;try{while(lag>=1000/60&&count<5){tick();lag-=1000/60;count++}}finally{deferFramePaint=false}audio.flush();if(count){paint();framePacingStats.steps+=count;framePacingStats.presents++}}'
assert old in s;s=s.replace(old,new)
s+="\nwindow.resourceBootMetrics={started:performance.now(),ready:null};window.hdReady.then(ok=>{resourceBootMetrics.ready=performance.now();resourceBootMetrics.hd=ok;resourceBootMetrics.rendererMs=renderer.refinementInitMs;});\n"
(R/'pc-app/game-refinements-v046.js').write_text(s,encoding='utf8')
h=(R/'pc-app/preview-v045.html').read_text(encoding='utf8').replace('v0.45 · 场景修正与八关过场','v0.46 · 环境氛围与加载优化')
h=h.replace('<script src="game-corrections-v045.js">','<script src="refinements-v046.js"></script><script src="game-refinements-v046.js">')
h=h.replace('<script src="startup-ui-v025.js">','<script src="runtime-fast-v046.js"></script><script src="startup-ui-v025.js">')
(R/'pc-app/preview-v046.html').write_text(h,encoding='utf8')
print('Prepared v046 isolated preview. Original v045 source and packages preserved.')
