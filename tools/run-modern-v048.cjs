'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v048');fs.mkdirSync(O,{recursive:true});
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'boot';
const oldError=path.join(O,'error-'+mode+'.txt');if(fs.existsSync(oldError)){const history=path.join(O,'diagnostic-history');fs.mkdirSync(history,{recursive:true});fs.renameSync(oldError,path.join(history,mode+'-'+Date.now()+'.txt'));}
app.setPath('userData',path.join(R,'build-cache','v048-'+mode+'-'+process.pid));
let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='POST'){let chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const b=Buffer.concat(chunks);if(mode==='export'&&/^\/export-v047\/(canvas-\d+\.png|atlas-state\.json)$/.test(url.pathname)){const dir=path.join(R,'art/v047-runtime');fs.mkdirSync(dir,{recursive:true});const name=url.pathname.split('/').pop();fs.writeFileSync(path.join(dir,name),name.endsWith('.png')?Buffer.from(b.toString().split(',')[1],'base64'):b);res.end('ok');return;}if(url.pathname==='/progress'){fs.writeFileSync(path.join(O,'progress-'+mode+'.json'),b);res.end('ok');return;}if(!/^\/(capture|state)-[a-z0-9-]+$/.test(url.pathname)){res.writeHead(400).end();return;}const png=url.pathname.startsWith('/capture');fs.writeFileSync(path.join(O,url.pathname.slice(1)+(png?'.png':'.json')),png?Buffer.from(b.toString().split(',')[1],'base64'):b);res.end('ok')});return;}
  const pack=mode==='package',root=pack?path.join(R,'dist/ContraHD-PC-v048/resources/app/game'):R;
  const f=url.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(url.pathname!=='/local-game.nes'&&!f.startsWith(root+path.sep))throw Error('path');
  if(mode==='fallback'&&['/art/v044-surfaces/','/art/v041-atmosphere/'].some(p=>url.pathname.startsWith(p))||mode==='metadata-fallback'&&url.pathname.startsWith('/art/v046-runtime/')||mode==='atlas-fallback'&&url.pathname.startsWith('/art/v048-runtime/')||mode==='atlas-image-fallback'&&url.pathname==='/art/v048-runtime/canvas-32.webp'||mode==='atlas-all-fallback'&&['/art/v047-runtime/','/art/v048-runtime/'].some(p=>url.pathname.startsWith(p))||mode==='entry-fallback'&&url.pathname.startsWith('/art/v048-entries/')||mode==='music-fallback'&&url.pathname.startsWith('/art/v048-music/')||mode==='ending-fallback'&&url.pathname.startsWith('/art/v048-ending/')){res.writeHead(404).end();return;}
  let b=fs.readFileSync(f);const ext=path.extname(f);
  if(mode==='entry-corrupt'&&url.pathname.startsWith('/art/v048-entries/')&&ext==='.gz'){b=Buffer.from(b);b[0]^=255;}
  if(ext==='.html'){
   const hook=`<script>window.bootTimings=[];for(const n of ['MaterialRenderer','CampaignMaterialRenderer','WholeCampaignRenderer','DetailedCampaignRenderer','CorrectedCampaignRenderer','ActorPresenter','CampaignActorPresenter']){let c=eval(n),fn=c.prototype.init;c.prototype.init=async function(...args){let t=performance.now();try{return await fn.apply(this,args)}finally{bootTimings.push({name:n,ms:performance.now()-t})}}}</script>`;
   const detailed=`<script>for(const n of ['installBaseMechanisms','installBaseStateArt','installAuditedFlames','makeSource','setupWholePass']){let p=WholeCampaignRenderer.prototype,fn=p[n];p[n]=function(...a){let t=performance.now(),r=fn.apply(this,a),end=()=>bootTimings.push({name:n,ms:performance.now()-t});if(r?.then)return r.finally(end);end();return r;}}</script>`;
   const exporter=mode==='export'?'<script>'+fs.readFileSync(path.join(R,'tools/export-atlases-v047.js'),'utf8')+'</script>':mode.startsWith('atlas-parity-')?'<script>'+fs.readFileSync(path.join(R,'tools/atlas-parity-v047.js'),'utf8')+'</script>':'';
   const noParallel=mode==='no-parallel'?'<script>const originalGetContext048=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args){const c=originalGetContext048.apply(this,args);if(c&&typeof c.getExtension==="function"&&!c.noParallel048){const old=c.getExtension.bind(c);c.getExtension=n=>n==="KHR_parallel_shader_compile"?null:old(n);c.noParallel048=true;}return c;};</script>':'';
   b=Buffer.from(b.toString().replace(/<script src="game-[^"]+\.js">/,noParallel+hook+detailed+exporter+'$&'));
  }
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'}[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)fs.appendFileSync(path.join(O,'console-'+mode+'.log'),m+'\n')});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(['baseline','export','atlas-parity-reference','render-baseline'].includes(mode)?'preview-v047.html':mode==='package'?'index.html':'preview-v048.html'));
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error(JSON.stringify(gameBootState));return true})()');
 const boot=await win.webContents.executeJavaScript('({ms:performance.now(),timings:bootTimings,metrics:window.resourceBootMetrics,fast:window.fastAssetsStats,prepared:renderer.preparedAtlas,runtimeFallback:renderer.runtimeFallback048,guardian:renderer.guardianRedesign,resources:performance.getEntriesByType("resource").map(r=>({url:new URL(r.name).pathname,ms:r.duration,bytes:r.decodedBodySize})),ready:gameBootState})');
 fs.writeFileSync(path.join(O,'boot-'+mode+'.json'),JSON.stringify(boot,null,2));
 if(mode.startsWith('atlas-parity-')){const report=await win.webContents.executeJavaScript('window.atlasParity047');if(!report||report.canvases.length!==32)throw Error('Atlas snapshot incomplete');fs.writeFileSync(path.join(O,mode+'.json'),JSON.stringify(report,null,2));return;}
 if(['baseline','boot','export'].includes(mode))return;
 if(['ui','fallback','metadata-fallback','atlas-fallback','atlas-image-fallback','atlas-all-fallback','entry-fallback','entry-corrupt','music-fallback','ending-fallback','no-parallel','package'].includes(mode)){
  const report=await require('./ui-modern-v048.cjs')(win,mode);report.fastMetadata=await win.webContents.executeJavaScript('window.fastResourceStats');report.prepared=await win.webContents.executeJavaScript('renderer.preparedAtlas');report.runtimeFallback=await win.webContents.executeJavaScript('renderer.runtimeFallback048');report.entry=await win.webContents.executeJavaScript('window.entryStats048');
  if(mode==='metadata-fallback'&&!report.fastMetadata.originalFallback)report.passed=false;
  if(['atlas-fallback','atlas-image-fallback','atlas-all-fallback'].includes(mode)&&!report.runtimeFallback?.previousLoader)report.passed=false;
  if(['entry-fallback','entry-corrupt'].includes(mode)&&report.entry.cached)report.passed=false;
  if(mode==='music-fallback'){await new Promise(r=>setTimeout(r,400));report.music=await win.webContents.executeJavaScript('music048.stats');if(!report.music.failures)report.passed=false;}
  if(mode==='ending-fallback'){report.ending=await win.webContents.executeJavaScript('(async()=>{ending048.load();await ending048.pending;return{ready:ending048.ready,error:ending048.error}})()');if(report.ending.ready||!report.ending.error)report.passed=false;}
  fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('UI verification failed');return;
 }
 if(mode==='music-export'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/export-music-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('exportMusic048()');fs.writeFileSync(path.join(O,'music-export-report.json'),JSON.stringify(result,null,2));return;}
 if(mode==='ending-register'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/register-ending-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('registerEnding048()');fs.writeFileSync(path.join(O,'ending-registration.json'),JSON.stringify(result,null,2));return;}
 if(mode==='modern'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-modern-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('runModernAudit048()');fs.writeFileSync(path.join(O,'modern-report.json'),JSON.stringify(result,null,2));if(!result.passed)throw Error('Modern audit failed');return;}
 if(mode==='entries-export'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/export-entries-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('exportEntries048()');fs.writeFileSync(path.join(O,'entries-export-report.json'),JSON.stringify(result,null,2));return;}
 if(mode==='ending-timeline'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-ending-timeline-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('auditEndingTimeline048()');fs.writeFileSync(path.join(O,'ending-timeline-report.json'),JSON.stringify(result,null,2));if(!result.passed)throw Error('Ending timeline audit failed');return;}
 if(mode==='render-baseline'||mode==='render-new'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/benchmark-modern-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('runRenderBenchmark048('+JSON.stringify(mode)+')');fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(result,null,2));return;}
 if(mode==='probe'){await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/probe-modern-v048.js'),'utf8')+';void 0');const result=await win.webContents.executeJavaScript('runModernProbe()');fs.writeFileSync(path.join(O,'probe-report.json'),JSON.stringify(result,null,2));return;}
 const file=mode==='rock'?'focused-rock-render-v046.js':mode==='checks'?'check-corrections-v045.js':mode==='features'?'features-refinements-v046.js':mode==='routes'?'audit-corrections-v045.js':'audit-refinements-v046.js';
 if(mode==='checks')await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/fixtures-refinements-v046.js'),'utf8')+';void 0');
 await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools',file),'utf8')+';void 0');
 const report=await win.webContents.executeJavaScript((mode==='rock'?'window.runRockRenderAudit':mode==='features'?'window.runDepthFeatureAudit':mode==='checks'||mode==='routes'?'window.runDepthPreviewAudit':'window.runRefinementAudit')+'('+JSON.stringify(mode==='routes'?'targets':mode)+')');
 if(mode==='checks'&&report.fullErasure?.stale!==0)report.passed=false;
 fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Audit failed');
 }catch(e){fs.writeFileSync(path.join(O,'error-'+mode+'.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
