'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v047');fs.mkdirSync(O,{recursive:true});
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'boot';
const oldError=path.join(O,'error-'+mode+'.txt');if(fs.existsSync(oldError)){const history=path.join(O,'diagnostic-history');fs.mkdirSync(history,{recursive:true});fs.renameSync(oldError,path.join(history,mode+'-'+Date.now()+'.txt'));}
app.setPath('userData',path.join(R,'build-cache','v047-'+mode+'-'+process.pid));
let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='POST'){let chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const b=Buffer.concat(chunks);if(mode==='export'&&/^\/export-v047\/(canvas-\d+\.png|atlas-state\.json)$/.test(url.pathname)){const dir=path.join(R,'art/v047-runtime');fs.mkdirSync(dir,{recursive:true});const name=url.pathname.split('/').pop();fs.writeFileSync(path.join(dir,name),name.endsWith('.png')?Buffer.from(b.toString().split(',')[1],'base64'):b);res.end('ok');return;}if(url.pathname==='/progress'){fs.writeFileSync(path.join(O,'progress-'+mode+'.json'),b);res.end('ok');return;}if(!/^\/(capture|state)-[a-z0-9-]+$/.test(url.pathname)){res.writeHead(400).end();return;}const png=url.pathname.startsWith('/capture');fs.writeFileSync(path.join(O,url.pathname.slice(1)+(png?'.png':'.json')),png?Buffer.from(b.toString().split(',')[1],'base64'):b);res.end('ok')});return;}
  const pack=mode==='package',root=pack?path.join(R,'dist/ContraHD-PC-v047/resources/app/game'):R;
  const f=url.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(url.pathname!=='/local-game.nes'&&!f.startsWith(root+path.sep))throw Error('path');
  if(mode==='fallback'&&['/art/v044-surfaces/','/art/v041-atmosphere/'].some(p=>url.pathname.startsWith(p))||mode==='metadata-fallback'&&url.pathname.startsWith('/art/v046-runtime/')||mode==='atlas-fallback'&&url.pathname.startsWith('/art/v047-runtime/')||mode==='atlas-image-fallback'&&url.pathname==='/art/v047-runtime/canvas-32.png'){res.writeHead(404).end();return;}
  let b=fs.readFileSync(f);const ext=path.extname(f);
  if(ext==='.html'){
   const hook=`<script>window.bootTimings=[];for(const n of ['MaterialRenderer','CampaignMaterialRenderer','WholeCampaignRenderer','DetailedCampaignRenderer','CorrectedCampaignRenderer','ActorPresenter','CampaignActorPresenter']){let c=eval(n),fn=c.prototype.init;c.prototype.init=async function(...args){let t=performance.now();try{return await fn.apply(this,args)}finally{bootTimings.push({name:n,ms:performance.now()-t})}}}</script>`;
   const detailed=`<script>for(const n of ['installBaseMechanisms','installBaseStateArt','installAuditedFlames','makeSource','setupWholePass']){let p=WholeCampaignRenderer.prototype,fn=p[n];p[n]=function(...a){let t=performance.now(),r=fn.apply(this,a),end=()=>bootTimings.push({name:n,ms:performance.now()-t});if(r?.then)return r.finally(end);end();return r;}}</script>`;
   const exporter=mode==='export'?'<script>'+fs.readFileSync(path.join(R,'tools/export-atlases-v047.js'),'utf8')+'</script>':mode.startsWith('atlas-parity-')?'<script>'+fs.readFileSync(path.join(R,'tools/atlas-parity-v047.js'),'utf8')+'</script>':'';
   b=Buffer.from(b.toString().replace(/<script src="game-[^"]+\.js">/,hook+detailed+exporter+'$&'));
  }
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)fs.appendFileSync(path.join(O,'console-'+mode+'.log'),m+'\n')});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(['baseline','export','atlas-parity-reference'].includes(mode)?'preview-v046.html':mode==='package'?'index.html':'preview-v047.html'));
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error(JSON.stringify(gameBootState));return true})()');
 const boot=await win.webContents.executeJavaScript('({ms:performance.now(),timings:bootTimings,metrics:window.resourceBootMetrics,fast:window.fastAssetsStats,prepared:renderer.preparedAtlas,guardian:renderer.guardianRedesign,resources:performance.getEntriesByType("resource").map(r=>({url:new URL(r.name).pathname,ms:r.duration,bytes:r.decodedBodySize})),ready:gameBootState})');
 fs.writeFileSync(path.join(O,'boot-'+mode+'.json'),JSON.stringify(boot,null,2));
 if(mode.startsWith('atlas-parity-')){const report=await win.webContents.executeJavaScript('window.atlasParity047');if(!report||report.canvases.length!==32)throw Error('Atlas snapshot incomplete');fs.writeFileSync(path.join(O,mode+'.json'),JSON.stringify(report,null,2));return;}
 if(['baseline','boot','export'].includes(mode))return;
 if(['ui','fallback','metadata-fallback','atlas-fallback','atlas-image-fallback','package'].includes(mode)){const report=await require('./ui-loading-v047.cjs')(win,mode);report.fastMetadata=await win.webContents.executeJavaScript('window.fastResourceStats');report.prepared=await win.webContents.executeJavaScript('renderer.preparedAtlas');if(mode==='metadata-fallback'&&!report.fastMetadata.originalFallback)report.passed=false;if(['atlas-fallback','atlas-image-fallback'].includes(mode)&&!report.prepared.fallback)report.passed=false;fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('UI verification failed');return;}
 const file=mode==='rock'?'focused-rock-render-v046.js':mode==='checks'?'check-corrections-v045.js':mode==='features'?'features-refinements-v046.js':mode==='routes'?'audit-corrections-v045.js':'audit-refinements-v046.js';
 if(mode==='checks')await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/fixtures-refinements-v046.js'),'utf8')+';void 0');
 await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools',file),'utf8')+';void 0');
 const report=await win.webContents.executeJavaScript((mode==='rock'?'window.runRockRenderAudit':mode==='features'?'window.runDepthFeatureAudit':mode==='checks'||mode==='routes'?'window.runDepthPreviewAudit':'window.runRefinementAudit')+'('+JSON.stringify(mode==='routes'?'targets':mode)+')');
 if(mode==='checks'&&report.fullErasure?.stale!==0)report.passed=false;
 fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Audit failed');
 }catch(e){fs.writeFileSync(path.join(O,'error-'+mode+'.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
