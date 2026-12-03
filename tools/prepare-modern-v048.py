from pathlib import Path
R=Path(__file__).resolve().parents[1]
source=(R/'pc-app/campaign-whole-v020.js').read_text(encoding='utf8')
method=source[source.index(' setupWholePass(){'):source.index(' sourceAt(')]
prefix=method[method.index('  const gl='):method.index('  const compile=')]
finish=method[method.index('  this.wholeQuad='):method.rindex('\n }')]
out='''/* Exact v047 shader; start compilation before image loading and defer status
 * queries until resources are ready. No shader quality or native timing change. */
function beginWholeCompile048(){
'''+prefix+'''
 const shaders=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,i)=>{const shader=gl.createShader(type);gl.shaderSource(shader,i?fs:vs);gl.compileShader(shader);return shader;});
 const program=gl.createProgram();for(const shader of shaders)gl.attachShader(program,shader);
 const extension=gl.getExtension('KHR_parallel_shader_compile');gl.linkProgram(program);
 return {program,shaders,extension,started:performance.now(),fragment:fs};
}
async function finishWholeCompile048(){
 const gl=this.gl,job=this.pendingWhole048??=beginWholeCompile048.call(this),{program,shaders,extension}=job;
 if(extension)while(!gl.getProgramParameter(program,extension.COMPLETION_STATUS_KHR)){
  if(gl.isContextLost()||performance.now()-job.started>30000)throw Error('Graphics preparation failed');
  await new Promise(resolve=>setTimeout(resolve,8));
 }
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||shaders.map(s=>gl.getShaderInfoLog(s)).join('\\n'));
 this.wholeProgram=program;
'''+finish+'''
 this.modernCompile={parallel:!!extension,ms:performance.now()-job.started};
 for(const shader of shaders){gl.detachShader(program,shader);gl.deleteShader(shader);}
}
WholeCampaignRenderer.prototype.setupWholePass=finishWholeCompile048;
const originalRefinedInit048=RefinedCampaignRenderer.prototype.init;
RefinedCampaignRenderer.prototype.init=async function(...args){
 if(this.gl)this.pendingWhole048=beginWholeCompile048.call(this);
 return originalRefinedInit048.apply(this,args);
};
'''
world=(R/'pc-app/loading-v047.js').read_text(encoding='utf8')
start=world.index('class ParallelWorldInit047');end=world.index('CampaignMaterialRenderer.prototype.init=',start)
world=world[start:end].replace('ParallelWorldInit047','ParallelWorldInit048').replace('this.setupWholePass();','await this.setupWholePass();')
out+='\n'+world+'\nWholeCampaignRenderer.prototype.init=ParallelWorldInit048.prototype.init;\n'
corrections=(R/'pc-app/corrections-v045.js').read_text(encoding='utf8')
start=corrections.index(' buildWholeState(ppu,s,boss,origin){');end=corrections.index('\n }\n}',start)+4
method=corrections[start:end]
old='  for(let y=24;y<240;y++)for(let x=0;x<256;x++){\n   const i=y*256+x,o=i*4,j=y*320+x+32,owner=ppu.pixrendered[i]&255;'
assert old in method
method=method.replace(old,'  if(hasBodyCorrection048(this,s,boss,origin))'+old.lstrip(),1)
out+='''
// The expensive body repair does nothing outside its source config. Inspect
// every source tile first; never infer absence from screen or actor position.
function hasBodyCorrection048(renderer,s,boss,origin){
 if(s.stage===8)return true;if(s.stage!==1&&s.stage!==3)return false;
 const target=s.stage===1?13:14;
 for(let y=24;y<248;y+=8)for(let x=0;x<264;x+=8){
  const src=renderer.sourceAt(s,origin.x+Math.min(255,x),origin.y+Math.min(239,y),boss);
  if(src&&renderer.sourceRecords[src.map.recs[src.index]]?.config===target)return true;
 }
 return false;
}
class FastCorrections048 extends DetailedCampaignRenderer {
'''+method+'''\n}
CorrectedCampaignRenderer.prototype.buildWholeState=FastCorrections048.prototype.buildWholeState;
'''
refined=(R/'pc-app/refinements-v046.js').read_text(encoding='utf8')
start=refined.index(' buildWholeState(ppu,s,boss,origin){');end=refined.index('\n }\n}',start)+4
method=refined[start:end]
method=method.replace('  let cleaned=0,deadCells=0;', '''  const groupValues=[...groups.values()],nearCache=new Map();
  const nearby=(cx,cy)=>{const key=cx+'/'+cy;let n=nearCache.get(key);if(!n){n={live:false,erased:false};for(const g of groupValues)if(Math.abs(g.cx-cx)<=2&&Math.abs(g.cy-cy)<=2){n.live ||= !!g.nativeForeground;n.erased ||= !!g.erased;}nearCache.set(key,n);}return n;};
  let cleaned=0,deadCells=0;''')
old='const near=[...groups.values()].filter(n=>n!==g&&Math.abs(n.cx-g.cx)<=2&&Math.abs(n.cy-g.cy)<=2);if(near.some(n=>n.nativeForeground)||!near.some(n=>n.erased))continue;'
assert old in method
method=method.replace(old,'const near=nearby(g.cx,g.cy);if(near.live||!near.erased)continue;')
old='const cx=Math.floor((origin.x+x)/32),cy=Math.floor((y-16)/32),near=[...groups.values()].filter(g=>Math.abs(g.cx-cx)<=2&&Math.abs(g.cy-cy)<=2);\n   if(near.some(g=>g.nativeForeground)||!near.some(g=>g.erased))continue;'
assert old in method
method=method.replace(old,'const cx=Math.floor((origin.x+x)/32),cy=Math.floor((y-16)/32),near=nearby(cx,cy);\n   if(near.live||!near.erased)continue;')
out+='\nclass FastErasure048 extends CorrectedCampaignRenderer {\n'+method+'\n}\nRefinedCampaignRenderer.prototype.buildWholeState=FastErasure048.prototype.buildWholeState;\n'
loader=(R/'tools/baked-loader-v047.js').read_text(encoding='utf8').replace("../art/v047-runtime/","../art/v048-runtime/").replace('\\.png$','\\.webp$').replace('this.preparedAtlas={ready:true,','this.preparedAtlas={format:"lossless-webp",ready:true,').replace('this.preparedAtlas={ready:false,','this.runtimeFallback048={error:String(error),previousLoader:true};this.preparedAtlas={ready:false,')
out+='\n'+loader
(R/'pc-app/performance-v048.js').write_text(out,encoding='utf8')
s=(R/'pc-app/game-loading-v047.js').read_text(encoding='utf8').replace("version:'0.47.0'","version:'0.48.0'")
s=s.replace('let verifying=false,deferFramePaint=false;', 'let verifying=false,deferFramePaint=false,skipPresentation048=false;')
s=s.replace('function onFrame(buffer){lastFrameBuffer=buffer;', 'function onFrame(buffer){lastFrameBuffer=buffer;if(skipPresentation048)return;')
s=s.replace('if(!booting)audio.sample(l,r)', 'if(!booting&&!skipPresentation048)audio.sample(l,r)')
start=s.index('for(let n=0;n<950;n++){');end=s.index('nes.buttonUp(1,pad.BUTTON_START);if(nes.cpu.mem[0x30]',start)
s=s[:start]+'await initializeNative048(startLevel);'+s[end:]
# Native actor filtering legitimately leaves only four colours in the indoor
# framebuffer. Check the presented HD output and the actual native player,
# rather than mistaking that framebuffer count for an unloaded scene.
s=s.replace('const cpu=nes.toJSON();const p1=', 'const presentedColors=new Set(new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer)).size,entryPlayerVisible=nativeControlReady048();const cpu=nes.toJSON();const p1=')
s=s.replace('colors:new Set(lastFrameBuffer).size,presentationRamUnchanged:', 'colors:new Set(lastFrameBuffer).size,presentedColors,entryPlayerVisible,presentationRamUnchanged:')
s=s.replace('s.colors>4&&s.presentationRamUnchanged', 's.presentedColors>128&&s.entryPlayerVisible&&s.presentationRamUnchanged')
(R/'pc-app/game-modern-v048.js').write_text(s,encoding='utf8')
h=(R/'pc-app/preview-v047.html').read_text(encoding='utf8').replace('v0.47 · 高清资源加载优化','v0.48 · 直接入关与终章')
h=h.replace('<script src="game-loading-v047.js">','<script src="performance-v048.js"></script><script src="ending-v048.js"></script><script src="music-v048.js"></script><script src="game-modern-v048.js">')
h=h.replace('<script src="practice-ready-v031.js">','<script src="flow-v048.js"></script><script src="practice-ready-v031.js">')
h=h.replace('高清人物、特效与过场','高清人物、特效与结尾')
h=h.replace('<link rel="stylesheet" href="style.css">','<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="modern-v048.css">')
(R/'pc-app/preview-v048.html').write_text(h,encoding='utf8')
print('Prepared v048 performance and versioned entry, v047 preserved.')
